'use strict';
/* Podróż, kraina 1: Mroczny las. Ten plik ładuje się przed gra.js i korzysta z jego funkcji dopiero w trakcie gry.
   Zasady: PODROZ.md i ZASADY_PODROZY.md. Jedna nowa rzecz na odcinek, po śmierci powrót do ogniska bez strat, sklepu i przycisków jeszcze nie ma. */
const RUNY = ['ogien', 'piorun', 'natura', 'zimno', 'woda', 'trucizna', 'swiatlo', 'smierc', 'kamien', 'pustka'];
const OBOK = { ogien: 'podpala wroga', piorun: 'wróg mocniej obrywa', natura: 'pnącza trzymają wroga', zimno: 'spowalnia wroga' }; // co runa daje obu sąsiednim różdżkom
const KRAINA = [ // c, j: połowa szerokości i wysokości polany w polach; zapis: tu wraca się po przegranej
  { c: 2, j: 3, fale: [], wieza: 1, zapis: 1, test: 'ru_ogien' },
  { c: 2, j: 4, fale: [['slime', 'slime', 'slime'], ['slime', 'slime', 'slime', 'slime']], zapis: 1 },
  { c: 2, j: 5, fale: [['slime', 'slime', 'slime', 'slime', 'slime'], ['ropucha', 'slime', 'slime']], runa: 'piorun', test: 'ru_piorun' },
  { c: 2, j: 5, fale: [['grzyb', 'grzyb', 'slime'], ['grzyb', 'grzyb', '+slime', 'slime']], skrytka: 1 },
  { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, test: 'ognisko' },
  { c: 3, j: 5, fale: [['ropucha', 'ropucha', 'slime', 'slime'], ['ropucha', 'ropucha', '+grzyb', 'slime']], runa: 'natura', test: 'ru_natura' },
  { c: 3, j: 5, fale: [['duch', 'duch', 'grzyb'], ['duch', '+duch', 'ropucha', 'slime', 'slime']], skrytka: 1 },
  { c: 2, j: 5, fale: [['golem', 'slime', 'slime'], ['golem', '+grzyb', 'duch', 'slime', 'slime']] },
  { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, test: 'ognisko' },
  { c: 3, j: 6, fale: [['krolowa']], boss: 1, test: 'krolowa' },
  { c: 2, j: 5, fale: [['slime', 'slime', 'slime', 'slime', 'slime', 'slime'], ['+slime', 'ropucha', 'grzyb', 'grzyb', 'slime', 'slime', 'slime']], zapis: 1 } // próba drugiej różdżki
];

/* ---------- postęp ---------- */
let PDR = null; // null = zwykły tryb testowy
const nowaPdr = () => ({ nr: 0, runy: [], r: [null, null], m: [null], roz: 1, ob: 0, skrz: [], ile: 0, prz: [], ulep: {}, por: 0, koniec: 0, nowa: null }); // nowa: runa, której gracz jeszcze nie wypróbował
function stanNa(nr) { // test: wszystko, co gracz miałby w tym miejscu
  const s = nowaPdr(); s.nr = nr; s.test = 1;
  if (nr > 0) { s.runy.push('ogien'); s.r[0] = 'ogien'; }
  if (nr > 2) { s.runy.push('piorun'); s.ob = 1; s.m[0] = 'piorun'; }
  if (nr > 5) s.runy.push('natura');
  s.ile = KRAINA.slice(0, nr).flatMap(p => p.fale.flat()).reduce((a, n) => a + (n[0] === '+' ? 3 * M[n.slice(1)].mon : M[n].mon + (n === 'golem' ? 2 * M.golemik.mon : 0)), 0); return s;
}
function zapisz() { if (!PDR) return; PDR.ile = S.ile; PDR.prz = przedmioty; PDR.ulep = ulep; store.set(PDR.test ? 'fig_test' : 'fig_podroz', JSON.stringify(PDR)); } // ikony testowe nie ruszają prawdziwej podróży
function czytaj() { try { const s = JSON.parse(store.get('fig_podroz')); return s && KRAINA[s.nr] && Array.isArray(s.runy) && Array.isArray(s.r) && Array.isArray(s.m) ? { ...nowaPdr(), ...s } : null; } catch (e) { return null; } }
function podroz(s) { PDR = s || czytaj() || nowaPdr(); if (PDR.koniec) PDR = nowaPdr(); MIEJSCA = KRAINA; dodatkowe = []; przedmioty = [...PDR.prz]; ulep = PDR.ulep; $('start').hidden = true; graj(PDR.nr); S.ile = PDR.ile; zapisz(); }
const obokR = i => [[0, 1], [0, 2], [1, 2]][i].map(n => PDR.m[n]).filter(Boolean); // runy, które sąsiadują z różdżką i
const latwiej = () => PDR ? max(.6, 1 - .15 * floor(PDR.por / 3)) : 1; // po każdych trzech porażkach potwory mają mniej życia

