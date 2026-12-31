// Dwie połączone gry obok siebie w jednym Chrome bez okna: A to gospodarz (lewa), B gość (prawa). Nic nie wychodzi na zewnątrz: ntfy.sh udaje BroadcastChannel, a WebRTC jest prawdziwe.
//   W=390 H=700 node duo.mjs <folder, w którym leży figurki | live | https://adres/> <początek nazw zdjęć> <scenariusz.mjs>
// Scenariusz: export default async ({ evA, evB, ev, foto, zz, c, gotowe }) => {}
//   evA(js), evB(js)  wyrażenie w ramce A albo B, w zasięgu skryptów strony (widać też const i let); czeka na obietnice, zwraca to, co da się zapisać w JSON
//   ev(js)            to samo w stronie, która trzyma obie ramki: ramka('B') wczytuje ramkę od nowa, document.getElementById('B').remove() zamyka ją nagle
//   gotowe('B')       czeka, aż gra w ramce pokaże menu; odświeżenie strony to await ev(`ramka('B')`), potem await gotowe('B')
//   foto(nazwa, clip) obie ramki na jednym PNG;  zz(ms) pauza;  c(metoda, parametry) polecenie CDP
// W ramce: __ntfyOff = true odcina ntfy (nowe gniazda i wiadomości padają, otwarte gniazda się zamykają), false przywraca. __wsOff = true: padają same gniazda, zwykły strumień działa. __ntfyKod = 429: ntfy odmawia przyjęcia wiadomości.
// Druga skrzynka (baza Firebase) też jest udawana, a gra używa jej w próbie dopiero po __pokojTest = 1. __bazaOff = true: baza odmawia, jak bez reguł. Zawartość: ev('JSON.stringify(__baza)').
// Każda ramka ma własny zapis gry w pamięci: przetrwa odświeżenie ramki, znika z końcem próby.
// Zmienne: W, H (rozmiar jednej ramki), DPR, SEED, STRONA (domyślnie index.html?test), ADRES (strona dla live), CHROME.
// Kod wyjścia: 0 gdy scenariusz przeszedł i żadna z gier nie zgłosiła błędu.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [, , SKAD, OUT, SCN] = process.argv; if (!SCN) { console.log('node duo.mjs <folder z figurki | live | https://adres/> <początek nazw zdjęć> <scenariusz.mjs>'); process.exit(2); }
const { env } = process, W = +env.W || 390, H = +env.H || 700, DPR = +env.DPR || 1, SEED = +env.SEED || 7, STRONA = env.STRONA || 'index.html?test', zz = ms => new Promise(r => setTimeout(r, ms));

