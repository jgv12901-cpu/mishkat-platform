import json
from collections import Counter

man = json.load(open('/downloads/manifest-22f56d92.json', encoding='utf-8'))
works = man.get('works') or []
print('works', len(works), Counter((w.get('status') or '?') for w in works))
held = [w for w in works if (w.get('status') or '').lower() == 'held']
print('HELD', len(held))
for w in held:
    print('  -', w.get('batch'), w.get('title'))

for p in ['/downloads/batch27-8fff3419.json', '/downloads/batch28-258ba134.json']:
    d = json.load(open(p, encoding='utf-8'))
    print(p.split('/')[-1], '->', [b['title'] for b in d['books']])
