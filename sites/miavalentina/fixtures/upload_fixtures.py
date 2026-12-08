#!/usr/bin/env python3
"""Upload the monthly Sport Bar match list to miavalentina.hu.

Usage:  python3 -I sites/miavalentina/fixtures/upload_fixtures.py fixtures.json
Checks the file against the rules, uploads it to /miavalentina.hu/foglalas-app/data/fixtures-import.json
(private folder), then opens the bar page once so the site imports it, and prints what the website shows.
Needs MV_FTP_USER / MV_FTP_PASS (the "MiaValentina's Website" cloud environment has them).
"""
import json, re, sys, os, datetime, urllib.request

LATEST, LATEST_IMPORTANT = '21:00', '21:30'      # owner rule (2026-12-08): the bar closes at 23:00
COMPS = {'Champions League', 'Europa League', 'Premier League', 'La Liga', 'Serie A', 'Bundesliga'}

def check(doc):
    errs = []
    r = doc.get('range', {})
    for k in ('from', 'to'):
        try: datetime.date.fromisoformat(r.get(k, ''))
        except Exception: errs.append(f'range.{k} missing or not YYYY-MM-DD')
    keys = set()
    for i, f in enumerate(doc.get('fixtures', [])):
        where = f'fixture {i} ({f.get("home")} – {f.get("away")})'
        if not re.fullmatch(r'[a-z0-9._:-]{3,120}', str(f.get('key', ''))): errs.append(where + ': bad key')
        if f.get('key') in keys: errs.append(where + ': duplicate key')
        keys.add(f.get('key'))
        if f.get('competition') not in COMPS: errs.append(where + f': competition must be one of {sorted(COMPS)}')
        for k in ('home', 'away'):
            if not str(f.get(k, '')).strip() or len(str(f[k])) > 60: errs.append(where + f': {k} missing/too long')
        try: datetime.date.fromisoformat(f.get('date', ''))
        except Exception: errs.append(where + ': bad date')
        t = str(f.get('time', ''))
        if not re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', t): errs.append(where + ': bad time')
        elif t > (LATEST_IMPORTANT if f.get('important') else LATEST): errs.append(where + f': kick-off {t} is too late (rule {LATEST}, important {LATEST_IMPORTANT})')
        if not (r.get('from', '') <= f.get('date', '') <= r.get('to', '')): errs.append(where + ': date outside range')
    return errs

def main(path):
    doc = json.load(open(path, encoding='utf-8'))
    errs = check(doc)
    if errs:
        print('NOT UPLOADED – fix these first:'); [print(' -', e) for e in errs]; sys.exit(1)
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    import webftp as mv
    mv.login()
    mv.upload(path, '/miavalentina.hu/foglalas-app/data/fixtures-import.json')
    print(f'uploaded {len(doc["fixtures"])} matches for {doc["range"]["from"]} … {doc["range"]["to"]}')
    for url in ('https://miavalentina.hu/elonezet/?v=bar&lang=hu', 'https://miavalentina.hu/?lang=hu'):
        try:
            html = urllib.request.urlopen(url, timeout=60).read().decode('utf-8', 'replace')
            n = html.count('class="m"')
            if n: print(f'{url}: shows {n} matches (next 14 days)')
        except Exception as e:
            print(f'{url}: could not check ({e})')

if __name__ == '__main__':
    main(sys.argv[1])
