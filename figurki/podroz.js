'use strict';
/* Podróż: postęp, runy, duszki i tabliczka maga. Krainy są w krainy.js, magia i potwory w czary.js. Ten plik ładuje się przed gra.js i korzysta z jego funkcji dopiero w trakcie gry.
   Zasady: PODROZ.md i ZASADY_PODROZY.md. Jedna nowa rzecz na odcinek, po śmierci powrót do ogniska bez strat, sklepu nie ma. */
const RUNY = ['ogien', 'piorun', 'natura', 'zimno', 'woda', 'trucizna', 'swiatlo', 'smierc', 'kamien', 'wiatr'];
const OBOK = { ogien: 'podpala wroga', piorun: 'wróg mocniej obrywa', natura: 'pnącza trzymają wroga', zimno: 'spowalnia wroga', woda: 'pryska na sąsiadów', trucizna: 'zatruwa wroga', swiatlo: 'czasem bije podwójnie', smierc: 'trafienia leczą', kamien: 'odpycha wroga', wiatr: 'zdmuchuje słabych' }; // co runa daje obu sąsiednim różdżkom
let KRAINA = KRAINY[0].m; // miejsca krainy, w której teraz jest mag

/* ---------- postęp ---------- */
let PDR = null; // null = zwykły tryb testowy
const nowaPdr = () => ({ kr: 0, nr: 0, runy: [], r: [null, null, null], m: [null, null, null], p: [null, null], roz: 1, ob: 0, guz: 0, kap: '', czysta: 0, przeb: 0, uzyte: 0, ksiega: [], dary: [], skrz: [], ile: 0, prz: [], ulep: {}, por: 0, koniec: 0, nowa: null, wyp: [], zuz: {}, ogn: [], wer: 2 }); // nowa: runa, której gracz jeszcze nie wypróbował
const monetZa = p => p.fale.flat().reduce((a, n) => a + (/[+!]/.test(n[0]) ? 3 * M[goly(n)].mon : M[n].mon + (n === 'golem' ? 2 * M.golemik.mon : 0)), 0);
function stanNa(kr, nr) { // test: wszystko, co gracz miałby w tym miejscu
  const s = PDR = nowaPdr(), rzecz = () => { const l = Object.keys(T).filter(k => !s.prz.includes(k) && !T[k].minus && (k !== 'klepsydra' || s.guz)); if (l.length) s.prz.push(l[floor(random() * l.length)]); }; s.kr = kr; s.nr = nr; s.test = 1;
  const wsun = () => { for (const q of ['r0', 'm0', 'r1', 'r2', 'm1', 'm2', 'p0', 'p1']) if (otwarte(q) && !co_w(q)) { const t = torba(); if (t.length) s[q[0]][+q[1]] = t[t.length - 1]; } };
  const kup = a => { for (let t = 0; t < 9 && s.ile >= CENAU[a]; t++) { const l = [...s.r.slice(0, s.roz).map(k => [k, 0]), ...s.m.slice(0, s.ob).map(k => [k, 1])].filter(([k, n]) => k && (s.ulep[k] ? s.ulep[k][n] : 0) < 2).sort((x, y) => (s.ulep[x[0]]?.[x[1]] || 0) - (s.ulep[y[0]]?.[y[1]] || 0)); if (!l.length) return; const [k, n] = l[0]; (s.ulep[k] ??= [0, 0])[n]++; s.ile -= CENAU[a]; } }; // monety wydane przy ogniskach po drodze
  for (let a = 0; a <= kr; a++) KRAINY[a].m.forEach((p, i) => {
    if (a === kr && i >= nr) return; if (p.wieza && !a) s.runy.push('ogien'); if (p.runa) { if (p.runa === 'piorun') s.ob = 1; s.runy.push(p.runa); przejmij(p.runa); } s.ob = max(s.ob, p.ob || 0); if (p.fale.length) for (const k of new Set(s.r.filter(Boolean))) s.zuz[k] = (s.zuz[k] || 0) + 1; if (p.boss) { s.wyp = []; if (!a) s.roz = 2; } if (p.ognisko) { wypal(a * 100 + i); for (const g of ['r0', 'r1', 'r2']) if (otwarte(g) && s.wyp.includes(co_w(g))) { const z = [...torba(), ...GNIAZDA.filter(q => q.g[0] !== 'r' && otwarte(q.g)).map(q => co_w(q.g))].find(k => k && !s.wyp.includes(k)), o = co_w(g), q = z && skad(z); if (z) { s.r[+g[1]] = z; if (q) s[q[0]][+q[1]] = o; } } }
    if (p.dar === 'r2') { s.roz = 3; s.ob = 2; } if (p.dar === 'atak') s.guz = 1; if (p.dar === 'ratunek') s.guz = 2; if (p.dar === 'przeb') s.przeb = 1; if (p.dar === 'czysta') { s.czysta = 1; s.runy.push(s.r[0], s.r[0]); s.r[1] = s.r[2] = s.r[0]; s.wyp = []; }
    if (p.ognisko) kup(a); if (p.oferta) { s.dary.push(a * 100 + i); if (p.oferta === 'dar') rzecz(); } if (p.skrytka && a < kr) { s.skrz.push(a * 100 + i); rzecz(); } s.ile += monetZa(p); wsun();
  });
  return s;
}
function zapisz() { if (!PDR) return; PDR.ile = S.ile; PDR.prz = przedmioty; PDR.ulep = ulep; store.set(PDR.test ? 'fig_test' : 'fig_podroz', JSON.stringify(PDR)); } // ikony testowe nie ruszają prawdziwej podróży
function czytaj() {
  try { let s = JSON.parse((store.get('fig_podroz') || 'null').replace(/pustka\+swiatlo/g, 'swiatlo+wiatr').replace(/pustka/g, 'wiatr')); /* Pustkę zastąpił Wiatr */ if (!s || ![s.runy, s.r, s.m].every(Array.isArray)) return null; const stary = !s.wer; s = { ...nowaPdr(), ...s }; if (stary) for (const k in s.ulep) { const n = s.ulep[k][0] + s.ulep[k][1]; s.ulep[k] = [min(2, Math.ceil(n / 2)), min(2, floor(n / 2))]; } /* dawne dwa kierunki po trzy stopnie: teraz w różdżce i obok, po dwa */ if (s.koniec && s.kr < 4) { s.kr++; s.nr = s.koniec = s.por = 0; } return KRAINY[s.kr] && KRAINY[s.kr].m[s.nr] ? s : null; } catch (e) { return null; } // zapis z czasów, gdy był tylko las, prowadzi dalej do bagna
}
async function podroz(s) {
  document.body.classList.toggle('okno', !!(s && s.okno));  gasna = []; PDR = s || czytaj() || nowaPdr(); if (PDR.koniec) PDR = nowaPdr(); const P = PDR; await wejdzDo(P.kr); PDR = P; KRAINA = MIEJSCA = KRAINY[P.kr].m; dodatkowe = []; przedmioty = [...P.prz]; ulep = P.ulep; $('start').hidden = $('koniec').hidden = true; graj(P.nr); S.ile = P.ile; if (P.kr && !P.nr) S.tytul = { txt: KRAINY[P.kr].nazwa, d: 3.4 }; zapisz();
}
const obokR = i => [[0, 1], [0, 2], [1, 2]][i].filter(n => n < PDR.ob).map(n => PDR.m[n]).filter(Boolean); // runy, które sąsiadują z różdżką i
const latwiej = () => PDR ? max(.5, 1 - .12 * floor(PDR.por / 2)) : 1; // po każdych dwóch porażkach potwory mają mniej życia

/* ---------- ustawienie rzeczy na planszy ---------- */
function przygotuj() {
  for (const p of S.mapa) {
    if (p.wieza) postawWieze(p); rozstaw(p);
    if (p.runa && !PDR.runy.includes(p.runa)) S.rzeczy.push({ runa: p.runa, x: p.sr.x, y: p.sr.y, z: 0, p, t: -.7 });
    if (p.skr) { const o = PDR.skrz.includes(kluczM(p)); S.rzeczy.push(fig(o ? 'skrzynia_o' : 'skrzynia', p.skr.x, p.skr.y + 6, { p, t: -.9 })); S.glazy.push({ x: p.skr.x, y: p.skr.y + 6, r: 30 }); if (o) p.bSk.zamk = p.bSk.f = 0; }
  }
  if (PDR.nr && !KRAINA[PDR.nr].ognisko && torba().length && (puste().length || PDR.nowa)) S.potem = { t: 1.2, f: () => otworzTablice() }; // ktoś wyszedł, zanim włożył runę
}
function postawWieze(p) { // ogromna Wieża stoi tuż za górną krawędzią polany, a mag z mistrzem pod jej drzwiami
  const c = round(p.sr.x / CW), j = min(...[...p.pola].filter(q => q[0] === c).map(q => q[1])), x = p.sr.x, gora = hy(j) - HH / 2, y = gora - 24, m = S.mag, [, wy, , sk] = FIG.wieza;
  for (const e of S.mapa) for (const l of e.las) l.oz = l.oz.filter(o => !(abs(o.x - x) < 150 + o.w * .4 && o.y > y - 130 && o.y < y + 56 + o.h * .55));
  S.rzeczy.push(fig('wieza', x, y, { t: -.75, waga: 9 })); const w = { ...fig('mistrz', x + (p.final ? 96 : 62), hy(j) - 6, { t: -1.15 }) }; S.rzeczy.push(w); S.glazy.push({ x: w.x, y: w.y, r: 20 }, { x, y: y - 22, r: 96 });
  if (p.final) { S.wst = { t: 0, mistrz: w, p }; return; }
  m.x = x - 18; m.y = hy(j) + 16; S.szop.x = m.x - 58; S.szop.y = m.y + 20; const t = y - wy * sk + wid.h / 2 - 70; // na początku widać czubek Wieży
  S.wst = { t: 0, mistrz: w, p, op: { t: 0, x: x + 10, y: min(t, m.y - 40), h: -1 } }; S.widok = { x: x + 10, y: min(t, m.y - 40) }; kam.x = S.widok.x; kam.y = S.widok.y; S.stoj = 1;
}

