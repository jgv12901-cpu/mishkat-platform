// apply-memory.mjs — لعبة الذاكرة: مسار + كارت في صفحة الألعاب + تحميل السكربت
import fs from "fs";
import path from "path";
const root = process.cwd();
const appPath = path.join(root, "public", "app.js");
const gamesPath = path.join(root, "public", "games.js");
const htmlPath = path.join(root, "public", "index.html");

let app = fs.readFileSync(appPath, "utf8");
if (!app.includes('parts[0] === "memory"')) {
  app = app.replace(
    'if (parts[0] === "wordle") return Wordle.page();',
    'if (parts[0] === "wordle") return Wordle.page();\n    if (parts[0] === "memory") return Memory.page();'
  );
  fs.writeFileSync(appPath, app);
  console.log("app.js: route memory");
}

let g = fs.readFileSync(gamesPath, "utf8");
if (!g.includes('#/memory')) {
  const card = '<article class="card" style="border:1px solid rgba(201,162,39,.45)">'
    + '<div class="card-head"><span class="pill">لعبة ذاكرة · رموز</span></div>'
    + '<h3 style="margin:8px 0">لعبة الذاكرة</h3>'
    + '<p class="small" style="margin:0 0 10px">اقلب البطاقات ووصل كل رمز بمثيله — ٦ أزواج من رموز المواد، بمحاولات ووقت.</p>'
    + '<div class="small" style="margin-bottom:10px">٦ أزواج · ١٢ بطاقة · بدون وقت محدد</div>'
    + '<a class="btn lime" href="#/memory">العب الآن</a>'
    + '</article>\n        ' + '${cards}</div>';
  g = g.replace('${cards}</div>', card);
  fs.writeFileSync(gamesPath, g);
  console.log("games.js: memory card");
}

let h = fs.readFileSync(htmlPath, "utf8");
if (!h.includes("/memory.js")) {
  const m = h.match(/<script src="\/app\.js\?v=(\d+)"><\/script>/);
  if (m) {
    h = h.replace(m[0], `<script src="/memory.js?v=1"></script>\n<script src="/app.js?v=${Number(m[1]) + 1}"></script>`);
    fs.writeFileSync(htmlPath, h);
    console.log("index.html: memory.js + app.js v" + (Number(m[1]) + 1));
  }
}
