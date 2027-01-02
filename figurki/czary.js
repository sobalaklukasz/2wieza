'use strict';
/* Magia i potwory Podróży: znaki i reakcje żywiołów, przyciski ataku i ratunku, kapelusze, zachowania nowych potworów i bossów.
   Ładuje się przed gra.js, a z jej funkcji korzysta dopiero w trakcie gry. */

/* ---------- wspólne ---------- */
function znak(w, k) { if (k === 'piorun') for (const q of S.kaluze) if (!(q.prad > 0) && odl(w, q) < q.r + w.r * .4) { q.prad = .45; for (const o of wZasiegu(q, q.r)) if (o !== w) { o.porazenie = max(o.porazenie, o.m.boss ? .1 : .35); traf(Zr(o, 'piorun'), 12 * TRUD[KR()], sign(o.x - w.x) || 1); } } } // prąd idzie po całej kałuży
function lecz(q) { const m = S.mag; if (m.pada || m.hp >= m.max) return; m.lek = (m.lek || 0) + q * (PDR ? 2 : 1); /* q w małych ciosach, a mały cios to dwa życia */ if (m.lek < 1) return; const n = floor(m.lek); m.lek -= n; m.hp = min(m.max, m.hp + n); iskierki(m, ['#ffb84a', '#ffdf95']); }
function iskierki(f, kol, ile = 6) { for (let i = 0; i < ile; i++) S.okruchy.push({ x: f.x + los(-20, 20), y: f.y, z: los(20, 70), vx: los(-30, 30), vy: los(-10, 10), vz: los(40, 120), o: 0, vo: los(-6, 6), r: los(2, 4), kol: kol[i % kol.length], t: 0 }); }
function pchnij(w, kat, ile) { const s = w.m.boss ? .15 : 1 / w.waga ** .4; w.px = (w.px || 0) + cos(kat) * ile * s; w.py = (w.py || 0) + sin(kat) * ile * s * .8; }
function rani(w, ile) { if (w.pada || w.ukr) return; if (S.nk) ile = Nk.trafiony(w, ile, 0); { const d = oslona(w, ile * (w.klat > S.t ? 2 : 1)); if (w.hp > 0) Liczby.dodaj(w, d); w.hp -= d; } peka(w); if (w.hp <= 0) traf(w, 1, 1); } // cicha rana: jad, żar
const zatruj = (w, ile, t = 5) => { w.trut = max(w.trut || 0, ile); w.trutT = max(w.trutT || 0, t); }; // zatrucie rani jeszcze kilka sekund po trafieniu
const wZasiegu = (c, r) => S.wrogowie.filter(o => zywy(o) && odl(o, c) < r + o.r * .5);

/* ---------- nowe różdżki ---------- */
let nrDuszka = 0; const nowyDuszek = () => 'duszek' + (nrDuszka++ % 4 + 1); // cztery różne duszki na zmianę
function lancuch(b, nr, cel) { // piorun: gałązki prądu biegną od różdżki do wroga i dalej, od jednego do drugiego
  const m = S.mag; let x0 = m.x + CZUB[nr][0], y0 = m.y, z0 = CZUB[nr][1], w = cel, sila = b.sila; const byl = [], ile = b.skoki + rz('skok');
  for (let i = 0; w && i <= ile; i++) {
    S.smugi.push({ typ: 'iskra', x0, y0, z0, x: w.x, y: w.y, z: w.ciern ? 24 : w.z + 24, t: -i * .07, d: .34, n: floor(random() * 3), gr: 1 }); if (w.ciern) { spal(w); return true; }
    byl.push(w); x0 = w.x; y0 = w.y; z0 = w.z + 24; const o = w; o.porazenie = max(o.porazenie, .14); ogluszenie(o, b); traf(Zr(o, 'piorun'), sila, sign(o.x - m.x) || 1); if (PDR) { znak(o, 'piorun'); dodatki(o, b); czystaMagia(o, b); } sila *= .85; w = null; let d = 190; for (const q of S.wrogowie) if (zywy(q) && !byl.includes(q)) { const l = odl(q, o); if (l < d) { d = l; w = q; } }
  } return true;
}
function promienS(b, nr, cel) { // światło: jeden promień przez całą linię
  const m = S.mag, x0 = m.x + CZUB[nr][0], y0 = m.y, k = atan2(cel.y - y0, cel.x - x0), L = b.promien; let dl = L; for (let d = 60; d <= L; d += 20) if (!stoi(x0 + cos(k) * d, y0 + sin(k) * d)) { dl = d; break; }
  S.smugi.push({ typ: 'swiatlo', x0, y0, z0: CZUB[nr][1], x: x0 + cos(k) * dl, y: y0 + sin(k) * dl, z: 20, t: 0, d: max(.16, dl / 950), szer: b.szer }); if (cel.ciern) return spal(cel), true;
  for (const w of S.wrogowie) if (zywy(w)) { const q = (w.x - x0) * cos(k) + (w.y - y0) * sin(k), o = abs((w.x - x0) * sin(k) - (w.y - y0) * cos(k)); if (q > -10 && q < dl + w.r && o < b.szer + w.r * .8) trafMagia(w, b, sign(cos(k)) || 1); } return true;
}
function wiazka(b, nr, cel) { // śmierć: nić między różdżką a wrogiem
  const m = S.mag; if (cel.ciern) return spal(cel), true; const l = [cel]; for (let i = 1; i < b.ileW; i++) { let n = null, d = 150; for (const o of S.wrogowie) if (zywy(o) && !l.includes(o)) { const q = odl(o, cel); if (q < d) { d = q; n = o; } } if (n) l.push(n); }
  l.forEach((w, i) => { const id = nr * 10 + i, s = S.smugi.find(q => q.typ === 'smierc' && q.id === id), o = { typ: 'smierc', id, nr, od: i ? l[0] : null, cel: w, gr: b.gruba, t: 0, d: .45, faza: s ? s.faza : random() * 9 }; if (s) Object.assign(s, o); else S.smugi.push(o); trafMagia(w, b, sign(w.x - m.x) || 1, 1); }); return true;
}
const ogluszenie = (o, b) => { if (!b.razi || o.raCd > S.t) return; o.raCd = S.t + 1.5; o.porazenie = max(o.porazenie, b.razi * (o.m.boss ? .28 : 1)); }; // Mocny grom i Ostre słońce: wróg staje, najwyżej raz na półtorej sekundy
function trafMagia(w, b, kier, cicho) { ogluszenie(w, b); Zr(w, b.k, cicho); if (cicho) { const d = oslona(w, (S.nk ? Nk.trafiony(w, b.sila, kier) : b.sila) * mnoznik(w)); w.hp -= d; Liczby.dodaj(w, d); w.tkn = 1; if (!(w.blCd > S.t)) { w.blysk = .05; w.blCd = S.t + .25; } peka(w); if (w.hp <= 0) traf(w, 1, kier); } else traf(w, b.sila, kier); znak(w, b.k); if (!cicho || random() < .2) dodatki(w, b); czystaMagia(w, b); }
function trafZywiol(z, w) { // to, co nowe żywioły robią przy trafieniu; true = żeton kończy lot
  const b = z.b, m = S.mag;
  if (b.banka && b.re) { w.wolny = 1; traf(Zr(w, 'woda'), b.pryska * .8, 1); return false; }
  if (b.banka) { banka(w, b); if (b.ileB > 1) for (const o of S.wrogowie.filter(o => o !== w && zywy(o) && !(o.banka > 0) && odl(o, w) < 130).sort((p, q) => odl(p, w) - odl(q, w)).slice(0, b.ileB - 1)) { banka(o, b); znak(o, b.k); } }
  if (b.chmura) { dajChmure({ typ: 'jad', x: w.x, y: w.y, r: b.chmura, t: 0, d: b.trwa, sila: b.jad, bron: b, byl: new Set([w]), re: b.re ? 1 : 0 }); dzw('trucizna'); return true; }
  if (b.wir) { S.wiry.push({ x: w.x, y: w.y, r: b.wir, t: 0, d: 1.05, sila: b.bum, ciag: b.ciag, bron: b, re: b.re ? 1 : 0 }); dzw('wiatr'); return true; }
  if (b.toczy) { dzw('kamien'); pchnij(w, z.kat, w.m.stoi ? 62 : 26); z.tT = z.t; if (z.przebija <= 1 && b.kamyki) pokrusz(z, w); }
  return false;
}
function pokrusz(z, w) { // głaz pęka na końcu drogi, a kamyki same szukają wrogów
  const b = z.b, cele = S.wrogowie.filter(o => o !== w && zywy(o) && odl(o, z) < 210).sort((p, q) => odl(p, z) - odl(q, z)); dzw('rozpad', .6); kurz(z.x, z.y, .8);
  for (let i = 0; i < b.kamyki; i++) { const c = cele.length ? cele[i % cele.length] : null, a = c ? atan2(c.y - z.y, c.x - z.x) + (i - (b.kamyki - 1) / 2) * .3 : z.kat + (i - (b.kamyki - 1) / 2) * .7; S.zetony.push({ b: { ...b, dl: 18, kamyki: 0, sila: b.sila * .45 }, x: z.x, y: z.y, z: 14, cel: c, v: 260, kat: a, byl: w ? [w] : [], skoki: 0, przebija: 2, sila: b.sila * .45, t: .25 }); }
}
function banka(w, b) { if (w.banka > 0) { w.banka = .01; return; } if (w.m.boss || w.bCd > S.t) { w.wolny = 1; traf(Zr(w, 'woda'), b.pryska * .8, 1); return; } if (w.pada) return; w.banka = b.banka; w.wolny = 0; w.bankaP = b.pryska; w.bankaB = b; if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.a = 0; } }
function pekaBanka(w) { w.banka = 0; w.z = 0; w.bCd = S.t + 1.6; dzw('galareta'); S.kregi.push({ x: w.x, y: w.y, r: w.bankaR || 40, t: 0, h: w.bankaY || 20, d: .3, typ: 'peka' }); const k = w.bankaP || 10; if (!w.bankaB) for (const o of wZasiegu(w, 54)) if (o !== w) traf(Zr(o, 'woda'), k * .7, sign(o.x - w.x) || 1); traf(Zr(w, 'woda'), k, 1); if (w.bankaB) dodatki(w, w.bankaB); }
function dajChmure(c) { // chmury tego samego rodzaju łączą się w jedną, zamiast nakładać się na siebie
  const s = S.chmury.find(q => q.typ === c.typ && !q.re === !c.re && odl(q, c) < q.r * .75); if (!s) { S.chmury.push(c); return; } s.d = max(s.d, s.t + c.d); s.sila = max(s.sila, c.sila); if (c.bron) { s.bron = c.bron; s.byl ??= new Set(); }
}
const licz = (l, k) => l.reduce((a, q) => a + (q === k), 0);
function dodatkiNowe(w, b, k, n) { const u = b.dodU?.[k] ?? 1; /* poziom miejsca, w którym leży */ // efekty nowych run obok różdżki; n = 1 albo 2, gdy ta sama runa leży po obu stronach
  if (k === 'woda' && !(w.plCd > S.t)) { w.plCd = S.t + .5; S.kregi.push({ x: w.x, y: w.y, r: 40 + 14 * n, t: 0, typ: 'woda' }); for (const o of wZasiegu(w, 52 + 18 * n)) if (o !== w) { rani(Zr(o, 'woda'), 4 * u * n * (b.rytm || 1) * (1 + .5 * KR())); if (n > 1) o.wolny = 1.2; } }
  if (k === 'trucizna') zatruj(w, 3.4 * u * n * (1 + .5 * KR()));
  if (k === 'swiatlo' && random() < .16 * n * u) { traf(Zr(w, 'swiatlo'), b.sila * 1.2, 1); if (!w.pada) w.porazenie = max(w.porazenie, n > 1 ? .5 : .12); S.kregi.push({ x: w.x, y: w.y, r: 26, t: 0, typ: 'blysk', d: .3 }); }
  if (k === 'smierc') lecz(.05 * n * u * (b.rytm || 1));
  if (k === 'kamien') { pchnij(w, atan2(w.y - S.mag.y, w.x - S.mag.x), 17 * n * u); if (n > 1 && !w.m.boss) w.porazenie = max(w.porazenie, .25); }
  if (k === 'wiatr' && !w.m.boss && w.hp < w.max * (.16 * u + .08 * (n - 1))) { S.kregi.push({ x: w.x, y: w.y, r: 34, t: 0, typ: 'wiatr' }); traf(Zr(w, 'wiatr'), (w.hp + 1) * (egz('panc') ? 3.4 : 1), 1); /* pancerz przepuszcza najmniej 30% */ }
}
const czysta = () => PDR && PDR.czysta && PDR.roz > 2 && PDR.r[0] && PDR.r[0] === PDR.r[1] && PDR.r[1] === PDR.r[2] ? PDR.r[0] : null; // trzy takie same różdżki, po podniesieniu czystej magii w Świątyni
function czystaMagia(w, b) { // co kilka trafień żywioł wybucha dookoła celu
  if (!czysta() || S.czM === undefined) { S.czM = 0; if (!czysta()) return; } S.czM += b.wiazka ? .2 : 1; if (S.czM < 5) return; S.czM = 0; const k = czysta();
  S.kregi.push({ x: w.x, y: w.y, r: 100, t: 0, typ: 'rea', a: W[k].kol, b: '#fff6d8', d: .55 }); dzw('wybuch'); for (const o of wZasiegu(w, 100)) { if (k === 'zimno') zamroz(o, 1); if (k === 'ogien') podpal(o, 3, 4 * (1 + .3 * KR())); traf(o, 30 * (1 + .25 * KR()), sign(o.x - w.x) || 1); if (o !== w) dodatki(o, b); }
}

