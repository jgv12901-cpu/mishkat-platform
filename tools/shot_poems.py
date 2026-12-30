import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9351,'/tmp/cdp-poems')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=90):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    t0=time.time()
    while True:
        r=ws.recv()
        if r.get('id')==mid: return r
        if time.time()-t0>timeout: raise TimeoutError(m)
def js(e):
    r=cmd('Runtime.evaluate',{'expression':e,'returnByValue':True,'awaitPromise':True})
    return r['result']['result'].get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/295'})
time.sleep(9)
print('rows:', js("document.querySelectorAll('.poem-row').length"))
print('titles:', js("[...document.querySelectorAll('.poem-row .poem-txt b')].map(x=>x.textContent).join(' | ')"))
print('durs:', js("[...document.querySelectorAll('.poem-dur')].map(x=>x.textContent).join(' ')"))
print('main len:', js("document.querySelector('main').innerText.length"))
js("(()=>{const r=document.querySelector('.poem-row'); r.scrollIntoView({block:'center'}); r.click();})()")
time.sleep(5)
print('audio src:', js("(()=>{const a=[...document.querySelectorAll('audio')]; return a.map(x=>x.currentSrc+' @'+x.currentTime.toFixed(1)+' paused='+x.paused).join(' ;; ');})()"))
print('bubble:', js("(()=>{const b=document.querySelector('.audio-bubble'); return b? (b.className+' :: '+b.innerText.replace(/\\s+/g,' ').slice(0,60)) : 'none';})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-poems.png','wb').write(base64.b64decode(shot['result']['data']))
time.sleep(2)
print('after:', js("(()=>{const a=[...document.querySelectorAll('audio')]; return a.map(x=>x.currentTime.toFixed(1)+' paused='+x.paused).join(' ;; ');})()"))
proc.terminate()
