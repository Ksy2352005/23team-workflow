"""Full Service Marketing promo, English test voiceover (user 2027-01-01: "do English now, it's a test; I'll send the HU script later").
refs/script-en.txt word for word; ElevenLabs Vera (xjlfQQ3ynqiEyRpArrT8) on eleven_v4, language en, one request per line with its neighbours as
context; character timestamps -> refs/vo.wav + refs/words.json ([word, start, end, stage]) + refs/stages.json. SPEED: rubberband, pitch kept.
    python3 vo.py"""
import json, os, base64, subprocess, urllib.request, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; SPEED = float(os.environ.get('SPEED', 1.10))
VOICE, MODEL = 'xjlfQQ3ynqiEyRpArrT8', 'eleven_v4'
raw = open(os.path.join(HERE, 'refs', 'script-en.txt'), encoding='utf-8').read().split('\n')[1:]
items, st = [], 0
for l in raw:
    l = l.strip()
    if not l: st += 1 if items and items[-1][0] == st else 0; continue
    items.append((st, l))
EXTRA = {}   # seconds of extra room after a line (animation beats), keyed by the line's first words
os.makedirs(os.path.join(HERE, 'refs', 'vo'), exist_ok=True)
def tts(k, text, prev, nxt):
    p = os.path.join(HERE, 'refs', 'vo', f't_{hashlib.sha1(text.encode()).hexdigest()[:12]}.json')   # cached by the line's text: unchanged lines keep their take
    if os.path.exists(p): return json.load(open(p))
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'en', 'previous_text': prev, 'next_text': nxt,
                       'voice_settings': {'stability': .5, 'similarity_boost': .85}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128', data=body, headers={'Content-Type': 'application/json'}, method='POST')
    try: d = json.loads(urllib.request.urlopen(req, timeout=300).read())
    except urllib.error.HTTPError as e:
        if b'previous_text' in e.read() or True:   # some models refuse context fields: retry without them
            body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'en', 'voice_settings': {'stability': .5, 'similarity_boost': .85}}).encode()
            d = json.loads(urllib.request.urlopen(urllib.request.Request(req.full_url, data=body, headers={'Content-Type': 'application/json'}, method='POST'), timeout=300).read())
    json.dump(d, open(p, 'w')); return d
def pcm(b): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=b, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
out, words, stages, t = [], [], {}, .6
for k, (s, text) in enumerate(items):
    d = tts(k, text, items[k - 1][1] if k else '', items[k + 1][1] if k + 1 < len(items) else ''); x = pcm(base64.b64decode(d['audio_base64']))
    nz = np.where(np.abs(x) > .01)[0]; lead = max(0, nz[0] - int(.03 * SR)); x = x[lead:nz[-1] + int(.15 * SR)]; dl = lead / SR   # trim silence
    al = d.get('alignment') or d['normalized_alignment']; ch, a0, b0 = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    stages.setdefault(s, round(t, 3)); w, ws = '', None
    for c, a, b in zip(ch + [' '], a0 + [0], b0 + [0]):
        if c.isspace():
            if w: words.append([w, round(t + ws - dl, 3), round(t + we - dl, 3), s]); w = ''
            continue
        if not w: ws = a
        w += c; we = b
    out.append((t, x)); nxt = items[k + 1][0] if k + 1 < len(items) else s
    t += len(x) / SR + (.9 if nxt != s else .4) + next((v for p, v in EXTRA.items() if text.startswith(p)), 0) * SPEED
N = int((t + .4) * SR); vo = np.zeros(N)
for a, x in out: i = int(a * SR); vo[i:i + len(x)] += x[:N - i]
vo = vo / np.abs(vo).max() * .9
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={SPEED}:pitchq=quality', os.path.join(HERE, 'refs', 'vo.wav')], input=vo.tobytes(), check=True)
words = [[w, round(a / SPEED, 3), round(b / SPEED, 3), s] for w, a, b, s in words]; stages = {k: round(v / SPEED, 3) for k, v in stages.items()}
json.dump(words, open(os.path.join(HERE, 'refs', 'words.json'), 'w'), ensure_ascii=False)
json.dump({'stages': stages, 'lines': items, 'duration': round((t + .4) / SPEED, 3)}, open(os.path.join(HERE, 'refs', 'stages.json'), 'w'), ensure_ascii=False, indent=1)
print('vo.wav', round((t + .4) / SPEED, 2), 's,', len(words), 'words, stages', stages)
