# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-اللغة-الإنجليزية-الصف-الثالث-المتوسط-6d4956d0.pdf', 'g9-english.pdf', 'مذكرة اللغة الإنجليزية', 'g9', 'english'),
    ('/downloads/مذكرة-المهارات-الرقمية-الصف-الثالث-المتوسط-36ff8b9c.pdf', 'g9-digital.pdf', 'مذكرة المهارات الرقمية', 'g9', 'digital'),
    ('/downloads/مذكرة-التربية-الفنية-الصف-الثالث-المتوسط-0c097111.pdf', 'g9-art.pdf', 'مذكرة التربية الفنية', 'g9', 'art'),
    ('/downloads/مذكرة-التربية-البدنية-الصف-الثالث-المتوسط-ecae6ce5.pdf', 'g9-pe.pdf', 'مذكرة التربية البدنية', 'g9', 'pe'),
    ('/downloads/مذكرة-المهارات-الحياتية-الصف-الثالث-المتوسط-0c5c76b6.pdf', 'g9-life.pdf', 'مذكرة المهارات الحياتية', 'g9', 'life'),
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
