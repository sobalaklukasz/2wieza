'use strict';
/* WYŁĄCZONE od v241 (autor, 2026-12-30: „przygoda jest skończona, przycisku gram dalej nie powinno być”): nic w grze tego nie otwiera, kod zostaje na wypadek powrotu, a przenies() dalej porządkuje stare zapisy.
   Gram dalej: Podróż bez końca (autor, 2026-12-29: „po ostatnim bossie daj graczowi możliwość grania endless po prostu”).
   Po kolosie bieg trwa: ten sam mag, układ, półka, kości, monety i rzeczy, a krainy idą w kółko i mają dalsze numery (szósta wygląda jak las, siódma jak bagno…). Jedna kraina: stół, trzy areny, kupiec, stół, boss.
   Potwory są mieszane z różnych krain, a co trzecia kraina ma dwóch bossów naraz. Nie ma nauki, opowieści ani nowych różdżek.
   Śmierć kończy bieg, zostaje rekord (fig_dalej), a skończona Podróż leży nietknięta, więc grać dalej można od nowa, z tym samym magiem.
   Trzy osobne zapisy: fig_podroz to Podróż, fig_podroz_final ostatnia skończona Podróż (odkłada ją zapis.js, gdy fig_podroz bierze nowa), fig_dalej_bieg trwający bieg. Dzięki temu nowa Podróż i „Gram dalej” nie kasują się nawzajem.
   PDR.dal = { n: numer krainy (6, 7, 8…), z: ziarno map, rek0: rekord sprzed biegu, kop: zapis skończonej Podróży, po: 1 = mag już padł }. PDR.kr zostaje przy ostatniej krainie, bo od niego zależą siła czarów, tempo wrogów i ceny; jak wygląda plansza, mówi krW().
   Ładuje się po komisja.js, a z innych plików korzysta dopiero w trakcie gry. */
const KROK_D = 4; // O tyle rośnie mnożnik życia wrogów (TRUD) z każdą krainą po Podróży. Krok jest stały i taki jak średnio w krainach 2-5: szósta zaczyna od 18, na czym skończyła piąta, siódma od 22, ósma od 26…
const krW = (s = PDR) => !s ? 0 : s.nk ? Nk.nr(s.nk.id) : s.dal ? (s.dal.n - 1) % KRAINY.length : s.las ? 0 /* po portalu (portal.js) */ : s.kr; // która kraina jest teraz na planszy: kafle, drzewa, muzyka, kruki
const wlasnaMapa = s => s ? s.nk ? Nk.mapa(s) : s.egz ? Egz.mapa(s) : Dalej.mapa(s) : null; // mapa spoza krainy.js: nowej krainy (nowekr.js), Egzaminu albo grania dalej; null w zwykłej Podróży
const krN = nr => KRAINY[nr] || Nk.kraina(nr); // kraina o tym numerze; nowe krainy mają numery od 100

