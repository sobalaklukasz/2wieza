'use strict';
/* Podróż: postęp, runy, duszki i tabliczka maga. Krainy są w krainy.js, magia i potwory w czary.js. Ten plik ładuje się przed gra.js i korzysta z jego funkcji dopiero w trakcie gry.
   Zasady: PODROZ.md i ZASADY_PODROZY.md. Jedna nowa rzecz na odcinek, po śmierci powrót do stołu bez strat. Kupcy są w kupcy.js. Tabliczka z runami jest w tablica.js. */
const RUNY = ['ogien', 'piorun', 'natura', 'zimno', 'woda', 'trucizna', 'swiatlo', 'smierc', 'kamien', 'wiatr'];
const OBOK = { ogien: 'podpala wroga', piorun: 'trafiony wróg mocniej obrywa', natura: 'łapie wroga w pnącza', zimno: 'spowalnia wroga', woda: 'pryska na wrogów obok', trucizna: 'zatruwa wroga', swiatlo: 'czasem bije podwójnie', smierc: 'leczy maga', kamien: 'odpycha wroga', wiatr: 'dobija ledwo żywych, oprócz bossów' }; // co runa daje obu sąsiednim różdżkom
let KRAINA = KRAINY[0].m; // miejsca krainy, w której teraz jest mag

/* ---------- postęp ---------- */
let PDR = null; // null = zwykły tryb testowy
const nowaPdr = () => ({ kr: 0, nr: 0, runy: [], r: [null, null, null], m: [null, null, null], p: [null, null], roz: 1, ob: 0, guz: 0, mie: {}, ulO: [], prp: {}, skl: {}, kup: Kupcy.losuj(), zet: 0, kap: '', czysta: 0, uzyte: 0, ksiega: [], dary: [], skrz: [], ile: 0, prz: [], por: 0, koniec: 0, wer: 4, kosci: Stolik.nowy() }); // mie: poziomy miejsc na tabliczce, ulO: ogniska, przy których już coś ulepszono
const monetZa = p => p.fale.flat().reduce((a, n) => a + (/[+!*]/.test(n[0]) ? 3 * M[goly(n)].mon : M[n].mon + (n === 'golem' ? 2 * M.golemik.mon : 0)), 0);
function stanNa(kr, nr) { // test: wszystko, co gracz miałby w tym miejscu
  const s = PDR = nowaPdr(), rzecz = () => { const k = losZ(Object.keys(RZECZY).filter(k => !T[k].minus && RZAD[k] < 4 + s.kr && uzyteczna(k) && !s.prz.some(q => GDZIE[q] === GDZIE[k]))); if (k) { s.prz.push(k); s.prp[k] = 1; } }; s.kr = kr; s.nr = nr; s.test = 1; s.zet = 999; let st = 0; // st: ile stołów z kulkami już było
  for (let a = 0; a <= kr; a++) KRAINY[a].m.forEach((p, i) => {
    if (a === kr && i >= nr) return; if (p.wieza && !a) s.runy.push('ogien'); if (p.runa) { if (p.runa === 'piorun') s.ob = 1; s.runy.push(p.runa); } s.ob = max(s.ob, p.ob || 0); if (p.boss && !a) s.roz = 2; if (p.dar === 'r2') s.roz = 3; if (p.ognisko) s.guz = max(s.guz, guzKr(a)); 
    ulozSam(); if (p.ognisko) { s.ulO.push(a * 100 + i); if (a > 1) st++; } if (p.oferta) { s.dary.push(a * 100 + i); } if (p.skrytka && a < kr) { s.skrz.push(a * 100 + i); rzecz(); } s.ile += monetZa(p);
  }); Stolik.dobierz(s, st); for (const R of czynne()) s.ksiega.push(R.id);
  return s;
}
const znaneR = () => { try { return JSON.parse(store.get('fig_ksiega') || '[]').filter(id => REAKCJE[id]); } catch (e) { return []; } }, razemR = l => [...new Set([...znaneR(), ...l])]; // odkryte reakcje zostają także po zaczęciu nowej Podróży
function zapisz() { if (!PDR) return; if (PDR.egz) { if (S && S.egz === PDR.egz) { const p = S.mapa[S.nr]; if (!p || p.stan !== 'walka' || !p.fale.length) { PDR.ile = S.ile; PDR.egz.zar = S.zar || 0; } /* walka po powrocie zaczyna się od nowa, więc jej monety jeszcze się nie liczą */ PDR.prz = przedmioty; if (!S.mag.pada) PDR.egz.hp = S.mag.hp; } return Egz.zapisz(); } PDR.ile = S.ile; PDR.prz = przedmioty; if (!PDR.test) store.set('fig_ksiega', JSON.stringify(razemR(PDR.ksiega))); store.set(PDR.test ? 'fig_test' : 'fig_podroz', JSON.stringify(PDR)); if (!PDR.test) store.usun('fig_kosci'); } // ikony testowe nie ruszają prawdziwej podróży
function czytaj() { // Podróż z kośćmi miała kiedyś osobny zapis; liczy się ten, który zaszedł dalej, a zapis bez kości dostaje je przy najbliższym stole
  const a = zapisany('fig_podroz'), b = zapisany('fig_kosci'); if (b) { delete b.test; b.ksiega = []; } const s = b && (!a || b.kr * 100 + b.nr > a.kr * 100 + a.nr) ? b : a; if (s) { s.kosci ||= Stolik.nowy(); s.guz = 0; } return s;
}
function zapisany(n) {
  try { let s = JSON.parse((store.get(n) || 'null').replace(/pustka\+swiatlo/g, 'swiatlo+wiatr').replace(/pustka/g, 'wiatr')); /* Pustkę zastąpił Wiatr */ if (!s || ![s.runy, s.r, s.m].every(Array.isArray)) return null; s = na4(na3(s)); s.kup ||= Kupcy.losuj(); s.zet ||= 0; if (s.koniec && s.kr < 4) { s.kr++; s.nr = s.koniec = s.por = 0; } if (s.kr === 4 && s.nr > 4 && !s.runy.includes('wiatr')) s.runy.push('wiatr'); s.kap = ''; /* darmowych kapeluszy już nie ma */ return KRAINY[s.kr] && KRAINY[s.kr].m[s.nr] ? s : null; } catch (e) { return null; } // zapis z czasów, gdy był tylko las, prowadzi dalej do bagna
}
function na3(s) { // starsze zapisy: ulepszenia run przechodzą na miejsca, w których te runy leżą
  const st = s.wer || 0, u = s.ulep || {}; s = { ...nowaPdr(), ...s }; if (st > 2) return s; s.runy = [...new Set(s.runy)]; s.mie = {}; ['r', 'm', 'p'].forEach((t, i) => (s[t] || []).forEach((k, n) => { const q = k && u[k] ? st ? u[k][+!!i] : Math.ceil((u[k][0] + u[k][1]) / 2) : 0; if (q) s.mie[t + n] = min(2, q); }));
  s.ksiega = (s.ksiega || []).filter(id => REAKCJE[id]); s.ulO = [...(s.ogn || [])]; if (s.kr && s.ob < 2) s.ob = 2; for (const k of ['ulep', 'wyp', 'zuz', 'ogn', 'nowa']) delete s[k]; s.wer = 3; return s;
}
async function podroz(s) {
  document.body.classList.toggle('okno', !!(s && s.okno)); $('opowiesc').hidden = true; PDR = s || czytaj() || nowaPdr(); if (PDR.koniec) PDR = nowaPdr(); const P = PDR; P.ksiega = P.test || P.egz ? Object.keys(REAKCJE) : razemR(P.ksiega); /* w testach cała księga jest odkryta */ Egz.przelicz(); const mE = P.egz && Egz.mapa(P); await wejdzDo(P.kr); if (mE) Egz.grafiki(mE); PDR = P; KRAINA = MIEJSCA = mE || KRAINY[P.kr].m; dodatkowe = []; przedmioty = [...P.prz]; ulep = {}; $('start').hidden = $('koniec').hidden = true; graj(P.nr); S.ile = P.ile; if (mE) { S.egz = P.egz; S.zar = P.egz.zar || 0; if (P.egz.hp) S.mag.hp = min(S.mag.max, P.egz.hp); } if (P.kr && !P.nr && !mE) S.tytul = { txt: KRAINY[P.kr].nazwa, d: 3.4 }; zapisz();
}
const obokR = i => [[0, 1], [0, 2], [1, 2]][i].filter(n => n < PDR.ob).map(n => PDR.m[n]).filter(Boolean); // runy, które sąsiadują z różdżką i
const latwiej = () => PDR && !PDR.egz ? max(.5, 1 - .12 * floor(PDR.por / 2)) : 1; // po każdych dwóch porażkach potwory mają mniej życia

