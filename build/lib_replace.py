# -*- coding: utf-8 -*-
"""استبدال كتب موجودة في مكانها (نفس الرقم n) بنسخة مصححة — تقسيم أبواب أو نص أوضح."""
import json, sys, os, urllib.request
sys.path.insert(0, 'build')
from splittext import write_text

BATCH = '/downloads/batch49-2578e5a4.json'
SQL = 'build/lib-helper43.sql'
LIC = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'


def q(x):
    return "'" + str(x).replace("'", "''") + "'"


cat = json.load(urllib.request.urlopen(urllib.request.Request(
    'https://mishkat.mishkat-edu.workers.dev/api/library/catalog', headers={'user-agent': 'Mozilla/5.0'}), timeout=60))
books = cat.get('books') or cat.get('items') or cat
by_title = {b['title'].strip(): b for b in books}

d = json.load(open(BATCH, encoding='utf-8'))
sql = []
for b in d['books']:
    t = b['title'].strip()
    live = by_title.get(t)
    if not live:
        print('MISSING LIVE', t); continue
    n = int(live['n'])
    parts = []
    for c in b.get('chapters') or []:
        ct = (c.get('title') or '').strip()
        x = (c.get('text') or '').strip()
        if x:
            parts.append((ct + '\n\n' if ct else '') + x)
    body = '\n\n'.join(parts)
    chunks = write_text(n, t, b.get('author', ''), body)
    slug = live.get('fileId') or ('ws:' + t)
    sql.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-30T05:00:00.000Z','library');"
               % (q(slug), q(t), q(t + '.txt'), len(body), chunks))
    sql.append("UPDATE library_books SET parts=1, cleared=1, title=%s, author=%s, file_id=%s WHERE n=%d;"
               % (q(t), q(b.get('author', '')), q(slug), n))
    print('replaced', n, t, 'chapters', len(b.get('chapters') or []), 'chars', len(body), 'chunks', chunks)
open(SQL, 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('rows', len(sql))
