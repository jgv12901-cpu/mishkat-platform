# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-لغتي-الجميلة-الصف-الرابع-الابتدائي-a0f540be.pdf', 'g4-arabic.pdf', 'مذكرة لغتي الجميلة', 'g4', 'arabic'),
    ('/downloads/مذكرة-العلوم-الصف-الرابع-الابتدائي-05130bfe.pdf', 'g4-science.pdf', 'مذكرة العلوم', 'g4', 'science'),
    ('/downloads/مذكرة-التربية-الإسلامية-الصف-الرابع-الابتدائي-6bdc3835.pdf', 'g4-islamic.pdf', 'مذكرة التربية الإسلامية', 'g4', 'islamic'),
    ('/downloads/مذكرة-الدراسات-الاجتماعية-الصف-الرابع-الابتدائي-ed82e211.pdf', 'g4-social.pdf', 'مذكرة الدراسات الاجتماعية', 'g4', 'social'),
    ('/downloads/مذكرة-اللغة-الإنجليزية-الصف-الرابع-الابتدائي-b74c10b1.pdf', 'g4-english.pdf', 'مذكرة اللغة الإنجليزية', 'g4', 'english'),
    ('/downloads/مذكرة-المهارات-الرقمية-الصف-الرابع-الابتدائي-efd9f51e.pdf', 'g4-digital.pdf', 'مذكرة المهارات الرقمية', 'g4', 'digital'),
    ('/downloads/مذكرة-التربية-الفنية-الصف-الرابع-الابتدائي-060a0225.pdf', 'g4-art.pdf', 'مذكرة التربية الفنية', 'g4', 'art'),
    ('/downloads/مذكرة-التربية-البدنية-الصف-الرابع-الابتدائي-e60cf02f.pdf', 'g4-pe.pdf', 'مذكرة التربية البدنية', 'g4', 'pe'),
    ('/downloads/مذكرة-المهارات-الحياتية-والأسرية-الصف-الرابع-الابتدائي-cea161f7.pdf', 'g4-life.pdf', 'مذكرة المهارات الحياتية والأسرية', 'g4', 'life'),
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
