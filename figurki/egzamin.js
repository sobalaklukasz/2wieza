'use strict';
/* Egzamin: szybka gra, która otwiera się po skończonej Podróży (w testach zawsze). Postać ma od razu swoich siedem żywiołów (kosci.js), a gracz wybiera tylko postać. Same egzaminy, kości komisji i areny na czas są w komisja.js, a tu są postacie, zapis, ranking, ekrany i wyzwania dnia.
   Wyzwanie dnia ma własne, starsze zasady: trzy biomy z cechą (CECHY), a w każdym stół, od drugiego biomu także kupiec, trzy areny i boss; liczą się punkty. Bieg egzaminu poznaje się po E.w === null (Kom.jest).
   Klątwy, postacie, cechy i wyzwania to listy efektów. Sumę efektu daje egz('nazwa'), a te same nazwy co u rzeczy (sila, krok, zasieg…) dolicza rz() w rzeczy.js. Ładuje się po podroz.js i komisja.js, przed gra.js. */
const POSTACIE = [ // id, imię, trzy startowe różdżki (null: losowe), zaleta, wada, efekty; każda ma 6 żyć, chyba że zycie mówi inaczej
  ['kichot', 'Kichot', ['ogien', 'piorun', 'zimno'], ['Zaraził kichaniem innych magów', 'His sneeze spread to the other mages'], ['Żadnych sztuczek', 'No tricks'], {}],
  ['drzemislawa', 'Drzemisława', ['woda', 'zimno', 'natura'], ['Gdy stoi, czary biją 2 razy mocniej', 'Spells hit twice as hard while she stands'], ['Gdy idzie, nie czaruje', 'She casts nothing while walking'], {}],
  ['blefomir', 'Blefomir', null, ['2 przerzuty więcej przy stole', '2 more rerolls at the table'], ['U kupców płaci 2 razy więcej', 'Pays merchants twice as much'], { rzuty: 2, cena: 100 }],
  ['mogilka', 'Mogiłka', ['smierc', 'trucizna', 'kamien'], ['Śmierć bije o 40% mocniej, a co 6. zabity wróg leczy', 'Death hits 40% harder, every 6th kill heals'], ['Każdy cios boli 2 razy mocniej, a stół nie leczy', 'Every hit hurts twice as much, the table does not heal'], {}],
  ['pechoslaw', 'Pechosław', ['piorun', 'wiatr', 'ogien'], ['Każde stracone życie to czary +25%', 'Each lost life gives spells +25%'], ['Ma tylko 4 życia', 'Only 4 lives'], { zycie: -2 }],
  ['zmarzlina', 'Zmarzlina', ['zimno', 'woda', 'swiatlo'], ['Wrogowie blisko niej zwalniają', 'Enemies near her slow down'], ['Czaruje o 25% wolniej', 'Casts 25% slower'], { mroz: 135, tempo: -33 }],
  ['glazimir', 'Głazimir', ['kamien', 'natura', 'ogien'], ['Ma 9 żyć', '9 lives'], ['Chodzi o 30% wolniej', 'Walks 30% slower'], { zycie: 3, krok: -30 }],
  ['lunetta', 'Lunetta', ['swiatlo', 'piorun', 'wiatr'], ['Zasięg czarów +35%', 'Spell range +35%'], ['Z bliska bije 3 razy słabiej', 'Hits 3 times weaker up close'], { zasieg: 35 }],
  ['bulgot', 'Bulgot', ['trucizna', 'natura', 'woda'], ['W każdej walce jedna różdżka dostaje losowe combo', 'In every fight one wand gets a random combo'], ['Pozostałe różdżki biją 2 razy słabiej', 'The other wands hit half as hard'], {}],
  ['dukata', 'Dukata', ['wiatr', 'swiatlo', 'smierc'], ['Zbiera o połowę więcej monet', 'Collects 50% more coins'], ['Ma 4 życia, a każdy cios zabiera jej 5 monet', '4 lives, and every hit costs 5 coins'], { zycie: -2, mon: 50 }],
  /* czterej nowi magowie: umiejętności w magowie.js */
  ['zaroslaw', 'Żarosław', ['ogien', 'kamien', 'smierc'], ['Każdy atak główną różdżką: czary +5%, do +75%', 'Each main wand attack: spells +5%, up to +75%'], ['Bez ataku broda siwieje: -5% co 3 sekundy', 'When idle, his beard greys: -5% every 3 seconds'], {}],
  ['sztormir', 'Sztormir', ['woda', 'wiatr', 'piorun'], ['Rosną mu rude włosy, a potem zeskakują i biją wrogów', 'Red hair grows on him, then jumps off and fights enemies'], ['Po ciosie włosy wypadają. Nie nosi kapeluszy', 'A hit makes the hair fall out. He wears no hats'], {}],
  ['neonidas', 'Neonidas', ['swiatlo', 'piorun', 'trucizna'], ['Co 12 sekund włącza disco: wrogowie tańczą i nie atakują', 'Disco every 12 seconds: enemies dance and do not attack'], ['On też tańczy i wtedy nie czaruje', 'He dances too and casts nothing then'], {}],
  ['rabislaw', 'Rąbisław', ['natura', 'kamien', 'wiatr'], ['Co dziesiąty czar przewraca drzewo na wrogów', 'Every tenth spell drops a tree on enemies'], ['Drzewo może przygnieść i jego', 'The tree can crush him too'], {}]
].map(([id, n, r, plus, minus, ef]) => ({ id, n, r, plus: plus[0], minus: minus[0], ef, en: [plus, minus] }));
const POST_ = Object.fromEntries(POSTACIE.map(p => [p.id, p]));

const KLATWY = { // cztery kości, na każdej tyle klątw, ile ma ścianek
  12: [
    [['Wrogowie mają 20% więcej życia', 'Enemies have 20% more health'], { hp: 20 }], [['Boss ma 30% więcej życia', 'The boss has 30% more health'], { bossHp: 30 }], [['Wrogowie są 15% szybsi', 'Enemies are 15% faster'], { wtempo: 15 }], [['1 życie mniej', '1 life less'], { zycie: -1 }],
    [['30% mniej monet', '30% fewer coins'], { mon: -30 }], [['Gry u kupców o połowę droższe', 'Merchant games cost 50% more'], { cena: 50 }], [['Czary o 10% słabsze', 'Spells 10% weaker'], { sila: -10 }], [['Po arenie 1 kość mniej do wyboru', '1 less die to pick from after an arena'], { wybor: -1 }],
    [['Pociski wrogów lecą o 30% szybciej', 'Enemy shots fly 30% faster'], { kulV: 30 }], [['Zasięg czarów mniejszy o 12%', 'Spell range 12% shorter'], { zasieg: -12 }], [['Mag chodzi o 10% wolniej', 'The mage walks 10% slower'], { krok: -10 }], [['1 wróg więcej w każdej fali', '1 more enemy in every wave'], { wrog: 1 }]
  ],
  8: [
    [['1 przerzut mniej przy stole', '1 less reroll at the table'], { rzuty: -1 }], [['Co drugi cios zabiera o 1 życie więcej', 'Every second hit takes 1 more life'], { cios2: 1 }], [['Comba o 30% słabsze', 'Combos 30% weaker'], { reak: -30 }], [['Wrogowie mają 45% więcej życia', 'Enemies have 45% more health'], { hp: 45, bossHp: 45 }],
    [['W każdej fali jest złoty wróg', 'Every wave has a golden enemy'], { zloty: 1 }], [['Po walce nie wraca życie', 'No healing after fights'], { bezlecz: 1 }], [['Czary o 20% słabsze', 'Spells 20% weaker'], { sila: -20 }], [['U kupca tylko 1 gra', 'Only 1 game at each merchant'], { gier: -2 }]
  ],
  6: [
    [['1 runa mniej', '1 rune less'], { kosci: -1 }], [['Żaden kupiec nie przyjdzie', 'No merchants will come'], { bezkupca: 1 }], [['Comba nie działają', 'Combos do not work'], { bezcomb: 1 }], [['Z bossów nie wypadają złote kości', 'Bosses drop no golden dice'], { bezzlotej: 1 }], [['Wrogowie mają 70% więcej życia', 'Enemies have 70% more health'], { hp: 70, bossHp: 70 }], [['Mag ma o połowę mniej życia', 'The mage has half the lives'], { pol: 1 }]
  ],
  4: [
    [['1 różdżka mniej', '1 wand less'], { roz: -1 }], [['Przychodzi trzech bossów naraz', 'Three bosses come at once'], { bossy: 2 }], [['2 razy więcej wrogów, każdy ma 25% mniej życia', 'Twice as many enemies, each with 25% less health'], { ile: 100, hp: -25 }], [['Po 45 sekundach walki wrogowie wpadają w szał', 'After 45 seconds of a fight enemies go berserk'], { szal: 45 }]
  ]
};
const CECHY = [ // cecha biomu w wyzwaniu dnia: nazwa, zdanie, efekty (ta sama kolejność co KRAINY)
  { n: ['Roje', 'Swarms'], t: ['2 razy więcej wrogów, każdy ma połowę życia', 'Twice as many enemies, each with half the health'], ef: { roj: 1 } },
  { n: ['Pośpiech', 'Haste'], t: ['Wrogowie są o 30% szybsi', 'Enemies are 30% faster'], ef: { wtempo: 30 } },
  { n: ['Olbrzymy', 'Giants'], t: ['Wrogów jest mało, ale mają 2 razy więcej życia', 'Few enemies, but with twice the health'], ef: { olbrzym: 1 } },
  { n: ['Nieumarli', 'Undead'], t: ['Każdy pokonany wróg raz wraca', 'Every defeated enemy comes back once'], ef: { wstaje: 1 } },
  { n: ['Pancerze', 'Armour'], t: ['Słabe trafienia prawie nie ranią', 'Weak hits barely hurt'], ef: { panc: 1 } }
];
const PULA_E = [{ slime: 5, ropucha: 2, grzyb: 2, sowa: 2, golem: 1 }, { komar: 4, slimak: 2, utopiec: 3, ropucha: 1 }, { troll: 3, golem: 2, pajak: 3, nietoperz: 2 }, { szkielet: 4, widmo: 3, nagrobek: 2 }, { zbroja: 3, astrolab: 3, gargulec: 2 }]; // kto wychodzi w którym biomie i jak często
const BOSS_E = ['krolowa', 'krolzab', 'kroltroli', 'wampir', 'kolos'];

