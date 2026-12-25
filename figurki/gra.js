'use strict';
/* PoC trybu "Figurki": sztywne figurki, cały ruch w kodzie, mapa z kafli.
   Zasady: ZASADY_PODROZY.md i STYL_FIGURKI.md. Liczby do strojenia są w W, M i POKOJE. */
const $ = id => document.getElementById(id), { sin, cos, abs, min, max, hypot, PI, random, floor, exp, atan2, sign } = Math;
const TW = 150, TH = 120, FL = 1.7;                       // kafel; FL = spłaszczenie widoku
const Q = new URLSearchParams(location.search);

/* ---------- różdżki, potwory, pokoje ---------- */
const W = {
  ogien:  { nazwa: 'Ogień',  opis: 'wybucha i podpala',     kol: '#e8742a', img: 'ogien',  dl: 40, co: .9,  sila: 15, v: 330, wybuch: 58 },
  zimno:  { nazwa: 'Zimno',  opis: 'przebija i zamraża',    kol: '#5aa6d6', img: 'lod',    dl: 42, co: .68, sila: 12, v: 400, przebija: 3 },
  piorun: { nazwa: 'Piorun', opis: 'skacze po wrogach',     kol: '#d9a514', img: 'piorun', dl: 46, co: .55, sila: 9,  v: 620, skoki: 2 }
};
const M = {
  slime:   { hp: 34,  krok: 36, czeka: .5,  h: 26, waga: 1 },
  grzyb:   { hp: 62,  krok: 27, czeka: .85, h: 18, waga: 1.2, strzal: 3.4 },
  duch:    { hp: 36,  krok: 34, czeka: .7,  h: 14, waga: .8, strzal: 2.5, dystans: 165 },
  golem:   { hp: 190, krok: 34, czeka: 1.1, h: 20, waga: 1.8, skok: 3.4, promien: 56 },
  krolowa: { hp: 780, krok: 30, czeka: 1.2, h: 24, waga: 3, skok: 4.4, promien: 80, boss: 1 }
};
const POKOJE = [
  { w: 3, h: 3, fale: [['slime', 'slime', 'slime'], ['slime', 'slime', 'slime', 'slime']], ik: 'slime' },
  { w: 3, h: 4, fale: [['grzyb', 'slime', 'slime'], ['grzyb', 'grzyb', 'slime', 'slime', 'slime']], ik: 'grzyb' },
  { w: 4, h: 3, fale: [['duch', 'duch', 'slime'], ['duch', 'duch', 'duch', 'grzyb', 'slime']], ik: 'duch' },
  { w: 3, h: 4, fale: [['golem', 'slime', 'slime'], ['golem', '+grzyb', 'duch', 'slime']], ik: 'golem' },
  { w: 3, h: 3, fale: [], ognisko: 1, ik: 'ognisko' },
  { w: 4, h: 4, fale: [['krolowa']], ik: 'krolowa', boss: 1 }
];

/* ---------- obrazki ---------- */
const FIG = { mag_jasny: [152.4, 303.2, 90, .3], szop: [78.5, 159.1, 76.3, .29], slime: [89.6, 151.9, 83.2, .32], grzyb: [95.8, 189.4, 79.2, .333],
  duch: [70.9, 241.2, 59.4, .333], golem: [114.5, 239.8, 110.2, .333], krolowa: [189.6, 348.8, 178.4, .3], ognisko: [100.1, 205.2, 94.3, .36] };
for (const n of ['slime', 'grzyb', 'duch', 'golem']) FIG[n + '_zloty'] = FIG[n];
const KAFLE = ['k0_0', 'k0_1', 'k0_2', 'k0_3', 'k1_0', 'k4_0', 'k5_0', 'k5_1', 'k10_0', 'k10_1', 'k3_0', 'k9_0', 'k6_0', 'k12_0', 'las0', 'las1', 'las2', 'las3'];
const I = {}, V = {};
function filtr(i, kol, moc) {
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d');
  g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = moc; g.fillStyle = kol; g.fillRect(0, 0, c.width, c.height); return c;
}
function laduj() {
  const n = [...Object.keys(FIG), ...KAFLE, 'ogien', 'lod', 'piorun', 'pocisk_potwora', 'monety', 'znacznik', 'stol'];
  return Promise.all(n.map(k => new Promise((ok, zle) => { const i = new Image(); i.onload = () => { I[k] = i; ok(); }; i.onerror = () => zle(new Error('Brak pliku ' + k)); i.src = 'g/' + k + '.webp'; }))).then(() => {
    for (const k in FIG) if (I[k]) V[k] = { n: I[k], b: filtr(I[k], '#fff', .8), z: filtr(I[k], '#96d7ff', .68), o: filtr(I[k], '#ff7a14', .42) };
  });
}

/* ---------- dźwięk: stuki, kulki, monety ---------- */
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
let gra_dzw = (store.get('fig_dzwiek') ?? store.get('wizSound') ?? '1') !== '0', AC = null, szum = null, ostatni = {};
function budzik() {
  if (!gra_dzw) return;
  if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); szum = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); const d = szum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; }
  if (AC.state === 'suspended') AC.resume();
}
function ton(f, f2, t, g, typ = 'sine', op = 0) { const n = AC.currentTime + op, o = AC.createOscillator(), a = AC.createGain(); o.type = typ; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + t); a.gain.setValueAtTime(g, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a).connect(AC.destination); o.start(n); o.stop(n + t); }
function szmer(f, q, t, g, op = 0) { const n = AC.currentTime + op, s = AC.createBufferSource(), b = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = szum; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(b).connect(a).connect(AC.destination); s.start(n, random() * .2, t); }
const DZW = {
  stuk: k => { ton(210 / k, 90 / k, .07, .13 * k); szmer(1500 / k, 1.5, .04, .13); },
  kafel: () => { ton(150, 70, .1, .2); szmer(900, 1, .06, .2); },
  ogien: () => szmer(700, .8, .22, .16), zimno: () => { ton(1900, 900, .09, .045, 'triangle'); szmer(5000, 3, .06, .06); }, piorun: () => { ton(900, 160, .08, .035, 'square'); szmer(3000, 1, .05, .08); },
  kulka: () => ton(700, 520, .05, .05), moneta: () => { ton(1900, 1880, .12, .05); ton(2500, 2480, .2, .04, 'sine', .05); },
  bol: () => { ton(240, 80, .2, .2, 'triangle'); szmer(500, 1, .12, .2); }, ratunek: () => { ton(300, 1200, .3, .07, 'triangle'); szmer(4000, .7, .35, .12); }, bum: () => { ton(110, 38, .3, .34); szmer(260, .7, .25, .34); }
};
function dzw(n, k = 1) { if (!gra_dzw || !AC || AC.state !== 'running') return; const t = AC.currentTime; if (t - (ostatni[n] || -1) < .045) return; ostatni[n] = t; DZW[n](k); }

