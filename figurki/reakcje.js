'use strict';
/* Combo różdżek: kryształ w różdżce i dwie konkretne runy obok niej, po dwa combo na każdą różdżkę. We wszystkich innych układach działają zwykłe efekty run.
   Combo zastępuje strzał różdżki i zawsze ma własną mechanikę, której nie da się dostać z samych run. Na planszy jest wtedy jedna rzecz zamiast kilku pocisków.
   strzal(q, w, c) woła się co jakiś czas i oddaje liczbę sekund do następnego razu, krok(q, dt, c) woła się w każdej klatce walki. q = pamięć tej różdżki, w = cel, c = siła.
   To samo combo może działać w dwóch albo trzech różdżkach naraz. Wszystko, co pamięta, trzyma więc w q, nigdy w S, a bliźniaczki dzielą się wrogami (swoj) i nie stają na sobie (obokB, rozsun), żeby było widać każdą z osobna.
   Ładuje się po czary.js. Obrazek combo: g/re_<różdżka>_<runa>_<runa>.webp, runy obok zawsze alfabetycznie. */
const para = (a, b) => [a, b].sort().join('_');
let rN = 0, rK = '#ffffff', rS = 1; // która różdżka właśnie działa, jaki ma kolor i jak duże robi rzeczy (rośnie z ulepszeniem)
const zR = r => r * (1 + rz('reakZ') / 100) * rS, doW = (a, b) => atan2(b.y - a.y, b.x - a.x);
const krag = (c, typ, r, wiecej) => S.kregi.push({ x: c.x, y: c.y, r, t: 0, typ, ...wiecej });
const wysF = f => FIG[f.k] ? FIG[f.k][1] * skala(f) : 40;
function miejsceRe(w, sz) { // najmniej zasłonięte miejsce tuż obok trafionego wroga, najchętniej po stronie tej różdżki
  const H = wysF(w), k0 = [0, PI, -PI / 2][rN] ?? 0, l = [S.mag, S.szop, ...S.duszki, ...S.wrogowie].filter(f => f && !f.pada && !f.ukr && abs(f.x - w.x) < 200 && abs(f.y - w.y) < 230).map(f => [f.x - f.r * 1.15, f.x + f.r * 1.15, f.y - wysF(f), f.y + 6]);
  for (const q of S.trwa || []) if (!q.niebo && !q.plask && !q.za && abs(q.x - w.x) < 160 && abs(q.y - w.y) < 160) l.push([q.x - q.w * .42, q.x + q.w * .42, q.y - q.w * .92, q.y]); // także inne zjawy, bo druga taka sama różdżka chce stanąć w tym samym miejscu
  let naj = null, ile = 1e9;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * PI, c = cos(a), s = sin(a), x = w.x + c * (w.r + sz * .55), y = w.y + (s < 0 ? s * H * .82 : s * sz * .95), r = abs(atan2(sin(a - k0), cos(a - k0))) / PI;
    const na = q => max(0, min(q[1], x + sz * .42) - max(q[0], x - sz * .42)) * max(0, min(q[3], y) - max(q[2], y - sz * .92)) / (sz * sz * .77), kara = r + (stoi(x, y) ? 0 : .4) + 1.8 * l.reduce((o, q) => o + na(q), 0);
    if (kara < ile) { ile = kara; naj = { x, y }; }
  } return naj;
}
/* Rzecz na planszy. gora: stoi między figurkami i zasłania się z nimi po kolei, bez tego leży pod nimi. spada: tyle sekund leci z góry, potem kon1. krok: co klatkę. kon: gdy znika. */
function zjawa(n, x, y, w, d = 1, o = {}) { const q = { n, x, y, w: w * (o.rs || zR(1)), d, t: 0, nr: rN, kol: rK, rs: rS, ...o }; if (q.ros) q.ros *= 1 + rz('reakZ') / 100; /* Korona: obrazek rośnie razem z polem (zR) */ (S.trwa ??= []).push(q); return q; }
const obok_ = (n, w, sz, d, o) => { const p = miejsceRe(w, sz); return zjawa(n, p.x, p.y, sz, d, o); };
const zgas = (o, t = .3) => { if (o) o.d = min(o.d, o.t + t); };
const raz = (q, k, co = 3.3) => ((q.reS ??= {})[k] || 0) > S.t ? 0 : (q.reS[k] = S.t + co, 1); // mocny stan (ogłuszenie, mróz, pnącza) łapie tego samego wroga tylko co jakiś czas
const mrozR = (q, t) => { if (!q.pada && raz(q, 'm')) zamroz(q, t); };
function cios(o, ile, kx) { if (o.pada) return; traf(Zr(o, rK), ile, kx || sign(o.x - S.mag.x) || 1); if (!o.pada) trafRzeczy(o); }
function wkolo(c, r, sila, o = {}) { // cios w koło: stany działają także na bossa, tylko krócej
  const l = wZasiegu(c, zR(r)); for (const q of l) {
    const b = q.m.boss; if (o.pali) podpal(q, o.pali, o.zar || 4); if (o.trut) zatruj(q, o.trut); if (o.razi && raz(q, 'r')) q.porazenie = max(q.porazenie, b ? .15 : o.razi); if (o.wolno) q.wolny = max(q.wolny, o.wolno); if (o.mroz) mrozR(q, o.mroz);
    if (q !== o.bez) cios(q, sila * (q === c ? 1 : .85), sign(q.x - c.x) || 1);
  } return l;
}
const iskra = (a, b, z = 24) => S.smugi.push({ typ: 'iskra', re: 1, x0: a.x, y0: a.y, z0: z, x: b.x, y: b.y, z: 14, t: 0, d: .24 });
const promyk = (a, b, z0 = 24, szer = 5) => S.smugi.push({ typ: 'swiatlo', re: 1, x0: a.x, y0: a.y, z0, x: b.x, y: b.y, z: 18, t: 0, d: .28, szer: szer * rS });
const najblizsi = (c, r, n, bez) => wZasiegu(c, zR(r)).filter(o => o !== bez).sort((a, b) => odl(a, c) + zaTarcza(a) - odl(b, c) - zaTarcza(b)).slice(0, n);
const zaTarcza = w => w.straz ? 1000 : 0; // boss za tarczą czeka na koniec kolejki: najpierw pomocnicy, którzy ją trzymają
const bliski = (c, r = 430, bez) => { let n = null, d = 1e9; for (const o of S.wrogowie) if (zywy(o) && o !== bez) { const q = odl(o, c), k = q + zaTarcza(o); if (q < r && k < d) { d = k; n = o; } } return n; };
const dz = (...l) => { if (S.dzR > S.t) return; S.dzR = S.t + .4; for (const n of l) dzw(n); }; // trzy różdżki naraz nie robią hałasu
const idzDo = (o, c, v, dt, luz = 6) => { const k = doW(o, c), l = hypot(c.x - o.x, c.y - o.y), s = min(max(0, l - luz), v * dt); o.x += cos(k) * s; o.y += sin(k) * s; return l; };
const obokMaga = (c, r) => { const m = S.mag, k = doW(m, c); return { x: m.x + cos(k) * r, y: m.y + sin(k) * r * .75 }; };
const wygasKule = (c, r, f) => { for (const k of S.kulki) if (k.t < 9 && odl(k, c) < r) { k.t = 9; f?.(k); } }; // kule potworów gasną
const bezRuchu = w => w.m.boss || w.m.stoi || w.straz || w.kam > 0; // tych nie da się ruszyć z miejsca
/* Bliźniaczki, czyli różdżki z tym samym combem */
const blizn = q => { const l = []; for (const nr in S.kom) if (S.kom[nr].R === q.R) l.push(S.kom[nr]); return l; }, ktora = q => blizn(q).indexOf(q);
const zajety = (q, w) => blizn(q).some(b => b !== q && b.cel === w && S.t - b.celT < 2); // tym wrogiem zajmuje się teraz bliźniaczka
const wez = (q, w) => { q.celT = S.t; return q.cel = w; };
const swoj = (q, c, r = 430, bez) => { let n = null, d = 1e9; for (const o of S.wrogowie) if (zywy(o) && o !== bez) { const l = odl(o, c), k = l + zaTarcza(o) + (l < r && zajety(q, o) ? 500 : 0); if (l < r && k < d) { d = k; n = o; } } return wez(q, n); }; // najbliższy wróg, którego nie ma bliźniaczka; gdy wolnych brakuje, może być ten sam
function obokB(n, x, y, D) { // gdy stoi tu już taka sama zjawa innej różdżki, nowa staje tuż obok, najchętniej z boku
  const l = (S.trwa || []).filter(q => q.n === n && q.nr !== rN && q.d - q.t > .1), wol = (X, Y) => l.every(q => hypot(q.x - X, (q.y - Y) * FL) > D * .95); if (wol(x, y)) return { x, y };
  for (const r of [D, D * 1.8]) for (const k of [0, PI, PI / 2, -PI / 2, .8, PI - .8, -.8, PI + .8]) { const X = x + cos(k) * r, Y = y + sin(k) * r / FL; if (stoi(X, Y) && wol(X, Y)) return { x: X, y: Y }; } return { x, y };
}
function rozsun(q, D) { // zjawy, które gonią wrogów, odpychają się od bliźniaczek
  const o = q.o; for (const b of blizn(q)) { const p = b !== q && b.o; if (!p) continue; let dx = o.x - p.x, dy = (o.y - p.y) * FL, l = hypot(dx, dy); if (l >= D) continue; if (l < 1) { dx = q.nr < b.nr ? -1 : 1; dy = 0; l = 1; } const s = (D - l) / 2; o.x += dx / l * s; o.y += dy / l * s / FL; }
}
const puscSkok = w => { if (w.skacze?.duzy) return false; w.skacze = w.cel = null; w.napiecie = w.zryw = 0; w.z = w.a = 0; return true; };

