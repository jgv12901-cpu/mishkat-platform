import io

p = 'public/app.js'
s = io.open(p, encoding='utf-8').read()

# 1) مادة التربية الإسلامية: كان في الدرع علامة زائد تشبه الصليب — تستبدل بهلال
old_islamic = '<path d="M60 44v22M49 55h22" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/>'
new_islamic = '<path d="M69 45a15 15 0 1 0 0 26 12 12 0 1 1 0-26z" fill="#8A6D1F"/>'
assert old_islamic in s, 'islamic plus not found'
s = s.replace(old_islamic, new_islamic)

# 2) مادة الرياضيات: كان في خط رأسي يقطع خطين أفقيين (يشبه الصليب) — يبقى علامة يساوي فقط
old_math = '<path d="M66 46h20M66 58h20M76 40v24" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/>'
new_math = '<path d="M66 47h20M66 59h20" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/>'
assert old_math in s, 'math stroke not found'
s = s.replace(old_math, new_math)

io.open(p, 'w', encoding='utf-8').write(s)
print('art patched')