/* Wyzwania dnia: [nazwa, postać, ile żywiołów (najwyżej 7), poziom, efekty, opis, stałe klątwy: [kość, numer w KLATWY]]. Co dzień następne z potasowanej listy, dla wszystkich takie samo. Wyzwanie ma trzy biomy, żeby zmieściło się w kilka minut. */
const WYZWANIA = [
  [['Mrowisko', 'Anthill'], 'kichot', 5, 1, { ile: 100, hp: -50 }, ['2 razy więcej wrogów, ale mają połowę życia', 'Twice as many enemies with half the health'], [[12, 8], [12, 4]]],
  [['Szklany mag', 'Glass mage'], 'pechoslaw', 6, 1, { sila: 100, pol: 1 }, ['Czary 2 razy mocniejsze, życia o połowę mniej', 'Spells hit twice as hard, half the lives'], [[12, 0], [12, 10]]],
  [['Drzemka pod gradem', 'Nap in the hail'], 'drzemislawa', 5, 0, { kulV: 60, zycie: 3 }, ['Pociski wrogów lecą dużo szybciej, 3 życia więcej', 'Enemy shots fly much faster, 3 more lives'], [[12, 1], [12, 6]]],
  [['Kasyno', 'Casino'], 'blefomir', 7, 2, { rzuty: 3, wybor: -1 }, ['3 przerzuty więcej, ale 1 kość mniej do wyboru', '3 more rerolls, but 1 less die to pick from'], [[12, 5], [12, 11], [8, 2]]],
  [['Pogrzeb za pogrzebem', 'Funeral after funeral'], 'mogilka', 4, 1, { cecha: 3 }, ['W każdym biomie wrogowie wracają po śmierci', 'In every biome enemies come back from death'], [[12, 4], [12, 9]]],
  [['Zamieć', 'Blizzard'], 'zmarzlina', 4, 2, { wtempo: 40, mroz: 60 }, ['Wrogowie są szybsi, ale mróz sięga dalej', 'Enemies are faster, but the frost reaches farther'], [[12, 3], [12, 8], [8, 0]]],
  [['Lawina', 'Avalanche'], 'glazimir', 4, 2, { ile: 50, pchn: 22 }, ['Więcej wrogów, a czary ich odpychają', 'More enemies, and spells push them away'], [[12, 6], [12, 1], [8, 7]]],
  [['Snajperka', 'Sharpshooter'], 'lunetta', 5, 2, { zasieg: 25, wtempo: 25 }, ['Jeszcze większy zasięg i szybsi wrogowie', 'Even longer range and faster enemies'], [[12, 11], [12, 3], [8, 5]]],
  [['Kipi!', 'Boiling over!'], 'bulgot', 6, 2, { reak: 60, hp: 40 }, ['Comba mocniejsze o 60%, wrogowie twardsi', 'Combos 60% stronger, tougher enemies'], [[12, 2], [12, 4], [8, 0]]],
  [['Skarbonka', 'Piggy bank'], 'dukata', 6, 2, { mon: 100, cena: 60 }, ['2 razy więcej monet, ale droższe gry', 'Twice the coins, but games cost more'], [[12, 0], [12, 8], [8, 4]]],
  [['Tylko dwa', 'Just two'], 'kichot', 2, 1, { kow: 1 }, ['Tylko dwa żywioły, ale raz połączysz różne', 'Only two elements, but you may merge them once'], [[12, 0], [12, 5]]],
  [['Burza nad stołem', 'Storm over the table'], 'pechoslaw', 4, 2, { piorun: 3 }, ['Co 3 sekundy piorun bije wroga', 'Lightning strikes an enemy every 3 seconds'], [[12, 0], [12, 9], [8, 2]]],
  [['Morze czasu', 'All the time in the world'], 'drzemislawa', 5, 2, { wtempo: -30, hp: 70 }, ['Wrogowie są powolni, ale bardzo twardzi', 'Enemies are slow but very tough'], [[12, 8], [12, 6], [8, 1]]],
  [['Jedna karta', 'One card'], 'blefomir', 6, 1, { roz: -1, sila: 60 }, ['1 różdżka mniej, czary mocniejsze o 60%', '1 wand less, spells 60% stronger'], [[12, 3], [12, 7]]],
  [['Krwawa zapłata', 'Blood price'], 'mogilka', 5, 2, { powal: 2, hp: 40 }, ['Po walce wracają 2 życia więcej, wrogowie twardsi', '2 more lives after each fight, tougher enemies'], [[12, 11], [12, 2], [8, 0]]],
  [['Lodowisko', 'Ice rink'], 'zmarzlina', 5, 1, { krok: 45, wtempo: 45 }, ['Wszyscy biegają o 45% szybciej', 'Everyone runs 45% faster'], [[12, 8], [12, 0]]],
  [['Zamurowany', 'Walled in'], 'glazimir', 5, 3, { zycie: 4, cios: 1 }, ['4 życia więcej, ale ciosy bolą mocniej', '4 more lives, but hits hurt more'], [[12, 1], [12, 2], [8, 3]]],
  [['Latarnia morska', 'Lighthouse'], 'lunetta', 4, 1, { ile: 60, hp: -30 }, ['Dużo wrogów z mniejszym życiem', 'Many enemies with less health'], [[12, 7], [12, 10]]],
  [['Zupa dnia', 'Soup of the day'], 'bulgot', 7, 3, { trut: 9 }, ['Każdy czar truje', 'Every spell poisons'], [[12, 6], [12, 0], [8, 2]]],
  [['Złoty interes', 'Golden deal'], 'dukata', 5, 1, { zloty: 1, mon: 60 }, ['W każdej fali złoty wróg i więcej monet', 'A golden enemy in every wave and more coins'], [[12, 5], [12, 3]]],
  [['Bez zakupów', 'No shopping'], 'kichot', 7, 2, { bezkupca: 1, wybor: 2 }, ['Kupcy nie przyjdą, za to 5 kości do wyboru', 'No merchants, but 5 dice to pick from'], [[12, 2], [12, 9], [8, 0]]],
  [['Fajerwerki', 'Fireworks'], 'pechoslaw', 6, 3, { wyb: 1.5, ile: 50 }, ['Pokonani wybuchają, a wrogów jest więcej', 'The defeated explode, and there are more enemies'], [[12, 3], [12, 8], [8, 6]]],
  [['Kocyk', 'Blanket'], 'drzemislawa', 4, 3, { blok: 3 }, ['3 pierwsze ciosy w każdej walce nie bolą', 'The first 3 hits in every fight do not hurt'], [[12, 0], [12, 11], [8, 5]]],
  [['Podwójny blef', 'Double bluff'], 'blefomir', 7, 3, { kow: 2 }, ['Przy stole 2 razy połączysz różne żywioły', 'Merge different elements twice at each table'], [[12, 4], [12, 7], [8, 3]]],
  [['Trzy trumny', 'Three coffins'], 'mogilka', 6, 0, { bossy: 2 }, ['Bossowie przychodzą po trzech', 'Bosses come in threes'], [[12, 4], [12, 7]]],
  [['Igloo', 'Igloo'], 'zmarzlina', 3, 0, { hp: 20 }, ['Tylko trzy żywioły i trochę twardsi wrogowie', 'Only three elements and slightly tougher enemies'], [[12, 9], [12, 1]]],
  [['Kamieniołom', 'Quarry'], 'glazimir', 6, 2, { cecha: 2 }, ['W każdym biomie czekają olbrzymy', 'Giants wait in every biome'], [[12, 8], [12, 3], [8, 7]]],
  [['Prześwietlenie', 'X-ray'], 'lunetta', 6, 3, { kryt: 20, sila: -20 }, ['Co piąty czar bije potrójnie, reszta słabiej', 'Every fifth spell hits triple, the rest are weaker'], [[12, 2], [12, 11], [8, 0]]],
  [['Bagno po uszy', 'Neck-deep'], 'bulgot', 4, 1, { cecha: 1 }, ['W każdym biomie wrogowie się spieszą', 'Enemies hurry in every biome'], [[12, 3], [12, 5]]],
  [['Pusta kasa', 'Empty till'], 'dukata', 7, 2, { mon: -60, darmo: 2 }, ['Mało monet, ale 2 gry u kupca za darmo', 'Few coins, but 2 free games at each merchant'], [[12, 0], [12, 7], [8, 2]]],
  [['Wyścig', 'Race'], 'kichot', 6, 3, { szal: 30, krok: 20 }, ['Po 30 sekundach walki wrogowie wpadają w szał', 'After 30 seconds of a fight enemies go berserk'], [[12, 0], [12, 8], [8, 1]]],
  [['Kot dziewięciu burz', 'Cat of nine storms'], 'pechoslaw', 5, 2, { zycie: 4, bezlecz: 1 }, ['4 życia więcej, ale po walce nic nie wraca', '4 more lives, but no healing after fights'], [[12, 1], [12, 4], [8, 6]]],
  [['Zimny prysznic', 'Cold shower'], 'drzemislawa', 4, 1, { reak: 40 }, ['Cztery żywioły i comba mocniejsze o 40%', 'Four elements and combos 40% stronger'], [[12, 7], [12, 11]]],
  [['Wszystko na jedną kość', 'All on one die'], 'blefomir', 5, 1, { scianki: 2, wybor: -1 }, ['5 takich samych ścianek, ale wybór z 2 kości', '5 matching sides, but only 2 dice to pick from'], [[12, 0], [12, 4]]],
  [['Zaduszki', 'All souls'], 'mogilka', 7, 3, { totem: 1.5 }, ['W walce pomaga wielki duszek', 'A big spirit helps in fights'], [[12, 9], [12, 2], [8, 3]]],
  [['Pełnia zimy', 'Deep winter'], 'zmarzlina', 6, 3, { stop: 3 }, ['Na starcie wrogowie stoją 3 sekundy', 'Enemies stand still for the first 3 seconds'], [[12, 3], [12, 11], [8, 4]]],
  [['Żywa skała', 'Living rock'], 'glazimir', 5, 1, { bezcomb: 1, sila: 90 }, ['Bez comb, za to czary mocniejsze o 90%', 'No combos, but spells 90% stronger'], [[12, 5], [12, 8]]],
  [['Zbroje i świece', 'Armour and candles'], 'lunetta', 5, 2, { cecha: 4 }, ['W każdym biomie wrogowie noszą pancerze', 'Enemies wear armour in every biome'], [[12, 3], [12, 4], [8, 7]]],
  [['Eksperyment', 'Experiment'], 'bulgot', 5, 2, { rzuty: 1, kow: 1 }, ['1 przerzut więcej i raz połączysz różne żywioły', '1 more reroll and one merge of different elements'], [[12, 0], [12, 2], [8, 5]]],
  [['Podatek', 'Tax'], 'dukata', 6, 3, { cena: 100, gier: 2 }, ['Gry 2 razy droższe, ale u kupca jest ich 5', 'Games cost double, but there are 5 at each merchant'], [[12, 6], [12, 1], [8, 4]]],
  [['Deszcz meteorów', 'Meteor shower'], 'kichot', 6, 3, { meteor: 5, ile: 40 }, ['Co 5 sekund spada meteor, a wrogów jest więcej', 'A meteor falls every 5 seconds, more enemies too'], [[12, 10], [12, 3], [8, 6]]],
  [['Czarny kot', 'Black cat'], 'pechoslaw', 7, 0, { cios: 1, sila: 40 }, ['Ciosy bolą mocniej, czary też', 'Hits hurt more, and so do spells'], [[12, 4], [12, 9]]],
  [['Rozgrzewka', 'Warm-up'], 'drzemislawa', 6, 2, { slad: 1.5 }, ['Za magiem zostaje ogień', 'The mage leaves fire behind'], [[12, 0], [12, 7], [8, 7]]],
  [['Krótka pamięć', 'Short memory'], 'blefomir', 4, 2, { kosci: -1, scianki: 1 }, ['1 runa mniej, ale kości mają 4 takie same ścianki', '1 rune less, but dice have 4 matching sides'], [[12, 6], [12, 5], [8, 3]]],
  [['Ostatni oddech', 'Last breath'], 'mogilka', 5, 1, { ranny: 80 }, ['Czary +80%, gdy mało życia', 'Spells +80% when health is low'], [[12, 1], [12, 2]]],
  [['Lód i ogień', 'Ice and fire'], 'zmarzlina', 5, 2, { zar: 8 }, ['Wrogowie obok maga płoną', 'Enemies near the mage burn'], [[12, 9], [12, 11], [8, 5]]],
  [['Buty z ołowiu', 'Lead boots'], 'glazimir', 7, 3, { stoj: 60 }, ['Czary +60%, gdy mag stoi', 'Spells +60% while standing'], [[12, 8], [12, 0], [8, 0]]],
  [['Nocna zmiana', 'Night shift'], 'lunetta', 7, 1, { cecha: 0 }, ['W każdym biomie czekają roje', 'Swarms wait in every biome'], [[12, 6], [12, 4]]],
  [['Przepis babci', 'Grandma’s recipe'], 'bulgot', 3, 0, { drugi: 30 }, ['Trzy żywioły, a co trzeci czar leci podwójnie', 'Three elements, every third spell flies twice'], [[12, 5], [12, 8]]],
  [['Wielka wyprzedaż', 'Big sale'], 'dukata', 7, 4, { cena: -50, hp: 30 }, ['Gry za pół ceny, ale twardsi wrogowie', 'Half-price games, but tougher enemies'], [[12, 3], [12, 2], [8, 6], [6, 3]]]
];
(() => { const d = l => { ANG[l[0]] = l[1]; }; for (const p of POSTACIE) p.en.forEach(d); for (const k in KLATWY) for (const q of KLATWY[k]) d(q[0]); for (const c of [...CECHY, ...RODZAJE]) { d(c.n); d(c.t); } for (const c of KRAJE) { d(c.plus); d(c.minus); } for (const q in NOWE_T) d(NOWE_T[q]); SLOWA_K.forEach(d); d(SZAL_E[0]); d(BOSSY_E[0]); for (const w of WYZWANIA) { d(w[0]); d(w[5]); }
  Object.assign(ANG, { 'Egzamin': 'Exam', 'Sam': 'Solo', 'Ze znajomym': 'With a friend', 'Gracie razem na dwóch telefonach': 'Play together on two phones', 'Stwórz pokój': 'Create a room', 'Mam kod': 'I have a code', 'Wpisz kod': 'Enter the code', 'Skasuj cyfrę': 'Delete a digit', 'Egzamin we dwóch': 'Exam for two', 'Podaj ten kod znajomemu': 'Give this code to your friend', 'Łączę…': 'Connecting…', 'Wybierzcie magów': 'Choose your mages', 'i stuknijcie Gotowe': 'and tap Ready', 'Gotowe': 'Ready', 'Czekamy…': 'Waiting…', 'Ty': 'You', 'Znajomy': 'Friend', 'Macie różne wersje gry.': 'Your game versions differ.', 'Odświeżcie stronę.': 'Refresh the page on both phones.', 'Nie ma takiego pokoju': 'There is no such room', 'W tym pokoju ktoś już jest': 'This room is already taken', 'Nie udało się połączyć': 'Could not connect', 'Brak internetu': 'No internet', 'Drugi gracz wyszedł': 'The other player left', 'Połączenie się zerwało': 'The connection was lost', 'Czekamy na drugiego gracza': 'Waiting for the other player', 'Teraz przerzuca drugi gracz': 'The other player may reroll now', 'Drugi gracz wyszedł. Grasz dalej sam.': 'The other player left. You play on alone.', 'Drugi gracz wyszedł.': 'The other player left.', 'Grasz dalej sam.': 'You play on alone.', 'Czekamy na drugiego maga.': 'We are waiting for the other mage.', 'Czekam na drugiego gracza': 'Waiting for the other player', 'Zacznij egzamin': 'Start the exam', 'Wróć do egzaminu': 'Back to the exam', 'Wyzwanie dnia': 'Daily challenge', 'Wróć do wyzwania': 'Back to the challenge', 'Ranking': 'Ranking', 'Startowe różdżki': 'Starting wands', 'losowe': 'random', 'Dalej': 'Next', 'Do stołu': 'To the table', 'Twoje klątwy': 'Your curses', 'Klątwy': 'Curses', 'Zagraj': 'Play', 'Zagraj jeszcze raz': 'Play again', 'Dzisiejsze wyniki': 'Today’s scores', 'Jeszcze nikt nie próbował': 'Nobody has tried yet', 'Tu pojawią się twoje wyniki': 'Your scores will appear here', 'Wyniki z tego telefonu': 'Scores from this phone', 'Wyzwanie wygrane!': 'Challenge won!', 'Wyzwanie przegrane': 'Challenge lost', 'Nowy rekord!': 'New record!', 'Do menu': 'To menu', 'Areny': 'Arenas', 'Bossowie': 'Bosses', 'Szybkość': 'Speed', 'Życie': 'Health', 'Razem': 'Total', 'Boss': 'Boss', 'Wróć': 'Back', 'Podglądnij klątwy': 'See curses', 'To skasuje zaczęty egzamin': 'This erases your current exam', 'zdany': 'passed', 'Poprzednia postać': 'Previous character', 'Następna postać': 'Next character', 'Najlepsza ocena': 'Best grade', 'Przerzuć': 'Reroll', 'Stuknij kości, żeby rzucić je jeszcze raz': 'Tap dice to roll them again', 'Możesz to zrobić tylko raz': 'You can do it only once', 'Nowe': 'New', 'Nowa klątwa': 'A new curse', 'Egzamin oblany': 'Exam failed', 'Ocena na teraz': 'Your grade so far', 'Poprawka': 'Resit', 'za krótką reklamę': 'for a short ad', 'Kończę': 'I’m done', 'Tu będzie reklama': 'An ad will be here', 'Świadectwo': 'Diploma', 'Zdane egzaminy': 'Exams passed', 'Zarobione monety': 'Coins earned', 'Koniec czasu!': 'Time’s up!', 'Pokonuj, ilu zdążysz!': 'Beat as many as you can!', 'Monety wydasz u kupca.': 'Spend the coins at the merchant.', 'Graj, ile chcesz': 'Play as much as you like' });
  WZORY.push([/^Poziom (\d)$/, 'Level $1'], [/^Biom (\d) z (\d)$/, 'Biome $1 of $2'], [/^Egzamin (\d+) z (\d+)$/, 'Exam $1 of $2'], [/^Zdane: (\d+) z (\d+)$/, 'Passed: $1 of $2'], [/^Zdane: (\d+)$/, 'Passed: $1'], [/^Egzamin (\d+)$/, 'Exam $1'], [/^(\d+) z (\d+)$/, '$1 of $2'], [/^(\d+)\. miejsce w rankingu$/, 'Number $1 in the ranking'], [/^Ocena (\d\+?)$/, 'Grade $1'], [/^Żywiołów: (\d+)$/, 'Elements: $1'], [/^Pokonane areny: (\d+) z (\d+)$/, 'Arenas cleared: $1 of $2'], [/^Pokonane areny: (\d+)$/, 'Arenas cleared: $1'], [/^Mnożnik poziomu ×([\d,.]+)$/, 'Level multiplier ×$1']); ustawJezyk(jezyk); // menu powstało, zanim były te angielskie teksty
})();

