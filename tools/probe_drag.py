import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9511,'/tmp/cdp-drag')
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
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:200]
    return r['result'].get('result',{}).get('value')
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/295-01'})
time.sleep(8)
r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
for ev in ('mousePressed','mouseReleased'):
    cmd('Input.dispatchMouseEvent',{'type':ev,'x':r['x'],'y':r['y'],'button':'left','clickCount':1})
time.sleep(4)
js("location.hash='#/'"); time.sleep(3)
pos0=js("(()=>{const b=document.getElementById('audioBubble').getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)};})()")
print('before drag', pos0, 'time label:', js("(document.getElementById('abTime')||{}).textContent"))
# سحب باللمس
x0,y0=pos0['x']+29,pos0['y']+29
cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
for i in range(1,9):
    cmd('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+i*30,'y':y0-i*45}]})
    time.sleep(0.05)
cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
time.sleep(1.5)
pos1=js("(()=>{const b=document.getElementById('audioBubble').getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y)};})()")
print('after drag', pos1, 'saved:', js("localStorage.getItem('mk_bubble_pos')"), 'cls:', js("document.getElementById('audioBubble').className"))
print('time label:', js("(document.getElementById('abTime')||{}).textContent"))
shot('m390-bubble-drag.png')
# لمسة بدون سحب تفتح التحكم
cx,cy=pos1['x']+29,pos1['y']+29
cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy}]})
cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
time.sleep(1.5)
print('after tap:', js("(()=>{const b=document.getElementById('audioBubble');return b.className+' | '+b.innerText.replace(/\\s+/g,' ').slice(0,60);})()"))
shot('m390-bubble-tap.png')
proc.terminate()
