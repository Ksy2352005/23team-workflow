"""Sound for the Full Service Marketing promo (EN): the voiceover (refs/vo.wav) is the master timeline, an original minimal music bed
(../partner-promo/refs/music-minimal.mp3, felt piano + airy pads) ducked under the voice, and only a few quiet effects on clear motions:
  - one soft whoosh on each camera whip between stations (film/cues.json "whips", made by `node cues.mjs film film/cues.json`),
  - a shimmer when the 23 badge appears, a camera shutter on "shooting", a soft stamp on "approval",
  - a long whoosh for the final pull-back over the whole roadmap and a shimmer as the team gathers round the logo.
-> out/mix.wav (loudness is set to -14 LUFS by tools/master-hq.sh)"""
import os, subprocess, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
C = json.load(open(os.path.join(HERE, 'film', 'cues.json'))); END = C['dur']
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
N = int(END * SR); vo = np.zeros(N); v = load(os.path.join(HERE, 'refs', 'vo.wav')); vo[:min(N, len(v))] = v[:N]
fx = np.zeros(N); LIB = {}
def add(name, t, g):
    if name not in LIB: x = load(os.path.join(HERE, '..', 'tools', 'sfx-lib', name + '.mp3')); LIB[name] = x / (np.abs(x).max() + 1e-9)
    x = LIB[name]; a = int(t * SR); b = min(N, a + len(x))
    if 0 <= a < N: fx[a:b] += x[:b - a] * g
for k, t in enumerate(C['whips']): add('whoosh-soft-a' if k % 2 else 'whoosh-soft-b', t + .05, .15)
W = json.load(open(os.path.join(HERE, 'film', 'words.json')))
first = lambda p, after=0: next(w[1] for w in W if w[0].lower().startswith(p) and w[1] >= after)
add('reveal-shimmer', .2, .14)
add('camera-shutter', first('shooting'), .09)
add('stamp-thud', first('approval') + .1, .10)
add('whoosh-long', C['final'] - .2, .13)
add('reveal-shimmer', first('one', 96) - .1, .15)
m = load(os.path.join(HERE, '..', 'partner-promo', 'refs', 'music-minimal.mp3')); m = m / (np.abs(m).max() + 1e-9)
mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
env = np.convolve(np.abs(vo), np.ones(int(.4 * SR)) / int(.4 * SR), 'same'); duck = 1 - .45 * np.clip(env / (env.max() * .2), 0, 1)
mus *= .40 * duck; k = int(3 * SR); mus[-k:] *= np.linspace(1, 0, k); mus[:int(.4 * SR)] *= np.linspace(0, 1, int(.4 * SR))
mix = vo + fx + mus; mix = mix / np.abs(mix).max() * .9
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', os.path.join(HERE, 'out', 'mix.wav')], input=mix.tobytes(), check=True)
print('mix.wav', END, 's;', len(C['whips']), 'whooshes + 5 accents')
