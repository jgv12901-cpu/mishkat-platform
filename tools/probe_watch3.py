import json,sys,time,base64,subprocess,urllib.request
sys.path.insert(0,'tools')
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
        except Exception: time.sleep(0.5)
proc,wsurl=start(9701,'/tmp/cdp-w3')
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
    if r['result'].get('exceptionDetails'): return 'EXC:'+json.dumps(r['result']['exceptionDetails'])[:150]
    return r['result'].get('result',{}).get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/watch/g4-ar-hamza'})
time.sleep(9)
print('cum:', js("JSON.stringify(window.__WATCH.cum.map(x=>Math.round(x*100)/100))"))
js("window.__QP.base.play()"); time.sleep(1.5)
print('t0:', js("Math.round(window.__QP.base.currentTime)"))
# seek past the 2nd boundary
time.sleep(11)
print('hold:', js("(()=>{const h=document.getElementById('wHold'); return h&&!h.hidden;})()"), '| paused:', js("window.__QP.base.paused"), '| t:', js("Math.round(window.__QP.base.currentTime)"))
print('panel:', js("(()=>{const h=document.getElementById('wHold'); return h&&!h.hidden? h.innerText.replace(/\\n+/g,' | ').slice(0,200):'none';})()"))
d=cmd('Page.captureScreenshot',{'format':'png'})['result']['data']
open('/downloads/m390-watch-hold.png','wb').write(base64.b64decode(d))
print('answer:', js("(()=>{const b=document.querySelector('.hold-opt'); if(!b) return 'no opt'; b.click(); return document.getElementById('holdFb').innerText.slice(0,80);})()"))
time.sleep(.8)
js("document.getElementById('holdGo').click()"); time.sleep(2)
print('resumed:', js("(()=>{const a=window.__QP.base; return {paused:a.paused, t:Math.round(a.currentTime), rate:a.playbackRate, hold:document.getElementById('wHold').hidden};})()"))
proc.terminate()
