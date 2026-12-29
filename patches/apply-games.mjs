// patches/apply-games.mjs — يضيف قسم الألعاب إلى app.js وindex.html (idempotent)
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const appPath = path.join(root, "public", "app.js");
const htmlPath = path.join(root, "public", "index.html");

let app = fs.readFileSync(appPath, "utf8");
let changed = false;

// 1) رابط في القائمة
if (!app.includes('"#/games"')) {
  const navLine = '    ["#/qudurat", "القدرات", "star"],\n';
  if (!app.includes(navLine)) throw new Error("nav anchor not found");
  app = app.replace(navLine, navLine + '    ["#/games", "الألعاب", "star"],\n');
  changed = true;
}

// 2) التوجيه
if (!app.includes('parts[0] === "games"')) {
  const routeLine = '    if (parts[0] === "qudurat") return quduratPage();\n';
  if (!app.includes(routeLine)) throw new Error("route anchor not found");
  app = app.replace(
    routeLine,
    routeLine + '    if (parts[0] === "games") return Games.list();\n    if (parts[0] === "game") return Games.play(parts[1]);\n'
  );
  changed = true;
}

if (changed) fs.writeFileSync(appPath, app);

// 3) تحميل games.js في index.html + رفع إصدار app.js
let html = fs.readFileSync(htmlPath, "utf8");
if (!html.includes("/games.js")) {
  const m = html.match(/<script src="\/app\.js\?v=(\d+)"><\/script>/);
  if (!m) throw new Error("app.js script tag not found");
  const v = Number(m[1]) + 1;
  html = html.replace(m[0], `<script src="/games.js?v=1"></script>\n<script src="/app.js?v=${v}"></script>`);
  html = html.replace(/\/style\.css\?v=\d+/, `/style.css?v=${v}`);
  fs.writeFileSync(htmlPath, html);
  console.log("index.html: added games.js, bumped to v" + v);
}

console.log(changed ? "app.js patched" : "app.js already patched");
