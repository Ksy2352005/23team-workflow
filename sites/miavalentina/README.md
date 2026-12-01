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
- 2026-12-01: connected. Server layout: `/miavalentina.hu/` holds `web/` (the site root: `index.php`, `logo.png`, `.htaccess`, `src/`, `Mia-archive/`, `.well-known/`), `logs/` (daily access/error logs), `sub/` (empty), `menu.pdf`, `.htaccess`. Plain PHP site (no WordPress seen). Next: back up `web/` fully and record what it is built with.
