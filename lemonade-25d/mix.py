"""Sound for the 2.5D lemonade story (user 2026-11-29): the original Hungarian voiceover (David), the dad's line in a deeper voice
(the locked dialogue rule), an original ElevenLabs summer music bed (refs/music.mp3), CC0 effects from ../lemonade-sign/sfx on the actions,
the little character sounds of the 2D film (../lemonade-sign/vox), and the end-card call to action (line 4, the fallback file at the voice's level)."""
import json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
STORY, CTA_AT = 54.3, 54.65
W = json.loads(open(os.path.join(HERE, '2d', 'captions.js')).read().split('=', 1)[1].strip().rstrip(';'))
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
cta = load(os.path.join(HERE, '..', 'tools', 'cta', 'cta-4-hu-x1.15.mp3'))
e = np.where(np.abs(cta) > np.abs(cta).max() * .03)[0]; cta = cta[max(0, e[0] - 200):e[-1] + 2400]
END = round(CTA_AT + len(cta) / SR + 1.5, 2); N = int(END * SR)
v = load(os.path.join(HERE, 'refs', 'voiceover-hu.mp3')); v = v / np.abs(v).max() * .85
def deeper(x):   # the whole track pitch-shifted once and re-aligned, so a character's lines always sound the same
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'rubberband=pitch=0.8:formant=preserved,bass=g=3:f=140', '-f', 'f64le', '-'],
                         input=x.tobytes(), capture_output=True, check=True).stdout, np.float64).copy()
    ex, ey = [np.convolve(np.abs(z[:SR * 20]), np.ones(480) / 480, 'same')[::48] for z in (x, y)]
    lag = max(range(0, 60), key=lambda L: np.dot(ex[:len(ex) - L], ey[L:len(ex)])) * 48
    y = y[lag:]; return np.concatenate([y, np.zeros(max(0, len(x) - len(y)))])[:len(x)]
dv = deeper(v)
for a, b in ((W[33][1] - .06, W[37][2] + .08),):   # the dad: „Próbálj meg valami mást kiírni!”
    i, j = int(a * SR), int(b * SR); k = int(.03 * SR); en = np.ones(j - i); en[:k] = np.linspace(0, 1, k); en[-k:] = np.linspace(1, 0, k); v[i:j] = v[i:j] * (1 - en) + dv[i:j] * en
vo = np.zeros(N); vo[:min(N, len(v))] = v[:N]
speech = np.sqrt(np.mean(v[np.abs(v) > .05] ** 2)); cs = np.sqrt(np.mean(cta[np.abs(cta) > np.abs(cta).max() * .06] ** 2))
c0 = int(CTA_AT * SR); vo[c0:c0 + len(cta)] += (cta * speech / cs)[:N - c0]   # the CTA at the voice's own speech level
fx = np.zeros(N)
def add(name, t, g, dur=None, d='lemonade-sign/sfx'):
    p = os.path.join(HERE, '..', d, name if '.' in name else name + ('.ogg' if 'sfx' in d else '.wav'))
    x = load(p); x = x / (np.abs(x).max() + 1e-9)
    if dur: x = x[:int(dur * SR)]
    k = min(len(x), int(.05 * SR)); x[-k:] *= np.linspace(1, 0, k)
    a = int(t * SR); b = min(N, a + len(x))
    if 0 <= a < N: fx[a:b] += x[:b - a] * g
vox = lambda n, t, g=.35: add(n, t, g, d='lemonade-sign/vox')
def steps(t0, t1, every=.42, g=.16, kind='concrete'):
    k = 0; t = t0
    while t < t1: add(f'footstep_{kind}_00{k % 5}', t, g); t += every; k += 1
# —— the actions ——
add('bookPlace1', 1.6, .22); add('bookPlace1', 2.2, .15)                              # cups set out
add('bookFlip1', 3.1, .3); add('cloth1', 4.7, .12, dur=1.6); add('cloth2', 5.7, .1, dur=.8)   # the sheet, the marker
steps(6.8, 9.2, g=.12); steps(7.2, 9.3, .47, .1); steps(9.25, 11.5, .4, .18)          # people walk past
vox('ow_sigh', 12.0, .3); add('impactPlate_light_001', 12.6, .2); add('impactPlate_light_003', 13.05, .2)
add('doorOpen_1', 13.62, .35); steps(14.05, 15.9, .5, .16)
add('impactWood_light_002', 17.45, .25)                                                # dad taps the sign
vox('ow_hm', 19.9, .25); vox('ow_ooh', 21.1, .32)                                      # thinking... the idea
for k, t in enumerate((21.85, 22.25, 22.65, 23.05)): add(f'cloth{k % 4 + 1}', t, .14, dur=.35)   # brush strokes
add('impactWood_medium_000', 23.55, .3); add('impactWood_light_000', 29.45, .25)
add('bike_spokes', 30.5, .3, dur=1.5); add('bike_bell', 31.35, .35); add('creak1', 31.95, .25)
add('impactSoft_medium_000', 32.45, .2); add('swallow-01', 33.55, .3); vox('c_mmm', 34.1, .3)
steps(33.75, 35.4, .38, .15)
add('bottle-open-02', 36.0, .12); add('impactPlate_light_000', 36.6, .18); add('handleCoins', 36.62, .3, dur=.8)
for k in range(5): add(f'impactMetal_light_00{k}', 37.55 + k * .55, .18)
vox('c_yay', 38.6, .3); vox('q_ooh', 39.4, .25)
add('handleCoins2', 40.5, .32, dur=1.0); add('chips-collide-1', 41.2, .25); add('handleCoins', 41.8, .28, dur=.7); vox('ow_hehe', 42.15, .3)
vox('c_wow', 44.45, .3); vox('c_laugh', 44.9, .22)
for k, t in enumerate((50.62, 50.8, 50.95)): add(f'impactGlass_light_00{k}', t, .3)
add('impactSoft_medium_001', 51.2, .2); add('cloth3', 51.45, .15, dur=.3); vox('g_ahh', 53.1, .3)
# —— the music: low under the voice, ducked while he speaks, out over the end card ——
m = load(os.path.join(HERE, 'refs', 'music.mp3')); m = m / (np.abs(m).max() + 1e-9); mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
env = np.convolve(np.abs(vo), np.ones(int(.25 * SR)) / int(.25 * SR), 'same'); duck = 1 - .45 * np.clip(env / (env.max() * .25), 0, 1)
mus *= .2 * duck; k = int(2.0 * SR); mus[-k:] *= np.linspace(1, 0, k)
mix = vo * 1.15 + fx + mus; mix = mix / np.abs(mix).max() * .9
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', os.path.join(HERE, 'out', 'mix.wav')], input=mix.tobytes(), check=True)
print('mix.wav', END, 's (set END in 2d/main.js to this)')
