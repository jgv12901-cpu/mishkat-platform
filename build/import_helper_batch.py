import json
import os
import sys
import glob
import subprocess

# بوّابة الجودة: كل دفعة لازم تعدّي tools/validate_lessons.py قبل أي استيراد
# (١٠ أسئلة لكل بنك، ٣ خيارات، مفيش خيارات مكررة أو حشو، تعليل موجود، توزيع موضع الإجابة، مصدر شغال)
# للتجاوز في حالة استثنائية: --skip-validate
_args = [a for a in sys.argv[1:] if not a.startswith("--")]
if "--skip-validate" not in sys.argv and _args:
    _v = subprocess.run([sys.executable, "tools/validate_lessons.py"] + _args)
    if _v.returncode != 0:
        print("⛔ الدفعة ما عدّتش فحص الجودة — مفيش أي استيراد. صلّح الملاحظات اللي فوق وأعد التصدير.")
        sys.exit(1)
sys.argv = [sys.argv[0]] + _args

LESSON_KEYS = {"id", "order", "grade", "subject", "title", "kicker", "intro", "sections", "tip", "quizId"}
REQ = ["id", "grade", "subject", "title", "intro", "sections", "tip", "quizId"]

existing = {os.path.basename(f)[:-5] for f in glob.glob("content/lessons/*.json")}
existing_q = {os.path.basename(f)[:-5] for f in glob.glob("content/quizzes/*.json")}

report = []
added_l = 0
added_q = 0
for path in sys.argv[1:]:
    data = json.load(open(path, encoding="utf-8"))
    lessons = data.get("lessons", [])
    quizzes = data.get("quizzes", [])
    qmap = {q.get("id"): q for q in quizzes}
    for l in lessons:
        problems = []
        for k in REQ:
            if k not in l or l[k] in (None, "", []):
                problems.append("missing " + k)
        if l.get("id") in existing:
            problems.append("duplicate id")
        secs = l.get("sections") or []
        if len(secs) < 2:
            problems.append("sections<2")
        for s in secs:
            if not s.get("heading") or not s.get("body"):
                problems.append("empty section")
        q = qmap.get(l.get("quizId"))
        if not q:
            problems.append("quiz missing")
        else:
            qs = q.get("questions") or []
            if len(qs) < 3:
                problems.append("questions<3")
            for item in qs:
                if len(item.get("options") or []) < 3:
                    problems.append("options<3")
                if not isinstance(item.get("correct"), int) or not (0 <= item["correct"] < len(item.get("options") or [])):
                    problems.append("bad correct index")
                if not item.get("why"):
                    problems.append("no why")
        if problems:
            report.append((l.get("id"), sorted(set(problems))))
            continue
        lid = l["id"]
        rec = {k: l[k] for k in ("id", "order", "grade", "subject", "title", "kicker", "intro", "sections", "tip", "quizId") if k in l}
        if l.get("term"):
            rec["term"] = l["term"]
        if l.get("term_source"):
            rec["term_source"] = l["term_source"]
        if l.get("unit"):
            rec["unit"] = l["unit"]
        json.dump(rec, open(f"content/lessons/{lid}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        added_l += 1
        qrec = {k: q[k] for k in ("id", "order", "grade", "subject", "title", "kicker", "intro", "questions") if k in q}
        if q.get("term"):
            qrec["term"] = q["term"]
        json.dump(qrec, open(f"content/quizzes/{qrec['id']}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        added_q += 1
        existing.add(lid)

print("added lessons", added_l, "quizzes", added_q)
for rid, probs in report:
    print("REJECT", rid, probs)
