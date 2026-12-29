# -*- coding: utf-8 -*-
import io

# ---------- app.js: مسار + بلاطة في الألعاب والرئيسية ----------
p = "public/app.js"
s = io.open(p, encoding="utf-8").read()

old = '    if (parts[0] === "index") return indexPage();'
new = '''    if (parts[0] === "index") return indexPage();
    if (parts[0] === "fortress" || parts[0] === "game") {
      if (window.MK_ROUTES && window.MK_ROUTES.fortress) { window.MK_ROUTES.fortress(); return; }
    }'''
assert old in s
s = s.replace(old, new, 1)

old2 = '''      <a class="sec-tile" href="#/notes"><span class="sec-icon">${ico("book")}</span><strong>المذكرات</strong>'''
assert old2 in s
tile = '''      <a class="sec-tile" href="#/fortress"><span class="sec-icon">${ico("star")}</span><strong>قاعدة مشكاة</strong><small>لعبة استراتيجية: ابنِ قاعدتك وجهّز وحداتك وهاجم القواعد المنافسة</small></a>
'''
s = s.replace(old2, tile + old2, 1)
io.open(p, "w", encoding="utf-8").write(s)

# ---------- index.html: سكربت اللعبة ----------
p = "public/index.html"
s = io.open(p, encoding="utf-8").read()
if "/fortress.js" not in s:
    s = s.replace('<script src="/snow.js?v=2"></script>',
                  '<script src="/snow.js?v=2"></script>\n<script src="/fortress.js?v=1"></script>')
s = s.replace('/app.js?v=136', '/app.js?v=137')
io.open(p, "w", encoding="utf-8").write(s)

# ---------- CSS ----------
p = "public/style.css"
s = io.open(p, encoding="utf-8").read()
s += """
/* قاعدة مشكاة */
.ft-bar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 12px}
.ft-res{flex:1 1 auto;text-align:center;padding:9px 10px;border-radius:12px;background:#1c1710;border:1px solid rgba(201,162,39,.45);color:#F3E3B4;font-size:14px;font-weight:700}
.ft-tabs{display:flex;gap:6px;margin:0 0 12px;overflow:auto}
.ft-tabs button{flex:1 0 auto;padding:10px 12px;border-radius:12px;border:1px solid #E6DCC6;background:#fffdf6;color:#6f6555;font-family:inherit;font-size:14px;font-weight:800}
.ft-tabs button.on{background:linear-gradient(180deg,#FCF4DE,#F1E1B8);border-color:#D9C187;color:#7A5A16}
.ft-card{background:#fffdf6;border:1px solid #E6DCC6;border-radius:18px;padding:12px;margin-bottom:12px}
.ft-card-h{font-weight:800;color:#7A5A16;margin-bottom:8px}
.ft-bld{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px dashed #EDE4D2}
.ft-bld:last-child{border-bottom:0}
.ft-bld-t{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}
.ft-bld-t b{font-size:15px}
.ft-bld-t small{color:#8b8070;font-size:12.5px}
.ft-btn{padding:8px 14px;border-radius:12px;border:1px solid #C9A227;background:linear-gradient(180deg,#FCF4DE,#F1E1B8);color:#7A5A16;font-family:inherit;font-weight:800;font-size:13px}
.ft-btn.off{opacity:.5}
.ft-max{font-size:12px;color:#2f7d3a;font-weight:800}
.ft-unit{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px dashed #EDE4D2}
.ft-unit-r{display:flex;align-items:center;gap:8px}
.ft-have{font-weight:800;color:#7A5A16;background:#FCF4DE;border:1px solid #E2CD96;border-radius:999px;padding:3px 10px;font-size:13px}
.ft-battle{position:relative;border-radius:18px;overflow:hidden;border:1px solid rgba(201,162,39,.4);margin-bottom:10px}
.ft-battle canvas{display:block;width:100%;height:auto;touch-action:none}
.ft-hud{position:absolute;top:8px;right:10px;left:10px;display:flex;justify-content:space-between;color:#F3E3B4;font-weight:800;font-size:14px;pointer-events:none}
"""
io.open(p, "w", encoding="utf-8").write(s)

# ---------- sw ----------
p = "public/sw.js"
s = io.open(p, encoding="utf-8").read().replace('mishkat-v67', 'mishkat-v68')
io.open(p, "w", encoding="utf-8").write(s)
print("ok")
