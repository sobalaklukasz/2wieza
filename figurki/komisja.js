'use strict';
/* Egzamin przed komisją. Bieg to dziesięć egzaminów, a ich liczba daje ocenę od 1 do 6+ (OCENY), która idzie do rankingu. Po dziesiątym jest świadectwo i można grać dalej bez końca (E.bk): każdy następny egzamin ma te same kości i coraz więcej życia.
   Jeden egzamin: komisja rzuca kośćmi (kraina, potwory, boss, rodzaj walki), gracz raz za darmo przerzuca dowolne z nich, układa kości przy stole, zarabia na dwóch arenach na czas, idzie do kupca i na bossa.
   Na każdym następnym dochodzi jedna rzecz (NOWOSCI): kość potworów, bossów albo walki, złote ścianki, a na dwóch ostatnich najgorsze klątwy.
   Kraina wypada jedna z dwunastu: pięć z Przygody i siedem nowych (KRAJE_N, numery od 100 jak w nowekr.js). Nowa przychodzi z całą swoją mechaniką, muzyką, trzema potworami (na trzech pierwszych kościach) i bossem (na pierwszej). Jej potwory i boss żyją tylko u siebie: kto przerzuci taką kość, dostaje gościa ze starej krainy, a kto przerzuci samą krainę, temu razem z nią przerzucą się te kości. We dwóch wypada tylko pięć starych krain, bo mechaniki nowych każdy telefon liczyłby inaczej.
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
const KRAJE_M = [ // mechaniki starych krain (me_*.js): tylko Egzamin w pojedynkę, zamiast cechy z KRAJE, która zostaje we dwóch
  { plus: ['Purchawki usypiają wrogów', 'Puffballs put enemies to sleep'], minus: ['Ty w ich chmurze zwalniasz', 'Their cloud slows you down'] },
  { plus: ['Rosiczki zjadają wrogów', 'Flytraps eat enemies'], minus: ['Ciebie też ugryzą', 'They bite you too'] },
  { plus: ['Pchnij śnieżną kulę, a porwie wrogów', 'Push the snowball to sweep enemies up'], minus: ['Odbita wraca i może cię potrącić', 'It bounces back and can hit you'] },
  { plus: ['W świetle latarni wrogowie płoną', 'Enemies burn in lantern light'], minus: ['Po ciemku atakują duchy', 'Ghosts attack in the dark'] },
  { plus: ['Połącz trzy gwiazdy, a światło uderzy', 'Link three stars and light strikes'], minus: ['Ciebie też, gdy staniesz na linii', 'You too, if you stand on a line'] }];
const KRAJE = [ // cecha krainy: zaleta, wada, efekty (ta sama kolejność co KRAINY)
  { plus: ['Ty chodzisz o 15% szybciej', 'You walk 15% faster'], minus: ['Zasięg czarów mniejszy o 15%', 'Spell range 15% shorter'], ef: { krok: 15, zasieg: -15 } },
  { plus: ['Wrogowie są o 20% wolniejsi', 'Enemies are 20% slower'], minus: ['Ty chodzisz o 15% wolniej', 'You walk 15% slower'], ef: { wtempo: -20, krok: -15 } },
  { plus: ['40% więcej monet', '40% more coins'], minus: ['Wrogowie mają 25% więcej życia', 'Enemies have 25% more health'], ef: { mon: 40, hp: 25, bossHp: 25 } },
  { plus: ['Czary biją o 25% mocniej', 'Spells hit 25% harder'], minus: ['Wrogowie są 15% szybsi', 'Enemies are 15% faster'], ef: { sila: 25, wtempo: 15 } },
  { plus: ['Czarujesz o 25% szybciej', 'You cast 25% faster'], minus: ['Pociski wrogów lecą o 40% szybciej', 'Enemy shots fly 40% faster'], ef: { tempo: 20, kulV: 40 } }
];
const KRAJE_N = [ // nowe krainy w kolejności Nk.SPIS; cechą każdej jest jej mechanika, więc nie mają innych efektów. Nazwy, potwory i bossowie stoją tu drugi raz (pilnuje tego test nk_egzamin.mjs), bo rzut pokazuje się, zanim przyjdzie plik krainy
  { id: 'kopalnia', n: ['Stara kopalnia', 'Old mine'], pot: ['brylka', 'kilof', 'dynamit'], boss: 'wiertlo', plus: ['Wózek rozjeżdża wrogów', 'The mine cart runs enemies over'], minus: ['Ciebie też może potrącić', 'It can hit you too'] },
  { id: 'piaski', n: ['Gorące piaski', 'Hot sands'], pot: ['kaktus', 'skorpion', 'mumia'], boss: 'sfinks', plus: ['Wiatr spycha wrogów', 'The wind pushes enemies'], minus: ['Ciebie i twoje czary też', 'You and your spells too'] },
  { id: 'wulkan', n: ['Ogniste pola', 'Fiery fields'], pot: ['ognik', 'zolw', 'salamandra'], boss: 'piecuch', plus: ['Wrogowie wpadają do lawy', 'Enemies fall into the lava'], minus: ['Ty też możesz wpaść', 'You can fall in too'] },
  { id: 'slodycze', n: ['Kraina słodyczy', 'Land of Sweets'], pot: ['piernik', 'zelek', 'lizak'], boss: 'tort', plus: ['Skaczesz z galaretki wrogom na głowy', 'Jelly launches you onto enemies’ heads'], minus: ['Wrogowie też na niej skaczą', 'Enemies bounce on it too'] },
  { id: 'glebina', n: ['Dno morza', 'Bottom of the sea'], pot: ['krab', 'najezka', 'meduza'], boss: 'osmiornica', plus: ['Bąble dają powietrze i łapią wrogów', 'Bubbles give you air and trap enemies'], minus: ['Pod wodą kończy ci się powietrze', 'You run out of air under water'] },
  { id: 'biblioteka', n: ['Zaczarowana biblioteka', 'Enchanted library'], pot: ['ksiega', 'kalamarz', 'ptak'], boss: 'mol', plus: ['Wejdź w księgę, wyjdziesz drugą', 'Enter one book, leave by the other'], minus: ['Wrogowie też tak chodzą', 'Enemies can do it too'] },
  { id: 'cyrk', n: ['Nocny cyrk', 'Night circus'], pot: ['pudelko', 'foka', 'balonik'], boss: 'dyrektor', plus: ['Karuzela szarpie i wrogowie się chwieją', 'The carousel jerks and enemies stagger'], minus: ['Ciebie też wozi', 'It carries you too'] }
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
  const ROSNIE_K = [.35, .52, .82, 1.5, 2.5, 4, 6, 8.3, 10.8, 13.5], KROK_K = 2.5 /* ile życia mają potwory na kolejnych egzaminach i o ile rośnie ono po dziesiątym */, ROSNIE_KB = [.45, .85, 1.5, 2.4, 3.5, 5, 7, 9, 11, 13], KROK_KB = 2.5 /* to samo dla bossów */, TEMPO_K = [.86, .88, .94, 1.03, 1.12, 1.2, 1.27, 1.33, 1.38, 1.42], KROK_T = .05 /* ile razy szybsi są wrogowie na kolejnych egzaminach i o ile rośnie to dalej; po dziesiątym rośnie głównie szybkość, bo kto umie się leczyć, wytrzymałby samo życie bez końca */;
  const ZYCIE_P = 2.3, ZYCIE_B = 4200, NARAZ = 13; // ile razy więcej życia niż w Podróży ma potwór na pierwszym; życie bossa; ilu wrogów może być naraz; Liczby z pomiaru botami (robocze/boty/balans_egz.mjs, v263)
  const KRAJE_T = { 0: 1.05, 2: .94, 4: .94, 101: 1.02, 103: 1.06, 104: .9, 105: 1.13, 106: 1.2 }; // ile razy szybsze są potwory na arenach w tej krainie: wyrównuje krainy, których mechanika pomaga albo szkodzi bardziej niż inne
  const RODZ = { 1: [1, 1.2], 2: [.5, 1], 4: [.75, 1], 5: [1.5, 1.7] }; // rodzaj walki: ile razy więcej życia mają potwory i ile razy są szybsze (Pośpiech ma swoje 30% w RODZAJE), żeby żaden nie był dużo trudniejszy ani łatwiejszy niż inne
  const los = (E, t) => Egz._.ziarno(E.z + '/' + t + E.f + '/' + (E.pr || 0)), tas = (l, R) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, wez = (l, R) => l[floor(R() * l.length)];
  const ileN = (f, t) => NOWOSCI.slice(1, f + 1).filter(q => q === t).length, kosci = f => ({ w: 5 + ileN(f, 'wrog'), b: 1 + ileN(f, 'boss'), r: 1 + ileN(f, 'rodzaj') }), jest = s => !!(s && s.egz && s.egz.w === null);
  const klatwa = (k, n) => k === 4 && n === 3 ? SZAL_E : k === 4 && n === 1 ? BOSSY_E : KLATWY[k][n]; // dwie najgorsze klątwy mają tu swoje liczby
  const wiecej = (k, n) => { const e = klatwa(k, n)[1]; return !!(e.ile || e.wrog); }, PELNE = [0, 5]; // klątwy, które dokładają wrogów, nie wypadają razem z Hordą (arena jest już pełna, więc ubywałoby tylko życia) ani z Pojedynkiem (zawsze jeden wróg)
  const LATWE = { kr: [4, 101, 104, 105, 106], ro: [1, 3, 4] }, nowicjusz = E => { if (E.f || E.duo || E.w !== null) return 0; try { if (JSON.parse(store.get('fig_rank2') || '[]').length) return 0; const z = store.get('fig_egz1'); if (!z) store.set('fig_egz1', String(E.z)); return !z || z === String(E.z); } catch (e) { return 0; } }; // tylko najpierwszy egzamin w życiu wypada w łatwiejszej krainie i z łatwiejszą walką (pomiar v273: najtrudniejsze są Horda i Pojedynek). Do v277 trwało to aż do pierwszego zdanego i wyglądało, jakby kość nie losowała wszystkich krain (autor, 2027-01-01)
  const rodzaj = (R, E, inny, bez = []) => wez([0, 1, 2, 3, 4, 5].filter(q => (!nowicjusz(E) || LATWE.ro.includes(q)) && !bez.includes(q) && !(PELNE.includes(q) && E.kl.some(([a, b]) => wiecej(a, b))) && (inny === undefined || q !== inny && !(LICZBA.includes(q) && LICZBA.includes(inny)))), R);
  const nowaKl = (E, k, R, bez) => { const l = KLATWY[k].map((_, i) => i).filter(i => i !== bez && !E.kl.some(([a, b]) => a === k && b === i) && !(wiecej(k, i) && E.rz && E.rz.ro.some(q => PELNE.includes(q)))); return [k, wez(l, R)]; };

  /* ---------- kraina z kości: 0-4 z Przygody, od 100 nowe; na obrazku ścianek i wśród bossów nowe idą zaraz za starymi ---------- */
  const nowa = kr => kr > 99 ? KRAJE_N[kr - 100] : null, kraj = (kr, s) => { const K = nowa(kr), M = !K && Nk.zMech(s) && KRAJE_M[kr]; if (M) return { nazwa: KRAINY[kr].nazwa, ...M, ef: {} }; return K ? { nazwa: K.n[0], plus: K.plus, minus: K.minus, ef: {} } : { nazwa: KRAINY[kr].nazwa, ...KRAJE[kr] }; }, miejsceK = kr => kr > 99 ? kr - 95 : kr, boss = i => i > 4 ? KRAJE_N[i - 5].boss : BOSS_E[i];
  const obr = k => { const K = KRAJE_N.find(q => q.boss === k || q.pot.includes(k)); return K ? K.id + '/' + k : IMG[k] || k; }; // obrazek figurki na ściankę
  const wolnoTu = (k, kr) => { const K = nowa(kr); return PULA_E.some(p => p[k]) || !!K && K.pot.includes(k); }, bossTu = (i, kr) => i < 5 || i === miejsceK(kr); // potwory i boss nowej krainy żyją tylko u siebie
  const sciankiKr = z => { const n = miejsceK(z.kr); return z.kr > 99 || !PDR.egz.duo ? [0, 5, 10, 3, 8, 1].map(q => (n + q) % 12) : [0, 1, 2, 3, 4].map(q => (n + q) % 5).concat((n + 2) % 5); }, sciankiB = (z, i) => { const l = [0, 1, 2, 3, 4]; return z.kr > 99 && !i ? [miejsceK(z.kr), ...l] : [...l, (z.bo[i] + 2) % 5]; }; // co jest na pozostałych ściankach

  /* ---------- rzut komisji ---------- */
  const losKr = (E, R, bez) => wez([0, 1, 2, 3, 4, ...E.duo ? [] : KRAJE_N.map((_, i) => 100 + i)].filter(k => !bez.includes(k) && (!nowicjusz(E) || LATWE.kr.includes(k))), R); // bez: kraina poprzedniego egzaminu, a przy przerzucie także ta, która leży na stole
  function scianki(kr, zlote, R) { // sześć ścianek kości jednej krainy: każdy jej potwór, a najczęstsi po dwa razy; od piątego egzaminu dwie są złote
    const p = PULA_E[kr], l = Object.keys(p).sort((a, b) => p[b] - p[a]), s = tas([...l, ...l].slice(0, 6), R); if (zlote) for (const i of [0, 1]) s[i] = '+' + s[i]; return s;
  }
  function sciankiN(K, kr, zlote, R) { // kość nowej krainy: jej trzy potwory i trzej goście
    const p = PULA_E[kr], g_ = Object.keys(p).sort((a, b) => p[b] - p[a]), s = tas([...K.pot, ...[...g_, ...g_].slice(0, 3)], R); if (zlote) for (const i of [0, 1]) s[i] = '+' + s[i]; return s;
  }
  const SWOJE = 3, potwor = (z, i) => z.sc[i][z.wr[i]], swoj = (z, i, R) => { const K = nowa(z.kr), sa = z.wr.map((_, n) => n < i && goly(potwor(z, n))); return wez([0, 1, 2, 3, 4, 5].filter(n => { const k = goly(z.sc[i][n]); return K.pot.includes(k) && !sa.includes(k); }), R); }; // na trzech pierwszych kościach wypadają od razu wszystkie trzy potwory krainy
  const pada = (z, i, R) => { const sa = z.wr.map((w, n) => w < 0 ? '' : goly(potwor(z, n))), l = [0, 1, 2, 3, 4, 5], w = l.filter(n => !sa.includes(goly(z.sc[i][n]))); return wez(w.length ? w : l, R); }; // co wypada na kości i: nikt, kto już leży na stole
  const dawny = z => { if (typeof z.sc[0] === 'string') z.sc = z.wr.map(() => z.sc); }; // zapis sprzed v214: wszystkie kości miały te same ścianki
  function rzuc(s) {
    const E = s.egz, R = los(E, 'rzut'), n = kosci(E.f), co = NOWOSCI[E.f], pkr = E.f || E.pop ? s.kr : -1 /* kraina poprzedniego egzaminu */, kr = losKr(E, R, [pkr]), K = nowa(kr), zl = ileN(E.f, 'zlote'), z = { kr, pkr, sc: [...tas([0, 1, 2, 3, 4], R), ...tas([0, 1, 2, 3, 4], R)].slice(0, n.w).map((q, i) => K && i < SWOJE ? sciankiN(K, q, zl, R) : scianki(q, zl, R)), wr: [] }; for (let i = 0; i < n.w; i++) z.wr.push(K && i < SWOJE ? swoj(z, i, R) : pada(z, i, R));
    const ro = [rodzaj(R, E)]; if (n.r > 1) ro.push(rodzaj(R, E, ro[0])); E.rz = { ...z, bo: Array.from({ length: n.b }, (_, i) => K && !i ? miejsceK(kr) : floor(R() * 5)), ro, kl: 0 };
    if (/latwa|najgorsza/.test(co || '')) { E.kl.push(nowaKl(E, co === 'latwa' ? 12 : 4, R)); E.rz.kl = 1; } s.kr = E.rz.kr;
  }
  function przerzuc(s, l) { // l: które kości, np. ['kr', 'w0', 'b1', 'r0', 'kl']; raz na egzamin. Oddaje te, które naprawdę lecą: z nową krainą zmieniają się jej potwory i boss
    const E = s.egz, z = E.rz, R = los(E, 'przerzut'); if (E.prz || !l.length) return []; E.prz = 1; const razem = new Set(), bylo = z.bo.join(), byloR = [...z.ro], inny = i => { const o = +bylo.split(',')[1 - i]; return l.includes('b' + (1 - i)) && z.bo[1 - i] === +bylo.split(',')[i] ? o : -1; }; // nic nie wypada drugi raz: ani na tej samej kości, ani ci sami dwaj na zamienionych
    if (l.includes('kr')) { const b = z.kr; z.kr = losKr(E, R, [b, z.pkr]); if (z.kr !== b && (b > 99 || z.kr > 99)) { const K = nowa(z.kr), st = tas([0, 1, 2].map(i => max(0, PULA_E.findIndex(p => z.sc[i].every(k => p[goly(k)] || !PULA_E.some(q => q[goly(k)]))))), R) /* stare krainy tych kości zostają (z nowej: kraina gości), bo trzecia kość z tej samej nie miałaby już kogo dać */, zl = ileN(E.f, 'zlote'); for (let i = 0; i < SWOJE; i++) { razem.add('w' + i); z.wr[i] = -1; z.sc[i] = K ? sciankiN(K, st[i], zl, R) : scianki(st[i], zl, R); } for (let i = 0; i < SWOJE; i++) z.wr[i] = K ? swoj(z, i, R) : pada(z, i, R); razem.add('b0'); z.bo[0] = K ? miejsceK(z.kr) : floor(R() * 5); } }
    for (const q of l) { const i = +q[1]; if (q === 'kr' || razem.has(q)) continue; else if (q === 'kl') { const [k, n] = E.kl.pop(); E.kl.push(nowaKl(E, k, R, n)); } else if (q[0] === 'w') z.wr[i] = pada(z, i, R); else if (q[0] === 'b') z.bo[i] = wez([0, 1, 2, 3, 4].filter(n => n !== z.bo[i] && n !== inny(i)), R); }
    const r = l.filter(q => q[0] === 'r').map(q => +q[1]); if (r.length > 1) { z.ro[0] = rodzaj(R, E, undefined, [byloR[0]]); z.ro[1] = rodzaj(R, E, z.ro[0], [byloR[1], z.ro[0] === byloR[1] ? byloR[0] : -1]); } else if (r.length) z.ro[r[0]] = rodzaj(R, E, z.ro[1 - r[0]], [byloR[r[0]]]); s.kr = z.kr; return [...new Set([...l, ...razem])];
  }

  /* ---------- kolejny egzamin i poprawka ---------- */
  function poziom(s) { const E = s.egz; delete E.kop; delete E.rz; Object.assign(E, { ok: 0, wid: 0, prz: 0, obl: 0, nast: 0 }); s.nr = 0; E.kop = JSON.stringify(s); rzuc(s); } // kop: jak było przed tym egzaminem, do poprawki
  function poprawka(s) { const E = s.egz, k = Kosci.stary(JSON.parse(E.kop)); Object.assign(k.egz, { sw: 0, pop: (E.pop || 0) + 1, pr: (E.pr || 0) + 1, zs: Math.random().toString(36).slice(2), hp: null, zab: E.zab, czas: E.czas, rzekl: E.rzekl }); k.kr = s.kr; /* poprawka jest w innej krainie niż oblany egzamin */ poziom(k); return k; } // ten sam egzamin od nowa, z nowym rzutem
  const zdane = E => E.f + (E.nast ? 1 : 0);

  /* ---------- mapa: stół, dwie areny na czas, kupiec, boss ---------- */
  function mapa(s, ef) {
    const E = s.egz, z = E.rz, R = los(E, 'mapa'), ros = ROSNIE_K[E.f] || ROSNIE_K[9] + KROK_K * (E.f - 9), rosB = ROSNIE_KB[E.f] || ROSNIE_KB[9] + KROK_KB * (E.f - 9), ma_ = n => z.ro.includes(n), zyc = 1 + (ef.hp || 0) / 100, kal = z.kr === 1 ? 2 : 0; let l = z.wr.map((_, i) => potwor(z, i)); for (let i = ef.wrog || 0; i > 0; i--) l.push(goly(potwor(z, floor(R() * z.wr.length))));
    if (ma_(0)) l = [...l, ...l]; if (ef.ile) l = l.flatMap(k => Array(Math.round(1 + ef.ile / 100)).fill(k)); if (ma_(5)) l = l.map(n => (/^[+*]/.test(n) ? '*' : '!') + goly(n)); const naraz = ma_(5) ? 1 : ma_(1) ? min(NARAZ, (max(2, Math.ceil(z.wr.length / 2)) + (ef.wrog || 0)) * Math.round(1 + (ef.ile || 0) / 100)) : NARAZ, k = (ma_(0) ? .5 : 1) * (ma_(1) ? 2 : 1);
    const nk = z.kr > 99, wyg = nk ? '' /* arena nowej krainy jest zajęta przez jej mechanikę, a jej boss walczy u siebie */ : [E.f % 2 ? 'burza' : 'pien', 'bagno', 'smok', 'cmentarz', E.f % 2 ? 'przepasc' : 'gwiazdy'][z.kr], wyg2 = nk ? '' : ma_(0) ? 'oboz' : E.f % 2 ? 'stol' : ''; // pierwsza arena wygląda jak kraina z kości, druga jak obóz (Horda), co drugi egzamin jak stół do gry, a boss jest zawsze w sali komisji
    const arena = wyg => { const fale = [], n = min(naraz, l.length), t = []; while (fale.length < 90) { while (t.length < n) t.push(...tas(l, R)); fale.push(t.splice(0, n)); } /* każda fala jest pełna: lista dłuższa niż fala płynie dalej w następnej */ return { c: 3, j: 5, wyg, fale, zapis: 1, czasA: CZAS_A, naraz: n, hpM: ZYCIE_P * ros * zyc * k * z.ro.reduce((a, r) => a * (RODZ[r] || [1])[0], 1), tempoA: z.ro.reduce((a, r) => a * (RODZ[r] || [1, 1])[1], KRAJE_T[z.kr] || 1), monM: k, kaluze: kal }; };
    const bs = z.bo.map(boss), Mb = q => M[q] || { hp: 1, mon: 1 }; /* pliku nowej krainy może jeszcze nie być; na planszę bez niego nikt nie wejdzie (podroz.js) */ for (let i = ef.bossy || 0; i > 0; i--) bs.push(wez(BOSS_E, R)); const n = bs.length, zycB = ZYCIE_B * rosB * (1 + (ef.bossHp || 0) / 100) * (n > 2 ? .42 : n > 1 ? .6 : 1);
    return [{ c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 }, arena(wyg), arena(wyg2), { c: 2, j: 4, fale: [], kupiec: 1, zapis: 1 }, { c: 3, j: 6, wyg: nk ? '' : 'sala', fale: [bs], boss: 1, zapis: 1, nB: n, hpB: Object.fromEntries(bs.map(q => [q, zycB / Mb(q).hp])), hpM: ZYCIE_P * ros * zyc * .5, monM: 34 / bs.reduce((a, q) => a + Mb(q).mon, 0), kaluze: kal }];
  }

  /* ---------- arena na czas: wrogowie dochodzą, aż skończy się czas ---------- */
  function koniecCzasu() { // wrogowie znikają bez monet; woła to także gość, gdy gospodarz da znać
    const m = S.mag; S.wrogowie = S.wrogowie.filter(w => w.t >= 0 || w.kukla); /* kto jeszcze nie spadł, już nie spadnie */ for (const w of S.wrogowie) if (!w.pada && !w.kukla) { w.t = max(w.t, .341); Object.assign(w, { pada: .001, pk: 1, skacze: null, cel: null, ukr: 0, banka: 0, wyn: 1, niewid: 1, st: 2, a: 0, zam: [], wydal: 1, nkSkok: null, nkSpada: null }); if (S.nk) Nk.przerwij(w); kurz(w.x, w.y, 1.4); }
      S.kulki = []; S.rzuty = []; S.kregi = S.kregi.filter(k => k.typ !== 'uwaga' && k.typ !== 'pas'); m.nietyk = max(m.nietyk, 2.5); dzw('dar'); napis(S.szop, 'Koniec czasu!', 2);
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
  const tempo = f => TEMPO_K[f] || TEMPO_K[9] + KROK_T * (f - 9);
  const naArenie = () => { const p = S && S.mapa && S.mapa[S.nr]; return !!(p && p.czasA); };
  return { jest, tempo, kosci, kraj, nowa, miejsceK, boss, obr, wolnoTu, bossTu, sciankiKr, sciankiB, rzuc, przerzuc, potwor, dawny, poziom, poprawka, zdane, mapa, krokA, koniecCzasu, zegar, naArenie, klatwa };
})();
