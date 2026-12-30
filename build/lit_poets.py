# -*- coding: utf-8 -*-
"""يجمع شعر كل شاعر من ويكي مصدر (صفحات باسم «الشاعر - العنوان») في كتاب واحد."""
import json, os, sys, time, urllib.request, urllib.parse

CACHE = '/tmp/ws_lit'
os.makedirs(CACHE, exist_ok=True)
UA = {'user-agent': 'mishkat-bot/1.0 (educational platform)'}


def api(params):
    q = urllib.parse.urlencode(params)
    r = urllib.request.Request('https://ar.wikisource.org/w/api.php?' + q, headers=UA)
    last = None
    for i in range(5):
        try:
            return json.load(urllib.request.urlopen(r, timeout=60))
        except Exception as e:
            last = e
            time.sleep(6 + i * 6)
    raise last


def collect(prefix, limit=200):
    out, cont = [], None
    while len(out) < limit:
        params = {'action': 'query', 'generator': 'allpages', 'gapprefix': prefix, 'gaplimit': 20,
                  'gapnamespace': 0, 'prop': 'extracts', 'explaintext': 1, 'exlimit': 'max',
                  'format': 'json', 'formatversion': '2'}
        if cont:
            params['gapcontinue'] = cont
        d = api(params)
        pages = d.get('query', {}).get('pages', []) or []
        for p in pages:
            ex = (p.get('extract') or '').strip()
            if len(ex) > 200:
                out.append({'title': p['title'], 'text': ex})
        cont = d.get('continue', {}).get('gapcontinue')
        if not cont or not pages:
            break
        time.sleep(4)
    return out


def build(prefix, book_title, author, era='تراث عربي', limit=200):
    f = os.path.join(CACHE, book_title.replace(' ', '_') + '.json')
    if os.path.exists(f):
        items = json.load(open(f, encoding='utf-8'))
    else:
        items = collect(prefix, limit)
        json.dump(items, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
    print(book_title, 'poems', len(items), 'chars', sum(len(i['text']) for i in items))
    if not items:
        return None
    chapters = []
    for i in items:
        t = i['title'].replace(prefix, '').strip() or i['title']
        chapters.append({'title': t, 'text': i['text']})
    return {'id': 'bk-' + book_title, 'title': book_title, 'author': author, 'category': 'أدب',
            'era': era, 'type': 'poetry', 'chapters': chapters,
            'source': 'ar.wikisource.org'}


if __name__ == '__main__':
    SPECS = [
        ('أبو نواس - ', 'شعر أبي نواس', 'أبو نواس', 'تراث عباسي'),
        ('المتنبي - ', 'شعر المتنبي', 'أبو الطيب المتنبي', 'تراث عباسي'),
        ('أحمد شوقي - ', 'شعر أحمد شوقي', 'أحمد شوقي', 'عصر حديث'),
        ('ابن زيدون - ', 'شعر ابن زيدون', 'ابن زيدون', 'أدب أندلسي'),
        ('ابن خفاجة - ', 'شعر ابن خفاجة', 'ابن خفاجة الأندلسي', 'أدب أندلسي'),
    ]
    books = []
    for prefix, title, author, era in SPECS:
        b = build(prefix, title, author, era)
        if b:
            books.append(b)
        time.sleep(4)
    json.dump({'schema_version': 1, 'books': books}, open('/tmp/lit2.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print('books', len(books), 'total chars', sum(len(c['text']) for b in books for c in b['chapters']))
