'use strict';
/* Magowie odblokowywani po jednym (autor, 2026-12-30: „zrób tak, jak pisałeś, żeby postacie były zablokowane, ale niech opcja Testy odblokowuje”).
   Kolejność jest taka jak w POSTACIE: Kichot jest od razu, pięciu następnych daje pięciu bossów Przygody, a ośmiu ostatnich zdane egzaminy: co trzeci nowy mag, licząc wszystkie egzaminy razem.
   Zamknięty mag to ciemna figurka z kłódką. Wyzwanie dnia zawsze można zagrać jego magiem, na próbę. Przełącznik „Testy” w opcjach otwiera wszystkich, a po wyłączeniu wraca to, co naprawdę zdobyte.
   Zapis fig_magowie = { b: ilu bossów Przygody już padło, z: ile egzaminów zdanych, r: [egzamin, ile z niego policzono, poprzedni egzamin, ile…], o: kogo gracz już poznał }.
   Kto grał w Egzamin przed v241, ma wszystkich; kto miał odsłonięty przełącznik „Testy”, ma szóstkę z Przygody, żeby było co sprawdzać.
   Ładuje się po egzamin.js, a z gra.js korzysta dopiero w trakcie gry. */
const Nowi = (() => {
  const KLUCZ = 'fig_magowie', Z_B = 5, CO = 3, liczba = x => Number.isInteger(x) && x >= 0; let s = null, okno = 0, od = 0;
  const czytajJ = n => { try { return JSON.parse(store.get(n)); } catch (e) { return null; } }, nr = p => POSTACIE.findIndex(q => q.id === p), skonczona = () => { const q = czytajJ('fig_podroz'); return !!(q && q.kr === 4 && q.koniec); };
  const zdobyty = i => i <= Z_B ? i <= s.b : s.z >= CO * (i - Z_B), zdobyci = () => POSTACIE.filter((_, i) => zdobyty(i)).map(p => p.id), pisz = () => store.set(KLUCZ, JSON.stringify(s));
  function stan() {
    if (s) return s; const q = czytajJ(KLUCZ); if (q && liczba(q.b) && liczba(q.z)) return s = { b: q.b, z: q.z, r: Array.isArray(q.r) ? q.r : [], o: ['kichot', ...(Array.isArray(q.o) ? q.o : [])] };
    const P = czytajJ('fig_podroz'), E = czytajJ('fig_egz2'), gral = ['fig_egzamin', 'fig_rank2', 'fig_egz2', 'fig_egz_w'].some(n => store.get(n) !== null) || skonczona(), testy = store.get('fig_miejsca') !== null || Q.has('test'); // pierwszy raz z tą wersją
    s = { b: gral ? Z_B : P && liczba(P.kr) ? min(Z_B, P.kr) : 0, z: gral && !testy ? CO * (POSTACIE.length - 1 - Z_B) : 0, r: E && E.egz ? [E.egz.z, Kom.zdane(E.egz)] : [], o: [] }; s.o = zdobyci(); pisz(); return s;
  }
  function odNowa() { stan(); s.b = 0; s.o = s.o.filter(p => nr(p) > Z_B || !nr(p)); pisz(); } // „Skasuj postęp Przygody” zabiera też to, co Przygoda dała
  const ma = p => { stan(); return pokazTesty() || zdobyty(nr(p)); };
  function boss(ile) { stan(); if (ile > s.b) { s.b = min(Z_B, ile); pisz(); } } // ile krain Przygody jest za graczem
  function egzamin(E) { // woła to każdy zapis Egzaminu, więc odświeżenie strony niczego nie gubi i nie liczy drugi raz
    if (E.w !== null) return; stan(); const n = Kom.zdane(E), i = s.r.findIndex((q, j) => !(j % 2) && q === E.z), b = i < 0 ? 0 : s.r[i + 1]; if (n <= b) return; s.z += n - b; if (i >= 0) s.r.splice(i, 2); s.r = [E.z, n, ...s.r].slice(0, 40); pisz(); // kilka ostatnich, bo między dwoma podejściami do swojego egzaminu można zagrać ze znajomym
  }
  function warunek(p) { // co zrobić, żeby go mieć
    const i = nr(p); if (i <= Z_B) return 'Pokonaj bossa w Przygodzie'; const n = max(1, CO * (i - Z_B) - stan().z); return `Zdaj jeszcze ${n} ${n === 1 ? 'egzamin' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'egzaminy' : 'egzaminów'}`;
  }

  /* ---------- okno „Nowy mag!”: ciemna figurka, kłódka się trzęsie i odpada, mag wychodzi z cienia ---------- */
  const czekaj = ms => new Promise(ok => setTimeout(ok, ms));
  async function pokaz(potem) { // pokazuje wszystkich, których gracz jeszcze nie poznał, po jednym, a potem woła potem()
    if (skonczona()) boss(Z_B); stan(); const p = Duo.trwa || okno ? null : zdobyci().find(q => !s.o.includes(q)); if (!p) return potem && potem(); // we dwóch nikt nie czeka na cudze okno: mag przedstawi się później
    const e = $('nowy'), P = POST_[p], c = e.querySelector('canvas'), kt = ++okno; od = Infinity; e.className = ''; $('nw_n').textContent = P.n; $('nw_t').textContent = $('egz').hidden && !(PDR && PDR.egz) ? 'Czeka w Egzaminie' : P.plus; c.kl = ''; e.hidden = false; $('nw_ok').focus({ preventScroll: true });
    await Promise.race([Egz.naPlotno(c, p, P.r), czekaj(4000)]); if (okno !== kt) return; e.className = 'gra'; dzw('stuk', .7); setTimeout(() => { if (okno === kt) dzw('stuk', .5); }, 330); await czekaj(800); if (okno !== kt) return; dzw('dar'); od = performance.now();
    $('nw_ok').onclick = async () => { if (performance.now() - od < 450) return; od = Infinity; dzw('karta'); s.o.push(p); pisz(); e.className = 'gra idzie'; await czekaj(260); if (okno !== kt) return; zamknij(); pokaz(potem); };
  }
  let glucho = 0; for (const n of ['pointerdown', 'click']) addEventListener(n, e => { if (e.isTrusted && performance.now() < glucho) { e.stopPropagation(); e.preventDefault(); } }, true); // drugie z szybkich stuknięć w „Dalej” nie trafia w guzik pod oknem
  function zamknij() { if (!$('nowy').hidden) glucho = performance.now() + 400; okno = 0; $('nowy').hidden = true; }
  Object.assign(ANG, { 'Nowy mag!': 'New mage!', 'Czeka w Egzaminie': 'Waiting in the Exam', 'Pokonaj bossa w Przygodzie': 'Beat a boss in the Adventure', 'zamknięty': 'locked' }); WZORY.push([/^Zdaj jeszcze 1 egzamin$/, 'Pass 1 more exam'], [/^Zdaj jeszcze (\d+) egzamin(?:y|ów)$/, 'Pass $1 more exams']);
  return { ma, odNowa, boss, egzamin, warunek, pokaz, zamknij, stan, _: { zeruj() { s = null; } } };
})();
