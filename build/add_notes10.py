# -*- coding: utf-8 -*-
import json, os, shutil, io

# 1) booklets
SRC = [
    ('/downloads/مذكرة-الأحياء-1-السنة-الأولى-المشتركة-d50a436d.pdf', 'g10-biology.pdf', 'مذكرة الأحياء ١', 'g10', 'biology'),
    ('/downloads/مذكرة-الكفايات-اللغوية-1-السنة-الأولى-المشتركة-bee5d41c.pdf', 'g10-arabic.pdf', 'مذكرة الكفايات اللغوية ١', 'g10', 'arabic'),
    ('/downloads/مذكرة-اللغة-الإنجليزية-1-السنة-الأولى-المشتركة-88d8adef.pdf', 'g10-english.pdf', 'مذكرة اللغة الإنجليزية ١', 'g10', 'english'),
    ('/downloads/مذكرة-الدراسات-الإسلامية-1-السنة-الأولى-المشتركة-7dac8a73.pdf', 'g10-islamic.pdf', 'مذكرة الدراسات الإسلامية ١', 'g10', 'islamic'),
    ('/downloads/مذكرة-الاجتماعيات-1-السنة-الأولى-المشتركة-09b9ae64.pdf', 'g10-social.pdf', 'مذكرة الاجتماعيات ١', 'g10', 'social'),
    ('/downloads/مذكرة-التقنية-الرقمية-1-السنة-الأولى-المشتركة-2e888f8d.pdf', 'g10-digital.pdf', 'مذكرة التقنية الرقمية ١', 'g10', 'digital'),
    ('/downloads/مذكرة-المهارات-الحياتية-1-السنة-الأولى-المشتركة-6f282807.pdf', 'g10-life.pdf', 'مذكرة المهارات الحياتية ١', 'g10', 'life'),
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

# 2) library batch33 script
s = io.open(base + '/build/lib34_batch.py', encoding='utf-8').read()
s = s.replace("SRCS = ['/downloads/batch16-eea5ac5f.json']", "SRCS = ['/downloads/batch33-2a6beb6f.json']")
s = s.replace("open('build/lib-helper16.sql'", "open('build/lib-helper28.sql'")
io.open(base + '/build/lib33.py', 'w', encoding='utf-8').write(s)
print('wrote build/lib33.py')
