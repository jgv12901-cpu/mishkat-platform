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
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/'})
time.sleep(6)
js("localStorage.setItem('mk_adhan_off','1')")
print('signup:',js("(async()=>{const r=await fetch('/api/st/signup',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({name:'طالب تجربة العرض',grade:'g7',age:13,password:'test1234'})}); const d=await r.json(); return r.status+' '+(d.error||d.user&&d.user.name);})()"))
time.sleep(1)
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/messages'})
cmd('Page.reload'); time.sleep(7)
js("location.hash='#/messages'"); time.sleep(6)
print('page:',js("(()=>{const w=document.querySelector('.ig-wrap'); return {wrap:!!w, side:!!document.querySelector('.ig-side'), search:!!document.getElementById('dmSearch'), items:document.querySelectorAll('.ig-item').length, txt:document.body.innerText.slice(0,120).replace(/\\n/g,' | ')};})()"))
import base64
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-chat-list.png','wb').write(base64.b64decode(shot['result']['data']))
print('reg:',js("(async()=>{const r=await fetch('/api/st/me',{credentials:'include'}); const d=await r.json().catch(()=>({})); return JSON.stringify(d).slice(0,120);})()"))
proc.terminate()
