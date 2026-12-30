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
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/1'})
time.sleep(6)
print('api book:',js("(async()=>{const r=await fetch('/api/library/book/1'); const d=await r.json(); return {id:d.book&&d.book.id, n:d.book&&d.book.n, kind:d.book&&d.book.kind, parts:d.book&&d.book.parts};})()"))
print('index:',js("(async()=>{const r=await fetch('/books-audio/index.json',{cache:'no-store'}); const d=await r.json(); return d.books.map(b=>({id:b.id,n:b.n,ch:b.chapters.length,p0:(b.chapters[0].parts||[]).length}));})()"))
print('fn exists:',js("typeof bkFindAudio"))
print('ab:',js("(async()=>{const r=await fetch('/api/library/book/1'); const d=await r.json(); const idx=await booksAudioIndex(); const ab=bkFindAudio(idx,d.book); return ab?ab.id:null;})()"))
proc.terminate()
