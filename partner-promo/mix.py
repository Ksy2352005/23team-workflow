"""Sound for the partner promo: Vera's voiceover (refs/vo.wav), an original ElevenLabs premium corporate music bed (refs/music.mp3) ducked under
her voice, and quiet studio effects from tools/sfx-lib on the picture: a whoosh on every camera flight between stations, a shimmer when the
23 badge appears. -> out/mix.wav"""
import os, subprocess, re
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; END = 290.6
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
N = int(END * SR); vo = np.zeros(N); v = load(os.path.join(HERE, 'refs', 'vo.wav')); vo[:min(N, len(v))] = v[:N]
fx = np.zeros(N)
def add(name, t, g):
    x = load(os.path.join(HERE, '..', 'tools', 'sfx-lib', name + '.mp3')); x = x / (np.abs(x).max() + 1e-9); a = int(t * SR); b = min(N, a + len(x))
    if 0 <= a < N: fx[a:b] += x[:b - a] * g
starts = [float(x) for x in re.findall(r'station\(([\d.]+),', open(os.path.join(HERE, 'web', 'stations.js')).read())][1:]
for k, t in enumerate(starts): add('whoosh-soft-a' if k % 2 else 'whoosh-soft-b', t - .75, .22)
add('reveal-shimmer', 17.4, .25); add('reveal-shimmer', 283.8, .3); add('swell-glow', 277.3, .2)
m = load(os.path.join(HERE, 'refs', 'music.mp3')); m = m / (np.abs(m).max() + 1e-9); mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
env = np.convolve(np.abs(vo), np.ones(int(.3 * SR)) / int(.3 * SR), 'same'); duck = 1 - .5 * np.clip(env / (env.max() * .2), 0, 1)
mus *= .3 * duck; k = int(3 * SR); mus[-k:] *= np.linspace(1, 0, k)
mix = vo * 1.0 + fx + mus; mix = mix / np.abs(mix).max() * .9
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', os.path.join(HERE, 'out', 'mix.wav')], input=mix.tobytes(), check=True)
print('mix.wav', END, 's;', len(starts), 'whooshes')