const REAKCJE = {}; for (const [k, a, b, nazwa, opis, f] of [
  ['ogien', 'kamien', 'woda', 'Gejzer', 'podrzuca wroga i ciska nim o ziemię|podrzuca wroga i mocno ciska o ziemię', { strzal(q, w, c, n) { // wróg leci i spada, a przy upadku obrywają też ci obok
    const l = S.wrogowie.filter(o => zywy(o) && !o.lata && !zajety(q, o) && odl(o, S.mag) < 360).sort((a, b) => odl(a, S.mag) + zaTarcza(a) - odl(b, S.mag) - zaTarcza(b)), e = wez(q, w.lata ? l[0] || w : w), p = obokB(n, e.x, e.y + 6, 56); zjawa(n, p.x, p.y, 68, 1.05); dz('woda'); cios(e, 16 * c); if (e.pada) return 2.3;
    if (e.lata /* leci z gejzera bliźniaczki, a drugi raz wyrzucony nie spadłby wcale */ || bezRuchu(e) || !puscSkok(e)) { e.pod = .001; wkolo(e, 84, 38 * c); } else e.lata = { t: 0, c, s: rS, k: random() < .5 ? -1 : 1 }; return 2.3; } }],
  ['ogien', 'natura', 'natura', 'Pożar lasu', 'goni wrogów, pali ich i rośnie|goni wrogów, mocno pali i rośnie', { krok(q, dt, c, n) { // pełznie po ziemi za wrogami; im więcej ich spali, tym jest większy
    const e = swoj(q, q.o || S.mag, 520); if (!e) return; if (!q.o) { q.p = 1; q.co = 0; const s = obokMaga(e, 44); q.o = zjawa(n, s.x, s.y, 46, 1e9, { al: .95 }); dz('ogien'); }
    const o = q.o; idzDo(o, { x: e.x, y: e.y + 6 }, 105, dt); rozsun(q, o.w * .7); o.w += (zR(40 + 11 * q.p) - o.w) * min(1, dt * 4); if ((q.co -= dt * q.tempo) > 0) return; q.co = .35; q.pal = 0;
    for (const w of wZasiegu(o, zR(30 + 9 * q.p))) { podpal(w, 1.4, 2 * c); cios(w, (7 + 1.5 * q.p) * c); if (w.pada) { q.p = min(6, q.p + 1); dz('ogien'); } else q.pal = 1; }
    if (q.pal) q.p = min(6, q.p + .04); /* na kimś, kto nie ginie (boss), też rośnie, tylko powoli */ } }],
  ['piorun', 'woda', 'woda', 'Burza', 'chmura goni wrogów i razi prądem|chmura goni wrogów i mocno razi', { krok(q, dt, c, n) {
    const e = swoj(q, q.o || S.mag, 520); if (!e) return; if (!q.o) { q.co = .7 + .35 * ktora(q); q.o = zjawa(n, S.mag.x, S.mag.y - 10, 68, 1e9, { z: 58, buja: 1, gora: 1 }); }
    const o = q.o; idzDo(o, { x: e.x, y: e.y - 8 }, 135, dt, 2); rozsun(q, 62 * rS); if ((q.co -= dt * q.tempo) > 0) return; const w = najblizsi(o, 95, 1)[0]; if (!w) return; q.co = 1.1; iskra(o, w, 60); cios(w, 25 * c); if (!w.pada && raz(w, 'r', 1.6)) w.porazenie = max(w.porazenie, w.m.boss ? .12 : .3); for (const x of najblizsi(w, 60, 3, w)) cios(x, 10 * c); dz('piorun'); } }],
  ['piorun', 'swiatlo', 'wiatr', 'Grom', 'bije piorunem, gdy staniesz po biegu|mocno bije piorunem, gdy staniesz', { krok(q, dt, c, n) {
    const m = S.mag; q.l = min(3, (q.l || 0) + dt * q.tempo * (m.idzie ? 1 : .3)); if (m.idzie || q.l < .7 || blizn(q).some(b => b !== q && S.t - b.bil < .16)) return; let e = najsil(); if (!e) return; if (!e.m.boss && zajety(q, e)) e = S.wrogowie.filter(w => zywy(w) && !w.straz && odl(w, m) < 460 && !zajety(q, w)).sort((a, b) => b.hp - a.hp)[0] || e; // bliźniacze pioruny biją jeden po drugim w różnych wrogów, tylko w bossa razem
    const l = q.l, p = obokB(n, e.x, e.y + 8, 34); q.l = 0; q.bil = S.t; wez(q, e); zjawa(n, p.x, p.y, 58 + 14 * l, .7, { spada: .1, gora: 1 }); iskry(q.nr); dz('piorun', 'bum'); if (l > 2) trzes = max(trzes, 4); cios(e, (24 + 42 * l) * c); if (!e.pada && raz(e, 'r')) e.porazenie = max(e.porazenie, (e.m.boss ? .12 : .35) * l); wkolo(e, 44 + 16 * l, 12 * l * c, { bez: e }); }, rys(q) { if (q.l > .2 && !ktora(q)) blaskP(S.mag.x, S.mag.y, 34 + 16 * q.l, '#ffd84a', .2 + .2 * q.l + .05 * sin(S.t * 14)); } }],
  ['natura', 'trucizna', 'woda', 'Bagienne duszki', 'odciągają wrogów i trują|odciągają wrogów i mocno trują', { krok(q, dt, c, n) {
    if (q.o && q.o.t >= q.o.d) { q.o = null; q.co = 2; } if (!q.o) { if ((q.co = (q.co ?? .5) - dt * q.tempo) > 0) return; const e = bliski(S.mag, 460); if (!e) return; let s = null; for (const r of [130, 100, 70, 40]) { const p = obokMaga(e, r); if (wolno(p.x, p.y, 14)) { s = p; break; } } s = obokB(n, (s ||= S.mag).x, s.y, 48); // drugi duszek staje tuż przy pierwszym, żeby oba truły ten sam tłum
      q.tk = .4; q.o = zjawa(n, s.x, s.y, 68, 7, { wab: 1, gora: 1, kiwa: 1, r: 18, z: 0, kon(o) { krag(o, 'blysk', 60, { d: .4 }); kurz(o.x, o.y, 1); wkolo(o, 98, 34 * c, { trut: 3.5 * c }); dz('galareta'); } }); kurz(s.x, s.y, 1); dz('natura'); return; }
    wygasKule(q.o, 40); if ((q.tk -= dt * q.tempo) > 0) return; q.tk = .5; for (const w of wZasiegu(q.o, zR(76))) { zatruj(w, 2.5 * c); cios(w, 11 * c); } } }],
  ['natura', 'ogien', 'ogien', 'Wściekłe pieńki', 'biegną do wroga i wybuchają|biegną do wroga i mocno wybuchają', { strzal(q, w, c) {
    let s = obokMaga(w, 36); s = obokB('re_pien', s.x, s.y, 44); zjawa('re_pien', s.x, s.y, 52, 5, { gora: 1, hop: 1, e: w, krok(o, dt) { if (!o.e || !zywy(o.e) || o.e.straz) o.e = bliski(o, 520); if (!o.e) return zgas(o); if (idzDo(o, o.e, 215, dt, 0) < o.e.r + 16) o.d = o.t; }, kon(o) { if (!o.e) return; krag(o, 'ogien', 69, { re: 1 }); wkolo(o, 150, 42 * c, { pali: 3, zar: 3.5 * c }); dz('wybuch'); } }); dz('natura'); return 2.1; } }],
  ['zimno', 'trucizna', 'woda', 'Zatruty sopel', 'wbija się, a co trzeci wybucha i truje|co trzeci mocno wybucha i truje', { strzal(q, w, c, n) { if (q.dw) return sopelObok(q, w, c, n);
    const e = wez(q, q.e && zywy(q.e) && odl(q.e, S.mag) < 420 ? q.e : w); q.c = c; if (q.e !== e) { q.l?.forEach(o => zgas(o)); q.e = e; q.l = []; } const i = q.ost = q.l.length;
    q.l.push(zjawa(n, e.x, e.y, 30, 1e9, { za: e, dx: ([-.55, .55, 0][i] + [0, .28, -.28][ktora(q)]) * e.r, dy: [2, 3, 5][i], kat: [.5, -.5, 0][i], spada: .16, gora: 1, wbity: 1 })); cios(e, 8 * c); dz('zimno'); if (i < 2) return .8;
    q.pek = .24; return 1.2; }, krok(q, dt, c, n) { if (!(q.pek > 0) || (q.pek -= dt) > 0) return; c = q.c; /* siła strzału, bo przy kilku różdżkach strzela się rzadziej, ale mocniej */ const e = q.e; q.l.forEach(o => zgas(o, .01)); q.e = null; q.l = []; if (e.pada) return; pekSopel(e, c, n); } }],
  ['zimno', 'swiatlo', 'swiatlo', 'Lodowe lustro', 'krąży wokół maga i odbija pociski|krąży wokół maga i mocno odbija pociski', { krok(q, dt, c, n) {
    const m = S.mag; const B = blizn(q), nr = B.indexOf(q); if (!q.o) { q.k = 0; q.co = .8 + .5 * nr; q.o = zjawa(n, m.x, m.y, 46, 1e9, { gora: 1 }); } const o = q.o; q.k = nr ? (B[0].k || 0) + nr / B.length * 2 * PI /* lustra krążą w równych odstępach */ : q.k + 2.3 * dt; o.x = m.x + cos(q.k) * 64 * rS; o.y = m.y + sin(q.k) * 40 * rS;
    wygasKule(o, 46, k => { if (k.kto && zywy(k.kto)) { promyk(o, k.kto, 24, 6); cios(k.kto, 34 * c); } dz('tarcza'); }); for (const w of wZasiegu(o, zR(26))) if (raz(w, 'lu' + q.nr, .9 / q.tempo)) { mrozR(w, .9); cios(w, 26 * c); dz('zimno'); }
    if ((q.co -= dt * q.tempo) > 0) return; const e = swoj(q, m, 320); if (!e) return; q.co = 1.6; promyk(o, e, 24); cios(e, 26 * c); } }],
  ['woda', 'ogien', 'ogien', 'Wrzątek', 'goni wroga i parzy coraz mocniej|goni wroga i bardzo mocno parzy', { krok(q, dt, c, n) { // trzyma się jednego wroga; po nim przechodzi na następnego i trochę stygnie
    if (q.e && q.e.straz) { const e = swoj(q, q.o || S.mag, 460); if (e && !e.straz) q.e = e; } if (!q.e || !zywy(q.e)) { const e = swoj(q, q.o || S.mag, 460); if (!e) return; q.e = e; q.p = (q.p || 0) * .5; if (!q.o) { q.o = zjawa(n, S.mag.x, S.mag.y, 48, 1e9); q.co = 0; } dz('woda'); }
    const o = q.o, l = idzDo(o, { x: q.e.x, y: q.e.y + 12 }, 330, dt, 0); wez(q, q.e); rozsun(q, o.w * .72); if (l > max(30, o.w * .7)) return; o.w += (zR(46 + 6 * q.p) - o.w) * min(1, dt * 4); if ((q.co -= dt * q.tempo) > 0) return; q.co = .4; q.p = min(6, q.p + .5); q.e.wolny = max(q.e.wolny, .5); cios(q.e, (4.5 + 2 * q.p) * c); } }],
  ['woda', 'piorun', 'piorun', 'Bańka pod prądem', 'skacze po wrogach i razi prądem|skacze po wrogach i mocno razi', { krok(q, dt, c, n) {
    if (!q.o) { const e = swoj(q, S.mag, 380); if (!e) return; q.o = zjawa(n, S.mag.x, S.mag.y, 44, 1e9, { gora: 1, z: 14, cien: 1 }); q.e = e; q.byl = null; q.odb = null; } const o = q.o; rozsun(q, 40 * rS);
    if (q.odb) { if (idzDo(o, q.odb, 300 * q.tempo, dt, 0) < 8 || !stoi(o.x, o.y)) q.odb = null; return; } if (!q.e || !zywy(q.e)) q.e = swoj(q, o, 460, q.byl) || swoj(q, o, 460); if (!q.e) return; wez(q, q.e);
    q.co = (q.co || 0) - dt * q.tempo; if (idzDo(o, q.e, 310 * q.tempo, dt, 0) > q.e.r + 14 || q.co > 0) return; const e = q.e; q.co = .38; cios(e, 21 * c); if (!e.pada && raz(e, 'r', 2)) e.porazenie = max(e.porazenie, .25); for (const x of najblizsi(e, 110, 1, e)) { iskra(o, x); cios(x, 8 * c); } dz('piorun');
    q.byl = e; q.e = swoj(q, o, 330, e); if (!q.e) { const k = random() * 2 * PI; q.odb = { x: o.x + cos(k) * 95, y: o.y + sin(k) * 65 }; } } }],
  ['trucizna', 'ogien', 'wiatr', 'Wybuch gazu', 'chmura gazu wybucha w grupie wrogów|chmura gazu mocno wybucha w grupie', { strzal(q, w, c, n) {
    const g_ = grupa(), t = !g_ || q.dw || zajety(q, g_) ? w : g_, s = obokB('e_jad', t.x, t.y + 16, 82); wez(q, t); zjawa('e_jad', s.x, s.y, 60, 1.5, { al: .7, e: w, ros: 125, krok(o, dt) { if (zywy(o.e)) idzDo(o, { x: o.e.x, y: o.e.y + 16 }, 55, dt); }, kon(o) { const p = { x: o.x, y: o.y - 14 }, l = wZasiegu(p, zR(153)), k = 1 + .3 * (min(6, l.length) - 1); zjawa(n, p.x, p.y + 24, 78 + 6 * l.length, .5); krag(p, 'ogien', 78 + 7 * l.length, { re: 1 }); for (const e of l) { podpal(e, 2, 3 * c); cios(e, 54 * c * k); } if (l.length > 2) trzes = max(trzes, 4); dz('wybuch'); } }); dz('trucizna'); return 2.9; } }],
  ['trucizna', 'natura', 'smierc', 'Zaraza', 'truje i przechodzi na innych|mocno truje i przechodzi na innych', { krok(q, dt, c, n) { // każdy skok jest silniejszy; każda różdżka ma swoją zarazę: q.m pamięta, kto jest chory i jak mocno
    const M = q.m ??= new Map(), inne = blizn(q).filter(b => b !== q && b.m), zd = x => inne.some(b => b.m.has(x)) ? 500 : 0; // najpierw ci, których nie zaraziła jeszcze bliźniaczka
    for (const [e, s] of [...M]) if (e.pada) { M.delete(e); for (const x of najblizsi(e, 320, 2)) if (!M.has(x)) { M.set(x, min(3, s + .45)); obok_(n, x, 54, .9); } } else if (!S.wrogowie.includes(e)) M.delete(e);
    if ((q.co = (q.co ?? .4) - dt * q.tempo) <= 0) { q.co = .15; if (M.size < 2) { const e = S.wrogowie.filter(x => zywy(x) && !M.has(x) && odl(x, S.mag) < 400).sort((x, y) => odl(x, S.mag) + zd(x) - odl(y, S.mag) - zd(y))[0]; if (e) { M.set(e, 1); obok_(n, e, 54, .9); dz('trucizna'); q.co = 1.2; } } }
    if ((q.tk = (q.tk || 0) - dt * q.tempo) > 0) return; q.tk = .5; for (const [e, s] of [...M]) { zatruj(e, max(.5, rz('trut') * (1 + .3 * KR()))); rani(Zr(e, rK), 11 * c * s); } } }],
  ['swiatlo', 'zimno', 'zimno', 'Pryzmat', 'dzieli promień na pięciu wrogów|mocno razi promieniem pięciu wrogów', { strzal(q, w, c, n) {
    const m = S.mag; if (!q.o || !q.dw && (odl(q.o, w) > 290 || odl(q.o, m) > 420)) { zgas(q.o); let s = null; for (const f of [.55, .4, .25]) { const x = m.x + (w.x - m.x) * f, y = m.y + (w.y - m.y) * f; if (stoi(x, y)) { s = { x, y }; break; } } s ||= obokMaga(w, 50); s = obokB(n, s.x, s.y, 78); q.o = zjawa(n, s.x, s.y, 58, 1e9, { gora: 1, lsni: 1 }); kurz(s.x, s.y, .7); }
    const o = q.o, l = najblizsi(o, 330, 5); if (!l.length) l.push(w); promyk({ x: m.x + CZUB[q.nr][0], y: m.y }, o, CZUB[q.nr][1], 6); for (const e of l) { promyk(o, e, 22, 5); cios(e, [36, 28][l.length - 1] * c || 23 * c, sign(e.x - o.x) || 1); } dz('swiatlo'); return 1.25; } }],
  ['swiatlo', 'smierc', 'smierc', 'Zaćmienie', 'zatrzymuje wrogów i podwaja ciosy|zatrzymuje, mocno rani, podwaja ciosy', { krok(q, dt, c, n) {
    if ((q.faza = (q.faza ?? 1.4) - dt * (q.zac > S.t ? 1 : q.tempo)) <= 0) { q.faza = 6.6; q.zac = S.t + 2.7; S.zacm = max(S.zacm || 0, q.zac); q.co = .3; zjawa(n, 0, 0, 92, 2.7, { niebo: 1 }); dz('klatwa'); for (const b of blizn(q)) if (!(b.zac > S.t)) b.faza = 0; } // słońca bliźniaczek wschodzą razem: na zmianę trzymałyby wrogów bez przerwy
    if (S.zacm > S.t) for (const e of S.wrogowie) if (zywy(e)) e.klat = max(e.klat || 0, S.zacm); if ((q.co = (q.co ?? .3) - dt * q.tempo) > 0) return; const m = S.mag, od = { x: m.x + CZUB[q.nr][0], y: m.y };
    if (q.zac > S.t) { q.co = .5; const l = najblizsi(m, 420, 9), i = 3 * ktora(q); for (const e of l.length > 3 ? [0, 1, 2].map(j => l[(i + j) % l.length]) : l) cios(e, 14 * c); } else { const e = swoj(q, m, 340); q.co = e ? 1.1 : .1; if (e) { promyk(od, e, CZUB[q.nr][1], 5); cios(e, 19 * c); dz('swiatlo'); } } } }],
  ['smierc', 'natura', 'piorun', 'Ożywieniec', 'pokonany wróg walczy za ciebie|pokonany wróg mocno bije za ciebie', { krok(q, dt, c, n) { // dopóki nikt nie wstał, z ziemi wyskakuje kościotrup
    q.c = c; if (maSluge(q)) return; if ((q.co = (q.co ?? .5 + .45 * ktora(q)) - dt * q.tempo) > 0) return; const e = swoj(q, S.mag, 360); if (!e) return; q.co = 1.4; obok_(n, e, 56, .7); cios(e, 33 * c); dz('smierc'); } }],
  ['smierc', 'kamien', 'kamien', 'Nagrobki', 'spadają na wrogów, trzymają i łapią pociski|mocno biją, trzymają i łapią pociski', { strzal(q, w, c, n) {
    q.l = (q.l || []).filter(o => o.t < o.d); if (!q.dw && q.l.length > 1) zgas(q.l.shift()); let tk = 0; const s = obokB(n, w.x, w.y + 4, 50); (q.dw ? [] : q.l).push(zjawa(n, s.x, s.y, 60, 5.6, { spada: .22, gora: 1, kon1(o) { kurz(o.x, o.y, 1.1); wkolo(o, 62, 46 * c, { razi: .6 }); dz('bum'); }, krok(o, dt) { if (o.t < .3) return; wygasKule(o, 48); for (const e of wZasiegu(o, zR(80))) { e.wolny = max(e.wolny, .3); e.wolM = .3; if (!bezRuchu(e) && odl(e, o) > 46 && !e.skacze) pchnij(e, doW(e, o), 60 * dt); } if ((tk -= dt) > 0) return; tk = .5; for (const e of wZasiegu(o, zR(80))) rani(Zr(e, rK), 4.5 * c); } })); return 2.8; } }],
  ['kamien', 'ogien', 'ogien', 'Meteoryt', 'spada na wroga, co piąty jest ogromny|mocno uderza, co piąty jest ogromny', { strzal(q, w, c, n) {
    const p = obokB(n, w.x, w.y + 4, 46), i = q.dw ? q.i : q.i = (q.i ?? 2 * ktora(q)) % 5 + 1 /* każda bliźniaczka liczy od innego, żeby ogromne spadały na zmianę */, W_ = [34, 42, 50, 58, 118][i - 1], s = [14, 20, 27, 34, 96][i - 1], r = [72, 84, 96, 108, 198][i - 1], wl = i > 4; zjawa(n, p.x, p.y, W_, wl ? .8 : .62, { spada: wl ? .5 : .32, skos: 1, gora: 1, kon1(o) { krag(o, 'ogien', r * .52, { re: 1 }); if (wl) { krag(o, 'slad', 70, { d: 1.6 }); trzes = max(trzes, 7); } wkolo(o, r, s * c, { pali: 2, zar: 2.5 * c }); dz('bum'); } }); return 1.45; } }],
  ['kamien', 'wiatr', 'zimno', 'Śnieżna kula', 'toczy się, porywa wrogów i wybucha|ogromna, porywa wrogów i wybucha', { strzal(q, w, c, n) {
    const s = obokMaga(w, 34), k = doW(s, w), l = []; zjawa(n, s.x, s.y, 36, 1.6, { gora: 1, toczy: 1, cien: 1, vx: cos(k) * 270, wx: S.mag.x, wy: S.mag.y, krok(o, dt) {
      const x = o.x + cos(k) * 270 * dt, y = o.y + sin(k) * 245 * dt; if (!stoi(x, y)) { o.d = o.t; return; } o.x = x; o.y = y; if (wolno(x, y)) { o.wx = x; o.wy = y; } o.w += (zR(36 + 9 * l.length + 12 * o.t) - o.w) * min(1, dt * 8);
      for (const e of wZasiegu(o, zR(30))) if (!l.includes(e)) { if (e.wKuli) { l.push(e); cios(e, 20 * c, sign(cos(k)) || 1); continue; } /* jest już w kuli bliźniaczki: obrywa, ale zostaje w tamtej */ if (bezRuchu(e) || l.length > 5 || !puscSkok(e)) { if (bezRuchu(e)) { o.uderz = e; o.d = o.t; } continue; } l.push(e); e.wKuli = o; e.kuK = l.length * 2.4; cios(e, 20 * c, sign(cos(k)) || 1); dz('zimno'); }
    }, kon(o) { for (const e of l) if (e.wKuli === o) { e.wKuli = null; e.x = o.wx + cos(e.kuK) * 12; e.y = o.wy + sin(e.kuK) * 8; if (!wolno(e.x, e.y)) { e.x = o.wx; e.y = o.wy; } e.z = e.a = 0; } krag(o, 'lod', 34 + 4 * l.length); wkolo(o, 88, (50 + 12 * l.length) * c, { mroz: .9 }); dz('zimno', 'bum'); } }); dz('zimno'); const p = !q.byla && ktora(q) > 0; q.byla = 1; return 2.5 + (p ? .9 : 0) /* druga kula wpada w połowę przerwy pierwszej, bo wróg porwany przez jedną nie wejdzie do drugiej */; } }],
  ['wiatr', 'piorun', 'woda', 'Oko cyklonu', 'kręci wrogami wokół maga i rani|kręci wrogami wokół maga i mocno rani', { krok(q, dt, c, n) {
    const m = S.mag; if (q.o && q.o.t >= q.o.d) { q.o = null; q.co = 1.3; } if (!q.o) { if ((q.co = (q.co ?? .5) - dt * q.tempo) > 0 || !bliski(m, 235)) return; q.o = zjawa(n, m.x, m.y, 250, 2.6, { plask: 1, al: .62 }); q.tk = .2 + .2 * ktora(q); dz('wiatr'); } const o = q.o, B = blizn(q).filter(b => b.o), j = B.indexOf(q), od = B.length > 1 ? 66 : 0; o.x = m.x + cos(S.t * 1.6 + j * PI) * od; o.y = m.y + sin(S.t * 1.6 + j * PI) * od * .55; if (od) o.w = zR(200); // dwa cyklony krążą wokół maga naprzeciw siebie
    if (!j) for (const e of wZasiegu(m, zR(235))) { if (bezRuchu(e) || e.skacze?.duzy || e.lata || e.wKuli) continue; const dx = e.x - m.x, dy = (e.y - m.y) * 1.5, R = hypot(dx, dy) || 1, k = atan2(dy, dx) + dt * 2.7, r = R + (118 - R) * min(1, dt * 2.6), x = m.x + cos(k) * r, y = m.y + sin(k) * r / 1.5; if (wolno(x, y)) { puscSkok(e); e.x = x; e.y = y; } e.wirM = S.t + .08; }
    if ((q.tk -= dt * q.tempo) > 0) return; q.tk = .4; const l = najblizsi(m, 235, 8); for (const e of l) cios(e, 14 * c); if (l[0]) iskra(o, l[floor(random() * l.length)], 4); dz('wiatr'); } }],
  ['wiatr', 'trucizna', 'trucizna', 'Trujący tuman', 'idzie tam, gdzie ty, i truje|idzie tam, gdzie ty, i mocno truje', { krok(q, dt, c, n) { // idzie tam, gdzie mag, a przy tym sam ciągnie do najbliższego wroga; bez tego odlatywał przy każdym uniku
    const m = S.mag; if (!q.o) { const e = swoj(q, m, 430); if (!e) return; const s = obokMaga(e, 70); q.o = zjawa(n, s.x, s.y, 80, 1e9, { gora: 1, kiwa: 2, al: .92 }); q.x = m.x; q.y = m.y; q.co = .2; dz('wiatr'); }
    const o = q.o, dx = m.x - q.x, dy = m.y - q.y; q.x = m.x; q.y = m.y; if (hypot(dx, dy) < 40) { const x = o.x + dx * 1.2, y = o.y + dy * 1.2; if (stoi(x, y) && odl({ x, y }, m) < 400) { o.x = x; o.y = y; } else { o.x += dx; o.y += dy; } } const e = swoj(q, o, 400); if (e) idzDo(o, { x: e.x, y: e.y + 4 }, m.idzie ? 300 : 230, dt); rozsun(q, 48 * rS);
    if ((q.co -= dt * q.tempo) > 0) return; q.co = .3; for (const w of wZasiegu(o, zR(56))) { zatruj(w, 2 * c); cios(w, 8 * c); } } }]
]) { const id = k + '_' + para(a, b); const [zw, ul] = opis.split('|'); REAKCJE[id] = { id, k, a, b, nazwa, opis: zw, opisU: ul, ...f }; } // opisU: ta sama reakcja na ulepszonym miejscu

