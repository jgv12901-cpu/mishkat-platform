import json
live = json.load(open('/tmp/lib.json', encoding='utf-8')).get('books') or []
for b in live:
    if b.get('n') in (134, 135, 137, 140, 144):
        print(b.get('n'), '|', b.get('title'), '|', b.get('author'), '|', b.get('category'), '| parts', b.get('parts'))
