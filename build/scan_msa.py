import re
toks = ["مش ", "فيه ", "جوه", "بتلاقي", "عندك"]
for f in ["public/app.js", "public/students.js"]:
    for i, line in enumerate(open(f, encoding="utf-8"), 1):
        if line.strip().startswith("//"):
            continue
        for m in re.finditer(r'"([^"\n]{4,})"|`([^`\n]{4,})`|>([^<>\n]{4,})<', line):
            s = m.group(1) or m.group(2) or m.group(3)
            if not re.search(r'[\u0600-\u06FF]', s):
                continue
            if any(t in s for t in toks):
                print("%s:%d: %s" % (f, i, s[:200]))
