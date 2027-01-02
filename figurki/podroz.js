'use strict';
/* Podróż: postęp, runy, duszki i tabliczka maga. Krainy są w krainy.js, magia i potwory w czary.js. Ten plik ładuje się przed gra.js i korzysta z jego funkcji dopiero w trakcie gry.
   Zasady: PODROZ.md i ZASADY_PODROZY.md. Jedna nowa rzecz na odcinek, po śmierci powrót do stołu bez strat. Kupcy są w kupcy.js. Tabliczka z runami jest w tablica.js. */
const RUNY = ['ogien', 'piorun', 'natura', 'zimno', 'woda', 'trucizna', 'swiatlo', 'smierc', 'kamien', 'wiatr'];
const OBOK = { ogien: 'podpala wroga', piorun: 'trafiony wróg mocniej obrywa', natura: 'łapie wroga w pnącza', zimno: 'spowalnia wroga', woda: 'pryska na wrogów obok', trucizna: 'zatruwa wroga', swiatlo: 'czasem bije podwójnie', smierc: 'leczy maga', kamien: 'odpycha wroga', wiatr: 'dobija ledwo żywych, oprócz bossów' }; // co runa daje obu sąsiednim różdżkom
let KRAINA = KRAINY[0].m; // miejsca krainy, w której teraz jest mag
if (window.DEMO) Demo.mapa();