/* ---------- krok ---------- */
function napis(f, txt, d, duzy) { S.napisy = S.napisy.filter(n => n.f !== f); S.napisy.push({ f, txt: [].concat(txt).map(tl), d, duzy, t: 0 }); }
function krokPodrozy(dt, p) {
  const m = S.mag;
  for (const n of S.napisy) n.t += dt; S.napisy = S.napisy.filter(n => n.t < n.d);
  if (S.potem && (S.potem.t -= dt) <= 0) { const f = S.potem.f; S.potem = null; f(); }
  for (const o of S.rzeczy) {
    if (o.p && o.p.stan === 'czeka') continue; const q = o.t; o.t += dt; if (o.tr !== undefined) o.tr += dt; if (o.pod) { o.pod += dt; if (o.pod > .24) o.pod = 0; }
    if (q < .34 && o.t >= .34) { dzw(o.k === 'wieza' ? 'bum' : 'stuk', 1.1); kurz(o.x, o.y, o.k === 'wieza' ? 5 : 1.2); if (o.k === 'wieza') trzes = 11; else if (o.k) bujnij(o, 6); }
    if (o.lot) { o.lot.t += dt; const f = min(1, o.lot.t / o.lot.d); o.x = o.lot.x0 + (o.lot.x - o.lot.x0) * f; o.y = o.lot.y0 + (o.lot.y - o.lot.y0) * f; o.z = o.lot.z0 * (1 - f) + o.lot.h * sin(f * PI); if (f >= 1) { if (o.lot.znika) o.nie = 1; else { dzw('stuk', .7); kurz(o.x, o.y, .8); } o.lot = null; o.z = 0; } }
    if (o.wlot) { const l = o.wlot, C = CZUB[l.n]; l.t += dt; const f = min(1, l.t / l.d), e = f * f * (3 - 2 * f); o.x = l.x + (m.x + C[0] - l.x) * e; o.y = l.y + (m.y - l.y) * e; o.z = l.z + (m.z + C[1] - 20 - l.z) * e + 34 * sin(f * PI); if (f >= 1) { o.nie = 1; if (!m.wsuwa) { rozblyskR(l.n, W[o.runa].kol); dzw(o.runa); } } continue; }
    if (o.k === 'skrzynia' && o.t > .4 && !m.pada && odl(o, m) < 105 && !o.p.bSk.zamk) otworzSkrzynie(o);
    if (o.dar && !o.wziety && o.t > .34 && !S.stoj && !m.pada && odl(o, m) < (OLTARZ[o.dar] ? 84 : 60) && tryb === 'gra') wezDar(o);
    if (o.runa && !o.krag && !o.lot && !o.nie && o.t > .34 && !S.stoj && !m.pada && odl(o, m) < 60 && tryb === 'gra') wezRune(o);
  }
  S.rzeczy = S.rzeczy.filter(o => !o.nie); ruszDuszki(dt); krokCzarow(dt, p); krokRzeczy(p); if (S.wst) (S.wst.p.final ? final : wstep)(dt);
  // podpowiedź: gałka pojawia się dopiero, gdy ktoś długo stoi, chociaż ma dokąd iść
  const cel = S.rzeczy.find(o => (o.runa || o.dar && !o.wziety) && o.krag === undefined && !o.lot && (!o.p || o.p === p)); S.bezruch = !S.stoj && cel && !m.idzie ? (S.bezruch || 0) + dt : 0; S.podp = S.bezruch > 2.4 ? cel : null;
}
const czekaNaRune = p => p.wieza || p.runa && !PDR.runy.includes(p.runa) || p.dar && !maDar(p.dar); // walka zaczyna się dopiero po podniesieniu runy

/* ---------- początek: kichnięcie ---------- */
const HISTORIA = [[.6, 4.6, 'W Wieży leży dziesięć run i nikt ich nigdy nie odkurza.'], [4.9, 8.6, 'Dziś pilnuje ich uczeń, który ma katar.']];
function opowiesc(dt) { // kamera zjeżdża z czubka Wieży do maga, a na pergaminie stoją dwa zdania historii; dotknięcie idzie dalej
  const o = S.wst.op, m = S.mag, e = $('opowiesc'); if (o.dalej) { o.dalej = 0; if (o.t > .6) o.t = (HISTORIA.find(h => o.t < h[0]) || [HISTORIA[1][1]])[0]; } o.t += dt;
  const f = min(1, max(0, (o.t - 1.4) / 5.6)), k = f * f * (3 - 2 * f); S.widok = { x: o.x + (m.x - o.x) * k, y: o.y + (m.y - 40 - o.y) * k };
  const h = HISTORIA.findIndex(h => o.t >= h[0] && o.t < h[1]); if (h !== o.h) { o.h = h; e.hidden = h < 0; if (h >= 0) { e.innerHTML = `<span>${HISTORIA[h][2]}</span>`; dzw('karta'); } }
  if (o.t >= HISTORIA[1][1]) { e.hidden = true; S.widok = null; S.wst.op = null; }
}
function wstep(dt) {
  const w = S.wst, m = S.mag, p = w.p; if (w.op) return opowiesc(dt); if (m.t < .34 || p.stan !== 'walka') return; const q = w.t; w.t += dt; const min_ = t => q < t && w.t >= t;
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
  if (min_(4.5)) { napis(w.mistrz, ['Przynieś wszystkie!', 'Bez nich nie ma egzaminu.'], 3.4); bujnij(w.mistrz, 8); }
  if (min_(4.9)) S.stoj = 0;
}

/* ---------- znaleziska ---------- */
function wezRune(o) {
  const k = o.runa, m = S.mag; o.nie = 1; PDR.runy.push(k); dzw('dar'); /* cała runa płynie łukiem do różdżki, nic się nie rozsypuje */ delete o.nie; o.wlot = { t: 0, d: .5, n: max(0, rozdzki().findIndex(q => !q)), x: o.x, y: o.y, z: 9 };
  if (!PDR.r[0]) { PDR.r[0] = k; m.wsuwa = { n: 0, t: .5 }; PDR.nr = 1; dalej(S.mapa[S.nr]); S.wst = null; zapisz(); return; } // pierwsza runa sama wskakuje w różdżkę
  if (!PDR.ob) { PDR.ob = 1; nowe_g = 'm0'; } const przed = [[...PDR.r], [...PDR.m]], ruch = przejmij(k), po = [[...PDR.r], [...PDR.m]]; zapisz(); S.potem = { t: .75, f: () => { [PDR.r, PDR.m] = przed.map(q => [...q]); otworzTablice(0, { k, ruch, po }); } };
}
/* Runy się zużywają. Nowa runa sama wskakuje do różdżki z najdłużej używaną, a tamta wypala się i przechodzi obok.
   Przy ognisku wypala się to, co długo siedziało w różdżkach: do następnego ogniska taka runa działa tylko obok różdżki albo na przycisku. */
