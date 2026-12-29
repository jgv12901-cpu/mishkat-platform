#!/usr/bin/env python3
"""Audit archive.org-backed library books: record item id, edition, rights basis.

Rights rule (per main): the classical author's death year clears the underlying
text only. A specific scanned file is cleared only when nothing in its metadata
points to a modern edition's own apparatus (editor, introduction, annotations,
translation, modern publisher). Anything uncertain is flagged for review and is
kept out of the reader until cleared.

Usage:
  python3 build/audit_rights.py --ids /tmp/remote-ids.txt --out build/rights-audit.json
"""
import argparse
import json
import re
import urllib.request

UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}

MODERN_MARKERS = re.compile(
    r"تحقيق|محقق|دراسة|مقدمة|تقديم|تعليق|تعليقات|حواشي|حاشية|شرح المحقق|"
    r"ترجمة|مترجم|إعداد|اعداد|اعتنى|عني به|مراجعة|تصحيح ومراجعة|"
    r"دار الكتب العلمية|دار الفكر|مكتبة|دار النشر|دار السلام|دار الغرب|"
    r"الطبعة الأولى|الطبعة الثانية|ط1|ط2|منشورات|مركز|مؤسسة|جامعة|"
    r"illustrat|translat|edited by|introduction",
    re.I,
)


def meta(ident):
    req = urllib.request.Request("https://archive.org/metadata/%s" % ident, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def text_of(md):
    parts = []
    for key in ("title", "creator", "date", "year", "publisher", "description",
                "contributor", "subject", "notes", "associated-names"):
        v = md.get(key)
        if isinstance(v, list):
            v = " ".join(str(x) for x in v)
        if v:
            parts.append(str(v))
    return " | ".join(parts)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ids", required=True, help="lines of: catalogNumber<TAB>archiveIdentifier")
    ap.add_argument("--out", default="build/rights-audit.json")
    args = ap.parse_args()

    out = []
    for line in open(args.ids, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        n, ident = line.split("\t")[:2]
        try:
            m = meta(ident)
        except Exception as exc:
            out.append({"n": int(n), "item": ident, "verdict": "review",
                        "why": "metadata unavailable: %s" % exc})
            print("REVIEW", n, ident, "metadata unavailable")
            continue
        md = m.get("metadata", {}) or {}
        blob = text_of(md)
        hits = sorted({h.lower() for h in MODERN_MARKERS.findall(blob)})
        edition = " | ".join(str(md.get(k) or "") for k in ("date", "year", "publisher") if md.get(k))
        verdict = "cleared" if not hits else "review"
        row = {
            "n": int(n), "item": ident, "verdict": verdict,
            "edition": edition.strip(" |") or "طبعة غير مذكورة في بيانات المصدر",
            "markers": hits,
            "rights_basis": ("نص تراثي لمؤلف توفي قبل أكثر من 400 سنة، وملف الطبعة لا يحمل بيانات تحقيق أو دراسة حديثة"
                             if verdict == "cleared" else
                             "بيانات المصدر تحمل أثر عمل حديث (تحقيق/دراسة/نشر حديث) ولم يُتحقق منه"),
        }
        out.append(row)
        print(verdict.upper(), n, ident, "|", (edition or "-")[:50], "|", ",".join(hits)[:70])

    json.dump(out, open(args.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("total %d, cleared %d, review %d" % (
        len(out), sum(1 for r in out if r["verdict"] == "cleared"),
        sum(1 for r in out if r["verdict"] == "review")))


if __name__ == "__main__":
    main()
