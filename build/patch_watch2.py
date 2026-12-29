import io

p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# 1) MINIWATCH module
mw = open('build/miniwatch.js', encoding='utf-8').read()
anchor = '// رسومات متحركة مرتبطة بموضوع الدرس'
assert anchor in s and 'const MINIWATCH' not in s
s = s.replace(anchor, mw + "\n" + anchor, 1)

# 2) short cards
i0 = s.index('function watchCards(l) {')
i1 = s.index('async function watchPage(id) {')
newcards = '''function watchCards(l) {
  const clean = (t) => String(t || "").replace(/\\s+/g, " ").trim();
  const cut = (t) => {
    const out = [];
    clean(t).split(/(?<=[.!؟؛:])\\s+/).forEach((part) => {
      if (part.length <= 95) { if (part) out.push(part); return; }
      let buf = "";
      part.split(/(?<=،)\\s+/).forEach((piece) => {
        if ((buf + " " + piece).trim().length <= 95) buf = (buf + " " + piece).trim();
        else { if (buf) out.push(buf); buf = piece; }
      });
      if (buf) out.push(buf);
    });
    return out;
  };
  const cards = [];
  const introBits = cut(l.intro);
  cards.push({ k: "title", h: l.title, b: introBits[0] || "", bullets: [] });
  introBits.slice(1).forEach((t) => cards.push({ k: "scene", h: l.title, b: t, bullets: [] }));
  (l.sections || []).forEach((sec) => {
    cards.push({ k: "head", h: sec.heading || "", b: "", bullets: [] });
    cut(sec.body).forEach((t) => cards.push({ k: "scene", h: sec.heading || "", b: t, bullets: [] }));
    (sec.examples || []).slice(0, 3).forEach((ex) => cards.push({ k: "ex", h: sec.heading || "", b: "", bullets: [{ t: ex.text || "", n: ex.note || "" }] }));
  });
  if (l.tip) cut(l.tip).forEach((t, i) => cards.push({ k: "tip", h: i === 0 ? "خلاصة الدرس" : "", b: t, bullets: [] }));
  return cards;
}

'''
s = s[:i0] + newcards + s[i1:]

# 3) paint render
old_paint = '''    sceneEl.innerHTML = `
      <div class="ws-art" aria-hidden="true">${watchArt(l, i)}</div>
      <div class="ws-in">
        <span class="ws-k">${c.k === "tip" ? "خلاصة" : c.k === "title" ? "الدرس" : "مشهد " + (i)}</span>
        <h2>${esc(c.h)}</h2>
        ${parts.length ? `<p>${esc(parts[0])}</p>` : ""}
        ${c.bullets && c.bullets.length ? `<ul>${c.bullets.map((b, n) => `<li style="animation-delay:${0.15 * (n + 1)}s"><b>${esc(b.t)}</b>${b.n ? `<span>${esc(b.n)}</span>` : ""}</li>`).join("")}</ul>` : ""}
      </div>`;
    capEl.textContent = parts.slice(1).join(" ") || "";'''
new_paint = '''    sceneEl.innerHTML = `
      <div class="ws-art" aria-hidden="true">${watchArt(l, i)}</div>
      <div class="ws-in">
        <span class="ws-k">${c.k === "tip" ? "خلاصة" : c.k === "title" ? "الدرس" : "مشهد " + (i + 1)}</span>
        ${c.k === "head" ? `<h2 class="ws-big">${esc(c.h)}</h2>` : `<h2>${esc(c.h)}</h2>`}
        ${c.b ? `<p class="${c.b.length > 70 ? "" : "ws-line"}">${esc(c.b)}</p>` : ""}
        ${c.bullets && c.bullets.length ? `<ul>${c.bullets.map((b, n) => `<li style="animation-delay:${0.12 * (n + 1)}s"><b>${esc(b.t)}</b>${b.n ? `<span>${esc(b.n)}</span>` : ""}</li>`).join("")}</ul>` : ""}
      </div>`;
    capEl.textContent = "";'''
assert old_paint in s
s = s.replace(old_paint, new_paint, 1)

# 4) expose __WATCH
old5 = '  const idxAt = (t) => {'
new5 = '  window.__WATCH = { id, cards, cum, artAt: (i) => watchArt(l, i), scene: () => cur };\n  const idxAt = (t) => {'
assert old5 in s
s = s.replace(old5, new5, 1)

# 5) route sync
old6 = '    try { AUDIO_BUBBLE.sync(); } catch (e) {}'
new6 = '    try { AUDIO_BUBBLE.sync(); } catch (e) {}\n    try { MINIWATCH.sync(); } catch (e) {}'
assert old6 in s
s = s.replace(old6, new6, 1)

open(p, 'w', encoding='utf-8').write(s)
print('patched ok')
