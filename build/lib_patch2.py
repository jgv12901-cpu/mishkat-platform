# -*- coding: utf-8 -*-
import io
p = "public/app.js"
s = io.open(p, encoding="utf-8").read()
old = '''    <div class="card" style="padding:8px"><iframe src="${esc(b.url)}" style="width:100%;height:72vh;border:0;border-radius:12px" title="${esc(b.title)}"></iframe></div>`;'''
new = '''    ${innerWidth >= 820 ? `<div class="card" style="padding:8px"><iframe src="${esc(b.url)}" style="width:100%;height:72vh;border:0;border-radius:12px" title="${esc(b.title)}"></iframe></div>` : `<p class="small">الكتاب يُقرأ داخل المنصة على الشاشات الكبيرة، وعلى الجوال استخدم زر «اقرأ الكتاب» أو حمّله.</p>`}`;'''
assert old in s
s = s.replace(old, new, 1)
io.open(p, "w", encoding="utf-8").write(s)

p = "public/index.html"
s = io.open(p, encoding="utf-8").read().replace('/app.js?v=135', '/app.js?v=136')
io.open(p, "w", encoding="utf-8").write(s)
p = "public/sw.js"
s = io.open(p, encoding="utf-8").read().replace('mishkat-v66', 'mishkat-v67')
io.open(p, "w", encoding="utf-8").write(s)
print("ok")
