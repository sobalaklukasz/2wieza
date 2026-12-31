'use strict';
/* Magowie odblokowywani zadaniami (autor, 2026-12-30: „niech do odblokowania postaci wymagane jest przejście innymi postaciami, albo zrobienie konkretnych combo itp”; wcześniej: „żeby postacie były zablokowane, ale niech opcja Testy odblokowuje”).
   Każdy oprócz Kichota ma jedno zadanie (ZADANIA). Wszystkie liczą się od pierwszej gry, więc magowie przychodzą w dowolnej kolejności. Zadania z combem da się zrobić samym Kichotem, dlatego nikt nie utknie (sprawdza to robocze/boty/nowi.mjs).
   „Zrobić combo” znaczy: różdżka z tym combem była w rękach maga w walce, którą wygrał. Liczy się Przygoda, Egzamin i wyzwanie dnia (z wyzwania combo, życie i monety, ale nie zdany egzamin), także we dwóch, każdemu za jego własnego maga. Miejsca testowe i „Nowe krainy” nie liczą się wcale.
   Zamknięty mag to ciemna figurka z kłódką i jedno zdanie. Wyzwanie dnia zawsze można zagrać jego magiem, na próbę. Przełącznik „Testy” w opcjach otwiera wszystkich, a po wyłączeniu wraca to, co naprawdę zdobyte.
   Zapis fig_magowie2 = { b: ilu bossów Przygody już padło, e: magowie ze zdanym egzaminem, k: comba z wygranych walk, m: najwięcej monet naraz, j: 1, gdy boss padł przy ostatnim życiu, d: magowie ze starszej wersji (zostają na zawsze), o: kogo gracz już poznał }.
   Stary zapis fig_magowie (v241-v244) zostaje nietknięty i jest czytany tylko raz: kto miał maga, ten go ma.
   Ładuje się po egzamin.js, a z gra.js korzysta dopiero w trakcie gry. */