/* ---------- stan i efekty ---------- */
let efE = {}, efR = {}; const egz = k => PDR && PDR.egz ? (efE[k] || 0) + (efR[k] && Kom.naArenie() ? efR[k] : 0) : 0; // suma efektu z klątw, postaci, krainy i wyzwania; efR to kość walki, która działa tylko na arenach na czas
const KR = () => PDR.egz ? 2 : PDR.kr; // siła czarów i rzeczy: w Podróży rośnie z krainą, w Egzaminie jest stała i rosną tylko ulepszenia
const ODSTEP = ['proca', 'bomba', 'piorun', 'meteor', 'szCzar', 'krew', 'kocyk']; // tu liczba to odstęp, więc liczy się najmniejsza, a nie suma
const wSzale = () => { const p = PDR.egz && egz('szal') && S.mapa && S.mapa[S.nr]; return !!p && (p.czasW || 0) > egz('szal'); };
const tempoW = w => PDR.egz ? (1.12 + .06 * min(4, PDR.egz.f) + .02 * max(0, PDR.egz.f - 4)) * /* od szóstego egzaminu wrogowie przyspieszają już tylko trochę */ (1 + egz('wtempo') / (w && w.m.boss && egz('wtempo') > 0 ? 250 : 100)) /* boss przyspiesza mniej, żeby było widać, co szykuje */ * (wSzale() ? 1.5 : 1) : TEMPO[PDR.kr];
function mocE(nr, k, R) { // ile razy mocniejszy jest czar tej postaci
  const E = PDR && PDR.egz, m = S.mag; if (!E) return 1; if (E.p === 'drzemislawa') return m.idzie ? R && R.krok ? .05 : 1 : 2; if (E.p === 'mogilka') return k === 'smierc' || R && (R.a === 'smierc' || R.b === 'smierc') ? 1.4 : 1;
  if (E.p === 'zaroslaw') return Moce.mocne(); if (E.p === 'pechoslaw') return 1 + .25 * max(0, m.max - m.hp); if (E.p === 'bulgot') return S.bulg ? S.bulg.nr === nr ? 1 : .5 : .5; return 1;
}
const bezCzaru = () => PDR && PDR.egz && (PDR.egz.p === 'drzemislawa' && S.mag.idzie > .12 || Moce.disco());
const egzRe = i => egz('bezcomb') ? null : S && S.bulg && S.bulg.nr === i ? S.bulg.R : undefined; // combo narzucone przez klątwę albo Bulgota