/* ---------- ustawienie rzeczy na planszy ---------- */
function przygotuj() {
  for (const p of S.mapa) {
    p.proba = p.ognisko && p.runa && !PDR.runy.includes(p.runa) ? 1 : 0; if (p.wieza) postawWieze(p); rozstaw(p); if (p.ognisko && !p.proba) postawKowadlo(p);
    if (p.proba) S.rzeczy.push({ runa: p.runa, x: p.sr.x, y: p.sr.y - 6, z: 0, p, t: -.9 }); // runa leży pośrodku, a ognisko pojawi się po próbie na kukłach
    if (p.skr) { const o = PDR.skrz.includes(kluczM(p)); S.rzeczy.push(fig(o ? 'skrzynia_o' : 'skrzynia', p.skr.x, p.skr.y + 6, { p, t: -.9 })); S.glazy.push({ x: p.skr.x, y: p.skr.y + 6, r: 30 }); if (o) p.bSk.zamk = p.bSk.f = 0; }
  }
  if (PDR.runy.length && pustaR()) wypelnijR(+pustaR()[1]); // zapis z czasów, gdy nowa różdżka czekała pusta
}
function postawKowadlo(p) { if (PDR.kosci) return; // kowadło do ulepszeń stoi tuż przy ogniu, z dala od drogi, runy i gości
  const ox = p.sr.x, oy = p.sr.y - 20, naj = [[84, 6], [-84, 6], [80, -20], [-80, -20], [76, 28], [-76, 28]].map(([a, b], i) => { const x = ox + a, y = oy + b, d = q => hypot(q.x - x, (q.y - y) * 1.3), na = [[0, 0], [24, 0], [-24, 0], [0, 12]].every(q => p.zbior.has(poleNa(x + q[0], y + q[1]))); return { x, y, w: (na ? 0 : -999) + min(110, d(p.we)) + min(110, d(p.wy)) + S.rzeczy.filter(o => o.gosc && o.p === p).reduce((s, o) => s + min(0, d(o) - 112) * 3, 0) - i }; }).sort((a, b) => b.w - a.w)[0];
  S.rzeczy.push(fig('kowadlo', naj.x, naj.y, { p, t: -.75, waga: 5 })); S.glazy.push({ x: naj.x, y: naj.y, r: 17 });
}
function kuj(p) { const o = S.rzeczy.find(q => q.k === 'kowadlo' && q.p === p); if (o) o.kuj = 0; } // po ulepszeniu trzy uderzenia młota i dopiero potem gaśnie ogień
function postawWieze(p) { // ogromna Wieża stoi tuż za górną krawędzią polany, a mag z mistrzem pod jej drzwiami
  const c = round(p.sr.x / CW), j = min(...[...p.pola].filter(q => q[0] === c).map(q => q[1])), x = p.sr.x, gora = hy(j) - HH / 2, y = gora - 24, m = S.mag, [, wy, , sk] = FIG.wieza;
  for (const e of S.mapa) for (const l of e.las) l.oz = l.oz.filter(o => !(abs(o.x - x) < 200 + o.w * .4 && o.y > y - 130 && o.y < y + 112 + o.h * .95));
  S.rzeczy.push(fig('wieza', x, y, { t: -.75, waga: 9 })); const st = !p.final && p.wy.x > p.sr.x + 20 ? -1 : 1 /* mistrz stoi po przeciwnej stronie niż droga i pokazuje palcem, którędy iść */, w = { ...fig('mistrz', x + st * (p.final ? 160 : 118), hy(j) - 4, { t: -1.15, odb: st > 0 }) }; S.rzeczy.push(w); S.glazy.push({ x: w.x, y: w.y, r: 20 }, { x, y: y - 22, r: 96 });
  if (p.final) { S.wst = { t: 0, mistrz: w, p }; return; }
  m.x = x - st * 40; m.y = hy(j) + 16; S.szop.x = m.x - st * 122; S.szop.y = m.y + 14; const t = y - wy * sk + wid.h / 2 - 70; // na początku widać czubek Wieży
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
    if (o.kuj !== undefined) { const b = o.kuj; o.kuj += dt; for (const t of [.12, .42, .72]) if (b < t && o.kuj >= t) { bujnij(o, t > .5 ? 8 : 5); dzw('kuje'); for (let i = 0; i < 9; i++) S.okruchy.push({ x: o.x + los(-7, 7), y: o.y + 2, z: 40, vx: los(-95, 95), vy: los(-30, 30), vz: los(60, 190), o: 0, vo: los(-6, 6), r: los(1.5, 3), kol: i % 3 ? '#ffb84a' : '#fff0b0', t: 0 }); } if (o.kuj > 1) delete o.kuj; }
    if (o.k === 'skrzynia' && o.t > .4 && !m.pada && odl(o, m) < 105 && !o.p.bSk.zamk) otworzSkrzynie(o);
    if (o.dar && !o.p?.ognisko && !o.wziety && o.t > .34 && !S.stoj && !m.pada && odl(o, m) < 60 && tryb === 'gra') wezDar(o);
    if (o.runa && (!o.p?.ognisko || o.p.proba && o.p === p && p.stan === 'walka') && !o.krag && !o.lot && !o.nie && o.t > .34 && !S.stoj && !m.pada && odl(o, m) < 60 && tryb === 'gra') wezRune(o);
  }
  S.rzeczy = S.rzeczy.filter(o => !o.nie); ruszDuszki(dt); krokCzarow(dt, p); krokRzeczy(p); krokProby(dt, p); krokPsik(dt); if (S.wst) (S.wst.p.final ? final : wstep)(dt);
  // podpowiedź: gałka pojawia się dopiero, gdy ktoś długo stoi, chociaż ma dokąd iść
  const cel = S.rzeczy.find(o => (o.runa || o.dar && !o.wziety) && o.krag === undefined && !o.lot && (!o.p || o.p === p)); S.bezruch = !S.stoj && cel && !m.idzie ? (S.bezruch || 0) + dt : 0; S.podp = S.bezruch > 2.4 ? cel : null;
}
const czekaNaRune = p => p.wieza || p.dar && !p.ognisko && !maDar(p.dar); // walka zaczyna się dopiero po podniesieniu znaleziska

