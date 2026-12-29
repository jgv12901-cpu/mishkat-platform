// قاعدة مشكاة — لعبة استراتيجية أصلية بهوية مشكاة
(function () {
  var API = "/api/game";
  var ST = null, UNITS = null, BUILD = null;
  var app = function () { return document.getElementById("app"); };
  var h = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function req(path, opts) {
    return fetch(API + path, Object.assign({ headers: { "content-type": "application/json" } }, opts || {}))
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
  }

  function bar() {
    return '<div class="ft-bar">'
      + '<span class="ft-res">⛽ <b>' + (ST.light | 0) + '</b></span>'
      + '<span class="ft-res">📦 <b>' + (ST.iron | 0) + '</b></span>'
      + '<span class="ft-res">🏆 <b>' + (ST.trophies | 0) + '</b></span>'
      + '</div>';
  }

  function costText(c) {
    var p = [];
    if (c.light) p.push("⛽ " + c.light);
    if (c.iron) p.push("📦 " + c.iron);
    return p.join(" · ");
  }

  function village() {
    var order = ["keep", "light", "iron", "barracks", "tower", "wall"];
    var rows = order.map(function (k) {
      var lvl = ST.buildings[k] || 0;
      var b = BUILD[k];
      var cost = null;
      if (lvl < b.maxLevel) {
        var f = Math.pow(1.55, lvl);
        cost = { light: Math.round((b.base.light || 0) * f), iron: Math.round((b.base.iron || 0) * f) };
      }
      var can = cost && ST.light >= cost.light && ST.iron >= cost.iron;
      return '<div class="ft-bld">'
        + '<div class="ft-bld-t"><b>' + h(b.name) + '</b><small>المستوى ' + lvl + ' من ' + b.maxLevel + '</small></div>'
        + (cost
          ? '<button class="ft-btn ' + (can ? "" : "off") + '" data-up="' + k + '">ترقية · ' + costText(cost) + '</button>'
          : '<span class="ft-max">أقصى مستوى</span>')
        + '</div>';
    }).join("");

    var units = Object.keys(UNITS).map(function (k) {
      var u = UNITS[k];
      return '<div class="ft-unit">'
        + '<div class="ft-bld-t"><b>' + h(u.name) + '</b><small>قوة ' + u.dmg + ' · صحة ' + u.hp + ' · ' + costText(u.cost) + '</small></div>'
        + '<div class="ft-unit-r"><span class="ft-have">' + (ST.army[k] | 0) + '</span>'
        + '<button class="ft-btn" data-train="' + k + '">درّب</button></div>'
        + '</div>';
    }).join("");

    app().innerHTML = ''
      + '<section class="pg-hero"><div class="pg-hero-mark">🛰️</div><div class="pg-hero-t"><h1>قاعدة مشكاة</h1>'
      + '<p>ابنِ قاعدتك، جهّز وحداتك، وهاجم قواعد المنافسين. كل انتصار يرفع كأسك.</p></div></section>'
      + bar()
      + '<div class="ft-tabs"><button class="on" data-tab="village">القاعدة</button><button data-tab="army">القوة</button>'
      + '<button data-tab="attack">الهجوم</button><button data-tab="top">المتصدرون</button></div>'
      + '<div id="ftBody"></div>';

    paintVillage(rows, units);
    bindTabs();
  }

  function paintVillage(rows, units) {
    var box = document.getElementById("ftBody");
    if (!box) return;
    var heroCard = '<div class="ft-card"><div class="ft-card-h">القائد</div>'
      + '<div class="ft-bld"><div class="ft-bld-t"><b>قائد الميدان</b><small>صحة ' + (260 + 90 * (ST.buildings.keep || 1)) + ' · قوة ' + (30 + 8 * (ST.buildings.keep || 1)) + ' · تتحكم فيه بإصبعك في المعركة</small></div><span class="ft-have">⭐</span></div></div>';
    box.innerHTML = heroCard
      + '<div class="ft-card"><div class="ft-card-h">المباني</div>' + rows + '</div>'
      + '<div class="ft-card"><div class="ft-card-h">الثكنة</div>' + units
      + '<p class="small">سعة القوة الحالية: ' + armySpace() + ' مساحة.</p></div>';
  }

  function armySpace() { return 6 * (ST.buildings.barracks || 1) + 4; }

  function armyUsed() {
    var used = 0;
    Object.keys(ST.army).forEach(function (k) { if (UNITS[k]) used += (ST.army[k] | 0) * UNITS[k].space; });
    return used;
  }

  function army() {
    var units = Object.keys(UNITS).map(function (k) {
      var u = UNITS[k];
      return '<div class="ft-unit"><div class="ft-bld-t"><b>' + h(u.name) + '</b><small>' + h("مساحة " + u.space + " · " + costText(u.cost)) + '</small></div>'
        + '<div class="ft-unit-r"><span class="ft-have">' + (ST.army[k] | 0) + '</span>'
        + '<button class="ft-btn" data-train="' + k + '">درّب</button></div></div>';
    }).join("");
    app().innerHTML = ''
      + '<section class="pg-hero"><div class="pg-hero-mark">🛡️</div><div class="pg-hero-t"><h1>قوة القاعدة</h1>'
      + '<p>جهّز وحداتك قبل الهجوم. كل وحدة تشغل مساحة من الثكنة.</p></div></section>'
      + bar()
      + '<div class="ft-tabs"><button data-tab="village">القاعدة</button><button class="on" data-tab="army">القوة</button>'
      + '<button data-tab="attack">الهجوم</button><button data-tab="top">المتصدرون</button></div>'
      + '<div class="ft-card"><div class="ft-card-h">الوحدات · مستخدم ' + armyUsed() + ' من ' + armySpace() + '</div>' + units + '</div>';
    bindTabs();
  }

  function attack() {
    var seed = Math.max(1, (ST.trophies | 0) * 7 + 11);
    app().innerHTML = ''
      + '<section class="pg-hero"><div class="pg-hero-mark">⚔️</div><div class="pg-hero-t"><h1>هجوم</h1>'
      + '<p>اختر خصمًا قريبًا من كأسك، وأرسل وحداتك. الهدف تدمير نصف المباني على الأقل.</p></div></section>'
      + bar()
      + '<div class="ft-tabs"><button data-tab="village">القاعدة</button><button data-tab="army">القوة</button>'
      + '<button class="on" data-tab="attack">الهجوم</button><button data-tab="top">المتصدرون</button></div>'
      + '<div class="ft-card"><div class="ft-card-h">جيشك: ' + armyUsed() + ' من ' + armySpace() + '</div>'
      + '<p class="small" id="ftNote">' + (armyUsed() ? 'اختر خصمًا ثم اضغط هاجم.' : 'جيشك فارغ الآن. درّب وحدات من تبويب القوة قبل الهجوم.') + '</p></div>'
      + '<div class="ft-card"><div class="ft-card-h">اختر خصمًا</div>'
      + '<div id="ftEnemies"><p class="small">جارٍ البحث عن خصوم…</p></div></div>';
    bindTabs();
    var box = document.getElementById("ftEnemies");
    var list = [];
    for (var i = 0; i < 3; i++) list.push(seed + i * 13);
    Promise.all(list.map(function (s) { return req("/enemy?seed=" + s); })).then(function (res) {
      box.innerHTML = res.map(function (r, i) {
        var e = r.j.enemy;
        return '<div class="ft-bld"><div class="ft-bld-t"><b>' + h(e.name) + '</b><small>'
          + e.buildings.length + ' مبانٍ · ' + e.trophies + ' كأس</small></div>'
          + '<button class="ft-btn" data-fight="' + e.seed + '">هاجم</button></div>';
      }).join("");
      Array.prototype.forEach.call(box.querySelectorAll("[data-fight]"), function (b) {
        b.addEventListener("click", function () { fight(Number(b.getAttribute("data-fight"))); });
      });
    }).catch(function () { box.innerHTML = '<p class="small">تعذّر جلب الخصوم.</p>'; });
  }

  function top() {
    app().innerHTML = '<section class="pg-hero"><div class="pg-hero-mark">🏆</div><div class="pg-hero-t"><h1>المتصدرون</h1>'
      + '<p>أقوى القلاع في المنصة حسب الكؤوس.</p></div></section>'
      + bar()
      + '<div class="ft-tabs"><button data-tab="village">القاعدة</button><button data-tab="army">القوة</button>'
      + '<button data-tab="attack">الهجوم</button><button class="on" data-tab="top">المتصدرون</button></div>'
      + '<div class="ft-card" id="ftTop"><p class="small">جارٍ التحميل…</p></div>';
    bindTabs();
    req("/top").then(function (r) {
      var list = (r.j.top || []);
      var box = document.getElementById("ftTop");
      if (!box) return;
      box.innerHTML = list.length ? list.map(function (x, i) {
        return '<div class="ft-bld"><div class="ft-bld-t"><b>' + (i + 1) + '. ' + h(x.name) + '</b><small>قاعدة مستوى ' + x.keep + ' · ' + x.wins + ' انتصار</small></div>'
          + '<span class="ft-have">' + x.trophies + ' 🏆</span></div>';
      }).join("") : '<p class="small">لا يوجد لاعبون بعد.</p>';
    }).catch(function () {});
  }

  function note(msg) {
    var el = document.getElementById("ftNote");
    if (!el) {
      el = document.createElement("p");
      el.id = "ftNote"; el.className = "small";
      var card = document.querySelector(".ft-card");
      if (card) card.appendChild(el); else return;
    }
    el.textContent = msg;
  }

  function bindTabs() {
    Array.prototype.forEach.call(document.querySelectorAll(".ft-tabs button"), function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-tab");
        if (t === "village") village(); else if (t === "army") army(); else if (t === "attack") attack(); else top();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-up]"), function (b) {
      b.addEventListener("click", function () {
        b.disabled = true;
        req("/build", { method: "POST", body: JSON.stringify({ kind: b.getAttribute("data-up") }) }).then(function (r) {
          if (r.ok) { ST = r.j.state; village(); }
          else { b.disabled = false; note(r.j.error || "تعذّرت الترقية"); }
        });
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-train]"), function (b) {
      b.addEventListener("click", function () {
        req("/train", { method: "POST", body: JSON.stringify({ kind: b.getAttribute("data-train"), count: 1 }) }).then(function (r) {
          if (r.ok) { ST = r.j.state; army(); } else note(r.j.error || "تعذّر التدريب");
        });
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-fight]"), function (b) {
      b.addEventListener("click", function () { fight(Number(b.getAttribute("data-fight"))); });
    });
  }

  function fight(seed) {
    req("/enemy?seed=" + seed).then(function (r) {
      var e = r.j.enemy;
      var totalHp = e.buildings.reduce(function (n, x) { return n + x.hp; }, 0);
      var units = [];
      Object.keys(ST.army).forEach(function (k) {
        for (var i = 0; i < (ST.army[k] | 0); i++) {
          var u = UNITS[k];
          units.push({ kind: k, hp: u.hp, max: u.hp, dmg: u.dmg, sp: u.speed, x: 0.5 + (Math.random() - 0.5) * 0.25, y: 0.95 });
        }
      });
      if (!units.length) {
        note("جيشك فارغ الآن. درّب وحدات من تبويب القوة قبل الهجوم.");
        return;
      }
      var hero = { x: 0.5, y: 0.88, hp: 260 + 90 * (ST.buildings.keep || 1), max: 260 + 90 * (ST.buildings.keep || 1), dmg: 30 + 8 * (ST.buildings.keep || 1), tx: 0.5, ty: 0.88, alive: true };
      var blds = e.buildings.map(function (x, i) {
        return { hp: x.hp, max: x.hp, x: 0.15 + (i % 3) * 0.35, y: 0.15 + Math.floor(i / 3) * 0.2, tower: x.kind === "tower" };
      });

      app().innerHTML = '<section class="ft-battle"><canvas id="ftCv" width="720" height="900"></canvas>'
        + '<div class="ft-hud"><span id="ftPct">٠٪</span><span id="ftTime">٤٥</span></div></div>'
        + '<p class="small" id="ftMsg">حرّك القائد بإصبعك على الساحة، والقوة يقاتل معك.</p>';

      var cv = document.getElementById("ftCv");
      var cx = cv.getContext("2d");
      var t0 = Date.now(), last = t0, ended = false;
      var destroyedHp = 0;

      function draw() {
        cx.fillStyle = "#141210"; cx.fillRect(0, 0, 720, 900);
        // شبكة
        cx.strokeStyle = "rgba(201,162,39,.12)";
        for (var g = 0; g < 10; g++) { cx.beginPath(); cx.moveTo(0, g * 90); cx.lineTo(720, g * 90); cx.stroke(); }
        blds.forEach(function (b) {
          if (b.hp <= 0) return;
          var x = b.x * 720 - 46, y = b.y * 900 - 40;
          cx.fillStyle = b.tower ? "#5b3d16" : "#3a2c14";
          cx.strokeStyle = "#C9A227"; cx.lineWidth = 3;
          cx.beginPath(); cx.roundRect(x, y, 92, 80, 12); cx.fill(); cx.stroke();
          cx.fillStyle = "rgba(255,255,255,.15)"; cx.fillRect(x + 8, y + 64, 76 * (b.hp / b.max), 8);
        });
        if (hero.alive) {
          var hx = hero.x * 720, hy = hero.y * 900;
          cx.fillStyle = "rgba(201,162,39,.25)";
          cx.beginPath(); cx.arc(hx, hy, 30, 0, Math.PI * 2); cx.fill();
          cx.fillStyle = "#C9A227";
          cx.beginPath(); cx.arc(hx, hy, 17, 0, Math.PI * 2); cx.fill();
          cx.strokeStyle = "#FBF3DF"; cx.lineWidth = 3; cx.stroke();
          cx.fillStyle = "rgba(0,0,0,.5)"; cx.fillRect(hx - 22, hy - 32, 44 * (hero.hp / hero.max), 5);
        }
        units.forEach(function (u) {
          if (u.hp <= 0) return;
          cx.fillStyle = u.kind === "giant" ? "#e0b84a" : u.kind === "knight" ? "#f3e3b4" : u.kind === "archer" ? "#9fd3a1" : "#cfcfcf";
          cx.beginPath(); cx.arc(u.x * 720, u.y * 900, u.kind === "giant" ? 16 : 11, 0, Math.PI * 2); cx.fill();
          cx.fillStyle = "rgba(0,0,0,.45)"; cx.fillRect(u.x * 720 - 14, u.y * 900 - 22, 28 * (u.hp / u.max), 4);
        });
      }

      function tick() {
        if (ended) return;
        var now = Date.now();
        var dt = Math.min(0.2, (now - last) / 1000); last = now;
        var left = 45 - Math.floor((now - t0) / 1000);
        var pctEl = document.getElementById("ftPct"), timeEl = document.getElementById("ftTime");
        if (timeEl) timeEl.textContent = String(Math.max(0, left));

        units.forEach(function (u) {
          if (u.hp <= 0) return;
          var target = null, best = 9;
          blds.forEach(function (b) { if (b.hp > 0) { var d = Math.hypot(b.x - u.x, b.y - u.y); if (d < best) { best = d; target = b; } } });
          if (!target) return;
          if (best > 0.12) {
            var step = u.sp * dt * 0.12;
            u.x += (target.x - u.x) / best * step;
            u.y += (target.y - u.y) / best * step;
          } else {
            var dmg = u.dmg * dt * 6;
            target.hp = Math.max(0, target.hp - dmg);
            destroyedHp += Math.min(dmg, target.hp + dmg);
          }
        });
        if (hero.alive) {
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
          if (!b.tower || b.hp <= 0) return;
          var t = null, bd = 9;
          units.forEach(function (u) { if (u.hp > 0) { var d = Math.hypot(u.x - b.x, u.y - b.y); if (d < bd) { bd = d; t = u; } } });
          if (t && bd < 0.45) t.hp = Math.max(0, t.hp - 9 * dt * 6);
          if (hero.alive && Math.hypot(hero.x - b.x, hero.y - b.y) < 0.4) hero.hp = Math.max(0, hero.hp - 14 * dt * 6);
        });

        var destroyed = blds.reduce(function (n, b) { return n + (b.max - b.hp); }, 0) / totalHp * 100;
        if (pctEl) pctEl.textContent = Math.round(destroyed) + "٪";
        draw();

        var alive = units.some(function (u) { return u.hp > 0; });
        var anyBld = blds.some(function (b) { return b.hp > 0; });
        if (!alive || !anyBld || left <= 0) { ended = true; finish(Math.round(destroyed), seed); return; }
        requestAnimationFrame(tick);
      }
      function toNorm(ev) {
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

      draw(); requestAnimationFrame(tick);
    });
  }

  function finish(pct, seed) {
    req("/battle", { method: "POST", body: JSON.stringify({ seed: seed, destroyed: pct }) }).then(function (r) {
      if (!r.ok) { var m = document.getElementById("ftMsg"); if (m) m.textContent = r.j.error || "تعذّر إنهاء المعركة"; return; }
      ST = r.j.state;
      var msg = document.getElementById("ftMsg");
      if (msg) {
        msg.innerHTML = '<b>' + (r.j.won ? "انتصار" : "خسارة") + '</b> · تدمير ' + pct + '٪ · '
          + (r.j.stars ? "نجوم: " + r.j.stars + ' · ' : '')
          + 'غنيمة ⛽ ' + r.j.loot.light + ' 📦 ' + r.j.loot.iron + ' · '
          + (r.j.trophies >= 0 ? '+' : '') + r.j.trophies + ' كأس<br>'
          + '<button class="ft-btn" id="ftBack">رجوع إلى القاعدة</button>';
        var b = document.getElementById("ftBack");
        if (b) b.addEventListener("click", village);
      }
    });
  }

  function page() {
    app().innerHTML = '<div class="card"><p class="small">جارٍ تحميل القلعة…</p></div>';
    req("/state").then(function (r) {
      if (!r.ok) {
        app().innerHTML = '<div class="card"><h2>قاعدة مشكاة</h2><p class="small">تحتاج تسجيل الدخول لتلعب وتُحفظ قلعتك.</p>'
          + '<a class="btn" href="#/login">تسجيل الدخول</a></div>';
        return;
      }
      ST = r.j.state; UNITS = r.j.units; BUILD = r.j.buildings;
      village();
    }).catch(function () {
      app().innerHTML = '<div class="card"><p class="small">تعذّر تحميل اللعبة. جرّب تحديث الصفحة.</p></div>';
    });
  }

  window.MK_ROUTES = window.MK_ROUTES || {};
  window.MK_ROUTES.fortress = page;
})();
