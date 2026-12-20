<?php
// Mia Valentina reservation system – core logic (PHP 7.4+).
declare(strict_types=1);

final class MV
{
    public static array $cfg;
    public static array $venues;
    private static ?PDO $pdo = null;

    public static function boot(): void
    {
        $cfg = require __DIR__ . '/config.php';
        if (is_file(__DIR__ . '/config.local.php')) {
            $local = require __DIR__ . '/config.local.php';
            $cfg = array_replace_recursive($cfg, $local);
        }
        self::$cfg = $cfg;
        self::$venues = require __DIR__ . '/venues.php';
        date_default_timezone_set($cfg['timezone']);
        ini_set('display_errors', '0');
    }

    // ---------- database ----------
    public static function db(): PDO
    {
        if (self::$pdo) return self::$pdo;
        $c = self::$cfg['db'];
        $pdo = new PDO($c['dsn'], $c['user'], $c['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 15,          // SQLite: wait up to 15 s for a lock
        ]);
        self::$pdo = $pdo;
        if (self::isSqlite()) {
            $pdo->exec('PRAGMA busy_timeout=15000');   // must come before anything that locks
            if (strtolower((string)$pdo->query('PRAGMA journal_mode')->fetchColumn()) !== 'wal') {
                $pdo->exec('PRAGMA journal_mode=WAL');
            }
            $has = $pdo->query("SELECT 1 FROM sqlite_master WHERE type='table' AND name='rate_hits'")->fetchColumn();
            $hasFx = $pdo->query("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fixtures'")->fetchColumn();
            if (!$has || !$hasFx) self::migrate();
        } else {
            self::migrate();
        }
        return $pdo;
    }

    private static function isSqlite(): bool
    {
        return strpos(self::$cfg['db']['dsn'], 'sqlite:') === 0;
    }

    private static function migrate(): void
    {
        $pdo = self::$pdo;
        $pk = self::isSqlite() ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY';
        $pdo->exec("CREATE TABLE IF NOT EXISTS reservations (
            id $pk,
            code VARCHAR(16) NOT NULL UNIQUE,
            venue VARCHAR(20) NOT NULL,
            table_id VARCHAR(10) NOT NULL,
            guests INT NOT NULL,
            res_date VARCHAR(10) NOT NULL,
            start_min INT NOT NULL,
            end_min INT NOT NULL,
            name VARCHAR(100) NOT NULL,
            phone VARCHAR(20) NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'confirmed',
            source VARCHAR(20) NOT NULL DEFAULT 'web',
            is_test INT NOT NULL DEFAULT 0,
            lang VARCHAR(2) NOT NULL DEFAULT 'hu',
            notes VARCHAR(500) NULL,
            created_at VARCHAR(25) NOT NULL,
            updated_at VARCHAR(25) NOT NULL,
            cancelled_at VARCHAR(25) NULL,
            anonymized_at VARCHAR(25) NULL
        )");
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_res_slot ON reservations (venue, res_date, table_id, status)');
        $pdo->exec("CREATE TABLE IF NOT EXISTS reservation_log (
            id $pk,
            reservation_id INT NOT NULL,
            action VARCHAR(20) NOT NULL,
            actor VARCHAR(20) NOT NULL,
            details TEXT NULL,
            at VARCHAR(25) NOT NULL
        )");
        $pdo->exec("CREATE TABLE IF NOT EXISTS rate_hits (
            bucket VARCHAR(80) NOT NULL,
            at INT NOT NULL
        )");
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_rate ON rate_hits (bucket, at)');
        // Sport Bar matches shown on the website. source: auto (monthly import) | staff; locked = staff changed it, the import keeps it.
        $pdo->exec("CREATE TABLE IF NOT EXISTS fixtures (
            id $pk,
            ext_key VARCHAR(120) NULL UNIQUE,
            sport VARCHAR(20) NOT NULL DEFAULT 'football',
            competition VARCHAR(60) NOT NULL,
            home VARCHAR(60) NOT NULL,
            away VARCHAR(60) NOT NULL,
            fx_date VARCHAR(10) NOT NULL,
            fx_time VARCHAR(5) NOT NULL,
            duration_min INT NOT NULL DEFAULT 120,
            source VARCHAR(10) NOT NULL DEFAULT 'staff',
            locked INT NOT NULL DEFAULT 0,
            hidden INT NOT NULL DEFAULT 0,
            updated_at VARCHAR(25) NOT NULL
        )");
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_fx_date ON fixtures (fx_date, fx_time)');
        $pdo->exec('CREATE TABLE IF NOT EXISTS meta (k VARCHAR(40) PRIMARY KEY, v TEXT NULL)');
    }

    public static function now(): string
    {
        return date('Y-m-d H:i:s');
    }

    // ---------- helpers ----------
    public static function toMin(string $hhmm): int
    {
        [$h, $m] = array_map('intval', explode(':', $hhmm));
        return $h * 60 + $m;
    }

    public static function toHHMM(int $min): string
    {
        return sprintf('%02d:%02d', intdiv($min, 60), $min % 60);
    }

    public static function venue(string $v): array
    {
        if (!isset(self::$venues[$v], self::$cfg['venues'][$v])) throw new UserError('bad_venue');
        return self::$venues[$v];
    }

    public static function table(string $venue, string $tableId): array
    {
        foreach (self::venue($venue)['tables'] as $t) {
            if ($t['id'] === $tableId) return $t;
        }
        throw new UserError('bad_table');
    }

    public static function maxSeats(string $venue): int
    {
        return max(array_column(self::venue($venue)['tables'], 'seats'));
    }

    /** Guests may book a table with enough seats and at most max_empty_seats empty ones; staff only need enough seats. */
    public static function suitable(array $t, int $guests, bool $staff = false): bool
    {
        if ($guests < 1 || $guests > $t['seats']) return false;
        if ($staff) return true;
        $me = self::$cfg['max_empty_seats'];
        return $me === null || ($t['seats'] - $guests) <= (int)$me;
    }

