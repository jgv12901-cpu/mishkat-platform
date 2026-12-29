p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# lessons: always show term tabs (remove the "hide when nothing tagged" early return)
start = s.index('  if (!term && !(count("1") + count("2"))) {')
end = s.index('  if (!term) {', start)
s = s[:start] + s[end:]

# quizzes: same for subject page
q_start = s.index('  const tagged = count("1") + count("2");')
q_end = s.index('  const terms = ["1", "2"].concat(count("0") ? ["0"] : []);', q_start)
s = s[:q_start] + s[q_end:]

open(p, 'w', encoding='utf-8').write(s)
print('ok')
