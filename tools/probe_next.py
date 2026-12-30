import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9693,'/tmp/cdp-nx')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=120):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    t0=time.time()
    while True:
        r=ws.recv()
        if r.get('id')==mid: return r
        if time.time()-t0>timeout: raise TimeoutError(m)
def js(e):
    r=cmd('Runtime.evaluate',{'expression':e,'returnByValue':True,'awaitPromise':True})
    return r['result'].get('result',{}).get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/quiz/g4-ar-alif-layyina-g4-q'})
time.sleep(9)
print('alif page sections:', js("document.querySelectorAll('.lesson-body h3').length"), 'quiz qs:', js("document.querySelectorAll('.question').length"))
# answer all first option and submit
js("document.querySelectorAll('.opt').forEach((e)=>{const i=e.querySelector('input'); if(i && i.value==='0'){e.click();}})")
time.sleep(.8)
js("document.getElementById('quizform').requestSubmit()")
time.sleep(4)
print('next btn:', js("(()=>{const a=[...document.querySelectorAll('#result a')].map(x=>x.textContent.trim()+' -> '+x.getAttribute('href')); return a.join(' | ');})()"))
d=cmd('Page.captureScreenshot',{'format':'png'})['result']['data']
open('/downloads/m390-next-in-subject.png','wb').write(base64.b64decode(d))
print('saved')
proc.terminate()
