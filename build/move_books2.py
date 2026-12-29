p = 'public/app.js'
s = open(p, encoding='utf-8').read()

old = '''    <div class="subj-grid">${cards}</div>
    <div class="section-title"><h2>كتب الصف</h2><span class="small">المقررات الرسمية</span></div>
    <div class="grid">
      <a class="sec-tile note-tile" href="#/textbooks/${esc(gid)}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>كتب الوزارة</strong>
        <small>كتاب كل مادة في ${esc(g.name)} للفصلين</small>
      </a>
    </div>`;'''
new = '''    <div class="grid">
      <a class="sec-tile note-tile" href="#/textbooks/${esc(gid)}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>كتب الصف</strong>
        <small>كتاب كل مادة للفصلين من بوابة عين</small>
      </a>
    </div>
    <div class="subj-grid">${cards}</div>`;'''
assert old in s, 'grade block missing'
s = s.replace(old, new, 1)

old_lib = '<small>نصوص كلاسيكية في الملك العام وروابط رسمية لكتب المناهج</small>'
new_lib = '<small>نصوص كلاسيكية في الملك العام، تُقرأ داخل المنصة</small>'
assert old_lib in s, 'library text missing'
s = s.replace(old_lib, new_lib, 1)

open(p, 'w', encoding='utf-8').write(s)
print('ok')
