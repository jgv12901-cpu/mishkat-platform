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
cmd('Emulation.setDeviceMetricsOverride',{'width':1200,'height':800,'deviceScaleFactor':1,'mobile':False})
cmd('Page.navigate',{'url':'file:///tmp/ig-test.html'})
time.sleep(4)
print('layout:',js("(()=>{const w=document.querySelector('.ig-wrap'); const cs=getComputedStyle(w); const side=document.querySelector('.ig-side').getBoundingClientRect(); const main=document.querySelector('.ig-main').getBoundingClientRect(); return {display:cs.display, cols:cs.gridTemplateColumns, sideW:Math.round(side.width), mainW:Math.round(main.width), bubbles:document.querySelectorAll('.dm-b').length};})()"))
import base64
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/desk-chat-2col.png','wb').write(base64.b64decode(shot['result']['data']))
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'file:///tmp/ig-test.html'})
time.sleep(3)
print('mobile:',js("(()=>{const m=document.querySelector('.ig-main'); return {mainDisplay:getComputedStyle(m).display, wrap:getComputedStyle(document.querySelector('.ig-wrap')).display};})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-chat-thread.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
