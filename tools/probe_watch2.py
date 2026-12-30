import json,sys,time,base64
sys.path.insert(0,'tools')
import subprocess, urllib.request
from cdp import WS
def start(port, profile):
    subprocess.run(['rm','-rf',profile])
    p=subprocess.Popen(['google-chrome','--headless=new','--disable-gpu','--no-sandbox','--hide-scrollbars',
        '--autoplay-policy=no-user-gesture-required','--mute-audio',
        '--user-data-dir='+profile,'--remote-debugging-port=%d'%port,'--window-size=390,760','about:blank'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            v=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json/version'%port,timeout=2))
            return p, v['webSocketDebuggerUrl']
        except Exception:
            time.sleep(0.5)
    raise RuntimeError('no chrome')
proc,wsurl=start(9699,'/tmp/cdp-watch2')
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
    if r['result'].get('exceptionDetails'): return 'EXC:'+json.dumps(r['result']['exceptionDetails'])[:200]
    return r['result'].get('result',{}).get('value')
def touch(x,y):
    cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/watch/g4-ar-hamza'})
time.sleep(9)
print('rate:', js("document.getElementById('wRate').textContent"))
b=js("(()=>{const e=document.getElementById('wBig'); const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
touch(b['x'],b['y']); time.sleep(3)
print('diag:', js("(()=>{const a=window.__QP.base; return {src:a.getAttribute('src'), err:a.error?a.error.code:null, ns:a.networkState, rs:a.readyState, muted:a.muted, vol:a.volume};})()"))
print('audio state:', js("(()=>{const a=window.__QP&&window.__QP.base; return a? {rate:a.playbackRate, dur:Math.round(a.duration||0), t:Math.round(a.currentTime), paused:a.paused}:'none';})()"))
print('play attempt:', js("(()=>{try{const p=window.__QP.base.play(); return p&&p.catch? 'promise':'void';}catch(e){return 'throw '+e.message;}})()"))
time.sleep(2)
print('after play:', js("(()=>{const a=window.__QP.base; return {t:Math.round(a.currentTime), paused:a.paused, err:a.error?a.error.code:null};})()"))
# jump to just past the second boundary
print('seek:', js("(()=>{const a=window.__QP.base; const c=window.__WATCH.cum; if(!a.duration) return 'no dur'; a.currentTime=c[1]*a.duration+0.6; return Math.round(a.currentTime);})()"))
time.sleep(2)
print('hold visible:', js("(()=>{const h=document.getElementById('wHold'); return h? (!h.hidden): null;})()"))
print('panel:', js("(()=>{const h=document.getElementById('wHold'); return h&&!h.hidden? h.innerText.replace(/\\n+/g,' | ').slice(0,220):'none';})()"))
print('paused now:', js("window.__QP.base.paused"))
d=cmd('Page.captureScreenshot',{'format':'png'})['result']['data']
open('/downloads/m390-watch-hold.png','wb').write(base64.b64decode(d))
# answer the question then continue
print('answered:', js("(()=>{const b=document.querySelector('.hold-opt'); if(!b) return 'no opt'; b.click(); return document.getElementById('holdFb').innerText.slice(0,90);})()"))
time.sleep(1)
js("document.getElementById('holdGo').click()")
time.sleep(2)
print('after continue: paused=', js("window.__QP.base.paused"), 'hold=', js("document.getElementById('wHold').hidden"))
proc.terminate()
