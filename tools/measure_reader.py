# -*- coding: utf-8 -*-
import json, sys, time, base64
sys.path.insert(0, 'tools')
from cdp import WS, start_chrome

URL = 'https://mishkat.mishkat-edu.workers.dev/#/k/222'
proc, wsurl = start_chrome(9333, '/tmp/cdp-prof')
ws = WS(wsurl)
t = ws.call('Target.createTarget', {'url': 'about:blank'})['result']['targetId']
sess = ws.call('Target.attachToTarget', {'targetId': t, 'flatten': True})['result']['sessionId']

def cmd(method, params=None, timeout=90):
    ws.id += 1
    mid = ws.id
    ws.send({'id': mid, 'method': method, 'params': params or {}, 'sessionId': sess})
    t0 = time.time()
    while True:
        m = ws.recv()
        if m.get('id') == mid:
            return m
        if time.time() - t0 > timeout:
            raise TimeoutError(method)

cmd('Page.enable')
cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 760, 'deviceScaleFactor': 2, 'mobile': True})
# شبكة موبايل بطيئة (Fast 3G)
cmd('Network.enable')
cmd('Network.emulateNetworkConditions', {'offline': False, 'latency': 150,
                                         'downloadThroughput': int(1.6 * 1024 * 1024 / 8),
                                         'uploadThroughput': int(750 * 1024 / 8)})
cmd('Page.navigate', {'url': URL})
t0 = time.time()
first = None
counts = []
while time.time() - t0 < 90:
    r = cmd('Runtime.evaluate', {'expression':
        "(()=>{const ps=document.querySelectorAll('#ftReader p');"
        "const c=document.getElementById('ftCount');"
        "return JSON.stringify({n:ps.length,txt:(c?c.textContent:''),loading:(document.body.innerText.indexOf('جارٍ تحميل أول جزء')>=0)});})()",
        'returnByValue': True})
    try:
        d = json.loads(r['result']['result']['value'])
    except Exception:
        time.sleep(0.3); continue
    counts.append((round(time.time() - t0, 2), d['n']))
    if first is None and d['n'] > 0:
        first = time.time() - t0
        print('first paragraph at %.2fs (%d paragraphs) %s' % (first, d['n'], d['txt']))
        break
    time.sleep(0.25)

shot = cmd('Page.captureScreenshot', {'format': 'png'})
open('/downloads/m390-reader-part1.png', 'wb').write(base64.b64decode(shot['result']['data']))
print('shot1 saved')

# انزل لآخر الصفحة كذا مرة: لازم الأجزاء تتحمّل لوحدها
for i in range(6):
    cmd('Runtime.evaluate', {'expression': 'window.scrollTo(0, document.body.scrollHeight)'})
    time.sleep(1.6)
r = cmd('Runtime.evaluate', {'expression':
    "(()=>{const ps=document.querySelectorAll('#ftReader p');const c=document.getElementById('ftCount');"
    "return JSON.stringify({n:ps.length,txt:(c?c.textContent:'')});})()", 'returnByValue': True})
d = json.loads(r['result']['result']['value'])
print('after scrolling: %d paragraphs | %s' % (d['n'], d['txt']))
shot = cmd('Page.captureScreenshot', {'format': 'png'})
open('/downloads/m390-reader-part2.png', 'wb').write(base64.b64decode(shot['result']['data']))
print('shot2 saved')
proc.terminate()
