const app = document.getElementById("app");
(() => {
  let t = null;
  try {
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => fitSvgs(app), 120); })
      .observe(app, { childList: true, subtree: true });
  } catch (e) {}
})();
const nav = document.getElementById("nav");
let ME = null;
let CATALOG = null;

const API_CACHE = new Map();
const API_CACHEABLE = /^\/(catalog|quizzes)$/;
const API_TTL = 10 * 60 * 1000;
function apiCacheGet(key) {
  const mem = API_CACHE.get(key);
  if (mem && Date.now() - mem.t < API_TTL) return mem.v;
  try {
    const raw = sessionStorage.getItem("mkapi" + key);
    if (raw) {
      const o = JSON.parse(raw);
      if (o && Date.now() - o.t < API_TTL) { API_CACHE.set(key, o); return o.v; }
    }
  } catch (e) {}
  return null;
}
function apiCacheSet(key, v) {
  const o = { t: Date.now(), v: v };
  API_CACHE.set(key, o);
  try { sessionStorage.setItem("mkapi" + key, JSON.stringify(o)); } catch (e) {}
}
async function api(path, opts = {}) {
  const isGet = !opts.method || opts.method === "GET";
  if (isGet && API_CACHEABLE.test(path)) {
    const hit = apiCacheGet(path);
    if (hit) return hit;
  }
  const res = await fetch("/api" + path, {
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    ...opts,
  });
  let data = {};
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) throw new Error(data.error || "تعذّر تنفيذ الطلب");
  if (isGet && API_CACHEABLE.test(path)) apiCacheSet(path, data);
  return data;
}


const ICONS = {
  home: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
  book: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/></svg>',
  quiz: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h4"/></svg>',
  bot: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M8.5 12.5h.01M15.5 12.5h.01M9.5 16h5"/></svg>',
  user: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.3-3.6 4-5.5 7.5-5.5s6.2 1.9 7.5 5.5"/></svg>',
  login: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3h4.5A2.5 2.5 0 0 1 21 5.5v13A2.5 2.5 0 0 1 18.5 21H14"/><path d="M10 8l4 4-4 4"/><path d="M14 12H3"/></svg>',
  chart: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="5" width="3" height="12"/></svg>',
  flag: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-1.6 3.4L16 11H5"/></svg>',
  send: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 3 10.5l7 3 3 7z"/><path d="M21 3 10.5 13.5"/></svg>',
  star: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>',
  check: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
  verbal: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H19v13H6.5A2.5 2.5 0 0 0 4 19.5z"/><path d="M8 8.5h7M8 12h5"/></svg>',
  calc: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg>',
  present: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8.5 20h7"/><path d="M11 8.2v4l3.4-2z"/></svg>',
  cap: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 2.5 9 12 14l9.5-5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/></svg>',
  palette: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-.9 2-1.9 0-1.6-1.6-1.7-1.6-3.2 0-1 .8-1.9 2-1.9H17a4 4 0 0 0 4-4c0-3.9-4-7-9-7Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.6" r="1"/><circle cx="16" cy="10" r="1"/></svg>',
  pad: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 8.5h9a4.5 4.5 0 0 1 4.4 3.6l.6 3.3a2.6 2.6 0 0 1-4.6 2.2L15 16H9l-1.9 1.6a2.6 2.6 0 0 1-4.6-2.2l.6-3.3A4.5 4.5 0 0 1 7.5 8.5Z"/><circle cx="8" cy="12.4" r="1.5"/><circle cx="15.4" cy="11.9" r=".9"/><circle cx="17.6" cy="13.7" r=".9"/></svg>',
  trophy: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.4 8.2l3.8 3.1L12 5l4.8 6.3 3.8-3.1-1.7 9.9H5.1Z"/><path d="M6.2 18.1h11.6"/></svg>',
  flask: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 3h5"/><path d="M10 3v5.2L5.6 17a3 3 0 0 0 2.7 4.3h7.4a3 3 0 0 0 2.7-4.3L14 8.2V3"/><path d="M7.2 14.5h9.6"/><circle cx="11" cy="17.6" r=".8"/><circle cx="13.8" cy="18.6" r=".7"/></svg>',
  sound: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12L7.5 14.5H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  quran: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10.2 5.2 7.8 4.6 5 4.6v12.2c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.6c-2.8 0-5.2.6-7 1.9Z"/><path d="M12 6.5v12.2"/><path d="M7.4 8h2.4M7.4 10.4h2.4M14.2 8h2.4M14.2 10.4h2.4"/></svg>',
  kids: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c3.3 0 5.5 2.4 5.5 5.2 0 2-1 3.2-2 4.3-.7.8-1 1.5-1 2.5h-5c0-1-.3-1.7-1-2.5-1-1.1-2-2.3-2-4.3C6.5 5.4 8.7 3 12 3Z"/><path d="M10 18h4"/><path d="M10.5 21h3"/></svg>',
  pause: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>',
  play: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M9.2 5.6c0-.9 1-1.4 1.7-.9l8.2 5.8c.7.5.7 1.5 0 2l-8.2 5.8c-.7.5-1.7 0-1.7-.9z"/></svg>',
  pen: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.2-4.2L16.6 4.4a2.2 2.2 0 0 1 3.1 3.1L8.2 18.8z"/><path d="M14.4 6.6l3 3"/></svg>',
  globe: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/></svg>',
  mosque: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 19.6v-5.4c0-2.7 2.7-3.9 7.2-6.9 4.5 3 7.2 4.2 7.2 6.9v5.4"/><path d="M3.2 19.6h17.6"/><path d="M10.4 19.6v-3.4a1.6 1.6 0 0 1 3.2 0v3.4"/><path d="M12 3.1a1.7 1.7 0 1 0 1.6 2.5A2 2 0 0 1 12 3.1Z"/></svg>',
  lang: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6.5h9M8 4.5v2M9.8 6.5c0 4.6-2.6 8.2-6.3 10"/><path d="M5.6 10.4c1.4 2.6 3.5 4.4 6.4 5.4"/><path d="M13 20l3.6-9 3.6 9"/><path d="M14.4 17h4.4"/></svg>',
  code: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12.5" rx="2.2"/><path d="M9 20.5h6M12 17v3.5"/><path d="M9.4 8.6 7 10.8l2.4 2.2M14.6 8.6 17 10.8l-2.4 2.2"/></svg>',
  note: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h7l5 5v13H6z"/><path d="M13 3v5h5"/><path d="M9 13.2h6M9 16.6h4"/></svg>',
  shelf: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.6h4.1v13H4zM9.4 5.6h4.1v13H9.4z"/><path d="m15.2 6.4 4 1.1-3.3 11.9-4-1.1"/></svg>',
  gear: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M19.2 13.6a7.7 7.7 0 0 0 0-3.2l1.9-1.3-1.9-3.3-2.2.9a7.6 7.6 0 0 0-2.8-1.6L13.8 2.5h-3.6l-.4 2.6a7.6 7.6 0 0 0-2.8 1.6l-2.2-.9L2.9 9.1l1.9 1.3a7.7 7.7 0 0 0 0 3.2l-1.9 1.3 1.9 3.3 2.2-.9a7.6 7.6 0 0 0 2.8 1.6l.4 2.6h3.6l.4-2.6a7.6 7.6 0 0 0 2.8-1.6l2.2.9 1.9-3.3z"/></svg>',
  dl: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v10"/><path d="m8.2 9.8 3.8 3.8 3.8-3.8"/><path d="M4.2 16.5v2.3A1.7 1.7 0 0 0 5.9 20.5h12.2a1.7 1.7 0 0 0 1.7-1.7v-2.3"/></svg>',
  mute: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12L7.5 14.5H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>'
};
const ico = (k) => ICONS[k] || "";

function fitSvgs(root) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll(".lfig svg, .qfig svg, .qsvg svg, .q-imgs svg").forEach((svg) => {
    try {
      const bb = svg.getBBox();
      const vb = svg.viewBox && svg.viewBox.baseVal;
      if (!vb || !vb.width || !bb || !bb.width) return;
      const pad = 6;
      const x = Math.min(vb.x, bb.x - pad);
      const y = Math.min(vb.y, bb.y - pad);
      const w = Math.max(vb.x + vb.width, bb.x + bb.width + pad) - x;
      const h = Math.max(vb.y + vb.height, bb.y + bb.height + pad) - y;
      if (x < vb.x - 0.5 || y < vb.y - 0.5 || w > vb.width + 0.5 || h > vb.height + 0.5) {
        svg.setAttribute("viewBox", [x, y, w, h].map((n) => Math.round(n * 10) / 10).join(" "));
        svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      }
    } catch (e) {}
  });
}
function mkSvg(raw) {
  let s = String(raw || "");
  s = s.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "");
  s = s.replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  s = s.replace(/(href|xlink:href)\s*=\s*("|')javascript:[^"']*\2/gi, "");
  return s;
}
const Sound = (() => {
  let ctx = null;
  let muted = localStorage.getItem("mk_muted") === "1";
  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function beep(freq, dur = 0.12, type = "sine", gain = 0.05, when = 0) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }
  return {
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      localStorage.setItem("mk_muted", muted ? "1" : "0");
      if (!muted) beep(880, 0.1, "sine", 0.05);
      return muted;
    },
    // دوسة ناعمة: نقرة خشبية دافئة منخفضة (بدون صفير)
    tap() {
      if (muted) return;
      const c = ac(); if (!c) return;
      const t0 = c.currentTime;
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = "triangle";
      o.frequency.setValueAtTime(430, t0);
      o.frequency.exponentialRampToValueAtTime(300, t0 + 0.07);
      f.type = "lowpass"; f.frequency.value = 1500; f.Q.value = 0.6;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.028, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      o.connect(f).connect(g).connect(c.destination);
      o.start(t0); o.stop(t0 + 0.14);
    },
    // اختيار: نفس النقرة بلمسة أنعم وأعمق
    select() { this.tap(); },
    // تنبيه/إرسال: نغمتان ناعمتان (دو-صول) مع صدى قصير
    send() {
      if (muted) return;
      const c = ac(); if (!c) return;
      const t0 = c.currentTime;
      const notes = [[784, 0], [1046.5, 0.085]];
      notes.forEach(([fr, at]) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(fr, t0 + at);
        g.gain.setValueAtTime(0.0001, t0 + at);
        g.gain.exponentialRampToValueAtTime(0.05, t0 + at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + 0.32);
        o.connect(g).connect(c.destination);
        o.start(t0 + at); o.stop(t0 + at + 0.36);
      });
    },
    // سحب/تحديث: هواء خفيف زي سحب الصفحة (ضجيج أبيض مفلتر بيتحرك)
    whoosh() {
      if (muted) return;
      const c = ac(); if (!c) return;
      const dur = 0.34, t0 = c.currentTime;
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const p = i / data.length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - p, 1.6) * 0.9;
      }
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.9;
      f.frequency.setValueAtTime(420, t0);
      f.frequency.exponentialRampToValueAtTime(2100, t0 + dur * 0.7);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f).connect(g).connect(c.destination);
      src.start(t0); src.stop(t0 + dur);
    },
    // نجاح: أربع نغمات صاعدة قصيرة
    chime() { [659, 784, 988, 1319].forEach((f, i) => beep(f, 0.18, "sine", 0.038, i * 0.085)); },
    finish(pct) {
      if (pct >= 80) { [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.16, "sine", 0.045, i * 0.11)); }
      else { beep(392, 0.16, "sine", 0.04); beep(311, 0.22, "sine", 0.035, 0.14); }
    }
  };
})();

function renderSoundButton() {
  const b = document.getElementById("soundToggle");
  if (!b) return;
  b.innerHTML = Sound.muted ? ICONS.mute : ICONS.sound;
  b.setAttribute("aria-pressed", String(!Sound.muted));
  b.title = Sound.muted ? "تشغيل صوت الأزرار" : "إسكات الصوت";
  b.setAttribute("aria-label", b.title);
}


const AR_D = ["\u0660","\u0661","\u0662","\u0663","\u0664","\u0665","\u0666","\u0667","\u0668","\u0669"];
const cBook = (n) => arCount(n, { one: "كتاب", two: "كتابان", few: "كتب", many: "كتابًا" });
const cBank = (n) => arCount(n, { one: "بنك", two: "بنكان", few: "بنوك", many: "بنكًا" });
const cLesson = (n) => arCount(n, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" });
const cQ = (n) => arCount(n, { one: "سؤال", two: "سؤالان", few: "أسئلة", many: "سؤالًا" });
const cBab = (n) => arCount(n, { one: "باب", two: "بابان", few: "أبواب", many: "بابًا" });
const cNote = (n) => arCount(n, { one: "مذكرة", two: "مذكرتان", few: "مذكرات", many: "مذكرة" });
const cTrain = (n) => arCount(n, { one: "تدريب", two: "تدريبان", few: "تدريبات", many: "تدريبًا" });
const cTopic = (n) => arCount(n, { one: "موضوع", two: "موضوعان", few: "موضوعات", many: "موضوعًا" });
const cHadith = (n) => arCount(n, { one: "حديث", two: "حديثان", few: "أحاديث", many: "حديثًا" });
const arNum = (n) => String(n).split("").map((d) => AR_D[+d] || d).join("");
function arCount(n, forms) {
  const c = Number(n) || 0;
  if (c === 1) return arNum(c) + " " + forms.one;
  if (c === 2) return forms.two;
  if (c >= 3 && c <= 10) return arNum(c) + " " + forms.few;
  return arNum(c) + " " + forms.many;
}

const BUILD_TAG = (() => {
  try {
    const tag = [...document.scripts].find((x) => /\/app\.js/.test(x.src || ""));
    const m = tag ? /v=(\d+)/.exec(tag.src) : null;
    return m ? m[1] : "";
  } catch (e) { return ""; }
})();

async function checkBuild() {
  try {
    const res = await fetch("/?nc=" + Date.now(), { cache: "reload" });
    const txt = await res.text();
    const m = /app\.js\?v=(\d+)/.exec(txt);
    if (m && BUILD_TAG && m[1] !== BUILD_TAG) {
      // مفيش إعادة تحميل والصوت شغال — بنستنى لحد ما يقف
      if (typeof mkAnyAudioPlaying === "function" && mkAnyAudioPlaying()) { setTimeout(checkBuild, 60000); return; }
      try { if (typeof Sound !== "undefined" && Sound.whoosh) Sound.whoosh(); } catch (e) {}
      setTimeout(() => {
        if (typeof mkAnyAudioPlaying === "function" && mkAnyAudioPlaying()) { setTimeout(checkBuild, 60000); return; }
        location.reload();
      }, 220);
    }
  } catch (e) {}
}

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ترويسة موحّدة بالهوية لكل صفحة: علامة مشكاة + العنوان + سطر توضيحي
function pgHero(title, sub, icon) {
  return `<section class="pg-hero">
    <div class="pg-hero-mark">${ico(icon || "book")}</div>
    <div class="pg-hero-t">
      <h1>${esc(title)}</h1>
      ${sub ? `<p>${esc(sub)}</p>` : ""}
    </div>
  </section>`;
}

function navItems() {
  const items = [
    ["#/", "الرئيسية", "home"],
    ["#/grades", "المواد والصفوف", "book"],
    ["#/quizzes", "التدريبات", "quiz"],
    ["#/games", "الألعاب", "pad"],
    ["#/wordle", "كلمة اليوم", "quiz"],
    ["#/library", "المكتبة", "book"],
    ["#/slides", "العروض", "present"],
  ];
  if (ME) items.push([ME.role === "teacher" ? "#/inbox" : "#/contact", ME.role === "teacher" ? "الرسائل" : "تواصل مع المعلم", "send"]);
  if (ME) items.push(["#/me", ME.role === "teacher" ? "لوحة المعلم" : "نتائجي", ME.role === "teacher" ? "chart" : "user"]);
  if (ME && ME.role === "teacher") items.push(["#/students", "طلابي", "user"]);
  if (ME && ME.role === "teacher") items.push(["#/registrations", "التسجيلات", "user"]);
  if (ME && ME.role !== "teacher") items.push(["#/progress", "تقدّمي", "chart"]);
  if (ME && ME.role !== "teacher") items.push(["#/leaderboard", "المتصدرون", "trophy"]);
  if (ME && ME.role !== "teacher") items.push(["#/hifz", "تحفيظ القرآن", "quran"]);
  if (ME && ME.role === "teacher") items.push(["#/content", "إضافة محتوى", "book"]);
  if (ME && ME.role === "teacher") items.push(["#/review", "مراجعة الأسئلة المولّدة", "bot"]);
  items.push(["#/quran", "القرآن الكريم", "quran"]);
  if (!ME) items.push(["#/login", "تسجيل الدخول", "login"]);
  // «مسار القدرات» بيظهر في الثانوي بس (من صفحة الصف)
  items.push(["#/qisas", "قصص من القرآن", "quran"]);
  items.push(["#/works", "أعمال مشكاة الأصلية", "star"]);
  items.push(["#/sheer", "الشعر", "note"]);
  items.push(["#/creations", "إبداعاتي", "palette"]);
  items.push(["#/research", "البحث العلمي", "cap"]);
  if (ME) items.push(["#/profile", "حسابي", "user"]);
  if (ME) items.push(["#/messages", "المحادثات", "send"]);
  if (ME) items.push(["#/members", "الأعضاء", "user"]);
  items.push(["#/settings", "الإعدادات", "gear"]);
  if (ME) items.push(["#/logout", "تسجيل الخروج", "login", "danger"]);
  return items;
}

function setDrawer(open) {
  const d = document.getElementById("drawer");
  const b = document.getElementById("menuBtn");
  if (!d || !b) return;
  d.hidden = !open;
  document.documentElement.classList.toggle("menu-open", !!open);
  b.setAttribute("aria-expanded", open ? "true" : "false");
}

function renderDrawer(active) {
  const d = document.getElementById("drawer");
  if (!d) return;
  const links = navItems()
    .map(([href, label, icon, mod]) => `<a href="${href}" class="${href === active ? "active" : ""}${mod ? " " + mod : ""}">${ico(icon)}<span>${label}</span></a>`)
    .join("");
  d.innerHTML = `<div class="drawer-scrim" data-drawer-close></div>
    <div class="drawer-sheet" role="dialog" aria-modal="true" aria-label="قائمة المنصة">
      <div class="drawer-head"><strong>القائمة</strong><button class="drawer-x" type="button" data-drawer-close aria-label="إغلاق القائمة">✕</button></div>
      <nav class="drawer-links">${links}</nav>
      <div class="drawer-foot">منصة مشكاة · أ/ حمادة جمعة</div>
    </div>`;
  setDrawer(false);
}

function renderNav(active) {
  renderDrawer(active);
  nav.innerHTML = navItems()
    .map(([href, label, icon, mod]) => `<a href="${href}" class="${href === active ? "active" : ""}${mod ? " " + mod : ""}">${ico(icon)}<span>${label}</span></a>`)
    .join("");
  const act = nav.querySelector("a.active");
  if (act && nav.scrollWidth > nav.clientWidth + 4 && act.scrollIntoView) {
    try { act.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }); } catch (e) { act.scrollIntoView(false); }
  }
  renderSoundButton();
  document.getElementById("foot-user").textContent = ME ? `${ME.name} · ${ME.role === "teacher" ? "معلم" : "طالب"}` : "";
  const fv = document.getElementById("foot-ver");
  if (fv) fv.textContent = BUILD_TAG ? "نسخة " + BUILD_TAG : "";
}

function bindResumeX() {
  const x = document.getElementById("resumeX");
  if (!x) return;
  x.addEventListener("click", () => {
    try { localStorage.setItem("mk_resume_off", "1"); } catch (e) {}
    const c = document.getElementById("resumeCard");
    if (c) c.remove();
  });
}

function setActive() {
  const h = location.hash || "#/";
  const base = "#/" + h.replace(/^#\//, "").split("/")[0];
  const kidPath = h.startsWith("#/kids") || (h.startsWith("#/lesson/") && /^#\/lesson\/g[1-6]-/.test(h)) || (h.startsWith("#/quiz/") && /^#\/quiz\/c[1-6]-/.test(h));
  renderNav(kidPath ? "#/grades" : h.startsWith("#/lesson") ? "#/grades" : h.startsWith("#/grade/") ? "#/grades" : h.startsWith("#/quiz") ? "#/quizzes" : base === "#/" ? "#/" : base);
}


// ===== مشغل القرآن الدائم: الصوت بيكمل وهو بيتنقل في المنصة =====
const QP = (() => {
  const el = new Audio();
  el.preload = "metadata";
  el.setAttribute("playsinline", "");
  let current = null;
  let title = "";
  let artist = "محمد صديق المنشاوي";
  let href = "#/quran";
  let reciterId = "muhammad-minshawi";
  let reciterName = "محمد صديق المنشاوي";
  let actx = null;
  let analyser = null;
  let fdata = null;
  const subs = new Set();
  const emit = () => { subs.forEach((f) => { try { f(); } catch (e) {} }); };
  ["play", "pause", "playing", "ended"].forEach((ev) => el.addEventListener(ev, emit));
  const NAMES = {};
  window.__QNAMES = NAMES;
  let namesLoaded = false;
  const loadNames = () => {
    if (namesLoaded) return;
    namesLoaded = true;
    fetch("/quran/index.json").then((r) => r.json()).then((d) => {
      (d.surahs || []).forEach((x) => { NAMES[x.n] = x.name; });
    }).catch(() => {});
  };
  const setMeta = () => {
    try {
      loadNames();
      if (!("mediaSession" in navigator)) return;
      if (window.MediaMetadata) {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: title || "مشكاة",
          artist: artist,
          album: "منصة مشكاة التعليمية",
          artwork: [
            { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
            { src: "/icon-192.png", sizes: "192x192", type: "image/png" }
          ]
        });
      }
      const set = (k, f) => { try { navigator.mediaSession.setActionHandler(k, f); } catch (e) {} };
      set("play", () => { const pr = el.play(); if (pr && pr.catch) pr.catch(() => {}); });
      set("pause", () => el.pause());
      set("nexttrack", () => { if ((current || "").indexOf("quran:") === 0) api.go(Number(current.split(":")[1].split("|")[0]) + 1); });
      set("previoustrack", () => { if ((current || "").indexOf("quran:") === 0) api.go(Number(current.split(":")[1].split("|")[0]) - 1); });
      set("seekbackward", () => { el.currentTime = Math.max(0, el.currentTime - 15); });
      set("seekforward", () => { el.currentTime = Math.min(el.duration || 0, el.currentTime + 15); });
      navigator.mediaSession.playbackState = el.paused ? "paused" : "playing";
    } catch (e) {}
  };
  const syncState = () => {
    try {
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = el.paused ? "paused" : "playing";
    } catch (e) {}
  };
  el.addEventListener("play", syncState);
  el.addEventListener("pause", syncState);
  let ext = null;
  const api = {
    get el() { return ext || el; },
    get base() { return el; },
    // أي مشغّل صوت تاني (حديث، تدريب سماعي، غيره) يتبنّاه نفس المشغّل عشان تظهر الفقاعة
    attach(el2, ttl, link) {
      if (!el2) return;
      if (ext !== el2) {
        try { el.pause(); } catch (e) {}
        ext = el2;
      }
      title = ttl || "مقطع صوتي";
      artist = "منصة مشكاة";
      href = link || location.hash || "#/";
      current = "ext:" + (el2.currentSrc || el2.getAttribute("src") || "");
      setMeta();
      emit();
    },
    release() {
      if (!ext) return;
      ext = null;
      emit();
    },
    get n() { return current; },
    get key() { return current; },
    get title() { return title; },
    get artist() { return artist; },
    get href() { return href; },
    // مفتاح واحد للصوت الحالي: "quran:24" أو "lesson:<id>" — الأحدث بيفوز
    openTrack(key, src, ttl, art, link) {
      if (current !== key) {
        current = key;
        title = ttl || "";
        artist = art || "منصة مشكاة";
        href = link || "#/";
        el.src = src;
        el.load();
        setMeta();
        emit();
      }
      return el;
    },
    open(n, name) {
      return api.openTrack("quran:" + n + "|" + reciterId, "/api/quran-audio/" + n + "?v=2&r=" + encodeURIComponent(reciterId), "سورة " + (name || ""), reciterName, "#/quran/" + n);
    },
    setReciter(id, name) {
      if (id) reciterId = id;
      if (name) reciterName = name;
    },
    get reciterId() { return reciterId; },
    get reciterName() { return reciterName; },
    openLesson(id, name) {
      return api.openTrack("lesson:" + id, "/audio/lessons/" + id + ".mp3?v=" + LESSON_AUDIO_V, name || "شرح الدرس", "منصة مشكاة", "#/lesson/" + id);
    },
    go(n) {
      if (!(n >= 1 && n <= 114)) return;
      const names = window.__QNAMES || {};
      api.open(n, names[n] || "");
      const pr = el.play();
      if (pr && pr.catch) pr.catch(() => {});
    },
    close() {
      try { if (ext) ext.pause(); } catch (e) {}
      ext = null;
      try { el.pause(); } catch (e) {}
      current = null;
      title = "";
      try { el.removeAttribute("src"); el.load(); } catch (e) {}
      emit();
    },
    sub(f) { subs.add(f); return () => subs.delete(f); },
    ensureGraph() {
      if (actx) {
        if (actx.state === "suspended") actx.resume().catch(() => {});
        return analyser;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
        const src = actx.createMediaElementSource(el);
        analyser = actx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.8;
        src.connect(analyser);
        analyser.connect(actx.destination);
        fdata = new Uint8Array(analyser.frequencyBinCount);
        if (actx.state === "suspended") actx.resume().catch(() => {});
      } catch (e) {
        analyser = null;
        actx = null;
        fdata = null;
      }
      return analyser;
    },
    analyser() { return analyser; },
    fdata() { return fdata; },
    setMeta: setMeta
  };
  return api;
})();

// ===== فقاعة الصوت العائمة: تظهر أول ما تخرج من صفحة الصوت وهو شغّال، وتتبع المقطع الحالي =====
// نسخة ملفات صوت الدروس: تترفع عند استبدال أي تسجيل عشان الكاش ميمسكش القديم
const LESSON_AUDIO_V = 25;

const AUDIO_BUBBLE = (() => {
  let box = null, card = null, prog = null, ttlEl = null, subEl = null, playBtn = null, openEl = null, timer = null, shrinkT = null, timeEl = null;
  const mmss = (v) => { v = Math.max(0, Math.floor(v || 0)); return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); };
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
  const W = 58, H = 58;
  let curPos = { x: 14, y: 200 };

  const place = (x, y, save) => {
    const maxX = Math.max(6, innerWidth - W - 6), maxY = Math.max(6, innerHeight - H - 6);
    x = Math.max(6, Math.min(maxX, x)); y = Math.max(6, Math.min(maxY, y));
    box.style.inset = "auto"; box.style.right = "auto"; box.style.bottom = "auto"; box.style.insetInlineEnd = "auto";
    box.style.left = Math.round(x) + "px"; box.style.top = Math.round(y) + "px";
    curPos = { x, y };
    if (save !== false) { try { localStorage.setItem("mk_bubble_pos", JSON.stringify({ x: Math.round(x), y: Math.round(y) })); } catch (e) {} }
    return curPos;
  };

  // الكارت بيتحط جنب القرص من غير ما يغطيه ويبان كله جوه الشاشة
  const placeCard = () => {
    if (!card) return;
    const pad = 8, gap = 10;
    const cw = card.offsetWidth || 240, ch = card.offsetHeight || 70;
    let x = curPos.x + W + gap;
    if (x + cw > innerWidth - pad) x = curPos.x - cw - gap;
    if (x < pad) x = Math.max(pad, Math.min(innerWidth - cw - pad, curPos.x));
    let y = curPos.y + H / 2 - ch / 2;
    y = Math.max(pad, Math.min(innerHeight - ch - pad, y));
    card.style.inset = "auto"; card.style.right = "auto"; card.style.bottom = "auto";
    card.style.left = Math.round(x) + "px"; card.style.top = Math.round(y) + "px";
  };

  function build() {
    if (box) return;
    box = document.createElement("div");
    box.id = "audioBubble";
    box.className = "audio-bubble";
    box.setAttribute("dir", "rtl");
    box.innerHTML = `<span class="ab-ico"><img src="/logo.jpg" alt="شعار مشكاة" /></span>
      <span class="ab-time" id="abTime" dir="ltr">0:00</span>`;
    document.body.appendChild(box);

    card = document.createElement("div");
    card.id = "audioCard";
    card.className = "audio-card";
    card.setAttribute("dir", "rtl");
    card.innerHTML = `
      <span class="ab-txt"><b id="abTitle"></b><span id="abSub"></span></span>
      <button class="ab-play" id="abPlay" type="button" aria-label="تشغيل أو إيقاف">${PLAY}</button>
      <span class="ab-row"><a class="ab-open" id="abOpen" href="#/">فتح</a>
      <button class="ab-close" id="abClose" type="button" aria-label="إخفاء">✕</button></span>
      <span class="ab-bar"><i id="abProg"></i></span>`;
    document.body.appendChild(card);

    timeEl = box.querySelector("#abTime");
    prog = card.querySelector("#abProg");
    ttlEl = card.querySelector("#abTitle");
    subEl = card.querySelector("#abSub");
    playBtn = card.querySelector("#abPlay");
    openEl = card.querySelector("#abOpen");
    playBtn.addEventListener("click", () => {
      const el = QP.el;
      if (el.paused) { const pr = el.play(); if (pr && pr.catch) pr.catch(() => {}); }
      else el.pause();
      setTimeout(sync, 60);
    });
    card.querySelector("#abClose").addEventListener("click", (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      try { QP.close(); } catch (e) {}
      card.classList.remove("on");
      box.classList.remove("on");
      try { document.body.classList.remove("mk-bubble-on"); } catch (e) {}
    });

    let saved = null;
    try { saved = JSON.parse(localStorage.getItem("mk_bubble_pos") || "null"); } catch (e) {}
    if (saved && typeof saved.x === "number") place(saved.x, saved.y, false);
    else place(innerWidth - W - 14, 118, false);

    // سحب القرص + لمسة تفتح/تقفل الكارت
    let drag = null, moved = false;
    const openCard = () => { card.classList.add("on"); placeCard(); clearTimeout(shrinkT); shrinkT = setTimeout(closeCard, 7000); };
    const closeCard = () => { if (card) card.classList.remove("on"); clearTimeout(shrinkT); };
    const toggleCard = () => { if (card && card.classList.contains("on")) closeCard(); else openCard(); };
    box.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); moved = false;
      const r = box.getBoundingClientRect();
      drag = { sx: ev.clientX, sy: ev.clientY, ox: r.left, oy: r.top };
      try { box.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    box.addEventListener("pointermove", (ev) => {
      if (!drag) return;
      const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
      moved = true;
      place(drag.ox + dx, drag.oy + dy);
      if (card && card.classList.contains("on")) placeCard();
    });
    const endDrag = () => { if (drag && !moved) toggleCard(); drag = null; moved = false; };
    box.addEventListener("pointerup", endDrag);
    box.addEventListener("pointercancel", () => { drag = null; moved = false; });
    addEventListener("resize", () => { place(curPos.x, curPos.y, false); if (card && card.classList.contains("on")) placeCard(); });
    timer = setInterval(() => { if (box && box.classList.contains("on")) paint(); }, 500);
  }

  function paint() {
    const el = QP.el;
    if (!box || !card) return;
    const dur = el.duration || 0;
    if (timeEl) timeEl.textContent = mmss(el.currentTime);
    ttlEl.textContent = QP.title || "مقطع صوتي";
    subEl.textContent = (el.paused ? "متوقف" : "يعمل") + (dur ? " · " + mmss(el.currentTime) + " / " + mmss(dur) : "");
    prog.style.width = dur ? Math.min(100, (el.currentTime / dur) * 100) + "%" : "0%";
    playBtn.innerHTML = el.paused ? PLAY : PAUSE;
    openEl.href = QP.href || "#/";
    const isVid = !!(el && el.tagName === "VIDEO");
    if (card) card.classList.toggle("is-video", isVid);
  }

  function sync() {
    bind();
    const el = QP.el;
    const has = !!(el && el.getAttribute("src"));
    const isLesson = (QP.n || "").indexOf("lesson:") === 0;
    const here = (QP.href || "").replace(/\?.*$/, "");
    const now = (location.hash || "#/").replace(/\?.*$/, "");
    const same = here && now === here;
    const show = has && !same;
    try { document.body.classList.toggle("mk-bubble-on", show); } catch (e) {}
    if (!show) { if (box) box.classList.remove("on"); if (card) card.classList.remove("on"); return; }
    build();
    place(curPos.x, curPos.y, false);
    paint();
    box.classList.add("on");
    if (card && card.classList.contains("on")) placeCard();
  }
  let boundEl = null;
  function bind() {
    const cur = QP.el;
    if (!cur || cur === boundEl) return;
    boundEl = cur;
    ["play", "pause", "playing", "ended", "loadedmetadata"].forEach((ev) => cur.addEventListener(ev, () => setTimeout(sync, 30)));
  }
  function init() {
    bind();
    QP.sub(() => setTimeout(() => { bind(); sync(); }, 30));
    window.addEventListener("hashchange", () => setTimeout(sync, 60));
  }
  return { init, sync, paint, bind };
})();
AUDIO_BUBBLE.init();

// أي صوت في المنصة (درس، حديث، تدريب سماعي، قرآن) لازم يظهر في الفقاعة
(function mkAudioAdoptHook() {
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    try {
      if (this.tagName === "AUDIO" && this !== QP.el && this.getAttribute("src") && !this.muted && !this.hasAttribute("data-noadopt")) {
        let t = this.getAttribute("data-title") || this.getAttribute("data-ttl") || this.getAttribute("aria-label") || "";
        if (!t) {
          const btn = this.__mkBtn || null;
          t = (btn && (btn.getAttribute("aria-label") || btn.getAttribute("title"))) || "";
        }
        if (!t) { const h = document.querySelector("main h1, main h2"); if (h) t = h.textContent.trim().slice(0, 60); }
        QP.attach(this, t || "", location.hash || "#/");
        setTimeout(() => AUDIO_BUBBLE.sync(), 20);
      }
    } catch (e) {}
    return origPlay.apply(this, arguments);
  };
})();

// التشغيل التلقائي للمسارات: يكمل العنصر اللي بعده لوحده
function autoNextOn() {
  try { return localStorage.getItem("mk_auto_next") !== "0"; } catch (e) { return true; }
}
window.__AUTO_NEXT = autoNextOn;
window.__QP = QP;

// ===== صوت واحد بس في نفس الوقت: أي تشغيل بيوقف اللي قبله =====
const MK_AUDIOS = new Set();
function mkRegisterAudio(el) {
  if (!el || el.__mkSolo) return el;
  el.__mkSolo = true;
  MK_AUDIOS.add(el);
  // صوت مكتوم (زي فكّ قفل الأذان) مش بيوقف اللي شغّال
  el.addEventListener("play", () => { try { if (!el.muted) mkStopOthers(el); } catch (e) {} });
  return el;
}
function mkStopOthers(keep) {
  // لو اللي بيقطع الصوت هو الأذان، نفتكر اللي كان شغال عشان نقدر نرجّعه
  var byAdhan = false;
  try { byAdhan = /adhan\.mp3/.test(String(keep && (keep.currentSrc || keep.src || keep.getAttribute("src") || ""))); } catch (e) {}
  MK_AUDIOS.forEach((a) => {
    if (a === keep) return;
    try {
      if (!a.paused && !a.muted) {
        if (byAdhan && a.currentTime > 1) {
          window.__MK_PREEMPTED = { src: a.currentSrc || a.src || "", t: a.currentTime, el: a, key: (a === QP.el ? QP.key : "") };
        }
        a.pause();
      }
    } catch (e) {}
  });
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}
function mkAnyAudioPlaying() {
  let on = false;
  MK_AUDIOS.forEach((a) => { try { if (!a.paused && !a.ended) on = true; } catch (e) {} });
  try { if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) on = true; } catch (e) {}
  return on;
}
// نفتكر اللي شغّال دلوقتي قبل ما الأذان يقطعه (عشان زر «رجّع اللي كنت بتسمعه»)
function mkPlayingSnapshot() {
  var found = null;
  MK_AUDIOS.forEach((a) => {
    try {
      if (a.paused || a.muted) return;
      if (/adhan\.mp3/.test(String(a.currentSrc || a.src || ""))) return;
      found = { src: a.currentSrc || a.src || "", t: a.currentTime, el: a, key: (a === QP.el ? QP.key : "") };
    } catch (e) {}
  });
  if (found) window.__MK_PREEMPTED = found;
  return found;
}
window.mkPlayingSnapshot = mkPlayingSnapshot;
window.mkRegisterAudio = mkRegisterAudio;
window.mkStopOthers = mkStopOthers;
window.mkAnyAudioPlaying = mkAnyAudioPlaying;
mkRegisterAudio(QP.el);
// لو خلصت السورة، نكمل اللي بعدها تلقائيًا (لو التشغيل التلقائي مفعّل)
QP.el.addEventListener("ended", function () {
  if (!autoNextOn()) return;
  var k = QP.key || "";
  if (k.indexOf("quran:") !== 0) return;
  var n = Number(k.slice(6).split("|")[0]);
  if (n >= 1 && n < 114) QP.go(n + 1);
});

function ensureMini() {
  let m = document.getElementById("miniPlayer");
  if (m) return m;
  m = document.createElement("div");
  m.id = "miniPlayer";
  m.className = "q-bubble";
  m.hidden = true;
  m.innerHTML = '<span class="qb-mini-time" id="mpMiniTime">0:00</span>'
    + '<button class="qb-head" id="mpHead" type="button" aria-label="مشغل القرآن"><img src="/logo.jpg" alt="مشكاة" /></button>'
    + '<div class="qb-panel" id="mpPanel" hidden>'
    + '<div class="qb-info"><b id="mpTitle">القرآن الكريم</b><span>محمد صديق المنشاوي</span></div>'
    + '<div class="qb-row">'
    + '<span class="qb-time" id="mpTime">0:00</span>'
    + '<button class="qb-btn" id="mpToggle" type="button" aria-label="تشغيل">' + ico("play") + '</button>'
    + '<a class="qb-open" id="mpOpen" href="#/quran">افتح السورة</a>'
    + '<button class="qb-x" id="mpClose" type="button" aria-label="إغلاق المشغل">✕</button>'
    + '</div><div class="qb-prog"><i id="mpProg"></i></div></div>';
  document.body.appendChild(m);

  const head = m.querySelector("#mpHead");
  const panel = m.querySelector("#mpPanel");
  let dragged = false;
  let sx = 0, sy = 0, ox = 0, oy = 0;
  let dragging = false;
  // الافتراضي: شريط ثابت تحت (زي ما طلب) — ولو سحبه لفوق يبقى فقاعة عايمة
  let docked = (() => { try { const v = localStorage.getItem("mk_qb_dock"); return v === null ? true : v === "1"; } catch (e) { return true; } })();
  const setDock = (on) => {
    docked = !!on;
    m.classList.toggle("docked", docked);
    try { localStorage.setItem("mk_qb_dock", docked ? "1" : "0"); } catch (e) {}
    if (docked) {
      m.style.left = ""; m.style.top = ""; m.style.right = ""; m.style.bottom = "";
      panel.hidden = false;
    } else {
      panel.hidden = true;
    }
    document.body.classList.toggle("has-mini-dock", docked && !m.hidden);
  };

  const clamp = (x, y) => {
    const w = 58, pad = 6;
    return {
      x: Math.min(Math.max(pad, x), window.innerWidth - w - pad),
      y: Math.min(Math.max(pad, y), window.innerHeight - w - pad)
    };
  };
  const place = (x, y) => {
    const p2 = clamp(x, y);
    m.style.left = p2.x + "px";
    m.style.top = p2.y + "px";
    m.style.right = "auto";
    m.style.bottom = "auto";
    return p2;
  };
  const saved = (() => { try { return JSON.parse(localStorage.getItem("mk_qb_pos2") || "null"); } catch (e) { return null; } })();
  if (saved && typeof saved.x === "number") place(saved.x, saved.y);
  if (docked) setDock(true);

  head.addEventListener("pointerdown", (ev) => {
    dragged = false;
    dragging = true;
    const r = m.getBoundingClientRect();
    sx = ev.clientX; sy = ev.clientY; ox = r.left; oy = r.top;
    try { head.setPointerCapture(ev.pointerId); } catch (e) {}
    m.classList.add("drag");
  });
  head.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragged = true;
    if (dragged) place(ox + dx, oy + dy);
  });
  const finish = (ev) => {
    dragging = false;
    m.classList.remove("drag");
    if (dragged) {
      const r = m.getBoundingClientRect();
      // سحب لتحت خالص = الفقاعة تتركن في آخر الصفحة (شريط صغير)
      if (r.top + r.height / 2 > window.innerHeight - 140) {
        setDock(true);
      } else {
        setDock(false);
        try { localStorage.setItem("mk_qb_pos2", JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (e) {}
      }
    } else if (!docked) {
      panel.hidden = !panel.hidden;
    }
  };

  // والشريط المركون: اسحبه لفوق يرجع فقاعة عايمة تاني
  let undrag = false, ux0 = 0, uy0 = 0;
  m.addEventListener("pointerdown", (ev) => {
    if (!docked || ev.target.closest("#mpToggle,#mpClose")) return;
    undrag = true; ux0 = ev.clientX; uy0 = ev.clientY;
    try { m.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  m.addEventListener("pointermove", (ev) => {
    if (!undrag) return;
    const dy = ev.clientY - uy0;
    if (dy < -45) {
      undrag = false;
      setDock(false);
      place(ev.clientX - 29, ev.clientY - 29);
    }
  });
  const undockEnd = () => { undrag = false; };
  m.addEventListener("pointerup", undockEnd);
  m.addEventListener("pointercancel", undockEnd);
  head.addEventListener("pointerup", finish);
  head.addEventListener("pointercancel", () => { dragging = false; m.classList.remove("drag"); });

  m.querySelector("#mpToggle").addEventListener("click", () => {
    if (QP.el.paused) { const pr = QP.el.play(); if (pr && pr.catch) pr.catch(() => {}); }
    else QP.el.pause();
  });
  m.querySelector("#mpClose").addEventListener("click", () => { QP.close(); panel.hidden = true; updateMini(); });
  window.addEventListener("resize", () => {
    const r = m.getBoundingClientRect();
    if (m.style.left) place(r.left, r.top);
  });
  try { QP.sub(() => updateMini()); } catch (e) {}
  return m;
}

function updateMini() {
  const m = ensureMini();
  const key = QP.key || "";
  const hash = location.hash || "";
  let ownerVisible = false;
  if (key.indexOf("quran:") === 0) ownerVisible = /^#\/quran\/\d+/.test(hash);
  else if (key.indexOf("lesson:") === 0) ownerVisible = hash.indexOf("#/lesson/" + key.slice(7)) === 0;
  else if (key.indexOf("qisas:") === 0) ownerVisible = hash.indexOf("#/qisas/" + key.slice(6)) === 0;
  // الفقاعة تفضل موجودة طول ما فيه تلاوة مفتوحة — حتى لو وقّفها أو قفل صفحة السورة
  // المشغل المصغّر اتشال: فقاعة الصوت هي التحكم الوحيد — مفيش اتنين مع بعض
  const show = false;
  m.hidden = !show;
  document.body.classList.toggle("has-mini", show);
  document.body.classList.toggle("has-mini-dock", show && m.classList.contains("docked"));
  if (!show) {
    const p = m.querySelector("#mpPanel");
    if (p) p.hidden = true;
    return;
  }
  const t = m.querySelector("#mpTitle");
  const b = m.querySelector("#mpToggle");
  const a = m.querySelector("#mpOpen");
  if (t) t.textContent = QP.title || "مشكاة";
  const tm = m.querySelector("#mpTime");
  const pr = m.querySelector("#mpProg");
  const fmt = (v) => { const x = Math.max(0, Math.floor(v || 0)); return Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0"); };
  const miniT = m.querySelector("#mpMiniTime");
  const paint = () => {
    const el = QP.el;
    if (tm) tm.textContent = fmt(el.currentTime) + (el.duration ? " / " + fmt(el.duration) : "");
    if (pr) pr.style.width = el.duration ? Math.min(100, (el.currentTime / el.duration) * 100) + "%" : "0%";
    if (miniT) miniT.textContent = fmt(el.currentTime);
  };
  paint();
  if (!m.__qsub) {
    m.__qsub = true;
    QP.el.addEventListener("timeupdate", () => {
      if (m.hidden) return;
      const tmx = m.querySelector("#mpTime"), prx = m.querySelector("#mpProg");
      const el = QP.el;
      const f = (v) => { const x = Math.max(0, Math.floor(v || 0)); return Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0"); };
      if (tmx) tmx.textContent = f(el.currentTime) + (el.duration ? " / " + f(el.duration) : "");
      if (prx) prx.style.width = el.duration ? Math.min(100, (el.currentTime / el.duration) * 100) + "%" : "0%";
      const mt = m.querySelector("#mpMiniTime");
      if (mt) mt.textContent = f(el.currentTime);
    });
  }
  if (a) a.setAttribute("href", QP.href || "#/");
  if (b) b.innerHTML = QP.el.paused ? ico("play") : ico("pause");
}

// ===== شاشة البداية: آية النور مرة واحدة في اليوم =====
function splashDayKey() {
  const d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}

let AYAH = null;

function playDailyAyah() {
  try { if (localStorage.getItem("mk_ayah_day") === splashDayKey()) return; } catch (e) { return; }
  if (AYAH) return;
  try { if (!QP.base.paused && QP.base.getAttribute("src")) return; } catch (e) {}
  const au = new Audio("/audio/noor-clip.mp3");
  au.setAttribute("data-noadopt", "1");
  au.preload = "auto";
  au.id = "noorClip";
  au.style.display = "none";
  document.body.appendChild(au);
  AYAH = au;
  window.__NOOR_CLIP = au;
  window.addEventListener("hashchange", () => {
    if (!AYAH || AYAH !== au) return;
    if (location.hash && location.hash !== "#/" && location.hash !== "#") {
      try { au.pause(); au.currentTime = 0; } catch (e) {}
    }
  });
  const mark = () => { try { localStorage.setItem("mk_ayah_day", splashDayKey()); } catch (e) {} };
  const cleanup = () => { try { au.remove(); } catch (e) {} if (AYAH === au) AYAH = null; };
  au.addEventListener("ended", () => { mark(); cleanup(); });
  au.addEventListener("error", cleanup);
  QP.el.addEventListener("play", () => { if (AYAH === au) { try { au.pause(); } catch (e) {} mark(); cleanup(); } }, { once: true });
  ["visibilitychange", "pageshow", "focus"].forEach((ev) => {
    document.addEventListener(ev, () => {
      if (AYAH === au && au.paused && !au.ended) { const p0 = au.play(); if (p0 && p0.catch) p0.catch(() => {}); }
    });
  });
  const attempt = () => {
    const pr = au.play();
    if (pr && pr.catch) pr.catch(() => {
      const evs = ["pointerdown", "touchstart", "click", "keydown", "scroll"];
      const once = () => {
        evs.forEach((ev) => document.removeEventListener(ev, once, true));
        const p2 = au.play();
        if (p2 && p2.catch) p2.catch(() => {});
      };
      evs.forEach((ev) => document.addEventListener(ev, once, true));
    });
  };
  attempt();
}

// تطبيع البحث العربي: إزالة التشكيل والتطويل وتوحيد الألف والهمزات
function mkNorm(t) {
  return String(t || "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[\u0622\u0623\u0625\u0671\u0627]/g, "ا")
    .replace(/\u0649/g, "ي")
    .replace(/\u0629/g, "ه")
    .replace(/[\u0624]/g, "و")
    .replace(/[\u0626]/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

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
// أ/ حمادة طلب إلغاء صوت المتصفح: كل شيء بصوت مسجّل. الكود باقٍ معطّلًا.
try { if (false) TTS.init(); } catch (e) {}

// بعض الصفحات كانت من غير h1 (عنوان رئيسي) — نرفع أول h2 مكانه تلقائيًا لأجل السيو وقارئ الشاشة
// عنوان التبويب لازم يعبّر عن الصفحة الحالية (كان ثابتًا على شعار المنصة في صفحات كتير)
const PAGE_NAMES = {
  "/": "الرئيسية", "/grades": "الصفوف والمواد", "/quizzes": "التدريبات", "/notes": "المذكرات",
  "/library": "المكتبة", "/index": "فهرس الكتب", "/quran": "القرآن الكريم", "/hadith": "الحديث الشريف",
  "/tafsir": "التفسير", "/tawhid": "التوحيد", "/qudurat": "قدرات", "/qisas": "قصص من القرآن",
  "/sheer": "الشعر", "/ulum/adab": "الأدب العربي", "/games": "الألعاب", "/wordle": "كلمة اليوم",
  "/assistant": "المساعد الدراسي", "/research": "البحث العلمي", "/creations": "إبداعاتي",
  "/leaderboard": "المتصدرين", "/progress": "تقدّمي", "/settings": "الإعدادات", "/eg": "المنهج المصري",
  "/works": "أعمال مشكاة", "/books": "كتب المنصة", "/summaries": "الملخصات", "/textbooks": "كتب الوزارة",
  "/kids": "قسم الابتدائي", "/hifz": "التحفيظ", "/login": "تسجيل الدخول", "/register": "حساب جديد",
  "/summary": "ملخص درس", "/lesson": "درس", "/quiz": "تدريب", "/grade": "الصف", "/subject": "المادة",
  "/k": "كتاب", "/poem": "قصيدة", "/note": "مذكرة", "/slide": "عرض", "/book": "كتاب المنصة", "/eg/": "المنهج المصري",
};
function syncTitle() {
  try {
    const app = document.getElementById("app");
    if (!app) return;
    const h = (location.hash || "#/").replace(/^#/, "").replace(/\?.*$/, "");
    const parts = h.split("/").filter(Boolean);
    const key = "/" + (parts[0] || "");
    const sec = PAGE_NAMES[key] || PAGE_NAMES["/" + parts.slice(0, 2).join("/")] || "";
    const pick = [
      (app.querySelector(".section-title h2") || {}).innerText || "",
      (app.querySelector("h1") || {}).innerText || "",
      (app.querySelector(".note-brand") || {}).innerText || "",
    ].map((t) => String(t).split("\n")[0].trim());
    const bad = (t) => !t || t.length > 90 || t === "مشكاة" || t === "منصة مشكاة" || t.indexOf("دروس وتمارين") === 0;
    const t = pick.find((x) => !bad(x)) || sec;
    if (t) document.title = t + " — منصة مشكاة";
  } catch (e) {}
}

function ensureH1() {
  try {
    const app = document.getElementById("app");
    if (!app || app.querySelector("h1")) return;
    // ١) عنوان الصفحة الحقيقي: أول h2 داخل section-title
    const st = app.querySelector(".section-title h2");
    if (st) {
      const h1 = document.createElement("h1");
      h1.className = st.className || "";
      h1.innerHTML = st.innerHTML;
      st.parentNode.replaceChild(h1, st);
      return;
    }
    // ٢) عنوان المستند (آخر جزء بعد الشرطة) — زي «التفسير» أو «الحديث الشريف»
    const tp = (document.title || "").split("—").map((x) => x.trim()).filter(Boolean);
    if (tp.length > 1) {
      const h1 = document.createElement("h1");
      h1.className = "small";
      h1.textContent = tp[tp.length - 1];
      app.insertBefore(h1, app.firstChild);
    }
  } catch (e) {}
}

async function route() {
  const h = (location.hash || "#/").replace(/^#/, "").replace(/\?.*$/, "");
  const parts = h.split("/").filter(Boolean);
  const kidRoute = parts[0] === "kids"
    || (parts[0] === "lesson" && /^g[1-6]-/.test(parts[1] || ""))
    || (parts[0] === "quiz" && /^c[1-6]-/.test(parts[1] || ""));
  const KID_SHARED = ["games", "game", "wordle", "memory", "guess", "scramble", "library", "books", "book"];
  const kidShared = KID_SHARED.indexOf(parts[0]) >= 0;
  if (kidRoute) { try { sessionStorage.setItem("mk_kids", "1"); } catch (e) {} }
  else if (!kidShared) { try { sessionStorage.removeItem("mk_kids"); } catch (e) {} }
  let kidMode = kidRoute;
  if (!kidMode && kidShared) { try { kidMode = sessionStorage.getItem("mk_kids") === "1"; } catch (e) {} }
  document.documentElement.classList.toggle("kids", kidMode);
  document.body.classList.remove("has-cta");
  setActive();
  const fab = document.getElementById("quranFab");
  if (fab) fab.hidden = parts[0] === "quran";
  app.innerHTML = `<div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div>`;
  try { window.scrollTo({ top: 0, behavior: "auto" }); } catch (e) { window.scrollTo(0, 0); }
  try {
    if (window.MK_ROUTES && window.MK_ROUTES[parts[0]]) return window.MK_ROUTES[parts[0]](parts);
    if (parts.length === 0) { setTimeout(playDailyAyah, 350); return home(); }
    if (parts[0] === "search") return window.MK_SEARCH ? window.MK_SEARCH.page(parts[1] ? decodeURIComponent(parts.slice(1).join("/")) : "") : home();
    if (parts[0] === "grades") return grades();
    if (parts[0] === "grade") return gradePage(parts[1]);
    if (parts[0] === "subject") return subjectPage(parts[1], parts[2], parts[3]);
    if (parts[0] === "watch") return watchPage(parts[1]);
    if (parts[0] === "ulum") return ulumPage(parts[1], parts[2]);
    if (parts[0] === "kids") return parts[1] ? kidsGrade(parts[1]) : kidsPage();
    if (parts[0] === "lesson") return lesson(parts[1]);
    if (parts[0] === "textbooks") {
      if (parts[2]) return textbooksSubjectPage(parts[1], parts[2]);
      return textbooksPage(parts[1]);
    }
    if (parts[0] === "quizzes") {
      if (parts[3]) return quizzesTermPage(parts[1], parts[2], parts[3]);
      if (parts[2]) return quizzesSubjectPage(parts[1], parts[2]);
      if (parts[1]) return quizzesGradePage(parts[1]);
      return quizzesPage();
    }
    if (parts[0] === "qudurat") return quduratPage();
    if (parts[0] === "games") return Games.list();
    if (parts[0] === "wordle") return Wordle.page();
    if (parts[0] === "memory") return Memory.page();
    if (parts[0] === "guess") return GuessIcon.page();
    if (parts[0] === "scramble") return Scramble.page();
    if (parts[0] === "content") return ContentEditor.page();
    if (parts[0] === "creations") return Creations.page();
    if (parts[0] === "ebooks") { location.replace("#/index"); return; }
    if (parts[0] === "research") return Research.page();
    if (parts[0] === "game") return Games.play(parts[1]);
    if (parts[0] === "section") return sectionPage(parts[1]);
    if (parts[0] === "tahsili") return tahsiliPage();
    if (parts[0] === "works") return worksPage();
    if (parts[0] === "sheer") return sheerPage();
    if (parts[0] === "poem") return poemPage(parts[1]);
    if (parts[0] === "contact") return contactPage();
    if (parts[0] === "inbox") return inboxPage();
    if (parts[0] === "thread") return threadPage(parts[1]);
    if (parts[0] === "quran") return parts[1] ? surahPage(Number(parts[1])) : quranPage();
    if (parts[0] === "tawhid") return tawhidPage(parts[1]);
    if (parts[0] === "tafsir") return tafsirPage(parts[1] ? Number(parts[1]) : null);
    if (parts[0] === "hadith") {
      if (!parts[1]) return hadithHome();
      if (!parts[2]) return hadithCollection(parts[1]);
      return hadithChapter(parts[1], parts[2]);
    }
    if (parts[0] === "review") return reviewPage();
    if (parts[0] === "quiz") return quiz(parts[1]);
    if (parts[0] === "assistant") return assistant();
    if (parts[0] === "notes") return notesPage(parts[1]);
    if (parts[0] === "eg") return egNotesPage(parts[1]);
    if (parts[0] === "slides") return slidesPage();
    if (parts[0] === "slide") return slidePage(parts[1]);
    if (parts[0] === "booklet") return bookletPage(parts[1]);
    if (parts[0] === "library") return libraryPage();
    if (parts[0] === "index") return indexPage(parts[1] ? decodeURIComponent(parts[1]) : "");
    if (parts[0] === "fortress") {
      location.hash = "#/"; return;
    }
    if (parts[0] === "k") return libBookPage(parts[1]);
    if (parts[0] === "read") return pdfBookPage(parts[1], parts[2]);
    if (parts[0] === "t") return ocrTextPage(parts[1]);
    if (parts[0] === "books") return booksPage(parts[1]);
    if (parts[0] === "flip") return flipBookPage(parts[1]);
    if (parts[0] === "book") return bookPage(parts[1]);
    if (parts[0] === "summaries") return summariesPage(parts[1]);
    if (parts[0] === "summary") return summaryPage(parts[1]);
    if (parts[0] === "note") return notePage(parts[1]);
    if (parts[0] === "me") return mePage();
    if (parts[0] === "teacher") return mePage();
    if (parts[0] === "login") return loginPage();
    if (parts[0] === "register") return registerPage();
    if (parts[0] === "attempt") return attemptPage(parts[1]);
    home();
  } catch (e) {
    app.innerHTML = `<div class="err">${esc(e.message)}</div>`;
  } finally {
    try { app.setAttribute("data-ready", "1"); } catch (e) {}
    try { if (window.MK_STUDENTS) { window.MK_STUDENTS.injectLessonDone(); window.MK_STUDENTS.injectNoorBar(); } } catch (e) {}
    try { AUDIO_BUBBLE.sync(); } catch (e) {}
    try { MINIWATCH.sync(); } catch (e) {}
    try { if (false) TTS.mount(); } catch (e) {}
  }
}


// ===== زر «بلّغ عن خطأ»: ملاحظة الطالب على أي درس أو تدريب تروح للمعلم =====
function reportBox(kind, id, title, grade, subject) {
  return `<div class="card rep" data-kind="${esc(kind)}" data-id="${esc(id)}" data-title="${esc(title || "")}" data-grade="${esc(grade || "")}" data-subject="${esc(subject || "")}" style="margin-top:14px">
    <button class="btn ghost rep-open" type="button">${ico("flag")}<span>بلّغ عن خطأ في هذه الصفحة</span></button>
    <div class="rep-form" hidden style="margin-top:10px">
      <textarea class="rep-note" rows="3" placeholder="اكتب الملاحظة: سؤال غلط، إجابة صحيحة غلط، رابط ميت، نص ناقص…" style="width:100%;border-radius:12px;padding:10px;border:1px solid rgba(0,0,0,.15);font:inherit"></textarea>
      <div style="display:flex;gap:10px;align-items:center;margin-top:8px;flex-wrap:wrap">
        <button class="btn lime rep-send" type="button">أرسل البلاغ</button>
        <span class="small rep-msg"></span>
      </div>
    </div>
  </div>`;
}
document.addEventListener("click", async (e) => {
  const t = e.target;
  const open = t.closest && t.closest(".rep-open");
  if (open) {
    const box = open.closest(".rep");
    const f = box && box.querySelector(".rep-form");
    if (f) f.hidden = !f.hidden;
    return;
  }
  const send = t.closest && t.closest(".rep-send");
  if (!send) return;
  const box = send.closest(".rep");
  if (!box) return;
  const note = (box.querySelector(".rep-note") || {}).value || "";
  const msg = box.querySelector(".rep-msg");
  send.disabled = true;
  if (msg) msg.textContent = "بيتبعت…";
  try {
    await api("/report", {
      method: "POST",
      body: JSON.stringify({
        kind: box.dataset.kind, id: box.dataset.id, title: box.dataset.title,
        grade: box.dataset.grade, subject: box.dataset.subject, note,
        page: (location.hash || "").slice(0, 300),
      }),
    });
    if (msg) msg.textContent = "وصل البلاغ، شكرًا لك ✅";
    box.querySelector(".rep-form").hidden = true;
  } catch (err) {
    if (msg) msg.textContent = "تعذّر الإرسال، جرّب تاني";
    send.disabled = false;
  }
});

async function getNotesPdf() {
  if (window.__NOTES_PDF) return window.__NOTES_PDF;
  window.__NOTES_PDF = [];
  try { window.__NOTES_PDF = await (await fetch("/notes/index.json?v=45", { cache: "force-cache" })).json(); } catch (e) {}
  return window.__NOTES_PDF;
}

async function getCatalog() {
  if (!CATALOG) CATALOG = await api("/catalog");
  return CATALOG;
}

// الواجهة الرئيسية مصغّرة بطلب أ/ حمادة (٢٨/١٢): الهيرو فقط، والباقي من القائمة.
// لو طلب رجوع الأقسام في الواجهة، غيّر HOME_TAIL إلى true.
const HOME_TAIL = true;

async function home() {
  app.innerHTML = `<div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div>`;
  const cat = await getCatalog();
  try { await getNotesPdf(); } catch (e) {}
  const totalLessons = cat.grades.reduce((n, g) => n + g.subjects.reduce((m, s) => m + s.lessons, 0), 0);
  const totalQuizzes = cat.grades.reduce((n, g) => n + g.subjects.reduce((m, s) => m + s.quizzes, 0), 0);
  const secChips = [
    ["#/grades", "المواد والصفوف", ico("book")],
    ["#/quizzes", "التدريبات", ico("quiz")],
    ["#/qudurat", "المذكرات", ico("note")],
    ["#/games", "الألعاب", ico("pad")],
    ["#/quran", "القرآن الكريم", ico("quran")],
    ["#/hadith", "الحديث الشريف", '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.6h9.2c1.6 0 2.8 1.2 2.8 2.8v12H7.8C6.3 19.4 5 18.1 5 16.6Z"/><path d="M5 16.6c0-1.5 1.3-2.8 2.8-2.8H17"/><path d="M8.4 8.2h5.2M8.4 11h5.2"/></svg>'],
    ["#/tawhid", "التوحيد", '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.6 4.6a8.2 8.2 0 1 0 0 14.8 8.6 8.6 0 0 1 0-14.8Z"/><path d="M19.4 12.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3Z"/></svg>'],
    ["#/tafsir", "التفسير", '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 5.4c2.4-.9 5-.9 7.5.6 2.5-1.5 5.1-1.5 7.5-.6v11.8c-2.4-.9-5-.9-7.5.6-2.5-1.5-5.1-1.5-7.5-.6Z"/><path d="M8.6 8.6h2.6M8.6 11.4h2.6M14 8.6h2.6M14 11.4h2.6"/></svg>'],
    ["#/library", "المكتبة", ico("shelf")],
    ["#/slides", "العروض", ico("present")],
    ["#/works", "أعمال مشكاة الأصلية", ico("star")],
    ["#/sheer", "الشعر", ico("note")],
  ].map(([href, label, svg]) => `<a class="sec-chip" href="${href}"><span class="sec-chip-ico">${svg}</span><span class="sec-chip-t">${label}</span></a>`).join("");
  const lastLesson = (() => { try { return JSON.parse(localStorage.getItem("mk_last_lesson") || "null"); } catch (e) { return null; } })();
  const gradeRow = `<div class="card">
      <div class="card-head">${ico("book")}<b>ادخل على صفك مباشرة</b></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        ${(cat.grades || []).map((g) => `<a class="pill" href="#/grade/${esc(g.id)}">${esc(g.name)}</a>`).join("")}
      </div>
    </div>`;
  const resumeHidden = (() => { try { return localStorage.getItem("mk_resume_off") === "1"; } catch (e) { return false; } })();
  const resumeRow = (lastLesson && lastLesson.id && !resumeHidden) ? `<div class="card" id="resumeCard" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">
      <a href="#/lesson/${esc(lastLesson.id)}" style="text-decoration:none;flex:1 1 auto;min-width:0"><b>كمّل من حيث وقفت</b><br><span class="small">${esc(lastLesson.title || "")}${lastLesson.kicker ? " · " + esc(lastLesson.kicker) : ""}</span></a>
      <span style="display:flex;gap:8px;align-items:center">
        <a class="btn" href="#/lesson/${esc(lastLesson.id)}">افتح الدرس</a>
        <button class="card-x" id="resumeX" type="button" aria-label="إخفاء الكارت">✕</button>
      </span>
    </div>` : "";
  const tail = `
    ${gradeRow}
    <section class="sec-grid" aria-label="أقسام المنصة">${secChips}</section>
    <div class="stats home-stats">
      <div class="stat home-stat">${ico("book")}<b>${totalLessons}</b><span>درسًا مشروحًا</span></div>
      <div class="stat home-stat">${ico("quiz")}<b>${totalQuizzes}</b><span>تدريبًا مصحَّحًا</span></div>
      <div class="stat home-stat">${ico("user")}<b>${cat.grades.length}</b><span>صفًا دراسيًا</span></div>
      <div class="stat home-stat">${ico("star")}<b>${cat.subjects.length}</b><span>مواد دراسية</span></div>
    </div>`;
  app.innerHTML = `
    ${resumeRow}
    <section class="hero">
      <div>
        <div class="hero-brand hero-brand-inline">
          <img class="hero-logo" src="/logo.jpg" alt="شعار منصة مشكاة" />
          <p class="hero-tag">ننشر النور</p>
        </div>
        <div class="hero-pills">
          <a class="pill gold quran-pill" href="#/quran"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.4C10.2 5.1 7.8 4.5 5 4.5v12.4c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.5c-2.8 0-5.2.6-7 1.9Z"/><path d="M12 6.4v12.4"/><path d="M7.4 8.1h2.3M7.4 10.5h2.3M14.3 8.1h2.3M14.3 10.5h2.3"/></svg><span>القرآن الكريم</span></a>
          <a class="pill gold quran-pill" href="#/hadith"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.6h9.2c1.6 0 2.8 1.2 2.8 2.8v12H7.8C6.3 19.4 5 18.1 5 16.6Z"/><path d="M5 16.6c0-1.5 1.3-2.8 2.8-2.8H17"/><path d="M8.4 8.2h5.2M8.4 11h5.2"/></svg><span>الحديث الشريف</span></a>
          <a class="pill gold quran-pill" href="#/tawhid"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.6 4.6a8.2 8.2 0 1 0 0 14.8 8.6 8.6 0 0 1 0-14.8Z"/><path d="M19.4 12.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3Z"/></svg><span>التوحيد</span></a>
          <a class="pill gold quran-pill" href="#/tafsir"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 5.4c2.4-.9 5-.9 7.5.6 2.5-1.5 5.1-1.5 7.5-.6v11.8c-2.4-.9-5-.9-7.5.6-2.5-1.5-5.1-1.5-7.5-.6Z"/><path d="M8.6 8.6h2.6M8.6 11.4h2.6M14 8.6h2.6M14 11.4h2.6"/></svg><span>التفسير</span></a>
          <a class="pill gold quran-pill" href="#/qisas"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 6.2c0-1.1.9-2 2-2h4.3c1.1 0 2 .9 2 2v12.6c0-.9-.7-1.6-1.6-1.6H6.2c-1.1 0-2-.9-2-2Z"/><path d="M19.8 6.2c0-1.1-.9-2-2-2h-4.3c-1.1 0-2 .9-2 2v12.6c0-.9.7-1.6 1.6-1.6h4.7c1.1 0 2-.9 2-2Z"/><path d="M7.2 8.6h2.6M7.2 11.2h2.6M14.2 8.6h2.6"/></svg><span>قصص من القرآن</span></a>
          <a class="pill gold quran-pill" href="#/index/أدب" title="كتب الأدب والشعر"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.6h9.2c1.6 0 2.8 1.2 2.8 2.8v12H7.8C6.3 19.4 5 18.1 5 16.6Z"/><path d="M5 16.6c0-1.5 1.3-2.8 2.8-2.8H17"/></svg><span>الأدب العربي</span></a>
          <a class="pill gold quran-pill" href="#/ulum/balagha"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.4l7 3.4-7 3.4-7-3.4z"/><path d="M5 12.2l7 3.4 7-3.4"/><path d="M5 15.6l7 3.4 7-3.4"/></svg><span>البلاغة</span></a>
          <a class="pill gold quran-pill" href="#/ulum/nahw"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4.6h12v14.8H6z"/><path d="M9 8.6h6M9 12h6M9 15.4h3.4"/></svg><span>النحو</span></a>
          <a class="pill gold quran-pill" href="#/ulum/sarf"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 8.4h14.4M4.8 15.6h14.4"/><path d="M8.2 4.8v4M15.8 4.8v4M8.2 15.2v4M15.8 15.2v4"/></svg><span>الصرف</span></a>
          <a class="pill gold quran-pill" href="#/ulum/aswat"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 12h2.2l2-5.2 3 10.4 2.4-7 1.6 3.8h3.6"/></svg><span>علم الأصوات</span></a>
          <a class="pill gold quran-pill" href="#/ulum/tajwid"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5.2c-2.4 0-4.2 1.6-4.2 3.8 0 2.4 2 4 4.2 4s4.2 1.4 4.2 3.2-1.8 3.2-4.2 3.2"/><path d="M12 3.4v1.8M12 19.4v1.8"/></svg><span>التجويد</span></a>
          <a class="pill gold quran-pill" href="#/ulum/fiqh"><svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 6.4h14.8v11.2H4.6z"/><path d="M8.4 6.4v11.2M4.6 11.2h14.8"/></svg><span>الفقه</span></a>
        </div>
        <h1 class="hero-marquee" aria-label="تعلّم، تدرّب، وشاهد نتيجتك فورًا"><span class="hero-marquee-track" aria-hidden="true"><span>تعلّم، تدرّب، وشاهد نتيجتك فورًا</span><span>تعلّم، تدرّب، وشاهد نتيجتك فورًا</span></span></h1>
        <div class="hero-marquee hero-ticker" aria-label="منصة مشكاة تشمل كل المواد ولكل الصفوف، ومحتواها يتوسع باستمرار: دروس مشروحة، وتدريبات تُصحَّح لحظيًا، ونتيجتك محفوظة لك وللمعلم، ومساعد دراسي يجيب أسئلتك من محتوى المنصة."><span class="hero-marquee-track" aria-hidden="true"><span>منصة مشكاة تشمل كل المواد ولكل الصفوف، ومحتواها يتوسع باستمرار: دروس مشروحة، وتدريبات تُصحَّح لحظيًا، ونتيجتك محفوظة لك وللمعلم، ومساعد دراسي يجيب أسئلتك من محتوى المنصة.</span><span>منصة مشكاة تشمل كل المواد ولكل الصفوف، ومحتواها يتوسع باستمرار: دروس مشروحة، وتدريبات تُصحَّح لحظيًا، ونتيجتك محفوظة لك وللمعلم، ومساعد دراسي يجيب أسئلتك من محتوى المنصة.</span></span></div>
        <div class="cta">
          <a class="btn lime" href="#/grades">${ico("book")}<span>ابدأ بالمذاكرة</span></a>
          <a class="btn ghost" href="#/quizzes">${ico("quiz")}<span>ابدأ تدريبًا</span></a>
          <a class="btn lime" href="#/works"><svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8C22 15.2 22 12 22 12s0-3.2-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z"/></svg><span>أعمال مشكاة الأصلية</span></a>
          <a class="btn lime" href="#/eg"><svg class="eg-flag-svg" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#ffffff"/><rect width="24" height="5.34" fill="#ce1126"/><rect y="10.66" width="24" height="5.34" fill="#000000"/><circle cx="12" cy="8" r="1.5" fill="#c9a227"/></svg><span>المنهج المصري</span></a>
        </div>
      </div>
      <div class="hero-brand hero-brand-side">
        <img class="hero-logo" src="/logo.jpg" alt="شعار منصة مشكاة" />
        <p class="hero-tag">ننشر النور</p>
      </div>
    </section>
    ${HOME_TAIL ? tail : ""}
  `;
  bindResumeX();
}

function lessonCards(cat) {
  const all = [];
  cat.grades.forEach((g) => g.subjects.forEach((s) => s.lessonList.forEach((l) => all.push({ ...l, grade: g.name, subject: s.name }))));
  return all.slice(0, 6).map((l) => `
    <article class="card">
      <div class="card-head">${ico("book")}<span class="pill">${esc(l.subject)}</span></div>
      <h3>${esc(l.title)}</h3>
      <div class="meta">${esc(l.grade)}</div>
      <a class="more" href="#/lesson/${l.id}">افتح الدرس ←</a>
    </article>`).join("") || `<p class="small">لا توجد دروس بعد.</p>`;
}


/* ===== قسم الابتدائي: واجهة مخصصة للأطفال ===== */
const KID_COLORS = ["#FF7A59", "#34C3A6", "#4C9AFF", "#FFC24B", "#A78BFA", "#FF6FA5"];
const KID_SUBJECT_EMOJI = { arabic: "📖", math: "🔢", science: "🔬", islamic: "🕌", social: "🗺️", english: "🔤", digital: "💻" };
const KID_SUBJECT_ART = { arabic: "arabic", math: "math", science: "science", islamic: "islamic", social: "social", english: "english", digital: "digital" };
const isKidsGrade = (g) => /^g[1-6]$/.test(g || "");

async function kidsPage() {
  const cat = await getCatalog();
  const grades = cat.grades.filter((g) => isKidsGrade(g.id));
  app.innerHTML = `
    <section class="kids-hero">
      <div class="kids-hero-text">
        <span class="kids-badge">قسم الابتدائي</span>
        <h1>أهلاً يا أبطال! 🎈</h1>
        <p>اختار صفّك، وذاكر دروسك وأنت مبسوط: شرح بسيط، تدريبات بتتصحح فورًا، وألعاب تكسب منها نجوم.</p>
        <div class="kids-actions">
          <a class="btn kids-btn" href="#/games">${ico("pad")}<span>ابدأ اللعب الآن</span></a>
          <a class="btn kids-btn ghost" href="#/library">${ico("book")}<span>قصص وحكايات</span></a>
        </div>
      </div>
      <div class="kids-mascot" aria-hidden="true"><img src="/img/kids/hero.svg" alt="" width="260" height="200" loading="eager" /></div>
    </section>
    <div class="kids-grid">
      ${grades.map((g, i) => {
        const lessons = g.subjects.reduce((n, x) => n + x.lessons, 0);
        const quizzes = g.subjects.reduce((n, x) => n + x.quizzes, 0);
        return `<a class="kids-card" href="#/kids/${g.id}" style="--kid:${KID_COLORS[i % KID_COLORS.length]}">
          <span class="kids-num">${arNum(i + 1)}</span>
          <img class="kids-art" src="/img/kids/${g.id}.svg" alt="" width="120" height="120" loading="lazy" />
          <strong>${esc(g.name)}</strong>
          <span class="kids-meta">${arCount(lessons, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" })} · ${arCount(quizzes, { one: "تدريب", two: "تدريبان", few: "تدريبات", many: "تدريبًا" })}</span>
          <span class="kids-go">يلا نبدأ ←</span>
        </a>`;
      }).join("")}
    </div>
    <p class="kids-note">هل ما زلت في مرحلة النمو؟ لا مشكلة — كلما تقدمت في الصف وجدت دروسًا جديدة في انتظارك.</p>
  `;
}

async function kidsGrade(gid) {
  const cat = await getCatalog();
  const g = cat.grades.find((x) => x.id === gid);
  if (!g) { location.hash = "#/kids"; return; }
  const idx = cat.grades.filter((x) => isKidsGrade(x.id)).findIndex((x) => x.id === gid);
  const color = KID_COLORS[(idx < 0 ? 0 : idx) % KID_COLORS.length];
  const subjects = g.subjects.filter((s) => s.id !== "qudurat" && s.id !== "tahsili");
  app.innerHTML = `
    <a class="small kids-back" href="#/kids">← كل الصفوف</a>
    <section class="kids-hero compact" style="--kid:${color}">
      <div class="kids-hero-text">
        <span class="kids-badge">${esc(g.name)}</span>
        <h1>${/^g[1-6]$/.test(g.id) ? "هيا نتعلم ونتسلى 💫" : "اختار المادة وابدأ من الدرس الأول"}</h1>
        <p>اختر المادة التي تحبها وابدأ الدرس الأول، وفي آخر كل درس تدريب صغير يصحح نفسه.</p>
      </div>
      ${/^g[1-6]$/.test(g.id) ? `<div class="kids-mascot" aria-hidden="true"><img src="/img/kids/${g.id}.svg" alt="" width="120" height="120" /></div>` : ""}
    </section>
    <div class="kids-grid subjects">
      ${subjects.map((s, i) => {
        const c = KID_COLORS[i % KID_COLORS.length];
        const art = KID_SUBJECT_ART[s.id];
        const emoji = KID_SUBJECT_EMOJI[s.id] || "✨";
        return `<article class="kids-card subject" style="--kid:${c}">
          ${art ? `<img class="kids-art subj" src="/img/kids/${art}.svg" alt="" width="120" height="120" loading="lazy" />` : `<span class="kids-emoji" aria-hidden="true">${emoji}</span>`}
          <strong>${esc(s.name)}</strong>
          <span class="kids-meta">${arCount(s.lessons, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" })} · ${arCount(s.quizzes, { one: "تدريب", two: "تدريبان", few: "تدريبات", many: "تدريبًا" })}</span>
          ${s.lessonList.length
            ? `<a class="kids-go" href="#/lesson/${s.lessonList[0].id}">افتح الدرس ←</a>`
            : `<span class="kids-soon">قريبًا 🌱</span>`}
        </article>`;
      }).join("")}
    </div>
  `;
}

const SUBJ_ICON = { arabic: "pen", math: "calc", science: "flask", islamic: "mosque", social: "globe", english: "lang", digital: "code", qudurat: "star", tahsili: "cap" };
const subjIcon = (id) => ico(SUBJ_ICON[id] || "book");
const GRADE_STAGE = (id) => (/^g[1-6]$/.test(id) ? "kids" : /^g[7-9]$/.test(id) ? "book" : "cap");
const AR_NUM = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
const arDigits = (n) => String(n).split("").map((d) => AR_NUM[+d] || d).join("");

async function grades() {
  const cat = await getCatalog();
  const cards = cat.grades.map((g) => {
    const lessons = g.subjects.reduce((n, x) => n + x.lessons, 0);
    const quizzes = g.subjects.reduce((n, x) => n + x.quizzes, 0);
    const num = /^g(\d+)$/.exec(g.id);
    const medal = num ? arDigits(num[1]) : "";
    return `<a class="grade-card" href="#/grade/${esc(g.id)}">
      <span class="grade-medal">${medal}<span class="grade-medal-ico">${ico(GRADE_STAGE(g.id))}</span></span>
      <span class="grade-name">${esc(g.name)}</span>
      <span class="grade-meta">${arCount(g.subjects.filter((x) => x.lessons > 0).length, { one: "مادة", two: "مادتان", few: "مواد", many: "مادة" })} · ${arCount(lessons, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" })} · ${arCount(quizzes, { one: "تدريب", two: "تدريبان", few: "تدريبات", many: "تدريبًا" })}</span>
    </a>`;
  }).join("");
  app.innerHTML = `
    ${pgHero("الصفوف والمواد", "اختر صفك ثم المادة، وستجد الدروس والتدريبات مرتبة.", "book")}
    <p class="small">المنصة مرتبة حسب الصف ثم المادة، ومعدّة لتشمل كل المواد والصفوف. المحتوى يتوسع باستمرار وتُضاف إليه دروس وتدريبات جديدة.</p>
    <div class="grade-grid">${cards}</div>`;
}

// ===== الشرح المرئي: مشاهد متحركة على شاشة الدرس مع الشرح المسموع =====
function watchCards(l) {
  const clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
  const cut = (t) => {
    const out = [];
    clean(t).split(/(?<=[.!؟؛:])\s+/).forEach((part) => {
      if (part.length <= 95) { if (part) out.push(part); return; }
      let buf = "";
      part.split(/(?<=،)\s+/).forEach((piece) => {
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

// ===== المشغّل الصغير: يصغّر شرح الدرس المرئي لأسفل الشاشة ويكمل مع التنقل =====
const MINIWATCH = (() => {
  let box = null, ttl = null, sub = null, art = null, prog = null, btn = null, big = null, timer = null;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
  function build() {
    if (box) return;
    box = document.createElement("div");
    box.id = "miniWatch";
    box.className = "mini-watch";
    box.setAttribute("dir", "rtl");
    box.innerHTML = `
      <span class="mw-art" id="mwArt"></span>
      <span class="mw-txt"><b id="mwTitle"></b><span id="mwSub"></span></span>
      <button class="mw-btn" id="mwPlay" type="button" aria-label="تشغيل أو إيقاف">${PLAY}</button>
      <a class="mw-open" id="mwOpen" href="#/">تكبير</a>
      <button class="mw-x" id="mwClose" type="button" aria-label="إغلاق المشغّل">إخفاء</button>
      <span class="mw-bar"><i id="mwProg"></i></span>`;
    document.body.appendChild(box);
    art = box.querySelector("#mwArt");
    ttl = box.querySelector("#mwTitle");
    sub = box.querySelector("#mwSub");
    prog = box.querySelector("#mwProg");
    btn = box.querySelector("#mwPlay");
    big = box.querySelector("#mwOpen");
    btn.addEventListener("click", () => {
      const el = QP.el;
      if (el.paused) { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
      else el.pause();
      sync();
    });
    box.querySelector("#mwClose").addEventListener("click", () => { QP.close(); sync(); });
    timer = setInterval(() => { if (box && box.classList.contains("on")) paint(); }, 600);
  }
  const mmss = (v) => { v = Math.max(0, Math.floor(v || 0)); return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); };
  function paint() {
    if (!box) return;
    const el = QP.el;
    const W = window.__WATCH;
    const dur = el.duration || 0;
    const id = (QP.n || "").indexOf("lesson:") === 0 ? QP.n.slice(7) : "";
    let sceneTitle = QP.title || "شرح الدرس";
    let sceneNo = "";
    if (W && W.id === id && typeof W.scene === "function") {
      const i = W.scene();
      const c = (W.cards || [])[i];
      if (c) { sceneTitle = c.h || sceneTitle; sceneNo = "المشهد " + (i + 1) + " من " + (W.cards || []).length; }
      art.innerHTML = (W.artAt ? W.artAt(i) : "");
    }
    ttl.textContent = sceneTitle;
    sub.textContent = (el.paused ? "متوقف" : "يعمل") + (sceneNo ? " · " + sceneNo : "") + (dur ? " · " + mmss(el.currentTime) + " / " + mmss(dur) : "");
    prog.style.width = dur ? Math.min(100, (el.currentTime / dur) * 100) + "%" : "0%";
    btn.innerHTML = el.paused ? PLAY : PAUSE;
    big.href = "#/watch/" + id;
  }
  function sync() {
    if (box) { box.classList.remove("on"); }
    if (true) return;
    const el = QP.el;
    const id = (QP.n || "").indexOf("lesson:") === 0 ? QP.n.slice(7) : "";
    const now = (location.hash || "#/").replace(/\?.*$/, "");
    const onWatch = id && (now === "#/watch/" + id || now === "#/lesson/" + id);
    const playing = !!(el && el.getAttribute("src") && !el.paused && (el.currentTime > 0 || (el.duration || 0) > 0));
    const show = !!(id && playing && !onWatch);
    if (!show) { if (box) box.classList.remove("on"); return; }
    build();
    paint();
    box.classList.add("on");
  }
  function init() {
    ["play", "pause", "playing", "ended", "loadedmetadata"].forEach((ev) => QP.el.addEventListener(ev, () => setTimeout(sync, 40)));
    QP.sub(() => setTimeout(sync, 40));
    window.addEventListener("hashchange", () => setTimeout(sync, 80));
  }
  return { init, sync, paint };
})();
MINIWATCH.init();

// رسومات متحركة مرتبطة بموضوع الدرس (SVG بسيط، بلا صور ولا تكلفة)
const WART = {
  pillars: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3" stroke-linecap="round"><path d="M20 100h80"/><g class="wa-rise"><path d="M30 96V64"/><path d="M44 96V54"/><path d="M58 96V46"/><path d="M72 96V54"/><path d="M86 96V64"/></g><path d="M24 60h72" opacity=".7"/></g></svg>`,
  fraction: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3"><circle cx="60" cy="60" r="38" class="wa-spin"/><path d="M60 22v76M22 60h76" opacity=".55"/><path d="M60 60V22a38 38 0 0 1 38 38Z" fill="rgba(228,200,120,.25)" stroke="none" class="wa-pulse"/></g></svg>`,
  plant: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3" stroke-linecap="round"><path d="M60 104V52" class="wa-grow"/><path d="M60 72c-14 0-22-8-22-18 12 0 22 6 22 18Z" class="wa-leaf"/><path d="M60 62c14 0 22-8 22-18-12 0-22 6-22 18Z" class="wa-leaf2"/><path d="M40 104h40"/></g></svg>`,
  map: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3" stroke-linecap="round"><path d="M26 34l24-8 20 8 24-8v60l-24 8-20-8-24 8Z"/><path d="M50 26v60M70 34v60" opacity=".5"/><circle cx="60" cy="58" r="7" class="wa-pin"/></g></svg>`,
  letters: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3" stroke-linecap="round"><path d="M30 40h18a10 10 0 0 1 0 20H30z" class="wa-fade1"/><path d="M30 70h30" class="wa-fade2"/><path d="M76 40v30a10 10 0 0 0 20 0" class="wa-fade3"/><circle cx="96" cy="44" r="4" class="wa-fade3"/></g></svg>`,
  water: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3" stroke-linecap="round"><path d="M60 24c10 14 16 22 16 30a16 16 0 1 1-32 0c0-8 6-16 16-30Z" class="wa-pulse"/><path d="M44 92c4-6 8-6 12 0s8 6 12 0 8-6 12 0" class="wa-wave"/></g></svg>`,
  orbit: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3"><circle cx="60" cy="60" r="10"/><ellipse cx="60" cy="60" rx="42" ry="20" class="wa-spin"/><ellipse cx="60" cy="60" rx="42" ry="20" transform="rotate(60 60 60)" opacity=".6"/><circle cx="102" cy="60" r="5" fill="#E4C878" stroke="none" class="wa-orbit"/></g></svg>`,
  book: `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E4C878" stroke-width="3" stroke-linecap="round"><path d="M22 34c10-4 20-4 30 0 10-4 20-4 30 0v52c-10-4-20-4-30 0-10-4-20-4-30 0Z"/><path d="M52 34v52" opacity=".55"/><path d="M30 48h14M30 60h14M62 48h14M62 60h14" class="wa-fade2"/></g></svg>`
};

function watchArt(lesson, i) {
  const hay = ((lesson.title || "") + " " + (lesson.sections || []).map((s) => (s.heading || "") + " " + (s.body || "")).join(" ") + " " + (lesson.tip || "")).slice(0, 900);
  const has = (arr) => arr.some((w) => hay.indexOf(w) >= 0);
  let key = "book";
  if (has(["أركان الإسلام", "الشهادتان", "الصلاة", "الزكاة", "الصوم", "الحج", "الإيمان"])) key = "pillars";
  else if (has(["كسر", "الكسور", "جزء من كل", "بسط", "مقام", "نسبة"])) key = "fraction";
  else if (has(["نبات", "النباتات", "زرع", "ورقة", "جذور", "بذرة", "شجرة"])) key = "plant";
  else if (has(["خريطة", "الخرائط", "موقع", "حدود", "أقاليم", "اتجاه", "وطن", "المملكة"])) key = "map";
  else if (has(["حرف", "الحروف", "كتابة", "إملاء", "همزة", "تنوين", "مد", "كلمة"])) key = "letters";
  else if (has(["وضوء", "الوضوء", "طهارة", "ماء", "غسل", "مطر", "بحر", "سائل"])) key = "water";
  else if (has(["الجهاز", "الخلية", "الذرة", "الكائنات", "الطاقة", "الضوء", "الحواس", "الهضم"])) key = "orbit";
  const variants = { pillars: ["pillars", "pillars"], fraction: ["fraction", "orbit"], plant: ["plant", "water"], map: ["map", "orbit"], letters: ["letters", "book"], water: ["water", "plant"], orbit: ["orbit", "fraction"], book: ["book", "letters"] };
  const pick = (variants[key] || [key])[i % 2] || key;
  return WART[pick] || WART.book;
}

async function watchPage(id) {
  app.innerHTML = `<div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div>`;
  const data = await api("/lessons/" + id);
  const l = data && data.lesson;
  if (!l) { app.innerHTML = `<div class="err">الدرس غير موجود.</div>`; return; }
  const cards = watchCards(l);
  const weight = cards.map((c) => Math.max(20, (c.h + " " + c.b + " " + (c.bullets || []).map((b) => b.t + b.n).join(" ")).length));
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
        <div class="watch-hold" id="wHold" hidden></div>
        <button class="watch-big" id="wBig" type="button" aria-label="ابدأ الشرح المرئي">${ico("play")}<span>ابدأ الشرح المرئي</span></button>
      </div>
      <div class="watch-bar">
        <button class="wbtn" id="wPrev" type="button" aria-label="المشهد السابق">‹</button>
        <button class="wbtn main" id="wPlay" type="button" aria-label="تشغيل">${ico("play")}</button>
        <button class="wbtn" id="wNext" type="button" aria-label="المشهد التالي">›</button>
        <button class="wbtn" id="wRate" type="button" aria-label="سرعة الشرح">٠٫٩×</button>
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
  const quizQs = (data && data.quiz && data.quiz.questions) || [];
  const norm = (t) => String(t || "").replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, "").replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, " ");
  const wordsOf = (t) => new Set(norm(t).split(/\s+/).filter((w) => w.length > 2));
  const overlap = (a, b) => { let n = 0; a.forEach((w) => { if (b.has(w)) n++; }); return n; };
  const cardText = (c) => [c.h, c.b, (c.bullets || []).map((b) => b.t + " " + b.n).join(" ")].join(" ");
  const qForCard = cards.map((c) => {
    const cw = wordsOf(cardText(c));
    let best = null, bestScore = 0;
    quizQs.forEach((q, qi) => {
      const qw = wordsOf(q.q + " " + (q.options || []).join(" ") + " " + (q.why || ""));
      const sc = overlap(cw, qw);
      if (sc > bestScore) { bestScore = sc; best = qi; }
    });
    return bestScore > 0 ? best : -1;
  });
  const usedQ = new Set();
  const holdEl = document.getElementById("wHold");
  const rateBtn = document.getElementById("wRate");
  const RATES = [0.8, 0.9, 1, 1.15];
  let rate = 0.9;
  try { const saved = Number(localStorage.getItem("mk_watch_rate")); if (RATES.includes(saved)) rate = saved; } catch (e) {}
  const applyRate = () => {
    audio.playbackRate = rate;
    try { audio.preservesPitch = true; audio.mozPreservesPitch = true; audio.webkitPreservesPitch = true; } catch (e) {}
    if (rateBtn) rateBtn.textContent = String(rate).replace(".", "٫") + "×";
  };
  const heldAt = new Set();
  const bubbleNow = () => document.getElementById("audioBubble");
  const hideHold = () => {
    if (holdEl) { holdEl.hidden = true; holdEl.innerHTML = ""; }
    const b = bubbleNow(); if (b) b.style.visibility = "";
  };
  const showHold = (i) => {
    if (!holdEl) return;
    const c = cards[i] || {};
    let q = null;
    if (quizQs.length) {
      const hit = qForCard[i];
      if (hit >= 0 && !usedQ.has(hit)) { q = quizQs[hit]; usedQ.add(hit); }
      else {
        const idx = quizQs.findIndex((_, n) => !usedQ.has(n));
        const pick = idx >= 0 ? idx : i % quizQs.length;
        q = quizQs[pick]; usedQ.add(pick);
      }
    }
    holdEl.innerHTML = `
      <div class="hold-card">
        <div class="hold-k">وقفة سؤال وفهم</div>
        <h3>${esc(c.h || "المشهد")}</h3>
        ${q ? `<p class="hold-q">${esc(q.q)}</p>
        <div class="hold-opts">${(q.options || []).map((o, oi) => `<button type="button" class="hold-opt" data-oi="${oi}" data-right="${oi === q.correct ? 1 : 0}">${esc(o)}</button>`).join("")}</div>
        <div class="hold-fb small" id="holdFb"></div>` : `<p class="small">خذ نفسك لحظة، وراجع اللي فات.</p>`}
        <div class="hold-actions">
          <button type="button" class="btn ghost" id="holdAsk">${ico("bot")}<span>اسأل عن هذا الجزء</span></button>
          <button type="button" class="btn lime" id="holdGo">فهمت، كمل ←</button>
        </div>
      </div>`;
    holdEl.hidden = false;
    const b0 = bubbleNow(); if (b0) b0.style.visibility = "hidden";
    holdEl.querySelectorAll(".hold-opt").forEach((b) => b.addEventListener("click", () => {
      const right = b.dataset.right === "1";
      b.classList.add(right ? "good" : "bad");
      const fb = holdEl.querySelector("#holdFb");
      if (fb) fb.innerHTML = (right ? "✓ إجابة صحيحة. " : "✗ ليست الصحيحة. ") + esc(q.why || "");
      if (right) Sound.select();
    }));
    const go = holdEl.querySelector("#holdGo");
    if (go) go.addEventListener("click", () => { hideHold(); audio.play().catch(() => {}); });
    const ask = holdEl.querySelector("#holdAsk");
    if (ask) ask.addEventListener("click", () => { location.hash = "#/assistant?lesson=" + encodeURIComponent(id); });
  };
  let cur = -1;
  const paint = (i) => {
    if (i === cur) return;
    cur = i;
    const c = cards[i] || cards[0];
    const parts = sentences(c);
    sceneEl.innerHTML = `
      <div class="ws-art" aria-hidden="true">${watchArt(l, i)}</div>
      <div class="ws-in">
        <span class="ws-k">${c.k === "tip" ? "خلاصة" : c.k === "title" ? "الدرس" : "مشهد " + (i + 1)}</span>
        ${c.k === "head" ? `<h2 class="ws-big">${esc(c.h)}</h2>` : `<h2>${esc(c.h)}</h2>`}
        ${c.b ? `<p class="${c.b.length > 70 ? "" : "ws-line"}">${esc(c.b)}</p>` : ""}
        ${c.bullets && c.bullets.length ? `<ul>${c.bullets.map((b, n) => `<li style="animation-delay:${0.12 * (n + 1)}s"><b>${esc(b.t)}</b>${b.n ? `<span>${esc(b.n)}</span>` : ""}</li>`).join("")}</ul>` : ""}
      </div>`;
    capEl.textContent = "";
    dots.forEach((d, n) => d.classList.toggle("on", n <= i));
  };
  window.__WATCH = { id, cards, cum, artAt: (i) => watchArt(l, i), scene: () => cur };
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
    const at = idxAt(audio.currentTime);
    if (!audio.paused && at !== cur && at > 0 && at < cards.length && !heldAt.has(at)) {
      heldAt.add(at);
      audio.pause();
      paint(at);
      showHold(at);
    } else if (at !== cur) {
      paint(at);
    }
    playBtn.innerHTML = audio.paused ? ico("play") : ico("pause");
  };
  const start = () => {
    big.classList.add("gone");
    applyRate();
    hideHold();
    const pr = audio.play();
    if (pr && pr.catch) pr.catch(() => {});
    sync();
  };
  applyRate();
  if (rateBtn) rateBtn.addEventListener("click", () => {
    rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    try { localStorage.setItem("mk_watch_rate", String(rate)); } catch (e) {}
    applyRate();
  });
  big.addEventListener("click", start);
  playBtn.addEventListener("click", () => { if (audio.paused) start(); else { audio.pause(); sync(); } });
  document.getElementById("wNext").addEventListener("click", () => {
    if (cur + 1 < cards.length) { const d = audio.duration || 0; if (d) audio.currentTime = cum[cur + 1] * d; heldAt.add(cur + 1); hideHold(); paint(cur + 1); }
  });
  document.getElementById("wPrev").addEventListener("click", () => {
    if (cur > 0) { const d = audio.duration || 0; if (d) audio.currentTime = cum[cur - 1] * d; heldAt.add(cur - 1); hideHold(); paint(cur - 1); }
  });
  ["timeupdate", "play", "pause", "loadedmetadata", "ended"].forEach((ev) => audio.addEventListener(ev, sync));
  try { paint(0); } catch (e) { sceneEl.textContent = String(e && e.stack || e); }
  sync();
  if (!audio.paused) big.classList.add("gone");
}

// ===== أقسام العلوم العربية والشرعية: الأدب والبلاغة والنحو والصرف والأصوات والتجويد والفقه =====
const ULUM = {
  adab: { name: "الأدب العربي", sub: "الشعر والنثر عبر العصور", topics: [
    { t: "الشعر الجاهلي: خصائصه", b: "الشعر الجاهلي أقدم ما وصلنا من الشعر العربي، يقوم على الوزن والقافية، ويُعنى بوصف الصحراء والحيوان، ويفتخر بالفروسية والكرم، ويرثي الأبطال. ومن أشهره المعلقات التي كُتبت بماء الذهب وعلّقت على الكعبة في الرواية المشهورة.", ex: [{ t: "امرؤ القيس وطرفة بن العبد", n: "من أصحاب المعلقات" }, { t: "الوقوف على الأطلال", n: "مطلع كثير من القصائد الجاهلية" }] },
    { t: "الخطابة في صدر الإسلام", b: "ازدهر النثر في صدر الإسلام بالخطابة، لأن الدعوة احتاجت إلى بيان شفوي مؤثر. والخطبة تقوم على مقدمة وحمد لله وصلاة على النبي ثم الموضوع ثم الخاتمة، وتُشترط فيها سلامة اللغة وقوة الحجة وحسن الصوت.", ex: [{ t: "خطب النبي ﷺ في الحج", n: "أساس للخطابة العربية" }, { t: "خطبة الوداع", n: "بيان للحقوق والوصايا" }] },
    { t: "الأدب في العصر العباسي", b: "اتسعت الحياة في العصر العباسي فتنوع الأدب: شعر الغزل والخمريات والزهد، ونثر المقامات والرسائل الديوانية. وظهرت صنعة البديع، واختلط العرب بغيرهم فدخلت ألفاظ جديدة، وصار التصنيع اللغوي علامة على مهارة الكاتب.", ex: [{ t: "المقامات", n: "فن نثري قصصي مسجوع" }, { t: "أبو تمام والمتنبي", n: "من أعلام الشعر العباسي" }] },
    {"t": "المعلقات وأصحابها", "b": "المعلقات قصائد جاهلية طويلة اختيرت لجودتها، وذهب الرواة إلى أنها كُتبت بماء الذهب وعُلّقت على الكعبة. ومن أصحابها المشهورين: امرؤ القيس، وطرفة بن العبد، وزهير بن أبي سلمى، ولبيد بن ربيعة، وعمرو بن كلثوم، وعنترة بن شداد، والحارث بن حلزة.", "ex": [{"t": "قفا نبكِ من ذكرى حبيبٍ ومنزلِ", "n": "مطلع معلقة امرئ القيس"}, {"t": "عفتِ الديارُ محلُّها فمُقامُها", "n": "من معلقة زهير"}], "src": "طبقات فحول الشعراء لابن سلام؛ الأغاني"},
    {"t": "النثر الجاهلي: الخطابة والأمثال", "b": "النثر الجاهلي أقلّ وصولًا من الشعر، وأشهر أنواعه الخطابة والأمثال والحكم والوصايا. وتقوم الخطابة على قوة الحجة وشرف المعنى وجزالة اللفظ، ومن خطبائهم قُسّ بن ساعدة وسُهيل بن عمرو.", "ex": [{"t": "قُسّ بن ساعدة في سوق عكاظ", "n": "من أشهر خطباء الجاهلية"}, {"t": "في التأنّي السلامةُ وفي العجلة الندامة", "n": "مثل جاهلي دارج"}], "src": "تاريخ الأدب العربي لشوقي ضيف"},
    {"t": "الشعر في صدر الإسلام", "b": "تغيّر مضمون الشعر في صدر الإسلام فصار يدافع عن الدعوة ويحرض على الجهاد ويصف الفتوح، وبقي الوزن والقافية. ومن أعلامه حسان بن ثابت وكعب بن زهير وعبد الله بن رواحة، وقلّ الهجاء المقذع واستُبدل بالردّ على المشركين.", "ex": [{"t": "حسان بن ثابت", "n": "شاعر الدعوة والدفاع عن النبي ﷺ"}, {"t": "بانت سعادُ فقلبي اليومَ متبولُ", "n": "لامية كعب بن زهير"}], "src": "الأغاني؛ تاريخ الأدب العربي"},
    {"t": "القرآن الكريم وأثره في الأدب", "b": "القرآن الكريم أعلى نصّ عربي في الفصاحة والبيان، وكان نزوله حدًّا فاصلًا في تاريخ العربية: حفظ اللغة، وأرسى قواعدها، وأعطى النثر العربي نموذجه الأعلى. وقد استفاد الأدباء من أساليبه في الإيجاز والتصوير والتشبيه.", "ex": [{"t": "وإنه لتنزيلُ ربِّ العالمين", "n": "نموذج للفصاحة العليا"}, {"t": "اقرأ باسمِ ربِّك الذي خلق", "n": "أول ما نزل من القرآن"}], "src": "دلائل الإعجاز للجرجاني"},
    {"t": "الحديث النبوي وأثره اللغوي", "b": "الحديث النبوي نصّ فصيح يُعدّ ثاني مصادر البيان بعد القرآن، وقد حفظ العربية في ألفاظها وأساليبها، وأثرى الأدب بالحِكَم والأمثال. وأسلوبه يجمع بين الإيجاز والتصوير وحسن التعليل.", "ex": [{"t": "إنما الأعمالُ بالنياتِ", "n": "حديث جامع في الإيجاز"}, {"t": "من حسنِ إسلامِ المرءِ تركُه ما لا يعنيه", "n": "حديث في الأدب"}], "src": "جواهر البلاغة؛ تاريخ الأدب العربي"},
    {"t": "الأدب في العصر الأموي", "b": "في العصر الأموي ازدهر الشعر السياسي والنقائض بين جرير والفرزدق والأخطل، وظهر الغزل العذري والحضري، ونشأ النثر الديواني والكتابة الرسمية على يد عبد الحميد الكاتب.", "ex": [{"t": "جرير والفرزدق والأخطل", "n": "أطراف النقائض"}, {"t": "عبد الحميد الكاتب", "n": "رائد النثر الديواني"}], "src": "الأغاني؛ تاريخ الأدب العربي"},
    {"t": "الشعر العباسي وأعلامه", "b": "اتسع الشعر العباسي في الأغراض والمعاني، وتنوعت أساليبه بين البديع عند أبي تمام، والجزالة عند البحتري، والحكمة والفخر عند المتنبي، والمجون عند أبي نواس. وظهرت صنعة البديع والتصنيع اللفظي.", "ex": [{"t": "على قدرِ أهلِ العزمِ تأتي العزائمُ", "n": "حكمة المتنبي"}, {"t": "أبو نواس في الخمريات", "n": "غرض عباسي مستحدث"}], "src": "تاريخ الأدب العربي لشوقي ضيف"},
    {"t": "المقامات", "b": "المقامات فنّ نثري قصصي مسجوع، يقوم على راوٍ وبطل يروي مغامراته في مدن مختلفة، ويُظهر فيه الكاتب براعته اللغوية. وأشهرها مقامات بديع الزمان الهمذاني ثم مقامات الحريري، وقد أثرت في السرد العربي.", "ex": [{"t": "حدّثنا عيسى بن هشام", "n": "راوي مقامات الهمذاني"}, {"t": "مقامات الحريري", "n": "بلغت الذروة في الصنعة"}], "src": "الإيضاح؛ تاريخ الأدب العربي"},
    {"t": "الأدب الأندلسي والموشحات", "b": "ازدهر الأدب في الأندلس واتسم بالرقة والوصف للطبيعة، وظهر فنّ الموشح الذي يقوم على أقفال وأدوار ويخرج عن نظام القصيدة التقليدية، وصار له أثر في الشعر الأوروبي.", "ex": [{"t": "ابن زيدون وولادة بنت المستكفي", "n": "من أعلام الأدب الأندلسي"}, {"t": "الموشح", "n": "فن أندلسي مستحدث"}], "src": "تاريخ الأدب العربي؛ الأغاني"},
    {"t": "عصر النهضة الشعرية", "b": "في العصر الحديث قاد محمود سامي البارودي إحياء الشعر العربي على نهج القدماء، ثم سار على أثره أحمد شوقي وحافظ إبراهيم وإسماعيل صبري، فعادت القصيدة العمودية بموضوعات جديدة وطنية واجتماعية.", "ex": [{"t": "أنا البحرُ في أحشائه الدرُّ كامنٌ", "n": "من شعر حافظ إبراهيم"}, {"t": "قم للمعلمِ وفِّه التبجيلا", "n": "شوقي في التعليم"}], "src": "تاريخ الأدب العربي الحديث"},
    {"t": "مدرسة الديوان", "b": "مدرسة الديوان جماعة من النقاد والشعراء أنشأها العقاد والمازني وعبد الرحمن شكري، ثارت على الصنعة والمناسبات، ودعت إلى الشعر الذاتي والتعبير عن الفكر والوجدان، ونقدت مدرسة الإحياء.", "ex": [{"t": "العقاد: «الديوان في الأدب والنقد»", "n": "نقد الشعر التقليدي"}, {"t": "شكري: وحي في الشعر", "n": "دعوة إلى الذاتية"}], "src": "الديوان في الأدب والنقد"},
    {"t": "مدرسة أبولو", "b": "مدرسة أبولو جماعة أدبية أسسها أحمد زكي أبو شادي عام ١٣٥١هـ، وجمعت شعراء من مدارس مختلفة مثل إبراهيم ناجي وعلي محمود طه وأبو القاسم الشابي، ودعت إلى التجديد في الموضوع والصورة والاهتمام بالوجدان الإنساني.", "ex": [{"t": "الشاعرُ والليلُ", "n": "تغليب الوجدان"}, {"t": "أبو القاسم الشابي: إرادة الحياة", "n": "من شعراء أبولو"}], "src": "تاريخ الأدب العربي الحديث"},
    {"t": "الشعر الحر وشعر التفعيلة", "b": "ظهر بعد منتصف القرن العشرين اتجاه إلى تحرير القصيدة من نظام الشطرين، فاعتمد على وحدة التفعيلة بدل البحر الكامل، وعلى الصورة والرمز. ومن روّاده نازك الملائكة وبدر شاكر السياب وصلاح عبد الصبور.", "ex": [{"t": "أنشودة المطر للسياب", "n": "نموذج لشعر التفعيلة"}, {"t": "نازك الملائكة: الكوليرا", "n": "من أوائل قصائد الشعر الحر"}], "src": "تاريخ الأدب العربي الحديث"},
    {"t": "النثر الحديث: المقال والقصة", "b": "تطور النثر الحديث إلى فنون: المقال الصحفي عند مصطفى أمين وأحمد أمين، والقصة القصيرة عند يوسف إدريس ويحيى حقي، والرواية عند نجيب محفوظ، وأدب الطفل، وكتب الرحلات والسير.", "ex": [{"t": "نجيب محفوظ: الثلاثية", "n": "الرواية العربية"}, {"t": "يوسف إدريس: أرخص ليالي", "n": "القصة القصيرة"}], "src": "تاريخ الأدب العربي الحديث"},
    {"t": "المسرح العربي", "b": "المسرح فنّ حديث في الأدب العربي اقتبسه الأدباء عن الغرب في القرن التاسع عشر، ثم أصّلوه. وأبرز أعلامه توفيق الحكيم الذي كتب المسرحية الذهنية والاجتماعية، ومارون النقاش ويعقوب صنوع في البدايات.", "ex": [{"t": "أهل الكهف لتوفيق الحكيم", "n": "مسرحية ذهنية"}, {"t": "مارون النقاش", "n": "من روّاد المسرح العربي"}], "src": "تاريخ الأدب العربي الحديث"},
    {"t": "علم العروض والبحور", "b": "العروض علم يبحث في أوزان الشعر العربي، ووضعه الخليل بن أحمد الفراهيدي. وللشعر ستة عشر بحرًا، منها الطويل والكامل والبسيط والوافر والرمل والخفيف، ويُعرف الوزن بالكتابة العروضية والتقطيع.", "ex": [{"t": "فعولن مفاعيلن فعولن مفاعيلن", "n": "بحر الطويل"}, {"t": "مستفعلن مستفعلن مستفعلن", "n": "بحر الرجز"}], "src": "ميزان الذهب في صناعة شعر العرب"},
    {"t": "الأدب السعودي الحديث", "b": "شهد الأدب في المملكة العربية السعودية نهضة منذ منتصف القرن الماضي: مدرسة المدينة المنورة في القصة والصحافة، وأدباء نجد في الشعر والوصف، ثم انتقل الأدب إلى نادٍ أدبي في الرياض وجدة والدمام، وتنوعت بعده الأجناس الأدبية.", "ex": [{"t": "محمد حسن عواد", "n": "من روّاد مدرسة المدينة"}, {"t": "حمد الجاسر وعبد الله بن خميس", "n": "من أدباء نجد"}], "src": "الموسوعة الأدبية السعودية؛ تاريخ الأدب العربي الحديث"}
  ] },
  balagha: { name: "البلاغة", sub: "التشبيه والاستعارة والكناية", topics: [
    { t: "التشبيه وأركانه", b: "التشبيه عقد مشابهة بين شيئين بأداة. وأركانه أربعة: المشبه، والمشبه به، وأداة التشبيه، ووجه الشبه. ويكون مرسلًا إذا ذُكرت الأداة، ومؤكدًا إذا حُذفت، ومجملًا إذا حُذف وجه الشبه.", ex: [{ t: "العلمُ كالنورِ في الهداية", n: "مشبه: العلم، مشبه به: النور" }, { t: "أنتَ أسدٌ", n: "تشبيه مؤكد حُذفت أداته" }] },
    { t: "الاستعارة", b: "الاستعارة تشبيه حُذف أحد طرفيه مع نقل المعنى. فإن حُذف المشبه به صارت استعارة مكنية، وإن حُذف المشبه صارت تصريحية. وهي أقوى من التشبيه لأنها تُلبس المعنى صورة محسوسة.", ex: [{ t: "طار الخبر في المدينة", n: "استعارة مكنية: شبّه الخبر بالطائر" }, { t: "رأيتُ أسدًا يخطب", n: "استعارة تصريحية: أسد عن خطيب" }] },
    { t: "الكناية والمجاز", b: "الكناية لفظ يُطلق ويُراد لازم معناه مع جواز إرادة الظاهر، مثل: فلان طويل اليد أي كريم أو سارق بحسب السياق. والمجاز المرسل لفظ استُعمل في غير معناه لعلاقة غير المشابهة، كاستعمال اليد بمعنى النعمة.", ex: [{ t: "بين يديه", n: "كناية عن القرب والقدرة" }, { t: "شربت ماء النيل", n: "مجاز مرسل، الكل بمعنى الجزء" }] },
    {"t": "الفصاحة والبلاغة", "b": "الفصاحة في المفرد سلامته من تنافر الحروف والغرابة ومخالفة القياس، وفي الكلام خلوصه من ضعف التأليف والتعقيد. والبلاغة مطابقة الكلام لمقتضى الحال مع فصاحته، فهي في المتكلم ملكة وفي الكلام وصف.", "ex": [{"t": "فصاحة المفرد: بيتٌ لا حروفه متنافرة", "n": "فصاحة اللفظ"}, {"t": "بلاغة الكلام: مطابقته لمقتضى الحال", "n": "بلاغة المتكلم"}], "src": "جواهر البلاغة للهاشمي"},
    {"t": "التشبيه البليغ والتمثيلي", "b": "التشبيه البليغ ما حُذفت منه الأداة ووجه الشبه فصار طرفاه كأنهما شيء واحد. والتمثيلي ما كان وجه الشبه فيه منتزعًا من متعدد، فيصلح أن يقال في كل ما يجري مجراه.", "ex": [{"t": "محمدٌ أسدٌ", "n": "تشبيه بليغ حُذفت الأداة والوجه"}, {"t": "كأنه يبني قصورًا في الهواء", "n": "تشبيه تمثيلي وجهه منتزع من متعدد"}], "src": "الإيضاح في علوم البلاغة للقزويني"},
    {"t": "أقسام الاستعارة", "b": "الاستعارة باعتبار ما يلائم المستعار منه تُقسم إلى مرشحة إذا ذُكر معها ما يلائم المشبه به، ومجردة إذا ذُكر معها ما يلائم المشبه، ومطلقة إذا خلت من الاثنين. وباعتبار الطرفين تكون تصريحية أو مكنية.", "ex": [{"t": "طار الخبرُ في المدينةِ بجناحيه", "n": "استعارة مرشحة: «بجناحيه»"}, {"t": "رأيتُ أسدًا يخطبُ على الناس", "n": "استعارة مجردة: «يخطب»"}], "src": "الإيضاح؛ أسرار البلاغة للجرجاني"},
    {"t": "المجاز المرسل وعلاقاته", "b": "المجاز المرسل لفظ استُعمل في غير ما وُضع له لعلاقة غير المشابهة. ومن علاقاته: السببية، والمسببية، والجزئية، والكلية، والحالية، والمحلية. وتُذكر العلاقة عند الإعراب غالبًا.", "ex": [{"t": "رعينا الغيثَ", "n": "مجاز مرسل بعلاقة السببية"}, {"t": "جاء القومُ بحرُهم", "n": "مجاز بعلاقة الحالية"}], "src": "جواهر البلاغة"},
    {"t": "أنواع الكناية", "b": "الكناية لفظ يُراد به لازم معناه مع جواز إرادة الظاهر. وهي قريبة إذا كان اللازم قريبًا واضحًا، وبعيدة إذا احتاجت إلى تأمل، وتعريض إذا خفي المقصود وطُلب من السامع فهمه من السياق.", "ex": [{"t": "فلانٌ طويلُ اليدِ", "n": "كناية عن الكرم أو السرقة بحسب السياق"}, {"t": "فلانٌ كثيرُ الرمادِ", "n": "كناية بعيدة عن الكرم"}], "src": "الإيضاح للقزويني"},
    {"t": "علم المعاني: الخبر والإنشاء", "b": "علم المعاني يبحث في مطابقة الكلام لمقتضى الحال. والكلام عنده قسمان: خبر يحتمل الصدق والكذب لذاته، وإنشاء لا يحتملهما كالأمر والنهي والاستفهام والتمني والنداء.", "ex": [{"t": "العلمُ نورٌ", "n": "خبر"}, {"t": "اجتهدْ في درسِك", "n": "إنشاء طلبي"}], "src": "دلائل الإعجاز للجرجاني"},
    {"t": "أقسام الخبر", "b": "الخبر يُلقى على ثلاثة أضرب: ابتدائي إذا كان المخاطب خالي الذهن، وطلبي إذا كان مترددًا فيُؤكَّد بمؤكد واحد، وإنكاري إذا كان منكرًا فيُؤكَّد بمؤكدين أو أكثر.", "ex": [{"t": "محمدٌ مجتهدٌ", "n": "خبر ابتدائي بلا توكيد"}, {"t": "إنّ محمدًا لمجتهدٌ", "n": "خبر إنكاري بمؤكدين"}], "src": "الإيضاح؛ جواهر البلاغة"},
    {"t": "أغراض الخبر", "b": "قد يُلقى الخبر لإفادة المخاطب الحكم، وقد يُلقى لازم الفائدة كالاسترحام والتحسر والفخر والتحريض. ويُعرف الغرض من سياق الكلام وقرائن الحال. ومن أغراضه أيضًا: إظهار الضعف، والفرح، والتوبيخ، وإرادة الاستدلال على جهل المخاطب، كما في قوله تعالى: «إنك أنت العليم الحكيم».", "ex": [{"t": "إني لأرجو رحمتَك", "n": "خبر غرضه الاسترحام"}, {"t": "وإنا لصابرون", "n": "خبر غرضه الفخر"}], "src": "دلائل الإعجاز"},
    {"t": "القصر وطرقه", "b": "القصر تخصيص شيء بشيء بطريق من الطرق. وطرقه: النفي والاستثناء، وإنما، والعطف ببل أو لكن أو لا، والتقديم. وهو قصر موصوف على صفة أو صفة على موصوف، حقيقي أو إضافي.", "ex": [{"t": "وما محمدٌ إلا رسولٌ", "n": "قصر بال نفي والاستثناء"}, {"t": "إنما أنت نذيرٌ", "n": "قصر بـ«إنما»"}], "src": "الإيضاح في علوم البلاغة"},
    {"t": "التقديم والتأخير", "b": "التقديم والتأخير من أساليب المعاني، يُقصد به الاهتمام بالمقدم، أو التخصيص، أو التشويق، أو مراعاة النظم والوزن. ويُقدَّر المحذوف أو المؤخر بحسب السياق.", "ex": [{"t": "وبالوالدين إحسانًا", "n": "تقديم للاهتمام والتعظيم"}, {"t": "وما أرسلناك إلا رحمةً للعالمين", "n": "تقديم وتأخير في النظم"}], "src": "دلائل الإعجاز"},
    {"t": "الحذف والذكر", "b": "الحذف ترك شيء من الكلام لدليل عليه، ويكون للاختصار أو الاحتراس أو التهويل أو الإيجاز. والذكر خلافه، وكل منهما يقتضيه المقام، وقد يكون الحذف أبلغ من الذكر.", "ex": [{"t": "قالت: يا ليتني لم أُحسن إليه", "n": "حذف جواب الشرط للتهويل"}, {"t": "فقلنا اضرب بعصاك الحجر", "n": "ذكر الفعل لإظهار العناية"}], "src": "الإيضاح؛ أسرار البلاغة"},
    {"t": "الفصل والوصل", "b": "الوصل عطف جملة على أخرى بالواو، ويكون إذا اتحدت الجملتان خبرًا أو إنشاءً مع وجود مناسبة. والفصل ترك العطف، ويكون إذا كملت الجملة أو اتحدتا لفظًا أو كان بينهما كمال الاتصال.", "ex": [{"t": "جاء زيدٌ وقام عمرٌو", "n": "وصل لتغاير الجملتين"}, {"t": "العلمُ نورٌ، الجهلُ ظلامٌ", "n": "فصل لكمال الاتصال"}], "src": "الإيضاح للقزويني"},
    {"t": "الإيجاز والإطناب والمساواة", "b": "الإيجاز أداء المعنى بأقل مما يُؤدّى به عادة، ويكون بالحذف أو بالقصر. والإطناب زيادة اللفظ لفائدة، والمساواة أن يكون اللفظ بقدر المعنى. وكلها بحسب مقتضى الحال.", "ex": [{"t": "وقيل: يا أرضُ ابلعي ماءَك", "n": "إيجاز بالحذف"}, {"t": "فأما اليتيمَ فلا تقهر", "n": "إطناب بتكرار المعنى وتقريره"}], "src": "جواهر البلاغة"},
    {"t": "الطباق والمقابلة", "b": "الطباق الجمع بين اللفظين المتضادين في المعنى، ويكون إيجابًا إذا لم يكن بينهما نفي، وسلبًا إذا وُجه أحدهما بنفي. والمقابلة أن يُؤتى بمعنيين أو أكثر ثم بما يقابلها على الترتيب.", "ex": [{"t": "وتحسبهم أيقاظًا وهم رقودٌ", "n": "طباق بين الإيقاظ والرقود"}, {"t": "فليضحكوا قليلًا وليبكوا كثيرًا", "n": "مقابلة بين الضحك والبكاء والقلة والكثرة"}], "src": "الإيضاح؛ البلاغة الواضحة"},
    {"t": "الجناس", "b": "الجناس تشابه لفظين في اللفظ واختلافهما في المعنى. فإن اتفقا في نوع الحروف وعددها وهيئتها فهو تام، وإن اختلفا في أحدهما فهو ناقص. ويُسمّى مشابهًا إذا كان الاختلاف في الحروف.", "ex": [{"t": "صليتُ المغربَ في المغربِ", "n": "جناس تام باتفاق اللفظين"}, {"t": "وهم ينهون عنه وينأون عنه", "n": "جناس ناقص في الحرفين"}], "src": "جواهر البلاغة"},
    {"t": "السجع", "b": "السجع توافق الفاصلتين في النثر على حرف واحد، ويكون في النثر كما تكون القافية في الشعر. وأحسنه ما تساوت فيه الفاصلتان عددًا وحروفًا، ويُستحسن تركه في المقامات الجدية المهمة.", "ex": [{"t": "الحمدُ لله الذي علا فقهر، وملك فقدر", "n": "سجع بتوافق الفاصلتين"}, {"t": "فيها سرورٌ وحبورٌ", "n": "سجع على حرف الراء"}], "src": "الإيضاح؛ البلاغة الواضحة"},
    {"t": "رد العجز على الصدر", "b": "رد العجز على الصدر أن يجتمع اللفظان المكرران أو المتجانسان في أول الكلام وآخره، فيكون أحدهما في الصدر والآخر في العجز، وهو من المحسنات اللفظية. ويكون في البيت من الشعر كما يكون في النثر، ويكثر منه البديعيون في المقامات والرسائل.", "ex": [{"t": "بالعلمِ تعلو الأممُ وبالعلمِ تُبنى القمم", "n": "تكرار «العلم» في الصدر والعجز"}, {"t": "الصدقُ نجاةٌ والصدقُ منجاةٌ", "n": "جناس بين الصدر والعجز"}], "src": "جواهر البلاغة"},
    {"t": "التورية", "b": "التورية أن يُذكر لفظ له معنيان: قريب ظاهر غير مقصود، وبعيد خفي هو المقصود، فيُفهم السامع القريب أولًا ثم ينصرف إلى البعيد. وهي من المحسنات المعنوية. وسميت بذلك لأنها تُوَرّي عن المقصود أي تُخفيه، وتُستعمل في المدح والهجاء والفخر، وهي من المحسنات المعنوية.", "ex": [{"t": "هو حيوانٌ ناطقٌ", "n": "تورية: ظاهرها الحس، والمراد المخلوق الحيّ"}, {"t": "جاء البدرُ إلى الدار", "n": "تورية في «البدر» بين القمر والوجيه"}], "src": "الإيضاح للقزويني"},
    {"t": "الالتفات", "b": "الالتفات العدول عن ضمير إلى ضمير آخر أو عن أسلوب إلى أسلوب في أثناء الكلام، كالانتقال من الخطاب إلى الغيبة أو العكس، لتنشيط السامع وإثارة انتباهه. ومن صوره: العدول من الإفراد إلى الجمع، ومن الماضي إلى المضارع، لتنشيط السامع وتجديد نشاطه.", "ex": [{"t": "حتى إذا كنتم في الفلكِ وجرينَ بهم", "n": "التفات من الخطاب إلى الغيبة"}, {"t": "إياك نعبدُ", "n": "التفات من الغيبة إلى الخطاب في السورة"}], "src": "دلائل الإعجاز؛ الإيضاح"},
    {"t": "أسلوب الحكيم", "b": "أسلوب الحكيم تلقّي المخاطب بغير ما يطلب، لتنبيهه إلى أن الأولى أن يسأل عن غيره، أو لصرف السؤال إلى ما هو أنفع له. وهو من الأساليب البلاغية العالية.", "ex": [{"t": "يسألونك عن الأهلّة قل هي مواقيتُ للناس", "n": "إجابة السؤال ببيان فائدة الأهلّة لا سبب تغيرها"}, {"t": "قال: كيف حالك؟ قال: الحمد لله الذي بنعمته تتم الصالحات", "n": "صرف السؤال إلى الشكر"}], "src": "الإيضاح؛ جواهر البلاغة"}
  ] },
  nahw: { name: "النحو", sub: "الجملة والعوامل", topics: [
    { t: "المبتدأ والخبر", b: "الجملة الاسمية تبدأ باسم، وتتكون من مبتدأ مرفوع وخبر مرفوع يُتمّ معناه. ويطابق الخبر المبتدأ في الإفراد والتثنية والجمع والتذكير والتأنيث.", ex: [{ t: "الطالبُ مجتهدٌ", n: "مبتدأ وخبر مرفوعان" }, { t: "المعلمان حاضران", n: "تطابق في التثنية" }] },
    { t: "كان وأخواتها", b: "كان وأخواتها أفعال ناقصة تدخل على الجملة الاسمية فترفع المبتدأ ويسمى اسمها، وتنصب الخبر ويسمى خبرها. وأخواتها: أصبح، أضحى، أظل، أمسى، بات، صار، ليس، ما زال، ما دام.", ex: [{ t: "كان الجوُّ باردًا", n: "الجوُّ: اسم كان مرفوع، باردًا: خبرها منصوب" }, { t: "أصبح الطالبُ نشيطًا", n: "عملت عمل كان" }] },
    { t: "إنّ وأخواتها", b: "إنّ وأخواتها حروف ناسخة تنصب المبتدأ ويسمى اسمها، وترفع الخبر ويسمى خبرها. وأخواتها: أنّ، كأنّ، لكنّ، ليت، لعلّ. ولكل حرف معنى: التوكيد، والتشبيه، والاستدراك، والتمني، والترجي.", ex: [{ t: "إنّ العلمَ نورٌ", n: "العلمَ: اسم إنّ منصوب" }, { t: "ليت الشبابَ عائدٌ", n: "التمني" }] },
    {"t": "الإعراب والبناء", "b": "الإعراب تغيّر آخر الكلمة بتغيّر موقعها في الجملة، والبناء لزوم آخر الكلمة حالة واحدة مهما تغيّر موقعها. فالمعرب يُرفع ويُنصب ويُجر بحسب العامل، والمبني يبقى على حاله مثل أسماء الإشارة والأسماء الموصولة وأكثر الحروف والفعل الماضي.", "ex": [{"t": "جاء الطالبُ / رأيتُ الطالبَ", "n": "تغيّر الآخر بتغيّر الموقع"}, {"t": "هذا كتابُ الطالبِ", "n": "«هذا» اسم إشارة مبني"}], "src": "شرح ابن عقيل على الألفية"},
    {"t": "الفاعل", "b": "الفاعل اسم مرفوع يدل على من وقع منه الفعل أو قام به، ويبقى الفعل معه مفردًا في المثنى والجمع. ويكون الفاعل اسمًا ظاهرًا أو ضميرًا متصلًا أو مستترًا أو مصدرًا مؤولًا.", "ex": [{"t": "حضر الطالبان", "n": "الفعل بقي مفردًا مع المثنى"}, {"t": "كتبتُ الدرسَ", "n": "التاء ضمير في محل رفع فاعل"}], "src": "شرح ابن عقيل؛ أوضح المسالك لابن هشام"},
    {"t": "نائب الفاعل", "b": "عند بناء الفعل للمجهول يُحذف الفاعل وينوب عنه المفعول به فيُرفع ويسمى نائب الفاعل. ويُضم أول الماضي ويُكسر ما قبل آخره، ويُضم أول المضارع ويُفتح ما قبل آخره.", "ex": [{"t": "كُتِبَ الدرسُ", "n": "الدرس: نائب فاعل مرفوع"}, {"t": "يُشرَحُ الدرسُ", "n": "مضارع مبني للمجهول"}], "src": "أوضح المسالك؛ جامع الدروس العربية"},
    {"t": "المفعول به", "b": "المفعول به اسم منصوب يدل على ما وقع عليه فعل الفاعل. وقد يكون اسمًا ظاهرًا أو ضميرًا أو جملة، والأصل أن يتأخر عن الفاعل، وقد يتقدم للعناية به. وقد يكون جملة مثل: «قال إني عبدُ الله»، أو مصدرًا مؤولًا، ويتعدد في بعض الأفعال نحو: أعطيتُ الفقيرَ درهمًا.", "ex": [{"t": "قرأ الطالبُ الكتابَ", "n": "الكتابَ: مفعول به منصوب"}, {"t": "ظننتُ الجوَّ باردًا", "n": "فعل ناسخ نصب مفعولين"}], "src": "شرح ابن عقيل"},
    {"t": "ظن وأخواتها", "b": "أفعال القلوب تنصب مفعولين أصلهما مبتدأ وخبر، وهي قسمان: أفعال اليقين مثل علم ورأى ووجد ودرى وتعلّم، وأفعال الرجحان مثل ظن وحسب وخال وزعم وعدّ. وقد تُلغى إذا وقعت في وسط الكلام أو آخره فتعود الجملة مبتدأ وخبرًا.", "ex": [{"t": "ظننتُ الامتحانَ سهلًا", "n": "مفعولان: الامتحانَ سهلًا"}, {"t": "العلمُ نافعٌ ظننتُ", "n": "إلغاء العمل لتوسط الفعل"}], "src": "شرح ابن عقيل؛ النحو الوافي"},
    {"t": "كاد وأخواتها", "b": "أفعال ناقصة مرفوعة الاسم منصوبة الخبر، وخبرها جملة فعلية فعلها مضارع. وتنقسم إلى المقاربة (كاد، أوشك، كرب) والرجاء (عسى، حرى، اخلولق) والشروع (بدأ، أخذ، شرع، طفق، جعل). ويغلب اقتران خبر عسى وأوشك بـ«أن»، وتجريد خبر كاد منها في الغالب.", "ex": [{"t": "كاد المطرُ ينزلُ", "n": "مقاربة، والخبر بلا «أن»"}, {"t": "عسى اللهُ أن يشفيك", "n": "رجاء، والخبر مقترن بـ«أن»"}], "src": "جامع الدروس العربية للغلاييني"},
    {"t": "المفعول المطلق", "b": "المفعول المطلق مصدر منصوب من لفظ عاملِه، يُذكر لتوكيد الفعل أو لبيان نوعه أو عدده. وينوب عنه ما يدل على معناه مثل «كل» و«بعض» و«أيّ»، واسم المصدر. وهو ثلاثة أنواع: مؤكد لعامله، ومبيّن للنوع، ومبيّن للعدد.", "ex": [{"t": "فرحتُ فرحًا", "n": "توكيد الفعل"}, {"t": "سجدَ سجدتين", "n": "بيان العدد"}], "src": "شرح ابن عقيل"},
    {"t": "المفعول لأجله", "b": "المفعول لأجله مصدر منصوب يبيّن سبب حدوث الفعل، ويُشترط أن يتحد مع الفعل في الزمن والفاعل. فإن فُقد أحد الشرطين جُرّ بالحرف المناسب كاللام أو «من» أو «في».", "ex": [{"t": "قمتُ إجلالًا للمعلمِ", "n": "مصدر يبيّن سبب القيام"}, {"t": "جئتُ للدراسةِ", "n": "جُرّ باللام لفقد شرط"}], "src": "أوضح المسالك"},
    {"t": "المفعول فيه (الظرف)", "b": "المفعول فيه اسم زمان أو مكان منصوب يتضمن معنى «في». فظرف الزمان مثل: يومَ، ليلًا، ساعةً، وظرف المكان مثل: أمامَ، خلفَ، عندَ، فوقَ. وقد يُجر بمن إذا أُريدت بداية الغاية.", "ex": [{"t": "صمتُ يومَ الاثنين", "n": "ظرف زمان منصوب"}, {"t": "جلستُ أمامَ البيتِ", "n": "ظرف مكان منصوب"}], "src": "شرح قطر الندى لابن هشام"},
    {"t": "الحال", "b": "الحال اسم منصوب يبيّن هيئة صاحبه وقت وقوع الفعل، وصاحبها هو الفاعل أو المفعول به. وتأتي مفردة أو جملة أو شبه جملة، وقد تكون جامدة تُؤوّل بالمشتق مثل: جاء زيدٌ رَكْبًا.", "ex": [{"t": "جاء الطالبُ مسرورًا", "n": "هيئة الفاعل"}, {"t": "شربتُ الماءَ صافيًا", "n": "هيئة المفعول"}], "src": "شرح ابن عقيل"},
    {"t": "التمييز", "b": "التمييز اسم منصوب يرفع الإبهام عن مقدار ما قبله أو عن نسبة. فنوعه الأول تمييز الذات ويأتي بعد عدد أو كيل أو وزن أو مساحة، والثاني تمييز النسبة ويأتي بعد جملة لبيان ما فيها من إبهام.", "ex": [{"t": "اشتريتُ رطلًا عسلًا", "n": "تمييز ذات بعد مقدار"}, {"t": "طاب محمدٌ نفسًا", "n": "تمييز نسبة"}], "src": "جامع الدروس العربية"},
    {"t": "المستثنى بإلا", "b": "إن كان الكلام تامًّا موجبًا وجب نصب المستثنى، وإن كان تامًّا منفيًّا جاز نصبه أو إتباعه على البدلية، وإن كان ناقصًا منفيًّا أُعرب ما بعد «إلا» بحسب موقعه في الجملة.", "ex": [{"t": "حضر الطلابُ إلا زيدًا", "n": "تام موجب: وجب النصب"}, {"t": "ما حضر أحدٌ إلا زيدٌ", "n": "ناقص منفي: فاعل مرفوع"}], "src": "أوضح المسالك"},
    {"t": "المنادى", "b": "المنادى منصوب دائمًا لأنه مفعول به لفعل محذوف تقديره «أُنادي»، إلا المفرد العلم والنكرة المقصودة فيُبنيان على ما يُرفعان به. وأنواعه خمسة: مفرد علم، ونكرة مقصودة، ونكرة غير مقصودة، ومضاف، وشبيه بالمضاف.", "ex": [{"t": "يا طالبُ اجتهدْ", "n": "مبني على الضم في محل نصب"}, {"t": "يا عبدَ اللهِ", "n": "مضاف منصوب"}], "src": "شرح ابن عقيل"},
    {"t": "لا النافية للجنس", "b": "«لا» النافية للجنس تعمل عمل «إنّ» فتنصب الاسم وترفع الخبر. ويكون اسمها مبنيًّا على الفتح إذا كان مفردًا، ومنصوبًا إذا كان مضافًا أو شبيهًا بالمضاف. ويُشترط لعملها أن يكون اسمها وخبرها نكرتين، وألّا يفصل بينها وبين اسمها فاصل، وألّا تسبق بحرف جر.", "ex": [{"t": "لا طالبَ مهملٌ", "n": "اسم «لا» مبني على الفتح"}, {"t": "لا صاحبَ علمٍ مذمومٌ", "n": "مضاف منصوب"}], "src": "أوضح المسالك"},
    {"t": "الإضافة", "b": "الإضافة نسبة بين اسمين: الأول مضاف لا يُنوّن ولا تدخله «أل»، والثاني مضاف إليه مجرور. ومعانيها: الملكية، والاختصاص، والتبيين. والمضاف إلى نكرة يبقى نكرة.", "ex": [{"t": "كتابُ الطالبِ", "n": "إضافة ملكية"}, {"t": "خاتمُ حديدٍ", "n": "إضافة تبيين للمادة"}], "src": "شرح قطر الندى"},
    {"t": "النعت", "b": "النعت تابع يوضّح منعوته ويتبعه في الإعراب والتعريف والتنكير والعدد والجنس. والنعت السببي يرفع اسمًا ظاهرًا بعده مشتملًا على ضمير يعود على المنعوت. وقد يكون النعت جملة أو شبه جملة، مثل: جاء طالبٌ يبتسم، ورأيتُ رجلًا في الدار.", "ex": [{"t": "جاء طالبٌ مجتهدٌ", "n": "نعت حقيقي يتبع منعوته"}, {"t": "رأيتُ رجلًا حسنًا خلقُه", "n": "نعت سببي رفع «خلقُه»"}], "src": "شرح ابن عقيل"},
    {"t": "العطف", "b": "العطف تابع يتوسط بينه وبين متبوعه حرف من حروف العطف: الواو، الفاء، ثم، أو، أم، بل، لكن، حتى، لا. ويكون عطف نسق بتكرار العامل، أو عطف بيان بلا حرف. ويُشترط في العطف بالحرف أن يتحد المعطوف والمعطوف عليه في الحكم الإعرابي، وقد يكون المعطوف اسمًا أو فعلًا أو جملة.", "ex": [{"t": "جاء محمدٌ وعليٌّ", "n": "عطف نسق بالواو"}, {"t": "ما جاء زيدٌ بل عمرٌو", "n": "«بل» عطف مع إضراب"}], "src": "جامع الدروس العربية"},
    {"t": "البدل والتوكيد", "b": "البدل تابع يحل محل متبوعه في الإعراب، وأنواعه: بدل مطابق، وبدل بعض من كل، وبدل اشتمال. والتوكيد نوعان: لفظي بتكرار اللفظ، ومعنوي بألفاظ: نفس، عين، كل، جميع، كلا، كلتا.", "ex": [{"t": "جاء أخوك محمدٌ", "n": "بدل مطابق"}, {"t": "حضر الطلابُ كلُّهم", "n": "توكيد معنوي بلفظ «كل»"}], "src": "أوضح المسالك"},
    {"t": "أدوات الشرط الجازمة", "b": "أدوات الشرط الجازمة تجزم فعلين: فعل الشرط وجوابه، وهي: إن، من، ما، مهما، متى، أيّان، أين، حيثما، كيفما، أيّ. وإذا كان جواب الشرط جملة اسمية أو طلبية اقترن بالفاء.", "ex": [{"t": "إن تدرسْ تنجحْ", "n": "جزم فعل الشرط وجوابه"}, {"t": "من يجتهدْ فله جائزةٌ", "n": "الجواب اسمي مقترن بالفاء"}], "src": "شرح ابن عقيل"},
    {"t": "الإعراب بالحروف", "b": "بعض الأسماء تُعرب بالحروف: فالمثنى يرفع بالألف وينصب ويجر بالياء، وجمع المذكر السالم بالواو رفعًا وبالياء نصبًا وجرًّا، وجمع المؤنث السالم يرفع بالضمة وينصب ويجر بالكسرة. والأسماء الخمسة: أب، أخ، حم، فو، ذو ترفع بالواو وتنصب بالألف وتجر بالياء بشروط.", "ex": [{"t": "جاء المعلمان / رأيتُ المعلمين", "n": "تثنية: ألف رفعًا وياء نصبًا"}, {"t": "سلّمتُ على أبيك", "n": "الأسماء الخمسة تُجر بالياء"}], "src": "شرح ابن عقيل"},
    {"t": "الممنوع من الصرف", "b": "الممنوع من الصرف اسم لا يقبل التنوين ويُجر بالفتحة نيابة عن الكسرة. ويُمنع لعلمية أو وصفية مع سبب آخر، أو لسبب واحد يقوم مقام سببين مثل صيغة منتهى الجموع ووزن الفعل.", "ex": [{"t": "صلّيتُ في مساجدَ كثيرةٍ", "n": "صيغة منتهى الجموع تُجر بالفتحة"}, {"t": "سلّمتُ على فاطمةَ", "n": "علمية وتأنيث"}], "src": "أوضح المسالك"},
    {"t": "الضمائر", "b": "الضمير نوعان: منفصل يستقل بنطقه مثل: أنا، هو، هم، ومتصل لا يُنطق وحده مثل: تاء الفاعل وكاف الخطاب وهاء الغيبة. وينقسم إلى بارز ومستتر، والمستتر لا محل له من الإعراب.", "ex": [{"t": "هو مجتهدٌ", "n": "ضمير منفصل في محل رفع مبتدأ"}, {"t": "كتبتُ الدرسَ", "n": "تاء متصلة في محل رفع فاعل"}], "src": "جامع الدروس العربية"},
    {"t": "الأمر والنهي والاستفهام", "b": "الأمر طلب الفعل بفعل الأمر أو بلام الأمر، والنهي طلب الترك بـ«لا» الناهية الجازمة. والاستفهام بهل والهمزة وأدوات أخرى، فالهمزة تطلب التصديق أو التصور، و«هل» تطلب التصديق وحده.", "ex": [{"t": "اكتبْ درسَك", "n": "أمر مبني على السكون"}, {"t": "أأنتَ المسافرُ؟", "n": "همزة للتصور مع إعادة الأداة"}], "src": "شرح قطر الندى"}
  ] },
  sarf: { name: "الصرف", sub: "الميزان والاشتقاق", topics: [
    { t: "الميزان الصرفي", b: "الميزان الصرفي طريقة لوزن الكلمة بمقابلة حروفها بأصول «فعل». فحروف الكلمة الأصلية تقابل الفاء والعين واللام، وما زاد يُكتب بلفظه. ويُكشف بالوزن عن أصالة الحروف وزيادتها.", ex: [{ t: "كَتَبَ على وزن فَعَلَ", n: "ثلاثي مجرد" }, { t: "اسْتَخْرَجَ على وزن اسْتَفْعَلَ", n: "فيه زيادة" }] },
    { t: "المجرد والمزيد", b: "الفعل المجرد ما كانت كل حروفه أصلية، والمزيد ما زيد فيه حرف أو أكثر. والزيادة تغيّر المعنى: (خرج) و(أخرج) و(استخرج) و(تخرّج)، فكل زيادة تضيف معنى جديدًا.", ex: [{ t: "علِمَ / أعلَمَ / استعلمَ", n: "تدرج في المعنى" }, { t: "كسَرَ / انكسرَ", n: "المطاوعة" }] },
    { t: "الاشتقاق وأنواعه", b: "الاشتقاق أخذ كلمة من أخرى مع تناسب المعنى. فالصغير مشتق من الصغر، والاسم المشتق أنواع: اسم الفاعل، واسم المفعول، وصيغة المبالغة، واسم التفضيل، والصفة المشبهة.", ex: [{ t: "كاتب من كتب", n: "اسم فاعل" }, { t: "مكتوب من كتب", n: "اسم مفعول" }] },
    {"t": "أوزان الثلاثي المجرد", "b": "الثلاثي المجرد ثلاثة أوزان: فَعَلَ، وفَعِلَ، وفَعُلَ. وأكثر ما يكون فَعَلَ متعديًا ويأتي لازمًا، وكل ما جاء على فَعِلَ لازم في الغالب، وكذا فَعُلَ إلا ما شذّ، والأفعال الدالة على الألوان والعيوب والطبائع تكون من فَعِلَ وفَعُلَ غالبًا.", "ex": [{"t": "ضربَ / جلسَ", "n": "فَعَلَ بين المتعدي واللازم"}, {"t": "حسُنَ وجمُلَ", "n": "فَعُلَ للطبائع والغرائز"}], "src": "شذا العرف في فن الصرف للحموي"},
    {"t": "أوزان الرباعي المجرد والمزيد", "b": "الرباعي المجرد وزن واحد هو فَعْلَلَ، وله ملحقات مثل فَعْلَلَى وافْعَلَلّ. وأوزانه المزيدة: تَفَعْلَلَ، وافْعَنْلَلَ، وافْعَلَلَّ، مثل تدحرجَ واقشعرّ واطمأنّ.", "ex": [{"t": "دحرجَ الحجرَ", "n": "فَعْلَلَ رباعي مجرد"}, {"t": "اطمأنّ القلبُ", "n": "افْعَلَلَّ مزيد بحرفين"}], "src": "شذا العرف؛ الممتع في التصريف"},
    {"t": "أوزان المزيد الثلاثي ومعانيها", "b": "زيادات الثلاثي ثلاثة أنواع: زيادة حرف (فعَّلَ، أفعلَ، فاعلَ)، وزيادة حرفين (تفعَّلَ، تفاعلَ، انفعلَ، افتعلَ)، وزيادة ثلاثة (استفعلَ). ولكل وزن معنى: التكثير والتعدية، والمشاركة، والمطاوعة، والطلب.", "ex": [{"t": "أكرمَ الضيفَ", "n": "أفعلَ للتعدية"}, {"t": "استخرجَ الماءَ", "n": "استفعلَ للطلب"}], "src": "شذا العرف في فن الصرف"},
    {"t": "معاني صيغ المزيد", "b": "«فعَّلَ» للتكثير والتعدية، و«أفعلَ» للتعدية ولدخول الشيء في أصل معناه، و«فاعلَ» للمشاركة بين اثنين، و«تفعَّلَ» للمطاوعة والتكلف، و«تفاعلَ» للمشاركة، و«انفعلَ» و«افتعلَ» للمطاوعة، و«استفعلَ» للطلب.", "ex": [{"t": "علَّمَ الطلابَ", "n": "فعَّلَ للتكثير"}, {"t": "شاركَ زميلَه", "n": "فاعلَ للمشاركة"}], "src": "جامع الدروس العربية"},
    {"t": "الصحيح والمعتل", "b": "الفعل الصحيح ما خلت حروفه الأصلية من حروف العلة، وينقسم إلى سالم ومهموز ومضعف. والمعتل ما كان أحد أصوله حرف علة: مثالًا إذا اعتلّ أوله، وأجوف إذا اعتلّ وسطه، وناقصًا إذا اعتلّ آخره، ولفيفًا إذا اعتلّ طرفاه.", "ex": [{"t": "وعدَ / قالَ / رمى", "n": "مثال وأجوف وناقص"}, {"t": "طوى / وقى", "n": "لفيف مفروق ومقرون"}], "src": "الممتع في التصريف لابن عصفور"},
    {"t": "المضعف والمهموز", "b": "المضعف ما تكرر أحد أصوله، فإن تكرر أوله وثانيه فهو مضعف مقرون كـ«مدَّ»، وإن فصل بينهما فهو مفروق كـ«اجتهدَ». والمهموز ما كان أحد أصوله همزة كـ«أخذَ» و«سألَ» و«قرأَ».", "ex": [{"t": "مدَّ الحبلَ", "n": "مضعف مقرون أُدغم"}, {"t": "سألَ الطالبُ", "n": "مهموز الوسط"}], "src": "شذا العرف"},
    {"t": "همزة الوصل وهمزة القطع", "b": "همزة الوصل تُنطق في الابتداء وتسقط في الوصل، وتكون في «ال» التعريف، وأمر الثلاثي، وماضي الخماسي والسداسي وأمرهما ومصدرهما، وفي أسماء مثل: اسم، ابن، امرؤ، اثنان. وهمزة القطع تُنطق دائمًا، وتكون في الرباعي ومصادره وفي أكثر الأسماء.", "ex": [{"t": "اكتبْ / استخرجَ", "n": "همزة وصل في الأمر والخماسي"}, {"t": "أكرمَ / إكرام", "n": "همزة قطع في الرباعي ومصدره"}], "src": "شذا العرف؛ جامع الدروس العربية"},
    {"t": "الإعلال بالقلب", "b": "الإعلال تغيّر حرف العلة بالقلب أو الحذف أو التسكين. والقلب يكون بقلب الواو والياء ألفًا إذا تحركت الثانية وانفتح ما قبلها، وبقلب الواو والياء همزة في مواضع، وبالقلب المكاني بتقديم حرف وتأخير آخر.", "ex": [{"t": "قالَ أصلها قَوَلَ", "n": "قلبت الواو ألفًا لتحركها وانفتاح ما قبلها"}, {"t": "أوائل أصلها أواوِل", "n": "قلبت الواو همزة"}], "src": "الممتع في التصريف"},
    {"t": "الإبدال والإدغام", "b": "الإبدال جعل حرف مكان حرف آخر مع بقاء المعنى، والإدغام إدخال حرف ساكن في حرف متحرك من مثله أو قريبه فيصيران حرفًا مشددًا. والإدغام يكثر في المضعف وفي حروف «يرملون».", "ex": [{"t": "ازدجرَ أصلها ازتجرَ", "n": "إبدال التاء دالًا"}, {"t": "شدَّ أصلها شدَدَ", "n": "إدغام المضعف"}], "src": "شذا العرف"},
    {"t": "المصدر الثلاثي", "b": "مصدر الثلاثي سماعي لا يُقاس، ويكون على أوزان كثيرة: فَعْل، وفَعَل، وفَعَالَة، وفُعُول، وفِعَال، وفَعَلان. ويُعرف بسماعه من العرب، وقد دلّت بعض الأوزان على معانٍ كالحِرَف والاضطراب.", "ex": [{"t": "ضربَ ضربًا", "n": "مصدر على فَعْل"}, {"t": "جلسَ جلوسًا", "n": "مصدر على فُعُول"}], "src": "جامع الدروس العربية"},
    {"t": "المصادر المزيدة", "b": "مصادر الأفعال المزيدة قياسية، ولكل وزن مصدر معروف: أَفْعَلَ إفعالًا، وفَعَّلَ تفعيلًا، وفَاعَلَ مُفاعَلة، وتَفَعَّلَ تَفَعُّلًا، وانْفَعَلَ انفعالًا، وافْتَعَلَ افتعالًا، واسْتَفْعَلَ استفعالًا.", "ex": [{"t": "أكرمَ إكرامًا", "n": "مصدر أفعل قياسي"}, {"t": "استعملَ استعمالًا", "n": "مصدر استفعل قياسي"}], "src": "شذا العرف"},
    {"t": "اسم الفاعل", "b": "اسم الفاعل يُصاغ من الثلاثي على وزن «فاعل»، ومن غير الثلاثي على وزن مضارعه بإبدال حرف المضارعة ميمًا مضمومة وكسر ما قبل الآخر. ويعمل عمل فعله إذا تحقق شرطاه.", "ex": [{"t": "كاتب / عالم", "n": "من الثلاثي على فاعل"}, {"t": "مُستخرِج / مُتعلِّم", "n": "من غير الثلاثي بميم مضمومة"}], "src": "شرح ابن عقيل"},
    {"t": "اسم المفعول", "b": "اسم المفعول يُصاغ من الثلاثي على وزن «مفعول»، ومن غير الثلاثي على وزن مضارعه المبني للمجهول بإبدال حرف المضارعة ميمًا مضمومة. ويعمل عمل الفعل المبني للمجهول.", "ex": [{"t": "مكتوب / مفهوم", "n": "من الثلاثي على مفعول"}, {"t": "مُستخرَج / مُتعلَّم", "n": "من غير الثلاثي بفتح ما قبل الآخر"}], "src": "جامع الدروس العربية"},
    {"t": "صيغة المبالغة", "b": "صيغة المبالغة تدل على كثرة وقوع الفعل من صاحبه، وأوزانها المشهورة: فَعَّال، ومِفْعال، وفَعُول، وفَعِيل، وفَعِل، وفَعْل. وهي تعمل عمل الفعل بشروط اسم الفاعل.", "ex": [{"t": "علّامة / رحّالة", "n": "مبالغة على فعّال"}, {"t": "مِقدام / مِعطاء", "n": "مبالغة على مِفعال"}], "src": "شذا العرف"},
    {"t": "الصفة المشبهة", "b": "الصفة المشبهة تدل على ثبوت الصفة في الموصوف، وتُصاغ من الفعل الثلاثي اللازم غالبًا، وأوزانها: فَعِل، وفَعْل، وفَعِيل، وفَعُل، وأفعل، وفَعْلان.", "ex": [{"t": "حسنٌ / كريمٌ", "n": "صفة مشبهة من لازم"}, {"t": "عطشانُ / سكرانُ", "n": "على وزن فعلان"}], "src": "الممتع في التصريف"},
    {"t": "اسم التفضيل", "b": "اسم التفضيل يُصاغ على وزن «أفعل» للتفضيل بين شيئين، ويُشترط أن يكون الفعل ثلاثيًّا متصرفًا تامًّا مثبتًا غير منفي، وألّا يكون الوصف منه على وزن أفعل فعلاء. فإن اختل شرط صُرّح بالمصدر مع «أكثر» ونحوها.", "ex": [{"t": "أحمدُ أكرمُ من أخيه", "n": "تفضيل على أفعل"}, {"t": "هو أكثر اجتهادًا", "n": "اختل الشرط فصرّح بالمصدر"}], "src": "شرح ابن عقيل"},
    {"t": "اسما الزمان والمكان", "b": "اسم الزمان واسم المكان يُصاغان من الثلاثي على «مفعَل» إذا كان معتل الآخر أو مفتوح العين في المضارع، وعلى «مفعِل» إذا كان صحيح الآخر مكسور العين في المضارع، ومن غير الثلاثي على وزن اسم المفعول.", "ex": [{"t": "مَجْلِس / مَكْتَب", "n": "مفعِل من صحيح مكسور العين"}, {"t": "مَبِيع / مَرْمَى", "n": "مفعَل من معتل الآخر"}], "src": "شذا العرف"},
    {"t": "اسم الآلة", "b": "اسم الآلة يدل على الأداة التي يُفعل بها الفعل، وأوزانه القياسية: مِفْعال (مفتاح)، ومِفْعَل (مِبرد)، ومِفْعَلة (مِقصلة). وأُجيز وزن «فَعَّالة» في الاستعمال الحديث مثل: غسّالة وثلّاجة.", "ex": [{"t": "مفتاح / مِنشار", "n": "على وزن مِفعال"}, {"t": "غسّالة / حاسوب", "n": "من الأوزان الحديثة"}], "src": "جامع الدروس العربية"},
    {"t": "التصغير", "b": "التصغير تغيير في بنية الاسم للدلالة على القلة أو التحقير أو التقريب أو التعظيم، ووزنه «فُعَيْل» في الثلاثي، ويُبنى على حسب حروف الكلمة في غير الثلاثي.", "ex": [{"t": "كُتَيِّب / جُبَيْل", "n": "تصغير على فُعَيْل"}, {"t": "أُحَيْمِد", "n": "تصغير مع بقاء الزيادة"}], "src": "شذا العرف"},
    {"t": "جمع التكسير", "b": "جمع التكسير ما تغيّرت فيه صورة مفرده، وأوزانه قسمان: أوزان القلة (أفعل، أفعال، أفعلة، فِعْلة) وأوزان الكثرة (فُعْل، فِعَال، فُعُول، فُعَلاء، مفاعل). وقد يُعرب جمع التكسير إعراب المفرد.", "ex": [{"t": "أقلام / كُتُب", "n": "من أوزان القلة والكثرة"}, {"t": "رجال / مساجد", "n": "جمع تكسير للكثرة"}], "src": "الممتع في التصريف"},
    {"t": "بناء الفعل للمجهول", "b": "بناء الفعل للمجهول تغيير في صورته للدلالة على أن الفاعل غير معلوم أو غير مقصود. فيُكسر ما قبل آخر الماضي ويُضم كل متحرك قبله، وفي المضارع يُضم أوله ويُفتح ما قبل آخره.", "ex": [{"t": "عُلِمَ / كُتِبَ", "n": "ماضٍ مبني للمجهول"}, {"t": "يُعلَمُ / يُكتَبُ", "n": "مضارع مبني للمجهول"}], "src": "جامع الدروس العربية"}
  ] },
  aswat: { name: "علم الأصوات", sub: "المخارج والصفات", topics: [
    { t: "مخارج الحروف", b: "مخرج الحرف هو الموضع الذي ينشأ منه الصوت في جهاز النطق. والمخارج العامة خمسة: الجوف، والحلق، واللسان، والشفتان، والخيشوم. ولكل حرف مخرج خاص به يميزه عن غيره.", ex: [{ t: "الباء والميم", n: "من الشفتين" }, { t: "الهمزة والهاء", n: "من الحلق" }] },
    { t: "الصوامت والصوائت", b: "أصوات العربية نوعان: صوائت وهي الحركات الطويلة (الألف والواو والياء في المد)، وصوامت وهي بقية الحروف التي يعترض الهواء عند نطقها اعتراضًا واضحًا. والحركات القصيرة علامات على الصوامت لا أصواتًا مستقلة.", ex: [{ t: "قالَ: ق، ل صوامت", n: "الألف صائت" }, { t: "الفتحة", n: "علامة على صوت قصير" }] },
    { t: "التفخيم والترقيق", b: "التفخيم سِمَن يدخل على الحرف فيمتلئ الفم بصداه، والترقيق رقّة تمنع ذلك. وحروف التفخيم سبعة جمعها قولك: خص ضغط قظ، وما عداها مرقق إلا ما استثناه حكم التجويد.", ex: [{ t: "قالَ: ق مفخمة", n: "من حروف الاستعلاء" }, { t: "كَتَبَ: ك مرققة", n: "من حروف الاستفال" }] },
    {"t": "علم الأصوات وأقسامه", "b": "علم الأصوات يدرس أصوات اللغة: كيف تُنتج، وكيف تُنقل، وكيف تُسمع، وكيف تُوظّف في المعنى. وينقسم إلى أصوات نطقية (عضوي)، وفيزيائية، وسمعية، ووظيفية تدرس الوظيفة المميزة للمعنى.", "ex": [{"t": "دراسة مخرج الباء", "n": "جانب نطقي"}, {"t": "الفرق بين «قال» و«كال»", "n": "جانب وظيفي"}], "src": "الأصوات اللغوية لإبراهيم أنيس؛ سر صناعة الإعراب لابن جني"},
    {"t": "الجهاز النطقي", "b": "ينتج الصوت من تعاون أعضاء: الرئتان تدفعان الهواء، والحنجرة فيها الوتران الصوتيان، ثم تجويف الحلق والفم والأنف. والمسافة بين اللسان وأعلى الفم من أهم عوامل تمييز الأصوات.", "ex": [{"t": "الوتران الصوتيان", "n": "مصدر الجهر والهمس"}, {"t": "الأنف", "n": "مخرج الغنة"}], "src": "الأصوات اللغوية لإبراهيم أنيس"},
    {"t": "المخارج التفصيلية", "b": "المخارج التفصيلية سبعة عشر في القول المشهور: الجوف، والحلق بمراتبه الثلاث، واللسان وله سبعة مخارج، والشفتان، والخيشوم. ولكل حرف مخرج يخصه، وقد يشترك حرفان في مخرج ويختلفان في الصفة.", "ex": [{"t": "الهمزة والهاء والعين والحاء والغين والخاء", "n": "من الحلق"}, {"t": "الطاء والدال والتاء", "n": "من طرف اللسان وأصول الثنايا"}], "src": "الجزرية لابن الجزري؛ الأصوات اللغوية"},
    {"t": "صفات الحروف: الهمس والجهر", "b": "الجهر صفة في الحرف الذي يجتمع في نطقه اهتزاز الوترين الصوتيين، والهمس خفاؤهما. وحروف الهمس عشرة جمعها: «فحثّه شخص سكت»، وما عداها مجهور، والجهر أقوى من الهمس لأنه يحتاج جهدًا أكبر.", "ex": [{"t": "س، ك، ت", "n": "من حروف الهمس"}, {"t": "ب، د، ز", "n": "من حروف الجهر"}], "src": "الجزرية؛ هداية القاري"},
    {"t": "الشدة والرخاوة والتوسط", "b": "الشدة انحباس الصوت عند النطق بالحرف ثم انفراجه، وحروفها: أجد قط بكت. والرخاوة جريان الصوت مع الحرف، والتوسط بينهما في حروف: لم نر عمر. وتؤثر هذه الصفات في الإدغام والقلقلة.", "ex": [{"t": "أ، ج، د", "n": "حروف الشدة"}, {"t": "م، ن، ر", "n": "حروف التوسط"}], "src": "الجزرية لابن الجزري"},
    {"t": "الاستعلاء والإطباق", "b": "الاستعلاء ارتفاع أقصى اللسان عند النطق بالحرف، وحروفه سبعة: خص ضغط قظ. والإطباق انطباق اللسان على الحنك، وحروفه: ص، ض، ط، ظ. وهاتان الصفتان أصل التفخيم في العربية.", "ex": [{"t": "ق، ط", "n": "من حروف الاستعلاء والإطباق"}, {"t": "ك، س", "n": "من حروف الاستفال"}], "src": "الأصوات اللغوية؛ الجزرية"},
    {"t": "الحركات القصيرة والطويلة", "b": "الحركات في العربية ثلاث قصيرة: الفتحة والضمة والكسرة، وثلاث طويلة تُسمى حروف المد: الألف والواو والياء الساكنة المكسور ما قبلها. والحركة القصيرة زمنها أقصر من الطويلة، والمد يمدّ بمقدار حركتين.", "ex": [{"t": "بَ / با", "n": "حركة قصيرة ومدّ"}, {"t": "بُ / بو", "n": "ضمة وواو مدّ"}], "src": "الأصوات اللغوية لإبراهيم أنيس"},
    {"t": "المقطع الصوتي", "b": "المقطع وحدة نطقية تتكون من صامت وحركة، وقد تزيد. وأنواعه في العربية: مقطع قصير (صامت وحركة)، ومقطع طويل (صامت وحركة وصامت)، ومقطع مديد (صامت وحركة وصامتان). وتوزيع المقاطع يفسر كثيرًا من أحكام الوقف والمدّ.", "ex": [{"t": "كَتَبَ: كَ-تَ-بَ", "n": "ثلاثة مقاطع قصيرة"}, {"t": "قالَ: قا-لَ", "n": "مقطع طويل ثم مديد"}], "src": "الأصوات اللغوية"},
    {"t": "النبر", "b": "النبر إبراز مقطع من الكلمة بزيادة قوته أو ارتفاعه أو طوله. وفي العربية النبر أضعف منه في اللغات الأوروبية، ويكون في الكلمة المفردة وفي السياق، ويُعرف بالسماع لا بقاعدة مطّردة عند كثير من الباحثين.", "ex": [{"t": "مَدْرَسة", "n": "النبر على المقطع الأول"}, {"t": "كِتابي", "n": "النبر يتغير بتغير الصيغة"}], "src": "الأصوات اللغوية؛ دراسات في علم الأصوات"},
    {"t": "التنغيم", "b": "التنغيم تغيّر طبقة الصوت في الجملة صعودًا وهبوطًا، وهو يحمل معاني: فالاستفهام يصعد في آخره، والخبر يهبط، والتمني والتعجب لهما نغمة خاصة. والتنغيم من أدوات الأداء التي تكمل المعنى النحوي.", "ex": [{"t": "أأنتَ مسافرٌ؟", "n": "صعود في آخر الجملة"}, {"t": "جلستُ في البيتِ", "n": "هبوط في نهاية الخبر"}], "src": "الأصوات اللغوية لإبراهيم أنيس"},
    {"t": "المماثلة والإدغام الصوتي", "b": "المماثلة تقارب صوتين في الصفات أو المخرج حتى يتأثر أحدهما بالآخر، والإدغام إدخال صوت في مثله أو قريبه. ويكون الإدغام واجبًا أو جائزًا أو ممتنعًا بحسب الصوتين، ومنه إدغام «يرملون».", "ex": [{"t": "مَن يَقول", "n": "إدغام النون في الياء"}, {"t": "قُلْ رَبِّ", "n": "إدغام اللام في الراء"}], "src": "سر صناعة الإعراب؛ الأصوات اللغوية"},
    {"t": "الهمزة بين التحقيق والتسهيل", "b": "الهمزة صوت حنجري شديد، وتُحقّق في القراءة الفصيحة، وقد تُسهّل في بعض اللهجات فتُقلب حرف مدّ أو تُحذف. والتسهيل في القرآن مذهب بعض القراء في مواضع محددة.", "ex": [{"t": "سألَ / سالَ", "n": "تحقيق وتسهيل"}, {"t": "مؤمن / مومن", "n": "تسهيل الهمزة في بعض اللغات"}], "src": "الأصوات اللغوية؛ النشر في القراءات العشر"},
    {"t": "الوحدة الصوتية (الفونيم)", "b": "الفونيم أصغر وحدة صوتية تفرّق بين معنيين في اللغة، فالباء والكاف فونيمان لأنهما تفرقان بين «قال» و«كال». ولكل فونيم صيغ نطقية متعددة تُسمى ألوفونات تختلف بحسب السياق دون أن تغير المعنى.", "ex": [{"t": "قال / كال", "n": "فونيمان مختلفان"}, {"t": "نون «من» و«إن»", "n": "ألوفونان لنون واحدة"}], "src": "الأصوات اللغوية؛ علم اللغة الحديث"},
    {"t": "اللهجات العربية وأصواتها", "b": "تختلف اللهجات العربية في بعض الأصوات: فبعضها يحقق القاف همزة أو جيمًا، وبعضها يسهّل الهمزة، وبعضها يبدل الثاء سينًا. وهذه الاختلافات صوتية لا تمسّ سلامة الفصحى، لكنها تفسر صعوبات النطق عند المتعلمين.", "ex": [{"t": "القاف في بعض اللهجات", "n": "تُنطق همزة أو جيمًا"}, {"t": "تسهيل الهمزة", "n": "ظاهرة لهجية شائعة"}], "src": "الأصوات اللغوية؛ دراسات لهجية"},
    {"t": "الأصوات اللينة وحروف المد", "b": "حروف المد واللين ثلاثة: الألف والواو والياء، وتُسمى حروف العلة. واللين أخصّ من المد: فالواو والياء الساكنتان المفتوح ما قبلهما حرفا لين، كـ«خَوْف» و«بَيْت»، وقد تكونان مدًّا إذا كان ما قبلهما مجانسًا.", "ex": [{"t": "خَوْف / بَيْت", "n": "واو وياء لينيتان"}, {"t": "قال / يقول", "n": "حروف مدّ"}], "src": "الأصوات اللغوية لإبراهيم أنيس"}
  ] },
  tajwid: { name: "التجويد", sub: "أحكام النون والمدود", topics: [
    { t: "أحكام النون الساكنة والتنوين", b: "للنون الساكنة والتنوين أربعة أحكام: الإظهار إذا جاء بعدها حرف من حروف الحلق، والإدغام إذا جاء بعدها حرف من (يرملون)، والإقلاب إذا جاءت بعدها الباء فتُقلب ميمًا، والإخفاء إذا جاء بعدها بقية الحروف.", ex: [{ t: "مِنْ هَادٍ", n: "إظهار: الهاء من حروف الحلق" }, { t: "مِنْ بَعْدِ", n: "إقلاب: نون تُقلب ميمًا" }] },
    { t: "المدود: أصلي وفرعي", b: "المد الأصلي يمدّ بمقدار حركتين، ويكون في حروف المد الثلاثة إذا لم يأت بعدها همز أو سكون. والمد الفرعي يزيد على ذلك بسبب همز أو سكون، ويكون متصلًا إذا اجتمع المد والهمز في كلمة، ومنفصلًا إذا كانا في كلمتين.", ex: [{ t: "قالَ", n: "مد أصلي بمقدار حركتين" }, { t: "جَاءَ", n: "مد متصل: حركتان إلى أربع" }] },
    { t: "أحكام الميم الساكنة", b: "للميم الساكنة ثلاثة أحكام: الإخفاء الشفوي إذا جاء بعدها باء، والإدغام الشفوي إذا جاء بعدها ميم مثلها، والإظهار الشفوي إذا جاء بعدها أي حرف آخر.", ex: [{ t: "تَرْمِيهِمْ بِحِجَارَةٍ", n: "إخفاء شفوي" }, { t: "لَهُمْ مَا يَشَاءُونَ", n: "إدغام شفوي" }] },
    {"t": "تعريف التجويد ومراتبه", "b": "التجويد إخراج كل حرف من مخرجه مع إعطائه حقه من الصفات اللازمة ومستحقه من الأحكام، والأخذ به لازم على القارئ. ومراتب الأداء ثلاث: التحقيق وهو أبطأها وأتمّها، والتدوير بينهما، والحدر وهو أسرعها مع بقاء أحكام التجويد.", "ex": [{"t": "التجويد حقّ الحرف ومستحقه", "n": "تعريف جامع"}, {"t": "التحقيق / التدوير / الحدر", "n": "ثلاث مراتب"}], "src": "الجزرية لابن الجزري؛ هداية القاري"},
    {"t": "الاستعاذة والبسملة", "b": "الاستعاذة عند ابتداء القراءة سنة في القول المشهور، وصيغتها: أعوذ بالله من الشيطان الرجيم، وأصلها في قوله تعالى: «فإذا قرأت القرآن فاستعذ بالله من الشيطان الرجيم». والبسملة تُؤتى في أول كل سورة غير براءة، وفيما بين السورتين يُخيَّر بين الوصل والوقف.", "ex": [{"t": "فإذا قرأت القرآن فاستعذ بالله", "n": "أصل الاستعاذة"}, {"t": "بسم الله الرحمن الرحيم", "n": "تُبدأ بها السور"}], "src": "النشر في القراءات العشر؛ الجزرية"},
    {"t": "اللام الشمسية والقمرية", "b": "لام «أل» تكون قمرية إذا ظهر نطقها بالسكون، وشمسية إذا أُدغمت في الحرف الذي بعدها. وحروف القمرية مجموعة في: «ابغ حجك وخف عقيمه»، وما بقي فهو شمسي. وتُكتب اللام في الشمسية ولا تُنطق، ويُشدَّد الحرف الذي بعدها، بخلاف القمرية فتُنطق ساكنة ظاهرة.", "ex": [{"t": "القمرُ / الكتابُ", "n": "لام قمرية ظاهرة"}, {"t": "الشمسُ / الرجلُ", "n": "لام شمسية مدغمة"}], "src": "الجزرية؛ أحكام التلاوة"},
    {"t": "لام الفعل", "b": "لام الفعل تُظهر دائمًا ولا تُدغم، سواء كانت في أول الفعل أو وسطه أو آخره، مثل: قُلْ، قُلْنا، اجعلْ، فقلْ. والفرق بينها وبين لام «أل» أن لام الفعل أصلية ولام «أل» زائدة.", "ex": [{"t": "قُلْ هُوَ اللهُ أحدٌ", "n": "لام فعل ظاهرة"}, {"t": "قُلْنا / فقُلْ", "n": "تظهر في كل موضع"}], "src": "أحكام التلاوة؛ هداية القاري"},
    {"t": "لام لفظ الجلالة", "b": "لام «الله» تُفخّم إذا سبقها فتح أو ضم، مثل: قال الله، عبدُ الله. وتُرقّق إذا سبقها كسر، مثل: بسمِ الله، للهِ. والمراد الكسر الأصلي، فإن كان عارضًا فحكمها بحسب الأصل.", "ex": [{"t": "قالَ اللهُ", "n": "تفخيم بعد الفتح"}, {"t": "بسمِ اللهِ", "n": "ترقيق بعد الكسر"}], "src": "الجزرية لابن الجزري"},
    {"t": "أحكام الراء", "b": "الراء تُفخّم إذا كانت مفتوحة أو مضمومة أو ساكنة بعد فتح أو ضم. وتُرقّق إذا كانت مكسورة، أو ساكنة بعد كسر أصلي. وإذا وقعت ساكنة بعد كسر عارض ففيها التفخيم والترقيق بحسب القاعدة.", "ex": [{"t": "رَبِّ / رُزقَ", "n": "تفخيم"}, {"t": "مِرْفَق / فِرْقٍ", "n": "ترقيق بعد كسر أصلي"}], "src": "الجزرية؛ هداية القاري"},
    {"t": "القلقلة", "b": "القلقلة اضطراب الصوت عند النطق بالحرف الساكن حتى يُسمع له نبرة قوية، وحروفها: قطب جد. وتكون في الساكن، وأقواها في الوقف على المشدد، ثم في الساكن الموقوف عليه، ثم في الساكن وسط الكلمة، وتُسمى قلقلة كبرى وصغرى.", "ex": [{"t": "أحدْ / يقطَعون", "n": "قلقلة في الوقف"}, {"t": "يَجْعَل", "n": "قلقلة صغرى في الوسط"}], "src": "الجزرية لابن الجزري"},
    {"t": "الغنة", "b": "الغنة صوت يخرج من الخيشوم مصاحب للنون والميم، ومقدارها حركتان. وأكملها في المشدد، وفي المخفي والمقلوب، وأنقصها في المظهر والمتحرك. وتخرج من الخيشوم، وهي صفة لازمة للنون والميم في كل حال، وتزيد في المشدد والمخفي والمقلوب.", "ex": [{"t": "إنَّ / ثُمَّ", "n": "غنة في المشدد"}, {"t": "مَن يَقول", "n": "غنة مع الإدغام"}], "src": "الجزرية؛ أحكام التلاوة"},
    {"t": "المتماثلان والمتقاربان", "b": "المتماثلان حرفان اتفقا مخرجًا وصفة، والمتقاربان ما تقاربا مخرجًا وصفة، والمتجانسان ما اتفقا مخرجًا واختلفا صفة، والمتباعدان ما تباعدا. ولكل قسم حكم في الإدغام والإظهار، ويُعرف ذلك بأصول القراءات.", "ex": [{"t": "اللام والراء", "n": "متقاربان في المخرج"}, {"t": "الدال والتاء", "n": "متجانسان في المخرج"}], "src": "النشر في القراءات العشر؛ الجزرية"},
    {"t": "الوقف والابتداء", "b": "الوقف والابتداء علم يُعرف به مواضع القطع والابتداء في التلاوة. وأقسام الوقف: تام وهو ما تمّ به الكلام ولم يتعلق بما بعده، وكاف، وحسن، وقبيح وهو الوقف على ما لا يصحّ المعنى بدونه.", "ex": [{"t": "الحمدُ للهِ ربِّ العالمين", "n": "وقف تام"}, {"t": "ولا تقربوا الصلاة", "n": "لا يصح الوقف هنا"}], "src": "النشر؛ هداية القاري"},
    {"t": "السكت", "b": "السكت قطع الصوت زمنًا يسيرًا من غير تنفس، ويكون في مواضع مخصوصة رواها القراء. وأشهر سكتات حفص مواضع منها: «عِوَجًا ۜ قَيِّمًا» في الكهف، و«مَنْ ۜ رَاقٍ» في القيامة.", "ex": [{"t": "عوجًا ۜ قيمًا", "n": "سكت في الكهف"}, {"t": "من ۜ راق", "n": "سكت في القيامة"}], "src": "النشر في القراءات العشر"},
    {"t": "اللحن الجلي واللحن الخفي", "b": "اللحن الجلي خطأ يخلّ بالمبنى أو المعنى، كتغيير حركة الإعراب أو إبدال حرف بحرف، وحكمه الإثم لأنه يغيّر القرآن. واللحن الخفي خطأ في الأداء لا يغيّر اللفظ، كترك الغنة أو القلقلة أو عدم إتمام المدّ.", "ex": [{"t": "أنعمتَ بفتح التاء", "n": "لحن جلي يغيّر المعنى"}, {"t": "ترك الغنة في «إنّ»", "n": "لحن خفي في الأداء"}], "src": "أحكام التلاوة؛ هداية القاري"},
    {"t": "آداب التلاوة", "b": "للتلاوة آداب: الطهارة، واستقبال القبلة حيث أمكن، والخشوع والتدبر، والاستعاذة قبلها، والترتيل، وتحسين الصوت، وترك العجلة، ومراعاة أحكام التجويد. والقراءة بالتدبر مقصودة لذاتها لا مجرد الحروف.", "ex": [{"t": "ورتّل القرآنَ ترتيلًا", "n": "أمر بالترتيل"}, {"t": "أفلا يتدبّرون القرآن", "n": "حثّ على التدبر"}], "src": "أحكام التلاوة؛ هداية القاري"},
    {"t": "الوقف على أواخر الكلم", "b": "للقارئ في الوقف على آخر الكلمة طرق: الوقف بالسكون وهو الأصل، والروم بإضعاف الحركة، والإشمام بالإشارة بالشفتين إلى الضم، والحذف في المنقوص، والتبديل بقلب التنوين ألفًا في المنصوب.", "ex": [{"t": "الكتابْ", "n": "وقف بالسكون"}, {"t": "الهدى", "n": "وقف بحذف الألف"}], "src": "النشر في القراءات العشر"}
  ] },
  fiqh: { name: "الفقه", sub: "الطهارة والصلاة والزكاة", topics: [
    { t: "الطهارة والوضوء", b: "الطهارة شرط للصلاة. والوضوء له فرائض أربع: غسل الوجه، وغسل اليدين إلى المرفقين، ومسح الرأس، وغسل الرجلين إلى الكعبين، مع النية والترتيب. وسننه: التسمية والسواك والمبالغة في المضمضة والاستنشاق.", ex: [{ t: "غسل الوجه", n: "فرض من فرائض الوضوء" }, { t: "المضمضة", n: "سنة من سنن الوضوء" }] },
    { t: "أركان الصلاة", b: "أركان الصلاة أربعة عشر عند كثير من الفقهاء، أهمها: القيام في الفريضة، وتكبيرة الإحرام، وقراءة الفاتحة، والركوع، والاعتدال، والسجود، والجلوس بين السجدتين، والتشهد الأخير، والتسليم. وأي ركن يُترك عمدًا بطلت الصلاة.", ex: [{ t: "تكبيرة الإحرام", n: "أول الأركان" }, { t: "الفاتحة", n: "ركن في كل ركعة" }] },
    { t: "الزكاة ومصارفها", b: "الزكاة ركن من أركان الإسلام، وهي مال معلوم يؤخذ من الغني ويُردّ على الفقير وما جعل الله له. ومصارفها ثمانية ذكرها الله في سورة التوبة، أولها الفقراء والمساكين، وفيها العاملون عليها وفي الرقاب والغارمون وفي سبيل الله وابن السبيل.", ex: [{ t: "نصاب الزكاة", n: "شرط وجوبها" }, { t: "الفقراء والمساكين", n: "أول المصارف" }] },
    {"t": "المياه والنجاسات", "b": "المياه قسمان: طهور وهو الباقي على أصل خلقته يُرفع به الحدث ويُزال به الخبث، ونجس وهو ما تغيّر بالنجاسة. والنجاسات أنواع: البول والغائط والدم والميتة ولحم الخنزير، ويُطهَّر المحل بغسله بالماء حتى تزول النجاسة.", "ex": [{"t": "الماء الباقي على أصل خلقته", "n": "طهور"}, {"t": "ماء تغيّر لونه بالنجاسة", "n": "نجس"}], "src": "الملخص الفقهي للفوزان؛ الروض المربع"},
    {"t": "نواقض الوضوء", "b": "نواقض الوضوء: الخارج من السبيلين، وزوال العقل بنوم أو غيره، ومسّ الفرج بلا حائل في المشهور والشافعية، وأكل لحم الإبل في المشهور، والردة، والحيض. وخالف الحنفية في مسّ الفرج فلم يعدّوه ناقضًا.", "ex": [{"t": "البول والغائط", "n": "خارج من السبيلين"}, {"t": "مسّ الفرج", "n": "ناقض في المشهور والشافعية"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "الغسل وموجباته", "b": "موجبات الغسل: خروج المني، والجماع، والحيض والنفاس، والموت في حقّ الميت، والإسلام عند بعض الفقهاء. وصفته: النية ثم تعميم البدن بالماء مع المضمضة والاستنشاق، وأقله أن يعمّ البدن مرة.", "ex": [{"t": "خروج المني", "n": "موجب للغسل"}, {"t": "الجماع", "n": "موجب للغسل ولو بلا إنزال"}], "src": "الملخص الفقهي للفوزان"},
    {"t": "التيمم", "b": "التيمم بديل عن الوضوء والغسل عند عدم الماء أو العجز عنه، بشرط النية والصعيد الطاهر. والجمهور على أنه ضربة واحدة للوجه والكفين، وذهب المالكية إلى ضربتين: للوجه والذراعين. ويبطل التيمم بوجود الماء وبكل ما يبطل الوضوء.", "ex": [{"t": "فلم تجدوا ماءً فتيمموا صعيدًا طيبًا", "n": "أصل مشروعية التيمم"}, {"t": "ضربة واحدة للوجه والكفين", "n": "مذهب الجمهور"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "المسح على الخفين", "b": "يجوز المسح على الخفين والجوربين بدل غسل الرجلين، بشرط لبسهما على طهارة في القول المشهور، وأن يكونا ساترين. ومدة المسح: يوم وليلة للمقيم، وثلاثة أيام بلياليها للمسافر، وتبدأ من أول مسح بعد الحدث.", "ex": [{"t": "المسح على الخفين", "n": "رخصة ثابتة"}, {"t": "يوم وليلة للمقيم", "n": "مدة المسح"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "أحكام الحيض والنفاس", "b": "الحائض والنفساء تمتنعان عن الصلاة والصيام والطواف والجماع، وتقضيان الصوم دون الصلاة. وينتهي الحيض بانقطاع الدم، والنفاس بولادة، وأكثره أربعون يومًا في القول المشهور، وأقله لحظة.", "ex": [{"t": "لا صلاة عليها", "n": "تسقط الصلاة ولا تُقضى"}, {"t": "تقضي الصوم", "n": "الصوم يُقضى"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "شروط الصلاة", "b": "شروط صحة الصلاة: الإسلام، والعقل، والتمييز، والطهارة من الحدث والنجس، وستر العورة، واستقبال القبلة، ودخول الوقت، والنية. ومن ترك شرطًا عمدًا بطلت صلاته، ومن تركه جهلًا أو نسيانًا أعاد.", "ex": [{"t": "استقبال القبلة", "n": "شرط للصحة"}, {"t": "دخول الوقت", "n": "شرط لا تصح قبله"}], "src": "الملخص الفقهي؛ الروض المربع"},
    {"t": "الأذان والإقامة", "b": "الأذان إعلام بدخول وقت الصلاة، والإقامة إعلام بالقيام إليها. ومذهب الحنابلة أن الأذان والإقامة فرض كفاية على الرجال في الحضر، وذهب الجمهور إلى أنهما سنة مؤكدة، والأذان أفضل من الإقامة.", "ex": [{"t": "الله أكبر الله أكبر", "n": "ألفاظ الأذان"}, {"t": "قد قامت الصلاة", "n": "من ألفاظ الإقامة"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "سجود السهو", "b": "سجود السهو سجدتان يُسجدهما المصلي جبرًا لخلل وقع في صلاته بالزيادة أو النقص أو الشك. ويكون قبل السلام في الأكثر، وبعده إذا سلم قبل إتمامها أو شكّ في عدد الركعات.", "ex": [{"t": "من قام عن ركعتين ثم ذكر", "n": "يسجد للسهو"}, {"t": "الشك في عدد الركعات", "n": "يبني على اليقين ويسجد"}], "src": "الملخص الفقهي للفوزان"},
    {"t": "صلاة الجماعة", "b": "صلاة الجماعة مشروعة في المسجد، وهي واجبة في المشهور على الرجال القادرين، وسنة مؤكدة في القول المشهور. وفضلها عظيم، فقد ثبت أن صلاة الجماعة تفضل صلاة الفذ بسبع وعشرين درجة.", "ex": [{"t": "صلاة الجماعة تفضل صلاة الفذ", "n": "فضل الجماعة"}, {"t": "الإمام يتحمل القراءة", "n": "في الصلاة الجهرية"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "صلاة الجمعة", "b": "صلاة الجمعة ركعتان تُصلى جماعة بعد خطبة، وتجب على الذكور الأحرار المقيمين البالغين العاقلين القادرين. وتسقط عن المرأة والمسافر والمريض ومن في حكمهم، ومن حضرها أجزأته عن الظهر.", "ex": [{"t": "إذا نودي للصلاة من يوم الجمعة", "n": "أمر بالسعي إليها"}, {"t": "خطبتان ثم ركعتان", "n": "صفة صلاة الجمعة"}], "src": "الملخص الفقهي للفوزان"},
    {"t": "صلاة المسافر", "b": "المسافر يقصر الرباعية إلى ركعتين، والقصر رخصة في القول المشهور وعزيمة في رواية، ومسافة القصر في القول المشهور تقارب ثمانين كيلومترًا. ويجوز له الجمع بين الظهر والعصر وبين المغرب والعشاء، والأفضل فعل الأرفق به.", "ex": [{"t": "يقصر الظهر ركعتين", "n": "صفة القصر"}, {"t": "الجمع بين الصلاتين", "n": "رخصة للمسافر"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "صلاة المريض", "b": "المريض يصلي قائمًا، فإن لم يستطع فقاعدًا، فإن لم يستطع فعلى جنب، ويومئ بالركوع والسجود بحسب قدرته. ولا تسقط الصلاة عنه ما دام عقله حاضرًا، ويُخفّف عنه بقدر استطاعته.", "ex": [{"t": "يصلي قاعدًا", "n": "عند العجز عن القيام"}, {"t": "يومئ بالسجود", "n": "عند العجز الكامل"}], "src": "الملخص الفقهي للفوزان"},
    {"t": "الصيام ومبطلاته", "b": "الصيام إمساك عن المفطرات من طلوع الفجر إلى غروب الشمس بنية. ومبطلاته: الأكل والشرب عمدًا، والجماع، والقيء عمدًا، وخروج الدم بالحجامة في المشهور، والحيض والنفاس. ومن أكل ناسيًا فليتمّ صومه.", "ex": [{"t": "من طلوع الفجر إلى الليل", "n": "حدّ الصيام"}, {"t": "الأكل والشرب عمدًا", "n": "من المبطلات"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "زكاة الفطر", "b": "زكاة الفطر صاع من طعام يُخرج عن كل فرد من المسلمين، صغيرًا أو كبيرًا، ذكرًا أو أنثى، ويُخرجها من تلزمه نفقته. ووقتها قبل صلاة العيد، ويجوز تقديمها بيوم أو يومين، ومن مات بعد وجوبها أُخرجت من تركته.", "ex": [{"t": "صاع من طعام", "n": "مقدارها"}, {"t": "قبل صلاة العيد", "n": "وقت الإخراج"}], "src": "الملخص الفقهي للفوزان"},
    {"t": "الحج والعمرة", "b": "الحج ركن من أركان الإسلام مرة في العمر على المستطيع، وأركانه: الإحرام، والوقوف بعرفة، وطواف الإفاضة، والسعي. والعمرة: إحرام وطواف وسعي، وهي واجبة مرة في المشهور، وسنة مؤكدة في قول والحنفية.", "ex": [{"t": "ولله على الناس حج البيت", "n": "أصل الوجوب"}, {"t": "الوقوف بعرفة", "n": "أعظم أركان الحج"}], "src": "الملخص الفقهي؛ بداية المجتهد"},
    {"t": "الأضحية", "b": "الأضحية سنة مؤكدة في القول المشهور، واجبة في رواية على الموسر. ولا تصح إلا من بهيمة الأنعام، بسنّ معتبر: ستة أشهر للضأن، وسنة للمعز، وسنتان للبقر، وخمس للإبل، مع السلامة من العيوب. ووقتها بعد صلاة العيد إلى آخر أيام التشريق.", "ex": [{"t": "فصلّ لربك وانحر", "n": "أصل مشروعية الأضحية"}, {"t": "الجذع من الضأن", "n": "أقلّ سنّ للضأن"}], "src": "الملخص الفقهي للفوزان"},
    {"t": "البيوع والربا", "b": "البيع مبادلة مال بمال بالتراضي، ويشترط فيه الملك والقدرة على التسليم ومعرفة المبيع. والربا نوعان: ربا الفضل بزيادة في المثل، وربا النسيئة بتأخير القبض، وقد حرّم الله البيع وحرم الربا.", "ex": [{"t": "وأحلّ الله البيع وحرّم الربا", "n": "أصل التحريم"}, {"t": "الذهب بالذهب مثلًا بمثل", "n": "من ربا الفضل"}], "src": "الملخص الفقهي؛ بداية المجتهد"}
  ] }
};

async function ulumPage(key, topicIdx) {
  const sec = ULUM[key];
  if (!sec) { app.innerHTML = `<div class="err">القسم غير موجود.</div>`; return; }
  if (topicIdx === undefined) {
    app.innerHTML = `
      <a class="small" href="#/">← الرئيسية</a>
      ${pgHero(esc(sec.name), esc(sec.sub) + " — " + cTopic(sec.topics.length) + " مشروحًا.", "book")}
      <div class="grid">
        ${sec.topics.map((t, i) => `
          <a class="sec-tile note-tile" href="#/ulum/${esc(key)}/${i}">
            <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
            <strong>${esc(t.t)}</strong>
            <small>الموضوع ${arDigits(i + 1)}</small>
          </a>`).join("")}
      </div>`;
    return;
  }
  const t = sec.topics[Number(topicIdx)];
  if (!t) { app.innerHTML = `<div class="err">الموضوع غير موجود.</div>`; return; }
  app.innerHTML = `
    <a class="small" href="#/ulum/${esc(key)}">← ${esc(sec.name)}</a>
    ${pgHero(esc(t.t), esc(sec.name), "book")}
    <div class="card">
      <p style="margin:0 0 12px;line-height:2">${esc(t.b)}</p>
      ${t.ex.map((e) => `<div class="ex-row"><b>${esc(e.t)}</b><span>${esc(e.n)}</span></div>`).join("")}
    </div>
    <div class="section-title"><h2>بقية الموضوعات</h2></div>
    <div class="grid">
      ${sec.topics.map((x, i) => i === Number(topicIdx) ? "" : `
        <a class="sec-tile note-tile" href="#/ulum/${esc(key)}/${i}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${esc(x.t)}</strong>
          <small>الموضوع ${arDigits(i + 1)}</small>
        </a>`).join("")}
    </div>`;
}

async function subjectPage(gradeId, subjectId, term) {
  const cat = await getCatalog();
  try { await getNotesPdf(); } catch (e) {}
  const g = (cat.grades || []).find((x) => x.id === gradeId);
  const sub = g && (g.subjects || []).find((x) => x.id === subjectId);
  if (!g || !sub) { app.innerHTML = `<div class="err">المادة غير موجودة.</div>`; return; }
  const lessons = sub.lessonList || [];
  const termOf = (l) => String((l && l.term) || "0");
  const count = (t) => lessons.filter((l) => termOf(l) === t).length;
  if (!term) {
    const terms = ["1", "2"].concat(count("0") ? ["0"] : []);
    app.innerHTML = `
      <a class="small" href="#/grade/${esc(gradeId)}">← ${esc(g.name)}</a>
      ${pgHero(esc(sub.name) + " — " + esc(g.name), "اختر الفصل الدراسي لعرض دروسه بالترتيب.", "book")}
      <div class="tile-row">
        <a class="sec-tile" href="#/note/${esc(gradeId)}-${esc(subjectId)}"><span class="sec-icon">${ico("book")}</span><strong>مذكرة المادة</strong><small>مذكرة ${esc(sub.name)} كاملة</small></a>
        <a class="sec-tile" href="#/flip/${esc(gradeId)}-${esc(subjectId)}"><span class="sec-icon">${ico("cap")}</span><strong>كتاب المادة</strong><small>اقرأه بالتقليب صفحة صفحة</small></a>
        <a class="sec-tile" href="#/summaries/${esc(gradeId)}"><span class="sec-icon">${ico("check")}</span><strong>الملخصات</strong><small>ملخص كل درس في نقاط</small></a>
        ${(() => { const pms = (window.__NOTES_PDF || []).filter((b) => b.grade === gradeId && b.subject === subjectId); if (!pms.length) return ""; if (pms.length > 1) return `<a class="sec-tile" href="#/notes/${esc(gradeId)}"><span class="sec-icon">${ico("book")}</span><strong>مذكرات ${esc((cat.subjects.find((y) => y.id === subjectId) || {}).name || "")} PDF</strong><small>${arCount(pms.length, { one: "مذكرة", two: "مذكرتان", few: "مذكرات", many: "مذكرة" })} — سعودي ومصري</small></a>`; const pm = pms[0]; return `<a class="sec-tile" href="${esc(pm.file)}" target="_blank" rel="noopener"><span class="sec-icon">${ico("book")}</span><strong>${esc(pm.title)} PDF</strong><small>${arCount(pm.pages || 0, { one: "صفحة", two: "صفحتان", few: "صفحات", many: "صفحة" })} جاهزة للطباعة</small></a>`; })()}
      </div>
      <div class="grid">
        ${terms.map((t) => `
          <a class="sec-tile note-tile" href="#/subject/${esc(gradeId)}/${esc(subjectId)}/${t}">
            <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
            <strong>${TERM_NAME[t]}</strong>
            <small>${arCount(count(t), { one: "درس", two: "درسان", few: "دروس", many: "درسًا" })}</small>
          </a>`).join("")}
      </div>
      <div class="card" style="margin-top:14px">
        <div class="meta">"ترتيب الدروس يتبع توزيع مقررات وزارة التعليم، وما لم يثبت فصله يظهر في «الفصل غير محدد بعد» بدلًا من نسبه إلى فصل بالتخمين."</div>
      </div>`;
    return;
  }
  const list = lessons.filter((l) => termOf(l) === term);
  app.innerHTML = `
    <a class="small" href="#/subject/${esc(gradeId)}/${esc(subjectId)}">← ${esc(sub.name)}</a>
    ${pgHero(esc(sub.name) + " — " + (TERM_NAME[term] || ""), esc(g.name) + " · " + arCount(list.length, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" }) + " بالترتيب.", "book")}
    <div class="grid">
      ${list.map((l, i) => `
        <a class="sec-tile note-tile" href="#/lesson/${esc(l.id)}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${esc(l.title)}</strong>
          <small>الدرس ${arDigits(i + 1)}</small>
        </a>`).join("") || '<p class="small">لا توجد دروس في هذا الفصل بعد.</p>'}
    </div>`;
}

async function gradePage(gid) {
  const cat = await getCatalog();
  const g = cat.grades.find((x) => x.id === gid);
  if (!g) { app.innerHTML = `<div class="err">الصف غير موجود.</div>`; return; }
  const cards = g.subjects.filter((x) => x.lessons || x.quizzes).map((s) => {
    const has = s.lessons || s.quizzes;
    const first = s.lessonList && s.lessonList.length ? s.lessonList[0] : null;
    const meta = `${arCount(s.lessons, {one:"درس", two:"درسان", few:"دروس", many:"درسًا"})} · ${arCount(s.quizzes, {one:"تدريب", two:"تدريبان", few:"تدريبات", many:"تدريبًا"})}`;
    const inner = `<span class="subj-ico">${subjIcon(s.id)}</span>
      <span class="subj-name">${esc(s.name)}</span>
      <span class="subj-meta">${meta}</span>
      ${first ? `<span class="subj-go">ابدأ ←</span>` : s.quizzes ? `<span class="subj-go">ابدأ التدريب ←</span>` : `<span class="subj-go dim">قريبًا</span>`}`;
    const href = first ? `#/subject/${esc(gid)}/${esc(s.id)}` : s.quizzes ? "#/quizzes" : "";
    return href
      ? `<a class="subj-card" href="${href}" title="${esc(first ? first.title : s.name)}">${inner}</a>`
      : `<div class="subj-card is-empty">${inner}</div>`;
  }).join("");
  app.innerHTML = `
    <a class="small" href="#/grades">← كل الصفوف</a>
    <h1>${esc(g.name)}</h1>
    <p class="small">${arCount(g.subjects.filter((x) => x.lessons > 0).length, { one: "مادة", two: "مادتان", few: "مواد", many: "مادة" })} — اختر المادة التي تريد دراستها.</p>
    <div class="grid">
      <a class="sec-tile note-tile" href="#/textbooks/${esc(gid)}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>كتب الصف</strong>
        <small>كتاب كل مادة للفصلين من بوابة عين</small>
      </a>
      <a class="sec-tile note-tile" href="#/books/${esc(gid)}">
        <span class="sec-icon note-tile-ico">${ico("cap")}</span>
        <strong>كتاب المنصة</strong>
        <small>كتاب كل مادة من محتوى مشكاة، بفهرس وفصول كاملة</small>
      </a>
      <a class="sec-tile note-tile" href="#/notes/${esc(gid)}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>المذكرات</strong>
        <small>مذكرة كل مادة، تُقرأ وتُطبع أو تُحفظ PDF</small>
      </a>
      <a class="sec-tile note-tile" href="#/summaries/${esc(gid)}">
        <span class="sec-icon note-tile-ico">${ico("check")}</span>
        <strong>الملخصات</strong>
        <small>خلاصة كل درس في نقاط سريعة</small>
      </a>
      ${["g10", "g11", "g12"].indexOf(gid) >= 0 ? `<a class="sec-tile note-tile" href="#/qudurat">
        <span class="sec-icon note-tile-ico">${ico("star")}</span>
        <strong>القدرات</strong>
        <small>تأسيس وتدريب واختبار بنمط الاختبار</small>
      </a>` : ""}
    </div>
    <div class="subj-grid">${cards}</div>`;
}


// ===== صور الدروس: رسم لكل مادة + خريطة الدرس + بطاقات مراجعة =====
const SUBJ_ART = {
  arabic: `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="10" y="18" width="100" height="84" rx="14" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M60 18v84" stroke="#C9A227" stroke-width="2" stroke-dasharray="4 5"/><path d="M24 40h24M24 54h24M24 68h16" stroke="#8A6D1F" stroke-width="4" stroke-linecap="round"/><path d="M72 40h24M72 54h24M80 68h16" stroke="#8A6D1F" stroke-width="4" stroke-linecap="round"/></svg>`,
  math: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M42 44l16 16M58 44L42 60" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/><path d="M66 47h20M66 59h20" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/><path d="M40 78h40" stroke="#C9A227" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="88" r="4" fill="#C9A227"/><circle cx="60" cy="88" r="4" fill="#C9A227"/><circle cx="74" cy="88" r="4" fill="#C9A227"/></svg>`,
  science: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M48 20h24" stroke="#8A6D1F" stroke-width="5" stroke-linecap="round"/><path d="M50 20v22L30 86a10 10 0 0 0 9 14h42a10 10 0 0 0 9-14L70 42V20" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M38 74h44" stroke="#C9A227" stroke-width="3"/><circle cx="52" cy="86" r="5" fill="#C9A227"/><circle cx="68" cy="90" r="4" fill="#E4C878"/></svg>`,
  islamic: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 16l34 12v28c0 22-15 36-34 44-19-8-34-22-34-44V28z" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M69 45a15 15 0 1 0 0 26 12 12 0 1 1 0-26z" fill="#8A6D1F"/><circle cx="60" cy="76" r="4" fill="#C9A227"/></svg>`,
  social: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="42" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M18 60h84M60 18c14 14 14 70 0 84M60 18c-14 14-14 70 0 84" fill="none" stroke="#8A6D1F" stroke-width="3"/><path d="M30 38c18 10 42 10 60 0M30 82c18-10 42-10 60 0" fill="none" stroke="#C9A227" stroke-width="3"/></svg>`,
  english: `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="24" width="92" height="66" rx="12" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M28 48h22M28 64h34" stroke="#8A6D1F" stroke-width="4" stroke-linecap="round"/><path d="M74 40h18v34H74z" fill="#fff" stroke="#C9A227" stroke-width="3"/><path d="M80 50h6M80 58h6M80 66h6" stroke="#8A6D1F" stroke-width="3" stroke-linecap="round"/><path d="M60 90v10M48 100h24" stroke="#C9A227" stroke-width="4" stroke-linecap="round"/></svg>`,
  digital: `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="16" y="26" width="88" height="58" rx="10" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M46 96h28M60 84v12" stroke="#C9A227" stroke-width="4" stroke-linecap="round"/><path d="M42 50l-8 8 8 8M78 50l8 8-8 8M66 44l-12 26" fill="none" stroke="#8A6D1F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  qudurat: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 16l12 24 26 4-19 19 5 26-24-13-24 13 5-26L22 44l26-4z" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><circle cx="60" cy="58" r="8" fill="#C9A227"/></svg>`,
  tahsili: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M12 44l48-22 48 22-48 22z" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M32 56v22c0 8 12 14 28 14s28-6 28-14V56" fill="none" stroke="#8A6D1F" stroke-width="4"/><path d="M104 48v22" stroke="#C9A227" stroke-width="4" stroke-linecap="round"/></svg>`,
  default: `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="18" y="24" width="84" height="72" rx="14" fill="#FFF7E4" stroke="#C9A227" stroke-width="3"/><path d="M34 50h52M34 66h38M34 82h26" stroke="#8A6D1F" stroke-width="4" stroke-linecap="round"/></svg>`,
};

function lessonArt(subject) {
  return SUBJ_ART[subject] || SUBJ_ART.default;
}

function firstSentence(text) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const m = t.match(/^[\s\S]*?[.!؟:؛](\s|$)/);
  const cut = m ? m[0] : t;
  const out = (cut || t).trim();
  return out.length > 150 ? out.slice(0, 147) + "…" : out;
}

function lessonTimeline(l) {
  if (!l.sections || l.sections.length < 2) return "";
  return `<div class="lesson-path">
    <div class="small">خط سير الدرس — اضغط أي خطوة تروح لها</div>
    <div class="lesson-path-chips">
      ${l.sections.map((sec, i) => `<button type="button" class="path-chip" data-jump="${i}"><b>${arNum(i + 1)}</b><span>${esc(sec.heading)}</span></button>`).join("")}
    </div>
  </div>`;
}

function lessonCards(l) {
  const cards = (l.sections || []).filter((sec) => sec.heading && firstSentence(sec.body)).slice(0, 8);
  if (!cards.length) return "";
  return `<div class="section-title"><h2>بطاقات مراجعة</h2><span class="small">اضغط البطاقة تقلبها</span></div>
  <div class="flip-row">
    ${cards.map((sec) => `<button type="button" class="flip-card" aria-label="بطاقة ${esc(sec.heading)}">
      <span class="flip-inner">
        <span class="flip-face flip-front">${esc(sec.heading)}<small>اضغط للمعنى</small></span>
        <span class="flip-face flip-back">${esc(firstSentence(sec.body))}</span>
      </span>
    </button>`).join("")}
  </div>`;
}

async function fallbackQuiz(l) {
  try {
    const all = await api("/quizzes");
    const list = all.quizzes.filter((x) => !HIDDEN_BANK(x.id));
    const m = /^qd-([a-z]+)$/.exec(l.id || "");
    if (m) {
      const s1 = list.find((x) => x.id === `qd-${m[1]}-s1`);
      if (s1) return { id: s1.id, count: s1.count };
    }
    const same = list.filter((x) => x.subject === l.subject);
    const pick = same.find((x) => x.grade === l.grade) || same[0];
    return pick ? { id: pick.id, count: pick.count } : null;
  } catch (e) { return null; }
}

let AUDIO_MANIFEST = null;
async function lessonAudioReady(id) {
  if (AUDIO_MANIFEST === null) {
    try {
      const res = await fetch("/audio/lessons/index.json", { cache: "no-store" });
      AUDIO_MANIFEST = res.ok ? await res.json() : [];
    } catch (e) { AUDIO_MANIFEST = []; }
  }
  return Array.isArray(AUDIO_MANIFEST) && AUDIO_MANIFEST.indexOf(id) >= 0;
}

async function lesson(id) {
  app.innerHTML = `<div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div>`;
  const data = await api("/lessons/" + id);
  const l = data.lesson;
  try { localStorage.setItem("mk_last_lesson", JSON.stringify({ id: l.id, title: l.title, kicker: l.kicker || "", t: Date.now() })); } catch (e) {}
  document.documentElement.classList.toggle("kids", isKidsGrade(l.grade));
  const lessonQuiz = data.quiz || (await fallbackQuiz(l));
  const hasAudio = await lessonAudioReady(l.id);
  let genList = [];
  try {
    genList = ((await api("/quizzes")).quizzes || []).filter((x) => x.lessonId === l.id);
  } catch (e) {
    genList = [];
  }
  if (lessonQuiz) document.body.classList.add("has-cta");
  app.innerHTML = `
    <a class="small" href="${isKidsGrade(l.grade) ? "#/kids/" + l.grade : "#/grades"}">← رجوع</a>
    <div class="lesson-hero">
      <div class="lesson-hero-art">${lessonArt(l.subject)}</div>
      <div class="lesson-hero-text">
        <span class="pill">${esc(l.kicker)}</span>
        <h1 style="margin:6px 0 0">${esc(l.title)}</h1>
      </div>
    </div>
    ${hasAudio ? `<div class="lesson-audio">
      <a class="btn ghost audio-btn" href="#/watch/${esc(id)}">${ico("play")}<span>شاهد الشرح المرئي</span></a>
      <button class="btn ghost audio-btn" id="playLessonAudio" type="button">${ico("play")}<span>اسمع شرح الدرس</span></button>
      <span class="small">شرح مسموع بصوت طبيعي — يعمل عند الضغط، ولا يعمل تلقائيًا.</span>
    </div>` : ""}
    ${lessonQuiz ? `<div class="lesson-cta"><a class="btn lime" href="#/quiz/${lessonQuiz.id}">${ico("quiz")}<span>ابدأ أسئلة الدرس (${cQ(lessonQuiz.count)})</span></a><span class="small">الأسئلة تُصحَّح فورًا مع التعليل، وتظهر نتيجتك في آخر المجموعة.</span></div>` : ""}
    <p style="margin-top:14px;font-size:18px">${esc(l.intro)}</p>
    <div class="lesson-body">
      ${l.sections.map((s, si) => `
        <h3 id="sec-${si}">${esc(s.heading)}</h3>
        <p>${esc(s.body)}</p>
        ${s.figure && s.figure.svg ? `<figure class="lfig">${mkSvg(s.figure.svg)}${s.figure.caption ? `<figcaption>${esc(s.figure.caption)}</figcaption>` : ""}</figure>` : ""}
        ${(s.examples || []).map((e) => `<div class="example"><b>${esc(e.text)}</b> — ${esc(e.note)}</div>`).join("")}
      `).join("")}
    </div>
    ${l.tip ? `<div class="tip"><b>خلاصة سريعة:</b> ${esc(l.tip)}</div>` : ""}
    ${lessonTimeline(l)}
    ${genList.length ? `<div class="box" style="margin-top:16px">
      <div class="card-head">${ico("bot")}<span class="pill">من مساعد مشكاة</span></div>
      <h3 style="margin:6px 0 8px">تدريبات إضافية على الدرس</h3>
      <p class="small" style="margin:0 0 10px">أسئلة إضافية ولّدتها مشكاة من نفس الدرس، وكل سؤال منها مرّ على مراجعة المعلم قبل النشر.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        ${genList.map((g) => `<a class="btn ghost" href="#/quiz/${g.id}">${ico("quiz")}<span>${esc(g.title.replace(/^تدريب مولّد — /, ""))} (${g.count})</span></a>`).join("")}
      </div>
    </div>` : ""}
    ${ME && ME.role === "teacher" ? `<div class="box" style="margin-top:16px" id="genBox">
      <div class="card-head">${ico("bot")}<span class="pill">للمعلم</span></div>
      <h3 style="margin:6px 0 8px">مساعد المنصة: ولّد أسئلة جديدة من هذا الدرس</h3>
      <p class="small" style="margin:0 0 10px">مشكاة تكتب أسئلة جديدة من محتوى الدرس ويرسلها إلى طابور المراجعة. لا يظهر أي سؤال للطلاب قبل أن تعتمده بنفسك.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <select id="genCount" class="input" style="max-width:150px">
          <option value="3">3 أسئلة</option>
          <option value="5" selected>5 أسئلة</option>
          <option value="10">10 أسئلة</option>
        </select>
        <button class="btn lime" id="genBtn" type="button">${ico("bot")}<span>ولّد مسودة</span></button>
        <a class="btn ghost" href="#/review">مراجعة المسودات</a>
      </div>
      <div id="genMsg" style="margin-top:10px"></div>
    </div>` : ""}
    ${lessonCards(l)}
    <div class="cta" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
      ${data.quiz ? `<a class="btn lime" href="#/quiz/${data.quiz.id}">اختبر نفسك في الدرس (${cQ(data.quiz.count)})</a>` : ""}
    </div>
    ${lessonQuiz ? `<div class="sticky-cta"><a class="btn lime" href="#/quiz/${lessonQuiz.id}">${ico("quiz")}<span>أسئلة الدرس الآن (${arNum(lessonQuiz.count)})</span></a></div>` : ""}
    ${reportBox("lesson", l.id, l.title, l.grade, l.subject)}
  `;
  const genBtn = document.getElementById("genBtn");
  if (genBtn) {
    genBtn.addEventListener("click", async () => {
      const box = document.getElementById("genMsg");
      const cnt = Number(document.getElementById("genCount").value) || 5;
      genBtn.disabled = true;
      box.innerHTML = `<p class="small">مشكاة بتكتب الأسئلة… ممكن ياخد نص دقيقة.</p>`;
      try {
        const res = await api("/drafts", { method: "POST", body: JSON.stringify({ lessonId: l.id, count: cnt }) });
        box.innerHTML = `<div class="tip"><b>جاهزة للمراجعة:</b> ${res.draft.count} أسئلة. <a href="#/review">راجعها واعتمدها من هنا</a> — ما ظهرتش للطلاب لحد ما توافق.</div>`;
      } catch (e) {
        box.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      }
      genBtn.disabled = false;
    });
  }
  const audioBtn = document.getElementById("playLessonAudio");
  if (audioBtn) {
    const lessonKey = "lesson:" + l.id;
    const audioEl = QP.el;
    const label = audioBtn.querySelector("span");
    const swapIco = (k) => { const sv = audioBtn.querySelector("svg"); if (sv) sv.outerHTML = ico(k); };
    const mine = () => QP.key === lessonKey;
    if (mine() && !audioEl.paused) { swapIco("pause"); if (label) label.textContent = "إيقاف الشرح المسموع"; audioBtn.classList.add("on"); }
    audioBtn.addEventListener("click", () => {
      if (mine() && !audioEl.paused) {
        audioEl.pause();
        if (label) label.textContent = "اسمع شرح الدرس";
        swapIco("play");
        audioBtn.classList.remove("on");
        return;
      }
      if (!mine()) QP.openLesson(l.id, l.title);
      if (mine() && audioEl.ended) audioEl.currentTime = 0;
      const pr = audioEl.play();
      if (pr && pr.catch) pr.catch(() => {});
      if (label) label.textContent = "إيقاف الشرح المسموع";
      swapIco("pause");
      audioBtn.classList.add("on");
      updateMini();
    });
    const reset = () => {
      if (!mine()) return;
      if (label) label.textContent = "اسمع شرح الدرس";
      swapIco("play");
      audioBtn.classList.remove("on");
    };
    audioEl.addEventListener("ended", reset);
    audioEl.addEventListener("pause", () => { if (mine()) reset(); });
  }
  app.querySelectorAll(".path-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const target = document.getElementById("sec-" + chip.dataset.jump);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  app.querySelectorAll(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("flipped");
      if (typeof Sound !== "undefined" && Sound.tap) Sound.tap();
    });
  });
}

async function reviewPage() {
  if (!ME || ME.role !== "teacher") {
    app.innerHTML = `<h1>مراجعة الأسئلة المولّدة</h1><div class="tip">هذه الصفحة للمعلم فقط. سجّل دخولك بحساب المعلم.</div>`;
    return;
  }
  const data = await api("/drafts?status=pending");
  const drafts = data.drafts || [];
  let published = [];
  try { published = (await api("/gen-quizzes")).quizzes || []; } catch (e) { published = []; }
  let reports = [];
  try { reports = (await api("/reports")).reports || []; } catch (e) { reports = []; }
  const day = (iso) => String(iso || "").slice(0, 10);
  app.innerHTML = `
    <h1>مراجعة الأسئلة المولّدة</h1>
    <p class="small">مساعد مشكاة يولّد أسئلة تدريب جديدة من دروس المنصة، وكل مسودة تتوقف هنا أولًا. راجع كل سؤال وتعليله، ثم اعتمدها فتُنشر، أو ارفضها فتُحذف. لا يصل أي سؤال إلى الطلاب قبل موافقتك.</p>
    <div class="tip" style="margin-bottom:14px"><b>قبل الاعتماد:</b> تأكد من أن للسؤال إجابة صحيحة واحدة، وأن التعليل مطابق، وأن الأسئلة ليست مكررة لأسئلة الدرس الأصلية.</div>
    <div class="section-title"><h2>بلاغات الطلاب</h2><span class="small">${arCount(reports.length, { one: "بلاغ", two: "بلاغان", few: "بلاغات", many: "بلاغًا" })}</span></div>
    ${reports.length ? reports.slice(0, 40).map((r) => `
      <div class="box" style="margin-bottom:10px">
        <div class="card-head">${ico("flag")}<span class="pill">${r.kind === "quiz" ? "تدريب" : "درس"}</span><span class="small">${esc(day(r.created_at))}</span></div>
        <h3 style="margin:6px 0 6px">${esc(r.title || r.ref_id)}</h3>
        ${r.note ? `<p class="small" style="margin:0 0 6px">${esc(r.note)}</p>` : `<p class="small" style="margin:0 0 6px">من غير ملاحظة — البلاغ على الصفحة كلها.</p>`}
        <a class="small" href="#/${r.kind === "quiz" ? "quiz" : "lesson"}/${esc(r.ref_id)}">افتح الصفحة ←</a>
      </div>`).join("") : '<p class="small">مفيش بلاغات من الطلبة لحد دلوقتي.</p>'}
    <div id="draftsBox">
      ${drafts.length ? drafts.map((d) => `
        <div class="box" data-draft="${esc(d.id)}" style="margin-bottom:16px">
          <div class="card-head">${ico("bot")}<span class="pill">${esc(d.count)} أسئلة</span><span class="small">${esc(day(d.at))}</span></div>
          <h3 style="margin:6px 0 10px">${esc(d.title)}</h3>
          <p class="small" style="margin:0 0 10px">${esc(d.grade || "")} · ${esc(d.subject || "")} · <a href="#/lesson/${esc(d.lessonId)}">افتح الدرس</a></p>
          ${d.questions.map((q, qi) => `
            <div class="question">
              <div class="qtext">${qi + 1}. ${esc(q.q)}</div>
              ${q.options.map((o, oi) => `<div class="opt${oi === q.correct ? " right" : ""}">${esc(o)}${oi === q.correct ? " ✓" : ""}</div>`).join("")}
              <div class="why"><b>التعليل:</b> ${esc(q.why)}</div>
            </div>`).join("")}
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
            <button class="btn lime" data-act="approve" data-id="${esc(d.id)}" type="button">${ico("check")}<span>اعتمد وانشر</span></button>
            <button class="btn ghost" data-act="reject" data-id="${esc(d.id)}" type="button">ارفض المسودة</button>
          </div>
          <div class="small" data-msg="${esc(d.id)}" style="margin-top:8px"></div>
        </div>`).join("") : `<div class="tip">لا توجد مسودات في انتظار المراجعة حاليًا. افتح أي درس واضغط «ولّد مسودة» لتكتب مشكاة أسئلة جديدة منه.</div>`}
    </div>
    <h2 style="margin-top:26px">التدريبات المولّدة المنشورة (${published.length})</h2>
    <p class="small">هذه الأسئلة التي اعتمدتها وظهرت للطلاب في صفحات دروسها. إذا وجدت فيها مشكلة يمكنك إزالتها في أي وقت.</p>
    <div id="pubBox">
      ${published.length ? published.map((g) => `
        <div class="box" data-pub="${esc(g.id)}" style="margin-bottom:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between">
          <div><b>${esc(g.title)}</b><div class="small">${esc(g.count)} أسئلة · ${esc(day(g.at))} · <a href="#/lesson/${esc(g.lessonId)}">الدرس</a> · <a href="#/quiz/${esc(g.id)}">افتح التدريب</a></div></div>
          <button class="btn ghost" data-del="${esc(g.id)}" type="button">اشيله من المنصة</button>
        </div>`).join("") : `<div class="tip">لا يوجد تدريب مولّد منشور بعد.</div>`}
    </div>`;
  app.querySelectorAll("button[data-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        await api(`/gen-quizzes/${btn.dataset.del}`, { method: "DELETE" });
        const card = app.querySelector(`[data-pub="${btn.dataset.del}"]`);
        if (card) card.style.display = "none";
      } catch (e) {
        btn.disabled = false;
        btn.textContent = "تعذر الحذف";
      }
    });
  });
  app.querySelectorAll("button[data-act]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const card = app.querySelector(`[data-draft="${id}"]`);
      const msg = app.querySelector(`[data-msg="${id}"]`);
      btn.disabled = true;
      try {
        if (btn.dataset.act === "approve") {
          const res = await api(`/drafts/${id}/approve`, { method: "POST" });
          if (msg) msg.innerHTML = `<b>تم النشر.</b> <a href="#/quiz/${esc(res.quizId)}">شوف التدريب المنشور</a>`;
          if (card) card.querySelectorAll("button[data-act]").forEach((b) => { b.disabled = true; });
          Sound.finish(100);
        } else {
          await api(`/drafts/${id}/reject`, { method: "POST" });
          if (card) card.style.display = "none";
        }
      } catch (e) {
        if (msg) msg.innerHTML = `<span class="err">${esc(e.message)}</span>`;
        btn.disabled = false;
      }
    });
  });
}

/* ===== القرآن الكريم ===== */
let QURAN = null;
async function getQuran() {
  if (!QURAN) {
    const res = await fetch("/quran/index.json", { cache: "force-cache" });
    QURAN = res.ok ? await res.json() : { surahs: [], texts: {}, reciter: {} };
  }
  return QURAN;
}
const fmtTime = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return m + ":" + (r < 10 ? "0" : "") + r;
};
const surahName = (name) => String(name || "").replace(/سُورَةُ\s*/, "").replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, "").replace(/\u0671/g, "ا").trim();
const ayahWord = (n) => (n >= 3 && n <= 10 ? "آيات" : "آية");

async function quranPage() {
  const data = await getQuran();
  await getReciters();
  const curRec = currentReciter();
  const short = data.surahs.filter((s) => data.texts && data.texts[String(s.n)]);
  app.innerHTML = `
    <section class="quran-head">
      <h1>${ico("quran")} القرآن الكريم</h1>
      <p>114 سورة كاملة بتلاوة ${esc((data.reciter || {}).name || "")} — ${esc((data.reciter || {}).style || "")}. والتشغيل بيدك، ولا يعمل الصوت تلقائيًا.</p>
    </section>
    <button class="quran-rec-bar" id="qrecHome" type="button">
      <span class="quran-rec-ico">${ico("sound")}</span>
      <span class="quran-rec-text"><b>القارئ: ${esc(curRec.name)}</b><small>اضغط لتغيير القارئ — ${RECITERS && (RECITERS.reciters || []).length ? (RECITERS.reciters.length + " قارئًا") : "قائمة القراء"}</small></span>
      <span class="quran-rec-go">تغيير ←</span>
    </button>
    <div class="quran-tabs">
      <button data-tab="all" class="on" type="button">كل السور (114)</button>
      <button data-tab="short" type="button">سور قصيرة للحفظ (${short.length})</button>
    </div>
    <input class="quran-search" id="qsearch" type="search" placeholder="ابحث باسم السورة…" />
    <div class="surah-grid" id="sgrid"></div>
  `;
  let tab = "all";
  const grid = document.getElementById("sgrid");
  const draw = () => {
    const q = (document.getElementById("qsearch").value || "").trim();
    const nq = mkNorm(q);
    const list = (tab === "short" ? short : data.surahs).filter((s) => !q || mkNorm(s.name).indexOf(nq) >= 0 || String(s.n) === q);
    grid.innerHTML = list.length ? list.map((s) => `
      <a class="surah-card" href="#/quran/${s.n}">
        <span class="surah-num">${arNum(s.n)}</span>
        <span><b>${esc(surahName(s.name))}</b><small>${esc(s.place)} · ${arNum(s.count)} ${ayahWord(s.count)}</small></span>
      </a>`).join("") : `<div class="tip">لا توجد سورة بهذا الاسم.</div>`;
  };
  document.getElementById("qsearch").addEventListener("input", draw);
  const recBar = document.getElementById("qrecHome");
  if (recBar) recBar.addEventListener("click", () => openReciterPicker(() => quranPage()));
  app.querySelectorAll(".quran-tabs button").forEach((b) => {
    b.addEventListener("click", () => {
      app.querySelectorAll(".quran-tabs button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      tab = b.dataset.tab;
      draw();
    });
  });
  draw();
}

let RECITERS = null;
let RECITER_ID = (() => { try { return localStorage.getItem("mk_reciter") || "muhammad-minshawi"; } catch (e) { return "muhammad-minshawi"; } })();

async function getReciters() {
  if (RECITERS && (RECITERS.reciters || []).length > 1) return RECITERS;
  try {
    const r = await fetch("/quran/reciters.json?v=3", { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = await r.json();
    if (!data || !Array.isArray(data.reciters) || !data.reciters.length) throw new Error("empty");
    RECITERS = data;
  } catch (e) {
    // فشل التحميل: نسيب القائمة فاضية لحد المحاولة الجاية، ونعرض المنشاوي كافتراضي بس
    if (!RECITERS || !(RECITERS.reciters || []).length) {
      RECITERS = { default: "muhammad-minshawi", failed: true, reciters: [{ id: "muhammad-minshawi", name: "محمد صديق المنشاوي", moshaf: "حفص عن عاصم - مرتل" }] };
    }
  }
  const found = (RECITERS.reciters || []).find((x) => x.id === RECITER_ID);
  if (!found) RECITER_ID = RECITERS.default || "muhammad-minshawi";
  const cur = (RECITERS.reciters || []).find((x) => x.id === RECITER_ID) || { id: RECITER_ID, name: "محمد صديق المنشاوي" };
  QP.setReciter(cur.id, cur.name);
  return RECITERS;
}

function currentReciter() {
  const list = (RECITERS && RECITERS.reciters) || [];
  return list.find((x) => x.id === RECITER_ID) || { id: RECITER_ID, name: "محمد صديق المنشاوي", moshaf: "حفص عن عاصم - مرتل" };
}

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((w) => w[0]).join("");
}

function openReciterPicker(onPick) {
  const list = (RECITERS && RECITERS.reciters) || [];
  let box = document.getElementById("recPicker");
  if (!box) {
    box = document.createElement("div");
    box.id = "recPicker";
    box.className = "rec-overlay";
    document.body.appendChild(box);
  }
  box.innerHTML = '<div class="rec-sheet" role="dialog" aria-label="اختيار القارئ">'
    + '<div class="rec-head"><b>اختار القارئ</b><button class="rec-x" id="recClose" type="button" aria-label="إغلاق">✕</button></div>'
    + '<div class="rec-count">القائمة فيها ' + ((RECITERS && RECITERS.reciters) || []).length + ' قارئًا</div>'
    + '<input class="rec-search" id="recSearch" type="search" placeholder="ابحث باسم القارئ" />'
    + '<div class="rec-list" id="recList"></div>'
    + '</div>';
  box.hidden = false;
  const listEl = box.querySelector("#recList");
  const headEl = box.querySelector(".rec-count");
  const draw = (q) => {
    const term = String(q || "").trim();
    const nterm = mkNorm(term);
    const items = list.filter((x) => !term || mkNorm(x.name).indexOf(nterm) >= 0);
    listEl.innerHTML = items.map((x) => '<button class="rec-item' + (x.id === RECITER_ID ? ' on' : '') + '" data-id="' + x.id + '" type="button">'
      + '<span class="rec-ico">' + esc(initials(x.name)) + '</span>'
      + '<span class="rec-meta"><b>' + esc(x.name) + '</b><span>' + esc(x.moshaf || "") + '</span></span>'
      + (x.id === RECITER_ID ? '<span class="rec-cur">المختار</span>' : '')
      + '</button>').join("");
  };
  const paint = () => {
    const n = ((RECITERS && RECITERS.reciters) || []).length;
    if (headEl) {
      headEl.textContent = (RECITERS && RECITERS.failed)
        ? "تعذّر تحميل القائمة — اقفل وأعد المحاولة"
        : "القائمة فيها " + n + " قارئًا";
    }
    draw("");
  };
  paint();
  if (!RECITERS || (RECITERS.reciters || []).length < 2) {
    listEl.innerHTML = '<div class="rec-empty">جارٍ تحميل قائمة القراء…</div>';
    getReciters().then(() => { paint(); });
  }
  box.querySelector("#recSearch").addEventListener("input", (ev) => draw(ev.target.value));
  box.querySelector("#recClose").addEventListener("click", () => { box.hidden = true; });
  box.addEventListener("click", (ev) => {
    if (ev.target === box) { box.hidden = true; return; }
    const item = ev.target.closest(".rec-item");
    if (!item) return;
    const rec = list.find((x) => x.id === item.dataset.id);
    if (!rec) return;
    RECITER_ID = rec.id;
    try { localStorage.setItem("mk_reciter", rec.id); } catch (e) {}
    QP.setReciter(rec.id, rec.name);
    box.hidden = true;
    if (onPick) onPick(rec);
  });
}

let TAWHID = null;

async function getTawhid() {
  if (TAWHID) return TAWHID;
  const r = await fetch("/tawhid/index.json?v=1");
  TAWHID = await r.json();
  return TAWHID;
}

async function tawhidPage(i) {
  const d = await getTawhid();
  let libBooks = [];
  try {
    const cat = await api("/library/catalog");
    const want = ["كتاب التوحيد", "فتح المجيد", "كشف الشبهات", "مسائل الجاهلية", "الرسالة التدمرية", "الوصية الجامعة", "جامع الرسائل", "مراتب الإجماع"];
    libBooks = (cat.books || []).filter((b) => want.some((w) => (b.title || "").indexOf(w) >= 0)).slice(0, 6);
  } catch (e) { libBooks = []; }
  const booksBlock = libBooks.length ? `
    <div class="section-title"><h2>كتب موثوقة من مكتبة المنصة</h2><span class="small">${libBooks.length}</span></div>
    <div class="grid">
      ${libBooks.map((b) => `<a class="sec-tile note-tile" href="#/k/${b.n}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="مشكاة" class="note-tile-logo" /></span>
        <strong>${esc(b.title)}</strong>
        <small>كتاب رقم ${b.n} · يُقرأ داخل المنصة</small>
      </a>`).join("")}
    </div>` : "";
  const bab = d.bab || [];
  if (i == null) {
    app.innerHTML = `
      <a class="small" href="#/">← الرئيسية</a>
      <section class="qn-bar" style="margin-top:10px">
        <div class="qn-tools">
          <a class="qn-tool" href="#/hadith" aria-label="الحديث">${ico("book")}</a>
          <a class="qn-tool" href="#/" aria-label="الرئيسية">${ico("home")}</a>
        </div>
        <a class="qn-brand" href="#/tawhid">${ico("quran")}<h1 class="qn-brand-h1">التوحيد</h1></a>
      </section>
      <section class="quran-head" style="margin-top:10px">
        <h1 style="font-size:22px">أبواب التوحيد</h1>
        <p>${cBab(bab.length)} · تُقرأ أبوابها كاملة داخل المنصة</p>
      </section>
      <input class="quran-search" id="twSearch" type="search" placeholder="ابحث في الأبواب" style="margin-top:12px" />
      <div class="hx-chapters" id="twList">
        ${bab.map((b, k) => `<a class="hx-ch" href="#/tawhid/${k + 1}"><span class="hx-chn">${arNum(k + 1)}</span><span><b>${esc(b.t)}</b></span></a>`).join("")}
      </div>
      ${booksBlock}`;
    const box = document.getElementById("twSearch");
    if (box) box.addEventListener("input", () => {
      const t = box.value.trim();
      document.querySelectorAll(".hx-ch").forEach((el) => { el.hidden = !!t && el.textContent.indexOf(t) < 0; });
    });
    return;
  }
  const k = Number(i) - 1;
  const b = bab[k];
  if (!b) { app.innerHTML = `<h1>الباب غير موجود</h1><a class="small" href="#/tawhid">← رجوع</a>`; return; }
  app.innerHTML = `
    <a class="small" href="#/tawhid">← التوحيد</a>
    <section class="quran-head" style="margin-top:10px"><h1 style="font-size:21px">${esc(b.t)}</h1><p>أبواب التوحيد</p></section>
    <article class="hx-h" style="margin-top:12px"><p style="white-space:pre-wrap">${esc(b.b)}</p></article>
    <div class="qnav">
      ${k > 0 ? `<a class="btn ghost" href="#/tawhid/${k}">← الباب السابق</a>` : `<span></span>`}
      ${k < bab.length - 1 ? `<a class="btn ghost" href="#/tawhid/${k + 2}">الباب التالي ←</a>` : `<span></span>`}
    </div>`;
}

async function tafsirPage(n) {
  const data = await getQuran();
  if (!n) {
    app.innerHTML = `
      <a class="small" href="#/">← الرئيسية</a>
      <section class="qn-bar" style="margin-top:10px">
        <div class="qn-tools">
          <a class="qn-tool" href="#/quran" aria-label="القرآن">${ico("quran")}</a>
          <a class="qn-tool" href="#/" aria-label="الرئيسية">${ico("home")}</a>
        </div>
        <a class="qn-brand" href="#/tafsir">${ico("book")}<h1 class="qn-brand-h1">التفسير</h1></a>
      </section>
      <div class="hx-intro">تفسير السعدي (تيسير الكريم الرحمن) — اختر السورة.</div>
      <input class="quran-search" id="tfSearch" type="search" placeholder="ابحث باسم السورة" />
      <div class="surah-grid" id="tfGrid">
        ${(data.surahs || []).map((x) => `<a class="surah-card" href="#/tafsir/${x.n}"><span class="surah-num">${arNum(x.n)}</span><span><b>${esc(surahName(x.name))}</b><small>${arNum(x.count)} آية</small></span></a>`).join("")}
      </div>`;
    const box = document.getElementById("tfSearch");
    if (box) box.addEventListener("input", () => {
      const t = box.value.trim();
      const nt = mkNorm(t); document.querySelectorAll("#tfGrid .surah-card").forEach((el) => { el.hidden = !!t && mkNorm(el.textContent).indexOf(nt) < 0; });
    });
    return;
  }
  const s2 = (data.surahs || []).find((x) => x.n === n);
  app.innerHTML = `
    <a class="small" href="#/tafsir">← التفسير</a>
    <section class="quran-head" style="margin-top:10px"><h1 style="font-size:22px">تفسير سورة ${esc(surahName(s2 ? s2.name : ""))}</h1><p>تفسير السعدي</p></section>
    <div id="tfList"><p class="small">جارٍ تحميل التفسير…</p></div>`;
  try {
    const r = await fetch("/api/tafsir/" + n + "?v=1");
    const arr = await r.json();
    (document.getElementById("tfList") || {}).innerHTML = (arr || []).map((x, i) => `<article class="hx-h"><span class="hx-n">${arNum(i + 1)}</span><p style="white-space:pre-wrap">${esc(x.text || "")}</p></article>`).join("") || `<p class="small">لا يوجد تفسير متاح لهذه السورة.</p>`;
  } catch (e) {
    (document.getElementById("tfList") || {}).innerHTML = `<p class="small">تعذّر تحميل التفسير. جرّب تحديث الصفحة.</p>`;
  }
}

let HADITH_IDX = null;

async function getHadithIndex() {
  if (HADITH_IDX) return HADITH_IDX;
  const r = await fetch("/hadith/index.json?v=1");
  HADITH_IDX = await r.json();
  return HADITH_IDX;
}

function hadithHome() {
  return getHadithIndex().then((d) => {
    const cols = d.collections || [];
    app.innerHTML = `
      <a class="small" href="#/">← الرئيسية</a>
      <section class="qn-bar" style="margin-top:10px">
        <div class="qn-tools">
          <a class="qn-tool" href="#/quran" aria-label="القرآن">${ico("quran")}</a>
          <a class="qn-tool" href="#/" aria-label="الرئيسية">${ico("home")}</a>
        </div>
        <a class="qn-brand" href="#/hadith">${ico("book")}<h1 class="qn-brand-h1">الحديث الشريف</h1></a>
      </section>
      <div class="hx-intro">الكتب الستة كاملة، مقسّمة على الأبواب، بنصّ الحديث مشكولًا. اختر الكتاب.</div>
      <input class="quran-search" id="hxSearch" type="search" placeholder="ابحث باسم كتاب أو باب" />
      <div class="surah-grid" id="hxGrid">
        ${cols.map((c) => `<a class="surah-card" href="#/hadith/${c.id}">
          <span class="surah-num">${ico("book")}</span>
          <span><b>${esc(c.title)}</b><small>${esc(c.author || "")} · ${cHadith(c.n)}</small></span>
        </a>`).join("")}
      </div>
      <div id="hxResults"></div>
    `;
    const box = document.getElementById("hxSearch");
    box.addEventListener("input", () => {
      const t = box.value.trim();
      const res = document.getElementById("hxResults");
      const grid = document.getElementById("hxGrid");
      if (!t) { res.innerHTML = ""; grid.hidden = false; return; }
      grid.hidden = true;
      const hits = [];
      cols.forEach((c) => (c.chapters || []).forEach((ch) => {
        if (ch.name.indexOf(t) >= 0) hits.push({ c, ch });
      }));
      res.innerHTML = hits.length
        ? `<div class="hx-hits">${hits.slice(0, 60).map((h) => `<a class="hx-hit" href="#/hadith/${h.c.id}/${h.ch.id}"><b>${esc(h.ch.name)}</b><span>${esc(h.c.title)} · ${cHadith(h.ch.n)}</span></a>`).join("")}</div>`
        : `<p class="small">لا يوجد باب بهذا الاسم. جرّب كلمة أقصر.</p>`;
    });
  });
}

function hadithCollection(colId) {
  return getHadithIndex().then((d) => {
    const c = (d.collections || []).find((x) => x.id === colId);
    if (!c) { app.innerHTML = `<h1>الكتاب غير موجود</h1><a class="small" href="#/hadith">← رجوع</a>`; return; }
    app.innerHTML = `
      <a class="small" href="#/hadith">← الحديث الشريف</a>
      <section class="quran-head" style="margin-top:10px">
        <h1>${esc(c.title)}</h1>
        <p>${esc(c.author || "")} · ${cHadith(c.n)} · ${cBab((c.chapters || []).length)}</p>
      </section>
      <input class="quran-search" id="hxSearch" type="search" placeholder="ابحث في أبواب الكتاب" style="margin-top:12px" />
      <div class="hx-chapters" id="hxChapters">
        ${(c.chapters || []).map((ch) => `<a class="hx-ch" href="#/hadith/${c.id}/${ch.id}"><span class="hx-chn">${ch.id}</span><span><b>${esc(ch.name)}</b><small>${cHadith(ch.n)}</small></span></a>`).join("")}
      </div>
    `;
    const box = document.getElementById("hxSearch");
    box.addEventListener("input", () => {
      const t = box.value.trim();
      const nt = mkNorm(t);
      document.querySelectorAll(".hx-ch").forEach((el) => {
        el.hidden = !!nt && mkNorm(el.textContent).indexOf(nt) < 0;
      });
    });
  });
}

async function hadithChapter(colId, secId) {
  const d = await getHadithIndex();
  const c = (d.collections || []).find((x) => x.id === colId);
  const ch = c && (c.chapters || []).find((x) => String(x.id) === String(secId));
  if (!c || !ch) { app.innerHTML = `<h1>الباب غير موجود</h1><a class="small" href="#/hadith">← رجوع</a>`; return; }
  app.innerHTML = `
    <a class="small" href="#/hadith/${c.id}">← ${esc(c.title)}</a>
    <section class="quran-head" style="margin-top:10px">
      <h1 style="font-size:22px">${esc(ch.name)}</h1>
      <p>${esc(c.title)} · ${cHadith(ch.n)}</p>
    </section>
    <input class="quran-search" id="hxSearch" type="search" placeholder="ابحث في أحاديث الباب" style="margin-top:12px" />
    <div id="hxList"><p class="small">جارٍ تحميل الأحاديث…</p></div>
    <div class="qnav">
      ${ch.id > 1 ? `<a class="btn ghost" href="#/hadith/${c.id}/${Number(ch.id) - 1}">← الباب السابق</a>` : `<span></span>`}
      <a class="btn ghost" href="#/hadith/${c.id}/${Number(ch.id) + 1}">الباب التالي ←</a>
    </div>
  `;
  let items = [];
  try {
    const r = await fetch("/api/hadith/" + c.id + "/" + ch.id + "?v=1");
    const j = await r.json();
    items = (j.hadiths || []).map((h) => ({ n: h.hadithnumber, t: h.text || "" }));
  } catch (e) {
    (document.getElementById("hxList") || {}).innerHTML = `<p class="small">تعذّر تحميل أحاديث الباب. جرّب تحديث الصفحة.</p>`;
    return;
  }
  items.forEach((x) => { x.nt = mkNorm(x.t); });
  const draw = (term) => {
    const t = String(term || "").trim();
    const nt = mkNorm(t);
    // البحث بالكلمات العادية: نطبّع التشكيل والهمزات من الطرفين زي بحث القرآن
    const list = nt ? items.filter((x) => x.nt.indexOf(nt) >= 0) : items;
    (document.getElementById("hxList") || {}).innerHTML = list.length
      ? list.map((x) => `<article class="hx-h"><span class="hx-n">${esc(String(x.n))}</span><p>${esc(x.t)}</p></article>`).join("")
      : `<p class="small">لا يوجد حديث فيه هذه الكلمة في الباب.</p>`;
  };
  draw("");
  const box = document.getElementById("hxSearch");
  if (box) box.addEventListener("input", () => draw(box.value));
}

async function surahPage(n) {
  const data = await getQuran();
  await getReciters();
  const rec = currentReciter();
  const s = (data.surahs || []).find((x) => x.n === n);
  if (!s) {
    app.innerHTML = `<h1>السورة غير موجودة</h1><a class="small" href="#/quran">← رجوع للقرآن</a>`;
    return;
  }
  const reciter = data.reciter || {};
  const padded = String(n).padStart(3, "0");
  const proxied = "/api/quran-audio/" + n + "?v=3";
  const direct = "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/" + padded + ".mp3";
  const ayahs = (data.texts || {})[String(n)] || null;
  app.innerHTML = `
    <div class="qn-bar">
      <div class="qn-tools">
        <a class="qn-tool" href="#/quran" aria-label="كل السور">${ico("book")}</a>
        <a class="qn-tool" href="#/" aria-label="الرئيسية">${ico("home")}</a>
      </div>
      <a class="qn-brand" href="#/quran">${ico("quran")}<h1 class="qn-brand-h1">القرآن الكريم</h1></a>
    </div>
    <div class="qn-tabs">
      <a class="on" href="#/quran/${n}">المصحف المرتل</a>
      <a href="#/quran">كل السور</a>
    </div>
    <section class="qn-card">
      <div class="qn-medal"><div class="face logo"><img src="/logo.jpg" alt="شعار منصة مشكاة" /></div></div>
      <h1 class="qn-surah">سورة ${esc(surahName(s.name))}</h1>
      <div class="qn-meta"><b>${esc(s.place)}</b> ◆ ${s.count} ${ayahWord(s.count)}</div>
      <button class="qn-reciter qn-rec-btn" id="qrec" type="button">
        <span>${esc(rec.name)}</span>
        <span class="qn-rec-tag">تغيير القارئ ▾</span>
      </button>
      <div class="qn-sub">${esc(rec.moshaf || "حفص عن عاصم - مرتل")}</div>
      <canvas class="qn-wave" id="qwave" aria-hidden="true"></canvas>
      <div class="qn-play">
        <button id="qplay" type="button" aria-label="تشغيل">${ico("play")}</button>
        <span class="t" id="qcur">0:00</span>
        <div class="track" id="qtrack"><div class="fill" id="qfill"></div></div>
        <span class="t" id="qdur">--:--</span>
      </div>
      <div class="qn-controls">
        <button id="qspeed" type="button">السرعة ×١</button>
        <button id="qrepeat" type="button">تكرار</button>
        <button id="qsleep" type="button">مؤقت</button>
        <a class="qn-dl" id="qdl" href="/api/quran-audio/${n}?v=2&dl=1&r=${encodeURIComponent(rec.id || QP.reciterId || "")}&fn=${encodeURIComponent("سورة " + surahName(s.name))}" download aria-label="تحميل التلاوة">${ico("dl")}<span>تحميل</span></a>
      </div>
      <button class="qn-pip" id="qpip" type="button" hidden>فقاعة خارج المنصة</button>
      <div class="small" id="qmsg" style="margin-top:10px;text-align:center">التلاوة تعمل عند الضغط على تشغيل — لا يوجد تشغيل تلقائي.</div>
    </section>
    ${ayahs ? `<div class="box" style="margin-top:12px">
      <div class="card-head">${ico("book")}<span class="pill">نص السورة</span>
        <button class="btn ghost" id="qhide" type="button" style="margin-right:auto">اختبر حفظك</button>
      </div>
      ${ayahs.map((t, i) => `<div class="ayah" data-a="${i}">${esc(t)}<span class="n">${arNum(i + 1)}</span></div>`).join("")}
      <p class="small">النص بالخط العثماني برواية حفص عن عاصم.</p>
    </div>` : ""}
    <div class="qnav">
      ${n > 1 ? `<a class="btn ghost" href="#/quran/${n - 1}">← السابقة</a>` : `<span></span>`}
      ${n < 114 ? `<a class="btn ghost" href="#/quran/${n + 1}">التالية ←</a>` : `<span></span>`}
    </div>
  `;
  const audio = QP.open(n, surahName(s.name));
  const recBtn = document.getElementById("qrec");
  if (recBtn) recBtn.addEventListener("click", () => openReciterPicker(() => {
    const wasPlaying = !audio.paused;
    Promise.resolve(surahPage(n)).then(() => {
      if (wasPlaying) { const pr = QP.el.play(); if (pr && pr.catch) pr.catch(() => {}); }
    });
  }));
  const cur = document.getElementById("qcur");
  const dur = document.getElementById("qdur");
  const fill = document.getElementById("qfill");
  const track = document.getElementById("qtrack");
  const playBtn = document.getElementById("qplay");
  const msg = document.getElementById("qmsg");
  const DEFAULT_MSG = "التلاوة تعمل عند الضغط على تشغيل — لا يوجد تشغيل تلقائي.";
  let speed = 1;
  let repeat = false;
  let sleepTimer = null;
  let watch = null;
  let usedFallback = false;
  const speeds = [1, 1.25, 1.5, 0.75];
  const setMsg = (t) => { msg.textContent = t; };
  const clearWatch = () => { if (watch) { clearTimeout(watch); watch = null; } };
  const giveUp = () => {
    clearWatch();
    msg.innerHTML = `التلاوة لا تعمل على هذه الشبكة. <a href="${esc(direct)}" target="_blank" rel="noopener">افتح ملف التلاوة مباشرة</a>`;
  };
  const armWatch = () => {
    clearWatch();
    watch = setTimeout(() => {
      if (audio.readyState >= 1 || audio.currentTime > 0) return;
      if (!usedFallback) {
        usedFallback = true;
        setMsg("التحميل بطيء — بنجرب مصدر تاني للتلاوة…");
        audio.src = direct;
        audio.load();
        const p = audio.play();
        if (p && p.catch) p.catch(() => {});
        armWatch();
      } else {
        giveUp();
      }
    }, 9000);
  };
  const startPlay = () => {
    setMsg("بيحمّل التلاوة…");
    const p = audio.play();
    if (p && p.catch) p.catch(() => {
      clearWatch();
      if (!usedFallback) {
        usedFallback = true;
        audio.src = direct;
        audio.load();
        const p2 = audio.play();
        if (p2 && p2.catch) p2.catch(() => giveUp());
        armWatch();
      } else {
        giveUp();
      }
    });
    armWatch();
  };
  playBtn.addEventListener("click", () => {
    if (audio.paused) startPlay();
    else audio.pause();
  });
  audio.addEventListener("loadedmetadata", () => {
    clearWatch();
    dur.textContent = fmtTime(audio.duration);
    if (!audio.paused) setMsg("التلاوة شغالة.");
  });
  audio.addEventListener("play", () => {
    playBtn.innerHTML = ico("pause");
    playBtn.setAttribute("aria-label", "إيقاف مؤقت");
    updateMini();
  });
  audio.addEventListener("playing", () => {
    clearWatch();
    if (!repeat) setMsg("التلاوة شغالة — ممكن تسرّعها أو تكررها من تحت.");
  });
  audio.addEventListener("waiting", () => setMsg("لحظة… بيحمّل باقي التلاوة."));
  audio.addEventListener("pause", () => {
    playBtn.innerHTML = ico("play");
    playBtn.setAttribute("aria-label", "تشغيل");
    updateMini();
  });
  audio.addEventListener("error", () => {
    if (!usedFallback) {
      usedFallback = true;
      audio.src = direct;
      audio.load();
      const p = audio.play();
      if (p && p.catch) p.catch(() => giveUp());
      armWatch();
    } else {
      giveUp();
    }
  });
  audio.addEventListener("timeupdate", () => {
    cur.textContent = fmtTime(audio.currentTime);
    if (audio.duration) fill.style.width = ((audio.currentTime / audio.duration) * 100).toFixed(2) + "%";
  });
  audio.addEventListener("ended", () => {
    if (repeat) {
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      setMsg("خلصت التلاوة. تقدر تعيدها من زرار التشغيل.");
    }
  });
  track.addEventListener("click", (ev) => {
    if (!audio.duration) return;
    const r = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
    audio.currentTime = ratio * audio.duration;
  });
  document.getElementById("qspeed").addEventListener("click", (ev) => {
    const i = speeds.indexOf(speed);
    speed = speeds[(i + 1) % speeds.length];
    audio.playbackRate = speed;
    ev.currentTarget.textContent = "السرعة ×" + String(speed).replace(".", "٫");
    ev.currentTarget.classList.toggle("on", speed !== 1);
  });
  document.getElementById("qrepeat").addEventListener("click", (ev) => {
    repeat = !repeat;
    ev.currentTarget.classList.toggle("on", repeat);
    setMsg(repeat ? "التكرار شغال: هتعيد السورة لما تخلص." : "التكرار وقف.");
  });
  document.getElementById("qsleep").addEventListener("click", (ev) => {
    if (sleepTimer) {
      clearTimeout(sleepTimer);
      sleepTimer = null;
      ev.currentTarget.classList.remove("on");
      ev.currentTarget.textContent = "مؤقت";
      setMsg("المؤقت اتلغى.");
      return;
    }
    sleepTimer = setTimeout(() => {
      audio.pause();
      sleepTimer = null;
      const b = document.getElementById("qsleep");
      if (b) { b.classList.remove("on"); b.textContent = "مؤقت"; }
      if (msg) msg.textContent = "المؤقت خلص ووقف التشغيل.";
    }, 15 * 60000);
    ev.currentTarget.classList.add("on");
    ev.currentTarget.textContent = "مؤقت ١٥ دقيقة";
    setMsg("هيوقف التشغيل بعد ١٥ دقيقة.");
  });
  // ===== الموجة الصوتية: بتتحرك مع الصوت وتقف لما يتوقف =====
  const waveEl = document.getElementById("qwave");
  const wctx = waveEl ? waveEl.getContext("2d") : null;
  const BARS = 56;
  let analyser = null;
  let actx = null;
  let fdata = null;
  let raf = null;
  let tphase = 0;
  const fitWave = () => {
    const r = waveEl.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * dpr));
    const h = Math.max(2, Math.round(r.height * dpr));
    if (waveEl.width !== w) waveEl.width = w;
    if (waveEl.height !== h) waveEl.height = h;
    wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: r.width, h: r.height };
  };
  const idleLevels = () => {
    const out = [];
    for (let i = 0; i < BARS; i++) {
      const t = i / (BARS - 1);
      out.push(0.07 + 0.3 * Math.exp(-Math.pow((t - 0.5) / 0.17, 2)));
    }
    return out;
  };
  const paintWave = (levels) => {
    if (!wctx) return;
    const { w, h } = fitWave();
    wctx.clearRect(0, 0, w, h);
    const mid = h / 2;
    const gap = 2;
    const bw = Math.max(1.5, (w - gap * (BARS - 1)) / BARS);
    const grad = wctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "rgba(217,184,92,.22)");
    grad.addColorStop(0.5, "#C9A227");
    grad.addColorStop(1, "rgba(217,184,92,.22)");
    wctx.fillStyle = grad;
    for (let i = 0; i < BARS; i++) {
      const v = Math.max(0.04, levels[i] || 0);
      const bh = Math.max(2, v * (h - 4));
      const x = i * (bw + gap);
      const y = mid - bh / 2;
      const rr = Math.min(bw / 2, 2.5);
      wctx.beginPath();
      if (wctx.roundRect) wctx.roundRect(x, y, bw, bh, rr);
      else wctx.rect(x, y, bw, bh);
      wctx.fill();
    }
  };
  const liveLevels = () => {
    const out = new Array(BARS);
    if (analyser && fdata) {
      analyser.getByteFrequencyData(fdata);
      const bins = fdata.length;
      for (let i = 0; i < BARS; i++) {
        const m = Math.abs(i - (BARS - 1) / 2);
        const a = Math.floor((m / BARS) * bins * 1.15);
        const b = Math.max(a + 1, Math.floor(((m + 1) / BARS) * bins * 1.15));
        let sum = 0;
        for (let k = a; k < b; k++) sum += fdata[k];
        out[i] = Math.min(1, (sum / (b - a) / 255) * 2.1);
      }
    } else {
      for (let i = 0; i < BARS; i++) {
        const t = i / (BARS - 1);
        const env = Math.exp(-Math.pow((t - 0.5) / 0.46, 2));
        out[i] = 0.08 + env * (0.5 * Math.abs(Math.sin(tphase + t * 8.5)) + 0.22 * Math.abs(Math.sin(tphase * 1.7 + t * 19)));
      }
    }
    return out;
  };
  const loopWave = () => {
    if (raf) return;
    const step = () => {
      if (audio.paused) { raf = null; return; }
      tphase += 0.11;
      paintWave(liveLevels());
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const stopWave = () => {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    paintWave(idleLevels());
  };
  // مهم: مش بنمرر الصوت على Web Audio عشان مايتقطعش في الخلفية على iOS
  // (الـAudioContext بيتوقف لما المتصفح يروح للخلفية). الموجة بتتحرك بشكل حيوي بدل التحليل.
  const ensureAudioGraph = () => {
    analyser = null;
    fdata = null;
  };
  if (waveEl && wctx) {
    paintWave(idleLevels());
    window.addEventListener("resize", () => { if (audio.paused) paintWave(idleLevels()); });
    audio.addEventListener("playing", () => { ensureAudioGraph(); loopWave(); });
    audio.addEventListener("play", () => { ensureAudioGraph(); loopWave(); });
    audio.addEventListener("pause", stopWave);
    audio.addEventListener("ended", stopWave);
  }
  // ===== فقاعة خارج المنصة (Picture-in-Picture) — أندرويد كروم فقط =====
  const pipBtn = document.getElementById("qpip");
  const pipSupported = () => {
    try {
      return !!(document.pictureInPictureEnabled
        && window.HTMLCanvasElement && HTMLCanvasElement.prototype.captureStream
        && HTMLVideoElement.prototype.requestPictureInPicture
        && !/iPad|iPhone|iPod/.test(navigator.userAgent));
    } catch (e) { return false; }
  };
  if (pipBtn && pipSupported()) pipBtn.hidden = false;
  if (pipBtn) pipBtn.addEventListener("click", async () => {
    if (document.pictureInPictureElement) {
      try { await document.exitPictureInPicture(); } catch (e) {}
      return;
    }
    try {
      if (audio.paused) startPlay();
      const cv = document.createElement("canvas");
      cv.width = 480; cv.height = 270;
      const cx = cv.getContext("2d");
      const logo = new Image();
      logo.src = "/logo.jpg";
      await new Promise((res) => { logo.onload = res; logo.onerror = res; });
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!QP.actx) {
        QP.actx = new AC();
        QP.pipSrc = QP.actx.createMediaElementSource(audio);
        QP.pipSrc.connect(QP.actx.destination);
      }
      const dest = QP.actx.createMediaStreamDestination();
      QP.pipSrc.connect(dest);
      const stream = cv.captureStream(20);
      dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      const v = document.createElement("video");
      v.playsInline = true;
      v.autoplay = true;
      v.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0";
      document.body.appendChild(v);
      v.srcObject = stream;
      await new Promise((res) => {
        let done = false;
        const fin = () => { if (!done) { done = true; res(); } };
        v.addEventListener("loadedmetadata", fin, { once: true });
        v.addEventListener("loadeddata", fin, { once: true });
        setTimeout(fin, 1200);
      });
      const pr = v.play();
      if (pr && pr.catch) await pr.catch(() => {});
      let raf = null;
      let ph = 0;
      const draw = () => {
        ph += 0.1;
        cx.fillStyle = "#141210";
        cx.fillRect(0, 0, 480, 270);
        const grd = cx.createRadialGradient(240, 96, 8, 240, 96, 150);
        grd.addColorStop(0, "rgba(201,162,39,.28)");
        grd.addColorStop(1, "rgba(201,162,39,0)");
        cx.fillStyle = grd;
        cx.fillRect(0, 0, 480, 270);
        cx.save();
        cx.beginPath();
        cx.arc(240, 92, 62, 0, Math.PI * 2);
        cx.closePath();
        cx.clip();
        if (logo.complete && logo.naturalWidth) cx.drawImage(logo, 178, 30, 124, 124);
        cx.restore();
        cx.strokeStyle = "rgba(217,184,92,.85)";
        cx.lineWidth = 2;
        cx.beginPath();
        cx.arc(240, 92, 62, 0, Math.PI * 2);
        cx.stroke();
        cx.fillStyle = "#F3E3B4";
        cx.textAlign = "center";
        cx.font = "bold 26px Tahoma, Arial, sans-serif";
        cx.fillText("سورة " + surahName(s.name), 240, 190);
        cx.fillStyle = "#bfb39a";
        cx.font = "15px Tahoma, Arial, sans-serif";
        cx.fillText("محمد صديق المنشاوي · حفص عن عاصم", 240, 214);
        for (let i = 0; i < 40; i++) {
          const t = i / 39;
          const env = Math.exp(-Math.pow((t - 0.5) / 0.45, 2));
          const hgt = 4 + env * (26 * Math.abs(Math.sin(ph + t * 8)) + 10 * Math.abs(Math.sin(ph * 1.6 + t * 17)));
          cx.fillStyle = "rgba(201,162,39,.9)";
          cx.fillRect(30 + i * 10.5, 240 - hgt / 2, 6, hgt);
        }
        raf = requestAnimationFrame(draw);
      };
      draw();
      v.addEventListener("leavepictureinpicture", () => {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        stream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
        try { v.srcObject = null; } catch (e) {}
        v.remove();
        if (pipBtn) pipBtn.textContent = "فقاعة خارج المنصة";
      }, { once: true });
      await v.requestPictureInPicture();
      pipBtn.textContent = "اقفل الفقاعة";
    } catch (e) {
      if (pipBtn) pipBtn.hidden = true;
      setMsg("هذا المتصفح لا يسمح بالفقاعة خارج المنصة — التلاوة تعمل بشكل عادي داخل المنصة.");
      try { const vv = document.querySelector("video"); if (vv) vv.remove(); } catch (err) {}
    }
  });
  const hideBtn = document.getElementById("qhide");
  if (hideBtn) {
    hideBtn.addEventListener("click", () => {
      const on = hideBtn.classList.toggle("on");
      hideBtn.textContent = on ? "اظهر النص" : "اختبر حفظك";
      app.querySelectorAll(".ayah").forEach((a) => {
        a.classList.toggle("hide", on);
        if (on) a.addEventListener("click", () => a.classList.remove("hide"), { once: true });
      });
    });
  }
  if (audio.readyState >= 1 && isFinite(audio.duration)) {
    dur.textContent = fmtTime(audio.duration);
    if (audio.duration) fill.style.width = ((audio.currentTime / audio.duration) * 100).toFixed(2) + "%";
  }
  if (!audio.paused) {
    playBtn.innerHTML = ico("pause");
    playBtn.setAttribute("aria-label", "إيقاف مؤقت");
    ensureAudioGraph();
    loopWave();
  }
  if (audio.readyState === 0) setMsg(DEFAULT_MSG);
}

async function quizzesGradePage(gradeId) {
  const [data, cat] = await Promise.all([api("/quizzes"), getCatalog()]);
  const gradeName = (cat.grades.find((g) => g.id === gradeId) || {}).name || gradeId;
  const list = data.quizzes.filter((q) => q.grade === gradeId && !HIDDEN_BANK(q.id) && q.subject !== "qudurat");
  if (!list.length) {
    app.innerHTML = `<div class="card"><h2>لا توجد تدريبات لهذا الصف بعد</h2><a class="btn" href="#/quizzes">كل الصفوف</a></div>`;
    return;
  }
  const tests = list.filter((q) => q.subject === "tests");
  const bySub = {};
  for (const q of list) { if (q.subject !== "tests") (bySub[q.subject] = bySub[q.subject] || []).push(q); }
  const subOrder = (cat.subjects || []).map((x) => x.id);
  const subjects = Object.keys(bySub).sort((a, b) => subOrder.indexOf(a) - subOrder.indexOf(b));
  const subName = (id) => (cat.subjects.find((x) => x.id === id) || {}).name || id;
  app.innerHTML = `
    <a class="small" href="#/quizzes">← كل الصفوف</a>
    ${pgHero("تدريبات " + gradeName, "اختر المادة، ثم التدريب الذي تريده. كل تدريب يُصحَّح لحظيًا مع التعليل.", "quiz")}
    ${tests.length ? `<div class="section-title"><h2>الاختبارات</h2><span class="small">١٠ اختبارات لكل فصل · كل اختبار ٤٠ درجة</span></div>
    <div class="grid">
      ${["1", "2"].map((t) => `<a class="sec-tile note-tile" href="#/quizzes/${esc(gradeId)}/tests/${t}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>${esc(TERM_NAME[t])}</strong>
        <small>${arDigits(tests.filter((q) => String(q.term) === t).length)} اختبارًا من ٤٠</small>
      </a>`).join("")}
    </div>` : ""}
    <div class="grid">
      ${subjects.map((sid) => `
        <a class="sec-tile note-tile" href="#/quizzes/${gradeId}/${sid}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${esc(subName(sid))}</strong>
          <small>${cTrain(bySub[sid].length)}</small>
        </a>`).join("")}
    </div>`;
}

const TERM_NAME = { "1": "الفصل الدراسي الأول", "2": "الفصل الدراسي الثاني", "0": "الفصل غير محدد بعد" };
const TERM_HINT = {
  "1": "تدريبات الفصل الأول حسب توزيع المقرر",
  "2": "تدريبات الفصل الثاني حسب توزيع المقرر",
  "0": "تدريبات لم يُثبت فصلها من توزيع المقرر الرسمي بعد، وهي متاحة كاملة"
};

async function quizzesSubjectPage(gradeId, subjectId) {
  const [data, cat] = await Promise.all([api("/quizzes"), getCatalog()]);
  const gradeName = (cat.grades.find((g) => g.id === gradeId) || {}).name || gradeId;
  const subjectName = subjectId === "tests" ? "الاختبارات" : ((cat.subjects.find((x) => x.id === subjectId) || {}).name || subjectId);
  const list = data.quizzes.filter((q) => q.grade === gradeId && q.subject === subjectId && !HIDDEN_BANK(q.id));
  const count = (t) => list.filter((q) => String(q.term || "0") === t).length;
  const terms = ["1", "2"].concat(count("0") ? ["0"] : []);
  app.innerHTML = `
    <a class="small" href="#/quizzes/${esc(gradeId)}">← ${esc(gradeName)}</a>
    ${pgHero("تدريبات " + subjectName + " — " + gradeName, "اختر الفصل الدراسي، ثم التدريب. كل تدريب يُصحَّح لحظيًا مع بيان الإجابة وتعليلها.", "quiz")}
    <div class="grid">
      ${terms.map((t) => `
        <a class="sec-tile note-tile" href="#/quizzes/${esc(gradeId)}/${esc(subjectId)}/${t}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${TERM_NAME[t]}</strong>
          <small>${arDigits(count(t))} تدريبًا</small>
        </a>`).join("")}
    </div>
    <div class="card" style="margin-top:14px">
      <div class="meta">تقسيم الفصلين يتبع توزيع مقررات وزارة التعليم. ما لم يثبت فصله من التوزيع الرسمي يظهر في «الفصل غير محدد بعد» بدلًا من نسبه إلى فصل بالتخمين.</div>
    </div>`;
}

async function quizzesTermPage(gradeId, subjectId, term) {
  const [data, cat] = await Promise.all([api("/quizzes"), getCatalog()]);
  const gradeName = (cat.grades.find((g) => g.id === gradeId) || {}).name || gradeId;
  const subjectName = subjectId === "tests" ? "الاختبارات" : ((cat.subjects.find((x) => x.id === subjectId) || {}).name || subjectId);
  const list = data.quizzes.filter((q) => q.grade === gradeId && q.subject === subjectId && !HIDDEN_BANK(q.id) && String(q.term || "0") === term);
  const ordered = list.slice().sort((x, y) => String(x.title).localeCompare(String(y.title), "ar", { numeric: true }));
  app.innerHTML = `
    <a class="small" href="#/quizzes/${esc(gradeId)}/${esc(subjectId)}">← ${esc(subjectName)}</a>
    ${pgHero(subjectName + " — " + (TERM_NAME[term] || ""), TERM_HINT[term] || "", "quiz")}
    <div class="grid">
      ${ordered.map((q) => `
        <a class="sec-tile note-tile" href="#/quiz/${q.id}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${esc(q.title)}</strong>
          <small>${arDigits(q.count)} سؤالًا${q.subject === "tests" ? " · ٤٠ درجة" : ""}</small>
        </a>`).join("") || '<p class="small">لا توجد تدريبات في هذا الفصل بعد.</p>'}
    </div>`;
}

// ---------- كتب الوزارة: دليل الصفوف والمواد والفصلين مع روابط بوابة عين الرسمية ----------
// ===== أغلفة كتب المنهج: تصميم بروح أغلفة كتب الوزارة =====
const COVER_SKIN = {
  arabic:  { c1: "#7E2222", c2: "#A8382C", ink: "#FFF8E8" },
  math:    { c1: "#0E3163", c2: "#1C5697", ink: "#F3F8FF" },
  science: { c1: "#0C5344", c2: "#157A60", ink: "#F1FBF6" },
  islamic: { c1: "#0B4636", c2: "#116B4F", ink: "#F3FBF4" },
  social:  { c1: "#6E4310", c2: "#9C6320", ink: "#FFF8EA" },
  english: { c1: "#33265C", c2: "#513C8C", ink: "#F6F2FF" },
  digital: { c1: "#0A3A4A", c2: "#0F5D76", ink: "#F0FBFF" },
  quran:   { c1: "#123A5E", c2: "#1B5C86", ink: "#F2F9FF" },
  tafsir:  { c1: "#14384A", c2: "#1D5668", ink: "#F2FBFF" },
  hadith:  { c1: "#173A34", c2: "#215C4E", ink: "#F3FBF7" },
  aqidah:  { c1: "#0D3B4E", c2: "#155A6E", ink: "#F2FAFD" },
  fiqh:    { c1: "#123F39", c2: "#1A6355", ink: "#F2FBF6" },
  sira:    { c1: "#2A3A1E", c2: "#415A2C", ink: "#F6FBEE" },
  thaqafa: { c1: "#203A2E", c2: "#315A45", ink: "#F3FBF5" },
  nahw:    { c1: "#5C2418", c2: "#873A27", ink: "#FFF6EF" },
  sarf:    { c1: "#5A2A12", c2: "#84401D", ink: "#FFF7EE" },
  balagha: { c1: "#4A1F3A", c2: "#6E3057", ink: "#FDF3F9" },
  adab:    { c1: "#6B1F2E", c2: "#963043", ink: "#FFF5F7" },
  imla:    { c1: "#54210F", c2: "#7C3318", ink: "#FFF6F0" },
  insha:   { c1: "#3F2A12", c2: "#61411D", ink: "#FFF9F0" },
  khat:    { c1: "#2B2B2B", c2: "#474747", ink: "#FAF7EC" },
  faraid:  { c1: "#1F3A2A", c2: "#2E5640", ink: "#F3FBF6" },
  arud:    { c1: "#43263A", c2: "#633C57", ink: "#FCF3F9" },
  mantiq:  { c1: "#233A46", c2: "#345A6B", ink: "#F2FAFD" },
  "tarikh-adab": { c1: "#3A2A16", c2: "#57401F", ink: "#FFF9F1" },
  default: { c1: "#2B2B2B", c2: "#4A4A4A", ink: "#FBF7EC" },
};
const COVER_ART = {
  tafsir: "islamic", hadith: "islamic", aqidah: "islamic", fiqh: "islamic", sira: "islamic",
  quran: "islamic", thaqafa: "islamic", faraid: "islamic",
  nahw: "arabic", sarf: "arabic", balagha: "arabic", adab: "arabic", imla: "arabic",
  insha: "arabic", khat: "arabic", arud: "arabic", "tarikh-adab": "arabic", mantiq: "arabic",
};
const COVER_COUNTRY = {
  sa: { name: "المملكة العربية السعودية", kind: "sa" },
  eg: { name: "جمهورية مصر العربية", kind: "eg" },
};
let __cvSeq = 0;
function coverOrnament(kind, gold) {
  if (kind === "eg") {
    return `<g opacity=".85" fill="none" stroke="${gold}" stroke-width="1.6" stroke-linejoin="round">
      <path d="M58 332l22-28 22 28z"/><path d="M104 332l13-18 13 18z"/>
      <circle cx="198" cy="318" r="9"/><path d="M70 332h158" stroke-width="2"/></g>`;
  }
  return `<g opacity=".85" fill="none" stroke="${gold}" stroke-width="1.6">
    <path d="M58 318l14-14 14 14-14 14z"/><path d="M86 318l14-14 14 14-14 14z" opacity=".65"/>
    <path d="M196 304v28M182 318h28M186 308l20 20M206 308l-20 20"/></g>`;
}
function bookCover(o) {
  const sk = COVER_SKIN[o.subject] || COVER_SKIN.default;
  const co = COVER_COUNTRY[o.country || "sa"] || COVER_COUNTRY.sa;
  const gold = "#E4C878";
  const gid = "cvg" + (++__cvSeq);
  const art = (SUBJ_ART[COVER_ART[o.subject] || o.subject] || SUBJ_ART.default).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const term = o.term ? "الفصل الدراسي " + (String(o.term) === "2" ? "الثاني" : "الأول") : "الفصلان الدراسيان";
  return `<svg class="bk-cv" viewBox="0 0 300 400" role="img" aria-label="${esc(o.title)} ${esc(o.sub || "")}">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${sk.c1}"/><stop offset="1" stop-color="${sk.c2}"/></linearGradient></defs>
    <rect width="300" height="400" rx="16" fill="url(#${gid})"/>
    <rect x="11" y="11" width="278" height="378" rx="11" fill="none" stroke="${gold}" stroke-opacity=".55" stroke-width="1.5"/>
    <rect x="17" y="17" width="266" height="366" rx="8" fill="none" stroke="${gold}" stroke-opacity=".2"/>
    <text x="150" y="49" text-anchor="middle" font-size="15" font-weight="700" fill="${gold}" direction="rtl">${esc(co.name)}</text>
    <text x="150" y="71" text-anchor="middle" font-size="12" fill="${sk.ink}" fill-opacity=".82" direction="rtl">${esc(o.top2 || "كتاب الطالب")}</text>
    <path d="M64 83h172" stroke="${gold}" stroke-opacity=".5"/>
    <circle cx="150" cy="150" r="54" fill="rgba(255,255,255,.1)" stroke="${gold}" stroke-opacity=".45"/>
    <svg x="106" y="106" width="88" height="88" viewBox="0 0 120 120">${art}</svg>
    <text x="150" y="240" text-anchor="middle" font-size="26" font-weight="800" fill="${sk.ink}" direction="rtl">${esc(o.title)}</text>
    <text x="150" y="270" text-anchor="middle" font-size="15" font-weight="700" fill="${gold}" direction="rtl">${esc(o.sub || "")}</text>
    <text x="150" y="293" text-anchor="middle" font-size="13" fill="${sk.ink}" fill-opacity=".85" direction="rtl">${term}</text>
    ${coverOrnament(co.kind, gold)}
    <rect x="11" y="336" width="278" height="53" rx="11" fill="rgba(0,0,0,.22)"/>
    <text x="150" y="369" text-anchor="middle" font-size="13" font-weight="700" fill="${gold}" direction="rtl">منصة مشكاة</text>
  </svg>`;
}

const TB_PORTAL = "https://www.ien.edu.sa/";
async function textbooksPage(gradeId) {
  const cat = await getCatalog();
  if (!gradeId) {
    app.innerHTML = `
      ${pgHero("كتب الوزارة", "كتب المقررات الرسمية لكل صف ومادة وفصل. تُفتح من بوابة عين الرسمية التابعة لوزارة التعليم بحسابك في منصة مدرستي.", "book")}
      <div class="section-title"><h2>الصفوف</h2><span class="small">${(cat.grades || []).length} صفًا</span></div>
      <div class="grid">
        ${(cat.grades || []).map((g) => `
          <a class="sec-tile note-tile" href="#/textbooks/${g.id}">
            <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
            <strong>${esc(g.name)}</strong>
            <small>الفصلان · كل المواد</small>
          </a>`).join("")}
      </div>
      <div class="card" style="margin-top:14px">
        <div class="meta">كتب الوزارة مملوكة لوزارة التعليم، فالمنصة تفتحها من المصدر الرسمي ولا تنسخ ملفاتها.</div>
      </div>`;
    return;
  }
  const grade = (cat.grades || []).find((g) => g.id === gradeId) || { name: gradeId };
  app.innerHTML = `
    <a class="small" href="#/textbooks">← كل الصفوف</a>
    ${pgHero("كتب " + grade.name, "اختر المادة ثم الفصل الدراسي، وسيُفتح كتاب الوزارة من بوابة عين الرسمية.", "book")}
    <div class="bk-cv-grid">
      ${(cat.subjects || []).filter((sub) => sub.id !== "qudurat" && sub.id !== "tahsili").map((sub) => `
        <a class="bk-cv-card" href="#/textbooks/${esc(gradeId)}/${esc(sub.id)}">
          ${bookCover({ subject: sub.id, title: sub.name, sub: grade.name, country: "sa" })}
          <span class="bk-cv-s">الفصلان</span>
        </a>`).join("")}
    </div>
    <div class="card" style="margin-top:14px"><div class="meta">الأغلفة تصميم مشكاة، والكتاب نفسه يُفتح من بوابة عين الرسمية التابعة لوزارة التعليم.</div></div>`;
}

async function textbooksSubjectPage(gradeId, subjectId) {
  const cat = await getCatalog();
  const grade = (cat.grades || []).find((g) => g.id === gradeId) || { name: gradeId };
  const subject = (cat.subjects || []).find((x) => x.id === subjectId) || { name: subjectId };
  app.innerHTML = `
    <a class="small" href="#/textbooks/${esc(gradeId)}">← ${esc(grade.name)}</a>
    ${pgHero("كتب " + subject.name + " — " + grade.name, "كتاب الوزارة يُفتح من بوابة عين الرسمية بعد تسجيل الدخول بحساب مدرستي.", "book")}
    <div class="bk-cv-grid bk-cv-2">
      ${["1", "2"].map((t) => `<a class="bk-cv-card" href="${TB_PORTAL}" target="_blank" rel="noopener">
        ${bookCover({ subject: subjectId, title: subject.name, sub: grade.name, term: t, country: "sa" })}
        <span class="bk-cv-t">الفصل الدراسي ${t === "1" ? "الأول" : "الثاني"}</span>
        <span class="bk-cv-s">افتح من عين ←</span>
      </a>`).join("")}
    </div>
    <div class="card" style="margin-top:14px">
      <div class="meta">كتاب الوزارة يُفتح من بوابة عين الرسمية بعد تسجيل الدخول بحسابك في منصة مدرستي، ولا تُخزّن المنصة نسخة منه.</div>
    </div>`;
}

async function quizzesPage() {
  const data = await api("/quizzes");
  const cat = await getCatalog();
  data.quizzes = data.quizzes.filter((q) => !HIDDEN_BANK(q.id) && q.subject !== "qudurat");
  const byGrade = {};
  for (const q of data.quizzes) {
    const g = byGrade[q.grade] || (byGrade[q.grade] = { banks: 0, subs: {} });
    g.banks++;
    g.subs[q.subject] = 1;
  }
  const gradeOrder = (cat.grades || []).map((g) => g.id);
  const gradeTiles = Object.entries(byGrade)
    .map(([id, g]) => ({
      id,
      name: (cat.grades.find((x) => x.id === id) || {}).name || id,
      banks: g.banks,
      subjects: Object.keys(g.subs).length,
    }))
    .sort((a, b) => gradeOrder.indexOf(a.id) - gradeOrder.indexOf(b.id));
  app.innerHTML = `
    ${pgHero("التدريبات والاختبارات", "كل تدريب يُصحَّح لحظيًا مع بيان الإجابة الصحيحة وتعليلها، وتُحفظ النتيجة في حسابك.", "quiz")}
    <div class="section-title"><h2>الصفوف</h2><span class="small">${gradeTiles.length} صفًا فيه تدريبات</span></div>
    <div class="grid">
      ${gradeTiles.map((g) => `
        <a class="sec-tile note-tile" href="#/quizzes/${g.id}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${esc(g.name)}</strong>
          <small>${cTrain(g.banks)} · ${arCount(g.subjects, { one: "مادة", two: "مادتان", few: "مواد", many: "مادة" })}</small>
        </a>`).join("")}
    </div>`;
}


async function quduratPage() {
  const [lessonsData, quizzesData, notesData] = await Promise.all([api("/lessons"), api("/quizzes"), api("/notes").catch(() => ({ notes: [] }))]);
  const qdLessons = lessonsData.lessons.filter((l) => l.subject === "qudurat");
  const qdBanks = quizzesData.quizzes.filter((q) => q.subject === "qudurat");
  const verbal = qdBanks.filter((q) => (q.kicker || "").includes("لفظي"));
  const quant = qdBanks.filter((q) => (q.kicker || "").includes("كمي"));
  const totalQ = qdBanks.reduce((n, q) => n + q.count, 0);
  const seriesOf = (list) => {
    const map = {};
    for (const q of list) {
      const si = setInfo(q.id);
      if (!si) continue;
      const e = map[si.sec] || (map[si.sec] = { sec: si.sec, sets: 0, qs: 0, first: null, firstNo: 99 });
      e.sets++; e.qs += q.count;
      if (si.no < e.firstNo) { e.firstNo = si.no; e.first = q.id; }
    }
    return Object.values(map).sort((a, b) => (SEC_ORDER[a.sec] || 9) - (SEC_ORDER[b.sec] || 9));
  };
  const allSeries = seriesOf(qdBanks);
  const qdNotes = (notesData && notesData.notes) || [];
  const firstSet = allSeries.length ? allSeries[0].first : (qdBanks[0] || {}).id;
  const verbalPlain = verbal.filter((q) => !setInfo(q.id));
  const quantPlain = quant.filter((q) => !setInfo(q.id));
  app.innerHTML = `
    <section class="qd-band">
      <div class="qd-icon">${ico("star")}</div>
      <div>
        <h1 style="margin:0">قسم القدرات</h1>
        <p style="margin:6px 0 0">لفظي وكمي: ${cBank(qdBanks.length)} تدريب و${cQ(totalQ)} بشرح لكل سؤال، و${cLesson(qdLessons.length)} شرح — مرتبة على تقسيمة اختبار القدرات.</p>
        ${firstSet ? `<div class="qd-start"><a class="btn lime" href="#/quiz/${firstSet}">${ico("quiz")}<span>ابدأ التدريب الآن — ١٠ أسئلة</span></a></div>` : ""}
      </div>
    </section>
    <div class="section-title"><h2>سلاسل التدريب</h2><span class="small">${arCount(allSeries.length,{one:"سلسلة",two:"سلسلتان",few:"سلاسل",many:"سلسلة"})} · ١٠ أسئلة في المجموعة</span></div>
    <div class="grid">
      ${allSeries.map((x) => `
        <a class="sec-tile note-tile" href="#/quiz/${x.first}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${esc(SEC_NAME[x.sec] || x.sec)}</strong>
          <small>${x.qs} سؤالًا · ${x.sets} مجموعات</small>
        </a>`).join("")}
    </div>
    <div class="section-title"><h2>بنوك اللفظي</h2><span class="small">${cBank(verbalPlain.length)}</span></div>
    <div class="grid">
      ${verbalPlain.map((q) => `
        <article class="card">
          <div class="card-head">${ico("quiz")}<span class="pill">${esc(q.kicker)}</span></div>
          <h3>${esc(q.title)}</h3>
          <div class="meta">${cQ(q.count)}</div>
          <a class="more" href="#/quiz/${q.id}">ابدأ التدريب ←</a>
        </article>`).join("")}
    </div>
    <div class="section-title"><h2>بنوك الكمي</h2><span class="small">${cBank(quantPlain.length)}</span></div>
    <div class="grid">
      ${quantPlain.map((q) => `
        <article class="card">
          <div class="card-head">${ico("quiz")}<span class="pill">${esc(q.kicker)}</span></div>
          <h3>${esc(q.title)}</h3>
          <div class="meta">${cQ(q.count)}</div>
          <a class="more" href="#/quiz/${q.id}">ابدأ التدريب ←</a>
        </article>`).join("")}
    </div>
    <div class="section-title"><h2>دروس الشرح</h2><span class="small">${cLesson(qdLessons.length)}</span></div>
    <div class="grid">
      ${qdLessons.map((l) => `
        <article class="card">
          <div class="card-head">${ico("book")}<span class="pill">${esc(l.kicker)}</span></div>
          <h3>${esc(l.title)}</h3>
          <a class="more" href="#/lesson/${l.id}">افتح الدرس ←</a>
        </article>`).join("")}
    </div>
    ${qdNotes.length ? `<div class="section-title"><h2>المذكرات</h2><span class="small">${cNote(qdNotes.length)} PDF</span></div>
    <div class="grid">
      ${qdNotes.map((n) => `
        <article class="card">
          <div class="card-head">${ico("book")}<span class="pill">PDF · ${fmtSize(n.size)}</span></div>
          <h3>${esc(n.title)}</h3>
          <a class="more" href="#/booklet/${n.id}">افتح المذكرة ←</a>
        </article>`).join("")}
    </div>` : ""}`;
}

function fmtSize(bytes) {
  const b = Number(bytes) || 0;
  if (b >= 1000000) return (Math.round((b / 1048576) * 10) / 10).toLocaleString("ar-EG") + " ميجابايت";
  if (b >= 1024) return Math.round(b / 1024) + " كيلوبايت";
  return b + " بايت";
}

async function slidesPage() {
  const data = await api("/files");
  const files = data.files || [];
  const isTeacher = ME && ME.role === "teacher";
  app.innerHTML = `
    <h1>العروض التقديمية</h1>
    <p class="small">عروض بور بوينت وملفات PDF تُفتح هنا مباشرة على الموبايل والكمبيوتر.</p>
    ${isTeacher ? `<form id="upform" class="box" style="margin-bottom:18px">
      <label for="upfile">ملف العرض (بور بوينت أو PDF — حتى ٢٠ ميجابايت)</label>
      <input id="upfile" type="file" accept=".pptx,.ppt,.pdf,.odp,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation" hidden />
      <label for="upfile" class="btn ghost filepick">${ico("book")}<span>اختر ملف العرض</span></label>
      <div id="upname" class="small" style="margin-top:8px">لم يتم اختيار ملف بعد</div>
      <label for="uptitle">عنوان العرض (اختياري)</label>
      <input id="uptitle" type="text" placeholder="مثال: درس النسبة والتناسب" />
      <div id="upmsg" style="margin-top:10px"></div>
      <button class="btn lime" type="submit" style="margin-top:10px">${ico("present")}<span>ارفع العرض</span></button>
    </form>` : ""}
    ${files.length ? `<div class="grid">${files.map((f) => `<article class="card">
        <div class="card-head">${ico("present")}<span class="pill">${f.kind === "pdf" ? "PDF" : "بور بوينت"}</span></div>
        <h3>${esc(f.title)}</h3>
        <div class="meta">${fmtSize(f.size)}</div>
        <a class="more" href="#/slide/${f.id}">افتح العرض ←</a>
      </article>`).join("")}</div>` : `<div class="tip">لا توجد عروض مرفوعة بعد${isTeacher ? " — ارفع أول عرض من الفورم فوق." : "."}</div>`}
  `;
  const form = document.getElementById("upform");
  if (!form) return;
  const pick = document.getElementById("upfile");
  const upname = document.getElementById("upname");
  pick.addEventListener("change", () => {
    const f = pick.files && pick.files[0];
    upname.textContent = f ? f.name + " — " + fmtSize(f.size) : "لم يتم اختيار ملف بعد";
  });
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const input = document.getElementById("upfile");
    const msg = document.getElementById("upmsg");
    const file = input.files && input.files[0];
    if (!file) { msg.innerHTML = `<div class="err">اختر ملف العرض أولًا.</div>`; return; }
    if (file.size > 20 * 1024 * 1024) { msg.innerHTML = `<div class="err">حجم الملف أكبر من ٢٠ ميجابايت. اضغط العرض أو حوّله PDF.</div>`; return; }
    const btn = form.querySelector("button");
    btn.disabled = true;
    msg.innerHTML = `<div class="ok">جارٍ رفع «${esc(file.name)}» — ${fmtSize(file.size)}… سيبه شغال لحد ما يخلص.</div>`;
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", document.getElementById("uptitle").value || "");
      const res = await fetch("/api/files", { method: "POST", body: fd, credentials: "same-origin" });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "تعذّر رفع الملف");
      location.hash = "#/slide/" + out.file.id;
    } catch (e) {
      msg.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      btn.disabled = false;
    }
  });
}

async function slidePage(id) {
  const data = await api("/files");
  const f = (data.files || []).find((x) => x.id === id);
  if (!f) { app.innerHTML = `<div class="err">العرض غير موجود أو اتحذف.</div>`; return; }
  const abs = location.origin + f.url;
  const viewer = f.kind === "pdf"
    ? `<iframe class="slide-frame" src="${f.url}#view=FitH" title="${esc(f.title)}"></iframe>`
    : `<iframe class="slide-frame" src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(abs)}" title="${esc(f.title)}" allowfullscreen></iframe>`;
  app.innerHTML = `
    <a class="small" href="#/slides">← كل العروض</a>
    <h1 style="margin-top:10px">${esc(f.title)}</h1>
    <div class="small">${f.kind === "pdf" ? "PDF" : "بور بوينت"} · ${fmtSize(f.size)}</div>
    <div class="slide-wrap">${viewer}</div>
    <p class="small">إذا لم يظهر العرض داخل الصفحة، <a href="${f.url}" target="_blank" rel="noopener">افتح الملف مباشرة</a>.</p>
    ${ME && ME.role === "teacher" ? `<button class="btn ghost" id="delFile" type="button">احذف العرض</button>` : ""}
  `;
  const del = document.getElementById("delFile");
  if (del) del.addEventListener("click", async () => {
    if (!confirm("تحذف العرض نهائيًا؟")) return;
    try { await api("/files/" + f.id, { method: "DELETE" }); location.hash = "#/slides"; }
    catch (e) { alert(e.message); }
  });
}

async function bookletPage(id) {
  const data = await api("/notes").catch(() => ({ notes: [] }));
  const n = (data.notes || []).find((x) => x.id === id);
  if (!n) { app.innerHTML = `<div class="err">المذكرة غير موجودة أو اتحذفت.</div>`; return; }
  app.innerHTML = `
    <a class="small" href="#/qudurat">← رجوع للقدرات</a>
    <h1 style="margin-top:10px">${esc(n.title)}</h1>
    <div class="small">مذكرة PDF · ${fmtSize(n.size)}</div>
    <div class="slide-wrap"><iframe class="slide-frame" src="${n.url}#view=FitH" title="${esc(n.title)}"></iframe></div>
    <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
      <a class="btn lime" href="${n.url}" target="_blank" rel="noopener">افتح المذكرة في نافذة جديدة</a>
      <a class="btn ghost" href="${n.dl}" download>تحميل الملف ⤓</a>
    </div>
    <p class="small">إذا لم يظهر الملف داخل الصفحة، استخدم «افتح المذكرة في نافذة جديدة» أو حمّله.</p>
    ${ME && ME.role === "teacher" ? `<button class="btn ghost" id="delNote" type="button">احذف المذكرة</button>` : ""}
  `;
  const del = document.getElementById("delNote");
  if (del) del.addEventListener("click", async () => {
    if (!confirm("تحذف المذكرة نهائيًا؟")) return;
    try { await api("/notes/" + n.id, { method: "DELETE" }); location.hash = "#/qudurat"; }
    catch (e) { alert(e.message); }
  });
}

async function sectionPage(kind) {
  const [lessonsData, quizzesData] = await Promise.all([api("/lessons"), api("/quizzes")]);
  const want = kind === "quant" ? "كمي" : "لفظي";
  const isQd = (x) => x.subject === "qudurat" && (x.kicker || "").includes(want);
  const ls = lessonsData.lessons.filter(isQd);
  const banks = quizzesData.quizzes.filter(isQd).filter((q) => !HIDDEN_BANK(q.id));
  const total = banks.reduce((n, q) => n + q.count, 0);
  const seriesMap = {};
  for (const q of banks) {
    const si = setInfo(q.id);
    if (!si) continue;
    const e = seriesMap[si.sec] || (seriesMap[si.sec] = { sec: si.sec, sets: 0, qs: 0, first: null, firstNo: 99 });
    e.sets++; e.qs += q.count;
    if (si.no < e.firstNo) { e.firstNo = si.no; e.first = q.id; }
  }
  const series = Object.values(seriesMap).sort((a, b) => (SEC_ORDER[a.sec] || 9) - (SEC_ORDER[b.sec] || 9));
  const plainBanks = banks.filter((q) => !setInfo(q.id));
  app.innerHTML = `
    <div class="no-print" style="margin-bottom:12px"><a class="btn ghost" href="#/">← الرئيسية</a></div>
    <section class="qd-band">
      <div class="qd-icon">${ico(kind === "quant" ? "calc" : "verbal")}</div>
      <div>
        <h1 style="margin:0">القدرات ${want === "كمي" ? "الكمي" : "اللفظي"}</h1>
        <p style="margin:6px 0 0">${cLesson(ls.length)} شرح · ${cBank(banks.length)} تدريب · ${cQ(total)} بشرح لكل سؤال</p>
      </div>
    </section>
    <div class="section-title"><h2>الدروس</h2></div>
    <div class="grid">
      ${ls.map((l) => `<article class="card">
        <div class="card-head">${ico("book")}<span class="pill">${esc(l.kicker)}</span></div>
        <h3>${esc(l.title)}</h3>
        <a class="more" href="#/lesson/${l.id}">افتح الدرس ←</a>
      </article>`).join("") || '<p class="small">لا دروس بعد.</p>'}
    </div>
    <div class="section-title"><h2>سلاسل التدريب</h2><span class="small">${series.length} سلاسل</span></div>
    <div class="grid">
      ${series.map((s) => `<article class="card">
        <div class="card-head">${ico("quiz")}<span class="pill">قدرات · ${want}</span></div>
        <h3>${esc(SEC_NAME[s.sec] || s.sec)}</h3>
        <div class="meta">${s.qs} سؤالًا · ${s.sets} مجموعات · ١٠ أسئلة في المجموعة</div>
        <a class="more" href="#/quiz/${s.first}">ابدأ المجموعة الأولى ←</a>
      </article>`).join("") || '<p class="small">لا سلاسل بعد.</p>'}
    </div>
    <div class="section-title"><h2>بنوك التدريب</h2><span class="small">${cBank(plainBanks.length)}</span></div>
    <div class="grid">
      ${plainBanks.map((q) => `<article class="card">
        <div class="card-head">${ico("quiz")}<span class="pill">${esc(q.kicker)}</span></div>
        <h3>${esc(q.title)}</h3>
        <div class="meta">${cQ(q.count)}</div>
        <a class="more" href="#/quiz/${q.id}">ابدأ التدريب ←</a>
      </article>`).join("") || '<p class="small">لا بنوك بعد.</p>'}
    </div>`;
}

async function tahsiliPage() {
  const [lessonsData, quizzesData] = await Promise.all([api("/lessons"), api("/quizzes")]);
  const ls = lessonsData.lessons.filter((l) => l.subject === "tahsili");
  const banks = quizzesData.quizzes.filter((q) => q.subject === "tahsili");
  const total = banks.reduce((n, q) => n + q.count, 0);
  const subs = [...new Set([...ls.map((l) => (l.kicker || "").split("·")[1] || "").map((x) => x.trim()), ...banks.map((q) => (q.kicker || "").split("·")[1] || "").map((x) => x.trim())])].filter(Boolean);
  app.innerHTML = `
    <div class="no-print" style="margin-bottom:12px"><a class="btn ghost" href="#/">← الرئيسية</a></div>
    <section class="qd-band">
      <div class="qd-icon">${ico("cap")}</div>
      <div>
        <h1 style="margin:0">الاختبار التحصيلي</h1>
        <p style="margin:6px 0 0">${subs.join(" · ")} — ${cBank(banks.length)} تدريب و${cQ(total)} بشرح لكل سؤال و${cLesson(ls.length)} شرح</p>
        ${banks.length ? `<div class="qd-start"><a class="btn lime" href="#/quiz/${banks[0].id}">${ico("quiz")}<span>ابدأ التدريب الآن</span></a></div>` : ""}
      </div>
    </section>
    <div class="section-title"><h2>بنوك التدريب</h2><span class="small">${cBank(banks.length)}</span></div>
    <div class="grid">
      ${banks.map((q) => `<article class="card">
        <div class="card-head">${ico("quiz")}<span class="pill">${esc(q.kicker)}</span></div>
        <h3>${esc(q.title)}</h3>
        <div class="meta">${cQ(q.count)}</div>
        <a class="more" href="#/quiz/${q.id}">ابدأ التدريب ←</a>
      </article>`).join("")}
    </div>
    <div class="section-title"><h2>دروس الشرح</h2><span class="small">${cLesson(ls.length)}</span></div>
    <div class="grid">
      ${ls.map((l) => `<article class="card">
        <div class="card-head">${ico("book")}<span class="pill">${esc(l.kicker)}</span></div>
        <h3>${esc(l.title)}</h3>
        <a class="more" href="#/lesson/${l.id}">افتح الدرس ←</a>
      </article>`).join("")}
    </div>`;
}

const HIDDEN_BANK = (id) => /^qd-(khata|tanadur|ikmal|mufrada|kami|istiyab)-q\d*$/.test(id || "") || id === "c10-qd-khata-q10";
const SEC_NAME = { khata: "الخطأ السياقي", tanadur: "التناظر اللفظي", ikmal: "إكمال الجمل", istiyab: "الاستيعاب المقروء", mufrada: "المفردة الشاذة", kami: "الكمي", percent: "النسبة المئوية", geom: "الهندسة", stat: "الإحصاء", algebra: "الجبر" };
const SEC_ORDER = { tanadur: 1, ikmal: 2, istiyab: 3, khata: 4, mufrada: 5, kami: 6, percent: 7, geom: 8, stat: 9, algebra: 10 };
function setInfo(id) { const m = /^qd-([a-z]+)-s(\d+)$/.exec(id || ""); return m ? { sec: m[1], no: Number(m[2]) } : null; }

async function quiz(id) {
  const guest = !ME;
  const genQuiz = /^gq-/.test(id || "");
  const data = await api((genQuiz ? "/gen-quizzes/" : "/quizzes/") + id);
  const q = data.quiz;
  const set = setInfo(id);
  let nav = null;
  if (set) {
    const all = (await api("/quizzes")).quizzes.filter((x) => { const i = setInfo(x.id); return i && i.sec === set.sec; });
    const total = all.length;
    nav = { no: set.no, total, nextId: set.no < total ? `qd-${set.sec}-s${set.no + 1}` : null };
  }
  let sib = null;
  const chain = (() => {
    try {
      const c = JSON.parse(localStorage.getItem("mk_qchain") || "{}");
      if (c.grade === q.grade && c.subject === q.subject && Date.now() - (c.at || 0) < 3 * 3600 * 1000) return c;
    } catch (e) {}
    return { grade: q.grade, subject: q.subject, done: [], questions: 0, at: Date.now() };
  })();
  try {
    const all = (await api("/quizzes")).quizzes
      .filter((x) => x.grade === q.grade && x.subject === q.subject && x.id !== q.id)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const fresh = all.filter((x) => !(chain.done || []).includes(x.id));
    const pool = fresh.length ? fresh : all;
    if (pool.length) sib = pool[0].id;
  } catch (e) {}
  chain.done = [...(chain.done || []).filter((x) => x !== q.id), q.id];
  chain.at = Date.now();
  app.innerHTML = `
    <a class="small" href="#/quizzes">← رجوع للتدريبات</a>
    <h1 style="margin-top:10px">${esc(q.title)}</h1>
    ${nav ? `<p class="small"><b>المجموعة ${nav.no} من ${nav.total}</b> · ${cQ(q.questions.length)} · تظهر نتيجتك بعد كل مجموعة ثم تبدأ التالية</p>` : ""}
    <p class="small">${esc(q.intro)}</p>
    <div class="q-timer" id="qTimerBar">
      <button class="btn ghost qt-btn" id="qTimerToggle" type="button" aria-pressed="false">العداد: مغلق</button>
      <span class="qt-val" id="qTimerVal">٠٠:٠٠</span>
      <span class="qt-hint">العداد اختياري: شغّله لو تحب تعرف وقتك في الحل، أو سيبه مغلق.</span>
    </div>
    ${guest ? `<div class="tip">التدريب مفتوح لك مباشرة بدون تسجيل. بعد الإرسال تظهر نتيجتك وتصحيح كل سؤال مع التعليل، ولو سجّلت الدخول تُحفظ النتيجة في حسابك.</div>` : ""}
    <form id="quizform">
      ${q.questions.map((item) => `
        <div class="question" data-qi="${item.i}">
          <div class="qtext">${arNum(item.i + 1)}. ${esc(item.q)}</div>
          ${item.img ? `<div class="qfig">${mkSvg(item.img)}</div>` : ""}
          ${item.order ? `
            <p class="small q-hint">رتّب البطاقات بالضغط عليها بالترتيب الصحيح.</p>
            <input type="hidden" name="q${item.i}" value="" />
            <div class="orderbox" data-q="${item.i}" data-n="${item.order.length}">
              <div class="ochosen"></div>
              <div class="opool">${item.order.map((t) => t).sort(() => 0.5 - Math.random()).map((t) => `<button type="button" class="pcard ocard" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
              <button type="button" class="btn ghost oreset">إعادة الترتيب</button>
            </div>` : item.cards ? `
            <p class="small q-hint">اضغط البطاقات الصحيحة فقط، ثم أرسل.</p>
            <input type="hidden" name="q${item.i}" value="" />
            <div class="tapbox" data-q="${item.i}">
              ${item.cards.map((c) => `<button type="button" class="pcard tcard" data-ok="${c.ok ? 1 : 0}">${esc(c.t)}</button>`).join("")}
            </div>` : item.pairs ? `
            <p class="small q-hint">اضغط على البطاقة في اليمين ثم على ما يطابقها في اليسار. كل زوج صحيح يثبت أخضر.</p>
            <input type="hidden" name="q${item.i}" value="" />
            <div class="pairs" data-q="${item.i}" data-correct="${item.correct}">
              <div class="pcol pleft">${item.pairs.map((pr, pi) => `<button type="button" class="pcard" data-side="l" data-k="${pi}">${esc(pr[0])}</button>`).join("")}</div>
              <div class="pcol pright">${item.pairs.map((pr, pi) => pi).sort(() => 0.5 - Math.random()).map((pi) => `<button type="button" class="pcard" data-side="r" data-k="${pi}">${esc(item.pairs[pi][1])}</button>`).join("")}</div>
            </div>` : (item.imgs || item.optionsSvg) ? `
            <p class="small q-hint">اضغط على الصورة الصحيحة.</p>
            <div class="q-imgs">
              ${(item.imgs || item.optionsSvg).map((im, oi) => `
                <label class="opt qimg" data-q="${item.i}" data-oi="${oi}" data-right="${oi === item.correct ? 1 : 0}">
                  <input type="radio" name="q${item.i}" value="${oi}" />
                  ${String(im).trim().startsWith("<svg") ? `<span class="qsvg">${mkSvg(im)}</span>` : `<img src="/img/quiz/${esc(im)}.svg" alt="" loading="lazy" width="120" height="120" />`}
                  <span>${esc(item.options[oi])}</span>
                  <i class="qmark" aria-hidden="true"></i>
                </label>`).join("")}
            </div>` : item.options.map((o, oi) => `
            <label class="opt" data-q="${item.i}">
              <input type="radio" name="q${item.i}" value="${oi}" /> ${esc(o)}
            </label>`).join("")}
        </div>`).join("")}
      <div id="qerr"></div>
      <button class="btn lime" type="submit">${ico("check")}<span>أرسل الإجابات واعرف نتيجتي</span></button>
    </form>
    ${reportBox("quiz", q.id, q.title, q.grade, q.subject)}
    <div id="result"></div>
  `;
  (() => {
    const btn = document.getElementById("qTimerToggle");
    const val = document.getElementById("qTimerVal");
    if (!btn || !val) return;
    const pad = (n) => String(n).padStart(2, "0");
    const ar = (t) => String(t).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
    const fmt = (sec) => ar(pad(Math.floor(sec / 60)) + ":" + pad(sec % 60));
    let on = false, t0 = 0, tick = null, elapsed = 0;
    const saved = (() => { try { return localStorage.getItem("mk_timer") === "1"; } catch (e) { return false; } })();
    const render = () => {
      btn.textContent = on ? "العداد: شغال — إيقاف" : "العداد: مغلق";
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("on", on);
      val.classList.toggle("live", on);
    };
    const start = () => {
      on = true; t0 = Date.now() - elapsed * 1000;
      tick = setInterval(() => { elapsed = Math.floor((Date.now() - t0) / 1000); val.textContent = fmt(elapsed); }, 1000);
      try { localStorage.setItem("mk_timer", "1"); } catch (e) {}
      render();
    };
    const stop = () => {
      on = false;
      if (tick) clearInterval(tick);
      tick = null;
      try { localStorage.setItem("mk_timer", "0"); } catch (e) {}
      render();
    };
    btn.addEventListener("click", () => { if (on) stop(); else start(); });
    val.textContent = fmt(0);
    if (saved) start(); else render();
    window.__MK_TIMER = { get elapsed() { return elapsed; }, get on() { return on; }, stop, fmt };
    const f = document.getElementById("quizform");
    if (f) f.addEventListener("submit", () => { try { stop(); } catch (e) {} }, true);
  })();
  app.querySelectorAll(".opt").forEach((el) => {
    el.addEventListener("click", () => {
      const name = el.querySelector("input").name;
      app.querySelectorAll(`.opt[data-q="${el.dataset.q}"]`).forEach((x) => { x.classList.remove("sel"); x.classList.remove("good"); x.classList.remove("bad"); });
      el.classList.add("sel");
      if (el.classList.contains("qimg")) {
        const right = el.dataset.right === "1";
        el.classList.add(right ? "good" : "bad");
        el.querySelector(".qmark").textContent = right ? "✓" : "✗";
        if (right) Sound.correct ? Sound.correct() : Sound.select(); else Sound.select();
      } else Sound.select();
      el.querySelector("input").checked = true;
    });
  });
  app.querySelectorAll(".orderbox").forEach((box) => {
    const n = Number(box.dataset.n);
    const chosen = box.querySelector(".ochosen");
    const set = (arr) => {
      const inp = box.parentElement.querySelector(`input[name="q${box.dataset.q}"]`);
      if (arr.length === n) inp.value = arr.join("|");
    };
    let seq = [];
    box.addEventListener("click", (ev) => {
      const c = ev.target.closest(".ocard");
      if (ev.target.closest(".oreset")) {
        seq = []; chosen.innerHTML = ""; box.querySelectorAll(".ocard").forEach((x) => { x.classList.remove("ok"); x.disabled = false; });
        set(seq); return;
      }
      if (!c || c.disabled) return;
      c.disabled = true; c.classList.add("ok");
      seq.push(c.dataset.t);
      const chip = document.createElement("button");
      chip.type = "button"; chip.className = "pcard ochip"; chip.textContent = c.dataset.t;
      chip.addEventListener("click", () => {
        seq = seq.filter((x) => x !== c.dataset.t);
        chip.remove(); c.disabled = false; c.classList.remove("ok"); set(seq);
      });
      chosen.appendChild(chip); set(seq);
    });
  });
  app.querySelectorAll(".tapbox").forEach((box) => {
    const set = () => {
      const picks = [...box.querySelectorAll(".tcard.on")].map((x) => x.dataset.t || x.textContent);
      const inp = box.parentElement.querySelector(`input[name="q${box.dataset.q}"]`);
      if (inp) inp.value = picks.length ? picks.join("|") : "";
    };
    box.addEventListener("click", (ev) => {
      const c = ev.target.closest(".tcard");
      if (!c) return;
      c.classList.toggle("on");
      set();
    });
  });
  app.querySelectorAll(".pairs").forEach((box) => {
    let picked = null;
    const cards = [...box.querySelectorAll(".pcard")];
    const done = new Set();
    box.addEventListener("click", (ev) => {
      const c = ev.target.closest(".pcard");
      if (!c || done.has(c)) return;
      if (!picked) { if (c.dataset.side !== "l") return; picked = c; c.classList.add("pick"); return; }
      if (c.dataset.side === "l") { picked.classList.remove("pick"); picked = c; c.classList.add("pick"); return; }
      const ok = picked.dataset.k === c.dataset.k;
      if (ok) {
        picked.classList.add("ok"); c.classList.add("ok");
        done.add(picked); done.add(c);
        picked.classList.remove("pick");
      } else {
        c.classList.add("no");
        setTimeout(() => c.classList.remove("no"), 500);
        picked.classList.remove("pick");
      }
      picked = null;
      const total = box.querySelectorAll(".pcard[data-side='l']").length;
      if (done.size / 2 === total) {
        const allRight = [...box.querySelectorAll(".pcard[data-side='l']")].every((x) => x.classList.contains("ok"));
        const corr = Number(box.dataset.correct || 0);
        const inp = box.parentElement.querySelector(`input[name="q${box.dataset.q}"]`);
        if (inp) inp.value = String(allRight ? corr : (corr + 1) % total);
      }
    });
  });
  document.getElementById("quizform").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const answers = [];
    let missing = false;
    for (let i = 0; i < q.questions.length; i++) {
      const item = q.questions[i];
      const checked = app.querySelector(`input[name="q${i}"]:checked`);
      const hidden = app.querySelector(`input[type="hidden"][name="q${i}"]`);
      if (checked) { answers.push(Number(checked.value)); continue; }
      const val = hidden ? String(hidden.value || "") : "";
      if (!val) { missing = true; answers.push(-1); continue; }
      if (item.order) {
        answers.push(val === item.order.join("|") ? (item.correct || 0) : 1);
      } else if (item.cards) {
        const right = item.cards.filter((c) => c.ok).map((c) => c.t).sort().join("|");
        const mine = val.split("|").sort().join("|");
        answers.push(mine === right ? (item.correct || 0) : 1);
      } else {
        answers.push(Number(val));
      }
    }
    if (missing) {
      (document.getElementById("qerr") || {}).innerHTML = `<div class="err">أجب عن كل الأسئلة قبل الإرسال.</div>`;
      return;
    }
    const btn = ev.target.querySelector("button");
    btn.disabled = true;
    try {
      const res = await api(`${/^gq-/.test(q.id) ? "/gen-quizzes" : "/quizzes"}/${q.id}/submit`, { method: "POST", body: JSON.stringify({ answers }) });
      chain.questions = (chain.questions || 0) + q.questions.length;
      try { localStorage.setItem("mk_qchain", JSON.stringify(chain)); } catch (e) {}
      showResult(res, nav, sib, chain);
    } catch (e) {
      (document.getElementById("qerr") || {}).innerHTML = `<div class="err">${esc(e.message)}</div>`;
      btn.disabled = false;
    }
  });
}

function showResult(res, nav, sib, chain) {
  setTimeout(() => { const r = document.getElementById("qchainReset"); if (r) r.addEventListener("click", () => { try { localStorage.removeItem("mk_qchain"); } catch (e) {} }); }, 0);
  const { attempt, detail } = res;
  const guest = !ME;
  const pct = Math.round((attempt.score / attempt.total) * 100);
  document.getElementById("quizform").style.display = "none";
  const box = document.getElementById("result");
  box.innerHTML = `
    <div class="score">
      <div>
        <div class="small" style="color:#cfe6e9">${guest ? "نتيجتك في هذه المجموعة" : "نتيجتك المحفوظة"}</div>
        <div class="num">${arNum(attempt.score)} من ${arNum(attempt.total)}</div>
        <div>${arNum(pct)}% — ${pct >= 80 ? "ممتاز، استمر" : pct >= 50 ? "جيد، راجع الأخطاء" : "راجع الدرس ثم أعد المحاولة"}</div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        ${nav && nav.nextId ? `<a class="btn lime" href="#/quiz/${nav.nextId}">المجموعة التالية (${nav.no + 1} من ${nav.total}) ←</a>` : ""}
        ${nav && !nav.nextId ? `<span class="btn ghost">أتممت كل مجموعات هذه السلسلة (${nav.total} مجموعة)</span>` : ""}
        ${guest ? `<a class="btn lime" href="#/login">سجّل الدخول لحفظ نتيجتك</a>` : `<a class="btn ghost" href="#/me">نتائجي</a>`}
        ${chain && chain.questions >= 40 ? `<span class="btn ghost">خلصت ${arCount(chain.questions, { one: "سؤال", two: "سؤالان", few: "أسئلة", many: "سؤالًا" })} في هذه المادة — كفاية كده النهارده 👏</span><a class="btn lime" href="#/quizzes" id="qchainReset">ابدأ من جديد</a>` : sib ? `<a class="btn ghost" href="#/quiz/${sib}" id="qchainNext">التدريب التالي في نفس المادة ←</a>` : `<a class="btn ghost" href="#/quizzes">تدريب آخر</a>`}
      </div>
    </div>
    ${detail.map((d) => `
      <div class="question">
        <div class="qtext">${arNum(d.i + 1)}. ${esc(d.q)}</div>
        ${d.options.map((o, oi) => {
          let cls = "opt";
          if (oi === d.correctIndex) cls += " right";
          else if (oi === d.chosen) cls += " wrong";
          const tag = oi === d.correctIndex ? " ✓" : oi === d.chosen ? " ✗" : "";
          return `<div class="${cls}">${esc(o)}${tag}</div>`;
        }).join("")}
        <div class="why"><b>التعليل:</b> ${esc(d.why)}</div>
      </div>`).join("")}
  `;
  Sound.finish(pct);
  window.scrollTo({ top: 0, behavior: "smooth" });
}



function groupLessons(list) {
  const groups = {};
  for (const l of list) {
    const key = l.grade + "-" + l.subject;
    groups[key] = groups[key] || { key, grade: l.grade, subject: l.subject, lessons: [] };
    groups[key].lessons.push(l);
  }
  return groups;
}
function namesFor(cat, gradeId, subjectId) {
  return {
    grade: (cat.grades.find((g) => g.id === gradeId) || {}).name || gradeId,
    subject: (cat.subjects.find((x) => x.id === subjectId) || {}).name || subjectId,
  };
}

async function libraryPage() {
  const cat = await getCatalog();
  const books = (await api("/library/catalog").catch(() => ({ books: [] }))).books || [];
  app.innerHTML = `
    ${pgHero("المكتبة", "كتب كاملة تُقرأ داخل المنصة: فهرس مرقّم، وقسم للأدب العربي والشعر.", "shelf")}
    <div class="tile-row">
      <a class="sec-tile" href="#/index"><span class="sec-icon">${ico("shelf")}</span><strong>فهرس الكتب</strong><small>كتب كاملة بصيغة PDF ونصوص، لكل كتاب رقم ثابت تبحث به</small></a>
      <a class="sec-tile" href="#/index/أدب"><span class="sec-icon">${ico("book")}</span><strong>الأدب والشعر</strong><small>نشأة الأدب وتطوره، وأمهات الكتب، والدواوين الشعرية — نصوص كاملة</small></a>
    </div>
    <div class="card"><div class="meta">${arCount(books.length, { one: "كتاب", two: "كتابان", few: "كتب", many: "كتابًا" })} في المكتبة، كلها نصوص ملك عام أو بإذن، وتُقرأ كاملة داخل المنصة.</div></div>`;
}
async function adabHubPage(books) {
  const sec = ULUM.adab;
  const adabBooks = books.filter((b) => /أدب/.test(b.category || ""));
  const sheerBooks = books.filter((b) => /شعر/.test(b.category || "") || /ديوان|معلقات|مختارات|أشعار/.test(b.title || ""));
  const row = (b) => `<a class="bk-row" href="#/k/${b.n}">
      <b class="bk-n">${b.n}</b>
      <span class="bk-t"><strong>${esc(b.title)}</strong><small>${esc(b.author || "")}${b.era ? " · " + esc(b.era) : ""}</small></span>
    </a>`;
  app.innerHTML = `
    <a class="small" href="#/library">← المكتبة</a>
    ${pgHero("الأدب العربي", "الشعر والنثر عبر العصور: نشأة الأدب وتطوره، وأمهات الكتب، والدواوين الشعرية — نصوص كاملة تُقرأ داخل المنصة.", "book")}
    <div class="section-title"><h2>نشأة الأدب العربي وتطوره</h2><span class="small">${arCount(sec.topics.length, { one: "موضوع", two: "موضوعان", few: "موضوعات", many: "موضوعًا" })}</span></div>
    <div class="grid">
      ${sec.topics.map((t, i) => `<a class="sec-tile note-tile" href="#/ulum/adab/${i}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>${esc(t.t)}</strong>
        <small>الموضوع ${arDigits(i + 1)}</small>
      </a>`).join("")}
    </div>
    <div class="section-title"><h2>أمهات الكتب</h2><span class="small">${arCount(adabBooks.length, { one: "كتاب", two: "كتابان", few: "كتب", many: "كتابًا" })}</span></div>
    <div class="card"><div class="bk-list">${adabBooks.map(row).join("") || '<p class="small">الكتب بتتجهّز.</p>'}</div></div>
    <div class="section-title"><h2>الشعر والدواوين</h2><a class="small" href="#/sheer">كل الشعر ←</a></div>
    <div class="card"><div class="bk-list">${sheerBooks.map(row).join("") || '<p class="small">الدواوين بتتجهّز.</p>'}</div></div>`;
}

async function indexPage(wantCat) {
  let data = { books: [], total: 0 };
  app.innerHTML = `<div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div>`;
  try { data = await api("/library/catalog"); } catch (e) {}
  const books = data.books || [];
  const cats = {};
  books.forEach((b) => { const k = b.category || "عام"; (cats[k] = cats[k] || []).push(b); });
  const catKeys = Object.keys(cats);
  let activeCat = wantCat && catKeys.includes(wantCat) ? wantCat : "";
  // قسم الأدب العربي: قسم عام للأدب كله، وما فيه محتوى صفوف
  if (wantCat === "أدب") { return adabHubPage(books); }
  app.innerHTML = `
    <a class="small" href="#/library">← المكتبة</a>
    ${pgHero("فهرس الكتب", "كل كتاب له رقم ثابت. اكتب الرقم في الخانة، أو اختر من الفهرس، والكتاب يفتح داخل المنصة.", "shelf")}
    ${(() => {
      const all = mkReadAll();
      const rows = Object.keys(all).map((k) => Object.assign({ n: Number(k) }, all[k]))
        .filter((r) => r.p > 0 && books.some((x) => Number(x.n) === r.n))
        .sort((x, y) => (y.t || 0) - (x.t || 0)).slice(0, 3);
      if (!rows.length) return "";
      return `<div class="card">
        <div class="card-head">${ico("shelf")}<b>كمّل قراءة</b><span class="small">آخر ما فتحت</span></div>
        <div class="bk-list">
          ${rows.map((r) => `<a class="bk-row" href="#/k/${r.n}">
            <b class="bk-n">${r.n}</b>
            <span class="bk-t"><strong>${esc(r.title || "")}</strong><small>واقف عند الجزء ${(r.p || 0) + 1} من ${r.c || "?"}</small></span>
          </a>`).join("")}
        </div>
      </div>`;
    })()}
    <div class="card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <b>اكتب رقم الكتاب</b>
      <input id="bkNum" type="number" inputmode="numeric" min="1" placeholder="الرقم" style="max-width:120px" />
      <button class="btn" id="bkGo" type="button">افتح الكتاب</button>
      <span class="small" id="bkMsg"></span>
    </div>
    <div class="card">
      <input id="bkSearch" type="search" placeholder="ابحث باسم الكتاب أو المؤلف" style="width:100%" />
      <div id="bkChips" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
        <button class="pill gold" type="button" data-cat="">الكل (${books.length})</button>
        ${catKeys.map((k) => `<button class="pill${k === activeCat ? " gold" : ""}" type="button" data-cat="${esc(k)}">${esc(k)} (${cats[k].length})</button>`).join("")}
      </div>
    </div>
    <div class="section-title"><h2>الفهرس</h2><span class="small" id="bkCount">${cBook(books.length)}</span></div>
    <div id="bkResults"></div>`;

  const resEl = document.getElementById("bkResults");
  const countEl = document.getElementById("bkCount");
  const sEl = document.getElementById("bkSearch");
  const norm = (s) => String(s || "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[\u064B-\u0652\u0640]/g, "").toLowerCase();
  function draw() {
    const q = norm((sEl && sEl.value) || "").trim();
    const shown = books.filter((b) => {
      if (activeCat && (b.category || "عام") !== activeCat) return false;
      if (!q) return true;
      return norm(b.title).includes(q) || norm(b.author).includes(q) || String(b.n) === q;
    });
    if (countEl) countEl.textContent = shown.length + " كتابًا";
    if (!shown.length) { resEl.innerHTML = `<div class="card"><p class="small">مفيش كتاب بالاسم ده. جرّب كلمة أقصر أو رقم الكتاب.</p></div>`; return; }
    const byCat = {};
    shown.forEach((b) => { const k = b.category || "عام"; (byCat[k] = byCat[k] || []).push(b); });
    resEl.innerHTML = Object.keys(byCat).map((k) => `
      <div class="card">
        <div class="card-head">${ico("shelf")}<span class="pill">${esc(k)}</span><span class="small">${byCat[k].length}</span></div>
        <div class="bk-list">
          ${byCat[k].map((b) => `<a class="bk-row" href="#/k/${b.n}">
            <b class="bk-n">${b.n}</b>
            <span class="bk-t"><strong>${esc(b.title)}</strong><small>${esc(b.author || "")}${b.era ? " · " + esc(b.era) : ""}</small></span>
          </a>`).join("")}
        </div>
      </div>`).join("");
  }
  if (sEl) sEl.addEventListener("input", draw);
  const chips = document.getElementById("bkChips");
  if (chips) chips.addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-cat]");
    if (!b) return;
    activeCat = b.getAttribute("data-cat") || "";
    [...chips.querySelectorAll("button")].forEach((x) => x.classList.toggle("gold", x === b));
    draw();
  });
  if (books.length) draw();
  else resEl.innerHTML = `<div class="card"><p class="small">الفهرس قيد التجهيز، والكتب تُضاف تباعًا.</p></div>`;

  const go = () => {
    const el = document.getElementById("bkNum");
    const msg = document.getElementById("bkMsg");
    const v = Number(String((el && el.value) || "").replace(/[^0-9]/g, ""));
    const found = books.find((b) => Number(b.n) === v);
    if (!v) { if (msg) msg.textContent = "اكتب رقمًا أولًا."; return; }
    if (!found) { if (msg) msg.textContent = "لا يوجد كتاب بهذا الرقم. راجع الفهرس."; return; }
    location.hash = "#/k/" + found.n;
  };
  const btn = document.getElementById("bkGo");
  if (btn) btn.addEventListener("click", go);
  const inp = document.getElementById("bkNum");
  if (inp) inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") go(); });
}

const MK_READ_KEY = "mk_read_v1";
function mkReadAll() { try { return JSON.parse(localStorage.getItem(MK_READ_KEY) || "{}") || {}; } catch (e) { return {}; } }
function mkReadSet(n, obj) {
  try {
    const all = mkReadAll();
    all[n] = obj;
    const keys = Object.keys(all).sort((x, y) => (all[y].t || 0) - (all[x].t || 0)).slice(0, 8);
    const trimmed = {};
    keys.forEach((k) => { trimmed[k] = all[k]; });
    localStorage.setItem(MK_READ_KEY, JSON.stringify(trimmed));
  } catch (e) {}
}

async function libTextPage(b) {
  const n = Number(b.n);
  app.innerHTML = `<a class="small" href="#/index">← فهرس الكتب</a>
    ${pgHero(b.title, b.author || "مؤلف غير معروف", "cap")}
    <div class="card">
      <div class="meta">رقم الكتاب في الفهرس: <b>${arNum(b.n)}</b> · ${esc(b.category || "تراث")}</div>
      ${b.note ? `<p class="small">${esc(b.note)}</p>` : ""}
      <p class="small">المصدر: <a href="https://ar.wikisource.org/wiki/${encodeURIComponent((b.source || "").replace(/^ar\.wikisource\.org\/wiki\//, "").replace(/ /g, "_"))}" target="_blank" rel="noopener">ويكي مصدر</a> · الترخيص: ${esc(b.license || "CC BY-SA 4.0")}</p>
    </div>
    <div class="card" id="ftAudio" style="display:none"></div>
    <div class="card" id="ftResume" style="display:none;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">
      <span class="small" id="ftResumeTxt"></span>
      <button class="btn" id="ftResumeBtn" type="button">كمّل من حيث وقفت</button>
    </div>
    <div id="ftToc" class="card" style="display:none"></div>
    <article class="card ft-reader" id="ftReader"><p class="small">جارٍ تحميل أول جزء من الكتاب…</p></article>
    <div id="ftSent" style="display:flex;gap:10px;justify-content:center;margin:14px 0"><button class="btn ghost" id="ftMore" type="button" hidden>اعرض الجزء التالي</button></div>
    <p class="small" id="ftCount" style="text-align:center"></p>`;

  const reader = document.getElementById("ftReader");

  // الاستماع: تسجيلات صوتية للكتاب لو موجودة في /audio/poems/index.json
  (async () => {
    try {
      const box = document.getElementById("ftAudio");
      if (!box) return;
      const r = await fetch("/audio/poems/index.json", { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      const entry = d && d.books && d.books[String(n)];
      const poems = (entry && entry.poems) || [];
      if (!poems.length) return;
      const fmt = (s) => { s = Number(s) || 0; const m = Math.floor(s / 60); const ss = String(s % 60).padStart(2, "0"); return m + ":" + ss; };
      box.style.display = "block";
      box.innerHTML = `<h2 style="margin:0 0 4px">الاستماع</h2>
        <p class="small" style="margin:0 0 12px">تسجيلات صوتية لمختارات من الكتاب، بقراءة مشكّلة. اختر المقطع ليبدأ التشغيل.</p>
        <div class="poem-list">${poems.map((p) => `<a class="poem-row" href="#/poem/${esc(p.id)}">
          <span class="poem-play">${ico("play") || "▶"}</span>
          <span class="poem-txt"><b>${esc(p.title)}</b><small>${esc(p.poet)}</small></span>
          <span class="poem-dur">${fmt(p.sec)}</span>
        </a>`).join("")}</div>`;
      // التشغيل بقى جوه صفحة القصيدة نفسها
    } catch (e) {}
  })();
  const sent = document.getElementById("ftSent");
  const counter = document.getElementById("ftCount");
  let meta = null;
  try { meta = await (await fetch("/texts/" + n + ".json?v=3", { cache: "no-cache" })).json(); } catch (e) {}

  // صيغة قديمة: الكتاب كله في ملف واحد
  if (meta && Array.isArray(meta.parts)) {
    const paras = meta.parts.join("\n").split(/\n+/).filter((t) => t.trim().length > 1);
    reader.innerHTML = "";
    let shown = 0;
    const moreOld = document.getElementById("ftMore");
    const STEP = 200;
    const drawOld = () => {
      const slice = paras.slice(shown, shown + STEP);
      if (!slice.length) { if (moreOld) moreOld.hidden = true; return; }
      reader.insertAdjacentHTML("beforeend", slice.map((t) => `<p>${esc(t)}</p>`).join(""));
      shown += slice.length;
      if (counter) counter.textContent = "ظهر " + shown + " من " + paras.length + " مقطعًا";
      if (moreOld) moreOld.hidden = shown >= paras.length;
    };
    drawOld();
    if (moreOld) moreOld.addEventListener("click", drawOld);
    return;
  }

  const total = meta && meta.chunks ? meta.chunks : 0;
  if (!total) {
    app.innerHTML = `<div class="card"><h2>تعذّر تحميل نص الكتاب الآن</h2><p class="small">حاول مرة أخرى بعد قليل.</p><a class="btn" href="#/index">فهرس الكتب</a></div>`;
    return;
  }

  const more = document.getElementById("ftMore");
  const resumeCard = document.getElementById("ftResume");
  const resumeTxt = document.getElementById("ftResumeTxt");
  const resumeBtn = document.getElementById("ftResumeBtn");
  const saved = mkReadAll()[n];
  let next = 0, busy = false, finished = false, shownParas = 0, observer = null, curPart = 0, jumping = false;
  reader.innerHTML = "";

  const setCount = () => {
    if (counter) counter.textContent = "الجزء " + Math.min(next, total) + " من " + total + " · " + shownParas + " مقطعًا";
  };
  const tocEl = document.getElementById("ftToc");
  if (tocEl && meta && Array.isArray(meta.toc) && meta.toc.length) {
    tocEl.style.display = "block";
    const big = meta.toc.length > 300;
    tocEl.innerHTML = `<details><summary><b>فهرس الأبواب</b> <span class="small">(${meta.toc.length})</span></summary>
      ${big ? `<input id="tocQ" type="search" placeholder="ابحث في الأبواب" style="width:100%;margin-top:8px" />` : ""}
      <div class="toc-list" id="tocList"></div>
    </details>`;
    const listEl = tocEl.querySelector("#tocList");
    const drawToc = (q) => {
      const nq = String(q || "").trim();
      const rows = meta.toc.filter((x) => !nq || x.t.includes(nq)).slice(0, 200);
      listEl.innerHTML = rows.map((x) => `<button type="button" class="toc-item" data-g="${Number(x.g)}">${esc(x.t)}</button>`).join("")
        || `<p class="small">مفيش باب بالاسم ده.</p>`;
    };
    drawToc("");
    const tq = tocEl.querySelector("#tocQ");
    if (tq) tq.addEventListener("input", () => drawToc(tq.value));
    tocEl.addEventListener("click", (ev) => {
      const b = ev.target.closest(".toc-item");
      if (!b) return;
      ev.preventDefault();
      const g = Number(b.getAttribute("data-g"));
      try { b.blur(); } catch (e) {}
      const det = tocEl.querySelector("details");
      if (det) det.open = false;
      setTimeout(() => jumpToGlobal(g), 60);
    });
  }
  const persist = () => {
    mkReadSet(n, { t: Date.now(), p: curPart, c: total, title: b.title, author: b.author || "" });
  };

  async function loadPart() {
    if (busy || finished) return;
    busy = true;
    if (more) { more.hidden = false; more.disabled = true; more.textContent = "جارٍ التحميل…"; }
    try {
      const r = await fetch("/texts/" + n + "/" + next + ".json?v=3", { cache: "no-cache" });
      if (!r.ok) throw new Error("part");
      const d = await r.json();
      const paras = String(d.t || "").split(/\n+/).filter((t) => t.trim().length > 1);
      reader.insertAdjacentHTML("beforeend",
        `<section data-part="${next}">` + paras.map((t, k) => `<p data-g="${shownParas + k}">${esc(t)}</p>`).join("") + `</section>`);
      shownParas += paras.length;
      next += 1;
      setCount();
      if (next >= total) {
        finished = true;
        if (more) more.hidden = true;
        if (sent) sent.innerHTML = `<p class="small">تم عرض الكتاب كله.</p>`;
        if (observer) observer.disconnect();
      } else if (more) {
        more.hidden = false; more.disabled = false; more.textContent = "اعرض الجزء التالي";
      }
    } catch (e) {
      if (more) { more.hidden = false; more.disabled = false; more.textContent = "تعذّر التحميل — جرّب تاني"; }
    } finally {
      busy = false;
    }
    if (!finished && sent && sent.getBoundingClientRect().top < window.innerHeight + 700) loadPart();
  }

  // كمّل تحميل الأجزاء لحد جزء معيّن ثم اقفز له
  async function jumpTo(part) {
    if (jumping) return;
    jumping = true;
    if (resumeBtn) { resumeBtn.disabled = true; resumeBtn.textContent = "جارٍ التحميل…"; }
    let guard = 0;
    while (next < Math.min(part + 1, total) && guard < 80) {
      await loadPart();
      guard += 1;
    }
    const sec = reader.querySelector('section[data-part="' + part + '"]');
    if (sec) sec.scrollIntoView({ block: "start" });
    curPart = part;
    persist();
    if (resumeBtn) { resumeBtn.disabled = false; resumeBtn.textContent = "كمّل من حيث وقفت"; }
    if (resumeCard) resumeCard.style.display = "none";
    jumping = false;
  }

  if (saved && saved.p > 0 && saved.p < total) {
    if (resumeTxt) resumeTxt.textContent = "كنت واقف عند الجزء " + (saved.p + 1) + " من " + total + " في " + (saved.title || b.title);
    if (resumeCard) resumeCard.style.display = "flex";
    if (resumeBtn) resumeBtn.addEventListener("click", () => jumpTo(saved.p));
  }

  // اقفز لمقطع معيّن من فهرس الأبواب (بيحمّل الأجزاء لحد ما يوصل له)
  async function jumpToGlobal(g) {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    let guard = 0;
    while (guard < 200) {
      const hit = reader.querySelector('[data-g="' + g + '"]');
      if (hit) { const y = hit.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo(0, Math.max(0, y)); return; }
      if (finished) break;
      if (busy) { await sleep(120); guard += 1; continue; }
      await loadPart();
      guard += 1;
    }
    const hit = reader.querySelector('[data-g="' + g + '"]');
    if (hit) { const y = hit.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo(0, Math.max(0, y)); }
  }

  // تتبّع الجزء الظاهر وحفظ الموضع
  let saveT = 0;
  const onScroll = () => {
    const now = Date.now();
    if (now - saveT < 700) return;
    saveT = now;
    const secs = reader.querySelectorAll("section[data-part]");
    let cur = curPart;
    for (let i = 0; i < secs.length; i++) {
      if (secs[i].getBoundingClientRect().top <= 160) cur = Number(secs[i].getAttribute("data-part"));
    }
    if (cur !== curPart) { curPart = cur; persist(); }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  if (more) more.addEventListener("click", loadPart);
  if ("IntersectionObserver" in window && sent) {
    observer = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) loadPart(); }, { rootMargin: "700px 0px" });
    observer.observe(sent);
  }
  await loadPart();
}

// ===== كتاب القارئ: استماع للكتاب كامل بصوت المنصة =====
let BK_INDEX = null;
async function booksAudioIndex() {
  if (BK_INDEX) return BK_INDEX;
  try { BK_INDEX = await (await fetch("/books-audio/index.json", { cache: "no-store" })).json(); }
  catch (e) { BK_INDEX = { books: [] }; }
  return BK_INDEX;
}
function bkFindAudio(idx, b) {
  const list = (idx && idx.books) || [];
  const hit = list.find((x) => x && (x.n === Number(b.n) || x.id === b.id));
  if (!hit || !Array.isArray(hit.chapters) || !hit.chapters.length) return null;
  const ready = hit.chapters.some((c) => c && Array.isArray(c.parts) && c.parts.length);
  return ready ? hit : null;
}
const BKP = (() => {
  const el = mkRegisterAudio(new Audio());
  let book = null, ci = 0, pi = 0, bar = null, saveT = 0, pendingSeek = 0;
  const key = () => "mk_bk_" + (book && book.id ? book.id : "");
  function store() {
    if (!book) return;
    try { localStorage.setItem(key(), JSON.stringify({ ch: ci, part: pi, t: Math.round(el.currentTime) })); } catch (e) {}
  }
  function load() {
    try { const v = JSON.parse(localStorage.getItem(key()) || "null"); if (v && typeof v.ch === "number") { ci = Math.min(v.ch, book.chapters.length - 1); pi = v.part | 0; saveT = v.t | 0; } } catch (e) {}
  }
  function chapter() { return book && book.chapters[ci]; }
  function parts() { const c = chapter(); return (c && c.parts) || []; }
  function paint() {
    if (!bar) return;
    const c = chapter();
    const on = !el.paused;
    bar.querySelector(".bk-title").textContent = book ? book.title : "";
    bar.querySelector(".bk-ch").textContent = c ? (c.title + " · " + (pi + 1) + "/" + parts().length) : "";
    const b = bar.querySelector(".bk-play");
    b.textContent = on ? "\u23F8" : "\u25B6";
    b.setAttribute("aria-label", on ? "إيقاف مؤقت" : "تشغيل");
    const d = el.duration || 0;
    bar.querySelector(".bk-bar i").style.width = d ? Math.round((el.currentTime / d) * 100) + "%" : "0%";
    bar.classList.toggle("on", true);
  }
  function playPart(restoreT) {
    const list = parts();
    if (!list.length) return;
    if (pi < 0) pi = 0;
    if (pi >= list.length) { if (ci < book.chapters.length - 1) { ci++; pi = 0; } else { pi = list.length - 1; } }
    const url = parts()[pi];
    if (!url) return;
    pendingSeek = restoreT > 1 ? restoreT : 0;
    if (restoreT > 1) el.addEventListener("loadedmetadata", function () { try { el.currentTime = restoreT; } catch (e) {} }, { once: true });
    el.src = url;
    const pr = el.play(); if (pr && pr.catch) pr.catch(function () {});
    if (restoreT > 1) setTimeout(function () { try { if (Math.abs(el.currentTime - restoreT) > 8) el.currentTime = restoreT; } catch (e) {} }, 450);
    paint(); store();
  }
  el.addEventListener("ended", function () {
    const list = parts();
    if (pi < list.length - 1) { pi++; playPart(0); }
    else if (ci < book.chapters.length - 1) { ci++; pi = 0; playPart(0); }
    else paint();
  });
  el.addEventListener("timeupdate", function () {
    if (bar) { const d = el.duration || 0; bar.querySelector(".bk-bar i").style.width = d ? Math.round((el.currentTime / d) * 100) + "%" : "0%"; }
    // لحد ما القفزة للوضع المحفوظ تخلص، مانسجلش الموضع الجديد
    if (pendingSeek) { if (Math.abs(el.currentTime - pendingSeek) > 8) return; pendingSeek = 0; }
    if (Math.abs(el.currentTime - saveT) > 4) { saveT = el.currentTime; store(); }
  });
  el.addEventListener("play", paint); el.addEventListener("pause", paint);
  function mount(host, b) {
    book = b; load();
    bar = document.createElement("div");
    bar.className = "bk-player";
    bar.innerHTML = '<div class="bk-head"><b class="bk-title"></b><span class="bk-ch"></span></div>' +
      '<div class="bk-row"><button class="bk-btn bk-prev" type="button" aria-label="السابق">\u23EE</button>' +
      '<button class="bk-btn bk-play" type="button" aria-label="تشغيل">\u25B6</button>' +
      '<button class="bk-btn bk-next" type="button" aria-label="التالي">\u23ED</button>' +
      '<div class="bk-bar"><i></i></div></div>';
    host.appendChild(bar);
    bar.querySelector(".bk-play").addEventListener("click", function () { if (el.paused) playPart(saveT); else { store(); el.pause(); } });
    bar.querySelector(".bk-next").addEventListener("click", function () { if (pi < parts().length - 1) { pi++; playPart(0); } else if (ci < book.chapters.length - 1) { ci++; pi = 0; playPart(0); } });
    bar.querySelector(".bk-prev").addEventListener("click", function () { if (el.currentTime > 4) { try { el.currentTime = 0; } catch (e) {} } else if (pi > 0) { pi--; playPart(0); } else if (ci > 0) { ci--; pi = 0; playPart(0); } });
    paint();
  }
  return { mount: mount, play: function () { playPart(saveT); }, el: el };
})();
window.__BKP = BKP;

// قارئ PDF داخل المنصة — pdf.js محلي، والملف بييجي بالـRange من /read/
// قراءة نص مستخرج آليًا (OCR) لكتاب مصوّر — مع تنبيه واضح ورابط للأصل
async function ocrTextPage(n) {
  const num = Number(n);
  let d = null;
  try { d = await api("/library/book/" + num); } catch (e) {}
  const b = d && d.book;
  if (!b) { app.innerHTML = `<div class="card"><h2>لا يوجد كتاب بهذا الرقم</h2><a class="btn" href="#/index">فهرس الكتب</a></div>`; return; }
  await libTextPage(Object.assign({}, b, { kind: "text", source: "", license: "" }));
  const host = document.getElementById("app");
  const note = document.createElement("div");
  note.className = "card";
  let blankNote = "";
  try {
    const mm = await (await fetch("/texts/" + num + ".json?v=3", { cache: "no-cache" })).json();
    const bl = (mm && mm.blank) || [];
    if (bl.length) blankNote = " وفي " + arCount(bl.length, { one: "صفحة واحدة", two: "صفحتين", few: "صفحات", many: "صفحة" }) + " من النسخة المصوّرة مفيش نص مقروء (لوحات أو صفحات فاضية) — بتظهر في صورة الكتاب فقط.";
  } catch (e) {}
  note.innerHTML = '<p class="small" style="margin:0">هذا النص مستخرج آليًا (OCR) من نسخة مصوّرة للكتاب، وقد يحتوي أخطاء في الحروف أو التشكيل.' + blankNote + ' <a href="#/k/' + num + '">افتح صورة الكتاب الأصلية</a> للمقارنة عند الشك.</p>';
  const reader = document.getElementById("ftReader");
  if (reader && reader.parentNode) reader.parentNode.insertBefore(note, reader);
  else host.insertBefore(note, host.firstChild);
}

async function pdfBookPage(n, part) {
  const num = Number(n);
  let data = null;
  try { data = await api("/library/book/" + num); } catch (e) {}
  const b = data && data.book;
  if (!b) { app.innerHTML = `<div class="card"><h2>لا يوجد كتاب بهذا الرقم</h2><a class="btn" href="#/index">فهرس الكتب</a></div>`; return; }
  const totalParts = Math.max(1, Number(b.parts) || 1);
  const cur = Math.min(totalParts, Math.max(1, Number(part) || 1));
  const file = totalParts > 1 ? num + "-" + cur + ".pdf" : num + ".pdf";
  app.innerHTML = `
    <a class="small" href="#/k/${num}">← ${esc(b.title)}</a>
    <div class="card" style="padding:10px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap">
      <div style="display:flex;gap:6px;align-items:center">
        <button class="btn ghost" id="pdfPrev" type="button" aria-label="الصفحة السابقة">‹</button>
        <span class="small" id="pdfInfo">…</span>
        <button class="btn ghost" id="pdfNext" type="button" aria-label="الصفحة التالية">›</button>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <a class="small" href="/read/${file}" target="_blank" rel="noopener">فتح الملف الأصلي</a>
        <a class="small" href="/books/${file}" download>تحميل ⤓</a>
      </div>
    </div>
    ${totalParts > 1 ? `<div class="card" style="padding:8px;display:flex;gap:6px;flex-wrap:wrap">${Array.from({ length: totalParts }, (_, i) => `<a class="btn ${i + 1 === cur ? "lime" : "ghost"}" style="padding:6px 10px" href="#/read/${num}/${i + 1}">الجزء ${arNum(i + 1)}</a>`).join("")}</div>` : ""}
    <div class="card" id="pdfHost" style="padding:8px;text-align:center"><p class="small" id="pdfMsg">جارٍ تحميل الكتاب…</p><canvas id="pdfc" style="max-width:100%;height:auto;border-radius:8px"></canvas></div>`;
  const canvas = document.getElementById("pdfc");
  const msg = document.getElementById("pdfMsg");
  const info = document.getElementById("pdfInfo");
  try {
    const pdfjs = await import("/vendor/pdfjs/pdf.min.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";
    const doc = await pdfjs.getDocument({ url: "/read/" + file, rangeChunkSize: 131072, disableAutoFetch: true, disableStream: false }).promise;
    let page = 1;
    const dpr = window.devicePixelRatio || 1;
    const render = async () => {
      msg.textContent = "جارٍ رسم الصفحة…";
      const pg = await doc.getPage(page);
      const host = document.getElementById("pdfHost");
      const maxW = Math.max(260, (host.clientWidth || 360) - 18);
      const base = pg.getViewport({ scale: 1 });
      const vp = pg.getViewport({ scale: (maxW / base.width) * dpr });
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      canvas.style.width = Math.floor(vp.width / dpr) + "px";
      await pg.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
      msg.textContent = "";
      info.textContent = "صفحة " + arNum(page) + " من " + arNum(doc.numPages);
      try { localStorage.setItem("mk_pdf_" + file, String(page)); } catch (e) {}
    };
    const saved = Number((() => { try { return localStorage.getItem("mk_pdf_" + file) || ""; } catch (e) { return ""; } })()) || 0;
    if (saved > 0 && saved <= doc.numPages) page = saved;
    await render();
    const prev = document.getElementById("pdfPrev");
    const next = document.getElementById("pdfNext");
    if (prev) prev.addEventListener("click", () => { if (page > 1) { page -= 1; render(); } });
    if (next) next.addEventListener("click", () => { if (page < doc.numPages) { page += 1; render(); } });
  } catch (e) {
    msg.innerHTML = 'تعذّر عرض الكتاب داخل المنصة. <a href="/read/' + file + '" target="_blank" rel="noopener">افتحه في تاب جديد</a> أو <a href="/books/' + file + '" download>حمّله</a>.';
  }
}

async function libBookPage(n) {
  let data = null;
  try { data = await api("/library/book/" + Number(n)); } catch (e) {}
  if (!data || !data.book) {
    app.innerHTML = `<div class="card"><h2>لا يوجد كتاب بهذا الرقم</h2><p class="small">راجع الفهرس واختر رقمًا موجودًا.</p><a class="btn" href="#/index">فهرس الكتب</a></div>`;
    return;
  }
  const b = data.book;
  if (b.kind === "text") { return libTextPage(b); }
  const bkIdx = await booksAudioIndex();
  const ab = bkFindAudio(bkIdx, b);
  const mb = b.size ? (b.size / 1048576).toFixed(1) + " ميجا" : "";
  app.innerHTML = `
    <a class="small" href="#/index">← فهرس الكتب</a>
    ${pgHero(b.title, (b.author || "مؤلف غير معروف") + (b.era ? " · " + b.era : ""), "cap")}
    <div class="card">
      <div class="meta">رقم الكتاب في الفهرس: <b>${arNum(b.n)}</b> · ${esc(b.category)}${mb ? " · " + mb : ""}</div>
      ${b.note ? `<p class="small">${esc(b.note)}</p>` : ""}
      <p style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0 0">
        ${(b.parts | 0) > 1
          ? Array.from({ length: b.parts | 0 }, (_, i) => `<a class="btn" href="#/read/${b.n}/${i + 1}">اقرأ الجزء ${["الأول","الثاني","الثالث","الرابع"][i] || i + 1}</a>`).join("")
          : `<a class="btn" href="#/read/${b.n}">اقرأ داخل المنصة</a><a class="btn ghost" href="/read/${b.n}.pdf" target="_blank" rel="noopener">افتح الملف</a>`}
        ${(b.parts | 0) > 1
          ? Array.from({ length: b.parts | 0 }, (_, i) => `<a class="btn ghost" href="/read/${b.n}-${i + 1}.pdf" download>حمّل الجزء ${["الأول","الثاني","الثالث","الرابع"][i] || i + 1} ⤓</a>`).join("")
          : `<a class="btn ghost" href="${esc(b.dl)}" download>حمّل PDF ⤓</a>`}
      </p>
      ${(b.parts | 0) > 1 ? `<p class="small">هذا الكتاب كبير، فقُسّم إلى ${b.parts} أجزاء لتسهيل القراءة والتحميل.</p>` : ""}
      ${ab ? `<div class="bk-listen-wrap"><button class="btn" id="bkListen" type="button">\u{1F3A7}<span>استماع للكتاب</span></button>
        <span class="small">${cBab(ab.chapters.length)} · يُقرأ بصوت المنصة، بابًا بابًا</span></div>` : ""}
      <div id="bkPlayerHost"></div>
      <p id="ocrRow" style="margin:12px 0 0"></p>
    </div>
    ${innerWidth >= 820 ? `<div class="card" style="padding:8px"><iframe src="${esc(b.url)}" style="width:100%;height:72vh;border:0;border-radius:12px" title="${esc(b.title)}"></iframe></div>` : `<p class="small">افتح الكتاب من زر «اقرأ داخل المنصة» — يقرأ صفحة صفحة بدون تحميل الملف كله.</p>`}`;
  try { bkBindListen(ab); } catch (e) {}
  (async () => {
    try {
      const r = await fetch("/texts/" + b.n + ".json", { cache: "no-cache" });
      if (!r.ok) return;
      const m = await r.json();
      if (!m || !m.chunks) return;
      const row = document.getElementById("ocrRow");
      if (row) row.innerHTML = `<a class="btn ghost" href="#/t/${b.n}">اقرأ نصًا مستخرجًا (OCR)</a> <span class="small">نص آلي من النسخة المصوّرة، قد يحتوي أخطاء.</span>`;
    } catch (e) {}
  })();
}

function bkBindListen(ab) {
  const btn = document.getElementById("bkListen");
  const host = document.getElementById("bkPlayerHost");
  if (!btn || !host || !ab) return;
  btn.addEventListener("click", function () {
    if (!host.dataset.on) {
      host.dataset.on = "1";
      BKP.mount(host, ab);
      setTimeout(function () { host.scrollIntoView({ block: "center" }); }, 50);
    }
    BKP.play();
  });
}

async function poemPage(id) {
  if (!id) { location.hash = "#/sheer"; return; }
  let d = null;
  try { const r = await fetch("/poems/" + encodeURIComponent(id) + ".json", { cache: "no-store" }); if (r.ok) d = await r.json(); } catch (e) {}
  if (!d) {
    app.innerHTML = `<div class="card"><h2>القصيدة غير موجودة</h2><a class="btn" href="#/sheer">قصائد المنصة</a></div>`;
    return;
  }
  const parts = d.parts && d.parts.length ? d.parts : [{ audio: d.audio, duration: d.duration }];
  const mmss = (v) => { v = Math.max(0, Math.floor(v || 0)); return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); };
  app.innerHTML = `
    <a class="small" href="#/k/${d.book}">← ${esc(d.bookTitle || "الكتاب")}</a>
    ${pgHero(d.title, d.poet, "shelf")}
    <div class="card poem-bar">
      <button class="btn lime" id="poemPlay" type="button">${ico("play")}<span>اسمع القصيدة</span></button>
      <span class="small" id="poemPos">0:00 / ${mmss(d.duration)}</span>
    </div>
    ${parts.length > 1 ? `<p class="small" id="poemPart" style="text-align:center;margin:-6px 0 10px">الجزء ١ من ${parts.length}</p>` : ""}
    <article class="card poem-sheet" id="poemSheet">
      ${d.verses.map((v, i) => `<p class="bayt" data-i="${i}" data-p="${v.part || 0}" data-t="${v.start == null ? "" : v.start}">${esc(v.text)}</p>`).join("")}
    </article>
    <p class="small" style="text-align:center">تسجيل صوتي · منصة مشكاة</p>`;

  const rows = Array.from(document.querySelectorAll(".poem-sheet .bayt"));
  const btn = document.getElementById("poemPlay");
  const pos = document.getElementById("poemPos");
  const partLbl = document.getElementById("poemPart");
  const baseKey = "poem:" + d.id;
  const metas = rows.map((r) => ({ p: Number(r.getAttribute("data-p")) || 0, t: r.getAttribute("data-t") === "" ? null : Number(r.getAttribute("data-t")) }));
  const startsAt = (i) => parts.slice(0, i).reduce((a, x) => a + (Number(x.duration) || 0), 0);
  let curPart = 0, lastActive = -1;

  const open = (i, autoplay) => {
    curPart = i;
    try { const prev = QP.el; if (prev && prev !== QP.base) { prev.pause(); QP.release(); } } catch (e) {}
    QP.openTrack(baseKey + ":" + i, parts[i].audio, d.title + (parts.length > 1 ? " — الجزء " + (i + 1) : ""), d.poet, "#/poem/" + d.id);
    if (autoplay) { const pr = QP.base.play(); if (pr && pr.catch) pr.catch(() => {}); }
    setTimeout(paint, 80);
  };
  const paint = () => {
    const el = QP.base;
    const mine = (QP.n || "") === baseKey + ":" + curPart;
    const t = mine ? el.currentTime || 0 : 0;
    btn.innerHTML = (mine && !el.paused ? ico("pause") : ico("play")) + "<span>" + (mine && !el.paused ? "إيقاف مؤقت" : "اسمع القصيدة") + "</span>";
    pos.textContent = mmss(startsAt(curPart) + t) + " / " + mmss(d.duration);
    if (partLbl) partLbl.textContent = "الجزء " + (curPart + 1) + " من " + parts.length;
    if (!mine) { rows.forEach((r) => r.classList.remove("now")); lastActive = -1; return; }
    let idx = -1;
    for (let i = 0; i < metas.length; i++) {
      const m = metas[i];
      if (m.p !== curPart || m.t == null) continue;
      if (t >= m.t - 0.05) idx = i;
    }
    if (idx !== lastActive) {
      rows.forEach((r, i) => r.classList.toggle("now", i === idx));
      lastActive = idx;
      const cur = rows[idx];
      if (cur && !el.paused) {
        const box = cur.getBoundingClientRect();
        if (box.top < 90 || box.bottom > innerHeight - 60) {
          const y = cur.getBoundingClientRect().top + window.scrollY - innerHeight * 0.4;
          try { window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
        }
      }
    }
  };
  btn.addEventListener("click", () => {
    const el = QP.base;
    if ((QP.n || "") === baseKey + ":" + curPart && el.getAttribute("src")) {
      if (el.paused) { const p1 = el.play(); if (p1 && p1.catch) p1.catch(() => {}); }
      else el.pause();
      setTimeout(paint, 80);
      return;
    }
    open(curPart, true);
  });
  QP.base.addEventListener("timeupdate", paint);
  QP.base.addEventListener("ended", () => {
    if ((QP.n || "") !== baseKey + ":" + curPart) return;
    if (curPart + 1 < parts.length) open(curPart + 1, true);
  });
  QP.sub(() => setTimeout(paint, 40));
  paint();
}

async function booksPage(gid) {
  const cat = await getCatalog();
  const data = await api("/lessons");
  const groups = Object.values(groupLessons(data.lessons));
  if (!gid) {
    app.innerHTML = `
      <a class="small" href="#/grades">← كل الصفوف</a>
      ${pgHero("كتاب المنصة", "كتاب كل مادة من محتوى مشكاة. اختر صفك لعرض كتبه.", "cap")}
      <div class="grid">
        ${(cat.grades || []).map((g) => `<a class="sec-tile note-tile" href="#/books/${esc(g.id)}">
          <span class="sec-icon note-tile-ico">${ico("cap")}</span>
          <strong>كتب ${esc(g.name)}</strong>
          <small>كتاب كل مادة من محتوى المنصة</small>
        </a>`).join("")}
      </div>`;
    return;
  }
  const g = (cat.grades || []).find((x) => x.id === gid);
  if (!g) { app.innerHTML = '<div class="err">الصف غير موجود.</div>'; return; }
  const mine = groups.filter((x) => x.grade === gid);
  app.innerHTML = `
    <a class="small" href="#/grade/${esc(gid)}">← ${esc(g.name)}</a>
    ${pgHero("كتاب المنصة — " + g.name, "كتاب كل مادة من محتوى مشكاة، بفهرس وفصول كاملة، جاهز للقراءة والطباعة أو الحفظ PDF.", "cap")}
    <div class="grid">
      ${mine.map((x) => `<article class="card">
        <div class="card-head">${ico("cap")}<span class="pill">${esc(g.name)}</span></div>
        <h3>كتاب ${esc((cat.subjects.find((y) => y.id === x.subject) || {}).name || x.subject)}</h3>
        <div class="meta">${arCount(x.lessons.length, { one: "فصل", two: "فصلان", few: "فصول", many: "فصلًا" })}</div>
        <a class="more" href="#/flip/${esc(x.key)}">اقرأ بالتقليب ←</a> <a class="small" href="#/book/${esc(x.key)}" style="margin-inline-start:10px">أو كصفحة واحدة</a>
      </article>`).join("") || '<p class="small">كتب هذا الصف بتتجهّز.</p>'}
    </div>`;
}
// ===== قارئ الكتب بالتقليب: كتاب نص متصل بصفحات، يمين وشمال + شرح صوتي =====
async function flipBookPage(key) {
  const cat = await getCatalog();
  const data = await api("/lessons");
  const kk = String(key || "");
  const m = kk.match(/^(g\d+)-(.+)$/);
  const gradeId = m ? m[1] : kk;
  const subjectId = m ? m[2] : "";
  const g = (cat.grades || []).find((x) => x.id === gradeId) || { name: gradeId };
  const sub = (cat.subjects || []).find((x) => x.id === subjectId) || { name: subjectId };
  const list = data.lessons.filter((l) => l.grade === gradeId && l.subject === subjectId)
    .sort((a, b) => (a.order || 999) - (b.order || 999) || String(a.title).localeCompare(String(b.title), "ar"));
  if (!list.length) { app.innerHTML = '<div class="err">الكتاب غير موجود.</div>'; return; }
  const full = await Promise.all(list.map((l) => api("/lessons/" + l.id).then((r) => r.lesson)));
  let audioSet = new Set();
  try { audioSet = new Set(await (await fetch("/audio/lessons/index.json", { cache: "no-store" })).json()); } catch (e) {}
  const pages = [];
  pages.push({ kind: "cover", title: "كتاب " + sub.name, sub: g.name, n: full.length });
  pages.push({ kind: "toc", items: full.map((l, i) => ({ n: i + 1, t: l.title })) });
  full.forEach((l, i) => {
    const blocks = [];
    if (l.intro) blocks.push({ t: "p", v: l.intro });
    (l.sections || []).forEach((sec) => {
      if (sec.heading) blocks.push({ t: "h", v: sec.heading });
      if (sec.body) blocks.push({ t: "p", v: sec.body });
      const exs = (sec.examples || []).filter((e) => e && (e.text || e.note));
      if (exs.length) blocks.push({ t: "ex", list: exs.map((e) => [e.text || "", e.note || ""]) });
    });
    if (l.tip) { blocks.push({ t: "h", v: "خلاصة" }); blocks.push({ t: "p", v: l.tip }); }
    let chunk = [], clen = 0, first = true;
    const flush = () => {
      if (!chunk.length) return;
      pages.push({ kind: "book", lesson: l, num: i + 1, blocks: chunk.slice(), first });
      chunk = []; clen = 0; first = false;
    };
    blocks.forEach((b) => {
      const len = String(b.v || "").length + (b.t === "h" ? 40 : b.t === "ex" ? 60 : 10);
      if (clen + len > 900 && chunk.length) flush();
      chunk.push(b); clen += len;
    });
    flush();
  });
  let idx = 0, au = null;
  const total = pages.length;
  const body = (p) => {
    if (p.kind === "cover") return `<div class="rd-cover"><img src="/logo.jpg" alt="شعار مشكاة" class="rd-logo" /><div class="rd-brand">منصة مشكاة</div><h1>${esc(p.title)}</h1><p class="rd-sub">${esc(p.sub)}</p><div class="rd-rule"></div><p class="small">${arCount(p.n, { one: "فصل", two: "فصلان", few: "فصول", many: "فصلًا" })} · اقلب الصفحات بالأسهم أو بالسحب</p></div>`;
    if (p.kind === "toc") return `<h2 class="rd-ch">الفهرس</h2><ol class="rd-toc">${p.items.map((x) => `<li>${esc(x.t)}</li>`).join("")}</ol>`;
    if (p.kind === "book") {
      const head = p.first
        ? `<div class="rd-ch-num">الفصل ${arNum(p.num)}</div><h2 class="rd-ch">${esc(p.lesson.title)}</h2>`
        : `<div class="rd-run">${esc(p.lesson.title)}</div>`;
      const flow = p.blocks.map((b) => b.t === "h"
        ? `<h3 class="rd-sub">${esc(b.v)}</h3>`
        : b.t === "ex"
          ? `<p class="rd-p rd-ex-p">${b.list.map((x) => `<b>${esc(x[0])}</b>${x[1] ? " " + esc(x[1]) : ""}`).join(" · ")}</p>`
          : `<p class="rd-p">${esc(b.v)}</p>`).join("");
      return head + flow;
    }
    return "";
  };
  app.innerHTML = `
    <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <a class="small" href="#/books/${esc(gradeId)}">← كتب ${esc(g.name)}</a>
      <a class="small" href="#/book/${esc(gradeId)}-${esc(subjectId)}">الصفحة الكاملة</a>
    </div>
    <div class="rd">
      <div class="rd-stage" id="rdStage"><div class="rd-page" id="rdPage"></div></div>
      <div class="rd-bar">
        <button class="rd-btn" id="rdPrev" type="button" aria-label="الصفحة السابقة">›</button>
        <span class="rd-count" id="rdCount"></span>
        <button class="rd-btn" id="rdNext" type="button" aria-label="الصفحة التالية">‹</button>
      </div>
      <div class="rd-audio" id="rdAudioWrap" hidden>
        <button class="btn lime" id="rdAudio" type="button">▶︎ شرح صوتي للفصل</button>
        <audio id="rdAudioEl" controls preload="none" playsinline style="width:100%;margin-top:8px"></audio>
      </div>
      <p class="small rd-hint">اسحب بإصبعك يمين أو شمال لتقليب الصفحة.</p>
    </div>`;
  const pageEl = document.getElementById("rdPage");
  const countEl = document.getElementById("rdCount");
  const audioWrap = document.getElementById("rdAudioWrap");
  const audioBtn = document.getElementById("rdAudio");
  const paint = () => {
    const p = pages[idx];
    pageEl.innerHTML = body(p);
    pageEl.scrollTop = 0;
    countEl.textContent = arNum(idx + 1) + " / " + arNum(total);
    const lid = p.lesson && p.lesson.id;
    const el = document.getElementById("rdAudioEl");
    if (lid && audioSet.has(lid)) {
      audioWrap.hidden = false;
      const src = "/audio/lessons/" + lid + ".mp3?v=" + LESSON_AUDIO_V;
      audioBtn.setAttribute("data-src", src);
      if (el.getAttribute("data-lid") !== lid) {
        el.pause();
        el.setAttribute("src", src);
        el.setAttribute("data-lid", lid);
        el.load();
        audioBtn.textContent = "▶︎ شرح صوتي للفصل";
      }
    } else {
      audioWrap.hidden = true;
      if (el) { el.pause(); el.removeAttribute("src"); el.removeAttribute("data-lid"); }
    }
    try { history.replaceState(null, "", "#/flip/" + key + "/" + (idx + 1)); } catch (e) {}
  };
  const go = (d) => { const n = idx + d; if (n < 0 || n >= total) return; idx = n; paint(); };
  document.getElementById("rdNext").addEventListener("click", () => go(1));
  document.getElementById("rdPrev").addEventListener("click", () => go(-1));
  document.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") go(1); if (e.key === "ArrowRight") go(-1); });
  let sx = 0, sy = 0;
  const stage = document.getElementById("rdStage");
  stage.addEventListener("touchstart", (e) => { const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  audioBtn.addEventListener("click", () => {
    const el = document.getElementById("rdAudioEl");
    if (!el || !el.getAttribute("src")) return;
    if (!el.paused) { el.pause(); audioBtn.textContent = "▶︎ شرح صوتي للفصل"; return; }
    const pr = el.play();
    if (pr && pr.then) pr.then(() => { audioBtn.textContent = "❚❚ إيقاف الشرح"; }).catch((e) => {
      audioBtn.textContent = "تعذّر تشغيل الصوت — اضغط مرة تانية";
      setTimeout(() => { audioBtn.textContent = "▶︎ شرح صوتي للفصل"; }, 2500);
    });
    else audioBtn.textContent = "❚❚ إيقاف الشرح";
  });
  const el0 = document.getElementById("rdAudioEl");
  if (el0) {
    el0.addEventListener("pause", () => { audioBtn.textContent = "▶︎ شرح صوتي للفصل"; });
    el0.addEventListener("play", () => { audioBtn.textContent = "❚❚ إيقاف الشرح"; });
    el0.addEventListener("ended", () => { audioBtn.textContent = "▶︎ شرح صوتي للفصل"; });
  }
  const startAt = Number(String(location.hash).split("/")[3] || 0);
  idx = startAt > 0 && startAt <= total ? startAt - 1 : 0;
  paint();
}

async function bookPage(key) {
  const cat = await getCatalog();
  const data = await api("/lessons");
  const kk = String(key || "");
  const m = kk.match(/^(g\d+)-(.+)$/);
  const gradeId = m ? m[1] : kk.split("-")[0];
  const subjectId = m ? m[2] : kk.split("-").slice(1).join("-");
  const list = data.lessons.filter((l) => l.grade === gradeId && l.subject === subjectId)
    .sort((a, b) => (a.order || 999) - (b.order || 999) || String(a.title).localeCompare(String(b.title), "ar"));
  if (!list.length) { app.innerHTML = '<div class="err">الكتاب غير موجود</div>'; return; }
  const full = await Promise.all(list.map((l) => api("/lessons/" + l.id).then((r) => r.lesson)));
  const n = namesFor(cat, gradeId, subjectId);
  app.innerHTML = `
    <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
      <a class="btn ghost" href="#/books/${esc(gradeId)}">← كتب الصف</a>
      <a class="btn lime" href="#/flip/${esc(gradeId)}-${esc(subjectId)}">${ico("book")}<span>اقرأ بالتقليب</span></a>
      <button class="btn ghost" id="printBook">${ico("cap")}<span>اطبع أو احفظ PDF</span></button>
    </div>
    <article class="rd-page rd-print">
      <div class="rd-cover">
        <img src="/logo.jpg" alt="شعار مشكاة" class="rd-logo" />
        <div class="rd-brand">منصة مشكاة</div>
        <h1>كتاب ${esc(n.subject)}</h1>
        <p class="rd-sub">${esc(n.grade)}</p>
        <div class="rd-rule"></div>
        <p class="small">${arCount(full.length, { one: "فصل", two: "فصلان", few: "فصول", many: "فصلًا" })}</p>
      </div>
      <h2 class="rd-ch">الفهرس</h2>
      <ol class="rd-toc">${full.map((l, i) => `<li>${esc(l.title)}</li>`).join("")}</ol>
      ${full.map((l, i) => `
        <div class="rd-chapter">
          <div class="rd-ch-num">الفصل ${arNum(i + 1)}</div>
          <h2 class="rd-ch">${esc(l.title)}</h2>
          ${l.intro ? `<p class="rd-p">${esc(l.intro)}</p>` : ""}
          ${(l.sections || []).map((sec) => `
            ${sec.heading ? `<h3 class="rd-sub">${esc(sec.heading)}</h3>` : ""}
            ${sec.body ? `<p class="rd-p">${esc(sec.body)}</p>` : ""}
            ${(sec.examples || []).length ? `<p class="rd-p rd-ex-p">${sec.examples.filter((e) => e && (e.text || e.note)).map((e) => `<b>${esc(e.text || "")}</b>${e.note ? " " + esc(e.note) : ""}`).join(" · ")}</p>` : ""}
          `).join("")}
          ${l.tip ? `<h3 class="rd-sub">خلاصة</h3><p class="rd-p">${esc(l.tip)}</p>` : ""}
        </div>`).join("")}
      <footer class="note-foot">منصة مشكاة — كتاب ${esc(n.subject)} · ${esc(n.grade)}</footer>
    </article>`;
  const btn = document.getElementById("printBook");
  if (btn) btn.addEventListener("click", () => window.print());
}

function summarize(lesson) {
  const points = [];
  for (const s of lesson.sections || []) {
    const first = String(s.body || "").split(/[.؟!]/)[0].trim();
    points.push(`${s.heading}: ${first}`);
  }
  return points;
}

async function summariesPage(gid) {
  const cat = await getCatalog();
  const data = await api("/lessons");
  const groups = Object.values(groupLessons(data.lessons));
  if (!gid) {
    app.innerHTML = `
      <a class="small" href="#/grades">← كل الصفوف</a>
      ${pgHero("الملخصات", "خلاصة كل درس في نقاط قصيرة للمراجعة السريعة. اختر صفك.", "check")}
      <div class="grid">
        ${(cat.grades || []).map((g) => `<a class="sec-tile note-tile" href="#/summaries/${esc(g.id)}">
          <span class="sec-icon note-tile-ico">${ico("check")}</span>
          <strong>ملخصات ${esc(g.name)}</strong>
          <small>نقاط سريعة لكل درس</small>
        </a>`).join("")}
      </div>`;
    return;
  }
  const g = (cat.grades || []).find((x) => x.id === gid);
  if (!g) { app.innerHTML = '<div class="err">الصف غير موجود.</div>'; return; }
  const mine = groups.filter((x) => x.grade === gid);
  app.innerHTML = `
    <a class="small" href="#/grade/${esc(gid)}">← ${esc(g.name)}</a>
    ${pgHero("الملخصات — " + g.name, "خلاصة كل درس في نقاط قصيرة للمراجعة السريعة قبل الاختبار.", "check")}
    ${mine.map((x) => { const n = (cat.subjects.find((y) => y.id === x.subject) || {}).name || x.subject; return `
      <div class="section-title"><h2>${esc(n)}</h2><a class="small" href="#/book/${esc(x.key)}">الكتاب ←</a></div>
      <div class="grid">
        ${x.lessons.map((l) => `<article class="card">
          <div class="card-head">${ico("check")}<h3 style="margin:0">${esc(l.title)}</h3></div>
          <div class="meta">${esc(l.kicker || "")}</div>
          <a class="more" href="#/summary/${esc(l.id)}">افتح الملخص ←</a>
        </article>`).join("")}
      </div>`; }).join("") || '<p class="small">ملخصات هذا الصف بتتجهّز.</p>'}`;
}
async function summaryPage(id) {
  const data = await api("/lessons/" + id);
  const l = data.lesson;
  const points = summarize(l);
  app.innerHTML = `
    <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
      <a class="btn ghost" href="#/summaries/${esc(l.grade)}">← ملخصات الصف</a>
      <button class="btn lime" id="printSum">${ico("check")}<span>اطبع أو احفظ PDF</span></button>
    </div>
    <article class="note-sheet">
      <header class="note-head">
        <img src="/logo.jpg" alt="شعار مشكاة" class="note-logo" />
        <div>
          <div class="note-brand">ملخص درس</div>
          <div class="note-sub">${esc(l.title)}</div>
          <div class="note-teacher">إعداد: أ/ حمادة جمعة</div>
        </div>
      </header>
      <p class="note-intro">${esc(l.intro)}</p>
      <h3>أهم النقاط</h3>
      <ul class="sum-list">${points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      ${l.tip ? `<div class="tip"><b>خلاصة:</b> ${esc(l.tip)}</div>` : ""}
      <div class="no-print" style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn" href="#/lesson/${l.id}">الدرس الكامل ←</a>
      </div>
      <footer class="note-foot">منصة مشكاة — أ/ حمادة جمعة</footer>
    </article>`;
  const btn = document.getElementById("printSum");
  if (btn) btn.addEventListener("click", () => window.print());
}

const NOTE_SUBJ_ORDER = { arabic: 1, math: 2, science: 3, islamic: 4, social: 5, english: 6 };
const noteSort = (a, b) =>
  String(a.term || "").localeCompare(String(b.term || "")) ||
  (NOTE_SUBJ_ORDER[a.subject] || 99) - (NOTE_SUBJ_ORDER[b.subject] || 99) ||
  String(a.title || "").localeCompare(String(b.title || ""), "ar");

async function notesPage(gid) {
  const cat = await getCatalog();
  const data = await api("/lessons");
  const groups = {};
  for (const l of data.lessons) {
    const key = l.grade + "-" + l.subject;
    groups[key] = groups[key] || { grade: l.grade, subject: l.subject, lessons: [] };
    groups[key].lessons.push(l);
  }
  if (!gid) {
    app.innerHTML = `
      <a class="small" href="#/grades">← كل الصفوف</a>
      ${pgHero("المذكرات", "مذكرة لكل مادة، تُقرأ وتُطبع أو تُحفظ PDF. اختر صفك.", "book")}
      <div class="grid">
        ${(cat.grades || []).map((g) => `<a class="sec-tile note-tile" href="#/notes/${esc(g.id)}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>مذكرات ${esc(g.name)}</strong>
          <small>مذكرة لكل مادة</small>
        </a>`).join("")}
      </div>
      <div class="section-title"><h2>المنهج المصري</h2><span class="small">قسم مستقل</span></div>
      <div class="grid"><a class="sec-tile note-tile" href="#/eg">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
        <strong>مذكرات المنهج المصري</strong>
        <small>لكل صف مذكراته — ترم أول وتاني</small>
      </a></div>`;
    return;
  }
  const g = (cat.grades || []).find((x) => x.id === gid);
  if (!g) { app.innerHTML = '<div class="err">الصف غير موجود.</div>'; return; }
  const cards = Object.entries(groups).filter(([, x]) => x.grade === gid).map(([key, x]) => {
    const subjectName = (cat.subjects.find((y) => y.id === x.subject) || {}).name || x.subject;
    return `<a class="sec-tile note-tile" href="#/note/${key}">
      <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
      <strong>مذكرة ${esc(subjectName)}</strong>
      <small>${esc(g.name)}</small>
    </a>`;
  }).join("");
  let pdfs = [];
  try { pdfs = await (await fetch("/notes/index.json?v=45", { cache: "no-store" })).json(); } catch (e) { pdfs = []; }
  const minePdf = (pdfs || []).filter((b) => b.grade === gid);
  const termName = (t) => (String(t) === "1" ? "الترم الأول" : String(t) === "2" ? "الترم الثاني" : "");
  const pdfCard = (b) => `<a class="sec-tile note-tile" href="${esc(b.file)}?v=3" target="_blank" rel="noopener">
      <span class="sec-icon note-tile-ico">${ico("book")}</span>
      <strong>${esc(b.title)}</strong>
      <small>${b.term ? esc(termName(b.term)) + " · " : ""}${arCount(b.pages || 0, { one: "صفحة", two: "صفحتان", few: "صفحات", many: "صفحة" })} · PDF جاهز للطباعة</small>
    </a>`;
  const pdfCount = (n) => arCount(n, { one: "مذكرة", two: "مذكرتان", few: "مذكرات", many: "مذكرة" });
  const general = minePdf.filter((b) => !b.curriculum);
  const curBlock = (cur, label) => {
    const arr = minePdf.filter((b) => b.curriculum === cur).sort(noteSort);
    if (!arr.length) return "";
    return `<div class="section-title"><h2>${label}</h2><span class="small">${pdfCount(arr.length)}</span></div><div class="grid">${arr.map(pdfCard).join("")}</div>`;
  };
  const pdfCards = general.length ? `<div class="section-title"><h2>مذكرات جاهزة PDF</h2><span class="small">${pdfCount(general.length)}</span></div><div class="grid">${general.map(pdfCard).join("")}</div>` : "";
  app.innerHTML = `
    <a class="small" href="#/grade/${esc(gid)}">← ${esc(g.name)}</a>
    ${pgHero("المذكرات — " + g.name, "مذكرة لكل مادة، تُقرأ وتُطبع أو تُحفظ PDF.", "book")}
    ${curBlock("sa", "المنهج السعودي")}
    ${minePdf.some((b) => b.curriculum === "eg") ? `<div class="section-title"><h2>المنهج المصري</h2><span class="small">قسم مستقل</span></div><p class="small">مذكرات ${esc(g.name)} للمنهج المصري في قسم لوحده، مفصولة بالترم الأول والثاني.</p><a class="btn ghost" href="#/eg/${esc(gid)}">${ico("book")}<span>افتح مذكرات المنهج المصري</span></a>` : ""}
    ${pdfCards}
    <div class="section-title"><h2>مذكرات المنصة</h2><span class="small">من دروس المنصة</span></div>
    <div class="grid">${cards || '<p class="small">مذكرات هذا الصف بتتجهّز.</p>'}</div>`;
}
const EG_GRADES = [
  { id: "g1", name: "الأول الابتدائي", stage: "المرحلة الابتدائية" },
  { id: "g2", name: "الثاني الابتدائي", stage: "المرحلة الابتدائية" },
  { id: "g3", name: "الثالث الابتدائي", stage: "المرحلة الابتدائية" },
  { id: "g4", name: "الرابع الابتدائي", stage: "المرحلة الابتدائية" },
  { id: "g5", name: "الخامس الابتدائي", stage: "المرحلة الابتدائية" },
  { id: "g6", name: "السادس الابتدائي", stage: "المرحلة الابتدائية" },
  { id: "g7", name: "الأول الإعدادي", stage: "المرحلة الإعدادية" },
  { id: "g8", name: "الثاني الإعدادي", stage: "المرحلة الإعدادية" },
  { id: "g9", name: "الثالث الإعدادي", stage: "المرحلة الإعدادية" },
  { id: "g10", name: "الأول الثانوي", stage: "المرحلة الثانوية" },
  { id: "g11", name: "الثاني الثانوي", stage: "المرحلة الثانوية" },
  { id: "g12", name: "الثالث الثانوي", stage: "المرحلة الثانوية" },
];
const EG_LIBRARY = "https://studentbooks.moe.gov.eg/Books";
const EG_PUBLISHERS = [
  { name: "الأضواء", note: "دار نهضة مصر — الموقع الرسمي", url: "https://aladwaa.com/ar/books/", official: true },
  { name: "المعاصر", note: "شراء النسخة المطبوعة من متجر مكتبتي", url: "https://www.maktabtystore.com/publishers/elmoasser/", official: false },
  { name: "الامتحان", note: "شراء النسخة المطبوعة من متجر مكتبتي", url: "https://www.maktabtystore.com/publishers/elemtehan/", official: false },
];
async function egNotesPage(gid) {
  const cat = await getCatalog();
  let pdfs = [];
  try { pdfs = await (await fetch("/notes/index.json?v=46", { cache: "no-store" })).json(); } catch (e) { pdfs = []; }
  const eg = (pdfs || []).filter((b) => b.curriculum === "eg");
  const termName = (t) => (String(t) === "1" ? "الترم الأول" : String(t) === "2" ? "الترم الثاني" : "بدون ترم");
  const nCount = (n) => arCount(n, { one: "مذكرة", two: "مذكرتان", few: "مذكرات", many: "مذكرة" });
  const memoCard = (b) => `<a class="sec-tile note-tile" href="${esc(b.file)}?v=3" target="_blank" rel="noopener">
      <span class="sec-icon note-tile-ico">${ico("book")}</span>
      <strong>${esc(b.title)}</strong>
      <small>${esc(termName(b.term))} · ${arCount(b.pages || 0, { one: "صفحة", two: "صفحتان", few: "صفحات", many: "صفحة" })} · PDF جاهز للطباعة</small>
    </a>`;
  const stageBlock = (stage, list) => `
    <div class="section-title"><h2>${esc(stage)}</h2><span class="small">${arCount(list.length, { one: "صف", two: "صفان", few: "صفوف", many: "صفًا" })}</span></div>
    <div class="bk-cv-grid">
      ${list.map((g) => `<a class="bk-cv-card" href="#/eg/${esc(g.id)}">
        ${bookCover({ subject: "arabic", title: g.name, sub: "المنهج المصري", top2: "منهج مصر", country: "eg" })}
        <span class="bk-cv-s">كتب الوزارة والمذكرات</span>
      </a>`).join("")}
    </div>`;
  if (!gid) {
    const stages = [...new Set(EG_GRADES.map((g) => g.stage))];
    app.innerHTML = `
      <a class="small" href="#/notes">← المذكرات</a>
      ${pgHero("المنهج المصري", "منهج جمهورية مصر العربية لكل الصفوف: كتب الوزارة من المكتبة الرسمية، ومذكرات المنصة، والكتب الخارجية.", "book")}
      <div class="card"><div class="meta">كتب الوزارة تُفتح من المكتبة الإلكترونية الرسمية لوزارة التربية والتعليم المصرية. الكتب الخارجية (المعاصر، الامتحان، الأضواء) كتب تجارية بحقوق ناشريها، فالمنصة تعرّف بها وتدلّ على مصدرها ولا تنشر نسخًا منها.</div></div>
      ${stages.map((st) => stageBlock(st, EG_GRADES.filter((g) => g.stage === st))).join("")}`;
    return;
  }
  const g = EG_GRADES.find((x) => x.id === gid) || { id: gid, name: gid, stage: "" };
  const mine = eg.filter((b) => b.grade === gid).sort(noteSort);
  const memoBlock = (t) => {
    const arr = mine.filter((b) => String(b.term || "") === t);
    if (!arr.length) return "";
    return `<div class="section-title"><h2>مذكرات ${termName(t)}</h2><span class="small">${nCount(arr.length)}</span></div><div class="grid">${arr.map(memoCard).join("")}</div>`;
  };
  app.innerHTML = `
    <a class="small" href="#/eg">← المنهج المصري</a>
    ${pgHero("المنهج المصري — " + g.name, "كتب الوزارة من المكتبة الرسمية، ومذكرات المنصة، والكتب الخارجية المعروفة.", "book")}
    <div class="section-title"><h2>كتب الوزارة</h2><span class="small">الفصلان الدراسيان</span></div>
    <div class="bk-cv-grid bk-cv-2">
      ${["1", "2"].map((t) => `<a class="bk-cv-card" href="${EG_LIBRARY}" target="_blank" rel="noopener">
        ${bookCover({ subject: "arabic", title: "كتاب الطالب", sub: g.name, term: t, country: "eg" })}
        <span class="bk-cv-t">${termName(t)}</span>
        <span class="bk-cv-s">افتح من مكتبة الوزارة ←</span>
      </a>`).join("")}
    </div>
    <div class="card" style="margin-top:12px"><div class="meta">تُفتح كتب الوزارة من المكتبة الإلكترونية الرسمية لوزارة التربية والتعليم المصرية، ولكل صف كتبه لكل مادة وفصل.</div></div>
    <div class="section-title"><h2>كتب خارجية</h2><span class="small">${arCount(EG_PUBLISHERS.length, { one: "سلسلة", two: "سلسلتان", few: "سلاسل", many: "سلسلة" })}</span></div>
    <div class="grid">
      ${EG_PUBLISHERS.map((p) => p.url ? `<a class="sec-tile note-tile" href="${esc(p.url)}" target="_blank" rel="noopener">
        <span class="sec-icon note-tile-ico">${ico("book")}</span>
        <strong>${esc(p.name)}</strong>
        <small>${esc(p.note)}</small>
      </a>` : `<div class="sec-tile note-tile is-empty">
        <span class="sec-icon note-tile-ico">${ico("book")}</span>
        <strong>${esc(p.name)}</strong>
        <small>${esc(p.note)}</small>
      </div>`).join("")}
    </div>
    ${mine.length ? memoBlock("1") + memoBlock("2") : `<div class="section-title"><h2>مذكرات المنصة</h2><span class="small">بتتجهّز</span></div><p class="small">مذكرات المنهج المصري لهذا الصف لسه بتتجهّز، والكتب الرسمية متاحة من الرابط فوق.</p>`}`;
}
async function notePage(key) {
  const cat = await getCatalog();
  const data = await api("/lessons");
  const kk = String(key || "");
  const dash = kk.indexOf("-");
  const gradeId = dash > 0 ? kk.slice(0, dash) : kk;
  const subjectId = dash > 0 ? kk.slice(dash + 1) : "";
  const list = data.lessons.filter((l) => l.grade === gradeId && l.subject === subjectId);
  if (!list.length) {
    app.innerHTML = '<div class="err">المذكرة غير موجودة</div>';
    return;
  }
  const full = await Promise.all(list.map((l) => api("/lessons/" + l.id).then((r) => r.lesson)));
  const gradeName = (cat.grades.find((g) => g.id === gradeId) || {}).name || gradeId;
  const subjectName = (cat.subjects.find((s) => s.id === subjectId) || {}).name || subjectId;
  app.innerHTML = `
    <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
      <a class="btn ghost" href="#/notes/${esc(gradeId)}">← مذكرات الصف</a>
      <button class="btn lime" id="printNote">${ico("book")}<span>اطبع أو احفظ PDF</span></button>
    </div>
    <article class="note-sheet">
      <header class="note-head">
        <img src="/logo.jpg" alt="شعار مشكاة" class="note-logo" />
        <div>
          <div class="note-brand">منصة مشكاة</div>
          <div class="note-sub">مذكرة ${esc(subjectName)} — ${esc(gradeName)}</div>
          <div class="note-teacher">إعداد: أ/ حمادة جمعة</div>
        </div>
      </header>
      ${full.map((l, i) => `
        <section class="note-lesson">
          <h2>${i + 1}. ${esc(l.title)}</h2>
          <p class="note-intro">${esc(l.intro)}</p>
          ${l.sections.map((s) => `
            <h3>${esc(s.heading)}</h3>
            <p>${esc(s.body)}</p>
            ${(s.examples || []).map((e) => `<div class="example"><b>${esc(e.text)}</b> — ${esc(e.note)}</div>`).join("")}
          `).join("")}
          ${l.tip ? `<div class="tip"><b>خلاصة:</b> ${esc(l.tip)}</div>` : ""}
        </section>`).join("")}
      <footer class="note-foot">منصة مشكاة — أ/ حمادة جمعة · ${esc(subjectName)} · ${esc(gradeName)}</footer>
    </article>`;
  const btn = document.getElementById("printNote");
  if (btn) btn.addEventListener("click", () => window.print());
}


function bubble(sender, text, at) {
  const mine = sender === "student";
  return `<div class="msg ${mine ? "user" : "bot"}">${esc(text)}
    <span class="msg-time">${mine ? "الطالب" : "المعلم"} · ${new Date(at).toLocaleString("ar-SA")}</span></div>`;
}


// ===== أعمال مشكاة الأصلية: فيديوهات قناتنا على يوتيوب =====

// ===== الشعر: مرتب بالأدوار والعهود =====
const SHEER_ERAS = ["الشعر الجاهلي", "صدر الإسلام والأموي", "العصر العباسي", "الأدب الأندلسي", "العصر الحديث", "دواوين ومختارات أخرى"];
function sheerBucket(b) {
  const e = String(b.era || "");
  if (/جاهلي/.test(e)) return "الشعر الجاهلي";
  if (/أندلس/.test(e)) return "الأدب الأندلسي";
  if (/إسلامي|أموي/.test(e)) return "صدر الإسلام والأموي";
  if (/عباسي/.test(e)) return "العصر العباسي";
  if (/حديث|عشرين|الرابع عشر/.test(e)) return "العصر الحديث";
  return "دواوين ومختارات أخرى";
}
async function sheerPage() {
  app.innerHTML = `<div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div>`;
  let data = { books: [] };
  try { data = await api("/library/catalog"); } catch (e) {}
  const books = (data.books || []).filter((b) => /شعر|أدب/.test(b.category || "") || /ديوان|معلقات|مختارات/.test(b.title || ""));
  const byEra = {};
  books.forEach((b) => { const k = sheerBucket(b); (byEra[k] = byEra[k] || []).push(b); });
  const order = SHEER_ERAS.filter((e) => byEra[e]);
  app.innerHTML = `
    ${pgHero("الشعر", "المعلقات والدواوين والمختارات، مرتبة بأدوارها: الجاهلي، ثم صدر الإسلام، فالأموي، فالعباسي، فالأندلسي، ثم الحديث.", "book")}
    <p class="small">${cBook(books.length)} شعريًا وأدبيًا، كلها نصوص كاملة تُقرأ داخل المنصة.</p>
    ${order.map((e) => `
      <div class="section-title"><h2>${esc(e)}</h2><span class="small">${byEra[e].length}</span></div>
      <div class="card">
        <div class="bk-list">
          ${byEra[e].map((b) => `<a class="bk-row" href="#/k/${b.n}">
            <b class="bk-n">${b.n}</b>
            <span class="bk-t"><strong>${esc(b.title)}</strong><small>${esc(b.author || "")}</small></span>
          </a>`).join("")}
        </div>
      </div>`).join("")}
    ${books.length ? "" : `<div class="card"><p class="small">الشعر بيتجهّز، ارجع بعد قليل.</p></div>`}`;
}

async function worksPage() {
  app.innerHTML = `${pgHero("أعمال مشكاة الأصلية", "فيديوهات من إنتاج مشكاة: آيات مصوّرة، وشرح للأطفال، وتلاوات مختارة.", "star")}
    <div class="card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between">
      <span class="small">كل الأعمال على قناة مشكاة في يوتيوب.</span>
      <a class="btn" href="https://www.youtube.com/@mishkatquran.hadith" target="_blank" rel="noopener">قناة مشكاة على يوتيوب</a>
    </div>
    <div id="wkList"><div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div></div>`;
  let data = { items: [] };
  try { data = await (await fetch("/works.json", { cache: "force-cache" })).json(); } catch (e) {}
  const items = data.items || [];
  const list = document.getElementById("wkList");
  if (!items.length) { list.innerHTML = `<div class="card"><p class="small">الأعمال بتتجهّز، ارجع بعد قليل.</p></div>`; return; }
  const groups = [];
  items.forEach((it) => { if (!groups.includes(it.group)) groups.push(it.group); });
  list.innerHTML = `
    <div class="card" id="wkPlayer" hidden style="padding:0;overflow:hidden">
      <div style="position:relative;width:100%;aspect-ratio:9/16;background:#000">
        <iframe id="wkFrame" src="" title="فيديو مشكاة" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
      </div>
      <div style="display:flex;gap:10px;justify-content:space-between;align-items:center;padding:10px">
        <b id="wkTitle" class="small"></b>
        <a class="btn ghost" id="wkOpen" href="#" target="_blank" rel="noopener">شاهد على يوتيوب</a>
      </div>
    </div>
    ${groups.map((g) => `
      <div class="section-title"><h2>${esc(g)}</h2><span class="small">${items.filter((x) => x.group === g).length}</span></div>
      <div class="wk-grid">
        ${items.filter((x) => x.group === g).map((it) => `
          <button class="wk-card" type="button" data-id="${esc(it.id)}" data-title="${esc(it.title)}">
            <span class="wk-thumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(it.id)}/hqdefault.jpg" alt="" /></span>
            <span class="wk-t"><strong>${esc(it.title)}</strong></span>
          </button>`).join("")}
      </div>`).join("")}`;
  const player = document.getElementById("wkPlayer");
  const frame = document.getElementById("wkFrame");
  const ttl = document.getElementById("wkTitle");
  const open = document.getElementById("wkOpen");
  list.addEventListener("click", (ev) => {
    const b = ev.target.closest(".wk-card");
    if (!b) return;
    const id = b.getAttribute("data-id");
    frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&modestbranding=1&playsinline=1&autoplay=1";
    ttl.textContent = b.getAttribute("data-title") || "";
    open.href = "https://youtu.be/" + id;
    player.hidden = false;
    player.scrollIntoView({ block: "start", behavior: "smooth" });
  });
}

async function contactPage() {
  if (!ME) {
    app.innerHTML = '<div class="card"><h2>تواصل مع المعلم</h2><p class="small">سجّل الدخول لتكتب رسالة إلى أ/ حمادة جمعة.</p><a class="btn" href="#/login">تسجيل الدخول</a></div>';
    return;
  }
  const data = await api("/messages");
  const msgs = data.messages || [];
  app.innerHTML = `
    <h1>تواصل مع المعلم</h1>
    <p class="small">اكتب سؤالك أو استفسارك لأ/ حمادة جمعة، والرد هيظهر هنا في المحادثة نفسها.</p>
    <div class="chat" id="chat">
      ${msgs.length ? msgs.map((m) => bubble(m.sender, m.body, m.created_at)).join("") : '<div class="msg bot">لا توجد رسائل بعد. اكتب رسالتك الأولى تحت.</div>'}
    </div>
    <form class="chat-input" id="msgform">
      <textarea id="msgbody" placeholder="اكتب رسالتك للمعلم…"></textarea>
      <button class="btn lime" type="submit">${ico("send")}<span>أرسل</span></button>
    </form>
    <div id="msgerr"></div>`;
  const form = document.getElementById("msgform");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const ta = document.getElementById("msgbody");
    const body = ta.value.trim();
    if (!body) return;
    try {
      await api("/messages", { method: "POST", body: JSON.stringify({ body }) });
      Sound.send();
      await contactPage();
    } catch (e) {
      (document.getElementById("msgerr") || {}).innerHTML = `<div class="err">${esc(e.message)}</div>`;
    }
  });
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

async function inboxPage() {
  if (!ME || ME.role !== "teacher") {
    app.innerHTML = '<div class="card"><h2>الرسائل</h2><p class="small">هذه الصفحة للمعلم.</p><a class="btn" href="#/login">تسجيل الدخول</a></div>';
    return;
  }
  const data = await api("/messages");
  const threads = data.threads || [];
  const unread = threads.reduce((n, t) => n + (t.unread || 0), 0);
  app.innerHTML = `
    <h1>رسائل الطلاب</h1>
    <p class="small">${threads.length} محادثة · ${unread} رسالة غير مقروءة</p>
    <div class="grid">
      ${threads.map((t) => `
        <article class="card">
          <div class="card-head">${ico("user")}<h3 style="margin:0">${esc(t.name)}</h3>${t.unread ? `<span class="pill gold">${t.unread} جديد</span>` : ""}</div>
          <div class="meta">${esc(t.gradeName)}</div>
          <p class="small" style="margin:8px 0 0">${t.lastSender === "teacher" ? "أنت: " : ""}${esc((t.last || "").slice(0, 90))}</p>
          <a class="more" href="#/thread/${t.studentId}">افتح المحادثة ←</a>
        </article>`).join("") || '<p class="small">لا رسائل من الطلاب بعد.</p>'}
    </div>`;
}

async function threadPage(studentId) {
  if (!ME || ME.role !== "teacher") {
    app.innerHTML = '<div class="err">هذه الصفحة للمعلم.</div>';
    return;
  }
  const data = await api("/messages/" + studentId);
  const msgs = data.messages || [];
  app.innerHTML = `
    <div style="margin-bottom:12px"><a class="btn ghost" href="#/inbox">← كل الرسائل</a></div>
    <h1>${esc((data.student && data.student.name) || "طالب")}</h1>
    <p class="small">${esc((data.student && data.student.gradeName) || "")}</p>
    <div class="chat">
      ${msgs.map((m) => bubble(m.sender, m.body, m.created_at)).join("") || '<div class="msg bot">لا رسائل.</div>'}
    </div>
    <form class="chat-input" id="replyform">
      <textarea id="replybody" placeholder="اكتب ردك للطالب…"></textarea>
      <button class="btn lime" type="submit">${ico("send")}<span>أرسل الرد</span></button>
    </form>
    <div id="replyerr"></div>`;
  const form = document.getElementById("replyform");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const ta = document.getElementById("replybody");
    const body = ta.value.trim();
    if (!body) return;
    try {
      await api("/messages", { method: "POST", body: JSON.stringify({ studentId, body }) });
      Sound.send();
      await threadPage(studentId);
    } catch (e) {
      (document.getElementById("replyerr") || {}).innerHTML = `<div class="err">${esc(e.message)}</div>`;
    }
  });
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

async function mePage() {
  if (!ME) {
    app.innerHTML = `<div class="card"><h2>سجّل الدخول أولًا</h2><a class="btn" href="#/login">تسجيل الدخول</a></div>`;
    return;
  }
  if (ME.role === "teacher") return teacherPage();
  const data = await api("/me");
  const attempts = data.attempts || [];
  const avg = attempts.length ? Math.round((attempts.reduce((n, a) => n + a.score / a.total, 0) / attempts.length) * 100) : null;
  app.innerHTML = `
    <h1>أهلًا ${esc(ME.name)}</h1>
    <p class="small">${esc(data.gradeName || "")}</p>
    <div class="stats">
      <div class="stat">${ico("quiz")}<b>${attempts.length}</b>تدريبًا أدّيتَه</div>
      <div class="stat">${ico("chart")}<b>${avg == null ? "—" : avg + "%"}</b>متوسط نتيجتك</div>
    </div>
    <div class="section-title"><h2>نتائجي المحفوظة</h2><a class="small" href="#/quizzes">تدريب جديد ←</a></div>
    ${attempts.length ? `<table>
      <thead><tr><th>التدريب</th><th>النتيجة</th><th>النسبة</th><th>التاريخ</th><th></th></tr></thead>
      <tbody>${attempts.map((a) => `<tr>
        <td>${esc(a.quizTitle)}</td><td>${a.score} من ${a.total}</td>
        <td>${Math.round((a.score / a.total) * 100)}%</td>
        <td>${new Date(a.at).toLocaleString("ar-SA")}</td>
        <td><a href="#/attempt/${a.id}">التفاصيل</a></td></tr>`).join("")}</tbody>
    </table>` : `<p class="small">لم تؤدِّ أي تدريب بعد. ابدأ من صفحة التدريبات.</p>`}
    <p style="margin-top:20px"><button class="btn ghost" id="logout">تسجيل الخروج</button></p>
  `;
  bindLogout();
}

async function attemptPage(id) {
  const data = await api("/attempts/" + id);
  app.innerHTML = `
    <a class="small" href="#/me">← رجوع</a>
    <h1 style="margin-top:10px">${esc(data.attempt.quizTitle)}</h1>
    <p class="small">${data.attempt.score} من ${data.attempt.total} · ${new Date(data.attempt.at).toLocaleString("ar-SA")}</p>
    ${data.detail.map((d) => `
      <div class="question">
        <div class="qtext">${arNum(d.i + 1)}. ${esc(d.q)}</div>
        ${d.options.map((o, oi) => {
          let cls = "opt";
          if (oi === d.correctIndex) cls += " right";
          else if (oi === d.chosen) cls += " wrong";
          return `<div class="${cls}">${esc(o)}</div>`;
        }).join("")}
        <div class="why"><b>التعليل:</b> ${esc(d.why)}</div>
      </div>`).join("")}
  `;
}

async function teacherPage() {
  const data = await api("/teacher/overview");
  app.innerHTML = `
    <h1>لوحة المعلم — أ/ حمادة جمعة</h1>
    <div class="stats">
      <div class="stat">${ico("user")}<b>${data.stats.students}</b>${arCount(data.stats.students,{one:"طالب مسجل",two:"طالبان مسجلان",few:"طلاب مسجلون",many:"طالبًا مسجلًا"}).replace(/^\d+\s/,"")}</div>
      <div class="stat">${ico("quiz")}<b>${data.stats.attempts}</b>${arCount(data.stats.attempts,{one:"محاولة تدريب",two:"محاولتا تدريب",few:"محاولات تدريب",many:"محاولة تدريب"}).replace(/^\d+\s/,"")}</div>
      <div class="stat">${ico("chart")}<b>${data.perQuiz.length}</b>${arCount(data.perQuiz.length,{one:"تدريب محلول",two:"تدريبان محلولان",few:"تدريبات محلولة",many:"تدريبًا محلولًا"}).replace(/^\d+\s/,"")}</div>
    </div>
    <div class="section-title"><h2>الطلاب</h2></div>
    ${data.students.length ? `<table>
      <thead><tr><th>الطالب</th><th>البريد</th><th>الصف</th><th>المحاولات</th><th>المتوسط</th><th>تاريخ التسجيل</th></tr></thead>
      <tbody>${data.students.map((s) => `<tr>
        <td>${esc(s.name)}</td><td>${esc(s.email)}</td><td>${esc(s.gradeName)}</td>
        <td>${s.attempts}</td><td>${s.avg == null ? "—" : s.avg + "%"}</td>
        <td>${new Date(s.createdAt).toLocaleDateString("ar-SA")}</td></tr>`).join("")}</tbody>
    </table>` : `<p class="small">لا طلاب مسجلين بعد.</p>`}
    <div class="section-title"><h2>أحدث النتائج</h2></div>
    ${data.recent.length ? `<table>
      <thead><tr><th>الطالب</th><th>التدريب</th><th>النتيجة</th><th>النسبة</th><th>التاريخ</th><th></th></tr></thead>
      <tbody>${data.recent.map((r) => `<tr>
        <td>${esc(r.student)}</td><td>${esc(r.quizTitle)}</td><td>${r.score} من ${r.total}</td>
        <td>${Math.round((r.score / r.total) * 100)}%</td>
        <td>${new Date(r.at).toLocaleString("ar-SA")}</td>
        <td><a href="#/attempt/${r.id}">تفاصيل</a></td></tr>`).join("")}</tbody>
    </table>` : `<p class="small">لا نتائج بعد.</p>`}
    <div class="section-title"><h2>مستوى التدريبات</h2></div>
    <table><thead><tr><th>التدريب</th><th>عدد المحاولات</th><th>متوسط النتائج</th></tr></thead>
      <tbody>${data.perQuiz.map((p) => `<tr><td>${esc(p.quizTitle)}</td><td>${p.tries}</td><td>${p.avg}%</td></tr>`).join("")}</tbody>
    </table>
    <p style="margin-top:20px"><button class="btn ghost" id="logout">تسجيل الخروج</button></p>
  `;
  bindLogout();
}

function bindLogout() {
  const b = document.getElementById("logout");
  if (b) b.addEventListener("click", async () => {
    await api("/logout", { method: "POST" });
    ME = null;
    location.hash = "#/";
    await boot();
  });
}


function addSpeak(el, text) {
  // زرار "اسمع الرد بصوت الجهاز" اتشال
  return;
  if (!el || el.querySelector(".speak")) return;
  if (!("speechSynthesis" in window)) return;
  const body = text || el.dataset.text || el.textContent || "";
  el.dataset.text = body;
  const b = document.createElement("button");
  b.className = "speak";
  b.type = "button";
  b.title = "اسمع الرد بصوت";
  b.setAttribute("aria-label", "اسمع الرد بصوت");
  b.innerHTML = ICONS.sound;
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    speakText(el.dataset.text, b);
  });
  el.appendChild(b);
}

function voiceOn() {
  try { return localStorage.getItem("mk_voice") === "1"; } catch (e) { return false; }
}

function setVoicePref(on) {
  try { localStorage.setItem("mk_voice", on ? "1" : "0"); } catch (e) {}
}

function cleanForSpeech(t) {
  return String(t || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[*_#>`•·]/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, " ")
    .replace(/[()[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// على الآيفون الصوت محتاج لمسة من المستخدم الأول — بنفتحه وقت الإرسال
function unlockSpeech() {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    synth.speak(u);
  } catch (e) {}
}

function arVoice(synth) {
  const voices = synth.getVoices() || [];
  return voices.find((v) => /^ar[-_]SA/i.test(v.lang || "")) || voices.find((v) => (v.lang || "").toLowerCase().startsWith("ar")) || null;
}

function speakText(text, btn) {
  // صوت الجهاز (speechSynthesis) مرفوض: مفيش قراءة بصوت المتصفح
  return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  if (btn && btn.dataset.on === "1") {
    synth.cancel();
    btn.dataset.on = "0";
    btn.classList.remove("on", "needs-tap");
    return;
  }
  synth.cancel();
  const clean = cleanForSpeech(text);
  if (!clean) return;
  const voice = arVoice(synth);
  const pieces = clean.replace(/([.!؟؛:])\s+/g, "$1|").split("|");
  const chunks = [];
  let buf = "";
  pieces.forEach((piece) => {
    const t = piece.trim();
    if (!t) return;
    if ((buf + " " + t).trim().length > 190) { if (buf) chunks.push(buf.trim()); buf = t; }
    else buf = (buf + " " + t).trim();
  });
  if (buf) chunks.push(buf.trim());
  if (!chunks.length) return;
  if (btn) { btn.dataset.on = "1"; btn.classList.add("on"); }
  const finish = () => { if (btn) { btn.dataset.on = "0"; btn.classList.remove("on", "needs-tap"); } };
  chunks.forEach((chunk, i) => {
    const u = new SpeechSynthesisUtterance(chunk);
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : "ar-SA";
    u.rate = 0.95;
    u.pitch = 1;
    if (i === chunks.length - 1) { u.onend = finish; u.onerror = finish; }
    synth.speak(u);
  });
  // لو المتصفح رفض التشغيل التلقائي (آيفون) نظهر تنبيه للمسة
  setTimeout(() => {
    if (btn && btn.dataset.on === "1" && !synth.speaking && !synth.pending) btn.classList.add("needs-tap");
  }, 900);
}

function aiVoiceOn() {
  // الوضع التلقائي لصوت الجهاز اتشال
  return false;
}
function setAiVoice(on) {
  try { localStorage.setItem("mk_ai_voice", on ? "1" : "0"); } catch (e) {}
}


async function assistant() {
  const hash = location.hash || "";
  const lessonId = (hash.split("?lesson=")[1] || "").split("&")[0].trim();
  const autoListen = /[?&]listen=1/.test(hash);
  const QUICK = ["اشرح لي درس الكسور", "إيه الفرق بين الحال والتمييز؟", "لخص لي قصة يونس", "إزاي أحل معادلة من الدرجة الأولى؟", "امتحنّي في الإعراب"];
  app.innerHTML = `
    <div class="ig-wrap ig-assist">
      <aside class="ig-side">
        <div class="ig-side-head"><b>مساعد مشكاة</b>
          <div class="ig-search"><input id="aiSearch" type="search" placeholder="ابحث في موضوعات المساعد" autocomplete="off" /></div>
          <div class="ig-stories" id="aiStories">
            <a class="ig-story" href="#/assistant"><span class="ig-ring"><span>م</span></span><small>مشكاة</small></a>
            ${QUICK.map((q, i) => `<a class="ig-story" href="#/assistant" data-aiq="${esc(q)}"><span class="ig-ring"><span>${["؟","؟","؟","؟","؟"][i]}</span></span><small>${esc(q.split(" ").slice(0, 2).join(" "))}</small></a>`).join("")}
          </div>
        </div>
        <div class="ig-list">
          <div class="ig-item"><span class="ig-av">م</span><span class="ig-t"><b>مشكاة — المساعد</b><span>متاح الآن · كل المواد</span></span></div>
          ${QUICK.map((q) => `<a class="ig-item" href="#/assistant" data-aiq="${esc(q)}"><span class="ig-av">؟</span><span class="ig-t"><b>${esc(q.split(" ").slice(0, 4).join(" "))}</b><span>سؤال جاهز</span></span></a>`).join("")}
        </div>
      </aside>
      <section class="ig-main">
        <div class="ig-head"><span class="ig-av">م</span><span><b>مشكاة</b><small>مساعد دراسي · يرد بالعربية</small></span></div>
        <div class="chat dm-thread" id="chat">
          <div class="msg bot">أهلًا ${esc(ME && ME.name ? ME.name : "بك")}! أنا مشكاة، معك في كل المواد. اضغط زر الميكروفون واتكلم، أو اكتب سؤالك.</div>
        </div>
        <div id="sttStatus" class="stt-status small" hidden></div>
        <form class="chat-input dm-send" id="aiform">
          <textarea id="q" rows="1" placeholder="اكتب سؤالك…"></textarea>
          <button class="btn ghost mic-btn" id="micBtn" type="button" aria-label="اتكلم بسؤالك" title="اتكلم بسؤالك">
            <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>
          </button>
          <button class="btn lime" type="submit">${ico("send")}<span>أرسل</span></button>
        </form>
        <div id="aierr"></div>
      </section>
    </div>
  `;
  document.querySelectorAll("[data-aiq]").forEach((el) => el.addEventListener("click", function (ev) {
    ev.preventDefault();
    const box = document.getElementById("q");
    if (box) { box.value = el.getAttribute("data-aiq") || ""; box.focus(); }
  }));
  const aiSearch = document.getElementById("aiSearch");
  if (aiSearch) aiSearch.addEventListener("input", function () {
    const t = this.value.trim();
    document.querySelectorAll(".ig-assist .ig-list .ig-item").forEach((el) => { el.style.display = !t || el.textContent.indexOf(t) >= 0 ? "" : "none"; });
  });

  const status = document.getElementById("sttStatus");
  const micBtn = document.getElementById("micBtn");
  const ta = document.getElementById("q");
  const chat = document.getElementById("chat");
  const form = document.getElementById("aiform");

  function say(msg, kind) {
    if (!status) return;
    status.hidden = !msg;
    status.textContent = msg || "";
    status.className = "stt-status small" + (kind ? " " + kind : "");
  }


  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let listening = false;

  function stopListen() {
    listening = false;
    if (micBtn) micBtn.classList.remove("on");
    try { if (rec) rec.stop(); } catch (e) {}
  }

  function startListen() {
    if (!SR) {
      say("المتصفح ده مش بيدعم الإدخال بالصوت. اكتب سؤالك في الخانة وهيتم الإجابة عليه.", "warn");
      if (ta) ta.focus();
      return;
    }
    if (listening) { stopListen(); return; }
    try {
      rec = new SR();
      rec.lang = "ar-SA";
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      listening = true;
      if (micBtn) micBtn.classList.add("on");
      say("جاري الاستماع… اتكلم الآن.", "on");
      rec.onresult = (ev) => {
        let text = "";
        for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
        text = (text || "").trim();
        if (ta) ta.value = text;
        const last = ev.results[ev.results.length - 1];
        if (last && last.isFinal && text) {
          say("تم السماع، بجهّز الإجابة…", "on");
          submitQuestion(text);
        }
      };
      rec.onerror = (ev) => {
        listening = false;
        if (micBtn) micBtn.classList.remove("on");
        const code = ev && ev.error;
        if (code === "not-allowed" || code === "service-not-allowed") say("الميكروفون مقفول. اسمح للمتصفح باستخدام الميكروفون من إعدادات الموقع ثم جرّب تاني، أو اكتب سؤالك.", "warn");
        else if (code === "no-speech") say("ما سمعتش صوت. اضغط الميكروفون واتكلم قريب منه.", "warn");
        else if (code === "audio-capture") say("مفيش ميكروفون متاح على الجهاز. اكتب سؤالك بدل الصوت.", "warn");
        else if (code === "network") say("خدمة الصوت محتاجة إنترنت وهي مش متاحة دلوقتي. اكتب سؤالك.", "warn");
        else say("تعذّر الإدخال بالصوت (" + (code || "خطأ") + "). اكتب سؤالك وهيتم الرد عليه.", "warn");
      };
      rec.onend = () => {
        listening = false;
        if (micBtn) micBtn.classList.remove("on");
      };
      rec.start();
    } catch (e) {
      listening = false;
      if (micBtn) micBtn.classList.remove("on");
      say("تعذّر تشغيل الميكروفون. اكتب سؤالك وهيتم الرد عليه.", "warn");
    }
  }

  if (micBtn) micBtn.addEventListener("click", startListen);

  async function submitQuestion(question) {
    question = (question || "").trim();
    if (!question) return;
    Sound.send();
    chat.insertAdjacentHTML("beforeend", `<div class="msg user">${esc(question)}</div>`);
    if (ta) ta.value = "";
    const pending = document.createElement("div");
    pending.className = "msg bot";
    pending.textContent = "يكتب…";
    chat.appendChild(pending);
    try {
      const res = await api("/ai/chat", { method: "POST", body: JSON.stringify({ question, lessonId: lessonId || null }) });
      pending.textContent = res.answer;
      pending.dataset.text = res.answer;
      const lk = Array.isArray(res.links) ? res.links : [];
      if (lk.length) {
        const box = document.createElement("div");
        box.className = "ai-links";
        box.innerHTML = lk.map((l) => `<a class="ai-link" href="${esc(l.url)}"><b>${esc(l.title)}</b><span>${esc(l.kind)}${l.meta ? " · " + esc(l.meta) : ""}</span></a>`).join("");
        pending.appendChild(box);
      }
      say("");
    } catch (e) {
      pending.textContent = "تعذّر الوصول للمساعد الآن: " + e.message;
    }
    pending.scrollIntoView({ block: "end", behavior: "smooth" });
  }

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    submitQuestion(ta.value);
  });

  if (autoListen) {
    say("اضغط زر الميكروفون واتكلم، أو اسمح للميكروفون لو المتصفح طلب إذن.", "");
    setTimeout(() => { if (ta) ta.focus(); startListen(); }, 350);
  }
}

function loginPage() {
  app.innerHTML = `
    <h1>تسجيل الدخول</h1>
    <form class="box" id="loginform">
      <label>البريد الإلكتروني</label>
      <input type="email" name="email" required autocomplete="email" />
      <label>كلمة المرور</label>
      <input type="password" name="password" required autocomplete="current-password" />
      <div id="lerr"></div>
      <button class="btn" type="submit" style="width:100%;margin:6px 0 2px">دخول</button>
      <p class="small">ليس لديك حساب؟ <a href="#/register">أنشئ حساب طالب</a></p>
    </form>`;
  document.getElementById("loginform").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    try {
      const res = await api("/login", { method: "POST", body: JSON.stringify({ email: f.email.value, password: f.password.value }) });
      ME = res.user;
      await boot();
      location.hash = ME.role === "teacher" ? "#/me" : "#/me";
    } catch (e) {
      (document.getElementById("lerr") || {}).innerHTML = `<div class="err">${esc(e.message)}</div>`;
    }
  });
}

async function registerPage() {
  const cat = await getCatalog();
  app.innerHTML = `
    <h1>حساب طالب جديد</h1>
    <form class="box" id="regform">
      <label>الاسم الكامل</label>
      <input name="name" required />
      <label>البريد الإلكتروني</label>
      <input type="email" name="email" required autocomplete="email" />
      <label>كلمة المرور</label>
      <input type="password" name="password" required minlength="6" autocomplete="new-password" />
      <label>الصف</label>
      <select name="grade" required>
        <option value="">اختر الصف</option>
        ${cat.grades.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}
      </select>
      <div id="rerr"></div>
      <p><button class="btn lime" type="submit">إنشاء الحساب</button></p>
      <p class="small">لديك حساب؟ <a href="#/login">تسجيل الدخول</a></p>
    </form>`;
  document.getElementById("regform").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    try {
      const res = await api("/register", {
        method: "POST",
        body: JSON.stringify({ name: f.name.value, email: f.email.value, password: f.password.value, grade: f.grade.value }),
      });
      ME = res.user;
      await boot();
      location.hash = "#/quizzes";
    } catch (e) {
      (document.getElementById("rerr") || {}).innerHTML = `<div class="err">${esc(e.message)}</div>`;
    }
  });
}


// ---- installable app (PWA) ----
let installPrompt = null;
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

function refreshInstallButton() {
  const b = document.getElementById("installBtn");
  if (!b) return;
  const canInstall = !!installPrompt || (isIOS() && !isStandalone());
  b.hidden = isStandalone() || !canInstall;
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  refreshInstallButton();
});

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  refreshInstallButton();
});

async function handleInstallClick() {
  if (installPrompt) {
    installPrompt.prompt();
    try { await installPrompt.userChoice; } catch (e) {}
    installPrompt = null;
    refreshInstallButton();
    return;
  }
  if (isIOS()) {
    alert("للتثبيت على الآيفون: اضغط زر المشاركة في المتصفح ثم «إضافة إلى الشاشة الرئيسية».");
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js?v=9").catch(() => {});
  });
}

async function boot() {
  try {
    const res = await api("/me");
    ME = res.user;
  } catch (e) {
    ME = null;
  }
  renderNav();
  renderSoundButton();
  refreshInstallButton();
  await route();
  ensureH1();
  syncTitle();
}

document.addEventListener("click", (e) => {
  if (e.target.closest("#menuBtn")) { const d = document.getElementById("drawer"); setDrawer(!!(d && d.hidden)); return; }
  if (e.target.closest("[data-drawer-close]")) { setDrawer(false); return; }
  if (e.target.closest("#installBtn")) { handleInstallClick(); return; }
  const btn = e.target.closest("#soundToggle");
  if (btn) { Sound.toggle(); renderSoundButton(); return; }
  if (e.target.closest("a,button,.opt,.card")) Sound.tap();
}, true);

window.addEventListener("hashchange", () => {
  setDrawer(false);
  renderNav();
  Promise.resolve(route()).then(() => { ensureH1(); syncTitle(); }).catch(() => {});
  updateMini();
});

// تحديث ذاتي: لو نسخة الملفات على السيرفر أحدث، الصفحة تعيد تحميل نفسها
window.addEventListener("pageshow", (e) => { if (e.persisted) checkBuild(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkBuild(); });
setTimeout(checkBuild, 4000);

boot();
