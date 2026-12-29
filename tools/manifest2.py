import json, re

man = json.load(open('/downloads/manifest-3aa48120.json', encoding='utf-8'))
works = man.get('works') or []
print('works', len(works))
from collections import Counter
print('statuses', Counter((w.get('status') or '') for w in works))
held = [w for w in works if (w.get('status') or '').lower() == 'held']
print('HELD', len(held))
for w in held:
    print('  -', w.get('batch'), w.get('title'), '|', w.get('author'), '|', w.get('status'))
