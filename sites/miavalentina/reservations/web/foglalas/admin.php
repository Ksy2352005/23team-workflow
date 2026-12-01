<?php
// Staff test page (Phase 1): view, create, modify and cancel reservations.
// Structured so a full admin panel / staff accounts can replace it later.
declare(strict_types=1);
require __DIR__ . '/../../foglalas-app/lib.php';

session_name('mv_staff');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Strict']);
session_start();

header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");

$hash = MV::$cfg['admin_password_hash'];
$authed = !empty($_SESSION['staff']) && ($_SESSION['exp'] ?? 0) > time();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));

$a = is_string($_GET['a'] ?? null) ? $_GET['a'] : '';

// ---- JSON API for the staff page ----
if ($a !== '') {
    try {
        if ($a === 'login') {
            MV::rateLimit('lookup');
            $in = mv_body();
            if (!$hash || !is_string($in['password'] ?? null) || !password_verify($in['password'], $hash)) {
                usleep(400000);
                throw new UserError('bad_login', 403);
            }
            session_regenerate_id(true);
            $_SESSION['staff'] = 1;
            $_SESSION['exp'] = time() + 8 * 3600;
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
            mv_json(['ok' => true, 'csrf' => $_SESSION['csrf']]);
        }
        if (!$authed) throw new UserError('auth', 401);
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
            if (!hash_equals($_SESSION['csrf'], (string)($_SERVER['HTTP_X_CSRF'] ?? ''))) throw new UserError('csrf', 403);
        }
        switch ($a) {
            case 'logout':
                $_SESSION = [];
                session_destroy();
                mv_json(['ok' => true]);
            case 'list':
                $venue = (string)($_GET['venue'] ?? '');
                $date = (string)($_GET['date'] ?? '');
                mv_json(['reservations' => MV::listDay($venue, $date, !empty($_GET['all']))]);
            case 'states':
                $venue = (string)($_GET['venue'] ?? '');
                MV::venue($venue);
                $date = (string)($_GET['date'] ?? '');
                MV::parseDate($date);
                $guests = MV::cleanGuests($_GET['guests'] ?? '', $venue);
                $start = MV::cleanTime($_GET['time'] ?? '', $venue, $date, true);
                $ex = isset($_GET['exclude']) ? (int)$_GET['exclude'] : null;
                mv_json(['tables' => MV::tableStates($venue, $date, $start, $guests, $ex, true),
                    'slots' => array_map([MV::class, 'toHHMM'], MV::slots($venue, $date, true))]);
            case 'slots':
                $venue = (string)($_GET['venue'] ?? '');
                $date = (string)($_GET['date'] ?? '');
                MV::venue($venue);
                MV::parseDate($date);
                mv_json(['slots' => array_map([MV::class, 'toHHMM'], MV::slots($venue, $date, true))]);
            case 'create':
                mv_json(['reservation' => MV::create(mv_body(), 'staff', true)]);
            case 'modify':
                $in = mv_body();
                mv_json(['reservation' => MV::modify((int)($in['id'] ?? 0), $in, 'staff', true)]);
            case 'cancel':
                $in = mv_body();
                mv_json(['reservation' => MV::cancel((int)($in['id'] ?? 0), 'staff')]);
            case 'seed':
                // Random TEST reservations for one day (only when test_mode is on).
                if (empty(MV::$cfg['test_mode'])) throw new UserError('test_only', 403);
                $in = mv_body();
                $venue = (string)($in['venue'] ?? '');
                $date = (string)($in['date'] ?? '');
                $n = max(1, min(30, (int)($in['count'] ?? 8)));
                $slots = MV::slots($venue, $date, true);
                $names = ['Teszt Anna', 'Teszt Bence', 'Teszt Csilla', 'Teszt Dávid', 'Teszt Eszter', 'Teszt Ferenc', 'Teszt Gábor', 'Teszt Hanna'];
                $made = 0;
                for ($i = 0; $i < $n * 4 && $made < $n && $slots; $i++) {
                    $t = MV::venue($venue)['tables'][array_rand(MV::venue($venue)['tables'])];
                    try {
                        MV::create(['venue' => $venue, 'date' => $date, 'time' => MV::toHHMM($slots[array_rand($slots)]),
                            'guests' => random_int(1, $t['seats']), 'table' => $t['id'],
                            'name' => $names[array_rand($names)], 'phone' => '+3630' . random_int(1000000, 9999999)], 'staff', true);
                        $made++;
                    } catch (UserError $e) {
                    }
                }
                mv_json(['made' => $made]);
            case 'wipe_test':
                if (empty(MV::$cfg['test_mode'])) throw new UserError('test_only', 403);
                $n = MV::db()->exec('DELETE FROM reservations WHERE is_test = 1');
                MV::db()->exec('DELETE FROM reservation_log WHERE reservation_id NOT IN (SELECT id FROM reservations)');
                mv_json(['deleted' => $n]);
        }
        throw new UserError('bad_request', 404);
    } catch (UserError $e) {
        mv_json(['error' => $e->getMessage()], $e->http);
    } catch (Throwable $e) {
        error_log('[foglalas-admin] ' . get_class($e) . ': ' . $e->getMessage());
        mv_json(['error' => 'server'], 500);
    }
}
?><!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Foglalások – Mia Valentina (személyzet)</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700&family=Sacramento&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/app.css?v=4">
</head>
<body class="admin" data-authed="<?= $authed ? '1' : '0' ?>" data-csrf="<?= htmlspecialchars($_SESSION['csrf'], ENT_QUOTES) ?>" data-haspw="<?= $hash ? '1' : '0' ?>" data-test="<?= !empty(MV::$cfg['test_mode']) ? '1' : '0' ?>">
<div id="app" class="wrap" aria-live="polite"></div>
<script src="assets/plan.js?v=4"></script>
<script src="assets/admin.js?v=4"></script>
</body>
</html>
