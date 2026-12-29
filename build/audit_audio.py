# -*- coding: utf-8 -*-
"""Audit every lesson audio file: matching lesson, HTTP reachability, duration vs text length, silence."""
import glob, json, os, subprocess, concurrent.futures, sys

BASE = 'https://mishkat.mishkat-edu.workers.dev/audio/lessons/'
lessons = {}
for f in glob.glob('content/lessons/*.json'):
    d = json.load(open(f, encoding='utf-8'))
    txt = (d.get('intro') or '') + ' ' + ' '.join((s.get('body') or '') for s in (d.get('sections') or []))
    lessons[d['id']] = len(txt.strip())

files = sorted(glob.glob('public/audio/lessons/*.mp3'))
print('audio files', len(files), 'lessons', len(lessons))


def probe(p):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                          '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip()
    try:
        return float(out)
    except Exception:
        return 0.0


def head(name):
    r = subprocess.run(['curl', '-s', '-o', '/dev/null', '-w', '%{http_code}', '-m', '25', BASE + name],
                       capture_output=True, text=True).stdout.strip()
    return name, r


names = [os.path.basename(p) for p in files]
rows = []
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    durations = list(ex.map(probe, files))
    codes = dict(ex.map(head, names))

no_lesson, short, long_, silent, broken = [], [], [], [], []
for p, dur in zip(files, durations):
    lid = os.path.basename(p)[:-4]
    code = codes.get(os.path.basename(p))
    if code != '200':
        broken.append((lid, code))
    if lid not in lessons:
        no_lesson.append((lid, round(dur, 1)))
        continue
    chars = lessons[lid]
    exp = chars / 13.0  # ~13 arabic chars per second
    if dur < 5:
        short.append((lid, round(dur, 1), chars))
    elif exp > 20 and dur < exp * 0.45:
        short.append((lid, round(dur, 1), chars, round(exp, 1)))
    elif exp > 20 and dur > exp * 2.4:
        long_.append((lid, round(dur, 1), chars, round(exp, 1)))

print('HTTP not 200:', len(broken), broken[:10])
print('no matching lesson:', len(no_lesson), no_lesson[:10])
print('suspiciously short:', len(short), short[:12])
print('suspiciously long:', len(long_), long_[:8])

# silence / low volume on suspicious + a sample of normal ones
check = [s[0] for s in short][:15] + [os.path.basename(p)[:-4] for p in files[::40]]
for lid in check:
    p = 'public/audio/lessons/%s.mp3' % lid
    if not os.path.exists(p):
        continue
    out = subprocess.run(['ffmpeg', '-v', 'info', '-i', p, '-af', 'volumedetect', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    mean = ''
    for line in out.splitlines():
        if 'mean_volume' in line or 'max_volume' in line:
            mean += line.split(']')[-1].strip() + ' | '
    print('VOL', lid, mean)

json.dump({'broken': broken, 'no_lesson': no_lesson, 'short': short, 'long': long_},
          open('/tmp/audio_audit.json', 'w'), ensure_ascii=False, indent=1)
print('saved /tmp/audio_audit.json')
