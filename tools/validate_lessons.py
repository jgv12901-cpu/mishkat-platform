#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""فحص جودة دروس مشكاة قبل النشر.
الاستخدام:
  python3 validate_lessons.py <path>...      # ملف JSON أو مجلد
يفحص: ١٠ أسئلة لكل كويز، خيارات مكررة، خيار «لا شيء»، نص سؤال مكرر (داخل الدرس وعبر الملفات)،
       term_source صالح (وصول HTTP 200)، id لاتيني، توزيع موضع الإجابة الصحيحة، أقسام فاضية.
الخروج بكود 1 عند وجود أخطاء (مناسب للـCI).
"""
import json, os, re, sys, collections, urllib.request

LAZY = re.compile(r'^لا شيء\.?$')
FILLER = {'لا شيء', 'لا شيء.', 'كل ما سبق', 'لا أعرف'}

def load(paths):
    files = []
    for p in paths:
        if os.path.isdir(p):
            for root, _, fs in os.walk(p):
                files += [os.path.join(root, f) for f in fs if f.endswith('.json')]
        else:
            files.append(p)
    for f in files:
        try:
            d = json.load(open(f, encoding='utf-8'))
        except Exception as e:
            yield f, None, None
            continue
        if isinstance(d, dict) and 'lessons' in d and isinstance(d['lessons'], list):
            qbyid = {q.get('id'): q for q in (d.get('quizzes') or []) if isinstance(q, dict)}
            for les in d['lessons']:
                if not isinstance(les, dict): continue
                yield f, les, qbyid.get(les.get('quizId')) or {}
            continue
        if isinstance(d, dict) and 'lesson' in d:
            yield f, d.get('lesson') or {}, d.get('quiz') or {}
        elif isinstance(d, list):
            for item in d:
                if isinstance(item, dict) and 'lesson' in item:
                    yield f, item.get('lesson') or {}, item.get('quiz') or {}
        elif isinstance(d, dict) and d.get('id'):
            yield f, d, None

def check_lesson(les, quiz):
    errs = []
    lid = les.get('id', '?')
    if not lid.isascii():
        errs.append('id ليس لاتينيًا: %s' % lid)
    if not les.get('intro'):
        errs.append('لا مقدمة (intro)')
    secs = les.get('sections') or []
    if not secs:
        errs.append('لا أقسام (sections)')
    else:
        # بوابة عمق الشرح: مجموع المقدمة + الأجساد + الأمثلة/المعاني
        total = len(les.get('intro') or '')
        for s in secs:
            total += len(s.get('body') or '')
            for e in (s.get('examples') or []):
                if isinstance(e, dict):
                    total += len(e.get('text') or '') + len(e.get('note') or '')
        if len(secs) < 3:
            errs.append('أقسام قليلة (%d) — الحد الأدنى ٣' % len(secs))
        if total < 700:
            errs.append('شرح رقيق جدًا (%d حرفًا) — الحد الأدنى ٧٠٠' % total)
    ts = (les.get('term_source') or '')
    if not ts:
        errs.append('لا term_source')
    if not quiz:
        errs.append('لا بنك أسئلة')
        return errs, []
    qs = quiz.get('questions') or []
    if len(qs) != 10:
        errs.append('عدد الأسئلة %d بدل ١٠' % len(qs))
    seen = set()
    for i, q in enumerate(qs):
        opts = q.get('options') or []
        stem = re.sub(r'\s+', ' ', (q.get('q') or '')).strip()
        if len(opts) != 3:
            errs.append('س%d: عدد الخيارات %d بدل ٣' % (i + 1, len(opts)))
        if len(set(opts)) != len(opts):
            errs.append('س%d: خيارات مكررة' % (i + 1))
        if any(o.strip() in FILLER for o in opts):
            errs.append('س%d: خيار حشو (%s)' % (i + 1, '، '.join(o for o in opts if o.strip() in FILLER)))
        if stem in seen:
            errs.append('س%d: نص مكرر داخل الدرس' % (i + 1))
        seen.add(stem)
        c = q.get('correct')
        if c is not None and c not in (0, 1, 2):
            errs.append('س%d: موضع الإجابة %r' % (i + 1, c))
        if not q.get('why'):
            errs.append('س%d: بلا تفسير (why)' % (i + 1))
    pos = collections.Counter(q.get('correct') for q in qs if q.get('correct') is not None)
    if pos and max(pos.values()) - min(pos.values()) > 3:
        errs.append('موضع الإجابة الصحيحة غير موزع %s' % dict(pos))
    return errs, [re.sub(r'\s+', ' ', (q.get('q') or '')).strip() for q in qs]

def url_ok(u):
    try:
        req = urllib.request.Request(u, method='HEAD', headers={'User-Agent': 'mishkat-validator'})
        return urllib.request.urlopen(req, timeout=8).status == 200
    except Exception:
        return False

def main(paths):
    total = 0
    problems = collections.Counter()
    stems = collections.defaultdict(list)
    details = []
    url_cache = {}
    for f, les, quiz in load(paths):
        total += 1
        if les is None:
            problems['ملف غير صالح'] += 1
            details.append('%s: JSON غير صالح' % f)
            continue
        errs, qs = check_lesson(les, quiz)
        for q in qs:
            stems[q].append(les.get('id'))
        for u in re.findall(r'https://[^\s|]+', les.get('term_source') or ''):
            if u not in url_cache:
                url_cache[u] = url_ok(u)
            if not url_cache[u]:
                errs.append('رابط مصدر ميت (404): %s' % u)
        if errs:
            problems[les.get('id')] += len(errs)
            details.append('%s (%s/%s): %s' % (les.get('id'), les.get('grade'), les.get('subject'), '؛ '.join(errs)))
    cross = {k: v for k, v in stems.items() if len(v) > 1}
    print('دروس مفحوصة: %d' % total)
    print('دروس فيها ملاحظات: %d' % len(problems))
    print('نصوص أسئلة متكررة عبر الدروس: %d' % len(cross))
    for d in details[:200]:
        print(' -', d)
    if len(details) > 200:
        print(' ... و%d ملاحظة أخرى' % (len(details) - 200))
    return 1 if problems else 0

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1:]))
