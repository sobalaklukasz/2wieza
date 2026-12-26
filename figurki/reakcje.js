'use strict';
/* Reakcje specjalne Podróży: kryształ w różdżce i dwie konkretne runy obok niej. Taka różdżka robi swoją reakcję przy każdym strzale i zamiast wszystkich innych efektów.
   Obrazek jest mały, staje obok trafionego wroga i zawsze pod figurkami, więc nikogo nie zasłania. Każda różdżka ma swoją stronę: prawa, lewa, a trzecia nad głową.
   Ładuje się po czary.js. Obrazek reakcji: g/re_<różdżka>_<runa>_<runa>.webp, runy obok zawsze alfabetycznie. */
const para = (a, b) => [a, b].sort().join('_');
const zR = r => r * (1 + rz('reakZ') / 100), doW = (a, b) => atan2(b.y - a.y, b.x - a.x);
const krag = (c, typ, r, wiecej) => S.kregi.push({ x: c.x, y: c.y, r, t: 0, typ, ...wiecej });
let rN = 0, rK = '#ffffff'; // która różdżka właśnie działa i jaki ma kolor
const wysF = f => FIG[f.k] ? FIG[f.k][1] * skala(f) : 40;
function miejsceRe(w, sz) { // najmniej zasłonięte miejsce tuż obok trafionego wroga, najchętniej po stronie tej różdżki
  const H = wysF(w), k0 = [0, PI, -PI / 2][rN] ?? 0, l = [S.mag, S.szop, ...S.duszki, ...S.wrogowie].filter(f => f && !f.pada && !f.ukr && abs(f.x - w.x) < 200 && abs(f.y - w.y) < 230).map(f => [f.x - f.r * 1.15, f.x + f.r * 1.15, f.y - wysF(f), f.y + 6]);
  const inne = (S.trwa || []).filter(q => q.nr !== rN && !q.zmag).map(q => [q.x - q.w * .45, q.x + q.w * .45, q.y - (q.z || 0) - q.w, q.y - (q.z || 0)]); let naj = null, ile = 1e9;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * PI, c = cos(a), s = sin(a), x = w.x + c * (w.r + sz * .55), y = w.y + (s < 0 ? s * H * .82 : s * sz * .95), r = abs(atan2(sin(a - k0), cos(a - k0))) / PI;
    const na = q => max(0, min(q[1], x + sz * .42) - max(q[0], x - sz * .42)) * max(0, min(q[3], y) - max(q[2], y - sz * .92)) / (sz * sz * .77), kara = r + (stoi(x, y) ? 0 : .4) + 1.8 * l.reduce((o, q) => o + na(q), 0) + 2.6 * inne.reduce((o, q) => o + na(q), 0);
    if (kara < ile) { ile = kara; naj = { x, y }; }
  } return naj;
}
function zjawa(n, x, y, w, d = 1, o = {}) { // malowany obrazek reakcji; każda różdżka pokazuje naraz tylko jeden
  S.trwa ??= []; const st = o.wisi && S.trwa.find(q => q.nr === rN && q.n === n); if (st) { Object.assign(st, o, { cx: x, cy: y, d: st.t + d }); return st; } // co wisi stale, tylko przesuwa się za wrogiem
  for (const q of S.trwa) if (q.nr === rN && q.t > .1) q.d = min(q.d, q.t + .14); const q = { n, x, y, w, d, t: 0, co: 0, nr: rN, kol: rK, ...o }; S.trwa.push(q); return q;
}
const obok_ = (n, w, sz, d, o) => { const p = miejsceRe(w, sz); return zjawa(n, p.x, p.y, sz, d, o); };
const raz = (q, k, co = 3.3) => ((q.reS ??= {})[k] || 0) > S.t ? 0 : (q.reS[k] = S.t + co, 1); // mocny stan (ogłuszenie, mróz, pnącza) łapie tego samego wroga tylko co jakiś czas
function wkolo(c, r, sila, o = {}) { // cios w koło: stany działają także na bossa, tylko krócej
  const l = wZasiegu(c, zR(r)); for (const q of l) {
    const b = q.m.boss; if (o.ciagnie) pchnij(q, doW(q, c), min(o.ciagnie, odl(q, c) * .8)); if (o.pali) podpal(q, o.pali, o.zar || 4); if (o.trut) q.trut = max(q.trut || 0, o.trut); if (o.razi && raz(q, 'r')) q.porazenie = max(q.porazenie, b ? .15 : o.razi); if (o.wolno) q.wolny = max(q.wolny, o.wolno);
    if (o.pnacza && raz(q, 'p', 3.8)) { q.pnacza = max(q.pnacza || 0, b ? o.pnacza * .3 : o.pnacza); if (q.skacze && !q.skacze.duzy) { q.skacze = null; q.z = q.a = 0; } } if (o.mroz) mrozR(q, o.mroz); if (o.rzuca && !b && !q.pod) q.pod = .001;
    traf(q, sila * (q === c ? 1 : .85), sign(q.x - c.x) || 1);
  } return l;
}
const mrozR = (q, t) => { if (!q.pada && raz(q, 'm')) zamroz(q, t); };
const iskra = (a, b, z = 24) => S.smugi.push({ typ: 'iskra', re: 1, x0: a.x, y0: a.y, z0: z, x: b.x, y: b.y, z: 14, t: 0, d: .24 });
const najblizsi = (c, r, n, bez) => wZasiegu(c, r).filter(o => o !== bez).sort((a, b) => odl(a, c) - odl(b, c)).slice(0, n);
const chm = (typ, c, r, d, sila) => dajChmure({ typ, x: c.x, y: c.y, r: zR(r), t: 0, d, sila, re: 1 }); // sama poświata na ziemi
const wirR = (w, r, d, sila, ciag, kon) => S.wiry.push({ x: w.x, y: w.y, r: zR(r), t: 0, d, sila, ciag, re: 1, kon });
const pomocnicy = (w, ile, sila, zyje, sk, dod) => { const nr = rN, m = S.mag; for (let i = S.duszki.filter(d => d.odR === nr && d.zyje > .5).length; i < ile; i++) { const x = m.x + (w.x > m.x ? 42 : -42), y = m.y + [-14, 18][i % 2]; S.duszki.push(fig(nowyDuszek(), wolno(x, y, 14) ? x : m.x, y, { b: { k: 'natura', sila, zyje, dod }, odR: nr, zyje, czeka: .1, t: .05, waga: 1.2, sk })); } };
const dz = (...l) => { if (S.dzR > S.t) return; S.dzR = S.t + .4; for (const n of l) dzw(n); }; // trzy różdżki naraz nie robią hałasu