/* ---------- ustawienie rzeczy na planszy ---------- */
function przygotuj() {
  for (const p of S.mapa) {
    if (p.wieza) postawWieze(p);
    if (p.runa && !PDR.runy.includes(p.runa)) S.rzeczy.push({ runa: p.runa, x: p.sr.x, y: p.sr.y, z: 0, p, t: -.7 });
    if (p.skr) { const o = PDR.skrz.includes(p.nr); S.rzeczy.push(fig(o ? 'skrzynia_o' : 'skrzynia', p.skr.x, p.skr.y + 6, { p, t: -.9 })); S.glazy.push({ x: p.skr.x, y: p.skr.y + 6, r: 30 }); if (o) p.bSk.zamk = p.bSk.f = 0; }
  }
  if (PDR.nr && !KRAINA[PDR.nr].ognisko && torba().length && (puste().length || PDR.nowa)) S.potem = { t: 1.2, f: () => otworzTablice() }; // ktoś wyszedł, zanim włożył runę
}
function postawWieze(p) { // wieża stoi już w lesie, tuż za krawędzią polany, a mag z mistrzem przed drzwiami
  const q = [5, 1, 4, 2].find(q => q !== p.kier && q !== (p.kier + 1) % 6 && q !== (p.kier + 5) % 6) ?? [5, 1].find(q => q !== p.kier); let a = null, b = p.pola.length ? [round(p.sr.x / CW), round(p.sr.y / (HH / 2))] : [0, 0];
  while (p.zbior.has(klucz(...b))) { a = b; b = obok(...b, q); } const k = hx(b[0]) < hx(a[0]) ? 1 : -1, x = hx(b[0]) + 30 * k, y = hy(b[1]) + 26, m = S.mag;
  for (const e of S.mapa) for (const l of e.las) l.oz = l.oz.filter(o => !(abs(o.x - x) < 95 + o.w * .4 && o.y > y - 50 && o.y < y + 150 + o.w * .5 && !(o.y > y + 90 && abs(o.x - x) > 120)));
  S.rzeczy.push(fig('wieza', x, y, { t: -.75, waga: 4 })); const w = { ...fig('mistrz', x + 38 * k, y + 36, { t: -1.15 }) }; S.rzeczy.push(w); S.glazy.push({ x: w.x, y: w.y, r: 20 }, { x, y, r: 60 });
  m.x = hx(a[0]) + 22 * k; m.y = hy(a[1]) + 12; S.szop.x = m.x + 60 * k; S.szop.y = m.y + 24; kam.x = m.x; kam.y = m.y - 40;
  S.wst = { t: 0, mistrz: w, p }; S.stoj = 1;
}

/* ---------- krok ---------- */
function napis(f, txt, d, duzy) { S.napisy = S.napisy.filter(n => n.f !== f); S.napisy.push({ f, txt: [].concat(txt), d, duzy, t: 0 }); }
function krokPodrozy(dt, p) {
  const m = S.mag;
  for (const n of S.napisy) n.t += dt; S.napisy = S.napisy.filter(n => n.t < n.d);
  if (S.potem && (S.potem.t -= dt) <= 0) { const f = S.potem.f; S.potem = null; f(); }
  for (const o of S.rzeczy) {
    if (o.p && o.p.stan === 'czeka') continue; const q = o.t; o.t += dt; if (o.tr !== undefined) o.tr += dt; if (o.pod) { o.pod += dt; if (o.pod > .24) o.pod = 0; }
    if (q < .34 && o.t >= .34) { dzw(o.k === 'wieza' ? 'bum' : 'stuk', 1.1); kurz(o.x, o.y, o.k === 'wieza' ? 2.6 : 1.2); if (o.k === 'wieza') trzes = 7; else if (o.k) bujnij(o, 6); }
    if (o.lot) { o.lot.t += dt; const f = min(1, o.lot.t / o.lot.d); o.x = o.lot.x0 + (o.lot.x - o.lot.x0) * f; o.y = o.lot.y0 + (o.lot.y - o.lot.y0) * f; o.z = o.lot.z0 * (1 - f) + o.lot.h * sin(f * PI); if (f >= 1) { if (o.lot.znika) o.nie = 1; else { dzw('stuk', .7); kurz(o.x, o.y, .8); } o.lot = null; o.z = 0; } }
    if (o.k === 'skrzynia' && o.t > .4 && !m.pada && odl(o, m) < 105 && !o.p.bSk.zamk) otworzSkrzynie(o);
    if (o.runa && !o.krag && !o.lot && !o.nie && o.t > .34 && !S.stoj && !m.pada && odl(o, m) < 60 && tryb === 'gra') wezRune(o);
  }
  S.rzeczy = S.rzeczy.filter(o => !o.nie); ruszDuszki(dt); if (S.wst) wstep(dt);
  // podpowiedź: gałka pojawia się dopiero, gdy ktoś długo stoi, chociaż ma dokąd iść
  const cel = S.rzeczy.find(o => o.runa && !o.krag && !o.lot && (!o.p || o.p === p)); S.bezruch = !S.stoj && cel && !m.idzie ? (S.bezruch || 0) + dt : 0; S.podp = S.bezruch > 2.4 ? cel : null;
}
const czekaNaRune = p => p.wieza || p.runa && !PDR.runy.includes(p.runa); // walka zaczyna się dopiero po podniesieniu runy

