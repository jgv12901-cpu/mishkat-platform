import io

p = 'public/app.js'
s = io.open(p, encoding='utf-8').read()

old = 'const surahName = (name) => String(name || "").replace(/سُورَةُ\\s*/, "").replace(/[\\u064B-\\u0652\\u0670\\u06D6-\\u06ED]/g, "").trim();'
new = ('const surahName = (name) => String(name || "").replace(/سُورَةُ\\s*/, "").replace(/[\\u064B-\\u0652\\u0670\\u06D6-\\u06ED]/g, "").replace(/\\u0671/g, "ا").trim();\n'
       'const ayahWord = (n) => (n >= 3 && n <= 10 ? "آيات" : "آية");')
assert old in s, 'surahName line not found'
s = s.replace(old, new)

a = '<small>${esc(s.place)} · ${s.count} آية</small>'
b = '<small>${esc(s.place)} · ${s.count} ${ayahWord(s.count)}</small>'
assert a in s
s = s.replace(a, b)

c = '<p>${esc(s.place)} · ${s.count} آية · تلاوة'
d = '<p>${esc(s.place)} · ${s.count} ${ayahWord(s.count)} · تلاوة'
assert c in s
s = s.replace(c, d)

io.open(p, 'w', encoding='utf-8').write(s)
print('patched ok')
