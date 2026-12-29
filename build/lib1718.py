import json, os
SRCS = ['/downloads/batch17-90942bb7.json', '/downloads/batch18-08ecdf74.json', '/downloads/batch19-86bc2f0f.json', '/downloads/batch20-51c3abc4.json']
LIC = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'
existing = sorted(int(f[:-5]) for f in os.listdir('public/texts') if f.endswith('.json') and f[:-5].isdigit())
existing_titles = set()
for _f in os.listdir('public/texts'):
    if _f.endswith('.json') and _f[:-5].isdigit():
        try:
            existing_titles.add(json.load(open('public/texts/' + _f, encoding='utf-8')).get('title', '').strip())
        except Exception:
            pass
n = max(existing) + 1
sql = []
def q(x):
    return "'" + str(x).replace("'", "''") + "'"
EXCLUDE = ['الرد على الرافضة', 'تحفة الأريب في الرد على أهل الصليب']
for src in SRCS:
    d = json.load(open(src, encoding='utf-8'))
    for b in d['books']:
        if any(x in b['title'] for x in EXCLUDE):
            print('EXCLUDED', b['title']); continue
        if b['title'].strip() in existing_titles:
            print('dup-title skip', b['title']); continue
        parts = []
        for c in b.get('chapters') or []:
            t = (c.get('title') or '').strip()
            x = (c.get('text') or '').strip()
            if x:
                parts.append((t + '\n\n' if t else '') + x)
        body = '\n\n'.join(parts)
        if len(body) < 4000:
            print('skip', b['title'], len(body)); continue
        chunks = [body[i:i + 20000] for i in range(0, len(body), 20000)]
        json.dump({'n': n, 'title': b['title'], 'author': b.get('author', ''), 'parts': chunks},
                  open('public/texts/%d.json' % n, 'w', encoding='utf-8'), ensure_ascii=False)
        slug = 'ws:' + b['title']
        sql.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-29T20:00:00.000Z','library');"
                   % (q(slug), q(b['title']), q(b['title'] + '.txt'), len(body), len(chunks)))
        sql.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) VALUES (%d,%s,%s,%s,%s,%s,%s,'2026-12-29T20:00:00.000Z',1,1,%s,%s,%s);"
                   % (n, q(b['title']), q(b.get('author', '')), q(b.get('category', 'حديث')), q(b.get('era', 'تراث عربي')),
                      q('نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص.'), q(slug),
                      q('ar.wikisource.org'), q(b.get('pd_basis', 'نسخة رقمية من ويكي مصدر')), q(LIC)))
        existing_titles.add(b['title'].strip())
        print('added', n, b['title'], len(body), 'chars', len(chunks), 'parts')
        n += 1
open('build/lib-helper17.sql', 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('rows', len(sql) // 2)
