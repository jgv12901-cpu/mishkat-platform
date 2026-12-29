p = 'public/app.js'
s = open(p, encoding='utf-8').read()
old = '''    <div class="section-title"><h2>كتب الصف</h2><span class="small">المقررات الرسمية</span></div>
    <div class="tile-row">
      <a class="sec-tile" href="#/textbooks/${esc(gid)}"><span class="sec-icon">${ico("book")}</span><strong>كتب الوزارة</strong><small>كتاب كل مادة في ${esc(g.name)} للفصلين، من بوابة عين الرسمية</small></a>
    </div>`;'''
new = '''    <div class="section-title"><h2>كتب الصف</h2><span class="small">المقررات الرسمية</span></div>
    <div class="grid">
      <a class="sec-tile note-tile" href="#/textbooks/${esc(gid)}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>كتب الوزارة</strong>
        <small>كتاب كل مادة في ${esc(g.name)} للفصلين</small>
      </a>
    </div>`;'''
assert old in s, 'anchor missing'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
