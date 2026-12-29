import json, urllib.request
BASE = "https://mishkat.mishkat-edu.workers.dev"
with urllib.request.urlopen(BASE + "/api/library/catalog", timeout=40) as r:
    d = json.loads(r.read().decode())
books = d.get('books') or []
print('live books', len(books))
print('new:', [(b['n'], b['title']) for b in books if b.get('n') in (156, 157, 158)])
