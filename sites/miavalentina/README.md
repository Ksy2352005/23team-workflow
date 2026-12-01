# MiaValentina's Website (miavalentina.hu)

A client website that 23 Team maintains. Chats about it are named "MiaValentina's Website".

## Access
- Chats for this site run on the cloud environment **"MiaValentina's Website"** (pick it in the Environment menu before the first message). Its login is only there, not on Default.
- Login is in environment variables (never in chat or in this repo): `MV_FTP_HOST` (ftp.miavalentina.hu), `MV_FTP_USER`, `MV_FTP_PASS`.
- Hosting: files are on an FTP server (37.9.175.173). The site's files are in the folder `miavalentina.hu/` (next to `.fpm/` and `.tmp/`).
- Direct FTP/SFTP (ports 21/22) is blocked from cloud sessions. Use the web file manager at **https://webftp.miavalentina.hu** (Monsta FTP 2.14) over HTTPS with the same login.
- **Working connection (2026-12-01):** the webftp only allows **SFTP** to `ftp.r3.websupport.sk:22` (hosting: Websupport), username `MV_FTP_USER`, password auth. `sites/miavalentina/webftp.py` talks to its API (`application/api/api.php`, CSRF token from the page's meta tag): `python3 -I sites/miavalentina/webftp.py /miavalentina.hu/web` lists a folder.
- The environment's network allows only miavalentina.hu, www., webftp., ftp. and github.com (plus package registries).

## Rules
- Follow the 23 Team website security workflow (`skills/security-workflow/`) for every change and launch.
- Before overwriting a file on the server, download the current version first (backup), then upload.

## Status
- 2026-12-01: connected. Server layout: `/miavalentina.hu/` holds `web/` (the site root: `index.php`, `logo.png`, `.htaccess`, `src/`, `Mia-archive/`, `.well-known/`), `logs/` (daily access/error logs), `sub/` (empty), `menu.pdf`, `.htaccess`. Plain PHP site (no WordPress seen).
- 2026-12-01: **full backup of `web/` made** (`web-2026-12-01.zip`, 75 files, 30 MB; checked file by file against the server, all sizes match). Sent to the user in chat; NOT committed, because this repo is public. To make a new one: `python3 -I -c "import sys; sys.path.insert(0,'sites/miavalentina'); import webftp; webftp.download_zip('/miavalentina.hu',['web'],'web-backup.zip')"`.
- What it is built with: hand-written PHP, no database and no CMS. `web/index.php` is a single-page site with a settings block at the top (site URL, phone, email, online-menu link on swipelime, WhatsApp, Google Maps), images and icons in `web/src/`. `.htaccess` removes the `.php` ending from URLs. `web/.well-known/security.txt` exists. `web/Mia-archive/` is the old multi-page site (Bootstrap, HU/EN language switcher with JSON translations, pages: index, about, menu, breakfast, contact, cookie_security). No passwords or keys found in the files.

## Table reservation system (Phase 1, started 2026-12-01)
- Code: `sites/miavalentina/reservations/`. `web/foglalas/` = public pages (booking `index.php`, JSON `api.php`, staff test page `admin.php`, `assets/`); `foglalas-app/` = private logic, settings and the SQLite database, deployed NEXT TO `web/` (`/miavalentina.hu/foglalas-app/`), never inside it.
- Tables and plans: `foglalas-app/venues.php` (traced from the owner's plans; capacities from the capacity sheets). Settings (hours, 120-min duration, 30-min slots, last start, retention, rate limits): `foglalas-app/config.php`; server-only overrides incl. the staff password hash in `config.local.php` (gitignored).
- The site's root `.htaccess` strips `.php` and redirects, so the front end calls `api?a=…` / `admin?a=…` without `.php` (a POST to `api.php` would be redirected and lost).
- Tested locally 2026-12-01: 37/37 logic tests (overlaps, back-to-back, capacities, hours, malformed input, honeypot, lookup/modify/cancel), 40 parallel bookings of one table → exactly 1 saved, rate limit returns 429, staff login + CSRF, full browser journey on desktop and iPhone (no console/CSP errors, no sideways scroll).
- **Deployed as a TEST version 2026-12-01** (user approved): https://miavalentina.hu/foglalas-teszt/ (guests) and https://miavalentina.hu/foglalas-teszt/admin (staff test page; password given to the user in chat, only its hash is on the server in `/miavalentina.hu/foglalas-app/config.local.php`). Test DB: `/miavalentina.hu/foglalas-app/data/reservations-test.sqlite`. Live homepage unchanged.
- Server: PHP 8.1.34, PDO sqlite/mysql, mbstring, opcache. Uploads via `webftp.py`: `login()` first (Monsta action `testConnectAndAuthenticate`), then `upload(local, remote)`; `delete([(path, isDir)])`.
- Live checks 2026-12-01: public JS/CSS byte-identical to the tested files; security headers (CSP, nosniff, X-Frame-Options, Referrer-Policy, X-Robots-Tag noindex) present; private folder and DB return 404; 37/37 logic tests; parallel bookings of one table → 1 saved; rate limit returned 429 after 10 bookings/hour (limits were raised for 5 minutes to finish tests, then restored and the server file compared byte for byte); staff login (Secure+HttpOnly cookie, CSRF) works; browser journey on desktop + iPhone OK; booked table not selectable. All test bookings deleted afterwards.
- Next: the user tests and sends visual fixes one by one. Then: answers to the open questions, privacy policy page, Phase 2 (email).
- Open questions for the owner: restaurant sheet says 64 seats but its tables add up to 63; bar plan prints "F1"/"F4" on the middle tables (sheet: F01/F04; the left column also has an F4); chairs drawn on the plans differ from the sheet capacities (we draw the sheet's numbers); the bar's long counter with 10 stools is not on the sheet (not bookable); durations, last booking time, bar hours, small parties on big tables.
