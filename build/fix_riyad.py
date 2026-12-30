# -*- coding: utf-8 -*-
"""Replace the live رياض الصالحين with the complete batch29 text."""
import json, io, glob, os

d = json.load(open('/downloads/batch29-7ec49051.json', encoding='utf-8'))
book = None
for b in d['books']:
    if 'رياض الصالحين' in (b.get('title') or ''):
        book = b
        break
assert book, 'not found in batch29'

parts = []
for c in book.get('chapters') or []:
    t = (c.get('title') or '').strip()
    x = (c.get('text') or '').strip()
    if x:
        parts.append((t + '\n\n' if t else '') + x)
body = '\n\n'.join(parts)
print('batch29 رياض الصالحين chars', len(body), 'chapters', len(book.get('chapters') or []))

# which live book is it?
live = json.load(open('/tmp/lib.json', encoding='utf-8')).get('books') or []
target = [b for b in live if 'رياض الصالحين' in (b.get('title') or '')]
print('live match:', [(b['n'], b['title'], b.get('parts')) for b in target])
if not target:
    print('no live row; will insert new')
    raise SystemExit(0)

n = target[0]['n']
cur = '/workspace/mishkat/public/texts/%d.json' % n
if os.path.exists(cur):
    old = json.load(open(cur, encoding='utf-8'))
    oldchars = sum(len(p) for p in old.get('parts') or [])
    print('current chars', oldchars)
    if oldchars >= len(body):
        print('current is already as large or larger — keep it')
        raise SystemExit(0)

chunks = [body[i:i + 20000] for i in range(0, len(body), 20000)]
json.dump({'n': n, 'title': target[0]['title'], 'author': book.get('author', ''), 'parts': chunks},
          open(cur, 'w', encoding='utf-8'), ensure_ascii=False)

def q(x):
    return "'" + str(x).replace("'", "''") + "'"

slug = 'ws:' + target[0]['title']
sql = [
    "UPDATE files SET size = %d, chunks = %d WHERE id = %s;" % (len(body), len(chunks), q(slug)),
    "UPDATE library_books SET parts = %d WHERE n = %d;" % (len(chunks), n),
]
io.open('/workspace/mishkat/build/lib-riyad.sql', 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('rewrote', cur, 'with', len(chunks), 'parts')
