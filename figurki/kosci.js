'use strict';
/* Kości z żywiołami i półka: same zasady, bez rysowania. Stół jest w stol.js, a wybór kości po arenie w zdobycz.js.
   Zasady autora (2026-12-29): każdy bohater ma od początku siedem żywiołów (od v278 w Przygodzie sześć losowych, zywiolyG), a trzech nie ma wcale (BRAK). Po każdej arenie bierze się jedną kość z trzech, a z bossa wypada złota.
   Przy stole lecą wszystkie kości, raz można przerzucić dowolne z nich, a potem kości się otwierają i żywioły wskakują na półkę. Dwa takie same żywioły tej samej siły łączy się palcem w jeden mocniejszy (siły I, II, III), nic nie łączy się samo i nie da się tego cofnąć.
   Te same żywioły można wkładać do różdżek i do run obok nich, ile razy się chce. Układ zostaje na zawsze, rzut go nie rusza.
   PDR.r i PDR.m: żywioły w różdżkach i obok nich, PDR.s: żywioł na środku, który jest czarem gracza (srodek.js), PDR.mie: ich siła (0, 1, 2), PDR.runy: siedem żywiołów bohatera.
   PDR.kosci = { wer: 2, kub: kości w kubku [{ f: sześć ścianek, g: ścianka na wierzchu, z: 1 = złota, n: miejsce, z którego jest }], pol: półka [[żywioł, siła]], n: ile stołów już było }.
   Ładuje się po reakcje.js, a z funkcji innych plików korzysta dopiero w trakcie gry. */
const BRAK = { // tych trzech żywiołów bohater nie ma wcale; dobrane tak, żeby z pozostałych siedmiu dało się złożyć co najmniej dziewięć comb, a każda startowa różdżka miała swoje
  kichot: ['swiatlo', 'smierc', 'kamien'], drzemislawa: ['ogien', 'kamien', 'wiatr'], blefomir: ['natura', 'trucizna', 'smierc'], mogilka: ['zimno', 'swiatlo', 'wiatr'], pechoslaw: ['natura', 'trucizna', 'smierc'],
  zmarzlina: ['ogien', 'natura', 'kamien'], glazimir: ['piorun', 'swiatlo', 'smierc'], lunetta: ['ogien', 'natura', 'trucizna'], bulgot: ['zimno', 'swiatlo', 'kamien'], dukata: ['ogien', 'zimno', 'kamien'],
  zaroslaw: ['piorun', 'trucizna', 'wiatr'], sztormir: ['natura', 'smierc', 'kamien'], neonidas: ['zimno', 'kamien', 'wiatr'], rabislaw: ['piorun', 'zimno', 'swiatlo']
};
const zywiolyP = (p = 'kichot') => RUNY.filter(r => !(BRAK[p] || []).includes(r));
/* Żywioły Przygody (autor, 2027-01-01: „niech w każdej przygodzie inne 6 żywiołów się używa w grze, żeby było jakieś urozmaicenie”). Losuje się taka szóstka, z której da się złożyć co najmniej sześć comb na co najmniej pięciu różdżkach
   (75 z 210 możliwych), a z poprzednią ma najwyżej cztery wspólne; zaczyna się od innej różdżki niż ostatnio. Pierwsza Przygoda w życiu ma stałą, najbogatszą w comba szóstkę i ogień. Ostatnia szóstka (fig_zyw) zapisuje się, gdy mag podniesie pierwszy żywioł. */