/* ---------- kapelusze: każdy ma plus i minus ---------- */
const KAP = {
  '':       { nazwa: 'Kapelusz ucznia', plus: 'zwykły, wygodny', minus: '' },
  ogien:    { nazwa: 'Kapelusz ognia', plus: 'czary +25%', minus: 'życie −3', sila: 1.25, hp: -3 },
  piorun:   { nazwa: 'Kapelusz burzy', plus: 'czary 20% szybsze', minus: 'zasięg −18%', tempo: .8, zasieg: .82 },
  natura:   { nazwa: 'Kapelusz natury', plus: 'co 11 s wraca życie', minus: 'czary −12%', regen: 11, sila: .88 },
  woda:     { nazwa: 'Kapelusz fal', plus: 'mag biega 22% szybciej', minus: 'czary −10%', krok: 1.22, sila: .9 },
  trucizna: { nazwa: 'Kapelusz jadu', plus: 'zasięg +30%', minus: 'czary 12% wolniejsze', zasieg: 1.3, tempo: 1.12 },
  zimno:    { nazwa: 'Kapelusz lodu', plus: 'mróz dookoła maga', minus: 'mag biega 10% wolniej', mroz: 110, krok: .9 },
  kamien:   { nazwa: 'Kapelusz skały', plus: 'pierwszy cios nie boli', minus: 'mag biega 10% wolniej', blok: 1, krok: .9 },
  swiatlo:  { nazwa: 'Kapelusz światła', plus: 'co 8. czar bije potrójnie', minus: 'życie −2', kryt: .12, hp: -2 },
  smierc:   { nazwa: 'Kapelusz kości', plus: 'zabici leczą', minus: 'walka nie leczy', krew: .25, bezLecz: 1 },
  wiatr:    { nazwa: 'Kapelusz wichru', plus: 'monety same lecą', minus: 'przyciski wracają 25% wolniej', magnes: 1, cd: 1.25 }
};
const kap = () => PDR && KAP[PDR.kap] || KAP[''];

/* ---------- przyciski: ta sama runa w ataku i w ratunku robi co innego ---------- */
const OPISP = { // [atak, ratunek]
  ogien: ['spada meteor', 'ogień odrzuca wrogów'], piorun: ['grom w najsilniejszego', 'prąd broni maga'], natura: ['przychodzi wielki duch', 'wyrasta leczący kwiat'], zimno: ['lodowe kolce', 'zamraża wszystkich obok'], woda: ['fala zmiata wrogów', 'bańka chroni przez chwilę'],
  trucizna: ['trujący deszcz', 'dym myli wrogów'], swiatlo: ['wędrujący słup światła', 'błysk oślepia wrogów'], smierc: ['klątwa podwaja ciosy', 'wysysa życie z wrogów'], kamien: ['trzęsienie ziemi', 'kamienna skóra'], wiatr: ['wielka trąba powietrzna', 'skok z wiatrem']
};
const mocP = k => (1 + .55 * KR()) * (1 + .25 * pozP(k)) * (1 + rz('sila') / 100) * (kap().sila || 1);
function grupa() { // środek największej grupy potworów
  let n = null, q = -1; for (const w of S.wrogowie) if (zywy(w) && odl(w, S.mag) < 420) { const o = S.wrogowie.reduce((a, e) => a + (zywy(e) && odl(e, w) < 110 ? 1 : 0), 0) + (w.m.boss ? 1.5 : 0) - odl(w, S.mag) / 900; if (o > q) { q = o; n = w; } } return n;
}
const najsil = () => S.wrogowie.filter(w => zywy(w) && odl(w, S.mag) < 460).sort((a, b) => zaTarcza(a) - zaTarcza(b) || b.hp - a.hp)[0];
const ATAK = {
  ogien(m, c, s) { S.rzuty.push({ mag: 1, typ: 'meteor', x: c.x, y: c.y, t: 0, d: .75, r: 112, sila: 58 * s }); dzw('ogien'); },
  piorun(m, c, s) { const w = najsil() || c; grom(w.x, w.y); traf(w, 78 * s, 1); w.porazenie = w.m.boss ? .3 : 1; znak(w, 'piorun'); for (const o of wZasiegu(w, 170).filter(o => o !== w).slice(0, 4)) { S.smugi.push({ typ: 'iskra', x0: w.x, y0: w.y, z0: 24, x: o.x, y: o.y, z: 24, t: 0, d: .25 }); o.porazenie = .5; traf(o, 30 * s, 1); } },
  natura(m, c, s) { const x = m.x + (c.x > m.x ? 40 : -40); S.duszki.push(fig(nowyDuszek(), wolno(x, m.y, 14) ? x : m.x, m.y, { b: { k: 'natura', sila: 26 * s, zyje: 7, dod: [], wielki: 1 }, zyje: 7, czeka: .1, t: .05, waga: 1.6, sk: 1.8 })); dzw('natura'); },
  zimno(m, c, s) { const k = atan2(c.y - m.y, c.x - m.x); for (const o of [-.26, 0, .26]) for (let i = 1; i <= 5; i++) { const x = m.x + cos(k + o) * (30 + i * 46), y = m.y + sin(k + o) * (30 + i * 46) * .92; if (stoi(x, y)) S.kolce.push({ x, y, t: -i * .06, d: 1.2, sila: 22 * s }); } dzw('zimno'); },
  woda(m, c, s) { const k = atan2(c.y - m.y, c.x - m.x); S.fale.push({ x: m.x, y: m.y, kat: k, t: 0, d: 1.15, v: 330, sila: 26 * s, byl: [] }); dzw('woda'); },
  trucizna(m, c, s) { for (let i = 0; i < 6; i++) { const a = i / 5 * 2 * PI, r = i ? 78 : 0; S.chmury.push({ typ: 'jad', x: c.x + cos(a) * r, y: c.y + sin(a) * r * .7, r: 62, t: -i * .08, d: 4.6, sila: 4.6 * s }); } dzw('trucizna'); },
  swiatlo(m, c, s) { S.slupy.push({ x: c.x, y: c.y, t: 0, d: 3.4, co: 0, sila: 9 * s }); dzw('swiatlo'); },
  smierc(m, c, s) { const w = najsil() || c; w.klat = S.t + 9; dzw('klatwa'); traf(w, 14 * s, 1); S.kregi.push({ x: w.x, y: w.y, r: 60, t: 0, typ: 'klatwa' }); },
  kamien(m, c, s) { wstrzas(11); dzw('bum'); S.kregi.push({ x: m.x, y: m.y, r: 190, t: 0, typ: 'slad', d: 2 }); for (const w of wZasiegu(m, 330)) { w.porazenie = w.m.boss ? .5 : 2; if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = w.a = 0; } traf(w, 24 * s, sign(w.x - m.x) || 1); } },
  wiatr(m, c, s) { S.wiry.push({ x: c.x, y: c.y, r: 175, t: 0, d: 1.9, sila: 44 * s, ciag: 2, zre: 1 }); dzw('wiatr'); }
};
const RATUNEK = {
  ogien(m, s) { S.kregi.push({ x: m.x, y: m.y, r: 160, t: 0, typ: 'ogien' }); dzw('wybuch'); for (const w of wZasiegu(m, 200)) { pchnij(w, atan2(w.y - m.y, w.x - m.x), 110); podpal(w, 3, 4 * s); traf(w, 14 * s, sign(w.x - m.x) || 1); } },
  piorun(m) { S.aura = { t: 4.5, co: 0 }; dzw('piorun'); },
  natura(m) { S.kwiat = { x: m.x, y: m.y + 2, t: 0, d: 5.4, n: 0 }; dzw('natura'); },
  zimno(m, s) { S.kregi.push({ x: m.x, y: m.y, r: 132, t: 0, typ: 'lod' }); dzw('ratunek'); for (const w of wZasiegu(m, 160)) { pchnij(w, atan2(w.y - m.y, w.x - m.x), 26); zamroz(w, 2.6); traf(w, 6 * s, 1); } },
  woda(m) { S.oslona = { typ: 'woda', t: 3.4 }; dzw('woda'); },
  trucizna(m) { S.chmury.push({ typ: 'dym', x: m.x, y: m.y, r: 140, t: 0, d: 3.6, sila: 0 }); dzw('trucizna'); },
  swiatlo(m) { S.kregi.push({ x: m.x, y: m.y, r: 240, t: 0, typ: 'blysk', d: .6 }); dzw('swiatlo'); for (const w of wZasiegu(m, 270)) w.porazenie = w.m.boss ? .9 : 2.4; },
  smierc(m, s) { const l = wZasiegu(m, 190); l.forEach((w, i) => { S.smugi.push({ typ: 'smierc', id: 900 + i, nr: 0, cel: w, t: 0, d: .5, faza: i }); rani(Zr(w, 'smierc'), 16 * s); }); if (l.length) { lecz(1); if (l.length > 3) lecz(1); } dzw('smierc'); },
  kamien(m) { S.oslona = { typ: 'kamien', t: 2.8 }; dzw('bum'); trzes = 4; },
  wiatr(m) { let k = hypot(ster.x, ster.y) > .1 ? atan2(ster.y, ster.x) : null; if (k === null) { const w = S.wrogowie.filter(zywy).sort((a, b) => odl(a, m) - odl(b, m))[0]; k = w ? atan2(m.y - w.y, m.x - w.x) : -PI / 2; } S.kregi.push({ x: m.x, y: m.y, r: 46, t: 0, typ: 'wiatr' }); szuk: for (const d of [210, 180, 150, 115, 80]) for (const o of [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6]) { const x = m.x + cos(k + o) * d, y = m.y + sin(k + o) * d * .85; if (wolno(x, y) && S.mapa[S.nr].zbior.has(poleNa(x, y))) { m.x = x; m.y = y; break szuk; } } S.kregi.push({ x: m.x, y: m.y, r: 46, t: 0, typ: 'wiatr' }); dzw('wiatr'); }
};
function czar(n) { // n: 0 = atak, 1 = ratunek
  const m = S && S.mag; if (!PDR || tryb !== 'gra' || !m || m.pada || pauza || S.stoj) return; const k = PDR.p[n]; if (!k || n >= PDR.guz || S.cd[n] > 0) return; const c = n ? null : grupa(), br = !S.wrogowie.some(w => zywy(w) && !w.kukla) && S.mapa.find(p => p.bSk && p.bSk.zamk && kluczSk(p) === k && p.stan !== 'czeka' && odl({ x: p.bSk.x, y: p.bSk.sy }, m) < 260); if (br) spal({ x: br.bSk.x, y: br.bSk.sy, ciern: br }); if (!n && !c && !br) return;
  S.cd[n] = S.cdm[n] = (n ? 15 : 11) * (1 - min(65, rz('guz')) / 100) * (kap().cd || 1); PDR.uzyte |= 1 << n; m.ts = 0; m.ks = c ? sign(c.x - m.x) || 1 : 1; bujnij(m, 8); trzes = max(trzes, 3);
  if (n) { m.nietyk = max(m.nietyk, .9); S.kulki = S.kulki.filter(q => odl(q, m) > 150); RATUNEK[k](m, mocP(k)); } else if (c) ATAK[k](m, c, mocP(k)); const b = $(n ? 'ratunek' : 'atak'); b.classList.add('wcisk'); setTimeout(() => b.classList.remove('wcisk'), 140);
}
function grom(x, y) { S.smugi.push({ typ: 'grom', x, y, x0: x, y0: y, t: 0, d: .42 }); S.kregi.push({ x, y, r: 60, t: 0, typ: 'blysk', d: .35 }); trzes = max(trzes, 7); dzw('piorun'); dzw('bum'); }

