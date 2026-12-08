#!/usr/bin/env python3
"""Team crests for the Mia Bar match list (stored on our own server: /miavalentina.hu/web/crests/<slug>.png).

  python3 -I sites/miavalentina/fixtures/crests.py missing fixtures.json        # teams without a crest on the site
  python3 -I sites/miavalentina/fixtures/crests.py fetch "Real Madrid" [--page "Real Madrid CF"] [--dry]
        looks the club up on English Wikipedia (lead image = crest), saves a 128x128 PNG
        in the scratch folder for checking, and uploads it unless --dry.
  python3 -I sites/miavalentina/fixtures/crests.py file "Team" image.png       # upload a crest you have as a file
  python3 -I sites/miavalentina/fixtures/crests.py sprite                       # REQUIRED after adding crests: rebuild the one-image sprite

Owner decision 2026-12-08: show the real club crests (the owner accepts the trademark question).
Always LOOK at the saved PNG before trusting it: a wrong Wikipedia page gives a wrong picture.
"""
import io, json, os, re, sys, unicodedata, urllib.parse, urllib.request

UA = {'User-Agent': 'MiaValentinaSiteCrests/1.0 (small restaurant website; crest thumbnails)'}
OUT = os.environ.get('CREST_OUT', '/tmp/crests-check')
MAP = {'ß': 'ss', 'ø': 'o', 'ł': 'l', 'ı': 'i', 'đ': 'd', 'æ': 'ae', 'œ': 'oe'}


def slug(name):   # must match $teamSlug in the website code
    s = name.strip().lower()
    s = ''.join(MAP.get(c, c) for c in s)
    s = ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()


def wiki_image(team, page=None):
    """Crest = first image in the infobox of the club's English Wikipedia page (pass the exact page with --page)."""
    if page:
        url = 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(page.replace(' ', '_'))
    else:
        url = 'https://en.wikipedia.org/w/index.php?' + urllib.parse.urlencode({'search': team + ' football club', 'title': 'Special:Search', 'go': 'Go'})
    req = urllib.request.Request(url, headers=UA)
    r = urllib.request.urlopen(req, timeout=60)
    final, html = r.geturl(), r.read().decode('utf-8', 'replace')
    if '/wiki/' not in final or 'Special:Search' in final:
        raise SystemExit(f'{team}: Wikipedia did not find one page, use --page "<exact page title>"')
    title = urllib.parse.unquote(final.split('/wiki/')[-1]).replace('_', ' ')
    i = html.find('class="infobox')
    box = html[i:html.find('</table>', i)] if i >= 0 else ''
    m = re.search(r'<img[^>]+?src="((?:https:)?//(?:upload|thumb)\.wikimedia\.org/[^"]+)"[^>]*>', box)
    if not m:
        raise SystemExit(f'{team}: no crest in the infobox of "{title}", use --page')
    tag = m.group(0)
    src = m.group(1)
    ss = re.search(r'srcset="([^"]+)"', tag)
    if ss:   # take the largest size the page itself offers
        src = ss.group(1).split(',')[-1].strip().split(' ')[0]
    if src.startswith('//'):
        src = 'https:' + src
    return title, get(src)


def square_png(data):
    from PIL import Image
    im = Image.open(io.BytesIO(data)).convert('RGBA')
    box = im.getbbox()                       # trim transparent edges
    if box:
        im = im.crop(box)
    im.thumbnail((120, 120), Image.LANCZOS)
    canvas = Image.new('RGBA', (128, 128), (0, 0, 0, 0))
    canvas.paste(im, ((128 - im.width) // 2, (128 - im.height) // 2), im)
    buf = io.BytesIO()
    canvas.save(buf, 'PNG', optimize=True)
    return buf.getvalue()


def upload(team, png):
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    import webftp as mv
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, slug(team) + '.png')
    open(path, 'wb').write(png)
    mv.login()
    mv.upload(path, '/miavalentina.hu/web/crests/' + slug(team) + '.png')
    print(f'uploaded /crests/{slug(team)}.png')


def missing(fixtures_file):
    doc = json.load(open(fixtures_file, encoding='utf-8'))
    teams = sorted({f[k] for f in doc['fixtures'] for k in ('home', 'away')})
    out = []
    for t in teams:
        try:
            urllib.request.urlopen(urllib.request.Request('https://miavalentina.hu/crests/' + slug(t) + '.png', method='HEAD'), timeout=30)
        except Exception:
            out.append(t)
    print(json.dumps(out, ensure_ascii=False))


def sprite():
    """Pack every crest on the server into ONE image (/crests/sprite.webp + sprite.json), so a page
    shows all crests with a single request (the host answers 429 when a page asks for dozens of files)."""
    import zipfile, tempfile, glob
    from PIL import Image
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    import webftp as mv
    mv.login()
    tmp = tempfile.mkdtemp()
    mv.download_zip('/miavalentina.hu/web', ['crests'], os.path.join(tmp, 'c.zip'))
    zipfile.ZipFile(os.path.join(tmp, 'c.zip')).extractall(os.path.join(tmp, 'x'))
    files = sorted(f for f in glob.glob(os.path.join(tmp, 'x', '**', '*.png'), recursive=True))
    cell, cols = 64, 16
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * cell, rows * cell), (0, 0, 0, 0))
    index = {}
    for i, f in enumerate(files):
        im = Image.open(f).convert('RGBA')
        im.thumbnail((cell - 4, cell - 4), Image.LANCZOS)
        sheet.paste(im, ((i % cols) * cell + (cell - im.width) // 2, (i // cols) * cell + (cell - im.height) // 2), im)
        index[os.path.basename(f)[:-4]] = i
    out = os.path.join(tmp, 'sprite.webp')
    sheet.save(out, 'WEBP', quality=88, method=6)
    meta = os.path.join(tmp, 'sprite.json')
    json.dump({'cell': cell, 'cols': cols, 'rows': rows, 'index': index}, open(meta, 'w'))
    mv.upload(out, '/miavalentina.hu/web/crests/sprite.webp')
    mv.upload(meta, '/miavalentina.hu/web/crests/sprite.json')
    print(f'sprite: {len(files)} crests, {os.path.getsize(out) // 1024} KB')


def main(a):
    if a[:1] == ['sprite']:
        return sprite()
    if a[:1] == ['missing']:
        return missing(a[1])
    if a[:1] == ['fetch']:
        team = a[1]
        page = a[a.index('--page') + 1] if '--page' in a else None
        title, data = wiki_image(team, page)
        png = square_png(data)
        os.makedirs(OUT, exist_ok=True)
        path = os.path.join(OUT, slug(team) + '.png')
        open(path, 'wb').write(png)
        print(f'{team}: Wikipedia page "{title}" -> {path} (check it)')
        if '--dry' not in a:
            upload(team, png)
        return
    if a[:1] == ['file']:
        return upload(a[1], square_png(open(a[2], 'rb').read()))
    print(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
