// patches/apply-content.mjs — يضيف صفحة «إضافة محتوى» للمعلم (idempotent)
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const appPath = path.join(root, "public", "app.js");
const htmlPath = path.join(root, "public", "index.html");

let app = fs.readFileSync(appPath, "utf8");
let changed = false;

if (!app.includes('"#/content"')) {
  const anchor = '  if (ME) items.push(["#/me", ME.role === "teacher" ? "#/me" : "#/me", "chart"]);';
  // نبني على السطر الفعلي للوحة
  const real = app.match(/^.*items\.push\(\["#\/me".*$/m);
  if (!real) throw new Error("nav /me anchor not found");
  app = app.replace(real[0], real[0] + '\n  if (ME && ME.role === "teacher") items.push(["#/content", "إضافة محتوى", "book"]);');
  changed = true;
}

if (!app.includes('parts[0] === "content"')) {
  const routeLine = '    if (parts[0] === "games") return Games.list();\n';
  if (!app.includes(routeLine)) throw new Error("route anchor (games) not found");
  app = app.replace(routeLine, routeLine + '    if (parts[0] === "content") return ContentEditor.page();\n');
  changed = true;
}

if (changed) fs.writeFileSync(appPath, app);

let html = fs.readFileSync(htmlPath, "utf8");
if (!html.includes("/content.js")) {
  const m = html.match(/<script src="\/app\.js\?v=(\d+)"><\/script>/);
  if (!m) throw new Error("app.js script tag not found");
  const v = Number(m[1]) + 1;
  html = html.replace(m[0], `<script src="/content.js?v=1"></script>\n<script src="/app.js?v=${v}"></script>`);
  fs.writeFileSync(htmlPath, html);
  console.log("index.html: added content.js, app.js -> v" + v);
}

console.log(changed ? "app.js patched (content)" : "app.js already patched (content)");
