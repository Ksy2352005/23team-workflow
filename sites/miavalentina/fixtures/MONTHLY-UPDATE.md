# Mia Bar – match list update (scheduled task, every 2 weeks: 1st and 16th of the month, 10:17 Budapest)

Owner's choices (2026-12-08): free (no paid data service); Claude researches the fixtures once a month.

## Rules
- Competitions: **Champions League, Europa League, Premier League, La Liga, Serie A, Bundesliga** (exact names, as written).
- Times in **Budapest time** (CET/CEST). Kick-off **21:00 at the latest**; a very important match (`"important": true`, e.g. a Champions League knockout game or a final) up to **21:30**. Later kick-offs are left out (the bar closes at 23:00).
- **Only big matches (owner 2026-12-10: "not tens and tens of matches"):** at least one team must be a big / popular club: Arsenal, Chelsea, Liverpool, Man City, Man United, Tottenham, Real Madrid, Barcelona, Atlético Madrid, Inter, AC Milan, Juventus, Napoli, Bayern München, Dortmund, PSG, Ferencváros (list: `top_clubs` in `foglalas-app/config.php`). The website keeps at most **4 a day** (big-vs-big and European nights first). The server applies this filter itself on import, so it is enough to research these clubs' matches.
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
0. Crests (owner 2026-12-08: show the real club crests). After uploading the matches:
   - `python3 -I sites/miavalentina/fixtures/crests.py missing <file>` lists teams without a crest on the site.
   - For each, add its exact English Wikipedia page to `fixtures/crest-pages.json` and run
     `python3 -I sites/miavalentina/fixtures/crests.py fetch "<Team>" --page "<Wikipedia page>"`. LOOK at the saved PNG (wrong page = wrong crest).
   - Then ALWAYS `python3 -I sites/miavalentina/fixtures/crests.py sprite` (all crests in one image; the host answers 429 if a page asks for dozens of files). Teams without a crest show their initials.
   - Wikipedia's search API is rate-limited from cloud machines: use `--page` with the exact title (the page itself loads fine).
1. Research and write the file (e.g. in the scratchpad), then upload: `python3 -I sites/miavalentina/fixtures/upload_fixtures.py <file>`. It refuses files that break the rules and prints what the website shows afterwards.
2. What the import does: inside the file's range it adds new matches, updates moved times, removes imported matches that are no longer listed. Matches staff added or changed on miavalentina.hu/bookings → Meccsek are never touched.
3. Report in the final message: how many matches per competition, the range, crests added, anything left out and why. (Scheduled runs cannot push to the repository; do not try. If `crest-pages.json` gained entries, list them in the report so the main chat can save them.)
