import json, sys, time, base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc, wsurl = start_chrome(9339, '/tmp/cdp-v')
ws=WS(wsurl)
t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=60):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    t0=time.time()
    while True:
        r=ws.recv()
        if r.get('id')==mid: return r
        if time.time()-t0>timeout: raise TimeoutError(m)
def js(e):
    r=cmd('Runtime.evaluate',{'expression':e,'returnByValue':True,'awaitPromise':True})
    res=r['result']['result']
    return res.get('value', res.get('description'))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
# 1) الشريطين
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/'})
time.sleep(6)
probe = """(()=>{const t=[...document.querySelectorAll('.hero .hero-marquee-track')];
 return t.map(x=>getComputedStyle(x).animationName+' | '+getComputedStyle(x).transform);})()"""
a1=js(probe); time.sleep(2.5); a2=js(probe)
print('tracks t0:',a1); print('tracks t+2.5s:',a2)
# 2) فقاعة صوت الحديث
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/hadith/bukhari/1'})
time.sleep(7)
print('audio els:', js("document.querySelectorAll('audio').length"), '| buttons:', js("[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).slice(0,8).join(' / ')"))
print('click:', js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/استمع|تشغيل|سماع|play/i.test(x.textContent)); if(!b) return 'none'; b.click(); return 'clicked:'+b.textContent.trim().slice(0,24);})()"))
time.sleep(4)
print('QP el:', js("(QP.el.tagName||'')+' src='+((QP.el.currentSrc||QP.el.getAttribute('src')||'none').slice(0,60))"), '| paused', js("QP.el.paused"))
cmd('Runtime.evaluate',{'expression':"location.hash='#/hadith'"})
time.sleep(3)
print('bubble:', js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return 'NONE'; const r=b.getBoundingClientRect(); return b.className+' | top='+Math.round(r.top)+' h='+Math.round(r.height)+' w='+Math.round(r.width)+' | '+document.getElementById('abTitle').textContent;})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-bubble-hadith.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
