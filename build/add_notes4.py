# -*- coding: utf-8 -*-
import json, os, shutil, sys

# pairs: (source pdf, dest name, title, grade, subject)
SRC = [
    ('/downloads/مذكرة-الرياضيات-الصف-الثاني-المتوسط-1f5e74ad.pdf', 'g8-math.pdf', 'مذكرة الرياضيات', 'g8', 'math'),
    ('/downloads/مذكرة-العلوم-الصف-الثاني-المتوسط-85b83a11.pdf', 'g8-science.pdf', 'مذكرة العلوم', 'g8', 'science'),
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
