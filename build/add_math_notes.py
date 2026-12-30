# -*- coding: utf-8 -*-
"""Add the math booklets (new + corrected re-issues) to the notes index."""
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-الرياضيات-الصف-الرابع-الابتدائي-c20ad5c2.pdf', 'g4-math.pdf', 'مذكرة الرياضيات', 'g4', 'math'),
    ('/downloads/مذكرة-الرياضيات-الصف-الخامس-الابتدائي-417294cf.pdf', 'g5-math.pdf', 'مذكرة الرياضيات', 'g5', 'math'),
    ('/downloads/مذكرة-الرياضيات-الصف-السادس-الابتدائي-87a7d175.pdf', 'g6-math.pdf', 'مذكرة الرياضيات', 'g6', 'math'),
    ('/downloads/مذكرة-الرياضيات-الصف-الأول-المتوسط-366ee07c.pdf', 'g7-math.pdf', 'مذكرة الرياضيات', 'g7', 'math'),
    ('/downloads/مذكرة-الرياضيات-الصف-الثاني-المتوسط-aae1c762.pdf', 'g8-math.pdf', 'مذكرة الرياضيات', 'g8', 'math'),
    ('/downloads/مذكرة-الرياضيات-الصف-الثالث-المتوسط-dd02f1d7.pdf', 'g9-math.pdf', 'مذكرة الرياضيات', 'g9', 'math'),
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
        print('replaced (already indexed)', dest); continue
    items.append({'title': title, 'grade': grade, 'subject': subject, 'pages': 32, 'file': '/notes/' + dest})
    print('added', dest)
json.dump(items, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print('booklets', len(items), sorted(Counter(i['grade'] for i in items).items()))
