import fs from 'node:fs';

const m = await import('/tmp/verify.mjs');
const oldL = JSON.parse(fs.readFileSync('/tmp/content-lessons.json', 'utf8'));
const oldQ = JSON.parse(fs.readFileSync('/tmp/content-quizzes.json', 'utf8'));
console.log('new lessons', m.LESSONS.length, 'old', oldL.length);
console.log('new quizzes', m.QUIZZES.length, 'old', oldQ.length);
const byId = (a) => new Map(a.map((x) => [x.id, x]));
const nl = byId(m.LESSONS), ol = byId(oldL), nq = byId(m.QUIZZES), oq = byId(oldQ);
let bad = 0;
for (const [id, l] of ol) {
  const n = nl.get(id);
  if (!n || JSON.stringify(n) !== JSON.stringify(l)) { bad++; if (bad < 5) console.log('lesson diff', id); }
}
for (const [id, q] of oq) {
  const n = nq.get(id);
  if (!n || JSON.stringify(n) !== JSON.stringify(q)) { bad++; if (bad < 9) console.log('quiz diff', id); }
}
console.log('mismatches', bad);
const q = m.QUIZZES.find((x) => x.id === 'c4-math-fractions-q');
console.log('lesson bank c4-math-fractions-q questions:', q && q.questions.length, q && q.title);
const q2 = m.QUIZZES.find((x) => x.id === 'c4-math-fractions-q2');
console.log('renamed bank questions:', q2 && q2.questions.length);
console.log('sample lesson title:', m.LESSONS[0].id, m.LESSONS[0].title);
