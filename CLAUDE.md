# 23 Team

This repo belongs to 23 Team, a Budapest branding, web and marketing studio. It is the shared memory of every 23 Team chat:
anything one chat makes or decides is written here, so the other chats know it.

- **Brand colours (LOCKED by the user 2026-11-14): black `#000000`, dark blue `#00113F`, turquoise `#2ED3C6`, white `#F4F7FF`** for every new reel, film, carousel, end card and graphic on both pages. The old all-blue look (blue backgrounds, `#163A8C` glow, gold accents) is retired for new work. Mascots keep their own colours. See `brand/23team.md`.
- Brand profile (colours, fonts, voice, handles, services): `brand/23team.md`. Read it before any 23 Team content, reel, graphic or copy work.
- Website security/launch skills: `skills/23page/` and `skills/security-workflow/` (same skill; the second name is what the environment's setup script installs).

## The two pages (two chats, one repo)
| Chat | Instagram page | Status |
|---|---|---|
| **23HungarianPage** | the Hungarian page | active: 4 posts a day |
| **23ArabicPage** | the Arabic page (new) | starts later; first job: Arabic versions of the 18 marketing stories |

- Both chats work on the **`main` branch** of this repo. At the start of every chat: `git checkout main && git pull`. Commit and push to `main` after each finished piece, so the other chat sees it.
- **Instagram safe zone (user 2026-11-12, every video, both pages, story films and motion reels):** Instagram trims the sides of 9:16 reels on tall phones (about 5% each side). Keep every visual and every caption inside x **70–1010** of the 1080 frame (a small margin, not small visuals): story films frame the world at scale **1.06** (not 1.18) and characters stand between world x 165 and 915; motion reels scale the take to **0.92** around the centre. Backgrounds and floors may run to the edges.
- **End-card call to action (user 2026-11-13, updated 2026-11-14; every new video, both kinds):** David says one short line over the 23 logo end card, **voice only, no text on screen**. Lines (line 2 was dropped by the user 2026-11-14): 1 „Kövess további marketingtippekért!”, 3 „Mentsd el, és kövess a következő tippért!”, 4 „Kövess, ha szereted az ilyen történeteket!” (stories only). Motion reels alternate 1→3, story films 1→4. Files: `tools/cta/` (made by `make_cta.py`, x1.10 and x1.15 copies). Motion reels: `write_mix(..., cta=N)` places it 1.3 s into the end card (after the logo's sound); **from 2026-11-15 the CTA must sound exactly like the script's voice and sit at the same volume (user: "it's still louder than the voice over; same voice and volume")**: measured, the separate CTA files were already 6 dB under the voice, but they were recorded alone with a `[warmly]` tag and sound closer and brighter. So for every new video the CTA sentence is **added to the end of the voiceover text and generated in the same ElevenLabs request** (same voice, model, settings, no tag), then cut out of that recording and placed on the end card at **the same speech level as the voice** (gain 1.0, no separate processing); the old `tools/cta/` files are only a fallback. The logo stays alone for **1.5 s after the CTA's last word** (measure where the CTA speech ends in `out/mix.wav` and set `DUR` = that + 1.5).
- **Export at the highest quality (LOCKED by the user 2026-11-14: "I liked how it looks on Instagram"), every final video of every kind, both pages:** `sh tools/master-hq.sh <film> <film>` (add `FPS=60` for motion reels and one-scene stories; story films stay at 24 fps): frames drawn at 4K (2160×3840), scaled down to 1080×1920 with lanczos, CRF 8, −14 LUFS → `<film>-MASTER-HQ.mp4`; that file goes into `posts/`. `tools/master.sh` is only for quick checks.
- Shared between both pages: this file, `ANIMATION-STYLE.md`, `brand/`, the story films, `tools/`, `reels/`, the post library `posts/`, and the ElevenLabs key (saved on the cloud environment).
- Each page has its own rules in the skill `page-language-rules`. A rule the user gives in one chat that applies to both goes into the shared part.
- Arabic film folders get the `-ar` ending next to the Hungarian one (e.g. `supermarket-route-ar/`).

## Where the detailed rules are (skills in `.claude/skills/`, loaded only when needed)
- Motion-design reels (look, orb, hooks, concrete visuals, 60 fps, remakes): skill `motion-reels`
- Marketing story films (dark world, 2.5D style, one-scene stories, voice speed, scripts): skill `story-films`
- Branding reels, brand kits and ChatGPT prompt files: skill `branding-reels`
- Hungarian / Arabic translation, voice and caption rules: skill `page-language-rules`
- Website security and launch: `skills/security-workflow/`; transcribing: skill `transcribe`
- Before starting work of one of these kinds, load its skill and follow it exactly. A new rule the user gives goes into that skill's file (or into this file, if it applies to everything).

## Post library (`posts/`)
- `posts/INDEX.md` lists every post: number, page (HU/AR), type, title, date made, posted or not, and its files.
- Each post has a folder `posts/<page>/<NNN>-<slug>/` with the final video(s) or slides and `caption.txt` (the Instagram caption, ready to paste).
- Final masters are committed here (the containers are temporary; without this, "send me post 7" fails in a later chat). Keep each file under 90 MB.
- "Send me post N" (or "send me day N"): send the files with SendUserFile and put the caption text in the reply, ready to copy.
- The user posts by hand and makes the covers (for now). No Facebook Page, no publishing by Claude.

## Content plan (Hungarian page, 10 days from 2026-11-11): 4 posts a day
1. **Marketing story**: a mascot-world reel from the user's script (the 18 films so far; skill `story-films`).
2. **Branding secret**: a short tip reel that follows the format of a reference video the user sends (format and pacing only; own wording and visuals).
3. **Branding identity**: graphic-design showcase of a fictional brand (made together with the user; skill `branding-reels`).
4. **Carousel**: typography slides (text, background, small effects), very sharp, 1080×1350, replicating the user's examples with the user's texts.


## Pictures (free, automatic)
- `python3 tools/genimage.py "<prompt>" out.jpg --n 3`: FLUX.1 schnell on the user's Cloudflare Workers AI (free daily allowance; Apache-2.0 model, commercial use OK; the Cloudflare credential is injected by the environment). 1024×1024, about 3 s each; make 3 and pick the best.
- Prompt style that works: "black and white editorial photograph, … plain light grey seamless background / natural light, premium minimal magazine style, sharp focus"; for objects on the page: "studio product photograph … isolated on a plain pure white seamless background". Avoid visible logos and text in pictures.
- Pexels API keys are paused (2026-11); OpenArt Plus (MCP connector, $34/mo, commercial rights) or the OpenAI image API are the paid upgrades if more quality or AI video is needed.


## Client websites
- **MiaValentina's Website** (miavalentina.hu): `sites/miavalentina/README.md` (access, hosting, how to deploy). Its chats run on the "MiaValentina's Website" environment, which holds the login.

## Transcribing
Skill `.claude/skills/transcribe`: `/root/lemo-opuscar/.venv/bin/python tools/transcribe.py <video/audio> --out transcripts`. Videos must be uploaded as files (Instagram/TikTok links can't be downloaded here).
