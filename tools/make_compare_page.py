import io, urllib.parse, json

# نُعيد بناء الأيقونات القديمة والجديدة من الكود لصورة مقارنة قبل/بعد
html = '''<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>
body{background:#FAF7F1;font-family:Tahoma,sans-serif;margin:0;padding:24px}
.row{display:flex;gap:28px;align-items:center;justify-content:center;flex-wrap:wrap}
.cell{background:#fff;border:1px solid #E6DCC6;border-radius:18px;padding:16px;text-align:center;min-width:190px}
.cell h3{font-size:15px;margin:0 0 8px;color:#8A6D1F}
.cell svg{width:120px;height:120px}
.small svg{width:64px;height:64px}
.tag{font-size:12px;color:#7A6F5C;margin-top:6px}
</style></head><body>
<div class="row">
  <div class="cell"><h3>قبل — أيقونة القرآن</h3>
    <svg viewBox="0 0 24 24" fill="none" stroke="#C9A227" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.2 5.2 7.8 4.6 5 4.6v12.2c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.6c-2.8 0-5.2.6-7 1.9Z"/><path d="M12 6.5v12.2"/><path d="M12 2.2v1.6M10.4 3h3.2"/></svg>
    <div class="tag">فيها علامة فوق الكتاب</div></div>
  <div class="cell"><h3>بعد — أيقونة القرآن</h3>
    <svg viewBox="0 0 24 24" fill="none" stroke="#C9A227" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.2 5.2 7.8 4.6 5 4.6v12.2c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.6c-2.8 0-5.2.6-7 1.9Z"/><path d="M12 6.5v12.2"/><path d="M7.4 8h2.4M7.4 10.4h2.4M14.2 8h2.4M14.2 10.4h2.4"/></svg>
    <div class="tag">كتاب مفتوح بخطوط ذهبية فقط</div></div>
</div>
<div class="row" style="margin-top:26px">
  <div class="cell"><h3>قبل — التربية الإسلامية</h3>
    <svg viewBox="0 0 120 120"><path d="M60 16l34 12v28c0 22-15 36-34 44-19-8-34-22-34-44V28z" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M60 44v22M49 55h22" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="76" r="4" fill="#C9A227"/></svg>
    <div class="tag">علامة زائد داخل الدرع</div></div>
  <div class="cell"><h3>بعد — التربية الإسلامية</h3>
    <svg viewBox="0 0 120 120"><path d="M60 16l34 12v28c0 22-15 36-34 44-19-8-34-22-34-44V28z" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M69 45a15 15 0 1 0 0 26 12 12 0 1 1 0-26z" fill="#8A6D1F"/><circle cx="60" cy="76" r="4" fill="#C9A227"/></svg>
    <div class="tag">هلال ذهبي</div></div>
  <div class="cell"><h3>قبل — الرياضيات</h3>
    <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M42 44l16 16M58 44L42 60" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/><path d="M66 46h20M66 58h20M76 40v24" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/></svg>
    <div class="tag">خط رأسي يقطع خطين</div></div>
  <div class="cell"><h3>بعد — الرياضيات</h3>
    <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M42 44l16 16M58 44L42 60" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/><path d="M66 47h20M66 59h20" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/></svg>
    <div class="tag">علامة يساوي فقط</div></div>
</div>
</body></html>'''

url = 'data:text/html;charset=utf-8,' + urllib.parse.quote(html)
io.open('/tmp/compare_url.txt', 'w').write(url)
print(len(url))