const Egz = (() => {
  const AREN = 3, SK = [.75, 1, 1.25], ROSNIE = [.8, 1.35, 2.15], ZYCIE_A = 1500, ZYCIE_B = 4200, // wyzwanie dnia: ile razem życia mają wrogowie pierwszej areny i boss w pierwszym biomie, i jak to rośnie
    pulaE = kr => Object.entries(PULA_E[kr]).flatMap(([k, n]) => Array(n).fill(k));
  const mieszaj = s => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; };
  const ziarno = s => { let a = mieszaj(String(s)); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; // te same losy dla tego samego napisu: wyzwanie dnia jest dla wszystkich identyczne
  const tas = (l, R) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const dodaj = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; };
  const wyzw = s => s.egz.w === null ? null : WYZWANIA[s.egz.w], ileBiomow = s => Kom.jest(s) ? s.egz.bk ? Infinity : ILE_EGZ : 3; // bk: po dziesiątym egzaminie można grać bez końca (autor, 2026-12-29)
  function przelicz(s = PDR) { // wszystkie efekty zebrane w jedno miejsce
    efE = {}; efR = {}; const E = s && s.egz; if (!E) return; if (Kom.jest(s)) { dodaj(efE, POST_[E.p].ef); for (const [k, n] of E.kl) dodaj(efE, Kom.klatwa(k, n)[1]); dodaj(efE, KRAJE[s.kr].ef); for (const r of E.rz.ro) dodaj(efR, RODZAJE[r].ef); const n = max(1, 3 + (efE.roz || 0)); /* klątwa zabiera trzecią różdżkę dopiero w trakcie biegu, a przerzut może ją oddać */ if (n < s.roz) { E.r3 = s.r[2]; s.r[2] = null; } else if (n > s.roz && E.r3) { s.r[2] = E.r3; E.r3 = null; } s.roz = n; return; } const w = wyzw(s); dodaj(efE, POST_[E.p].ef); for (const [k, n] of E.kl) dodaj(efE, KLATWY[k][n][1]); if (w) dodaj(efE, w[4]); const c = w && w[4].cecha !== undefined ? w[4].cecha : s.kr; E.cecha = c; dodaj(efE, CECHY[c].ef);
  }
  const pelnia_ = () => { const v = 6 + rz('zycie'); return max(1, efE.pol ? Math.ceil(v / 2) : v); };
  function zestaw_(P, z, R) { // ograniczone żywioły: startowe różdżki i takie, z których da się ułożyć najwięcej comb
    const RN = zywiolyP(P.id); if (z > 6) return RN; let naj = null, ile_ = -1; for (let n = 0; n < 260; n++) { const s = P.r ? tas(P.r, R).slice(0, z) : [], l = [...s, ...tas(RN.filter(r => !s.includes(r)), R)].slice(0, z), c = Object.values(REAKCJE).filter(q => l.includes(q.k) && l.includes(q.a) && l.includes(q.b)).length + R() * .5; if (c > ile_) { ile_ = c; naj = l; } } return naj;
  }
  function nowy(o) { // o: { p: postać, w: numer wyzwania albo null, z: ziarno, l: trudność wyzwania }
    const R = ziarno(o.z), P = POST_[o.p], w = o.w === null || o.w === undefined ? null : WYZWANIA[o.w], s = nowaPdr(); s.egz = { p: o.p, l: o.l || 0, w: w ? o.w : null, z: String(o.z), dz: o.dz || null, kl: w ? w[6].map(q => [...q]) : [], ko: tas([0, 1, 2, 3, 4], R), ...(o.duo ? { duo: 1 } : {}), f: 0, pkt: { a: 0, b: 0, c: 0 }, ar: 0, czas: 0, zab: 0, zar: 0, hp: null };
    s.kr = s.egz.ko[0]; if (w) przelicz(s); else efE = {}; /* bez tego nowy egzamin brał liczbę różdżek i run z wyzwania dnia, które ktoś wcześniej tylko obejrzał */ s.runy = w ? zestaw_(P, w[2], R) : zywiolyP(o.p); const r = P.r && P.r.every(q => s.runy.includes(q)) ? [...P.r] : [...tas(s.runy, R), ...tas(s.runy, R)]; while (r.length < 3) r.push(...s.runy); s.roz = max(1, 3 + (efE.roz || 0)); s.ob = max(1, 3 + (efE.kosci || 0)); s.r = [0, 1, 2].map(i => i < s.roz ? r[i] : null); s.kup = tas(s.kup, R); s.ksiega = Object.keys(REAKCJE); s.egz.st = [...s.r]; s.egz.zs = w || o.duo ? Math.random().toString(36).slice(2) : String(o.z); /* ziarno stołów: w wyzwaniu każda próba ma inne rzuty, a we dwóch każdy ma swój stół */ s.kosci.kub = [Kosci.kosc(tas(s.runy, R)[0], R, 0, s.runy, efE.scianki || 0)]; /* autor: przed pierwszym stołem tylko jedna kość */ if (!w) { Kom.poziom(s); przelicz(s); } return s;
  }
  function mapa(s) { // stół, areny i boss; dla tego samego ziarna zawsze takie same
    if (Kom.jest(s)) return Kom.mapa(s, efE);
    const E = s.egz, R = ziarno(E.z + '/' + E.f), kr = s.kr, pula = pulaE(kr), wez = l => l[floor(R() * l.length)], ros = ROSNIE[E.f], lat_ = [.78, .85, .92][E.l] || 1, zyc = lat_ * (1 + (efE.hp || 0) / 100), zycB = lat_ * (1 + (efE.bossHp || 0) / 100); // w najłatwiejszych wyzwaniach wrogowie mają trochę mniej życia
    const baza = l => l.reduce((a, n) => a + M[goly(n)].hp * (n[0] === '+' ? 2 : 1) * (n === 'golem' ? 1.5 : 1) * (goly(n) === 'szkielet' || efE.wstaje ? 1.5 : 1), 0), mon = l => l.reduce((a, n) => a + M[goly(n)].mon * (n[0] === '+' ? 3 : 1), 0), m = [{ c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, kupiec: E.f > 0 && !efE.bezkupca ? 1 : 0 }];
    for (let a = 0; a < AREN; a++) {
      const rodz = tas([...new Set(tas(pula, R))], R).slice(0, a ? 3 : 2); const los_ = () => wez(pula.filter(k => rodz.includes(k))), nf = a > 1 ? 3 : 2, n0 = 3 + (a > 0), n = efE.roj ? Math.min(13, n0 * 2) : efE.olbrzym ? max(2, Math.round(n0 * .5)) : n0;
      const fale = Array.from({ length: nf }, () => Array.from({ length: n }, los_)), skala_ = ZYCIE_A * ros * SK[min(2, a)] / baza(fale.flat()); let tlok = 1;
      for (const f of fale) { for (let q = Math.round(f.length * (efE.ile || 0) / 100) + (efE.wrog || 0); q > 0; q--) f.push(los_()); if (f.length > 13) { tlok = max(tlok, f.length / 13); f.length = 13; } if (efE.zloty) f[0] = '+' + f[0]; } const monM = (24 + 5 * a) / mon(fale.flat()); /* najwyżej 13 wrogów naraz, za to z większym życiem */ m.push({ c: 3, j: a > 1 ? 6 : 5, wyg: a === 1 ? ['pien', 'bagno', 'smok', 'cmentarz', 'gwiazdy'][kr] : '', fale, zapis: 1, hpM: skala_ * zyc * tlok, monM, lim: 60, kaluze: kr === 1 ? 2 : 0 });
    }
    const b = BOSS_E[kr], n = 1 + (efE.bossy || 0), bs = Array(n).fill(b), obst = efE.roj ? Array.from({ length: 4 }, () => wez(['slime', 'slime', 'ropucha'].filter(k => PULA_E[kr][k]).concat(pula))) : []; m.push({ c: 3, j: 6, wyg: 'sala', fale: [[...bs, ...obst]], boss: 1, zapis: 1, hpB: Object.fromEntries(bs.map(k => [k, ZYCIE_B * ros * zycB * (n > 2 ? .42 : n > 1 ? .6 : 1) / M[k].hp])), hpM: ZYCIE_A * ros * zyc * .06 / 45, monM: 34 / bs.reduce((a, k) => a + M[k].mon, 0), nB: 1, lim: 90, kaluze: kr === 1 ? 2 : 0 }); return m;
  }
  function grafiki(m) { // złote odmiany potworów, których nie ma w Podróży
    for (const n of new Set(m.flatMap(p => p.fale.flat()).filter(n => /^[+*]/.test(n)).map(n => IMG[goly(n)] || goly(n)))) { FIG[n + '_zloty'] ||= FIG[n]; for (const q of ['', '_p1', '_p2']) if (!V[n + '_zloty' + q] && I[n + q]) { const i = I[n + '_zloty' + q] = zloty(I[n + q]); V[n + '_zloty' + q] = wersja(i); } }
  }

  /* ---------- w trakcie walki ---------- */
  function cios(duzy) { const E = PDR.egz; Moce.cios(); let n = 1 + (duzy && E.f > 1 ? 1 : 0) + egz('cios') + (egz('cios2') && (E.c2 = (E.c2 || 0) + 1) % 2 < 1 ? 1 : 0) /* liczy ciosy z całego Egzaminu, nie od nowa w każdej walce */ + (wSzale() ? 1 : 0); if (E.p === 'mogilka') n *= 2; if (E.p === 'dukata' && S.ile) S.ile = max(0, S.ile - 5); E.bol = (E.bol || 0) + 1; return n; }
  function zabity(w) { const E = PDR.egz; if (w.kukla) return; if (!Duo.cudzy) { E.zab++; if (E.p === 'mogilka' && E.zab % 6 === 0) lecz(1); } if (Duo.gosc) return; /* kto wstaje, rozstrzyga gospodarz */
    if (egz('wstaje') && !w.m.boss && !w.wst && w.k !== 'szkielet' && w.k !== 'golemik') { wrog((w.zl ? w.du ? '*' : '+' : w.du ? '!' : '') + w.k, w.x, w.y, 1.5); const g_ = S.wrogowie[S.wrogowie.length - 1]; g_.wst = 1; g_.hp = g_.max *= .5; g_.m = { ...g_.m, mon: 0 }; } }
  function fala_(p) { if (PDR.egz.p === 'bulgot' && !p.fala && p.fale.length) { const nr = floor(random() * PDR.roz), l = Object.values(REAKCJE); S.bulg = egz('bezcomb') ? { nr, R: null } /* bez comb jedna różdżka bije chociaż z pełną siłą */ : { nr, R: l[floor(random() * l.length)] }; } }
  function krok(dt, p) { Moce.krok(dt); if (p.stan === 'walka' && p.fale.length && !Duo.leza() && !S.koniec) { PDR.egz.czas += dt; p.czasW = (p.czasW || 0) + dt; if (egz('szal') && !p.szal && p.czasW > egz('szal')) { p.szal = 1; napis(S.szop, 'Wpadli w szał!', 2.4); dzw('klatwa'); trzes = 6; } } }
  function arena(p) { // punkty za arenę w wyzwaniu: tym więcej, im dalej, im szybciej i im mniej ciosów
    const E = PDR.egz; if (!p.fale.length || p.pktB) return; p.pktB = 1; S.bulg = null; if (Kom.jest(PDR)) { E.ar++; E.hp = S.mag.hp; return; } const f = E.f + 1, t = p.czasW || 0; E.ar++; if (p.boss) E.pkt.b += 250 * f * (p.nB || 1); else E.pkt.a += 100 * f; E.pkt.c += Math.round(max(0, (p.lim || 60) - t) * 2 * f); if (!E.bol) E.pkt.a += 40 * f; E.bol = 0; E.hp = S.mag.hp;
  }
  function wpisz(wyg) { const E = PDR.egz; if (E.duo) { E.kon = 1; return 0; } /* gra we dwóch nie rusza zapisu ani rankingu */ if (!E.kon) { E.kon = 1; store.usun(E.w === null ? 'fig_egz2' : 'fig_egzd'); E.m = doRankingu(E, wyg).m; } return E.m; } // koniec biegu od razu trafia do rankingu, więc odświeżenie strony go nie cofnie
  function biomZa() { const E = PDR.egz; E.nast = 1; if (E.f + 1 < ileBiomow(PDR)) zapisz(); else if (Kom.jest(PDR)) { E.m = E.duo ? 0 : doRankingu(E, 1).m; E.bk = 1; zapisz(); } /* najlepsza ocena jest już w rankingu, a bieg trwa dalej */ else wpisz(1); } // zapis od razu, żeby odświeżenie strony nie cofało zwycięstwa
  const ostatni = () => !Kom.jest(PDR) && PDR.egz.f + 1 >= ileBiomow(PDR); // ostatni biom wyzwania dnia
  function nastepny(s) { const E = s.egz; if (!E.nast) return; E.nast = 0; E.f++; s.nr = 0; if (E.f >= ileBiomow(s)) return; if (Kom.jest(s)) Kom.poziom(s); else s.kr = E.ko[E.f]; przelicz(s); }
  function smierc() { const E = PDR.egz; if (!Kom.jest(PDR) || E.pop) return wpisz(0); E.obl = 1; E.kto = S.zab; zapisz(); } // oblany egzamin można raz poprawić, więc do rankingu trafia dopiero potem

  /* ---------- zapis, ranking i wyzwanie dnia ---------- */
  const czytajL = n => { try { const l = JSON.parse(store.get(n) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  function wczytaj(d) { try { if (!d) { const p = JSON.parse(store.get('fig_egz') || 'null'); if (p && p.egz) { if (p.egz.w !== null) store.set('fig_egzd', store.get('fig_egz')); store.usun('fig_egz'); } } /* fig_egz to egzamin według dawnych zasad (bez końca), nie da się go dograć */ const s = JSON.parse(store.get(d ? 'fig_egzd' : 'fig_egz2') || 'null'); if (!s || !s.egz || !POST_[s.egz.p] || !s.kosci || !d && !s.egz.rz) return null; if (s.egz.rz) Kom.dawny(s.egz.rz); const q = Kosci.stary(na4({ ...nowaPdr(), ...s })); nastepny(q); return q.egz.f < ileBiomow(q) && (!d || q.egz.dz === dzis()) ? q : null; } catch (e) { return null; } }
  function zapiszE() { if (!PDR.egz.kon && !PDR.egz.duo) store.set(PDR.egz.w === null ? 'fig_egz2' : 'fig_egzd', JSON.stringify(PDR)); }
  const mnoz = l => 1 + .25 * l, punkty = E => Math.round((E.pkt.a + E.pkt.b + E.pkt.c) * mnoz(E.l));
  const dzis = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
  function wyzwanie(dz = dzis()) { const [r, m, d] = dz.split('-').map(Number), nr = Math.floor(Date.UTC(r, m - 1, d) / 864e5); return tas(WYZWANIA.map((_, i) => i), ziarno('kolejnosc' + Math.floor(nr / WYZWANIA.length)))[nr % WYZWANIA.length]; }
  function doRankingu(E, wyg) {
    if (E.w === null) { const r = { p: E.p, oc: Kom.zdane(E), zar: E.zar || 0, t: Math.round(E.czas), dz: dzis(), w: null, id: E.z }, l = czytajL('fig_rank2').filter(q => !E.bk || q.id !== E.z); /* granie bez końca poprawia swój wpis, a nie dodaje drugiego */ l.push(r); l.sort((a, b) => b.oc - a.oc || b.zar - a.zar); const ost = l.slice(0, 50); store.set('fig_rank2', JSON.stringify(ost)); return { r, m: ost.indexOf(r) + 1 }; } // egzamin: najpierw ocena, a przy tej samej ocenie zarobione monety
    const n = 'fig_rankd', r = { p: E.p, l: E.l, pkt: punkty(E), t: Math.round(E.czas), ar: E.ar, b: E.f + 1, wyg: wyg ? 1 : 0, dz: E.dz || dzis(), w: E.w }, l = czytajL(n); l.push(r); l.sort((a, b) => b.pkt - a.pkt); const ost = l.filter(q => l.filter(z => z.dz === q.dz).indexOf(q) < 10).sort((a, b) => a.dz < b.dz ? 1 : a.dz > b.dz ? -1 : b.pkt - a.pkt).slice(0, 300); store.set(n, JSON.stringify(ost)); return { r, m: ost.filter(q => q.dz === r.dz).indexOf(r) + 1 }; }
  const trwa = () => otwarty() && !!wczytaj(); // zaczęty egzamin, do którego można wrócić z menu
  const poPodrozy = () => store.get('fig_egzamin') === '1' || (() => { const s = zapisany('fig_podroz'); return !!(s && s.kr === 4 && s.koniec); })(), otwarty = () => pokazTesty() || poPodrozy();

  /* ---------- ekrany ---------- */
  let ek = '', wyb = { p: 'kichot' }, zakl = 'e', petlaK = 0, wyn = null, pewny_ = 0, wziete = new Set(), leca = null, rozW = null; // rozW: różdżki postaci w wyzwaniu dnia (przy dwóch żywiołach inne niż zwykle); wziete: kości zaznaczone do przerzutu; leca: które kości mają teraz wpaść (null: wszystkie leżą)
  const img = (n, k = '') => `<img src="g/${n}.webp?v=227" alt="" ${k}>`, kostkaK = (k, n) => `<i class="ko_kl k${k}${n === undefined ? '' : ' ik'}" style="--i:${n || 0}"></i>` /* n: która klątwa z KLATWY[k], jej ikonka jest wyryta na kości */, glowa = p => `<i class="glowa" style="--n:${POSTACIE.findIndex(q => q.id === p)}"></i>`;
  const kto = k => IMG[k] || k, cyfra = (n, k = '') => `<i class="cyfra ${k}" style="--n:${n}"></i>`, ocena = (n, k = '') => { const o = OCENY[min(n, ILE_EGZ)]; return `<span class="ocena ${k}" role="img" aria-label="Ocena ${o}">${cyfra(+o[0] - 1)}${o[1] ? cyfra(6, 'plusik') : ''}</span>`; }; // ocena czerwonym atramentem
  const kosc = (k, n) => `<button class="kosc" data-k="${k}" aria-pressed="false" aria-label="${n}"></button>` /* samo miejsce kości: bryłę rysuje bryly.js */, lada = (a, b = '', l = '', p = '') => `<div class="kom">${img('eg_komisja')}<div class="lada"><div class="bok">${l}</div><p><b>${a}</b>${b ? `<span>${b}</span>` : ''}</p><div class="bok">${p}</div></div></div>`;
  const cyfry = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), lp = n => String(n).replace('.', jezyk === 'en' ? '.' : ','), czas_ = t => `${floor(t / 60)}:${String(floor(t % 60)).padStart(2, '0')}`;
  const zSila = s => s.r.map((k, i) => k && k + ['', 2, 3][s.mie['r' + i] || 0]); // różdżki z modelem żywiołu, który pasuje do ich siły
  function rysPostac(c, p, r) { // ta sama figurka co w grze: ciało postaci i jej trzy różdżki
    const k = c.getContext('2d'), l = r || [null, null, null], n = q => l[q] ? l[q] : 'pusta', cialo = p === 'kichot' ? I.ma_cialo : laz('mb_' + p), zeby = p === 'kichot' ? I.ma_zeby : laz('mz_' + p), w = [laz('mn_p_' + n(2)), laz('mn_l_' + n(1)), laz('mn_u_' + n(0))]; c.width = 609; c.height = 487; if (!cialo || !zeby) return false;
    if (w[0]) k.drawImage(w[0], ...MN.p); if (w[1]) k.drawImage(w[1], ...MN.l); k.drawImage(cialo, 0, 0); const si = p === 'zaroslaw' ? laz('mb_zaroslaw_s0') : cialo; if (si && si !== cialo) k.drawImage(si, 0, 0); /* na początku broda jest siwa */ const [ux, uy] = ustaP(p), wg = p !== 'kichot' && Moce.wargi(c, p, zeby, 270 + ux, 250 + uy); if (w[2]) k.drawImage(w[2], MN.u[0] + ux, MN.u[1] + uy); wg ? k.drawImage(wg, 270 + ux, 250 + uy) : k.drawImage(zeby, 0, 0); return !!si && w.every(Boolean);
  }
  /* Obrazki postaci: ciało, usta i trzy różdżki. W menu gra pobiera je po cichu (grzej), najpierw wybraną postać i jej sąsiadów, więc przy zmianie są już w pamięci. */
  const czesci = (p, r) => { const n = q => r && r[q] || 'pusta'; return [...(p === 'kichot' ? [] : ['mb_' + p, 'mz_' + p]), ...(p === 'zaroslaw' ? ['mb_zaroslaw_s0'] : []), 'mn_p_' + n(2), 'mn_l_' + n(1), 'mn_u_' + n(0)]; }, wDrodze = {};
  const wezP = (p, r) => Promise.all(czesci(p, r).filter(n => !I[n]).map(n => wDrodze[n] ||= obrazek(n, '', 1).then(i => { I[n] ||= i; }, () => {}).then(() => { delete wDrodze[n]; })));
  let grzane = null; function grzej() { // głowy do wyboru, opisy, a potem postacie od wybranej na boki
    return grzane ||= (async () => { obrazek('ek_glowy', '', 1).catch(() => {}); const n = POSTACIE.length, i = POSTACIE.findIndex(p => p.id === wyb.p), l = POSTACIE.map((p, q) => [min((q - i + n) % n, (i - q + n) % n), p]).sort((a, b) => a[0] - b[0]).map(q => q[1]); await Promise.all(l.map(p => wezP(p.id, p.r))); if (POSTACIE.some(p => czesci(p.id, p.r).some(k => !I[k]))) grzane = null; })(); // zgubiony obrazek pobierze się przy następnym razie
  }
  async function naPlotno(c, p, r) { // rysuje postać dopiero wtedy, gdy ma wszystkie części, więc nic nie dochodzi po kawałku
    const kl = p + r; if (c.kl === kl) return; c.kl = kl; for (let q = 0; q < 6 && czesci(p, r).some(n => !I[n]); q++) { c.width = 1; if (q) await new Promise(ok => setTimeout(ok, 400 * q)); await wezP(p, r); if (c.kl !== kl || !c.isConnected) return; } rysPostac(c, p, r);
  }
  const figura = (sel, p, r) => { const c = $('egz').querySelector(sel); if (c) naPlotno(c, p, r); };
  /* Wybór postaci przesuwa się jak zdjęcia w telefonie: figurka i opis jadą za palcem, a puszczone same dojeżdżają (także po strzałce i po stuknięciu głowy).
     Miejsca mają numery bez końca. poz: co jest teraz na środku, z ułamkiem; cel: dokąd jedzie; baza: postać i stoi w miejscu n, a reszta po kolei obok niej; stoi: kto był widać przed skokiem do dalekiej głowy. */
  let poz = 0, cel = 0, ped = 0, baza = { n: 0, i: 0 }, stoi = new Map(), jedzie = 0, palec = null, szer = 390, poKlik = 0; const SPR = 15, nrP = p => POSTACIE.findIndex(q => q.id === p), ktoN = n => { const l = POSTACIE.length, i = stoi.has(n) ? stoi.get(n) : baza.i + n - baza.n; return (i % l + l) % l; };
  function ustaw() { // trzy płótna na zmianę; to, którego nie widać, dostaje następnego sąsiada dopiero w spoczynku
    const e = $('egz'), pl = e.querySelectorAll('.tor canvas'), sr = Math.round(poz), w = {}; if (pl.length < 3) return;
    for (let n = sr - 1; n <= sr + 1; n++) { const c = pl[(n % 3 + 3) % 3], d = n - poz, P = POSTACIE[ktoN(n)], widac = abs(d) < 1; c.style.visibility = widac ? 'visible' : 'hidden'; if (widac || !jedzie && !palec) naPlotno(c, P.id, P.r); if (!widac) continue; w[P.id] = d; c.style.transform = `translateX(${d * szer}px)`; c.style.opacity = szer < innerWidth - 1 ? min(1, 2 - 2 * abs(d)) : 1; } // na szerokim ekranie sąsiad gaśnie, zanim dojedzie do brzegu
    for (const k of e.querySelectorAll('.kar')) { const d = w[k.dataset.o]; k.style.visibility = d === undefined ? 'hidden' : 'visible'; if (d !== undefined) k.style.transform = `translateX(${d * 108}%)`; }
  }
  const miara = () => { const k = $('egz').querySelector('.ek'); if (k) szer = min(innerWidth, k.clientWidth * 1.27); }, stop = () => { cancelAnimationFrame(jedzie); jedzie = 0; };
  function dojedz() { // sprężyna bez odbicia; rusza z prędkością palca
    const m = SPR * abs(cel - poz); ped = max(-m, min(m, ped)); if (jedzie) return; let t0 = performance.now();
    const krok_ = t => { if (ek !== 'wybor') { jedzie = 0; return; } const dt = min(.05, max(0, (t - t0) / 1000)), d = poz - cel, q = (ped + SPR * d) * dt, z = Math.exp(-SPR * dt); t0 = t; poz = cel + (d + q) * z; ped = (ped - SPR * q) * z; if (abs(poz - cel) < .002 && abs(ped) < .05) { baza = { n: cel, i: ktoN(cel) }; stoi.clear(); poz = cel; ped = jedzie = 0; } else jedzie = requestAnimationFrame(krok_); ustaw(); }; jedzie = requestAnimationFrame(krok_);
  }
  function odNowa() { stop(); palec = null; stoi.clear(); poz = cel = ped = 0; baza = { n: 0, i: nrP(wyb.p) }; miara(); ustaw(); }
  function pokaz(n) { const inny = ek !== n; ek = n; const e = $('egz'); e.hidden = false; e.className = 'e_' + n; e.innerHTML = `<div class="ek${inny ? ' wchodzi' : ''}">${EKR[n]()}</div>`; if (PO[n]) PO[n](); }
  const gora = (t, w = 'wyjdz') => `<button class="wstecz" data-a="${w}" aria-label="Wróć">${img('ik_dom')}</button><h1>${t}</h1>`;
  const rozdz = r => r ? r.map(k => `<i>${img('gl_' + k)}</i>`).join('') : '<em>losowe</em>', reszta = P => zywiolyP(P.id).filter(k => !P.r || !P.r.includes(k)).map(k => img('zy_' + k)).join(''); // reszta: żywioły postaci, których nie ma jeszcze w różdżkach
  const zIlu = n => n > ILE_EGZ ? n : `${n} z ${ILE_EGZ}`; // dalej niż do dziesiątego gra się już bez końca
  const wierszE = (r, i) => `<li class="we">${glowa(r.p)}<b>${i + 1}</b><span>Zdane: ${zIlu(r.oc)}</span><u>${img('moneta3')}${cyfry(r.zar)}</u>${ocena(r.oc)}</li>`;
  const wiersz = (r, i) => `<li>${glowa(r.p)}<b>${i + 1}</b><span>Poziom ${r.l}</span><em>${r.wyg ? 'zdany' : ''}</em><u>${czas_(r.t)}</u><strong>${cyfry(r.pkt)}</strong></li>`;
  const guzS = () => `<button class="glowny" data-a="start">${pewny_ ? '<span>Na pewno?</span><small>To skasuje zaczęty egzamin</small>' : 'Zacznij egzamin'}</button>`;
  const EKR = {
    wybor() {
      const naj = czytajL('fig_rank2')[0]; return gora('Egzamin') + `<div class="zakl"><button data-a="sam" aria-pressed="${!dwoje}">Sam</button><button data-a="dwoch" aria-pressed="${!!dwoje}">Ze znajomym</button></div>
      <div class="post tor"><canvas></canvas><canvas></canvas><canvas></canvas></div><button class="str lewo" data-a="p-" aria-label="Poprzednia postać"></button><button class="str prawo" data-a="p+" aria-label="Następna postać"></button>
      <div class="glowy">${POSTACIE.map(p => `<button data-p="${p.id}" aria-label="${p.n}" aria-pressed="${p.id === wyb.p}">${glowa(p.id)}</button>`).join('')}</div>
      <div class="opis"><section class="kary">${POSTACIE.map(P => `<article class="kar" data-o="${P.id}"><p><b>${P.n}</b><span class="plus">${P.plus}</span><span class="minus">${P.minus}</span></p><div class="ma7${P.r ? '' : ' los'}"><div aria-label="Startowe różdżki">${rozdz(P.r)}</div><div>${reszta(P)}</div></div></article>`).join('')}</section></div>
      ${dwoje ? `<p class="naj"><span>${blad || 'Gracie razem na dwóch telefonach'}</span></p><button class="glowny" data-a="stworz">Stwórz pokój</button><div class="dol"><button class="maly" data-a="mamkod">Mam kod</button></div>` : `<p class="naj"${naj ? '' : ' style="visibility:hidden"'}>${naj ? `<span>Najlepsza ocena</span>${ocena(naj.oc)}` : ''}</p>
      ${guzS()}<div class="dol"><button class="maly" data-a="wyzwanie">Wyzwanie dnia</button><button class="maly" data-a="ranking">Ranking</button></div>`}`;
    },
    pokoj() { // obaj magowie obok siebie: ja po lewej, znajomy po prawej
      const { ja, on } = Duo.pokoj, st = Siec.stan, jest = st === 'gra', zle = on && on.zlaWer, P = POST_[ja.p];
      return gora('Egzamin we dwóch', 'zPokoju') + `<div class="kod_k">${zle ? '<span>Macie różne wersje gry.</span><span>Odświeżcie stronę.</span>' : jest ? '<span>Wybierzcie magów</span><span>i stuknijcie Gotowe</span>' : st === 'laczy' ? '<span>Łączę…</span>' : `<span>Podaj ten kod znajomemu</span><b>${Siec.kod}</b>`}</div>
      <div class="dwaj">${[['Ty', ja.p, ja.g], ['Znajomy', on && on.p, on && on.g]].map(([n, p, g]) => `<div${p ? '' : ' class="nikt"'}><canvas></canvas><span>${n}</span><b>${p ? POST_[p].n : ''}</b><em${g ? '' : ' style="visibility:hidden"'}>Gotowe</em></div>`).join('')}</div>
      <div class="glowy">${POSTACIE.map(p => `<button data-p="${p.id}" aria-label="${p.n}" aria-pressed="${p.id === ja.p}">${glowa(p.id)}</button>`).join('')}</div>
      <div class="opis"><p><b>${P.n}</b><span class="plus">${P.plus}</span><span class="minus">${P.minus}</span></p><div class="ma7${P.r ? '' : ' los'}"><div aria-label="Startowe różdżki">${rozdz(P.r)}</div><div>${reszta(P)}</div></div></div>
      <button class="glowny" data-a="gotow"${jest && !ja.g && !zle ? '' : ' disabled'}>${ja.g ? 'Czekamy…' : 'Gotowe'}</button>`;
    },
    kod() { return gora('Wpisz kod', 'zKodu') + `<div class="cztery">${[0, 1, 2, 3].map(i => `<b>${kodW[i] || ''}</b>`).join('')}</div><p class="slowo">${Siec.stan === 'laczy' ? 'Łączę…' : blad}</p><div class="cyfry">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'c'].map(n => n === '' ? '<i></i>' : n === 'c' ? '<button class="cof" data-n="c" aria-label="Skasuj cyfrę"></button>' : `<button data-n="${n}">${n}</button>`).join('')}</div>`; },
    rzut() { // co wyrzuciła komisja: kraina, rodzaj walki, bossowie, klątwa i potwory
      const E = PDR.egz, z = E.rz, K = KRAJE[z.kr], co = NOWOSCI[E.f], kl = z.kl ? E.kl.length - 1 : -1, W_ = min(66, (416 - 8 * (z.wr.length - 1)) / z.wr.length), stare = E.kl.length - (z.kl ? 1 : 0), rz = 1 + z.ro.length + (z.kl ? 1 : 0);
      return lada(`Egzamin ${zIlu(E.f + 1)}`, co ? 'Nowe: ' + NOWE_T[co][0] : '', E.f ? `<p class="zdrow">${img('w_serce0')}<b>${min(E.hp ?? 99, pelnia_())}</b></p><p class="zdrow">${img('moneta3')}<b>${PDR.ile}</b></p>` : '', E.f ? ocena(E.f, 'kart') : '') + `<button class="wstecz" data-a="cofnij" aria-label="Wróć">${img('ik_dom')}</button>
      <ul class="rzuty${rz > 3 ? ' ciasno' : ''}" style="--k:${rz < 3 ? 82 : rz < 4 ? 70 : 60}">
      <li data-d="kr">${kosc('kr', KRAINY[z.kr].nazwa)}<p><b>${KRAINY[z.kr].nazwa}</b><span class="plus">${K.plus[0]}</span><span class="minus">${K.minus[0]}</span></p></li>
      ${z.ro.map((r, i) => `<li data-d="r${i}">${kosc('r' + i, RODZAJE[r].n[0])}<p><b>${RODZAJE[r].n[0]}</b><span>${RODZAJE[r].t[0]}</span></p></li>`).join('')}
      ${kl >= 0 ? `<li data-d="kl">${kosc('kl', 'Nowa klątwa')}<p><b>Nowa klątwa</b><span>${Kom.klatwa(...E.kl[kl])[0][0]}</span></p></li>` : ''}</ul>
      <div class="wrogi" style="--w:${W_}">${z.wr.map((_, i) => kosc('w' + i, POT[goly(Kom.potwor(z, i))])).join('')}</div>
      <div class="wrogi" style="--w:${kl < 0 ? 78 : 66}">${z.bo.map((b, i) => kosc('b' + i, POT[BOSS_E[b]])).join('')}${stare > 0 ? `<button class="stare" data-a="spis" aria-label="Twoje klątwy">${E.kl.slice(0, stare).map(([k, n]) => kostkaK(k, n)).join('')}</button>` : ''}</div>
      <p class="podp">${podp_()}</p>${guzR()}`;
    },
    oblany() { const E = PDR.egz; return lada('Egzamin oblany', '') + `<p class="slowo">${DOBIL[E.kto] || 'Różdżki leżą. Mag też.'}</p><div class="kartka"><span>Ocena na teraz</span>${ocena(Kom.zdane(E))}</div><button class="glowny z_ik" data-a="popraw">${img('eg_klaps')}<span>Poprawka</span><small>za krótką reklamę</small></button><button class="maly" data-a="dosc">Kończę</button>`; },
    reklama() { return `<div class="teatr">${img('eg_reklama')}<p>Tu będzie reklama</p></div><div class="pasek_r"><i></i></div>`; },
    biom() { const E = PDR.egz, c = CECHY[E.cecha]; return `<img class="kraj" src="g/lad${PDR.kr}.webp?v=227" alt=""><button class="wstecz" data-a="cofnij" aria-label="Wróć">${img('ik_dom')}</button><div class="etap"><span>Biom ${E.f + 1} z ${ileBiomow(PDR)}</span></div><h1>${KRAINY[PDR.kr].nazwa}</h1><div class="cecha"><b>${c.n[0]}</b><span>${c.t[0]}</span></div>${E.f ? `<p class="zdrow">${img('w_serce0')}<b>${E.hp}</b>${img('moneta3')}<b>${PDR.ile}</b></p>` : ''}${E.kl.length ? `<button class="maly" data-a="spis">Twoje klątwy</button>` : ''}<button class="glowny" data-a="graj">Do stołu</button>`; },
    spis() { const E = PDR.egz, w = wyzw(PDR), l = [...(w ? [[0, w[5][0]]] : []), ...E.kl.map(([k, n]) => [k, (w ? KLATWY[k][n] : Kom.klatwa(k, n))[0][0], n])]; return `<h1>Twoje klątwy</h1><ol class="klat stoi" style="--w:${min(74, 580 / l.length)}">${l.map(([k, t, n]) => `<li>${k ? kostkaK(k, n) : glowa(E.p)}<span>${t}</span></li>`).join('')}</ol><button class="glowny" data-a="biom">Wróć</button>`; },
    wyzwanie() {
      const n = wyzwanie(), w = WYZWANIA[n], dz = dzis(), s = nowy({ p: w[1], l: w[3], w: n, z: 'dzien' + dz, dz }); rozW = POST_[w[1]].r && s.r; const l = czytajL('fig_rankd').filter(q => q.dz === dz); return gora('Wyzwanie dnia', 'wybor') + `<canvas class="post"></canvas><div class="opis wyz"><p><b>${w[0][0]}</b><span>${w[5][0]}</span></p></div>
      <div class="opis"><p><b>${POST_[w[1]].n}</b><span class="plus">${POST_[w[1]].plus}</span><span class="minus">${POST_[w[1]].minus}</span></p></div><div class="zyw">${s.runy.map(r => img('zy_' + r)).join('')}</div><ul class="kl_w">${w[6].map(([k, n]) => `<li>${kostkaK(k, n)}<span>${KLATWY[k][n][0][0]}</span></li>`).join('')}</ul>
      <ol class="rank">${l.length ? wiersz(l[0], 0) : '<li class="nic">Jeszcze nikt nie próbował</li>'}</ol>${wczytaj(1) ? `<div class="rzad"><button class="maly" data-a="dzien">${pewny_ ? 'Na pewno?' : 'Od nowa'}</button><button class="glowny" data-a="wrocD">Wróć do wyzwania</button></div>` : '<button class="glowny" data-a="dzien">Zagraj</button>'}`;
    },
    ranking() { const l = zakl === 'e' ? czytajL('fig_rank2') : czytajL('fig_rankd').filter(q => q.dz === dzis()); return gora('Ranking', 'wybor') + `<div class="zakl"><button data-z="e" aria-pressed="${zakl === 'e'}">Egzamin</button><button data-z="d" aria-pressed="${zakl === 'd'}">Wyzwanie dnia</button></div><ol class="rank dlugi">${l.length ? l.slice(0, 10).map(zakl === 'e' ? wierszE : wiersz).join('') : '<li class="nic">Tu pojawią się twoje wyniki</li>'}</ol><p class="uwaga">Wyniki z tego telefonu</p>`; },
    koniec() {
      const { E, wyg, zab, m } = wyn; if (E.w === null) { const n = Kom.zdane(E); return `<div class="swiad">${img('eg_swiadectwo')}<div><h2>Świadectwo</h2><p class="kto">${POST_[E.p].n}</p>${ocena(n, 'duza')}<p class="mowi">${SLOWA_K[min(n, ILE_EGZ)][0]}</p><dl><dt>Zdane egzaminy</dt><dd>${zIlu(n)}</dd><dt>Zarobione monety</dt><dd>${cyfry(E.zar || 0)}</dd></dl><p class="rek">${m === 1 ? 'Nowy rekord!' : m ? m + '. miejsce w rankingu' : ''}</p></div></div>${wyg ? '<button class="glowny" data-a="biom">Gram dalej</button>' : '<button class="glowny" data-a="start">Zagraj jeszcze raz</button>'}<div class="dol">${E.duo ? '' : '<button class="maly" data-a="ranking">Ranking</button>'}<button class="maly" data-a="wyjdz">Do menu</button></div>`; }
      return `<h1>${wyg ? 'Wyzwanie wygrane!' : 'Wyzwanie przegrane'}</h1><canvas class="post"></canvas><p class="slowo">${wyg ? m === 1 ? 'Nowy rekord!' : '' : DOBIL[zab] || 'Różdżki leżą. Mag też.'}</p>
      <dl class="opis"><dt>Pokonane areny: ${E.ar} z 12</dt><dd>${cyfry(E.pkt.a)}</dd><dt>Bossowie</dt><dd>${cyfry(E.pkt.b)}</dd><dt>Szybkość</dt><dd>${cyfry(E.pkt.c)}</dd><dt>Mnożnik poziomu ×${lp(mnoz(E.l))}</dt><dd></dd><dt class="suma">Razem</dt><dd class="suma">${cyfry(punkty(E))}</dd></dl>${!wyg && m === 1 ? '<p class="rekord">Nowy rekord!</p>' : ''}
      <button class="glowny" data-a="dzien">Zagraj jeszcze raz</button><div class="dol"><button class="maly" data-a="ranking">Ranking</button><button class="maly" data-a="wyjdz">Do menu</button></div>`;
    }
  };
  const podp_ = () => { const E = PDR.egz, s = t => `<span>${t}</span>`; if (Duo.trwa && zGot === klucz()) return s('Czekamy na drugiego gracza'); if (Duo.trwa && !E.prz && !moje()) return s('Teraz przerzuca drugi gracz'); if (sam_ === klucz()) return s('Drugi gracz wyszedł. Grasz dalej sam.'); return E.prz ? '' : wziete.size ? '<span>Możesz to zrobić tylko raz</span>' : '<span>Stuknij kości, żeby rzucić je jeszcze raz</span>'; }, guzR = () => `<button class="glowny" data-a="${wziete.size ? 'przerzuc' : 'graj'}"${Duo.trwa && zGot === klucz() ? ' disabled' : ''}>${wziete.size ? img('eg_przerzut') + '<span>Przerzuć</span>' : 'Do stołu'}</button>`; // jeden guzik: gdy jakaś kość jest zaznaczona, przerzuca, a gdy nie, prowadzi dalej
  function wezK(b, k) { // zaznaczenie kości do przerzutu
    if (PDR.egz.prz || leca || Duo.trwa && (!moje() || zGot === klucz())) return; wziete.has(k) ? wziete.delete(k) : wziete.add(k); const j = wziete.has(k); b.setAttribute('aria-pressed', j); Bryly.wez(k, j); dzw('stuk', j ? 1.1 : .8); $('egz').querySelector('.glowny').outerHTML = guzR(); $('egz').querySelector('.podp').innerHTML = podp_();
  }
  const PO = {
    pokoj() { const { ja, on } = Duo.pokoj, [a, b] = $('egz').querySelectorAll('.dwaj canvas'); naPlotno(a, ja.p, POST_[ja.p].r); const p = on && on.p; naPlotno(b, p || 'kichot', p ? POST_[p].r : null); },
    oblany() { const w = wspC; if (!w || !Duo.trwa || w.k !== kluczO()) return; wspC = null; setTimeout(() => { if (ek === 'oblany') Duo.gosc ? AKCJE[w.co]() : wspolnie(w.co); }, 500); }, // drugi gracz zdecydował, zanim zobaczyłem ten ekran
    wybor: odNowa, wyzwanie() { const w = WYZWANIA[wyzwanie()]; figura('.post', w[1], rozW); }, koniec() { if (wyn.E.w !== null) figura('.post', wyn.E.p, wyn.r); },
    reklama() { const nr = ++petlaK; setTimeout(() => { if (nr !== petlaK || ek !== 'reklama') return; PDR = Kom.poprawka(PDR); przelicz(); zapiszE(); PDR.egz.wid = 0; naRzut(); }, 1000); }, // na razie sekunda zamiast prawdziwej reklamy
    rzut() { // mistrz rzuca prawdziwymi kośćmi (bryly.js) i dopiero gdy któraś legnie, widać, co znaczy
      const e = $('egz').querySelector('.ek'), E = PDR.egz, z = E.rz, guz = e.querySelector('.glowny'), el = b => b.closest('li') || b, leci = b => !!leca && (leca.has('*') || leca.has(b.dataset.k)), kto_ = k => e.querySelector(`[data-k=${k}]`), ile_ = new Map(), byly = leca && !leca.has('*') ? Bryly.stan() : null; petlaK++;
      const l = [...e.querySelectorAll('.kosc')].map(b => { const k = b.dataset.k, i = +k[1], [r, w] = k === 'kl' ? E.kl[E.kl.length - 1] : [6]; return { el: b, k, leci: leci(b), b: r, ...k === 'kr' ? { typ: 'kr', f: [0, 1, 2, 3, 4, (z.kr + 2) % 5], g: z.kr } : k === 'kl' ? { typ: r, f: KLATWY[r].map((_, n) => n), g: w } : k[0] === 'r' ? { typ: 'r', f: [0, 1, 2, 3, 4, 5], g: z.ro[i] } : k[0] === 'b' ? { typ: 'b', f: [0, 1, 2, 3, 4, (z.bo[i] + 2) % 5].map(n => BOSS_E[n]), g: z.bo[i] } : { typ: 'w', f: z.sc[i], g: z.wr[i], wDol: 1 } }; });
      for (const q of l) if (q.leci) { const r = el(q.el); ile_.set(r, (ile_.get(r) || 0) + 1); r.classList.add('czeka'); } if (ile_.size) guz.disabled = true; else leca = null;
      Bryly.pokaz(e, l, { byly, padla(k) { const r = el(kto_(k)), n = ile_.get(r) - 1; ile_.set(r, n); if (n) return; r.classList.remove('czeka'); if (k === 'kl') dzw('klatwa'); },
        koniec() { leca = null; guz.disabled = false; if (E.wid !== 1) { E.wid = 1; zapiszE(); } if (E.duo) { odswiez(); przyjmij(); obaj(); } } });
      if (E.duo && !leca) setTimeout(() => { if (ek === 'rzut') { przyjmij(); obaj(); } }, 0); // powrót z listy klątw: drugi mógł w tym czasie przerzucić albo stuknąć „Do stołu”
    }
  };
  function klatwy() { // do pauzy: wszystko, co komisja (albo wyzwanie dnia) narzuciła na tę walkę
    const E = PDR.egz, w = wyzw(PDR), r = (ik, n, ...t) => `<li>${ik}<p>${n ? `<b>${n}</b>` : ''}${t.join('')}</p></li>`, sc = (n, i, z) => `<i class="ko_sc" style="background-image:url(g/${n}.webp?v=227);background-size:${z}00% 100%;background-position:${i * 100 / (z - 1)}% 0"></i>`, sp = (t, k = '') => `<span class="${k}">${t}</span>`, kr = sc('eg_krainy', PDR.kr, 5), c = CECHY[E.cecha], K = KRAJE[PDR.kr];
    const l = w ? [r(glowa(E.p), '', sp(w[5][0])), ...(c ? [r(kr, c.n[0], sp(c.t[0]))] : [])] : [r(kr, KRAINY[PDR.kr].nazwa, sp(K.plus[0], 'plus'), sp(K.minus[0], 'minus')), ...E.rz.ro.map(q => r(sc('eg_rodzaje', q, 6), RODZAJE[q].n[0], sp(RODZAJE[q].t[0])))];
    return [...l, ...E.kl.map(([k, n]) => r(kostkaK(k, n), '', sp((w ? KLATWY[k][n] : Kom.klatwa(k, n))[0][0])))].join('');
  }
  function naRzut() { wziete.clear(); leca = PDR.egz.wid ? null : new Set(['*']); pokaz('rzut'); } // kości lecą tylko za pierwszym razem
  const naBiom = () => { if (Kom.jest(PDR)) naRzut(); else pokaz('biom'); };
  function zacznij(s) { PDR = s; przelicz(); $('start').hidden = true; zapiszE(); naBiom(); dzw('karta'); }
  function zamknij() { ek = ''; petlaK++; $('egz').hidden = true; $('egz').innerHTML = ''; Bryly.zwin(); }
  const AKCJE = {
    wyjdz() { zamknij(); const byl = !$('start').hidden; if (!byl) { wybor(); if ($('start').hidden) pokazStart(); } else pokazStart(); }, wybor() { pewny_ = 0; pokaz('wybor'); }, ranking() { pokaz('ranking'); }, wyzwanie() { pewny_ = 0; pokaz('wyzwanie'); }, cofnij() { pewny_ = 0; if (PDR.egz.duo) pytaj(() => AKCJE.wyjdz()); /* gry we dwóch nie da się dokończyć później */ else if (PDR.egz.w === null) AKCJE.wyjdz(); else pokaz('wyzwanie'); } /* zaczęty egzamin czeka w menu głównym, wyzwanie na swoim ekranie */, spis() { pokaz('spis'); }, biom() { naBiom(); },
    przerzuc() { if (!wziete.size || PDR.egz.prz || leca) return; leca = new Set(wziete); if (Duo.trwa) Siec.wyslij({ t: 'p', k: klucz(), l: [...wziete] }); Kom.przerzuc(PDR, [...wziete]); wziete.clear(); przelicz(); zapiszE(); pokaz('rzut'); },
    sam() { dwoje = 0; blad = ''; pewny_ = 0; pokaz('wybor'); }, dwoch() { dwoje = 1; blad = ''; pewny_ = 0; pokaz('wybor'); }, stworz() { blad = ''; Duo.pokoj.wejdz(wyb.p); Siec.zaloz(); pokaz('pokoj'); }, mamkod() { blad = kodW = ''; pokaz('kod'); }, gotow() { Duo.pokoj.gotow(1); if (ek === 'pokoj') pokaz('pokoj'); },
    zPokoju() { Duo.pokoj.wyjdz(); blad = ''; dwoje = 1; pokaz('wybor'); }, zKodu() { ek = ''; if (Siec.stan !== 'brak') Siec.koniec(); blad = ''; pokaz('wybor'); }, popraw() { Duo.trwa ? wspolnie('reklama') : AKCJE.reklama(); }, dosc() { Duo.trwa ? wspolnie('koncze') : AKCJE.koncze(); },
    reklama() { pokaz('reklama'); }, koncze() { const E = PDR.egz; wyn = { E, wyg: false, zab: E.kto, m: wpisz(0), r: zSila(PDR) }; pokaz('koniec'); dzw('dar'); },
    'p-'() { zmien(-1); }, 'p+'() { zmien(1); },
    start() { if (ek === 'koniec' && wyn.E.duo) { if (Siec.stan === 'gra') { Duo.pokoj.wroc(); return pokaz('pokoj'); } dwoje = 1; blad = ''; return pokaz('wybor'); } if (wczytaj() && ek === 'wybor' && !(pewny_ && performance.now() - pewny_ > 400)) { pewny_ ||= performance.now(); pokaz('wybor'); return; } /* drugie z dwóch szybkich stuknięć to jeszcze nie zgoda */ pewny_ = 0; const q = ek === 'koniec' ? wyn.E : wyb; /* jeszcze raz: tą samą postacią */ zacznij(nowy({ p: q.p, w: null, z: Math.random().toString(36).slice(2) })); },
    dzien() { if (wczytaj(1) && ek === 'wyzwanie' && !(pewny_ && performance.now() - pewny_ > 400)) { pewny_ ||= performance.now(); pokaz('wyzwanie'); return; } pewny_ = 0; const n = wyzwanie(), w = WYZWANIA[n], dz = dzis(); zacznij(nowy({ p: w[1], l: w[3], w: n, z: 'dzien' + dz, dz })); },
    wrocD() { AKCJE.wroc(1); },
    wroc(d) { const s = wczytaj(d); if (!s) { if (d) pokaz('wyzwanie'); else pokazStart(); return; } PDR = s; przelicz(); $('start').hidden = true; if (s.egz.obl) pokaz('oblany'); else if (!s.nr) naBiom(); else AKCJE.graj(); },
    graj() { if (Duo.trwa && ek === 'rzut') { if (leca) return; zGot = klucz(); Siec.wyslij({ t: 'g', k: zGot }); odswiez(); return obaj(); } const s = PDR; zamknij(); podroz(s); }
  };
  /* ---------- we dwóch: pokój, wspólny rzut i wspólne decyzje (reszta w duo.js) ---------- */
  let dwoje = 0, blad = '', kodW = '', zGot = '', onGot = '', sam_ = '', przC = null, wspC = null; // dwoje: karta „Ze znajomym”; zGot, onGot: przy którym rzucie ja i on stuknęliśmy „Do stołu”; sam_: przy którym rzucie zostałem sam; przC, wspC: przerzut i decyzja drugiego gracza, które przyszły, zanim zobaczyłem ten ekran
  const BLEDY = { niema: 'Nie ma takiego pokoju', zajety: 'W tym pokoju ktoś już jest', nieudalo: 'Nie udało się połączyć', siec: 'Brak internetu', odszedl: 'Drugi gracz wyszedł', zerwane: 'Połączenie się zerwało' };
  const klucz = () => { const E = PDR && PDR.egz; return E ? E.f + '/' + (E.pr || 0) + '/' + (E.prz ? 1 : 0) : ''; }, kluczO = () => PDR.egz.f + '/' + (PDR.egz.pop || 0), moje = () => (PDR.egz.f % 2 === 0) === !Duo.gosc; // raz przerzuca gospodarz, raz gość
  function odswiez() { if (ek !== 'rzut' || leca) return; $('egz').querySelector('.glowny').outerHTML = guzR(); $('egz').querySelector('.podp').innerHTML = podp_(); }
  function przyjmij() { if (!przC || ek !== 'rzut' || leca || przC.k !== klucz()) return; const l = przC.l; przC = null; wziete.clear(); leca = new Set(l); Kom.przerzuc(PDR, l); przelicz(); dzw('kulka'); pokaz('rzut'); }
  function obaj() { if (!Duo.gosc && ek === 'rzut' && !leca && zGot && zGot === onGot && zGot === klucz()) Duo.wyslijMape(); } // mapę losuje gospodarz, gdy obaj są gotowi
  function wspolnie(co) { const q = { t: Duo.gosc ? 'q' : 'o', co, k: kluczO() }; Siec.wyslij(q); if (!Duo.gosc) return AKCJE[co](); for (const b of $('egz').querySelectorAll('button')) b.disabled = true; } // poprawka albo koniec dotyczy obu; rozstrzyga gospodarz
  function cyfraK(n) { if (Siec.stan === 'laczy') return; blad = ''; kodW = n === 'c' ? kodW.slice(0, -1) : (kodW + n).slice(0, 4); dzw('stuk', n === 'c' ? .6 : 1); if (kodW.length === 4) { Duo.pokoj.wejdz(wyb.p); Siec.dolacz(kodW); } if (ek === 'kod') pokaz('kod'); }
  const duo = {
    stan(s, powod) {
      if (s === 'gra') { if (ek === 'pokoj' || ek === 'kod') { dzw('dar'); pokaz('pokoj'); } return; } if (s !== 'brak') { if (ek === 'pokoj' || ek === 'kod') pokaz(ek); return; }
      blad = BLEDY[powod] || ''; if (ek === 'kod') { if (powod) { kodW = ''; dzw('stuk', .5); } pokaz('kod'); } else if (ek === 'pokoj') { if (!powod) return; dwoje = 1; dzw('stuk', .5); pokaz('wybor'); } else if (ek === 'rzut') { sam_ = klucz(); zGot = onGot = ''; odswiez(); } else if (ek === 'oblany') pokaz('oblany');
    },
    wiad(q) {
      if (q.t === 'l') { Duo.pokoj.lobby(q); if (ek === 'pokoj') pokaz('pokoj'); } else if (q.t === 's') duo.start(q.z, 1); else if (!Duo.trwa) return; else if (q.t === 'g') { onGot = q.k; obaj(); } else if (q.t === 'p') { przC = q; przyjmij(); }
      else if (q.t === 'q' || q.t === 'o') { const co = q.co === 'reklama' ? q.co : 'koncze'; if (ek === 'oblany' && q.k === kluczO()) Duo.gosc ? AKCJE[co]() : wspolnie(co); else wspC = { k: q.k, co }; }
    },
    start(z, g) { blad = zGot = onGot = sam_ = ''; przC = wspC = null; Duo.zacznij(g); zacznij(nowy({ p: Duo.pokoj.ja.p, w: null, z, duo: 1 })); },
    naMape() { const s = PDR; zamknij(); podroz(s); }
  };
  function zmien(o) { cel += o; wybrana(); dojedz(); } // o: ilu sąsiadów dalej
  function naGlowe(p) { // sąsiad to zwykły krok, a daleka postać wchodzi od razu na miejsce sąsiada, więc nic nie miga po drodze
    const i = nrP(p), st = ktoN(cel), k = sign(i - st); if (!k) return; for (const o of [k, -k]) if (ktoN(cel + o) === i) return zmien(o);
    const a = floor(poz), b = Math.ceil(poz); stoi = new Map([[a, ktoN(a)], [b, ktoN(b)]]); cel = k > 0 ? b + 1 : a - 1; baza = { n: cel, i }; wybrana(); dojedz();
  }
  function wybrana() { // podmienia tylko to, co zależy od postaci: reszta ekranu stoi
    const e = $('egz'); wyb.p = POSTACIE[ktoN(cel)].id; zapamietaj(); dzw('kulka'); for (const b of e.querySelectorAll('.glowy button')) b.setAttribute('aria-pressed', b.dataset.p === wyb.p); if (pewny_) { pewny_ = 0; e.querySelector('.glowny').outerHTML = guzS(); }
  }
  function sluchajPalca(e) { // przesuwać można po całym ekranie, także zaczynając na guziku
    let stuk = null, swoj = -1e3; e.addEventListener('click', q => { if (!q.isTrusted) return; if (performance.now() - swoj < 400) q.stopImmediatePropagation(); else if (stuk) stuk.klik = 1; }, true); // zaraz po przesunięciu przeglądarka potrafi zgubić stuknięcie, wtedy klikamy sami
    e.addEventListener('pointerdown', q => { if (ek === 'wybor' && q.isPrimary) palec = { id: q.pointerId, x0: q.clientX, y0: q.clientY, sl: [[q.timeStamp, q.clientX]], ruch: 0, b: q.target.closest('button') }; });
    e.addEventListener('pointermove', q => { const f = palec; if (!f || q.pointerId !== f.id) return; if (!q.buttons && q.pointerType === 'mouse') return pusc(q); const x = q.clientX;
      if (!f.ruch) { const dx = abs(x - f.x0), dy = abs(q.clientY - f.y0); if (max(dx, dy) < 8) return; if (dy > dx) { palec = null; return; } stop(); miara(); Object.assign(f, { ruch: 1, x, p0: poz }); e.classList.add('ciagnie'); try { e.setPointerCapture(f.id); } catch (z) {} }
      f.sl.push([q.timeStamp, x]); while (f.sl.length > 1 && q.timeStamp - f.sl[0][0] > 90) f.sl.shift(); poz = f.p0 - (x - f.x) / szer; ustaw(); });
    const pusc = q => { const f = palec; if (!f || q.pointerId !== f.id) return; palec = null; if (!f.ruch) { if (f.b && q.type === 'pointerup' && q.pointerType !== 'mouse') { stuk = f; setTimeout(() => { if (!f.klik && ek === 'wybor' && f.b.isConnected) { swoj = performance.now(); f.b.click(); } }, 90); } return; } e.classList.remove('ciagnie'); poKlik = performance.now(); const [t1, x1] = f.sl[0], [t2, x2] = f.sl[f.sl.length - 1], v = q.type === 'pointercancel' || q.timeStamp - t2 > 80 ? 0 : (x1 - x2) / max(8, t2 - t1), d = poz - cel; ped = v * 1000 / szer; // v: piksele na milisekundę, na plus do następnej
      const o = abs(v) > .25 ? (sign(v) === sign(f.x0 - x2) ? sign(v) : 0) : abs(d) > .18 ? sign(d) * max(1, Math.round(abs(d))) : 0; o ? zmien(o) : dojedz(); };
    e.addEventListener('pointerup', pusc); e.addEventListener('pointercancel', pusc); addEventListener('resize', () => { if (ek === 'wybor') { miara(); ustaw(); } });
  }
  const zapamietaj = () => store.set('fig_egz_w', JSON.stringify(wyb));
  function otworz() { grzej(); for (const n of ['ek_k12', 'ek_k4', 'eg_komisja', 'eg_krainy', 'eg_rodzaje', 'eg_puste', 'eg_oceny', ...BOSS_E, ...new Set(PULA_E.flatMap(l => Object.keys(l)).map(kto))]) new Image().src = `g/${n}.webp?v=227`; pewny_ = 0; dzw('karta'); pokaz('wybor'); }
  function koniec() { // po bossie następny egzamin albo biom; oblany egzamin można raz poprawić, a potem jest świadectwo
    const E = PDR.egz, s = PDR; $('koniec').hidden = true; if (S.wygrana) { s.ile = S.ile; s.prz = przedmioty; const ost = E.bk && E.nast && E.f + 1 === ILE_EGZ; nastepny(s); if (E.f < ileBiomow(s)) { zapiszE(); if (!ost) return naBiom(); wyn = { E, wyg: true, zab: 0, m: E.m, r: zSila(s) }; pokaz('koniec'); return dzw('dar'); } } else if (E.obl) { pokaz('oblany'); return dzw('rozpad'); }
    const m = wpisz(S.wygrana); wyn = { E, wyg: !!S.wygrana, zab: S.zab, m, r: zSila(s) }; pokaz('koniec'); dzw(S.wygrana ? 'dar' : 'rozpad');
  }
  function podepnij() { try { const q = JSON.parse(store.get('fig_egz_w') || 'null'); if (q && POST_[q.p]) wyb = { p: q.p }; } catch (e) {} /* dopiero tutaj, bo wcześniej nie ma jeszcze store */ $('egz').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || performance.now() - poKlik < 60) return; const d = b.dataset; if (d.p) { if (ek !== 'pokoj') return naGlowe(d.p); if (wyb.p === d.p) return; wyb.p = d.p; zapamietaj(); dzw('kulka'); Duo.pokoj.wybral(d.p); pokaz('pokoj'); } else if (d.n) cyfraK(d.n); else if (d.k) wezK(b, d.k); else if (d.z) { zakl = d.z; dzw('kulka'); pokaz('ranking'); } else if (d.a) { if (!/^p(?!o)/.test(d.a)) dzw('kulka'); AKCJE[d.a](); } }); addEventListener('keydown', k => { if (ek === 'kod' && (/^\d$/.test(k.key) || k.key === 'Backspace')) cyfraK(k.key.length > 1 ? 'c' : k.key); }); sluchajPalca($('egz')); }
  return { otworz, otwarty, grzej, klatwy, poPodrozy, trwa, wroc: () => { dzw('karta'); AKCJE.wroc(); }, podepnij, przelicz, mapa, grafiki, cios, zabity, fala: fala_, krok, arena, biomZa, ostatni, smierc, koniec, zapisz: zapiszE, pelnia: pelnia_, nowy, nastepny, wczytaj, wyzwanie, punkty, zamknij, pokaz, rysPostac, ileBiomow, duo, _: { ziarno, get ef() { return efE; } } };
})();
