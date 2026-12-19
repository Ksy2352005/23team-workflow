---
name: story-films
description: 23 Team marketing story films (the 23motion films, mascot-world stories, the locked 2.5D story style like nightclub-line/, one-scene stories like the boss video): world, colours, captions, voice speed, scripts, mastering. Use for any marketing story film, new story, re-render or Arabic version of a story.
---
# Marketing story films
(Moved here word for word from CLAUDE.md on 2026-12-19 so these rules load only in the chats that need them. The shared rules in CLAUDE.md still apply.)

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