/* ---------- postęp ---------- */
let PDR = null; // null = zwykły tryb testowy
const nowaPdr = bezLosu => ({ zyc12: 1, kr: 0, nr: 0, ...(bezLosu ? { runy: zywiolyP(), zst: 'ogien' } : zywiolyG()), r: [null, null, null], m: [null, null, null], s: [null], p: [null, null], roz: 1, ob: 0, guz: 0, mie: {}, ulO: [], skl: {}, kup: Kupcy.losuj(), zet: 0, kap: '', czysta: 0, uzyte: 0, ksiega: [], dary: [], skrz: [], ile: 0, prz: [], por: 0, koniec: 0, wer: 5, uk: 1, kosci: Kosci.nowe(), c1: 1, ...(window.DEMO ? Demo.nowa() : null) }); // c1: od v241 trzecia różdżka jest w jaskini, a czar na cmentarzu; mie: poziomy miejsc na tabliczce, ulO: ogniska, przy których już coś ulepszono
const monetZa = p => Math.round(monF(p.fale.flat()) * (p.monM ?? 1));
function stanNa(kr, nr) { // test: wszystko, co gracz miałby w tym miejscu; kości zdobyte po ostatnim stole czekają w kubku
  const s = PDR = nowaPdr(1) /* miejsca testowe mają zawsze te same żywioły */, kub = [], rzecz = () => { const k = losZ(Object.keys(RZECZY).filter(k => uzyteczna(k) && !s.prz.some(q => GDZIE[q] === GDZIE[k]))); if (k) s.prz.push(k); }; s.kr = kr; s.nr = nr; s.test = 1; s.zet = 0; let ile = 0, zl = 0, st = 0; s.r[0] = 'ogien'; // ile zwykłych i złotych kości gracz już rzucił i przy ilu stołach
  for (let a = 0; a <= kr; a++) KRAINY[a].m.forEach((p, i) => {
    if (a === kr && i >= nr) return; if (p.fale.length && Kosci.daje(i, KRAINY[a].m)) kub.push({ ...Kosci.kosc(losZ(s.runy), random, 1, s.runy), n: a * 100 + i }); for (let q = 0; q < (p.kos || 0); q++) kub.push({ ...Kosci.kosc(losZ(s.runy), random, 0, s.runy), n: a * 100 + i }); s.ob = max(s.ob, p.ob || 0); if (p.boss && !a) s.roz = 2; if (p.dar === 'r2') s.roz = 3; if (p.ognisko) s.guz = max(s.guz, guzKr(a));
    if (p.ognisko) { s.ulO.push(a * 100 + i); st++; for (const d of kub.splice(0)) if (d.z) zl++; else ile++; } if (p.oferta) { s.dary.push(a * 100 + i); } if (p.skrytka && a < kr) { s.skrz.push(a * 100 + i); rzecz(); } s.ile += monetZa(p);
  }); if (!kr && !nr) s.r[0] = null; else Kosci.dobierz(s, ile, zl); Object.assign(s.kosci, { kub, n: st }); for (const R of czynne()) s.ksiega.push(R.id);
  return s;
}
const znaneR = () => { try { return JSON.parse(store.get('fig_ksiega') || '[]').filter(id => REAKCJE[id]); } catch (e) { return []; } }, razemR = l => [...new Set([...znaneR(), ...l])]; // odkryte reakcje zostają także po zaczęciu nowej Podróży
function zapisz(wchodzi) { if (!PDR || Dalej.po(PDR)) return; if (PDR.nk) return Nk.zapisz(wchodzi); Nowi.monety(); if (PDR.egz) { if (S && S.egz === PDR.egz) { const p = S.mapa[S.nr]; if (!p || !/walka|zdobycz/.test(p.stan) || !p.fale.length || PDR.zd) { const l = floor(Zapis.lezy() * (100 + max(-90, rz('mon'))) / 100); /* monety, które jeszcze leżą, też są zarobione */ PDR.ile = S.ile + l; PDR.egz.zar = (S.zar || 0) + l; } /* walka po powrocie zaczyna się od nowa, więc jej monety jeszcze się nie liczą */ PDR.prz = przedmioty; if (!S.mag.pada) PDR.egz.hp = S.mag.hp; } return Egz.zapisz(); } PDR.ile = S.ile; PDR.prz = przedmioty; Zapis.miejsce(wchodzi); if (!PDR.test) store.set('fig_ksiega', JSON.stringify(razemR(PDR.ksiega))); const ok = PDR.test ? store.set('fig_test', JSON.stringify(PDR)) : Zapis.pisz(PDR.dal ? Dalej.BIEG : 'fig_podroz', JSON.stringify(PDR), [PDR.kr, PDR.dal && PDR.dal.n, (PDR.tu || PDR).nr].join()); if (!PDR.test && ok) store.usun('fig_kosci'); } // ikony testowe nie ruszają prawdziwej podróży
function czytaj() { // Podróż z kośćmi miała kiedyś osobny zapis; liczy się ten, który zaszedł dalej, a zapis bez kości dostaje je przy najbliższym stole
  const a = zapisany('fig_podroz'), b = zapisany('fig_kosci'); if (b) { delete b.test; b.ksiega = []; } const s = b && (!a || b.kr * 100 + b.nr > a.kr * 100 + a.nr) ? b : a; if (s) { s.guz = 0; if (s.kr || s.nr) store.set('fig_wstep', '1'); /* kto zaszedł dalej, ten widział wstęp */ } return s;
}
function zapisany(n) { return Zapis.czytaj(n, odczyt); }
function odczyt(t, k) { // t: tekst zapisu, k: jego kopia, z której zapis.js bierze popsute pola
  let s = JSON.parse(t.replace(/pustka\+swiatlo/g, 'swiatlo+wiatr').replace(/pustka/g, 'wiatr')); /* Pustkę zastąpił Wiatr */ if (!(s = Zapis.ksztalt(s, k))) return null; s = na4(na3(naUklad(s))); s.kup ||= Kupcy.losuj(); s.zet ||= 0; if (s.koniec && s.dal) Dalej.nast(s); if (s.koniec && s.kr < 4 && !window.DEMO) { s.kr++; s.nr = s.koniec = s.por = 0; } if (!s.kr && s.nr > 9 && !s.egz && !s.tu && !window.DEMO) { s.kr = 1; s.nr = s.por = 0; s.roz = max(2, s.roz); } /* golem stał kiedyś za bossem lasu */ s.kap = ''; /* darmowych kapeluszy już nie ma */ Kosci.stary(s); if (!s.c1 && !s.egz) { if (s.kr === 2 && s.roz === 3) (s.kosci.nau ||= {}).srod = 1; s.c1 = 1; } /* w jaskini miał już czar, więc go nie traci */ return Zapis.napraw(s, k); // zapis z czasów, gdy był tylko las, prowadzi dalej do bagna
}
function naUklad(s) { // zapis sprzed v302, gdy kraina miała trzy stoły i targi: mag staje na początku miejsca, które w nowej mapie odpowiada staremu
  if (s.uk || s.egz || s.nk || s.dal || s.okno || window.DEMO) return s; const kr = s.kr || 0, nowe = kr ? n => n > 8 ? n - 1 : n : n => [0, 1, 2, 3, 3, 5, 6, 6, 6][n] ?? n, t = s.tu, wBossie = s.zd === kr * 100 + 9, stol = kr ? 8 : 3; s.uk = 1;
  if (t && !s.koniec) { s.ile = Math.max(s.ile || 0, t.ile || 0); if (t.zeb) s.zeb = { ...t.zeb }; if (t.nr > s.nr && kr && t.nr === 8) s.nr = 8; } const n0 = s.nr; if (!s.koniec) s.nr = nowe(n0 || 0); delete s.tu; delete s.targ; if (wBossie) s.zd = kr * 100 + s.nr; else delete s.zd;
  if (Array.isArray(s.ulO)) s.ulO = s.ulO.filter(k => Math.floor(k / 100) !== kr || k % 100 < stol); if (s.kosci && Array.isArray(s.kosci.kub)) for (const d of s.kosci.kub) if (d && Math.floor(d.n / 100) === kr) d.n = kr * 100; return s; // kości kupione przed zmianą zostają w kubku
}
function na3(s) { // starsze zapisy: ulepszenia run przechodzą na miejsca, w których te runy leżą
  const st = s.wer || 0, u = s.ulep || {}, bezS = !Array.isArray(s.s); s = { ...nowaPdr(1), kosci: null, ...s }; if (bezS) delete s.s; /* zapis sprzed v252: żywioł na środek daje mu Srodek.stary */ /* bez tego zapis sprzed kości dostawał pustą półkę zamiast przeróbki w Kosci.stary */ if (st > 2) return s; s.runy = [...new Set(s.runy)]; s.mie = {}; ['r', 'm', 'p'].forEach((t, i) => (s[t] || []).forEach((k, n) => { const q = k && u[k] ? st ? u[k][+!!i] : Math.ceil((u[k][0] + u[k][1]) / 2) : 0; if (q) s.mie[t + n] = min(2, q); }));
  s.ksiega = (s.ksiega || []).filter(id => REAKCJE[id]); s.ulO = [...(s.ogn || [])]; if (s.kr && s.ob < 2) s.ob = 2; for (const k of ['ulep', 'wyp', 'zuz', 'ogn', 'nowa']) delete s[k]; s.wer = 3; return s;
}
async function podroz(s) {
  if (s && s.egz && s.kr > 99 && !await Nk.przynies(s.kr)) return; if (Nk.zMech(s)) await Nk.przyniesM(s); // Egzamin: najpierw plik nowej krainy albo mechaniki starej
  Nk.cien(s); // w nowej krainie zapisy gracza są zasłonięte (nowekr.js)
  document.body.classList.toggle('okno', !!(s && s.okno)); $('opowiesc').hidden = true; PDR = s || czytaj() || nowaPdr(); if (PDR.koniec) PDR = nowaPdr(); if (!PDR.s) Srodek.stary(PDR); const P = PDR; Nowi.zamknij(); if (!P.test && !P.egz && !P.dal) Nowi.boss(P.kr); P.ksiega = P.test || P.egz ? Object.keys(REAKCJE) : razemR(P.ksiega); /* w testach cała księga jest odkryta */ Egz.przelicz(); const mE = P.egz ? Duo.miejsca() || Egz.mapa(P) : P.nk ? Nk.mapa(P) : Dalej.wejdz(P); P.las = Portal.ostatnie(P) ? 1 : 0; /* ostatnie miejsce Przygody jest w lesie, pod Wieżą */ await wejdzDo(krW(P)); if (mE && !P.nk) Egz.grafiki(mE); PDR = P; KRAINA = mE || KRAINY[P.kr].m; MIEJSCA = mE || Portal.miejsca(P); dodatkowe = []; przedmioty = [...P.prz]; ulep = {}; $('start').hidden = $('koniec').hidden = true; if (!P.zyc12) { P.zyc12 = 1; if (P.egz && P.egz.hp) P.egz.hp *= 2; if (P.tu && P.tu.hp) P.tu.hp = Math.ceil(P.tu.hp * 1.5); } /* zapis sprzed v271: mag miał 8 życia, a w Egzaminie 6 */ const tu = !P.egz && P.tu && P.tu.nr >= P.nr && P.tu; graj(tu ? tu.nr : P.nr); S.ile = tu ? tu.ile : P.ile; if (tu) { if (tu.zeb) P.zeb = { ...tu.zeb }; S.mag.hp = max(1, min(S.mag.max, tu.hp)); P.lad = tu.lad; } /* po przerwie: początek tego samego miejsca (zapis.js) */ if (P.egz) { S.egz = P.egz; S.zar = P.egz.zar || 0; if (P.egz.hp) S.mag.hp = min(S.mag.max, P.egz.hp); } if (P.kr && !S.od && !P.egz) S.tytul = { txt: krN(krW()).nazwa, d: 3.4 }; zapisz(); Logi.bieg();
}
const obokR = i => [[0, 1], [0, 2], [1, 2]][i].filter(n => n < PDR.ob).map(n => PDR.m[n]).filter(Boolean); // runy, które sąsiadują z różdżką i
const latwiej = () => PDR && !PDR.egz ? max(.5, 1 - .12 * floor(PDR.por / 2)) : 1; // po każdych dwóch porażkach potwory mają mniej życia

