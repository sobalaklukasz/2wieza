'use strict';
/* Reakcje specjalne Podróży: kryształ w różdżce i dwie konkretne runy obok niej. Taka różdżka co kilka sekund, przy trafieniu, robi coś dużego.
   Ładuje się po czary.js. Obrazek reakcji: g/re_<różdżka>_<runa>_<runa>.webp, runy obok zawsze alfabetycznie. */
const para = (a, b) => [a, b].sort().join('_');
const zR = r => r * wartR('ksiega', [1.3, 1.45, 1.6], 1), doW = (a, b) => atan2(b.y - a.y, b.x - a.x);
const krag = (c, typ, r, wiecej) => S.kregi.push({ x: c.x, y: c.y, r, t: 0, typ, ...wiecej });
const trwa = o => (S.trwa ??= []).push({ t: 0, co: 0, ...o });
const zjawa = (n, x, y, w, d = 1, o) => trwa({ n, x, y, w, d, ...o }); // malowany obrazek reakcji, który na chwilę staje na planszy
function wkolo(c, r, sila, o = {}) { // cios w koło: stany działają także na bossa, tylko krócej
  const l = wZasiegu(c, zR(r)); for (const q of l) {
    const b = q.m.boss; if (o.ciagnie) pchnij(q, doW(q, c), min(o.ciagnie, odl(q, c) * .8)); if (o.pali) podpal(q, o.pali, o.zar || 4); if (o.trut) q.trut = max(q.trut || 0, o.trut); if (o.razi) q.porazenie = max(q.porazenie, b ? .15 : o.razi); if (o.wolno) q.wolny = max(q.wolny, o.wolno);
    if (o.pnacza) { q.pnacza = max(q.pnacza || 0, b ? o.pnacza * .3 : o.pnacza); if (q.skacze && !q.skacze.duzy) { q.skacze = null; q.z = q.a = 0; } } if (o.mroz) zamroz(q, o.mroz); if (o.rzuca && !b) q.pod = .001;
    traf(q, sila * (q === c ? 1 : .85), sign(q.x - c.x) || 1);
  } return l;
}
const iskra = (a, b, z = 24) => S.smugi.push({ typ: 'iskra', x0: a.x, y0: a.y, z0: z, x: b.x, y: b.y, z: 24, t: 0, d: .22 });
const najblizsi = (c, r, n, bez) => wZasiegu(c, r).filter(o => o !== bez).sort((a, b) => odl(a, c) - odl(b, c)).slice(0, n);
const chm = (typ, c, r, d, sila, t = 0) => dajChmure({ typ, x: c.x, y: c.y, r: zR(r), t, d, sila });
const pomocnik = (w, sila, zyje, sk, dod, o) => { const m = S.mag, x = m.x + (w.x > m.x ? 42 : -42); S.duszki.push(fig(nowyDuszek(), wolno(x, m.y + (o || 0), 14) ? x : m.x, m.y + (o || 0), { b: { k: 'natura', sila, zyje, dod }, zyje, czeka: .1, t: .05, waga: 1.2, sk })); };

