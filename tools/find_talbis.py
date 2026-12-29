import json, glob, os

for p in glob.glob('/workspace/mishkat/public/texts/*.json'):
    try:
        d = json.load(open(p, encoding='utf-8'))
    except Exception:
        continue
    t = (d.get('title') or '')
    if 'تلبيس' in t or 'نواقض' in t:
        print(p, '|', t, '| parts', len(d.get('parts') or []), '| n', d.get('n'))

live = json.load(open('/tmp/lib.json', encoding='utf-8')).get('books') or []
print('live titles containing تلبيس:', [b.get('title') for b in live if 'تلبيس' in (b.get('title') or '')])
print('live count', len(live))