/* ---------- ustawienie rzeczy na planszy ---------- */
function przygotuj() {
  const przed = PDR.egz && PDR.egz.r1 && S.mapa[0].ognisko && !zgaszone(S.mapa[0]) && (PDR.kosci.kub.length || Kosci.wszystkie().length); // w Egzaminie różdżki zapełnia tylko gracz: stół jest przed nim i nie wypuści go z samymi pustymi
  if (!przed) Kosci.uzbroj(); Kosci.cofnij(kluczM(S.mapa[0])); // kości z aren, które gra się jeszcze raz, wracają na ziemię; tędy wchodzi się i z menu, i po porażce
  for (const p of S.mapa) {
    if (p.wieza) postawWieze(p); rozstaw(p); if (p.ognisko) postawKowadlo(p);
    if (p.skr) { const o = PDR.skrz.includes(kluczM(p)); S.rzeczy.push(fig(o ? 'skrzynia_o' : 'skrzynia', p.skr.x, p.skr.y + 6, { p, t: -.9 })); S.glazy.push({ x: p.skr.x, y: p.skr.y + 6, r: 30 }); if (o) p.bSk.zamk = p.bSk.f = 0; }
  }
  if (!przed && (PDR.nr || PDR.kr) && pustaR()) wypelnijR(+pustaR()[1]); // zapis z czasów, gdy nowa różdżka czekała pusta
}
function postawKowadlo(p) { if (PDR.kosci) return; // kowadło do ulepszeń stoi tuż przy ogniu, z dala od drogi, runy i gości
  const ox = p.sr.x + (p.stx || 0), oy = p.sr.y - 20, naj = [[84, 6], [-84, 6], [80, -20], [-80, -20], [76, 28], [-76, 28]].map(([a, b], i) => { const x = ox + a, y = oy + b, d = q => hypot(q.x - x, (q.y - y) * 1.3), na = [[0, 0], [24, 0], [-24, 0], [0, 12]].every(q => p.zbior.has(poleNa(x + q[0], y + q[1]))); return { x, y, w: (na ? 0 : -999) + min(110, d(p.we)) + min(110, d(p.wy)) + S.rzeczy.filter(o => o.gosc && o.p === p).reduce((s, o) => s + min(0, d(o) - 112) * 3, 0) - i }; }).sort((a, b) => b.w - a.w)[0];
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
    if (o.p && o.p.stan === 'czeka') continue; const q = o.t, roz = Nowa.wMapie(o); if (roz && q < -Nowa.WYB && odl(o, m) > 320) continue; /* różdżka czeka z wejściem, aż mag będzie blisko */ o.t += dt; if (o.tr !== undefined) o.tr += dt; if (o.pod) { o.pod += dt; if (o.pod > .24) o.pod = 0; }
    if (q < .34 && o.t >= .34 && !roz) { dzw(o.k === 'wieza' ? 'bum' : 'stuk', 1.1); kurz(o.x, o.y, o.k === 'wieza' ? 5 : 1.2); if (o.k === 'wieza') trzes = 11; else if (o.k) bujnij(o, 6); }
    if (o.lot) { o.lot.t += dt; const f = min(1, o.lot.t / o.lot.d); o.x = o.lot.x0 + (o.lot.x - o.lot.x0) * f; o.y = o.lot.y0 + (o.lot.y - o.lot.y0) * f; o.z = o.lot.z0 * (1 - f) + o.lot.h * sin(f * PI); if (f >= 1) { if (o.lot.znika) o.nie = 1; else { dzw('stuk', .7); kurz(o.x, o.y, .8); } o.lot = null; o.z = 0; } }
    if (o.wlot) { const l = o.wlot, C = CZUB[l.n]; l.t += dt; const f = min(1, l.t / l.d), e = f * f * (3 - 2 * f); o.x = l.x + (m.x + C[0] - l.x) * e; o.y = l.y + (m.y - l.y) * e; o.z = l.z + (m.z + C[1] - 20 - l.z) * e + 34 * sin(f * PI); if (f >= 1) { o.nie = 1; if (!m.wsuwa) { rozblyskR(l.n, W[o.runa].kol); dzw(o.runa); } } continue; }
    if (o.kuj !== undefined) { const b = o.kuj; o.kuj += dt; for (const t of [.12, .42, .72]) if (b < t && o.kuj >= t) { bujnij(o, t > .5 ? 8 : 5); dzw('kuje'); for (let i = 0; i < 9; i++) S.okruchy.push({ x: o.x + los(-7, 7), y: o.y + 2, z: 40, vx: los(-95, 95), vy: los(-30, 30), vz: los(60, 190), o: 0, vo: los(-6, 6), r: los(1.5, 3), kol: i % 3 ? '#ffb84a' : '#fff0b0', t: 0 }); } if (o.kuj > 1) delete o.kuj; }
    if (o.k === 'skrzynia' && o.t > .4 && !m.pada && odl(o, m) < 105 && !o.p.bSk.zamk) otworzSkrzynie(o);
    if (o.dar && (!o.p?.ognisko || /^r\d/.test(o.dar)) && !o.wziety && o.t > .34 && !S.stoj && !m.pada && odl(o, m) < 60 && tryb === 'gra') wezDar(o);
    if (o.runa && o.krag === undefined && !o.lot && !o.nie && o.t > .34 && !S.stoj && !m.pada && odl(o, m) < 60 && tryb === 'gra') wezRune(o);
  }
  S.rzeczy = S.rzeczy.filter(o => !o.nie); ruszDuszki(dt); krokCzarow(dt, p); krokRzeczy(p); Portal.krok(dt); if (S.wst) (S.wst.p.final ? final : wstep)(dt);
  // podpowiedź: gałka pojawia się dopiero, gdy ktoś długo stoi, chociaż ma dokąd iść
  const cel = S.rzeczy.find(o => (o.runa || o.dar && !o.wziety) && o.krag === undefined && !o.lot && (!o.p || o.p === p)); S.bezruch = !S.stoj && cel && !m.idzie ? (S.bezruch || 0) + dt : 0; S.podp = S.bezruch > 2.4 ? cel : null;
}
const czekaNaRune = p => p.wieza || p.dar && !maDar(p.dar); // walka zaczyna się, a stół otwiera, dopiero po podniesieniu znaleziska