const przepis = (k, l) => k && l.length === 2 && l[0] && l[1] ? REAKCJE[k + '_' + para(l[0], l[1])] || null : null;
const sasiedzi = i => [[0, 1], [0, 2], [1, 2]][i], uklad = () => ({ r: PDR.r.slice(0, PDR.roz), m: PDR.m.slice(0, PDR.ob) });
const suroweU = u => u.r.map((k, i) => przepis(k, sasiedzi(i).map(n => u.m[n]))), reakcjeU = suroweU; // to samo combo działa w każdej różdżce, która je ma
const zajetaR = () => null; // dawniej drugie takie samo combo nie działało; zostaje dla starego stołu
const wProbie = () => !!(PDR && S && S.zalozona && S.mapa[S.nr]?.proba === 2); // na kukłach strzela tylko różdżka z nową runą, i to bez comba
const reR = i => { if (!PDR || wProbie()) return null; const e = PDR.egz ? egzRe(i) : undefined; return e !== undefined ? e : reakcjeU(uklad())[i] || null; }; // combo różdżki i przy podanym układzie
const doUlozenia = () => { const w = PDR.roz, o = PDR.ob; return o < 2 ? [] : Object.values(REAKCJE).filter(R => [R.k, R.a, R.b].every(q => PDR.runy.includes(q))); }; // na co gracz ma już runy

