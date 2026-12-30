# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-العلوم-الصف-الثالث-المتوسط-2830d39a.pdf', 'g9-science.pdf', 'مذكرة العلوم', 'g9', 'science'),
    ('/downloads/مذكرة-لغتي-الخالدة-الصف-الثالث-المتوسط-486be2c6.pdf', 'g9-arabic.pdf', 'مذكرة لغتي الخالدة (اللغة العربية)', 'g9', 'arabic'),
    ('/downloads/مذكرة-الدراسات-الإسلامية-الصف-الثالث-المتوسط-fb54c9b2.pdf', 'g9-islamic.pdf', 'مذكرة الدراسات الإسلامية', 'g9', 'islamic'),
    ('/downloads/مذكرة-الاجتماعيات-الصف-الثالث-المتوسط-f5880199.pdf', 'g9-social.pdf', 'مذكرة الدراسات الاجتماعية', 'g9', 'social'),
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