/* ---------- stan ---------- */
let rozdzka = W[Q.get('rozdzka')] ? Q.get('rozdzka') : 'ogien', start = min(5, max(0, (+Q.get('pokoj') || 1) - 1));
let S = null, tryb = 'wybor', kam = { x: 0, y: 0 }, trzes = 0, wid = { w: 390, h: 844, s: 1, d: 1 };
const los = (a, b) => a + random() * (b - a), klucz = (c, r) => c + ',' + r;
const odl = (a, b) => hypot(a.x - b.x, (a.y - b.y) * FL);

/* ---------- mapa z kafli ---------- */
function nowaMapa(od) {
  const mapa = [], ile = POKOJE.length; let kol = 0, dol = 0;
  for (let i = od; i < ile; i++) {
    const p = POKOJE[i], wej = i === od ? 1 : floor(los(0, p.w)), lewo = kol - wej, gora = dol - p.h + 1;
    let wyj = lewo + floor(los(0, p.w)); const ost = i === ile - 1, sciezka = [], sr = dol - floor(p.h / 2);
    if (ost) wyj = kol;
    if (i > od) { sciezka.push([kol, dol + 2], [kol, dol + 1]); }
    for (let r = dol; r >= sr; r--) sciezka.push([kol, r]);
    for (let c = kol; c !== wyj; ) { c += sign(wyj - c); sciezka.push([c, sr]); }
    if (!ost) for (let r = sr - 1; r >= gora; r--) sciezka.push([wyj, r]);
    const maska = {}; sciezka.forEach(([c, r], j) => {
      let m = 0; for (const s of [sciezka[j - 1], sciezka[j + 1]]) if (s) m |= s[1] < r ? 1 : s[0] > c ? 2 : s[1] > r ? 4 : 8;
      if (j === 0 && i > od) m |= 4; if (j === sciezka.length - 1 && !ost) m |= 1; maska[klucz(c, r)] = m;
    });
    const kafle = [], dodaj = (c, r, las) => {
      const m = maska[klucz(c, r)] || 0, war = m === 0 ? 4 : m === 5 || m === 10 ? 2 : 1;
      kafle.push({ c, r, img: las ? 'las' + las[0] : I['k' + m + '_0'] ? 'k' + m + '_' + floor(random() * war) : 'k0_0', mur: !!las, t: 0, stan: 'pudelko' });
    };
    if (i > od) { dodaj(kol, dol + 2); dodaj(kol, dol + 1); }
    for (let r = dol; r >= gora; r--) { const rz = []; for (let c = lewo; c < lewo + p.w; c++) rz.push(c); rz.sort((a, b) => abs(a - kol) - abs(b - kol)); rz.forEach(c => dodaj(c, r)); }
    let l = floor(random() * 4); // za polaną stoi las: kafle, na które się nie wchodzi
    for (let c = lewo; c < lewo + p.w; c++) if (c !== wyj || ost) dodaj(c, gora - 1, [l++ % 4]);
    mapa.push({ ...p, nr: i, lewo, gora, dol, kol, wyj, kafle, stan: 'czeka' }); kol = wyj; dol = gora - 3;
  }
  return mapa;
}
function poloz(p, op = 0) { p.kafle.forEach((k, j) => { S.kafle.set(klucz(k.c, k.r), k); k.stan = 'spada'; k.t = -(op + j * .085); k.obr = los(-.12, .12); }); p.stan = 'lezy'; }
function stoi(x, y) { const k = S.kafle.get(klucz(floor(x / TW + .5), floor(y / TH + .5))); return k && !k.mur && k.stan === 'lezy' ? k : null; }
const wolno = (x, y, r = 20) => stoi(x - r, y - r * .55) && stoi(x + r, y - r * .55) && stoi(x - r, y + r * .55) && stoi(x + r, y + r * .55);
const srodek = p => ({ x: (p.lewo + (p.w - 1) / 2) * TW, y: (p.gora + (p.h - 1) / 2) * TH });

/* ---------- początek ---------- */
function nowa(od, pokaz) {
  S = { t: 0, kafle: new Map(), mapa: nowaMapa(od), nr: 0, od, wrogowie: [], zetony: [], kulki: [], kregi: [], monety: [], kurz: [], ile: S && !pokaz ? S.ile | 0 : 0, pokaz, koniec: 0 };
  if (pokaz) S.ile = 0;
  const p = S.mapa[0], x = p.kol * TW, y = pokaz ? srodek(p).y + 40 : p.dol * TH + 8;
  S.mag = fig('mag_jasny', x, y, { hp: 6, max: 6, r: 27, strzal: .6, nietyk: 0, ratunek: 0, t: -.55 });
  S.szop = fig('szop', x + 52, y + 14, { r: 22, t: -.75, czeka: 1 });
  if (p.ognisko) S.ogn = null;
  poloz(p); if (pokaz) p.stan = 'pokaz';
  kam.x = x; kam.y = y - 40; droga();
}
function fig(k, x, y, o) { return { k, x, y, z: 0, a: 0, t: 0, hp: 1, max: 1, r: FIG[k][2] * FIG[k][3], blysk: 0, tr: 9, ar: 0, waga: 1, ...o }; }
function wrog(n, x, y, op) {
  const zl = n[0] === '+', k = zl ? n.slice(1) : n, m = M[k], hp = m.hp * (zl ? 2 : 1);
  S.wrogowie.push(fig(k, x, y, { m, img: zl ? k + '_zloty' : k, zl, hp, max: hp, t: -op, waga: m.waga, czeka: los(.3, 1), strzal: los(1.2, 2.4), skok: los(1.6, 2.6), zimno: 0, lod: 0, pali: 0, porazenie: 0 }));
}
function fala(p) {
  const l = p.fale[p.fala++], s = srodek(p);
  l.forEach((n, j) => {
    let x, y; for (let q = 0; q < 200; q++) {
      x = los(p.lewo - .3, p.lewo + p.w - .7) * TW; y = los(p.gora - .25, p.dol + .25) * TH; if (n === 'krolowa') { x = s.x; y = s.y - 110; break; }
      if (hypot(x - S.mag.x, (y - S.mag.y) * FL) > 150 && S.wrogowie.every(w => hypot(x - w.x, (y - w.y) * FL) > 60)) break;
    } wrog(n, x, y, j * .13);
  });
}

