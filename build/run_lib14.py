# -*- coding: utf-8 -*-
"""Import library batch 14 (Sunan al-Tirmidhi) with the standing exclusion list."""
import subprocess

p = 'build/lib34_batch.py'
s = open(p, encoding='utf-8').read()
s = s.replace("SRCS = ['/downloads/batch11-519f5eb1.json', '/downloads/batch12-e8566517.json']",
              "SRCS = ['/downloads/batch14-1a342acf.json']")
s = s.replace('lib-helper1112.sql', 'lib-helper14.sql')
open(p, 'w', encoding='utf-8').write(s)
print(subprocess.run(['python3', p], capture_output=True, text=True).stdout)
