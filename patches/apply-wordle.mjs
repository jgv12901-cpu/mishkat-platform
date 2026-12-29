// apply-wordle.mjs — يضيف صفحة «كلمة اليوم» إلى app.js ونافذة التنقل وindex.html (idempotent)
import fs from "fs";
import path from "path";

const root = process.cwd();
const appPath = path.join(root, "public", "app.js");
const htmlPath = path.join(root, "public", "index.html");

let app = fs.readFileSync(appPath, "utf8");
let html = fs.readFileSync(htmlPath, "utf8");

// 1) عنصر التنقل
if (!app.includes('["#/wordle"')) {
  app = app.replace(
    '["#/games", "الألعاب", "star"],',
    '["#/games", "الألعاب", "star"],\n    ["#/wordle", "كلمة اليوم", "quiz"],'
  );
  console.log("app.js: nav + wordle");
}

// 2) المسار
if (!app.includes('parts[0] === "wordle"')) {
  app = app.replace(
    'if (parts[0] === "games") return Games.list();',
    'if (parts[0] === "games") return Games.list();\n    if (parts[0] === "wordle") return Wordle.page();'
  );
  console.log("app.js: route + wordle");
}

fs.writeFileSync(appPath, app);

// 3) index.html: تحميل wordle.js + رفع إصدارات
let changed = false;
if (!html.includes("/wordle.js")) {
  const m = html.match(/<script src="\/app\.js\?v=(\d+)"><\/script>/);
  if (m) {
    html = html.replace(m[0], `<script src="/wordle.js?v=1"></script>\n<script src="/app.js?v=${Number(m[1]) + 1}"></script>`);
    changed = true;
    console.log("index.html: added wordle.js, app.js -> v" + (Number(m[1]) + 1));
  }
}
fs.writeFileSync(htmlPath, html);