/* ---------- początek: kichnięcie ---------- */
const HISTORIA = [[.6, 4.6, 'W Wieży leży dziesięć żywiołów i nikt ich nigdy nie odkurza.'], [4.9, 8.6, 'Dziś pilnuje ich uczeń, który ma katar.']];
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
  const k = o.runa, m = S.mag; PDR.runy.push(k); dzw('dar'); if (!o.p) { o.wlot = { t: 0, d: .5, n: 0, x: o.x, y: o.y, z: 9 }; PDR.r[0] = k; m.wsuwa = { n: 0, t: .5 }; PDR.nr = 1; dalej(S.mapa[S.nr]); S.wst = null; zapisz(); return; } // pierwsza runa po kichnięciu
  if (!PDR.ob) { PDR.ob = 1; nowe_g = 'm0'; } const z = S.zalozona = zalozRune(k); o.wlot = { t: 0, d: .5, n: z.i, x: o.x, y: o.y, z: 9 }; m.wsuwa = { n: z.i, t: .5 }; zapisz();
  napis(m, W[k].nazwa, 1.3, 1); S.potem = { t: 1.1, f: () => postawKukly(o.p) };
}
/* Nowa runa: mag od razu ją zakłada, próbuje na trzech kukłach i dopiero wtedy pojawia się ognisko, przy którym wszystko można przestawić. */
function zalozRune(k) { // pusta różdżka, potem taka, która powtarza runę, a jak nie ma innej, to ostatnia; zdjęta runa idzie w wolne miejsce obok
  const r = PDR.r, n = PDR.roz, m = PDR.m, byl = { r: [...r], m: [...m] }; let i = [0, 1, 2].findIndex(q => q < n && !r[q]); if (i < 0) i = [2, 1, 0].find(q => q < n && r.some((x, y) => y < n && y !== q && x === r[q])) ?? n - 1;
  const st = r[i]; r[i] = k; const w = m.findIndex((q, j) => j < PDR.ob && !q); if (st && w >= 0 && !PDR.kosci && !r.slice(0, n).includes(st)) m[w] = st; return { k, i, st, byl };
}
function szeregKukiel(p) { // piorun: kukły stoją jedna za drugą, każda dalej od maga, żeby było widać, że prąd przechodzi z pierwszej na następne
  const m = S.mag, dob = q => abs(q.x - m.x) < wid.w / 2 - 44 && abs(q.y - m.y) < wid.h * .3 && [[0, 0], [28, 0], [-28, 0], [0, 20]].every(([a, b]) => wolno(q.x + a, q.y + b, 22)) && wPolanie(p, q) && hypot(p.sr.x - q.x, p.sr.y - 20 - q.y) >= 62 && !S.rzeczy.some(o => o.gosc && hypot(o.x - q.x, o.y - q.y) < 60); let naj = null, ile = 1e9;
  for (let i = 0; i < 2500; i++) {
    const s = random() < .5 ? -1 : 1, a = { x: m.x - s * los(20, 130), y: m.y + los(-110, 60) }, da = odl(a, m); if (da < 105 || da > 175 || !dob(a)) continue; const b = { x: a.x + s * los(66, 105), y: a.y - los(10, 80) }, c = { x: b.x + s * los(66, 105), y: b.y - los(-45, 60) }, ab = odl(a, b), bc = odl(b, c), db = odl(b, m), dc = odl(c, m);
    if (ab > 165 || bc > 165 || db < da + 35 || dc < da + 60 || odl(a, c) < ab + 15 || !dob(b) || !dob(c)) continue; const w = abs(da - 130) + abs(ab - 135) * .5 + abs(bc - 135) * .5 + abs(hypot(b.x - a.x, b.y - a.y) - hypot(c.x - b.x, c.y - b.y)) * .6 + max(0, a.y - m.y) * .7; if (w < ile) { ile = w; naj = [a, b, c]; }
  } return naj;
}
function rzadKukiel(p) { // kamień: kukły stoją w jednej linii i mają za sobą miejsce, żeby głaz przetoczył się po wszystkich i wszystkie przesunął
  const m = S.mag, dob = q => abs(q.x - m.x) < wid.w / 2 - 72 && abs(q.y - m.y) < wid.h * .3 && [[0, 0], [26, 0], [-26, 0], [0, 18]].every(([a, b]) => wolno(q.x + a, q.y + b, 22)) && wPolanie(p, q) && hypot(p.sr.x - q.x, p.sr.y - 20 - q.y) >= 58 && !S.rzeczy.some(o => o.gosc && hypot(o.x - q.x, o.y - q.y) < 60); let naj = null, ile = -1e9;
  for (let i = 0; i < 1500; i++) { const k = random() * 2 * PI, o = los(88, 104), l = los(44, 54), P = r => ({ x: m.x + cos(k) * r, y: m.y + sin(k) * r }), t = [P(o), P(o + l), P(o + 2 * l)]; if (odl(P(o + 2 * l + 70), m) > 310 || !t.every(dob)) continue; /* po przesunięciu różdżki dalej sięgają do ostatniej */ let za = 0; while (za < 90 && wolno(P(o + 2 * l + za + 15).x, P(o + 2 * l + za + 15).y)) za += 15; const c = za - max(0, sin(k)) * 40 - o * .2; if (c > ile) { ile = c; naj = t; } } return naj;
}
const KUK_HP = { piorun: 1, natura: .9, woda: .4, trucizna: .22, zimno: .2, swiatlo: .18, kamien: .24, smierc: .16, wiatr: .14 };
function postawKukly(p) {
  const m = S.mag, st = [], nk = PDR.r[S.zalozona?.i ?? 0], rzad = nk === 'piorun' ? szeregKukiel(p) : nk === 'kamien' ? rzadKukiel(p) : null; for (let n = 1; n < 4; n++) {
    let naj = rzad ? rzad[n - 1] : null, ile = 1e9; if (!naj) for (let q = 0; q < 260; q++) { const a = random() * 2 * PI, r = los(110, 215), x = m.x + cos(a) * r, y = m.y + sin(a) * r * .85; if (![[0, 0], [28, 0], [-28, 0], [0, 20]].every(([a, b]) => wolno(x + a, y + b, 22)) || !wPolanie(p, { x, y }) || abs(x - m.x) > wid.w / 2 - 44 || st.some(o => hypot(o.x - x, (o.y - y) * FL) < 84) || hypot(p.sr.x - x, p.sr.y - 20 - y) < 62 || S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 60)) continue; const c = abs(hypot(x - m.x, y - m.y) - 150) + max(0, y - m.y) * .7; if (c < ile) { ile = c; naj = { x, y }; } }
    if (!naj) continue; st.push(naj); wrog('kukla' + n, naj.x, naj.y, .1 + n * .16); const kk = S.wrogowie[S.wrogowie.length - 1]; kk.hp = kk.max *= KUK_HP[nk] ?? 1; /* strzela jedna różdżka, więc kukły są słabsze */ Object.assign(kk, { x0: naj.x, y0: naj.y });
  } p.proba = 2; S.duszki = []; m.co = {}; napis(S.szop, 'Wypróbuj ją!', 2.2);
}
function krokProby(dt, p) {
  const m = S.mag; if (p.proba === 2 && !S.potem && !S.wrogowie.some(w => !w.pada)) { p.proba = 0; kamienOgniska(p); postawKowadlo(p); S.ogn = { p, x: p.sr.x, y: p.sr.y - 20, t: -.6, gas: null, po: 1, d0: 0 }; } // zaraz potem mag kicha (krokPsik)
  const o = S.ogn; if (o && o.po && o.p === p && o.t < .6) { const d = hypot(m.x - o.x, m.y - o.y) || 1; if (d < 98) { const v = 190 * dt, x = (m.x - o.x) / d, y = (m.y - o.y) / d; for (const [a, b] of [[x, y], [0, 1], [x < 0 ? -1 : 1, 0], [-x, y]]) if (wolno(m.x + a * v, m.y + b * v)) { m.x += a * v; m.y += b * v; break; } } } // ogień nie spada na maga
}
const podchodzi = m => { const o = S.ogn; if (!o.po) return true; const d = odl(m, o); if (o.t < .8 || d > o.d0) o.d0 = d; return d < o.d0 - 16; }; // ognisko po próbie otwiera się dopiero, gdy ktoś sam do niego podejdzie
/* Kichnięcie przy stole: po próbie nowej runy, a tam, gdzie runy nie ma, gdy mag podejdzie. Żywioły wypadają ze wszystkich różdżek i lądują na stole, dlatego przy stole układa się je od nowa.
   Do końca układania różdżki na planszy są puste (S.puste), ale w zapisie nic się nie zmienia. S.psik: { o: stół, t, l: lecące żywioły } */
