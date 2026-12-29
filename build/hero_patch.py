# -*- coding: utf-8 -*-
import io, re

# ---------- الخادم: تسميات عسكرية حديثة ----------
p = "src/extras/zfortress.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace('guard: { name: "حارس"', 'guard: { name: "جندي"')
s = s.replace('archer: { name: "رامي"', 'archer: { name: "قناص"')
s = s.replace('knight: { name: "فارس"', 'knight: { name: "مدرعة"')
s = s.replace('giant: { name: "عملاق"', 'giant: { name: "مروحية"')
s = s.replace('keep: { name: "القلعة"', 'keep: { name: "القيادة"')
s = s.replace('light: { name: "منجم النور"', 'light: { name: "محطة الوقود"')
s = s.replace('iron: { name: "منجم الحديد"', 'iron: { name: "مصنع العتاد"')
s = s.replace('barracks: { name: "الثكنة"', 'barracks: { name: "المهبط"')
s = s.replace('tower: { name: "البرج"', 'tower: { name: "الدفاع الجوي"')
s = s.replace('wall: { name: "السور"', 'wall: { name: "الحاجز"')
s = s.replace('return { seed, name: "قلعة " + seed', 'return { seed, name: "قاعدة " + seed')
s = s.replace('// ===== قلعة المعرفة: لعبة استراتيجية أصلية داخل المنصة =====',
              '// ===== قاعدة مشكاة: لعبة استراتيجية عسكرية أصلية داخل المنصة =====')
io.open(p, "w", encoding="utf-8").write(s)

# ---------- العميل: نفس التسميات + البطل ----------
p = "public/fortress.js"
s = io.open(p, encoding="utf-8").read()

old = '''      var blds = e.buildings.map(function (x, i) {'''
new = '''      var hero = { x: 0.5, y: 0.88, hp: 260 + 90 * (ST.buildings.keep || 1), max: 260 + 90 * (ST.buildings.keep || 1), dmg: 30 + 8 * (ST.buildings.keep || 1), tx: 0.5, ty: 0.88, alive: true };
      var blds = e.buildings.map(function (x, i) {'''
assert old in s
s = s.replace(old, new, 1)

old2 = '''        units.forEach(function (u) {
          if (u.hp <= 0) return;'''
new2 = '''        if (hero.alive) {
          var hx = hero.x * 720, hy = hero.y * 900;
          cx.fillStyle = "rgba(201,162,39,.25)";
          cx.beginPath(); cx.arc(hx, hy, 30, 0, Math.PI * 2); cx.fill();
          cx.fillStyle = "#C9A227";
          cx.beginPath(); cx.arc(hx, hy, 17, 0, Math.PI * 2); cx.fill();
          cx.strokeStyle = "#FBF3DF"; cx.lineWidth = 3; cx.stroke();
          cx.fillStyle = "rgba(0,0,0,.5)"; cx.fillRect(hx - 22, hy - 32, 44 * (hero.hp / hero.max), 5);
        }
        units.forEach(function (u) {
          if (u.hp <= 0) return;'''
assert old2 in s
s = s.replace(old2, new2, 1)

old3 = '''        blds.forEach(function (b) {
          if (!b.tower || b.hp <= 0) return;'''
new3 = '''        if (hero.alive) {
          var hd = Math.hypot(hero.tx - hero.x, hero.ty - hero.y);
          if (hd > 0.03) {
            var hs = 0.26 * dt;
            hero.x += (hero.tx - hero.x) / hd * Math.min(hs, hd);
            hero.y += (hero.ty - hero.y) / hd * Math.min(hs, hd);
          }
          var ht = null, hb = 0.14;
          blds.forEach(function (b) { if (b.hp > 0) { var d = Math.hypot(b.x - hero.x, b.y - hero.y); if (d < hb) { hb = d; ht = b; } } });
          if (ht) { var hdm = hero.dmg * dt * 8; ht.hp = Math.max(0, ht.hp - hdm); destroyedHp += hdm; }
          if (hero.hp <= 0) hero.alive = false;
        }
        blds.forEach(function (b) {
          if (!b.tower || b.hp <= 0) return;'''
