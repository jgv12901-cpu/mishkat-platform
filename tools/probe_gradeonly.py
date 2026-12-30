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
proc,wsurl=start(9727,'/tmp/cdp-go')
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
def go(h,wait=7):
    cmd('Page.navigate',{'url':B+h}); time.sleep(wait)
go('#/grade/g4',8)
print('grade4 tiles:',js("(()=>[...document.querySelectorAll('.note-tile strong')].map(x=>x.innerText))()"))
shot('/downloads/m390-grade4-tiles.png')
go('#/books',7)
print('books picker:',js("(()=>[...document.querySelectorAll('.note-tile strong')].map(x=>x.innerText).slice(0,4))()"))
go('#/books/g4',7)
print('books g4:',js("(()=>[...document.querySelectorAll('h3')].map(x=>x.innerText).slice(0,5))()"))
shot('/downloads/m390-books-g4.png')
go('#/notes/g4',7)
print('notes g4:',js("(()=>[...document.querySelectorAll('.note-tile strong')].map(x=>x.innerText))()"))
go('#/summaries/g4',7)
print('sums g4:',js("(()=>({heads:[...document.querySelectorAll('.section-title h2')].map(x=>x.innerText).slice(0,4),cards:document.querySelectorAll('a[href^=\"#/summary/\"]').length}))()"))
go('#/library',7)
print('library:',js("(()=>({heads:[...document.querySelectorAll('.sec-tile strong,.section-title h2')].map(x=>x.innerText),lessonLinks:document.querySelectorAll('a[href^=\"#/lesson/\"]').length}))()"))
shot('/downloads/m390-library.png')
go('#/ulum/adab/0',7)
print('topic colors:',js("(()=>{const b=document.querySelector('.ex-row b'); if(!b) return 'none'; const s=document.querySelector('.ex-row span'); return {b:getComputedStyle(b).color, s:getComputedStyle(s).color};})()"))
shot('/downloads/m390-topic-fixed.png')
go('#/note/g4-ma',7)
print('note g4-ma:',js("(()=>({h1:(document.querySelector('h1,.note-sub')||{}).innerText, err:!!document.querySelector('.err')}))()"))
proc.terminate()
