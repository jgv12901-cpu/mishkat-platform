# -*- coding: utf-8 -*-
"""Add booklet PDFs to public/notes and the notes index in one go."""
import json, os, shutil, sys

SRC = [
    ('/downloads/مذكرة-العلوم-الصف-الأول-المتوسط-fb817b4d.pdf', 'g7-science.pdf', 'مذكرة العلوم', 'g7', 'science'),
    ('/downloads/مذكرة-لغتي-الصف-الأول-المتوسط-8237e46a.pdf', 'g7-arabic.pdf', 'مذكرة لغتي (اللغة العربية)', 'g7', 'arabic'),
    ('/downloads/مذكرة-الدراسات-الإسلامية-الصف-الأول-المتوسط-7576e5e8.pdf', 'g7-islamic.pdf', 'مذكرة الدراسات الإسلامية', 'g7', 'islamic'),
]

base = '/workspace/mishkat'
idx_path = base + '/public/notes/index.json'
items = json.load(open(idx_path, encoding='utf-8'))
have = {i['file'] for i in items}

for src, dest, title, grade, subject in SRC:
    if not os.path.exists(src):
        print('MISSING', src)
        continue
    shutil.copy(src, base + '/public/notes/' + dest)
    if '/notes/' + dest in have:
        print('already indexed', dest)
        continue
    items.append({'title': title, 'grade': grade, 'subject': subject, 'pages': 32, 'file': '/notes/' + dest})
    print('added', dest)

json.dump(items, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print('booklets', len(items), Counter(i['grade'] for i in items))
