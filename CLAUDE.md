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
- **Motion reels on black, palette LOCKED (user 2026-11-14: "my page is all blue"; brand palette dark blue, turquoise, black, white; exact codes in `brand/23team.md` → "Motion-reel palette"):** motion reels use a **black** background (`#000`) with a faint dark-blue (`#00113F`) centre glow, white hairline drawings, and **turquoise `#2ED3C6`** for the orb's glow, halos, rays, ripples and light cones; the end card logo is white on black. Story films use the dark story-film world (below). Model: `m03-halo/` (its `kit.js` and `main.js`).
- **Motion-reel quality (user 2026-11-13):** the thick shiny Lucide-icon version (M02 v3) was rejected as "very bad". Follow the reference's own line language (`m02-confirmation/main.js` v4 is the model):
  - **Lines:** hairline white lines (`LW = 3.2`), only a faint glow, no bloom pass.
  - **The orb (user loved it, 2026-11-13: "keep this style"):** ONE soft glowing orb leads the eye through the whole film. It glides from scene to scene, sits in each drawing (a person's mind, a window, the globe, the key's bow), and keeps the take continuous.
  - **Drawings:** simple, elegant, hand-built geometric drawings that say exactly what the sentence says, e.g. the reference's angular figure (`figure()`), a shop and a house, a jar with a leaf, a globe with a sprout, a diamond, a crown and a light cone, a mirror with a reflection, a key, a flag, a heart.
  - **Transitions:** drawings draw themselves on (strokes staggered) and erase themselves off, with a short breath of only the orb between scenes; never two scenes overlapping.
  - **Sound:** quiet studio effects from `tools/sfx-lib/` (`lib(name)` in `motion_sound2.py`) placed on the cues: a draw-on for each drawing, a whoosh for each glide of the orb, a shimmer for rays, a swell for ripples.
  - Lucide icons (`tools/icons/lucide`) are only a reference for shapes, never drawn as-is.
- **Visual hook first (user 2026-11-13: "my motions are getting skipped"):** every motion reel opens with a unique, bold visual hook, already moving on frame one (never a slow fade-in): e.g. M03's tunnel of rings rushing into the orb, an impact flash with a shockwave and a small shake, then the first idea shooting up. Give the hook its own sound (rush, impact, riser). Also tighten the voice's long pauses (M03: by loudness, pauses over 0.3 s cut to 0.18 s, captions remapped).
- **Concrete visuals (user 2026-11-13, motion reels):** the user does not speak Hungarian, so the pictures alone must tell the idea: every sentence gets a clear, concrete image of what it says (a brain with a lock and key for a "trick", a shop and a home for "business and private life", a handshake for "trust", a globe for "the environment", a badge for "great taste"…). Abstract shapes copied from the reference (eclipses, petals) are not enough. Keep the locked M01 look (glowing lines, one continuous take, smooth morphs).
- **Export at the highest quality (LOCKED by the user 2026-11-14: "I liked how it looks on Instagram"), every final video of every kind, both pages:** `sh tools/master-hq.sh <film> <film>` (add `FPS=60` for motion reels and one-scene stories; story films stay at 24 fps): frames drawn at 4K (2160×3840), scaled down to 1080×1920 with lanczos, CRF 8, −14 LUFS → `<film>-MASTER-HQ.mp4`; that file goes into `posts/`. `tools/master.sh` is only for quick checks.
- Shared between both pages: this file, `ANIMATION-STYLE.md`, `brand/`, the story films, `tools/`, `reels/`, the post library `posts/`, and the ElevenLabs key (saved on the cloud environment).
- Each page has its own rules section below. A rule the user gives in one chat that applies to both goes into the shared part.
- Arabic film folders get the `-ar` ending next to the Hungarian one (e.g. `supermarket-route-ar/`).

## Post library (`posts/`)
- `posts/INDEX.md` lists every post: number, page (HU/AR), type, title, date made, posted or not, and its files.
- Each post has a folder `posts/<page>/<NNN>-<slug>/` with the final video(s) or slides and `caption.txt` (the Instagram caption, ready to paste).
- Final masters are committed here (the containers are temporary; without this, "send me post 7" fails in a later chat). Keep each file under 90 MB.
- "Send me post N" (or "send me day N"): send the files with SendUserFile and put the caption text in the reply, ready to copy.
- The user posts by hand and makes the covers (for now). No Facebook Page, no publishing by Claude.

