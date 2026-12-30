#!/usr/bin/env python3
"""يبني ملفات القصائد (النص + توقيت كل شطر) من التسجيلات.
التوقيت: توزيع بحسب عدد الحروف على مدى الكلام، ثم تقريب لكل حد لأقرب سكوت.
يعاد تشغيله بعد أي تسجيل جديد: python3 build/poem_timings.py
"""
import json, os, re, subprocess, glob, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = os.path.join(ROOT, "public/audio/poems")
TXT = os.path.join(ROOT, "build/poems-text")
OUT = os.path.join(ROOT, "public/poems")
NOISE = "-30dB"
MIN_SIL = 0.2


def silences(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af",
                          f"silencedetect=noise={NOISE}:d={MIN_SIL}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip()
    return starts, ends, float(dur)


def timings(lines, starts, ends, duration):
    # مدى الكلام: من أول نهاية سكوت لآخر بداية سكوت
    speech_start = ends[0] if ends and starts and ends[0] <= starts[0] else 0.0
    speech_end = starts[-1] if starts and starts[-1] > speech_start else duration
    if speech_end <= speech_start:
        speech_start, speech_end = 0.0, duration
    weights = [max(1, len(re.sub(r"[\u064B-\u0652\s]", "", l))) for l in lines]
    total = sum(weights)
    bounds, acc = [], 0
    for w in weights[:-1]:
        acc += w
        bounds.append(speech_start + (speech_end - speech_start) * acc / total)
    # تقريب لكل حد لأقرب بداية سكوت قريبة (±0.7 ثانية) مع الحفاظ على الترتيب
    snapped, prev = [], speech_start
    for b in bounds:
        near = [s for s in starts if abs(s - b) <= 0.7 and s > prev]
        v = min(near, key=lambda s: abs(s - b)) if near else b
        v = max(v, prev + 0.2)
        snapped.append(v)
        prev = v
    return [round(x, 2) for x in snapped]


def main():
    idx = json.load(open(os.path.join(AUD, "index.json"), encoding="utf-8"))
    made = 0
    for book, b in idx["books"].items():
        for p in b["poems"]:
            parts = p.get("parts") or [{"file": p["file"], "sec": p.get("sec")}]
            cand = glob.glob(os.path.join(TXT, p["id"] + "*.txt"))
            if not cand:
                print("skip (no text):", p["id"])
                continue
            txt = cand[0]
            vq = "?v=" + str(idx.get("v")) if idx.get("v") else ""
            verses, out_parts, offset = [], [], 0.0
            for pi, part in enumerate(parts):
                tf = glob.glob(os.path.join(TXT, part["file"].replace(".mp3", "") + ".txt"))
                if not tf:
                    print("skip part (no text):", part["file"])
                    continue
                lines = [l.strip() for l in open(tf[0], encoding="utf-8").read().split("\n") if l.strip()]
                mp3 = os.path.join(AUD, part["file"])
                starts, ends, dur = silences(mp3)
                starts_ts = timings(lines, starts, ends, dur)
                out_parts.append({"audio": "/audio/poems/" + part["file"] + vq, "duration": round(dur, 2)})
                for i, l in enumerate(lines):
                    st = starts_ts[i] if i < len(starts_ts) else None
                    verses.append({"text": l, "part": pi, "start": st})
                offset += dur
            if not out_parts:
                continue
            data = {
                "id": p["id"],
                "title": p["title"],
                "poet": p["poet"],
                "book": int(book),
                "bookTitle": b["title"],
                "parts": out_parts,
                "audio": out_parts[0]["audio"],
                "duration": round(offset, 2),
                "verses": verses,
            }
            json.dump(data, open(os.path.join(OUT, p["id"] + ".json"), "w", encoding="utf-8"),
                      ensure_ascii=False, indent=1)
            made += 1
    print("poems written:", made)


if __name__ == "__main__":
    main()
