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
proc,wsurl=start(9731,'/tmp/cdp-n2')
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
def shot(path):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open(path,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
B='https://mishkat.mishkat-edu.workers.dev/'
def go(h,w=8):
    cmd('Page.navigate',{'url':B+h}); time.sleep(w)
go('#/notes/g1',9)
print('g1:',js("(()=>[...document.querySelectorAll('a[href$=\".pdf\"] strong')].map(x=>x.innerText))()"))
shot('/downloads/m390-notes-g1.png')
go('#/notes/g12',9)
print('g12:',js("(()=>({n:document.querySelectorAll('a[href$=\".pdf\"]').length, first:[...document.querySelectorAll('a[href$=\".pdf\"] strong')].slice(0,4).map(x=>x.innerText)}))()"))
proc.terminate()
