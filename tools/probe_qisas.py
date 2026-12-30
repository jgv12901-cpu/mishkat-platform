import json,sys,time,subprocess,urllib.request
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
proc,wsurl=start(9707,'/tmp/cdp-qisas')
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
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
for sid in ['ayyub','dhulqarnayn']:
    cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/qisas/'+sid})
    time.sleep(7)
    js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/استمع|شغل|تشغيل|play/i.test(x.textContent)||x.querySelector('svg')); if(b) b.click(); return 1;})()")
    time.sleep(3)
    print(sid, '| audio:', js("(()=>{const a=document.querySelector('audio')||(window.__QP&&window.__QP.base); return a? {src:(a.getAttribute('src')||'').slice(-30), paused:a.paused, t:Math.round(a.currentTime)} : 'none';})()"))
proc.terminate()
