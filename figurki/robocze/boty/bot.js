'use strict';
if (typeof boli === 'undefined' || typeof graj === 'undefined') { setTimeout(() => location.reload(), 500); throw new Error('ponawiam'); }
const JOB = JSON.parse(new URLSearchParams(location.search).get('job')), post = (n, d) => fetch('/' + n, { method: 'POST', body: typeof d === 'string' ? d : JSON.stringify(d) });
const GR = { slime: [0, 1, 'slime slime slime'], ropucha: [0, 3, 'ropucha slime slime'], grzyb: [0, 6, 'grzyb grzyb slime'], sowa: [0, 7, 'sowa sowa grzyb'], golem: [0, 10, 'golem slime'], krolowa: [0, 9],
  slimak: [1, 2, 'slimak slimak slime'], komar: [1, 3, 'komar komar komar'], utopiec: [1, 7, 'utopiec utopiec slimak'], krolzab: [1, 9],
  pajak: [2, 1, 'pajak pajak pajak'], nietoperz: [2, 3, 'nietoperz nietoperz nietoperz pajak'], troll: [2, 6, 'troll nietoperz nietoperz pajak'], kroltroli: [2, 9],
  szkielet: [3, 1, 'szkielet szkielet szkielet'], widmo: [3, 2, 'widmo widmo szkielet'], nagrobek: [3, 7, 'nagrobek nagrobek szkielet'], wampir: [3, 9],
  zbroja: [4, 1, 'zbroja zbroja'], astrolab: [4, 2, 'astrolab zbroja zbroja'], gargulec: [4, 3, 'gargulec gargulec astrolab'], kolos: [4, 9] };
