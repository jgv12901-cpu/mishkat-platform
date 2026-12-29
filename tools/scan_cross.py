import io, os, re

files = []
for root, dirs, names in os.walk('public'):
    for n in names:
        if n.endswith(('.js', '.css', '.html')):
            files.append(os.path.join(root, n))

print('files', len(files))

cross_chars = ['✚', '➕', '✛', '✞', '†', '‡', '╋', '＋', '✙', '✠']
for f in files:
    s = io.open(f, encoding='utf-8', errors='ignore').read()
    for c in cross_chars:
        if c in s:
            print('CHAR', f, c, s.count(c))

# SVG: a vertical segment and a horizontal segment that intersect (plus shape)
pat_pair = re.compile(r'M([\d.]+) ([\d.]+)v([\d.]+)M([\d.]+) ([\d.]+)h([\d.]+)')
pat_pair2 = re.compile(r'M([\d.]+) ([\d.]+)h([\d.]+)M([\d.]+) ([\d.]+)v([\d.]+)')
for f in files:
    s = io.open(f, encoding='utf-8', errors='ignore').read()
    for m in pat_pair.finditer(s):
        print('PAIR-vh', f, m.group(0))
    for m in pat_pair2.finditer(s):
        print('PAIR-hv', f, m.group(0))

# أي حرف زائد ظاهر في نص الواجهة
for f in files:
    s = io.open(f, encoding='utf-8', errors='ignore').read()
    for m in re.finditer(r'>\s*\+\s*<', s):
        print('GLYPH-PLUS', f, s[max(0, m.start() - 60):m.start() + 20].replace('\n', ' '))
