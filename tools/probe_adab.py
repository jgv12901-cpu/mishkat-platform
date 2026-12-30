import subprocess,json,sys,time,urllib.request,base64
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
proc,wsurl=start(9721,'/tmp/cdp-adab')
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
    s=cmd('Page.captureScreenshot',{'format':'png','captureBeyondViewport':True})
    open(path,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/index/%D8%A3%D8%AF%D8%A8'})
time.sleep(12)
print('hub:',js("(()=>{const h=[...document.querySelectorAll('.section-title h2')].map(x=>x.innerText);const tiles=[...document.querySelectorAll('.note-tile strong')].map(x=>x.innerText);const bk=[...document.querySelectorAll('.bk-row .bk-t strong')].map(x=>x.innerText);return {hash:location.hash,heads:h,tileCount:tiles.length,firstTiles:tiles.slice(0,3),books:bk};})()"))
print('noGradeLessons:',js("document.querySelectorAll('a[href^=\"#/lesson/\"]').length"))
shot('/downloads/m390-adab-hub.png')
# open a topic
print('topic:',js("(()=>{const a=document.querySelector('a[href^=\"#/ulum/adab/\"]'); if(!a) return 'none'; a.click(); return a.getAttribute('href');})()"))
time.sleep(6)
print('topicPage:',js("(()=>({hash:location.hash,h1:(document.querySelector('h1')||{}).innerText,paras:document.querySelectorAll('.card p').length}))()"))
shot('/downloads/m390-adab-topic.png')
# open new book 300
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/300'})
time.sleep(10)
print('book300:',js("(()=>({hash:location.hash,title:(document.querySelector('h1')||{}).innerText,textLen:(document.querySelector('main,#app,.reader,.bk-read')||document.body).innerText.length}))()"))
shot('/downloads/m390-adab-book300.png')
proc.terminate()
