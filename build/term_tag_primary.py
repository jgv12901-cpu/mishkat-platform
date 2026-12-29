# -*- coding: utf-8 -*-
"""Tag primary-grade lessons with a term using the weekly topic list of the
official curriculum distribution (mirror: tawzee.shawahid.sa). Only assigns a
term when a topic match is clear and unique; records term_source."""
import re, html, json, glob, sys, os, unicodedata

STOP = set("""من في على إلى عن مع هذا هذه ذلك التي الذي كل بعض بين ثم أو و ما لا هل هو هي
درس الوحدة الفصل مراجعة اختبار نموذج تهيئة تابع مشروع اليوم الدولي الوطني العالمي
مهارة الاستقصاء التركيز على المهارات العلوم والرياضيات كتابة علمية أعمل كالعلماء
الأسبوع هـ م""".split())

def norm(s):
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    s = s.replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه')
    s = re.sub(r'[^\w\s]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def toks(s):
    return [t for t in norm(s).split() if len(t) > 1 and t not in STOP and not re.match(r'^[\d٠-٩]+$', t)]

def lines_of(p):
    d = open(p, encoding='utf-8', errors='replace').read()
    t = re.sub(r'<script.*?</script>|<style.*?</style>', '', d, flags=re.S)
    t = re.sub(r'<[^>]+>', '\n', t)
    return [l.strip() for l in html.unescape(t).split('\n') if l.strip()]

SKIP = re.compile(r'^(الأسبوع|اليوم|مشروع|مراجعة|اختبار|تهيئة|اختبر|نموذج|الاختبار|[\d٠-٩\-]+$)')

def topics(page):
    L = lines_of(page)
    i = next((k for k, l in enumerate(L) if l == 'توزيع الدروس على الأسابيع'), None)
    if i is None:
        return []
    out = []
    for l in L[i+1:]:
        if SKIP.search(l) or l.endswith('هـ') or l.endswith('م'):
            continue
        if len(l) < 4 or l in out:
            continue
        out.append(l)
    return out

def main():
    tz = {}
    for s in ('math', 'science', 'islamic', 'social', 'digital'):
        for g in range(1, 7):
            for t in (1, 2):
                p = f'/tmp/tz_{s}_{g}_{t}.html'
                if not os.path.exists(p):
                    continue
                tp = topics(p)
                if tp:
                    tz[(f'g{g}', s, str(t))] = tp
    print('term pages with topics:', len(tz))
    changed = []
    for f in sorted(glob.glob('content/lessons/*.json')):
        d = json.load(open(f))
        g, s = str(d.get('grade')), d.get('subject')
        if g not in ('g1','g2','g3','g4','g5','g6') or d.get('term'):
            continue
        if s not in ('math','science','islamic','social','digital'):
            continue
        lt = set(toks(d.get('title','')))
        if not lt:
            continue
        scores = {}
        for (gg, ss, t), tp in tz.items():
            if gg != g or ss != s:
                continue
            best = 0; btopic = ''
            for topic in tp:
                tt = set(toks(topic))
                if not tt:
                    continue
                ov = len(lt & tt) / max(1, min(len(lt), len(tt)))
                if ov > best:
                    best, btopic = ov, topic
            scores[t] = (best, btopic)
        if len(scores) < 2:
            continue
        ranked = sorted(scores.items(), key=lambda kv: -kv[1][0])
        (t1, (s1, top1)), (t2, (s2, top2)) = ranked[0], ranked[1]
        if s1 >= 0.6 and s1 - s2 >= 0.25:
            d['term'] = int(t1)
            d['term_source'] = f'https://tawzee.shawahid.sa/{s}-ibtidai-{g[1:]}-term-{t1}'
            json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
            changed.append((d['id'], g, s, d.get('title'), t1, round(s1,2), top1))
    for c in changed:
        print(c)
    print('tagged', len(changed))

main()