const przelot = (w, n, sz, sila, co, o = {}) => { // obrazek pędzi od maga przez wszystkich na swojej drodze
  const m = S.mag, k = doW(m, w), byl = new Set(); zjawa(n, m.x + cos(k) * 30, m.y + sin(k) * 24, sz, 1.1, { vx: cos(k) * 340, vy: sin(k) * 310, lewo: cos(k) < 0, krok(q) { q.co = 0; for (const e of wZasiegu(q, zR(38))) if (!byl.has(e)) { byl.add(e); traf(e, sila, sign(cos(k)) || 1); if (!e.pada) co(e, k); } }, ...o });
};
const rojR = (w, n, sz, ile, sila, co, odst = .07) => [w, ...najblizsi(w, 230, ile - 1, w)].forEach((e, i) => { obok_(n, e, sz, .9 + i * odst, { t: -i * odst, buja: 1, start() { if (!zywy(e)) return; traf(e, sila, sign(e.x - S.mag.x) || 1); if (!e.pada) co(e); } }); }); // jeden po drugim: ten sam obrazek przy kilku wrogach
/* [różdżka, obok, obok, nazwa, opis, co robi(w: trafiony wróg, s: siła jednego strzału, n: obrazek, c: pełna siła, u: jaka to część dawnej przerwy), dawna przerwa] */
const REAKCJE = {}; for (const [k, a, b, nazwa, opis, f, co] of [
  ['ogien', 'kamien', 'woda', 'Gejzer', 'podrzuca i parzy', (w, s, n) => { obok_(n, w, 64, .95); wkolo(w, 82, 36 * s, { razi: .8, rzuca: 1 }); dz('woda'); }],
  ['ogien', 'natura', 'natura', 'Pożar lasu', 'ogień przechodzi na innych', (w, s, n, c) => { obok_(n, w, 62, .95); for (const o of najblizsi(w, 230, 3, w)) { podpal(o, 4, 4 * c); traf(o, 13 * s, sign(o.x - w.x) || 1); } wkolo(w, 90, 26 * s, { pali: 5, zar: 4 * c }); dz('ogien'); }],
  ['ogien', 'wiatr', 'wiatr', 'Ogniste tornado', 'wciąga i podpala', (w, s, n, c) => { wirR(w, 118, .5, 30 * s, 1.6, q => { for (const o of wZasiegu(q, q.r)) podpal(o, 4, 4 * c); }); obok_(n, w, 66, 1, { drga: 3 }); dz('wiatr'); }],
  ['piorun', 'woda', 'woda', 'Burza', 'chmura sama razi', (w, s, n, c) => { const p = miejsceRe(w, 60); zjawa(n, p.x, p.y, 62, 1.5, { z: 22, buja: 1, wisi: 1, krok(q) { const l = wZasiegu(q, 175); q.co = .45; const o = l[floor(random() * l.length)]; if (!o) return; iskra({ x: q.x, y: q.y }, o, 40); traf(o, 11 * c, 1); if (raz(o, 'r', 1.6)) o.porazenie = max(o.porazenie, .2); dz('piorun'); } }); }, 4.4],
  ['piorun', 'kamien', 'kamien', 'Magnes', 'ściąga wrogów w kupę', (w, s, n) => { obok_(n, w, 58, .8); wkolo(w, 185, 8 * s, { ciagnie: 80, razi: .45 }).filter(o => o !== w).slice(0, 3).forEach(o => iskra(w, o)); dz('kamien'); }],
  ['piorun', 'swiatlo', 'wiatr', 'Grom', 'bije najmocniejszego', (w, s, n) => { const e = najsil() || w; obok_(n, e, 64, .7, { spada: .1 }); traf(e, 56 * s, 1); if (!e.pada && raz(e, 'r')) e.porazenie = max(e.porazenie, e.m.boss ? .3 : 1); wkolo(e, 60, 12 * s); dz('bum'); }],
  ['natura', 'trucizna', 'woda', 'Bagienne duszki', 'dwa duszki, które trują', (w, s, n, c) => { pomocnicy(w, 2, 11 * c, 6.5, 1, ['trucizna', 'trucizna']); obok_(n, w, 54, .75); wkolo(w, 50, 8 * s, { trut: 3 * c }); dz('natura'); }, 5],
  ['natura', 'swiatlo', 'woda', 'Wielkie drzewo', 'leczy i trzyma wrogów', (w, s, n, c, u) => { obok_(n, w, 70, 1); wkolo(w, 130, 18 * s, { pnacza: 1.9 }); lecz(.5 * u); dz('natura'); }, 4],
  ['natura', 'ogien', 'ogien', 'Wściekłe pieńki', 'wybuchają przy wrogu', (w, s, n, c) => { obok_(n, w, 62, .5, { kon(q) { krag(q, 'ogien', 30, { re: 1 }); wkolo(w, 100, 34 * s, { pali: 3, zar: 4 * c }); dz('wybuch'); } }); }],
  ['zimno', 'kamien', 'woda', 'Lodowe kolce', 'rząd kolców', (w, s) => { const k = doW(S.mag, w); for (let i = 0; i < 4; i++) { const x = w.x + cos(k) * (i + .5) * 38, y = w.y + sin(k) * (i + .5) * 34; if (stoi(x, y)) S.kolce.push({ x, y, t: -i * .05, d: .8, sila: 24 * s, re: 1 }); } dz('zimno'); }],
  ['zimno', 'wiatr', 'woda', 'Zamieć', 'wciąga i zamraża', (w, s, n) => { wirR(w, 122, .4, 22 * s, 1.6, q => { for (const o of wZasiegu(q, q.r)) mrozR(o, 1.7); }); obok_(n, w, 64, .85, { drga: 3 }); dz('wiatr'); }],
  ['zimno', 'swiatlo', 'swiatlo', 'Lodowe lustro', 'odbija pociski', (w, s, n) => { const m = S.mag, b = w.x > m.x ? 1 : -1; S.lodL = S.t + .62; zjawa(n, m.x, m.y, 50, 1.2, { zmag: b * 46, wisi: 1 }); const q = S.kulki.filter(q => q.t < 9 && odl(q, m) < 150).sort((a, b) => odl(a, m) - odl(b, m))[0]; if (q) { q.t = 9; if (q.kto && zywy(q.kto)) { S.smugi.push({ typ: 'swiatlo', re: 1, x0: m.x + b * 46, y0: m.y, z0: 26, x: q.kto.x, y: q.kto.y, z: 20, t: 0, d: .24, szer: 5 }); traf(q.kto, 16 * s, 1); } dz('tarcza'); } traf(w, 20 * s, b); wkolo(m, 105, 9 * s, { mroz: 1 }); }, 4.6],
  ['woda', 'ogien', 'ogien', 'Wrzątek', 'wielka parząca chmura', (w, s, n, c) => { obok_(n, w, 64, 1.1); chm('para', w, 116, 1.7, 4 * c); wkolo(w, 100, 15 * s, { wolno: 1.5 }); dz('woda'); }],
  ['woda', 'wiatr', 'wiatr', 'Wielka fala', 'zmiata wszystko z drogi', (w, s) => { const k = doW(S.mag, w); S.fale.push({ x: w.x - cos(k) * 46, y: w.y - sin(k) * 38, kat: k, t: 0, d: .6, v: 210, sila: 32 * s, byl: [], re: 1 }); dz('woda'); }, 3.8],
  ['woda', 'piorun', 'piorun', 'Bańka pod prądem', 'razi wszystkich obok', (w, s, n) => { obok_(n, w, 58, .85, { drga: 2 }); wkolo(w, 140, 23 * s, { razi: .9 }).filter(o => o !== w).slice(0, 3).forEach(o => iskra(w, o)); dz('piorun'); }],
  ['trucizna', 'ogien', 'wiatr', 'Wybuch gazu', 'duży, mocny wybuch', (w, s, n) => { obok_(n, w, 70, .7); wkolo(w, 120, 38 * s, { pali: 2 }); dz('wybuch'); }],
  ['trucizna', 'natura', 'smierc', 'Zaraza', 'trucizna na wszystkich', (w, s, n, c) => { obok_(n, w, 58, 1); wkolo(w, 260, 11 * s, { trut: 3.6 * c }); dz('trucizna'); }],
  ['trucizna', 'wiatr', 'woda', 'Kwaśny deszcz', 'pada na całą grupę', (w, s, n, c) => { const p = miejsceRe(w, 62); zjawa(n, p.x, p.y, 64, 2, { z: 18, buja: 1, wisi: 1 }); chm('jad', w, 104, 2.2, 2.6 * c); dz('woda'); }, 4],
  ['swiatlo', 'zimno', 'zimno', 'Pryzmat', 'promień dzieli się na pięć', (w, s, n) => { obok_(n, w, 58, .7); traf(w, 20 * s, 1); for (const o of najblizsi(w, 290, 5, w)) { S.smugi.push({ typ: 'swiatlo', re: 1, x0: w.x, y0: w.y, z0: 20, x: o.x, y: o.y, z: 16, t: 0, d: .3, szer: 6 }); traf(o, 22 * s, sign(o.x - w.x) || 1); } dz('swiatlo'); }],
  ['swiatlo', 'natura', 'ogien', 'Upał', 'słup słońca podpala', (w, s, n, c) => { obok_(n, w, 62, .95); traf(w, 24 * s, 1); wkolo(w, 110, 16 * s, { pali: 3, zar: 4 * c }); dz('ogien'); }, 4],
  ['swiatlo', 'smierc', 'smierc', 'Zaćmienie', 'wrogowie obrywają podwójnie', (w, s, n) => { obok_(n, w, 60, .95, { z: 10 }); for (const o of wkolo(w, 150, 22 * s)) if (!o.pada && raz(o, 'k', 5)) o.klat = max(o.klat || 0, S.t + 2.6); dz('klatwa'); }, 5],
  ['smierc', 'natura', 'piorun', 'Ożywieniec', 'walczy za ciebie', (w, s, n, c) => { pomocnicy(w, 1, 24 * c, 8, 1.7, ['piorun']); obok_(n, w, 54, .8); traf(w, 12 * s, 1); dz('smierc'); }, 6],
  ['smierc', 'swiatlo', 'swiatlo', 'Anioł Stróż', 'leczy i zatrzyma jeden cios', (w, s, n, c, u) => { const m = S.mag; if (!S.aniol && !(S.anCd > S.t)) { S.aniol = 1; S.anCd = S.t + 8; dz('dar'); } lecz(.34 * u); zjawa(n, m.x, m.y, 100, 1.4, { zmag: .001, z: 26, wisi: 1, al: S.aniol ? .95 : .4 }); }, 8],
  ['smierc', 'kamien', 'kamien', 'Nagrobki', 'spadają na wrogów', (w, s, n) => { for (const o of [w, ...najblizsi(w, 200, 1, w)]) obok_(n, o, 52, .8, { spada: .22, kon1() { kurz(this.x, this.y, .6); wkolo(o, 58, 28 * s, { razi: .7 }); dz('bum'); } }); }],
  ['kamien', 'ogien', 'ogien', 'Meteoryt', 'spada z nieba i podpala', (w, s, n, c) => { obok_(n, w, 60, .75, { spada: .3, skos: 1, kon1() { krag(this, 'ogien', 30, { re: 1 }); wkolo(w, 104, 40 * s, { pali: 3, zar: 4 * c }); dz('bum'); } }); }, 3.8],
  ['kamien', 'wiatr', 'zimno', 'Śnieżna kula', 'toczy się i zamraża', (w, s, n) => { const m = S.mag, k = doW(m, w), byl = new Set(); zjawa(n, m.x + cos(k) * 30, m.y + sin(k) * 24, 36, 1.2, { vx: cos(k) * 330, vy: sin(k) * 300, toczy: 1, krok(q) { q.co = 0; q.w = 36 + 18 * q.t; for (const o of wZasiegu(q, 34)) if (!byl.has(o)) { byl.add(o); pchnij(o, k, 28); traf(o, 34 * s, sign(cos(k)) || 1); mrozR(o, 1.4); } } }); dz('zimno'); }],
  ['kamien', 'natura', 'trucizna', 'Grzybowy głaz', 'truje i trzyma w miejscu', (w, s, n, c) => { obok_(n, w, 64, 1.1); chm('jad', w, 92, 1.8, 2.4 * c); wkolo(w, 100, 17 * s, { pnacza: 1.6 }); dz('trucizna'); }],
  ['wiatr', 'piorun', 'woda', 'Oko cyklonu', 'wciąga z daleka, prąd razi', (w, s, n) => { wirR(w, 190, 1.1, 25 * s, 2); zjawa(n, w.x, w.y, 96, 1.2, { plask: 1, krok(q) { q.co = .3; for (const o of najblizsi(q, 190, 2)) { iskra(q, o, 4); traf(o, 6 * s, 1); } dz('piorun'); } }); dz('wiatr'); }, 4.2],
  ['wiatr', 'trucizna', 'trucizna', 'Trujący tuman', 'wciąga do trucizny', (w, s, n, c) => { wirR(w, 126, 1, 16 * s, 1.6); chm('jad', w, 94, 2.4, 2.6 * c); obok_(n, w, 66, 1.1, { drga: 3 }); dz('wiatr'); }],
  ['wiatr', 'smierc', 'zimno', 'Upiorny wicher', 'spowalnia i wysysa życie', (w, s, n, c, u) => { const l = wkolo(w, 165, 20 * s, { wolno: 4 }); lecz(.12 * u * min(4, l.length)); obok_(n, w, 62, 1.1, { z: 8, buja: 1 }); dz('smierc'); }],
  /* druga trzydziestka: dobrana tak, żeby każda trójka różdżek miała co najmniej dwa układy, w których wszystkie trzy mają reakcję */
  ['ogien', 'swiatlo', 'trucizna', 'Zielony płomień', 'podpala i truje naraz', (w, s, n, c) => { obok_(n, w, 62, .95); wkolo(w, 88, 28 * s, { pali: 4, zar: 4 * c, trut: 3 * c }); dz('ogien'); }],
  ['ogien', 'swiatlo', 'wiatr', 'Ognisty ptak', 'przelatuje przez wrogów', (w, s, n, c) => { przelot(w, n, 56, 34 * s, o => podpal(o, 4, 4 * c), { z: 12 }); dz('ogien'); }],
  ['ogien', 'trucizna', 'wiatr', 'Świetliki', 'lecą do trzech wrogów i podpalają', (w, s, n, c) => { rojR(w, n, 46, 3, 26 * s, o => podpal(o, 5, 4 * c)); dz('ogien'); }],
  ['piorun', 'wiatr', 'woda', 'Prądowy węgorz', 'przepływa przez wrogów i razi', (w, s, n) => { przelot(w, n, 60, 30 * s, o => { if (raz(o, 'r')) o.porazenie = max(o.porazenie, o.m.boss ? .15 : .8); }); dz('piorun'); }],
  ['piorun', 'swiatlo', 'trucizna', 'Iskrzący grzyb', 'rośnie i strzela iskrami', (w, s, n, c) => { const p = miejsceRe(w, 58); zjawa(n, p.x, p.y, 58, 1.5, { wisi: 1, krok(q) { q.co = .42; for (const o of najblizsi(q, 170, 2)) { iskra({ x: q.x, y: q.y }, o, 30); traf(o, 9 * c, 1); o.trut = max(o.trut || 0, 2 * c); } dz('piorun'); } }); }, 4],
  ['piorun', 'ogien', 'zimno', 'Spięcie', 'uderza dwa razy', (w, s, n) => { obok_(n, w, 60, .8, { spada: .3, z: 0, kon1() { wkolo(w, 92, 24 * s, { razi: .6 }).filter(o => o !== w).slice(0, 3).forEach(o => iskra(w, o)); dz('bum'); } }); traf(w, 24 * s, 1); dz('piorun'); }],
  ['natura', 'trucizna', 'wiatr', 'Dmuchawiec', 'nasiona trują daleko', (w, s, n, c) => { obok_(n, w, 62, 1); for (const o of najblizsi(w, 260, 5)) { traf(o, 20 * s, sign(o.x - w.x) || 1); o.trut = max(o.trut || 0, 3.4 * c); } dz('natura'); }, 4],
  ['natura', 'piorun', 'smierc', 'Cierniowy krzak', 'kłuje i trzyma', (w, s, n) => { obok_(n, w, 64, 1); wkolo(w, 96, 30 * s, { pnacza: 1.7 }); dz('pnacza'); }],
  ['natura', 'piorun', 'zimno', 'Iskrząca jodła', 'mrozi i razi', (w, s, n) => { obok_(n, w, 68, 1); wkolo(w, 104, 25 * s, { mroz: 1.2 }).filter(o => o !== w).slice(0, 3).forEach(o => iskra(w, o)); dz('zimno'); }],
  ['zimno', 'swiatlo', 'wiatr', 'Zorza', 'spowalnia wszystkich w pobliżu', (w, s, n) => { obok_(n, w, 70, 1.2, { z: 14, buja: 1 }); wkolo(w, 210, 19 * s, { wolno: 3 }); dz('swiatlo'); }],
  ['zimno', 'trucizna', 'woda', 'Zatruty sopel', 'spada i truje', (w, s, n, c) => { obok_(n, w, 62, .85, { spada: .25, kon1() { wkolo(w, 84, 32 * s, { trut: 3.4 * c, wolno: 2 }); dz('zimno'); } }); }],
  ['zimno', 'natura', 'smierc', 'Mroźny kwiat', 'mrozi i oddaje życie', (w, s, n, c, u) => { obok_(n, w, 60, 1); wkolo(w, 92, 24 * s, { mroz: 1.4 }); lecz(.3 * u); dz('zimno'); }],
  ['woda', 'swiatlo', 'trucizna', 'Meduza', 'parzy wszystkich obok', (w, s, n, c) => { const p = miejsceRe(w, 62); zjawa(n, p.x, p.y, 62, 1.7, { z: 12, buja: 1, wisi: 1, krok(q) { q.co = .5; for (const o of wZasiegu(q, zR(120))) { traf(o, 7 * c, sign(o.x - q.x) || 1); o.trut = max(o.trut || 0, 2 * c); } dz('woda'); } }); }, 4],
  ['woda', 'swiatlo', 'wiatr', 'Tęcza', 'bije czterech wrogów i leczy', (w, s, n, c, u) => { obok_(n, w, 70, 1); for (const o of najblizsi(w, 270, 4)) { S.smugi.push({ typ: 'swiatlo', re: 1, x0: w.x, y0: w.y, z0: 24, x: o.x, y: o.y, z: 16, t: 0, d: .3, szer: 5 }); traf(o, 23 * s, sign(o.x - w.x) || 1); } lecz(.28 * u); dz('swiatlo'); }, 4],
  ['woda', 'trucizna', 'wiatr', 'Ośmiornica', 'macki trzymają wrogów', (w, s, n) => { obok_(n, w, 66, 1.1); wkolo(w, 118, 26 * s, { pnacza: 1.8, ciagnie: 30 }); dz('woda'); }],
  ['trucizna', 'swiatlo', 'woda', 'Trująca żaba', 'skacze po trzech wrogach', (w, s, n, c) => { rojR(w, n, 48, 3, 27 * s, o => { o.trut = max(o.trut || 0, 4 * c); }, .18); dz('trucizna'); }],
  ['trucizna', 'swiatlo', 'wiatr', 'Trujące motyle', 'usypiają i trują', (w, s, n, c) => { obok_(n, w, 60, 1.1, { z: 10, buja: 1 }); wkolo(w, 128, 17 * s, { trut: 3.4 * c, razi: .9 }); dz('trucizna'); }],
  ['trucizna', 'piorun', 'smierc', 'Skorpion', 'żądli najmocniejszego', (w, s, n, c) => { const e = najsil() || w; obok_(n, e, 58, .9); traf(e, 50 * s, 1); if (!e.pada) { e.trut = max(e.trut || 0, 6 * c); if (raz(e, 'r')) e.porazenie = max(e.porazenie, e.m.boss ? .2 : .7); } dz('trucizna'); }],
  ['swiatlo', 'trucizna', 'wiatr', 'Oślepiający pył', 'wrogowie stoją oślepieni', (w, s, n) => { obok_(n, w, 64, 1, { z: 6 }); wkolo(w, 150, 21 * s, { razi: 1.2 }); dz('swiatlo'); }],
  ['swiatlo', 'wiatr', 'woda', 'Świetlisty delfin', 'przepływa przez wrogów i leczy', (w, s, n, c, u) => { przelot(w, n, 60, 34 * s, () => lecz(.1 * u)); dz('woda'); }, 4],
  ['swiatlo', 'trucizna', 'woda', 'Latarnia', 'sama świeci we wrogów', (w, s, n, c) => { const p = miejsceRe(w, 66); zjawa(n, p.x, p.y, 66, 1.7, { wisi: 1, krok(q) { q.co = .5; for (const o of najblizsi(q, 220, 2)) { S.smugi.push({ typ: 'swiatlo', re: 1, x0: q.x, y0: q.y, z0: 52, x: o.x, y: o.y, z: 16, t: 0, d: .26, szer: 5 }); traf(o, 13 * c, sign(o.x - q.x) || 1); } dz('swiatlo'); } }); }, 4],
  ['smierc', 'trucizna', 'woda', 'Kocioł wiedźmy', 'chlapie trucizną i leczy', (w, s, n, c, u) => { obok_(n, w, 60, 1.1); chm('jad', w, 90, 1.8, 2.4 * c); wkolo(w, 90, 18 * s, { trut: 3 * c }); lecz(.25 * u); dz('trucizna'); }],
  ['smierc', 'wiatr', 'woda', 'Widmowy statek', 'taranuje wrogów', (w, s, n) => { przelot(w, n, 70, 38 * s, (o, k) => pchnij(o, k, 26)); dz('woda'); }, 4],
  ['smierc', 'trucizna', 'wiatr', 'Kruki', 'dziobią trzech wrogów', (w, s, n, c, u) => { rojR(w, n, 48, 3, 28 * s, () => lecz(.06 * u)); dz('smierc'); }],
  ['kamien', 'swiatlo', 'trucizna', 'Trujące kryształy', 'wyrastają i kłują', (w, s, n, c) => { obok_(n, w, 64, 1); wkolo(w, 96, 33 * s, { trut: 3.4 * c }); dz('kamien'); }],
  ['kamien', 'trucizna', 'wiatr', 'Burza piaskowa', 'wciąga i spowalnia', (w, s, n) => { wirR(w, 135, .7, 27 * s, 1.6, q => { for (const o of wZasiegu(q, q.r)) o.wolny = max(o.wolny, 2.5); }); obok_(n, w, 66, 1.1, { drga: 3 }); dz('wiatr'); }],
  ['kamien', 'wiatr', 'woda', 'Kamienny żółw', 'ślizga się i odpycha', (w, s, n) => { przelot(w, n, 54, 36 * s, (o, k) => pchnij(o, k, 38)); dz('kamien'); }],
  ['wiatr', 'swiatlo', 'trucizna', 'Szerszenie', 'żądlą trzy razy', (w, s, n, c) => { let i = 0; obok_(n, w, 60, 1, { z: 14, drga: 2, krok(q) { q.co = .28; if (i++ < 3 && zywy(w)) { traf(w, 17 * s, i % 2 ? 1 : -1); w.trut = max(w.trut || 0, 3 * c); } } }); wkolo(w, 90, 10 * s); dz('wiatr'); }],
  ['wiatr', 'trucizna', 'woda', 'Śmierdząca chmura', 'truje i spowalnia', (w, s, n, c) => { const p = miejsceRe(w, 62); zjawa(n, p.x, p.y, 64, 1.8, { z: 12, buja: 1, wisi: 1 }); chm('jad', w, 112, 2, 2.6 * c); wkolo(w, 112, 15 * s, { wolno: 2.5 }); dz('trucizna'); }],
  ['wiatr', 'swiatlo', 'woda', 'Grad', 'spada na trzech wrogów', (w, s, n) => { for (const o of najblizsi(w, 220, 3)) obok_(n, o, 50, .8, { spada: .22, kon1() { wkolo(o, 54, 21 * s, { razi: .4 }); dz('zimno'); } }); }]
]) { const id = k + '_' + para(a, b); REAKCJE[id] = { id, k, a, b, nazwa, opis, f, co: co || 3.4 }; }