/* ---------- początek: kichnięcie ---------- */
const HISTORIA = [[.6, 4.6, 'W Wieży leżą żywioły i nikt ich nigdy nie odkurza.'], [4.9, 8.6, 'Dziś pilnuje ich uczeń, który ma katar.']];
function pomin() { // dotknięcie we wstępie pomija tylko opowieść: za pierwszym razem jedno zdanie, a u kogoś, kto ją zna, całą. Kichnięcia nie da się ani pominąć, ani przyspieszyć (autor, 2026-12-31). 1: to dotknięcie nie steruje jeszcze magiem
  const w = S.wst, o = w.op; if (w.p.final || !o) return 0; if (o.t >= .6 /* wcześniej to drugie dotknięcie przycisku z menu */) { if (store.get('fig_wstep') === '1') w.cale = 1; else o.dalej = 1; } return 1;
}
function opowiesc(dt) { // kamera zjeżdża z czubka Wieży do maga, a na pergaminie stoją dwa zdania historii; dotknięcie idzie dalej
  const o = S.wst.op, m = S.mag, e = $('opowiesc'); if (o.dalej) { o.dalej = 0; o.t = (HISTORIA.find(h => o.t < h[0]) || [HISTORIA[1][1]])[0]; } o.t += dt * (S.wst.cale ? 9 : 1); // pominięta: kamera szybko zjeżdża, bez słów
  const f = min(1, max(0, (o.t - 1.4) / 5.6)), k = f * f * (3 - 2 * f); S.widok = { x: o.x + (m.x - o.x) * k, y: o.y + (m.y - 40 - o.y) * k };
  const h = S.wst.cale ? -1 : HISTORIA.findIndex(h => o.t >= h[0] && o.t < h[1]); if (h !== o.h) { o.h = h; e.hidden = h < 0; if (h >= 0) { e.innerHTML = `<span>${HISTORIA[h][2]}</span>`; dzw('karta'); } }
  if (o.t >= (S.wst.cale ? 7 : HISTORIA[1][1])) { e.hidden = true; S.widok = null; S.wst.op = null; }
}
function wstep(dt) {
  const w = S.wst, m = S.mag, p = w.p; if (w.op) return opowiesc(dt); if (m.t < .34 || p.stan !== 'walka') return;
  const q = w.t; w.t += dt; const min_ = t => q < t && w.t >= t;
  if (min_(.15)) { PDR.runy.filter(r => !PDR.r.includes(r) /* w demo dwie różdżki są już pełne */).forEach((r, i, l) => S.rzeczy.push({ runa: r, krag: i / l.length * 2 * PI, x: m.x, y: m.y, z: 50, t: -.3 - i * .06 })); dzw('dar'); }
  for (const o of S.rzeczy) if (o.krag !== undefined && !o.lot && !o.kost) { const a = o.krag + w.t * .9, R = 86 * min(1, max(0, (w.t - .15) * 2)); o.x = m.x + cos(a) * R; o.y = m.y + 6 + sin(a) * R * .5; o.z = 46 + 5 * sin(w.t * 3 + o.krag * 3); }
  if (min_(2.1)) { napis(m, 'A… a…', 1.1); dzw('wdech'); }
  if (w.t > 2.1 && w.t < 3.2) m.a = -11 * min(1, (w.t - 2.1) / .8) + sin(S.t * 55) * 1.1;
  if (min_(3.2)) {
    m.a = 0; napis(m, 'PSIK!', 1.1, 1); dzw('kich'); trzes = 11; bujnij(m, 20); kurz(m.x, m.y, 2.4); S.szop.pod = .001; w.mistrz.pod = .001; bujnij(w.mistrz, 9);
    const i = p.tr.reduce((a, q, n) => hypot(q.x - m.x, q.y - m.y) < hypot(p.tr[a].x - m.x, p.tr[a].y - m.y) ? n : a, 0); let c = p.sr; for (const q of [p.sr, ...p.tr.slice(i)]) { const d = hypot(q.x - m.x, (q.y - m.y) * FL); if (d > 120 && d < 300) { c = q; break; } }
    { const k = atan2(c.y - m.y, c.x - m.x); for (const d of [135, 120, 105, 150, 90]) { const q = [0, .4, -.4, .8, -.8, 1.3, -1.3, 2, -2].map(o => ({ x: m.x + cos(k + o) * d, y: m.y + sin(k + o) * d })).find(q => wolno(q.x, q.y, 26)); if (q) { c = q; break; } } } // blisko, żeby było ją widać na wąskim ekranie
    const l = S.rzeczy.filter(o => o.krag !== undefined), og = l.find(o => o.runa === PDR.zst) || l.find(o => o.runa === 'ogien') || l[0]; og.lot = { t: 0, d: .8, x0: og.x, y0: og.y, x: c.x, y: c.y, z0: og.z, h: 120 }; og.obrot = los(-9, 9); delete og.krag; og.t = 1; // pierwszy żywioł zostaje przy magu
    l.filter(o => o !== og).sort((a, b) => b.x - a.x).forEach((o, i, l) => { const a = PI * (.08 + .84 * i / (l.length - 1)), x = m.x + 8 * sign(w.mistrz.x - m.x) + cos(a) * 100, y = m.y + 14 + sin(a) * 42; o.obrot = los(-7, 7); o.lot = { t: 0, d: .6 + .05 * i, x0: o.x, y0: o.y, x, y, z0: o.z, h: 110 }; o.kost = { d: Kosci.kosc(o.runa), x, y, t: -.05 * i }; }); // każdy z pozostałych wpada do otwartej kości; stoją łukiem przed magiem, bliżej niż ogień
  }
  for (const o of S.rzeczy) if (o.kost) { // kość spada, zamyka się z żywiołem w środku i ucieka w świat
    const k = o.kost, b = k.t; k.t += dt; if (b < .24 && k.t >= .24) dzw('stuk', .8); if (!o.lot && !k.wsr) { k.wsr = k.t; dzw(o.runa); }
    if (k.wsr && k.t > k.wsr + .5 && k.kat === undefined) { k.kat = atan2((o.y - m.y) * 1.3, o.x - m.x) + los(-.15, .15); dzw('kulka'); o.lot = { t: 0, d: los(1, 1.3), x0: o.x, y0: o.y, x: m.x + cos(k.kat) * 620, y: m.y + sin(k.kat) * 760, z0: 0, h: los(110, 200), znika: 1 }; }
  }
  if (min_(4.5)) { napis(w.mistrz, ['Uciekły do kości!', 'Zbieraj je po walkach!'], 3.4); bujnij(w.mistrz, 8); }
  if (min_(4.9)) { S.stoj = 0; store.set('fig_wstep', '1'); }
}