/* [różdżka, obok, obok, nazwa, opis, co robi(w: trafiony wróg, s: siła, n: obrazek), przerwa] */
const REAKCJE = {}; for (const [k, a, b, nazwa, opis, f, co] of [
  ['ogien', 'kamien', 'woda', 'Gejzer', 'podrzuca i parzy', (w, s, n) => { zjawa(n, w.x, w.y, 118, 1.1); krag(w, 'woda', 82); chm('para', w, 74, 2.6, 3 * s); wkolo(w, 82, 24 * s, { razi: .8, rzuca: 1 }); dzw('woda'); dzw('bum'); }],
  ['ogien', 'natura', 'natura', 'Pożar lasu', 'ogień przechodzi na innych', (w, s, n) => { zjawa(n, w.x, w.y, 104, 1.1); krag(w, 'ogien', 84); chm('zar', w, 60, 3.4, 3.4 * s); for (const o of najblizsi(w, 230, 3, w)) { chm('zar', o, 50, 3.4, 3.4 * s); podpal(o, 4, 4 * s); } wkolo(w, 90, 12 * s, { pali: 5, zar: 4 * s }); dzw('ogien'); }],
  ['ogien', 'wiatr', 'wiatr', 'Ogniste tornado', 'wciąga i podpala', (w, s, n) => { const v = { x: w.x, y: w.y, r: zR(118), t: 0, d: 1.35, sila: 20 * s, ciag: 1.6, kon: q => { krag(q, 'ogien', 96); for (const o of wZasiegu(q, q.r)) podpal(o, 4, 4 * s); } }; S.wiry.push(v); zjawa(n, w.x, w.y, 116, 1.35, { drga: 5 }); dzw('wiatr'); dzw('ogien'); }],
  ['piorun', 'woda', 'woda', 'Burza', 'chmura sama razi', (w, s, n) => { zjawa(n, w.x, w.y, 116, 3.8, { z: 96, buja: 1, co: .3, krok(q) { const l = wZasiegu(q, 175); q.co = .55; const o = l[floor(random() * l.length)]; if (!o) return; S.smugi.push({ typ: 'iskra', x0: q.x, y0: q.y, z0: 110, x: o.x, y: o.y, z: 20, t: 0, d: .28, gr: 1, n: floor(random() * 3) }); krag(o, 'blysk', 30, { d: .3 }); traf(o, 12 * s, 1); o.porazenie = max(o.porazenie, .2); dzw('piorun'); } }); }, 4.4],
  ['piorun', 'kamien', 'kamien', 'Magnes', 'ściąga wrogów w kupę', (w, s, n) => { zjawa(n, w.x, w.y, 84, 1); krag(w, 'rea', 150, { a: '#ffd84a', b: '#c9ced8', d: .55 }); for (const o of wkolo(w, 185, 13 * s, { ciagnie: 130, razi: .45 })) if (o !== w) iskra(w, o); dzw('piorun'); dzw('kamien'); }],
  ['piorun', 'swiatlo', 'wiatr', 'Grom', 'bije najmocniejszego', (w, s, n) => { const c = najsil() || w; grom(c.x, c.y); zjawa(n, c.x, c.y, 108, .55); traf(c, 48 * s, 1); if (!c.pada) c.porazenie = max(c.porazenie, c.m.boss ? .3 : 1); wkolo(c, 60, 10 * s); }],
  ['natura', 'trucizna', 'woda', 'Bagienne duszki', 'dwa duszki, które trują', (w, s) => { if (S.duszki.length > 5) return; for (const o of [-14, 18]) pomocnik(w, 11 * s, 6.5, 1, ['trucizna', 'trucizna'], o); krag(S.mag, 'rea', 60, { a: '#a6e02a', b: '#4a9cff', d: .5 }); dzw('natura'); }, 5],
  ['natura', 'swiatlo', 'woda', 'Wielkie drzewo', 'leczy i trzyma wrogów', (w, s, n) => { zjawa(n, w.x, w.y - 4, 132, 2.2); krag(w, 'blysk', 120, { d: .6 }); wkolo(w, 130, 12 * s, { pnacza: 1.9 }); lecz(.45); dzw('natura'); dzw('pnacza'); }, 4],
  ['natura', 'ogien', 'ogien', 'Wściekłe pieńki', 'wybuchają przy wrogu', (w, s, n) => { zjawa(n, w.x, w.y, 104, .5, { kon: q => { krag(q, 'ogien', 100); wkolo(q, 100, 27 * s, { pali: 3, zar: 4 * s }); dzw('wybuch'); } }); dzw('ogien'); }],
  ['zimno', 'kamien', 'woda', 'Lodowe kolce', 'rząd kolców', (w, s) => { const k = doW(S.mag, w); for (let i = -1; i < 5; i++) { const x = w.x + cos(k) * i * 44, y = w.y + sin(k) * i * 40; if (stoi(x, y)) S.kolce.push({ x, y, t: -(i + 1) * .06, d: 1.3, sila: 19 * s }); } dzw('zimno'); }],
  ['zimno', 'wiatr', 'woda', 'Zamieć', 'wciąga i zamraża', (w, s, n) => { S.wiry.push({ x: w.x, y: w.y, r: zR(122), t: 0, d: 1.2, sila: 14 * s, ciag: 1.5, kon: q => { krag(q, 'lod', 96); for (const o of wZasiegu(q, q.r)) zamroz(o, 1.7); dzw('zimno'); } }); zjawa(n, w.x, w.y, 110, 1.2, { drga: 5 }); dzw('wiatr'); }],
  ['zimno', 'swiatlo', 'swiatlo', 'Lodowe lustro', 'odbija pociski', (w, s, n) => { const m = S.mag; S.lodL = S.t + 3; zjawa(n, m.x, m.y - 2, 74, 3, { zmag: 1, al: .5 }); for (const q of S.kulki) if (odl(q, m) < 230) { q.t = 9; if (q.kto && zywy(q.kto)) { S.smugi.push({ typ: 'swiatlo', x0: m.x, y0: m.y, z0: 40, x: q.kto.x, y: q.kto.y, z: 24, t: 0, d: .26, szer: 9 }); traf(q.kto, 16 * s, 1); } } krag(m, 'blysk', 90, { d: .4 }); wkolo(m, 105, 9 * s, { mroz: 1 }); dzw('tarcza'); dzw('zimno'); }, 4.6],
  ['woda', 'ogien', 'ogien', 'Wrzątek', 'wielka parząca chmura', (w, s, n) => { zjawa(n, w.x, w.y, 112, 1.6); chm('para', w, 116, 4, 4.4 * s); wkolo(w, 100, 13 * s, { wolno: 1.5 }); dzw('woda'); dzw('ogien'); }],
  ['woda', 'wiatr', 'wiatr', 'Wielka fala', 'zmiata wszystko z drogi', (w, s) => { const m = S.mag; S.fale.push({ x: m.x, y: m.y, kat: doW(m, w), t: 0, d: 1.2, v: 330, sila: 25 * s, byl: [] }); dzw('woda'); dzw('wiatr'); }, 3.8],
  ['woda', 'piorun', 'piorun', 'Bańka pod prądem', 'razi wszystkich obok', (w, s, n) => { zjawa(n, w.x, w.y + 10, 92, .8, { drga: 3 }); for (const o of wkolo(w, 140, 18 * s, { razi: .9 })) if (o !== w) iskra(w, o); krag(w, 'blysk', 90, { d: .4 }); dzw('piorun'); }],
  ['trucizna', 'ogien', 'wiatr', 'Wybuch gazu', 'duży, mocny wybuch', (w, s, n) => { zjawa(n, w.x, w.y + 14, 126, .35, { kon: q => { krag(q, 'ogien', 124); wkolo(q, 120, 31 * s, { pali: 2 }); trzes = max(trzes, 6); dzw('wybuch'); } }); dzw('trucizna'); }],
  ['trucizna', 'natura', 'smierc', 'Zaraza', 'trucizna na wszystkich', (w, s, n) => { zjawa(n, w.x, w.y, 90, 1); krag(w, 'rea', 170, { a: '#a6e02a', b: '#8a5cff', d: .6 }); wkolo(w, 260, 7 * s, { trut: 3.4 * s }); dzw('trucizna'); dzw('klatwa'); }],
  ['trucizna', 'wiatr', 'woda', 'Kwaśny deszcz', 'pada na całą grupę', (w, s, n) => { zjawa(n, w.x, w.y, 124, 2.4, { z: 84, buja: 1 }); for (let i = 0; i < 5; i++) { const a = i / 4 * 2 * PI, r = i ? 62 : 0; S.chmury.push({ typ: 'jad', x: w.x + cos(a) * r, y: w.y + sin(a) * r * .7, r: zR(54), t: -i * .08, d: 3.4, sila: 2.1 * s }); } dzw('trucizna'); dzw('woda'); }, 4],
  ['swiatlo', 'zimno', 'zimno', 'Pryzmat', 'promień dzieli się na pięć', (w, s, n) => { zjawa(n, w.x, w.y, 80, .7); traf(w, 14 * s, 1); for (const o of najblizsi(w, 290, 5, w)) { S.smugi.push({ typ: 'swiatlo', x0: w.x, y0: w.y, z0: 40, x: o.x, y: o.y, z: 22, t: 0, d: .34, szer: 12 }); traf(o, 21 * s, sign(o.x - w.x) || 1); } dzw('swiatlo'); dzw('zimno'); }],
  ['swiatlo', 'natura', 'ogien', 'Upał', 'słup słońca podpala', (w, s, n) => { zjawa(n, w.x, w.y, 96, .9); S.slupy.push({ x: w.x, y: w.y, t: 0, d: 2.2, co: 0, sila: 4.2 * s, pali: 4 * s }); wkolo(w, 110, 8 * s, { pali: 3, zar: 4 * s }); dzw('swiatlo'); dzw('ogien'); }, 4],
  ['swiatlo', 'smierc', 'smierc', 'Zaćmienie', 'wrogowie obrywają podwójnie', (w, s, n) => { zjawa(n, w.x, w.y, 100, 1.1, { z: 60 }); krag(w, 'klatwa', 110); for (const o of wkolo(w, 150, 16 * s)) if (!o.pada) o.klat = max(o.klat || 0, S.t + 2.6); dzw('klatwa'); }, 5],
  ['smierc', 'natura', 'piorun', 'Ożywieniec', 'walczy za ciebie', (w, s, n) => { if (S.duszki.length > 3) return; pomocnik(w, 24 * s, 8, 1.7, ['piorun']); zjawa(n, S.mag.x + (w.x > S.mag.x ? 42 : -42), S.mag.y, 74, .6); krag(S.mag, 'rea', 70, { a: '#58b947', b: '#ffd84a', d: .5 }); dzw('klatwa'); dzw('piorun'); }, 6],
  ['smierc', 'swiatlo', 'swiatlo', 'Anioł Stróż', 'leczy i zatrzyma jeden cios', (w, s, n) => { const m = S.mag; S.aniol = 1; lecz(.3); zjawa(n, m.x, m.y - 2, 128, 1.2, { zmag: 1, al: .85 }); krag(m, 'blysk', 90, { d: .5 }); dzw('dar'); }, 8],
  ['smierc', 'kamien', 'kamien', 'Nagrobki', 'spadają na wrogów', (w, s, n) => { [w, ...najblizsi(w, 240, 2, w)].forEach((o, i) => zjawa(n, o.x, o.y, 88, .95, { t: -i * .12, spada: .3, kon1: q => { kurz(q.x, q.y, 1.6); krag(q, 'slad', 56, { d: 1.4 }); trzes = max(trzes, 5); wkolo(q, 58, 24 * s, { razi: .7 }); dzw('bum'); } })); }],
  ['kamien', 'ogien', 'ogien', 'Meteoryt', 'spada z nieba i podpala', (w, s) => { S.rzuty.push({ mag: 1, typ: 'meteor', x: w.x, y: w.y, t: 0, d: .6, r: 104, sila: 34 * s }); dzw('ogien'); }, 3.8],
  ['kamien', 'wiatr', 'zimno', 'Śnieżna kula', 'toczy się i zamraża', (w, s, n) => { const m = S.mag, k = doW(m, w), byl = new Set(); zjawa(n, m.x + cos(k) * 30, m.y + sin(k) * 24, 52, 1.25, { vx: cos(k) * 330, vy: sin(k) * 300, toczy: 1, krok(q) { q.co = 0; q.w = 52 + 46 * q.t; for (const o of wZasiegu(q, q.w * .5)) if (!byl.has(o)) { byl.add(o); pchnij(o, k, 40); traf(o, 25 * s, sign(cos(k)) || 1); if (!o.pada) zamroz(o, 1.4); } } }); dzw('zimno'); dzw('kamien'); }],
  ['kamien', 'natura', 'trucizna', 'Grzybowy głaz', 'truje i trzyma w miejscu', (w, s, n) => { zjawa(n, w.x, w.y, 96, 1.5); chm('jad', w, 92, 3.8, 2.6 * s); wkolo(w, 100, 13 * s, { pnacza: 1.6 }); kurz(w.x, w.y, 1.6); dzw('kamien'); dzw('trucizna'); }],
  ['wiatr', 'piorun', 'woda', 'Oko cyklonu', 'wciąga z daleka, prąd razi', (w, s, n) => { S.wiry.push({ x: w.x, y: w.y, r: zR(190), t: 0, d: 1.6, sila: 23 * s, ciag: 2 }); zjawa(n, w.x, w.y + 34, 150, 1.6, { plask: 1, krok(q) { q.co = .3; for (const o of najblizsi(q, 190, 2)) { iskra(q, o, 50); traf(o, 5 * s, 1); } dzw('piorun'); } }); dzw('wiatr'); }, 4.2],
  ['wiatr', 'trucizna', 'trucizna', 'Trujący tuman', 'wciąga do trucizny', (w, s, n) => { S.wiry.push({ x: w.x, y: w.y, r: zR(126), t: 0, d: 1.3, sila: 13 * s, ciag: 1.6 }); chm('jad', w, 94, 3.8, 3 * s); zjawa(n, w.x, w.y, 106, 1.3, { drga: 5 }); dzw('wiatr'); dzw('trucizna'); }],
  ['wiatr', 'smierc', 'zimno', 'Upiorny wicher', 'spowalnia i wysysa życie', (w, s, n) => { const l = wkolo(w, 165, 16 * s, { wolno: 4 }); lecz(.1 * min(4, l.length)); zjawa(n, w.x, w.y, 116, 1.1, { z: 14, buja: 1, al: .9 }); krag(w, 'wiatr', 120); dzw('wiatr'); dzw('smierc'); }]
]) { const id = k + '_' + para(a, b); REAKCJE[id] = { id, k, a, b, nazwa, opis, f, co: co || 3.4 }; }