/* ---------- początek: kichnięcie ---------- */
function wstep(dt) {
  const w = S.wst, m = S.mag, p = w.p; if (m.t < .34 || p.stan !== 'walka') return; const q = w.t; w.t += dt; const min_ = t => q < t && w.t >= t;
  if (min_(.15)) { RUNY.forEach((r, i) => S.rzeczy.push({ runa: r, krag: i / 10 * 2 * PI, x: m.x, y: m.y, z: 50, t: -.3 - i * .06 })); dzw('dar'); }
  for (const o of S.rzeczy) if (o.krag !== undefined && !o.lot) { const a = o.krag + w.t * .9, R = 86 * min(1, max(0, (w.t - .15) * 2)); o.x = m.x + cos(a) * R; o.y = m.y + 6 + sin(a) * R * .5; o.z = 46 + 5 * sin(w.t * 3 + o.krag * 3); }
  if (min_(2.1)) { napis(m, 'A… a…', 1.1); dzw('wdech'); }
  if (w.t > 2.1 && w.t < 3.2) m.a = -11 * min(1, (w.t - 2.1) / .8) + sin(S.t * 55) * 1.1;
  if (min_(3.2)) {
    m.a = 0; napis(m, 'PSIK!', 1.1, 1); dzw('kich'); trzes = 11; bujnij(m, 20); kurz(m.x, m.y, 2.4); S.szop.pod = .001; w.mistrz.pod = .001; bujnij(w.mistrz, 9);
    const i = p.tr.reduce((a, q, n) => hypot(q.x - m.x, q.y - m.y) < hypot(p.tr[a].x - m.x, p.tr[a].y - m.y) ? n : a, 0); let c = p.sr; for (const q of [p.sr, ...p.tr.slice(i)]) { const d = hypot(q.x - m.x, (q.y - m.y) * FL); if (d > 120 && d < 300) { c = q; break; } }
    { const k = atan2(c.y - m.y, c.x - m.x); for (const d of [135, 120, 105, 150, 90]) { const q = [0, .4, -.4, .8, -.8, 1.3, -1.3, 2, -2].map(o => ({ x: m.x + cos(k + o) * d, y: m.y + sin(k + o) * d })).find(q => wolno(q.x, q.y, 26)); if (q) { c = q; break; } } } // blisko, żeby było ją widać na wąskim ekranie
    for (const o of S.rzeczy) if (o.krag !== undefined) { const a = atan2(o.y - m.y, o.x - m.x) + los(-.2, .2), zost = o.runa === 'ogien'; o.lot = zost ? { t: 0, d: .8, x0: o.x, y0: o.y, x: c.x, y: c.y, z0: o.z, h: 120 } : { t: 0, d: los(1, 1.35), x0: o.x, y0: o.y, x: m.x + cos(a) * 620, y: m.y + sin(a) * 760, z0: o.z, h: los(180, 320), znika: 1 }; o.obrot = los(-9, 9); if (zost) { delete o.krag; o.t = 1; } }
  }
  if (min_(4.5)) { napis(w.mistrz, 'Przynieś wszystkie!', 2.8); bujnij(w.mistrz, 8); }
  if (min_(4.9)) S.stoj = 0;
}

/* ---------- znaleziska ---------- */
function wezRune(o) {
  const k = o.runa, m = S.mag; o.nie = 1; PDR.runy.push(k); dzw('dar'); bujnij(m, 9); for (let i = 0; i < 14; i++) S.okruchy.push({ x: o.x, y: o.y, z: 20, vx: los(-90, 90), vy: los(-30, 30), vz: los(40, 190), o: los(0, 6), vo: los(-9, 9), r: los(2, 4.5), kol: random() < .4 ? '#fff3d0' : W[k].kol, t: 0 });
  if (!PDR.r[0]) { PDR.r[0] = k; iskry(0); PDR.nr = 1; dalej(S.mapa[S.nr]); S.wst = null; zapisz(); return; } // pierwsza runa sama wskakuje w różdżkę
  if (!PDR.ob) { PDR.ob = 1; nowe_g = 'm0'; } PDR.nowa = k; zapisz(); S.potem = { t: .45, f: () => otworzTablice() };
}
function otworzSkrzynie(o) {
  o.k = 'skrzynia_o'; bujnij(o, 10); o.pod = .001; dzw('stuk', 1.3); dzw('dar'); PDR.skrz.push(o.p.nr); const l = Object.keys(T).filter(k => !ma(k) && k !== 'klepsydra' && !T[k].minus), k = l[floor(random() * l.length)]; if (!k) { S.ile += 15; zapisz(); return; }
  const m = S.mag, b = m.max; przedmioty.push(k); m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b))); S.rzeczy.push({ rzecz: k, x: o.x, y: o.y + 1, z: 34, t: .34, d: 4.6 }); napis({ x: o.x, y: o.y, z: 104 }, [T[k].nazwa, T[k].plus], 4.6); zapisz();
}

