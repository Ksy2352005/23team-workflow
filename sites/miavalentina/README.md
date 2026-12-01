# MiaValentina's Website (miavalentina.hu)

A client website that 23 Team maintains. Chats about it are named "MiaValentina's Website".

## Access
- Chats for this site run on the cloud environment **"MiaValentina's Website"** (pick it in the Environment menu before the first message). Its login is only there, not on Default.
- Login is in environment variables (never in chat or in this repo): `MV_FTP_HOST` (ftp.miavalentina.hu), `MV_FTP_USER`, `MV_FTP_PASS`.
- Hosting: files are on an FTP server (37.9.175.173). The site's files are in the folder `miavalentina.hu/` (next to `.fpm/` and `.tmp/`).
- Direct FTP/SFTP (ports 21/22) is blocked from cloud sessions. Use the web file manager at **https://webftp.miavalentina.hu** (Monsta FTP style) over HTTPS with the same login, or a hosting provider API if found.
- The environment's network allows only miavalentina.hu, www., webftp., ftp. and github.com (plus package registries).

## Rules
- Follow the 23 Team website security workflow (`skills/security-workflow/`) for every change and launch.
- Before overwriting a file on the server, download the current version first (backup), then upload.

## Status
- 2026-12-01: environment and login set up. Not yet connected; first job: log in via webftp, list `miavalentina.hu/`, back up the site, write what it is built with here.
