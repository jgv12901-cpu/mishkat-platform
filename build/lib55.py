import json, os
SRCS = ['/downloads/batch55-ec9f16b1.json']
LIC = 'CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر'
existing = sorted(int(f[:-5]) for f in os.listdir('public/texts') if f.endswith('.json') and f[:-5].isdigit())
existing_titles = set()
existing_authors = {}
for _f in os.listdir('public/texts'):
    if _f.endswith('.json') and _f[:-5].isdigit():
        try:
            _j = json.load(open('public/texts/' + _f, encoding='utf-8'))
            existing_titles.add(_j.get('title', '').strip())
            existing_authors[_j.get('title', '').strip()] = _j.get('author', '')
        except Exception:
            pass
n = max(existing) + 1
sql = []
def q(x):
    return "'" + str(x).replace("'", "''") + "'"
EXCLUDE = []  # المالك طلب نشر المحجوزات (30 ديسمبر) — القايمة فاضية
for src in SRCS:
    d = json.load(open(src, encoding='utf-8'))
    for b in d['books']:
        if any(x in b['title'] for x in EXCLUDE):
            print('EXCLUDED', b['title']); continue
        if b['title'].strip() in existing_titles:
            # نفس العنوان لمؤلف مختلف = كتاب تاني، نميّزه باسم المؤلف
            if b.get('author') and b['author'].strip() and b['author'].strip() not in (existing_authors.get(b['title'].strip()) or ''):
                b['title'] = b['title'].strip() + ' — ' + b['author'].strip()
                if b['title'] in existing_titles:
                    print('dup-title skip', b['title']); continue
            else:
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
        import sys as _s; _s.path.insert(0, 'build')
        from splittext import write_text
        chunks = write_text(n, b['title'], b.get('author', ''), body)
        chunks = list(range(chunks))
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
open('build/lib-helper49.sql', 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('rows', len(sql) // 2)