const swieza = k => k && !PDR.wyp.includes(k), wypalone = () => ['r0', 'r1', 'r2'].filter(g => otwarte(g) && co_w(g) && !swieza(co_w(g))), najZuz = l => l.sort((a, b) => (PDR.zuz[b] || 0) - (PDR.zuz[a] || 0));
function przejmij(k) { // zwraca, co dokąd idzie: { g: różdżka, stara, bok, wypchnieta }
  if (czysta()) { const n = [0, 1, 2].find(q => q < PDR.ob && !PDR.m[q]); if (n === undefined) return {}; PDR.m[n] = k; return { bok: 'm' + n }; } // czystej magii nowa runa nie rozbija: siada obok albo w torbie
  const roz = ['r0', 'r1', 'r2'].filter(otwarte), g = roz.find(q => !co_w(q)) || roz.reduce((a, q) => (PDR.zuz[co_w(q)] || 0) > (PDR.zuz[co_w(a)] || 0) ? q : a), stara = co_w(g); PDR.r[+g[1]] = k; PDR.zuz[k] = 0; if (!stara) return { g }; if (!PDR.r.includes(stara)) { PDR.wyp.push(stara); PDR.zuz[stara] = 0; }
  const boki = [[0, 1], [0, 2], [1, 2]][+g[1]].filter(n => n < PDR.ob), n = boki.find(q => !PDR.m[q]) ?? boki.sort((a, b) => PDR.runy.indexOf(PDR.m[a]) - PDR.runy.indexOf(PDR.m[b]))[0]; if (n === undefined) return { g, stara }; const wypchnieta = PDR.m[n]; PDR.m[n] = stara; return { g, stara, bok: 'm' + n, wypchnieta };
}
let gasna = []; // runy, które wypalają się właśnie na oczach gracza
function wypal(id) {
  if (PDR.ogn.includes(id)) return; PDR.ogn.push(id); PDR.wyp = []; if (czysta() || KRAINY[floor(id / 100)].m[id % 100 + 1]?.boss) return; /* przed bossem świecą wszystkie */ const l = najZuz([...new Set(PDR.r.slice(0, PDR.roz).filter(Boolean))]), R = new Set(PDR.runy).size; if (R <= PDR.roz) return;
  PDR.wyp = l.slice(0, min(id > 199 ? 2 : 1, max(1, R - PDR.roz - 1))); /* nigdy wszystkie naraz */ for (const k of PDR.wyp) PDR.zuz[k] = 0; gasna = [...PDR.wyp];
}
const klejnot = '<img src="g/klejnot.webp?v=60" alt="" decoding="sync">', klejnoty = (k, g) => { const a = stU(k, 0), c = stU(k, 1), n = !g ? a && c ? klejnot.repeat(a) + '<s></s>' + klejnot.repeat(c) : klejnot.repeat(a + c) : klejnot.repeat(g[0] === 'r' ? a : c); return n ? `<u class="klej">${n}</u>` : ''; }; // przy runie widać tylko te stopnie, które w tym miejscu działają
const zostaly = () => new Set(PDR.runy).size > PDR.roz, przedBossem = () => przyOgnisku && S.ogn && KRAINA[S.ogn.p.nr + 1]?.boss && zostaly();
const dogasa = () => { if (!przyOgnisku || !S.ogn || czysta() || !zostaly()) return null; const n = KRAINA.findIndex((p, i) => i > S.ogn.p.nr && p.ognisko); if (n < 0 || KRAINA[n + 1]?.boss) return null; const k = najZuz(['r0', 'r1', 'r2'].filter(otwarte).map(co_w).filter(swieza))[0]; return k && PDR.zuz[k] > 0 ? k : null; }; // ta runa wypali się przy następnym ognisku
function otworzSkrzynie(o) {
  o.k = 'skrzynia_o'; bujnij(o, 10); o.pod = .001; dzw('stuk', 1.3); dzw('dar'); PDR.skrz.push(kluczM(o.p)); const l = Object.keys(T).filter(k => !ma(k) && (k !== 'klepsydra' || PDR.guz) && !T[k].minus && (PDR.kr || !T[k].pdr)), k = l[floor(random() * l.length)]; if (!k) { S.ile += 15; zapisz(); return; }
  const m = S.mag, b = m.max; przedmioty.push(k); m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b))); S.rzeczy.push({ rzecz: k, x: o.x, y: o.y + 1, z: 34, t: .34, d: 4.6 }); napis({ x: o.x, y: o.y, z: 104 }, [T[k].nazwa, T[k].plus], 4.6); zapisz();
}

/* ---------- ciernie i duszki ---------- */
function celStrzalu(x, y, zas, b) { // najbliższy potwór, a gdy ich nie ma, różdżka z właściwym żywiołem celuje w bramę przy skrzyni
  let c = null, kuk = null, d = zas; for (const w of S.wrogowie) if (zywy(w)) { const q = (w.kukla ? 400 : 0) + odl(w, { x, y }) + (b.banka && w.banka > 0 ? 130 : 0) + (w.kam > 0 || w.straz ? 90 : 0) + (w.niewid < .4 ? 60 : 0); if (w.kukla ? !c && q - 400 < zas : q < d) { if (!w.kukla) d = q; else kuk = w; if (!w.kukla) c = w; } } if (c || !PDR) return c;
  for (const p of S.mapa) if (p.skrytka && (b.k === kluczSk(p) || b.dod.includes(kluczSk(p))) && p.bSk && p.bSk.zamk && p.stan !== 'czeka' && p.nr <= S.od + S.nr && odl({ x: p.bSk.x, y: p.bSk.sy }, { x, y }) < min(zas, 260)) return p.bSk.cel ??= { x: p.bSk.x, y: p.bSk.sy, r: 26, t: 1, ciern: p };
  return kuk; // kukła przy ognisku: tylko gdy nie ma nic lepszego do roboty
}
function spal(c) {
  const b = c.ciern.bSk; if (!b.zamk) return; b.zamk = 0; c.pada = 1; dzw('wybuch'); dzw('ciernie'); S.kregi.push(kluczSk(c.ciern) === 'ogien' ? { x: c.x, y: c.y, r: 74, t: 0, typ: 'ogien' } : { x: c.x, y: c.y, r: 78, t: 0, typ: 'rea', a: W[kluczSk(c.ciern)].kol, b: '#fff6d8', d: .55 });
  for (let i = 0; i < 26; i++) S.okruchy.push({ x: c.x + los(-55, 55), y: c.y + los(-8, 8), z: los(5, 60), vx: los(-60, 60), vy: los(-25, 25), vz: los(30, 170), o: los(0, 6), vo: los(-9, 9), r: los(2, 5), kol: ['#e8742a', '#ffc04a', '#3a2c22', '#5b4632'][i % 4], t: 0 });
}
function dodatki(w, b) { // efekty run obok różdżki, przy każdym bezpośrednim trafieniu
  if (!b.dod || w.pada) return;
  for (const k of new Set(b.dod)) {
    const n = licz(b.dod, k), s = 1 + .3 * PDR.kr, u = 1 + .4 * stU(k, 1); if (w.pada) return; // n = 2: ta sama runa z obu stron różdżki
    if (k === 'ogien') podpal(w, 2.6, 3.2 * n * s * u);
    if (k === 'piorun') { w.nael = 3; w.naM = 1 + (n > 1 ? .65 : .35) * u; }
    if (k === 'zimno') { w.wolny = 1.8; w.wolM = [.55, .45, .35][stU(k, 1)]; if (n > 1 && random() < .12) zamroz(w, 1); }
    if (RUNY.indexOf(k) > 3) dodatkiNowe(w, b, k, n);
    if (k === 'natura' && !(w.pnCd > S.t)) { w.pnCd = S.t + 3.6 - .8 * (n - 1); w.pnacza = (w.m.boss ? .45 : 1.3) * (n > 1 ? 1.5 : 1) * u; if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = 0; w.a = 0; } dzw('pnacza'); }
  }
}
function przywolaj(b, nr) {
  const m = S.mag; if (S.duszki.filter(d => d.zyje > 0 && d.nr === nr).length >= b.ile) return false; const k = nr % 2 ? -1 : 1; let x = m.x, y = m.y; for (const [a, c] of [[k * 46, 16], [-k * 46, 16], [0, 40], [0, -34]]) if (wolno(m.x + a, m.y + c, 10)) { x = m.x + a; y = m.y + c; break; }
  S.duszki.push(fig(nowyDuszek(), x, y, { b, nr, zyje: b.zyje, sk: .85 * (b.skD || 1) * (b.prz ? 1.25 : 1), czeka: .1, t: .12, waga: .7 })); m.ts = 0; m.ks = k; dzw('natura'); return true;
}
function ruszDuszki(dt) {
  for (const d of S.duszki) {
    d.tr += dt; if (d.t < .34) { d.t += dt; if (d.t >= .34) { bujnij(d, 7); kurz(d.x, d.y, .7); } continue; }
    d.zyje -= dt; if (d.zyje <= 0 && !d.skacze) { d.nie = 1; for (let i = 0; i < 12; i++) S.okruchy.push({ x: d.x + los(-10, 10), y: d.y, z: los(8, 40), vx: los(-50, 50), vy: los(-20, 20), vz: los(20, 110), o: los(0, 6), vo: los(-7, 7), r: los(2, 4.5), kol: i % 3 ? '#7fd06a' : '#d8cba6', t: 0 }); continue; }
    const h = d.skacze;
    if (h) { h.t += dt; const f = min(1, h.t / h.d), e = f * f * (3 - 2 * f); d.x = h.x0 + (h.x - h.x0) * e; d.y = h.y0 + (h.y - h.y0) * e; d.z = h.h * sin(f * PI) ** .75; d.a = 11 * sign(h.x - h.x0 || 1) * sin(f * PI);
      if (f >= 1) { d.skacze = null; d.z = d.a = 0; d.czeka = .16; const w = h.w; if (w) { d.czeka = .34; bujnij(d, 9); if (w.ciern) spal(w); else if (zywy(w) && odl(w, d) < w.r + 48) { traf(w, d.b.sila, sign(w.x - d.x) || 1); znak(w, 'natura'); dodatki(w, d.b); czystaMagia(w, d.b); dzw('stuk', .7); } } } continue; }
    if ((d.czeka -= dt) > 0) continue; const c = celStrzalu(d.x, d.y, 420, d.b), m = S.mag;
    if (!c && odl(d, m) < 95) { d.czeka = .3; continue; } const g = c || m, k = atan2(g.y - d.y, g.x - d.x), o = hypot(g.x - d.x, g.y - d.y), bl = c && odl(d, c) < c.r + 66, l = bl ? max(0, o - (c.r + 13)) : min(o, 78);
    let x = d.x + cos(k) * l, y = d.y + sin(k) * l; if (!bl) for (const q of [0, .6, -.6, 1.2, -1.2]) { const X = d.x + cos(k + q) * l, Y = d.y + sin(k + q) * l; if (wolno(X, Y, 10)) { x = X; y = Y; break; } }
    d.skacze = { x0: d.x, y0: d.y, x, y, t: 0, d: bl ? .24 : .27, h: bl ? 34 : 24, w: bl ? c : null };
  }
  S.duszki = S.duszki.filter(d => !d.nie);
}

