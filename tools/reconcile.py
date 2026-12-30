import time
import json, subprocess, re

time.sleep(40)
out = subprocess.run(['curl', '-s', 'https://mishkat.mishkat-edu.workers.dev/api/library/catalog'],
                     capture_output=True, text=True).stdout
books = json.loads(out).get('books') or []
print('LIVE books', len(books))

man = json.load(open('/downloads/manifest-1e8e48e7.json', encoding='utf-8'))
works = man.get('works') or []
print('manifest rows', len(works))

def norm(t):
    t = re.sub(r'[\u064B-\u0652]', '', t or '')
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

live_n = {norm(b.get('title', '')): b for b in books}
missing = [w['title'] for w in works if norm(w['title']) not in live_n]
print('manifest works NOT live:', len(missing))
for m in missing:
    print('  -', m)

fawaid = [b for b in books if 'الفوائد' in (b.get('title') or '')]
print('live كتاب الفوائد rows:', [(b['n'], b['title']) for b in fawaid])

extra = [b['title'] for b in books if norm(b.get('title', '')) not in {norm(w['title']) for w in works}]
print('live but not in manifest:', len(extra))
for e in extra:
    print('  +', e)
