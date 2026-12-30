# -*- coding: utf-8 -*-
import json, os, sys
sys.path.insert(0, 'build')
from splittext import write_text
BATCH = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lit1.json'
SQL = sys.argv[2] if len(sys.argv) > 2 else 'build/lib-helper51.sql'
LIC = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'
def q(x): return "'" + str(x).replace("'", "''") + "'"
existing = sorted(int(f[:-5]) for f in os.listdir('public/texts') if f.endswith('.json') and f[:-5].isdigit())
existing_titles = set()
for f in os.listdir('public/texts'):
    if f.endswith('.json') and f[:-5].isdigit():
        try: existing_titles.add(json.load(open('public/texts/'+f,encoding='utf-8'))['title'].strip())
        except Exception: pass
n = max(existing) + 1
sql = []
for b in json.load(open(BATCH, encoding='utf-8'))['books']:
    if b['title'].strip() in existing_titles:
        print('dup-title skip', b['title']); continue
    parts = []
    for c in b.get('chapters') or []:
        t = (c.get('title') or '').strip(); x = (c.get('text') or '').strip()
        if x: parts.append((t + '\n\n' if t else '') + x)
    body = '\n\n'.join(parts)
    if len(body) < 4000:
        print('skip short', b['title'], len(body)); continue
    chunks = write_text(n, b['title'], b.get('author', ''), body)
    slug = 'ws:' + b['title']
    sql.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-30T08:00:00.000Z','library');" % (q(slug), q(b['title']), q(b['title'] + '.txt'), len(body), chunks))
    sql.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) VALUES (%d,%s,%s,%s,%s,%s,%s,'2026-12-30T08:00:00.000Z',1,1,%s,%s,%s);" % (n, q(b['title']), q(b.get('author','')), q(b.get('category','أدب')), q(b.get('era','تراث عربي')), q('نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص.'), q(slug), q(b.get('source','ar.wikisource.org')), q('نسخة رقمية من ويكي مصدر'), q(LIC)))
    existing_titles.add(b['title'].strip())
    print('added', n, b['title'], len(body), 'chars', chunks, 'chunks')
    n += 1
open(SQL,'w',encoding='utf-8').write('\n'.join(sql)+'\n')
print('rows', len(sql)//2)
