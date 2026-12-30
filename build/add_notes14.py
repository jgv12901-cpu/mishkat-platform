# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-التوحيد-المسار-الشرعي-الصف-الثاني-الثانوي-3cddef32.pdf', 'g11-tawhid.pdf', 'مذكرة التوحيد (المسار الشرعي) ٢', 'g11', 'tawhid'),
    ('/downloads/مذكرة-التوحيد-المسار-الشرعي-الصف-الثالث-الثانوي-9506ce3e.pdf', 'g12-tawhid.pdf', 'مذكرة التوحيد (المسار الشرعي) ٣', 'g12', 'tawhid'),
    ('/downloads/مذكرة-مبادئ-إدارة-الأعمال-مسار-إدارة-الأعمال-الصف-الثاني-الثانوي-01bcfc88.pdf', 'g11-biz.pdf', 'مذكرة مبادئ إدارة الأعمال (مسار إدارة الأعمال) ٢', 'g11', 'biz'),
    ('/downloads/مذكرة-الاقتصاد-مسار-إدارة-الأعمال-الصف-الثالث-الثانوي-3686f4fd.pdf', 'g12-econ.pdf', 'مذكرة الاقتصاد (مسار إدارة الأعمال) ٣', 'g12', 'econ'),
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
