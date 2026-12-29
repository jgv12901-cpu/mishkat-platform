# -*- coding: utf-8 -*-
import io
p = "src/extras/zbooks.js"
s = io.open(p, encoding="utf-8").read()
old = '''    url: "/api/library/pdf/" + row.n,
    dl: "/api/library/pdf/" + row.n + "?dl=1",'''
new = '''    url: "/books/" + row.n + ".pdf",
    dl: "/books/" + row.n + ".pdf",'''
assert old in s
s = s.replace(old, new, 1)
io.open(p, "w", encoding="utf-8").write(s)

p = ".gitignore"
s = io.open(p, encoding="utf-8").read()
if "public/books/" not in s:
    s += "public/books/\n"
io.open(p, "w", encoding="utf-8").write(s)
print("ok")