let HITY = 0; const boli0 = boli; window.boli = function (a, b, c) { const h = S.mag.hp; boli0(a, b, c); HITY += Math.max(0, h - S.mag.hp); };
const DT = 1 / 60;
function ruch(bot, zas) {
  if (bot === 'stoi') { ster.x = ster.y = 0; return; }
  const m = S.mag, l = S.wrogowie.filter(w => !w.pada && !w.ukr), p = S.mapa[S.nr]; const D = zas < 250 ? 140 : 200; let naj = -1e9, bx = 0, by = 0;
  for (let i = -1; i < 16; i++) {
    const a = i / 16 * 2 * PI, ux = i < 0 ? 0 : cos(a), uy = i < 0 ? 0 : sin(a); let s = 0; if (i >= 0 && !wolno(m.x + ux * 30, m.y + uy * 25)) continue;
    let dal = i < 0 ? 0 : wolno(m.x + ux * 66, m.y + uy * 56) ? 66 : 30; const x = m.x + ux * dal, y = m.y + uy * dal * .85, P = { x, y }; if (i >= 0 && !p.zbior.has(poleNa(x, y))) continue;
    let bl = 1e9; for (const w of l) { const d = odl(w, P); bl = min(bl, d); const g = w.r * .88 + 24 + 55 - d; if (g > 0) s -= g * 2.2; if (w.skacze && w.skacze.duzy) { const q = odl(w.skacze, P); if (q < w.m.promien + 34) s -= 220; } }
    if (bl < 1e9) s -= abs(bl - D) * (bl > D ? .5 : .35);
    for (const k of S.kregi) { if (k.t < 0 || k.t > (k.d || 1)) continue; if (k.typ === 'uwaga') { const q = k.r + 34 - odl(k, P); if (q > 0) s -= 200 + q; } else if (k.typ === 'pas') { const X = x - k.x, Y = y - k.y, u = X * cos(k.kat) + Y * sin(k.kat), o = abs(X * sin(k.kat) - Y * cos(k.kat)); if (u > -20 && u < k.dl + 24 && o < k.szer + 26) s -= 200 + (k.szer + 26 - o); } }
    for (const r of S.rzuty) if (!r.mag && r.t > -.2) { const q = r.r + 30 - odl(r, P); if (q > 0) s -= 180 + q; }
    for (const k of S.kulki) { if (hypot(k.x - m.x, k.y - m.y) > 190) continue; for (const t of [.12, .25, .38]) { const f = min(1, t / .37), X = m.x + (x - m.x) * f, Y = m.y + (y - m.y) * f, q = hypot(k.x + k.vx * t - X, (k.y + k.vy * t - Y) * FL); if (q < 42) s -= (42 - q) * 3 + 40; } }
    for (const q of S.sieci) if (q.t > -.4 && hypot(x - q.x, (y - q.y) * FL) < q.r + 10) s -= 45;
    s -= hypot(x - p.sr.x, y - p.sr.y) * .1; if (i < 0) s += PDR?.egz?.p === 'drzemislawa' ? 75 : 4; if (i >= 0 && ux * ster.x + uy * ster.y > .7) s += 6;
    if (s > naj) { naj = s; bx = ux; by = uy; }
  } ster.x = bx; ster.y = by;
}
function walka(nr, wand, lvl, grupa_, bot, cap, ust = {}) {
  PDR.kr = JOB.kr; PDR.r = [wand, null, null]; PDR.m = ust.m || [null, null, null]; PDR.ob = ust.m ? 2 : 0; PDR.p = [null, null]; PDR.roz = 1; PDR.guz = 0; PDR.mie = { r0: lvl, m0: lvl, m1: lvl }; PDR.prz = []; przedmioty = []; PDR.kap = ''; PDR.czysta = 0; PDR.por = 0; PDR.nr = nr; PDR.dary = ['x']; dodatkowe = []; ulep = {};
  graj(nr); const p = S.mapa[0]; p.dar = 0; S.rzeczy = S.rzeczy.filter(o => !o.dar); p.fale = [grupa_]; pauza = true; HITY = 0; ster.x = ster.y = 0; let n = 0, t0 = -1; const zas = W[wand].wiazka ? 205 : W[wand].promien || 330;
  for (; n < 1200 && !S.wrogowie.some(zywy); n++) { S.mag.hp = S.mag.max; krok(DT); } if (n >= 1200) return { zle: p.stan };
  HITY = 0; let k = 0, f2 = 0, ST = 0; const N = cap * 60; for (; k < N; k++) { if (k % 8 === 0) ruch(bot, zas); krok(DT); if (JOB.dbg && k % 30 === 0) { const w = S.wrogowie.find(zywy) || {}; (window.LOG ??= []).push([k / 60, Math.round(S.mag.x), Math.round(S.mag.y), Math.round(w.x), Math.round(w.y), Math.round(w.hp), S.duszki.map(d => [Math.round(d.x), Math.round(d.y), +d.zyje.toFixed(1), d.skacze ? 1 : 0, +d.czeka.toFixed(2)])]); } S.mag.hp = S.mag.max; if (ust.bezKrwi) for (const w of S.wrogowie) w.pije = 0; if (!f2 && S.wrogowie.some(w => w.faza)) f2 = k / 60; if (S.wrogowie.some(w => w.straz)) ST++; if (S.wrogowie.every(w => w.pada)) break; }
  const b = S.wrogowie.find(w => w.m.boss); return { t: k / 60, h: HITY, cap: k >= N ? 1 : 0, f2, st: ST / 60, zost: k >= N && b ? b.hp / b.max : 0 };
}
const oddech_ = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
(async () => {
  while (typeof S === 'undefined' || !S || $('ladowanie') && !$('ladowanie').hidden) await new Promise(r => setTimeout(r, 300)); await new Promise(r => setTimeout(r, 800));
  try {
    $('start').hidden = true; await podroz(stanNa(JOB.kr, JOB.nr ?? 2)); pauza = true; const wyn = {}, T0 = performance.now(); let ile = 0;
    for (const e of JOB.wr) { const [kr, nr, g_] = GR[e], boss = M[e].boss; for (const w of JOB.w || RUNY) for (const l of JOB.l) for (const bot of JOB.bot) for (const typ of boss ? ['1'] : JOB.typ || ['1', 'g']) { const a = wyn[[e, w, l, bot, typ].join('|')] = []; for (let i = 0; i < (boss ? JOB.rb : JOB.r); i++) { a.push(walka(nr, w, l, typ === '1' ? [e] : g_.split(' '), bot, boss ? JOB.capb : 90, JOB.ust || {})); ile++; await oddech_(); } } await post(JOB.n + '_cz.json', { s: (performance.now() - T0) / 1000, ile, wyn, w: wid.w, hh: wid.h }); }
    await post(JOB.n + '.json', { s: (performance.now() - T0) / 1000, ile, wyn, v: WERSJA, log: window.LOG });
  } catch (x) { await post(JOB.n + '.json', { blad: String(x.stack || x) }); }
})();