const zywiolyG = () => {
  if (window.DEMO) return { runy: zywiolyP(), zst: 'ogien' }; const P1 = ['ogien', 'piorun', 'natura', 'woda', 'trucizna', 'wiatr']; if (store.get('fig_wstep') !== '1') return { runy: P1, zst: 'ogien' };
  let by = []; try { by = JSON.parse(store.get('fig_zyw') || '[]'); } catch (e) {} if (!Array.isArray(by) || !by.length) by = ['ogien', ...P1]; const [zs, ...st] = by, R = Object.values(REAKCJE); let naj = null;
  for (let i = 0; i < 400; i++) {
    const l = [...RUNY]; for (let j = 9; j; j--) { const q = Math.floor(Math.random() * (j + 1)); [l[j], l[q]] = [l[q], l[j]]; } const s = l.slice(0, 6), m = R.filter(r => [r.k, r.a, r.b].every(q => s.includes(q))), roz = new Set(m.map(r => r.k)); if (m.length < 6 || roz.size < 5) continue;
    const start = s.find(q => q !== zs && roz.has(q)); naj = { runy: RUNY.filter(q => s.includes(q)), zst: start }; if (s.filter(q => st.includes(q)).length <= 4) break;
  } return naj;
};
const Kosci = (() => {
  const NAJ_S = 2, BAZA = { ogien: 1.43, piorun: 1.09, natura: .8, zimno: .75, woda: .88, trucizna: 1.05, swiatlo: .98, smierc: .69, kamien: 1.15, wiatr: 1.29 }; // najwyższa siła; ile biją zwykłe różdżki względem średniej, zmierzone w walce
  const nowe = () => ({ wer: 2, kub: [], pol: [], n: 0, z: Math.random().toString(36).slice(2) }); // z: ziarno rzutów w Podróży
  const tas = (l, R) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const los = t => Egz._.ziarno((PDR.egz ? PDR.egz.zs || PDR.egz.z : PDR.kosci.z ||= Math.random().toString(36).slice(2)) + '/' + t); // kości i rzuty idą z ziarna biegu, więc odświeżenie strony ich nie zmienia

  /* ---------- kości ---------- */
  function kosc(g, R = Math.random, z = 0, runy = PDR.runy, wiecej = 0) { // g: główny żywioł, ma trzy ścianki albo więcej, a na pozostałych są inne żywioły bohatera
    const inne = tas(runy.filter(r => r !== g), R), n = min(6, 3 + wiecej), l = Array(n).fill(g); for (let i = 0; l.length < 6; i++) l.push(inne.length ? inne[i % inne.length] : g); const f = tas(l, R); return { f, g: f.indexOf(g), z };
  }
  // autor (2026-12-30): „nagrody z kości nie powinny być po każdej arenie, to za często”: w Podróży i w graniu dalej kość daje ostatnia arena przed stołem, a boss złotą; w Egzaminie aren przed stołem jest mało, więc każda
  const daje = (nr, mapa) => { if (!mapa[nr].boss && Kosci.naStole()) return false; if (mapa[nr].boss) return !mapa.some(q => q.final || q.ost /* boss nowej krainy: dalej nie ma już stołu */); /* po Kolosie nie ma nagród, Przygoda jest skończona (autor, 2026-12-30) */ const n = mapa.slice(nr + 1).find(q => q.fale.length || q.ognisko); return !n || !!n.ognisko; };
  const ile = (kr = PDR.kr) => PDR.egz ? 1 : kr < 2 ? 2 : 3; // ile kości bierze się naraz przed stołem (autor, 2026-12-30: „niech się zdobywa 2 lub potem 3 kości, a nie 1”): w lesie i na bagnie dwie, dalej trzy; u bossa liczy się to z BOSS_ILE
  const BOSS_ILE = 2, BOSS_Z = 3; // autor (2027-01-01): złota kość z bossa od razu sama wpada do kubka, a gracz wybiera jeszcze 2 z 3 szarych (w Egzaminie boss daje tylko złotą)
  function wybor(p) { const R = los('kosci' + kluczM(p)), n = min(5, (p.boss && !egz('bezzlotej') ? BOSS_Z : max(3, ile() + 1)) + rz('wybor')), l = tas(PDR.runy, R); /* gdy żywiołów jest mniej niż kości, idą od nowa po kolei */ return Array.from({ length: n }, (_, i) => l[i % l.length]).map(g => kosc(g, R, 0, PDR.runy, rz('scianki'))); } // spośród tych kości bierze się ile() po arenie p, a u bossa BOSS_ILE
  /* Kości przy stołach Przygody (autor, 2027-01-02): w lesie po drugiej arenie stół z dwiema kośćmi, a dalej w każdej krainie dwa stoły: na początku 3 zwykłe kości (złotą daje boss, razem 4) i w połowie 2, obok sklepikarza.
     Kości się nie kupuje ani nie zbiera z aren. Ile ich czeka, mówi pole kos w krainy.js; nakryj() wkłada je do kubka, gdy stół staje na polanie. PDR.kosci.st = ostatni stół, przy którym już leżały. */
  const naStole = () => !(PDR && (PDR.egz || PDR.nk || PDR.dal)); // Egzamin i testowe krainy mają po staremu kości do wyboru po arenie
  function nakryj(p) {
    const K = PDR.kosci, n = MIEJSCA[p.nr] && MIEJSCA[p.nr].kos, k = kluczM(p); if (!n || PDR.okno || !naStole() || K.st === k || PDR.ulO.includes(k)) return; K.st = k; K.kub.push(...stolowe(p, n)); zapisz();
  }
  function stolowe(p, n) { const R = los('stolowe' + kluczM(p)), l = tas(PDR.runy, R); return Array.from({ length: n }, (_, i) => ({ ...kosc(l[i % l.length], R, 0, PDR.runy, rz('scianki')), n: kluczM(p) })); } // każda ma inny główny żywioł
  function zlota(p) { const R = los('zlota' + kluczM(p)); return kosc(tas(PDR.runy, R)[0], R, 1, PDR.runy, rz('scianki')); } // z bossa: daje od razu żywioł drugiej siły
  function wez(d, p) { PDR.kosci.kub.push({ f: [...d.f], g: d.g, z: d.z ? 1 : 0, n: kluczM(p) }); }
  function cofnij(od) { const K = PDR.kosci; K.kub = K.kub.filter(d => d.n === undefined || d.n < od); if (K.st >= od) delete K.st; } // powrót do wcześniejszego miejsca oddaje kości zdobyte dalej, bo te areny gra się jeszcze raz
  const rzuty = () => max(0, 1 + rz('rzuty')), laczyRozne = () => max(0, rz('kow')); // ile razy przy stole można przerzucać i ile razy wolno połączyć dwa różne żywioły tej samej siły

  /* ---------- dwie rzeczy na stół ---------- */
  function sciankaPo(d, bylo, R) { // na którą ściankę spada kość; bylo: żywioł sprzed przerzutu, który przy Znaczonej kostce nie może wypaść drugi raz, chyba że kość ma go na każdej ściance
    const l = [0, 1, 2, 3, 4, 5].filter(i => d.f[i] !== bylo); return l.length ? l[floor(R() * l.length)] : floor(R() * 6);
  }
  function dorzuc(r) { // Złote kowadło: połączenie dwóch takich samych daje jeszcze jeden losowy żywioł bohatera, zawsze inny niż łączony i od razu drugiej siły (autor, 2027-01-01: „losową runę przy mergowaniu, ale nie tych najsłabszych”)
    const K = PDR.kosci, l = PDR.runy.filter(q => q !== r); if (!l.length) return null; K.dn = (K.dn || 0) + 1; return [l[floor(los('dorzut' + K.dn)() * l.length)], 1]; // K.dn: ile ich już było, żeby każdy następny losował się od nowa
  }

  /* ---------- miejsca i półka ---------- */
  const MIEJSCA_ = ['r0', 'r1', 'r2', 'm0', 'm1', 'm2', 's0'], otw = g => g[0] === 's' ? Srodek.jest() : +g[1] < (g[0] === 'r' ? PDR.roz : PDR.ob), otwarteM = () => MIEJSCA_.filter(otw);
  const co = g => { const k = (PDR[g[0]] ||= [null])[+g[1]]; return k ? [k, PDR.mie[g] || 0] : null; };
  function wstaw(g, x) { (PDR[g[0]] ||= [null])[+g[1]] = x ? x[0] : null; if (x && x[1]) PDR.mie[g] = x[1]; else delete PDR.mie[g]; }
  const wszystkie = () => [...otwarteM().map(co).filter(Boolean), ...PDR.kosci.pol];
  const laczySie = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1] && a[1] < NAJ_S;

  const czarM = (M, l) => { const x = l[M.indexOf('s0')]; return x ? .3 * (1 + x[1]) : 0; }; // ile wart jest czar na środku względem różdżek

  /* ---------- siła układu: gdzie położyć combo z księgi, a poza tym tylko do testów ---------- */
  function moc(u) { // u: { r: [[żywioł, siła] albo null, …], m: […] }
    const e = l => l.map(x => x && x[0]), R_ = suroweU({ r: e(u.r), m: e(u.m) }), bezC = PDR.egz && egz('bezcomb'); let s = 0;
    u.r.forEach((x, i) => { if (!x) return; const R = !bezC && R_[i], ob = sasiedzi(i).map(n => u.m[n]).filter(Boolean); s += (R ? (typeof SILA_C !== 'undefined' && SILA_C[R.id] || 1.7) : BAZA[x[0]] * (1 + .12 * ob.length)) * ZYSK[x[0]][x[1]] * (1 + .2 * ob.reduce((a, y) => a + y[1], 0)); }); return s;
  }
  function najmocniej() { // przestawia żywioły między miejscami a półką tak, żeby biły jak najmocniej; niczego nie łączy
    const M = otwarteM(), K = PDR.kosci, licz_ = l => moc({ r: [0, 1, 2].slice(0, PDR.roz).map(i => l[M.indexOf('r' + i)] || null), m: [0, 1, 2].slice(0, PDR.ob).map(i => l[M.indexOf('m' + i)] || null) }) + czarM(M, l) + .001 * l.slice(0, M.length).reduce((a, x) => a + (x ? 1 + x[1] : 0), 0) - 50 * M.filter((g, i) => g[0] === 'r' && !l[i]).length /* różdżka nigdy nie zostaje pusta */, l = [...M.map(co), ...K.pol], teraz = licz_(l); let naj = null;
    for (let q = 0; q < 14; q++) { let t = q ? tas(l, Math.random) : [...l]; const pel = t.filter(Boolean).sort((a, b) => q ? 0 : b[1] - a[1]); t = [...pel, ...Array(l.length - pel.length).fill(null)]; let s = licz_(t); for (let zm = 1; zm;) { zm = 0; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < t.length; j++) { [t[i], t[j]] = [t[j], t[i]]; const n = licz_(t); if (n > s + 1e-9) { s = n; zm = 1; } else [t[i], t[j]] = [t[j], t[i]]; } } if (!naj || s > naj.s + 1e-6) naj = { s, t }; }
    if (naj.s > teraz + 1e-6) { M.forEach((g, i) => wstaw(g, naj.t[i] || null)); K.pol = naj.t.slice(M.length).filter(Boolean); } return naj.s; // gdy nic nie da się poprawić, układ zostaje bez ruchu
  }
  function mozliwe() { // comba, które da się teraz ułożyć z tego, co leży w miejscach i na półce
    if (PDR.ob < 2 || PDR.egz && egz('bezcomb')) return []; const n = {}, w = wszystkie(); /* pozostałe różdżki mogą zostać puste */ for (const [r] of w) n[r] = (n[r] || 0) + 1;
    return Object.values(REAKCJE).filter(R => { const p = {}; for (const r of [R.k, R.a, R.b]) p[r] = (p[r] || 0) + 1; return Object.keys(p).every(r => (n[r] || 0) >= p[r]); }).map(R => R.id);
  }
  function uloz(id) { // kładzie to combo na planszy z najmocniejszych żywiołów, jakie są, i rusza przy tym jak najmniej innych miejsc
    const R = REAKCJE[id], M = otwarteM(), K = PDR.kosci; if (!R || !mozliwe().includes(id)) return null; const l = [...M.map(co), ...K.pol]; let naj = null;
    for (let i = 0; i < PDR.roz; i++) { const [a, b] = sasiedzi(i); if (a >= PDR.ob || b >= PDR.ob) continue; for (const [x, y] of R.a === R.b ? [[R.a, R.b]] : [[R.a, R.b], [R.b, R.a]]) { const t = [...l], zaj = new Set(); let zm = 0;
      for (const [g, r] of [['r' + i, R.k], ['m' + a, x], ['m' + b, y]]) { const c = M.indexOf(g), z = t.map((q, n) => n).filter(n => t[n] && t[n][0] === r && !zaj.has(n)).sort((p, q) => (M[p] === 's0') - (M[q] === 's0') /* czar na środku rusza się dopiero, gdy nie ma innego takiego żywiołu */ || t[q][1] - t[p][1] || (q === c) - (p === c) || q - p)[0]; if (z !== c) { zm++; [t[c], t[z]] = [t[z], t[c]]; } zaj.add(c); }
      if (!(PDR.egz && PDR.egz.r1)) /* w Egzaminie puste różdżki zapełnia tylko gracz (stol.js), więc księga rusza samo combo */ for (let n = 0; n < PDR.roz; n++) { const c = M.indexOf('r' + n); if (t[c]) continue; const z = t.map((q, k) => k).filter(k => t[k] && !zaj.has(k) && (k >= M.length || M[k][0] === 'm')).sort((p, q) => (q >= M.length) - (p >= M.length) || t[q][1] - t[p][1])[0]; if (z !== undefined) { [t[c], t[z]] = [t[z], t[c]]; zm++; } } // pozostałe różdżki dostają, co zostało
      const s = moc({ r: [0, 1, 2].slice(0, PDR.roz).map(n => t[M.indexOf('r' + n)] || null), m: [0, 1, 2].slice(0, PDR.ob).map(n => t[M.indexOf('m' + n)] || null) }) + czarM(M, t) - .05 * zm; if (!naj || s > naj.s) naj = { s, t, i }; } }
    if (!naj) return null; M.forEach((g, i) => wstaw(g, naj.t[i] || null)); K.pol = naj.t.slice(M.length).filter(Boolean); return 'r' + naj.i;
  }
  function nowaRozdzka_(n) { // nowa różdżka bierze z półki najmocniejszy żywioł, a gdy półka jest pusta, dostaje nowy
    const g = 'r' + n, K = PDR.kosci; if (co(g)) return; const i = K.pol.map((x, i) => [x[1], -i]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0]; if (i) return wstaw(g, K.pol.splice(-i[1], 1)[0]); const w = PDR.runy.filter(r => !PDR.r.includes(r)); wstaw(g, [(w.length ? w : PDR.runy)[Math.floor(Math.random() * (w.length || PDR.runy.length))], 0]);
  }

  function uzbroj() { // gracz odświeżył stronę, gdy przy stole wszystkie różdżki były puste: pierwsza bierze najmocniejszy żywioł, jaki jest
    if (!PDR.kosci || !PDR.kosci.pol || otwarteM().some(g => g[0] === 'r' && co(g))) return; if (PDR.kosci.pol.length) return nowaRozdzka_(0); const g = otwarteM().filter(co).sort((a, b) => co(b)[1] - co(a)[1])[0]; if (g) { wstaw('r0', co(g)); wstaw(g, null); }
  }

  /* ---------- starsze zapisy i skróty do testów ---------- */
  function stary(s) { // zapisy sprzed kości na półce: siła zostaje tam, gdzie była, a żywioły, których bohater już nie ma, zamieniają się w inne
    if (!s || s.kosci && s.kosci.wer === 2) return s; const w = s.egz && s.egz.w !== null, zn = zywiolyP(s.egz ? s.egz.p : 'kichot'), mial = [...new Set(s.runy || [])], K = nowe(); K.n = s.kosci && s.kosci.n || 0;
    const mam_ = mial.filter(r => zn.includes(r)), runy = w ? [...mam_, ...zn.filter(r => !mam_.includes(r))].slice(0, min(7, mial.length || 7)) : zn; s.runy = runy; const zaj = [...s.r, ...s.m].filter(r => r && runy.includes(r)), wol = runy.filter(r => !zaj.includes(r)), daj = () => wol.length ? wol.shift() : runy[Math.floor(Math.random() * runy.length)];
    for (const l of [s.r, s.m]) l.forEach((r, i) => { if (r && !runy.includes(r)) l[i] = daj(); }); s.mie = Object.fromEntries(Object.entries(s.mie || {}).filter(([g, p]) => /^[rm]/.test(g) && p && s[g[0]][+g[1]]).map(([g, p]) => [g, min(NAJ_S, p)])); const jest = [...s.r, ...s.m];
    if (s.kr || s.nr || s.egz) K.pol = mam_.filter(r => runy.includes(r) && !jest.includes(r)).slice(0, 4).map(r => [r, 0]); s.kosci = K; return s;
  }
  function dobierz(s, ile, zl) { // testy: to, co gracz miałby po tylu zwykłych i złotych kościach, z połączonymi parami
    const K = s.kosci = nowe(), stare = PDR; PDR = s; try { for (let i = 0; i < ile + zl; i++) K.pol.push([s.runy[Math.floor(Math.random() * s.runy.length)], i < ile ? 0 : 1]); for (const g of otwarteM()) { const x = co(g); if (x) { K.pol.push(x); wstaw(g, null); } }
      for (let zm = 1; zm;) { zm = 0; for (let i = 0; i < K.pol.length && !zm; i++) for (let j = i + 1; j < K.pol.length; j++) if (laczySie(K.pol[i], K.pol[j]) && K.pol.length > otwarteM().length) { K.pol[i] = [K.pol[i][0], K.pol[i][1] + 1]; K.pol.splice(j, 1); zm = 1; break; } } najmocniej(); } finally { PDR = stare; }
  }
  return { NAJ_S, naStole, nakryj, stolowe, nowe, kosc, daje, ile, BOSS_ILE, wybor, zlota, wez, cofnij, sciankaPo, dorzuc, rzuty, laczyRozne, otwarteM, otw, co, wstaw, wszystkie, laczySie, moc, czarM, najmocniej, mozliwe, uloz, nowaRozdzka: nowaRozdzka_, uzbroj, stary, dobierz, los, tas };
})();
