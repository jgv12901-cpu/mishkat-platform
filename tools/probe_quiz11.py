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
proc,wsurl=start(9736,'/tmp/cdp-eg')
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
for route,name in [('#/quiz/g8-sc-mushkila-q','m390-quiz-inter')]:
    cmd('Page.navigate',{'url':B+route}); time.sleep(8)
    print(route, '=>', js("(()=>({secs:[...document.querySelectorAll('.section-title')].map(x=>x.innerText.replace(/\\n/g,' | ')), h1:(document.querySelector('h1')||{}).innerText||'', titles:[...document.querySelectorAll('strong')].map(x=>x.innerText.trim()).filter(x=>x).slice(0,10), pdfs:[...document.querySelectorAll('a[href$=\".pdf\"]')].map(a=>a.getAttribute('href'))}))()"))
    js("(()=>{const e=document.querySelector('.orderbox');if(e){e.scrollIntoView({block:'center'});return 'scrolled';}return 'no orderbox';})()")
    import time as _t; _t.sleep(1)
    print('q count:', js("document.querySelectorAll('[data-q]').length"))
    shot('/downloads/'+name+'.png')
proc.terminate()
