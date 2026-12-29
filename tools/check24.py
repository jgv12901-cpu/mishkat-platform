import json
man = json.load(open('/downloads/manifest-3aa48120.json', encoding='utf-8'))
titles = {w['title']: (w.get('batch'), w.get('status')) for w in man['works']}
for t in ['الكتاب', 'رسالة التوابع والزوابع', 'الأجنحة المتكسرة']:
    print(t, '->', titles.get(t, 'NOT IN MANIFEST'))
