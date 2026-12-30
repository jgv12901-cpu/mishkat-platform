import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9661,'/tmp/cdp-resume')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=150):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    t0=time.time()
    while True:
        r=ws.recv()
        if r.get('id')==mid: return r
        if time.time()-t0>timeout: raise TimeoutError(m)
def js(e):
    r=cmd('Runtime.evaluate',{'expression':e,'returnByValue':True,'awaitPromise':True})
    if r.get('exceptionDetails') if False else r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:200]
    return r['result'].get('result',{}).get('value')
def tap(x,y):
    for ev in ('mousePressed','mouseReleased'):
        cmd('Input.dispatchMouseEvent',{'type':ev,'x':x,'y':y,'button':'left','clickCount':1})
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/'})
time.sleep(7)
js("localStorage.setItem('mk_last_lesson', JSON.stringify({id:'g4-ar-hamza', title:'همزتا القطع والوصل', kicker:'لغتي · رابع'})); localStorage.removeItem('mk_resume_off'); location.reload()")
time.sleep(8)
print('card:', js("!!document.getElementById('resumeCard')"), '| X:', js("!!document.getElementById('resumeX')"))
shot('m390-resume-x.png')
r=js("(()=>{const b=document.getElementById('resumeX'); if(!b) return null; const q=b.getBoundingClientRect(); return {x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2)};})()")
if r:
    tap(r['x'],r['y']); time.sleep(1.5)
    print('after X:', js("!!document.getElementById('resumeCard')"), '| flag:', js("localStorage.getItem('mk_resume_off')"))
shot('m390-resume-x-after.png')
proc.terminate()
