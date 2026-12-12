<?php
// Public reservation API (JSON). No email/notifications in Phase 1.
declare(strict_types=1);
require __DIR__ . '/../../foglalas-app/lib.php';

try {
    $action = is_string($_GET['a'] ?? null) ? $_GET['a'] : '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (random_int(1, 50) === 1) MV::purgeOld();

    if ($method === 'GET' && $action === 'config') {
        $venues = [];
        foreach (MV::$venues as $key => $v) {
            $venues[$key] = $v + [
                'maxGuests' => MV::maxSeats($key),
                'totalSeats' => array_sum(array_column($v['tables'], 'seats')),
                'duration' => MV::duration($key),
            ];
        }
        mv_json(['venues' => $venues, 'test' => !empty(MV::$cfg['test_mode']),
            'today' => date('Y-m-d'), 'maxDays' => (int)MV::$cfg['max_days_ahead'],
            'phone' => MV::$cfg['contact_phone'], 'retention' => (int)MV::$cfg['retention_days']]);
    }

    if ($method === 'GET' && $action === 'slots') {
        $venue = (string)($_GET['venue'] ?? '');
        MV::venue($venue);
        $date = (string)($_GET['date'] ?? '');
        MV::parseDate($date);
        $guests = MV::cleanGuests($_GET['guests'] ?? '', $venue);
        $exclude = null;
        if (!empty($_GET['code'])) {   // modifying: own booking does not block itself
            $exclude = (int)MV::findByCodePhone($_GET['code'], $_GET['phone'] ?? '')['id'];
        }
        mv_json(['slots' => MV::daySlots($venue, $date, $guests, $exclude), 'notice' => MV::dayNotice($venue, $date)]);
    }

    if ($method === 'GET' && $action === 'tables') {
        $venue = (string)($_GET['venue'] ?? '');
        MV::venue($venue);
        $date = (string)($_GET['date'] ?? '');
        MV::parseDate($date);
        $guests = MV::cleanGuests($_GET['guests'] ?? '', $venue);
        $start = MV::cleanTime($_GET['time'] ?? '', $venue, $date);
        $exclude = null;
        if (!empty($_GET['code'])) {
            $exclude = (int)MV::findByCodePhone($_GET['code'], $_GET['phone'] ?? '')['id'];
        }
        mv_json(['tables' => MV::tableStates($venue, $date, $start, $guests, $exclude)]);
    }

    if ($method === 'POST' && $action === 'create') {
        $in = mv_body();
        if (!empty($in['website'])) throw new UserError('bad_request');   // honeypot
        MV::rateLimit('create');
        mv_json(['reservation' => MV::create($in, 'web')]);
    }

    if ($method === 'POST' && $action === 'lookup') {
        MV::rateLimit('lookup');
        $in = mv_body();
        $r = MV::findByCodePhone($in['code'] ?? '', $in['phone'] ?? '');
        mv_json(['reservation' => MV::present($r)]);
    }

    if ($method === 'POST' && $action === 'modify') {
        MV::rateLimit('modify');
        $in = mv_body();
        $r = MV::findByCodePhone($in['code'] ?? '', $in['phone'] ?? '');
        unset($in['name'], $in['phone']);   // the code+phone identify the booking
        mv_json(['reservation' => MV::modify((int)$r['id'], $in, 'guest')]);
    }

    if ($method === 'POST' && $action === 'cancel') {
        MV::rateLimit('modify');
        $in = mv_body();
        $r = MV::findByCodePhone($in['code'] ?? '', $in['phone'] ?? '');
        mv_json(['reservation' => MV::cancel((int)$r['id'], 'guest')]);
    }

    throw new UserError('bad_request', 404);
} catch (UserError $e) {
    mv_json(['error' => $e->getMessage()] + $e->extra, $e->http);
} catch (Throwable $e) {
    error_log('[foglalas] ' . get_class($e) . ': ' . $e->getMessage() . ' @' . $e->getFile() . ':' . $e->getLine() . ' ' . str_replace("\n", ' | ', $e->getTraceAsString()));
    mv_json(['error' => 'server'], 500);
}
