'use strict';
/* Egzamin przed komisją. Bieg to dziesięć egzaminów, a ich liczba daje ocenę od 1 do 6+ (OCENY), która idzie do rankingu. Po dziesiątym jest świadectwo i można grać dalej bez końca (E.bk): każdy następny egzamin ma te same kości i coraz więcej życia.
   Jeden egzamin: komisja rzuca kośćmi (kraina, potwory, boss, rodzaj walki), gracz raz za darmo przerzuca dowolne z nich, układa kości przy stole, zarabia na dwóch arenach na czas, idzie do kupca i na bossa.
   Na każdym następnym dochodzi jedna rzecz (NOWOSCI): kość potworów, bossów albo walki, złote ścianki, a na dwóch ostatnich najgorsze klątwy.
   Każda kość potworów ma na ściankach potwory z innej krainy, więc pięć pierwszych daje po jednym wrogu z każdej, a dalsze losują kolejne krainy. Ten sam potwór nie wypada dwa razy. Co wypadło, to przychodzi: układów jak w pokerze nie ma (autor je usunął).
   Tu są zasady, mapa i zegar areny, a ekrany są w egzamin.js. Wyzwanie dnia nie używa tego pliku i ma stare zasady. Ładuje się przed egzamin.js. */
const ILE_EGZ = 10, CZAS_A = 40; // ile egzaminów jest w biegu i ile sekund trwa arena
const OCENY = ['1', '2', '2+', '3', '3+', '4', '4+', '5', '5+', '6', '6+']; // ocena za 0, 1, 2… zdanych egzaminów
const SLOWA_K = [ // co komisja mówi przy tej ocenie
  ['Komisja zjadła w tym czasie obiad.', 'The board had lunch in the meantime.'], ['Zdane. Komisja sama jest zdziwiona.', 'Passed. The board is surprised too.'], ['Plus jest za czyste buty.', 'The plus is for clean shoes.'], ['Poprawnie. Nikt nie ziewnął.', 'Correct. Nobody yawned.'],
  ['Szkielet aż odłożył pióro.', 'The skeleton even put down his pen.'], ['Dobrze! Mistrz otworzył drugie oko.', 'Good! The master opened his other eye.'], ['Komisja przestała szeptać.', 'The board stopped whispering.'], ['Bardzo dobrze. Czarownica prawie się uśmiechnęła.', 'Very good. The witch almost smiled.'],
  ['Komisja prosi o autograf.', 'The board asks for an autograph.'], ['Celująco! Mistrz wstał z krzesła.', 'Excellent! The master stood up.'], ['Najlepsza ocena w historii Wieży!', 'The best grade in the Tower’s history!']
];
const NOWOSCI = [null, 'wrog', 'latwa', 'boss', 'zlote', 'wrog', 'latwa', 'rodzaj', 'najgorsza', 'najgorsza']; // co dochodzi na egzaminie 2, 3, 4…
const NOWE_T = { wrog: ['Kolejna kość potworów', 'One more monster die'], latwa: ['Łatwa klątwa', 'An easy curse'], boss: ['Druga kość bossów', 'A second boss die'], zlote: ['Złote ścianki na kościach potworów', 'Golden faces on the monster dice'], rodzaj: ['Druga kość walki', 'A second fight die'], najgorsza: ['Najgorsza klątwa', 'The worst curse'] };
const KRAJE = [ // cecha krainy: zaleta, wada, efekty (ta sama kolejność co KRAINY)
  { plus: ['Po arenie wraca całe życie', 'All health comes back after an arena'], minus: ['Zasięg czarów mniejszy o 15%', 'Spell range 15% shorter'], ef: { leczA: 99, zasieg: -15 } },
  { plus: ['Wrogowie są o 20% wolniejsi', 'Enemies are 20% slower'], minus: ['Ty chodzisz o 15% wolniej', 'You walk 15% slower'], ef: { wtempo: -20, krok: -15 } },
  { plus: ['40% więcej monet', '40% more coins'], minus: ['Wrogowie mają 25% więcej życia', 'Enemies have 25% more health'], ef: { mon: 40, hp: 25, bossHp: 25 } },
  { plus: ['Czary biją o 25% mocniej', 'Spells hit 25% harder'], minus: ['Po arenie nie wraca życie', 'No healing after an arena'], ef: { sila: 25, bezlecz: 1 } },
  { plus: ['Czarujesz o 25% szybciej', 'You cast 25% faster'], minus: ['Pociski wrogów lecą o 40% szybciej', 'Enemy shots fly 40% faster'], ef: { tempo: 20, kulV: 40 } }
];
const RODZAJE = [ // rodzaj walki na obu arenach; kolejność jak na obrazku eg_rodzaje
  { n: ['Horda', 'Horde'], t: ['2 razy więcej wrogów, ale słabszych', 'Twice as many enemies, but weaker'], ef: {} },
  { n: ['Olbrzymy', 'Giants'], t: ['Mniej wrogów, ale twardszych', 'Fewer enemies, but tougher'], ef: {} },
  { n: ['Pośpiech', 'Haste'], t: ['Wrogowie są o 30% szybsi', 'Enemies are 30% faster'], ef: { wtempo: 30 } },
  { n: ['Nieumarli', 'Undead'], t: ['Każdy pokonany wróg raz wraca', 'Every defeated enemy comes back once'], ef: { wstaje: 1 } },
  { n: ['Pancerze', 'Armour'], t: ['Słabe trafienia prawie nie ranią', 'Weak hits barely hurt'], ef: { panc: 1 } },
  { n: ['Pojedynek', 'Duel'], t: ['Jeden wróg naraz, ale wielki', 'One enemy at a time, but huge'], ef: {} }
], LICZBA = [0, 1, 5]; // te trzy zmieniają liczbę wrogów, więc dwie kości walki nigdy nie pokazują dwóch z nich naraz
const SZAL_E = [['Po 20 sekundach walki wrogowie wpadają w szał', 'After 20 seconds of a fight enemies go berserk'], { szal: 20 }]; // arena trwa krócej niż walka w wyzwaniu, więc i szał przychodzi wcześniej
const BOSSY_E = [['Przychodzi o jednego bossa więcej', 'One more boss comes'], { bossy: 1 }]; // z dwiema kośćmi bossów to razem trzech naraz