/* ---------- co chroni potwora i maga ---------- */
const mnoznik = w => naWroga(w) * (w.nael > 0 ? w.naM || 1.35 : 1) * (w.klat > S.t ? 2 : 1) * (PDR && PDR.egz && PDR.egz.p === 'lunetta' && odl(w, S.mag) < 150 ? 1 / 3 : 1); // Lunetta z bliska bije 3 razy słabiej
function oslona(w, ile) { // ile obrażeń naprawdę dochodzi
  if (w.skor > 0) return ile * .25; if (w.kam > 0) return ile * .12; if (w.straz || w.skorupa > 0) { if (!(w.taCd > S.t)) { w.taCd = S.t + .45; dzw('tarcza'); } if (w.straz) return ile * .06; w.skorupa -= ile; if (w.skorupa <= 0) { w.skorupa = 0; dzw('rozpad'); wstrzas(5); iskierki(w, ['#bfe9ff', '#6fb7e8', '#ffffff'], 24); } return 0; }
  if (w.tar > 0 && ile > 0) { w.tar -= min(1, ile / 5); w.blysk = .08; dzw('tarcza'); if (w.tar <= 0) { w.tar = 0; w.st = max(w.st || 0, 1); dzw('rozpad'); for (let i = 0; i < 12; i++) S.okruchy.push({ x: w.x + los(-18, 18), y: w.y + 4, z: los(18, 46), vx: los(-90, 90), vy: los(-20, 40), vz: los(40, 160), o: los(0, 6), vo: los(-9, 9), r: los(3, 6), kol: '#e0b85a', t: 0 }); } return 0; }
  if (egz('panc') && !w.m.boss) { const p = 12 * (1 + .22 * min(6, PDR.egz.f)); return max(ile * .3, ile - p); } return ile; // biom Pancerze: słabe trafienia prawie nie ranią
}
function magChroniony(zKulki) { // true = cios nie dochodzi
  const m = S.mag; if (S.oslona && S.oslona.t > 0 || zKulki && S.lodL > S.t) { dzw('tarcza'); return true; }
  const ku = zKulki ? rz('kule') : 0; if (ku && (S.lustro = (S.lustro || 0) + ku) >= 100) { S.lustro -= 100; dzw('tarcza'); S.kregi.push({ x: m.x, y: m.y, r: 30, t: 0, typ: 'blysk', d: .3 }); m.nietyk = .3; return true; }
  if (kap().blok && S.blok !== S.nr) { S.blok = S.nr; m.nietyk = .8; dzw('tarcza'); iskierki(m, ['#b98a4a', '#8d7a5c'], 14); return true; }
  const bl = rz('blok'); if (bl) { if (S.blokP !== S.nr) { S.blokP = S.nr; S.blokN = 0; } if (S.blokN < bl) { S.blokN++; m.nietyk = .8; dzw('tarcza'); iskierki(m, ['#ffd84a', '#c98f2e'], 14); return true; } }
  if (random() * 100 < min(65, rz('unik'))) { m.nietyk = .8; iskierki(m, ['#efe6c8']); return true; } return false;
}
function poSmierci(w, kier) {
  const moj = !Duo.cudzy; if (moj) wskrzes(w); if (PDR.egz) Egz.zabity(w); // moj: pokonał go mag z tego telefonu
  if (w.k === 'szkielet' && !w.wst && !Duo.gosc) { wrog('szkielet', w.x, w.y, 2.6, 1); const g = S.wrogowie[S.wrogowie.length - 1]; g.wst = 1; g.hp = g.max *= .55; g.zGruzu = kier > 0 ? 1 : -1; g.zKosci = 1; }
  if (moj && kap().krew && !w.m.boss) lecz(kap().krew);
  if (moj && w.klat > S.t) { const n = najsil(); if (n) n.klat = max(n.klat || 0, w.klat); }
  const wy = moj && rz('wyb'), kr = moj && rz('krew'); if (kr && (S.krewN = (S.krewN || 0) + 1) % kr === 0) lecz(1); if (wy) { krag(w, 'ogien', 69 * naCel(w), { re: 1 }); dzw('wybuch'); for (const o of wZasiegu(w, 129).filter(o => o !== w)) rani(Zr(o, 'ogien'), max(20, w.m.boss ? 0 : w.m.hp * trud(S.od + S.nr) * .2) * wy); }
  if (w.m.boss && !S.wrogowie.some(o => o !== w && o.m.boss && !o.pada)) { if (!Duo.gosc) for (const o of S.wrogowie) if (o !== w && !o.pada) { if (o.t < 0) { nieSpadnie(o); continue; } o.nowy = 0; o.straz = 0; o.ukr = 0; o.wst = 1; traf(o, 1e5, 1); } S.kulki = []; S.rzuty = []; S.kregi = S.kregi.filter(k => k.typ !== 'uwaga' && k.typ !== 'pas'); }
}

/* ---------- stany potwora wspólne dla wszystkich; true = potwór nie może teraz nic zrobić ---------- */
function stany(w, dt) {
  if (w.px || w.py) { const v = min(1, dt * 9), x = w.px * v, y = w.py * v; if (!w.skacze) { if ((!w.m.stoi || hypot(w.x + x - w.x0, w.y + y - w.y0) < (w.kukla ? 44 : 78)) && (w.kukla || wolno(w.x + x, w.y + y))) { w.x += x; w.y += y; } else w.px = w.py = 0; } w.px -= x; w.py -= y; if (abs(w.px) + abs(w.py) < 1) w.px = w.py = 0; }
  if (w.trut > 0) { if ((w.trutT -= dt) <= 0) w.trut = 0; w.trT = (w.trT || 0) + dt; if (w.trT > .5) { w.trT = 0; rani(Zr(w, 'trucizna', 1), w.trut * .5); if (w.pada) return true; } } // trucizna działa też wtedy, gdy wroga trzyma jakieś combo
  if (stanR(w, dt)) return true;
  if (w.banka > 0 && !Duo.cudzaBanka(w, dt)) { w.banka -= dt; w.z += (16 + 3 * sin(S.t * 5) - w.z) * min(1, dt * 8); if (w.banka <= 0) pekaBanka(w); return true; }
  if (w.banka > 0) return true; if (Moce.tancza(w)) return true; if ((S.stopDo > S.t + (w.m.boss ? S.stopV / 2 : 0) || Duo.stoi(w)) && !w.kukla && !w.skacze) return true; const mr = max(kap().mroz || 0, rz('mroz')); if (mr && odl(w, S.mag) < mr) w.wolny = max(w.wolny, .3);
  for (const c of S.chmury) if (c.typ === 'dym' && c.t > 0 && odl(w, c) < c.r) { w.wDymie = S.t + .3; } if (w.wDymie > S.t && !w.skacze) { w.a = 5 * sin(S.t * 7 + w.waga * 40); return true; }
  return false;
}

/* ---------- krok magii ---------- */
function krokCzarow(dt, p) {
  krokReakcji(dt); krokEfektow(dt, S.mapa[S.nr]); Srodek.krok(dt);
  const m = S.mag; for (const q of S.kaluze) if (q.prad > 0) q.prad -= dt;
  S.lepi = 1; for (const q of S.sieci) { const p = q.t; q.t += dt; if (p < 0 && q.t >= 0) dzw('galareta', .7); if (q.t < 0 || q.d - q.t < .3) continue; if (!S.wrogowie.some(zywy)) q.d = min(q.d, q.t + .4); if (hypot(m.x - q.x, (m.y - q.y) * FL) < q.r + 8) { S.lepi = .45; if ((q.st += dt) > 1.1) q.d = q.t + .29; } } S.sieci = S.sieci.filter(q => q.t < q.d); // po chwili szarpania sieć się rwie
  zegarAreny(dt, p); for (const z of S.zegary) { z.t += dt; if (z.w.at !== z.a || z.w.pada) z.kon += dt; } S.zegary = S.zegary.filter(z => z.kon < .4);
  for (const n of [0, 1]) S.cd[n] = max(0, S.cd[n] - dt * (S.wrogowie.length || p.stan === 'walka' && !p.ognisko ? 1 : 2.5));
  if (kap().regen && !m.pada && S.wrogowie.some(w => zywy(w) && !w.kukla)) { S.regen = (S.regen || 0) + dt; if (S.regen > kap().regen) { S.regen = 0; lecz(1); } }
  if (kap().magnes || rz('magnes')) for (const q of S.monety) if (q.t > .7) { const k = atan2(m.y - q.y, m.x - q.x), v = min(odl(q, m), 260 * dt); q.x += cos(k) * v; q.y += sin(k) * v; }
  for (const c of S.chmury) { c.t += dt; if (c.t < 0) continue; if (c.typ === 'jad' && c.bron && !c.bron.srod && !c.re && c.t > .2) { const e = bliski(c, 200); if (e) idzDo(c, e, 60, dt); } /* chmura z różdżki powoli płynie za najbliższym wrogiem */ if ((c.co = (c.co ?? .1) - dt) > 0) continue; c.co = c.typ === 'jad' ? .5 : .4; if (c.typ === 'dym') { S.kulki = S.kulki.filter(q => odl(q, c) > c.r); continue; } for (const w of wZasiegu(c, c.r * .92)) { if (c.typ === 'para') w.wolny = max(w.wolny, .8); if (c.typ === 'zar') { w.pali = max(w.pali, 1.2); w.zar = max(w.zar || 0, 3); } /* sama chmura rani tylko tych, którzy w niej stoją; zatruwa dopiero runa trucizny przy różdżce, i to dopóki wróg nie wyjdzie */ if (c.typ === 'jad' && c.bron?.dod?.includes('trucizna') && c.byl.has(w)) dodatkiNowe(w, c.bron, 'trucizna', licz(c.bron.dod, 'trucizna')); if (c.bron && !c.bron.srod && !c.byl.has(w)) { c.byl.add(w); dodatki(w, c.bron); } rani(Zr(w, 'trucizna', 1), c.sila * .5 * 2.4 * Srodek.naB(w, c.bron)); } } S.chmury = S.chmury.filter(c => c.t < c.d);
  for (const v of S.wiry) { v.t += dt; if (v.bron && v.bron.srod) Srodek.wir(v, dt); for (const w of wZasiegu(v, v.r)) { if (w.m.boss || w.straz || w.kukla) continue; const o = odl(w, v), k = atan2(v.y - w.y, v.x - w.x), s = min(o, (90 + 90 * (v.ciag || 1)) * dt); if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = w.a = 0; } if (o > 10 && wolno(w.x + cos(k) * s, w.y + sin(k) * s)) { w.x += cos(k) * s; w.y += sin(k) * s; } w.porazenie = max(w.porazenie, .06); } if (v.zre) S.kulki = S.kulki.filter(q => odl(q, v) > v.r);
    if (v.t >= v.d) { if (!v.re) { S.kregi.push({ x: v.x, y: v.y, r: v.r * .8, t: 0, typ: 'wiatr' }); dzw('wybuch'); trzes = max(trzes, v.zre ? 9 : 4); } for (const w of wZasiegu(v, v.r * .8)) { if (v.zre && !w.m.boss && !w.zl && w.hp < w.max * (v.prog || .5)) traf(Zr(w, 'wiatr'), w.hp + 1, 1); else if (v.bron && v.bron.srod) Srodek.traf(w, v.sila, v.bron, sign(w.x - v.x) || 1); else traf(Zr(w, 'wiatr'), v.sila, sign(w.x - v.x) || 1); if (v.bron && !v.bron.srod) dodatki(w, v.bron); } if (v.kon) v.kon(v); } } S.wiry = S.wiry.filter(v => v.t < v.d);
  for (const s of S.smugi) s.t += dt; S.smugi = S.smugi.filter(s => s.t < s.d && !(s.cel && s.cel.pada && s.t > .1 && s.typ !== 'smierc')); // promień śmierci po ostatnim ciosie sam zwija się do różdżki
  for (const r of S.rzuty) { r.t += dt; if (S.nk) Nk.rzut(r, dt); if (r.t < r.d) continue; r.nie = 1; if (r.typ === 'grob') { if (r.kto.pada) continue; zjawa('re_smierc_kamien_kamien', r.x, r.y + 8, 60, .7, { gora: 1, kol: '#8a8a86', nr: 0, rs: 1 }); dzw('stuk', 1.1); kurz(r.x, r.y, 1.4); trzes = max(trzes, 2); S.kregi.push({ x: r.x, y: r.y, r: r.r, t: 0, typ: 'slad', d: 1.2 }); trafPole({ x: r.x, y: r.y, r: r.r + 8 }, r.kto); continue; } if (r.mag) { S.kregi.push({ x: r.x, y: r.y, r: r.r, t: 0, typ: 'ogien' }, { x: r.x, y: r.y, r: r.r * .8, t: 0, typ: 'slad', d: 2 }); dzw('wybuch'); dzw('bum'); wstrzas(9); for (const w of wZasiegu(r, r.r)) { podpal(w, 3, r.pali || 4 * mocP('ogien')); if (r.bron) Srodek.traf(w, r.sila, r.bron, sign(w.x - r.x) || 1); else traf(Zr(w, 'ogien'), r.sila, sign(w.x - r.x) || 1); znak(w, 'ogien'); } }
    else { dzw('bum'); kurz(r.x, r.y, 2); trzes = max(trzes, 4); S.kregi.push({ x: r.x, y: r.y, r: r.r * .8, t: 0, typ: 'slad', d: 1.4 }); S.bije = r.kto; if (hypot(r.x - m.x, (r.y - m.y) * FL) < r.r + 14) boli(sign(r.x - m.x) || 1, 0, 1); for (let i = 0; i < 8; i++) S.okruchy.push({ x: r.x, y: r.y, z: 8, vx: los(-90, 90), vy: los(-30, 40), vz: los(40, 150), o: 0, vo: los(-9, 9), r: los(3, 6), kol: r.kol || '#8d8a92', t: 0 }); if (r.po) r.po(r); /* nowe krainy: co się dzieje w miejscu upadku */ } } S.rzuty = S.rzuty.filter(r => !r.nie);
  for (const k of S.kolce) { const q = k.t; k.t += dt; if (q < 0 && k.t >= 0) { if (!k.re) kurz(k.x, k.y, .8); for (const w of wZasiegu(k, 30)) if (!(w.kolCd > S.t)) { w.kolCd = S.t + .4; if (k.bron) Srodek.traf(w, k.sila, k.bron, sign(w.x - m.x) || 1); else traf(Zr(w, 'zimno'), k.sila, sign(w.x - m.x) || 1); if (k.re) mrozR(w, 1.4); else if (!w.pada) zamroz(w, 1.4); znak(w, 'zimno'); } } } S.kolce = S.kolce.filter(k => k.t < k.d);
  for (const f of S.fale) { f.t += dt; f.x += cos(f.kat) * f.v * dt; f.y += sin(f.kat) * f.v * .9 * dt; for (const w of wZasiegu(f, f.re ? 62 : 74)) { if (!w.m.boss && wolno(w.x + cos(f.kat) * f.v * dt, w.y + sin(f.kat) * f.v * .9 * dt)) { w.x += cos(f.kat) * f.v * dt * .9; w.y += sin(f.kat) * f.v * .8 * dt; } w.porazenie = max(w.porazenie, .3); if (!f.byl.includes(w)) { f.byl.push(w); if (f.bron) Srodek.traf(w, f.sila, f.bron, sign(cos(f.kat)) || 1); else traf(Zr(w, 'woda'), f.sila, sign(cos(f.kat)) || 1); znak(w, 'woda'); } } S.kulki = S.kulki.filter(q => odl(q, f) > 70); } S.fale = S.fale.filter(f => f.t < f.d);
  for (const s of S.slupy) { s.t += dt; let c = null, d = 500; if (s.bron) Srodek.slup(s, dt); else for (const w of S.wrogowie) if (zywy(w)) { const o = odl(w, s); if (o < d) { d = o; c = w; } } if (c && d > 6) { const k = atan2(c.y - s.y, c.x - s.x), v = min(d, 210 * dt); s.x += cos(k) * v; s.y += sin(k) * v; } if ((s.co -= dt) <= 0) { s.co = .17; for (const w of wZasiegu(s, 42)) { w.widoczny = S.t + 4; if (s.bron) Srodek.traf(w, s.sila, s.bron); else traf(Zr(w, 'ogien'), s.sila, 1); if (s.pali) podpal(w, 2, s.pali); } } } S.slupy = S.slupy.filter(s => s.t < s.d);
  if (S.oslona && (S.oslona.t -= dt) <= 0) S.oslona = null; if (S.oslona) { for (const w of wZasiegu(m, S.oslona.typ === 'kamien' ? 62 : 48)) if (!w.skacze?.duzy) pchnij(w, atan2(w.y - m.y, w.x - m.x), 9); }
  if (S.aura) { S.aura.t -= dt; if ((S.aura.co -= dt) <= 0) { const l = wZasiegu(m, 130).sort((a, b) => odl(a, m) - odl(b, m)).slice(0, 2); S.aura.co = l.length ? .34 : .08; for (const w of l) { S.smugi.push({ typ: 'iskra', x0: m.x, y0: m.y, z0: 40, x: w.x, y: w.y, z: 20, t: 0, d: .18 }); pchnij(w, atan2(w.y - m.y, w.x - m.x), 22); w.porazenie = max(w.porazenie, .3); traf(Zr(w, 'piorun'), 9 * mocP('piorun'), 1); znak(w, 'piorun'); dzw('piorun'); } } if (S.aura.t <= 0) S.aura = null; }
  if (S.kwiat) { const k = S.kwiat; k.t += dt; if (k.t > (k.n + 1) * 1.25 && odl(k, m) < 120) { k.n++; if (k.n <= 4) lecz(1); S.kregi.push({ x: k.x, y: k.y, r: 60, t: 0, typ: 'blysk', d: .4 }); } if (k.t > k.d) S.kwiat = null; }
}

