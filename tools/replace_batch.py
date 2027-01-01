#!/usr/bin/env python3
"""استبدال دروس/بنوك موجودة بدفعة مصححة (نفس المعرّفات) — من غير تكرار.

الاستخدام: python3 tools/replace_batch.py <batch.json> [...]
بيشتغل بعد بوّابة الفحص tools/validate_lessons.py (بينفّذها الأول ويقف لو فيها ملاحظات).
بيحافظ على order و term و unit الموجودين لو الدفعة مش فيهم.
"""
import json, os, sys, subprocess, glob

def main(paths):
    v = subprocess.run([sys.executable, "tools/validate_lessons.py"] + paths)
    if v.returncode != 0:
        print("⛔ الدفعة ما عدّتش فحص الجودة — مفيش استبدال.")
        return 1
    rep_l = rep_q = new_l = new_q = 0
    for path in paths:
        data = json.load(open(path, encoding="utf-8"))
        for l in data.get("lessons", []):
            lid = l.get("id")
            if not lid:
                continue
            fp = "content/lessons/%s.json" % lid
            old = {}
            if os.path.exists(fp):
                try:
                    old = json.load(open(fp, encoding="utf-8"))
                except Exception:
                    old = {}
            rec = dict(old)
            rec.update({k: v for k, v in l.items() if v not in (None, "", [], {})})
            for k in ("order", "term", "unit", "term_source"):
                if k not in l and k in old:
                    rec[k] = old[k]
            json.dump(rec, open(fp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            if old:
                rep_l += 1
            else:
                new_l += 1
        for q in data.get("quizzes", []):
            qid = q.get("id")
            if not qid:
                continue
            fp = "content/quizzes/%s.json" % qid
            old = {}
            if os.path.exists(fp):
                try:
                    old = json.load(open(fp, encoding="utf-8"))
                except Exception:
                    old = {}
            rec = dict(old)
            rec.update({k: v for k, v in q.items() if v not in (None, "", [], {})})
            for k in ("order", "term"):
                if k not in q and k in old:
                    rec[k] = old[k]
            json.dump(rec, open(fp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            if old:
                rep_q += 1
            else:
                new_q += 1
    print("replaced lessons", rep_l, "new lessons", new_l, "| replaced quizzes", rep_q, "new quizzes", new_q)
    return 0

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1:]))
