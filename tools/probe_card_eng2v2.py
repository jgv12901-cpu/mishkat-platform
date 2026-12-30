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
proc,wsurl=start(9752,'/tmp/cdp-eng2v2')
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
def shot(path,full=False):
    s=cmd('Page.captureScreenshot',{'format':'png','captureBeyondViewport':full})
    open(path,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/notes/g4'}); time.sleep(9)
print(js("(()=>{const a=[...document.querySelectorAll('.note-tile')].find(x=>x.innerText.includes('الإنجليزية — الترم الثاني'));if(!a)return 'not found';a.scrollIntoView({block:'center'});return a.innerText.replace(/\\n/g,' | ')+' :: '+a.getAttribute('href')})()"))
time.sleep(2)
shot('/downloads/m390-g4-eng2v2-card.png')
# tap it via touch to confirm it opens
r=js("(()=>{const a=[...document.querySelectorAll('.note-tile')].find(x=>x.innerText.includes('الإنجليزية — الترم الثاني'));const b=a.getBoundingClientRect();return [Math.round(b.x+b.width/2),Math.round(b.y+b.height/2)]})()")
print('center',r)
cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':r[0],'y':r[1]}]})
cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
time.sleep(6)
print('tabs',js("1") and cmd('Target.getTargets')['result']['targetInfos'][-1].get('url'))
proc.terminate()