const RYT = { tempo: 1 };
const WYR = { ogien_kamien_woda: 2.05, ogien_natura_natura: 1.7, piorun_woda_woda: 2.34, piorun_swiatlo_wiatr: 1.22, natura_trucizna_woda: 2.03, zimno_swiatlo_swiatlo: 3.12, woda_piorun_piorun: 0.93, swiatlo_zimno_zimno: 1.01, swiatlo_smierc_smierc: 0.97, smierc_natura_piorun: 2.75, smierc_kamien_kamien: 1.89, kamien_wiatr_zimno: 2.34, wiatr_trucizna_trucizna: 1.66, natura_ogien_ogien: 1.45, zimno_trucizna_woda: 1.75, woda_ogien_ogien: 1.56, trucizna_ogien_wiatr: 1.05, trucizna_natura_smierc: 1.2, kamien_ogien_ogien: 1.21, wiatr_piorun_woda: 1.28 }; // wyrównanie siły comb
const SILA_C = { ogien_kamien_woda: 1.63, ogien_natura_natura: 1.29, piorun_woda_woda: 1.74, piorun_swiatlo_wiatr: 1.29, natura_trucizna_woda: 2.34, natura_ogien_ogien: 3.96, zimno_trucizna_woda: 2.50, zimno_swiatlo_swiatlo: 3.87, woda_ogien_ogien: 1.40, woda_piorun_piorun: 1.65, trucizna_ogien_wiatr: 4.90, trucizna_natura_smierc: 1.18, swiatlo_zimno_zimno: 2.26, swiatlo_smierc_smierc: 1.90, smierc_natura_piorun: 1.59, smierc_kamien_kamien: 2.78, kamien_ogien_ogien: 3.14, kamien_wiatr_zimno: 3.37, wiatr_piorun_woda: 3.84, wiatr_trucizna_trucizna: 2.10 }; // pomiar dla „Ułóż” w księdze (Kosci.moc): ile razy mocniejsze od przeciętnej zwykłej różdżki jest combo na zerowym poziomie miejsc; 5 wrogów, 20 sekund, 12 ziaren, robocze/boty/comba_razy.mjs. Na samą walkę nie ma wpływu, a po zmianie WYR albo mechaniki combo trzeba zmierzyć od nowa
const ZYSK = { ogien: [1, 1.55, 2.25], piorun: [1, 1.55, 2.1], natura: [1, 1.75, 2.6], zimno: [1, 1.5, 1.95], woda: [1, 1.55, 2.75], trucizna: [1, 1.35, 1.75], swiatlo: [1, 1.5, 2.15], smierc: [1, 1.5, 2.9], kamien: [1, 1.7, 2.6], wiatr: [1, 1.5, 2.05] }; // ile razy silniejsza jest zwykła różdżka na 1. i 2. poziomie miejsca (zmierzone w walce); combo zyskuje tyle samo co różdżka jego żywiołu
function silaR(R, nr) { // siła combo: kraina, przedmioty, kapelusz, poziom różdżki i miejsc obok; ustawia też kolor i wielkość
  const p = poz('r' + nr), K = kap(); rN = nr; rK = W[R.k].kol; rS = 1 + .16 * p; RYT.tempo = W[R.k].co / tempoR(R.k);
  return (WYR[R.id] || 1) * (1 + .4 * KR()) * mocE(nr, R.k, R) * (1 + rz('reak') / 100) * ZYSK[R.k][min(2, p)] * (1 + .2 * sasiedzi(nr).reduce((a, n) => a + poz('m' + n), 0)) * (1 + (rz('sila') + warunki()) / 100) * (K.sila || 1) * (R.strzal ? 1 : (1 + ((K.kryt || 0) + rz('kryt') / 100) * 2) * (1 + rz('drugi') / 100) * (1 + .12 * rz('skok'))); // combo, które strzela, ma te trzy rzeczy naprawdę (krytR, dolozR), a to, które trwa bez przerwy, dostaje za nie samą siłę
}
function pamiecR(R, nr) { const l = S.kom ??= {}; if (!l[nr] || l[nr].R !== R) { sprzatnijR(nr); l[nr] = { R, nr, tempo: 1 }; } return l[nr]; }
function sprzatnijR(nr) { const q = S.kom?.[nr]; if (!q) return; for (const o of S.trwa || []) if (o.nr === nr && !o.kon) zgas(o); delete S.kom[nr]; }
function pierwszyR(R) { S.nReakcji = (S.nReakcji || 0) + 1; const l = S.reB ??= {}; if (!l[R.id]) { l[R.id] = 1; nazwaReakcji(R); } } // nazwa tylko za pierwszym razem na danej drodze
/* Trzecie oko, Kołczan i Kaczka przy combach, które strzelają: trzy razy mocniejszy strzał albo cały drugi strzał w następnego wroga. Średnio wychodzi tyle samo, ile dawniej dodawały po cichu do każdego strzału. */
const krytR = () => { const p = (kap().kryt || 0) + rz('kryt') / 100; return p && random() < p ? 3 : 1; };
function dolozR(q, nr, w, c) { // Kaczka co czwarty strzał, za to słabszy; Kołczan czasem, z pełną siłą
  const k = rz('skok'), co = max(2, 5 - k), d = rz('drugi'), l = q.dwa = q.dwa || [], L = S.kaczR ||= {}, daj = s => l.push({ t: .28 * (l.length + 1), w, c: c * s, i: l.length });
  if (k > 0 && (L[nr] = (L[nr] || 0) + 1) % co === 0) daj(.12 * k * co); if (d > 0 && random() * 100 < d) daj(1);
}
function drugiR(q, R, nr, dt) { // chwilę po pierwszym strzale, żeby było widać dwa; q.dw: combo nie liczy go jako następnego z kolei
  for (const o of q.dwa) {
    if ((o.t -= dt) > 0) continue; const m = S.mag, zas = 340 * (kap().zasieg || 1) * (1 + rz('zasieg') / 100), l = S.wrogowie.filter(w => zywy(w) && odl(w, m) < zas).sort((a, b) => odl(a, m) + zaTarcza(a) - odl(b, m) - zaTarcza(b)), r = l.filter(w => w !== o.w), w = r[o.i % r.length] || l[0]; if (!w) continue;
    const cel = q.cel; silaR(R, nr); /* kolor i wielkość tej różdżki */ rozblyskR(nr, W[R.k].kol); q.dw = 1; R.strzal(q, w, o.c, 're_' + R.id); q.dw = 0; q.cel = cel; rS = 1;
  } q.dwa = q.dwa.filter(o => o.t > 0);
}
function pekSopel(e, c, n) { zjawa(n, e.x, e.y + 10, 74, .5); krag(e, 'lod', 40); wkolo(e, 92, 46 * c, { trut: 3 * c, wolno: 2 }); mrozR(e, 1); dz('zimno', 'wybuch'); }
function sopelObok(q, w, c, n) { // drugi sopel robi to samo, co pierwszy: gdy tamten wybucha, wybucha i ten
  const pek = q.ost > 1; zjawa(n, w.x, w.y, 30, pek ? .4 : 1.6, { za: w, dx: 0, dy: 4, spada: .16, gora: 1, wbity: 1, kon() { if (pek && !w.pada) pekSopel(w, c, n); } }); cios(w, 8 * c); return 1;
}
function rzutR(R, nr) { // zamiast strzału różdżki; oddaje, za ile sekund może strzelić znowu
  const m = S.mag, zas = 340 * (kap().zasieg || 1) * (1 + rz('zasieg') / 100); let w = celStrzalu(m.x, m.y, zas, { k: R.k, dod: obokR(nr) }); if (!w || S.stoj) return false; if (w.ciern) { iskra({ x: m.x + CZUB[nr][0], y: m.y }, w, 60); spal(w); return 1; }
  const q = pamiecR(R, nr); if (!R.strzal) return false; if (zajety(q, w)) w = swoj(q, m, zas) || w; else wez(q, w); const ry = rytm(), c = silaR(R, nr) * ry * krytR(); m.ts = 0; m.ks = sign(w.x - m.x) || 1; dzw(R.k); rozblyskR(nr, W[R.k].kol); pierwszyR(R); const t = R.strzal(q, w, c, 're_' + R.id); rS = 1; dolozR(q, nr, q.cel || w, c); return t * ry / RYT.tempo;
}
function nazwaReakcji(R) { const e = $('reakcja'); e.innerHTML = `<img src="${adr(`g/re_${R.id}.webp`)}" alt=""><b>${R.nazwa}</b>`; e.classList.toggle('nizej', S.mag.y - kam.y + wid.h / 2 < 330); /* mag jest u góry ekranu, więc napis go nie zasłania */ e.hidden = false; clearTimeout(nazwaReakcji.c); nazwaReakcji.c = setTimeout(() => { e.hidden = true; }, 1900); }
function krokReakcji(dt) {
  const m = S.mag, sa = !m.pada && !S.stoj && S.wrogowie.some(zywy);
  if (PDR) for (let nr = 0; nr < PDR.roz; nr++) {
    const R = PDR.r[nr] ? reR(nr) : null; if (!R) { if (S.kom?.[nr]) sprzatnijR(nr); continue; } const q = pamiecR(R, nr);
    if (!sa) { if (!m.pada && S.wrogowie.some(w => !w.pada && !w.kukla)) q.pusto = 0; else if ((q.pusto = (q.pusto || 0) + dt) > 1.6) sprzatnijR(nr); continue; } /* combo nie zeruje się między falami ani gdy wróg zanurkuje */ q.pusto = 0; if (q.dwa?.length) drugiR(q, R, nr, dt); if (R.krok) { const c = silaR(R, nr); q.tempo = RYT.tempo; if (!R.strzal && bliski(m, 340)) Moce.atak(); /* combo, które samo goni wrogów, też jest atakiem */ const o = q.o, ile = S.trwa?.length; R.krok(q, dt, c, 're_' + R.id); if (q.o ? q.o !== o : S.trwa?.length > (ile || 0)) pierwszyR(R); /* Grom, Zaraza i Zaćmienie nie trzymają nic w q.o, więc poznaje je po nowej rzeczy na planszy */ rS = 1; }
  }
  if (S.gasna) { for (const q of S.gasna) q.zej += dt; S.gasna = S.gasna.filter(q => q.zej < Klatki.zej(q.n)); }
  if (!S.trwa) return; for (const q of S.trwa) {
    const p = q.t; q.t += dt; rS = q.rs || 1; rN = q.nr; rK = q.kol; // wybuch ma wielkość różdżki, która go wysłała
    if (q.za) { if (q.za.pada) zgas(q, .01); q.x = q.za.x + (q.dx || 0); q.y = q.za.y + (q.dy || 0); q.z = q.za.z; } if (q.kon1 && p < q.spada && q.t >= q.spada) q.kon1(q); if (q.krok && q.t < q.d) q.krok(q, dt); if (q.t >= q.d && q.kon && !q.po) { q.po = 1; q.kon(q); }
  } rS = 1; for (const q of S.trwa) if (q.t >= q.d) { q.zej = 0; (S.gasna ??= []).push(q); } S.trwa = S.trwa.filter(q => q.t < q.d); // skończona rzecz nie znika od razu: jeszcze schodzi z planszy (klatki.js), ale nic już nie robi
}
/* ---------- co combo robi z samym wrogiem ---------- */
const wabikDla = w => { let n = null, d = 330; if (!w.m.boss) for (const nr in S.kom) { const q = S.kom[nr].o; if (q && q.wab && q.t < q.d && odl(q, w) < d) { d = odl(q, w); n = q; } } return n || Duo.wabik(w); }; // bagienny duszek ściąga wrogów na siebie
function stanR(w, dt) { // true = wróg nie może teraz nic zrobić
  if (w.lata) { const l = w.lata, f = min(1, (l.t += dt) / .95); w.z = 150 * sin(f * PI) ** .85; w.a = 360 * f * l.k; if (f >= 1) { w.lata = null; w.z = w.a = 0; bujnij(w, 12 * l.k); kurz(w.x, w.y, 1.2); dzw('bum', .8); for (const o of wZasiegu(w, 84 * l.s)) cios(o, (o === w ? 38 : 26) * l.c, sign(o.x - w.x) || 1); } return true; }
  if (w.wKuli) { const o = w.wKuli; if (o.po || !S.trwa?.includes(o)) { w.wKuli = null; w.z = w.a = 0; return true; } const k = w.kuK + o.t * 7; w.x = o.x + cos(k) * o.w * .22; w.y = o.y + 1; w.z = max(0, o.w * .3 + sin(k) * o.w * .3); w.a = o.t * 400 * (sign(o.vx) || 1); return true; }
  if (w.wirM > S.t) { w.a = 6 * sin(S.t * 9 + w.waga * 40); return true; }
  return (S.zacm > S.t || Duo.zacm()) && !w.m.boss && !w.kukla && !w.skacze;
}
const maSluge = q => S.duszki.some(d => d.ozyw === q.nr + 1 && d.zyje > 0);
function wskrzes(w) { // Ożywieniec: pokonany wróg wstaje i walczy po stronie maga, po jednym na każdą różdżkę z tym combem
  const q = Object.values(S.kom || {}).find(q => q.R.id === 'smierc_natura_piorun' && !maSluge(q)); if (!q || w.m.boss || w.zGruzu || !S.wrogowie.some(o => o !== w && zywy(o)) /* po walce nikt już nie wstaje */) return;
  S.duszki.push(fig(w.k, w.x, w.y, { img: w.img, sk: w.sk, r: w.r, waga: w.waga, ozyw: q.nr + 1, wyn: 0, t: .35, czeka: .8, zyje: 11, nr: 7, b: { k: 'natura', sila: 19 * (q.c || 1), zyje: 11, dod: [], zas: 1 } })); kurz(w.x, w.y, 1.4); dzw('smierc'); pierwszyR(q.R);
}
/* ---------- rysowanie ---------- */
function rysReakcje(lista) { // co leży na ziemi, rysuje się od razu pod figurkami; co stoi albo lata, trafia do kolejki razem z nimi
  if (S.zacm > S.t - .4) { const al = S.zacm > S.t ? min(1, (2.7 - (S.zacm - S.t)) / .35) : 1 - (S.t - S.zacm) / .4; g.globalAlpha = .56 * max(0, al); g.fillStyle = '#0b0524'; g.fillRect(kam.x - 900, kam.y - 900, 1800, 1800); g.globalAlpha = 1; }
  for (const nr in S.kom || {}) S.kom[nr].R.rys?.(S.kom[nr]);
  const sl = (S.trwa || []).filter(q => q.niebo); for (const q of [...S.gasna || [], ...S.trwa || []]) {
    const i = laz(q.n); if (!i) continue; const Z = q.zej === undefined ? 0 : max(.001, min(1, q.zej / Klatki.zej(q.n))), sk = 1, al = (q.al || 1) * min(1, q.t / .07), W_ = q.ros ? q.w + (q.ros * (q.rs || 1) - q.w) * min(1, q.t / q.d) : q.w, k = W_ / max(i.width, i.height) * sk, w = i.width * k, h = i.height * k, f = q.spada && q.t < q.spada ? 1 - (q.t / q.spada) ** 2 : 0;
    const z = (q.z || 0) + f * (q.wbity ? 90 : 210) + (q.buja ? 3 * sin(S.t * 3) : 0) + (q.hop ? 13 * abs(sin(q.t * 9)) : 0), x = q.x + (q.skos ? f * 130 : 0), a = q.kat || (Z ? 0 : q.kiwa ? .05 * q.kiwa * sin(S.t * 5 * q.kiwa + q.nr) : q.hop ? .13 * sin(q.t * 9) : 0);
    if (q.niebo) { const j = Z ? q.nieb || 0 : q.nieb = sl.indexOf(q) - (sl.length - 1) / 2, e = 1 - (1 - min(1, q.t / .5)) ** 3, X = kam.x + j * 104, Y = kam.y - wid.h * .27 + abs(j) * 26 - 170 * (1 - e) - 190 * Z * Z; /* słońca kilku różdżek stoją na niebie łukiem */ lista.push([1e6, () => { poswiata(X, Y, 96 * (1 + .1 * sin(S.t * 5)), '#ffb347', .55 * al * e * (1 - Z)); obr(q.n, X, Y, q.w * (.35 + .65 * e) * (1 + .04 * sin(S.t * 6)) * (1 - .5 * Z), al * (1 - Z * Z), 1, S.t * .35 - 2.5 * (1 - e) + 2 * Z); }]); /* wschodzi zza górnej krawędzi i tam zachodzi */ continue; }
    if (q.gora && !q.wbity && !Z) rysCien(q.x, q.y, z, W_ * (q.toczy ? .36 : .3)); if (!q.wbity && !q.toczy) blaskP(q.x, q.y - 3, W_ * (q.plask ? .5 : .66), q.kol, al * (1 - f) * .5 * (1 - Z) * min(1, q.t / .3));
    const rys = () => { g.save(); g.globalAlpha = al; if (q.plask) Klatki.wir(i, x, q.y, w, q.t, Z, al, .72 * h / w); /* rozkręca się, kręci leżąc na ziemi w tę stronę, w którą porywa wrogów, i rozplata */ else if (q.toczy && !Z) { const e = min(1, q.t / .22), s = .2 + .8 * (1 - (1 - e) ** 3) + .12 * sin(e * PI); g.translate(x, q.y - z - h / 2); g.rotate((sign(q.vx) || 1) * q.t * 9); g.scale(s, s); g.drawImage(i, -w / 2, -h / 2, w, h); } else { g.translate(x, q.y - z); if (a) g.rotate(a); g.translate(0, 5); Klatki.rys(q.n, i, w, h, q.t, Z, q.spada); if (q.lsni && !Z) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (.12 + .12 * sin(S.t * 4)); Klatki.rys(q.n, i, w, h, q.t, Z, q.spada); } } g.restore(); };
    if (q.gora) lista.push([q.y + (q.z > 40 ? 30 : q.wbity ? 1 : 0), rys]); else rys();
  }
}
