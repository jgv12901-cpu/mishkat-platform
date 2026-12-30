import json, sys, time, base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc, wsurl = start_chrome(9340, '/tmp/cdp-hb')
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
    res=r['result']['result']; return res.get('value', res.get('description'))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/hadith/bukhari/1'})
time.sleep(8)
print('clicked:', js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('🔊')); if(!b) return 'none'; b.click(); return 'ok';})()"))
time.sleep(5)
print('audios:', js("document.querySelectorAll('audio').length"), '| QP src:', js("((QP.el.currentSrc||QP.el.getAttribute('src')||'none').slice(0,70))"), '| paused:', js("QP.el.paused"))
cmd('Runtime.evaluate',{'expression':"location.hash='#/hadith'"})
time.sleep(3)
print('bubble:', js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return 'NONE'; const r=b.getBoundingClientRect(); return b.className+' | top='+Math.round(r.top)+' w='+Math.round(r.width)+' | '+document.getElementById('abTitle').textContent;})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-bubble-hadith.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
