// ===== اقرأ لي: قراءة صوتية للنص بصوت المتصفح لما مفيش ملف صوت مسجّل =====
const TTS = (() => {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  let btn = null, bar = null, playing = false, paused = false, queue = [], qi = 0, utt = null;
  function voice() {
    try {
      const vs = window.speechSynthesis.getVoices() || [];
      return vs.find((v) => /^ar/i.test(v.lang || "")) || vs.find((v) => /arab/i.test(v.name || "")) || null;
    } catch (e) { return null; }
  }
  function chunk(text) {
    const out = [];
    String(text || "").split(/(?<=[.!؟؛:،])\s+/).forEach((part) => {
      let buf = "";
      part.split(/\s+/).forEach((w) => {
        if ((buf + " " + w).trim().length <= 180) buf = (buf + " " + w).trim();
        else { if (buf) out.push(buf); buf = w; }
      });
      if (buf) out.push(buf);
    });
    return out.filter((x) => x.length > 1);
  }
  function pageText() {
    const app = document.getElementById("app");
    if (!app) return "";
    const clone = app.cloneNode(true);
    clone.querySelectorAll("button,.btn,.cta,nav,script,style,.q-timer,.path-chip").forEach((e) => e.remove());
    return (clone.innerText || "").replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim().slice(0, 12000);
  }
  function next() {
    if (qi >= queue.length) { stop(); return; }
    utt = new SpeechSynthesisUtterance(queue[qi++]);
    utt.lang = "ar-SA";
    const v = voice();
    if (v) utt.voice = v;
    utt.rate = 0.98;
    utt.pitch = 1;
    utt.onend = () => { if (playing && !paused) next(); };
    utt.onerror = () => { stop(); };
    try { window.speechSynthesis.speak(utt); } catch (e) { stop(); }
  }
  function paint() {
    if (!btn) return;
    btn.textContent = playing ? (paused ? "استئناف القراءة" : "إيقاف القراءة") : "اقرأ لي";
    btn.classList.toggle("on", playing && !paused);
  }
  function start() {
    if (!supported) return;
    const text = pageText();
    if (text.length < 40) return;
    queue = chunk(text);
    qi = 0; playing = true; paused = false;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    next();
    paint();
  }
  function stop() {
    playing = false; paused = false; queue = []; qi = 0;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    paint();
  }
  function toggle() {
    if (!supported) return;
    if (!playing) { start(); return; }
    if (paused) { paused = false; try { window.speechSynthesis.resume(); } catch (e) {} paint(); return; }
    paused = true;
    try { window.speechSynthesis.pause(); } catch (e) {}
    paint();
  }
  function mount() {
    if (!supported) return;
    const hash = location.hash || "#/";
    const skip = hash === "#/" || hash === "" || hash === "#";
    const hasMp3 = !!document.getElementById("playLessonAudio");
    if (skip || hasMp3) { if (bar) bar.remove(); bar = null; btn = null; stop(); return; }
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "tts-bar";
      bar.setAttribute("dir", "rtl");
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tts-btn";
      btn.id = "ttsBtn";
      btn.textContent = "اقرأ لي";
      btn.addEventListener("click", toggle);
      bar.appendChild(btn);
      document.body.appendChild(bar);
    }
    paint();
  }
  function init() {
    if (!supported) return;
    try { window.speechSynthesis.onvoiceschanged = () => {}; } catch (e) {}
    window.addEventListener("hashchange", () => { stop(); setTimeout(mount, 400); });
    setTimeout(mount, 700);
  }
  return { init, mount, stop, toggle };
})();
try { TTS.init(); } catch (e) {}