    /** 'closed' or 'walkin' (open, but no bookings) for special days, else null. */
    public static function dayNotice(string $venue, string $date): ?string
    {
        $vc = self::$cfg['venues'][$venue] ?? [];
        if (in_array($date, $vc['closed_dates'] ?? [], true)) return 'closed';
        if (in_array($date, $vc['walkin_dates'] ?? [], true)) return 'walkin';
        return null;
    }

    /** Valid start times (minutes) for a venue/date, honouring hours, lead time and closed dates. */
    public static function slots(string $venue, string $date, bool $ignoreLead = false): array
    {
        self::venue($venue);
        $vc = self::$cfg['venues'][$venue];
        $d = self::parseDate($date);
        if (self::dayNotice($venue, $date)) return [];   // closed or walk-in only
        $today = new DateTimeImmutable('today');
        if (!$ignoreLead) {
            if ($d < $today) return [];
            if ($d > $today->modify('+' . (int)self::$cfg['max_days_ahead'] . ' days')) return [];
        }
        $h = $vc['hours'][(int)$d->format('N')] ?? null;
        if (!$h) return [];
        $open = self::toMin($h[0]);
        if (!empty($vc['first_booking'])) $open = max($open, self::toMin($vc['first_booking']));   // first bookable time
        $close = self::toMin($h[1]);
        $last = $close - (int)$vc['last_start_before_close_min'];
        $step = (int)self::$cfg['slot_interval_min'];
        $earliest = -1;
        if (!$ignoreLead && $d == $today) {
            $earliest = (int)date('G') * 60 + (int)date('i') + (int)self::$cfg['min_lead_min'];
        }
        $out = [];
        for ($m = $open; $m <= $last; $m += $step) {
            if ($m >= $earliest) $out[] = $m;
        }
        return $out;
    }

    public static function parseDate(string $date): DateTimeImmutable
    {
        $d = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if (!$d || $d->format('Y-m-d') !== $date) throw new UserError('bad_date');
        return $d;
    }

    public static function duration(string $venue): int
    {
        return (int)self::$cfg['venues'][$venue]['duration_min'];
    }

    /** Table ids already booked for an overlapping period. */
    public static function bookedTables(string $venue, string $date, int $start, int $end, ?int $excludeId = null): array
    {
        $sql = "SELECT DISTINCT table_id FROM reservations
                WHERE venue = ? AND res_date = ? AND status = 'confirmed'
                AND start_min < ? AND end_min > ?";
        $args = [$venue, $date, $end, $start];
        if ($excludeId !== null) {
            $sql .= ' AND id <> ?';
            $args[] = $excludeId;
        }
        $st = self::db()->prepare($sql);
        $st->execute($args);
        return array_column($st->fetchAll(), 'table_id');
    }

    /** State of every table for venue/date/time/guests: available | booked | unsuitable. */
    public static function tableStates(string $venue, string $date, int $start, int $guests, ?int $excludeId = null, bool $staff = false): array
    {
        $end = $start + self::duration($venue);
        $booked = array_flip(self::bookedTables($venue, $date, $start, $end, $excludeId));
        $out = [];
        foreach (self::venue($venue)['tables'] as $t) {
            $state = isset($booked[$t['id']]) ? 'booked' : (self::suitable($t, $guests, $staff) ? 'available' : 'unsuitable');
            $out[] = ['id' => $t['id'], 'seats' => $t['seats'], 'state' => $state];
        }
        return $out;
    }

    /** Slots for a day with the number of suitable free tables at each time. */
    public static function daySlots(string $venue, string $date, int $guests, ?int $excludeId = null, bool $ignoreLead = false): array
    {
        $out = [];
        foreach (self::slots($venue, $date, $ignoreLead) as $m) {
            $free = 0;
            foreach (self::tableStates($venue, $date, $m, $guests, $excludeId) as $s) {
                if ($s['state'] === 'available') $free++;
            }
            $out[] = ['time' => self::toHHMM($m), 'free' => $free];
        }
        return $out;
    }

    // ---------- validation ----------
    public static function cleanName($v): string
    {
        $v = is_string($v) ? trim(preg_replace('/\s+/u', ' ', $v)) : '';
        $len = mb_strlen($v);
        if ($len < 2 || $len > 80 || preg_match('/[<>{}\[\]\\\\\/=;@#$%^*_|~`"]|\p{C}/u', $v)) throw new UserError('bad_name');
        return $v;
    }

    public static function cleanPhone($v): string
    {
        $v = is_string($v) ? trim($v) : '';
        if (!preg_match('/^\+?[0-9 ()\-.\/]{7,24}$/', $v)) throw new UserError('bad_phone');
        $digits = preg_replace('/\D/', '', $v);
        if (strpos($v, '+') === 0) $n = '+' . $digits;
        elseif (strpos($digits, '00') === 0) $n = '+' . substr($digits, 2);
        elseif (strpos($digits, '06') === 0) $n = '+36' . substr($digits, 2);   // Hungarian 06 prefix
        elseif (strpos($digits, '36') === 0 && strlen($digits) >= 10) $n = '+' . $digits;
        else $n = '+36' . $digits;
        $len = strlen($n) - 1;
        if ($len < 8 || $len > 15) throw new UserError('bad_phone');
        return $n;
    }

    public static function cleanGuests($v, string $venue): int
    {
        if (!is_int($v) && !(is_string($v) && ctype_digit($v))) throw new UserError('bad_guests');
        $g = (int)$v;
        if ($g < 1 || $g > self::maxSeats($venue)) throw new UserError('bad_guests');
        return $g;
    }

