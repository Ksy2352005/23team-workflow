"""English check version of the partner-promo voiceover (user 2026-12-01: "one as an example in English so I can double check the animation").
refs/script-en.txt is a sentence-for-sentence translation of the approved Hungarian script. Vera (same voice, eleven_v4, language en) reads each
paragraph; each English sentence is placed where its Hungarian sentence starts in the final (1.18x) timeline, so the picture (keyed to the
Hungarian words) matches; a sentence longer than its slot is sped up to fit. -> refs/vo-en.wav
    python3 en_vo.py"""
import json, os, re, base64, subprocess, urllib.request
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; VOICE = 'xjlfQQ3ynqiEyRpArrT8'
def paras(f):
    out = []
    for l in open(os.path.join(HERE, 'refs', f), encoding='utf-8').read().split('\n')[1:]:
        l = l.strip()
        if l and not re.match(r'^\d+\.\s', l): out.append(l)
    return out
HU, EN = paras('script-hu.txt'), paras('script-en.txt'); assert len(HU) == len(EN), (len(HU), len(EN))
W = json.load(open(os.path.join(HERE, 'refs', 'words.json')))
# Hungarian sentence starts (final timeline): walk the words paragraph by paragraph
starts, i = [], 0
for p in HU:
    toks = p.split(); ss = [W[i][1]]
    for j, tok in enumerate(toks[:-1]):
        if tok.endswith('.'): ss.append(W[i + j + 1][1])
    starts.append(ss); i += len(toks)
assert i == len(W), (i, len(W))
os.makedirs(os.path.join(HERE, 'refs', 'vo-en'), exist_ok=True)
def tts(k, text):
    p = os.path.join(HERE, 'refs', 'vo-en', f'p{k:02d}.json')
    if os.path.exists(p): return json.load(open(p))
    body = json.dumps({'text': text.replace('23 Team', 'Twenty-three Team'), 'model_id': 'eleven_v4', 'language_code': 'en', 'voice_settings': {'stability': .5, 'similarity_boost': .85}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128', data=body, headers={'Content-Type': 'application/json'}, method='POST')
    d = json.loads(urllib.request.urlopen(req, timeout=300).read()); json.dump(d, open(p, 'w')); return d
def pcm(b, af=None):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error'] + (['-f', 'f64le', '-ar', str(SR), '-ac', '1'] if af else []) + ['-i', '-'] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f64le', '-'], input=b, capture_output=True, check=True).stdout, np.float64)
flat = [s for ss in starts for s in ss] + [W[-1][2] + 1.5]
END = W[-1][2] + 1.6; vo = np.zeros(int(END * SR) + SR * 3); n = 0
for k, p in enumerate(EN):
    d = tts(k, p); x = pcm(base64.b64decode(d['audio_base64'])); al = d['alignment']; ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    cuts = [0.0]   # sentence boundaries in the English audio: between a '.' and the next letter
    for j, c in enumerate(ch[:-1]):
        if c == '.' and j + 1 < len(ch) and ch[j + 1] == ' ': nxt = next(m for m in range(j + 1, len(ch)) if not ch[m].isspace()); cuts.append((en[j] + st[nxt]) / 2)
    cuts.append(len(x) / SR)
    assert len(cuts) - 1 == len(starts[k]), (k, len(cuts) - 1, len(starts[k]), p)
    for s in range(len(cuts) - 1):
        a, b = int(cuts[s] * SR), int(cuts[s + 1] * SR); y = x[a:b]; nz = np.where(np.abs(y) > .01)[0]
        if len(nz): y = y[max(0, nz[0] - int(.03 * SR)): nz[-1] + int(.12 * SR)]
        t0 = flat[n]; slot = flat[n + 1] - t0 - .15; dur = len(y) / SR
        if dur > slot: tempo = dur / slot; y = pcm(y.tobytes(), f'rubberband=tempo={tempo:.4f}:pitchq=quality'); print(f'p{k} s{s}: {dur:.2f}s > slot {slot:.2f}s -> x{tempo:.2f}')
        i0 = int(t0 * SR); vo[i0:i0 + len(y)] += y; n += 1
vo = vo[:int(END * SR)]; vo = vo / np.abs(vo).max() * .9
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(HERE, 'refs', 'vo-en.wav')], input=vo.tobytes(), check=True)
print('vo-en.wav', round(END, 2), 's,', n, 'sentences')
