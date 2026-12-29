# -*- coding: utf-8 -*-
"""Import library batches 11-12 with the polemic exclusion list."""
import subprocess

p = 'build/lib34_batch.py'
s = open(p, encoding='utf-8').read()
s = s.replace("SRCS = ['/downloads/batch9-c5d4cb0b.json']",
              "SRCS = ['/downloads/batch11-519f5eb1.json', '/downloads/batch12-e8566517.json']")
s = s.replace('lib-helper9.sql', 'lib-helper1112.sql')
if 'EXCLUDE' not in s:
    s = s.replace("for src in SRCS:",
                  "EXCLUDE = ['الرد على الرافضة', 'تحفة الأريب في الرد على أهل الصليب']\nfor src in SRCS:")
    s = s.replace("    for b in d['books']:\n        if b['title'].strip() in existing_titles:",
                  "    for b in d['books']:\n        if any(x in b['title'] for x in EXCLUDE):\n            print('EXCLUDED', b['title']); continue\n        if b['title'].strip() in existing_titles:")
open(p, 'w', encoding='utf-8').write(s)
print('script updated')
print(subprocess.run(['python3', p], capture_output=True, text=True).stdout)