/* ---------- rysowanie ---------- */
function rysPodroz(lista) {
  rysKlucz(lista);
  for (const o of S.rzeczy) {
    if (o.t < 0) continue; if (o.dar) { rysDar(o, lista); continue; }
    if (o.k) { if (o.k !== 'wieza') cienFig(o); lista.push([o.y - (o.k === 'wieza' ? 12 : 0), () => rysFig(o)]); continue; }
    if (o.rzecz) { const f = min(1, (o.t - .34) / .45), z = o.z * f + 4 * sin(S.t * 3), al = min(1, (o.d + .34 - o.t) * 3); if (al <= 0) { o.nie = 1; continue; } lista.push([o.y + 400, () => zeton(I['t_' + o.rzecz], o.x, o.y - z - 34, 54 * (.4 + .6 * f), al)]); continue; }
    const na = !o.krag && !o.lot && !o.wlot && o.krag === undefined, ws = o.wlot ? min(1, o.wlot.t / o.wlot.d) ** 2 : 0, spad = o.t < .34 ? (1 - (o.t / .34) ** 2) * (o.krag === undefined ? 260 : 0) : 0, z = o.z + spad + (na ? 9 + 4 * sin(S.t * 2.6) : 0), r = 44 * (1 - .62 * ws), kol = W[o.runa]?.kol || '#a7b3d8';
    if (na && o.t > .34) { const R = 74 + 6 * sin(S.t * 3), c = g.createRadialGradient(0, 0, 6, 0, 0, R); c.addColorStop(0, kol + 'aa'); c.addColorStop(1, kol + '00'); g.save(); g.translate(o.x, o.y); g.scale(1, .55); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
    if (!o.wlot) rysCien(o.x, o.y, z, 17); lista.push([o.y + (o.wlot ? 400 : 0), () => { const i = I['ru_' + o.runa]; if (o.wlot) poswiata(o.x, o.y - z - 20, 40, kol, .8); g.save(); g.globalAlpha = min(1, max(0, o.t) / .15); g.translate(o.x, o.y - z - 20); if (o.lot && o.obrot) g.rotate(o.obrot * o.lot.t); g.drawImage(i, -r / 2, -r / 2, r, r * i.height / i.width); g.restore(); }]);
  }
}
function rysPnacza(f, przod) { if (!(f.pnacza > 0) || f.pada) return; const i = I[przod ? 'pnacza_p' : 'pnacza'], w = f.r * 3.6, h = w * i.height / i.width, s = min(1, f.pnacza * 5); g.globalAlpha = s; g.drawImage(i, f.x - w / 2, przod ? f.y + f.r * .62 - h * s : f.y - h * .55, w, przod ? h * s : h); g.globalAlpha = 1; }
function rysNapisy() {
  for (const n of S.napisy) {
    if (n.t < 0 || n.f.pada) continue; const f = n.f, H = f.k ? FIG[f.k][1] * FIG[f.k][3] * (f.sk || 1) : 0, sk = min(1, n.t / .12) * min(1, (n.d - n.t) / .15), y = f.y - (f.z || 0) - H - 12, r = n.duzy ? 32 : 21; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${r + 2}px ${CZCION}`; let w = g.measureText(n.txt[0]).width; if (n.txt[1]) { g.font = '600 17px Texturina,Georgia,serif'; w = max(w, g.measureText(n.txt[1]).width); }
    w += 26; const h = r + 18 + (n.txt[1] ? 19 : 0), lim = wid.w / 2 - w / 2 - 6, x = max(kam.x - lim, min(kam.x + lim, f.x)); g.translate(x, y); g.scale(.6 + .4 * sk, .6 + .4 * sk); g.globalAlpha = sk; if (n.duzy) g.rotate(-.06 + .02 * sin(S.t * 60));
    const karta = (d, kol) => { g.fillStyle = kol; g.beginPath(); g.roundRect ? g.roundRect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d, 7 + d) : g.rect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d); g.fill(); }; g.save(); g.translate(2, 5); karta(1, '#02030e99'); g.restore(); karta(1.5, '#8a6f47'); karta(0, '#e9dcc0');
    if (f.k) { g.fillStyle = '#e9dcc0'; const q = f.x - x; g.beginPath(); g.moveTo(q - 7, -1); g.lineTo(q + 7, -1); g.lineTo(q, 9); g.fill(); }
    g.fillStyle = '#2a1d33'; g.font = `800 ${r + 2}px ${CZCION}`; g.fillText(n.txt[0], 0, -h + 9 + r / 2 + 1); if (n.txt[1]) { g.font = '600 17px Texturina,Georgia,serif'; g.fillText(n.txt[1], 0, -15); } g.restore();
  }
}
function rysPodpowiedz(w, h, s) { // pokazuje gest: przeciągnij palcem w stronę runy
  if (!S.podp || palec || sterTyp !== 'palec') return; const a = atan2(S.podp.y - S.mag.y, S.podp.x - S.mag.x), f = (S.t * .75) % 1, e = min(1, f * 1.8), k = e * e * (3 - 2 * e), al = min(1, (S.bezruch - 2.4) * 2) * (f > .82 ? (1 - f) / .18 : 1), x = w / 2, y = h * .76;
  g.globalAlpha = al * .85; g.drawImage(I.gal_podst, x - 52, y - 52, 104, 105); g.drawImage(I.gal_kulka, x - 26 + cos(a) * 34 * k, y - 26 + sin(a) * 34 * k, 52, 53); g.globalAlpha = 1;
}

/* ---------- tabliczka maga: runy w różdżkach i między nimi ---------- */
const GNIAZDA = [ // miejsca na okrągłej tabliczce, w procentach; r = różdżka, m = między dwiema różdżkami, więc sąsiaduje z obiema
  { g: 'r0', x: 50, y: 18.8 }, { g: 'r1', x: 23, y: 65.6 }, { g: 'r2', x: 77, y: 65.6 }, { g: 'm0', x: 23, y: 34.4 }, { g: 'm1', x: 77, y: 34.4 }, { g: 'm2', x: 50, y: 81.2 },
  { g: 'p0' }, { g: 'p1' } // p = przyciski ataku i ratunku; leżą obok torby po tej samej stronie co w walce
];
let wybranaRz = null, nowe_g = null, wybrana = null, wybranaZ = null, przyOgnisku = false, trzyma = null, przedTym = '', wlozona = false; // wlozona: runa już siedzi, więc nie podświetlamy kolejnych miejsc
const otwarte = g => +g[1] < PDR[{ r: 'roz', m: 'ob', p: 'guz' }[g[0]]], co_w = g => PDR[g[0]][+g[1]] || null, gdzie = r => GNIAZDA.find(q => otwarte(q.g) && co_w(q.g) === r)?.g || null;
const torba = () => { const l = [...PDR.runy]; for (const q of GNIAZDA) if (otwarte(q.g)) { const i = l.indexOf(co_w(q.g)); if (i >= 0) l.splice(i, 1); } return l; }, skad = r => torba().includes(r) ? null : gdzie(r); // te same runy mogą być w kilku miejscach
const dlaNowej = () => PDR.nowa === PDR.r[0] ? ['r1', 'r2'].find(q => otwarte(q) && co_w(q) !== PDR.nowa) || 'm0' : 'm0', puste = () => GNIAZDA.filter(q => otwarte(q.g) && !co_w(q.g)).map(q => q.g);
let ruchome = false, auto = null; // auto: nowa runa sama zajmuje swoje miejsce, a gracz tylko patrzy
function konczAuto() { if (!auto) return; clearTimeout(auto.c); [PDR.r, PDR.m] = auto.po; auto = null; }
function wejdzRuna() {
  const { k, ruch, po } = auto, { g, stara, bok, wypchnieta } = ruch, d = srEl($('torba')), loty = [], zG = g && srEl(gn(g), .6), zB = bok && srEl(gn(bok), .72); konczAuto(); wybranaZ = g || bok || null;
  if (!g && !bok) { rysTablice(); return; } loty.push(wylot(k, { x: d.x, y: d.y, w: 60 }, g || bok, 520, 40)); if (stara) loty.push(wylot(stara, zG, bok || null, 560, 62)); if (wypchnieta) loty.push(wylot(wypchnieta, zB, null, 480, 50)); dzw('kulka'); rysTablice(); for (const f of loty) f();
}
function otworzTablice(ogn, a = null) {
  kuznia = false; auto = a; ruchome = !!ogn || !a && (puste().length > 0 && torba().length > 0 || wypalone().length > 0);
  tryb = 'tablica'; przyOgnisku = !!ogn; palec = null; ster.x = ster.y = 0; for (const k in klaw) klaw[k] = 0; const t = torba(); wybrana = a ? a.k : wypalone().length ? null : t.length && puste().length && ruchome ? t[t.length - 1] : null; wybranaZ = null; wybranaRz = null; przedTym = PDR.r.join(); wlozona = !!a;
  sprzatnijLoty(); $('tablica').hidden = false; dzw('stuk', 1.2); rysTablice(); nowe_g = null; if (a) a.c = setTimeout(() => { if (tryb === 'tablica' && auto) wejdzRuna(); }, 650); if (gasna.length) { dzw('trucizna'); setTimeout(() => { gasna = []; }, 1500); }
}
const WYM = { r: 'Różdżka', m: 'Miejsce obok różdżki' }, nazwaG = q => q[0] === 'p' ? ['Przycisk ataku', 'Przycisk ratunku'][+q[1]] : WYM[q[0]];
function gniazdoHtml({ g: q, x, y }) {
  const o = otwarte(q), k = o ? co_w(q) : null, roz = q[0] === 'r', prz = q[0] === 'p', leci = leca[q] || trzyma && trzyma.leci && trzyma.g === q, cel = o && wybrana && !wlozona && k !== wybrana && moznaWlozyc(wybrana, q, wybranaZ);
  return `<button class="gniazdo ${roz && k && !swieza(k) ? 'wypal' : ''} ${roz && gasna.includes(k) ? 'gasnie' : ''} ${roz ? 'st' + stU(k, 0) : ''} ${q === 'r0' && PDR.przeb ? 'zlote' : ''} ${roz ? 'duze' : prz ? 'przyc' : ''} ${o ? '' : 'zamkniete'} ${cel ? 'cel' : ''} ${k && k === wybrana && q === wybranaZ ? 'jest' : ''} ${leci ? 'czeka' : ''}" data-g="${q}" ${o ? '' : 'disabled'} aria-label="${nazwaG(q)}${k ? ': ' + W[k].nazwa : ''}" style="${prz ? '' : `left:${x}%;top:${y}%;`}--kol:${k ? W[k].kol : wybrana ? W[wybrana].kol : '#8d7750'}">` +
    (o ? `<img class="tlo" src="g/${roz ? 'gn_duze' : prz ? 'guz' + q[1] : 'gn_male'}.webp?v=60" alt="" decoding="sync">` + (roz ? `<img class="glow pusta" src="g/gl_pusta.webp?v=60" alt="" decoding="sync">` + (k ? `<img class="glow" src="g/gl_${k}.webp?v=60" alt="" decoding="sync">` : '') : k ? `<img class="runa" src="g/ru_${k}.webp?v=60" alt="" decoding="sync">` : '') : '') +
    (!o || q === nowe_g ? `<img class="korek ${o ? 'odpada' : ''}" src="g/${roz ? 'wieko' : 'wieko_m'}.webp?v=60" alt="" decoding="sync">` : '') + (roz && k && k === dogasa() ? '<img class="dym" src="g/e_dym.webp?v=60" alt="" decoding="sync">' : '') + (k ? klejnoty(k, q) : '') + '</button>';
}
function rysMagaT() { // figurka pośrodku ma te same różdżki i kapelusz co w walce
  const c = $('mag_t'), o = magObraz().n, k = c.getContext('2d'); c.width = 460; c.height = 460; k.drawImage(o, MT[0], MT[1], MT[2], MT[2], 0, 0, 460, 460);
}
function rysTablice() {
  if (PDR.okno) S.ile = 999; // test: monety się nie kończą
  $('tablica').classList.toggle('kuznia', kuznia); $('tablica').classList.toggle('dwa', przedmioty.length > 7);
  const t = torba(), spal_ = wypalone(), nowa = PDR.nowa && t.includes(PDR.nowa) ? PDR.nowa : null, wol = puste(); if (nowa && !wol.length) wol.push(dlaNowej()); // brak wolnego miejsca: nowa runa zamienia się z tą obok różdżki
  $('gniazda').innerHTML = GNIAZDA.filter(q => q.g[0] !== 'p').map(gniazdoHtml).join(''); for (const n of [0, 1]) $('g_p' + n).innerHTML = PDR.guz > n ? gniazdoHtml({ g: 'p' + n }) : '';
  $('linie').innerHTML = [[0, 3], [1, 3], [0, 4], [2, 4], [1, 5], [2, 5]].map(([a, b]) => { const A = GNIAZDA[a], B = GNIAZDA[b]; if (!otwarte(A.g) || !otwarte(B.g)) return ''; const k = !leca[B.g] && co_w(B.g), d = `M${B.x} ${B.y}L${A.x} ${A.y}`; return `<path d="${d}" class="rowek"/>` + (k ? `<path d="${d}" class="moc" stroke="${W[k].kol}"/>` : ''); }).join('');
  $('torba').innerHTML = t.map((r, i) => `<button class="wtorbie ${swieza(r) ? '' : 'wypal'} ${r === wybrana && !wybranaZ ? 'jest' : ''} ${leca['b' + r] && t.lastIndexOf(r) === i || trzyma && trzyma.leci && !trzyma.g && trzyma.r === r ? 'czeka' : ''}" data-r="${r}" aria-label="${W[r].nazwa}" style="--kol:${W[r].kol}"><img src="g/ru_${r}.webp?v=60" alt="" decoding="sync">${klejnoty(r)}</button>`).join('') || '<i></i>'; $('torba').classList.toggle('pusta', !t.length);
  const w = wybrana, rz = T[wybranaRz], o = $('opisy'), wiersz = (i, n, t, k = '') => `<span><i class="${k}"><img src="g/${i}.webp?v=60" alt="" decoding="sync"></i><q><small>${n}</small>${t}</q></span>`; /* k: rozdz = kryształ na ciemnym krążku, guz0 i guz1 = runa w oprawie przycisku */ o.className = rz || w || spal_.length || czysta() || przedBossem() ? w || rz ? 'karta_o' : 'karta_o sam' : '';
  o.innerHTML = rz ? `<b>${rz.nazwa}</b><span>${rz.plus}</span>` : w ? `<b>${W[w].nazwa}${w === dogasa() ? ' <em>dogasa</em>' : PDR.przeb && wybranaZ === 'r0' ? ' <em>przebudzona: +25%</em>' : ''}</b>` + (swieza(w) ? wiersz('gl_' + w, 'W różdżce', W[w].opis, 'rozdz') : wiersz('gl_' + w, 'W różdżce', 'wypalona do ogniska', 'rozdz szare')) + wiersz('ru_' + w, 'Obok', OBOK[w]) + [0, 1].filter(n => n < PDR.guz).map(n => wiersz('ru_' + w, n ? 'Ratunek' : 'Atak', OPISP[w][n], 'guz' + n)).join('') : spal_.length ? `<b>${spal_.length > 1 ? 'Runy się wypaliły' : 'Runa się wypaliła'}</b><span>Obok różdżki jeszcze działają</span>` : czysta() ? `<b>Trzy takie same różdżki</b><span>Czary +50%, co 5. trafienie wybucha</span><span>Nigdy się nie wypala</span>` : przedBossem() ? '<b>Przed bossem świecą wszystkie</b>' : '';
  const brak = ruchome && (spal_.length || t.length && wol.length); $('w_droge').disabled = !!brak && !spal_.length; $('w_droge').textContent = brak ? spal_.length ? 'Zamień' : 'Włóż runę' : 'W drogę'; const c = cenaU(), u = $('do_ulepszen'), stac = S.ile >= c; u.hidden = !przyOgnisku || PDR.runy.every(k => stU(k, 0) > 1 && stU(k, 1) > 1); u.firstChild.textContent = spal_.length ? 'Rozpal ' : 'Wzmocnij '; $('do_kapelusza').hidden = !przyOgnisku || !PDR.kr; $('do_kapelusza').firstChild.src = `g/ki_${PDR.kap}.webp?v=60`; $('do_ksiegi').hidden = PDR.kr < 1; $('tablica').classList.toggle('pelna', PDR.guz > 0); u.querySelector('b').textContent = c; u.classList.toggle('stac', stac); $('w_droge').classList.toggle('ciemny', stac && !u.hidden); $('kasa3').textContent = S.ile; rysRzeczy(); if (!Object.keys(leca).length) rysMagaT(); plyn(); if (kuznia) return rysKuznie();
  // gdy ktoś się zastanawia, duch runy sam pokazuje drogę z torby do wolnego miejsca
  const d = $('duch'); d.hidden = true; clearTimeout(rysTablice.c); if (brak && !spal_.length) rysTablice.c = setTimeout(() => { if (tryb !== 'tablica' || trzyma) return; const a = document.querySelector(nowa ? `#torba [data-r="${nowa}"]` : '#torba .wtorbie:last-child'), b = gn(wol[0]); if (!a || !b) return; const A = srEl(a), B = srEl(b); d.src = (a.querySelector('.runa') || a.querySelector('img')).src; d.style.cssText = `left:${A.x}px;top:${A.y}px;--dx:${B.x - A.x}px;--dy:${B.y - A.y}px`; d.hidden = false; }, 2600);
}

/* ---------- ruch run: lot łukiem, zamiana miejscami i rozbłysk ---------- */
const MT = [75, 27, 460], gn = g => document.querySelector(`.gniazdo[data-g="${g}"]`), srEl = (e, k = 1) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * k }; };
let leca = {}, lotNr = 0; // miejsca, do których runa jeszcze leci: do lądowania są puste
function lec(src, A, B, ms, luk, potem) {
  const i = new Image(), k = [], N = 14, dx = B.x - A.x, dy = B.y - A.y, l = hypot(dx, dy) || 1, bx = -dy / l * luk, by = dx / l * luk; /* łuk idzie w bok od kierunku lotu, więc dwie zamieniające się runy mijają się i nie zasłaniają */
  i.decoding = 'sync'; i.src = src; i.alt = ''; i.className = 'leci_runa'; i.style.cssText = `left:${A.x}px;top:${A.y}px;width:${A.w}px`; document.body.append(i);
  for (let n = 0; n <= N; n++) { const f = n / N, e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2, g = sin(f * PI); k.push({ transform: `translate(-50%,-50%) translate(${dx * e + bx * g}px,${dy * e + by * g}px) rotate(${g * (luk < 0 ? -14 : 14)}deg) scale(${1 + (B.w / A.w - 1) * e + (luk ? .3 * g : 0)})` }); }
  let raz = 0; const kon = () => { if (raz++) return; i.remove(); potem && potem(); }; i.animate(k, { duration: ms, fill: 'forwards' }).onfinish = kon; setTimeout(kon, ms + 150);
}
function rozblysk(e, kol, sila = 1) { // błysk, krąg i iskry w kolorze żywiołu
  const c = srEl(e), d = document.createElement('div'); d.className = 'rozblysk'; d.style.cssText = `left:${c.x}px;top:${c.y}px;--kol:${kol};--r:${c.w * 1.5 * sila}px`; d.innerHTML = '<img src="g/blysk.webp?v=60" alt="" decoding="sync"><i></i>'; document.body.append(d);
  for (let n = 0; n < 12; n++) { const s = document.createElement('s'), a = n / 12 * 2 * PI + random() * .5, r = c.w * (.6 + random() * .55) * sila; d.append(s); s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${cos(a) * r}px),calc(-50% + ${sin(a) * r}px)) scale(.9)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${cos(a) * r * 1.15}px),calc(-50% + ${sin(a) * r * 1.15 + 16}px)) scale(.1)`, opacity: 0 }], { duration: 420 + random() * 260, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }); }
  setTimeout(() => d.remove(), 750);
}
function wylot(r, A, g, ms, luk) { // runa r leci do gniazda g albo (g = null) do torby
  const k = g || 'b' + r, nr = leca[k] = ++lotNr; return () => {
    const cel = () => g ? gn(g) : [...document.querySelectorAll(`#torba [data-r="${r}"]`)].pop(), e = cel(); if (!e) { delete leca[k]; return; }
    lec(`g/ru_${r}.webp?v=60`, A, srEl(e, g ? g[0] === 'r' ? .5 : g[0] === 'p' ? .48 : .72 : 1), ms, luk, () => {
      if (tryb !== 'tablica' || leca[k] !== nr) return; delete leca[k]; rysTablice(); const c = cel(); if (!c) return; c.classList.add('wpada'); if (!g) { dzw('stuk', .6); return; }
      rozblysk(c, W[r].kol, g[0] === 'r' ? 1 : .85); dzw(r === 'natura' ? 'pnacza' : r); dzw('stuk', 1.1); if (g[0] === 'r') $('mag_t').animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-58%) rotate(-5deg)' }, { transform: 'translate(-50%,-50%) rotate(4deg)' }, { transform: 'translate(-50%,-50%)' }], 420);
      $('deska').animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(.992)' }, { transform: 'none' }], 170);
    }); };
}
function sprzatnijLoty() { leca = {}; document.querySelectorAll('.leci_runa,.rozblysk').forEach(e => e.remove()); }
function rysRzeczy() { const e = $('rzeczy'); e.hidden = !przedmioty.length; e.innerHTML = przedmioty.map(k => `<button data-k="${k}" class="${k === wybranaRz ? 'jest' : ''}" aria-label="${T[k].nazwa}: ${T[k].plus}"><img src="g/t_${k}.webp?v=60" alt="" decoding="sync"></button>`).join(''); }
function moznaWlozyc(r, g, z = skad(r)) { const o = co_w(g); return ruchome && otwarte(g) && z !== g && !(z === 'r0' && !o) && !(g[0] === 'r' && !swieza(r)) && !(z && z[0] === 'r' && o && !swieza(o)); } // główna różdżka nigdy nie zostaje pusta
function wloz(r, g, z = skad(r), P = null) { // z: gniazdo, z którego runa wychodzi; null = z torby; P: skąd leci, gdy była trzymana palcem
  if (!moznaWlozyc(r, g, z)) { const e = gn(g); if (P) wrocRune(r, z, P); if (e && z !== g) { const q = gn(g); q.classList.remove('nie'); void q.offsetWidth; q.classList.add('nie'); dzw('stuk', .6); } return; }
  const o = co_w(g), zr = z ? gn(z) : document.querySelector(`#torba [data-r="${r}"]`), A = P || srEl(zr || gn(g), z ? .6 : 1), B = srEl(gn(g), .6), loty = [];
  PDR[g[0]][+g[1]] = r; if (r === PDR.nowa && !(PDR.nowa === PDR.r[0] && torba().includes(r))) PDR.nowa = null; if (z) PDR[z[0]][+z[1]] = o; zapisz(); wybrana = r; wybranaZ = g; wlozona = true;
  loty.push(wylot(r, A, g, P ? 150 : 380, P ? 0 : 62)); if (o) loty.push(wylot(o, B, z, 430, 62)); dzw('kulka'); rysTablice(); for (const f of loty) f(); // stara runa ustępuje miejsca nowej
  setTimeout(() => { if (tryb !== 'tablica' || !wlozona || trzyma || !(torba().length && (puste().length || PDR.nowa))) return; const t = torba(); wybrana = t[t.length - 1]; wybranaZ = null; wlozona = false; rysTablice(); }, 1000);
}
/* między runą a różdżką płynie jej własny żywioł: strumień ognia z ośmiu malowanych klatek (nigdy jeden kołysany płomyk), błyskawica, liście, płatki lodu, krople */
const PLYN = { natura: 'natura', zimno: 'lod', woda: 'z_woda', trucizna: 'z_trucizna', swiatlo: 'z_swiatlo', smierc: 'z_smierc', kamien: 'z_kamien', wiatr: 'z_wiatr' }; let plynie = 0;
function plyn() {
  if (plynie) return; const c = $('plyn'), k = c.getContext('2d'); c.width = c.height = 640; const kl = () => {
    if (tryb !== 'tablica') { plynie = 0; return; } plynie = requestAnimationFrame(kl); k.clearRect(0, 0, 640, 640); const t = performance.now() / 1000;
    for (const [a, b] of [[0, 3], [1, 3], [0, 4], [2, 4], [1, 5], [2, 5]]) {
      const A = GNIAZDA[a], B = GNIAZDA[b], r = otwarte(A.g) && otwarte(B.g) && !leca[A.g] && !leca[B.g] && co_w(B.g); if (!r || !co_w(A.g)) continue;
      const x0 = B.x * 6.4, y0 = B.y * 6.4, dx = A.x * 6.4 - x0, dy = A.y * 6.4 - y0, kat = atan2(dy, dx), L = hypot(dx, dy), od = 48, dl = L - od - 74; k.save(); k.translate(x0, y0); k.rotate(kat); k.translate(od, 0);
      if (r === 'piorun') { const n = floor(t * 11 + a), i = laz('pi' + (n % 3 + 1)); if (i) { k.globalAlpha = .75 + .25 * sin(t * 31 + b); k.scale(1, n % 2 ? -1 : 1); k.drawImage(i, 0, -17, dl, 34); } }
      else if (r === 'ogien') { const i = laz('ogien_p'), n = (floor(t * 11) + a * 3) % 8, w = dl + 52; if (i) k.drawImage(i, n % 2 * 300, floor(n / 2) * 86, 300, 86, -26, -w * .214, w, w * .359); }
      else for (let q = 0; q < 3; q++) { const i = laz(PLYN[r]); if (!i) break; const f = (t * .55 + q / 3 + a * .17) % 1, h = 30, s = h / max(i.width, i.height); k.save(); k.globalAlpha = min(1, f * 5) * min(1, (1 - f) * 5); k.translate(f * dl, 5 * sin(t * 5 + q * 2)); if (r === 'natura' || r === 'wiatr' || r === 'kamien') k.rotate(t * 2.4 + q); else if (r === 'smierc' || r === 'woda' || r === 'swiatlo' || r === 'trucizna') k.rotate(-kat); k.drawImage(i, -i.width * s / 2, -i.height * s / 2, i.width * s, i.height * s); k.restore(); }
      k.restore();
    }
  }; plynie = requestAnimationFrame(kl);
}
function wrocRune(r, z, P) { const f = wylot(r, P, z, 190, 0); rysTablice(); f(); }
function zamknijTablice() {
  if (kuznia) return zamknijKuznie(); if ($('w_droge').disabled || ruchome && wypalone().length) return; const przyOg = przyOgnisku; konczAuto(); gasna = []; sprzatnijLoty(); $('tablica').hidden = true; clearTimeout(rysTablice.c); $('duch').hidden = true; tryb = 'gra'; const b = przedTym.split(','); rozdzki().forEach((k, i) => { if (k && b[i] !== k || wOgniu.includes(k)) iskry(i); }); wOgniu = []; S.duszki = []; S.mag.co = {}; if (przyOg) postawKukle(); zapisz();
}

