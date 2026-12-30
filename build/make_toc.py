# -*- coding: utf-8 -*-
"""يبني فهرس أبواب لكل كتاب من عناوين الأبواب اللي جت في الدفعات،
ويحطّه في public/texts/<n>.json كقايمة {t: العنوان، g: رقم المقطع العام}."""
import json, glob, os, re

def norm(s):
    s = re.sub(r'[\u064B-\u0652\u0640]', '', s or '')
    s = s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    return re.sub(r'\s+', ' ', s).strip()

src = {}
for f in glob.glob('/downloads/batch*.json') + glob.glob('/tmp/lit*.json'):
    try:
        d = json.load(open(f, encoding='utf-8'))
    except Exception:
        continue
    for b in d.get('books') or []:
        chs = [(c.get('title') or '').strip() for c in (b.get('chapters') or [])]
        chs = [c for c in chs if c]
        if chs:
            src[b['title'].strip()] = chs

done = 0
skipped = []
for f in sorted(glob.glob('public/texts/*.json')):
    base = os.path.basename(f)[:-5]
    if not base.isdigit():
        continue
    n = int(base)
    meta = json.load(open(f, encoding='utf-8'))
    if 'chunks' not in meta:
        continue
    titles = src.get(meta['title'].strip())
    if not titles or len(titles) < 3:
        continue
    # اقرأ الأجزاء بالترتيب وابنِ خريطة العنوان → رقم المقطع العام
    g = 0
    index = {}
    for i in range(meta['chunks']):
        p = 'public/texts/%d/%d.json' % (n, i)
        if not os.path.exists(p):
            break
        d = json.load(open(p, encoding='utf-8'))
        paras = [x for x in re.split(r'\n+', d.get('t') or '') if len(x.strip()) > 1]
        for para in paras:
            key = norm(para)
            if len(key) < 60 and key not in index:
                index[key] = g
            g += 1
    toc = []
    last = -1
    for t in titles:
        k = norm(t)
        gg = index.get(k)
        if gg is not None and gg > last:
            toc.append({'t': t, 'g': gg})
            last = gg
    if len(toc) >= 3:
        meta['toc'] = toc
        json.dump(meta, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
        done += 1
    else:
        skipped.append((n, meta['title'], len(toc), len(titles)))
print('books with toc:', done)
print('skipped sample:', skipped[:8], 'total skipped', len(skipped))
