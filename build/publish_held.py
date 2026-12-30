# -*- coding: utf-8 -*-
"""Publish the held library works the owner asked for (all local ones)."""
import json, os, glob, io

B = '/workspace/mishkat'
WANT = [
    'الرد على الرافضة',
    'تحفة الأريب في الرد على أهل الصليب',
    'نواقض الإسلام',
    'شفاء الغليل في بيان ما وقع في التوراة والإنجيل من التبديل',
    'كشف الشبهات',
    'مسائل الجاهلية',
    'الرسالة القبرصية',
]

existing = sorted(int(os.path.basename(f)[:-5]) for f in glob.glob(B + '/public/texts/*.json')
                  if os.path.basename(f)[:-5].isdigit())
titles_live = set()
for f in glob.glob(B + '/public/texts/*.json'):
    try:
        titles_live.add((json.load(open(f, encoding='utf-8')).get('title') or '').strip())
    except Exception:
        pass
n = max(existing) + 1

found = {}
for p in sorted(glob.glob('/downloads/batch*.json')):
    try:
        d = json.load(open(p, encoding='utf-8'))
    except Exception:
        continue
    for b in d.get('books') or []:
        t = (b.get('title') or '').strip()
        for w in WANT:
            if w in t and w not in found:
                found[w] = b

print('found', len(found), 'of', len(WANT))
missing = [w for w in WANT if w not in found]
print('missing from local batches:', missing)

LIC = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'

def q(x):
    return "'" + str(x).replace("'", "''") + "'"

sql = []
added = []
for w in WANT:
    b = found.get(w)
    if not b:
        continue
    parts = []
    for c in b.get('chapters') or []:
        t = (c.get('title') or '').strip()
        x = (c.get('text') or '').strip()
        if x:
            parts.append((t + '\n\n' if t else '') + x)
    body = '\n\n'.join(parts)
    if not body:
        print('empty body, skip', w)
        continue
    chunks = [body[i:i + 20000] for i in range(0, len(body), 20000)]
    json.dump({'n': n, 'title': b['title'], 'author': b.get('author', ''), 'parts': chunks},
              open(B + '/public/texts/%d.json' % n, 'w', encoding='utf-8'), ensure_ascii=False)
    slug = 'ws:' + b['title']
    sql.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-30T06:30:00.000Z','library');"
               % (q(slug), q(b['title']), q(b['title'] + '.txt'), len(body), len(chunks)))
    sql.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) VALUES (%d,%s,%s,%s,%s,%s,%s,'2026-12-30T06:30:00.000Z',1,1,%s,%s,%s);"
               % (n, q(b['title']), q(b.get('author', '')), q(b.get('category', 'علوم شرعية')), q(b.get('era', 'تراث عربي')),
                  q('نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص.'), q(slug),
                  q('ar.wikisource.org'), q(b.get('pd_basis', 'نسخة رقمية من ويكي مصدر')), q(LIC)))
    added.append((n, b['title'], len(body)))
    n += 1

io.open(B + '/build/lib-held.sql', 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('added', len(added))
for a in added:
    print('  ', a)
