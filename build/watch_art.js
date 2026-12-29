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
