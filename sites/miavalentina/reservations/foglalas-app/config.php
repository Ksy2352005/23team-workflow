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
      'last_start_before_close_min' => 120, // last start time = closing time - this
      // ISO weekday 1 = Monday … 7 = Sunday => [open, close]; null = closed
      'hours' => [1=>['13:00','23:00'],2=>['13:00','23:00'],3=>['13:00','23:00'],4=>['13:00','23:00'],5=>['13:00','23:00'],6=>['12:00','23:00'],7=>['12:00','23:00']],
      'closed_dates' => [],     // e.g. ['2026-12-24','2026-12-25']
    ],
    'bar' => [
      'duration_min' => 120,
      'last_start_before_close_min' => 120,
      'hours' => [1=>['13:00','23:00'],2=>['13:00','23:00'],3=>['13:00','23:00'],4=>['13:00','23:00'],5=>['13:00','23:00'],6=>['12:00','23:00'],7=>['12:00','23:00']],
      'closed_dates' => [],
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
