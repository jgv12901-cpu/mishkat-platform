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
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/?adhan=test#/qisas/salih'})
time.sleep(6)
js("localStorage.removeItem('mk_adhan_off')")
time.sleep(1)
b=js("(()=>{const e=document.getElementById('qsListen'); if(!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
print('btn pos',b)
touch(b['x'],b['y']); time.sleep(3)
print('story playing:',js("(()=>({btn:document.getElementById('qsListen').textContent.trim(), part:window.__QSA?window.__QSA.parts[0]:null}))()"))
print('hook:',js("(()=>{const el=window.__QP.el; const op=el.pause.bind(el); el.pause=function(){window.__PAUSECALL=(new Error()).stack||'x'; return op();}; const oplay=el.play.bind(el); el.play=function(){window.__PLAYCALL=1; return oplay();}; return 'ok';})()"))
# fire adhan like real prayer time
print('adhan fire:',js("(()=>{try{window.MK_PR.play('asr');return 'ok'}catch(e){return String(e)}})()"))
time.sleep(2.5)
print('bubble:',js("(()=>{const b=document.getElementById('adhanBubble'); if(!b) return 'none'; return {html:b.innerText.replace(/\\n/g,' | '), resume:!!document.getElementById('adhanResume')};})()"))
print('pausecall:',js("(()=>String(window.__PAUSECALL||'none').split('\\n').slice(0,4).join(' < '))()"))
print('preempt:',js("(()=>{const p=window.__MK_PREEMPTED; return p?{src:String(p.src).split('/').pop(),t:Math.round(p.t)}:'none';})()"))
print('story after adhan:',js("(()=>({btn:document.getElementById('qsListen').textContent.trim()}))()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-adhan-resume.png','wb').write(__import__('base64').b64decode(shot['result']['data']))
# tap resume
rb=js("(()=>{const e=document.getElementById('adhanResume'); const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
touch(rb['x'],rb['y']); time.sleep(3)
print('after resume:',js("(()=>{const ad=window.MK_PR&&null; return {btn:document.getElementById('qsListen').textContent.trim(), bubble:!!document.getElementById('adhanBubble'), adhanPaused:true};})()"))
print('story el state:',js("(()=>{const el=window.__QSA&&window.__QSA.el; return el?{src:String(el.currentSrc||el.src).split('/').pop(),paused:el.paused,t:Math.round(el.currentTime*10)/10}:'none';})()"))
time.sleep(1)
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-adhan-resumed.png','wb').write(__import__('base64').b64decode(shot['result']['data']))
proc.terminate()
