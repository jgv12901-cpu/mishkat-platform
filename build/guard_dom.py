import re

for p in ("public/app.js", "public/students.js"):
    s = open(p, encoding="utf-8").read()
    pat = re.compile(r'document\.getElementById\("([A-Za-z0-9_-]+)"\)\.innerHTML =')
    s2, n = pat.subn(lambda m: '(document.getElementById("%s") || {}).innerHTML =' % m.group(1), s)
    open(p, "w", encoding="utf-8").write(s2)
    print(p, "guarded", n)
