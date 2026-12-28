import subprocess, json, os, sys, time, urllib.parse, shutil, tempfile
OUT=os.path.dirname(os.path.abspath(__file__)); CH=r'C:\Program Files\Google\Chrome\Application\chrome.exe'
jobs=json.load(open(os.path.join(OUT,sys.argv[1]))); lim=float(sys.argv[2]); par=int(sys.argv[3]) if len(sys.argv)>3 else 6
kol=list(enumerate(jobs)); act=[]; t0=time.time()
while kol or act:
    while kol and len(act)<par:
        time.sleep(1.5); i,j=kol.pop(0); f=os.path.join(OUT,j['n']+'.json')
        if os.path.exists(f): os.remove(f)
        d=tempfile.mkdtemp(prefix='wizz_'); u='http://127.0.0.1:8161/figurki/index.html?test&seed=%d&job=%s'%(j.get('seed',i+1),urllib.parse.quote(json.dumps(j)))
        act.append((subprocess.Popen([CH,'--headless=new','--mute-audio','--no-first-run','--disable-gpu','--user-data-dir='+d,'--window-size=412,915',u],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL),f,d,j['n'],time.time()))
    time.sleep(1)
    for a in act[:]:
        p,f,d,n,t=a
        if os.path.exists(f) or time.time()-t>lim:
            print(n,'ok' if os.path.exists(f) else 'TIMEOUT',round(time.time()-t),flush=True); time.sleep(.3); subprocess.run(['taskkill','/F','/T','/PID',str(p.pid)],capture_output=True); act.remove(a); time.sleep(.5); shutil.rmtree(d,ignore_errors=True)
