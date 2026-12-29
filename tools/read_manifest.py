import json
d = json.load(open('/downloads/manifest-ecebf26c.json', encoding='utf-8'))
print(type(d).__name__)
if isinstance(d, dict):
    for k, v in d.items():
        print('KEY', k, type(v).__name__, len(v) if isinstance(v, (list, dict)) else v)
    items = None
    for k in ('works', 'books', 'items', 'library'):
        if isinstance(d.get(k), list):
            items = d[k]
            break
    if items:
        print('first item:', json.dumps(items[0], ensure_ascii=False)[:400])
        print('count', len(items))
else:
    print('len', len(d))
    print(json.dumps(d[0], ensure_ascii=False)[:400])
