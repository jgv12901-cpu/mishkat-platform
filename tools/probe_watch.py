import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9697,'/tmp/cdp-watch')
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
    if r['result'].get('exceptionDetails'): return 'EXC:'+json.dumps(r['result']['exceptionDetails'])[:200]
    return r['result'].get('result',{}).get('value')
def touch(x,y):
    cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/watch/g4-ar-hamza'})
time.sleep(9)
print('rate btn:', js("document.getElementById('wRate') && document.getElementById('wRate').textContent"))
b=js("(()=>{const e=document.getElementById('wBig'); const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
touch(b['x'],b['y']); time.sleep(3)
print('playing:', js("(()=>{const as=[...document.querySelectorAll('audio')]; return as.map(a=>({id:a.id, src:(a.getAttribute('src')||'').slice(-40), rate:a.playbackRate, t:Math.round(a.currentTime), paused:a.paused}));})()"))
for i in range(12):
    st=js("(()=>{const h=document.getElementById('wHold'); const a=[...document.querySelectorAll('audio')].find(x=>x.getAttribute('src')); return {hold: h && !h.hidden, t: Math.round(a?a.currentTime:0), paused: a?a.paused:null, scene: window.__WATCH?window.__WATCH.scene():null};})()")
    if st and st.get('hold'): print('PAUSED at',st); break
    time.sleep(2)
print('panel text:', js("(()=>{const h=document.getElementById('wHold'); return h && !h.hidden ? h.innerText.slice(0,180) : 'none';})()"))
d=cmd('Page.captureScreenshot',{'format':'png'})['result']['data']
open('/downloads/m390-watch-hold.png','wb').write(base64.b64decode(d))
print('saved')
proc.terminate()
