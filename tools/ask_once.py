import json, urllib.request
URL = "https://mishkat.mishkat-edu.workers.dev/api/ai/chat"
H = {
    "content-type": "application/json",
    "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    "accept": "application/json",
    "origin": "https://mishkat.mishkat-edu.workers.dev",
    "referer": "https://mishkat.mishkat-edu.workers.dev/",
}
b = json.dumps({"question": "ما المفعول به في: ساعد المعلمُ الطلابَ؟"}, ensure_ascii=False).encode()
r = urllib.request.Request(URL, data=b, headers=H)
d = json.loads(urllib.request.urlopen(r, timeout=90).read().decode())
ans = d.get("answer", "")
print(ans[:400])
