import json, subprocess, time, re

time.sleep(45)
out = subprocess.run(['curl', '-s', 'https://mishkat.mishkat-edu.workers.dev/api/library/catalog'],
                     capture_output=True, text=True).stdout
books = json.loads(out).get('books') or []
print('live books', len(books))

man = json.load(open('/downloads/manifest-22f56d92.json', encoding='utf-8'))

def norm(t):
    t = re.sub(r'[\u064B-\u0652]', '', t or '')
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

live_n = {norm(b.get('title', '')) for b in books}
held = [w for w in man['works'] if (w.get('status') or '').lower() == 'held']
bad = [w['title'] for w in held if norm(w['title']) in live_n]
print('held live (must be 0):', len(bad), bad)

delivered = [w for w in man['works'] if (w.get('status') or '').lower() != 'held']
missing = [w['title'] for w in delivered if norm(w['title']) not in live_n]
print('delivered', len(delivered), '| missing', len(missing))
for m in missing:
    print('  -', m)
print('new 162-166:', [(b['n'], b['title']) for b in books if b.get('n') in (162, 163, 164, 165, 166)])
idx = subprocess.run(['curl', '-s', 'https://mishkat.mishkat-edu.workers.dev/audio/lessons/index.json'],
                     capture_output=True, text=True).stdout
print('audio index', len(json.loads(idx)))