/* ---------- walka ---------- */
function bujnij(f, a) { f.tr = 0; f.ar = a / f.waga ** .5; }
function kurz(x, y, k) { if (S.kurz.length < 40) S.kurz.push({ x, y, k, t: 0 }); }
const zywy = w => !w.pada && w.t > .34;
function traf(w, ile, kier = 1) {
  if (w.pada) return; w.hp -= ile; w.blysk = .1; bujnij(w, -kier * 15);
  if (w.hp <= 0) { w.pada = .001; w.pk = kier; w.skacze = null; dzw('stuk', 1.3); const n = w.m.boss ? 14 : w.zl ? 5 : w.k === 'golem' ? 4 : 1; for (let i = 0; i < n; i++) S.monety.push({ x: w.x, y: w.y, vx: los(-60, 60) * (n > 1 ? 1.4 : .5), vy: los(-40, 40), z: 24, vz: los(90, 170), t: 0 }); }
}
function zamroz(w, t) { w.lod = max(w.lod, w.m.boss ? t * .35 : t); w.zimno = 0; if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = 0; } }
function strzel() {
  const m = S.mag, b = W[rozdzka]; let cel = null, d = 330;
  for (const w of S.wrogowie) if (zywy(w)) { const q = odl(w, m); if (q < d) { d = q; cel = w; } }
  if (!cel) return false;
  const k = sign(cel.x - m.x) || 1, x = m.x + k * 24, y = m.y; m.ts = 0; m.ks = k; dzw(rozdzka);
  S.zetony.push({ b, x, y, z: 38, cel, v: b.v, kat: atan2(cel.y - y, cel.x - x), byl: [], skoki: b.skoki || 0, przebija: b.przebija || 1, sila: b.sila, t: 0 }); return true;
}
function zetonTrafil(z, w) {
  const b = z.b, k = sign(cos(z.kat)) || 1; z.byl.push(w); traf(w, z.sila, k);
  if (b.wybuch) { S.kregi.push({ x: w.x, y: w.y, r: b.wybuch, t: 0, typ: 'ogien' }); for (const o of S.wrogowie) if (zywy(o) && odl(o, w) < b.wybuch + o.r * .5) { o.pali = 3; if (o !== w) traf(o, z.sila * .55, sign(o.x - w.x) || 1); } }
  if (b.przebija) { w.zimno++; w.wolny = 1.8; if (w.zimno >= 3) zamroz(w, 1.7); }
  if (b.skoki) {
    w.porazenie = .14; let n = null, d = 135;
    if (z.skoki > 0) for (const o of S.wrogowie) if (zywy(o) && !z.byl.includes(o)) { const q = odl(o, w); if (q < d) { d = q; n = o; } }
    if (n) { z.skoki--; z.sila *= .8; z.cel = n; z.kat = atan2(n.y - z.y, n.x - z.x); return; }
  } else if (--z.przebija > 0) { z.cel = null; return; }
  z.odbity = .001; z.vx = -cos(z.kat) * 30 + los(-22, 22); z.vy = los(10, 32); z.vz = 90; // plastik odbija się i spada na planszę
}
function kulka(w, kat, v = 135) { S.kulki.push({ x: w.x, y: w.y, z: 30, vx: cos(kat) * v, vy: sin(kat) * v / 1.25, t: 0 }); }
function boli(kier) {
  const m = S.mag; if (m.nietyk > 0 || m.pada || S.pokaz) return; m.hp--; m.nietyk = 1.1; m.blysk = .12; bujnij(m, -kier * 16); trzes = 5; dzw('bol');
  if (m.hp <= 0) { m.pada = .001; m.pk = kier; S.koniec = .001; $('ratunek').hidden = true; }
}
function ratunek() {
  const m = S && S.mag; if (tryb !== 'gra' || !m || m.pada || m.ratunek > 0 || pauza) return; m.ratunek = 9; m.nietyk = max(m.nietyk, 1.2); dzw('ratunek'); trzes = 3;
  S.kregi.push({ x: m.x, y: m.y, r: 130, t: 0, typ: 'lod' });
  for (const w of S.wrogowie) if (zywy(w) && odl(w, m) < 150) { const k = atan2(w.y - m.y, w.x - m.x), q = w.m.boss ? 20 : 58; for (let j = q; j > 0; j -= 8) if (wolno(w.x + cos(k) * j, w.y + sin(k) * j * .7)) { w.x += cos(k) * j; w.y += sin(k) * j * .7; break; } zamroz(w, 1.8); traf(w, 6, sign(cos(k)) || 1); }
  S.kulki = S.kulki.filter(q => odl(q, m) > 160); const b = $('ratunek'); b.classList.add('wcisk'); setTimeout(() => b.classList.remove('wcisk'), 140);
}
function skocz(w, x, y, d, h, duzy) { w.skacze = { x0: w.x, y0: w.y, x, y, t: 0, d, h, duzy }; }
function ruszWroga(w, dt) {
  const m = S.mag, wol = w.wolny > 0 ? .55 : 1;
  w.blysk -= dt; w.tr += dt; w.wolny -= dt; w.porazenie -= dt;
  if (w.t < .34) { const p = w.t; w.t += dt; if (p < .34 && w.t >= .34) { bujnij(w, 8); kurz(w.x, w.y, w.waga); dzw(w.m.boss ? 'bum' : 'stuk', w.waga); if (w.m.boss) wstrzas(9); } return; }
  if (w.pada) { w.pada += dt; return; }
  if (w.pali > 0) { const p = floor(w.pali * 2); w.pali -= dt; if (floor(w.pali * 2) < p) { w.hp -= 2.5; if (w.hp <= 0) { traf(w, 1, 1); return; } } }
  if (w.lod > 0) { w.lod -= dt; return; }
  if (w.porazenie > 0) return;
  const s = w.skacze;
  if (s) {
    s.t += dt * (s.duzy ? 1 : wol); const f = min(1, s.t / s.d), e = f * f * (3 - 2 * f); w.x = s.x0 + (s.x - s.x0) * e; w.y = s.y0 + (s.y - s.y0) * e; w.z = s.h * sin(f * PI) ** .75; w.a = 8 * sign(s.x - s.x0) * sin(f * PI);
    if (f >= 1) {
      w.skacze = null; w.z = w.a = 0; bujnij(w, 6 * sign(s.x - s.x0 || 1)); kurz(w.x, w.y, w.waga * .8); w.czeka = w.m.czeka * los(.85, 1.3);
      if (s.duzy) { dzw('bum'); wstrzas(w.m.boss ? 10 : 6); if (odl(w, m) < w.m.promien + 14) boli(sign(w.x - m.x) || 1); if (w.m.boss) { const o = random(); for (let j = 0; j < 9; j++) kulka(w, (j + o) / 9 * 2 * PI, 120); w.czeka = 1.6; if (w.hp < w.max * .8 && S.wrogowie.filter(q => !q.pada).length < 6) for (const q of [-1, 1]) { const x = w.x + q * 80; if (wolno(x, w.y)) wrog('slime', x, w.y, .2); } } }
      else dzw('stuk', w.waga * .7);
    } return;
  }
  if (S.pokaz || m.pada) { if (!S.pokaz) return; }
  const d = odl(w, m), kat = atan2(m.y - w.y, m.x - w.x);
  if (w.m.strzal && !S.pokaz) { w.strzal -= dt * wol; if (w.strzal <= 0 && d < 340) { w.strzal = w.m.strzal * los(.9, 1.2); bujnij(w, 14 * (sign(w.x - m.x) || 1)); dzw('kulka'); if (w.k === 'grzyb') for (const q of [-.32, 0, .32]) kulka(w, kat + q, 105); else kulka(w, kat); } }
  if (w.cel) { w.cel.t -= dt * wol; if (w.cel.t <= 0) { skocz(w, w.cel.x, w.cel.y, .55, 120, 1); w.cel = null; } return; }
  if (w.m.skok && !S.pokaz) { w.skok -= dt * wol; if (w.skok <= 0 && d < 260) { w.skok = w.m.skok * (w.m.boss && w.hp < w.max / 2 ? .7 : 1); let x = m.x, y = m.y; const l = hypot(x - w.x, y - w.y), z = min(1, 190 / (l || 1)); x = w.x + (x - w.x) * z; y = w.y + (y - w.y) * z; if (wolno(x, y)) { w.cel = { x, y, t: .7 }; S.kregi.push({ x, y, r: w.m.promien, t: 0, typ: 'uwaga', d: 1.25, w }); return; } } }
  w.czeka -= dt * wol; if (w.czeka > 0) return;
  let ku = kat; if (w.m.dystans) ku = d < w.m.dystans - 30 ? kat + PI : d > w.m.dystans + 45 ? kat : kat + PI / 2 * (w.waga * 1e3 % 2 ? 1 : random() < .5 ? 1 : -1);
  for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const k = w.m.krok * los(.85, 1.1), x = w.x + cos(ku + o) * k, y = w.y + sin(ku + o) * k * .8; if (wolno(x, y) && S.wrogowie.every(q => q === w || q.pada || hypot(x - q.x, (y - q.y) * FL) > (q.r + w.r) * .92)) return skocz(w, x, y, .36 * w.waga ** .3, w.m.h); }
  w.czeka = .25;
}
function wstrzas(k) { trzes = max(trzes, k); for (const f of [S.mag, S.szop, ...S.wrogowie]) if (!f.pada && !f.skacze) { f.pod = .001; bujnij(f, los(-6, 6)); } }