const Dalej = (() => {
  const ZYCIE_F = 320, MONET_A = 30, MONET_B = 60, NAJW = 8; // życie jednej fali (przed mnożnikiem) i monety za arenę i bossa, tyle co średnio w piątej krainie; ilu wrogów może być w fali
  const WYG_A = [['pien', 'oboz'], ['bagno'], ['smok'], ['cmentarz'], ['przepasc']], WYG_B = ['burza', 'bagno', 'smok', 'cmentarz', 'gwiazdy'], MIEJSC = 7;
  const dwaj = n => n % 3 === 2; // kraina 8, 11, 14…: krain w kółku jest pięć, więc za każdym razem wypada w innej
  const moc = (n, nr) => TRUD[KRAINY.length] + KROK_D * (n - KRAINY.length - 1 + nr / MIEJSC); // rośnie po trochu także w środku krainy, dlatego między krainami nie ma skoku
  const zycieW = n => { const k = goly(n), h = M[k].hp; return h * (/[!*]/.test(n[0]) ? h < 70 ? 6 : h < 111 ? 4.4 : 3.4 : 1) * (n[0] === '+' ? 2 : 1) * (k === 'golem' || k === 'szkielet' ? 1.5 : 1); }; // tak samo liczy wrog(); golem rozpada się na dwa, a szkielet raz wstaje

  /* ---------- mapa: z ziarna, więc po odświeżeniu strony jest ta sama ---------- */
  function mapa(s) {
    if (!s || !s.dal) return null; const n = s.dal.n, kr = krW(s), R = Egz._.ziarno(s.dal.z + '/' + n), wez = l => l[floor(R() * l.length)], tas = l => Kosci.tas(l, R), obce = tas([0, 1, 2, 3, 4].filter(k => k !== kr)), kaluze = kr === 1 ? 2 : 0;
    const swoi = Object.keys(PULA_E[kr]), gosc = i => wez(Object.keys(PULA_E[obce[i]]).filter(k => !swoi.includes(k))), gdzieW = 1 + floor(R() * 2);
    const fala_ = (rodz, start = []) => { const l = [...start]; while (l.length < 2 || l.length < NAJW && l.reduce((a, k) => a + zycieW(k), 0) < .85 * ZYCIE_F) l.push(l.length === 1 ? rodz[0] : wez(rodz)); return tas(l); }; // słabych przychodzi więcej, silnych mniej
    const arena = i => { // na każdej arenie dwa potwory tej krainy i gość z innej
      const g_ = gosc(i), rodz = [g_, ...tas(swoi).slice(0, 2)], fale = [i === 1 ? ['!' + wez(rodz)] : fala_(rodz), fala_(rodz, i === 2 ? ['+' + wez(rodz)] : [])], l = fale.flat();
      return { c: 3, j: i === 2 ? 6 : 5, wyg: i === gdzieW ? wez(WYG_A[kr]) : '', fale, hpM: moc(n, i + 1) * 2 * ZYCIE_F / l.reduce((a, k) => a + zycieW(k), 0), monM: MONET_A / l.reduce((a, k) => a + M[goly(k)].mon * (/[+!]/.test(k[0]) ? 3 : 1), 0), kaluze }; // hpM wyrównuje życie całej areny, żeby galarety nie były łatwiejsze od gargulców
    };
    const bs = [BOSS_E[kr], ...(dwaj(n) ? [BOSS_E[wez(obce)]] : [])], stol = { c: 2, j: 4, fale: [], ognisko: 1 };
    return [{ ...stol, zapis: 1 }, arena(0), arena(1), arena(2), { c: 2, j: 4, fale: [], kupiec: 1, zapis: 1 }, stol,
      { c: 3, j: 6, wyg: WYG_B[kr], fale: [bs], boss: 1, hpM: moc(n, 6), hpB: Object.fromEntries(bs.map(k => [k, M.kolos.hp * moc(n, 6) / TRUD[KRAINY.length] / bs.length / M[k].hp])), monM: MONET_B / bs.reduce((a, k) => a + M[k].mon, 0), kaluze }]; // każdy boss ma tyle życia, ile miałby tu kolos, a dwaj dzielą je między siebie
  }

  /* ---------- bieg ---------- */
  const rekord = () => +store.get('fig_dalej') || 0, skonczona = () => { for (const n of ['fig_podroz', FINAL]) { const s = zapisany(n); if (s && s.koniec) return s; } return null; };
  const BIEG = 'fig_dalej_bieg', FINAL = 'fig_podroz_final', odczytB = (t, k) => { const s = odczyt(t, k); if (!s || !s.dal) return null; s.guz = 0; return s; };
  function przenies() { // do v238 bieg leżał w miejscu Podróży, a skończona Podróż tylko w nim
    const t = store.get('fig_podroz'); if (!t || !/"dal":\{/.test(t)) return; const s = zapisany('fig_podroz'), b = Zapis.czytaj(BIEG, odczytB); if (!s || !s.dal || (!b || s.dal.n > b.dal.n) && !store.set(BIEG, t)) return; store.usun('fig_podroz'); store.set('fig_podroz', s.dal.kop);
  }
  const zMenu = () => Zapis.czytaj(BIEG, odczytB) ? Zapis.start(BIEG, odczytB, podroz, () => graj()) : store.get(BIEG + Zapis.BRAK) ? Zapis.odNowa(BIEG, () => graj()) : graj(); // „Gram dalej”: trwający bieg albo nowy
  function graj(s = skonczona()) { // s: skończona Podróż; bez niej bierze tę z zapisu
    if (!s) return; if (s.dal) s = Kosci.stary(na4(JSON.parse(s.dal.kop))); const kop = JSON.stringify({ ...s, koniec: 1 }); if (!s.test) store.set('fig_egzamin', '1'); /* Egzamin zostaje otwarty, choć Podróż w zapisie znowu trwa */ PDR = s; przedmioty = [...s.prz];
    Object.assign(s, { kr: KRAINY.length - 1, nr: 0, por: 0, koniec: 0, roz: 3, ob: 3 }); s.kosci.z = Math.random().toString(36).slice(2); /* każde granie dalej ma inne kości */ if (!s.kosci.kub.length) Kosci.wez(Kosci.zlota({ nr: 9 }), { nr: 9 }); // kto pokonał kolosa, zanim były złote kości, też ją dostaje
    s.dal = { n: KRAINY.length + 1, z: Math.random().toString(36).slice(2), rek0: rekord(), kop }; return podroz(s);
  }
  function wejdz(s) { // woła to podroz(), także po odświeżeniu strony
    if (!s.dal) return null; Kosci.cofnij(kluczM({ nr: (s.tu || s).nr })); if (!s.test && s.dal.n > rekord()) store.set('fig_dalej', String(s.dal.n)); return mapa(s);
  }
  function nast(s) { const d = s.dal; d.n++; s.nr = s.koniec = s.por = 0; s.ulO = s.ulO.filter(k => k >= (d.n - 1) * 100); s.skl = {}; } // do dawnych stołów i sklepów już się nie wraca, więc zapis nie rośnie
  const po = s => !!(s && s.dal && s.dal.po); // po śmierci nic już nie nadpisuje zapisu skończonej Podróży
  function smierc() { const d = PDR.dal; if (d && d.po) return; delete PDR.wskrz; /* Łza feniksa znowu działa */ zapisz(); /* porażka kasuje miejsce powrotu po przerwie */ if (!d) return; d.po = 1; if (PDR.test) store.set('fig_test', d.kop); else store.usun(BIEG); } // od razu, żeby odświeżenie strony nie cofało śmierci

  /* ---------- napisy ---------- */
  const nazwa = n => 'Kraina ' + n, znak = () => PDR && PDR.dal ? `<li class="ktora">${nazwa(PDR.dal.n)}</li>` : ''; // mała plakietka pod paskiem drogi
  function koniec() { // po bossie następna kraina, po śmierci wynik i rekord
    const d = PDR.dal, w = S.wygrana, kr = krW(), n = d.n, e = $('cdn'); if (w && !S.nast) { nast(PDR); S.nast = 1; } zapisz(); $('wynik').hidden = $('zebrane').hidden = true; e.hidden = false; $('inna').textContent = 'Do menu';
    if (w) { $('pokonany').src = adr(`g/${BOSS_E[kr]}_z.webp`); $('koniec').querySelector('h2').textContent = kr === KRAINY.length - 1 ? 'Świątynia za tobą' : KRAINY[kr].koniec; e.textContent = `${nazwa(d.n)}: ${KRAINY[krW()].nazwa}`; $('jeszcze').textContent = 'Dalej'; return; }
    $('koniec').classList.add('bez_k'); $('koniec').querySelector('h2').textContent = 'Mag leży'; e.innerHTML = `<b>${nazwa(n)}</b><span>${n > d.rek0 ? 'Nowy rekord!' : 'Rekord: ' + d.rek0}</span>`; $('jeszcze').textContent = 'Jeszcze raz';
  }
  Object.assign(ANG, { 'Gram dalej': 'Play on', 'Świątynia za tobą': 'Temple cleared', 'Rekord': 'Record' }); WZORY.push([/^Kraina (\d+)$/, 'Land $1']);
  return { BIEG, FINAL, przenies, zMenu, mapa, graj, wejdz, nast, po, smierc, koniec, znak, nazwa, skonczona, rekord, moc, dwaj };
})();
