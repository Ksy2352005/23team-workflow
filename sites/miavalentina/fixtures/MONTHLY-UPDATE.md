# Mia Bar – monthly match update (scheduled task)

Owner's choices (2026-12-08): free (no paid data service); Claude researches the fixtures once a month.

## Rules
- Competitions: **Champions League, Europa League, Premier League, La Liga, Serie A, Bundesliga** (exact names, as written).
- Times in **Budapest time** (CET/CEST). Kick-off **21:00 at the latest**; a very important match (`"important": true`, e.g. a Champions League knockout game or a final) up to **21:30**. Later kick-offs are left out (the bar closes at 23:00).
- Only matches whose kick-off date AND time are officially confirmed. Leave out "TBC/date to be confirmed" games.
- Range: from the run date to about 40 days later (covers the next month even if the next run is a few days late).
- Sources: the competitions' official sites (uefa.com, premierleague.com, laliga.com, legaseriea.it, bundesliga.com) or other reliable fixture lists; cross-check times with a second source when they differ.
- Team names in their common short English form (e.g. "Real Madrid", "Bayern München", "Inter").
- `key`: lowercase, stable for the same match across runs: `<comp>-<YYYY-MM-DD>-<home>-<away>` slugified, e.g. `pl-2026-12-13-arsenal-chelsea` (comp: cl, el, pl, laliga, seriea, bundesliga).
- `duration`: 120 (default).

## File format
```json
{"range": {"from": "2026-12-08", "to": "2027-01-17"},
 "fixtures": [
  {"key": "cl-2026-12-09-real-madrid-bayern-munchen", "competition": "Champions League", "home": "Real Madrid", "away": "Bayern München", "date": "2026-12-09", "time": "21:00", "duration": 120}
 ]}
```

## Steps
1. Research and write the file (e.g. in the scratchpad), then upload: `python3 -I sites/miavalentina/fixtures/upload_fixtures.py <file>`. It refuses files that break the rules and prints what the website shows afterwards.
2. What the import does: inside the file's range it adds new matches, updates moved times, removes imported matches that are no longer listed. Matches staff added or changed on miavalentina.hu/bookings → Meccsek are never touched.
3. Report: how many matches per competition, the range, anything left out and why. Note it in `sites/miavalentina/README.md` and push to `main`.