/* ---------- potwory z dalszych krain ---------- */
function kulkiKolo(w, ile, v, o = random()) { for (let j = 0; j < ile; j++) kulka(w, (j + o) / ile * 2 * PI, v); dzw('kulka'); }
function rzuc(w, x, y, r, d, op = 0) { S.rzuty.push({ kto: S.bije, typ: 'glaz', x0: w ? w.x : x, y0: w ? w.y : y - 1, z0: w ? 80 : 420, z: w ? 0 : 1, x, y, t: -op, d, r }); S.kregi.push({ x, y, r, t: -op, typ: 'uwaga', d: d + op }); }
const zachowaj = { // zwraca true, gdy zwykły ruch ma się teraz nie wykonać
  slimak(w, dt, wol, d, kat) { // co kilka sekund (i zawsze, gdy pęknie) chowa się w skorupie i toczy szybko przez arenę, a potem jeszcze raz; blady pas pokazuje, dokąd (v303, autor: „bardzo słaby, a ma tak mocny indykator chodzenia”)
    w.skCd = (w.skCd ?? los(1, 2)) - dt * wol;
    if (!(w.skor > 0)) { if (!((w.st || 0) > (w.stS || 0)) && !(w.skCd <= 0 && d < 330)) return false; w.stS = w.st || 0; w.skN = 2; w.skK = undefined; }
    if (w.skK === undefined) { // wybiera drogę: kawałek za maga, ale nie przez mur i nie poza arenę
      if (!(w.skN > 0)) { w.skor = 0; w.a = 0; w.ruch = null; w.skCd = los(2.4, 3.6); w.czeka = .5; return true; }
      let naj = 0, K = kat; for (const o of [0, .35, -.35, .8, -.8, 1.5, -1.5, PI]) { const max_ = min(330, max(170, d + 90)); let L = 0; while (L < max_ && wolno(w.x + cos(kat + o) * (L + 15), w.y + sin(kat + o) * (L + 15))) L += 15; if (L > naj) { naj = L; K = kat + o; } if (L >= 120) break; }
      if (naj < 45) { w.skN = 0; w.skor = .01; return true; }
      const cz = w.skTmp = w.skN === 2 ? .6 : .45, x = w.x, y = w.y; w.skor = 3; w.skK = K; w.skX = x + cos(K) * naj; w.skY = y + sin(K) * naj; S.kregi.push({ typ: 'pas', lek: .4, kto: w, x, y, kat: K, dl: naj + 10, szer: 20, t: 0, d: cz, za: () => w.skK === K && !w.pada ? cz - w.skTmp : 99 }); dzw('stuk', 1.4);
    }
    if ((w.skTmp -= dt) > 0) { w.a = 3 * sin(S.t * 60); return true; } // drży w skorupie
    const L = hypot(w.skX - w.x, w.skY - w.y); w.skK = undefined; w.a = 0; w.skN--; w.ruch = 'toczy'; dzw('zryw'); skocz(w, w.skX, w.skY, max(.2, L / 470), 0); return true;
  },
  utopiec(w, dt, wol, d, kat) { // pod nogami otwiera się błoto, topielec powoli w nim tonie, płynie pod ziemią i wynurza się pod magiem; pierścień ostrzega
    const m = S.mag, n = w.nur ??= { f: 'gora', t: los(1.2, 2.2) }, R = FIG.utopiec[2] * skala(w) * 1.55; n.t -= dt * wol;
    if (n.f === 'gora') { w.wyn = min(1, (w.wyn ?? 1) + dt * 3.4); if (w.wyn >= 1 && n.b && n.t > .5) n.b = zamknijB(n.b); if (n.t < 1.1 && !n.rzut && d < 300) { n.rzut = 1; kulka(w, kat, 120); dzw('kulka'); bujnij(w, 10); } if (n.t < .28 && !n.b) { n.b = bagno(w, R); bujnij(w, 7); } if (n.t <= 0) { n.b ||= bagno(w, R); n.f = 'tonie'; n.t = .8; n.pl = 0; dzw('galareta', .8); } }
    else if (n.f === 'tonie') { const f = min(1, 1 - n.t / .8); w.wyn = max(0, 1 - f ** 1.5); if (f > n.pl) { n.pl += .3; blotko(w.x, w.y, 5, .7); if (n.pl > .4) bujnij(w, 5 * (n.pl > .7 ? -1 : 1)); } if (n.t <= 0) { n.f = 'pod'; n.t = 2.4; n.min = .8; w.ukr = 1; w.wyn = 0; n.b = zamknijB(n.b); blotko(w.x, w.y, 8, 1); dzw('galareta', 1.2); } }
    else if (n.f === 'pod') { n.min -= dt; if (S.t - (w.pyl || 0) > .12) { w.pyl = S.t; S.kregi.unshift({ typ: 'bagno', x: w.x + los(-4, 4), y: w.y + los(-3, 3), r: R * .42, t: 0, d: .62 }); if (random() < .4) blotko(w.x, w.y, 1, .5); } const v = 165 * dt; for (const o of [0, .7, -.7, 1.4, -1.4]) { const x = w.x + cos(kat + o) * v, y = w.y + sin(kat + o) * v * .85; if (wolno(x, y)) { w.x = x; w.y = y; break; } } if (n.t <= 0 || n.min < 0 && d < 34) { n.f = 'cel'; n.t = .62; n.b = bagno(w, R * .92); S.kregi.push({ x: w.x, y: w.y, r: 40, t: 0, typ: 'uwaga', d: .62, za: () => n.f === 'cel' && !w.pada ? .62 - n.t : 99 }); } }
    else if (n.t <= 0) { w.ukr = 0; w.wyn = .02; n.f = 'gora'; n.t = los(2.5, 3.2); n.rzut = 0; dzw('galareta', 1.3); blotko(w.x, w.y, 16, 1.5); bujnij(w, 9); trafPole({ x: w.x, y: w.y, r: 54 }, w); }
    return true;
  },
  troll(w, dt, wol, d) { w.rz = (w.rz ?? los(1.2, 2.4)) - dt * wol; if (w.rz <= 0 && d < 360) { w.rz = los(2.8, 3.8); const m = S.mag, x = m.x + (m.sx ?? ster.x) * 30, y = m.y + (m.sy ?? ster.y) * 24; bujnij(w, 16); rzuc(w, stoi(x, y) ? x : m.x, stoi(x, y) ? y : m.y, 44, 1.05); w.czeka = .7; return true; } return false; },
  pajak(w, dt, wol, d) { // rzuca magowi pod nogi lepką sieć: nie rani, ale w niej idzie się dużo wolniej
    w.sie = (w.sie ?? los(1.4, 2.8)) - dt * wol; if (w.sie > 0 || d > 330 || w.mierzy > 0) return false; w.sie = los(4.6, 6); if (S.sieci.length > 4) return false;
    const m = S.mag; let x = m.x + (m.sx ?? ster.x) * 40, y = m.y + (m.sy ?? ster.y) * 32; if (!stoi(x, y)) { x = m.x; y = m.y; } bujnij(w, 16 * (sign(w.x - m.x) || 1)); dzw('kulka'); S.sieci.push({ x, y, x0: w.x, y0: w.y, r: 50, t: -.8, d: 7, st: 0 }); w.czeka = max(w.czeka, .5); return true;
  },
  widmo(w, dt, wol, d, kat) { // co jakiś czas przelatuje na wylot: czerwony pas pokazuje, którędy
    const m = S.mag, q = w.prz; if (q) {
      const k = sign(cos(q.kat)) || 1; q.t += dt; w.widoczny = S.t + .4; widmo(w, dt, d); if (q.t < .85) { w.a = -9 * k * min(1, q.t / .3) + sin(S.t * 60) * 1.2; return true; }
      const f = min(1, (q.t - .85) / .45), e = f * f * (3 - 2 * f); if (!q.leci) { q.leci = 1; dzw('zryw'); } w.x = q.x + cos(q.kat) * q.dl * e; w.y = q.y + sin(q.kat) * q.dl * e; w.z = 16 * sin(f * PI); w.a = 15 * k * sin(f * PI);
      if (q.dl * abs(e - (q.e || 0)) > 11) { q.e = e; trafPole({ x: w.x, y: w.y, r: 34, rowno: 1 }, w); } if (f >= 1) { w.prz = null; w.z = w.a = 0; w.czeka = .7; w.pzCd = los(4.4, 6.2); } return true;
    }
    w.pzCd = (w.pzCd ?? los(1.6, 3.4)) - dt * wol; if (w.pzCd <= 0 && d < 250 && !(w.mierzy > 0)) { w.pzCd = 1; for (const o of [120, 90, 64]) { const dl = d + o; if (!wolno(w.x + cos(kat) * dl, w.y + sin(kat) * dl)) continue; const z = w.prz = { t: 0, x: w.x, y: w.y, kat, dl }; S.kregi.push({ typ: 'pas', za: () => w.prz === z && !w.pada ? z.t : 99, x: w.x, y: w.y, kat, dl: dl + 14, szer: 23, t: 0, d: .85 }); dzw('klatwa'); return true; } }
    return widmo(w, dt, d);
  },
  nagrobek(w, dt, wol, d) { // rusza od razu po wylądowaniu, a co kilka sekund trzy nagrobki wyrastają z ziemi pod nogami maga, jeden po drugim (autor, 2026-12-30: „prawie się nie rusza albo taki słaby”; przedtem do 7 sekund stał i udawał zwykły kamień)
    if (!w.wstal) { w.wstal = 1; w.gr = los(.7, 1.3); bujnij(w, 13); kurz(w.x, w.y, 1.4); dzw('stuk', 1.5); w.czeka = .2; return true; }
    if (w.grN > 0) { w.grT -= dt; w.a = sin(S.t * 55) * 3; if (w.grT <= 0) { w.grT = .3; w.grN--; const m = S.mag, dx = w.grN === 1 ? 26 : 0; let x = m.x + (m.sx ?? ster.x) * dx, y = m.y + (m.sy ?? ster.y) * dx * .8; if (!stoi(x, y)) { x = m.x; y = m.y; } const r = { kto: w, typ: 'grob', x, y, t: 0, d: .8, r: 36 }; S.rzuty.push(r); S.kregi.push({ x, y, r: 36, t: 0, typ: 'uwaga', d: .8, za: () => w.pada ? 99 : r.t }); if (!w.grN) w.a = 0; } return true; }
    w.gr -= dt * wol; if (w.gr <= 0 && d < 380 && !w.cel) { w.gr = los(3, 3.8); w.grN = 3; w.grT = .3; bujnij(w, 14); dzw('klatwa'); return true; } return false;
  },
  gargulec(w, dt) { // chwilę żyje, chwilę jest kamieniem, którego prawie nic nie rusza
    w.cykl = (w.cykl ?? los(1.6, 3)) - dt; if (w.kam > 0) { w.kam -= dt; if (w.kam <= 0) { w.cykl = los(2.6, 3.6); bujnij(w, 9); dzw('pek'); } return true; } if (w.cykl <= 0 && !w.napiecie) { w.kam = 1.7; dzw('stuk', 1.6); kurz(w.x, w.y, 1); return true; } return false;
  },
  astrolab(w, dt, wol, d) { w.rz = (w.rz ?? los(1.4, 2.6)) - dt * wol; if (w.rz < .4 && !w.lad) { w.lad = 1; bujnij(w, 12); w.blysk = .1; } if (w.rz <= 0) { w.rz = los(2.9, 3.6); w.lad = 0; w.ob = (w.ob || 0) + .5; kulkiKolo(w, 6, 105, w.ob); } return false; },
  krolowa: (w, dt, wol, d) => w.m.ataki ? boss(w, dt, wol, d) : false, krolzab: boss, kroltroli: boss, wampir: boss, kolos: boss
};
function widmo(w, dt, d) { // na cmentarzu duchy widać dopiero z bliska albo w świetle
  if (!w.m.widmo) return false; const sw = PDR && (PDR.r.includes('swiatlo') || PDR.m.slice(0, PDR.ob).includes('swiatlo')), jasno = d < (sw ? 290 : 118) || w.widoczny > S.t || w.blysk > 0 || w.pali > 0 || w.lod > 0 || w.strzal < .5; if (w.blysk > 0) w.widoczny = S.t + 2.2; w.niewid = (w.niewid ?? 0) + ((jasno ? 1 : .1) - (w.niewid ?? 0)) * min(1, dt * 6); return false;
}

