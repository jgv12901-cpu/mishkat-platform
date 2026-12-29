import json, re

man = json.load(open('/downloads/manifest-ecebf26c.json', encoding='utf-8'))
live = json.load(open('/tmp/lib.json', encoding='utf-8')).get('books') or []

def norm(t):
    t = re.sub(r'[\u064B-\u0652]', '', t or '')
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

live_titles = {norm(b.get('title', '')): b.get('title') for b in live}
missing, found = [], []
for w in man['works']:
    t = norm(w['title'])
    hit = None
    if t in live_titles:
        hit = live_titles[t]
    else:
        for lt, orig in live_titles.items():
            if t and (t in lt or lt in t):
                hit = orig
                break
    if hit:
        found.append((w['title'], hit))
    else:
        missing.append((w['batch'], w['title'], w.get('author', '')))

print('manifest works:', len(man['works']))
print('live books:', len(live))
print('found:', len(found))
print('MISSING:', len(missing))
for m in missing:
    print('  -', m[0], m[1], '|', m[2])
extra = [b.get('title') for b in live if norm(b.get('title', '')) not in {norm(x[0]) for x in found}]
print('live but not in manifest:', len(extra))
for e in extra[:20]:
    print('  +', e)
