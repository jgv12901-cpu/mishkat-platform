# -*- coding: utf-8 -*-
"""Orb lift: detect real fixed bottom bars instead of body classes."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()

start = o.index('    function lift() {')
end = o.index('    window.addEventListener("scroll", lift, { passive: true });')
new = '''    function lift() {
      var extra = 0;
      var sels = [".sticky-cta", ".audio-bubble.on", ".mini-watch", ".adhan-bubble", ".pr-bar", ".q-bar"];
      for (var i = 0; i < sels.length; i++) {
        var el = document.querySelector(sels[i]);
        if (!el) continue;
        var r = el.getBoundingClientRect();
        var cs = window.getComputedStyle(el);
        if (r.height > 8 && r.top < window.innerHeight && cs.display !== "none" && cs.visibility !== "hidden") {
          extra = Math.max(extra, Math.round(window.innerHeight - r.top) + 8);
        }
      }
      a.style.setProperty("--orb-lift", extra + "px");
    }
    lift();
    setInterval(lift, 700);
    window.addEventListener("scroll", lift, { passive: true });
    window.addEventListener("resize", lift);
'''
o = o[:start] + new + o[end:]
open(p, 'w', encoding='utf-8').write(o)
print('lift rewritten')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=5', 'assistant-orb.js?v=6')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
