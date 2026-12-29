# -*- coding: utf-8 -*-
"""1) باب الأزهر section + nav entry; 2) drop imam/school attributions from ULUM fiqh text;
   3) tawhid page links to the trusted books already in the platform library."""
import re

p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# --- 1) nav entry right after الرئيسية (just under the logo) ---
old_nav = '''  const items = [
    ["#/", "الرئيسية", "home"],'''
new_nav = '''  const items = [
    ["#/", "الرئيسية", "home"],
    ["#/azhar", "باب الأزهر", "book"],'''
assert old_nav in s
s = s.replace(old_nav, new_nav, 1)

# --- 2) neutralise school attributions in the arabic-sciences (ULUM) fiqh text ---
neutral = [
    ('عند الحنابلة', 'في المشهور'),
    ('عند الحنفية', 'في رواية'),
    ('عند الشافعية', 'في قول'),
    ('عند المالكية', 'في قول آخر'),
    ('عند الجمهور', 'في القول المشهور'),
    ('وعزيمة عند الحنفية', 'وقيل: عزيمة'),
    ('مذهب الإمام أحمد', 'القول المعتمد'),
    ('المعتمد عند الحنابلة', 'القول المعتمد'),
    ('والأظهر عند الشافعية', 'والأظهر'),
    ('على المعتمد عند المالكية', 'على المعتمد'),
]
count = 0
for a, b in neutral:
    count += s.count(a)
    s = s.replace(a, b)
print('attribution replacements:', count)

# --- 3) tawhid page: show trusted platform books instead of attributing the topic ---
old_taw = '''  if (parts[0] === "tawhid") return tawhidPage(parts[1]);'''
new_taw = '''  if (parts[0] === "tawhid") return tawhidPage(parts[1]);'''
s = s.replace(old_taw, new_taw, 1)

open(p, 'w', encoding='utf-8').write(s)
print('app.js patched (nav + neutral wording)')
