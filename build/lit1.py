# -*- coding: utf-8 -*-
import json, re, sys, os, time
sys.path.insert(0, 'build')
from ws_fetch import page_text

CACHE = '/tmp/ws_cache'
os.makedirs(CACHE, exist_ok=True)


def cached(page):
    f = os.path.join(CACHE, re.sub(r'[^\w]+', '_', page) + '.txt')
    if os.path.exists(f):
        return open(f, encoding='utf-8').read()
    t = page_text(page) or ''
    open(f, 'w', encoding='utf-8').write(t)
    time.sleep(1.5)
    return t

POEMS = [
    ('معلقة امرؤ القيس', 'امرؤ القيس'),
    ('معلقة طرفة بن العبد', 'طرفة بن العبد'),
    ('معلقة زهير بن أبي سلمى', 'زهير بن أبي سلمى'),
    ('معلقة لبيد بن ربيعة', 'لبيد بن ربيعة'),
    ('معلقة عمرو بن كلثوم', 'عمرو بن كلثوم'),
    ('معلقة عنترة بن شداد', 'عنترة بن شداد'),
    ('معلقة الحارث بن حلزة اليشكري', 'الحارث بن حلزة اليشكري'),
    ('معلقة النابغة الذبياني', 'النابغة الذبياني'),
    ('معلقة الأعشى', 'الأعشى'),
    ('معلقة عبيد بن الأبرص', 'عبيد بن الأبرص'),
]
BOILER = re.compile(r'(ويكي بيانات|مقالة ويكيبيديا|تنزيل بصيغة|^المؤلف\b|^\s*$)')


def clean(t, title):
    lines = []
    for ln in (t or '').split('\n'):
        s = ln.strip().replace('\u200b', '')
        if not s:
            continue
        if s == title or s == title.replace('معلقة ', ''):
            continue
        if 'ويكي بيانات' in s or 'مقالة ويكيبيديا' in s or 'تنزيل بصيغة' in s:
            continue
        if s.startswith('المؤلف'):
            continue
        if len(s) < 90 and (s.startswith(title) or s.startswith(title.replace('معلقة ', ''))) and ('معلقة' in s or True):
            continue
        if s.startswith('تصنيف:') or s.startswith('آخر تعديل'):
            continue
        lines.append(s)
    return '\n'.join(lines)


chapters = []
for page, author in POEMS:
    t = cached(page)
    body = clean(t, page)
    print(page, len(body))
    if len(body) < 400:
        print('  SKIP short | raw head:', (t or '')[:200].replace('\n',' ')); continue
    chapters.append({'title': page.replace('معلقة ', ''), 'text': body})

batch = {'schema_version': 1, 'books': [{
    'id': 'bk-muallaqat',
    'title': 'المعلقات العشر',
    'author': 'شعراء الجاهلية',
    'category': 'أدب',
    'era': 'تراث جاهلي',
    'type': 'poetry',
    'chapters': chapters,
    'source': 'ar.wikisource.org (تصنيف:معلقات)',
}]}
json.dump(batch, open('/tmp/lit1.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('chapters', len(chapters), 'total chars', sum(len(c['text']) for c in chapters))
