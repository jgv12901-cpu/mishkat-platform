# -*- coding: utf-8 -*-
"""Progressive reader for big library texts (avoids freezing the phone on multi-MB books)."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()

old = '''    <article class="card ft-reader">${paras.map((t) => `<p>${esc(t)}</p>`).join("")}</article>`;
}'''
new = '''    <article class="card ft-reader" id="ftReader"></article>
    <div style="display:flex;gap:10px;justify-content:center;margin:14px 0">
      <button class="btn" id="ftMore" type="button" hidden>اعرض المزيد</button>
    </div>
    <p class="small" id="ftCount" style="text-align:center"></p>`;
  const reader = document.getElementById("ftReader");
  const more = document.getElementById("ftMore");
  const counter = document.getElementById("ftCount");
  const STEP = 200;
  let shown = 0;
  function renderChunk() {
    const slice = paras.slice(shown, shown + STEP);
    if (!slice.length) { if (more) more.hidden = true; return; }
    reader.insertAdjacentHTML("beforeend", slice.map((t) => `<p>${esc(t)}</p>`).join(""));
    shown += slice.length;
    if (counter) counter.textContent = "ظهر " + shown + " من " + paras.length + " مقطعًا";
    if (more) more.hidden = shown >= paras.length;
  }
  renderChunk();
  if (more) more.addEventListener("click", renderChunk);
}'''
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('progressive reader added')

h = open('public/index.html', encoding='utf-8').read().replace('app.js?v=214', 'app.js?v=215')
open('public/index.html', 'w', encoding='utf-8').write(h)
print('bumped')
