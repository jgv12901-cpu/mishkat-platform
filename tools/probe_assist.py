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
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/assistant'})
time.sleep(7)
js("localStorage.setItem('mk_adhan_off','1')")
print('shell:',js("(()=>{const w=document.querySelector('.ig-assist'); const h=document.querySelector('.ig-assist .ig-head'); const t=document.querySelector('.dm-thread'); const f=document.querySelector('.dm-send'); return {wrap:!!w, head:h?h.innerText.replace(/\\n/g,' | '):null, thread:!!t, form:!!f, bubbles:document.querySelectorAll('.ig-assist .msg').length, mainDisplay:getComputedStyle(document.querySelector('.ig-main')).display, sideDisplay:getComputedStyle(document.querySelector('.ig-side')).display};})()"))
print('ask:',js("(()=>{const ta=document.getElementById('q'); if(!ta) return 'no input'; ta.value='إيه عاصمة السعودية؟'; const f=document.getElementById('aiform'); f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true})); return 'sent';})()"))
time.sleep(14)
print('after:',js("(()=>{const ms=[...document.querySelectorAll('.ig-assist .msg')].map(m=>({cls:m.className,txt:m.innerText.slice(0,60).replace(/\\n/g,' ')})); const u=document.querySelector('.ig-assist .msg.user'); return {count:ms.length, last:ms.slice(-2), userBg:u?getComputedStyle(u).backgroundImage.slice(0,40):null};})()"))
import base64
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-assistant-ig.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
