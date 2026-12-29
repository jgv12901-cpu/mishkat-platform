// ===== الشرح المرئي: مشاهد متحركة على شاشة الدرس مع الشرح المسموع =====
function watchCards(l) {
  const cards = [{ k: "title", h: l.title, b: l.intro || "", bullets: [] }];
  (l.sections || []).forEach((sec) => {
    cards.push({
      k: "scene",
      h: sec.heading || "",
      b: sec.body || "",
      bullets: (sec.examples || []).map((ex) => ({ t: ex.text || "", n: ex.note || "" }))
    });
  });
  if (l.tip) cards.push({ k: "tip", h: "خلاصة الدرس", b: l.tip, bullets: [] });
  return cards;
}

async function watchPage(id) {
  const data = await api("/lessons");
  const l = (data.lessons || []).find((x) => x.id === id);
  if (!l) { app.innerHTML = `<div class="err">الدرس غير موجود.</div>`; return; }
  const cards = watchCards(l);
  const weight = cards.map((c) => Math.max(60, (c.h + " " + c.b + " " + c.bullets.map((b) => b.t + b.n).join(" ")).length));
  const total = weight.reduce((a, b) => a + b, 0);
  const cum = [];
  let acc = 0;
  for (const w of weight) { cum.push(acc / total); acc += w; }

  app.innerHTML = `
    <a class="small" href="#/lesson/${esc(id)}">← الدرس</a>
    <section class="watch">
      <div class="watch-stage" id="wStage">
        <div class="watch-brand"><img src="/logo.jpg" alt="شعار مشكاة" /><span>مشكاة</span></div>
        <div class="watch-scene" id="wScene"></div>
        <div class="watch-caption" id="wCap"></div>
        <div class="watch-dots" id="wDots">${cards.map((_, i) => `<i data-i="${i}"></i>`).join("")}</div>
        <button class="watch-big" id="wBig" type="button" aria-label="ابدأ الشرح المرئي">${ico("play")}<span>ابدأ الشرح المرئي</span></button>
      </div>
      <div class="watch-bar">
        <button class="wbtn" id="wPrev" type="button" aria-label="المشهد السابق">‹</button>
        <button class="wbtn main" id="wPlay" type="button" aria-label="تشغيل">${ico("play")}</button>
        <button class="wbtn" id="wNext" type="button" aria-label="المشهد التالي">›</button>
        <span class="wtime" id="wTime">٠:٠٠ / ٠:٠٠</span>
        <span class="wprog"><i id="wProg"></i></span>
      </div>
    </section>
    <div class="card" style="margin-top:12px">
      <div class="meta">شرح مرئي بسيط: مشاهد متحركة مع الشرح المسموع، يعمل على الجوال ويستهلك بيانات قليلة لأنه نص وصوت لا فيديو.</div>
    </div>`;

  const sceneEl = document.getElementById("wScene");
  const capEl = document.getElementById("wCap");
  const dots = [...document.querySelectorAll("#wDots i")];
  const big = document.getElementById("wBig");
  const playBtn = document.getElementById("wPlay");
  const timeEl = document.getElementById("wTime");
  const prog = document.getElementById("wProg");
  const audio = QP.openLesson(id, l.title);
  const mmss = (v) => { v = Math.max(0, Math.floor(v || 0)); return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); };

  const sentences = (c) => String(c.b || "").split(/(?<=[.!؟؛])\s+/).filter(Boolean);
  let cur = -1;
  const paint = (i) => {
    if (i === cur) return;
    cur = i;
    const c = cards[i] || cards[0];
    const parts = sentences(c);
    sceneEl.innerHTML = `
      <div class="ws-in">
        <span class="ws-k">${c.k === "tip" ? "خلاصة" : c.k === "title" ? "الدرس" : "مشهد " + (i)}</span>
        <h2>${esc(c.h)}</h2>
        ${parts.length ? `<p>${esc(parts[0])}</p>` : ""}
        ${c.bullets && c.bullets.length ? `<ul>${c.bullets.map((b, n) => `<li style="animation-delay:${0.15 * (n + 1)}s"><b>${esc(b.t)}</b>${b.n ? `<span>${esc(b.n)}</span>` : ""}</li>`).join("")}</ul>` : ""}
      </div>`;
    capEl.textContent = parts.slice(1).join(" ") || "";
    dots.forEach((d, n) => d.classList.toggle("on", n <= i));
  };
  const idxAt = (t) => {
    const dur = audio.duration || 0;
    if (!dur) return 0;
    const p = t / dur;
    let i = 0;
    while (i + 1 < cum.length && p >= cum[i + 1]) i++;
    return i;
  };
  const sync = () => {
    const dur = audio.duration || 0;
    timeEl.textContent = mmss(audio.currentTime) + " / " + mmss(dur);
    prog.style.width = dur ? Math.min(100, (audio.currentTime / dur) * 100) + "%" : "0%";
    paint(idxAt(audio.currentTime));
    playBtn.innerHTML = audio.paused ? ico("play") : ico("pause");
  };
  const start = () => {
    big.classList.add("gone");
    const pr = audio.play();
    if (pr && pr.catch) pr.catch(() => {});
    sync();
  };
  big.addEventListener("click", start);
  playBtn.addEventListener("click", () => { if (audio.paused) start(); else { audio.pause(); sync(); } });
  document.getElementById("wNext").addEventListener("click", () => {
    if (cur + 1 < cards.length) { const d = audio.duration || 0; if (d) audio.currentTime = cum[cur + 1] * d; paint(cur + 1); }
  });
  document.getElementById("wPrev").addEventListener("click", () => {
    if (cur > 0) { const d = audio.duration || 0; if (d) audio.currentTime = cum[cur - 1] * d; paint(cur - 1); }
  });
  ["timeupdate", "play", "pause", "loadedmetadata", "ended"].forEach((ev) => audio.addEventListener(ev, sync));
  paint(0);
  sync();
  if (!audio.paused) big.classList.add("gone");
}

