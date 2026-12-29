import json, time, urllib.request, urllib.error

URL = "https://mishkat.mishkat-edu.workers.dev/api/ai/chat"
H = {
    "content-type": "application/json",
    "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    "accept": "application/json",
    "origin": "https://mishkat.mishkat-edu.workers.dev",
    "referer": "https://mishkat.mishkat-edu.workers.dev/",
}
QS = [
    "أعرب كلمة الكتاب في: قرأ الطالبُ الكتابَ",
    "ما المفعول به في جملة: ساعد المعلمُ الطلابَ؟ وما علامة إعرابه؟",
    "أعرب: مررت به",
    "اجمع كلمة كتاب وأعربها في حالة النصب مع مثال",
]
for q in QS:
    b = json.dumps({"question": q}, ensure_ascii=False).encode()
    r = urllib.request.Request(URL, data=b, headers=H)
    t0 = time.time()
    try:
        d = json.loads(urllib.request.urlopen(r, timeout=90).read().decode())
    except urllib.error.HTTPError as e:
        print("HTTP", e.code); continue
    print("=" * 60)
    print("Q:", q, "| %.1fs" % (time.time() - t0))
    print(d.get("answer", "")[:900])
