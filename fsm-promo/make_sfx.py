"""FSM promo v4 sound set (user 2027-01-01: the v3 effects were "veryyy bad and wrong"). Few, elegant, tech-promo sounds from the
ElevenLabs sound-effects API (key injected by the environment), 3 takes each; pick_sfx() in mix.py uses take 1 unless told otherwise.
Run: python3 make_sfx.py (skips files that exist)."""
import json, os, urllib.request
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx')
STYLE = ', premium minimal tech brand promo sound design, clean, polished, high quality, no music, no voice, no cartoon'
LIB = {
  'travel': (2.4, 'smooth cinematic camera fly-through whoosh, airy wind rush that builds, glides past and fades, soft low rumble underneath, no impact'),
  'arrive': (1.2, 'soft deep sub bass bloom, gentle warm low thump with a short airy tail, subtle arrival'),
  'check': (0.5, 'soft clean user interface confirmation tick, gentle muted wooden pluck, subtle'),
  'shutter': (0.5, 'professional DSLR camera shutter click, crisp mechanical single shot'),
  'stamp': (0.7, 'rubber stamp pressed firmly onto paper on a desk, soft heavy muted thud'),
  'reveal': (2.2, 'elegant soft cinematic logo reveal, warm airy shimmer swell resolving into a soft low hit'),
  'swoosh': (0.7, 'short soft air swoosh of a small card sliding into place, subtle'),
}
os.makedirs(HERE, exist_ok=True)
for name, (dur, text) in LIB.items():
    for k in (1, 2, 3):
        out = os.path.join(HERE, f'{name}-{k}.mp3')
        if os.path.exists(out): continue
        body = json.dumps({'text': text + STYLE, 'duration_seconds': dur, 'prompt_influence': .55}).encode()
        req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation', data=body, headers={'Content-Type': 'application/json'}, method='POST')
        try: data = urllib.request.urlopen(req, timeout=120).read(); open(out, 'wb').write(data); print('made', out, flush=True)
        except Exception as e: print('fail', name, k, e, flush=True)
