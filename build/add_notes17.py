# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-البلاغة-الصف-الثاني-الثانوي-c62c5dd6.pdf', 'g11-balagha.pdf', 'مذكرة البلاغة ٢', 'g11', 'balagha'),
    ('/downloads/مذكرة-الدراسات-الأدبية-والبلاغة-الصف-الثالث-الثانوي-98940694.pdf', 'g12-adab.pdf', 'مذكرة الدراسات الأدبية والبلاغة ٣', 'g12', 'adab'),
    ('/downloads/مذكرة-الكفايات-اللغوية-المهارات-الصف-الثاني-الثانوي-e9fae946.pdf', 'g11-kafayat-skills.pdf', 'مذكرة الكفايات اللغوية — المهارات ٢', 'g11', 'kafayat-skills'),
    ('/downloads/مذكرة-الكفايات-اللغوية-المهارات-الصف-الثالث-الثانوي-db686aec.pdf', 'g12-kafayat-skills.pdf', 'مذكرة الكفايات اللغوية — المهارات ٣', 'g12', 'kafayat-skills'),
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
