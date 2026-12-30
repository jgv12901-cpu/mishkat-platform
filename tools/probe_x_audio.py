import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9651,'/tmp/cdp-xa')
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
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/'})
time.sleep(8)
print('resume card:', js("!!document.getElementById('resumeCard')"), '| X btn:', js("!!document.getElementById('resumeX')"))
shot('m390-resume-x.png')
if js("!!document.getElementById('resumeX')"):
    r=js("(()=>{const b=document.getElementById('resumeX').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
    tap(r['x'],r['y']); time.sleep(1.5)
    print('after X:', js("!!document.getElementById('resumeCard')"), '| saved:', js("localStorage.getItem('mk_resume_off')"))
# تشغيل درس والتحقق من الصوت الجديد
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/lesson/g4-ar-hamza'})
time.sleep(8)
r2=js("(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/اسمع|تشغيل/.test(x.textContent)); if(!b) return null; const q=b.getBoundingClientRect(); return {x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2)};})()")
if r2: tap(r2['x'],r2['y']); time.sleep(4)
print('audio:', js("(()=>{const e=window.__QP.base; return {src:(e.currentSrc||'').split('/').pop(),t:+e.currentTime.toFixed(1),paused:e.paused,dur:+(e.duration||0).toFixed(1)};})()"))
js("location.hash='#/'"); time.sleep(2)
b=js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:Math.round(r.x+29),y:Math.round(r.y+29)};})()")
if b: tap(b['x'],b['y']); time.sleep(1)
print('panel close btn text:', js("(document.getElementById('abClose')||{}).textContent"))
shot('m390-x-buttons.png')
proc.terminate()
