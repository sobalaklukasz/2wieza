'use strict';
/* Czar na środku kręgu: jedyny czar, który gracz rzuca sam. Karmią go trzy miejsca na runy, w Podróży i w Egzaminie tak samo.
   Prowadzi żywioł, którego jest najwięcej: jego czar leci tyle razy, ile leży jego run, a każda inna runa dokłada do tych czarów swój efekt (dodatki).
   Remis (trzy różne albo 1 i 1): prowadzi najmocniejsza runa, a przy stole stuknięcie w środek zmienia prowadzącą (PDR.sr).
   Siła każdego czaru zależy od poziomu jego runy. Ładuje się sam, tylko w walce (PDR.lad: 0 pusty, 1 gotowy), i zostaje naładowany na następną arenę.
   Tu są zasady, celowanie, rysunek środka i guzik w walce. Stół (stol.js) rysuje rynny i samo okno na środku. S.srod = { po: [czary, które polecą za chwilę], kl: [klątwy], sk: [skały z trzęsienia] }. */
const Srodek = (() => {
  const CZAS = 12, ZASIEG = 460, BLISKO = 300 /* od kiedy szop podpowiada czar */, POZIOM = [1, 1.5, 2.2];
  // ile bije jeden czar: [w zwykłych wrogów, w bossa]; dobrane pomiarem, żeby jeden rzut każdego żywiołu był wart mniej więcej tyle samo, a czary, które zatrzymują wrogów, trochę mniej (robocze/boty/czary_srodka.mjs)
  const MOC = { ogien: [1.1, 2.2], piorun: [2.3, 2.5], natura: [1.6, 1.05], zimno: [4.1, 9], woda: [2.4, 6.2], trucizna: [1.2, 5], swiatlo: [1.8, 1.1], smierc: [2.5, .5], kamien: [1.6, 7], wiatr: [1.05, 4] };
  const JESZCZE = { ogien: .38, piorun: .38, natura: 0, zimno: .5, woda: .48, trucizna: .7, swiatlo: 0, smierc: .4, kamien: .8, wiatr: 1 }; // gdy wrogów jest mniej niż czarów, lecą jeden po drugim w to samo miejsce, co tyle sekund

  /* ---------- kto prowadzi ---------- */
  const jest = (s = PDR) => !!s && !!(s.egz || s.dal || s.okno || s.kr > 2 || s.kr > 1 && s.kosci && s.kosci.nau && s.kosci.nau.srod); // w Podróży czar na środku i jego guzik pojawiają się dopiero przy pierwszym stole Starego cmentarza (autor: „przedstaw na późniejszym etapie gry”, 2026-12-30: jedna nowa rzecz na krainę); kto poznał go już w jaskini, ten go ma dalej
  function uklad(s = PDR) {
    if (!s || !s.m || !jest(s)) return null; const l = []; for (let j = 0; j < s.ob; j++) if (s.m[j]) l.push({ k: s.m[j], l: s.mie['m' + j] || 0, j }); if (!l.length) return null;
    const ile = k => l.filter(q => q.k === k).length, sila = k => max(...l.filter(q => q.k === k).map(q => q.l)), naj = max(...l.map(q => ile(q.k))), kand = [...new Set(l.map(q => q.k))].filter(k => ile(k) === naj).sort((a, b) => sila(b) - sila(a)), k = kand.includes(s.sr) ? s.sr : kand[0];
    const pr = l.filter(q => q.k === k).sort((a, b) => b.l - a.l), dod = l.filter(q => q.k !== k); return { k, n: pr.length, pr, dod, kand, id: k + pr.length + dod.map(q => q.k + q.j).join('') + pr.map(q => q.j).join('') };
  }
  function zmien() { const u = uklad(); if (!u || u.kand.length < 2) return 0; const l = RUNY.filter(k => u.kand.includes(k)); PDR.sr = l[(l.indexOf(u.k) + 1) % l.length]; return 1; } // po kolei, zawsze w tę samą stronę

  /* ---------- napisy: nazwa czaru, co robi i co dokładają inne runy ---------- */
  const NAZ = {
    ogien: ['Meteor', 'Dwa meteory', 'Trzy meteory', 'spada na wrogów', 'spadają na wrogów'], piorun: ['Wielki piorun', 'Dwa pioruny', 'Trzy pioruny', 'bije najsilniejszego wroga', 'biją najsilniejszych wrogów'], natura: ['Wielki duszek', 'Dwa wielkie duszki', 'Trzy wielkie duszki', 'walczy obok maga', 'walczą obok maga'],
    zimno: ['Lodowe kolce', 'Podwójne lodowe kolce', 'Potrójne lodowe kolce', 'zamrażają wrogów', 'zamrażają wrogów'], woda: ['Fala', 'Dwie fale', 'Trzy fale', 'zmiata wrogów', 'zmiatają wrogów'], trucizna: ['Trujący deszcz', 'Dwa trujące deszcze', 'Trzy trujące deszcze', 'pada na wrogów', 'padają na wrogów'],
    swiatlo: ['Słup światła', 'Dwa słupy światła', 'Trzy słupy światła', 'goni wrogów', 'gonią wrogów'], smierc: ['Klątwa', 'Dwie klątwy', 'Trzy klątwy', 'wróg obrywa 2 razy mocniej', 'wrogowie obrywają 2 razy mocniej'], kamien: ['Trzęsienie ziemi', 'Dwa trzęsienia ziemi', 'Trzy trzęsienia ziemi', 'ogłusza wrogów', 'ogłuszają wrogów'], wiatr: ['Trąba powietrzna', 'Dwie trąby powietrzne', 'Trzy trąby powietrzne', 'wciąga wrogów', 'wciągają wrogów']
  };
  const nazwa = u => NAZ[u.k][u.n - 1], co = u => NAZ[u.k][u.n > 1 ? 4 : 3];

  /* ---------- rysunek: jeden dla stołu i dla guzika w walce, malowany raz na układ ---------- */
  const OBR = { ogien: ['e_meteor', 1], piorun: ['e_grom', .42], natura: ['duszek1', .7], zimno: ['e_kolce', .95], woda: ['e_fala', 1.1], trucizna: ['e_jad', 1.15], swiatlo: ['e_slup', .75], smierc: ['e_klatwa', 1.15], kamien: ['zw_kamien3', 1.1], wiatr: ['zy_wiatr', .9] }; // obrazek czaru i jak szeroki
  const EF = { ogien: ['e_meteor'], piorun: ['e_grom'], natura: [], zimno: ['e_kolce'], woda: ['e_fala', 'e_plusk'], trucizna: ['e_jad'], swiatlo: ['e_slup'], smierc: ['e_klatwa'], kamien: ['zw_kamien3', 'pekniecie_c'], wiatr: ['wir1', 'wir2'] }; // co musi być wczytane, zanim czar poleci
  const KAT = [-150, -30, 90], pam = new Map(); let ramka = null; // skąd do środka wpada płyn z każdej runy
  function oprawa() { // sama oprawa z kolcami, bez ciemnego wnętrza, żeby czar był pod kolcami
    if (ramka) return ramka; const i = laz('gn_duze'); if (!i) return null; const e = document.createElement('canvas'), w = e.width = i.width, h = e.height = i.height, k = e.getContext('2d'); k.drawImage(i, 0, 0); const D = k.getImageData(0, 0, w, h), d = D.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hypot(x - w / 2, y - h / 2) < w * .355) { const q = (y * w + x) * 4; d[q + 3] = max(0, min(255, (max(d[q], d[q + 1], d[q + 2] * .55) - 30) * 12)); } k.putImageData(D, 0, 0); return ramka = e;
  }
  function wnetrze(u, px) { // środek okna: płyn w kolorach run, obrazek czaru raz, dwa albo trzy razy i małe znaki dodatków
    const id = u.id + '/' + px, z = pam.get(id); if (z) { pam.delete(id); pam.set(id, z); return z; } const im = laz(OBR[u.k][0]), zn = u.dod.map(q => laz('ru_' + q.k)); if (!im || zn.some(q => !q)) return null;
    const c = document.createElement('canvas'), d = px, k = c.getContext('2d'), R = d * .345, M = d / 2; c.width = c.height = px; k.imageSmoothingQuality = 'high'; k.save(); k.beginPath(); k.arc(M, M, R, 0, 7); k.clip(); k.fillStyle = '#120b20'; k.fillRect(0, 0, d, d);
    for (const q of [...u.pr, ...u.dod]) { const a = KAT[q.j] * PI / 180, x = M + cos(a) * R * .95, y = M + sin(a) * R * .95, g_ = k.createRadialGradient(x, y, 0, x, y, R * 1.25); g_.addColorStop(0, W[q.k].kol); g_.addColorStop(.45, W[q.k].kol + '99'); g_.addColorStop(1, W[q.k].kol + '00'); k.globalAlpha = .62; k.fillStyle = g_; k.fillRect(0, 0, d, d); }
    k.globalAlpha = 1; const cien = k.createRadialGradient(M, M, R * .1, M, M, R); cien.addColorStop(0, '#0d071acc'); cien.addColorStop(.6, '#0d071a77'); cien.addColorStop(1, '#0d071a22'); k.fillStyle = cien; k.fillRect(0, 0, d, d); k.restore();
    const dol = u.dod.length ? -.055 : 0, P = u.n < 2 ? [[0, 0, .6]] : u.n < 3 ? (u.k === 'ogien' ? [[.11, -.11, .46], [-.11, .1, .46]] : /woda|trucizna|smierc|kamien/.test(u.k) ? [[-.09, -.12, .44], [.09, .1, .44]] : [[-.13, -.05, .46], [.13, .05, .46]]) : [[0, -.145, .4], [-.155, .1, .4], [.155, .1, .4]];
    k.save(); k.beginPath(); k.arc(M, M, d * .37, 0, 7); k.clip(); for (const [x, y, s] of P) { const w = im.width, h = im.height, q = d * s * (u.n > 1 && u.k === 'piorun' ? 1.2 : 1) * OBR[u.k][1] / max(w, h * (u.k === 'piorun' ? .42 : u.k === 'swiatlo' ? .75 : u.k === 'natura' ? .7 : 1)); k.shadowColor = '#000c'; k.shadowBlur = d * .03; k.shadowOffsetY = d * .012; k.drawImage(im, M + d * x - w * q / 2, M + d * (y + dol) - h * q / 2, w * q, h * q); } k.restore();
    const ci = document.createElement('canvas'), k2 = ci.getContext('2d'); ci.width = ci.height = px; k2.drawImage(c, 0, 0); const D = k2.getImageData(0, 0, px, px), a = D.data; for (let i = 0; i < a.length; i += 4) { const l = (a[i] * .3 + a[i + 1] * .55 + a[i + 2] * .15) * .5; a[i] = l * .92; a[i + 1] = l * .88; a[i + 2] = l * 1.1 + 8; } k2.putImageData(D, 0, 0); const w = { c, ci }; pam.set(id, w); if (pam.size > 5) pam.delete(pam.keys().next().value); return w; // ci: ten sam obrazek przed naładowaniem
  }
  function znaki(k, u, x, y, d, al = 1) { // dodatki to kamienne runy na dole oprawy, a nie modele żywiołów: mały model wygląda jak jeszcze jeden żywioł na stole
    u.dod.forEach((q, i) => { const im = laz('ru_' + q.k), X = x + (u.dod.length > 1 ? i ? 1 : -1 : 1) * d * .27, Y = y + d * .33, s = d * .37; if (!im) return; k.save(); k.shadowColor = '#000b'; k.shadowBlur = d * .04; k.shadowOffsetY = d * .015; k.fillStyle = '#140d22'; k.beginPath(); k.arc(X, Y, s * .46, 0, 7); k.fill(); k.shadowColor = 'transparent'; k.globalAlpha *= al; k.drawImage(im, X - s / 2, Y - s * im.height / im.width / 2, s, s * im.height / im.width); k.restore(); });
  }
  function rysuj(k, u, x, y, d, lad = 1, dp = 1) { // cały środek o średnicy d; lad: ile już jest naładowane
    const i = laz('gn_duze'), pr = oprawa(); if (!i) return 0; const h = d * i.height / i.width; k.drawImage(i, x - d / 2, y - h / 2, d, h); if (!u) return 1; const w = wnetrze(u, Math.round(d * dp)); if (!w) return 0;
    if (lad < 1) k.drawImage(w.ci, x - d / 2, y - d / 2, d, d); if (lad > 0) { const g0 = y + d * .345 - d * .69 * lad; k.save(); if (lad < 1) { k.beginPath(); k.rect(x - d / 2, g0, d, d); k.clip(); } k.drawImage(w.c, x - d / 2, y - d / 2, d, d); k.restore(); if (lad < 1) { const q = (g0 - y) / (d * .345), s = d * .345 * Math.sqrt(max(0, 1 - q * q)); k.save(); k.globalAlpha *= .85; k.strokeStyle = '#ffe9b0'; k.lineWidth = max(1.2, d * .02); k.lineCap = 'round'; k.beginPath(); k.moveTo(x - s + 1, g0); k.lineTo(x + s - 1, g0); k.stroke(); k.restore(); } } // napełnia się od dołu
    if (pr) k.drawImage(pr, x - d / 2, y - h / 2, d, h); znaki(k, u, x, y, d, lad < 1 ? .55 : 1); return 1;
  }
  const wczytaj = u => { for (const n of [OBR[u.k][0], ...EF[u.k], ...u.dod.map(q => 'ru_' + q.k), 'gn_duze']) laz(n); };

  /* ---------- guzik w walce ---------- */
  let ost = '', byl = 1, dotkn = 0;
  const lad = () => PDR.lad ?? 1, czas = () => CZAS * (1 - min(60, rz('tempo')) / 200); // szybsze różdżki trochę skracają ładowanie
  function guzik() { // co klatkę, razem z innymi przyciskami walki
    const e = $('srodek'); if (!e.pod) { e.pod = 1; e.addEventListener('pointerdown', z => { z.preventDefault(); rzuc(); }); } const u = PDR && (tryb === 'gra' || Przej.wchodzi) && S && !S.koniec && !S.pokaz ? uklad() : null; if (e.hidden === !!u) e.hidden = !u; if (!u) { ost = ''; lapaCzaru(e, u); return; } const q = lad(), go = q >= 1, id = u.id + '|' + floor(q * 60);
    e.classList.toggle('gotowy', go); e.classList.toggle('mozna', go && S.wrogowie.some(zywy)); if (go && byl < 1 && tryb === 'gra') { dzw('kulka', 1.5); e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); } byl = q; lapaCzaru(e, u);
    if (ost === id) return; const c = e.querySelector('canvas'), dp = min(3, devicePixelRatio || 1); wczytaj(u); if (c.height !== 100 * dp) c.width = c.height = 100 * dp; const k = c.getContext('2d'); k.setTransform(dp, 0, 0, dp, 0, 0); k.clearRect(0, 0, 100, 100); if (rysuj(k, u, 50, 50, 94, go ? 1 : q, dp)) ost = id; const t = tl(nazwa(u)); if (e.getAttribute('aria-label') !== t) e.setAttribute('aria-label', t);
  }
  let lapaCz = null;
  function lapaCzaru(e, u) { // pierwszy czar: łapa szopa stuka w guzik, dopóki gracz go nie rzuci
    const p = S && S.mapa && S.mapa[S.nr], on = !!u && !PDR.egz && !!p && !!p.czar1 && e.classList.contains('mozna') && !store.get('fig_czar1'); if (!on && !lapaCz) return;
    if (!lapaCz) { lapaCz = new Image(); lapaCz.id = 'sr_lapa'; lapaCz.alt = ''; lapaCz.src = adr('g/lapa.webp'); e.after(lapaCz); void lapaCz.offsetWidth; } if (lapaCz.on !== on) { lapaCz.on = on; lapaCz.classList.toggle('uczy', on); }
  }
  const wys = () => { const e = $('srodek'); return e.hidden ? 0 : 104; }; // ile miejsca zajmuje w lewym dolnym rogu

  /* ---------- rzut ---------- */
  const moc = (k, l) => (1 + .55 * KR()) * POZIOM[min(2, l)] * (1 + (rz('sila') + warunki()) / 100) * (kap().sila || 1) * (PDR.egz && PDR.egz.p === 'bulgot' ? 1 : mocE(-1, k, null)); // Bulgot osłabia tylko swoje różdżki
  const st_ = () => S.srod ||= { po: [], kl: [], sk: [] };
  function bron(u, s) { const dodU = {}; for (const q of u.dod) dodU[q.k] = 1.5 * (1 + .4 * q.l); return { k: u.k, srod: 1, sila: 24 * s, dod: u.dod.map(q => q.k), dodU, boss: MOC[u.k][1] / MOC[u.k][0], rytm: 1, byl: new Map() }; }
  function lek(b) { if (!b || !b.lek || b.lek.byl || S.mag.pada || S.mag.hp >= S.mag.max) return; b.lek.byl = 1; lecz(1); } // dolewka śmierci: gdy czar kogoś trafi, wraca jedno serce, raz na cały rzut, także wtedy, gdy trafiony od razu ginie
  function dokladaj(w, b) { lek(b); if ((b.byl.get(w) ?? -9) > S.t - 1.2) return; b.byl.set(w, S.t); dodatki(w, b); } // efekt innych run: przy czarach, które trwają, najwyżej raz na chwilę
  function traf_(w, ile, b, kier = 1) { lek(b); traf(w, ile * naB(w, b), kier); if (!w.pada) dokladaj(w, b); }
  const naB = (w, b) => b && b.srod && w.m.boss ? b.boss : 1;
  const LINIA = { zimno: (c, w) => { const d = odl(w, S.mag); return d < 300 && abs(roznica(atan2(w.y - S.mag.y, w.x - S.mag.x), c.kat)) < .36 + min(.5, w.r / max(20, d)); }, woda: (c, w) => { const m = S.mag, x = w.x - m.x, y = w.y - m.y; return x * cos(c.kat) + y * sin(c.kat) > -20 && abs(x * sin(c.kat) - y * cos(c.kat)) < 66 + w.r * .5; } }, roznica = (a, b) => atan2(sin(a - b), cos(a - b)), R_ = { ogien: 104, trucizna: 118, wiatr: 135, swiatlo: 46 };
  function cele(k, n) { // każdy czar dostaje innego wroga albo inne miejsce; j: który raz z rzędu to samo miejsce, gdy innych już nie ma
    const m = S.mag, l = S.wrogowie.filter(w => zywy(w) && odl(w, m) < ZASIEG); if (!l.length) return null; if (k === 'natura' || k === 'kamien') return Array.from({ length: n }, (_, i) => ({ w: l[0], x: m.x, y: m.y, j: i }));
    if (k === 'piorun' || k === 'smierc') { const s = l.sort((a, b) => zaTarcza(a) - zaTarcza(b) || b.hp - a.hp); return Array.from({ length: n }, (_, i) => ({ w: s[i % s.length], j: floor(i / s.length) })); }
    const wz = l.map(w => ({ w, x: w.x, y: w.y, kat: atan2(w.y - m.y, w.x - m.x) })), tra = LINIA[k] || ((c, w) => odl(c, w) < R_[k] + w.r * .5), tk = new Set(), wyn = [];
    for (let i = 0; i < n; i++) { let naj = null, q = .4; for (const c of wz) { let o = -odl(c, m) / 1500; for (const w of l) if (!tk.has(w) && tra(c, w)) o += w.m.boss ? 2.5 : 1; if (o > q) { q = o; naj = c; } } if (!naj) break; wyn.push({ ...naj, j: 0 }); for (const w of l) if (tra(naj, w)) tk.add(w); }
    for (let i = 0, r = wyn.length; wyn.length < n; i++) wyn.push({ ...wyn[i % r], j: 1 + floor(i / r) }); return wyn;
  }
  const RZUT = { // c: cel, s: siła, b: co dokładają inne runy, i: który to czar
    ogien(m, c, s, b) { S.rzuty.push({ mag: 1, typ: 'meteor', x: c.x, y: c.y, t: 0, d: .75, r: 112, sila: 58 * s, pali: 4 * s, bron: b }); dzw('ogien'); },
    piorun(m, c, s, b) { const w = c.w; grom(w.x, w.y); traf_(w, 78 * s, b); if (!w.pada) { w.porazenie = w.m.boss ? .3 : 1; znak(w, 'piorun'); } for (const o of wZasiegu(w, 170).filter(o => o !== w).slice(0, 4)) { S.smugi.push({ typ: 'iskra', x0: w.x, y0: w.y, z0: 24, x: o.x, y: o.y, z: 24, t: 0, d: .25 }); o.porazenie = max(o.porazenie, .5); traf_(o, 30 * s, b); } },
    natura(m, c, s, b, i) { const k = c.w.x > m.x ? 1 : -1, [a, d] = [[44 * k, 4], [-44 * k, 4], [0, -50]][i % 3], x = wolno(m.x + a, m.y + d, 14); S.duszki.push(fig(nowyDuszek(), x ? m.x + a : m.x, x ? m.y + d : m.y, { b: { ...b, sila: 26 * s, zyje: 7, wielki: 1, duszek: 1 }, zyje: 7, czeka: .1 + i * .07, t: .05, waga: 1.6, sk: 1.8 })); dzw('natura'); },
    zimno(m, c, s, b) { for (const o of [-.26, 0, .26]) for (let i = 1; i <= 5; i++) { const x = m.x + cos(c.kat + o) * (30 + i * 46), y = m.y + sin(c.kat + o) * (30 + i * 46) * .92; if (stoi(x, y)) S.kolce.push({ x, y, t: -i * .06, d: 1.2, sila: 22 * s, bron: b }); } dzw('zimno'); },
    woda(m, c, s, b) { S.fale.push({ x: m.x, y: m.y, kat: c.kat, t: 0, d: 1.15, v: 330, sila: 26 * s, byl: [], bron: b }); dzw('woda'); },
    trucizna(m, c, s, b) { for (let i = 0; i < 6; i++) { const a = i / 5 * 2 * PI + c.j * .6, r = i ? 78 : 0; S.chmury.push({ typ: 'jad', x: c.x + cos(a) * r, y: c.y + sin(a) * r * .7, r: 62, t: -i * .08, d: 4.6, sila: 4.6 * s, bron: b, byl: new Set() }); } dzw('trucizna'); },
    swiatlo(m, c, s, b, i) { S.slupy.push({ x: c.x, y: c.y, t: 0, d: 3.4, co: 0, sila: 9 * s, bron: b, ob: i * 2.1 }); dzw('swiatlo'); },
    smierc(m, c, s, b) { const w = c.w, o = max(0, (w.klat || 0) - S.t), d = o + (w.m.boss ? 4 : o ? 5 : 9); w.klat = S.t + d; /* na bossie krócej, a druga i trzecia klątwa ją przedłużają */ dzw('klatwa'); st_().kl.push({ w, t: 0, d, co: 1.2, sila: 7 * s, b, j: c.j }); S.kregi.push({ x: c.w.x, y: c.w.y, r: 70, t: -.3, typ: 'klatwa' }); },
    kamien(m, c, s, b, i) { // ziemia pęka od maga na boki, a pod każdym wrogiem wyrasta skała
      wstrzas(11); dzw('bum'); const q = st_().sk, dod = (x, y, w) => q.push({ x, y, w, t: -hypot(x - m.x, y - m.y) / 700, d: 1.05, k: random() < .5 ? -1 : 1, r: w ? 92 : los(48, 66), sila: 24 * s, b }); S.kregi.push({ x: m.x, y: m.y + 6, r: 128, t: 0, typ: 'slad', d: 1.8 }); for (const w of wZasiegu(m, 330)) dod(w.x, w.y, w);
      const a0 = random() * 7; for (let n = 0, h = 0; n < 9 && h < 6; n++) { const a = a0 + n * 2.4, r = 85 + 26 * n % 150, x = m.x + cos(a) * r, y = m.y + sin(a) * r * .8; if (stoi(x, y) && q.every(o => o.t > .3 || hypot(o.x - x, o.y - y) > 58)) { dod(x, y, null); h++; } } },
    wiatr(m, c, s, b) { S.wiry.push({ x: c.x, y: c.y, r: 165, t: 0, d: 1.9, sila: 44 * s, ciag: 2, zre: 1, prog: .3, bron: b, cel: c.w }); dzw('wiatr'); }
  };
  function rzuc() { // jedno dotknięcie rzuca cały czar
    const m = S && S.mag, u = PDR && uklad(); if (!u || tryb !== 'gra' || !m || m.pada || m.t < .34 || pauza || S.stoj || S.pokaz || S.koniec) return 0; if (lad() < 1) return 0; if (bezCzaru()) return nie(); const l = cele(u.k, u.n);
    if (!l) { const br = S.mapa.find(p => p.bSk && p.bSk.zamk && kluczSk(p) === u.k && p.stan !== 'czeka' && odl({ x: p.bSk.x, y: p.bSk.sy }, m) < 260); if (!br) return nie(); spal({ x: br.bSk.x, y: br.bSk.sy, ciern: br }); } // zamkniętą bramę otwiera czar jej żywiołu
    for (const n of S.napisy) if (n.f === S.szop && n.txt[0] === tl('Masz czar!')) n.d = min(n.d, n.t + .15); // dymek znika razem z łapą
    PDR.lad = 0; store.set('fig_czar1', '1'); /* dopiero rzut znaczy, że gracz to umie */ m.ts = 0; bujnij(m, 9); trzes = max(trzes, 3); Moce.atak(9); Moce.czar(); const e = $('srodek'); e.classList.add('wcisk'); setTimeout(() => e.classList.remove('wcisk'), 140); if (!l) return 1; m.ks = sign((l[0].w ? l[0].w.x : l[0].x) - m.x) || 1;
    const le = u.dod.some(q => q.k === 'smierc') ? {} : null; l.forEach((c, i) => { const s = moc(u.k, u.pr[i].l), b = Object.assign(bron(u, s), { lek: le }), po = c.j * JESZCZE[u.k] + (c.j ? 0 : i * .14); st_().po.push({ t: po, u, c, s: s * MOC[u.k][0], b, i }); }); krok(0); return 1;
  }
  const nie = () => { const e = $('srodek'); if (S.t < dotkn) return 0; dotkn = S.t + .4; e.classList.remove('nie'); void e.offsetWidth; e.classList.add('nie'); dzw('stuk', .7); return 0; }; // nie ma w kogo rzucić
  function odpal(q) { // cel mógł się ruszyć albo zginąć, zanim przyszła kolej na ten czar
    const { c, u, b, s, i } = q, m = S.mag; if (m.pada) return; const ma = c.w && zywy(c.w); if (!ma) { const zaj = new Set(st_().po.map(o => o.c.w)), n = S.wrogowie.filter(w => zywy(w) && odl(w, m) < ZASIEG).sort((x, y) => zaj.has(x) - zaj.has(y) || y.hp - x.hp)[0]; if (!n) { if (!c.x) return; } else c.w = n; } if (c.w && zywy(c.w)) { c.x = c.w.x; c.y = c.w.y; c.kat = atan2(c.y - m.y, c.x - m.x); } else if (u.k === 'piorun' || u.k === 'smierc') return; RZUT[u.k](m, c, s, b, i);
  }

  /* ---------- krok i rysowanie na arenie ---------- */
  function krok(dt) {
    if (!PDR) return; const p = S.mapa[S.nr], w_ = p && p.stan === 'walka' && !p.ognisko; if (w_ && !PDR.egz && lad() >= 1 && tryb === 'gra' && !p.czar1 && !store.get('fig_czar1') && S.wrogowie.some(w => zywy(w) && odl(w, S.mag) < BLISKO) && uklad() && !S.napisy.some(q => q.f === S.szop)) { p.czar1 = 1; napis(S.szop, 'Masz czar!', 4.4); dzw('szop'); } /* najwyżej raz na arenę i tylko dopóki gracz ani razu nie rzucił czaru */ const ku = !w_ && S.wrogowie.some(w => w.kukla && zywy(w)); if (dt && lad() < 1 && (w_ || ku) && !S.stoj) PDR.lad = min(1, lad() + dt / czas() * (ku ? 4 : 1)); /* przy kukłach ładuje się szybko, bo to tylko próba */ const s = S.srod; if (!s) return;
    if (s.po.length) { for (const q of s.po) q.t -= dt; const l = s.po.filter(q => q.t <= 0); s.po = s.po.filter(q => q.t > 0); for (const q of l) odpal(q); }
    for (const k of s.kl) { k.t += dt; if (k.w.pada || !S.wrogowie.includes(k.w)) { const n = S.wrogowie.find(o => zywy(o) && o.klat > S.t && !s.kl.some(q => q.w === o)); if (!n) { k.nie = 1; continue; } k.w = n; k.t = max(k.t, .3); } if ((k.co -= dt) <= 0) { k.co = 1; rani(k.w, k.sila * naB(k.w, k.b)); k.bl = .3; if (!k.w.pada) dokladaj(k.w, k.b); } k.bl = max(0, (k.bl || 0) - dt); } s.kl = s.kl.filter(k => !k.nie && k.t < k.d); // klątwa co sekundę gryzie, a po śmierci wroga przechodzi na następnego
    for (const q of s.sk) { const p = q.t; q.t += dt; if (p < 0 && q.t >= 0) { kurz(q.x, q.y + 4, q.w ? 1.6 : 1); const w = q.w; if (w && zywy(w)) { q.x = w.x; q.y = w.y; w.porazenie = max(w.porazenie, w.m.boss ? .5 : 2); if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = w.a = 0; } traf_(w, q.sila, q.b, sign(w.x - S.mag.x) || 1); } } } s.sk = s.sk.filter(q => q.t < q.d);
  }
  function rys(lista) {
    const s = S.srod; if (!s) return; for (const k of s.kl) { const w = k.w; if (w.pada) continue; const f = min(1, k.t / .32), al = min(1, k.t / .12) * min(1, (k.d - k.t) / .5), W_ = max(64, w.r * 4.2) * (1 + .22 * k.j) * (1 + .05 * sin(S.t * 3 + k.j)), spad = (1 - f * f) * 190, bl = (k.bl || 0) / .3;
      blaskP(w.x, w.y, W_ * .95, '#8a5cff', al * f * (.6 + .4 * bl)); if (f < 1) lista.push([w.y + 300, () => obr('e_klatwa', w.x, w.y - spad, W_ * (1.5 - .5 * f), al)]); else Klatki.wir(laz('e_klatwa'), w.x, w.y + 3, W_ * (1 + .1 * bl), k.t, max(0, 1 - (k.d - k.t) / .5), 1, .47, -3.2, .01); // wir spada na wroga i zostaje pod jego nogami
      if (f === 1 && random() < .16) S.okruchy.push({ x: w.x + los(-24, 24), y: w.y + 4, z: 4, vx: los(-8, 8), vy: 0, vz: los(60, 120), o: 0, vo: 3, r: los(1.6, 3.2), kol: random() < .5 ? '#a983ff' : '#6b8cff', t: 0 }); }
    for (const q of s.sk) { if (q.t < 0) continue; const f = q.t / q.d, u = min(1, q.t / .13), a = (u < 1 ? u * 1.12 : 1 + .12 * max(0, 1 - (q.t - .13) / .1)) * min(1, (1 - f) / .28); lista.push([q.y - (q.w ? 7 : 0), () => stoiObr('zw_kamien3', q.x, q.y + 14, q.r, a, 1, q.k)]); }
  }
  function wir(v, dt) { const w = v.cel; if (!w || !zywy(w)) return; const o = odl(w, v); if (o > 8) { const q = min(o, 95 * dt); v.x += (w.x - v.x) / o * q; v.y += (w.y - v.y) / o * q; } } // trąba powoli płynie za swoim wrogiem
  function slup(s, dt) { // słup z tego czaru: każdy goni innego wroga, a gdy wróg jest jeden, krążą wokół niego
    const zaj = new Set(S.slupy.filter(o => o !== s && o.bron).map(o => o.cel)); let c = null, d = 1e9, ws = 0; for (const w of S.wrogowie) if (zywy(w)) { const o = odl(w, s) + (zaj.has(w) ? 900 : 0); if (o < d) { d = o; c = w; } } s.cel = c; if (!c || odl(c, s) > 500) return; ws = zaj.has(c) ? 24 : 0; const x = c.x + cos(s.ob + S.t * 2) * ws, y = c.y + sin(s.ob + S.t * 2) * ws * .6, o = hypot(x - s.x, y - s.y); if (o > 3) { const v = min(o, 210 * dt); s.x += (x - s.x) / o * v; s.y += (y - s.y) / o * v; }
  }
  return { jest, uklad, zmien, nazwa, co, rysuj, wczytaj, guzik, wys, rzuc, krok, rys, slup, wir, traf: traf_, dokladaj, lek, naB, lad, _: { MOC, cele, moc } };
})();