const doKichniecia = () => !!(PDR && PDR.kosci && !PDR.okno && S.ogn && S.ogn.gas === null && !S.ogn.byl && !(S.psik && S.psik.o === S.ogn && S.psik.t > 2.4));
function krokPsik(dt) {
  const o = S.ogn, m = S.mag; let q = S.psik; if (q && q.o !== o) q = S.psik = null; if (S.puste && (!q || S.wrogowie.some(w => !w.pada))) { S.puste = 0; rozdzki().forEach((r, i) => r && iskry(i)); } /* do walki nikt nie idzie z pustymi różdżkami */
  if (!q) { if (!doKichniecia() || tryb !== 'gra' || o.t < (o.po ? .9 : .5) || S.stoj || S.potem || m.pada || m.t < .34 || !o.po && odl(m, o) > 175) return; S.stoj = 1; m.z = 0; q = S.psik = { o, t: 0, l: [] }; }
  const p = q.t, od = hypot(m.x - o.x, m.y - o.y) || 1; if (p < 2.2 && od < 165) { const v = (p < 1.05 ? 55 : 230) * dt, x = (m.x - o.x) / od, y = (m.y - o.y) / od; for (const [a, b] of [[x, y], [0, 1], [x < 0 ? -1 : 1, 0]]) if (wolno(m.x + a * v, m.y + b * v)) { m.x += a * v; m.y += b * v; break; } } // robi krok w tył, a kichnięcie go odrzuca, więc dymki nie zasłaniają blatu
  q.t += dt; if (!p) { napis(m, 'A… a…', 1.1); dzw('wdech'); } if (q.t < 1.05) m.a = -11 * min(1, q.t / .8) + sin(S.t * 55) * 1.1 * min(1, q.t * 2);
  if (p < 1.05 && q.t >= 1.05) {
    m.a = 0; napis(m, 'PSIK!', 1.1, 1); dzw('kich'); trzes = 9; bujnij(m, 20); kurz(m.x, m.y, 2); S.szop.pod = .001; const r = PDR.r.slice(0, PDR.roz).map((k, i) => k && { k, x0: m.x + CZUB[i][0], y0: m.y - CZUB[i][1], s0: 46 }).filter(Boolean), l = [...r, ...PDR.runy.filter(k => !r.some(z => z.k === k)).map(k => ({ k, x0: m.x, y0: m.y - 48, s0: 34 }))].slice(0, 8);
    q.l = tasuj(l).map((z, i) => { const a = PI * (l.length < 2 ? .5 : .04 + .92 * i / (l.length - 1)); return { ...z, x1: o.x + cos(a) * 45, y1: o.y - 62 + sin(a) * 16, t: -.05 * i, d: los(.6, .8), h: los(70, 120), ob: los(-9, 9), po: 0 }; }); S.puste = 1;
  }
  for (const z of q.l) { const b = z.t; z.t += dt; if (z.t >= z.d) { z.po += dt; if (b < z.d) { dzw('stuk', .7); trzes = max(trzes, 1.5); } } }
  if (p < 2.4 && q.t >= 2.4) { S.stoj = 0; napis(S.szop, PDR.kr || PDR.egz ? 'Na zdrowie!' : 'Wszystko spadło na stół!', 2.4); dzw('szop'); }
}
function rysPsik(lista) { // lecą łukiem, malejąc, a na blacie leżą przy kościach
  if (S.psik) for (const [i, z] of S.psik.l.entries()) { if (z.t < 0) continue; const f = min(1, z.t / z.d), s = z.s0 + ((S.psik.l.length < 5 ? 38 : 31) - z.s0) * f, x = z.x0 + (z.x1 - z.x0) * f, y = z.y0 + (z.y1 - z.y0) * f - z.h * sin(f * PI) - (f < 1 ? 0 : 7 * abs(sin(min(1, z.po / .3) * PI))), im_ = I['zy_' + z.k]; if (im_) lista.push([f < 1 ? z.y0 + 400 : S.psik.o.y + 1 + z.y1 / 1e4 + i / 1e6, () => { poswiata(x, y, s * (.8 - .15 * f), W[z.k].kol, f < 1 ? .7 : .5); g.save(); g.translate(x, y); g.rotate(f < 1 ? z.ob * z.t : z.ob * z.d); g.drawImage(im_, -s / 2, -s / 2 * im_.height / im_.width, s, s * im_.height / im_.width); g.restore(); }]); }
}
function otworzSkrzynie(o) {
  o.k = 'skrzynia_o'; bujnij(o, 10); o.pod = .001; dzw('stuk', 1.3); dzw('dar'); PDR.skrz.push(kluczM(o.p)); const k = znalezione(); if (!k) { S.ile += 30; zapisz(); return; }
  S.rzeczy.push({ rzecz: k, x: o.x, y: o.y + 1, z: 34, t: .34, d: 4.6 }); napis({ x: o.x, y: o.y, z: 104 }, [tl(T[k].nazwa) + (lvR(k) > 1 ? ' ' + RZYM[lvR(k)] : ''), POZR[k][lvR(k) - 1]], 4.6); zapisz();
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
  trafRzeczy(w); if (b.re || !b.dod || w.pada) return;
  for (const k of new Set(b.dod)) {
    const n = licz(b.dod, k), u = b.dodU?.[k] ?? 1; if (w.pada) return; // n = 2: ta sama runa z obu stron różdżki
    if (k === 'ogien') podpal(w, 2.6, 2 * n * (1 + .5 * KR()) * u);
    if (k === 'piorun') { w.nael = 3; w.naM = 1 + (n > 1 ? .5 : .28) * u; }
    if (k === 'zimno') { w.wolny = 1.8; w.wolM = .55 - .25 * (u - 1); if (n > 1 && random() < .12) zamroz(w, 1); }
    if (RUNY.indexOf(k) > 3) dodatkiNowe(w, b, k, n);
    if (k === 'natura' && !(w.pnCd > S.t)) { w.pnCd = S.t + 3.6 - .8 * (n - 1); w.pnacza = (w.m.boss ? .45 : 1.3) * (n > 1 ? 1.5 : 1) * u; if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = 0; w.a = 0; } dzw('pnacza'); }
  }
}
function przywolaj(b, nr) {
  const m = S.mag; if (S.duszki.filter(d => d.zyje > 0 && d.nr === nr).length >= b.ile) return false; const k = nr % 2 ? -1 : 1; let x = m.x, y = m.y; for (const [a, c] of [[k * 46, 16], [-k * 46, 16], [0, 40], [0, -34]]) if (wolno(m.x + a, m.y + c, 10)) { x = m.x + a; y = m.y + c; break; }
  laz('e_liscie'); S.duszki.push(fig(nowyDuszek(), x, y, { b, nr, zyje: b.zyje, sk: .85 * (b.skD || 1), czeka: .1, t: .12, waga: .7 })); m.ts = 0; m.ks = k; dzw('natura'); return true;
}
function ruszDuszki(dt) {
  for (const d of S.duszki) {
    if (d.ozyw) d.wyn = min(1, (d.wyn ?? 1) + dt * 1.5); /* wstaje do końca także wtedy, gdy walka już się skończyła */ d.tr += dt; if (d.znika !== undefined) { d.znika += dt; const f = min(1, d.znika / .3); d.sk = d.sk0 * (1 - f * f); d.r = d.r0 * (1 - f * f); d.z = 20 * f; if (f >= 1) d.nie = 1; continue; } if (d.t < .34) { d.t += dt; if (d.t >= .34) { bujnij(d, 7); kurz(d.x, d.y, .7); } continue; }
    d.zyje -= dt; if (d.zyje <= 0 && !d.skacze) { const n = /^duszek(\d)/.exec(d.k); if (!n) { d.nie = 1; kurz(d.x, d.y, 1.4); if (d.wlos) Moce.rozsyp(d); continue; } d.znika = 0; d.sk0 = d.sk; d.r0 = d.r; d.a = 0; S.liscie.push({ n: n[1] - 1, x: d.x, y: d.y, t: -.14, k: random() < .5 ? -1 : 1, w: 34 + 9 * min(1.8, d.sk) }); if (S.liscie.length > 40) S.liscie.shift(); continue; }
    const h = d.skacze;
    if (h) { h.t += dt; const f = min(1, h.t / h.d), e = f * f * (3 - 2 * f); d.x = h.x0 + (h.x - h.x0) * e; d.y = h.y0 + (h.y - h.y0) * e; d.z = h.h * sin(f * PI) ** .75 + (h.z0 || 0) * (1 - f); d.a = 11 * sign(h.x - h.x0 || 1) * sin(f * PI);
      if (f >= 1) { d.skacze = null; d.z = d.a = 0; d.czeka = .16; const w = h.w; if (w) { d.czeka = .34; bujnij(d, 9); if (w.ciern) spal(w); else if (zywy(w) && odl(w, d) < w.r + 48) { traf(w, d.b.sila, sign(w.x - d.x) || 1); if (!d.wlos) znak(w, 'natura'); dodatki(w, d.b); czystaMagia(w, d.b); dzw('stuk', .7); } } } continue; }
    if ((d.czeka -= dt) > 0) continue; const c = celStrzalu(d.x, d.y, 420, d.b), m = S.mag;
    if (!c && odl(d, m) < 95) { d.czeka = .3; continue; } const g = c || m, k = atan2(g.y - d.y, g.x - d.x), o = hypot(g.x - d.x, g.y - d.y), bl = c && odl(d, c) < c.r + 66, l = bl ? max(0, o - (c.r + 13)) : min(o, 102);
    let x = d.x + cos(k) * l, y = d.y + sin(k) * l; if (!bl) for (const q of [0, .6, -.6, 1.2, -1.2]) { const X = d.x + cos(k + q) * l, Y = d.y + sin(k + q) * l; if (wolno(X, Y, 10)) { x = X; y = Y; break; } }
    d.skacze = { x0: d.x, y0: d.y, x, y, t: 0, d: bl ? .24 : .27, h: bl ? 34 : 24, w: bl ? c : null };
  }
  S.duszki = S.duszki.filter(d => !d.nie); for (const q of S.liscie) q.t += dt;
}

