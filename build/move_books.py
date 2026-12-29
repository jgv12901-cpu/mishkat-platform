p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# 1) move the grade books tile above subjects
block = '''    <div class="section-title"><h2>كتب الصف</h2><span class="small">المقررات الرسمية</span></div>
    <div class="grid">
      <a class="sec-tile note-tile" href="#/textbooks/${esc(gid)}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>كتب الوزارة</strong>
        <small>كتاب كل مادة في ${esc(g.name)} للفصلين</small>
      </a>
    </div>`;'''
assert block in s
s = s.replace(block, '`;', 1)

old_head = '''    <h1>${esc(g.name)}</h1>
    <p class="small">${arDigits(g.subjects.length)} مواد — اختر المادة التي تريد دراستها.</p>
    <div class="subj-grid">${cards}</div>`;'''
new_head = '''    <h1>${esc(g.name)}</h1>
    <p class="small">${arDigits(g.subjects.length)} مواد — اختر المادة التي تريد دراستها.</p>
    <div class="grid">
      <a class="sec-tile note-tile" href="#/textbooks/${esc(gid)}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>كتب الصف</strong>
        <small>كتاب كل مادة للفصلين من بوابة عين</small>
      </a>
    </div>
    <div class="subj-grid">${cards}</div>`;'''
assert old_head in s
s = s.replace(old_head, new_head, 1)

# 2) library: كتب خارجية description without curriculum links
old_lib = '<small>نصوص كلاسيكية في الملك العام وروابط رسمية لكتب المناهج</small>'
new_lib = '<small>نصوص كلاسيكية في الملك العام، تُقرأ داخل المنصة</small>'
assert old_lib in s
s = s.replace(old_lib, new_lib, 1)

open(p, 'w', encoding='utf-8').write(s)
print('ok')
