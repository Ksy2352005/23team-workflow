"""Sound for the partner promo: Vera's voiceover (refs/vo.wav, 1.10x), an original ElevenLabs minimal music bed (refs/music-minimal.mp3: felt
piano, airy pads) ducked under her voice, and only a FEW quiet effects, each on a clearly visible motion (user 2026-12-01: "minimal sound
effects that match the animation; now it's full of random extra annoying sound effects" -> no pops on every element, no taps, no exits):
  - one soft whoosh on each scene change (flat/cues.json "ev": the page grows / the circle wipes),
  - a shimmer when the 23 badge appears (first and last), a sparkle on the booking confirmation, one clink as the product drops into the cart,
    a swell when the big 20% appears and a very soft clink as each coin lands on the stack.
flat/cues.json: `node cues.mjs flat flat/cues.json`. -> out/mix.wav"""
import os, subprocess, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
C = json.load(open(os.path.join(HERE, 'flat', 'cues.json'))); END = C['dur']
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
N = int(END * SR); vo = np.zeros(N); v = load(os.path.join(HERE, os.environ.get('VO', 'refs/vo.wav'))); vo[:min(N, len(v))] = v[:N]
fx = np.zeros(N); LIB = {}
def sfx(name):
    if name not in LIB: x = load(os.path.join(HERE, '..', 'tools', 'sfx-lib', name + '.mp3')); LIB[name] = x / (np.abs(x).max() + 1e-9)
    return LIB[name]
def add(name, t, g, pitch=1.0):
    x = sfx(name)
    if pitch != 1.0: x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x)   # resample = pitch up (shorter)
    a = int(t * SR); b = min(N, a + len(x))
    if 0 <= a < N: fx[a:b] += x[:b - a] * g
# scene changes: the whoosh peaks as the page grows (the morph runs t0 - .45 .. t0 + .45)
for k, t in enumerate(C['ev']): add('whoosh-soft-a' if k % 2 else 'whoosh-soft-b', t - .55, .16)
W = json.load(open(os.path.join(HERE, 'refs', 'words.json'))); first = lambda p, after=0: next(w[1] for w in W if w[0].lower().startswith(p) and w[1] >= after)
t23 = [w[1] for w in W if w[0] == '23']
add('reveal-shimmer', t23[0] - .1, .16); add('reveal-shimmer', t23[-1] - .1, .18)        # the badge flips in / the closing badge
rv, sl = first('foglalásokat'), first('értékesíthessék')
add('sparkle-soft', rv + 1.6, .12)                                                         # booking confirmed (the tick)
add('coin-clink', sl + .78, .07)                                                           # the product lands in the cart
t20, each = first('20%'), first('hónapban')
add('swell-glow', t20 - .2, .12)                                                           # the big 20% springs in
for i in range(6): add('coin-clink', each - .1 + i * .4 + .4, .045, 1 + .03 * i)          # each month's coin lands on the stack
ins, outs = [], []
# music: the track's own outro ends ~213 s; repeat a 12 s phrase in the middle (1 s crossfade) so the outro lands on the closing badge
m = load(os.path.join(HERE, 'refs', 'music-minimal.mp3')); m = m / (np.abs(m).max() + 1e-9)
a, b, xf = int(100 * SR), int(88 * SR), int(1 * SR); ramp = np.linspace(0, 1, xf)
while len(m) < (END + 4) * SR: m = np.concatenate([m[:a], m[a:a + xf] * (1 - ramp) + m[b:b + xf] * ramp, m[b + xf:]])   # repeat the 88-100 s phrase until the track is long enough
mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
env = np.convolve(np.abs(vo), np.ones(int(.4 * SR)) / int(.4 * SR), 'same'); duck = 1 - .45 * np.clip(env / (env.max() * .2), 0, 1)
mus *= .42 * duck; k = int(2.5 * SR); mus[-k:] *= np.linspace(1, 0, k); mus[:int(.4 * SR)] *= np.linspace(0, 1, int(.4 * SR))
mix = vo * 1.0 + fx + mus; mix = mix / np.abs(mix).max() * .9
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', os.path.join(HERE, os.environ.get('OUT', 'out/mix.wav'))], input=mix.tobytes(), check=True)
print('mix.wav', END, 's;', len(C['ev']), 'whooshes + 11 accents')
