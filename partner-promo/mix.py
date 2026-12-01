"""Sound for the partner promo (user 2026-12-01: "add an elegant minimal background music, add sound effects for visuals transitions and animations"):
Vera's voiceover at 1.18x (refs/vo.wav), an original ElevenLabs minimal music bed (refs/music-minimal.mp3: felt piano, airy pads) ducked under her
voice, and quiet studio effects from tools/sfx-lib on the picture:
  - a soft whoosh on every page / wipe transition (flat/cues.json "ev"),
  - a soft pop on every element that springs in (flat/cues.json "in ..."); a quick run of them (a staggered row) rises in pitch like a small arpeggio,
  - a felt-soft touch when an element leaves ("out ..."),
  - a shimmer on the first and last 23 badge, a swell on "20%", coins on the commission, a shutter on the camera flash.
flat/cues.json comes from `node cues.mjs flat flat/cues.json` (the film reports every spring()/pop() cue while it is stepped through). -> out/mix.wav"""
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
# transitions: the whoosh peaks as the page grows (the morph runs t0 - .45 .. t0 + .45)
for k, t in enumerate(C['ev']): add('whoosh-soft-a' if k % 2 else 'whoosh-soft-b', t - .55, .26)
ins = sorted(float(k.split()[1]) for k in C['cues'] if k.startswith('in ')); outs = sorted(float(k.split()[1]) for k in C['cues'] if k.startswith('out '))
run = 0
for i, t in enumerate(ins):
    run = run + 1 if i and t - ins[i - 1] < .3 else 0                     # position inside a staggered row
    if any(abs(t - e) < .25 for e in C['ev']): continue                    # the whoosh already carries it
    add('pop-soft', t + .02, .13 * (.85 ** min(run, 4)), 1.0 + .06 * min(run, 6))
for t in outs: add('settle-soft', t + .12, .1)
W = json.load(open(os.path.join(HERE, 'refs', 'words.json'))); first = lambda p, after=0: next(w[1] for w in W if w[0].lower().startswith(p) and w[1] >= after)
t23 = [w[1] for w in W if w[0] == '23']
add('reveal-shimmer', t23[0], .24); add('reveal-shimmer', t23[-1], .28)
t20 = first('20%'); add('swell-glow', t20, .2); [add('coin-clink', t20 + .5 + .32 * k, .09, 1 + .04 * k) for k in range(3)]
add('camera-shutter', first('fotókat') - .05, .12)
# the booking and the sale (user 2026-12-01 mock-ups): taps on the date, the time and the button, a sparkle on the confirmation, a clink as the product lands in the cart, a swell as sales climb
rv, sl = first('foglalásokat'), first('értékesíthessék')
for dt in (0, .85, 1.15): add('pop-soft', rv + dt, .12, 1.35)
add('sparkle-soft', rv + 1.65, .16); add('pop-soft', sl + .2, .12, 1.35); add('coin-clink', sl + .75, .1); add('swell-glow', sl + 1.1, .12)
# growth charts: a soft rising draw-on as the bars climb
add('draw-on-a', first('fejlődéshez') - .25, .13); add('draw-on-b', first('fejlődni') - .2, .14)
# music: the track's own outro ends ~213 s; repeat a 12 s phrase in the middle (1 s crossfade) so the outro lands on the closing badge
m = load(os.path.join(HERE, 'refs', 'music-minimal.mp3')); m = m / (np.abs(m).max() + 1e-9)
a, b, xf = int(100 * SR), int(88 * SR), int(1 * SR); ramp = np.linspace(0, 1, xf)
m = np.concatenate([m[:a], m[a:a + xf] * (1 - ramp) + m[b:b + xf] * ramp, m[b + xf:]])
mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
env = np.convolve(np.abs(vo), np.ones(int(.4 * SR)) / int(.4 * SR), 'same'); duck = 1 - .45 * np.clip(env / (env.max() * .2), 0, 1)
mus *= .42 * duck; k = int(2.5 * SR); mus[-k:] *= np.linspace(1, 0, k); mus[:int(.4 * SR)] *= np.linspace(0, 1, int(.4 * SR))
mix = vo * 1.0 + fx + mus; mix = mix / np.abs(mix).max() * .9
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', os.path.join(HERE, os.environ.get('OUT', 'out/mix.wav'))], input=mix.tobytes(), check=True)
print('mix.wav', END, 's;', len(C['ev']), 'whooshes,', len(ins), 'pops,', len(outs), 'outs')