const Kom = (() => {
  const ROSNIE_K = [.45, .85, 1.5, 2.4, 3.5, 5, 7, 9.5, 12.5, 16], KROK_K = 3.5 /* o tyle rośnie po dziesiątym, tak samo jak na końcu listy */, ZYCIE_P = 2.3, ZYCIE_B = 4200, NARAZ = 13; // jak rośnie życie wrogów na kolejnych egzaminach; ile razy więcej życia niż w Podróży ma potwór na pierwszym; życie bossa; ilu wrogów może być naraz
  const los = (E, t) => Egz._.ziarno(E.z + '/' + t + E.f + '/' + (E.pr || 0)), tas = (l, R) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, wez = (l, R) => l[floor(R() * l.length)];
  const ileN = (f, t) => NOWOSCI.slice(1, f + 1).filter(q => q === t).length, kosci = f => ({ w: 5 + ileN(f, 'wrog'), b: 1 + ileN(f, 'boss'), r: 1 + ileN(f, 'rodzaj') }), jest = s => !!(s && s.egz && s.egz.w === null);
  const klatwa = (k, n) => k === 4 && n === 3 ? SZAL_E : k === 4 && n === 1 ? BOSSY_E : KLATWY[k][n]; // dwie najgorsze klątwy mają tu inne liczby niż w wyzwaniu
  const rodzaj = (R, inny) => wez([0, 1, 2, 3, 4, 5].filter(q => inny === undefined || q !== inny && !(LICZBA.includes(q) && LICZBA.includes(inny))), R), nowaKl = (E, k, R) => { const l = KLATWY[k].map((_, i) => i).filter(i => !E.kl.some(([a, b]) => a === k && b === i)); return [k, wez(l, R)]; };

  /* ---------- rzut komisji ---------- */
  function scianki(kr, zlote, R) { // sześć ścianek kości jednej krainy: każdy jej potwór, a najczęstsi po dwa razy; od piątego egzaminu dwie są złote
    const p = PULA_E[kr], l = Object.keys(p).sort((a, b) => p[b] - p[a]), s = tas([...l, ...l].slice(0, 6), R); if (zlote) for (const i of [0, 1]) s[i] = '+' + s[i]; return s;
  }
  const potwor = (z, i) => z.sc[i][z.wr[i]], pada = (z, i, R) => { const sa = z.wr.map((_, n) => goly(potwor(z, n))), l = [0, 1, 2, 3, 4, 5], w = l.filter(n => !sa.includes(goly(z.sc[i][n]))); return wez(w.length ? w : l, R); }; // co wypada na kości i: nikt, kto już leży na stole
  const dawny = z => { if (typeof z.sc[0] === 'string') z.sc = z.wr.map(() => z.sc); }; // zapis sprzed v214: wszystkie kości miały te same ścianki
  function rzuc(s) {
    const E = s.egz, R = los(E, 'rzut'), n = kosci(E.f), co = NOWOSCI[E.f], z = { sc: [...tas([0, 1, 2, 3, 4], R), ...tas([0, 1, 2, 3, 4], R)].slice(0, n.w).map(kr => scianki(kr, ileN(E.f, 'zlote'), R)), wr: [] }; for (let i = 0; i < n.w; i++) z.wr.push(pada(z, i, R));
    const ro = [rodzaj(R)]; if (n.r > 1) ro.push(rodzaj(R, ro[0])); E.rz = { ...z, kr: floor(R() * 5), bo: Array.from({ length: n.b }, () => floor(R() * 5)), ro, kl: 0 };
    if (/latwa|najgorsza/.test(co || '')) { E.kl.push(nowaKl(E, co === 'latwa' ? 12 : 4, R)); E.rz.kl = 1; } s.kr = E.rz.kr;
  }
  function przerzuc(s, l) { // l: które kości, np. ['kr', 'w0', 'b1', 'r0', 'kl']; raz na egzamin
    const E = s.egz, z = E.rz, R = los(E, 'przerzut'); if (E.prz || !l.length) return; E.prz = 1; for (const q of l) { const i = +q[1]; if (q === 'kr') z.kr = floor(R() * 5); else if (q === 'kl') { const [k] = E.kl.pop(); E.kl.push(nowaKl(E, k, R)); } else if (q[0] === 'w') z.wr[i] = pada(z, i, R); else if (q[0] === 'b') z.bo[i] = floor(R() * 5); }
    const r = l.filter(q => q[0] === 'r').map(q => +q[1]); if (r.length > 1) { z.ro[0] = rodzaj(R); z.ro[1] = rodzaj(R, z.ro[0]); } else if (r.length) z.ro[r[0]] = rodzaj(R, z.ro[1 - r[0]]); s.kr = z.kr;
  }

  /* ---------- kolejny egzamin i poprawka ---------- */
  function poziom(s) { const E = s.egz; delete E.kop; delete E.rz; Object.assign(E, { ok: 0, wid: 0, prz: 0, obl: 0, nast: 0 }); s.nr = 0; E.kop = JSON.stringify(s); rzuc(s); } // kop: jak było przed tym egzaminem, do poprawki
  function poprawka(s) { const E = s.egz, k = Kosci.stary(JSON.parse(E.kop)); Object.assign(k.egz, { sw: 0, pop: (E.pop || 0) + 1, pr: (E.pr || 0) + 1, zs: Math.random().toString(36).slice(2), hp: null, zab: E.zab, czas: E.czas }); poziom(k); return k; } // ten sam egzamin od nowa, z nowym rzutem
  const zdane = E => E.f + (E.nast ? 1 : 0);

  /* ---------- mapa: stół, dwie areny na czas, kupiec, boss ---------- */
  function mapa(s, ef) {
    const E = s.egz, z = E.rz, R = los(E, 'mapa'), ros = ROSNIE_K[E.f] || 16 + KROK_K * (E.f - 9), ma_ = n => z.ro.includes(n), zyc = 1 + (ef.hp || 0) / 100, kal = z.kr === 1 ? 2 : 0; let l = z.wr.map((_, i) => potwor(z, i)); for (let i = ef.wrog || 0; i > 0; i--) l.push(goly(potwor(z, floor(R() * z.wr.length))));
    if (ma_(0)) l = [...l, ...l]; if (ef.ile) l = l.flatMap(k => Array(Math.round(1 + ef.ile / 100)).fill(k)); if (ma_(5)) l = l.map(n => (/^[+*]/.test(n) ? '*' : '!') + goly(n)); const naraz = ma_(5) ? 1 : ma_(1) ? max(2, Math.ceil(l.length / 2)) : NARAZ, k = (ma_(0) ? .5 : 1) * (ma_(1) ? 2 : 1);
    const wyg = [E.f % 2 ? 'burza' : 'pien', 'bagno', 'smok', 'cmentarz', E.f % 2 ? 'przepasc' : 'gwiazdy'][z.kr], wyg2 = ma_(0) ? 'oboz' : E.f % 2 ? 'stol' : ''; // pierwsza arena wygląda jak kraina z kości, druga jak obóz (Horda), co drugi egzamin jak stół do gry, a boss jest zawsze w sali komisji
    const arena = wyg => { const fale = [], cz = Math.ceil(l.length / naraz), n = Math.ceil(l.length / cz); while (fale.length < 90) { const t = tas(l, R); for (let i = 0; i < t.length; i += n) fale.push(t.slice(i, i + n)); } return { c: 3, j: 5, wyg, fale, zapis: 1, czasA: CZAS_A, naraz: n, hpM: ZYCIE_P * ros * zyc * k, monM: k, kaluze: kal }; };
    const bs = z.bo.map(i => BOSS_E[i]); for (let i = ef.bossy || 0; i > 0; i--) bs.push(wez(BOSS_E, R)); const n = bs.length, zycB = ZYCIE_B * ros * (1 + (ef.bossHp || 0) / 100) * (n > 2 ? .42 : n > 1 ? .6 : 1);
    return [{ c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 }, arena(wyg), arena(wyg2), { c: 2, j: 4, fale: [], kupiec: 1, zapis: 1 }, { c: 3, j: 6, wyg: 'sala', fale: [bs], boss: 1, zapis: 1, nB: n, hpB: Object.fromEntries(bs.map(q => [q, zycB / M[q].hp])), hpM: ZYCIE_P * ros * zyc * .5, monM: 34 / bs.reduce((a, q) => a + M[q].mon, 0), kaluze: kal }];
  }

  /* ---------- arena na czas: wrogowie dochodzą, aż skończy się czas ---------- */
  function koniecCzasu() { // wrogowie znikają bez monet; woła to także gość, gdy gospodarz da znać
    const m = S.mag; S.wrogowie = S.wrogowie.filter(w => w.t >= 0 || w.kukla); /* kto jeszcze nie spadł, już nie spadnie */ for (const w of S.wrogowie) if (!w.pada && !w.kukla) { w.t = max(w.t, .341); Object.assign(w, { pada: .001, pk: 1, skacze: null, cel: null, ukr: 0, banka: 0, wyn: 1, niewid: 1, st: 2, a: 0, zam: [], wydal: 1 }); kurz(w.x, w.y, 1.4); }
      S.kulki = []; S.kregi = S.kregi.filter(k => k.typ !== 'uwaga'); m.nietyk = max(m.nietyk, 2.5); dzw('dar'); napis(S.szop, 'Koniec czasu!', 2);
  }
  const SLADY = [.35, .62]; // przy jakiej części wrogów, którzy zostali, widać już następnych
  function krokA(dt, p) {
    const m = S.mag, zyw = S.wrogowie.filter(w => !w.pada && !w.kukla).length; p.zost ??= p.czasA; if (Duo.leza()) return; if (p.fala) { const b = Math.ceil(p.zost); p.zost -= dt; if (b < 6 && b > 0 && Math.ceil(p.zost) < b) dzw('stuk', .5 + .1 * b); }
    if (p.zost <= 0) { Duo.ev('ka', p.nr); // resztę wrogów komisja zabiera i nie płaci za nich
      koniecCzasu(); return dalej(p);
    }
    p.przerwa -= dt; const nast = p.fale[p.fala]; /* na dwóch pierwszych egzaminach nowi spadają dopiero, gdy padną wszyscy; ślady na ziemi pokazują się przy ostatnich, żeby arena nie stała pusta */ if (p.przerwa > 0 || p.fala && (zyw > (PDR.egz.f < 2 ? floor(p.naraz * SLADY[0]) : floor(p.naraz * SLADY[1])) || zyw + nast.length > (NARAZ + 2) * Duo.razy())) return; fala(p); p.przerwa = .7;
    if (p.fala === 1 && !store.get('fig_czas')) { store.set('fig_czas', '1'); napis(S.szop, ['Pokonuj, ilu zdążysz!', 'Monety wydasz u kupca.'], 3.8); }
  }
  let byl = ''; function zegar() { // klepsydra w miejscu paska drogi
    const p = PDR && S && S.mapa && S.mapa[S.nr], e = $('droga'), li = e.querySelector('.pasek_c'), jest_ = !!(li && p && p.czasA && p.stan === 'walka' && p.fala); e.classList.toggle('czas', jest_); if (!jest_) { byl = ''; return; } const t = max(0, p.zost), n = Math.ceil(t), id = n + '/' + Math.round(t * 8); if (id === byl) return; byl = id; li.style.setProperty('--t', t / p.czasA); li.querySelector('b').textContent = n; li.classList.toggle('malo', n < 6);
  }
  const naArenie = () => { const p = S && S.mapa && S.mapa[S.nr]; return !!(p && p.czasA); };
  return { jest, kosci, rzuc, przerzuc, potwor, dawny, poziom, poprawka, zdane, mapa, krokA, koniecCzasu, zegar, naArenie, klatwa };
})();