## Content plan (Hungarian page, 10 days from 2026-11-11): 4 posts a day
1. **Marketing story**: a mascot-world reel from the user's script (the 18 films so far; workflow below).
2. **Branding secret**: a short tip reel that follows the format of a reference video the user sends (format and pacing only; own wording and visuals).
3. **Branding identity**: graphic-design showcase of a fictional brand (made together with the user; see "Branding reels" below).
4. **Carousel**: typography slides (text, background, small effects), very sharp, 1080×1350, replicating the user's examples with the user's texts.

## Marketing story films (the 23motion films)
- **New story films use the locked 2.5D story style** (section below, user 2026-11-29); the flat 2D rules here still apply to colours, captions and voice where that section does not say otherwise.
- House style: `ANIMATION-STYLE.md` (locked end card, captions, sound). Every film folder: `story.js` (timing), `main.js` (picture), `mix.py` (sound), `captions.js`, `refs/script-hu.txt`.
- **The dark story-film world (LOCKED by the user 2026-11-14; replaces the blue world for new and re-rendered films; test: `restaurant-dark/`):** near-black midnight backgrounds, sky and caption area (`#050710`→`#0a0f1f` with a soft `#00113F` centre glow, never flat black), very dark midnight walls and floors, warm dark browns for cosy interiors, warm light sources in every scene (lamps, candles, lit windows), blue mascots always lit (spotlight or rim light, never in a dark corner), daytime scenes stay brighter (dark-blue walls), captions white with turquoise `#2ED3C6` key words. Exact rules: `brand/23team.md` → "Story-film world". Also: big clear centred visuals, elegant soft transitions, icons that match the words, nothing in front of faces, nothing half off the edges, no thought bubbles, no brand names, animations finish before cuts, characters' heads joined to their bodies.
- **Words drawn in the pictures (signs, billboards, tags) use Montserrat Bold, never Lilita One** (user 2026-11-15: Lilita drew the Hungarian Ő/Ű broken on story 20's billboards). Story 20's `text()` is the fix (`700 ${size*.84}px "Montserrat"`).
- Voice speed (pitch kept): **marketing story films 1.15×** (from stories 19 on; the first 18 used 1.18×); **motion-design reels 1.1×**. Captions: Montserrat Bold **50 px** (user 2026-11-15: one size smaller than the old 56 px; from story 20 on), line height 64, x 130, y 540, two lines, turquoise key words.
- Voiceovers: the user's mp3, or ElevenLabs (`api.elevenlabs.io`, key injected by the environment): Hungarian voice **"David"** (`M336tBVZHWWiWb4R54ui`), model `eleven_multilingual_v2`.
- Master: `sh tools/master-hq.sh <film> <film>` (4K supersampled, CRF 8, −14 LUFS; the locked high-quality export). Check the logo sound level (max ≈ −11.3 dB) after mastering.
- Final scripts of the first 18 stories: `scripts-pdf/23-Team-Marketing-Stories-Scripts.pdf`.
- **Stories 19–27: Hungarian scripts LOCKED (approved by the user 2026-11-12).** Use `scripts-pdf/new-19-27/story-NN-hu.txt` word for word as the voiceover and caption script; never re-translate or edit them. Titles, concepts and the Persian back-translations: `scripts-pdf/new-19-27/stories.json` and the PDF next to it. (The user's own numbering skipped; these are numbered 19–27 in order.)

## Pictures (free, automatic)
- `python3 tools/genimage.py "<prompt>" out.jpg --n 3`: FLUX.1 schnell on the user's Cloudflare Workers AI (free daily allowance; Apache-2.0 model, commercial use OK; the Cloudflare credential is injected by the environment). 1024×1024, about 3 s each; make 3 and pick the best.
- Prompt style that works: "black and white editorial photograph, … plain light grey seamless background / natural light, premium minimal magazine style, sharp focus"; for objects on the page: "studio product photograph … isolated on a plain pure white seamless background". Avoid visible logos and text in pictures.
- Pexels API keys are paused (2026-11); OpenArt Plus (MCP connector, $34/mo, commercial rights) or the OpenAI image API are the paid upgrades if more quality or AI video is needed.

## Motion-design reels (reference remakes, e.g. `whitespace-game/`)
- Captions always at the **top**, never at the bottom (Instagram's red zone). The visuals sit below them (stage transform: scale .87, centred at y 1205).
- Captions: the reference's own caption style (e.g. the typewriter monospace line), but placed at the top above the visual — not the story-film caption style.
- Sound (approved with M01, 2026-11-12, replaces the earlier music rule): **no music at all**, only elegant sound effects that exactly match the animation. The picture writes every motion's start/end as cues (`window.EV` → `events.json`) and `mix.py` places each sound on them with `tools/motion_sound2.py` (`write_mix(..., bed_level=0.0)`): whooshes peak while things move, soft thuds land on the landing frame, glides follow growing/shrinking, soft chimes on coins; no clicks, pops, ticks or dings, and no sound without a visible motion. Effects about level with the voice. Never reuse the reference's audio. See `m01-mirroring/mix.py`.
- Render at **60 fps**: `FPS=60 sh tools/master.sh <film> <film>`.
- **Highest quality (user 2026-11-14):** for the final export use `FPS=60 sh tools/master-hq.sh <film> <film>`: frames drawn at 4K (2160×3840), scaled to 1080×1920 with lanczos (sharper lines and text), CRF 8 → `<film>-MASTER-HQ.mp4`. About 4× slower than `master.sh`.
- **LOCKED template (user, 2026-11-12): `m01-mirroring/` (M01, HU 009).** Every motion reel follows it, picture and sound. One continuous take (`stage: false`, a single scene, bloom pass, mirror reflections), shapes 55–80% of the frame width, every transition a real motion (vortex, light scan, melt, drop and bounce, slide in/out, tunnel zoom, iris); where the reference's idea is weak, invent our own in the same neon style.
- **User feedback 2026-11-12 (the first M01–M14 batch was rejected and removed):** always make ONE test video and get the user's OK before building the rest of a batch. Follow the reference video closely, shot by shot:
  - visuals **big and bold**, filling the frame like the original (thick glowing lines, large shapes), never small icons in empty space
  - **continuous motion**: each shape morphs, moves or grows into the next one with smooth camera moves; no things popping in and out, no blur-cuts between unrelated icons
  - **sound**: no music; only elegant effects placed exactly on the motions (see the Sound rule above); no clicky pops, dings or tick sounds; check the very end of every ElevenLabs voice for a cut-off burst (`end_clean` in `motion_sound2.py` fixes it)

- **Motion reels M01–M16: Hungarian scripts LOCKED (user-approved 2026-11-12).** Use `scripts-pdf/motion-01-16/MNN-hu.txt` word for word (voice David at 1.1×); never re-translate or edit them. Reference videos: M01–M15 are one creator's black neon line-art style (like `whitespace-game/`); M16 (Luxury Green palettes) is a bright colour-palette style. English transcripts and Persian back-translations are in the same folder. Terminology: „halo-hatás” (not „glóriahatás”).

## Exact reference remakes (e.g. `boss-difference/`, HU 011)
- When the user asks to "recreate this exactly" (user 2026-11-13, the boss-difference simulation): copy the reference **frame for frame**: the same shots, camera moves, timing (read the reference's frame times and use them), counter values and story beats (e.g. the boss walks over and hits a worker). Only the characters (our mascot world) and the language (Hungarian) change.
- Sound: use **the reference's own audio** (music and effects), cut from where its video starts to its loop point. This overrides "never reuse the reference's audio" for these remakes only, because the user asked for it.
- No 23 end card and no call to action: the video ends where the reference ends (`start({..., ending: false})` in the film's `kit.js`).
- On-screen text in **Montserrat Bold** (our font, has ő and ű); never Lilita One (it drew Ő/Ű wrong).

## 2.5D story style (LOCKED by the user 2026-11-29: "it performed better than my other, more static posts"; model: `nightclub-line/`, HU 016)
Use this for story videos from now on (marketing stories and reference remakes, both pages). It looks halfway between 2D and 3D, the camera keeps changing, and the whole video plays like a story.
- **How it is built:**
  - **Backgrounds:** each shot's background is a soft 3D plate rendered in Blender with no characters (`3d/plate.py`, the sets in `3d/sets.py`). Its camera is saved next to it (`2d/plates/<shot>.json`).
  - **Characters:** our 2D mascots (`2d/toon.js`: flat fills, soft shading, thick dark outline) are drawn on top in the canvas film (`2d/main.js`). They stand exactly where they would in 3D, projected through the saved camera and sorted by depth.
  - **Props in front of people:** anything people stand behind (ropes, counters, tables) is drawn in 2D or clipped, so nobody looks mixed into it.
- **Camera:**
  - A new angle every 1–3 s, like a cut-together story: wide shots, mediums, close-ups, an over-the-shoulder, a low angle, an aerial, a pan that follows people walking.
  - Every shot moves a little (slow push-in or pan).
  - Never too close: whole bodies or at least half bodies with room around them (the user said "bring the camera further" several times).
- **World:**
  - Brand blue (blue brick, navy night sky) with warm lights and neon accents.
  - Real-looking places: lit windows, street lamps, bottles on lit shelves, a glossy taxi.
- **Characters:**
  - Our blue mascots, dressed for their role, with funny exaggeration. Example: the gym-bulky doorman with big biceps.
  - Luxury people really look luxury: suits, gowns, pearls, blonde hair, closed red lips.
  - Natural actions: a car door opens before someone gets out; people walk at a calm pace (add a pause in the voice if a walk needs time); each handout goes to a new person.
- **Sound and captions:**
  - Voice: David at 1.15×, plus a music bed and effects on every action (footsteps, doors, cash, cheers).
  - **Dialogue (user 2026-11-29: "it was nice that sometimes there was dialogue, said in another voice"):** where the story needs it, characters speak their own short lines in quotes („Ma este nem.”) in a voice clearly different from the narrator. Each character keeps the same voice every time they speak. Way 1 (used for the doorman): pitch-shift the whole voice track once (rubberband pitch 0.8, formant kept, a little bass) and splice that character's lines in. Way 2: a different ElevenLabs voice for that character.
  - Captions word by word: at most 2–3 short words on screen, Montserrat Bold 66 px, the spoken word turquoise.
- **Workflow:**
  1. Make a check version first (the user may ask for a Persian voice to check it).
  2. Final: `sh 2d/build.sh hu` (drawn at 4K, scaled down, CRF 10, −14 LUFS).
  3. If only the sound changes, re-mix (`mix.py`) and put the new audio on the existing master with `-c:v copy`.
- **Tools:**
  - Blender `bpy` in `/root/blender-venv`, CPU Cycles, 32 samples with denoising, about 1–2 min per plate.
  - The page renderer `tools/master-frames.mjs` (needs the Lemo-Opuscar library in `/root/lemo-opuscar`).
  - Plates are gitignored (only the camera JSONs are committed), so a new container must re-render them: `W=1080 H=1920 SPP=32 python plate.py ALL`.
  - The pure-3D version (Blender characters) was rejected ("very bad"); never go back to it.

## One-scene stories (user's name for the format, 2026-11-14; HU 011 boss video: 50% retention to the end, the page's best)
- One split-screen scene comparing a bad and a good way of doing business (top: the bad one, bottom: the good one), our mascot world in the brand palette, a clear lesson, funny moments, counters that race (readable steps), a mid-video twist, a funny villain, no voice, no end card, ends where it loops. 15–22 s.
- Calm and organised: customers one at a time, a spaced line of at most three, leavers exit on the other side; big clear price tags; Montserrat Bold for all text.
- Sound: an original ElevenLabs music track made for the video (loopable), cartoon effects from `tools/sfx-lib/` a bit under the music.
- Model: `brand-difference/` (HU 013, „Ugyanaz a termék. Más márka.”). Ideas list: cheap logo vs real brand, posts once a year vs every day, ignores reviews vs listens, copycat vs original, shouting ads vs stories.

## Client websites
- **MiaValentina's Website** (miavalentina.hu): `sites/miavalentina/README.md` (access, hosting, how to deploy). Its chats run on the "MiaValentina's Website" environment, which holds the login.

## Transcribing
Skill `.claude/skills/transcribe`: `/root/lemo-opuscar/.venv/bin/python tools/transcribe.py <video/audio> --out transcripts`. Videos must be uploaded as files (Instagram/TikTok links can't be downloaded here).

## Hungarian page rules
- **Translation rule (into Hungarian): "Instagram tone".** It must sound like someone talking to the viewer, not an article read aloud. The tone reference is the user's own 18 scripts (`scripts-pdf/` and each film's `refs/script-hu.txt`); match them:
  - storytelling or conversation, social media tone, friendly and professional; no article, company or corporate language at all
  - always **te**, singular, never "Ön" or plural "ti": talk directly to the one viewer, like a friend telling them something
  - short spoken lines (about 10 words), plain everyday words; translate the meaning, not the words
  - spoken connectors and hooks like the scripts use: „De…", „És…", „Pedig…", „Mert…", „Hirtelen…", „Elmondom, miért.", „És itt jön az érdekes rész!", „De vajon…?", „De tudod, miért…?"; takeaways in the „Néha nem kell…, elég, ha…" pattern
  - avoid written constructions („ki kell derülnie", „érdemes megnézni", „tartalmat gyárt"); prefer what people say („rögtön érthetőnek kell lennie", „miért érdemes megállni", „többet posztolsz")
  - keep „hogy" before spoken question clauses („látszania kell, hogy kinek szól"); split a long sentence into two short lines, the second often starting with „És…"
  - no doubled meaning („miért… miatta"); say „megállni rajta" (stopping on a post)
  - the user has no native checker: the 18 scripts are the proven reference, so stay close to their wording and rhythm
  - watch for ambiguity (e.g. „a jó emberek" can mean "good people" → use „a megfelelő emberek")
  - well-known marketing terms may stay in English (branding, Decoy Effect); prices in forint
- **Every final Hungarian text comes with a Persian back-translation** (a literal translation of the Hungarian into Persian) so the user can check the meaning. The user may also check it with ChatGPT; weigh its notes against this rule.
- **Voice: always ElevenLabs "David"** (`M336tBVZHWWiWb4R54ui`, model `eleven_multilingual_v2`) for every Hungarian voiceover; speed 1.15× for marketing stories, 1.1× for motion-design reels (pitch kept), unless the user says otherwise.
- **For now: send only the videos, no Instagram post captions** (user 2026-11-12). With each delivery say how many are done and which come next.
- (add the caption style and hashtags here when the user gives them)

## Arabic page rules
- The 18 existing stories are already posted in Hungarian: the Arabic page needs only their Arabic versions (posts AR 1–18), then new stories in both languages.
- Arabic captions on screen: right to left, an Arabic font (e.g. Cairo or Tajawal; Montserrat has no Arabic letters); swap Hungarian words drawn in the pictures (e.g. "ÚJ", "Ft").
- (add the translation rule, dialect, Arabic voice and caption style here when the user gives them)

## Branding reels (`reels/`)
- Every fictional brand starts with a short concept in `brand.md`: what the name means, the product, the audience, and why each design choice (logo, colours, font, taglines) fits.
- Reels must be graphic-design focused, not just the logo on objects: show the identity system (supergraphic, name meaning, logo construction, palette, typography, patterns, icons, flat packaging, posters) and print full label artwork onto the photos. See `reels/README.md`.
- The look to aim for is the user's references (Belle Bakery, Luwak): a mascot/illustration, stickers, patterns and rich applications (cups, menus, loyalty cards, bags, storefronts, posters) shown in real lifestyle scenes with hands, cut fast on the beat. The logo does not need to be centred. Formats and songs: `reels/README.md`.
- One reel format per brand: each new reel is a new fictional brand. KÖRTE = Belle-style (`plan-v5.json`); KOCKA (premium brownies) = Luwak-style desk reveal on `music/ref-luwak.mp4`; SZELET (frozen pizza) = tile-mosaic style on `music/ref-3.mp4` (5 photos, 3×5 grid of tiles flipping to the next photo on the beat).
- Brands are **products** (packaged supermarket goods), not cafés or shops, unless the user asks otherwise. No animal mascots unless asked. Agree the concept with the user (name, product, palette) BEFORE building the kit.
- Reels end on the **23 end card as the last picture of the edit**: a still cut on the beat inside the same music (no sound effect, no fade-in, no extra length, no zoom on it). The 23 card cuts in exactly on the song's LAST REAL beat (screen recordings often end with silence and then the reel looping — never use audio past the song's real end; check with `tools/beats.py`), ONLY the original song, never added sounds/echo/other music: cut the 23 exactly ON the song's final hit (`"at": <hit time>` on the end23 shot; find the hit's real start with a 20 ms loudness scan, beat times can be late), and fade the song out from that hit to its real end (`"fade_from": <hit>`, `"end": <song end>`), then a short, subtle hold (`"tail": 0.3`; the 23 should not linger). KÖRTE: hit 6.68, fade to 6.88. Plan: `{"bg": "end23", "fx": "none"}` as the last shot plus `"end23": {"bg": <brand darkest>, "logo": <brand lightest>}`. Locked from the 23motion films (`ANIMATION-STYLE.md`, branch `mere-exposure`): logo file `reels/brand-assets/logo-23.png`, 30% of frame width (324×177 on 1080×1920), centred both ways, 75% opacity. Only the colours change per brand. No call to action, no text.
- Match the reference's shot count: Luwak-style = 15 different images after the drop (~13 photos + 2 design frames); Belle-style = brand board + ~6 shots.
- Never repeat a picture or use two near-identical shots (e.g. the same open box from the same angle twice); every cut must show something new.
- Desk-reveal monitor shot: the logo is on the screen in the photo's perspective (`quad` = the screen's 4 measured corners), a mouse cursor drags it in, selects it, scales it down from the corner handle (`end_scale`), moves away and deselects; the screen's own light is kept on top so it looks real.
- Every shot must relate to the brand's core product (e.g. for a canned-drink café every photo shows the can/drink); the only exceptions are packaging that contains the product and the shop/café itself. Write this into the brand's `brand.md`.
- Each brand gets a brand kit image (`kit.html` → `<brand>-brand-kit.png`) that the user uploads to ChatGPT together with the prompt file; prompts then ask ChatGPT to put those exact designs on the products (no more blank labels).
- Preferred photo method ("sketch to life"): Claude designs each scene as a flat comp (`kit.html` sections `sk-N-name`, 1024×1536, exact composition and real artwork on the products), saved to `brands/<name>/sketches/`. The user uploads the sketches + prompt file to ChatGPT, which turns each into a realistic photo keeping composition and designs exactly. See `brands/korte/23promts6.md`.
- ChatGPT image prompt files are named `23promts1.md`, `23promts2.md`, … (exact spelling, one number per file, counting across ALL brands, never reusing a number). Before making one, find the highest number ever used — including deleted files — with `find reels -name '23promts*.md'` AND `git log --all --name-only --format= | grep -o '23promts[0-9]*' | sort -V | tail -1`, and use the next. Save it in `brands/<name>/`. Write it so the user can upload the whole file to ChatGPT and just say "next":
  - Title and first line state the total, e.g. "**Total images: 8**".
  - An "Instructions for ChatGPT" block: generate only Image 1, then one image per "next", "redo" to retry, announce each as "Image N of TOTAL — name", say when all are done.
  - Tell ChatGPT to ignore its memory/earlier chats/other brands of the user (it otherwise pulls in the 23 Team mascot).
  - ChatGPT can't make true 9:16: ask for its tallest portrait size (1024×1536) and keep the subject in the middle 75% of the width; the reel tools crop to 9:16.
  - Brand + style rules once, then each prompt headed "Image N of TOTAL — name". Lifestyle prompts use the brand kit designs; only use blank labels when the tools will print the artwork themselves.
  - Include a "Look" block (clean colour-blocked studio backdrops in the brand colours, daylight/one crisp shadow, matte plain products, one hero product, straight-on and centred) and an "Avoid" block (dark moody bar, bokeh, droplets, splashes, garnish, wrong fruit, glossy CGI, stock-ad look, any text). Without these ChatGPT makes generic stock-advert images.
  - Ask ChatGPT to first confirm in one line what it read (brand, product, colours, Image 1) and wait for "start".
- Whenever you hand over a prompts file, tell the user in your message how many images it contains.