    public static function cleanTime($v, string $venue, string $date, bool $ignoreLead = false): int
    {
        if (!is_string($v) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $v)) throw new UserError('bad_time');
        $m = self::toMin($v);
        if (!in_array($m, self::slots($venue, $date, $ignoreLead), true)) throw new UserError('time_unavailable');
        return $m;
    }

    public static function newCode(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
            $c = 'MV-';
            for ($i = 0; $i < 7; $i++) $c .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            $st = self::db()->prepare('SELECT 1 FROM reservations WHERE code = ?');
            $st->execute([$c]);
            $exists = $st->fetchColumn();
            $st->closeCursor();
        } while ($exists);
        return $c;
    }

    // ---------- writes (double-booking safe) ----------
    private static function begin(): void
    {
        if (self::isSqlite()) self::db()->exec('BEGIN IMMEDIATE');   // one writer at a time
        else self::db()->beginTransaction();
    }

    private static function commit(): void
    {
        if (self::isSqlite()) self::db()->exec('COMMIT');
        else self::db()->commit();
    }

    private static function rollback(): void
    {
        try {
            if (self::isSqlite()) self::db()->exec('ROLLBACK');
            elseif (self::db()->inTransaction()) self::db()->rollBack();
        } catch (Throwable $e) {
        }
    }

    /** Re-checks availability inside a write lock, so the same table can never be booked twice. */
    private static function assertFree(string $venue, string $date, int $start, string $tableId, int $guests, ?int $excludeId, bool $staff = false): void
    {
        $t = self::table($venue, $tableId);
        if (!self::suitable($t, $guests, $staff)) throw new UserError('table_unsuitable');
        if (!self::isSqlite()) {
            // MySQL: lock the rows of that table/day
            $st = self::db()->prepare("SELECT id FROM reservations WHERE venue=? AND res_date=? AND table_id=? FOR UPDATE");
            $st->execute([$venue, $date, $tableId]);
        }
        $booked = self::bookedTables($venue, $date, $start, $start + self::duration($venue), $excludeId);
        if (in_array($tableId, $booked, true)) throw new UserError('table_taken');
    }

    /**
     * Guests may hold one active booking per phone number per day (restaurant and bar together).
     * Staff can add more. Only the venue and time of the existing booking are returned, never its code.
     */
    private static function assertOnePerDay(string $phone, string $date, ?int $excludeId): void
    {
        $st = self::db()->prepare("SELECT venue, start_min FROM reservations
            WHERE phone=? AND res_date=? AND status='confirmed' AND id<>? ORDER BY start_min LIMIT 1");
        $st->execute([$phone, $date, $excludeId ?? 0]);
        $r = $st->fetch();
        if ($r) {
            throw new UserError('already_booked', 409, ['existing' => [
                'venue' => $r['venue'], 'date' => $date, 'time' => self::toHHMM((int)$r['start_min']),
            ]]);
        }
    }

    public static function create(array $in, string $source = 'web', bool $staff = false): array
    {
        $venue = is_string($in['venue'] ?? null) ? $in['venue'] : '';
        self::venue($venue);
        $date = is_string($in['date'] ?? null) ? $in['date'] : '';
        self::parseDate($date);
        $guests = self::cleanGuests($in['guests'] ?? null, $venue);
        $start = self::cleanTime($in['time'] ?? null, $venue, $date, $staff);
        $tableId = is_string($in['table'] ?? null) ? $in['table'] : '';
        $name = self::cleanName($in['name'] ?? null);
        $phone = self::cleanPhone($in['phone'] ?? null);
        $lang = ($in['lang'] ?? 'hu') === 'en' ? 'en' : 'hu';
        $isTest = !empty(self::$cfg['test_mode']) ? 1 : 0;

        self::begin();
        try {
            if (!$staff) self::assertOnePerDay($phone, $date, null);
            self::assertFree($venue, $date, $start, $tableId, $guests, null, $staff);
            $code = self::newCode();
            $now = self::now();
            $st = self::db()->prepare('INSERT INTO reservations
                (code, venue, table_id, guests, res_date, start_min, end_min, name, phone, status, source, is_test, lang, created_at, updated_at)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
            $st->execute([$code, $venue, $tableId, $guests, $date, $start, $start + self::duration($venue),
                $name, $phone, 'confirmed', $source, $isTest, $lang, $now, $now]);
            $id = (int)self::db()->lastInsertId();
            self::log($id, 'create', $source, null);
            self::commit();
        } catch (Throwable $e) {
            self::rollback();
            throw $e;
        }
        $out = self::get($id);
        self::notify('new', $out);
        return $out;
    }

    public static function modify(int $id, array $in, string $actor, bool $staff = false): array
    {
        $r = self::getRow($id);
        if ($r['status'] !== 'confirmed') throw new UserError('not_active');
        $venue = $r['venue'];
        $date = is_string($in['date'] ?? null) ? $in['date'] : $r['res_date'];
        self::parseDate($date);
        $guests = isset($in['guests']) ? self::cleanGuests($in['guests'], $venue) : (int)$r['guests'];
        $time = $in['time'] ?? self::toHHMM((int)$r['start_min']);
        $start = self::cleanTime($time, $venue, $date, $staff);
        $tableId = is_string($in['table'] ?? null) ? $in['table'] : $r['table_id'];
        $name = isset($in['name']) ? self::cleanName($in['name']) : $r['name'];
        $phone = isset($in['phone']) ? self::cleanPhone($in['phone']) : $r['phone'];

        $changes = [];
        self::begin();
        try {
            if (!$staff && $date !== $r['res_date']) self::assertOnePerDay($phone, $date, $id);
            self::assertFree($venue, $date, $start, $tableId, $guests, $id, $staff);
            $st = self::db()->prepare('UPDATE reservations SET table_id=?, guests=?, res_date=?, start_min=?, end_min=?, name=?, phone=?, updated_at=? WHERE id=?');
            $st->execute([$tableId, $guests, $date, $start, $start + self::duration($venue), $name, $phone, self::now(), $id]);
            $changes = [];
            foreach (['table_id' => $tableId, 'guests' => $guests, 'res_date' => $date, 'start_min' => $start] as $k => $v) {
                if ((string)$r[$k] !== (string)$v) $changes[$k] = [$r[$k], $v];
            }
            self::log($id, 'modify', $actor, $changes);
            self::commit();
        } catch (Throwable $e) {
            self::rollback();
            throw $e;
        }
        $out = self::get($id);
        if ($changes) self::notify('changed', $out, self::present($r));
        return $out;
    }

    public static function cancel(int $id, string $actor): array
    {
        $r = self::getRow($id);
        if ($r['status'] !== 'confirmed') throw new UserError('not_active');
        $now = self::now();
        $st = self::db()->prepare("UPDATE reservations SET status='cancelled', cancelled_at=?, updated_at=? WHERE id=? AND status='confirmed'");
        $st->execute([$now, $now, $id]);
        self::log($id, 'cancel', $actor, null);
        $out = self::get($id);
        self::notify('cancelled', $out);
        return $out;
    }

    private static function log(int $id, string $action, string $actor, ?array $details): void
    {
        $st = self::db()->prepare('INSERT INTO reservation_log (reservation_id, action, actor, details, at) VALUES (?,?,?,?,?)');
        $st->execute([$id, $action, $actor, $details ? json_encode($details) : null, self::now()]);
    }

    // ---------- reads ----------
    public static function getRow(int $id): array
    {
        $st = self::db()->prepare('SELECT * FROM reservations WHERE id = ?');
        $st->execute([$id]);
        $r = $st->fetch();
        if (!$r) throw new UserError('not_found');
        return $r;
    }

    public static function get(int $id): array
    {
        return self::present(self::getRow($id));
    }

    /** Customer lookup: reservation code + phone must both match. */
    public static function findByCodePhone($code, $phone): array
    {
        $code = is_string($code) ? strtoupper(trim($code)) : '';
        if (strpos($code, 'MV-') !== 0) $code = 'MV-' . $code;
        if (!preg_match('/^MV-[A-Z0-9]{7}$/', $code)) throw new UserError('not_found');
        try {
            $phone = self::cleanPhone($phone);
        } catch (UserError $e) {
            throw new UserError('not_found');
        }
        $st = self::db()->prepare('SELECT * FROM reservations WHERE code = ?');
        $st->execute([$code]);
        $r = $st->fetch();
        if (!$r || !hash_equals($r['phone'], $phone)) throw new UserError('not_found');
        return $r;
    }

    public static function present(array $r): array
    {
        return [
            'id' => (int)$r['id'],
            'code' => $r['code'],
            'venue' => $r['venue'],
            'table' => $r['table_id'],
            'guests' => (int)$r['guests'],
            'date' => $r['res_date'],
            'time' => self::toHHMM((int)$r['start_min']),
            'end' => self::toHHMM((int)$r['end_min']),
            'name' => $r['name'],
            'phone' => $r['phone'],
            'status' => $r['status'],
            'source' => $r['source'],
            'is_test' => (int)$r['is_test'],
            'created_at' => $r['created_at'],
            'updated_at' => $r['updated_at'],
            'cancelled_at' => $r['cancelled_at'],
        ];
    }

    public static function listDay(string $venue, string $date, bool $withCancelled): array
    {
        self::venue($venue);
        self::parseDate($date);
        $sql = 'SELECT * FROM reservations WHERE venue = ? AND res_date = ?' . ($withCancelled ? '' : " AND status = 'confirmed'") . ' ORDER BY start_min, table_id';
        $st = self::db()->prepare($sql);
        $st->execute([$venue, $date]);
        return array_map([self::class, 'present'], $st->fetchAll());
    }

    /** Staff list: confirmed bookings in a date range, one venue or all, optional text search. */
    /** All-time figures for the owner (cancelled bookings are not counted, except in 'cancelled'). */
    public static function overview(): array
    {
        $db = self::db();
        $today = date('Y-m-d');
        $m0 = date('Y-m-01'); $m1 = date('Y-m-01', strtotime('first day of last month')); $m1end = date('Y-m-t', strtotime('first day of last month'));
        $one = function (string $where, array $args = []) use ($db) {
            $st = $db->prepare("SELECT COUNT(*) n, COALESCE(SUM(guests),0) g FROM reservations WHERE status='confirmed' AND $where");
            $st->execute($args); $r = $st->fetch(); $st->closeCursor();
            return ['bookings' => (int)$r['n'], 'guests' => (int)$r['g']];
        };
        $st = $db->query("SELECT COUNT(*) FROM reservations WHERE status='cancelled'"); $cancelled = (int)$st->fetchColumn(); $st->closeCursor();
        $st = $db->query("SELECT MIN(res_date) FROM reservations WHERE status='confirmed'"); $since = $st->fetchColumn() ?: null; $st->closeCursor();
        return [
            'total' => $one('1=1'),
            'past' => $one('res_date < ?', [$today]),
            'upcoming' => $one('res_date >= ?', [$today]),
            'thisMonth' => $one('res_date >= ? AND res_date <= ?', [$m0, date('Y-m-t')]),
            'lastMonth' => $one('res_date >= ? AND res_date <= ?', [$m1, $m1end]),
            'restaurant' => $one("venue = 'restaurant'"),
            'bar' => $one("venue = 'bar'"),
            'online' => $one("source = 'web'"),
            'cancelled' => $cancelled,
            'since' => $since,
        ];
    }

    public static function listRange(?string $venue, string $from, string $to, string $q = '', bool $withCancelled = false): array
    {
        if ($venue !== null) self::venue($venue);
        self::parseDate($from);
        self::parseDate($to);
        if ($to < $from) [$from, $to] = [$to, $from];
        if ((int)self::parseDate($from)->diff(self::parseDate($to))->days > 400) throw new UserError('bad_range');
        $sql = "SELECT * FROM reservations WHERE status " . ($withCancelled ? "IN ('confirmed','cancelled')" : "= 'confirmed'") . " AND res_date >= ? AND res_date <= ?";
        $args = [$from, $to];
        if ($venue !== null) { $sql .= ' AND venue = ?'; $args[] = $venue; }
        $q = trim(mb_substr($q, 0, 60));
        if ($q !== '') {
            // name / booking code contain the text, the table is exactly it, or the phone contains its digits
            $like = '%' . strtr($q, ['\\' => '\\\\', '%' => '\%', '_' => '\_']) . '%';
            $cond = ["name LIKE ? ESCAPE '\\'", "code LIKE ? ESCAPE '\\'", 'UPPER(table_id) = ?'];
            array_push($args, $like, $like, strtoupper($q));
            $digits = preg_replace('/\D/', '', $q);
            if (strpos($digits, '06') === 0) $digits = '36' . substr($digits, 2);   // 06 30… = +36 30…
            if (strlen($digits) >= 3) { $cond[] = 'phone LIKE ?'; $args[] = '%' . $digits . '%'; }
            $sql .= ' AND (' . implode(' OR ', $cond) . ')';
        }
        $sql .= ' ORDER BY res_date, start_min, venue, table_id LIMIT 2000';
        $st = self::db()->prepare($sql);
        $st->execute($args);
        return array_map([self::class, 'present'], $st->fetchAll());
    }

    // ---------- Sport Bar matches ----------
    private static function cleanFixture(array $in): array
    {
        $s = function ($v, $max) { $v = is_string($v) ? trim(preg_replace('/\s+/u', ' ', $v)) : ''; if ($v === '' || mb_strlen($v) > $max || preg_match('/[<>{}\\\\]|\p{C}/u', $v)) throw new UserError('bad_fixture'); return $v; };
        $date = is_string($in['date'] ?? null) ? $in['date'] : '';
        self::parseDate($date);
        $time = is_string($in['time'] ?? null) ? $in['time'] : '';
        if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time)) throw new UserError('bad_time');
        $sport = in_array($in['sport'] ?? 'football', ['football', 'basketball', 'handball', 'other'], true) ? ($in['sport'] ?? 'football') : 'other';
        $dur = (int)($in['duration'] ?? 120);
        return ['sport' => $sport, 'competition' => $s($in['competition'] ?? '', 60), 'home' => $s($in['home'] ?? '', 60), 'away' => $s($in['away'] ?? '', 60),
            'fx_date' => $date, 'fx_time' => $time, 'duration_min' => max(30, min(300, $dur ?: 120))];
    }

    /** Matches from $from (YYYY-MM-DD) for $days days. Website: $live = true hides hidden ones and finished ones. */
    public static function fixtures(string $from, int $days, bool $live): array
    {
        self::importFixturesIfNew();
        self::parseDate($from);
        $to = (new DateTimeImmutable($from))->modify('+' . max(0, $days) . ' days')->format('Y-m-d');
        $st = self::db()->prepare('SELECT * FROM fixtures WHERE fx_date >= ? AND fx_date <= ?' . ($live ? ' AND hidden = 0' : '') . ' ORDER BY fx_date, fx_time, competition, home');
        $st->execute([$from, $to]);
        $now = time();
        $out = [];
        foreach ($st->fetchAll() as $r) {
            $end = strtotime($r['fx_date'] . ' ' . $r['fx_time']) + 60 * (int)$r['duration_min'];
            if ($live && $end < $now) continue;   // finished
            $out[] = ['id' => (int)$r['id'], 'sport' => $r['sport'], 'competition' => $r['competition'], 'home' => $r['home'], 'away' => $r['away'],
                'date' => $r['fx_date'], 'time' => $r['fx_time'], 'duration' => (int)$r['duration_min'], 'source' => $r['source'],
                'locked' => (int)$r['locked'], 'hidden' => (int)$r['hidden'], 'live' => !$live ? null : ($now >= strtotime($r['fx_date'] . ' ' . $r['fx_time']))];
        }
        return $out;
    }

    /** Staff add/edit. Editing an imported match locks it so the monthly import never overwrites it. */
    public static function saveFixture(array $in): int
    {
        $f = self::cleanFixture($in);
        $id = (int)($in['id'] ?? 0);
        $now = self::now();
        if ($id > 0) {
            $st = self::db()->prepare('UPDATE fixtures SET sport=?, competition=?, home=?, away=?, fx_date=?, fx_time=?, duration_min=?, locked=1, hidden=?, updated_at=? WHERE id=?');
            $st->execute([$f['sport'], $f['competition'], $f['home'], $f['away'], $f['fx_date'], $f['fx_time'], $f['duration_min'], !empty($in['hidden']) ? 1 : 0, $now, $id]);
            if (!$st->rowCount()) throw new UserError('not_found');
            return $id;
        }
        $st = self::db()->prepare("INSERT INTO fixtures (sport, competition, home, away, fx_date, fx_time, duration_min, source, locked, hidden, updated_at) VALUES (?,?,?,?,?,?,?, 'staff', 1, 0, ?)");
        $st->execute([$f['sport'], $f['competition'], $f['home'], $f['away'], $f['fx_date'], $f['fx_time'], $f['duration_min'], $now]);
        return (int)self::db()->lastInsertId();
    }

    public static function setFixtureHidden(int $id, bool $hidden): void
    {
        $st = self::db()->prepare('UPDATE fixtures SET hidden=?, locked=1, updated_at=? WHERE id=?');
        $st->execute([$hidden ? 1 : 0, self::now(), $id]);
    }

    public static function deleteFixture(int $id): void
    {
        // an imported match is only hidden (otherwise the next import would bring it back)
        $st = self::db()->prepare("UPDATE fixtures SET hidden=1, locked=1, updated_at=? WHERE id=? AND source='auto'");
        $st->execute([self::now(), $id]);
        if (!$st->rowCount()) self::db()->prepare("DELETE FROM fixtures WHERE id=? AND source='staff'")->execute([$id]);
    }

    /**
     * Monthly import: data/fixtures-import.json, uploaded by the scheduled task.
     * {"range":{"from":"YYYY-MM-DD","to":"YYYY-MM-DD"},"fixtures":[{"key","sport","competition","home","away","date","time","duration"}]}
     * Inside the range: new matches are added, changed times are updated, imported matches that are no longer listed are removed.
     * Matches staff added or changed (locked) are never touched.
     */
    public static function importFixturesIfNew(bool $force = false): ?array
    {
        $file = __DIR__ . '/data/fixtures-import.json';
        if (!is_file($file)) return null;
        $sig = filemtime($file) . ':' . filesize($file);
        $db = self::db();
        $st = $db->prepare("SELECT v FROM meta WHERE k='fixtures_import'");
        $st->execute();
        $last = $st->fetchColumn();
        $st->closeCursor();
        if (!$force && $last === $sig) return null;
        $j = json_decode((string)file_get_contents($file), true);
        $res = ['added' => 0, 'updated' => 0, 'removed' => 0, 'skipped' => 0];
        if (!is_array($j) || !is_array($j['fixtures'] ?? null) || !isset($j['range']['from'], $j['range']['to'])) { error_log('[fixtures] import file invalid'); return null; }
        self::parseDate($j['range']['from']);
        self::parseDate($j['range']['to']);
        $res['filtered'] = 0;
        // 1) valid matches only
        $cand = [];
        foreach ($j['fixtures'] as $in) {
            try { $f = self::cleanFixture(is_array($in) ? $in : []); } catch (UserError $e) { $res['skipped']++; continue; }
            $latest = !empty($in['important']) ? self::$cfg['fixtures']['latest_kickoff_important'] : self::$cfg['fixtures']['latest_kickoff'];
            if ($f['fx_time'] > $latest) { $res['skipped']++; continue; }   // too late for the bar
            $key = is_string($in['key'] ?? null) && preg_match('/^[a-z0-9._:-]{3,120}$/', $in['key']) ? $in['key'] : null;
            if (!$key) { $res['skipped']++; continue; }
            $cand[] = [$key, $f, !empty($in['important'])];
        }
        // 2) only matches with a big club (or marked very important), at most max_per_day a day
        $before = count($cand);
        $cand = self::pickTopFixtures($cand);
        $res['filtered'] = $before - count($cand);
        self::begin();
        try {
            $seen = [];
            foreach ($cand as [$key, $f]) {
                $seen[$key] = 1;
                $q = $db->prepare('SELECT id, locked, fx_date, fx_time FROM fixtures WHERE ext_key = ?');
                $q->execute([$key]);
                $row = $q->fetch();
                $q->closeCursor();
                if (!$row) {
                    $db->prepare("INSERT INTO fixtures (ext_key, sport, competition, home, away, fx_date, fx_time, duration_min, source, locked, hidden, updated_at) VALUES (?,?,?,?,?,?,?,?, 'auto', 0, 0, ?)")
                        ->execute([$key, $f['sport'], $f['competition'], $f['home'], $f['away'], $f['fx_date'], $f['fx_time'], $f['duration_min'], self::now()]);
                    $res['added']++;
                } elseif (!(int)$row['locked']) {
                    $db->prepare('UPDATE fixtures SET sport=?, competition=?, home=?, away=?, fx_date=?, fx_time=?, duration_min=?, updated_at=? WHERE id=?')
                        ->execute([$f['sport'], $f['competition'], $f['home'], $f['away'], $f['fx_date'], $f['fx_time'], $f['duration_min'], self::now(), $row['id']]);
                    if ($row['fx_date'] !== $f['fx_date'] || $row['fx_time'] !== $f['fx_time']) $res['updated']++;
                }
            }
            $q = $db->prepare("SELECT id, ext_key FROM fixtures WHERE source='auto' AND locked=0 AND fx_date >= ? AND fx_date <= ?");
            $q->execute([$j['range']['from'], $j['range']['to']]);
            foreach ($q->fetchAll() as $r) {
                if (!isset($seen[$r['ext_key']])) { $db->prepare('DELETE FROM fixtures WHERE id=?')->execute([$r['id']]); $res['removed']++; }
            }
            $db->prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('fixtures_import', ?)")->execute([$sig]);
            $db->prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('fixtures_import_result', ?)")->execute([json_encode($res + ['at' => self::now(), 'range' => $j['range']])]);
            self::commit();
        } catch (Throwable $e) {
            self::rollback();
            throw $e;
        }
        return $res;
    }

    /** Accent-, case- and punctuation-free club name for comparing spellings ("Atlético Madrid" = "atleticomadrid"). */
    public static function clubKey(string $name): string
    {
        $map = ['á'=>'a','à'=>'a','â'=>'a','ä'=>'a','ã'=>'a','å'=>'a','é'=>'e','è'=>'e','ê'=>'e','ë'=>'e','í'=>'i','ì'=>'i','î'=>'i','ï'=>'i',
            'ó'=>'o','ò'=>'o','ô'=>'o','ö'=>'o','õ'=>'o','ő'=>'o','ø'=>'o','ú'=>'u','ù'=>'u','û'=>'u','ü'=>'u','ű'=>'u','ñ'=>'n','ç'=>'c',
            'ş'=>'s','š'=>'s','ś'=>'s','ž'=>'z','ź'=>'z','ż'=>'z','č'=>'c','ć'=>'c','ň'=>'n','ń'=>'n','ř'=>'r','ł'=>'l','ğ'=>'g','ı'=>'i','ß'=>'ss','æ'=>'ae'];
        return preg_replace('/[^a-z0-9]/', '', strtr(mb_strtolower($name, 'UTF-8'), $map));
    }

    /** Keeps matches where at least one top club plays (or marked important); big-vs-big and European nights first, max_per_day a day. */
    private static function pickTopFixtures(array $cand): array
    {
        $cfg = self::$cfg['fixtures'];
        if (empty($cfg['top_clubs'])) return $cand;
        $top = [];
        foreach ($cfg['top_clubs'] as $c) $top[self::clubKey($c)] = 1;
        $prio = ['Champions League' => 0, 'Europa League' => 1, 'Premier League' => 2, 'La Liga' => 3, 'Serie A' => 4, 'Bundesliga' => 5];
        $byDay = [];
        foreach ($cand as $c) {
            [, $f, $imp] = $c;
            $n = (int)isset($top[self::clubKey($f['home'])]) + (int)isset($top[self::clubKey($f['away'])]);
            if ($n === 0 && !$imp) continue;
            $byDay[$f['fx_date']][] = [($imp ? 0 : 10) + (2 - $n) * 10 + ($prio[$f['competition']] ?? 9), $f['fx_time'], $c];
        }
        $max = max(1, (int)($cfg['max_per_day'] ?? 4));
        $out = [];
        foreach ($byDay as $list) {
            usort($list, function ($a, $b) { return [$a[0], $a[1]] <=> [$b[0], $b[1]]; });
            foreach (array_slice($list, 0, $max) as $x) $out[] = $x[2];
        }
        return $out;
    }

    // ---------- Telegram alerts for staff (owner 2026-12-10) ----------
    // Bot token and connected chats are kept in the private database (meta table), set on the staff page.
    // The token is never sent back to a browser. Sending never blocks or breaks a booking.
    private static function metaGet(string $k): ?string
    {
        $st = self::db()->prepare('SELECT v FROM meta WHERE k = ?');
        $st->execute([$k]);
        $v = $st->fetchColumn();
        $st->closeCursor();
        return $v === false ? null : (string)$v;
    }

    private static function metaSet(string $k, ?string $v): void
    {
        if ($v === null) { self::db()->prepare('DELETE FROM meta WHERE k = ?')->execute([$k]); return; }
        self::db()->prepare(self::isSqlite() ? 'INSERT OR REPLACE INTO meta (k, v) VALUES (?, ?)' : 'REPLACE INTO meta (k, v) VALUES (?, ?)')->execute([$k, $v]);
    }

    /** Calls the Telegram Bot API (POST, 5 s timeout). Returns the decoded answer, or null. */
    private static function tgCall(string $method, array $params = [], ?string $token = null): ?array
    {
        $token = $token ?? self::metaGet('tg_token');
        if (!$token || !function_exists('curl_init')) return null;
        $ch = curl_init('https://api.telegram.org/bot' . $token . '/' . $method);
        curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $params, CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 5, CURLOPT_SSL_VERIFYPEER => true]);
        $r = curl_exec($ch);
        curl_close($ch);
        $j = is_string($r) ? json_decode($r, true) : null;
        return is_array($j) ? $j : null;
    }

    public static function tgStatus(): array
    {
        $chats = json_decode(self::metaGet('tg_chats') ?? '[]', true) ?: [];
        return ['hasToken' => (bool)self::metaGet('tg_token'), 'bot' => self::metaGet('tg_bot'), 'chats' => array_values($chats)];
    }

    public static function tgSetToken(string $token): array
    {
        $token = trim($token);
        if ($token === '') { self::metaSet('tg_token', null); self::metaSet('tg_bot', null); self::metaSet('tg_chats', null); return self::tgStatus(); }
        if (!preg_match('/^\d{5,15}:[A-Za-z0-9_-]{30,60}$/', $token)) throw new UserError('tg_bad_token');
        $me = self::tgCall('getMe', [], $token);
        if (empty($me['ok'])) throw new UserError('tg_bad_token');
        self::metaSet('tg_token', $token);
        self::metaSet('tg_bot', (string)($me['result']['username'] ?? ''));
        return self::tgStatus();
    }

    /** Chats that recently wrote to the bot (the manager presses Start / sends any message first). */
    public static function tgFindChats(): array
    {
        $u = self::tgCall('getUpdates', ['limit' => 100, 'allowed_updates' => '["message","my_chat_member"]']);
        if (empty($u['ok'])) throw new UserError('tg_unreachable');
        $found = [];
        foreach ($u['result'] ?? [] as $up) {
            $c = $up['message']['chat'] ?? $up['my_chat_member']['chat'] ?? null;
            if (!$c || !isset($c['id'])) continue;
            $title = $c['title'] ?? trim(($c['first_name'] ?? '') . ' ' . ($c['last_name'] ?? '')) ?: ($c['username'] ?? (string)$c['id']);
            $found[(string)$c['id']] = ['id' => (string)$c['id'], 'title' => mb_substr($title, 0, 60), 'type' => (string)($c['type'] ?? '')];
        }
        return array_values($found);
    }

    public static function tgSaveChat(string $id, string $title, array $venues): array
    {
        if (!preg_match('/^-?\d{1,20}$/', $id)) throw new UserError('bad_request');
        $venues = array_values(array_intersect(array_keys(self::$venues), $venues));
        $chats = self::tgStatus()['chats'];
        $chats = array_values(array_filter($chats, fn($c) => $c['id'] !== $id));
        if ($venues) $chats[] = ['id' => $id, 'title' => mb_substr(trim($title), 0, 60), 'venues' => $venues];
        self::metaSet('tg_chats', json_encode($chats, JSON_UNESCAPED_UNICODE));
        return self::tgStatus();
    }

    public static function tgTest(): int
    {
        $n = 0;
        foreach (self::tgStatus()['chats'] as $c) {
            $r = self::tgCall('sendMessage', ['chat_id' => $c['id'], 'text' => "✅ Mia Valentina – booking alerts are working.\nEvery new, changed and cancelled booking will arrive here."]);
            if (!empty($r['ok'])) $n++;
        }
        return $n;
    }

    /** The match on the big screens during a bar booking (kick-off from 30 min before the start to the end), if any. */
    private static function matchFor(array $b): ?array
    {
        if ($b['venue'] !== 'bar') return null;
        $toMin = fn($t) => (int)substr($t, 0, 2) * 60 + (int)substr($t, 3, 2);
        $start = $toMin($b['time']); $end = $toMin($b['end']);
        $best = null;
        $st = self::db()->prepare('SELECT * FROM fixtures WHERE fx_date = ? AND hidden = 0 ORDER BY fx_time');
        $st->execute([$b['date']]);
        foreach ($st->fetchAll() as $f) {
            $ko = $toMin($f['fx_time']);
            if ($ko >= $start - 30 && $ko < $end && (!$best || abs($ko - $start) < abs($toMin($best['fx_time']) - $start))) $best = $f;
        }
        return $best ? ['home' => $best['home'], 'away' => $best['away'], 'competition' => $best['competition'], 'time' => $best['fx_time']] : null;
    }

    private static function prettyPhone(string $p): string
    {
        if (preg_match('/^\+36(1)(\d{3})(\d{4})$/', $p, $m)) return "+36 $m[1] $m[2] $m[3]";
        if (preg_match('/^\+36(\d{2})(\d{3})(\d{3,4})$/', $p, $m)) return "+36 $m[1] $m[2] $m[3]";
        return $p;
    }

    /** English alert text (Telegram HTML). */
    public static function tgFormat(string $event, array $b, ?array $old = null, ?array $match = null, bool $sample = false): string
    {
        $x = fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        $day = fn($d) => date('D, j M', strtotime($d));
        $isBar = $b['venue'] === 'bar';
        $venue = $isBar ? 'Mia Bar' : 'Mia Valentina Restaurant';
        $head = ['new' => '🟢 <b>NEW BOOKING</b>', 'changed' => '🟡 <b>BOOKING CHANGED</b>', 'cancelled' => '🔴 <b>BOOKING CANCELLED</b>'][$event] ?? $x($event);
        $line = '──────────────';
        $L = [$head, ($isBar ? '🍺 ' : '🍝 ') . '<b>' . $venue . '</b>', $line,
            '📅 <b>' . $x($day($b['date'])) . '</b>  ·  ' . $x($b['time']) . '–' . $x($b['end']),
            '👥 <b>' . (int)$b['guests'] . ' ' . ((int)$b['guests'] === 1 ? 'guest' : 'guests') . '</b>  ·  Table <b>' . $x($b['table']) . '</b>'];
        if ($match) $L[] = '⚽ <b>' . $x($match['home']) . ' – ' . $x($match['away']) . '</b>' . "\n" . '      ' . $x($match['competition']) . ' · kick-off ' . $x($match['time']);
        if ($old && $event === 'changed') $L[] = '↩️ <i>Was: ' . $x($day($old['date'])) . ' ' . $x($old['time']) . ' · ' . (int)$old['guests'] . ' guests · Table ' . $x($old['table']) . '</i>';
        $L[] = $line;
        $L[] = '👤 ' . $x($b['name']);
        if ($b['phone'] !== '') $L[] = '📞 ' . $x(self::prettyPhone($b['phone']));   // Telegram makes the number tappable itself
        $L[] = '🔑 <code>' . $x($b['code']) . '</code>' . (($b['source'] ?? '') === 'staff' ? '  ·  <i>added by staff</i>' : '');
        if ($sample) $L[] = "\n" . '🧪 <i>Sample message – not a real booking</i>';
        return implode("\n", $L);
    }

    public static function tgSend(string $text): int
    {
        $n = 0;
        foreach (self::tgStatus()['chats'] as $c) {
            $r = self::tgCall('sendMessage', ['chat_id' => $c['id'], 'text' => $text, 'parse_mode' => 'HTML', 'disable_web_page_preview' => 'true']);
            if (!empty($r['ok'])) $n++;
        }
        return $n;
    }

    /** Sends an alert about a booking to the chats that follow its venue. Never throws. */
    public static function notify(string $event, array $b, ?array $old = null): void
    {
        try {
            $st = self::tgStatus();
            if (!$st['hasToken'] || !$st['chats']) return;
            $text = self::tgFormat($event, $b, $old, self::matchFor($b));
            foreach ($st['chats'] as $c) {
                if (in_array($b['venue'], $c['venues'] ?? [], true)) self::tgCall('sendMessage', ['chat_id' => $c['id'], 'text' => $text, 'parse_mode' => 'HTML', 'disable_web_page_preview' => 'true']);
            }
        } catch (Throwable $e) {
            error_log('[telegram] ' . $e->getMessage());
        }
    }

    public static function lastImport(): ?array
    {
        $st = self::db()->prepare("SELECT v FROM meta WHERE k='fixtures_import_result'");
        $st->execute();
        $v = $st->fetchColumn();
        $st->closeCursor();
        return $v ? json_decode($v, true) : null;
    }

    // ---------- abuse protection & retention ----------
    public static function clientKey(): string
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'cli';
        return substr(hash('sha256', $ip . '|' . __DIR__), 0, 24);   // no raw IPs stored
    }

    public static function rateLimit(string $action): void
    {
        $limit = (int)(self::$cfg['rate_limits'][$action] ?? 0);
        if ($limit <= 0) return;
        $bucket = $action . ':' . self::clientKey();
        $now = time();
        $db = self::db();
        self::begin();   // one write lock for read-count-then-insert
        try {
            $db->prepare('DELETE FROM rate_hits WHERE at < ?')->execute([$now - 3600]);
            $st = $db->prepare('SELECT COUNT(*) FROM rate_hits WHERE bucket = ? AND at >= ?');
            $st->execute([$bucket, $now - 3600]);
            $n = (int)$st->fetchColumn();
            $st->closeCursor();
            if ($n >= $limit) throw new UserError('rate_limited', 429);
            $db->prepare('INSERT INTO rate_hits (bucket, at) VALUES (?, ?)')->execute([$bucket, $now]);
            self::commit();
        } catch (Throwable $e) {
            self::rollback();
            throw $e;
        }
    }

    /** Erase name and phone of reservations older than retention_days (runs now and then). */
    public static function purgeOld(): int
    {
        $days = (int)self::$cfg['retention_days'];
        if ($days <= 0) return 0;
        $cut = (new DateTimeImmutable('today'))->modify("-$days days")->format('Y-m-d');
        $st = self::db()->prepare("UPDATE reservations SET name='(törölve)', phone='', anonymized_at=? WHERE res_date < ? AND anonymized_at IS NULL");
        $st->execute([self::now(), $cut]);
        return $st->rowCount();
    }
}

final class UserError extends Exception
{
    public int $http;
    public array $extra;

    public function __construct(string $code, int $http = 400, array $extra = [])
    {
        parent::__construct($code);
        $this->http = $http;
        $this->extra = $extra;
    }
}

function mv_json($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('X-Robots-Tag: noindex, nofollow');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function mv_body(): array
{
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) throw new UserError('bad_request', 415);
    $raw = file_get_contents('php://input', false, null, 0, 20000);
    $j = json_decode((string)$raw, true);
    if (!is_array($j) || array_values($j) === $j && $j !== []) throw new UserError('bad_request');
    return $j;
}

MV::boot();
