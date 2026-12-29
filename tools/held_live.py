import json, re, glob, os

man = json.load(open('/downloads/manifest-3aa48120.json', encoding='utf-8'))
held = [w['title'] for w in man['works'] if (w.get('status') or '').lower() == 'held']

def norm(t):
    t = re.sub(r'[\u064B-\u0652]', '', t or '')
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

live = json.load(open('/tmp/lib.json', encoding='utf-8')).get('books') or []
live_norm = [(norm(b.get('title', '')), b.get('n'), b.get('title')) for b in live]
hits = []
for h in held:
    hn = norm(h)
    for ln, n, orig in live_norm:
        if hn and (hn == ln or hn in ln or ln in hn):
            hits.append((h, n, orig))
print('live books', len(live))
print('HELD LIVE:', len(hits))
for h in hits:
    print('  !', h)

# local text files for those n
for h in hits:
    p = '/workspace/mishkat/public/texts/%s.json' % h[1]
    print('   file', p, os.path.exists(p))
