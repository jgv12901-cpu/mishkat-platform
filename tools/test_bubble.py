import json, sys, time, base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc, wsurl = start_chrome(9338, '/tmp/cdp-bub')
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
cmd('Emulation.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/quran/1'})
time.sleep(7)
print('play buttons:', js("document.querySelectorAll('[data-play],.q-play,button').length"))
print('QP src before:', js("(QP.el.getAttribute('src')||'none')"))
print('click play:', js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/تشغيل|استمع|play/i.test(x.textContent)||x.getAttribute('aria-label')==='تشغيل'); if(!b) return 'no btn'; b.click(); return 'clicked '+b.textContent.slice(0,20);})()"))
time.sleep(4)
print('QP src after:', js("(QP.el.getAttribute('src')||'none')"), 'paused', js("QP.el.paused"))
cmd('Runtime.evaluate',{'expression':"location.hash='#/'"})
time.sleep(3)
print('bubble on page:', js("!!document.getElementById('audioBubble')"), 'visible', js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return 'none'; const r=b.getBoundingClientRect(); return b.className+' | '+Math.round(r.top)+'x'+Math.round(r.left)+' '+Math.round(r.width)+'x'+Math.round(r.height);})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-bubble-test.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