/* ---------- ciernie i duszki ---------- */
function celStrzalu(x, y, zas, b) { // najbliższy potwór, a gdy ich nie ma, różdżka z ogniem celuje w ciernie przy skrzyni
  let c = null, d = zas; for (const w of S.wrogowie) if (zywy(w)) { const q = odl(w, { x, y }); if (q < d) { d = q; c = w; } } if (c || !PDR) return c;
  if (b.wybuch || b.dod.includes('ogien')) for (const p of S.mapa) if (p.bSk && p.bSk.zamk && p.stan !== 'czeka' && p.nr <= S.od + S.nr && odl({ x: p.bSk.x, y: p.bSk.sy }, { x, y }) < min(zas, 260)) return p.bSk.cel ??= { x: p.bSk.x, y: p.bSk.sy, r: 26, t: 1, ciern: p };
  return null;
}
function spal(c) {
  const b = c.ciern.bSk; if (!b.zamk) return; b.zamk = 0; c.pada = 1; dzw('wybuch'); dzw('ciernie'); S.kregi.push({ x: c.x, y: c.y, r: 74, t: 0, typ: 'ogien' });
  for (let i = 0; i < 26; i++) S.okruchy.push({ x: c.x + los(-55, 55), y: c.y + los(-8, 8), z: los(5, 60), vx: los(-60, 60), vy: los(-25, 25), vz: los(30, 170), o: los(0, 6), vo: los(-9, 9), r: los(2, 5), kol: ['#e8742a', '#ffc04a', '#3a2c22', '#5b4632'][i % 4], t: 0 });
}
function dodatki(w, b) { // efekty run obok różdżki, przy każdym bezpośrednim trafieniu
  if (!b.dod || w.pada) return;
  for (const k of b.dod) {
    if (k === 'ogien') { w.pali = max(w.pali, 2.6); w.zar = max(w.zar || 0, 3.2); }
    if (k === 'piorun') w.nael = 3;
    if (k === 'zimno') w.wolny = 1.8;
    if (k === 'natura' && !(w.pnCd > S.t)) { w.pnCd = S.t + 3.6; w.pnacza = w.m.boss ? .45 : 1.3; if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = 0; w.a = 0; } dzw('pnacza'); }
  }
}
function przywolaj(b, nr) {
  const m = S.mag; if (S.duszki.filter(d => d.zyje > 0).length >= b.ile) return false; const k = nr % 2 ? -1 : 1; let x = m.x, y = m.y; for (const [a, c] of [[k * 46, 16], [-k * 46, 16], [0, 40], [0, -34]]) if (wolno(m.x + a, m.y + c, 10)) { x = m.x + a; y = m.y + c; break; }
  S.duszki.push(fig('duszek', x, y, { b, zyje: b.zyje, czeka: .1, t: .12, waga: .7 })); m.ts = 0; m.ks = k; dzw('natura'); return true;
}
function ruszDuszki(dt) {
  for (const d of S.duszki) {
    d.tr += dt; if (d.t < .34) { d.t += dt; if (d.t >= .34) { bujnij(d, 7); kurz(d.x, d.y, .7); } continue; }
    d.zyje -= dt; if (d.zyje <= 0 && !d.skacze) { d.nie = 1; for (let i = 0; i < 12; i++) S.okruchy.push({ x: d.x + los(-10, 10), y: d.y, z: los(8, 40), vx: los(-50, 50), vy: los(-20, 20), vz: los(20, 110), o: los(0, 6), vo: los(-7, 7), r: los(2, 4.5), kol: i % 3 ? '#7fd06a' : '#d8cba6', t: 0 }); continue; }
    const h = d.skacze;
    if (h) { h.t += dt; const f = min(1, h.t / h.d), e = f * f * (3 - 2 * f); d.x = h.x0 + (h.x - h.x0) * e; d.y = h.y0 + (h.y - h.y0) * e; d.z = h.h * sin(f * PI) ** .75; d.a = 11 * sign(h.x - h.x0 || 1) * sin(f * PI);
      if (f >= 1) { d.skacze = null; d.z = d.a = 0; d.czeka = .16; const w = h.w; if (w) { d.czeka = .34; bujnij(d, 9); if (w.ciern) spal(w); else if (zywy(w) && odl(w, d) < w.r + 48) { traf(w, d.b.sila * (ma('kula') ? 1.25 : 1), sign(w.x - d.x) || 1); dodatki(w, d.b); dzw('stuk', .7); } } } continue; }
    if ((d.czeka -= dt) > 0) continue; const c = celStrzalu(d.x, d.y, 420, d.b), m = S.mag;
    if (!c && odl(d, m) < 95) { d.czeka = .3; continue; } const g = c || m, k = atan2(g.y - d.y, g.x - d.x), o = hypot(g.x - d.x, g.y - d.y), bl = c && odl(d, c) < c.r + 66, l = bl ? max(0, o - (c.r + 13)) : min(o, 78);
    let x = d.x + cos(k) * l, y = d.y + sin(k) * l; if (!bl) for (const q of [0, .6, -.6, 1.2, -1.2]) { const X = d.x + cos(k + q) * l, Y = d.y + sin(k + q) * l; if (wolno(X, Y, 10)) { x = X; y = Y; break; } }
    d.skacze = { x0: d.x, y0: d.y, x, y, t: 0, d: bl ? .24 : .27, h: bl ? 34 : 24, w: bl ? c : null };
  }
  S.duszki = S.duszki.filter(d => !d.nie);
}

