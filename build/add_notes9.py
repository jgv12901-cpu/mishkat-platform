# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-الرياضيات-1-السنة-الأولى-المشتركة-bafcf313.pdf', 'g10-math.pdf', 'مذكرة الرياضيات ١', 'g10', 'math'),
    ('/downloads/مذكرة-الفيزياء-1-السنة-الأولى-المشتركة-2c60d074.pdf', 'g10-physics.pdf', 'مذكرة الفيزياء ١', 'g10', 'physics'),
    ('/downloads/مذكرة-الكيمياء-1-السنة-الأولى-المشتركة-92924366.pdf', 'g10-chemistry.pdf', 'مذكرة الكيمياء ١', 'g10', 'chemistry'),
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