/* ---------- strona: z dysku albo ta opublikowana ---------- */
let baza = /^https?:/.test(SKAD) ? SKAD : '';
if (SKAD === 'live') baza = env.ADRES || (fs.readFileSync(new URL('../pub.sh', import.meta.url), 'utf8').match(/https:\/\/[^\s"?]+\/figurki\//) || [])[0]; // adres jest już w pub.sh
if (!baza) {
  const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, s) => { const f = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(SKAD, f), (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); baza = `http://127.0.0.1:${srv.address().port}/figurki/`;
}
if (!baza.endsWith('/')) baza += '/';

/* ---------- to, co ramka dostaje przed pierwszym skryptem gry ---------- */
const wstrzyk = `try { localStorage.fig_jezyk ||= 'pl'; } catch {} /* testy są po polsku */ (() => {
  const N = window.name, G = window.parent; if (N !== 'A' && N !== 'B') return;
  let a = ${SEED} + (N === 'B' ? 1000 : 0); window.__ziarno = n => { a = n; }; // inne ziarno w każdej ramce: z jednakowym gry zgadzałyby się nawet wtedy, gdy łącze czegoś nie przekaże
  Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  G.__zapisy ||= {}; const z = G.__zapisy[N] ||= new G.Map(), pam = { getItem: k => z.has(String(k)) ? z.get(String(k)) : null, setItem: (k, v) => { z.set(String(k), String(v)); }, removeItem: k => { z.delete(String(k)); }, clear: () => z.clear(), key: i => [...z.keys()][i] ?? null, get length() { return z.size; } };
  Object.defineProperty(window, 'localStorage', { configurable: true, get: () => pam });
  const A = window.AudioContext; if (A) window.AudioContext = class extends A { constructor(o) { super(o); super.suspend().catch(() => {}); } resume() { return Promise.resolve(); } };
  const temat = u => (String(u).match(/^(?:https?|wss?):\\/\\/ntfy\\.sh\\/([^\\/?]+)/) || [])[1], WS = window.WebSocket, F = window.fetch, gniazda = new Set(); window.__ntfyTest = 1; ${process.env.KOD6 ? 'window.__kod6 = 1;' : ''} let off = false;
  Object.defineProperty(window, '__ntfyOff', { get: () => off, set: v => { off = !!v; if (off) for (const g of [...gniazda]) g.pad(); } });
  class Gniazdo extends EventTarget {
    constructor(u) {
      super(); this.url = String(u); this.readyState = 0; this.bufferedAmount = 0; this.protocol = this.extensions = ''; this.binaryType = 'blob'; gniazda.add(this); const t = temat(u);
      setTimeout(() => {
        if (this.readyState) return; if (off || window.__wsOff) return this.pad(); this.readyState = 1; this.bc = new BroadcastChannel('ntfy-' + t);
        this.bc.onmessage = e => this.daj('message', { data: JSON.stringify({ id: 'x', event: 'message', topic: t, message: e.data }) }); this.daj('open'); this.daj('message', { data: JSON.stringify({ id: 'x', event: 'open', topic: t }) });
      }, 50);
    }
    daj(t, o) { const e = t === 'message' ? new MessageEvent(t, o) : t === 'close' ? new CloseEvent(t, o) : new Event(t); this['on' + t]?.(e); this.dispatchEvent(e); }
    zamk() { this.readyState = 3; gniazda.delete(this); this.bc?.close(); }
    pad() { if (this.readyState === 3) return; this.zamk(); this.daj('error'); this.daj('close', { code: 1006 }); }
    send() {} close() { if (this.readyState === 3) return; this.zamk(); setTimeout(() => this.daj('close', { code: 1000, wasClean: true })); }
  }
  window.WebSocket = new Proxy(WS, { construct: (T, l) => temat(l[0]) ? new Gniazdo(l[0]) : new T(...l) });
  const pokoj = u => /firebasedatabase\\.app\\/fig\\/[tv]1\\/pokoj\\/(\\d{4,6})(?:\\/([^.]+))?\\.json/.exec(String(u)), Bz = G.__baza ||= {}, Bs = G.__bazaS ||= new G.Set(); let nrB = 0;
  const wBazie = (k, n, w) => { const p = Bz[k] ||= {}; if (w) p[n] = w; else delete p[n]; for (const s of [...Bs]) if (s.kod === k) s.put('/' + n, w); };
  class Strumien extends EventTarget {
    constructor(u) {
      super(); const p = pokoj(u), t = temat(u); if (!p && !t) return new ES(u); this.kod = p && p[1]; this.zyje = true;
      setTimeout(() => {
        if (!this.zyje) return; if (p ? window.__bazaOff : off) return this.daj('error');
        if (p) { Bs.add(this); this.daj('open'); this.put('/', Object.keys(Bz[p[1]] || {}).length ? Bz[p[1]] : null); return; }
        gniazda.add(this); this.bc = new BroadcastChannel('ntfy-' + t); this.bc.onmessage = e => this.daj('message', JSON.stringify({ id: 'x', event: 'message', topic: t, message: e.data })); this.daj('open');
      }, 50);
    }
    daj(t, data) { const e = data === undefined ? new Event(t) : new MessageEvent(t, { data }); this['on' + t]?.(e); this.dispatchEvent(e); }
    put(path, data) { const s = JSON.stringify({ path, data: data ?? null }); setTimeout(() => this.zyje && this.daj('put', s), 20); }
    pad() { this.close(); this.daj('error'); } close() { this.zyje = false; Bs.delete(this); gniazda.delete(this); this.bc?.close(); }
  }
  const ES = window.EventSource; window.EventSource = Strumien;
  window.fetch = async (u, o) => {
    const p = pokoj(u?.url || u); if (p) {
      await new Promise(r => setTimeout(r, 30)); if (window.__bazaOff) return new Response('{"error":"Permission denied"}', { status: 401 });
      if (/override=DELETE/.test(u)) { wBazie(p[1], p[2], null); return new Response('null'); } const w = JSON.parse(await new Response(o?.body).text()), n = '-O' + String(Date.now()) + N + String(1000 + ++nrB); w.t = Date.now(); wBazie(p[1], n, w); return new Response(JSON.stringify({ name: n }));
    }
    const t = temat(u?.url || u); if (!t) return F.call(window, u, o); if (window.__ntfyKod) return new Response('{}', { status: window.__ntfyKod }); await new Promise(r => setTimeout(r, 30)); if (off) throw new TypeError('Failed to fetch');
    const bc = new BroadcastChannel('ntfy-' + t); bc.postMessage(await new Response(o?.body).text()); setTimeout(() => bc.close(), 500); return new Response('{}', { status: 200 });
  };
})();`;
const RAMY = `<!DOCTYPE html><meta charset="utf-8"><title>duo</title><style>body{margin:0;background:#111;overflow:hidden}iframe{position:absolute;top:0;border:0;width:${W}px;height:${H}px}</style><body><script>
function ramka(n) { document.getElementById(n)?.remove(); const f = document.createElement('iframe'); f.id = f.name = n; f.allow = 'autoplay'; f.style.left = (n === 'B' ? ${W} : 0) + 'px'; f.src = ${JSON.stringify(STRONA)}; document.body.appendChild(f); }
</script>`;

/* ---------- Chrome ---------- */
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'duo-')), host = new URL(baza).hostname;
const ch = spawn(env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--no-proxy-server', '--enable-features=NetworkServiceInProcess2', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync',
  '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=WebRtcHideLocalIpsWithMdns', // bez mDNS, bo nazwy .local też nie dałyby się rozwiązać
  `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost${/^(127\.0\.0\.1|localhost)$/.test(host) ? '' : ', EXCLUDE ' + host}`,
  `--window-size=${W * 2},${H}`, `--user-data-dir=${prof}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore', windowsHide: true });
process.on('exit', () => { try { ch.kill(); } catch {} }); process.on('SIGINT', () => process.exit(130));
let t, DP; for (let i = 0; i < 80 && !t; i++) { await zz(250); try { DP ??= +fs.readFileSync(prof + '/DevToolsActivePort', 'utf8').split('\n')[0]; t = (await (await fetch(`http://127.0.0.1:${DP}/json`)).json()).find(x => x.type === 'page'); } catch {} }
if (!t) { console.log('BLAD Chrome nie wstał'); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const p = {}, log = [], litera = {}, ramkaCtx = {}, ctx = {}; // litera: ramka CDP -> 'A' | 'B'; ramkaCtx: kontekst -> ramka, zostaje na zawsze, bo błąd zamkniętej ramki też trzeba podpisać; ctx: ramka -> jej obecny kontekst
const bladJs = x => x.exception?.description || (x.exception && 'value' in x.exception ? 'rzucono ' + JSON.stringify(x.exception.value) : x.text);
ws.onmessage = e => {
  const m = JSON.parse(e.data), q = m.params; if (m.id) { p[m.id]?.(m); delete p[m.id]; return; }
  if (m.method === 'Runtime.executionContextCreated') { const { id: k, auxData: x } = q.context; ramkaCtx[k] = x?.frameId; if (x?.isDefault) ctx[x.frameId] = k; }
  else if (m.method === 'Runtime.executionContextDestroyed') { const f = ramkaCtx[q.executionContextId]; if (ctx[f] === q.executionContextId) delete ctx[f]; }
  else if (m.method === 'Runtime.executionContextsCleared') for (const f in ctx) delete ctx[f];
  else if (m.method === 'Page.frameNavigated') { if (/^[AB]$/.test(q.frame.name || '')) litera[q.frame.id] = q.frame.name; }
  else if (m.method === 'Page.frameDetached') { if (q.reason === 'remove') delete ctx[q.frameId]; }
  else if (m.method === 'Runtime.exceptionThrown') log.push([q.exceptionDetails.executionContextId, 'EXC ' + bladJs(q.exceptionDetails)]);
  else if (m.method === 'Runtime.consoleAPICalled' && q.type === 'error') log.push([q.executionContextId, 'ERR ' + q.args.map(a => a.value ?? a.description).join(' ')]);
  else if (m.method === 'Fetch.requestPaused') c('Fetch.fulfillRequest', { requestId: q.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'text/html; charset=utf-8' }], body: Buffer.from(RAMY).toString('base64') });
};
const c = (method, params = {}) => new Promise((r, x) => { p[++id] = m => m.error ? x(new Error(method + ': ' + m.error.message)) : r(m.result); ws.send(JSON.stringify({ id, method, params })); });
const licz = async (expression, contextId) => { const r = await c('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, ...(contextId && { contextId }) }); if (r.exceptionDetails) throw new Error(bladJs(r.exceptionDetails)); return r.result?.value; };
const kontekst = n => { for (const f in ctx) if (litera[f] === n) return ctx[f]; };
const wRamce = async (n, js) => { for (let i = 0; i < 100 && !kontekst(n); i++) await zz(50); const k = kontekst(n); if (!k) throw new Error('nie ma ramki ' + n); return licz(js, k).catch(e => { throw new Error(n + ': ' + e.message); }); };
const evA = js => wRamce('A', js), evB = js => wRamce('B', js), ev = js => licz(js);
const gotowe = async n => { // strona bez gry (sama próba łącza) jest gotowa od razu po wczytaniu
  for (let i = 0; i < 240; i++) { await zz(250); if (await wRamce(n, `document.readyState === 'complete' && (!document.getElementById('start') || typeof dociagniete !== 'undefined' && !!dociagniete && !document.getElementById('start').hidden)`).catch(() => 0)) return; }
  throw new Error('gra w ramce ' + n + ' nie wstała');
};
const foto = async (n, clip) => { const r = await c('Page.captureScreenshot', clip ? { clip: { ...clip, scale: 1 } } : {}); fs.writeFileSync(`${OUT}${n}.png`, Buffer.from(r.data, 'base64')); console.log('foto', n); };

let zle = false;
try {
  await c('Runtime.enable'); await c('Page.enable'); await c('Emulation.setDeviceMetricsOverride', { width: W * 2, height: H, deviceScaleFactor: DPR, mobile: false });
  await c('Page.addScriptToEvaluateOnNewDocument', { source: wstrzyk }); await c('Fetch.enable', { patterns: [{ urlPattern: '*/__duo.html' }] }); // strona z ramkami musi być pod tym samym adresem co gra, a na serwerze jej nie ma
  await c('Page.navigate', { url: baza + '__duo.html' }); for (let i = 0; i < 100 && !await ev(`typeof ramka === 'function'`).catch(() => 0); i++) await zz(50);
  await ev(`ramka('A');ramka('B');1`); await gotowe('A'); await gotowe('B');
  const f = (await import(pathToFileURL(path.resolve(SCN)))).default; await f({ evA, evB, ev, foto, zz, c, gotowe });
} catch (e) { zle = true; console.log('BLAD', e.message); }
const wpisy = [...new Set(log.map(([k, s]) => (litera[ramkaCtx[k]] || '-') + ' ' + s))]; console.log(wpisy.length ? wpisy.slice(0, 12).join('\n') : 'bez bledow skryptu');
c('Browser.close').catch(() => {}); for (let i = 0; i < 20 && ch.exitCode === null; i++) await zz(100); if (ch.exitCode === null) ch.kill();
for (let i = 0; i < 10; i++) { try { fs.rmSync(prof, { recursive: true, force: true }); break; } catch { await zz(200); } } // Windows puszcza pliki profilu dopiero po chwili
process.exit(zle || wpisy.length ? 1 : 0);
