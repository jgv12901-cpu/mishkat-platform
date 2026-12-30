import subprocess,json,sys,time,urllib.request,base64,urllib.parse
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
proc,wsurl=start(9741,'/tmp/cdp-sr')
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
def touch(x,y):
    cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    time.sleep(0.08)
    cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
B='https://mishkat.mishkat-edu.workers.dev/'
QUERIES=[('مذكرة رياضيات رابع','q1-memo'),('كليلة ودمنة','q2-book'),('قصة يوسف','q3-story'),('زقزقة الفيل الوردي','q4-none')]
for q,tag in QUERIES:
    url=B+'#/search/'+urllib.parse.quote(q)
    cmd('Page.navigate',{'url':url}); time.sleep(7)
    info=js("(()=>{const c=document.querySelector('.sr-count');const rows=[...document.querySelectorAll('a.sr-row')];const groups=[...document.querySelectorAll('.sr-group h2')].map(h=>h.innerText.trim());return {count:c?c.innerText.trim():'',empty:!!document.querySelector('.sr-empty'),groups:groups,rows:rows.slice(0,6).map(a=>({t:a.querySelector('strong').innerText.trim(),s:(a.querySelector('small')||{}).innerText||'',h:a.getAttribute('href')})),n:rows.length};})()")
    print('==',q,'=>',json.dumps(info,ensure_ascii=False)[:600])
    shot('/downloads/m390-search-%s.png'%tag)
    if info['n']:
        r=js("(()=>{const a=document.querySelector('a.sr-row');a.scrollIntoView({block:'center'});const b=a.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,href:a.getAttribute('href'),title:a.querySelector('strong').innerText.trim()};})()")
        time.sleep(0.4)
        touch(r['x'],r['y']); time.sleep(4)
        print('   tap ->', json.dumps(js("(()=>({hash:location.hash,h1:(document.querySelector('h1')||{}).innerText||''}))()"),ensure_ascii=False), 'expected', r['href'])
        shot('/downloads/m390-search-%s-opened.png'%tag)
proc.terminate()
