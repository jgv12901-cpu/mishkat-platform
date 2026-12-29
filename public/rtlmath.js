// إصلاح اتجاه المعادلات والأرقام داخل النص العربي: العبارات الحسابية تُعرض من اليسار إلى اليمين
(function () {
  const NUM = "[٠-٩0-9]+(?:[.,][٠-٩0-9]+)?[°٪%]?";
  const RX = new RegExp(NUM + "(?:\\s*[×÷+\\-=<>٪%°]\\s*" + NUM + ")+", "g");
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE", "PRE"]);

  function fixTextNode(node) {
    const text = node.nodeValue;
    if (!text || text.length < 3) return;
    if (!/[٠-٩0-9]/.test(text)) return;
    RX.lastIndex = 0;
    if (!RX.test(text)) return;
    RX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0;
    let m;
    while ((m = RX.exec(text)) !== null) {
      const s = m.index;
      const e = s + m[0].length;
      if (s > last) frag.appendChild(document.createTextNode(text.slice(last, s)));
      const bdi = document.createElement("bdi");
      bdi.setAttribute("dir", "ltr");
      bdi.className = "mk-math";
      bdi.textContent = m[0].trim();
      frag.appendChild(bdi);
      last = e;
    }
    if (last === 0) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }

  function walk(root) {
    if (!root || root.nodeType !== 1) return;
    if (SKIP.has(root.tagName) || root.classList.contains("mk-math")) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || !/[٠-٩0-9]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        let p = n.parentNode;
        while (p && p !== root.parentNode) {
          if (p.nodeType === 1 && (SKIP.has(p.tagName) || p.classList.contains("mk-math"))) return NodeFilter.FILTER_REJECT;
          p = p.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(fixTextNode);
  }

  function fixAll() {
    walk(document.getElementById("app"));
  }

  let t = null;
  function schedule() {
    clearTimeout(t);
    t = setTimeout(fixAll, 60);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const app = document.getElementById("app");
    if (app && "MutationObserver" in window) {
      new MutationObserver(schedule).observe(app, { childList: true, subtree: true, characterData: true });
    }
    schedule();
  });
  window.addEventListener("hashchange", schedule);
  setTimeout(schedule, 400);
  setTimeout(schedule, 1500);
})();