/* ---------- rysowanie ---------- */
function rysPodroz(lista) {
  for (const o of S.rzeczy) {
    if (o.t < 0) continue;
    if (o.k) { if (o.k !== 'wieza') cienFig(o); lista.push([o.y - (o.k === 'wieza' ? 12 : 0), () => rysFig(o)]); continue; }
    if (o.rzecz) { const f = min(1, (o.t - .34) / .45), z = o.z * f + 4 * sin(S.t * 3), al = min(1, (o.d + .34 - o.t) * 3); if (al <= 0) { o.nie = 1; continue; } lista.push([o.y + 400, () => zeton(I['t_' + o.rzecz], o.x, o.y - z - 34, 54 * (.4 + .6 * f), al)]); continue; }
    const na = !o.krag && !o.lot && o.krag === undefined, spad = o.t < .34 ? (1 - (o.t / .34) ** 2) * (o.krag === undefined ? 260 : 0) : 0, z = o.z + spad + (na ? 9 + 4 * sin(S.t * 2.6) : 0), r = 44, kol = W[o.runa]?.kol || '#a7b3d8';
    if (na && o.t > .34) { const R = 74 + 6 * sin(S.t * 3), c = g.createRadialGradient(0, 0, 6, 0, 0, R); c.addColorStop(0, kol + 'aa'); c.addColorStop(1, kol + '00'); g.save(); g.translate(o.x, o.y); g.scale(1, .55); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
    rysCien(o.x, o.y, z, 17); lista.push([o.y, () => { const i = I['ru_' + o.runa]; g.save(); g.globalAlpha = min(1, max(0, o.t) / .15); g.translate(o.x, o.y - z - 20); if (o.lot && o.obrot) g.rotate(o.obrot * o.lot.t); g.drawImage(i, -r / 2, -r / 2, r, r * i.height / i.width); g.restore(); }]);
  }
}
function rysPnacza(f, przod) { if (!(f.pnacza > 0) || f.pada) return; const i = I[przod ? 'pnacza_p' : 'pnacza'], w = f.r * 3.6, h = w * i.height / i.width, s = min(1, f.pnacza * 5); g.globalAlpha = s; g.drawImage(i, f.x - w / 2, przod ? f.y + f.r * .62 - h * s : f.y - h * .55, w, przod ? h * s : h); g.globalAlpha = 1; }
function rysNapisy() {
  for (const n of S.napisy) {
    const f = n.f, H = f.k ? FIG[f.k][1] * FIG[f.k][3] : 0, sk = min(1, n.t / .12) * min(1, (n.d - n.t) / .15), y = f.y - (f.z || 0) - H - 12, r = n.duzy ? 27 : 17; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${r}px Palatino Linotype,Palatino,Georgia,serif`; let w = g.measureText(n.txt[0]).width; if (n.txt[1]) { g.font = '15px Palatino Linotype,Palatino,Georgia,serif'; w = max(w, g.measureText(n.txt[1]).width); }
    w += 26; const h = r + 18 + (n.txt[1] ? 19 : 0), lim = wid.w / 2 - w / 2 - 6, x = max(kam.x - lim, min(kam.x + lim, f.x)); g.translate(x, y); g.scale(.6 + .4 * sk, .6 + .4 * sk); g.globalAlpha = sk; if (n.duzy) g.rotate(-.06 + .02 * sin(S.t * 60));
    const karta = (d, kol) => { g.fillStyle = kol; g.beginPath(); g.roundRect ? g.roundRect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d, 7 + d) : g.rect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d); g.fill(); }; g.save(); g.translate(2, 5); karta(1, '#02030e99'); g.restore(); karta(1.5, '#8a6f47'); karta(0, '#e9dcc0');
    if (f.k) { g.fillStyle = '#e9dcc0'; const q = f.x - x; g.beginPath(); g.moveTo(q - 7, -1); g.lineTo(q + 7, -1); g.lineTo(q, 9); g.fill(); }
    g.fillStyle = '#2a1d33'; g.font = `700 ${r}px Palatino Linotype,Palatino,Georgia,serif`; g.fillText(n.txt[0], 0, -h + 9 + r / 2 + 1); if (n.txt[1]) { g.font = '15px Palatino Linotype,Palatino,Georgia,serif'; g.fillText(n.txt[1], 0, -15); } g.restore();
  }
}
function rysPodpowiedz(w, h, s) { // pokazuje gest: przeciągnij palcem w stronę runy
  if (!S.podp || palec) return; const a = atan2(S.podp.y - S.mag.y, S.podp.x - S.mag.x), f = (S.t * .75) % 1, e = min(1, f * 1.8), k = e * e * (3 - 2 * e), al = min(1, (S.bezruch - 2.4) * 2) * (f > .82 ? (1 - f) / .18 : 1), x = w / 2, y = h * .76;
  g.globalAlpha = al; g.lineWidth = 2.5; g.strokeStyle = '#e9dcc088'; g.fillStyle = '#e9dcc088'; g.beginPath(); g.arc(x, y, 46, 0, 7); g.stroke(); g.beginPath(); g.arc(x + cos(a) * 40 * k, y + sin(a) * 40 * k, 19, 0, 7); g.fill(); g.globalAlpha = 1;
}

/* ---------- tabliczka maga: runy w różdżkach i między nimi ---------- */
const GNIAZDA = [ // środek w procentach tabliczki; r = różdżka, m = między różdżkami
  { g: 'r0', x: 50, y: 22 }, { g: 'r1', x: 23, y: 74 }, { g: 'r2', x: 77, y: 74 }, { g: 'm0', x: 33.5, y: 48 }, { g: 'm1', x: 66.5, y: 48 }, { g: 'm2', x: 50, y: 74 }
];
let wybranaRz = null, nowe_g = null, wybrana = null, przyOgnisku = false, trzyma = null, przedTym = '', wlozona = false; // wlozona: runa już siedzi, więc nie podświetlamy kolejnych miejsc
const otwarte = g => g[0] === 'r' ? +g[1] < PDR.roz : +g[1] < PDR.ob, co_w = g => PDR[g[0]][+g[1]] || null, gdzie = r => GNIAZDA.find(q => otwarte(q.g) && co_w(q.g) === r)?.g || null;
const torba = () => PDR.runy.filter(r => !gdzie(r)), puste = () => GNIAZDA.filter(q => otwarte(q.g) && !co_w(q.g)).map(q => q.g);
function otworzTablice(ogn) {
  tryb = 'tablica'; przyOgnisku = !!ogn; palec = null; ster.x = ster.y = 0; for (const k in klaw) klaw[k] = 0; const t = torba(); wybrana = t.length && (!ogn || puste().length) ? t[t.length - 1] : null; wybranaRz = null; przedTym = PDR.r.join(); wlozona = false;
  $('tablica').hidden = false; dzw('stuk', 1.4); rysTablice(); nowe_g = null;
}
function rysTablice() {
  const t = torba(), nowa = PDR.nowa && t.includes(PDR.nowa) ? PDR.nowa : null, wol = puste(); if (nowa && !wol.length) wol.push('m0'); // brak wolnego miejsca: nowa runa zamienia się z tą obok różdżki
  $('gniazda').innerHTML = GNIAZDA.map(({ g: q, x, y }) => {
    const o = otwarte(q), k = o ? co_w(q) : null, roz = q[0] === 'r', cel = o && wybrana && !wlozona && k !== wybrana && moznaWlozyc(wybrana, q);
    return `<button class="gniazdo ${roz ? 'duze' : ''} ${o ? '' : 'zamkniete'} ${cel ? 'cel' : ''} ${k && k === wybrana ? 'jest' : ''}" data-g="${q}" ${o ? '' : 'disabled'} aria-label="${roz ? 'Różdżka' : 'Miejsce obok różdżki'}${k ? ': ' + W[k].nazwa : ''}" style="left:${x}%;top:${y}%;--kol:${k ? W[k].kol : wybrana ? W[wybrana].kol : '#8d7750'}">` +
      (o ? `<img class="tlo" src="g/${roz ? 'gn_duze' : 'gn_male'}.webp?v=33" alt="">` + (roz ? `<img class="rozdz" src="g/rz_${k || 'pusta'}.webp?v=33" alt="" ${k ? `data-r="${k}"` : ''}><span class="znaki">${obokR(+q[1]).map(r => `<img src="g/ru_${r}.webp?v=33" alt="">`).join('')}</span>` : k ? `<img class="runa" src="g/ru_${k}.webp?v=33" alt="" data-r="${k}">` : '') : '') +
      (!o || q === nowe_g ? `<img class="korek ${o ? 'odpada' : ''}" src="g/gn_korek.webp?v=33" alt="">` : '') + '</button>'; }).join('');
  $('linie').innerHTML = [[0, 3], [1, 3], [0, 4], [2, 4], [1, 5], [2, 5]].map(([a, b]) => { const A = GNIAZDA[a], B = GNIAZDA[b]; if (!otwarte(A.g) || !otwarte(B.g)) return ''; const k = co_w(B.g); return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${k ? W[k].kol : '#0b0714'}"/>`; }).join('');
  $('torba').innerHTML = t.map(r => `<button class="wtorbie ${r === wybrana ? 'jest' : ''}" data-r="${r}" aria-label="${W[r].nazwa}" style="--kol:${W[r].kol}"><img src="g/ru_${r}.webp?v=33" alt=""></button>`).join('') || '<i></i>'; $('torba').classList.toggle('pusta', !t.length);
  const w = wybrana, rz = T[wybranaRz]; $('opisy').innerHTML = rz ? `<b>${rz.nazwa}</b><span>${rz.plus}</span>` : w ? `<b>${W[w].nazwa}</b><span><img src="g/rz_pusta.webp?v=33" alt="W różdżce:">${W[w].opis}</span><span><img src="g/gn_male.webp?v=33" alt="Obok:">${OBOK[w]}</span>` : '<em>Dotknij runy, żeby zobaczyć, co robi</em>';
  const brak = t.length && wol.length; $('w_droge').disabled = !!brak; $('w_droge').textContent = brak ? 'Włóż runę' : 'W drogę'; const c = cenaU(), u = $('do_ulepszen'), stac = S.ile >= c && !brak; u.hidden = !przyOgnisku || rozdzki().every(k => razemU(k) > 5); u.querySelector('b').textContent = c; u.classList.toggle('stac', stac); u.setAttribute('aria-label', `Ulepsz runę za ${c}, masz ${S.ile}`); $('w_droge').classList.toggle('ciemny', stac && !u.hidden); $('kasa3').textContent = S.ile; rysRzeczy();
  // gdy ktoś się zastanawia, duch runy sam pokazuje drogę z torby do wolnego miejsca
  const d = $('duch'); d.hidden = true; clearTimeout(rysTablice.c); if (brak) rysTablice.c = setTimeout(() => { if (tryb !== 'tablica' || trzyma) return; const a = document.querySelector(nowa ? `#torba [data-r="${nowa}"]` : '#torba .wtorbie:last-child'), b = document.querySelector(`.gniazdo[data-g="${wol[0]}"]`); if (!a || !b) return; const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); d.src = a.querySelector('img').src; d.style.cssText = `left:${A.left + A.width / 2}px;top:${A.top + A.height / 2}px;--dx:${B.left + B.width / 2 - A.left - A.width / 2}px;--dy:${B.top + B.height / 2 - A.top - A.height / 2}px`; d.hidden = false; }, 2600);
}
function rysRzeczy() { const e = $('rzeczy'); e.hidden = !przedmioty.length; e.innerHTML = przedmioty.map(k => `<button data-k="${k}" class="${k === wybranaRz ? 'jest' : ''}" aria-label="${T[k].nazwa}: ${T[k].plus}"><img src="g/t_${k}.webp?v=33" alt=""></button>`).join(''); }
function moznaWlozyc(r, g) { const z = gdzie(r); return otwarte(g) && z !== g && !(z === 'r0' && !co_w(g)); } // główna różdżka nigdy nie zostaje pusta
function wloz(r, g) {
  if (!moznaWlozyc(r, g)) { const e = document.querySelector(`.gniazdo[data-g="${g}"]`); if (e && gdzie(r) !== g) { e.classList.remove('nie'); void e.offsetWidth; e.classList.add('nie'); } return; }
  const z = gdzie(r), o = co_w(g); PDR[g[0]][+g[1]] = r; if (r === PDR.nowa) PDR.nowa = null; if (z) PDR[z[0]][+z[1]] = o; dzw(r === 'natura' ? 'pnacza' : r); dzw('stuk', .9); wybrana = r; wlozona = true; rysTablice(); const e = document.querySelector(`.gniazdo[data-g="${g}"]`); e.classList.add('wpada');
  if (torba().length && puste().length) { const t = torba(); wybrana = t[t.length - 1]; wlozona = false; rysTablice(); } zapisz();
}
function zamknijTablice() {
  if ($('w_droge').disabled) return; $('tablica').hidden = true; clearTimeout(rysTablice.c); $('duch').hidden = true; tryb = 'gra'; const b = przedTym.split(','); rozdzki().forEach((k, i) => { if (b[i] !== k || wOgniu.includes(k)) iskry(i); }); wOgniu = []; S.duszki = []; S.mag.co = {}; zapisz();
}

