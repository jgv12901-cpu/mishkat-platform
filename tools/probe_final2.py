import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9681,'/tmp/cdp-f2')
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
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:200]
    return r['result'].get('result',{}).get('value')
def touch(x,y):
    cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/lesson/g4-ar-alif-layyina-g4'})
time.sleep(9)
txt=js("document.querySelector('main').innerText")
print('has old contradiction:', 'وهي مقصورة لأنها خماسية' in txt, '| has new rule:', 'إلا إذا سُبقت بياء' in txt or 'سبقتها ياء' in txt)
print('sample:', txt[txt.find('في الأفعال الثلاثية'):txt.find('في الأفعال الثلاثية')+180].replace('\n',' '))
shot('m390-alif-lesson.png')
# كارت الصوت مع X
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/295-10'})
time.sleep(8)
r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
touch(r['x'],r['y']); time.sleep(3)
js("location.hash='#/sheer'"); time.sleep(2)
b=js("(()=>{const b=document.getElementById('audioBubble'); const r=b.getBoundingClientRect(); return {x:Math.round(r.x+29),y:Math.round(r.y+29)};})()")
touch(b['x'],b['y']); time.sleep(1)
shot('m390-x-card.png')
print('card:', js("document.getElementById('audioCard').className"), '| X size:', js("(()=>{const r=document.getElementById('abClose').getBoundingClientRect(); return Math.round(r.width)+'x'+Math.round(r.height);})()"))
proc.terminate()
