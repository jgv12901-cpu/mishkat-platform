# -*- coding: utf-8 -*-
import json, os, re, sys, time
sys.path.insert(0, 'build')
from ws_fetch import page_text

CACHE = '/tmp/ws_cache'
os.makedirs(CACHE, exist_ok=True)
PREFIXES = [
    ('أحمد شوقي -', 'مختارات من شعر أحمد شوقي', 'أحمد شوقي', 'عصر حديث'),
    ('أبو فراس الحمداني -', 'مختارات من شعر أبي فراس الحمداني', 'أبو فراس الحمداني', 'تراث عباسي'),
    ('أبو نواس -', 'مختارات من شعر أبي نواس', 'أبو نواس', 'تراث عباسي'),
    ('المتنبي -', 'مختارات من شعر المتنبي', 'أبو الطيب المتنبي', 'تراث عباسي'),
]
import urllib.request, urllib.parse
def api(p):
    u = 'https://ar.wikisource.org/w/api.php?' + urllib.parse.urlencode(p, doseq=True)
    r = urllib.request.Request(u, headers={'user-agent': 'mishkat-bot/1.0'})
    return json.load(urllib.request.urlopen(r, timeout=45))

def cached(page):
    f = os.path.join(CACHE, re.sub(r'[^\w]+', '_', page) + '.txt')
    if os.path.exists(f) and os.path.getsize(f) > 100:
        return open(f, encoding='utf-8').read()
    t = page_text(page) or ''
    if len(t) > 100:
        open(f, 'w', encoding='utf-8').write(t)
    time.sleep(4)
    return t

books = []
for prefix, title, author, era in PREFIXES:
    try:
        d = api({'action': 'query', 'list': 'allpages', 'apprefix': prefix, 'aplimit': 100, 'apnamespace': 0, 'format': 'json', 'formatversion': '2'})
        pages = [m['title'] for m in d['query']['allpages']]
    except Exception as e:
        print('ERR list', prefix, e); continue
    chs = []
    for p in pages:
        t = cached(p)
        if not t:
            continue
        body = '\n'.join(l for l in t.split('\n') if l.strip() and 'ويكي بيانات' not in l and not l.strip().startswith('تصنيف:'))
        if len(body) > 250:
            chs.append({'title': p.split(' - ', 1)[-1].strip(), 'text': body})
    print(title, len(chs), 'poems', sum(len(c['text']) for c in chs), 'chars')
    if len(chs) >= 3:
        books.append({'id': 'bk-' + title, 'title': title, 'author': author, 'category': 'أدب',
                      'era': era, 'type': 'poetry', 'chapters': chs, 'source': 'ar.wikisource.org'})
json.dump({'schema_version': 1, 'books': books}, open('/tmp/lit_poems.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('books', len(books))