/* ---------- wzmacnianie run: ta sama tabliczka, więc widać, gdzie runa leży; pod nią dwie karty: w różdżce i obok ---------- */
let kuznia = false, kartaU = 0, kupuje = 0;
const naCo = () => { const p = +!!(wybranaZ && wybranaZ[0] !== 'r'), pel = i => stU(wybrana, i) > 1 && !(i === 0 && PDR.wyp.includes(wybrana)); return pel(p) && !pel(1 - p) ? 1 - p : p; }; // która karta pasuje do miejsca, w którym leży runa
function otworzKuznie() { sprzatnijLoty(); clearTimeout(rysTablice.c); kuznia = true; ruchome = false; wlozona = false; kupuje = 0; wybranaRz = null; wybranaZ = wypalone()[0] || 'r0'; wybrana = co_w(wybranaZ); kartaU = naCo(); dzw('karta'); rysTablice(); }
function zamknijKuznie() { sprzatnijLoty(); kuznia = false; ruchome = true; kupuje = 0; wybrana = wybranaZ = null; dzw('stuk', .6); rysTablice(); }
function rysKuznie() {
  const k = wybrana, z = wybranaZ, c = cenaU(), wyp = PDR.wyp.includes(k), kam_ = n => `<u>${[0, 1].map(q => `<img src="g/klejnot${q < n ? '' : '0'}.webp?v=60" alt="" decoding="sync">`).join('')}</u>`;
  $('k_gdzie').innerHTML = `<b>${W[k].nazwa}</b><span>${wyp && (!z || z[0] === 'r') ? 'wypalona' : !z ? 'w torbie' : { r: 'w różdżce', m: 'obok różdżki', p: 'na przycisku' }[z[0]]}</span>`;
  $('k_karty').innerHTML = [0, 1].map(i => { const n = stU(k, i), pel = n > 1, u = U[k][min(n, 1)], obca = z && i !== +(z[0] !== 'r');
    const t = i ? `<b>${pel ? 'Pełna moc' : 'Moc +40%'}</b><em>${OBOK[k]}</em>${PDR.guz && !pel ? '<em class="guz"><img src="g/guz0.webp?v=60" alt="" decoding="sync">przycisk +25%</em>' : ''}` : `<b>${pel ? 'Pełna moc' : u.nazwa}</b>${pel ? `<em>${U[k][0].opis}</em><em>${U[k][1].opis}</em>` : `<em>${u.opis}</em>${k === 'natura' ? '' : '<em>czary +25%</em>'}`}`;
    return `<button class="kartaU${obca ? ' obca' : ''}${i ? ' bok' : ''}" role="radio" data-i="${i}" aria-checked="${i === kartaU}" style="--kol:${W[k].kol}"><small>${i ? 'Obok' : 'W różdżce'}</small><span class="obraz">${i ? `<img class="opr" src="g/gn_male.webp?v=60" alt="" decoding="sync"><img class="ru" src="g/ru_${k}.webp?v=60" alt="" decoding="sync">` : `<img src="g/u_${k}${u.o}.webp?v=60" alt="" decoding="sync">`}</span><span class="txt">${t}</span>${kam_(n)}</button>`; }).join('');
  const n = stU(k, kartaU), roz = !kartaU && wyp, pel = n > 1 && !roz, stac = S.ile >= c, b = $('k_kup'); b.disabled = pel || !stac || kupuje; b.innerHTML = pel ? 'Pełna moc' : `${roz ? n > 1 ? 'Rozpal na nowo' : 'Rozpal' : 'Wzmocnij'} <span><img src="g/moneta3.webp?v=60" alt="" decoding="sync">${stac ? c : S.ile + '/' + c}</span>`;
}
function kupU() { // moneta leci do runy na tabliczce, a po niej runa błyska i dostaje klejnot
  const k = wybrana, i = kartaU, z = wybranaZ, c = cenaU(), n = stU(k, i), roz = !i && PDR.wyp.includes(k); if (kupuje || S.ile < c || n > 1 && !roz) return;
  S.ile -= c; kupuje = 1; if (n < 2) (ulep[k] ??= [0, 0])[i]++; if (roz) { PDR.wyp = PDR.wyp.filter(q => q !== k); PDR.zuz[k] = 2; } if (!wOgniu.includes(k)) wOgniu.push(k); zapisz(); $('kasa3').textContent = S.ile; $('k_kup').disabled = true; dzw('moneta'); // rozpalona runa zużyje się wcześniej od świeżych
  const e = () => z ? gn(z) : document.querySelector(`#torba [data-r="${k}"]`); lec('g/moneta1.webp?v=60', srEl($('kasa3'), .8), srEl(e(), .4), 400, 40, () => { kupuje = 0; if (tryb !== 'tablica' || !kuznia) return; rysTablice(); const q = e(); if (q) { q.classList.add('wpada'); rozblysk(q, W[k].kol, roz ? 1.3 : .95); } $('k_karty').children[i]?.querySelectorAll('u img')[n]?.classList.add('zapala'); dzw(k === 'natura' ? 'pnacza' : k); if (roz) dzw('ogien'); if (z && z[0] === 'r') blysnijRozdzke(+z[1]); });
}
function zamienRuny() { // jedno dotknięcie: najmniej używane runy idą do wypalonych różdżek, a wypalone na ich miejsca
  const raz = () => { const g = wypalone()[0]; if (!g || tryb !== 'tablica' || kuznia) return; const o = co_w(g), zr = [...torba().map(k => [k, null, 0]), ...GNIAZDA.filter(q => q.g[0] !== 'r' && otwarte(q.g) && co_w(q.g)).map(q => [co_w(q.g), q.g, q.g[0] === 'p' ? 2 : 1])].filter(([k]) => swieza(k)).sort((a, b) => (PDR.zuz[a[0]] || 0) - (PDR.zuz[b[0]] || 0) || a[2] - b[2])[0]; if (!zr) return; wloz(zr[0], g, zr[1]);
    if (!zr[1]) setTimeout(() => { const p = ['m0', 'm1', 'm2'].find(q => otwarte(q) && !co_w(q)); if (p && tryb === 'tablica' && !kuznia && torba().includes(o)) wloz(o, p, null); }, 460); if (wypalone().length) setTimeout(raz, 420); }; raz();
}
function blysnijRozdzke(i) { // ta sama różdżka błyska na figurce pośrodku, żeby było wiadomo, która to ręka
  const c = $('mag_t').getBoundingClientRect(), [bx, by, , sk] = FIG.mag, k = PDR.r[i], d = document.createElement('div'); d.className = 'rozblysk'; d.style.cssText = `left:${c.left + (bx + CZUB[i][0] / sk - MT[0]) / MT[2] * c.width}px;top:${c.top + (by - CZUB[i][1] / sk - MT[1]) / MT[2] * c.height}px;--kol:${k ? W[k].kol : '#ffd36a'};--r:${c.width * .42}px`; d.innerHTML = '<img src="g/blysk.webp?v=60" alt="" decoding="sync"><i></i>'; document.body.append(d); setTimeout(() => d.remove(), 600);
}
function postawKukle() { // przy ogniu staje kukła: na niej od razu widać, co dało wzmocnienie
  const p = S.ogn && S.ogn.p, m = S.mag; if (!p || S.wrogowie.some(w => w.kukla)) return; let naj = null, ile = 1e9; for (let q = 0; q < 240; q++) { const k = random() * 2 * PI, r = los(105, 215), x = p.sr.x + cos(k) * r, y = p.sr.y + sin(k) * r * .72; if (![[0, 0], [30, 0], [-30, 0], [0, 22]].every(([a, b]) => wolno(x + a, y + b, 24)) || !wPolanie(p, { x, y }) || hypot(x - m.x, y - m.y) < 105 || y > m.y + 40 || y < p.sr.y - 100 || [p.we, p.wy].some(o => hypot(o.x - x, o.y - y) < 95) || S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 105)) continue; const c = abs(hypot(x - m.x, y - m.y) - 170); if (c < ile) { ile = c; naj = [x, y]; } } // możliwie blisko maga, ale nie pod nogami
  if (!naj) return; const [x, y] = naj; wrog('kukla', x, y, .5); const w = S.wrogowie[S.wrogowie.length - 1]; w.kukla = 1; w.x0 = x; w.y0 = y; S.glazy.push({ x, y, r: 16 });
}

