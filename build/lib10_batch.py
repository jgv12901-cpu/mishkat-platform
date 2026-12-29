# -*- coding: utf-8 -*-
"""Import library batch 10, excluding sectarian polemic titles."""
import json, os, re

SRC = '/downloads/batch10-d57d2201.json'
EXCLUDE = ['الرد على الرافضة']
LIC = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'

d = json.load(open(SRC, encoding='utf-8'))

# load existing titles from public/texts so we don't duplicate
existing_titles = set()
for f in os.listdir('public/texts'):
    if f.endswith('.json') and f[:-5].isdigit():
        try:
            existing_titles.add(json.load(open('public/texts/' + f, encoding='utf-8')).get('title', '').strip())
        except Exception:
            pass

n = max(int(f[:-5]) for f in os.listdir('public/texts') if f.endswith('.json') and f[:-5].isdigit()) + 1
sql = []


def q(x):
    return "'" + str(x).replace("'", "''") + "'"


for b in d['books']:
    title = (b.get('title') or '').strip()
    if any(x in title for x in EXCLUDE):
        print('EXCLUDED', title)
        continue
    if title in existing_titles:
        print('dup-title skip', title)
        continue
    parts = []
    for c in b.get('chapters') or []:
        t = (c.get('title') or '').strip()
        x = (c.get('text') or '').strip()
        if x:
            parts.append((t + '\n\n' if t else '') + x)
    body = '\n\n'.join(parts)
    if len(body) < 4000:
        print('skip short', title, len(body))
        continue
    chunks = [body[i:i + 20000] for i in range(0, len(body), 20000)]
    json.dump({'n': n, 'title': title, 'author': b.get('author', ''), 'parts': chunks},
              open('public/texts/%d.json' % n, 'w', encoding='utf-8'), ensure_ascii=False)
    slug = 'ws:' + title
    sql.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-29T20:00:00.000Z','library');"
               % (q(slug), q(title), q(title + '.txt'), len(body), len(chunks)))
    sql.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) VALUES (%d,%s,%s,%s,%s,%s,%s,'2026-12-29T20:00:00.000Z',1,1,%s,%s,%s);"
               % (n, q(title), q(b.get('author', '')), q(b.get('category', 'إسلامي')), q(b.get('era', 'تراث عربي')),
                  q('نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص.'), q(slug),
                  q('ar.wikisource.org'), q(b.get('pd_basis', 'نسخة رقمية من ويكي مصدر')), q(LIC)))
    existing_titles.add(title)
    print('added', n, title, len(body), 'chars', len(chunks), 'parts')
    n += 1

open('build/lib-helper10.sql', 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('rows', len(sql) // 2)
