p = 'public/app.js'
s = open(p, encoding='utf-8').read()
old = '    const fmt = (sec) => pad(Math.floor(sec / 60)) + ":" + pad(sec % 60);'
new = '    const ar = (t) => String(t).replace(/\\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);\n    const fmt = (sec) => ar(pad(Math.floor(sec / 60)) + ":" + pad(sec % 60));'
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
