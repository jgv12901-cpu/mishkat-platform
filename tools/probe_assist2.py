import subprocess,json,sys,time,urllib.request,base64
sys.path.insert(0,'tools')
from cdp import WS
def start(port, profile):
    subprocess.run(['rm','-rf',profile])
    p=subprocess.Popen(['google-chrome','--headless=new','--disable-gpu','--no-sandbox','--hide-scrollbars',
        '--user-data-dir='+profile,'--remote-debugging-port=%d'%port,'--window-size=390,844','about:blank'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            v=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json/version'%port,timeout=2))
            return p, v['webSocketDebuggerUrl']
        except Exception: time.sleep(0.5)
proc,wsurl=start(9725,'/tmp/cdp-ast2')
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
def shot(path):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open(path,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/assistant'})
time.sleep(10)
print('ask:',js("(()=>{const ta=document.getElementById('q'); if(!ta) return 'no input'; ta.value='مذكرة الكسور للصف الرابع'; const f=document.getElementById('aiform'); f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true})); return 'sent';})()"))
time.sleep(16)
print('links:',js("(()=>{const a=[...document.querySelectorAll('.ai-link')]; return {count:a.length, items:a.map(x=>({t:x.innerText.slice(0,40).replace(/\\n/g,' '),h:x.getAttribute('href')}))};})()"))
shot('/downloads/m390-assist-links.png')
print('tap:',js("(()=>{const a=document.querySelector('.ai-link'); if(!a) return 'none'; const r=a.getBoundingClientRect(); window.__tap=[r.x+r.width/2, r.y+r.height/2]; a.scrollIntoView({block:'center'}); const r2=a.getBoundingClientRect(); window.__tap=[r2.x+r2.width/2, r2.y+r2.height/2]; return {href:a.getAttribute('href'), x:window.__tap[0], y:window.__tap[1]};})()"))
time.sleep(1)
p=js("window.__tap")
if p: touch(p[0],p[1])
time.sleep(6)
print('after tap:',js("(()=>({hash:location.hash,h1:(document.querySelector('h1')||{}).innerText, hasContent:document.body.innerText.length>500}))()"))
shot('/downloads/m390-assist-link-opened.png')
proc.terminate()
