// patches/apply-creations.mjs — يضيف صفحة «إبداعاتي» (idempotent، آمن مع if/else)
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const appPath = path.join(root, "public", "app.js");
const htmlPath = path.join(root, "public", "index.html");

let app = fs.readFileSync(appPath, "utf8");
let changed = false;

// 1) رابط القائمة: يُضاف قبل "return items;" في navItems (لا يقطع if/else)
if (!app.includes('"#/creations"')) {
  const navFn = app.indexOf("function navItems()");
  const ret = app.indexOf("  return items;", navFn);
  if (navFn < 0 || ret < 0) throw new Error("navItems return anchor not found");
  app = app.slice(0, ret) + '  items.push(["#/creations", "إبداعاتي", "star"]);\n' + app.slice(ret);
  changed = true;
}

// 2) التوجيه
if (!app.includes('parts[0] === "creations"')) {
  const routeLine = '    if (parts[0] === "content") return ContentEditor.page();\n';
  if (!app.includes(routeLine)) throw new Error("route anchor (content) not found");
  app = app.replace(routeLine, routeLine + '    if (parts[0] === "creations") return Creations.page();\n');
  changed = true;
}

if (changed) fs.writeFileSync(appPath, app);

let html = fs.readFileSync(htmlPath, "utf8");
if (!html.includes("/creations.js")) {
  const m = html.match(/<script src="\/app\.js\?v=(\d+)"><\/script>/);
  if (!m) throw new Error("app.js script tag not found");
  const v = Number(m[1]) + 1;
  html = html.replace(m[0], `<script src="/creations.js?v=1"></script>\n<script src="/app.js?v=${v}"></script>`);
  fs.writeFileSync(htmlPath, html);
  console.log("index.html: added creations.js, app.js -> v" + v);
}

console.log(changed ? "app.js patched (creations)" : "app.js already patched (creations)");
