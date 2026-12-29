import io

p = 'public/app.js'
s = io.open(p, encoding='utf-8').read()
old = '  const src = (reciter.server || "") + String(n).padStart(3, "0") + ".mp3";'
new = '  const src = "/api/quran-audio/" + n;'
assert old in s, 'src line not found'
s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('app src patched')
