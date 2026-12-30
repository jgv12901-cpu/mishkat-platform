import json, sys, os
sys.path.insert(0, 'build')
from splittext import write_text
LIC = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'
def q(x): return "'" + str(x).replace("'", "''") + "'"
existing = sorted(int(f[:-5]) for f in os.listdir('public/texts') if f.endswith('.json') and f[:-5].isdigit())
n = max(existing) + 1
d = json.load(open('/downloads/batch53-8ece334a.json', encoding='utf-8'))
b = [x for x in d['books'] if x['title'].strip() == 'دلائل النبوة'][0]
title = 'دلائل النبوة — ' + b['author'].strip()
parts = []
for c in b.get('chapters') or []:
    t = (c.get('title') or '').strip(); x = (c.get('text') or '').strip()
    if x: parts.append((t + '\n\n' if t else '') + x)
body = '\n\n'.join(parts)
chunks = write_text(n, title, b.get('author', ''), body)
slug = 'ws:' + title
sql = ["INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-30T05:30:00.000Z','library');" % (q(slug), q(title), q(title + '.txt'), len(body), chunks),
       "INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) VALUES (%d,%s,%s,%s,%s,%s,%s,'2026-12-30T05:30:00.000Z',1,1,%s,%s,%s);" % (n, q(title), q(b.get('author','')), q(b.get('category','حديث')), q(b.get('era','تراث عربي')), q('نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص.'), q(slug), q('ar.wikisource.org'), q('نسخة رقمية من ويكي مصدر'), q(LIC))]
open('build/lib-helper47.sql','w',encoding='utf-8').write('\n'.join(sql) + '\n')
print('added', n, title, len(body), 'chars', chunks, 'chunks')
