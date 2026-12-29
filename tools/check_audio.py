import json, time, urllib.request, urllib.error

BASE = "https://mishkat.mishkat-edu.workers.dev"
f = "g7-math-tamthil-niqat.mp3"
for attempt in range(6):
    try:
        with urllib.request.urlopen(BASE + "/audio/lessons/index.json", timeout=30) as r:
            ids = json.loads(r.read().decode())
    except Exception as e:
        ids = []
        print("index err", e)
    try:
        req = urllib.request.Request(BASE + "/audio/lessons/" + f, method="GET")
        with urllib.request.urlopen(req, timeout=30) as r:
            code = r.status
    except urllib.error.HTTPError as e:
        code = e.code
    print("try", attempt, "| index ids", len(ids), "|", f, code)
    if code == 200 and len(ids) >= 492:
        break
    time.sleep(20)