/* Kamienne wskazówki obchodzą polanę skokami jak w zegarze; najpierw świeci miejsce, w które zaraz uderzą. Tak bije Kolos, a na wcześniejszych arenach świątyni zegar w posadzce, który trafia też potwory. */
const WSKAZ = { wsk_d: [430, 23, 5], wsk_k: [215, 29, 10] }; // długość, pół szerokości, ile skoków na pół obrotu
function nowyZegar(w, a, x, y, ktore = ['wsk_d', 'wsk_k']) {
  const m = S.mag, s = random() < .5 ? -1 : 1, k = atan2(m.y - y, m.x - x), z = { w, a, x, y, s, t: 0, n: 0, f: 0, kon: 0, l: ktore.map((o, i) => ({ o, dl: WSKAZ[o][0], szer: WSKAZ[o][1], k: i ? k + PI : k - s * 2 * PI / WSKAZ[o][2], kr: PI / WSKAZ[o][2] })) }; S.zegary.push(z); return z;
}
function chodzZegar(z, a, co, trwa, kto, wszyscy) { // co: ile sekund trwa skok; kto: na kogo idzie wina; oddaje true, gdy wskazówki skończyły
  const ILE = 10, u = (a.t - .8) / co, n = floor(u), q = u - n; if (u < 0) return false; if (n >= ILE) { z.n = ILE; z.f = 0; return u > ILE + .3; }
  if (a.k !== n) { a.k = n; a.bum = 0; for (const h of z.l) S.kregi.push({ typ: 'pas', za: () => trwa() && a.k === n ? a.t - .8 - n * co : 99, x: z.x, y: z.y, kat: h.k + z.s * h.kr * (n + 1), dl: h.dl, szer: h.szer, t: 0, d: co * .8 }); }
  z.n = n; z.f = min(1, max(0, (q - .52) / .28)); if (q >= .8 && !a.bum) { a.bum = 1; dzw('stuk', n % 2 ? 1.35 : 1); trzes = max(trzes, 4); for (const h of z.l) { const k = h.k + z.s * h.kr * (n + 1), G = { x: z.x, y: z.y, kat: k, dl: h.dl, szer: h.szer }; kurz(z.x + cos(k) * h.dl * .8, z.y + sin(k) * h.dl * .8, .8); trafPole(G, kto, 1); if (wszyscy) for (const w of S.wrogowie) if (zywy(w) && !w.kukla && wPolu(G, w)) traf(w, w.max * (w.du ? .1 : .25), sign(z.x - w.x) || 1); } }
  return false;
}
function zegarAreny(dt, p) { // zegar w posadzce: obchodzi arenę, znika na chwilę i zaczyna od nowa
  const c = p.zegar, o = c && (p.zg ??= { co: 1.6 }), b = o && o.b; if (!c) return; if (p.stan !== 'walka' || S.mag.pada || p.fala >= p.fale.length && !S.wrogowie.some(w => !w.pada) /* wygrana: ostatnie bicie już nikogo nie trafia */) { if (b) { b.w.at = null; o.b = null; } return; }
  if (!b) { if (p.fala < c.od || !S.wrogowie.some(zywy) || (o.co -= dt) > 0) return; const a = { t: 0 }, w = { at: a, pada: 0 }; o.b = { a, w, z: nowyZegar(w, a, p.sr.x, p.sr.y, c.l) }; dzw('stuk', 1.5); wstrzas(3); if (!PDR.zegar1) { PDR.zegar1 = 1; napis(S.szop, 'Zegar bije też potwory!', 3.2); } return; }
  if (S.stopDo > S.t || S.disco) return; /* zatrzymany czas zatrzymuje też zegar */ b.a.t += dt; if (chodzZegar(b.z, b.a, .95, () => b.w.at === b.a, { k: 'zegar', x: p.sr.x, y: p.sr.y, pada: 1 }, 1)) { b.w.at = null; o.b = null; o.co = 6; }
}

