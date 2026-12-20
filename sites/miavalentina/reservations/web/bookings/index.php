<?php
// Mia Valentina – staff bookings page (miavalentina.hu/bookings). Read-only view of confirmed bookings.
// Login id + password hash live in foglalas-app/config.local.php on the server (never in git).
declare(strict_types=1);
require __DIR__ . '/../../foglalas-app/lib.php';

session_name('mv_bookings');
session_set_cookie_params(['lifetime' => 0, 'path' => '/bookings', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Strict']);
session_start();

header('X-Robots-Tag: noindex, nofollow, noarchive');
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");

$authed = !empty($_SESSION['staff_bk']) && ($_SESSION['exp'] ?? 0) > time();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
$a = is_string($_GET['a'] ?? null) ? $_GET['a'] : '';

if ($a !== '') {
    try {
        if ($a === 'login') {
            MV::rateLimit('staff_login');   // max 10 tries per hour per address
            $in = mv_body();
            $user = MV::$cfg['staff_user'];
            $hash = MV::$cfg['staff_password_hash'];
            $okUser = is_string($in['user'] ?? null) && is_string($user) && hash_equals(strtolower($user), strtolower(trim($in['user'])));
            $okPass = is_string($in['password'] ?? null) && is_string($hash) && password_verify($in['password'], $hash);
            if (!$okUser || !$okPass) {
                usleep(600000);
                throw new UserError('bad_login', 403);
            }
            session_regenerate_id(true);
            $_SESSION['staff_bk'] = 1;
            $_SESSION['exp'] = time() + 12 * 3600;
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
            mv_json(['ok' => true, 'csrf' => $_SESSION['csrf']]);
        }
        if (!$authed) throw new UserError('auth', 401);
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && !hash_equals($_SESSION['csrf'], (string)($_SERVER['HTTP_X_CSRF'] ?? ''))) {
            throw new UserError('csrf', 403);
        }
        if ($a === 'logout') {
            $_SESSION = [];
            session_destroy();
            mv_json(['ok' => true]);
        }
        if ($a === 'list') {
            $venue = (string)($_GET['venue'] ?? 'all');
            $from = (string)($_GET['from'] ?? date('Y-m-d'));
            $to = (string)($_GET['to'] ?? $from);
            $rows = MV::listRange($venue === 'all' ? null : $venue, $from, $to, (string)($_GET['q'] ?? ''), !empty($_GET['cancelled']));
            $venues = [];
            foreach (MV::$venues as $k => $v) $venues[$k] = ['name' => $v['name'], 'seats' => array_sum(array_column($v['tables'], 'seats')), 'tables' => count($v['tables']), 'maxGuests' => MV::maxSeats($k)];
            mv_json(['bookings' => $rows, 'venues' => $venues, 'now' => date('Y-m-d H:i:s'), 'today' => date('Y-m-d'), 'test' => !empty(MV::$cfg['test_mode'])]);
        }
        if ($a === 'overview') mv_json(MV::overview());
        // ---- owner/staff: edit and cancel bookings ----
        if ($a === 'slots') {   // times for the edit form (staff: no lead-time limit; closed / walk-in days have none)
            $venue = (string)($_GET['venue'] ?? ''); $date = (string)($_GET['date'] ?? '');
            MV::venue($venue); MV::parseDate($date);
            $id = (int)($_GET['id'] ?? 0);
            $times = array_map(fn($m) => MV::toHHMM($m), MV::slots($venue, $date, true));
            mv_json(['times' => $times, 'notice' => MV::dayNotice($venue, $date)]);
        }
        if ($a === 'tables') {
            $venue = (string)($_GET['venue'] ?? ''); $date = (string)($_GET['date'] ?? ''); $time = (string)($_GET['time'] ?? '');
            MV::venue($venue); MV::parseDate($date);
            if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time)) throw new UserError('bad_time');
            $guests = MV::cleanGuests((string)($_GET['guests'] ?? ''), $venue);
            $id = (int)($_GET['id'] ?? 0);
            mv_json(['tables' => MV::tableStates($venue, $date, MV::toMin($time), $guests, $id ?: null, true)]);
        }
        if ($a === 'modify') {
            $in = mv_body();
            $id = (int)($in['id'] ?? 0);
            if (isset($in['guests'])) $in['guests'] = (string)(int)$in['guests'];
            unset($in['id']);
            mv_json(['reservation' => MV::modify($id, $in, 'staff', true)]);
        }
        if ($a === 'cancel') {
            $in = mv_body();
            mv_json(['reservation' => MV::cancel((int)($in['id'] ?? 0), 'staff')]);
        }
        // ---- Sport Bar matches ----
        if ($a === 'fx_list') {
            $from = (string)($_GET['from'] ?? date('Y-m-d'));
            mv_json(['fixtures' => MV::fixtures($from, 45, false), 'lastImport' => MV::lastImport(), 'rule' => MV::$cfg['fixtures']]);
        }
        if ($a === 'fx_save') {
            mv_json(['id' => MV::saveFixture(mv_body())]);
        }
        if ($a === 'fx_hide') {
            $in = mv_body();
            MV::setFixtureHidden((int)($in['id'] ?? 0), !empty($in['hidden']));
            mv_json(['ok' => true]);
        }
        if ($a === 'fx_delete') {
            $in = mv_body();
            MV::deleteFixture((int)($in['id'] ?? 0));
            mv_json(['ok' => true]);
        }
        throw new UserError('bad_request', 404);
    } catch (UserError $e) {
        mv_json(['error' => $e->getMessage()], $e->http);
    } catch (Throwable $e) {
        error_log('[bookings] ' . get_class($e) . ': ' . $e->getMessage());
        mv_json(['error' => 'server'], 500);
    }
}
$v = '5';
?><!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#050608">
<title>Foglalások – Mia Valentina (személyzet)</title>
<link rel="icon" href="/logo.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="bookings.css?v=<?= $v ?>">
</head>
<body data-authed="<?= $authed ? '1' : '0' ?>" data-csrf="<?= htmlspecialchars($_SESSION['csrf'], ENT_QUOTES) ?>">
<div id="app"></div>
<script src="bookings.js?v=<?= $v ?>"></script>
</body>
</html>
