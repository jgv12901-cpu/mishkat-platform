import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9601,'/tmp/cdp-bfinal')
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
def tap(x,y):
    for ev in ('mousePressed','mouseReleased'):
        cmd('Input.dispatchMouseEvent',{'type':ev,'x':x,'y':y,'button':'left','clickCount':1})
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
# 1) قصيدة
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/295-02'})
time.sleep(8)
r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
tap(r['x'],r['y']); time.sleep(4)
js("location.hash='#/sheer'"); time.sleep(3)
print('audio bubble:', js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return 'none'; const r=b.getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y),cls:b.className};})()"))
tap(js("(()=>{const r=document.getElementById('audioBubble').getBoundingClientRect();return Math.round(r.x+29);})()"), js("(()=>{const r=document.getElementById('audioBubble').getBoundingClientRect();return Math.round(r.y+29);})()"))
time.sleep(1)
print('card open:', js("(()=>{const c=document.getElementById('audioCard'); if(!c) return 'none'; const r=c.getBoundingClientRect(); return {cls:c.className,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),inside:(r.left>=0&&r.top>=0&&r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5),bubbleStillVisible:getComputedStyle(document.getElementById('audioBubble')).display};})()"))
shot('m390-bubble-final-audio.png')
# 2) فيديو/شرح مرئي
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/watch/c4-math-fractions'})
time.sleep(9)
print('watch page len:', js("document.querySelector('main').innerText.length"))
r2=js("(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/ابدأ|شغّل|تشغيل/.test(x.textContent)); if(!b) return null; const q=b.getBoundingClientRect(); return {x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2),t:b.textContent.trim().slice(0,20)};})()")
print('start btn:', r2)
if r2: tap(r2['x'],r2['y']); time.sleep(6)
print('QP after watch play:', js("(()=>{const e=window.__QP.base;return{n:window.__QP.n,paused:e.paused,t:+e.currentTime.toFixed(1)};})()"))
js("location.hash='#/library'"); time.sleep(3)
print('video bubble:', js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return 'none'; const r=b.getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y),cls:b.className};})()"))
print('miniwatch:', js("(()=>{const m=document.getElementById('miniWatch'); return m? m.className : 'none';})()"))
shot('m390-bubble-final-video.png')
proc.terminate()
