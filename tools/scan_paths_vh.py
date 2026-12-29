import io, os, re

files = []
for root, dirs, names in os.walk('public'):
    for n in names:
        if n.endswith(('.js', '.css', '.html')):
            files.append(os.path.join(root, n))

# أي path فيه أوامر رأسية وأفقية مع بعض (احتمال شكل زائد/صليب)
pat = re.compile(r'<path d="([^"]+)"')
seen = set()
for f in files:
    s = io.open(f, encoding='utf-8', errors='ignore').read()
    for m in pat.finditer(s):
        d = m.group(1)
        if re.search(r'v[\d.]', d) and re.search(r'h[\d.]', d):
            key = (f, d)
            if key in seen:
                continue
            seen.add(key)
            ctx = s[max(0, m.start() - 90):m.start()].replace('\n', ' ')
            print(f, '|', d[:110], '| ctx:', ctx[-70:])
