# -*- coding: utf-8 -*-
import json, io, os, re

A = json.load(open("build/qisas-a.json", encoding="utf-8"))
B = json.load(open("build/qisas-b.json", encoding="utf-8"))
S = A + B

def js(s):
    return json.dumps(s, ensure_ascii=False)

out = io.StringIO()
out.write("// قصص من القرآن — صياغة أصلية مستندة إلى آيات القرآن الكريم فقط\n")
out.write("window.QISAS = [\n")
for i, st in enumerate(S):
    out.write("  {\n")
    out.write('    id: %s,\n' % js(st["id"]))
    out.write('    t: %s,\n' % js(st["t"]))
    out.write('    refs: %s,\n' % js(st["refs"]))
    out.write('    p: [\n')
    for j, p in enumerate(st["p"]):
        out.write('      %s%s\n' % (js(p), "," if j < len(st["p"]) - 1 else ""))
    out.write('    ],\n')
    out.write('    l: %s\n' % js(st["l"]))
    out.write("  }%s\n" % ("," if i < len(S) - 1 else ""))
out.write("];\n\n")
out.write("// ملفات الصوت: تُضاف هنا عند وصول كل قصة بصوت المنصة\n")
out.write("window.QISAS_AUDIO = window.QISAS_AUDIO || {};\n")
open("public/qisas.js", "w", encoding="utf-8").write(out.getvalue())

os.makedirs("/downloads/qisas", exist_ok=True)
for st in S:
    lines = [st["t"]]
    lines += st["p"]
    lines.append("الدرس المستفاد: " + st["l"])
    txt = "\n\n".join(lines) + "\n"
    fn = "/downloads/qisas/qisas-%s.txt" % st["id"]
    open(fn, "w", encoding="utf-8").write(txt)
    print(st["id"], len(txt.encode("utf-8")), "bytes", len(" ".join(st["p"]).split()), "words")

print("total words", sum(len(" ".join(x["p"]).split()) for x in S))
