import json
import sys

FILES = sys.argv[1:]
p = "public/app.js"
s = open(p, encoding="utf-8").read()

for path in FILES:
    d = json.load(open(path, encoding="utf-8"))
    key = d["section"]
    key = {"tajweed": "tajwid"}.get(key, key)
    new_topics = []
    for t in (d.get("topics") or []):
        if not t.get("t") or not t.get("b"):
            continue
        ex = [{"t": e["t"], "n": e.get("n") or ""} for e in (t.get("ex") or [])[:3] if e.get("t")]
        item = {"t": t["t"], "b": t["b"], "ex": ex}
        if t.get("src"):
            item["src"] = t["src"]
        new_topics.append(item)
    if not new_topics:
        print(key, "no topics, skipped")
        continue
    marker = '  %s: { name:' % key
    start = s.index(marker)
    tstart = s.index("topics: [", start)
    import re as _re
    m_end = _re.search(r"\n  \] \},?", s[tstart:])
    end = tstart + m_end.start()
    block = s[tstart:end]
    existing_titles = set()
    import re
    for m in re.finditer(r'\{"t": "([^"]+)"', block):
        existing_titles.add(m.group(1))
    to_add = [x for x in new_topics if x["t"] not in existing_titles]
    dup = [x for x in new_topics if x["t"] in existing_titles]
    if dup:
        # replace duplicates in place
        for x in dup:
            pat = re.compile(r'\{"t": "%s".*?\}(?=,\n    \{|\n  \])' % re.escape(x["t"]), re.S)
            block2 = pat.sub(json.dumps(x, ensure_ascii=False), block, count=1)
            if block2 != block:
                block = block2
    insert = "".join(",\n    " + json.dumps(x, ensure_ascii=False) for x in to_add)
    s = s[:tstart] + block + insert + s[end:]
    print(key, "new", len(to_add), "replaced", len(dup))

open(p, "w", encoding="utf-8").write(s)
print("done")
