import io, re

# 1) استبدال أيقونة القرآن في app.js (إزالة العنصر الذي فوق الكتاب)
p = 'public/app.js'
s = io.open(p, encoding='utf-8').read()

old_quran = ('quran: \'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
             '<path d="M12 6.5C10.2 5.2 7.8 4.6 5 4.6v12.2c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.6c-2.8 0-5.2.6-7 1.9Z"/>'
             '<path d="M12 6.5v12.2"/><path d="M12 2.2v1.6M10.4 3h3.2"/></svg>\',')
new_quran = ('quran: \'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
             '<path d="M12 6.5C10.2 5.2 7.8 4.6 5 4.6v12.2c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.6c-2.8 0-5.2.6-7 1.9Z"/>'
             '<path d="M12 6.5v12.2"/><path d="M7.4 8h2.4M7.4 10.4h2.4M14.2 8h2.4M14.2 10.4h2.4"/></svg>\',')
assert old_quran in s, 'quran icon not found in app.js'
s = s.replace(old_quran, new_quran)

# 2) يد التحكم: استبدال علامة الزائد (d-pad) بدائرة صغيرة
old_pad = '<path d="M8 11.2v2.4M6.8 12.4h2.4"/>'
assert old_pad in s, 'dpad plus not found'
s = s.replace(old_pad, '<circle cx="8" cy="12.4" r="1.5"/>')

io.open(p, 'w', encoding='utf-8').write(s)
print('app.js patched')

# 3) أيقونة الزر العائم في index.html
h = 'public/index.html'
t = io.open(h, encoding='utf-8').read()
old_fab = ('<path d="M12 6.2C10.3 5 8 4.4 5.4 4.4v12.4c2.6 0 4.9.6 6.6 1.8 1.7-1.2 4-1.8 6.6-1.8V4.4c-2.6 0-4.9.6-6.6 1.8Z"/>'
           '<path d="M12 6.2v12.4"/><path d="M12 2.6v1.5"/><path d="M10.7 3.35h2.6"/>'
           '<path d="M7.4 7.9h2.1M7.4 10.2h2.1M14.5 7.9h2.1M14.5 10.2h2.1"/>')
new_fab = ('<path d="M12 6.4C10.2 5.1 7.8 4.5 5 4.5v12.4c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.5c-2.8 0-5.2.6-7 1.9Z"/>'
           '<path d="M12 6.4v12.4"/>'
           '<path d="M7.4 8.1h2.3M7.4 10.5h2.3M14.3 8.1h2.3M14.3 10.5h2.3"/>')
assert old_fab in t, 'fab icon not found'
t = t.replace(old_fab, new_fab)
io.open(h, 'w', encoding='utf-8').write(t)
print('index.html patched')