/* ---------- bossowie: kolejka ataków, każdy najpierw pokazuje na czerwono, gdzie uderzy ---------- */
const ost = w => w.m.ost || 1; // im częściej boss bije, tym dłużej widać znak przed ciosem
const ATAKI = { // z = zegar ataku, zwraca true, gdy skończony
  hop(w, a) { if (w.cel || w.skacze) return false; if (a.k) return true; a.k = 1; const m = S.mag, l = hypot(m.x - w.x, m.y - w.y), z = min(1, 190 / (l || 1)); let x = w.x + (m.x - w.x) * z, y = w.y + (m.y - w.y) * z; if (!wolno(x, y)) { x = w.x; y = w.y; } const c = .7 * ost(w); w.cel = { x, y, t: c }; S.kregi.push({ x, y, r: w.m.promien, t: 0, typ: 'uwaga', d: c + .55, w, za: () => zegarSkoku(w, c) }); return false; }, // wielki skok królowej
  salwa(w, a) { const m = S.mag; if (a.t < .5) { w.a = -10 * (sign(m.x - w.x) || 1) * min(1, a.t / .2) + sin(S.t * 60) * 1.3; return false; } if (!a.k) { a.k = 1; w.a = 0; const k = atan2(m.y - w.y, m.x - w.x); for (const q of [-.4, 0, .4]) kulka(w, k + q, 118); dzw('kulka'); bujnij(w, 14 * (sign(w.x - m.x) || 1)); } return a.t > .8; }, // odchyla się, a potem pluje trzema kulami
  skoki(w, a, dt) { if (w.cel || w.skacze) return false; if (a.n === undefined) a.n = w.hp < w.max / 2 ? 4 : 3; if (a.n-- <= 0) return true; const m = S.mag, l = hypot(m.x - w.x, m.y - w.y), z = min(1, 200 / (l || 1)); let x = w.x + (m.x - w.x) * z, y = w.y + (m.y - w.y) * z; if (!wolno(x, y)) { x = w.x; y = w.y; } const c = .55 * ost(w); w.cel = { x, y, t: c }; S.kregi.push({ x, y, r: w.m.promien, t: 0, typ: 'uwaga', d: c + .55, w, za: () => zegarSkoku(w, c) }); return false; },
  jezyk(w, a, dt) { const d = .8 * ost(w); pas(w, a, 330, 30, d, 'jezyk'); return a.t > d + .7; },
  pas(w, a) { if (!a.k) for (const o of w.hp < w.max / 2 ? [0, -.5, .5] : [0]) pas(w, a, 380, 34, (w.hp < w.max / 4 ? 1.15 : .95) * ost(w), 'grunt', o); pasy(w, a); return a.t > .95 * ost(w) + .95; },
  wachlarz(w, a) { const m = S.mag; for (const t of w.hp < w.max / 2 ? [.45, .85, 1.25] : [.45, .95]) if (a.p < t && a.t >= t) { const k = atan2(m.y - w.y, m.x - w.x); for (let i = -3; i <= 3; i++) kulka(w, k + i * .23 + (t > .9 ? .11 : 0), 128); dzw('kulka'); bujnij(w, 9); } return a.t > 1.9; },
  spirala(w, a, dt) { if (a.t < .5) return false; a.co = (a.co || 0) - dt; if (a.co <= 0) { a.co = .13; a.o = (a.o ?? random() * 6) + .37; for (let i = 0; i < (w.hp < w.max / 2 ? 3 : 2); i++) kulka(w, a.o + i * 2 * PI / (w.hp < w.max / 2 ? 3 : 2), 105); dzw('kulka'); } return a.t > 2.9; },
  grad(w, a) { if (!a.k) { a.k = 1; bujnij(w, 12); const m = S.mag, n = w.hp < w.max / 2 ? 9 : 6; for (let i = 0; i < n; i++) { const x = m.x + (i ? los(-165, 165) : 0), y = m.y + (i ? los(-135, 135) : 0); if (stoi(x, y)) rzuc(null, x, y, 42, 1.1 * ost(w), i * .17); } } return a.t > 2.4; },
  tup(w, a) { const d = ost(w); if (!a.k) { a.k = 1; S.kregi.push({ x: w.x, y: w.y, r: 128, t: 0, typ: 'uwaga', d, za: () => w.at === a && !w.pada ? a.t : 99 }); } if (a.p < d && a.t >= d) { w.a = 0; dzw('bum'); wstrzas(12); S.kregi.push({ x: w.x, y: w.y, r: 128, t: 0, typ: 'slad', d: 2.2 }); trafPole({ x: w.x, y: w.y, r: 142 }, w, 1); kulkiKolo(w, w.hp < w.max / 2 ? 14 : 10, 118); } else if (a.t < d) w.z = 26 * sin(min(1, a.t / d) * PI) ** 2; return a.t > d + .8; },
  zegar(w, a) { if (!a.z) { a.z = nowyZegar(w, a, w.x, w.y); bujnij(w, 12); dzw('stuk', 1.5); wstrzas(4); } return chodzZegar(a.z, a, w.hp < w.max / 3 ? .7 : .82, () => w.at === a && !w.pada, w); },
  jezyki(w, a) { if (!a.k) for (const o of [0, -.55, .55]) pas(w, a, 330, 30, .95 * ost(w), 'jezyk', o); else pasy(w, a); return a.t > .95 * ost(w) + .75; }, // trzy jęzory naraz
  oblawa(w, a) { const m = S.mag; if (!a.k) { a.k = 1; bujnij(w, 12); for (let i = 0; i < 8; i++) { const k = i / 8 * 2 * PI, x = m.x + cos(k) * 112, y = m.y + sin(k) * 94; if (stoi(x, y)) rzuc(null, x, y, 40, ost(w), i * .05); } } if (a.p < 1.2 && a.t >= 1.2) rzuc(null, m.x, m.y, 60, .95); return a.t > 2.7; }, // głazy zamykają krąg wokół maga, a ostatni leci w środek
  zamiec(w, a) { const m = S.mag; for (const t of [.5, 1.5]) if (a.p < t && a.t >= t) { const o = random() * 2 * PI, v = 92; for (let i = 0; i < 9; i++) { const k = o + i / 12 * 2 * PI, x = m.x + cos(k) * 185, y = m.y + sin(k) * 150; kulka(w, k + PI, v); Object.assign(S.kulki[S.kulki.length - 1], { x, y }); } dzw('klatwa'); bujnij(w, 10); } return a.t > 2.8; }, // nietoperze zlatują się do maga, z jednej strony zostaje przejście
  krzyz(w, a) { if (!a.k) for (const o of [0, PI / 2, PI, -PI / 2]) pas(w, a, 380, 32, .95 * ost(w), 'grunt', o); else pasy(w, a); if (a.t > .95 * ost(w) + .3 && !a.n) { a.n = 1; a.t = a.p = a.k = 0; a.l = null; } return a.t > .95 * ost(w) + .65; }, // cztery pęknięcia na krzyż, zaraz potem drugi raz
  sluga(w, a) { if (!a.k) { a.k = 1; bujnij(w, 14); dzw('klatwa'); if (S.wrogowie.filter(q => !q.pada).length < 6) for (const q of [-1, 1]) for (const r of [96, 76, 120]) { const x = w.x + q * r, y = w.y + 12; if (wolno(x, y)) { wrog(w.m.slugi[floor(random() * w.m.slugi.length)], x, y, .2); break; } } } return a.t > 1; },
  znik(w, a) { // hrabia rozpływa się i staje za plecami maga
    if (a.t < .35) w.niewid = 1 - a.t / .35; else if (!a.k) { a.k = 1; w.ukr = 1; const m = S.mag; let c = null; for (let i = 0; i < 24 && !c; i++) { const k = random() * 2 * PI, r = i < 14 ? 95 : 140, x = m.x + cos(k) * r, y = m.y + sin(k) * r * .8; if (wolno(x, y, 34)) c = { x, y }; } if (c) { w.x = c.x; w.y = c.y; } const t0 = a.t; S.kregi.push({ x: w.x, y: w.y, r: w.m.promien, t: 0, typ: 'uwaga', d: 1.1 * ost(w) - t0, za: () => w.at === a && !w.pada ? a.t - t0 : 99 }); dzw('zryw'); }
    else if (a.p < 1.1 * ost(w) && a.t >= 1.1 * ost(w)) { w.ukr = 0; w.niewid = 1; w.t = .35; dzw('bum'); wstrzas(7); kurz(w.x, w.y, 2.4); S.kregi.push({ x: w.x, y: w.y, r: w.m.promien, t: 0, typ: 'slad', d: 2 }); trafPole({ x: w.x, y: w.y, r: w.m.promien + 14 }, w, 1); kulkiKolo(w, 7, 118); } return a.t > 1.1 * ost(w) + .6; }
};
function pas(w, a, dl, szer, d, typ, o = 0) { // czerwony pas na ziemi, potem uderzenie wzdłuż niego
  if (!a.l || o) { a.k = 1; const m = S.mag, kat = atan2(m.y - w.y, m.x - w.x) + o; (a.l ??= []).push({ kat, dl, szer, d, typ }); S.kregi.push({ typ: 'pas', sl: typ === 'jezyk', x: w.x, y: w.y, kat, dl, szer, t: 0, d, za: () => w.at === a && !w.pada ? a.t : 99 }); } if (typ === 'jezyk') pasy(w, a);
}
function pasy(w, a) {
  if (!a.l) return; const L = a.l[0]; if (!(a.p < L.d && a.t >= L.d)) return; dzw('bum'); trzes = max(trzes, 6);
  for (const l of a.l) { S.kregi.push({ typ: 'slad_p', sl: l.typ === 'jezyk', x: w.x, y: w.y, kat: l.kat, dl: l.dl, szer: l.szer, t: 0, d: 1.1 }); S.smugi.push({ typ: l.typ, x0: w.x + (l.typ === 'jezyk' ? 5 : 0), y0: w.y, z0: l.typ === 'jezyk' ? 104 * skala(w) : 2, x: w.x + cos(l.kat) * l.dl, y: w.y + sin(l.kat) * l.dl, z: l.typ === 'jezyk' ? 12 : 2, t: 0, d: l.typ === 'jezyk' ? .5 : .7, szer: l.szer }); trafPole({ x: w.x, y: w.y, kat: l.kat, dl: l.dl, szer: l.szer }, w, 1); }
}
/* druga faza: od połowy życia boss dostaje wzmocnienie ze znakiem nad głową, dodatkowy atak i chodzi o 30% szybciej */
const FAZA2 = {
  krolowa: { tarcza: 'slime', atak: 'salwa', mow: 'Ma tarczę. Najpierw pomocnicy.' },
  krolzab: { zly: 1, atak: 'jezyki', mow: 'Wkurzył się.', co: .65 },
  kroltroli: { lod: .1, atak: 'oblawa', mow: 'Ma tarczę z lodu. Rozbij ją.' },
  wampir: { pije: .02, atak: 'zamiec', mow: 'Gdy cię trafi, leczy się.' },
  kolos: { tarcza: 'astrolab', atak: 'krzyz', mow: 'Ma tarczę. Najpierw pomocnicy.', drugi: .25 }
};
function tarczaB(w, kto) { // tarcza trzyma się, dopóki stoją pomocnicy
  let n = 0; for (const q of [[-120, 10], [120, 10], [0, 110], [0, -110], [-80, 80], [80, 80]]) if (n < 2 && wolno(w.x + q[0], w.y + q[1])) { wrog(kto, w.x + q[0], w.y + q[1], .2 + n * .2); S.wrogowie[S.wrogowie.length - 1].pilnuje = 1; n++; } if (n) w.straz = 1;
}
function faza2(w) {
  if (w.straz && !S.wrogowie.some(q => q.pilnuje && !q.pada)) { w.straz = 0; dzw('rozpad'); bujnij(w, 12); iskierki(w, ['#9fb2c8', '#e0b85a'], 16); }
  const F = FAZA2[w.k]; if (!F || w.t < .34 || w.pada || w.ukr || w.skacze || w.cel || S.pokaz) return; const f = w.hp < w.max * (F.drugi || 0) ? 2 : w.hp < w.max / 2 ? 1 : 0; if (f <= (w.faza || 0)) return;
  if (!w.faza) { const m = w.m = { ...w.m, ...F.m, ...(w.m.v ? { v: min(.9, w.m.v + .1), krok: w.m.krok * min(.9, w.m.v + .1) / w.m.v } : { czeka: w.m.czeka / 1.3 }) }; w.szyb = w.m.v ? 1 : 1.3; if (F.m) w.strzal = 1.4; if (F.co) m.co *= F.co; if (F.atak) { m.ataki = [F.atak, ...m.ataki]; w.atN = -1; } if (F.zly) w.zly = 1; if (F.pije) w.pije = F.pije * (PDR && PDR.egz ? .6 : 1) /* w Egzaminie ma dużo więcej życia, więc ta sama część leczyłaby go bez końca (v263) */; if (F.lod) w.skorupa = w.max * F.lod; napis(S.szop, F.mow, 2.8); }
  w.faza = f; w.at = null; w.niewid = 1; w.z = w.a = 0; w.atCd = 1.3; if (F.tarcza) tarczaB(w, F.tarcza); dzw('bum'); wstrzas(8); bujnij(w, 14);
}
function boss(w, dt, wol, d) {
  if (w.at) { const a = w.at; a.p = a.t; a.t += dt * (w.lod > 0 ? 0 : 1); if (w.cel || w.skacze) return false; if (ATAKI[a.n0](w, a, dt)) { w.at = null; w.z = 0; w.atCd = w.m.v ? max(S.t - w.atOd > 3 ? .4 : .8, w.m.coB[w.hp < w.max / 2 ? 1 : 0] * los(.95, 1.05) - (S.t - w.atOd)) /* od początku ataku do początku następnego */ : w.m.co * (w.hp < w.max / 2 ? .7 : 1) * los(.85, 1.15); } return !(w.cel || w.skacze); }
  if (!w.m.v) w.atCd = (w.atCd ?? 1.3) - dt * wol; if (w.atCd > 0 || d > (w.m.v ? 560 : 460) || w.skacze) return false; const l = w.m.ataki; w.atN = ((w.atN ?? -1) + 1) % l.length; w.at = { n0: l[w.atN], t: 0, p: 0 }; w.atOd = S.t; return true;
}
function poSkoku(w) { // po wielkim skoku
  if (w.k === 'krolzab') { kulkiKolo(w, 6, 115); w.czeka = .2; } if (w.k === 'nagrobek') kulkiKolo(w, 4, 115, .5);
}

