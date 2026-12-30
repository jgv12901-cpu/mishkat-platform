import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9391,'/tmp/cdp-poems5')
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
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:300]
    return r['result'].get('result',{}).get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/295'})
time.sleep(9)
state="(()=>{const e=window.__QP.el; return {src:(e.currentSrc||'').split('/').pop(), t:+e.currentTime.toFixed(1), dur:+(e.duration||0).toFixed(1), paused:e.paused, err:e.error?e.error.code:null, key:window.__QP.n, title:window.__QP.title};})()"
js("document.querySelector('.poem-row').scrollIntoView({block:'center'})")
time.sleep(1)
rect=js("(()=>{const r=document.querySelector('.poem-row').getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
cmd('Input.dispatchMouseEvent',{'type':'mousePressed','x':rect['x'],'y':rect['y'],'button':'left','clickCount':1})
cmd('Input.dispatchMouseEvent',{'type':'mouseReleased','x':rect['x'],'y':rect['y'],'button':'left','clickCount':1})
time.sleep(4)
print('state1', js(state))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-poems-play.png','wb').write(base64.b64decode(shot['result']['data']))
time.sleep(4)
print('state2', js(state))
# الانتقال لصفحة تانية لازم يطلّع الفقاعة
js("location.hash='#/'")
time.sleep(2)
print('bubble after nav:', js("(()=>{const b=document.getElementById('audioBubble'); return b? b.className+' :: '+b.innerText.replace(/\\s+/g,' ').slice(0,80):'none';})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-poems-bubble.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