/* ---------- krok gry ---------- */
const ster = { x: 0, y: 0 }, klaw = {};
function krok(dt) {
  S.t += dt; trzes *= exp(-9 * dt); const m = S.mag, p = S.mapa[S.nr];
  for (const [id, k] of S.kafle) {
    if (k.stan === 'spada') { const q = k.t; k.t += dt; if (k.t >= .3) { k.stan = 'lezy'; k.t = 0; dzw('kafel'); if (!S.pokaz) trzes = max(trzes, 1.4); kurz(k.c * TW, k.r * TH + 50, 1.3); } }
    else if (k.stan === 'wraca') { k.t += dt; if (k.t > .5) { S.kafle.delete(id); k.stan = 'pudelko'; } }
  }
  if (p.ognisko && p.stan === 'lezy' && !S.ogn) S.ogn = { ...srodek(p), t: -.6 };
  if (S.ogn) { const q = S.ogn.t; S.ogn.t += dt; if (q < .34 && S.ogn.t >= .34) { dzw('stuk', 1.4); kurz(S.ogn.x, S.ogn.y, 1.4); } }

  // mag: rusza się od razu i płynnie
  m.blysk -= dt; m.tr += dt; m.nietyk -= dt; m.ratunek -= dt; m.ts = (m.ts ?? 9) + dt;
  if (m.t < .34) { const q = m.t; m.t += dt; if (m.t >= .34 && q < .34) { bujnij(m, 7); kurz(m.x, m.y, 1); dzw('stuk'); } }
  else if (m.pada) m.pada += dt;
  else {
    let x = ster.x + (klaw.p ? 1 : 0) - (klaw.l ? 1 : 0), y = ster.y + (klaw.d ? 1 : 0) - (klaw.g ? 1 : 0); const l = hypot(x, y); if (S.pokaz) x = y = 0;
    if (l > .12 && !S.pokaz) { const v = 158 * min(1, l) / l * dt; if (wolno(m.x + x * v, m.y)) m.x += x * v; if (wolno(m.x, m.y + y * v * .85)) m.y += y * v * .85; m.idzie = (m.idzie || 0) + dt; } else m.idzie = 0;
    m.z = m.idzie ? abs(sin(m.idzie * 11)) * 7 : 0; m.a = m.idzie ? 4 * sin(m.idzie * 11) : 0;
    m.strzal -= dt; if (m.strzal <= 0 && strzel()) m.strzal = W[rozdzka].co;
  }

  // przebieg: polana, walka, następne kafle
  const lezy = p.kafle.every(k => k.stan === 'lezy');
  if (S.pokaz) { if (lezy && m.t >= .34 && S.wrogowie.filter(w => !w.pada).length < 3) { const s = srodek(p); const x = s.x + los(-160, 160), y = s.y + los(-130, 60); if (hypot(x - m.x, (y - m.y) * FL) > 95 && S.wrogowie.every(w => hypot(x - w.x, (y - w.y) * FL) > 62)) wrog(random() < .7 ? 'slime' : 'grzyb', x, y, .1); } }
  else if (p.stan === 'lezy' && lezy && m.t >= .34 && (S.nr === 0 || m.y < (p.dol + .35) * TH)) {
    if (S.nr > 0) { S.kafle.forEach(k => { if (!p.kafle.includes(k) || k.r > p.dol) { k.stan = 'wraca'; k.t = -random() * .25; } }); S.monety.forEach(q => { if (q.y > (p.dol + .5) * TH) q.zab = 1; }); }
    p.stan = 'walka'; p.fala = 0; p.przerwa = .4;
  } else if (p.stan === 'walka') {
    if (p.ognisko) { if (S.ogn && S.ogn.t > .5 && odl(m, S.ogn) < 105) { m.hp = m.max; S.kregi.push({ x: S.ogn.x, y: S.ogn.y, r: 110, t: 0, typ: 'ogien' }); dzw('moneta'); dalej(p); } }
    else if (!S.wrogowie.some(w => !w.pada)) { p.przerwa -= dt; if (p.przerwa <= 0 && !m.pada) { if (p.fala < p.fale.length) { fala(p); p.przerwa = .7; } else dalej(p); } }
  }
  if (S.koniec) { S.koniec += dt; if (S.koniec > 1.5 && tryb === 'gra') pokazKoniec(); }

  for (const w of S.wrogowie) {
    ruszWroga(w, dt);
    if (zywy(w) && w.lod <= 0 && w.z < 9 && odl(w, m) < (w.r + m.r) * .88) boli(sign(w.x - m.x) || 1);
  }
  S.wrogowie = S.wrogowie.filter(w => !(w.pada > 1.05));

  // żetony magii
  for (const z of S.zetony) {
    z.t += dt;
    if (z.odbity) { z.odbity += dt; z.x += z.vx * dt; z.y += z.vy * dt; z.vz -= 520 * dt; z.z += z.vz * dt; if (z.z < 3) { z.z = 3; if (z.vz < -60) { z.vz *= -.4; } else { z.vz = 0; z.vx *= .9; z.vy *= .9; } } else z.kat += dt * 6; continue; }
    if (z.cel && zywy(z.cel)) { const k = atan2(z.cel.y - z.y, z.cel.x - z.x); let r = k - z.kat; r = atan2(sin(r), cos(r)); z.kat += max(-9 * dt, min(9 * dt, r)); if (z.b.skoki) z.kat = k; }
    z.x += cos(z.kat) * z.v * dt; z.y += sin(z.kat) * z.v * dt; z.z += (26 - z.z) * min(1, dt * 6);
    for (const w of S.wrogowie) if (zywy(w) && !z.byl.includes(w) && hypot(z.x - w.x, (z.y - w.y) * 1.4) < w.r + 9) { zetonTrafil(z, w); break; }
    if (z.t > 1.1 && !z.odbity) { z.odbity = .001; z.vx = cos(z.kat) * 50; z.vy = sin(z.kat) * 50; z.vz = 0; }
  }
  S.zetony = S.zetony.filter(z => !(z.odbity > 1.3));

  // czerwone kulki potworów: lecą nisko, odbijają się, toczą
  for (const k of S.kulki) { k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z = k.t < .5 ? 30 * (1 - (k.t / .5) ** 2) + 5 : 5 + abs(sin((k.t - .5) * 8)) * 12 * exp(-2.4 * (k.t - .5)); if (!m.pada && hypot(k.x - m.x, (k.y - m.y) * FL) < m.r * .8 + 6) { if (m.nietyk <= 0) k.t = 9; boli(sign(k.vx) * -1 || 1); } if (!stoi(k.x, k.y)) k.t = max(k.t, 3.1); }
  S.kulki = S.kulki.filter(k => k.t < 3.4);

  for (const q of S.monety) {
    q.t += dt; if (q.t < .7) { const x = q.x + q.vx * dt, y = q.y + q.vy * dt; if (stoi(x, y)) { q.x = x; q.y = y; } } q.vz -= 520 * dt; q.z = max(0, q.z + q.vz * dt); if (!q.z) q.vz = abs(q.vz) > 50 ? -q.vz * .4 : 0;
    if (q.t > .5 && (odl(q, m) < 46 || odl(q, S.szop) < 34) && !q.zab) { q.zab = 1; S.ile++; dzw('moneta'); }
  }
  S.monety = S.monety.filter(q => !q.zab);
  ruszSzopa(dt, p);
  for (const k of S.kregi) { k.t += dt; if (k.w && (k.w.pada || (!k.w.cel && !k.w.skacze?.duzy))) k.t = 99; } S.kregi = S.kregi.filter(k => k.t < (k.d || .4));
  for (const k of S.kurz) k.t += dt; S.kurz = S.kurz.filter(k => k.t < .4);
  for (const f of [m, S.szop, ...S.wrogowie]) if (f.pod) { f.pod += dt; if (f.pod > .24) f.pod = 0; }

  // kamera
  const s = srodek(p), wal = p.stan === 'walka', cx = S.pokaz ? s.x : m.x + (s.x - m.x) * (wal ? .35 : 0), cy = S.pokaz ? s.y : m.y - (wal ? 14 : 70) + (wal ? (s.y - m.y) * .3 : 0), q = 1 - exp(-4 * dt);
  kam.x += (cx - kam.x) * q; kam.y += (cy - kam.y) * q;
}
function dalej(p) {
  p.stan = 'gotowe'; if (S.nr + 1 >= S.mapa.length) { S.koniec = .001; S.wygrana = 1; return; }
  S.nr++; droga(); poloz(S.mapa[S.nr], .25);
}
function ruszSzopa(dt, p) {
  const s = S.szop, m = S.mag; s.blysk -= dt; s.tr += dt;
  if (s.t < .34) { const q = s.t; s.t += dt; if (s.t >= .34 && q < .34) { bujnij(s, 7); kurz(s.x, s.y, .9); dzw('stuk'); } return; }
  const h = s.skacze; if (h) { h.t += dt; const f = min(1, h.t / h.d), e = f * f * (3 - 2 * f); s.x = h.x0 + (h.x - h.x0) * e; s.y = h.y0 + (h.y - h.y0) * e; s.z = h.h * sin(f * PI) ** .75; s.a = 8 * sign(h.x - h.x0) * sin(f * PI); if (f >= 1) { s.skacze = null; s.z = s.a = 0; s.czeka = .1; bujnij(s, 5); } return; }
  if ((s.czeka -= dt) > 0 || S.pokaz) return;
  let c = null, d = 260; for (const q of S.monety) if (q.t > .6) { const o = odl(q, s); if (o < d) { d = o; c = q; } }
  if (!c) c = p.stan === 'lezy' && S.nr > 0 && odl(s, m) < 150 && m.y > (p.dol + .3) * TH ? { x: p.kol * TW, y: p.dol * TH } : odl(s, m) > 82 ? m : null; // gdy droga wolna, szop biegnie przodem
  if (!c) return;
  if (odl(s, m) > 420) { s.x = m.x + 40; s.y = m.y + 10; s.t = 0; return; }
  const k = atan2(c.y - s.y, c.x - s.x), l = min(46, hypot(c.x - s.x, c.y - s.y));
  for (const o of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) { const x = s.x + cos(k + o) * l, y = s.y + sin(k + o) * l; if (wolno(x, y, 12)) return skocz(s, x, y, .3, 24); } s.czeka = .2;
}