/* ---------- rysowanie ---------- */
function rysLiscie(lista) { // duszek zwija się w liść, liść opada, kołysząc się, i zostaje na ziemi
  const i = laz('e_liscie'); if (!i) return; const sw = i.width / 4, sh = i.height;
  for (const q of S.liscie) { if (q.t < 0 || abs(q.x - kam.x) > 420 || abs(q.y - kam.y) > 620) continue;
    const f = min(1, q.t / 1.25), z = 34 * (1 - f * f), h = q.w * sh / sw, kol = (1 - f) * sin(q.t * 7), s = min(1, q.t / .22), rys = () => { g.save(); g.translate(q.x + 13 * kol, q.y - z); g.rotate(.55 * kol); g.scale(q.k * s, s); g.drawImage(i, q.n * sw, 0, sw, sh, -q.w / 2, -h / 2, q.w, h); g.restore(); };
    if (f < 1) { rysCien(q.x + 13 * kol, q.y, z, q.w * .3 * s); lista.push([q.y + 2, rys]); } else { rysCien(q.x, q.y + 1, 0, q.w * .36); rys(); } }
}
function rysPodroz(lista) {
  rysKlucz(lista); rysPsik(lista);
  for (const o of S.rzeczy) {
    if (o.t < 0) continue; if (o.dar) { rysDar(o, lista); continue; }
    if (o.k) { if (o.k !== 'wieza') cienFig(o); lista.push([o.y - (o.k === 'wieza' ? 12 : 0), () => rysFig(o)]); continue; }
    if (o.rzecz) { const f = min(1, (o.t - .34) / .45), z = o.z * f + 4 * sin(S.t * 3), al = min(1, (o.d + .34 - o.t) * 3); if (al <= 0) { o.nie = 1; continue; } lista.push([o.y + 400, () => zeton(I['t_' + o.rzecz], o.x, o.y - z - 34, 54 * (.4 + .6 * f), al)]); continue; }
    const na = !o.krag && !o.lot && !o.wlot && o.krag === undefined, ws = o.wlot ? min(1, o.wlot.t / o.wlot.d) ** 2 : 0, spad = o.t < .34 ? (1 - (o.t / .34) ** 2) * (o.krag === undefined ? 260 : 0) : 0, z = o.z + spad + (na ? 9 + 4 * sin(S.t * 2.6) : 0), r = 60 * (1 - .5 * ws), kol = W[o.runa]?.kol || '#a7b3d8';
    if (na && o.t > .34) { const R = 74 + 6 * sin(S.t * 3), c = g.createRadialGradient(0, 0, 6, 0, 0, R); c.addColorStop(0, kol + 'aa'); c.addColorStop(1, kol + '00'); g.save(); g.translate(o.x, o.y); g.scale(1, .55); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
    if (!o.wlot) rysCien(o.x, o.y, z, 17); lista.push([o.y + (o.wlot ? 400 : 0), () => { const i = I['zy_' + o.runa]; if (o.wlot) poswiata(o.x, o.y - z - 20, 40, kol, .8); g.save(); g.globalAlpha = min(1, max(0, o.t) / .15); g.translate(o.x, o.y - z - 20); if (o.lot && o.obrot) g.rotate(o.obrot * o.lot.t); g.drawImage(i, -r / 2, -r / 2, r, r * i.height / i.width); g.restore(); }]);
  }
}
function rysPnacza(f, przod) { if (!(f.pnacza > 0) || f.pada) return; const i = I[przod ? 'pnacza_p' : 'pnacza'], w = f.r * 3.6, h = w * i.height / i.width, s = min(1, f.pnacza * 5); g.globalAlpha = s; g.drawImage(i, f.x - w / 2, przod ? f.y + f.r * .62 - h * s : f.y - h * .55, w, przod ? h * s : h); g.globalAlpha = 1; }
/* Dymek szopa: uszy na górze, po bokach pierścienie z ogona, a ogonek dymku ma ciemny koniec. Środek zostaje gładki i jasny, żeby napis był czytelny. */
const DS = { l: 142, gora: 15, wys: 160.5 }; // malowany dymek „Maska”: futrzany koniec ma l px, ciemny środek zaczyna się na wysokości gora i ma wys px
function dymekSzopa(w, h, q) { // dwa futrzane końce i rozciągany środek, więc mieści się każdy napis; q = gdzie jest ogonek
  const i = I.dymek_szopa, k = h / DS.wys, y = -h - DS.gora * k, H = i.height * k, L = DS.l * k; q = max(-w / 2 + L + 10, min(w / 2 - L - 10, q));
  g.drawImage(i, DS.l, 0, i.width - 2 * DS.l, i.height, -w / 2 + L - .6, y, w - 2 * L + 1.2, H); g.drawImage(i, 0, 0, DS.l, i.height, -w / 2, y, L, H); g.drawImage(i, i.width - DS.l, 0, DS.l, i.height, w / 2 - L, y, L, H);
  g.beginPath(); g.moveTo(q - 10, 1); g.lineTo(q + 1, 15); g.lineTo(q + 10, 1); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#1c1219'; g.stroke(); g.fillStyle = '#fcdcd3'; g.fill();
}
function rysNapisy() {
  for (const n of S.napisy) {
    if (n.t < 0 || n.f.pada) continue; const f = n.f, H = f.k ? FIG[f.k][1] * FIG[f.k][3] * (f.sk || 1) : 0, sk = min(1, n.t / .12) * min(1, (n.d - n.t) / .15), y = f.y - (f.z || 0) - H - (f === S.szop ? 18 : 12), r = n.duzy ? 32 : 21; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${r + 2}px ${CZCION}`; let w = g.measureText(n.txt[0]).width; if (n.txt[1]) { g.font = '600 17px Texturina,Georgia,serif'; w = max(w, g.measureText(n.txt[1]).width); }
    const szop = f === S.szop; const dw = szop && n.txt[1] ? 12 : 0 /* dwie linie szopa potrzebują zapasu, żeby nie wchodziły na futro */, h = r + 18 + (n.txt[1] ? 19 : 0) + dw; w += szop ? (dw ? 22 : 12) + (dw ? 2 * DS.l : 224) * h / DS.wys : 26; const lim = wid.w / 2 - w / 2 - 6, x = max(kam.x - lim, min(kam.x + lim, f.x)); g.translate(x, y); g.scale(.6 + .4 * sk, .6 + .4 * sk); g.globalAlpha = sk; if (n.duzy) g.rotate(-.06 + .02 * sin(S.t * 60));
    const karta = (d, kol) => { g.fillStyle = kol; g.beginPath(); g.roundRect ? g.roundRect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d, 7 + d) : g.rect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d); g.fill(); }; if (!szop) { g.save(); g.translate(2, 5); karta(1, '#02030e99'); g.restore(); } if (szop) dymekSzopa(w, h, f.x - x); else { karta(1.5, '#8a6f47'); karta(0, '#e9dcc0'); }
    if (f.k && !szop) { g.fillStyle = '#e9dcc0'; const q = f.x - x; g.beginPath(); g.moveTo(q - 7, -1); g.lineTo(q + 7, -1); g.lineTo(q, 9); g.fill(); }
    g.fillStyle = szop ? '#ffeed8' : '#2a1d33'; g.font = `800 ${r + 2}px ${CZCION}`; g.fillText(n.txt[0], 0, -h + 9 + r / 2 + 1 + dw / 2); if (n.txt[1]) { g.font = '600 17px Texturina,Georgia,serif'; g.fillText(n.txt[1], 0, -15 - dw / 2); } g.restore();
  }
}
function rysPodpowiedz(w, h, s) { // pokazuje gest: przeciągnij palcem w stronę runy
  if (!S.podp || palec || sterTyp !== 'palec') return; const a = atan2(S.podp.y - S.mag.y, S.podp.x - S.mag.x), f = (S.t * .75) % 1, e = min(1, f * 1.8), k = e * e * (3 - 2 * e), al = min(1, (S.bezruch - 2.4) * 2) * (f > .82 ? (1 - f) / .18 : 1), x = w / 2, y = h * .76;
  g.globalAlpha = al * .85; g.drawImage(I.gal_podst, x - 52, y - 52, 104, 105); g.drawImage(I.gal_kulka, x - 26 + cos(a) * 34 * k, y - 26 + sin(a) * 34 * k, 52, 53); g.globalAlpha = 1;
}

/* ---------- ekrany ---------- */
const TESTY = [[0, 0, 'zy_ogien'], [0, 4, 'zy_piorun'], [0, 8, 'zy_natura'], [0, 9, 'krolowa'], [1, 0, 'slimak'], [1, 4, 'zy_woda'], [1, 8, 'zy_trucizna'], [1, 9, 'krolzab'], [2, 0, 'kulka'], [2, 4, 'zy_zimno'], [2, 9, 'kroltroli'], [3, 0, 'szkielet'], [3, 9, 'wampir'], [4, 0, 'zbroja'], [4, 9, 'kolos'], [4, 10, 'wieza']]; // skróty do testów: kraina, miejsce, obrazek
function testPrzycisk(co) {
  if (!PDR || !PDR.okno) return; dzw('kulka');
  if (co === 'runy') { if (tryb === 'gra' && S.ogn) Stolik.otworz(); return; }
  if (co === 'sklep') { if (tryb === 'gra') Kupcy.nast(); return; }
  if (co === 'potwory') { const m = S.mag; let n = 0; for (let q = 0; q < 200 && n < 5; q++) { const k = random() * 2 * PI, r = los(130, 230), x = m.x + cos(k) * r, y = m.y + sin(k) * r * .75; if (wolno(x, y, 26) && wolno(x + 24, y, 20) && wolno(x - 24, y, 20)) { wrog(n < 3 ? 'szkielet' : n < 4 ? 'widmo' : 'nagrobek', x, y, .3 + n * .1); n++; } } return; }
  sprzatnijLoty(); if (co === 'zero') PDR.mie = {}; if (co === 'maks') for (const q of GNIAZDA) PDR.mie[q.g] = 2; if (co === 'losuj') { const l = tasuj(Object.values(REAKCJE)); let naj = null, ile = -1; for (const A of l.slice(0, 12)) for (const [a, b] of [[A.a, A.b], [A.b, A.a]]) for (const B of l) for (const c of [B.a, B.b]) { if ((c === B.a ? B.b : B.a) !== a) continue; const u = { r: [A.k, B.k, null], m: [a, b, c] }, C = l.find(R => R.k !== A.k && R.k !== B.k && para(R.a, R.b) === para(b, c)); const n = 2 + !!C; if (n > ile) { ile = n; naj = { ...u, r: [A.k, B.k, C ? C.k : l[0].k] }; } } if (naj) { PDR.r = naj.r; PDR.m = naj.m; } odkryj(); swieza = null; } wybrana = miejsce = null; rysTablice();
}
let logoMenu = null; const pokazTesty = () => store.get('fig_miejsca') ? store.get('fig_miejsca') === '1' : Q.has('test'); // skróty do testów włącza się w opcjach
/* Karta otwarta od dawna ma stary kod i szuka obrazków, których już nie ma. Dlatego w menu gra sprawdza, czy na stronie jest nowsza wersja, i sama ją wczytuje. */
const WERSJA = +(document.currentScript.src.match(/v=(\d+)/) || [])[1]; let sprawdzone = 0;
async function nowaWersja() {
  if ($('start').hidden || Date.now() - sprawdzone < 15000) return; sprawdzone = Date.now();
  try { const h = await (await fetch('index.html?t=' + sprawdzone, { cache: 'no-store' })).text(), n = +(h.match(/gra\.js\?v=(\d+)/) || [])[1]; if (!(n > WERSJA) || Q.get('w') === String(n) || $('start').hidden || !$('opcje').hidden) return; const q = new URLSearchParams(location.search); q.set('w', n); location.replace(location.pathname + '?' + q); } catch (e) {}
}
addEventListener('visibilitychange', () => { if (!document.hidden) nowaWersja(); }); addEventListener('pageshow', nowaWersja);
const menuEgz = () => { // do zaczętego egzaminu wraca się z menu; po przejściu Podróży to egzamin jest głównym, złotym przyciskiem na górze
  const P = $('podroz'), E = $('egzamin'), D = $('do_egz'); E.hidden = !Egz.otwarty(); D.hidden = !Egz.trwa(); const l = Egz.poPodrozy() ? [D, E, P] : [P, D, E], gl = l.find(b => !b.hidden);
  for (const b of l) { $('miejsca').before(b); b.classList.toggle('zloto', b === gl); b.classList.toggle('drewno', b !== gl); }
};
function pokazStart() { setTimeout(nowaWersja, 0); $('opowiesc').hidden = true; /* wyjście w trakcie opowieści */ document.body.classList.remove('okno'); $('start').hidden = false; if (!logoMenu) { logoMenu = Logo.nowe($('start').querySelector('.tytul')); } /* litery zapala ekran ładowania */ logoMenu.gra(true); $('wybor').hidden = true; $('miejsca').hidden = !pokazTesty(); menuEgz(); $('t_odnowa').textContent = 'Podróż od nowa'; const s = czytaj(); $('podroz').textContent = s && (s.nr > 0 || s.kr > 0) && !s.koniec ? 'Dalej w podróż' : 'Podróż'; }
const BOSSY = ['krolowa', 'krolzab', 'kroltroli', 'wampir', 'kolos'];
function koniecPodrozy() {
  if (PDR.egz) return Egz.koniec(); if (S.wygrana && PDR.kr === 4 && !S.nast && !PDR.test) store.set('fig_egzamin', '1'); // skończona Podróż otwiera Egzamin
  const K = KRAINY[PDR.kr], n = KRAINY[PDR.kr + 1]; if (S.wygrana && !S.nast) { PDR.por = 0; if (n) { PDR.kr++; PDR.nr = PDR.koniec = 0; S.nast = 1; } else PDR.koniec = 1; } else if (!S.wygrana) PDR.por++; zapisz(); const w = S.wygrana, z = $('zebrane'), fin = w && !n; if (fin) { $('koniec').className = 'final'; $('fin_o').src = 'g/final.webp?v=216'; } $('pokonany').hidden = !w || fin; if (w && !fin) $('pokonany').src = `g/${BOSSY[KRAINY.indexOf(K)]}_z.webp?v=216`;
  $('koniec').querySelector('h2').textContent = w ? K.koniec : 'Mag leży'; $('jeszcze').textContent = w ? n ? 'Dalej' : 'Do menu' : KRAINA[PDR.nr].ognisko ? 'Do stołu' : 'Jeszcze raz'; $('inna').textContent = w && !n ? 'Od nowa' : 'Do menu'; $('wynik').hidden = true;
  z.hidden = !w || fin; z.innerHTML = w ? RUNY.map(r => `<img src="g/zy_${r}.webp?v=216" alt="" class="${PDR.runy.includes(r) ? '' : 'brak'}">`).join('') : ''; $('cdn').hidden = !w && !S.ile; $('cdn').textContent = !w ? 'Monety i ulepszenia zostają' : n ? 'Dalej: ' + n.nazwa : 'Żywioły wróciły. Ktoś musi je odkurzyć.';
}
function podrozStart() { // podpięcie przycisków; woła to gra.js, gdy wszystko jest już wczytane
  $('podroz').onclick = () => podroz(); $('egzamin').onclick = () => Egz.otworz(); $('do_egz').onclick = () => Egz.wroc(); Egz.podepnij(); grzejMale(); /* po podepnij, bo wtedy wiadomo, kto jest wybrany */
  $('t_pasek').onclick = $('t_tab').onclick = e => { const b = e.target.closest('button'); if (b) testPrzycisk(b.dataset.t); };
  $('miejsca').innerHTML = '<button id="t_stol">Stół z kośćmi</button><button id="t_muz">Muzyka</button><button id="t_odnowa">Podróż od nowa</button>' + TESTY.map(([k, n, i]) => `<button data-k="${k}" data-e="${n}" aria-label="Test: ${KRAINY[k].nazwa}, miejsce ${n + 1}"><img src="g/${i}.webp?v=216" alt="" decoding="sync"></button>`).join('') + Kupcy.KUPCY.map(k => `<button data-s="${k.id}" aria-label="Test kupca: ${k.n}"><img src="g/ps_${k.id}.webp?v=216" alt="" decoding="sync"></button>`).join('');
  $('miejsca').onclick = e => { const k = e.target.closest('button'); if (k) k.dataset.s ? Kupcy.sam(k.dataset.s) : k.id === 't_stol' ? Stolik.sam() : k.id === 't_muz' ? location.href = 'muzyka.html' : k.id === 't_odnowa' ? k.textContent !== tl('Na pewno?') ? (k.textContent = 'Na pewno?', dzw('stuk')) : podroz(nowaPdr()) : podroz(stanNa(+k.dataset.k, +k.dataset.e)); };
  $('wybierz').onclick = e => { const k = e.target.closest('button'); if (!k || !of_) return; const q = k.dataset.k; if (of_.co === 'wybor') { of_.wyb = q; dzw('kulka'); for (const b of $('wybierz').children) b.setAttribute('aria-checked', b.dataset.k === q); return; } of_.wyb = of_.co !== 'kapelusz' && of_.wyb === q ? null : q; dzw('kulka'); rysOferte(); }; $('wez').onclick = wezOferte;
  podepnijTablice(); Kupcy.podepnij(); Stolik.podepnij();
}
