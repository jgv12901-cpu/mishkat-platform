# -*- coding: utf-8 -*-
"""سحب دواوين ويكي مصدر بصفحاتها الفرعية، بكاش يقدر يكمّل من حيث وقف."""
import json, os, re, sys, time, urllib.request, urllib.parse
sys.path.insert(0, 'build')
from ws_fetch import page_text, split_chapters

CACHE = '/tmp/ws_cache'
os.makedirs(CACHE, exist_ok=True)
UA = {'user-agent': 'mishkat-bot/1.0 (educational platform)'}
DEADLINE = time.time() + float(sys.argv[1] if len(sys.argv) > 1 else 90)


def api(params):
    q = urllib.parse.urlencode(params, doseq=True)
    r = urllib.request.Request('https://ar.wikisource.org/w/api.php?' + q, headers=UA)
    last = None
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(r, timeout=45))
        except Exception as e:
            last = e
            time.sleep(5 + i * 5)
    raise last


def subpages(base):
    f = os.path.join(CACHE, '_sub_' + re.sub(r'[^\w]+', '_', base) + '.json')
    if os.path.exists(f):
        return json.load(open(f, encoding='utf-8'))
    out, cont = [], None
    while True:
        p = {'action': 'query', 'list': 'allpages', 'apprefix': base + '/', 'aplimit': 100,
             'apnamespace': 0, 'format': 'json', 'formatversion': '2'}
        if cont:
            p['apcontinue'] = cont
        d = api(p)
        out += [m['title'] for m in d['query']['allpages']]
        cont = d.get('continue', {}).get('apcontinue')
        if not cont:
            break
        time.sleep(1.5)
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
    return out


def cached(page):
    f = os.path.join(CACHE, re.sub(r'[^\w]+', '_', page) + '.txt')
    if os.path.exists(f) and os.path.getsize(f) > 100:
        return open(f, encoding='utf-8').read()
    if time.time() > DEADLINE:
        return None
    t = page_text(page) or ''
    if len(t) > 100:
        open(f, 'w', encoding='utf-8').write(t)
    time.sleep(1.6)
    return t


SPECS = json.load(open('build/lit_specs.json', encoding='utf-8'))
done, pending = [], []
for s in SPECS:
    base, title = s['page'], s['title']
    subs = subpages(base)
    chs = []
    missing = 0
    for p in subs:
        t = cached(p)
        if t is None:
            missing += 1
            continue
        b = '\n'.join(l for l in t.split('\n') if l.strip() and 'ويكي بيانات' not in l and not l.strip().startswith('تصنيف:'))
        if len(b) > 200:
            chs.append({'title': p.split('/')[-1], 'text': b})
    if missing:
        pending.append((title, len(subs), missing))
    else:
        done.append({'id': 'bk-' + title, 'title': title, 'author': s['author'], 'category': 'أدب',
                     'era': s['era'], 'type': 'poetry', 'chapters': chs, 'source': 'ar.wikisource.org'})
        print('READY', title, len(chs), 'chapters', sum(len(c['text']) for c in chs), 'chars')
json.dump({'schema_version': 1, 'books': done}, open('/tmp/lit_bulk.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('ready', len(done), '| pending', [(p[0], p[2], '/', p[1]) for p in pending])
