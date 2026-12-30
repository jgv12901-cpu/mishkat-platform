import subprocess,json,sys,time,urllib.request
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
proc,wsurl=start(9713,'/tmp/cdp-q4')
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
def touch(x,y):
    cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
for n in [1]:
    cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/%d'%n})
    time.sleep(6)
    js("localStorage.setItem('mk_adhan_off','1')")
    print('title:',js("(()=>document.querySelector('h1')?document.querySelector('h1').textContent.trim():'')()"))
    print('listen btn:',js("(()=>{const b=document.getElementById('bkListen'); return b?b.textContent.trim():'none';})()"))
    b=js("(()=>{const e=document.getElementById('bkListen'); if(!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
    if not b: print('NO BTN'); continue
    touch(b['x'],b['y']); time.sleep(3)
    print('player:',js("(()=>{const p=document.querySelector('.bk-player'); if(!p) return 'none'; const el=window.__BKP.el; return {title:p.querySelector('.bk-title').textContent, ch:p.querySelector('.bk-ch').textContent, paused:el.paused, t:Math.round(el.currentTime*10)/10, src:String(el.currentSrc||el.src).split('/').pop(), w:p.querySelector('.bk-bar i').style.width};})()"))
    shot=cmd('Page.captureScreenshot',{'format':'png'})
    import base64
    open('/downloads/m390-book-player.png','wb').write(base64.b64decode(shot['result']['data']))
    # pause test
    pb=js("(()=>{const e=document.querySelector('.bk-play'); const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
    touch(pb['x'],pb['y']); time.sleep(1.5)
    print('after pause:',js("(()=>({paused:window.__BKP.el.paused, label:document.querySelector('.bk-play').textContent}))()"))
    touch(pb['x'],pb['y']); time.sleep(2)
    print('after resume:',js("(()=>({paused:window.__BKP.el.paused, t:Math.round(window.__BKP.el.currentTime*10)/10}))()"))
    print('saved:',js("(()=>localStorage.getItem('mk_bk_bk-kalila'))()"))
proc.terminate()