/* ---------- rysowanie ---------- */
const cv = $('c'), g = cv.getContext('2d', { alpha: false }); let winieta = null, cien = null;
function rozmiar() {
  const d = min(2.5, devicePixelRatio || 1), w = innerWidth, h = innerHeight, s = max(.72, min(1.5, min(w / 390, h / 640))); wid = { w: w / s, h: h / s, s, d }; cv.width = round(w * d); cv.height = round(h * d);
  winieta = g.createRadialGradient(wid.w / 2, wid.h * .47, min(wid.w, wid.h) * .42, wid.w / 2, wid.h / 2, hypot(wid.w, wid.h) * .56); winieta.addColorStop(0, '#05031200'); winieta.addColorStop(1, '#050312d0');
}
const round = Math.round;
function robCien() { cien = document.createElement('canvas'); cien.width = 128; cien.height = 64; const c = cien.getContext('2d'); c.scale(1, .5); const q = c.createRadialGradient(64, 64, 20, 64, 64, 64); q.addColorStop(0, '#02030ed8'); q.addColorStop(.6, '#02030e90'); q.addColorStop(1, '#02030e00'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }
function rysCien(x, y, z, r) { const k = r * (1.22 + z / 260); g.globalAlpha = 1 / (1 + z / 70); g.drawImage(cien, x + 4 + z * .35 - k, y + 3 + z * .16 - k * .46, k * 2, k * .92); g.globalAlpha = 1; }
const koly = f => f.tr < 1.2 ? f.ar * exp(-6.5 * f.tr) * cos(25 * f.tr / f.waga ** .35) : 0;
function rysFig(f, img) {
  let z = f.z, a = f.a + koly(f), al = 1, x = f.x; const y = f.y;
  if (f.t < 0) return; if (f.t < .34) { const q = f.t / .34; z = (1 - q * q) * 330; al = min(1, f.t / .12); a = 5 * (1 - q); }
  if (f.pod) z += 11 * sin(f.pod / .24 * PI);
  if (f.ts < .3) a += f.ks * 15 * sin(f.ts / .3 * PI);
  let lez = 0; if (f.pada) { const q = min(1, f.pada / .3); lez = q; a = f.pk * (88 * q ** 2.2 - (q >= 1 ? 9 * sin(min(1, (f.pada - .3) / .16) * PI) : 0)); x += f.pk * 10 * q; if (f.m) al = 1 - max(0, (f.pada - .8) / .25); }
  const [bx, by, br, k] = FIG[f.k], r = br * k, s = 1 + z / 900, n = V[img || f.img || f.k], ob = abs(a) < .1 ? 0 : sign(a) * min(1, abs(a) / 6);
  g.globalAlpha = 1;
  g.save(); g.translate(x + ob * r, y - z); g.rotate(a * PI / 180); g.scale(s, s); g.globalAlpha = al;
  const o = f.blysk > 0 ? n.b : f.lod > 0 ? n.z : f.pali > 0 ? n.o : n.n; if (f.nietyk > 0 && !f.pada && floor(f.nietyk * 12) % 2 && f.blysk <= 0) g.globalAlpha = .55;
  g.drawImage(o, (-bx) * k - ob * r, -by * k, o.width * k, o.height * k);
  if (!lez && f.t >= .34 && (f.m ? f.hp < f.max : f.k === 'mag_jasny' && !S.pokaz)) { // życie: obręcz podstawki, której ubywa
    const q = max(0, f.hp / f.max), t = f.m ? 3.2 : 4.5, yy = f.k === 'mag_jasny' ? 7 : 5; g.lineCap = 'round';
    g.lineWidth = t + 2.4; g.strokeStyle = '#0b0818'; g.beginPath(); g.ellipse(-ob * r, yy, r + 1.5, r * .4, 0, .06, PI - .06); g.stroke();
    if (q > 0) { g.lineWidth = t; g.strokeStyle = f.m ? '#f2e4c4' : q <= .34 ? '#ff9d3c' : '#fff3d2'; g.beginPath(); g.ellipse(-ob * r, yy, r + 1.5, r * .4, 0, PI - .06 - (PI - .12) * q, PI - .06); g.stroke(); }
  }
  g.restore(); g.globalAlpha = 1;
  if (f.m && !f.pada && (f.pali > 0 || f.zimno > 0 || f.lod > 0)) { const i = f.pali > 0 ? I.ogien : I.lod, w = 20; g.save(); g.translate(x + r * .95, y + 4 - z); g.rotate(-PI / 2); g.drawImage(i, -w / 2, -w * i.height / i.width / 2, w, w * i.height / i.width); g.restore(); }
}
function cienFig(f) { if (f.t < 0) return; let z = f.z, x = f.x, r = f.r; if (f.t < .34) z = (1 - (f.t / .34) ** 2) * 330; if (f.pada) { const q = min(1, f.pada / .3); if (f.m && f.pada > .85) return; x += f.pk * q * f.r * 1.5; r *= 1 + .3 * q; } rysCien(x, f.y, z, r); }
function rysuj() {
  const { w, h, s, d } = wid, dol = tryb === 'wybor' ? min(h * .27, 235) : 0; g.setTransform(s * d, 0, 0, s * d, 0, 0);
  const tx = w / 2 - kam.x + sin(S.t * 71) * trzes * .4, ty = h / 2 - dol + 26 - kam.y + sin(S.t * 63) * trzes;
  const st = 420, ox = ((tx % st) + st) % st - st, oy = ((ty % st) + st) % st - st; for (let y = oy; y < h; y += st) for (let x = ox; x < w; x += st) g.drawImage(I.stol, x, y, st + .5, st + .5);
  g.save(); g.translate(tx, ty);
  const wi = (x, y, r) => abs(x - kam.x) < w / 2 + r && y > kam.y - h / 2 - r - 60 && y < kam.y + h / 2 + r + dol;
  const kaf = [...S.kafle.values()].sort((a, b) => a.r - b.r);
  for (const k of kaf) if (k.stan === 'lezy' && wi(k.c * TW, k.r * TH, 100)) { g.fillStyle = '#04030c90'; g.fillRect(k.c * TW - 70, k.r * TH - 50, TW + 1, TH + 6); }
  for (const k of kaf) {
    if (!wi(k.c * TW, k.r * TH, 100)) continue; const x = k.c * TW, y = k.r * TH; let z = 0, al = 1, o = 0;
    if (k.stan === 'spada') { if (k.t < 0) continue; const f = k.t / .3; z = (1 - f * f) * 260; al = min(1, f * 3); o = k.obr * (1 - f); } else if (k.stan === 'wraca') { const f = max(0, k.t / .5); z = f * f * 260; al = 1 - f; o = .1 * f; }
    if (z > 4) { g.globalAlpha = al * .5; g.fillStyle = '#04030c'; g.fillRect(x - 70 + z * .15, y - 55 + z * .1, 140, 112); }
    g.save(); g.translate(x, y - z); if (o) g.rotate(o); g.globalAlpha = al; g.fillStyle = '#17112b'; g.beginPath(); g.roundRect(-74, -50, 148, 118, 7); g.fill(); g.fillStyle = '#3b2f56'; g.fillRect(-69, 59.5, 138, 1.5);
    g.drawImage(I[k.img], -TW / 2 + .5, -TH / 2, TW - 1, TH - .5); g.restore(); g.globalAlpha = 1;
  }
  // rzeczy płaskie na planszy
  for (const k of S.kregi) {
    if (k.typ === 'uwaga') { const f = min(1, k.t / .22), z = (1 - f * f) * 70, i = I.znacznik, q = k.r * 2.12; g.globalAlpha = min(1, k.t / .1); g.fillStyle = '#d0101a2e'; g.beginPath(); g.ellipse(k.x, k.y, k.r, k.r * .42, 0, 0, 7); g.fill(); g.drawImage(i, k.x - q / 2, k.y - z - q * .215, q, q * .43); }
    else { const f = k.t / .4, r = k.r * (1 - (1 - f) ** 3); g.globalAlpha = 1 - f; g.lineWidth = 7 * (1 - f) + 1; g.strokeStyle = k.typ === 'lod' ? '#b7e4ff' : '#ffb14a'; g.beginPath(); g.ellipse(k.x, k.y, r, r * .55, 0, 0, 7); g.stroke(); g.fillStyle = k.typ === 'lod' ? '#8fd0ff40' : '#ff8a2a50'; g.fill(); }
    g.globalAlpha = 1;
  }
  const og = S.ogn && S.ogn.t > 0 ? S.ogn : null; if (og) { const r = 190 + 9 * sin(S.t * 9) + 6 * sin(S.t * 23), q = g.createRadialGradient(og.x, og.y, 8, og.x, og.y, r); q.addColorStop(0, '#ff9b3a66'); q.addColorStop(1, '#ff7a1a00'); g.fillStyle = q; g.fillRect(og.x - r, og.y - r, r * 2, r * 2); }
  const lista = [];
  if (og) { const f = fig('ognisko', og.x, og.y, { t: og.t }); cienFig(f); lista.push([og.y, () => rysFig(f)]); }
  for (const f of [S.szop, S.mag, ...S.wrogowie]) { cienFig(f); lista.push([f.y, () => rysFig(f)]); }
  for (const z of S.zetony) { const r = z.b.dl; rysCien(z.x, z.y, z.z, r * .3); lista.push([z.y + 12, () => { const i = I[z.b.img], hh = r * i.height / i.width; g.save(); g.translate(z.x, z.y - z.z); g.rotate(z.kat); g.globalAlpha = z.odbity ? 1 - max(0, (z.odbity - .8) / .5) : 1; g.drawImage(i, -r / 2, -hh / 2, r, hh); g.restore(); }]); }
  for (const k of S.kulki) { rysCien(k.x, k.y, k.z, 8); lista.push([k.y + 8, () => { g.globalAlpha = k.t > 3 ? max(0, 1 - (k.t - 3) / .4) : 1; g.drawImage(I.pocisk_potwora, k.x - 9, k.y - k.z - 12, 18, 17.6); g.globalAlpha = 1; }]); }
  for (const q of S.monety) { rysCien(q.x, q.y, q.z, 9); lista.push([q.y, () => g.drawImage(I.monety, q.x - 12, q.y - q.z - 15, 24, 22.5)]); }
  for (const k of S.kurz) lista.push([k.y - 1, () => { const f = k.t / .4; g.fillStyle = 'rgba(158,152,182,' + .3 * (1 - f) + ')'; for (let j = 0; j < 8; j++) { const a = j / 8 * 2 * PI + j, r = (20 + 26 * f ** .5) * k.k ** .45; g.beginPath(); g.ellipse(k.x + r * cos(a), k.y + r * .42 * sin(a) - 6 * f, 4 + 4 * f, 3 + 3 * f, 0, 0, 7); g.fill(); } }]);
  lista.sort((a, b) => a[0] - b[0]); for (const l of lista) l[1]();
  g.restore(); g.fillStyle = winieta; g.fillRect(0, 0, w, h);
  if (palec) { const p = palec, k = 1 / s; g.lineWidth = 2.5; g.strokeStyle = '#e9dcc055'; g.fillStyle = '#e9dcc033'; g.beginPath(); g.arc(p.x0 * k, p.y0 * k, 46, 0, 7); g.stroke(); g.beginPath(); g.arc(p.x0 * k + ster.x * 40, p.y0 * k + ster.y * 40, 19, 0, 7); g.fill(); }
}

/* ---------- ekrany ---------- */
function droga() { $('droga').hidden = tryb === 'wybor'; $('droga').innerHTML = POKOJE.map((p, i) => `<li class="${p.boss ? 'boss ' : ''}${S && i === S.od + S.nr ? 'jest' : S && i < S.od + S.nr ? 'byl' : ''}"></li>`).join(''); }
function wybor() { tryb = 'wybor'; $('koniec').hidden = $('ratunek').hidden = true; $('wybor').hidden = false; palec = null; ster.x = ster.y = 0; nowa(0, true); }
function graj(od) { tryb = 'gra'; $('wybor').hidden = $('koniec').hidden = true; $('ratunek').hidden = false; nowa(od); }
function pokazKoniec() { tryb = 'koniec'; $('ratunek').hidden = true; palec = null; ster.x = ster.y = 0; $('koniec').hidden = false; $('koniec').querySelector('h2').textContent = S.wygrana ? 'Królowa leży' : 'Mag leży'; $('wynik').querySelector('b').textContent = S.ile; $('jeszcze').textContent = S.wygrana ? 'Od nowa' : 'Jeszcze raz'; $('jeszcze').focus({ preventScroll: true }); }
$('karty').innerHTML = Object.entries(W).map(([k, b]) => `<button class="karta" role="radio" data-r="${k}" style="--kol:${b.kol}"><svg viewBox="0 0 100 92" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M22 86 58 38" stroke="#2c1a10" stroke-width="8" stroke-linecap="round"/><path d="M22 86 58 38" stroke="#7a4d28" stroke-width="5" stroke-linecap="round"/><path d="m27 79 5-7M50 49l5-7" stroke="#d9a94e" stroke-width="7"/><image href="g/${b.img}.webp" x="30" y="4" width="66" height="50" transform="rotate(-50 63 29)"/></svg><b>${b.nazwa}</b><span>${b.opis}</span></button>`).join('');
$('etapy').innerHTML = POKOJE.map((p, i) => `<button role="radio" data-e="${i}" aria-label="Start od miejsca ${i + 1}"><img src="g/${p.ik}.webp" alt=""></button>`).join('');
function zaznacz() { document.querySelectorAll('.karta').forEach(k => k.setAttribute('aria-checked', k.dataset.r === rozdzka)); document.querySelectorAll('#etapy button').forEach(k => k.setAttribute('aria-checked', +k.dataset.e === start)); $('dzwiek').classList.toggle('nie', !gra_dzw); }
$('karty').onclick = e => { const k = e.target.closest('.karta'); if (k) { rozdzka = k.dataset.r; if (S) { S.zetony = []; S.mag.strzal = .15; } zaznacz(); } };
$('etapy').onclick = e => { const k = e.target.closest('button'); if (k) { start = +k.dataset.e; zaznacz(); } };
$('graj').onclick = () => { S.ile = 0; graj(start); };
$('jeszcze').onclick = () => { if (S.wygrana) S.ile = 0; graj(S.wygrana ? 0 : S.od + S.nr); };
$('inna').onclick = wybor;
$('wroc').onclick = () => { if (tryb === 'wybor') location.href = '../'; else wybor(); };
$('dzwiek').onclick = () => { gra_dzw = !gra_dzw; store.set('fig_dzwiek', gra_dzw ? '1' : '0'); budzik(); zaznacz(); };
$('ratunek').addEventListener('pointerdown', e => { e.preventDefault(); ratunek(); });

/* ---------- sterowanie ---------- */
let palec = null, pauza = false;
addEventListener('pointerdown', budzik, true); addEventListener('keydown', budzik, true);
cv.addEventListener('pointerdown', e => { if (tryb !== 'gra' || palec) return; palec = { id: e.pointerId, x0: e.clientX, y0: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => { if (!palec || e.pointerId !== palec.id) return; const R = 46 * wid.s; let x = (e.clientX - palec.x0) / R, y = (e.clientY - palec.y0) / R; const l = hypot(x, y); if (l > 1) { palec.x0 += (x - x / l) * R; palec.y0 += (y - y / l) * R; x /= l; y /= l; } ster.x = x; ster.y = y; });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (palec && e.pointerId === palec.id) { palec = null; ster.x = ster.y = 0; } });
const KL = { ArrowUp: 'g', KeyW: 'g', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'p', KeyD: 'p' };
addEventListener('keydown', e => { if (KL[e.code] && tryb === 'gra') { klaw[KL[e.code]] = 1; e.preventDefault(); } if (e.code === 'Space' && tryb === 'gra') { ratunek(); e.preventDefault(); } if (e.code === 'Escape' && tryb !== 'wybor') wybor(); });
addEventListener('keyup', e => { if (KL[e.code]) klaw[KL[e.code]] = 0; });
addEventListener('blur', () => { for (const k in klaw) klaw[k] = 0; });
document.addEventListener('visibilitychange', () => { pauza = document.hidden; if (AC) document.hidden ? AC.suspend() : budzik(); });
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
addEventListener('resize', rozmiar);

/* ---------- pętla ---------- */
let bylo = 0;
function petla(t) { requestAnimationFrame(petla); let dt = min(.05, (t - bylo) / 1000 || 0); bylo = t; if (pauza) return; while (dt > 0) { krok(min(dt, .017)); dt -= .017; } rysuj(); const b = $('ratunek'); if (!b.hidden) b.style.setProperty('--ile', (100 - max(0, S.mag.ratunek) / 9 * 100) + '%'); }
laduj().then(() => { robCien(); rozmiar(); zaznacz(); if (Q.has('pokoj')) graj(start); else wybor(); $('laduje').remove(); requestAnimationFrame(petla); })
  .catch(e => { $('laduje').textContent = 'Nie udało się wczytać gry. Odśwież stronę.'; console.error(e); });
