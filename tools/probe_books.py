import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9441,'/tmp/cdp-poems10')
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
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:200]
    return r['result'].get('result',{}).get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
for book in (296,299):
    cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/%d'%book})
    time.sleep(9)
    print(book,'rows:', js("document.querySelectorAll('.poem-row').length"), '| titles:', js("[...document.querySelectorAll('.poem-row .poem-txt b')].map(x=>x.textContent).join(' · ')"))
    js("document.querySelector('.poem-row').scrollIntoView({block:'center'})")
    time.sleep(0.8)
    r=js("(()=>{const b=document.querySelector('.poem-row').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
    for ev in ('mousePressed','mouseReleased'):
        cmd('Input.dispatchMouseEvent',{'type':ev,'x':r['x'],'y':r['y'],'button':'left','clickCount':1})
    time.sleep(4)
    print(book,'play:', js("(()=>{const e=window.__QP.base; return {src:(e.currentSrc||'').split('/').pop(),t:+e.currentTime.toFixed(1),paused:e.paused};})()"))
proc.terminate()
