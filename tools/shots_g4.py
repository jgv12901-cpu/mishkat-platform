import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9691,'/tmp/cdp-g4')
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
    if r['result'].get('exceptionDetails'): return 'EXC'
    return r['result'].get('result',{}).get('value')
def touch(x,y):
    cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
def shot(path):
    d=cmd('Page.captureScreenshot',{'format':'png'})['result']['data']
    open(path,'wb').write(base64.b64decode(d)); print('saved',path)
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})

# 1) quiz page: image question
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/quiz/g4-ar-khat-irtikaz-q'})
time.sleep(9)
print('imgs',js("document.querySelectorAll('.opt.qimg').length"),'cards',js("document.querySelectorAll('.tcard').length"),'order',js("document.querySelectorAll('.orderbox').length"),'pairs',js("document.querySelectorAll('.pairs').length"))
js("const e=document.querySelector('.opt.qimg,.tcard,.orderbox,.pairs'); if(e) e.scrollIntoView({block:'center'})")
time.sleep(1.2)
b=js("(()=>{const e=document.querySelector('.opt.qimg'); if(!e) return null; const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
if b: touch(b['x'],b['y']); time.sleep(1.2)
print('state:',js("[...document.querySelectorAll('.opt.qimg')].slice(0,4).map(e=>e.className.replace('opt qimg','').trim()+':'+e.querySelector('.qmark').textContent).join(' | ')"))
shot('/downloads/m390-g4-quiz-live.png')

# 2) lesson page with figure
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/lesson/g4-ar-khat-irtikaz'})
time.sleep(9)
print('figures:',js("document.querySelectorAll('.lfig svg').length"))
js("const f=document.querySelector('.lfig'); if(f) f.scrollIntoView({block:'center'})")
time.sleep(1.2)
shot('/downloads/m390-g4-lesson-fig.png')
proc.terminate()