/* ---------- ekrany ---------- */
function pokazStart() { $('start').hidden = false; $('wybor').hidden = true; const s = czytaj(); $('podroz').textContent = s && s.nr > 0 && !s.koniec ? 'Dalej w podróż' : 'Podróż'; }
function koniecPodrozy() {
  if (S.wygrana) { PDR.koniec = 1; PDR.por = 0; } else PDR.por++; zapisz(); const w = S.wygrana, z = $('zebrane');
  $('koniec').querySelector('h2').textContent = w ? 'Las za tobą' : 'Mag leży'; $('jeszcze').textContent = w ? 'Do menu' : KRAINA[PDR.nr].ognisko ? 'Do ogniska' : 'Jeszcze raz'; $('inna').textContent = w ? 'Od nowa' : 'Do menu'; $('wynik').hidden = true;
  z.hidden = !w; z.innerHTML = w ? RUNY.map(r => `<img src="g/ru_${r}.webp?v=33" alt="" class="${PDR.runy.includes(r) ? '' : 'brak'}">`).join('') : ''; $('cdn').hidden = !w;
}
function podrozStart() { // podpięcie przycisków; woła to gra.js, gdy wszystko jest już wczytane
  $('podroz').onclick = () => podroz(); $('walka').onclick = () => { $('start').hidden = true; $('wybor').hidden = false; };
  $('miejsca').innerHTML = KRAINA.map((p, i) => p.test ? `<button data-e="${i}" aria-label="Test: zacznij od miejsca ${i + 1}"><img src="g/${p.test}.webp?v=33" alt=""></button>` : '').join('');
  $('miejsca').onclick = e => { const k = e.target.closest('button'); if (k) podroz(stanNa(+k.dataset.e)); };
  $('w_droge').onclick = zamknijTablice; $('do_ulepszen').onclick = () => { $('tablica').hidden = true; clearTimeout(rysTablice.c); $('duch').hidden = true; otworzOgien(); };
  // runę można przeciągnąć albo dotknąć jej, a potem miejsca
  const t = $('tablica'), cien = $('trzymana');
  $('rzeczy').onclick = e => { const k = e.target.closest('button'); if (!k) return; wybranaRz = wybranaRz === k.dataset.k ? null : k.dataset.k; wybrana = null; dzw('kulka'); rysTablice(); };
  t.addEventListener('pointerdown', e => { const z = e.target.closest('.wtorbie,.gniazdo'); if (!z || z.disabled || trzyma) return; $('duch').hidden = true; wybranaRz = null; const g = z.dataset.g, r = g ? co_w(g) : z.dataset.r; trzyma = { id: e.pointerId, r, g, x: e.clientX, y: e.clientY, leci: 0 }; try { t.setPointerCapture(e.pointerId); } catch (x) {} });
  t.addEventListener('pointermove', e => { if (!trzyma || e.pointerId !== trzyma.id || !trzyma.r) return; if (!trzyma.leci && hypot(e.clientX - trzyma.x, e.clientY - trzyma.y) > 9) { trzyma.leci = 1; wlozona = false; wybrana = trzyma.r; rysTablice(); cien.src = `g/ru_${trzyma.r}.webp?v=33`; cien.hidden = false; } if (trzyma.leci) { cien.style.left = e.clientX + 'px'; cien.style.top = e.clientY - 26 + 'px'; } });
  t.addEventListener('pointerup', e => {
    if (!trzyma || e.pointerId !== trzyma.id) return; const { r, g, leci } = trzyma; trzyma = null; cien.hidden = true; const cel = q => q && q.closest('.gniazdo:not(:disabled)')?.dataset.g;
    if (leci) { const c = cel(document.elementFromPoint(e.clientX, e.clientY - 26)) || cel(document.elementFromPoint(e.clientX, e.clientY)); if (c && c !== g) wloz(r, c); else rysTablice(); return; }
    if (g && wybrana && !wlozona && wybrana !== r && moznaWlozyc(wybrana, g)) { wloz(wybrana, g); return; } if (r) { wybrana = wybrana === r && !wlozona ? null : r; wlozona = false; dzw('kulka'); } rysTablice();
  });
  t.addEventListener('click', e => { if (e.detail) return; const q = e.target.closest('.wtorbie,.gniazdo'); if (!q) return; const g = q.dataset.g, r = g ? co_w(g) : q.dataset.r; if (g && wybrana && wybrana !== r && moznaWlozyc(wybrana, g)) return wloz(wybrana, g); if (r) wybrana = r; rysTablice(); }); // klawiatura
  t.addEventListener('pointercancel', () => { trzyma = null; cien.hidden = true; rysTablice(); });
}