/* ---------- ekrany ---------- */
const TESTY = [[0, 0, 'ru_ogien'], [0, 5, 'ru_natura'], [0, 9, 'krolowa'], [1, 0, 'slimak'], [1, 5, 'ru_trucizna'], [1, 9, 'krolzab'], [2, 0, 'pajak'], [2, 6, 'guz0'], [2, 9, 'kroltroli'], [3, 0, 'szkielet'], [3, 5, 'guz1'], [3, 9, 'wampir'], [4, 0, 'zbroja'], [4, 6, 'ru_wiatr'], [4, 9, 'kolos'], [4, 10, 'wieza']]; // skróty do testów: kraina, miejsce, obrazek
/* Test okna ulepszeń: ognisko na cmentarzu, wszystkie runy i miejsca, monety bez końca, mag nieśmiertelny. Nie rusza prawdziwej Podróży. */
function testOkna() {
  const s = stanNa(3, 4); Object.assign(s, { okno: 1, runy: [...RUNY], r: ['ogien', 'piorun', 'zimno'], m: ['natura', 'woda', 'trucizna'], p: ['kamien', 'swiatlo'], roz: 3, ob: 3, guz: 2, ulep: {}, wyp: [], zuz: {}, czysta: 0, przeb: 0, prz: [], ile: 999, nowa: null }); s.ogn.push(304);
  podroz(s).then(() => { const t = setInterval(() => { if (PDR !== s) return clearInterval(t); if (tryb === 'gra' && S.ogn && !S.pokaz && !S.stoj) { clearInterval(t); otworzTablice(1); } }, 200); });
}
function testPrzycisk(co) {
  if (!PDR || !PDR.okno) return; dzw('kulka');
  if (co === 'runy') { if (tryb === 'gra' && S.ogn) otworzTablice(1); return; }
  if (co === 'potwory') { const m = S.mag; let n = 0; for (let q = 0; q < 200 && n < 5; q++) { const k = random() * 2 * PI, r = los(130, 230), x = m.x + cos(k) * r, y = m.y + sin(k) * r * .75; if (wolno(x, y, 26) && wolno(x + 24, y, 20) && wolno(x - 24, y, 20)) { wrog(n < 3 ? 'szkielet' : n < 4 ? 'widmo' : 'nagrobek', x, y, .3 + n * .1); n++; } } return; }
  sprzatnijLoty(); if (co === 'zero') { for (const k in ulep) delete ulep[k]; PDR.wyp = []; PDR.zuz = {}; } if (co === 'maks') for (const k of RUNY) ulep[k] = [2, 2]; if (co === 'wypal') { const k = PDR.r.find(q => q && !PDR.wyp.includes(q)); PDR.wyp = k ? [...PDR.wyp, k] : []; } wybrana = wybranaZ = wybranaRz = null; ruchome = true; rysTablice();
}
let logoMenu = null; const pokazTesty = () => store.get('fig_miejsca') ? store.get('fig_miejsca') === '1' : Q.has('test'); // skróty do testów włącza się w opcjach
/* Karta otwarta od dawna ma stary kod i szuka obrazków, których już nie ma. Dlatego w menu gra sprawdza, czy na stronie jest nowsza wersja, i sama ją wczytuje. */
const WERSJA = +(document.currentScript.src.match(/v=(\d+)/) || [])[1]; let sprawdzone = 0;
async function nowaWersja() {
  if ($('start').hidden || Date.now() - sprawdzone < 15000) return; sprawdzone = Date.now();
  try { const h = await (await fetch('index.html?t=' + sprawdzone, { cache: 'no-store' })).text(), n = +(h.match(/gra\.js\?v=(\d+)/) || [])[1]; if (!(n > WERSJA) || Q.get('w') === String(n) || $('start').hidden || !$('opcje').hidden) return; const q = new URLSearchParams(location.search); q.set('w', n); location.replace(location.pathname + '?' + q); } catch (e) {}
}
addEventListener('visibilitychange', () => { if (!document.hidden) nowaWersja(); }); addEventListener('pageshow', nowaWersja);
function pokazStart() { setTimeout(nowaWersja, 0); document.body.classList.remove('okno'); $('start').hidden = false; if (!logoMenu) { logoMenu = Logo.nowe($('start').querySelector('.tytul')); logoMenu.zapal(7); } logoMenu.gra(true); $('wybor').hidden = true; $('miejsca').hidden = !pokazTesty(); const s = czytaj(); $('podroz').textContent = s && (s.nr > 0 || s.kr > 0) && !s.koniec ? 'Dalej w podróż' : 'Podróż'; }
function koniecPodrozy() {
  const K = KRAINY[PDR.kr], n = KRAINY[PDR.kr + 1]; if (S.wygrana && !S.nast) { PDR.por = 0; if (n) { PDR.kr++; PDR.nr = 0; S.nast = 1; } else PDR.koniec = 1; } else if (!S.wygrana) PDR.por++; zapisz(); const w = S.wygrana, z = $('zebrane');
  $('koniec').querySelector('h2').textContent = w ? K.koniec : 'Mag leży'; $('jeszcze').textContent = w ? n ? 'Dalej' : 'Do menu' : KRAINA[PDR.nr].ognisko ? 'Do ogniska' : 'Jeszcze raz'; $('inna').textContent = w && !n ? 'Od nowa' : 'Do menu'; $('wynik').hidden = true;
  z.hidden = !w; z.innerHTML = w ? RUNY.map(r => `<img src="g/ru_${r}.webp?v=60" alt="" class="${PDR.runy.includes(r) ? '' : 'brak'}">`).join('') : ''; $('cdn').hidden = !w && !S.ile && !Object.keys(ulep).length; $('cdn').textContent = !w ? 'Monety i klejnoty zostają' : n ? 'Dalej: ' + n.nazwa : 'Próba: wkrótce';
}
function podrozStart() { // podpięcie przycisków; woła to gra.js, gdy wszystko jest już wczytane
  grzejMale();
  $('podroz').onclick = () => podroz(); $('walka').onclick = () => { $('start').hidden = true; $('wybor').hidden = false; };
  $('t_pasek').onclick = $('t_tab').onclick = e => { const b = e.target.closest('button'); if (b) testPrzycisk(b.dataset.t); };
  $('miejsca').innerHTML = '<button id="t_okno">Test ulepszeń</button>' + TESTY.map(([k, n, i]) => `<button data-k="${k}" data-e="${n}" aria-label="Test: ${KRAINY[k].nazwa}, miejsce ${n + 1}"><img src="g/${i}.webp?v=60" alt="" decoding="sync"></button>`).join('');
  $('miejsca').onclick = e => { const k = e.target.closest('button'); if (k) k.id === 't_okno' ? testOkna() : podroz(stanNa(+k.dataset.k, +k.dataset.e)); };
  $('wybierz').onclick = e => { const k = e.target.closest('button'); if (!k || !of_) return; const q = k.dataset.k; of_.wyb = of_.co !== 'kapelusz' && of_.wyb === q ? null : q; dzw('kulka'); rysOferte(); }; $('wez').onclick = wezOferte;
  for (const [b, co] of [['do_kapelusza', 'kapelusz'], ['do_ksiegi', 'ksiega']]) $(b).onclick = () => { sprzatnijLoty(); $('tablica').hidden = true; clearTimeout(rysTablice.c); $('duch').hidden = true; const p0 = przedTym, o = przyOgnisku; otworzOferte(co, () => { otworzTablice(o); przedTym = p0; }); };
  $('w_droge').onclick = () => ruchome && wypalone().length ? zamienRuny() : zamknijTablice(); $('do_ulepszen').onclick = otworzKuznie; $('k_wroc').onclick = zamknijKuznie; $('k_kup').onclick = kupU;
  $('k_karty').onclick = e => { const b = e.target.closest('button'); if (b && +b.dataset.i !== kartaU) { kartaU = +b.dataset.i; dzw('kulka'); rysKuznie(); } };
  // runę można przeciągnąć albo dotknąć jej, a potem miejsca
  const t = $('tablica'), cien = $('trzymana'), cel = q => q && q.closest('.gniazdo:not(:disabled)')?.dataset.g;
  $('rzeczy').onclick = e => { const k = e.target.closest('button'); if (!k) return; wybranaRz = wybranaRz === k.dataset.k ? null : k.dataset.k; wybrana = null; dzw('kulka'); rysTablice(); };
  t.addEventListener('pointerdown', e => { const z = e.target.closest('.wtorbie,.gniazdo'); if (!z || z.disabled || trzyma || auto) return; $('duch').hidden = true; wybranaRz = null; const g = z.dataset.g, r = g ? co_w(g) : z.dataset.r; trzyma = { id: e.pointerId, r, g, x: e.clientX, y: e.clientY, leci: 0 }; try { t.setPointerCapture(e.pointerId); } catch (x) {} });
  t.addEventListener('pointermove', e => { if (!trzyma || e.pointerId !== trzyma.id || !trzyma.r) return; if (!trzyma.leci && ruchome && hypot(e.clientX - trzyma.x, e.clientY - trzyma.y) > 9) { trzyma.leci = 1; wlozona = false; wybrana = trzyma.r; wybranaZ = trzyma.g || null; rysTablice(); cien.src = `g/ru_${trzyma.r}.webp?v=60`; cien.hidden = false; } if (trzyma.leci) { cien.style.left = e.clientX + 'px'; cien.style.top = e.clientY - 26 + 'px'; const n = cel(document.elementFromPoint(e.clientX, e.clientY - 26)) || null; if (n !== trzyma.nad) { gn(trzyma.nad)?.classList.remove('nad'); trzyma.nad = n; if (n && moznaWlozyc(trzyma.r, n, trzyma.g || null)) gn(n).classList.add('nad'); } } });
  t.addEventListener('pointerup', e => {
    if (!trzyma || e.pointerId !== trzyma.id) return; const { r, g, leci } = trzyma; trzyma = null; cien.hidden = true;
    if (leci) { const c = cel(document.elementFromPoint(e.clientX, e.clientY - 26)) || cel(document.elementFromPoint(e.clientX, e.clientY)); const P = { x: e.clientX, y: e.clientY - 26, w: 70 }; if (c && c !== g) wloz(r, c, g || null, P); else wrocRune(r, g || null, P); return; }
    if (kuznia) { if (r) { wybrana = r; wybranaZ = g || null; kartaU = naCo(); dzw('kulka'); rysTablice(); } return; } if (g && g[0] === 'r') blysnijRozdzke(+g[1]);
    if (g && wybrana && !wlozona && wybrana !== r && moznaWlozyc(wybrana, g, wybranaZ)) { wloz(wybrana, g, wybranaZ); return; } if (r) { wybrana = wybrana === r && wybranaZ === (g || null) && !wlozona ? null : r; wybranaZ = g || null; wlozona = false; dzw('kulka'); } rysTablice();
  });
  t.addEventListener('click', e => { if (e.detail) return; const q = e.target.closest('.wtorbie,.gniazdo'); if (!q) return; const g = q.dataset.g, r = g ? co_w(g) : q.dataset.r; if (g && wybrana && wybrana !== r && moznaWlozyc(wybrana, g, wybranaZ)) return wloz(wybrana, g, wybranaZ); if (r) { wybrana = r; wybranaZ = g || null; if (kuznia) kartaU = naCo(); } rysTablice(); }); // klawiatura
  t.addEventListener('pointercancel', () => { trzyma = null; cien.hidden = true; rysTablice(); });
}
