import json
import re

FILES = [
    "/downloads/ulum-nahw-050b34d7.json",
    "/downloads/ulum-sarf-d8788193.json",
    "/downloads/ulum-balagha-190fb9f8.json",
]

p = "public/app.js"
s = open(p, encoding="utf-8").read()

total = 0
for path in FILES:
    d = json.load(open(path, encoding="utf-8"))
    key = d["section"]
    topics = d.get("topics") or []
    clean = []
    for t in topics:
        if not t.get("t") or not t.get("b"):
            continue
        ex = []
        for e in (t.get("ex") or [])[:3]:
            if e.get("t"):
                ex.append({"t": e["t"], "n": e.get("n") or ""})
        item = {"t": t["t"], "b": t["b"], "ex": ex}
        if t.get("src"):
            item["src"] = t["src"]
        clean.append(item)
    if not clean:
        continue
    marker = '  %s: { name:' % key
    start = s.index(marker)
    tstart = s.index("topics: [", start)
    # find the closing "  ] }," after tstart for this section
    end = s.index("\n  ] },", tstart)
    insert = "".join(
        ",\n    " + json.dumps(x, ensure_ascii=False) for x in clean
    )
    s = s[:end] + insert + s[end:]
    total += len(clean)
    print(key, "+", len(clean))

open(p, "w", encoding="utf-8").write(s)
print("total topics added", total)
