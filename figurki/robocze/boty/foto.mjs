// node foto.mjs <repo root> <out prefix> <scenario.js> : opens the game (seeded random), runs the scenario, which calls foto('name')
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const [,,ROOT,OUT,SCN]=process.argv, S=path.dirname(SCN), T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{fs.readFile(path.join(ROOT,decodeURIComponent(q.url.split('?')[0])),(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(q.url.split('?')[0])]||'application/octet-stream'});s.end(d)})});
await new Promise(r=>srv.listen(0,'127.0.0.1',r)); const P=srv.address().port;
let ch,c; const profile=[], log=[], zz=ms=>new Promise(r=>setTimeout(r,ms)), W=+process.env.W||440,H=+process.env.H||798; process.on('exit',()=>ch?.kill());
const sprzataj=async()=>{for(let i=0;i<12;i++){try{for(const d of profile)fs.rmSync(d,{recursive:true,force:true});return}catch{await zz(250)}}}; // przeglądarka testu ma ok. 30 MB: bez tego dysk zapełnia się po kilku tysiącach zdjęć
const wlacz=async()=>{ // true, gdy strona zaczęła się ładować
const prof=fs.mkdtempSync((process.env.TEMP||'/tmp')+'/prof_'); profile.push(prof); ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--mute-audio','--no-first-run','--no-proxy-server','--enable-features=NetworkServiceInProcess2',`--user-data-dir=${prof}`,'--remote-debugging-port=0','about:blank'],{stdio:'ignore'});
let t,DP; for(let i=0;i<80&&!t;i++){await zz(250);try{DP??=+fs.readFileSync(prof+'/DevToolsActivePort','utf8').split('\n')[0];t=(await(await fetch(`http://127.0.0.1:${DP}/json`)).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r); let id=0; const p={};
ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id)p[m.id]?.(m.result||m); else if(m.method==='Runtime.exceptionThrown')log.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)); else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')log.push('ERR '+m.params.args.map(a=>a.value||a.description).join(' '))};
c=(method,params={})=>new Promise(r=>{p[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await c('Runtime.enable');await c('Page.enable');await c('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:3,mobile:true});
await c('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.fig_jezyk||='pl'}catch{} /* testy są po polsku */ {let a=${process.env.SEED||7};window.__ziarno=n=>{a=n};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}`});
return !!await Promise.race([c('Page.navigate',{url:`http://127.0.0.1:${P}/figurki/index.html?test`}),zz(9000)]);
};
// Chrome odpalony obok wielu innych potrafi nie wysłać ani jednego zapytania: wtedy świeża przeglądarka
for(let i=0;!await wlacz();i++){ if(i>8){console.log('BLAD Chrome nie wczytuje strony'); ch.kill(); await sprzataj(); process.exit(1)} ch.kill(); }
const ev=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text); return r.result?.value};
for(let i=0;i<120;i++){await zz(250); if(await ev(`typeof dociagniete!=='undefined'&&!!dociagniete&&!!document.querySelector('#start')&&!$('start').hidden`).catch(()=>0))break}
const foto=async(n,clip)=>{const r=await c('Page.captureScreenshot',clip?{clip:{...clip,scale:1}}:{});fs.writeFileSync(`${OUT}${n}.png`,Buffer.from(r.data,'base64'));console.log('foto',n)};
try{ const f=(await import('file:///'+SCN)).default; await f({ev,foto,zz,c}); }catch(e){console.log('BLAD',e.message)}
console.log(log.length?[...new Set(log)].slice(0,8).join('\n'):'bez bledow skryptu'); c('Browser.close'); await zz(700); ch.kill(); await sprzataj(); process.exit(0);