const przepis = (k, l) => k && l.length === 2 && l[0] && l[1] ? REAKCJE[k + '_' + para(l[0], l[1])] || null : null;
const sasiedzi = i => [[0, 1], [0, 2], [1, 2]][i], uklad = () => ({ r: PDR.r.slice(0, PDR.roz), m: PDR.m.slice(0, PDR.ob) });
const reakcjeU = u => u.r.map((k, i) => przepis(k, sasiedzi(i).map(n => u.m[n]))), reR = i => PDR ? reakcjeU(uklad())[i] || null : null; // reakcja różdżki i przy podanym układzie
const doUlozenia = () => { const w = PDR.roz, o = PDR.ob; return o < 2 ? [] : Object.values(REAKCJE).filter(R => [R.k, R.a, R.b].every(q => PDR.runy.includes(q))); }; // na co gracz ma już runy

function odpal(w, b) { // woła to każde trafienie różdżki z reakcją; jeden strzał = jedna reakcja (nić śmierci i duszki trafiają bez przerwy, więc co chwilę)
  const R = b.re; if (!R || S.stoj) return; const stale = b.duszek || b.wiazka, T_ = S.reT ??= {}; if (stale ? T_[b.nr] > S.t : b.odp) return; b.odp = 1; T_[b.nr] = S.t + .8;
  const u = (stale ? .8 : W[b.k].co) / R.co, c = (1 + .45 * PDR.kr) * (1 + rz('reak') / 100) * (1 + .25 * poz('r' + b.nr)) * (1 + .2 * sasiedzi(b.nr).reduce((a, n) => a + poz('m' + n), 0)); rN = b.nr; rK = W[b.k].kol; R.f(w, c * 1.6 * u, 're_' + R.id, c, u); S.nReakcji = (S.nReakcji || 0) + 1;
  const g_ = S.reB ??= {}; if (!g_[R.id]) { g_[R.id] = 1; nazwaReakcji(R); } // nazwa tylko za pierwszym razem na danej drodze
}
function nazwaReakcji(R) { const e = $('reakcja'); e.innerHTML = `<img src="g/re_${R.id}.webp?v=84" alt=""><b>${R.nazwa}</b>`; e.hidden = false; clearTimeout(nazwaReakcji.c); nazwaReakcji.c = setTimeout(() => { e.hidden = true; }, 1900); }
function krokReakcji(dt) {
  const m = S.mag; if (!S.trwa) return; for (const q of S.trwa) { const p = q.t; q.t += dt; if (q.t < 0) continue; if (q.start) { q.start(); q.start = 0; } if (q.vx) { q.x += q.vx * dt; q.y += q.vy * dt; if (!stoi(q.x, q.y)) q.d = min(q.d, q.t + .12); } if (q.zmag) { q.dxm = (q.dxm ?? q.zmag) + (q.zmag - (q.dxm ?? q.zmag)) * min(1, dt * 9); q.x = m.x + q.dxm; q.y = m.y; } else if (q.cx !== undefined) { const v = min(1, dt * 6); q.x += (q.cx - q.x) * v; q.y += (q.cy - q.y) * v; }
    if (q.kon1 && p < q.spada && q.t >= q.spada) q.kon1(); if (q.krok && (q.co -= dt) <= 0 && q.t < q.d) q.krok(q); if (q.t >= q.d && q.kon) q.kon(q); } S.trwa = S.trwa.filter(q => q.t < q.d);
}
function rysReakcje() { // rysuje się od razu na planszy, przed figurkami, więc nigdy ich nie zasłania; obrazek ma zawsze swoje proporcje
  for (const q of S.trwa || []) { if (q.t < 0) continue; const i = laz(q.n); if (!i) continue; const we = min(1, q.t / .14), sk = q.spada ? 1 : .55 + .45 * (1 - (1 - we) ** 3) + .09 * sin(we * PI), al = (q.al || 1) * min(1, q.t / .07) * min(1, (q.d - q.t) / min(.25, q.d * .4)), k = q.w / max(i.width, i.height) * sk, w = i.width * k, h = i.height * k, f = q.spada && q.t < q.spada ? 1 - (q.t / q.spada) ** 2 : 0, z = (q.z || 0) + f * 190 + (q.buja ? 3 * sin(S.t * 3) : 0), x = q.x + (q.skos ? f * 120 : 0) + (q.drga ? q.drga * sin(S.t * 21) : 0);
    if (!q.zmag && !q.toczy) blaskP(q.x, q.y - 3, q.w * .72, q.kol, al * (1 - f) * .75); if (q.toczy) rysCien(q.x, q.y, 0, w * .36);
    g.save(); g.globalAlpha = al; g.translate(x, q.y - z); if (q.toczy) { g.translate(0, -h / 2); g.rotate(sign(q.vx) * q.t * 9); g.drawImage(i, -w / 2, -h / 2, w, h); } else { if (q.lewo) g.scale(-1, 1); g.drawImage(i, -w / 2, q.plask ? -h / 2 : 5 - h, w, h); } g.restore(); }
}