/* ---------- rysowanie magii ---------- */
const obr = (n, x, y, w, al = 1, k = 1, a = 0) => { const i = laz(n); if (!i) return; const h = w * i.height / i.width; g.save(); g.globalAlpha = al; g.translate(x, y); if (a) g.rotate(a); g.scale(k, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); };
const stoiObr = (n, x, y, w, sy = 1, al = 1, k = 1) => { const i = laz(n); if (!i) return; const h = w * i.height / i.width * sy; g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(k, 1); g.drawImage(i, -w / 2, -h, w, h); g.restore(); };
function blaskP(x, y, r, kol, al, sp = .57) { const c = g.createRadialGradient(0, 0, 0, 0, 0, r); c.addColorStop(0, kol + 'cc'); c.addColorStop(1, kol + '00'); g.save(); g.translate(x, y); g.scale(1, sp); g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); }
function pasZiemi(k, i, al) { // długi pas składa się z kilku kawałków, co drugi odbity, żeby skały nie były rozciągnięte
  const L = k.dl - 4, H = k.szer * 2.7, n = max(1, Math.round(L / (H * 2.9))), w = min(L, L / n * (n > 1 ? 1.3 : 1)); g.globalAlpha = al;
  for (let q = n - 1; q >= 0; q--) { g.save(); g.translate(10 + (n > 1 ? q * (L - w) / (n - 1) : 0), 0); if (q % 2) g.scale(1, -1); g.drawImage(i, 0, -H / 2, w, H); g.restore(); }
}
function pasSliny(k, i, al, z = 1) { const L = (k.dl - 4) * z, H = k.szer * 2.6 * (1 + .03 * sin(k.t * 14)); g.globalAlpha = al; g.drawImage(i, 10, -H / 2, L, H); } // lepka ślina płynie od króla żab tam, gdzie zaraz strzeli język
function rysZnak(k) { // znak ataku: krąg z czerwonej kredy widać od razu, a niewidzialna ręka zamalowuje go ślimakiem od środka; gdy dojdzie do brzegu, spada cios
  if (k.t < 0) return; const f = min(1, k.t / k.d), R = k.r + 14, we = min(1, k.t / .12), wj = 1 - (1 - we) ** 3, z = min(1, f / .88), kon = max(0, (f - .84) / .16), D = R * 2.06 * (1.22 - .22 * wj) * (1 + .035 * sin(kon * PI)), Z = 5, PR = D * .36, th = 2 * PI * Z * z;
  g.save(); g.translate(k.x + (kon ? 1.8 * sin(k.t * 75) : 0), k.y); g.scale(1, .59); g.globalAlpha = we * (.12 + .2 * z); g.fillStyle = '#c0142a'; g.beginPath(); g.arc(0, 0, R * max(.05, z), 0, 7); g.fill();
  g.globalAlpha = we; g.drawImage(I.kreda_o, -D / 2, -D / 2, D, D);
  if (th > .2) { const p = PR / Z, r = q => q < 0 ? 0 : p * q / (2 * PI) + p / 2; g.save(); g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 40; i++) { const q = th - 2 * PI + i / 40 * 2 * PI; g.lineTo(cos(q) * r(q), sin(q) * r(q)); } g.closePath(); g.clip(); g.drawImage(I.kreda_s, -D / 2, -D / 2, D, D); g.restore();
    if (z < 1) { const q = p * th / (2 * PI), x = cos(th) * q, y = sin(th) * q; g.fillStyle = '#ff9a90'; for (let i = 0; i < 6; i++) { const e = (k.t * 5 + i / 6) % 1, a = i * 2.4 + th; g.globalAlpha = we * (1 - e) * .9; g.beginPath(); g.arc(x + cos(a) * 16 * e, y + sin(a) * 16 * e, 2.6 * (1 - e) + .8, 0, 7); g.fill(); } } } // pył kredy sypie się tam, gdzie akurat maluje
  g.restore(); g.globalAlpha = 1;
}
const paszcza = f => f.k === 'krolzab' && f.at && f.at.n0 === 'jezyk' && f.at.t > .55 && f.at.t < 1.36 && !f.pada && V.krolzab_o ? 'krolzab_o' : 0;
function rysJezyk(s) { // malowany język wysuwa się z paszczy: szybki strzał, chwila w miejscu i powrót; po drodze lekko faluje
  const i = I.jezyk; if (!i || s.t < 0) return; const f = s.t / s.d, w = f < .16 ? 1 - (1 - f / .16) ** 2 : f < .5 ? 1 : max(0, 1 - ((f - .5) / .42) ** 2), x1 = s.x0 + (s.x - s.x0) * w, y1 = s.y0 - s.z0 + (s.y - s.z - s.y0 + s.z0) * w, L = hypot(x1 - s.x0, y1 - s.y0 + s.z0); if (L < 6) return;
  g.save(); g.globalAlpha = .3; g.strokeStyle = '#05040c'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(x1, y1 + s.z0 + (s.z - s.z0) * w); g.stroke(); g.restore();
  const sk = 24 / 64, kr = 2, os = 100 * sk, amp = f < .5 ? 3 + 5 * max(0, 1 - f / .4) : 6; g.save(); g.translate(s.x0, s.y0 - s.z0); g.rotate(atan2(s.y - s.z - s.y0 + s.z0, s.x - s.x0));
  for (let x = 0; x < L; x += kr) { const q = x / L, b = min(kr + .7, L - x), o = amp * sin(q * 9 - s.t * 34) * sin(min(1, q * 1.15) * PI), sx = i.width - (L - x) / sk; if (sx + b / sk <= 0) continue; const s0 = max(0, sx); g.drawImage(i, s0, 0, max(1, min(b / sk, i.width - s0)), i.height, x, o - os, b, i.height * sk); }
  g.restore();
}
function rysKregu(k, lista) { // nowe rodzaje kręgów; true = narysowane
  if (k.t < 0 || k.sam /* rysuje go sama nowa kraina */) return true; const f = k.t / (k.d || .4), al = min(1, f / .1) * min(1, (1 - f) / .5);
  if (k.typ === 'pas') { // dwie kredowe kreski widać od razu, a groty dorysowują się jeden za drugim od potwora do końca, tuż przed ciosem
    const we0 = min(1, k.t / .12), we = we0 * (k.lek || 1) /* lek: bledszy pas zwykłego potwora */, wj = 1 - (1 - we0) ** 3, z = min(1, f / .82), kon = max(0, (f - .82) / .18), H = k.szer, x0 = 12, L = k.dl - 6, n = max(2, Math.round(L / (H * 2.1))), kr = I.kreda_l, gr = I.kreda_g, gk = min(9, 5 + H * .12); g.save(); g.translate(k.x, k.y); g.rotate(k.kat); if (kon) g.translate(0, 1.6 * sin(k.t * 75));
    g.fillStyle = '#c0142a'; g.globalAlpha = we * (.13 + .2 * z); g.fillRect(x0, -H, L * wj * max(.02, z), H * 2);
    for (const q of [-1, 1]) for (let i = 0, ile = max(1, Math.round(L / 230)); i < ile; i++) { const w = L / ile, p = i * w, dl = min(w + 3, L * wj - p); if (dl > 0) { g.globalAlpha = we; g.drawImage(kr, 0, 0, kr.width * dl / (w + 3), kr.height, x0 + p, q * H - gk / 2, dl, gk); } }
    const h = H * 1.36, sz = h * gr.width / gr.height; for (let i = 0; i < n; i++) { const cx = x0 + (i + .5) * L / n, q = max(0, min(1, (z * n - i) * 1.15)); g.globalAlpha = we * .2; g.drawImage(gr, cx - sz / 2, -h / 2, sz, h); if (!q) continue; const p = 1 + .35 * (1 - q) ** 2, r = q; g.save(); g.beginPath(); g.rect(cx - sz, -h * .56 * r * p, sz * 2, h * 1.12 * r * p); g.clip(); g.globalAlpha = we; g.drawImage(gr, cx - sz / 2 * p, -h / 2 * p, sz * p, h * p); g.restore(); } // każdy grot rośnie od środka na boki
    g.restore(); return true; }
  if (k.typ === 'bagno') { const s = k.s ?? min(1, k.t / .14) * min(1, (k.d - k.t) / .36), i = laz(k.s !== undefined && !k.kon ? 'bagno2' : 'bagno1'); if (!i || s <= 0) return true; const W = k.r * 2 * (s * (2 - s)) * (1 + .025 * sin(S.t * 9)), H = W * i.height / i.width; g.globalAlpha = min(1, s * 2.5); g.drawImage(i, k.x - W / 2, k.y + W * .3 - H, W, H); return true; }
  if (k.typ === 'slad_p') { g.save(); g.translate(k.x, k.y); g.rotate(k.kat); if (k.sl) pasSliny(k, I.pas_slina, 1 - f); else pasZiemi(k, I.pas_ziemi_c, .9 * (1 - f)); g.restore(); return true; } // po ciosie pęknięcie gaśnie i znika
  if (k.typ === 'rea') { const R = k.r * (.3 + .7 * (1 - (1 - f) ** 3)); blaskP(k.x - R * .22, k.y, R * 1.05, k.a, al * .5); blaskP(k.x + R * .22, k.y, R * 1.05, k.b, al * .5);
    for (let i = 1; i < 2; i++) { g.save(); g.translate(k.x, k.y); g.scale(1, .57); g.globalAlpha = al; g.lineWidth = 6 * (1 - f) + 1; g.strokeStyle = i ? k.a : k.b; g.beginPath(); g.arc(0, 0, R * (i ? 1 : .78), i ? 0 : 1, i ? 7 : 6.4); g.stroke(); g.restore(); } obr('e_zderzenie', k.x, k.y - 22, k.r * (.35 + .6 * min(1, f * 2.4)), min(1, (1 - f) / .55) * .85, 1, f * .5); return true; }
  if (k.typ === 'blysk') { blaskP(k.x, k.y, k.r * (.6 + .6 * f), '#fff2b0', (1 - f) ** 1.3); return true; }
  if (k.typ === 'wiatr' || k.typ === 'klatwa') { const kl = k.typ === 'klatwa'; blaskP(k.x, k.y, k.r * 1.4, kl ? '#8a5cff' : '#a9e0c9', (1 - f) ** 1.2); if (kl) Klatki.wir(laz('e_klatwa'), k.x, k.y, k.r * 2.1, k.t, max(0, f - .55) / .45, .9, .47, -7, .22); else { wstWir(1, k.x, k.y, k.r * (.6 + .6 * f), 3 * f, al * .9); wstWir(2, k.x, k.y, k.r * (.45 + .85 * f), 2 + 4 * f, al * .7); } return true; }
  if (k.typ === 'peka') { blaskP(k.x, k.y, k.r * 1.3, '#4a9cff', 1 - f); rysBanke(k.x, k.y - k.h, k.r * (.95 + .35 * f), min(1, (1 - f) * 2), 3); return true; }
  if (k.typ === 'woda') { const w = k.r * 2.5 * (.35 + .65 * (1 - (1 - f) ** 3)); if (k.bl) { blaskP(k.x, k.y, k.r * 1.2, '#8a6b45', al); return true; } blaskP(k.x, k.y, k.r * 1.3, '#4a9cff', (1 - f) ** 1.4); { const i = laz('e_plusk'), W_ = w * .78; if (i) { const H = W_ * i.height / i.width * (.35 + .95 * sin(min(1, f * 1.15) ** .7 * PI)); g.globalAlpha = al; g.drawImage(i, k.x - W_ / 2, k.y - 4 + W_ * .31 - H, W_, H); } } return true; } // korona wody tryska w górę i opada
  return false;
}
function bagno(w, r) { // kałuża błota otwiera się pod topielcem i zamyka, gdy schowa się cały albo cały wyjdzie
  const k = { typ: 'bagno', x: w.x, y: w.y, r, t: 0, d: 9, s: 0, o: S.t, za: () => { const dt = S.t - k.o, on = !w.pada && !k.kon; k.o = S.t; k.s = max(0, min(1, k.s + (on ? dt / .26 : -dt / .4))); return !on && k.s <= 0 ? 99 : 0; } }; S.kregi.unshift(k); return k;
}
const zamknijB = k => { if (k) k.kon = 1; return null; };
function blotko(x, y, ile, sila) { for (let i = 0; i < ile; i++) { const a = random() * 2 * PI, v = los(20, 62) * sila; S.okruchy.push({ x: x + cos(a) * 16, y: y + sin(a) * 8 + 2, z: 3, vx: cos(a) * v, vy: sin(a) * v * .55, vz: los(70, 150) * sila ** .6, o: 0, vo: los(-6, 6), r: los(1.8, 4), kol: ['#6b5426', '#8a6e36', '#40330f'][i % 3], t: 0 }); } }
const KOLCH = { jad: ['e_jad', '#a6e02a'], dym: ['e_dym', '#8f9bb8'], para: ['e_dym', '#d8ecff'], zar: [null, '#ffb84a'] };
// Wir: malowane wstęgi wiatru widziane z góry, tylko na podłodze. Kręcą się w płaszczyźnie ziemi, więc nic się nie rozciąga ani nie kiwa.
function wstWir(n, x, y, r, kat, al) { const i = laz('wir' + n); if (!i || al <= 0) return; g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(1, .57); g.rotate(kat); g.drawImage(i, -r, -r, 2 * r, 2 * r); g.restore(); }
function rysWir(v, R, al) { const k = v.t * 7.5, zn = min(1, max(0, v.d - v.t) / .16); al *= .3 + .7 * zn; blaskP(v.x, v.y, R * 1.05, '#1d4a4c', al * .5); wstWir(2, v.x, v.y, R, k * .5, al * .6); wstWir(1, v.x, v.y, R * (.72 + .05 * sin(v.t * 9)), k * .8 + 1, al * .85); }
function rysCzary(lista) {
  rysReakcje(lista); Srodek.rys(lista); if (PDR) { rysRzeczyNaZiemi(lista); }
  for (const q of S.sieci) { if (q.t < 0) { const f = 1 + q.t / .8, x = q.x0 + (q.x - q.x0) * f, y = q.y0 + (q.y - q.y0) * f, z = 34 * (1 - f) + 90 * sin(f * PI); blaskP(q.x, q.y, q.r * (1.5 - .4 * f), '#bfe4ff', .3 + .6 * f); obr('siec_z', q.x, q.y, q.r * 2.3 * (.5 + .5 * f), .15 + .35 * f); rysCien(x, y, z, 14); lista.push([y + 4, () => obr('siec_z', x, y - z, 34 + 16 * f, 1, 1, f * 5)]); } else { const we = min(1, q.t / .14), zn = min(1, (q.d - q.t) / .28); obr('siec_z', q.x, q.y, q.r * 2.3 * (.5 + .5 * we + .1 * sin(we * PI)) * (.8 + .2 * zn), zn * .95); } }
  for (const z of S.zegary) rysZegar(z);
  for (const k of S.kaluze) if (k.p.stan !== 'czeka' && (k.kal || S.kafle.get(poleNa(k.x, k.y))?.stan === 'lezy')) { /* kałuża wychodzi dopiero na leżącym kaflu, a nie na wodzie */ obr('kaluza' + k.n, k.x, k.y, k.r * 2.5, min(1, k.kal = (k.kal || 0) + .02), k.l); if (k.prad > 0) blaskP(k.x, k.y, k.r * 1.2, '#ffe680', min(1, k.prad * 3)); }
  for (const c of S.chmury) { if (c.t < 0) continue; const al = min(1, c.t / .25) * min(1, (c.d - c.t) / .5), zc = max(0, 1 - (c.d - c.t) / .5), [n, kol] = KOLCH[c.typ], R = c.r * (.7 + .3 * min(1, c.t / .3)); if (c.re) { blaskP(c.x, c.y, R, kol, al * .4); continue; } blaskP(c.x, c.y, R * 1.15, kol, al * (c.typ === 'zar' ? .75 : .35)); if (c.typ === 'zar') { obr('pekniecie_c', c.x, c.y, R * 2, al * .8); continue; } /* nasz żar jest złoty, czerwone są tylko ciosy wrogów */ const z = c.z ??= random() < .5 ? -1 : 1, rys = () => { const i = laz(n), W_ = c.r * (c.typ === 'dym' ? 2.15 : 1.8); if (i) Klatki.stoi(n, c.x, c.y - R * .22 + W_ * i.height / i.width / 2, W_, c.t, zc && max(.001, zc), min(1, c.t / .15) * (c.typ === 'jad' ? .62 : .4), z); }; if (c.typ === 'dym') lista.push([c.y + 60, rys]); else rys(); } // chmury na wrogów leżą pod figurkami
  for (const v of S.wiry) { const al = min(1, v.t / .12), R = v.r * (.75 + .25 * min(1, v.t / .2)); if (v.re) { blaskP(v.x, v.y, R * .8, '#8fd0b6', al * .3); continue; } rysWir(v, R, al); }
  for (const k of S.kolce) if (k.t >= 0) { const f = k.t / k.d, s = min(1, k.t / .12) * min(1, (1 - f) / .25), z = k.lu ??= random() < .5 ? -1 : 1; if (k.re) { stoiObr('e_kolce', k.x, k.y + 8, 42, s, 1, z); continue; } rysCien(k.x, k.y, 0, 22); lista.push([k.y, () => stoiObr('e_kolce', k.x, k.y + 12, 66, s, 1, z)]); }
  for (const f of S.fale) { const al = min(1, f.t / .12) * min(1, (f.d - f.t) / .3), k = cos(f.kat) < 0 ? -1 : 1; if (f.re) { blaskP(f.x, f.y, 62, '#3b86e8', al * .6); for (const o of [-1, 1]) stoiObr('e_fala', f.x - sin(f.kat) * o * 32, f.y + cos(f.kat) * o * 24 + 12, 56, 1, al, k); continue; } blaskP(f.x, f.y, 100, '#3b86e8', al * .7); lista.push([f.y + 10, () => { const zf = max(0, 1 - (f.d - f.t) / .3); for (const o of [-1, 0, 1]) { const x = f.x - sin(f.kat) * o * 46 - cos(f.kat) * abs(o) * 14, y = f.y + cos(f.kat) * o * 34; Klatki.stoi('e_fala', x, y + 16 + 3 * sin(S.t * 14 + o), 108, max(0, f.t - .05 * abs(o)) + .001, zf, 1, k); } }]); } // fala wstaje z ziemi, kłębi się i opada
  for (const s of S.slupy) { const al = min(1, s.t / .15) * min(1, (s.d - s.t) / .3); blaskP(s.x, s.y, 96, '#fff0a0', al); lista.push([s.y + 6, () => Klatki.stoi('e_slup', s.x, s.y + 18, 76, s.t, max(0, 1 - (s.d - s.t) / .25), .93)]); } // słup uderza z góry, mieni się i na końcu zwęża do kreski
  if (S.kwiat) { const k = S.kwiat, s = min(1, k.t / .3) * min(1, (k.d - k.t) / .3); blaskP(k.x, k.y, 110, '#ffe9a0', s * (.6 + .2 * sin(S.t * 4))); rysCien(k.x, k.y, 0, 20); lista.push([k.y - 2, () => Klatki.stoi('e_kwiat', k.x, k.y + 8, 62, k.t, max(0, 1 - (k.d - k.t) / .35))]); }
  if (S.aura) { const m = S.mag; blaskP(m.x, m.y, 130, '#ffd84a', min(1, S.aura.t) * (.45 + .2 * sin(S.t * 22))); }
  for (const r of S.rzuty) { if (r.t < 0 || r.typ === 'grob') continue; const f = min(1, r.t / r.d); if (r.typ === 'meteor') { const x = r.x - (1 - f) * 210, y = r.y - (1 - f) * 520; blaskP(r.x, r.y, r.r * f, '#ff9a3a', .8 * f); lista.push([r.y + 500, () => { const i = laz('e_meteor'); if (!i) return; const l = r.t * 14, n = 9; g.save(); g.globalAlpha = min(1, r.t / .1); g.translate(x + 6, y - 40); g.rotate(.84); /* pasy idą w poprzek lotu: ogon powiewa, a głaz zostaje cały */ const W_ = 150, H = W_ * i.height / i.width; for (let j = 0; j < n; j++) { const u = j / (n - 1), q = max(0, .7 - u) * 1.4, X0 = -95 + 190 * j / n; g.save(); g.beginPath(); g.rect(X0, -110, 190 / n + .7, 220); g.clip(); g.translate(0, q * 9 * sin(l - u * 6)); g.scale(1, 1 + q * .2 * sin(l * 1.3 - u * 8)); g.rotate(-.84); g.drawImage(i, -W_ / 2, -H / 2, W_, H); g.restore(); } g.restore(); }]); continue; }
    const x = r.x0 + (r.x - r.x0) * f, y = r.y0 + (r.y - r.y0) * f, z = r.z ? 420 * (1 - f * f) : 80 * (1 - f) + 120 * sin(f * PI); rysCien(x, y, z, 17); lista.push([y + (r.z ? 200 : 4), () => obr(r.img || 'z_kamien', x, y - z - 14, r.szer || 46, 1, 1, r.prosto ? 0 : f * 7)]); }
  for (const s of S.smugi) lista.push([(s.re ? -1e5 : s.typ === 'grunt' ? s.y0 - 60 : max(s.y0 || 0, s.y || (s.cel ? s.cel.y : 0)) + 6), () => rysSmuge(s)]);
  const o = S.oslona; if (o) { const m = S.mag, al = min(1, o.t * 3) * (o.t < .7 ? .55 + .45 * abs(sin(o.t * 18)) : 1); if (o.typ === 'kamien') { const t = S.t - (o.od ??= S.t), z = max(0, 1 - o.t / .35); blaskP(m.x, m.y, 70, '#d9a14a', al * .5); for (const p of [0, 1]) lista.push([m.y + (p ? 14 : -14), () => Klatki.glazy(m.x, m.y - 26, 128, t, z, 1, p)]); } /* głazy wylatują spod maga, krążą i rozlatują się */ else lista.push([m.y + 16, () => rysBanke(m.x, m.y - 40 - m.z, 58 + sin(S.t * 5), al)]); }
}
function rysZegar(z) { // obrazek leży poziomo, piasta po lewej; w skoku wskazówka unosi się i zostawia cień
  const al = min(1, z.t / .5) * (1 - z.kon / .4), e = z.f * z.f * (3 - 2 * z.f), h0 = 26 * sin(z.f * PI) + 60 * (1 - min(1, z.t / .5)) ** 2; if (al <= 0) return;
  for (const c of [1, 0]) for (const h of [...z.l].reverse()) { const i = laz(h.o); if (!i) continue; const k = h.k + z.s * h.kr * (z.n + e), sk = h.dl / (i.width - i.height / 2), w = i.width * sk, wy = i.height * sk; g.save(); g.translate(z.x + (c ? 5 : 0), z.y + (c ? 7 : -h0)); g.rotate(k); if (c) { g.globalAlpha = al * .38; g.fillStyle = '#05040c'; g.fillRect(0, -wy * .2, h.dl * .96, wy * .4); } else { g.globalAlpha = al; g.drawImage(i, -wy / 2, -wy / 2, w, wy); } g.restore(); }
}
function polObr(n, x, y, w, al, gora) { const i = laz(n); if (!i) return; const h = w * i.height / i.width; g.save(); g.globalAlpha = al; g.drawImage(i, 0, gora ? 0 : i.height / 2, i.width, i.height / 2, x - w / 2, gora ? y - h / 2 : y, w, h / 2); g.restore(); }
function rysBanke(x, y, r, al = 1, kl = floor(S.t * 7) % 3) { // malowany pierścień wirującej wody: trzy klatki falowania i czwarta, gdy pęka; środek zostaje przezroczysty
  const i = laz('banka'); if (!i) return; const h = i.height, w = r * 2.85; g.save(); g.globalAlpha = al; if (kl < 3) { const c = g.createRadialGradient(x, y, r * .2, x, y, r); c.addColorStop(0, '#5fc3f000'); c.addColorStop(1, '#2f8fd04d'); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * .92, 0, 0, 7); g.fill(); }
  g.drawImage(i, kl * h, 0, h, h, x - w / 2, y - w / 2, w, w); g.restore();
}
let PLAMA = null; const plamka = () => { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 64; const q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#f3ecff'); q.addColorStop(.35, '#c9b8ee88'); q.addColorStop(1, '#9e8ad000'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); return c; };
const dlugi = i => { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width * 5; c.height = i.height; for (let n = 0; n < 5; n++) k.drawImage(i, n * i.width, 0); return c; }; // pasek powtórzony pięć razy, żeby cały promień był jednym rysunkiem: wzór z createPattern był 20 razy wolniejszy
function rysPromien(s, m) { // śmierć: delikatny, ciągły promień od wroga do różdżki (autor, 2026-12-30; wcześniej płynęły nim osobne dusze, a jeszcze wcześniej sięgała koścista ręka, która była zbyt mocna)
  const a = laz('pr_smierc1'), b = laz('pr_smierc2'); if (!a || !b) return; const c = s.cel, zyje = !c.pada, n = s._n ??= { x: c.x, y: c.y - c.z - 20, w: 0, t: S.t }, dt = max(0, min(.05, S.t - n.t)), o = s.od && !s.od.pada ? s.od : null; n.t = S.t;
  if (zyje) { const q = 1 - exp(-20 * dt); n.x += (c.x - n.x) * q; n.y += (c.y - c.z - 20 - n.y) * q; } n.w = max(0, min(1, n.w + (zyje && s.t < s.d - .2 ? dt / .14 : -dt / .2))); if (!n.w) return; // koniec promienia przechodzi z wroga na wroga, a nie przeskakuje; n.w: ile promienia widać
  const x0 = o ? o.x : m.x + CZUB[s.nr][0], y0 = o ? o.y - 22 : m.y - m.z - CZUB[s.nr][1], e = n.w * (2 - n.w), L = hypot(n.x - x0, n.y - y0) * e, f = s.faza || 0; if (L < 6) return;
  const pas = (i, v, h, al) => { const k = h / i.height, D = i._d ??= dlugi(i), p = (S.t * v + f * 40) / k % i.width; g.globalAlpha = al; g.drawImage(D, p, 0, min(L / k, D.width - p), i.height, 0, -h / 2, L, h); }; // obrazek płynie do różdżki
  const plama = (x, r, al) => { g.globalAlpha = al; g.drawImage(PLAMA ||= plamka(), x - r, -r, 2 * r, 2 * r); };
  const G = 17 + 4 * (s.gr || 0); g.save(); g.translate(x0, y0); g.rotate(atan2(n.y - y0, n.x - x0)); pas(a, 62, G * (.94 + .06 * sin(S.t * 5 + f)), .85 * e); pas(b, 105, G * 1.15 * (1 + .1 * sin(S.t * 3.1 + f)), .6 * e); plama(0, 9, .7 * e); plama(L, 12 + G * .2 + sin(S.t * 9 + f), .6 * e); g.restore();
}
function rysSmuge(s) {
  if (s.typ === 'jezyk') return rysJezyk(s);
  if (s.t < 0) return; const f = s.t / s.d; let x0 = s.x0, y0 = s.y0 - (s.z0 || 0), x = s.x, y = s.y - (s.z || 0); const m = S.mag;
  if (s.typ === 'smierc') return rysPromien(s, m);
  if (s.typ === 'grom') { Klatki.stoi('e_grom', x, s.y + 8, 330 * 132 / 414, s.t + .02, max(0, (f - .5) / .5)); return; }
  const L = hypot(x - x0, y - y0), k = atan2(y - y0, x - x0); g.save(); g.translate(x0, y0); g.rotate(k);
  if (s.typ === 'swiatlo') { // mała złota gwiazda przelatuje przez całą linię
    const i = laz('sw_gw'); if (i) { const w = min(82, 52 + s.szer * 1.3), h = w * i.height / i.width; g.globalAlpha = min(1, f / .08, (1 - f) / .2); g.drawImage(i, L * f - w * (.35 + .4 * f), -h / 2, w, h); } }
  else if (s.typ === 'iskra') { const q = (s.n ??= floor(random() * 3)) + floor(s.t * 14), i = laz('pi' + (q % 3 + 1)); if (i && L > 4) { const h = min(48, max(26, L * i.height / i.width * 1.25)) * (s.re ? .62 : 1); g.globalAlpha = 1 - f * f; g.scale(1, q % 2 ? -1 : 1); g.drawImage(i, 0, -h / 2, L, h); g.restore(); g.save(); g.globalAlpha = (1 - f) * .8; const c = g.createRadialGradient(x, y, 1, x, y, 20); c.addColorStop(0, '#fff3b0'); c.addColorStop(1, '#ffd23a00'); g.fillStyle = c; g.fillRect(x - 20, y - 20, 40, 40); } }
  else if (s.typ === 'grunt') { g.globalAlpha = 1 - f; for (let i = 0; i < 6; i++) { const q = (i + .5) / 6 * L, h = 54 * sin(min(1, f * 2.2) * PI * .5); g.save(); g.translate(q, 0); g.rotate(-k); const p = laz('od' + i % 4); if (p) g.drawImage(p, -22, -h, 44, 44 * p.height / p.width); g.restore(); } }
  g.restore();
}
