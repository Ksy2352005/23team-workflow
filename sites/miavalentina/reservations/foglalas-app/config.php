<?php
// Default settings. Override any of them in config.local.php (not committed),
// which must `return [ ...keys to change... ];`.
return [
  'timezone' => 'Europe/Budapest',
  // Database: SQLite file outside the public web folder (MySQL also works: set dsn/user/pass).
  'db' => ['dsn' => 'sqlite:' . __DIR__ . '/data/reservations.sqlite', 'user' => null, 'pass' => null],
  'test_mode' => true,          // shows the TEST banner; mark rows as test data
  'slot_interval_min' => 30,    // time-slot step shown to guests
  'min_lead_min' => 60,         // earliest booking: now + this
  'max_days_ahead' => 60,       // latest booking date: today + this
  'max_empty_seats' => 1,       // owner 2026-12-01: 1 guest -> tables up to 2 seats, 2 guests -> up to 3, … (null = any big-enough table). Staff may override.
  'venues' => [
    'restaurant' => [
      'duration_min' => 120,    // how long a table stays booked
      'first_booking' => '13:00',   // owner 2026-12-20: first table at 13:00 (open from 12:00, time to prepare)
      'last_start_before_close_min' => 120, // last start time = closing time - this
      // ISO weekday 1 = Monday … 7 = Sunday => [open, close]; null = closed. Owner 2026-12-10: 12:00–22:30 every day (last table 20:30)
      'hours' => [1=>['12:00','22:30'],2=>['12:00','22:30'],3=>['12:00','22:30'],4=>['12:00','22:30'],5=>['12:00','22:30'],6=>['12:00','22:30'],7=>['12:00','22:30']],
      'closed_dates' => ['2026-12-24', '2026-12-25'],   // owner 2026-12-12: closed
      'walkin_dates' => ['2026-12-26', '2026-12-31', '2027-01-01'],   // owner 2026-12-12: open, walk-ins only (no online bookings)
    ],
    'bar' => [
      'duration_min' => 120,
      'first_booking' => '13:00',   // owner 2026-12-20: first table at 13:00 (open from 12:00, time to prepare)
      'last_start_before_close_min' => 90,   // last table 21:00, so guests can book for 21:00 kick-offs (the bar stays open longer on big match nights)
      'hours' => [1=>['12:00','22:30'],2=>['12:00','22:30'],3=>['12:00','22:30'],4=>['12:00','22:30'],5=>['12:00','22:30'],6=>['12:00','22:30'],7=>['12:00','22:30']],
      'closed_dates' => ['2026-12-24', '2026-12-25'],
      'walkin_dates' => ['2026-12-26', '2026-12-31', '2027-01-01'],
    ],
  ],
  'rate_limits' => [            // per IP address (hashed), per hour
    'create' => 10, 'lookup' => 30, 'modify' => 20, 'staff_login' => 10,
  ],
  // Sport Bar matches (owner 2026-12-08): imported matches must kick off by 21:00; a match marked "important" may kick off up to 21:30.
  'fixtures' => [
    'latest_kickoff' => '21:00', 'latest_kickoff_important' => '21:30',
    // Owner 2026-12-10: only matches where at least one big / popular club plays, so the list stays short and classy.
    // Names are compared without accents, case or punctuation; list the usual spellings.
    'top_clubs' => [
      'Arsenal', 'Chelsea', 'Liverpool', 'Man City', 'Manchester City', 'Man United', 'Manchester United', 'Tottenham', 'Tottenham Hotspur',
      'Real Madrid', 'Barcelona', 'FC Barcelona', 'Atlético Madrid', 'Atletico Madrid',
      'Inter', 'Inter Milan', 'Internazionale', 'AC Milan', 'Milan', 'Juventus', 'Napoli',
      'Bayern München', 'Bayern Munich', 'Dortmund', 'Borussia Dortmund',
      'PSG', 'Paris Saint-Germain', 'Ferencváros',
    ],
    'max_per_day' => 4,   // at most this many imported matches a day (big-vs-big and Champions League first)
  ],
  'retention_days' => 90,       // personal data (name, phone) is erased this many days after the reservation date
  // Staff test page password: put a password_hash() in config.local.php as 'admin_password_hash'.
  'admin_password_hash' => null,
  // Staff bookings page (/bookings): login id + password_hash() in config.local.php (never in git).
  'staff_user' => null,
  'staff_password_hash' => null,
  'contact_phone' => '06 70 577 7325',
];
