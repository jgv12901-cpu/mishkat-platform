import json, re

man = json.load(open('/downloads/manifest-3aa48120.json', encoding='utf-8'))
live = json.load(open('/tmp/lib.json', encoding='utf-8')).get('books') or []

def norm(t):
    t = re.sub(r'[\u064B-\u0652]', '', t or '')
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

live_titles = [norm(b.get('title', '')) for b in live]
delivered = [w for w in man['works'] if (w.get('status') or '').lower() != 'held']
missing = []
for w in delivered:
    t = norm(w['title'])
    if not any(t == lt for lt in live_titles):
        missing.append(w)
print('manifest works', len(man['works']), '| delivered', len(delivered), '| held', len(man['works']) - len(delivered))
print('live books', len(live))
print('delivered live', len(delivered) - len(missing))
print('delivered but NOT live:', len(missing))
for w in missing:
    print('  -', w['batch'], w['title'], '|', w.get('author'))
