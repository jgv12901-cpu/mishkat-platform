p = 'public/app.js'
s = open(p, encoding='utf-8').read()

old = '''    ${pgHero("كتب " + subject.name + " — " + grade.name, "اختر الفصل الدراسي، وسيُفتح كتاب الوزارة من بوابة عين الرسمية.", "book")}
    <div class="grid">
      ${["1", "2"].map((t) => `
        <a class="sec-tile note-tile" href="${TB_PORTAL}" target="_blank" rel="noopener">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${TERM_NAME[t]}</strong>
          <small>كتاب ${esc(subject.name)}</small>
        </a>`).join("")}
    </div>'''
new = '''    ${pgHero("كتب " + subject.name + " — " + grade.name, "كتاب الوزارة يُفتح من بوابة عين الرسمية بعد تسجيل الدخول بحساب مدرستي.", "book")}
    <div class="grid">
      <a class="sec-tile note-tile" href="${TB_PORTAL}" target="_blank" rel="noopener">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>افتح بوابة عين</strong>
        <small>كتاب ${esc(subject.name)} للفصلين</small>
      </a>
    </div>'''
assert old in s, 'textbooks subject page'
s = s.replace(old, new, 1)

open(p, 'w', encoding='utf-8').write(s)
print('textbook card unified')
