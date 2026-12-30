# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-الفقه-المسار-الشرعي-الصف-الثاني-الثانوي-c580d6f7.pdf', 'g11-fiqh.pdf', 'مذكرة الفقه (المسار الشرعي) ٢', 'g11', 'fiqh'),
    ('/downloads/مذكرة-الفقه-المسار-الشرعي-الصف-الثالث-الثانوي-457f420f.pdf', 'g12-fiqh.pdf', 'مذكرة الفقه (المسار الشرعي) ٣', 'g12', 'fiqh'),
    ('/downloads/مذكرة-الاقتصاد-مسار-إدارة-الأعمال-الصف-الثاني-الثانوي-4cad7e5e.pdf', 'g11-econ.pdf', 'مذكرة الاقتصاد (مسار إدارة الأعمال) ٢', 'g11', 'econ'),
    ('/downloads/مذكرة-إدارة-الأعمال-مسار-إدارة-الأعمال-الصف-الثالث-الثانوي-55f96969.pdf', 'g12-biz.pdf', 'مذكرة إدارة الأعمال (مسار إدارة الأعمال) ٣', 'g12', 'biz'),
    ('/downloads/مذكرة-علوم-الحاسب-والبرمجة-مسار-الحاسب-والهندسة-الصف-الثاني-الثانوي-761349c8.pdf', 'g11-cs.pdf', 'مذكرة علوم الحاسب والبرمجة ٢', 'g11', 'cs'),
    ('/downloads/مذكرة-علوم-الحاسب-مسار-الحاسب-والهندسة-الصف-الثالث-الثانوي-0b3769a0.pdf', 'g12-cs.pdf', 'مذكرة علوم الحاسب ٣', 'g12', 'cs'),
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
