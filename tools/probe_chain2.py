import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9581,'/tmp/cdp-chain2')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=150):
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
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/295-01'})
time.sleep(8)
r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
for ev in ('mousePressed','mouseReleased'):
    cmd('Input.dispatchMouseEvent',{'type':ev,'x':r['x'],'y':r['y'],'button':'left','clickCount':1})
time.sleep(4)
print('seek:', js("(()=>{const e=window.__QP.base; e.currentTime=e.duration-2; return {d:e.duration, now:e.currentTime};})()"))
time.sleep(2)
print('after 2s:', js("(()=>{const e=window.__QP.base; return {now:+e.currentTime.toFixed(1), ended:e.ended, paused:e.paused, n:window.__QP.n};})()"))
time.sleep(6)
print('after 8s:', js("(()=>{const e=window.__QP.base; return {now:+e.currentTime.toFixed(1), paused:e.paused, n:window.__QP.n, src:(e.currentSrc||'').split('/').pop()};})()"))
print('label:', js("(document.getElementById('poemPart')||{}).textContent"))
print('active:', js("(()=>{const n=document.querySelector('.bayt.now');return n?n.getAttribute('data-i')+' p'+n.getAttribute('data-p'):'none';})()"))
shot('m390-poem-chain.png')
proc.terminate()
