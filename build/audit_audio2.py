# -*- coding: utf-8 -*-
"""Relative audio audit: chars-per-second distribution and outliers."""
import glob, json, os, subprocess, statistics

lessons = {}
for f in glob.glob('content/lessons/*.json'):
    d = json.load(open(f, encoding='utf-8'))
    txt = (d.get('intro') or '') + ' ' + ' '.join((s.get('body') or '') for s in (d.get('sections') or []))
    lessons[d['id']] = len(txt.strip())

rows = []
for p in sorted(glob.glob('public/audio/lessons/*.mp3')):
    lid = os.path.basename(p)[:-4]
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                         capture_output=True, text=True).stdout.strip()
    try:
        dur = float(out)
    except Exception:
        dur = 0.0
    if lid in lessons and dur > 0 and lessons[lid] > 50:
        rows.append((lid, dur, lessons[lid], lessons[lid] / dur))

cps = [r[3] for r in rows]
med = statistics.median(cps)
print('files', len(rows), 'median chars/sec', round(med, 2), 'min', round(min(cps), 2), 'max', round(max(cps), 2))
slow = [r for r in rows if r[3] < med * 0.45]
fast = [r for r in rows if r[3] > med * 2.2]
short = [r for r in rows if r[1] < 8]
print('very slow:', len(slow), [(r[0], round(r[1]), round(r[3], 2)) for r in slow][:10])
print('very fast:', len(fast), [(r[0], round(r[1]), round(r[3], 2)) for r in fast][:10])
print('under 8s:', len(short), [(r[0], round(r[1], 1)) for r in short][:10])
