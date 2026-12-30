# -*- coding: utf-8 -*-
"""تقسيم نص الكتاب إلى أجزاء صغيرة تُحمَّل عند الحاجة (تحميل تدريجي).
public/texts/<n>.json      -> {"n":..,"title":..,"author":..,"chunks":N}
public/texts/<n>/<i>.json  -> {"i":i,"t":"..."}
"""
import json, os, re

CHUNK = 90000


def _cut(paras):
    chunks, buf = [], ''
    for p in paras:
        p = p.strip()
        if not p:
            continue
        while len(p) > CHUNK:                     # فقرة أطول من الجزء
            if buf:
                chunks.append(buf); buf = ''
            chunks.append(p[:CHUNK]); p = p[CHUNK:]
        if buf and len(buf) + len(p) + 2 > CHUNK:
            chunks.append(buf); buf = p
        else:
            buf = (buf + '\n\n' + p) if buf else p
    if buf.strip():
        chunks.append(buf)
    return chunks or ['']


def write_text(n, title, author, body):
    d = 'public/texts/%d' % n
    os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if f.endswith('.json'):
            os.remove(os.path.join(d, f))
    chunks = _cut(re.split(r'\n{2,}', body))
    for i, c in enumerate(chunks):
        json.dump({'i': i, 't': c}, open(os.path.join(d, '%d.json' % i), 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump({'n': n, 'title': title, 'author': author or '', 'chunks': len(chunks)},
              open('public/texts/%d.json' % n, 'w', encoding='utf-8'), ensure_ascii=False)
    return len(chunks)