const przepis = (k, l) => k && l.length === 2 && l[0] && l[1] ? REAKCJE[k + '_' + para(l[0], l[1])] || null : null;
const sasiedzi = i => [[0, 1], [0, 2], [1, 2]][i], uklad = () => ({ r: PDR.r.slice(0, PDR.roz), m: PDR.m.slice(0, PDR.ob) });
const reakcjeU = u => u.r.map((k, i) => przepis(k, sasiedzi(i).map(n => u.m[n]))), reR = i => PDR ? reakcjeU(uklad())[i] || null : null; // reakcja różdżki i przy podanym układzie
const doUlozenia = () => { const w = PDR.roz, o = PDR.ob; return o < 2 ? [] : Object.values(REAKCJE).filter(R => [R.k, R.a, R.b].every(q => PDR.runy.includes(q))); }; // na co gracz ma już runy

function odpal(w, b) { // woła to każde trafienie różdżki; reakcja ma własną przerwę dla każdej różdżki
  const R = b.re; if (!R || S.stoj) return; const T_ = S.reT ??= {}; if (T_[b.nr] > S.t) return; T_[b.nr] = S.t + R.co;
  const l = sasiedzi(b.nr).reduce((a, n) => a + poz('m' + n), poz('r' + b.nr)), s = (1 + .45 * PDR.kr) * wartR('ksiezyc', [1.4, 1.6, 1.8], 1) * (1 + .12 * l); R.f(w, s, 're_' + R.id); S.nReakcji = (S.nReakcji || 0) + 1;
  const g_ = S.reB ??= {}; if (!g_[R.id]) { g_[R.id] = 1; nazwaReakcji(R); } // nazwa tylko za pierwszym razem na danej drodze
}
function nazwaReakcji(R) { const e = $('reakcja'); e.innerHTML = `<img src="g/re_${R.id}.webp?v=73" alt=""><b>${R.nazwa}</b>`; e.hidden = false; clearTimeout(nazwaReakcji.c); nazwaReakcji.c = setTimeout(() => { e.hidden = true; }, 1900); }
function krokReakcji(dt) {
  const m = S.mag; if (!S.trwa) return; for (const q of S.trwa) { const p = q.t; q.t += dt; if (q.t < 0) continue; if (q.vx) { q.x += q.vx * dt; q.y += q.vy * dt; if (!stoi(q.x, q.y)) q.t = max(q.t, q.d - .2); } if (q.zmag) { q.x = m.x; q.y = m.y - 2; }
    if (q.kon1 && p < q.spada && q.t >= q.spada) q.kon1(q); if (q.krok && (q.co -= dt) <= 0 && q.t < q.d) q.krok(q); if (q.t >= q.d && q.kon) q.kon(q); } S.trwa = S.trwa.filter(q => q.t < q.d);
}
function rysReakcje(lista) { // obrazek wyskakuje cały, w swoich proporcjach, i gaśnie; nic się nie rozciąga
  for (const q of S.trwa || []) { if (q.t < 0) continue; const i = laz(q.n); if (!i) continue; const we = min(1, q.t / .16), sk = q.spada ? 1 : .55 + .45 * (1 - (1 - we) ** 3) + .07 * sin(we * PI), al = (q.al || 1) * min(1, q.t / .08) * min(1, (q.d - q.t) / min(.3, q.d * .4)), k = q.w / max(i.width, i.height) * sk, w = i.width * k, h = i.height * k, z = (q.z || 0) + (q.spada && q.t < q.spada ? (1 - (q.t / q.spada) ** 2) * 340 : 0) + (q.buja ? 4 * sin(S.t * 3) : 0), dx = q.drga ? q.drga * sin(S.t * 21) : 0;
    if (!q.zmag && !q.plask) rysCien(q.x, q.y, z * .4, w * .3);
    lista.push([q.y + (q.zmag ? 15 : q.plask ? -60 : 8), () => { g.save(); g.globalAlpha = al; g.translate(q.x + dx, q.y - z + (q.zmag || q.toczy ? 6 : 10)); if (q.toczy) { g.translate(0, -h / 2); g.rotate(sign(q.vx) * q.t * 9); g.drawImage(i, -w / 2, -h / 2, w, h); } else g.drawImage(i, -w / 2, -h, w, h); g.restore(); }]); }
}
