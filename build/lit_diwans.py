# -*- coding: utf-8 -*-
import json, os, re, sys, time
sys.path.insert(0, 'build')
from ws_fetch import page_text, split_chapters

CACHE = '/tmp/ws_cache'
os.makedirs(CACHE, exist_ok=True)

SPECS = [
    ('ديوان أبي تمام', 'ديوان أبي تمام', 'أبو تمام الطائي', 'تراث عباسي'),
    ('ديوان البحتري', 'ديوان البحتري', 'أبو عبادة البحتري', 'تراث عباسي'),
    ('ديوان أبي فراس الحمداني', 'ديوان أبي فراس الحمداني', 'أبو فراس الحمداني', 'تراث عباسي'),
    ('ديوان ابن نباتة', 'ديوان ابن نباتة', 'ابن نباتة السعدي', 'تراث عباسي'),
    ('ديوان عبد الله بن المعتز', 'ديوان ابن المعتز', 'عبد الله بن المعتز', 'تراث عباسي'),
    ('ديوان ابن الدمينة', 'ديوان ابن الدمينة', 'ابن الدمينة', 'تراث عباسي'),
    ('ديوان ابن الأردخل', 'ديوان ابن الأردخل', 'ابن الأردخل', 'أدب أندلسي'),
    ('ديوان الفرزدق', 'ديوان الفرزدق', 'الفرزدق', 'تراث أموي'),
    ('ديوان حسان بن ثابت', 'ديوان حسان بن ثابت', 'حسان بن ثابت', 'تراث إسلامي'),
    ('ديوان الشماخ بن ضرار', 'ديوان الشماخ بن ضرار', 'الشماخ بن ضرار', 'تراث جاهلي'),
    ('ديوان حاتم الطائي', 'ديوان حاتم الطائي', 'حاتم الطائي', 'تراث جاهلي'),
    ('ديوان عنترة بن شداد', 'ديوان عنترة بن شداد', 'عنترة بن شداد', 'تراث جاهلي'),
    ('ديوان مجنون ليلى', 'ديوان مجنون ليلى', 'قيس بن الملوح (مجنون ليلى)', 'تراث أموي'),
    ('ديوان الشافعي', 'ديوان الإمام الشافعي', 'الإمام الشافعي', 'تراث عباسي'),
    ('ديوان البارودي', 'ديوان محمود سامي البارودي', 'محمود سامي البارودي', 'عصر حديث'),
    ('ديوان الحماسة', 'الحماسة لأبي تمام', 'أبو تمام الطائي', 'تراث عباسي'),
    ('ديوان مختارات شعراء العرب', 'مختارات شعراء العرب', 'ابن الشجري', 'تراث عباسي'),
    ('ديوان الرافعي', 'ديوان مصطفى صادق الرافعي', 'مصطفى صادق الرافعي', 'عصر حديث'),
]


def cached(page):
    f = os.path.join(CACHE, re.sub(r'[^\w]+', '_', page) + '.txt')
    if os.path.exists(f) and os.path.getsize(f) > 100:
        return open(f, encoding='utf-8').read()
    t = page_text(page) or ''
    if len(t) > 100:
        open(f, 'w', encoding='utf-8').write(t)
    time.sleep(2.5)
    return t


def clean(t, title):
    out = []
    for ln in (t or '').split('\n'):
        s = ln.strip().replace('\u200b', '')
        if not s:
            continue
        if 'ويكي بيانات' in s or 'مقالة ويكيبيديا' in s or 'تنزيل بصيغة' in s:
            continue
        if s.startswith('المؤلف') or s.startswith('تصنيف:') or s.startswith('آخر تعديل'):
            continue
        if len(s) < 90 and s.startswith(title):
            continue
        out.append(s)
    return '\n'.join(out)


books = []
for page, title, author, era in SPECS:
    t = cached(page)
    body = clean(t, page)
    chs = split_chapters(body) if '\n## ' in body else [{'title': '', 'text': body}]
    total = sum(len(c['text']) for c in chs)
    print(title, 'chars', total, 'chapters', len(chs))
    if total < 4000:
        print('  skip short'); continue
    books.append({'id': 'bk-' + title, 'title': title, 'author': author, 'category': 'أدب',
                  'era': era, 'type': 'poetry', 'chapters': chs, 'source': 'ar.wikisource.org'})

# ديوان الخنساء: له صفحات فرعية
subs = ['ديوان الخنساء (مطبعة التقدم، 1930)/' + s for s in ['مقدمة', 'قافية الباء', 'قافية التاء', 'قافية الحاء', 'قافية الدال', 'قافية الراء', 'قافية الزاء', 'قافية السين', 'قافية الضاد', 'قافية العين', 'قافية الفاء', 'قافية القاف', 'قافية اللام', 'قافية الميم', 'قافية النون', 'قافية الهاء', 'قافية الياء']]
chs = []
for p in subs:
    t = cached(p)
    b = clean(t, p)
    if len(b) > 300:
        chs.append({'title': p.split('/')[-1], 'text': b})
if chs:
    print('ديوان الخنساء chars', sum(len(c['text']) for c in chs), 'chapters', len(chs))
    books.append({'id': 'bk-diwan-khansa', 'title': 'ديوان الخنساء', 'author': 'الخنساء', 'category': 'أدب',
                  'era': 'تراث إسلامي', 'type': 'poetry', 'chapters': chs, 'source': 'ar.wikisource.org'})

json.dump({'schema_version': 1, 'books': books}, open('/tmp/lit3.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('books', len(books), 'total chars', sum(len(c['text']) for b in books for c in b['chapters']))
