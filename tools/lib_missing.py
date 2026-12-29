import json, glob

targets = ['تلبيس إبليس', 'نواقض الإسلام', 'الرد على الرافضة', 'تحفة الأريب']
for p in sorted(glob.glob('/downloads/batch*.json')):
    try:
        d = json.load(open(p, encoding='utf-8'))
    except Exception:
        continue
    for b in d.get('books') or []:
        t = (b.get('title') or '').strip()
        if any(x in t for x in targets):
            body = '\n\n'.join((c.get('title') or '') + '\n\n' + (c.get('text') or '') for c in (b.get('chapters') or []) if (c.get('text') or '').strip())
            print(p.split('/')[-1], '|', t, '| chars', len(body), '| chapters', len(b.get('chapters') or []))
