# -*- coding: utf-8 -*-
import json, sys, time, base64
sys.path.insert(0, 'tools')
from cdp import WS, start_chrome

BASE = 'https://mishkat.mishkat-edu.workers.dev'
proc, wsurl = start_chrome(9336, '/tmp/cdp-res')
ws = WS(wsurl)
t = ws.call('Target.createTarget', {'url': 'about:blank'})['result']['targetId']
sess = ws.call('Target.attachToTarget', {'targetId': t, 'flatten': True})['result']['sessionId']

def cmd(m, p=None, timeout=90):
    ws.id += 1; mid = ws.id
    ws.send({'id': mid, 'method': m, 'params': p or {}, 'sessionId': sess})
    t0 = time.time()
    while True:
        r = ws.recv()
        if r.get('id') == mid: return r
        if time.time() - t0 > timeout: raise TimeoutError(m)

def js(expr):
    r = cmd('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': True})
    return r['result']['result'].get('value')

cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 760, 'deviceScaleFactor': 2, 'mobile': True})
cmd('Page.navigate', {'url': BASE + '/#/k/222'})
time.sleep(6)
print('part0 paragraphs:', js("document.querySelectorAll('#ftReader p').length"))
for i in range(8):
    cmd('Runtime.evaluate', {'expression': 'window.scrollTo(0, document.body.scrollHeight)'})
    time.sleep(1.2)
print('counter:', js("(document.getElementById('ftCount')||{}).textContent"))
js("window.dispatchEvent(new Event('scroll'))")
time.sleep(1.5)
print('stored:', js("localStorage.getItem('mk_read_v1')"))
# روح الفهرس
cmd('Page.navigate', {'url': BASE + '/#/index'})
time.sleep(5)
card = js("(()=>{const t=document.body.innerText; const i=t.indexOf('كمّل قراءة'); return i<0?'NO CARD':t.slice(i, i+220);})()")
print('index card:', card)
shot = cmd('Page.captureScreenshot', {'format': 'png'})
open('/downloads/m390-resume-index.png', 'wb').write(base64.b64decode(shot['result']['data']))
# ارجع للكتاب
cmd('Page.navigate', {'url': BASE + '/#/k/222'})
time.sleep(6)
print('resume banner:', js("(()=>{const c=document.getElementById('ftResume'); return c? (c.style.display+' | '+document.getElementById('ftResumeTxt').textContent) : 'none';})()"))
shot = cmd('Page.captureScreenshot', {'format': 'png'})
open('/downloads/m390-resume-banner.png', 'wb').write(base64.b64decode(shot['result']['data']))
# اضغط الزر
js("document.getElementById('ftResumeBtn').click()")
time.sleep(8)
print('after jump: counter', js("(document.getElementById('ftCount')||{}).textContent"),
      '| scrollY', js("Math.round(window.scrollY)"))
shot = cmd('Page.captureScreenshot', {'format': 'png'})
open('/downloads/m390-resume-jump.png', 'wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
