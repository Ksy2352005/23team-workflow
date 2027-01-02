"""Sound for the Full Service Marketing promo (EN), v3.
- Voice: refs/vo.wav sped up SP× (pitch kept) with a GAP s pause inserted before every station, exactly as the film's time map
  (film/main.js tmap; SP, GAP and the break points come from film/cues.json, made by `node cues.mjs film film/cues.json`).
- Effects: every cue in cues.json "sfx" (a travel whoosh + landing hit per station, pops, ticks, shutter, stamp, draws, shimmers),
  from fsm-promo/sfx (v4 set, make_sfx.py; falls back to tools/sfx-lib), clearly audible under the voice.
- Music: refs/music-promo.mp3 (original ElevenLabs track, 110 BPM, premium tech groove), clearly audible, lightly ducked under the voice.
-> out/mix.wav (loudness is set to -14 LUFS when mastering)."""
import os, subprocess, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
C = json.load(open(os.path.join(HERE, 'film', 'cues.json'))); END = C['dur']; N = int(END * SR)
def load(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
# —— voice: faster + pauses before stations ——
v = load(os.path.join(HERE, 'refs', 'vo.wav'), f"atempo={C['sp']}")
cuts = [0] + [int(b / C['sp'] * SR) for b in C['brk']] + [len(v)]
parts = []
for k in range(len(cuts) - 1):
    parts.append(v[cuts[k]:cuts[k + 1]])
    if k < len(cuts) - 2: parts.append(np.zeros(int(C['gap'] * SR)))
v = np.concatenate(parts); vo = np.zeros(N); vo[:min(N, len(v))] = v[:N]
act = np.convolve(vo ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), 'same'); speech = act > act.max() * .01
vrms = np.sqrt(np.mean(vo[speech] ** 2)); vpk = np.abs(vo).max()
# —— effects ——
fx = np.zeros(N); LIB = {}
def add(name, t, g):
    if name not in LIB: f = os.path.join(HERE, 'sfx', name + '.mp3'); x = load(f if os.path.exists(f) else os.path.join(HERE, '..', 'tools', 'sfx-lib', name + '.mp3')); LIB[name] = x / (np.sqrt(np.mean(x[np.abs(x) > np.abs(x).max() * .05] ** 2)) + 1e-9)
    x = LIB[name]; a = int(t * SR); b = min(N, a + len(x))
    if 0 <= a < N: fx[a:b] += x[:b - a] * g
for t, name, g in C['sfx']: add(name, t, g)
fx *= vrms * .7  # effects clearly audible, a few dB under the voice
# —— music ——
MP = os.path.join(HERE, 'refs', 'music-promo.mp3'); ML = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', MP], capture_output=True, text=True).stdout)
m = load(MP, f'atempo={ML / (END + .3):.5f}' if ML < END + .3 else None);   # a longer film: the track is slowed a touch (pitch kept) so it still ends with the film
mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
mrms = np.sqrt(np.mean(mus[int(2 * SR):int(90 * SR)] ** 2))
env = np.convolve(speech.astype(float), np.ones(int(.3 * SR)) / int(.3 * SR), 'same')
mus *= vrms / mrms * .62 * (1 - .3 * env)  # ~-8 LU under the voice while she speaks, louder in the pauses
fi, fo = int(.3 * SR), int(2.5 * SR); mus[:fi] *= np.linspace(0, 1, fi); mus[-fo:] *= np.linspace(1, 0, fo)
mix = vo + fx + mus; mix = mix / np.abs(mix).max() * .9
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
for nm, x in [('mix', mix), ('stem-fx', fx), ('stem-music', mus), ('stem-vo', vo)]:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', os.path.join(HERE, 'out', nm + '.wav')], input=x.tobytes(), check=True)
print('mix.wav', END, 's;', len(C['sfx']), 'effects; voice ends at', round(len(v) / SR, 2))
