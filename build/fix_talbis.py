# -*- coding: utf-8 -*-
"""Rebuild تلبيس إبليس (n=112) from batch7 and emit its DB rows."""
import json, io

src = '/downloads/batch7-0fcabd7f.json'
d = json.load(open(src, encoding='utf-8'))
book = None
for b in d['books']:
    if 'تلبيس' in (b.get('title') or ''):
        book = b
        break
assert book, 'book not found'

parts = []
for c in book.get('chapters') or []:
    t = (c.get('title') or '').strip()
    x = (c.get('text') or '').strip()
    if x:
        parts.append((t + '\n\n' if t else '') + x)
body = '\n\n'.join(parts)
print('chars', len(body), 'chapters', len(book.get('chapters') or []))
chunks = [body[i:i + 20000] for i in range(0, len(body), 20000)]
n = 112
json.dump({'n': n, 'title': book['title'], 'author': book.get('author', ''), 'parts': chunks},
          open('/workspace/mishkat/public/texts/%d.json' % n, 'w', encoding='utf-8'), ensure_ascii=False)

def q(x):
    return "'" + str(x).replace("'", "''") + "'"

slug = 'ws:' + book['title']
lic = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'
sql = []
sql.append("DELETE FROM library_books WHERE n = %d;" % n)
sql.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-29T20:00:00.000Z','library');"
           % (q(slug), q(book['title']), q(book['title'] + '.txt'), len(body), len(chunks)))
sql.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) VALUES (%d,%s,%s,%s,%s,%s,%s,'2026-12-29T20:00:00.000Z',1,1,%s,%s,%s);"
           % (n, q(book['title']), q(book.get('author', '')), q(book.get('category', 'حديث')), q(book.get('era', 'تراث عربي')),
              q('نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص.'), q(slug),
              q('ar.wikisource.org'), q(book.get('pd_basis', 'نسخة رقمية من ويكي مصدر')), q(lic)))
io.open('/workspace/mishkat/build/lib-talbis.sql', 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('sql rows', len(sql), 'chunks', len(chunks))
