// patches/apply-ebooks.mjs — يضيف صفحة «كتب خارجية» + مربعها في المكتبة (idempotent)
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const appPath = path.join(root, "public", "app.js");
const htmlPath = path.join(root, "public", "index.html");

let app = fs.readFileSync(appPath, "utf8");
let changed = false;

// التوجيه
if (!app.includes('parts[0] === "ebooks"')) {
  const anchor = '    if (parts[0] === "creations") return Creations.page();\n';
  if (!app.includes(anchor)) throw new Error("route anchor (creations) not found");
  app = app.replace(anchor, anchor + '    if (parts[0] === "ebooks") return EBooks.page();\n');
  changed = true;
}

// مربع في صفحة المكتبة
if (!app.includes('href="#/ebooks"')) {
  const tile = '<a class="sec-tile" href="#/summaries">';
  if (!app.includes(tile)) throw new Error("library tile anchor not found");
  app = app.replace(
    tile,
    '<a class="sec-tile" href="#/ebooks"><span class="sec-icon">${ico("cap")}</span><strong>كتب خارجية</strong><small>نصوص كلاسيكية في الملك العام وروابط رسمية لكتب المناهج</small></a>\n      ' + tile
  );
  changed = true;
}

if (changed) fs.writeFileSync(appPath, app);

let html = fs.readFileSync(htmlPath, "utf8");
if (!html.includes("/ebooks.js")) {
  const m = html.match(/<script src="\/app\.js\?v=(\d+)"><\/script>/);
  if (!m) throw new Error("app.js script tag not found");
  const v = Number(m[1]) + 1;
  html = html.replace(m[0], `<script src="/ebooks.js?v=1"></script>\n<script src="/app.js?v=${v}"></script>`);
  fs.writeFileSync(htmlPath, html);
  console.log("index.html: added ebooks.js, app.js -> v" + v);
}

console.log(changed ? "app.js patched (ebooks)" : "app.js already patched (ebooks)");
