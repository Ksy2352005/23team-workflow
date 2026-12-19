---
name: motion-reels
description: 23 Team motion-design reels (the M-series, reference remakes like whitespace-game/ or m01-mirroring/, exact reference remakes like boss-difference/): locked palette, line style, the orb, hooks, concrete visuals, captions, 60 fps sound and export. Use for any motion reel or motion-design video for the Hungarian or Arabic page.
---
# Motion-design reels
(Moved here word for word from CLAUDE.md on 2026-12-19 so these rules load only in the chats that need them. The shared rules in CLAUDE.md still apply.)

## Motion-reel look (from the shared rules)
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
