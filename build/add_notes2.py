# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-الإنجليزية-الصف-الأول-المتوسط-62c69ef7.pdf', 'g7-english.pdf', 'مذكرة اللغة الإنجليزية', 'g7', 'english'),
    ('/downloads/مذكرة-المهارات-الرقمية-الصف-الأول-المتوسط-94d3cf21.pdf', 'g7-digital.pdf', 'مذكرة المهارات الرقمية', 'g7', 'digital'),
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
print('booklets', len(items), Counter(i['grade'] for i in items))
