// Gra wstaje także wtedy, gdy js albo css nie przyjdzie, przyjdzie stary albo stara jest sama strona: raz odświeża się sama (strażnik w index.html, pierwsza linia jezyk.js), a potem pokazuje guzik i nigdy się nie zapętla.
//   node wczytanie.mjs <folder repo> [początek nazw zdjęć]   (część: CO=<wzór nazwy>)
import {spawn} from 'node:child_process'; import crypto from 'node:crypto'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const G = path.join(process.argv[2], 'figurki'), OUT = process.argv[3], CO = new RegExp(process.env.CO || '.'), zz = ms => new Promise(r => setTimeout(r, ms)), czyt = f => fs.readFileSync(path.join(G, f)), skrot = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const T = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2'};
const skroty = (h, nad = {}) => h.replace(/((?:src|href)=")([\w-]+\.(?:js|css))\?v=\w+/g, (m, a, f) => `${a}${f}?v=${skrot(nad[f] || czyt(f))}`); // jak po publikacji, więc test działa też przed nią
const HTML = skroty(czyt('index.html').toString().replace(/\r\n/g, '\n')), NR = +/gra\.js\?v=(\d+)/.exec(HTML)[1], numer = (h, n) => h.replace(`gra.js?v=${NR}"`, `gra.js?v=${n}"`);
const SPRZED = HTML.replace(/<script>[\s\S]*?<\/script>\n/, '').replace(/<script src="(wersje|adres)\.js[^\n]*\n/g, '').replace(/((?:src|href)="[\w-]+\.(?:js|css)\?v=)\w+/g, '$1238'); // strona sprzed strażnika i tabeli adresów
if (/figStraz/.test(SPRZED) || !/figStraz/.test(HTML)) { console.log('ŹLE nie znam strony'); process.exit(1); }
let ch; process.on('exit', () => ch?.kill()); const profile = [], prof = () => { const d = fs.mkdtempSync((process.env.TEMP || '/tmp') + '/prof_'); profile.push(d); return d; };
async function chrome() {
  const p = prof(); ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--no-proxy-server', '--enable-features=NetworkServiceInProcess2', `--user-data-dir=${p}`, '--remote-debugging-port=0', 'about:blank'], {stdio: 'ignore'});
  let P, v; for (let i = 0; i < 100 && !v; i++) { await zz(250); try { P ??= +fs.readFileSync(p + '/DevToolsActivePort', 'utf8').split('\n')[0]; v = await (await fetch(`http://127.0.0.1:${P}/json/version`)).json(); } catch {} } if (!v) return null;
  const ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const cz = {}, sl = new Set(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { cz[m.id]?.(m.error ? {blad: m.error.message} : m.result); delete cz[m.id]; } else for (const f of sl) f(m); };
  return {sl, s: (method, params = {}, sessionId) => new Promise(r => { cz[++id] = r; ws.send(JSON.stringify({id, method, params, sessionId})); })};
}
let b = null, zle = 0;
async function proba(n, o) { // o.serwer(plik, który raz, zapytanie): treść, 503 albo nic (zwykły plik)
  if (!CO.test(n)) return; const ile = {}, srv = http.createServer((q, s) => {
    const f = decodeURIComponent(q.url.split('?')[0]).replace(/^\/figurki\//, '') || 'index.html'; ile[f] = (ile[f] || 0) + 1; let r = o.serwer(f, ile[f], q); if (r === 'brak') return q.socket.destroy(); /* nie ma internetu */ if (r === 503) { s.writeHead(503, {'cache-control': 'no-store'}); return s.end('nie teraz'); }
    if (r instanceof Promise) return; try { r ??= f === 'index.html' ? HTML : czyt(f); } catch { s.writeHead(404); return s.end(); } const et = '"' + skrot(r) + '"', h = {'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': o.bez ? 'no-store' : 'max-age=600', etag: et}; if (q.headers['if-none-match'] === et && !o.bez) { s.writeHead(304, h); return s.end(); } s.writeHead(200, h); s.end(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/figurki/index.html${o.q || ''}`;
  for (let k = 0; ; k++) { // Chrome odpalony obok wielu innych potrafi nie wysłać ani jednego zapytania: wtedy świeża przeglądarka
    b ||= await chrome(); if (!b) { if (k > 6) throw Error('Chrome nie wstaje'); continue; }
    const {browserContextId} = await b.s('Target.createBrowserContext'), {targetId} = await b.s('Target.createTarget', {url: 'about:blank', browserContextId}), {sessionId} = await b.s('Target.attachToTarget', {targetId, flatten: true}), c = (m, p) => b.s(m, p, sessionId); let nav = 0;
    b.sl.clear(); b.sl.add(m => { if (m.sessionId === sessionId && m.method === 'Page.frameNavigated' && !m.params.frame.parentId && /figurki/.test(m.params.frame.url)) nav++; }); await c('Page.enable'); await c('Runtime.enable'); await c('Emulation.setDeviceMetricsOverride', {width: 390, height: 700, deviceScaleFactor: 1, mobile: true}); await c('Page.addScriptToEvaluateOnNewDocument', {source: `try{localStorage.fig_jezyk||='${o.jezyk || 'pl'}'}catch{}`});
    if (!await Promise.race([c('Page.navigate', {url}), zz(9000)])) { ch.kill(); b = null; if (k > 6) throw Error('Chrome nie wczytuje strony'); continue; }
    const ev = async x => { const r = await c('Runtime.evaluate', {expression: x, awaitPromise: true, returnByValue: true}); return r.blad || r.exceptionDetails ? undefined : r.result?.value; };
    const stan = `(()=>{const m=document.querySelector('meta[name=wydanie]'),$s=i=>document.getElementById(i);let g=0;try{g=typeof poLadowaniu==='object'&&!$s('start').hidden&&$s('ladowanie').hidden?1:0}catch(e){}return JSON.stringify({gra:g,guzik:$s('nie_wstala')?1:0,css:getComputedStyle(document.body).overflow==='hidden'?1:0,nr:+/(\\d+)/.exec(m.content)[1],stary:window.__stary?1:0,mag:navigator.serviceWorker.controller?1:0})})()`;
    const czekaj = async (co, ile = 160) => { for (let i = 0; i < ile; i++) { await zz(250); const s = JSON.parse(await ev(stan) || '{}'); if (co(s)) return s; } return JSON.parse(await ev(stan) || '{}'); };
    let s = await czekaj(q => q.gra || q.guzik); if (o.druga) { await czekaj(() => 0, 12); s.sw = 1; o.druga(); nav = 0; await c('Page.navigate', {url}); await zz(1500); s = await czekaj(q => q.gra || q.guzik); } await zz(o.po || 1500); s = {...JSON.parse(await ev(stan) || '{}'), nav}; if (OUT) fs.writeFileSync(`${OUT}${n.replace(/\W+/g, '_')}.png`, Buffer.from((await c('Page.captureScreenshot')).data, 'base64'));
    let dobrze = Object.entries(o.chce).every(([k, v]) => s[k] === v); if (dobrze && o.potem) { o.potem(); await ev(`document.querySelector('#nie_wstala button').click()`); const w = await czekaj(q => q.gra); dobrze = !!w.gra && !w.guzik; s.potem = w; }
    if (!dobrze) zle++; console.log(dobrze ? 'dobrze' : 'ŹLE   ', n, JSON.stringify(s)); await b.s('Target.disposeBrowserContext', {browserContextId}); break;
  } srv.close(); srv.closeAllConnections();
}
const DOBRZE = {gra: 1, guzik: 0, css: 1, nr: NR, stary: 0}, raz = (p, r) => (f, n) => f === p && n === 1 ? r : undefined, stary = f => Buffer.concat([Buffer.from(f.endsWith('css') ? 'body{overflow:auto!important}\n' : 'window.__stary=1;nieMaTego();\n'), czyt(f)]);
await proba('wszystko dobre', {serwer: () => {}, chce: {...DOBRZE, nav: 1}});
for (const f of ['wersje.js', 'stol.js', 'styl.css']) await proba('raz 503 ' + f, {serwer: raz(f, 503), chce: {...DOBRZE, nav: 2}});
{ let psuj = 1; await proba('ciągle 503 gra.js, potem guzik', {serwer: f => psuj && f === 'gra.js' ? 503 : undefined, chce: {gra: 0, guzik: 1, nav: 1}, potem: () => { psuj = 0; }}); }
await proba('ciągle 503 styl.css, po angielsku', {jezyk: 'en', serwer: f => f === 'styl.css' ? 503 : undefined, chce: {guzik: 1, nav: 1}});
await proba('skrypt dalej nie wchodzi, bez pętli', {bez: 1, po: 5000, serwer: (f, n, q) => f === 'stol.js' && q.headers['sec-fetch-dest'] === 'script' ? 503 : undefined, chce: {guzik: 1, nav: 2}});
await proba('strona sprzed strażnika, nowe pliki', {serwer: raz('index.html', SPRZED), chce: {...DOBRZE, nav: 2}});
await proba('strona sprzed strażnika na stałe, bez pętli', {bez: 1, po: 4000, serwer: f => f === 'index.html' ? SPRZED : undefined, chce: {gra: 0, nav: 2}});
await proba('starsza strona ze strażnikiem bez jednego pliku', {serwer: raz('index.html', numer(skroty(HTML, {'gra.js': 'inne', 'stol.js': 'inne'}), NR - 1).replace(/<script src="przejscie[^\n]*\n/, '')), chce: {...DOBRZE, nav: 2}});
for (const f of ['gra.js', 'opcje.js', 'styl.css']) await proba('nowa strona, raz stary ' + f, {serwer: raz(f, stary(f)), chce: {...DOBRZE, nav: 2}});
{ let po = 0, ile = 0; const nowy = Buffer.concat([czyt('opcje.js'), Buffer.from('\n// nowe wydanie')]), H2 = numer(skroty(HTML, {'opcje.js': nowy}), NR + 1); await proba('druga wizyta z magazynem, nowe wydanie, raz stary plik', {q: '?sw', druga: () => { po = 1; }, serwer: f => !po ? undefined : f === 'index.html' ? H2 : f === 'opcje.js' ? ile++ ? nowy : stary(f) : undefined, chce: {...DOBRZE, nr: NR + 1, nav: 3 /* strona z pamięci, nowsza (nowaWersja), jeszcze raz strażnik */, mag: 1}}); }
for (const [n, co, q2] of [['brak internetu', 'brak', '?sw'], ['serwer chwilowo nie działa', 503, '?sw'], ['serwer milczy', new Promise(() => {}), '?sw']]) { let po = 0; await proba('druga wizyta: ' + n, {q: q2, bez: 1, druga: () => { po = 1; }, serwer: () => po ? co : undefined, chce: {...DOBRZE, nav: 1, mag: 1}}); } // kopia strony z magazynu
{ let po = 0; const H2 = numer(HTML, NR + 1); await proba('nowe wydanie, a potem brak internetu', {q: '?sw', bez: 1, druga: () => { po = 1; }, serwer: f => po ? 'brak' : f === 'index.html' ? H2 : undefined, chce: {...DOBRZE, nr: NR + 1, nav: 1, mag: 1}}); }
await proba('pośrednik przerabia pliki', {po: 4000, serwer: f => /\.(js|css)$/.test(f) ? Buffer.concat([czyt(f), Buffer.from('\n/* pośrednik */')]) : undefined, chce: {...DOBRZE, nav: 1}});
console.log(zle ? `WCZYTANIE ŹLE: ${zle}` : 'WCZYTANIE DOBRZE'); ch?.kill(); await zz(300); for (const d of profile) for (let i = 0; i < 12; i++) try { fs.rmSync(d, {recursive: true, force: true}); break; } catch { await zz(250); } process.exit(zle ? 1 : 0);
