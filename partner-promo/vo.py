"""The partner-promo voiceover (user 2026-11-30): the approved Hungarian script word for word (refs/script-hu.txt), ElevenLabs voice
„Vera - Young, Energetic and Expressive” (xjlfQQ3ynqiEyRpArrT8, Hungarian), eleven_v4 (her fine-tuned model). The numbered section titles are not read
(they are structure); every body paragraph is read exactly. Each paragraph is one request with its neighbours as context (natural flow), with
character timestamps -> refs/vo.wav + refs/words.json ([word, start, end, section]) + refs/sections.json.
    python3 vo.py
"""
import json, os, re, base64, subprocess, urllib.request
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; VOICE = 'xjlfQQ3ynqiEyRpArrT8'
MODEL = 'eleven_v4'   # Vera is a professional voice fine-tuned only on the newer models; on eleven_multilingual_v2 she came out as a generic voice (user 2026-11-30: "not the Hungarian female voice")
lines = [l.strip() for l in open(os.path.join(HERE, 'refs', 'script-hu.txt'), encoding='utf-8').read().split('\n')]
items, sec = [], 0
for l in lines[1:]:
    if not l: continue
    m = re.match(r'^(\d+)\.\s', l)
    if m: sec = int(m.group(1)); continue
    items.append((sec, l))
os.makedirs(os.path.join(HERE, 'refs', 'vo'), exist_ok=True)
def tts(k, text, prev, nxt):
    p = os.path.join(HERE, 'refs', 'vo', f'p{k:02d}.json')
    if os.path.exists(p): return json.load(open(p))
    text = text.replace('23 Team', 'Twenty-three Team')   # user 2026-12-01: "23 Team" is always said in English (the on-screen script is unchanged)
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'hu',
                       'voice_settings': {'stability': .5, 'similarity_boost': .85}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128', data=body, headers={'Content-Type': 'application/json'}, method='POST')
    d = json.loads(urllib.request.urlopen(req, timeout=300).read()); json.dump(d, open(p, 'w')); return d
def pcm(mp3bytes):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=mp3bytes, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
out, words, sections, t = [], [], {}, .6
for k, (s, text) in enumerate(items):
    prev = items[k - 1][1] if k else ''; nxt = items[k + 1][1] if k + 1 < len(items) else ''
    d = tts(k, text, prev, nxt); x = pcm(base64.b64decode(d['audio_base64']))
    al = d.get('alignment') or d.get('normalized_alignment'); ch, st, en = al['characters'], list(al['character_start_times_seconds']), list(al['character_end_times_seconds'])
    if text.startswith('23 Team'):   # user 2026-12-01: the closing line opened with a ~0.5 s pause between "Twenty-three" and "Team" (every take did it); the brand name is said in one breath: close that gap
        h = int(.01 * SR); e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); on = np.where(e > .02)[0]
        a = on[0] + np.argmax(e[on[0]:] < .005); b = a + np.argmax(e[a:] > .005)   # first silence after the first word
        cut = max(0, (b - a) * h - int(.07 * SR)); c0 = a * h + int(.035 * SR); x = np.concatenate([x[:c0], x[c0 + cut:]]); dt = cut / SR
        st = [v - dt if v > c0 / SR else v for v in st]; en = [v - dt if v > c0 / SR else v for v in en]; print('closing line: cut', round(dt, 3), 's between 23 and Team')
    if s not in sections: sections[s] = round(t, 3)
    w, ws = '', None
    for c, a, b in zip(ch, st, en):
        if c.isspace():
            if w: words.append(['23' if w.lower().startswith('twenty') else w, round(t + ws, 3), round(t + we, 3), s]); w = ''
            continue
        if not w: ws = a
        w += c; we = b
    if w: words.append(['23' if w.lower().startswith('twenty') else w, round(t + ws, 3), round(t + we, 3), s])
    extra = 2.0 * 1.18 if text.startswith('Emellett professzionális') else 1.2 * 1.18 if text.startswith('A közös munka') else 0   # user 2026-12-01: room for the booking / sales and the growth-chart animations
    out.append((t, x)); t += len(x) / SR + (.8 if k + 1 < len(items) and items[k + 1][0] != s else .35) + extra
N = int((t + .4) * SR); vo = np.zeros(N)
for a, x in out: i = int(a * SR); vo[i:i + len(x)] += x[:N - i]
vo = vo / np.abs(vo).max() * .9
SPEED = 1.18   # user 2026-12-01: "make the speed 1.18x" (rubberband, pitch kept); every timestamp is divided by it
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={SPEED}:pitchq=quality', os.path.join(HERE, 'refs', 'vo.wav')], input=vo.tobytes(), check=True)
words = [[w, round(a / SPEED, 3), round(b / SPEED, 3), s] for w, a, b, s in words]; sections = {k: round(v / SPEED, 3) for k, v in sections.items()}; t = t / SPEED
json.dump(words, open(os.path.join(HERE, 'refs', 'words.json'), 'w'), ensure_ascii=False)
json.dump({'sections': sections, 'paragraphs': [[s, txt] for s, txt in items], 'duration': round(t + .4, 3)}, open(os.path.join(HERE, 'refs', 'sections.json'), 'w'), ensure_ascii=False, indent=1)
print('vo.wav', round(t + .4, 2), 's,', len(words), 'words, sections', sections)