/* ---------- znaleziska ---------- */
function wezRune(o) { // żywioł, który po kichnięciu został przy magu: od niego zaczyna się Podróż
  const k = o.runa, m = S.mag; dzw('dar'); o.wlot = { t: 0, d: .5, n: 0, x: o.x, y: o.y, z: max(9, o.z || 0) }; PDR.r[0] = k; if (!PDR.test && !window.DEMO) store.set('fig_zyw', JSON.stringify([k, ...PDR.runy])); m.wsuwa = { n: 0, t: .5, sam: 1 /* w demo druga i trzecia różdżka już są, więc nie mogą na chwilę zniknąć */ }; PDR.nr = 1; dalej(S.mapa[S.nr]); S.wst = null; zapisz(); Logi.wstep();
}
function otworzSkrzynie(o) {
  o.k = 'skrzynia_o'; bujnij(o, 10); o.pod = .001; dzw('stuk', 1.3); dzw('dar'); PDR.skrz.push(kluczM(o.p)); const k = znalezione(); if (!k) { for (let i = 0; i < 10; i++) S.monety.push({ ile: 3, x: o.x, y: o.y + 6, vx: los(-90, 90), vy: los(-20, 80), z: 30, vz: los(120, 220), t: 0 }); zapisz(); return; } // mag ma już wszystkie miejsca zajęte: w skrzyni są monety
  S.rzeczy.push({ rzecz: k, x: o.x, y: o.y + 1, z: 34, t: .34, d: 4.6 }); napis({ x: o.x, y: o.y, z: 104 }, [tl(T[k].nazwa), OPR[k]], 4.6); zapisz();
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
const szybDuszka = d => d.b.duszek && !d.b.srod ? 1 / skrotT() : 1; // duszek różdżki bije szybciej z szybkością ataku; duszek z latarni, z czaru na środku, wskrzeszony wróg i potworek Sztormira biją zawsze tak samo
function ruszDuszki(dt) {
  for (const d of S.duszki) {
    if (d.ozyw) d.wyn = min(1, (d.wyn ?? 1) + dt * 1.5); /* wstaje do końca także wtedy, gdy walka już się skończyła */ d.tr += dt; if (d.znika !== undefined) { d.znika += dt; const f = min(1, d.znika / .3); d.sk = d.sk0 * (1 - f * f); d.r = d.r0 * (1 - f * f); d.z = 20 * f; if (f >= 1) d.nie = 1; continue; } if (d.t < .34) { d.t += dt; if (d.t >= .34) { bujnij(d, 7); kurz(d.x, d.y, .7); } continue; }
    d.zyje -= dt; if (d.zyje <= 0 && !d.skacze) { const n = /^duszek(\d)/.exec(d.k); if (!n) { d.nie = 1; kurz(d.x, d.y, 1.4); if (d.wlos) Moce.rozsyp(d); continue; } d.znika = 0; d.sk0 = d.sk; d.r0 = d.r; d.a = 0; S.liscie.push({ n: n[1] - 1, x: d.x, y: d.y, t: -.14, k: random() < .5 ? -1 : 1, w: 34 + 9 * min(1.8, d.sk) }); if (S.liscie.length > 40) S.liscie.shift(); continue; }
    const h = d.skacze;
    if (h) { h.t += dt * szybDuszka(d); const f = min(1, h.t / h.d), e = f * f * (3 - 2 * f); d.x = h.x0 + (h.x - h.x0) * e; d.y = h.y0 + (h.y - h.y0) * e; d.z = h.h * sin(f * PI) ** .75 + (h.z0 || 0) * (1 - f); d.a = 11 * sign(h.x - h.x0 || 1) * sin(f * PI);
      if (f >= 1) { d.skacze = null; d.z = d.a = 0; d.czeka = .16; const w = h.w; if (w) { d.czeka = .34; bujnij(d, 9); if (w.ciern) spal(w); else if (zywy(w) && odl(w, d) < w.r + 48) { if (d.b.srod) Srodek.traf(w, d.b.sila, d.b, sign(w.x - d.x) || 1); else traf(Zr(w, 'natura'), d.b.sila, sign(w.x - d.x) || 1); if (!d.wlos) znak(w, 'natura'); if (!d.b.srod) dodatki(w, d.b); czystaMagia(w, d.b); dzw('stuk', .7); } } } continue; }
    if ((d.czeka -= dt * szybDuszka(d)) > 0) continue; const c = celStrzalu(d.x, d.y, 420, d.b), m = S.mag;
    if (!c && odl(d, m) < 95) { d.czeka = .3; continue; } const g = c || m, k = atan2(g.y - d.y, g.x - d.x), o = hypot(g.x - d.x, g.y - d.y), bl = c && odl(d, c) < c.r + 66, l = bl ? max(0, o - (c.r + 13)) : min(o, 102);
    let x = d.x + cos(k) * l, y = d.y + sin(k) * l; if (!bl) for (const q of [0, .6, -.6, 1.2, -1.2]) { const X = d.x + cos(k + q) * l, Y = d.y + sin(k + q) * l; if (wolno(X, Y, 10)) { x = X; y = Y; break; } }
    d.skacze = { x0: d.x, y0: d.y, x, y, t: 0, d: bl ? .24 : .27, h: bl ? 34 : 24, w: bl ? c : null };
  }
  S.duszki = S.duszki.filter(d => !d.nie); for (const q of S.liscie) q.t += dt; S.liscie = S.liscie.filter(q => q.t < LISC_PADA + LISC_LEZY);
}

/* ---------- rysowanie ---------- */
const LISC_PADA = 1.25, LISC_LEZY = 2; // ile liść opada i ile leży, w sekundach (autor, 2027-01-01: „niech znikają po 2 sekundach”)
function rysLiscie(lista) { // duszek zwija się w liść, liść opada, kołysząc się, leży chwilę i łagodnie znika
  const i = laz('e_liscie'); if (!i) return; const sw = i.width / 4, sh = i.height;
  for (const q of S.liscie) { if (q.t < 0 || abs(q.x - kam.x) > 420 || abs(q.y - kam.y) > 620) continue;
    const f = min(1, q.t / LISC_PADA), al = min(1, (LISC_PADA + LISC_LEZY - q.t) / .4), z = 34 * (1 - f * f), h = q.w * sh / sw, kol = (1 - f) * sin(q.t * 7), s = min(1, q.t / .22), rys = () => { g.save(); g.translate(q.x + 13 * kol, q.y - z); g.rotate(.55 * kol); g.scale(q.k * s, s); g.drawImage(i, q.n * sw, 0, sw, sh, -q.w / 2, -h / 2, q.w, h); g.restore(); };
    if (f < 1) { rysCien(q.x + 13 * kol, q.y, z, q.w * .3 * s); lista.push([q.y + 2, rys]); } else { rysCien(q.x, q.y + 1, 0, q.w * .36 * max(0, al)); g.save(); g.globalAlpha = max(0, al); rys(); g.restore(); } }
}
const KO_W = 30; function rysKost(o, lista) { // wstęp: żywioł wpada do otwartej kości, wieko się zamyka i kość toczy się przez powietrze poza ekran
  const k = o.kost, uc = k.kat !== undefined, i = I['zy_' + o.runa], o1 = Kostka.o1; if (k.t > 0) { const x = uc ? o.x : k.x, y = uc ? o.y : k.y, z = uc ? o.z : k.t < .24 ? (1 - (k.t / .24) ** 2) * 260 : 0, u = .32 * min(o1((k.t - .24) / .16), k.wsr ? 1 - o1((k.t - k.wsr) / .22) : 1), R = Kostka.Rf(k.d.g); Kostka.cien(g, x, y, z / Kostka.SA, KO_W); lista.push([y, () => z || uc ? Kostka.rys(g, k.d, uc && o.lot ? Kostka.razy(Kostka.przewrot([cos(k.kat), sin(k.kat)], o.lot.t * 11), R) : R, x, y, z / Kostka.SA, KO_W) : Kostka.otworz(g, k.d, x, y, u, KO_W, W[o.runa].kol)]); }
  if (!k.wsr && o.lot && i) { const f = min(1, o.lot.t / o.lot.d), r = 60 - 34 * f * f; lista.push([o.y + 1, () => { g.save(); g.translate(o.x, o.y - o.z - 20 * (1 - f)); g.rotate(o.obrot * o.lot.t); g.drawImage(i, -r / 2, -r / 2, r, r * i.height / i.width); g.restore(); }]); }
}
function rysPodroz(lista) {
  rysKlucz(lista); Portal.rys(lista);
  for (const o of S.rzeczy) {
    if (o.t < 0 && !Nowa.wMapie(o)) continue; if (o.dar) { rysDar(o, lista); continue; } if (o.kost) { rysKost(o, lista); continue; }
    if (o.k) { if (o.k !== 'wieza') cienFig(o); lista.push([o.y - (o.k === 'wieza' ? 12 : 0), () => rysFig(o)]); continue; }
    if (o.rzecz) { const f = min(1, (o.t - .34) / .45), z = o.z * f + 4 * sin(S.t * 3), al = min(1, (o.d + .34 - o.t) * 3); if (al <= 0) { o.nie = 1; continue; } lista.push([o.y + 400, () => zeton(I['t_' + o.rzecz], o.x, o.y - z - 34, 54 * (.4 + .6 * f), al)]); continue; }
    const na = !o.krag && !o.lot && !o.wlot && o.krag === undefined, ws = o.wlot ? min(1, o.wlot.t / o.wlot.d) ** 2 : 0, spad = o.t < .34 ? (1 - (o.t / .34) ** 2) * (o.krag === undefined ? 260 : 0) : 0, z = o.z + spad + (na ? 9 + 4 * sin(S.t * 2.6) : 0), r = 60 * (1 - .5 * ws), kol = W[o.runa]?.kol || '#a7b3d8';
    if (na && o.t > .34) { const R = 62 + 4 * sin(S.t * 3), c = g.createRadialGradient(0, 0, 6, 0, 0, R); c.addColorStop(0, kol + '50'); /* słabsza (autor, 2027-01-01) */ c.addColorStop(1, kol + '00'); g.save(); g.translate(o.x, o.y); g.scale(1, .55); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
    if (!o.wlot) rysCien(o.x, o.y, z, 17); lista.push([o.y + (o.wlot ? 400 : 0), () => { const i = I['zy_' + o.runa]; if (o.wlot) poswiata(o.x, o.y - z - 20, 40, kol, .8); g.save(); g.globalAlpha = min(1, max(0, o.t) / .15); g.translate(o.x, o.y - z - 20); if (o.lot && o.obrot) g.rotate(o.obrot * o.lot.t); g.drawImage(i, -r / 2, -r / 2, r, r * i.height / i.width); g.restore(); }]);
  }
}
function rysPnacza(f, przod) { if (!(f.pnacza > 0) || f.pada) return; const i = I[przod ? 'pnacza_p' : 'pnacza'], w = f.r * 3.6, h = w * i.height / i.width, s = min(1, f.pnacza * 5); g.globalAlpha = s; g.drawImage(i, f.x - w / 2, przod ? f.y + f.r * .62 - h * s : f.y - h * .55, w, przod ? h * s : h); g.globalAlpha = 1; }
/* Dymek szopa: uszy na górze, po bokach pierścienie z ogona, a ogonek dymku ma ciemny koniec. Środek zostaje gładki i jasny, żeby napis był czytelny. */
const DS = { l: 142, gora: 15, wys: 160.5 }; // malowany dymek „Maska”: futrzany koniec ma l px, ciemny środek zaczyna się na wysokości gora i ma wys px
function dymekSzopa(w, h, q, dol) { // dwa futrzane końce i rozciągany środek, więc mieści się każdy napis; q = gdzie jest ogonek
  const i = I.dymek_szopa, k = h / DS.wys, y = -h - DS.gora * k, H = i.height * k, L = DS.l * k; q = max(-w / 2 + L + 10, min(w / 2 - L - 10, q));
  g.drawImage(i, DS.l, 0, i.width - 2 * DS.l, i.height, -w / 2 + L - .6, y, w - 2 * L + 1.2, H); g.drawImage(i, 0, 0, DS.l, i.height, -w / 2, y, L, H); g.drawImage(i, i.width - DS.l, 0, DS.l, i.height, w / 2 - L, y, L, H);
  g.beginPath(); if (dol) { const t = -h - 2; g.moveTo(q - 10, t); g.lineTo(q + 1, t - 14); g.lineTo(q + 10, t); } else { g.moveTo(q - 10, 1); g.lineTo(q + 1, 15); g.lineTo(q + 10, 1); } g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#1c1219'; g.stroke(); g.fillStyle = '#fcdcd3'; g.fill();
}
function podSzopem(f, x, y, w, h) { // dymek nad szopem zakryłby maga: wtedy pokazuje się pod szopem, o ile tam nie zasłoni kości ani dołu ekranu
  const m = S.mag, na = (X, Y0, Y1, a, b, c) => abs(X - x) < w / 2 + a && Y0 < c && Y1 > b; if (m.pada || !na(m.x, m.y - 92, m.y, 24, y - h, y)) return 0; const a = f.y + 8, b = f.y + 26 + h;
  const cz = $('srodek').hidden ? 0 : $('srodek').getBoundingClientRect(), dol = cz && cz.width && abs(kam.x + ((cz.left + cz.right) / 2 - innerWidth / 2) / wid.s - x) < w / 2 + cz.width / 2 / wid.s + 8 ? 150 : 34; // dymek omija guzik czaru; gdy guzik jest z boku albo go nie ma, może zejść prawie na sam dół
  return b < kam.y + wid.h / 2 - dol && !na(m.x, m.y - 92, m.y, 24, a, b) && !(S.zdob && S.zdob.l.some(o => na(o.G.x, o.G.y - 70, o.G.y + 92, 44, a, b))) ? 1 : 0;
}
const zakrywaM = (f, x, y, w, h, dol) => { const m = S.mag, b = dol ? f.y + 26 + h : y; return !m.pada && abs(m.x - x) < w / 2 + 14 && m.y - 84 < b && m.y - 8 > b - h; };
function stronaDymka(n, f, x, y, w, h) { // mag w walce ciągle biega, więc dymek, który by go zakrył, przeskakuje na drugą stronę szopa, a gdy i tam nie ma miejsca, robi się przezroczysty
  if (n.dol === undefined) { n.dol = podSzopem(f, x, y, w, h); n.wid = 1; n.sp = S.t; } const dt = max(0, min(.1, S.t - n.sp)); n.sp = S.t; let zle = zakrywaM(f, x, y, w, h, n.dol); n.zle = zle ? (n.zle || 0) + dt : 0;
  if (n.zle > .15) { const d = n.dol ? 0 : podSzopem(f, x, y, w, h); if (d !== n.dol && !zakrywaM(f, x, y, w, h, d)) { n.dol = d; n.zm = S.t; zle = false; n.zle = 0; } } n.wid += ((zle ? .35 : 1) - n.wid) * min(1, dt * 12);
}
function rysNapisy() {
  for (const n of S.napisy) {
    if (n.t < 0 || n.f.pada) continue; const f = n.f, H = f.k ? FIG[f.k][1] * FIG[f.k][3] * (f.sk || 1) : 0, y = f.y - (f.z || 0) - H - (f === S.szop ? 18 : 12), r = n.duzy ? 32 : 21; let sk = min(1, n.t / .12) * min(1, (n.d - n.t) / .15); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${r + 2}px ${CZCION}`; let w = g.measureText(n.txt[0]).width; if (n.txt[1]) { g.font = '600 17px Texturina,Georgia,serif'; w = max(w, g.measureText(n.txt[1]).width); }
    const szop = f === S.szop; const dw = szop && n.txt[1] ? 12 : 0 /* dwie linie szopa potrzebują zapasu, żeby nie wchodziły na futro */, h = r + 18 + (n.txt[1] ? 19 : 0) + dw; w += szop ? (dw ? 22 : 12) + (dw ? 2 * DS.l : 224) * h / DS.wys : 26; const lim = wid.w / 2 - w / 2 - 6, x = max(kam.x - lim, min(kam.x + lim, f.x)); if (szop) { stronaDymka(n, f, x, y, w, h); if (n.zm) sk *= min(1, (S.t - n.zm) / .12); } g.translate(x, n.dol ? f.y + 26 + h : y); g.scale(.6 + .4 * sk, .6 + .4 * sk); g.globalAlpha = sk * (szop ? n.wid : 1) * (szop && S.kregi.some(k => k.typ === 'uwaga' && abs(k.x - x) < w / 2 + k.r && abs(k.y - (n.dol ? f.y + 26 + h / 2 : y - h / 2)) < h / 2 + k.r * .7) ? .5 : 1) /* przez dymek ma być widać czerwone koło */; if (n.duzy) g.rotate(-.06 + .02 * sin(S.t * 60));
    const karta = (d, kol) => { g.fillStyle = kol; g.beginPath(); g.roundRect ? g.roundRect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d, 7 + d) : g.rect(-w / 2 - d, -h - d, w + 2 * d, h + 2 * d); g.fill(); }; if (!szop) { g.save(); g.translate(2, 5); karta(1, '#02030e99'); g.restore(); } if (szop) dymekSzopa(w, h, f.x - x, n.dol); else { karta(1.5, '#8a6f47'); karta(0, '#e9dcc0'); }
    if (f.k && !szop) { g.fillStyle = '#e9dcc0'; const q = f.x - x; g.beginPath(); g.moveTo(q - 7, -1); g.lineTo(q + 7, -1); g.lineTo(q, 9); g.fill(); }
    g.fillStyle = szop ? '#ffeed8' : '#2a1d33'; g.font = `800 ${r + 2}px ${CZCION}`; g.fillText(n.txt[0], 0, -h + 9 + r / 2 + 1 + dw / 2); if (n.txt[1]) { g.font = '600 17px Texturina,Georgia,serif'; g.fillText(n.txt[1], 0, -15 - dw / 2); } g.restore();
  }
}
function rysPodpowiedz(w, h, s) { // pokazuje gest: przeciągnij palcem w stronę runy
  if (!S.podp || palec || sterTyp !== 'palec') return; const a = atan2(S.podp.y - S.mag.y, S.podp.x - S.mag.x), f = (S.t * .75) % 1, e = min(1, f * 1.8), k = e * e * (3 - 2 * e), al = min(1, (S.bezruch - 2.4) * 2) * (f > .82 ? (1 - f) / .18 : 1), x = w / 2, y = h * .76;
  g.globalAlpha = al * .85; g.drawImage(I.gal_podst, x - 52, y - 52, 104, 105); g.drawImage(I.gal_kulka, x - 26 + cos(a) * 34 * k, y - 26 + sin(a) * 34 * k, 52, 53); g.globalAlpha = 1;
}

/* ---------- ekrany ---------- */
const TESTY = [[0, 0, 'zy_ogien'], [0, 3, 'sk_kubek_p'], [0, 6, 'sk_kubek_p'], [0, 9, 'krolowa'], [1, 0, 'slimak'], [1, 4, 'sk_kubek_p'], [1, 8, 'krolzab'], [2, 0, 'kulka'], [2, 4, 'sk_kubek_p'], [2, 8, 'kroltroli'], [3, 0, 'szkielet'], [3, 4, 'sk_kubek_p'], [3, 8, 'wampir'], [4, 0, 'zbroja'], [4, 8, 'kolos'], [4, 9, 'wieza']]; // skróty do testów: kraina, miejsce, obrazek; kubek = stół
function testPrzycisk(co) {
  if (!PDR || !PDR.okno) return; dzw('kulka');
  if (co === 'runy') { if (tryb === 'gra' && S.ogn) Stolik.otworz(); return; }
  if (co === 'sklep') { if (tryb === 'gra') Kupcy.nast(); return; }
  if (co === 'potwory') { const m = S.mag; let n = 0; for (let q = 0; q < 200 && n < 5; q++) { const k = random() * 2 * PI, r = los(130, 230), x = m.x + cos(k) * r, y = m.y + sin(k) * r * .75; if (wolno(x, y, 26) && wolno(x + 24, y, 20) && wolno(x - 24, y, 20)) { wrog(n < 3 ? 'szkielet' : n < 4 ? 'widmo' : 'nagrobek', x, y, .3 + n * .1); n++; } } return; }
  sprzatnijLoty(); if (co === 'zero') PDR.mie = {}; if (co === 'maks') { for (const q of GNIAZDA) PDR.mie[q.g] = 2; PDR.mie.s0 = 2; } if (co === 'losuj') { const l = tasuj(Object.values(REAKCJE)); let naj = null, ile = -1; for (const A of l.slice(0, 12)) for (const [a, b] of [[A.a, A.b], [A.b, A.a]]) for (const B of l) for (const c of [B.a, B.b]) { if ((c === B.a ? B.b : B.a) !== a) continue; const u = { r: [A.k, B.k, null], m: [a, b, c] }, C = l.find(R => R.k !== A.k && R.k !== B.k && para(R.a, R.b) === para(b, c)); const n = 2 + !!C; if (n > ile) { ile = n; naj = { ...u, r: [A.k, B.k, C ? C.k : l[0].k] }; } } if (naj) { PDR.r = naj.r; PDR.m = naj.m; } odkryj(); swieza = null; } wybrana = miejsce = null; rysTablice();
}
let logoMenu = null; const pokazTesty = () => store.get('fig_miejsca') ? store.get('fig_miejsca') === '1' : Q.has('test'); // skróty do testów włącza się w opcjach
/* Karta otwarta od dawna ma stary kod i szuka obrazków, których już nie ma. Dlatego w menu gra sprawdza, czy na stronie jest nowsza wersja, i sama ją wczytuje. */
const WERSJA = +WYDANIE; let sprawdzone = 0;
async function nowaWersja() {
  if (window.DEMO || $('start').hidden || Date.now() - sprawdzone < 15000) return; sprawdzone = Date.now();
  try { const h = await (await fetch('index.html?t=' + sprawdzone, { cache: 'no-store' })).text(), n = +(h.match(/gra\.js\?v=(\d+)/) || [])[1]; if (!(n > WERSJA) || Q.get('w') === String(n) || $('start').hidden || !$('opcje').hidden) return; const q = new URLSearchParams(location.search); q.set('w', n); location.replace(location.pathname + '?' + q); } catch (e) {}
}
addEventListener('visibilitychange', () => { if (document.hidden) return; nowaWersja(); if (!$('start').hidden && logoMenu) menuEgz(); /* o północy zmienia się wyzwanie dnia */ }); addEventListener('pageshow', nowaWersja);
const wPrzygodzie = () => { const s = czytaj(); return !!s && (s.nr > 0 || s.kr > 0) && !s.koniec; };
const menuEgz = () => { // do zaczętego egzaminu wraca się z menu; po przejściu Podróży to egzamin jest głównym, złotym przyciskiem na górze
  const P = $('podroz'), E = $('egzamin'), D = $('do_egz'), jest = Egz.otwarty(); D.hidden = !Egz.trwa(); E.hidden = !jest; /* autor, 2026-12-30: przy zaczętym egzaminie są oba guziki, bo gracz może chcieć zacząć nowy; Przygoda ma jeden („Przygoda” albo „Wróć do przygody”), a „Gram dalej” nie ma */ const l = Egz.poPodrozy() ? [D, E, P] : [P, D, E], gl = l.find(b => !b.hidden);
  for (const b of l) { $('miejsca').before(b); b.classList.toggle('zloto', b === gl); b.classList.toggle('drewno', b !== gl); b.classList.toggle('dlugi', b === D || b === P && wPrzygodzie()); }
  const m = $('dzien_m'), d = $('dzien'); m.hidden = !jest || !D.hidden; if (!m.hidden) { $('miejsca').before(m); d.classList.toggle('zdane', Egz.dzien().ok); } // wyzwanie dnia: mały guzik obok, a po wygranej pieczęć; przy zaczętym egzaminie jest tylko w Egzaminie, żeby guziki nie wchodziły na obrazek
};
let menuOd = 0; // kiedy pokazało się menu
function pokazStart() { if ($('start').hidden) { menuOd = performance.now(); requestAnimationFrame(() => setTimeout(() => { menuOd = performance.now(); })); } /* liczy się od chwili, gdy menu naprawdę widać: samo otwarcie umie zająć 0,4 s */ setTimeout(nowaWersja, 0); $('opowiesc').hidden = true; /* wyjście w trakcie opowieści */ document.body.classList.remove('okno'); $('start').hidden = false; if (!logoMenu) { logoMenu = Logo.nowe($('start').querySelector('.tytul')); } /* litery zapala ekran ładowania */ logoMenu.gra(true); $('wybor').hidden = true; $('miejsca').hidden = !pokazTesty(); menuEgz(); $('t_odnowa').textContent = 'Przygoda od nowa'; $('podroz').textContent = wPrzygodzie() ? 'Wróć do przygody' : 'Przygoda'; }
const BOSSY = ['krolowa', 'krolzab', 'kroltroli', 'wampir', 'kolos'];
const UKL = { r0: [220, 92], r1: [76, 232], r2: [364, 232], m0: [99, 114], m1: [341, 114], m2: [220, 312] }; // te same miejsca co na stole, na kartce 392 × 324
function ukladHtml() { // koniec krainy: różdżki i runy, z którymi mag skończył, w takim samym kręgu i takich samych oprawach jak na stole, tylko trochę większych, żeby były czytelne w małym obrazku
  const K = 1.16, im_ = (n, x, y, w, h = w) => `<img src="${adr(`g/${n}.webp`)}" alt="" decoding="sync" style="position:absolute;left:${(x - 24 - w * K / 2) / 3.92}%;top:${(y - 40 - h * K / 2) / 3.24}%;width:${w * K / 3.92}%;height:${h * K / 3.24}%;object-fit:contain">`;
  return `<span style="grid-column:1/-1;justify-self:center;position:relative;display:block;width:clamp(100px,48dvh - 140px,196px);margin:5px 0;aspect-ratio:392/324"><i style="position:absolute;inset:16% 13.3%;border:4px solid #464f69;border-radius:36%/42%"></i>` + Object.entries(UKL).map(([g, [x, y]]) => {
    const r = g[0] === 'r', D = r ? 104 : 66, q = Kosci.co(g), l = q ? q[1] : 0; if (!Kosci.otw(g)) return im_(r ? 'wieko' : 'wieko_m', x, y, D).replace('style="', 'style="filter:brightness(.6);');
    return im_(`gn_${r ? 'd' : 'm'}${l + 1}`, x, y, D) + (!q ? '' : r ? im_(`gl_${q[0]}${l + 1}`, x, y - 8, 80, 110) : im_(l === 1 ? 'zy_' + q[0] : `zw_${q[0]}${l + 1}`, x, y - (l > 1 ? 2 : 0), [31, 40, 56][l]));
  }).join('') + '</span>';
}
WZORY.push([/^Znasz comba: (\d+) z (\d+)$/, 'Combos you know: $1 of $2']);
function finalHtml() { // koniec Przygody: trzy różdżki, z którymi gracz wygrał, nazwy ich comb i ile comb z Księgi już zna
  const im_ = (n, k) => `<img src="${adr(`g/${n}.webp`)}" class="${k}" alt="" decoding="sync">`, m = Object.values(REAKCJE).filter(R => [R.k, R.a, R.b].every(q => PDR.runy.includes(q))), zna = new Set([...znaneR(), ...PDR.ksiega]);
  return `<span class="fin_r">${[0, 1, 2].map(i => { const q = Kosci.co('r' + i), l = q ? q[1] : 0, R = i < PDR.roz && reR(i); return `<span><i>${im_(`gn_d${l + 1}`, 'o')}${q ? im_(`gl_${q[0]}${l + 1}`, 'z') : ''}</i><b>${R ? R.nazwa : q ? W[q[0]].nazwa : ''}</b></span>`; }).join('')}</span><span class="fin_k">Znasz comba: ${m.filter(R => zna.has(R.id)).length} z ${m.length}</span>`;
}
function koniecPodrozy() {
  Logi.koniec(); if (window.DEMO && S.wygrana) return Demo.koniec();
  if (PDR.nk) return Nk.koniec(); if (PDR.egz) return Egz.koniec(); if (PDR.dal) return Dalej.koniec(); if (S.wygrana && PDR.kr === 4 && !S.nast && !PDR.test) store.set('fig_egzamin', '1'); // skończona Podróż otwiera Egzamin
  const K = KRAINY[PDR.kr], n = KRAINY[PDR.kr + 1]; if (S.wygrana && !PDR.test) { if (!S.nast) Nowi.boss(PDR.kr + 1); Nowi.pokaz(); } /* bossowie Przygody to też zadania magów */ if (S.wygrana && !S.nast) { PDR.por = 0; if (n) { PDR.kr++; PDR.nr = PDR.koniec = 0; S.nast = 1; } else PDR.koniec = 1; } else if (!S.wygrana) PDR.por++; zapisz(); const w = S.wygrana, z = $('zebrane'), fin = w && !n; if (fin) { $('koniec').className = 'final'; $('fin_e').hidden = !Egz.otwarty(); $('fin_e').firstElementChild.src = adr('g/eg_komisja.webp'); /* komisja: Egzamin się otworzył */ $('fin_o').src = adr('g/final.webp'); } $('pokonany').hidden = !w || fin; if (w && !fin) $('pokonany').src = adr(`g/${BOSSY[KRAINY.indexOf(K)]}_z.webp`);
  $('koniec').querySelector('h2').textContent = w ? K.koniec : 'Mag leży'; $('jeszcze').textContent = w ? n ? 'Dalej' : 'Do menu' : KRAINA[PDR.nr].ognisko ? 'Do stołu' : 'Jeszcze raz'; $('inna').textContent = 'Do menu'; $('inna').hidden = fin; $('wynik').hidden = true;
  z.hidden = !w; z.innerHTML = fin ? finalHtml() : w ? ukladHtml() : ''; $('cdn').hidden = !w && !S.ile; $('cdn').textContent = !w ? 'Monety i rzeczy zostają' : n ? 'Dalej: ' + n.nazwa : 'Żywioły wróciły. Ktoś musi je odkurzyć.';
}
function podrozStart() { // podpięcie przycisków; woła to gra.js, gdy wszystko jest już wczytane
  Nowi.stan(); /* najpierw, zanim cokolwiek zapisze */ Dalej.przenies(); $('fin_e').onclick = () => { wybor(); Zapis.egzamin(); };
  $('start').addEventListener('click', e => { if (e.isTrusted && e.timeStamp - menuOd < 400) { e.stopPropagation(); e.preventDefault(); } }, true); // drugie z szybkich dotknięć „Do menu” nie trafia w guzik, który właśnie się pod nim pojawił
  $('podroz').onclick = () => Zapis.podroz(); $('egzamin').onclick = () => Zapis.egzamin(); $('dzien').onclick = () => Egz.otworz(1); $('do_egz').onclick = () => Egz.wroc(); Egz.podepnij(); grzejMale(); /* po podepnij, bo wtedy wiadomo, kto jest wybrany */
  $('t_pasek').onclick = $('t_tab').onclick = e => { const b = e.target.closest('button'); if (b) testPrzycisk(b.dataset.t); };
  $('miejsca').innerHTML = '<button id="t_nk">Nowe krainy</button><button id="t_stol">Stół z kośćmi</button><button id="t_muz">Muzyka</button><button id="t_odnowa">Przygoda od nowa</button>' + TESTY.map(([k, n, i]) => `<button data-k="${k}" data-e="${n}" aria-label="Test: ${KRAINY[k].nazwa}, miejsce ${n + 1}"><img src="${adr(`g/${i}.webp`)}" alt="" loading="lazy" decoding="sync"></button>`).join('') + Kupcy.KUPCY.map(k => `<button data-s="${k.id}" aria-label="Test kupca: ${k.n}"><img src="${adr(`g/ps_${k.id}.webp`)}" alt="" loading="lazy" decoding="sync"></button>`).join('');
  $('miejsca').onclick = e => { const k = e.target.closest('button'); if (k) k.dataset.s ? Kupcy.sam(k.dataset.s) : k.id === 't_nk' ? Nk.lista() : k.id === 't_stol' ? Stolik.sam() : k.id === 't_muz' ? location.href = 'muzyka.html' : k.id === 't_odnowa' ? k.textContent !== tl('Na pewno?') ? (k.textContent = 'Na pewno?', dzw('stuk')) : podroz(nowaPdr()) : podroz(stanNa(+k.dataset.k, +k.dataset.e)); };
  $('wybierz').onclick = e => { const k = e.target.closest('button'); if (!k || !of_) return; if (of_.co === 'ksiega') return ulozZKsiegi(k.dataset.u); const q = k.dataset.k; of_.wyb = of_.co !== 'kapelusz' && of_.wyb === q ? null : q; dzw('kulka'); rysOferte(); }; $('wez').onclick = wezOferte;
  podepnijTablice(); Kupcy.podepnij(); Stolik.podepnij(); if (window.DEMO) Demo.gotowe();
}
