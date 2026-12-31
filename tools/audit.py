import subprocess,json,time,urllib.request,base64,sys,re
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
proc,wsurl=start(9801,'/tmp/cdp-audit')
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
cmd('Page.enable'); cmd('Runtime.enable'); cmd('Log.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
B='https://mishkat.mishkat-edu.workers.dev/'
routes=['#'+r if r.startswith('/') else r for r in sys.argv[1:]]
out=[]
for route in routes:
    cmd('Page.navigate',{'url':B+route}); time.sleep(6)
    info=js("(()=>{const app=document.getElementById('app');const txt=(app&&app.innerText)||'';return {h1:(document.querySelector('h1')||{}).innerText||'',len:txt.length,txt:txt.slice(0,3000),h1n:document.querySelectorAll('h1').length,seo:(document.getElementById('seo-text')?(document.getElementById('seo-text').offsetParent!==null?'visible':'hidden'):'none'),cards:document.querySelectorAll('.sec-tile,.note-tile,.bk-row,.card').length};})()")
    if not isinstance(info,dict):
        print(json.dumps({'route':route,'error':'eval-failed'},ensure_ascii=False),flush=True); continue
    import re as _re
    m=_re.search(r'(تعذّر[^\n]{0,40}|لا يوجد[^\n]{0,40}|حدث خطأ[^\n]{0,40}|غير متاح[^\n]{0,40}|\b404\b)', info['txt'])
    info['bad']=bool(m); info['snippet']=(m.group(0) if m else info['txt'][:100])
    out.append({'route':route, **info})
    print(json.dumps({'route':route,'h1':info['h1'],'len':info['len'],'bad':info['bad'],'cards':info['cards'],'snippet':info.get('snippet','')[:90],'seo':info.get('seo'),'h1n':info.get('h1n')},ensure_ascii=False),flush=True)
json.dump(out,open('/tmp/audit.json','w'),ensure_ascii=False)
proc.terminate()
