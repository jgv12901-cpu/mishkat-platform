# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-الرياضيات-المتقدمة-مسار-الحاسب-والهندسة-الصف-الثاني-الثانوي-7180be47.pdf', 'g11-advmath.pdf', 'مذكرة الرياضيات المتقدمة (مسار الحاسب والهندسة) ٢', 'g11', 'advmath'),
    ('/downloads/مذكرة-الرياضيات-المتقدمة-مسار-الحاسب-والهندسة-الصف-الثالث-الثانوي-fbb05a21.pdf', 'g12-advmath.pdf', 'مذكرة الرياضيات المتقدمة (مسار الحاسب والهندسة) ٣', 'g12', 'advmath'),
    ('/downloads/مذكرة-الحديث-المسار-الشرعي-الصف-الثاني-الثانوي-0c0fbec6.pdf', 'g11-hadith.pdf', 'مذكرة الحديث (المسار الشرعي) ٢', 'g11', 'hadith'),
    ('/downloads/مذكرة-الحديث-المسار-الشرعي-الصف-الثالث-الثانوي-5e305e80.pdf', 'g12-hadith.pdf', 'مذكرة الحديث (المسار الشرعي) ٣', 'g12', 'hadith'),
    ('/downloads/مذكرة-الصحة-والحياة-مسار-الصحة-والحياة-الصف-الثاني-الثانوي-5cffe425.pdf', 'g11-health.pdf', 'مذكرة الصحة والحياة ٢', 'g11', 'health'),
    ('/downloads/مذكرة-الصحة-والحياة-مسار-الصحة-والحياة-الصف-الثالث-الثانوي-e7bfcdd8.pdf', 'g12-health.pdf', 'مذكرة الصحة والحياة ٣', 'g12', 'health'),
]
base = '/workspace/mishkat'
idx_path = base + '/public/notes/index.json'
items = json.load(open(idx_path, encoding='utf-8'))
have = {i['file'] for i in items}
for src, dest, title, grade, subject in SRC:
    if not os.path.exists(src):
        print('MISSING', src); continue
    shutil.copy(src, base + '/public/notes/' + dest)
    if '/notes/' + dest in have:
        print('already indexed', dest); continue
    items.append({'title': title, 'grade': grade, 'subject': subject, 'pages': 32, 'file': '/notes/' + dest})
    print('added', dest)
json.dump(items, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print('booklets', len(items), sorted(Counter(i['grade'] for i in items).items()))