assert old3 in s
s = s.replace(old3, new3, 1)

old4 = '''          if (t && bd < 0.45) t.hp = Math.max(0, t.hp - 9 * dt * 6);'''
new4 = '''          if (t && bd < 0.45) t.hp = Math.max(0, t.hp - 9 * dt * 6);
          if (hero.alive && Math.hypot(hero.x - b.x, hero.y - b.y) < 0.4) hero.hp = Math.max(0, hero.hp - 14 * dt * 6);'''
assert old4 in s
s = s.replace(old4, new4, 1)

old5 = '''      draw(); requestAnimationFrame(tick);'''
new5 = '''      function toNorm(ev) {
        var r = cv.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width;
        var py = (ev.clientY - r.top) / r.height;
        hero.tx = Math.min(0.95, Math.max(0.05, px));
        hero.ty = Math.min(0.95, Math.max(0.05, py));
      }
      var dragging = false;
      cv.addEventListener("pointerdown", function (ev) { dragging = true; toNorm(ev); ev.preventDefault(); });
      cv.addEventListener("pointermove", function (ev) { if (dragging) { toNorm(ev); ev.preventDefault(); } });
      cv.addEventListener("pointerup", function () { dragging = false; });
      cv.addEventListener("pointercancel", function () { dragging = false; });

      draw(); requestAnimationFrame(tick);'''
assert old5 in s
s = s.replace(old5, new5, 1)

s = s.replace('<p class="small" id="ftMsg">جارٍ الهجوم…</p>',
              '<p class="small" id="ftMsg">حرّك القائد بإصبعك على الساحة، والجيش يقاتل معك.</p>')

hero_card = """      + '<div class="ft-card"><div class="ft-card-h">القائد</div>'
      + '<div class="ft-bld"><div class="ft-bld-t"><b>قائد الميدان</b><small>صحة ' + (260 + 90 * (ST.buildings.keep || 1)) + ' · قوة ' + (30 + 8 * (ST.buildings.keep || 1)) + ' · تتحكم فيه بإصبعك في المعركة</small></div><span class="ft-have">⭐</span></div></div>'
"""
old7 = """    box.innerHTML = '<div class="ft-card"><div class="ft-card-h">المباني</div>' + rows + '</div>'
"""
new7 = hero_card + old7
assert old7 in s
s = s.replace(old7, new7, 1)

# تسميات الموارد والواجهة
s = s.replace('☀ <b>', '⛽ <b>').replace('⛏ <b>', '📦 <b>')
s = s.replace('if (c.light) p.push("☀ " + c.light);', 'if (c.light) p.push("⛽ " + c.light);')
s = s.replace('if (c.iron) p.push("⛏ " + c.iron);', 'if (c.iron) p.push("📦 " + c.iron);')
s = s.replace('غنيمة ☀ ', 'غنيمة ⛽ ').replace(' ⛏ \'', ' 📦 \'')
s = s.replace('🏰', '🛰️')
s = s.replace('قلعة المعرفة', 'قاعدة مشكاة')
s = s.replace('ابنِ قريتك، جهّز جيشك، وهاجم قلاع المنافسين. كل انتصار يرفع كأسك.',
              'ابنِ قاعدتك، جهّز وحداتك، وهاجم قواعد المنافسين. كل انتصار يرفع كأسك.')
s = s.replace('القرية', 'القاعدة')
s = s.replace('هجوم', 'هجوم').replace('اختر خصمًا قريبًا من كأسك، وأرسل جيشك. الهدف تدمير نصف المباني على الأقل.',
              'اختر خصمًا قريبًا من كأسك، وأرسل وحداتك. الهدف تدمير نصف المباني على الأقل.')
s = s.replace('جيش القلعة', 'قوة القاعدة')
s = s.replace('سعة الجيش الحالية', 'سعة القوة الحالية')
s = s.replace('الجيش', 'القوة')
s = s.replace('رجوع إلى القرية', 'رجوع إلى القاعدة')
s = s.replace('قلعة مستوى ', 'قاعدة مستوى ')
io.open(p, "w", encoding="utf-8").write(s)
print("ok")