const ZADANIA = { // boss: ile krain Przygody za sobą, egz: kim zdać egzamin, combo: które, zycie: boss przy ostatnim życiu, comb: ile różnych, monety: ile naraz, magow: iloma magami zdać; t, en: zdanie dla gracza (imiona odmienione ręcznie)
  drzemislawa: { boss: 1, t: 'Pokonaj bossa lasu w Przygodzie', en: 'Beat the forest boss in the Adventure' },
  blefomir: { egz: 'kichot', t: 'Zdaj egzamin Kichotem', en: 'Pass an exam as Kichot' },
  mogilka: { combo: 'wiatr_trucizna_trucizna', t: 'Zrób combo Trujący tuman', en: 'Make the Toxic whirl combo' },
  pechoslaw: { zycie: 1, t: 'Pokonaj bossa, mając najwyżej 4 życia', en: 'Beat a boss with 4 lives or fewer' },
  zmarzlina: { boss: 3, t: 'Pokonaj bossa Lodowej jaskini w Przygodzie', en: 'Beat the Ice cave boss in the Adventure' },
  glazimir: { egz: 'drzemislawa', t: 'Zdaj egzamin Drzemisławą', en: 'Pass an exam as Drzemisława' },
  lunetta: { egz: 'zmarzlina', t: 'Zdaj egzamin Zmarzliną', en: 'Pass an exam as Zmarzlina' },
  bulgot: { comb: 8, t: 'Zrób 8 różnych comb', en: 'Make 8 different combos' },
  dukata: { monety: 300, t: 'Uzbieraj 300 monet naraz', en: 'Have 300 coins at once' },
  zaroslaw: { combo: 'ogien_natura_natura', t: 'Zrób combo Pożar lasu', en: 'Make the Forest fire combo' },
  sztormir: { combo: 'wiatr_piorun_woda', t: 'Zrób combo Oko cyklonu', en: 'Make the Eye of the cyclone combo' },
  neonidas: { magow: 5, t: 'Zdaj egzamin 5 magami', en: 'Pass an exam with 5 mages' },
  rabislaw: { combo: 'natura_ogien_ogien', t: 'Zrób combo Wściekłe pieńki', en: 'Make the Angry stumps combo' }
};
const Nowi = (() => {
  const KLUCZ = 'fig_magowie2', STARY = 'fig_magowie', Z_B = 5, liczba = x => Number.isInteger(x) && x >= 0, L = x => Array.isArray(x) ? x : [], jedne = l => [...new Set(l)]; let s = null, okno = 0, nrO = 0, od = 0, stoi_ = 0, spok = 0;
  const czytajJ = n => { try { return JSON.parse(store.get(n)); } catch (e) { return null; } }, skonczona = () => { const q = czytajJ('fig_podroz'); return !!(q && q.kr === 4 && q.koniec); }, pisz = () => store.set(KLUCZ, JSON.stringify(s));
  const ile = z => z.boss ? [s.b, z.boss] : z.egz ? [+s.e.includes(z.egz), 1] : z.combo ? [+s.k.includes(z.combo), 1] : z.zycie ? [s.j, 1] : z.comb ? [s.k.length, z.comb] : z.monety ? [s.m, z.monety] : [s.e.length, z.magow]; // ile już jest i ile trzeba
  const zdobyty = p => { const z = ZADANIA[p]; if (!z || s.d.includes(p)) return true; const [a, b] = ile(z); return a >= b; }, zdobyci = () => POSTACIE.map(p => p.id).filter(zdobyty), czeka = () => zdobyci().find(p => !s.o.includes(p));
  function stan() {
    if (s) return s; const q = czytajJ(KLUCZ); if (q && liczba(q.b)) return s = { b: q.b, e: L(q.e), k: L(q.k), m: liczba(q.m) ? q.m : 0, j: q.j ? 1 : 0, d: L(q.d), o: jedne(['kichot', ...L(q.o)]) };
    // pierwszy raz z zadaniami: magowie zdobyci po staremu zostają, a ze starszych zapisów liczy się wszystko, co da się odczytać
    const P = czytajJ('fig_podroz'), E = czytajJ('fig_egz2'), st = czytajJ(STARY), id = POSTACIE.map(p => p.id), w = E && E.egz && E.egz.w === null ? E.egz : null; let b, d, o;
    if (st && liczba(st.b) && liczba(st.z)) { b = st.b; d = id.filter((_, i) => i <= Z_B ? i <= st.b : st.z >= 3 * (i - Z_B)); /* tak było w v241-v244: pięciu z bossów Przygody, ośmiu po trzy zdane egzaminy */ o = L(st.o); }
    else { const gral = ['fig_egzamin', 'fig_rank2', 'fig_egz2', 'fig_egz_w'].some(n => store.get(n) !== null) || skonczona(), testy = store.get('fig_miejsca') !== null || Q.has('test'); /* sprzed v241: kto grał w Egzamin, ma wszystkich, a kto miał odsłonięte „Testy”, szóstkę */ b = gral ? Z_B : P && liczba(P.kr) ? min(Z_B, P.kr) : 0; d = gral ? testy ? id.slice(0, Z_B + 1) : id : []; o = d; }
    const zapisy = [P, E, ...['fig_podroz_final', 'fig_egzd'].map(czytajJ)];
    s = { b, e: jedne([...L(czytajJ('fig_rank2')).filter(r => r && r.w == null && r.oc > 0).map(r => r.p), ...(w && Kom.zdane(w) > 0 ? [w.p] : [])]).filter(p => id.includes(p)), k: jedne([...L(czytajJ('fig_ksiega')), ...L(P && !P.egz && P.ksiega)]).filter(q => REAKCJE[q]), m: max(0, ...zapisy.map(q => q && liczba(q.ile) ? q.ile : 0)), j: 0, d: jedne(['kichot', ...d]), o: jedne(['kichot', ...o]) }; pisz(); return s;
  }
  function odNowa() { stan(); s.b = 0; const zost = p => !(ZADANIA[p] && ZADANIA[p].boss); s.d = s.d.filter(zost); s.o = s.o.filter(zost); pisz(); } // „Skasuj postęp Przygody” zabiera tylko tych, których dała Przygoda
  const ma = p => { stan(); return pokazTesty() || zdobyty(p); };

  /* ---------- co się liczy ---------- */
  const liczy = () => !!(PDR && S && !S.pokaz && !PDR.test && !PDR.okno && !PDR.nk && !PDR.dal && (S.egz || 0) === (PDR.egz || 0)); // prawdziwa gra, a nie miejsce testowe ani nowa kraina
  function boss(n) { stan(); if (n > s.b) { s.b = min(Z_B, n); pisz(); } } // ile krain Przygody jest za graczem
  function egzamin(E) { stan(); if (E.w === null && !(PDR && PDR.test) && Kom.zdane(E) > 0 && !s.e.includes(E.p)) { s.e.push(E.p); pisz(); } } // woła to każdy zapis Egzaminu
  function padl() { S.ostZ = S.mag.hp > 0 && S.mag.hp <= 4 && !S.mag.pada ? 1 : 0; } // padł boss: czy mag miał wtedy ostatnie życie; przy kilku bossach decyduje ostatni
  function wygrana(p) { // koniec wygranej walki; losowe combo Bulgota się nie liczy, bo nikt go nie ułożył
    if (!liczy() || !p.fale.length) return; stan(); const n = egz('bezcomb') ? [] : reakcjeU(uklad()).filter(R => R && !s.k.includes(R.id)).map(R => R.id), j = p.boss && S.ostZ && !s.j; if (!n.length && !j) return; s.k = jedne([...s.k, ...n]); if (j) s.j = 1; pisz();
  }
  function monety() { if (!liczy()) return; stan(); if (S.ile > s.m) { s.m = floor(S.ile); pisz(); } } // przy każdym zapisie gry i od ostatniego ciosu do ekranu końca (gra.js), bo wyzwanie dnia i poprawka kończą się bez zapisu
  function warunek(p) { // co zrobić, żeby go mieć: zdanie, a obok obrazek comba albo ile już jest
    const z = ZADANIA[p], [a, b] = (stan(), ile(z)); return z.combo ? `<i>${z.t}<u>${z.combo.split('_').map(e => `<img src="${adr(`g/zy_${e}.webp`)}" alt="">`).join('')}</u></i><img src="${adr(`g/re_${z.combo}.webp`)}" alt="">` : z.t + (b > 1 && !z.boss ? `<em>${min(a, b)}/${b}</em>` : ''); // przepis: pierwszy żywioł idzie w różdżkę
  }

  /* ---------- okno „Nowy mag!”: ciemna figurka, kłódka się trzęsie i odpada, mag wychodzi z cienia ---------- */
  const czekaj = ms => new Promise(ok => setTimeout(ok, ms));
  async function pokaz(potem) { // pokazuje wszystkich, których gracz jeszcze nie poznał, po jednym, a potem woła potem()
    if (skonczona()) boss(Z_B); stan(); const p = Duo.trwa || okno ? null : czeka(); if (!p) return potem && potem(); // we dwóch nikt nie czeka na cudze okno: mag przedstawi się później
    const e = $('nowy'), P = POST_[p], c = e.querySelector('canvas'), kt = okno = ++nrO; od = Infinity; if (tryb === 'gra' && S && $('start').hidden && $('egz').hidden) { stoi_ = 1; tryb = 'pauza'; puscSter(); } e.className = ''; $('nw_n').textContent = P.n; $('nw_t').textContent = $('egz').hidden && !(PDR && PDR.egz) ? Egz.otwarty() ? 'Czeka w Egzaminie' : 'Czeka po Przygodzie' : P.plus; c.kl = ''; e.hidden = false; $('nw_ok').focus({ preventScroll: true });
    await Promise.race([Egz.naPlotno(c, p, P.r1), czekaj(4000)]); if (okno !== kt) return; e.className = 'gra'; dzw('stuk', .7); setTimeout(() => { if (okno === kt) dzw('stuk', .5); }, 330); await czekaj(800); if (okno !== kt) return; dzw('dar'); od = performance.now();
    $('nw_ok').onclick = async () => { if (performance.now() - od < 450) return; od = Infinity; dzw('karta'); s.o.push(p); pisz(); e.className = 'gra idzie'; await czekaj(260); if (okno !== kt) return; zamknij(); pokaz(potem); };
  }
  let glucho = 0; for (const n of ['pointerdown', 'click']) addEventListener(n, e => { if (e.isTrusted && performance.now() < glucho) { e.stopPropagation(); e.preventDefault(); } }, true); // drugie z szybkich stuknięć w „Dalej” nie trafia w guzik pod oknem
  addEventListener('keydown', e => { if (e.code === 'Escape' && okno) { e.stopImmediatePropagation(); e.preventDefault(); $('nw_ok').click(); } }, true); // Esc nie otwiera opcji pod oknem
  function zamknij() { if (!$('nowy').hidden) glucho = performance.now() + 400; okno = 0; $('nowy').hidden = true; if (stoi_) { stoi_ = 0; if (tryb === 'pauza') { tryb = 'gra'; rysGalke(); } } }
  function spokojnie() { // czy okno nikomu teraz nie przeszkodzi: menu, ekrany końca, a w grze droga między miejscami (po stole i po wzięciu nagrody)
    if (Duo.trwa || wczytuje || !$('ladowanie').hidden || !$('bokiem').hidden || document.querySelector('[role$="dialog"]:not([hidden])')) return false;
    if (!$('start').hidden) return true; if (!$('egz').hidden) return /\be_(koniec|wybor)\b/.test($('egz').className); if (!PDR || !S || PDR.test || PDR.nk || PDR.okno) return false; if (!$('koniec').hidden) return true;
    const n = S.mapa[S.nr]; return tryb === 'gra' && !pauza && !S.koniec && !S.stoj && !S.pokaz && !S.wst && !S.potem && !S.mag.pada && !!n && /czeka|lezy/.test(n.stan) && !Zdobycz.trwa() && !S.wrogowie.some(w => !w.pada && !w.kukla) && $('stolik').hidden && $('kupcy').hidden;
  }
  let grz = null, gotow = 0; function tik(dt) { // z pętli gry; figurka wczytuje się wcześniej, żeby okno nie czekało puste
    if (okno) return; stan(); const p = czeka(); if (!p) { grz = null; return; } if (grz !== p) { grz = p; gotow = 0; Promise.race([Egz.naPlotno($('nowy').querySelector('canvas'), p, POST_[p].r), czekaj(4000)]).then(() => { if (grz === p) gotow = 1; }); }
    if (!spokojnie()) { spok = 0; return; } if ((spok += dt) > ($('koniec').hidden && $('egz').hidden ? .8 : .25) && gotow) { spok = 0; pokaz(); } /* na ekranie końca od razu, zanim palec sięgnie do guzika */
  }
  Object.assign(ANG, { 'Nowy mag!': 'New mage!', 'Czeka w Egzaminie': 'Waiting in the Exam', 'Czeka po Przygodzie': 'Waiting after the Adventure', 'jeszcze zablokowane': 'locked' }, Object.fromEntries(Object.values(ZADANIA).map(z => [z.t, z.en])));
  return { ma, odNowa, boss, egzamin, padl, wygrana, monety, warunek, pokaz, zamknij, stan, tik, _: { zeruj() { s = null; }, ile: p => { stan(); return ile(ZADANIA[p]); }, czeka: () => { stan(); return czeka(); } } };
})();
