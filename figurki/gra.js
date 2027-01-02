'use strict';
/* PoC trybu "Figurki": sztywne figurki, cały ruch w kodzie, mapa z kafli.
   Zasady: ZASADY_PODROZY.md i STYL_FIGURKI.md. Liczby do strojenia są w W, M i POKOJE. */
const $ = id => document.getElementById(id), { sin, cos, abs, min, max, hypot, PI, floor, exp, atan2, sign } = Math; let losuje = Math.random; const random = () => losuje(); /* w grze we dwóch mapa powstaje na obu telefonach z tych samych losów (Duo.sianie) */
const HW = 170, HH = 116, CW = HW * .75, FL = 1.7;        // sześciokąt: szerokość, wysokość, odstęp kolumn; FL = spłaszczenie widoku
const hx = c => c * CW, hy = j => j * HH / 2;            // pole (c, j): c + j zawsze parzyste
const HEKS = new Path2D('M-42.500-58H42.500L85 0 42.500 58H-42.500L-85 0Z');
const Q = new URLSearchParams(location.search);

/* ---------- różdżki, potwory, pokoje ---------- */
const W = {
  ogien:  { nazwa: 'Ogień',  opis: 'wybucha przy trafieniu', kol: '#e8742a', img: 'ogien_f', kl: 6, dl: 48, gl: .69, co: 1.2,  sila: 28.5, v: 330, wybuch: 87 },
  zimno:  { nazwa: 'Zimno',  opis: 'strzela dwoma soplami', kol: '#5aa6d6', img: 'lod',    dl: 58, gl: .8, co: .95, sila: 11.6, v: 400, ileS: 2 },
  piorun: { nazwa: 'Piorun', opis: 'skacze po wrogach',     kol: '#d9a514', img: 'piorun', dl: 46, co: .85, sila: 14,  v: 620, skoki: 2 },
  natura: { nazwa: 'Natura', opis: 'strzela i przywołuje duszka', kol: '#58b947', img: 'natura', dl: 34, co: 1.1, sila: 18.8, v: 380, duszek: 1, ile: 1, zyje: 9 }, // ta i następne tylko w Podróży
  woda:     { nazwa: 'Woda',     opis: 'zamyka wroga w bańce',    kol: '#3f8fe0', img: 'z_woda',     dl: 42, co: 1.25, sila: 13.8,  v: 310, banka: 1.25, pryska: 30, ileB: 1 },
  trucizna: { nazwa: 'Trucizna', opis: 'trująca chmura goni wroga', kol: '#8fc31f', img: 'z_trucizna', dl: 44, co: 1.3, sila: 8,  v: 280, chmura: 56, trwa: 3, jad: 6.2 },
  swiatlo:  { nazwa: 'Światło',  opis: 'bije ten sam cel coraz mocniej', kol: '#f0d878', img: 'z_swiatlo',  dl: 40, co: 1.15, sila: 13.8, promien: 300, szer: 13 },
  smierc:   { nazwa: 'Śmierć',   opis: 'rani z bliska bez przerwy', kol: '#c3bacb', img: 'z_smierc',   dl: 40, co: .12, sila: 3.4, wiazka: 1, ileW: 1 },
  kamien:   { nazwa: 'Kamień',   opis: 'przesuwa wrogów głazem', kol: '#c98f3e', img: 'z_kamien',   dl: 34, co: 1.4, sila: 35, v: 270, przebija: 4, toczy: 1 },
  wiatr:    { nazwa: 'Wiatr',    opis: 'wciąga wrogów w wir',       kol: '#a9e0c9', img: 'z_wiatr',    dl: 34, co: 2, sila: 6.8,  v: 215, wir: 80, bum: 28, ciag: 1 }
};
const ZAS_NICI = 270; // jak daleko sięga nić śmierci; pozostałe różdżki strzelają na 330, światło na 300
const PIERWSZE = ['ogien', 'zimno', 'piorun']; // kryształy w trybie testowym
const M = {
  slime:   { ruch: 'skok', mon: 1, hp: 34,  krok: 36, czeka: .5,  h: 26, waga: 1 },
  grzyb:   { ruch: 'zryw', mon: 3, hp: 54, krok: 145, czeka: 1.35, h: 0, waga: 1.2, strzal: 4, krocej: .7 },
  sowa:    { ruch: 'zawis', mon: 2, hp: 36, krok: 74, czeka: .55, h: 40, waga: .8, strzal: 2.5, dystans: 118 },
  golem:   { ruch: 'kolysz', mon: 6, hp: 190, krok: 21, czeka: .1, h: 4, waga: 1.8, skok: 3.4, promien: 56 },
  golemik: { ruch: 'kolysz', mon: 2, hp: 52, krok: 25, czeka: .08, h: 5, waga: .9 }, // połówka rozbitego golema
  ropucha: { ruch: 'zaba', mon: 4, hp: 84, krok: 62, czeka: 1.7, h: 30, waga: 1.4, seria: 3 }, // trzy skoki pod rząd, każdy większy, potem odpoczynek
  krolowa: { ruch: 'skok', mon: 35, hp: 620, krok: 42, czeka: 1.2, h: 24, waga: 3, skok: 4.4, promien: 80, boss: 1 },
  // bagno
  slimak:  { ruch: 'kolysz', mon: 3, hp: 74, krok: 21, czeka: .3, h: 3, waga: 1.5 }, // chowa się w skorupie i toczy
  komar:   { ruch: 'zawis', mon: 2, hp: 34, krok: 92, czeka: .35, h: 50, waga: .6, skok: 3, promien: 32 },
  utopiec: { ruch: 'skok', mon: 3, hp: 66, krok: 40, czeka: .5, h: 20, waga: 1.3 }, // nurkuje i wynurza się pod magiem
  krolzab: { ruch: 'zaba', mon: 45, hp: 3400, krok: 58, czeka: 1.1, h: 34, waga: 3, seria: 2, promien: 84, boss: 1, co: 1.5, ataki: ['skoki', 'jezyk', 'sluga', 'jezyk'], slugi: ['komar', 'slimak'] },
  // jaskinia
  pajak:    { ruch: 'zryw', mon: 2, hp: 48, krok: 96, czeka: .7, h: 0, waga: .9, strzal: 3.6 },
  nietoperz: { ruch: 'zawis', mon: 2, hp: 26, krok: 118, czeka: .2, h: 44, waga: .55, skok: 2.8, promien: 28 },
  troll:    { ruch: 'kolysz', mon: 5, hp: 150, krok: 32, czeka: .15, h: 4, waga: 1.7 }, // rzuca głazami
  kroltroli: { ruch: 'kolysz', mon: 55, hp: 8000, krok: 27, czeka: .1, h: 5, waga: 3.4, promien: 96, boss: 1, co: 1.6, ataki: ['grad', 'tup', 'pas', 'sluga'], slugi: ['nietoperz', 'pajak'] },
  // cmentarz
  szkielet: { ruch: 'skok', mon: 2, hp: 46, krok: 62, czeka: .3, h: 16, waga: 1 }, // raz wstaje z kości
  widmo:    { ruch: 'zawis', mon: 3, hp: 46, krok: 78, czeka: .5, h: 40, waga: .8, strzal: 2, dystans: 112, widmo: 1 },
  nagrobek: { ruch: 'skok', mon: 5, hp: 125, krok: 52, czeka: .6, h: 14, waga: 1.9, skok: 2.6, promien: 58 },
  wampir:   { ruch: 'zawis', mon: 65, hp: 13000, krok: 84, czeka: .5, h: 30, waga: 2.4, promien: 72, boss: 1, co: 1.25, ataki: ['znik', 'wachlarz', 'znik', 'sluga', 'spirala'], slugi: ['szkielet'] },
  ...Object.fromEntries([1, 2, 3].map(n => ['kukla' + n, { ruch: 'kolysz', mon: 1, hp: 70, krok: 0, czeka: 9, h: 0, waga: 2.2, stoi: 1 }])), // trzy różne kukły: na nich próbuje się nowej runy
  kukla:    { ruch: 'kolysz', mon: 0, hp: 1e7, krok: 0, czeka: 9, h: 0, waga: 2.2, stoi: 1 }, // stoi przy ognisku i daje się bić, żeby było widać kupione ulepszenie
  // świątynia
  gargulec: { ruch: 'zawis', mon: 5, hp: 110, krok: 92, czeka: .4, h: 44, waga: 1.5, skok: 2.6, promien: 50 }, // co chwilę zmienia się w kamień
  astrolab: { ruch: 'zawis', mon: 4, hp: 78, krok: 74, czeka: .5, h: 38, waga: 1, dystans: 132 },
  zbroja:   { ruch: 'kolysz', mon: 5, hp: 105, krok: 44, czeka: .08, h: 4, waga: 1.7, tar: 4 }, // tarcza przyjmuje cztery ciosy
  kolos:    { ruch: 'kolysz', mon: 60, hp: 16500, krok: 22, czeka: .15, h: 5, waga: 4, promien: 116, boss: 1, co: 1.5, ataki: ['tup', 'zegar', 'pas', 'grad', 'spirala'], slugi: ['astrolab'] }
};
const CZCION = 'Texturina,Georgia,serif'; // napisy na planszy
const POC = { slime: 'galareta', krolowa: 'galareta', grzyb: 'grzyb', sowa: 'pioro', widmo: 'duch', utopiec: 'bloto', krolzab: 'jajo', pajak: 'siec', kroltroli: 'lod', nagrobek: 'nagrobek', wampir: 'nietoperz', astrolab: 'gwiazda', kolos: 'skala', szkielet: 'kosc' }; // czym pluje dany potwór
const goly = n => n.replace(/^[+!*]/, ''); // + to złoty, silniejszy potwór, ! to pierwsze spotkanie: sam na sam z wielką sztuką, * to w Egzaminie wielki i złoty naraz
/* Autor (2026-12-30): „walki na arenach w przygodzie są 2x za krótkie”. Po falach z listy przychodzą więc jeszcze raz te same: wielki potwór wraca jako gromadka zwykłych, złoty jako dwa, a na końcu jest o jednego więcej. Boss ma dwa razy więcej życia (wrog w gra.js). Monet z areny jest tyle co przedtem. Egzamin i granie dalej mają swoje listy. */
const DLUZEJ = 2, monF = f => f.reduce((a, n) => a + (/[+!*]/.test(n[0]) ? 3 * M[goly(n)].mon : M[n].mon + (n === 'golem' ? 2 * M.golemik.mon : 0)), 0);
const dluzsza = p => { if (!p.fale.length || p.boss) return; const f = p.fale, b = p.druga || f.flatMap(l => l[0][0] === '!' ? M[goly(l[0])].hp < 100 ? [Array(3).fill(goly(l[0])), Array(3).fill(goly(l[0]))] : [Array(3).fill(goly(l[0]))] : [l.flatMap(n => Array(n[0] === '+' ? 2 : 1).fill(goly(n)))]); if (!p.druga) b[b.length - 1].push(goly(b[b.length - 1][0])); /* druga: własna druga połowa areny, gdy te same potwory jeszcze raz były za trudne albo za łatwe */ p.fale = Array.from({ length: DLUZEJ }, (_, i) => i ? b : f).flat(); p.monM = monF(f.flat()) / monF(p.fale.flat()); }; for (const K of KRAINY) K.m.forEach(dluzsza); zarobki(); /* monety w kolejnych krainach, z krainy.js */
const DOBIL = { // ostatnie słowo należy do tego, kto dobił maga
  slime: 'Zjadła cię galareta. Deser się zbuntował.', grzyb: 'Zjadł cię grzyb. Zwykle jest odwrotnie.', sowa: 'Sowa chciała się wyspać. Było za głośno.', golem: 'Golem nic nie zauważył. Po prostu szedł.', golemik: 'Mały golem. Duży wstyd.', ropucha: 'Dobiła cię ropucha. Nawet nie przeprosiła.', krolowa: 'Królowa ma dziś bardzo sytą minę.',
  slimak: 'Dogonił cię ślimak. Nie mów nikomu.', komar: 'Komar wypił wszystko. Do dna.', utopiec: 'Topielec miał dziś towarzystwo.', krolzab: 'Król żab połknął cię bez gryzienia.', pajak: 'Pająk odłożył cię na później.', nietoperz: 'Nietoperz trafił po ciemku. Ty nie.', troll: 'Troll tylko pytał o drogę.', kroltroli: 'Król rzucał głazami. Jeden był dla ciebie.',
  szkielet: 'Szkielet uznał, że masz za dużo skóry.', widmo: 'Widmo przeszło przez ciebie. Coś zabrało.', nagrobek: 'Nagrobek już czekał. Z twoim imieniem.', wampir: 'Hrabia dziękuje za kolację.', gargulec: 'Gargulec spadł. Tak wyszło.', astrolab: 'Gwiazdy mówiły, żeby nie iść.', zbroja: 'W zbroi nikogo nie było. Tym gorzej.', kolos: 'Kolos przestawił nogę. Stał tam mag.', zegar: 'Zegar wybił. Akurat ciebie.', drzewo: 'Ściął drzewo. Drzewo mu oddało.' };
const POT = { slime: 'Galareta', grzyb: 'Grzyb', sowa: 'Sowa', golem: 'Golem', ropucha: 'Ropucha', slimak: 'Ślimak', komar: 'Komar', utopiec: 'Topielec', pajak: 'Pająk', nietoperz: 'Nietoperz', troll: 'Troll', szkielet: 'Szkielet', widmo: 'Widmo', nagrobek: 'Nagrobek', gargulec: 'Gargulec', astrolab: 'Astrolab', zbroja: 'Zbroja', krolowa: 'Królowa galaret', krolzab: 'Król żab', kroltroli: 'Król trolli', wampir: 'Hrabia', kolos: 'Kolos' };
const IMG = { golemik: 'golem', widmo: 'duch', drzewo: 'dr_3', zegar: 'wsk_k' }; // potwór, który pożycza czyjąś figurkę
const POKOJE = [ // c, j: połowa szerokości i wysokości polany w polach
  { c: 2, j: 4, fale: [['slime', 'slime', 'slime', 'slime'], ['slime', 'slime', 'slime', 'slime', 'slime']], ik: 'slime' },
  { c: 2, j: 5, fale: [['grzyb', 'slime', 'slime', 'slime'], ['grzyb', 'grzyb', 'ropucha', 'slime', 'slime', 'slime']], sklep: 1, ik: 'grzyb' },
  { c: 3, j: 5, fale: [['sowa', 'ropucha', 'slime', 'slime'], ['sowa', 'sowa', 'ropucha', 'ropucha', 'slime', 'slime']], ik: 'sowa' },
  { c: 2, j: 4, fale: [], ognisko: 1, ik: 'ognisko' },
  { c: 2, j: 5, fale: [['golem', 'slime', 'slime', 'slime'], ['golem', '+grzyb', 'ropucha', 'sowa', 'slime']], sklep: 1, ik: 'golem' },
  { c: 3, j: 6, fale: [['krolowa']], ik: 'krolowa', boss: 1 }
];
let MIEJSCA = POKOJE; // Podróż podstawia tu własną krainę (podroz.js)

/* ---------- obrazki ---------- */
const FIG = { kowadlo: [120, 214, 96, .3], mag: [302.4, 413.2, 90, .3], szop: [78.5, 159.1, 76.3, .232], slime: [89.6, 151.9, 83.2, .32], grzyb: [95.8, 189.4, 79.2, .333],
  duch: [70.9, 241.2, 59.4, .333], sowa: [161.5, 248, 70, .31], golem: [114.5, 239.8, 110.2, .333], krolowa: [189.6, 348.8, 178.4, .3], ognisko: [101.3, 243, 94.3, .36], ropucha: [96.9, 195.4, 95, .33], stragan: [129.4, 250.4, 110, .4], golemik: [114.5, 239.8, 110.2, .21], kukla: [93.9, 237.8, 55.7, .33], kukla1: [80.9, 295.2, 60, .31], kukla2: [90.2, 242.1, 60, .31], kukla3: [102.4, 243.5, 60, .31],
  wieza: [269, 1345, 262, .64], mistrz: [99.0, 298.0, 88.5, .31], skrzynia: [116, 210.3, 89, .31], skrzynia_o: [121.5, 259.3, 97.5, .29], kudlacz: [100, 212, 60, .31], duszek1: [80.5, 208.0, 60.5, 0.31], duszek2: [75.5, 205.0, 60.5, 0.31], duszek3: [75.0, 206.9, 61.0, 0.31], duszek4: [77.5, 199.0, 60.5, 0.31],
  slimak: [96, 187.6, 94, 0.32], komar: [118.5, 241, 59.5, 0.32], utopiec: [96.5, 185.6, 93.5, 0.32], krolzab: [196, 250, 190, 0.3], pajak: [95, 135.7, 53, 0.32], nietoperz: [146.5, 169.4, 45.5, 0.32], troll: [92.5, 287, 90.5, 0.32], kroltroli: [197, 261.7, 193, 0.3], szkielet: [75.5, 194.6, 74.5, 0.32], nagrobek: [108.5, 243.6, 93.5, 0.32], ps_goblin: [215, 482, 195, .16], ps_kret: [195, 480, 180, .16], ps_lis: [195, 478, 188, .16], ps_stragan: [250, 578, 236, .33], ps_niedzwiedz: [195, 478, 190, .16], ps_krasnolud: [199, 480, 196, .16], ps_sroka: [184, 488, 158, .16], ps_ropucha: [194, 485, 181, .16], wampir: [198, 295.4, 196, 0.3], gargulec: [145.5, 217.4, 96.5, 0.32], astrolab: [100.5, 218.8, 62.5, 0.32], zbroja: [137.5, 258, 90.5, 0.32], kolos: [226, 404, 220, 0.3], widmo: [70.9, 241.2, 59.4, .333] };
/* gdzie na obrazku kończy się podstawka: jej środek i dolna krawędź (Hrabia: także promień, bo jego podstawka jest węższa niż peleryna). Cień leży dokładnie pod nią. Zmierzone z obrazków; po przemalowaniu figurki zmierzyć od nowa (robocze/grafiki/spod.py) */
const SPOD = { mag: [298, 465], szop: [79, 190], slime: [90, 181], grzyb: [96, 225], duch: [70, 279], sowa: [162, 285], golem: [115, 286], krolowa: [193, 415], ropucha: [98, 232], stragan: [130, 289], kukla: [94, 262], kukla1: [82, 321], kukla2: [90, 267], kukla3: [103, 269], mistrz: [100, 336], skrzynia: [116, 242], skrzynia_o: [122, 298], kudlacz: [100, 235], duszek1: [81, 232], duszek2: [76, 229], duszek3: [76, 227], duszek4: [78, 222], slimak: [94, 236], komar: [120, 279], utopiec: [98, 235], krolzab: [196, 335], pajak: [95, 158], nietoperz: [147, 193], troll: [94, 335], kroltroli: [194, 336], szkielet: [76, 228], nagrobek: [108, 288], ps_goblin: [213, 560], ps_kret: [194, 559], ps_lis: [195, 559], ps_stragan: [250, 600, 232], ps_niedzwiedz: [196, 559], ps_krasnolud: [199, 559], ps_sroka: [184, 559], ps_ropucha: [195, 559], wampir: [207, 436, 133], gargulec: [146, 264], astrolab: [100, 251], zbroja: [138, 295], kolos: [227, 473] };
for (const n of ['slime', 'grzyb', 'duch', 'golem']) FIG[n + '_zloty'] = FIG[n];
/* mag od początku ma trzy różdżki (dwie w dłoniach, jedną w ustach); kryształ żywiołu pojawia się w nich dopiero po zdobyciu */
let dodatkowe = [];
const rozdzki = () => PDR ? [0, 1, 2].slice(0, PDR.roz).map(i => PDR.r[i] || null) : [rozdzka, ...dodatkowe], runyMaga = () => [...new Set(rozdzki().filter(Boolean))]; // w Podróży różdżka może być pusta (null)
const wsuwana = i => { const q = S.mag.wsuwa; return !!q && (q.sam ? i === q.n : i >= q.n); }; // tej różdżki jeszcze nie widać, bo dopiero wskakuje
const MN = { p: [394, 176], l: [47, 162], u: [233, 235] }; // gdzie na figurce leżą przycięte obrazki różdżek: prawa dłoń, lewa dłoń, usta
function magObraz() {
  const w = rozdzki().map((k, i) => k && !wsuwana(i) ? k + wielkosc(k, i) : 'pusta') /* tylko te różdżki, które mag już znalazł: pierwszą trzyma w ustach, drugą i trzecią w rękach */, kp = PDR && PDR.kap && laz('kn_' + PDR.kap) ? PDR.kap : '', po = PDR && PDR.egz && PDR.egz.p !== 'kichot' ? PDR.egz.p : '' /* postać z Egzaminu */, cialo = po ? laz('mb_' + po) : I.ma_cialo, zeby = po ? laz('mz_' + po) : I.ma_zeby, id = 'mag_' + po + (po && Moce.stopien() || '') + kp + w.join() + znakRzeczy(); const [ux, uy] = ustaP(po); CZUB[0][0] = 33.6 + ux * .3; CZUB[0][1] = 43 - uy * .3; /* czar wylatuje z czubka różdżki w ustach */ if (V[id]) return V[id]; const caly = kp === (PDR && PDR.kap || '') && cialo && zeby && w.every(k => ['p', 'l', 'u'].map(h => laz(`mn_${h}_${k}`)).every(Boolean)) && rzeczyGotowe(); if (!caly) w.forEach((k, i) => { if (!I[`mn_${'ulp'[i]}_${k}`]) w[i] = 'pusta'; }); else for (const q of Object.keys(V).filter(q => q.startsWith('mag_')).slice(0, -5)) delete V[q]; const c = document.createElement('canvas'); c.width = I.ma_cialo.width; c.height = I.ma_cialo.height; const k = c.getContext('2d'); if (PDR) dolozRzeczy(k, true);
  if (w[2]) k.drawImage(I['mn_p_' + w[2]], ...MN.p); if (w[1]) k.drawImage(I['mn_l_' + w[1]], ...MN.l); k.drawImage(kp ? I['kn_' + kp] : cialo || I.ma_cialo, 0, 0); if (po) Moce.naMagu(k); dolozRzeczy(k); const wg = po && zeby && Moce.wargi(c, po, zeby, 270 + ux, 250 + uy); k.drawImage(I['mn_u_' + (w[0] || 'pusta')], MN.u[0] + ux, MN.u[1] + uy); wg ? k.drawImage(wg, 270 + ux, 250 + uy) : k.drawImage(I.ma_zeby, 0, 0); /* patyk idzie przez usta, a wargi leżą na nim */ const o = { n: c, b: caly ? filtr(c, '#fff', .8) : c, caly }; return caly ? V[id] = o : o; // brakujące obrazki doczytują się w tle
}
const I = {}, V = {}, GLAB = 4; // GLAB = ile rzędów lasu rośnie wokół polany
function filtr(i, kol, moc, sk = 1) {
  const c = document.createElement('canvas'); c.width = Math.ceil(i.width * sk); c.height = Math.ceil(i.height * sk); const g = c.getContext('2d');
  g.drawImage(i, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = moc; g.fillStyle = kol; g.fillRect(0, 0, c.width, c.height); return c;
}
const OKNA = ['ui_szyld', 'ik_dom', 'ik_pauza', 'ui_pauza', 'ui_droga', 'ui_zetony', 'ui_boss', 'ui_boss0', 'ui_kasa', 'ui_tlo', 'ui_krag', 'ui_torba', 'ui_pergamin', 'ui_karta', 'ui_opcje', 'plyta_zloto', 'plyta_drewno', 'plyta_zloto_m', 'plyta_drewno_m', 'ik_kolo_m', 'guz0', 'guz1', 'gn_drewno', 'gn_duze', 'gn_male', 'suwak', 'pudlo', 'pyt_ramka', 'sk_pergamin', 'sy_pas', ...(innerHeight < 601 ? ['ui_karta_n'] : [])];
const CALE_O = ['ui_tlo', 'ui_opcje']; function grzejOkna(l = OKNA) { // tła okienek są rozpakowane i leżą pod planszą w prawdziwej wielkości, więc okno otwiera się od razu całe (Safari inaczej domalowuje je z opóźnieniem); opcje jeszcze przed menu
  let e = $('okna'); if (!e) { e = document.createElement('div'); e.id = 'okna'; e.setAttribute('aria-hidden', 'true'); document.body.prepend(e); } e.insertAdjacentHTML('beforeend', l.filter(k => !e.querySelector(`[data-k="${k}"]`)).map(k => `<i data-k="${k}" ${CALE_O.includes(k) ? 'class="cale" ' : ''}style="background-image:url(${adr(`g/${k}.webp`)})"></i>`).join(''));
  return rozpakuj(l);
}
const rozpakuj = l => Promise.race([Promise.all(l.map(k => I[k].decode ? I[k].decode().catch(() => {}) : 0)), new Promise(r => setTimeout(r, 2500))]);
let oknaObiet = null; const okna = () => oknaObiet ||= poKolei(OKNA, k => wezObraz(k, () => {})).then(() => grzejOkna(), x => { oknaObiet = null; throw x; });
const wersja = i => ({ n: i, get b() { const b = filtr(i, '#fff', .5); Object.defineProperty(this, 'b', { value: b }); return b; } }); // biała wersja figurki (błysk trafienia) powstaje dopiero przy pierwszym trafieniu
const wezObraz = (k, post, pilny) => I[k] ? (post(), 0) : new Promise((ok, zle) => { const wez = proba => { const i = new Image(); if (pilny) i.fetchPriority = 'high'; i.onload = () => { I[k] ||= i; post(); ok(); }; i.onerror = () => proba > 3 ? zle(new Error('Brak pliku ' + k)) : setTimeout(wez, 500 * proba, proba + 1); i.src = adr(`g/${PLIK(k)}.webp`) + (proba > 1 ? '&p=' + proba : ''); }; wez(1); }); // zgubiony plik pobiera się jeszcze raz
/* Kolejność pobierania (autor, 2026-12-30): menu pokazuje się zaraz po swoich obrazkach, a reszta idzie po cichu tak, jak spotyka to nowy gracz: las i wstęp z Wieżą (las), pierwszy ogień, potwory (dociagnij), a dalej okna, stół, rzeczy i pozostałe różdżki (grzejMale). Dotknięcie „Podróż” wcześniej czeka na zwykłym ekranie ładowania. */
const MENU = ['menu5', 'logo', 'plyta_zloto_m', 'plyta_drewno_m', 'ognisko', 'pieczec', 'eg_klepsydra', 'ik_kolo_m', 'ui_opcje', 'suwak']; // opcje można otworzyć od razu
const poKolei = async (l, wez, ile = 12) => { let i = 0; await Promise.all(Array.from({ length: ile }, async () => { while (i < l.length) await wez(l[i++]); })); }; // po kilka naraz, więc początek listy naprawdę przychodzi pierwszy
function laduj() { let jest = 0; return Promise.all(MENU.map(k => wezObraz(k, () => postep(++jest / MENU.length), 1))); }
let las_ = null, jestD = 0, ileD = 1, naD = null; const doc = () => { jestD++; if (naD) naD(min(1, jestD / ileD)); }; // naD: ekran ładowania, gdy gracz już czeka
function las() {
  const n = ['ma_cialo', 'ma_zeby', ...['pusta', 'ogien', ...(window.DEMO ? Demo.nowa().r.filter(Boolean) : []) /* w demo mag ma je od pierwszej klatki */].flatMap(k => ['mn_l_' + k, 'mn_p_' + k, 'mn_u_' + k]), ...KAFLE, 'stol', 'wieza', 'szop', 'mistrz', 'kruk1', 'kruk2', 'kruk3', ...RUNY.map(k => 'zy_' + k), 'gal_podst', 'gal_kulka'];
  return las_ ||= poKolei(n, k => wezObraz(k, doc)).then(() => {
    ZES[0] = { obr: Object.fromEntries(KAFLE.filter(k => !/^(laczenia|bruk_nr)$/.test(k)).map(k => [k, I[k]])), listy: [DRZ, NIZ, KRZ] }; if (LASK) for (const r of ['r_ld', 'r_pd', 'r_lg', 'r_pg']) if (I[r]) ZES[0].obr[r] = I[r] = filtr(odcien(odcien(I[r], '#808080', .75), LASK.gl, .5), LASK.cz, .3); /* gałęzie w rogach ekranu w barwach lasu */ for (const n of OZDOBY) ZES[0].obr[n.replace('l_', 'c_')] = I.c_k1; /* cień ozdób jest taki jak pod skałą */ ustawZestaw(0); // las zostaje w pamięci: od niego zaczyna się Podróż
    if (!S && !PDR) { nowa(0, true); guziki(); } // plansza pod menu; kto już dotknął „Podróż”, dostanie od razu swoją
  }, x => { las_ = null; throw x; });
}
let dociag = null, dociagniete = 0;
function dociagnij() { // druga część obrazków; bez nich nie zaczyna się żadna gra
  const pek = Object.keys(FIG).filter(k => !NOWE_FIG.includes(k) && /^(slime|grzyb|duch|sowa|golem(?!ik)|krolowa|ropucha|kukla\d)/.test(k)).flatMap(k => [k + '_p1', k + '_p2']); // popękane wersje
  const fig = [...Object.keys(FIG).filter(k => !NOWE_FIG.includes(k) && !/^(mag|ognisko|golemik|widmo)$/.test(k))];
  const l = [...fig, ...pek, 'znaki_ef', 'znaki_b', 'pieczec', 'dymek_szopa', 'moneta1', 'moneta2', 'moneta3', 'kruk1', 'kruk2', 'kruk3', 'pekniecie', 'pas_ziemi', 'kreda_o', 'kreda_s', 'kreda_g', 'kreda_l', 'natura', 'pnacza', 'pnacza_p', ...RUNY.flatMap(k => ['ru_' + k, 'zy_' + k]), ...Object.keys(T).filter(k => !T[k].pdr).map(k => 't_' + k), 'ogien', 'lod', 'piorun', 'pi1', 'pi2', 'pi3', 'ognisko_b', 'ognisko_z', 'ogien_k', 'ogien_p', 'ogien_f', 'swiatla', 'ogw1', 'ogw2', 'ogw3', 'ogw4', ...new Set(Object.values(POC).map(k => 'po_' + k)), 'stol', 'w_ogien', 'w_lod', 'w_zimno', 'wyb_lod', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'od' + i)];
  if (!dociag) { jestD = 0; ileD = new Set(l).size + KAFLE.length + 12; } /* 12: mag i drobiazgi z listy lasu, których tu nie ma */ return dociag ||= las().then(() => poKolei([...new Set(l)], k => wezObraz(k, doc))).then(() => {
    for (const k of [...fig, ...pek]) V[k] = wersja(I[k]); I.pekniecie_c = filtr(I.pekniecie, '#070a1a', .8, .6); I.pas_ziemi_c = filtr(I.pas_ziemi, '#070a1a', .72); for (const n of [1, 2, 3]) I['krukc' + n] = filtr(I['kruk' + n], '#02030e', 1, .3); dociagniete = 1;
  }, x => { dociag = null; throw x; });
}

/* ekran ładowania: litery tytułu zapalają się po kolei (logo.js) */
let cel_lad = 0, lad = 0, logoLad = null; const postep = v => { cel_lad = v; };
function ladowanie() {
  const l = logoLad = logoLad || Logo.nowe($('ladowanie').querySelector('.tytul')); /* jedno logo na wszystkie ładowania, inaczej stare zostaje pod nowym */ l.gra(true); return new Promise(ok => { const t = setInterval(() => {
    lad += (cel_lad - lad) * .15 + (cel_lad === 1 ? .012 : 0); l.zapal(floor(min(1, lad) * 7 + .05)); if (lad >= 1) { clearInterval(t); setTimeout(ok, 900); } }, 40); });
}
function koniecLadowania() { const e = $('ladowanie'); e.classList.add('znika'); setTimeout(() => { if (e.classList.contains('znika')) { e.hidden = $('laduje').hidden = true; logoLad.gra(false); } }, 600); }

/* ---------- dźwięk: stuki, kulki, monety ---------- */
const store = { cien: null, /* nowe krainy: Map, do której idą wtedy wszystkie zapisy oprócz ustawień (nowekr.js) */ get(k) { if (store.cien && store.cien.has(k)) return store.cien.get(k); try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { if (store.cien && !Nk.WSPOLNE.test(k)) { store.cien.set(k, String(v)); return true; } try { localStorage.setItem(k, v); return true; } catch (e) { return Zapis.pelno(k, v); } }, usun(k) { if (store.cien && !Nk.WSPOLNE.test(k)) { store.cien.set(k, null); return; } try { for (const q of ['', Zapis.KOPIA, Zapis.BRAK]) localStorage.removeItem(k + q); } catch (e) {} } }; // set: czy się zapisało; usun: razem z kopią (zapis.js)
let gra_dzw = (store.get('fig_dzwiek') ?? store.get('wizSound') ?? '1') !== '0', AC = null, GL = null, GD = null, wzm = 1, szum = null, ostatni = {}, glosnosc = +(store.get('fig_glos') ?? 1); // GL: wspólna głośność wszystkiego, GD: wejście dla samych dźwięków (bez muzyki), wzm: wzmocnienie dźwięku, który właśnie powstaje
function wyjscie() { // dźwięki przechodzą przez miękki sufit, żeby wiele naraz nie trzeszczało; muzyka idzie obok, więc jej głośność się nie zmienia. Nie DynamicsCompressor: na początku jest zamknięty i zjada krótkie stuki
  const PROG = .45, SUFIT = .8, NAJW = 4, N = 8193, w = AC.createWaveShaper(), k = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i * 2 / (N - 1) - 1) * NAJW, a = abs(x); k[i] = a < PROG ? x : sign(x) * (PROG + (SUFIT - PROG) * Math.tanh((a - PROG) / (SUFIT - PROG))); }
  w.curve = k; GD = AC.createGain(); GD.gain.value = 1 / NAJW; GD.connect(w).connect(GL);
}
function budzik() {
  if (!gra_dzw) return;
  if (Bokiem.jest) return; if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); GL = AC.createGain(); GL.gain.value = glosnosc ** 1.6; GL.connect(AC.destination); wyjscie(); szum = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); const d = szum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    ['sine', 'triangle', 'sawtooth'].forEach((t, i) => setTimeout(() => { AC.createOscillator().type = t; }, 400 * (i + 1))); /* pierwszy dźwięk każdego rodzaju długo się szykuje, więc niech to będzie teraz, po cichu, a nie w połowie rzutu */ }
  if (AC.state !== 'running') AC.resume()?.catch?.(() => {}); // po rozmowie telefonicznej Safari podaje stan interrupted
}
/* Safari na telefonie po powrocie do karty często oddaje niemy dźwięk, który mówi o sobie „gra”, i nic go nie budzi (autor, 2027-01-01: „do odświeżenia nie mam dźwięku”).
   Dlatego po powrocie pierwsze puszczenie palca stawia dźwięk od nowa; na innych urządzeniach tylko wtedy, gdy jego zegar stoi. */
const JABLKO = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1; let wrocil = 0;
function wrociDzwiek() { wrocil = AC ? 1 : 0; const a = AC, t = a && a.currentTime; if (a) setTimeout(() => { if (wrocil && AC === a && !schowana() && a.currentTime === t) wrocil = 2; }, 700); }
function odNowaDzwiek() { if (!wrocil || !gra_dzw || schowana()) return; const stary = AC, zle = JABLKO || wrocil === 2; wrocil = 0; if (!stary || !zle) return; Muzyka.zapomnij(); AC = GL = GD = null; ostatni = {}; try { stary.close()?.catch?.(() => {}); } catch (e) {} budzik(); }
function ton(f, f2, t, g, typ = 'sine', op = 0) { const n = AC.currentTime + op, o = AC.createOscillator(), a = AC.createGain(); o.type = typ; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + t); a.gain.setValueAtTime(g * wzm, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a).connect(GD); o.start(n); o.stop(n + t); }
function szmer(f, q, t, g, op = 0) { const n = AC.currentTime + op, s = AC.createBufferSource(), b = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = szum; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g * wzm, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(b).connect(a).connect(GD); s.start(n, random() * .2, t); }
function wiew(f1, f2, f3, q, t, g, op = 0) { const n = AC.currentTime + op, s = AC.createBufferSource(), b = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = szum; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f1, n); b.frequency.exponentialRampToValueAtTime(f2, n + t * .35); b.frequency.exponentialRampToValueAtTime(f3, n + t); a.gain.setValueAtTime(.0001, n); a.gain.exponentialRampToValueAtTime(g * wzm, n + t * .25); a.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(b).connect(a).connect(GD); s.start(n, random() * .3); s.stop(n + t); } // szum, który przepływa przez trzy wysokości
const DZW = { // dźwięki, które autor zostawił po staremu; wybrane nowe dopisuje niżej dzwieki.js
  stuk: k => { ton(210 / k, 90 / k, .07, .13 * k); szmer(1500 / k, 1.5, .04, .13); },
  bossZloto: () => { ton(120, 40, .4, .3); wiew(900, 3800, 1500, .7, .5, .16); for (const [o, f] of [[0, 523], [.03, 659], [.06, 784], [.1, 1047]]) ton(f, f, .9, .045, 'triangle', o); for (let i = 0; i < 16; i++) { const f = los(900, 1500), o = .35 + i * .055 + random() * .04; ton(f, f * .97, .09, .022, 'sine', o); szmer(los(3200, 5200), 5, .015, .03, o); } }, // wybuch, akord i sypiące się monety
  galareta: k => { // plusk: głuche pacnięcie, rozbryzg i kilka spadających kropel
    const g = min(1.5, k), d = los(.9, 1.12) / k ** .35; ton(120 * d, 50 * d, .11, .11 * g); wiew(700 * d, 2300 * d, 480 * d, .8, .24, .19 * g); szmer(1500 * d, 1.2, .05, .12 * g);
    for (let i = 0; i < 4; i++) { const f = los(260, 520) * d; ton(f, f * 1.9, .045, .022 * g, 'sine', .07 + i * .04 + random() * .03); } },
  kostki: () => { for (const [o, k] of [[0, 1], [.07, .6], [.12, .35]]) { ton(los(420, 560), 210, .03, .022 * k, 'triangle', o); szmer(los(1500, 2100), 2, .025, .04 * k, o); } }, // kości na stole na polanie, cicho
  kostka: k => { ton(210 / k, 90 / k, .07, .13 * k); szmer(1500 / k, 1.5, .04, .13); ton(los(420, 560), 230, .035, .05, 'triangle'); szmer(los(1500, 2100), 2, .025, .09); }, // jedna kość uderza o stół
  kosc: () => { for (const [o, k] of [[0, 1], [.13, .8], [.27, .9], [.39, .55], [.5, .6], [.6, .35], [.68, .25]]) { ton(los(380, 520), 190, .035, .07 * k, 'triangle', o); szmer(los(1300, 2000), 2, .03, .13 * k, o); } },
  karta: () => { for (const o of [0, .09, .18]) szmer(2600, .8, .07, .06, o); },
  kich: () => { wiew(2600, 1500, 500, .6, .34, .3); ton(330, 120, .2, .12, 'triangle'); szmer(3800, .8, .12, .2); for (let i = 0; i < 6; i++) szmer(los(700, 1700), 2.5, .04, .08, .12 + i * .07); },
  disco: () => { for (let i = 0; i < 6; i++) { const o = i * .5; ton(135, 46, .15, .14, 'sine', o); szmer(6200, 1.2, .035, .045, o + .25); if (i % 2) szmer(1900, .9, .08, .07, o); const f = [98, 98, 117, 117, 131, 87][i]; for (const [q, k] of [[0, 1], [.125, 2], [.25, 1], [.375, 2]]) ton(f * k, f * k, .1, .03, 'sawtooth', o + q); } for (const [o, f] of [[0, 587], [.25, 698], [.5, 784], [1, 587], [1.25, 698], [1.5, 880], [2, 784], [2.25, 698], [2.5, 587]]) ton(f, f, .16, .022, 'triangle', o); }, // disco Neonidasa, gdy muz/disco.m4a jeszcze się nie wczytało
  bum: () => { ton(110, 38, .3, .34); szmer(260, .7, .25, .34); }
};
Object.assign(DZW, Dzwieki.tabela);
const ODST = { terkot: .03, smierc: 1.1, tarcza: .12, trucizna: .15, woda: .12, moneta: .3, pek: .18, rozpad: .22, galareta: .2, rechot: .8, stuk: .08, kafel: .085 }; // najkrótsza przerwa między takimi samymi dźwiękami
const laduje = w => w.m.laduje || /^(slime|krolowa|utopiec|slimak|krolzab)$/.test(w.k) ? 'galareta' : 'stuk';
/* Ile razy głośniej gra dany dźwięk (autor, 2026-12-31: strzały, monety i kości ginęły pod muzyką). Wyrównane pomiarem do muzyki tak, jak słychać je z głośnika telefonu: robocze/boty/glosnosc.mjs. Muzyka ma swoją głośność w muzyka.js. */
const WZM = { kosc: 2.8, kostki: 5, kostka: 1.6 }; // dźwięki z dzwieki.js mają to już w swojej głośności
function graj_(n, k) { wzm = WZM[n] || 1; try { DZW[n](k); } finally { wzm = 1; } }
function dzw(n, k = 1) { if (!DZW[n] || !gra_dzw || !AC || AC.state !== 'running') return; const t = AC.currentTime; if (t - (ostatni[n] || -1) < (ODST[n] || .045)) return; ostatni[n] = t; graj_(n, k); }

/* ---------- stan ---------- */
let rozdzka = W[Q.get('rozdzka')] ? Q.get('rozdzka') : 'ogien', start = min(5, max(0, (+Q.get('pokoj') || 1) - 1));
let S = null, tryb = 'wybor', kam = { x: 0, y: 0 }, trzes = 0, wid = { w: 390, h: 844, s: 1, d: 1 };
const los = (a, b) => a + random() * (b - a), klucz = (c, r) => c + ',' + r;
const odl = (a, b) => hypot(a.x - b.x, (a.y - b.y) * FL);

/* ---------- mapa z kafli ---------- */
/* Polany łączą korytarze w dowolnym z sześciu kierunków (byle nie w tył). Polana ma nieregularny kształt, jedna droga prowadzi
   wprost do wyjścia, a dookoła rosną trzy rzędy kafli lasu, na które się nie wchodzi. */
const obok = (c, j, i) => [c + SASIAD[i][0], j + SASIAD[i][1]], tasuj = a => { for (let i = a.length - 1; i > 0; i--) { const q = floor(random() * (i + 1)); [a[i], a[q]] = [a[q], a[i]]; } return a; };
const wPokoju = (p, c, j) => abs(c) <= p.c && abs(j) <= min(p.j, 6 - abs(c));
function promien(p, i) { let n = 0, c = 0, j = 0; while (wPokoju(p, c + SASIAD[i][0], j + SASIAD[i][1])) { [c, j] = obok(c, j, i); n++; } return n; }
function trasa(pola, a, b, zak) { // najkrótsza droga, ale w losowej kolejności sąsiadów
  const od = new Map([[klucz(...a), null]]), kol = [a];
  while (kol.length) { const q = kol.shift(); if (q[0] === b[0] && q[1] === b[1]) { const w = []; for (let x = q; x; x = od.get(klucz(...x))) w.unshift(x); return w; } for (const i of tasuj([0, 1, 2, 3, 4, 5])) { const n = obok(...q, i), k = klucz(...n); if (pola.has(k) && !od.has(k) && !zak.has(k)) { od.set(k, q); kol.push(n); } } }
  return null;
}
/* Cała wyprawa powstaje naraz i nic się w niej potem nie podmienia: każde miejsce ma jeden kafel na zawsze.
   Etap = polana i kręta droga, która z niej wychodzi. Na końcach drogi stoją bramy z cierni: rosną na czas walki i chowają się po niej. */
const SKRETY = [[0, 1, 0], [0, 1, 1, 0], [0, 0, 1, 0], [0, 1, 0, 0]]; // kolejne kroki względem kierunku wyjścia; ostatni krok na polanę jest prosto
const obokSiebie = (a, b) => SASIAD.some(([x, y]) => a[0] + x === b[0] && a[1] + y === b[1]);
const zwarta = t => t.some((a, i) => t.some((b, k) => k > i + 1 && obokSiebie(a, b))); // droga ociera się sama o siebie
function kretaTrasa(pola, a, sr, b) { // przez polanę okrężnie i zawsze przez jej środek, ale bez pętli i bez ocierania się o siebie
  // przeszukiwanie w głąb: każdy krok dotyka drogi tylko poprzednim kaflem, więc droga nigdy nie biegnie sama przy sobie
  const kon = klucz(...sr) === klucz(...b), S0 = klucz(...sr), B0 = klucz(...b); let naj = null, krokow = 0;
  for (let n = 0; n < 40 && !(naj && naj.length >= 11); n++) {
    const t = [a], byl = new Set([klucz(...a)]); let limit = krokow + 160;
    const idz = () => {
      if (++krokow > limit) return; const o = t[t.length - 1], ko = klucz(...o), sro = byl.has(S0);
      if (ko === (kon ? S0 : B0)) { if (sro && (!naj || t.length > naj.length)) { naj = [...t]; limit = min(limit, krokow + 60); } return; }
      if (t.length >= 13) return;
      for (const i of tasuj([0, 1, 2, 3, 4, 5])) { const q = obok(...o, i), k = klucz(...q); if (!pola.has(k) || byl.has(k) || (k === B0 && !kon && !sro)) continue; let st = 0; for (let e = 0; e < 6; e++) if (byl.has(klucz(...obok(...q, e)))) st++; if (st > 1) continue; t.push(q); byl.add(k); idz(); t.pop(); byl.delete(k); if (krokow > limit) return; }
    }; idz();
  }
  if (naj) return naj; const p = trasa(pola, a, sr, new Set()) || [a]; return kon ? p : [...p, ...(trasa(pola, sr, b, new Set(p.slice(0, -1).map(q => klucz(...q)))) || trasa(pola, sr, b, new Set())).slice(1)];
}
function brama(k, q, x, y) { // ciernie w poprzek drogi, na boku q polany o środku x, y
  const [x1, y1, x2, y2] = ROGI[q], L = hypot(x1 + x2, y1 + y2), n = q % 3 ? (random() < .5 ? 'b1' : 'b2') : 'b3', i = I['l_' + n], w = q % 3 ? 132 : 150, h = w * i.height / i.width, d = q === 3 ? h * .62 : q === 2 || q === 4 ? 30 : 9;
  const X = x + (x1 + x2) / 2 * (1 + d * 2 / L), Y = y + (y1 + y2) / 2 * (1 + d * 2 / L); return k.brama = { n, w, h, x: X, y: Y + (q % 3 ? 40 : 0), sy: Y, l: q % 3 ? (q === 1 || q === 4 ? 1 : -1) : random() < .5 ? 1 : -1, zamk: 0, f: 0 };
}
function zaulek(pola, drogi, zajete, tr) { // dwa kafle w bok od polany, jak najbliżej drogi; pierwszy zarastają ciernie
  const zle = new Set([...drogi, ...zajete].map(q => typeof q === 'string' ? q : klucz(...q))), ok = (q, poza) => !pola.has(klucz(...q)) && !zle.has(klucz(...q)) && [0, 1, 2, 3, 4, 5].every(i => { const k = klucz(...obok(...q, i)); return !zle.has(k) && (k === klucz(...poza) || !pola.has(k)); });
  let naj = null, d = 1e9; for (const a of pola.values()) for (const q of [5, 1, 4, 2]) { const t = obok(...a, q), u = obok(...t, q); if (!ok(t, a) || !ok(u, t)) continue; const o = min(...tr.map(b => hypot(hx(a[0] - b[0]), hy(a[1] - b[1])))) + random() * 60 + (q === 4 || q === 2 ? 40 : 0); if (o < d) { d = o; naj = { a, t, u, q }; } }
  return naj;
}
function nowaMapa(od) { for (let n = 0; ; n++) { const m = ulozMape(od, n > 250); if (m) return m; } }
/* Podłoga lasu to jeden obraz powtarzany co cztery kolumny i trzy rzędy, więc kafel zależy od miejsca. W środku polany i na drodze jest ubita ziemia, przy drzewach mech. */
const OZD = [['krolowa', 'x6', 215], ['golem', 'x5', 260], ['sowa', 'x4', 205], ['grzyb', 'x3', 230], ['ropucha', 'x2', 235], ['slime', 'x1', 250]]; // czyja polana, ta ozdoba
const kafelLasu = (c, j) => ((c % 4) + 4) % 4 * 3 + ((((j - (c & 1)) / 2) % 3) + 3) % 3;
function ozdobLas(mapa, gleb, zb) {
  for (const p of mapa) { for (const k of p.dalej) k.ziemia = kafelLasu(k.c, k.j); for (const k of p.kafle) k.ziemia = kafelLasu(k.c, k.j) + (k.droga || hypot(hx(k.c) - p.sr.x, (hy(k.j) - p.sr.y) * 1.1) < (p.c > 2 ? 235 : 165) ? 0 : 12);
    const o = WIELKIE && OZD.find(q => p.fale.flat().some(n => goly(n) === q[0])); if (!o || p.wieza || p.ognisko || Areny.ma(p.wyg)) continue; const [, n, w] = o, i = I['l_' + n], h = w * i.height / i.width; let naj = null;
    for (const dx of [0, 45, -45, 90, -90, 135, -135, 190, -190, 240, -240]) { const x = p.sr.x + dx; let y = p.sr.y; while (zb.has(poleNa(x, y - 12))) y -= 12;
      for (let d = 0; d < 110 && !naj; d += 6) { const Y = y - 4 - d, k = gleb.get(poleNa(x, Y - 26)); if (k && k.gl < 3 && sylwetka(n).every(([a, b]) => !zb.has(poleNa(x + a * w * .94, Y + 8 - b * h)))) naj = { n, z: DRZ, w, h, x, y: Y, l: 1, ozd: 1, k: klucz(k.c, k.j) }; } if (naj) break; }
    if (naj) p.ozd = naj;
  }
}
function ulozMape(od, byle) {
  const mapa = [], ile = MIEJSCA.length, wolne = new Set(); let c0 = 0, j0 = 0, we = -1, kor = [], korK = [];
  const zajete = new Set(), blisko = (q, zb) => { for (let c = -2; c <= 2; c++) for (let j = -4 + abs(c); j <= 4 - abs(c); j += 2) { const k = klucz(q[0] + c, q[1] + j); if (zb.has(k) || zajete.has(k)) return true; } return false; }; // zajete: miejsce za Wieżą, której nikt nie może obejść od tyłu
  const podWieze = () => { const l = []; for (let c = -1; c <= 1; c++) for (let j = c ? -3 : -4; j >= -17; j -= 2) l.push([c0 + c, j0 + j]); return l; };
  for (let i = od; i < ile; i++) {
    const p = MIEJSCA[i], ost = i === ile - 1, pola = new Map(); let razem = 0; const wczesniej = new Set(wolne); kor.forEach(q => wczesniej.delete(klucz(...q)));
    for (let c = -p.c; c <= p.c; c++) for (let j = -p.j; j <= p.j; j++) if ((c + j) % 2 === 0 && wPokoju(p, c, j)) { razem++; const q = [c0 + c, j0 + j]; if (blisko(q, wczesniej)) { if (!byle && (c === 0 && j === 0)) return null; continue; } pola.set(klucz(...q), q); }
    for (const a of kor.slice(0, -1)) { pola.delete(klucz(...a)); for (const [x, y] of SASIAD) pola.delete(klucz(a[0] + x, a[1] + y)); } // polana cofa się przed drogą, która do niej prowadzi
    const wiezaK = p.wieza ? podWieze() : []; for (const q of wiezaK) pola.delete(klucz(...q));
    const skraj = q => { let x = [c0, j0]; for (let n = promien(p, q); n > 0; n--) x = obok(...x, q); return x; };
    const odDrzwi = we < 0 && p.wieza && !p.final, wej = skraj(odDrzwi ? 0 : we < 0 ? 3 : (we + 3) % 6); /* pierwsza ścieżka zaczyna się przy schodach Wieży */ if (!byle && (!pola.has(klucz(...wej)) || pola.size < .72 * razem)) return null; let kier = -1, wyj = [c0, j0], korWy = [], kroki = [];
    if (!ost) {
      const strony = tasuj([0, 0, 1, 1, 5, 5, 2, 4].filter(q => (we < 0 || q !== (we + 3) % 6) && !(p.wieza && q === 0))); if (p.wyg) strony.sort((a, b) => !a - !b); /* nad górnym brzegiem stoi tam wielka rzecz (areny.js), więc droga w górę to ostateczność */
      for (const q of strony) { for (const w of tasuj([...SKRETY, ...SKRETY.map(w => w.map(a => -a))])) {
        let x = skraj(q); if (!pola.has(klucz(...x))) continue; const t = [], kr = w.map(a => (q + a + 6) % 6); for (const a of kr) t.push(x = obok(...x, a));
        if (t.slice(1).some(a => SASIAD.some(([x, y]) => pola.has(klucz(a[0] + x, a[1] + y)))) || t.some(a => pola.has(klucz(...a)) || blisko(a, wolne)) || zwarta(t)) continue;
        kier = q; wyj = skraj(q); korWy = t; kroki = [...kr, q]; break; } if (kier >= 0) break; }
      if (kier < 0) return null;
    }
    for (const [t, q] of [[kor[kor.length - 1], wej], [korWy[0], wyj]]) if (t) for (const [x, y] of SASIAD) { const k = klucz(t[0] + x, t[1] + y); if (k !== klucz(...q)) pola.delete(k); } // kafel bramy styka się z polaną tylko jednym bokiem, więc ciernie zamykają ją całą
    if (!byle && ![...pola.values()].every(q => trasa(pola, [c0, j0], q, new Set()))) return null;
    nieregularna(p, pola, c0, j0, new Set([[c0, j0], wej, wyj].map(q => klucz(...q))), new Set([...kor, ...korWy, ...wiezaK, ...(byle ? [] : wczesniej)].map(q => typeof q === 'string' ? q : klucz(...q))));
    const maska = new Map(), lacz = (a, b) => { for (let q = 0; q < 6; q++) { const n = obok(...a, q); if (n[0] === b[0] && n[1] === b[1]) { maska.set(klucz(...a), maska.get(klucz(...a)) | 1 << q); maska.set(klucz(...b), maska.get(klucz(...b)) | 1 << (q + 3) % 6); } } };
    const lista = [...pola.values()], w = klucz(...wyj), z = klucz(...wej), tr = kretaTrasa(pola, wej, [c0, j0], wyj);
    for (let q = 1; q < tr.length; q++) lacz(tr[q - 1], tr[q]);
    if (we >= 0) maska.set(z, maska.get(z) | 1 << (we + 3) % 6); else if (odDrzwi) maska.set(z, maska.get(z) | 1);
    if (!ost) maska.set(w, maska.get(w) | 1 << kier);
    const dal = q => hypot(hx(q[0] - wej[0]), hy(q[1] - wej[1]) * 1.3), nowy = (c, j, dr) => ({ c, j, droga: dr, et: i - od, ziemia: floor(random() * 12), t: 0, stan: 'pudelko' });
    const kafle = lista.sort((a, b) => dal(a) - dal(b)).map(([c, j], n) => ({ ...nowy(c, j, maska.get(klucz(c, j)) || 0), op: n * .03 }));
    const sk = p.skrytka ? zaulek(pola, [...kor, ...korWy], wczesniej, tr) : null; if (p.skrytka && !sk && !byle) return null;
    const dalej = korWy.map(([c, j], n) => ({ ...nowy(c, j, 1 << (kroki[n] + 3) % 6 | 1 << kroki[n + 1]), kor: 1, op: kafle.length * .03 + n * .04 }));
    const poz = q => ({ x: hx(q[0]), y: hy(q[1]) }), kr = we < 0 ? { x: 0, y: -1 } : { x: hx(SASIAD[we][0]), y: hy(SASIAD[we][1]) }, l = hypot(kr.x, kr.y) || 1;
    const bWe = kor.length ? brama(korK[korK.length - 1], (we + 3) % 6, hx(wej[0]), hy(wej[1])) : null, bWy = ost ? null : brama(dalej[0], kier, hx(wyj[0]), hy(wyj[1])); if (bWy) bWy.zamk = bWy.f = 1;
    const bok = sk ? [sk.t, sk.u].map(([c, j], n) => ({ ...nowy(c, j, 0), kor: 1, op: kafle.length * .03 + n * .08 })) : [], bSk = sk ? brama(bok[0], sk.q, hx(sk.a[0]), hy(sk.a[1])) : null; if (bSk) { bSk.zamk = bSk.f = 1; [sk.t, sk.u].forEach(q => wolne.add(klucz(...q))); }
    mapa.push({ ...p, nr: i, kier, bSk, skr: sk ? poz(sk.u) : null, weK: we < 0 ? -1 : (we + 3) % 6, pola: lista, zbior: pola, kafle, dalej: [...dalej, ...bok], las: [], bWe, bWy, dal, stan: 'czeka', sr: poz([c0, j0]), we: poz(wej), wy: poz(wyj), kr: { x: kr.x / l, y: kr.y / l }, tr: [...kor, ...tr].map(poz) });
    for (const q of [...lista, ...korWy]) wolne.add(klucz(...q)); for (const q of wiezaK) zajete.add(klucz(...q));
    if (!ost) { let x = obok(...korWy[korWy.length - 1], kier); for (let q = promien(MIEJSCA[i + 1], (kier + 3) % 6); q > 0; q--) x = obok(...x, kier); [c0, j0] = x; we = kier; kor = korWy; korK = dalej; }
  }
  // las: jak daleko stąd do najbliższego pola, po którym się chodzi, i w którym etapie to miejsce ma się pojawić
  const gleb = new Map(); let fr = mapa.flatMap(p => [...p.kafle, ...p.dalej].map(k => [k.c, k.j, k.et]));
  for (let d = 1; d <= GLAB; d++) { const n = new Map(); for (const [c, j, et] of fr) for (let q = 0; q < 6; q++) { const o = obok(c, j, q), k = klucz(...o), s = n.get(k); if (s) s[2] = min(s[2], et); else if (!wolne.has(k) && !gleb.has(k)) n.set(k, [...o, et]); } fr = [...n.values()]; for (const [c, j, et] of fr) gleb.set(klucz(c, j), { c, j, et, gl: d }); }
  const maEtap = new Set(); for (const p of mapa) { // las należy do najwcześniejszego etapu, przy którym go widać
    let fr = [...p.kafle, ...p.dalej].map(k => [k.c, k.j]); const b = new Set(); for (let d = 1; d <= GLAB; d++) { const n = []; for (const [c, j] of fr) for (let q = 0; q < 6; q++) { const o = obok(c, j, q), k = klucz(...o); if (b.has(k) || wolne.has(k)) continue; b.add(k); n.push(o); if (!maEtap.has(k)) { maEtap.add(k); gleb.get(k).et = p.nr - od; } } fr = n; }
  }
  Areny.oznacz(mapa, gleb); if (zestaw === 0) ozdobLas(mapa, gleb, wolne); Areny.postaw(mapa, gleb, wolne); zalesienie(gleb, wolne, mapa); mapa.ziarno = floor(random() * 1e6); mapa.drogi = new Map(mapa.flatMap(p => [...p.kafle, ...p.dalej].filter(k => k.droga).map(k => [klucz(k.c, k.j), k.droga])));
  return mapa;
}
function nieregularna(p, pola, c0, j0, stale, drogi) { // wyrywa i dokłada po kilka kafli na brzegu
  const ile = k => { const [c, j] = k.split(',').map(Number); let n = 0; for (let q = 0; q < 6; q++) if (pola.has(klucz(...obok(c, j, q)))) n++; return n; };
  const spojna = () => { const st = [klucz(c0, j0)], b = new Set(st); while (st.length) { const [c, j] = st.pop().split(',').map(Number); for (let q = 0; q < 6; q++) { const k = klucz(...obok(c, j, q)); if (pola.has(k) && !b.has(k)) { b.add(k); st.push(k); } } } return b.size === pola.size; };
  let n = 2 + floor(random() * 3); for (const k of tasuj([...pola.keys()])) { if (!n) break; if (stale.has(k) || ile(k) > 4) continue; const w = pola.get(k); pola.delete(k); if (spojna() && [...stale].every(q => ile(q) > 1)) n--; else pola.set(k, w); }
  n = 3 + floor(random() * 3); const kand = new Set(); for (const [c, j] of pola.values()) for (let q = 0; q < 6; q++) kand.add(klucz(...obok(c, j, q)));
  for (const k of tasuj([...kand])) { if (!n) break; const [c, j] = k.split(',').map(Number); if (pola.has(k) || drogi.has(k) || abs(c - c0) > p.c + 1 || abs(j - j0) > p.j + 1 || ile(k) < 2) continue; let zle = false; for (let q = 0; q < 6; q++) if (drogi.has(klucz(...obok(c, j, q)))) zle = true; if (!zle) { pola.set(k, [c, j]); n--; } }
}
/* Las wokół pól. Pierwszy rząd ma tę samą podłogę co polana, a kraniec pokazują drzewa, skały i krzaki ustawione wzdłuż samej krawędzi:
   każdy kawałek krawędzi dostaje coś, co dosuwa się do niej własnym kształtem i najwyżej lekko na nią nachodzi. [szerokość, waga] */
let DRZ = { d1: [150, 1], d2: [150, 1], d3: [160, 1], d4: [150, .8], d5: [150, 1], d6: [165, 1], d7: [172, 1], d8: [112, 1], d9: [128, .5], d10: [165, 1], d11: [168, 1] };
let NIZ = { k1: [88, 1], k2: [106, .8], gl: [82, .8], k4: [88, 1], g2: [100, .8], g3: [106, .7], g4: [98, 1] };
let KRZ = { s1: [88, 1], s2: [60, .8], s3: [66, .7], s4: [92, .9], s5: [56, 1], s6: [96, 1], s7: [70, .7], s8: [84, .8] }; // krzaki: wypełniają luki między drzewami
function losuj(z, bez) { const n = Object.keys(z), b = bez.slice(-max(1, n.length - 2)), l = n.filter(k => !b.includes(k)); let q = random() * l.reduce((a, k) => a + z[k][1], 0); for (const k of l) if ((q -= z[k][1]) <= 0) return k; return l[0]; }
const SYL = {};
function sylwetka(n) { // rzadka siatka punktów, w których obrazek naprawdę coś ma: [część szerokości od środka, część wysokości od dołu]
  if (SYL[n]) return SYL[n]; const W = 11, H = 9, c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(I['l_' + n], 0, 0, W, H); const d = k.getImageData(0, 0, W, H).data, w = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 80) w.push([(x + .5) / W - .5, 1 - (y + .5) / H]);
  return SYL[n] = w.filter(([a, b]) => ![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([p, q]) => w.some(o => abs(o[0] - a - p / W) < .01 && abs(o[1] - b - q / H) < .01))); // wystarczy obrys
}
const WYSP = [0, 2, 3, 3, 2], ODSUN = 30; // ile rzeczy unosi się na niebie w kolejnych rzędach kafli i jak daleko od krawędzi świątyni
const ROGI = [[-42.5, -58, 42.5, -58], [42.5, -58, 85, 0], [85, 0, 42.5, 58], [42.5, 58, -42.5, 58], [-42.5, 58, -85, 0], [-85, 0, -42.5, -58]];
function zalesienie(gleb, zb, mapa) {
  const wszystko = mapa.map(p => p.ozd).filter(Boolean), bez = (zb, n, x, y, w, h, l) => sylwetka(n).every(([a, b]) => !zb.has(poleNa(x + a * w * l, y + 8 - b * h)));
  for (const { c, j, et, gl, wy } of gleb.values()) {
      const Li = z => Areny.lista(z, wy), gg = Areny.gesto(wy); // rzeczy z areny o własnym wyglądzie stoją między drzewami albo zamiast nich
      const oz = wszystko.filter(q => q.ozd && q.k === klucz(c, j)), x = hx(c), y = hy(j), stoja = wszystko.filter(q => abs(q.x - x) < 480 && abs(q.y - y) < 480);
      const wokol = (x, y, z) => stoja.filter(q => q.z === z && hypot(q.x - x, q.y - y) < 330).sort((a, b) => hypot(b.x - x, b.y - y) - hypot(a.x - x, a.y - y)).map(q => q.n).slice(z === DRZ ? -7 : -5);
      const stan = (z, n, w, h, X, Y, l) => { const q = { n, z, w, h, x: X, y: Y, l }; oz.push(q); stoja.push(q); wszystko.push(q); return true; };
      const niebo = wy === 'przepasc'; if (niebo) for (let m = 0; m < WYSP[gl]; m++) for (let t = 0; t < 14; t++) { // skały, drzewa i kolumny unoszą się na niebie: każda osobno i kawałek od krawędzi (autor: „więcej i dalej od końca mapy”)
        const z = random() < .6 ? DRZ : random() < .75 ? NIZ : KRZ, n = losuj(Li(z), wokol(x, y, z)); if (!n) continue; const i = I['l_' + n], w = Li(z)[n][0] * [0, 1, .95, .84, .72][gl] * los(.85, 1.12), h = w * i.height / i.width, X = x + los(-85, 85), Y = y + los(-50, 70);
        if (stoja.some(q => hypot(q.x - X, (q.y - q.h / 2 - Y + h / 2) * 1.15) < (q.w + w) * (q.ozd ? .42 : .5)) || [-1, 0, 1].some(a => [ODSUN, 0, -h / 2, -h, -h - 50, -h - 95].some(b => zb.has(poleNa(X + a * (w / 2 + ODSUN), Y + 8 + b))))) continue; // pod krawędzią jest jeszcze skała, więc w dół miejsca zostaje więcej
        stan(z, n, w, h, X, Y, random() < .5 ? 1 : -1); break; }
      if (gl === 1 && !niebo) for (let q = 0; q < 6; q++) if (zb.has(klucz(...obok(c, j, q)))) {
        const [x1, y1, x2, y2] = ROGI[q], L = hypot(x1 + x2, y1 + y2), nx = -(x1 + x2) / L, ny = -(y1 + y2) / L;
        for (const t of [.25, .75]) {
          if (gg.brzeg < 1 && random() > gg.brzeg) continue;
          const X0 = x + x1 + (x2 - x1) * t, Y0 = y + y1 + (y2 - y1) * t; if (stoja.some(o => abs(o.x - X0) < o.w * (o.ozd ? .52 : .4) && Y0 > o.y - o.h - 8 && Y0 < o.y + (o.ozd ? 60 : 16))) continue;
          const przysun = (z, m, dalej) => { const n = losuj(Li(z), wokol(X0, Y0, z)); if (!n) return false; const i = I['l_' + n], w = Li(z)[n][0] * m * los(.86, 1.1), h = w * i.height / i.width, l0 = random() < .5 ? 1 : -1;
            for (let d = 0; d <= dalej; d += 7) for (const l of [l0, -l0]) if (bez(zb, n, X0 + nx * d, Y0 + ny * d, w, h, l)) { const na = min(d, los(4, 13)); return stan(z, n, w, h, X0 + nx * (d - na), Y0 + ny * (d - na), l); } return false; };
          const drz = random() < .85; (drz && (przysun(DRZ, 1, 70) || przysun(DRZ, .85, 70) || przysun(DRZ, .8, 77))) || przysun(NIZ, 1, 77) || przysun(NIZ, .8, 77) || przysun(NIZ, .62, 77);
        }
      }
      const sadz = (z, sx, y0, y1, prob, gest) => { if (gg.dal < 1 && random() > gg.dal) return false; const n = losuj(Li(z), wokol(x, y, z)); if (!n) return false; const i = I['l_' + n], l = random() < .5 ? -1 : 1;
        for (let t = 0; t < prob; t++) { const w = Li(z)[n][0] * los(.85, 1.15), h = w * i.height / i.width, X = x + los(-sx, sx), Y = y + los(y0, y1); if (!stoja.some(q => hypot(q.x - X, (q.y - Y) * 1.7) < (q.w + w) * (q.ozd ? .46 : gest)) && bez(zb, n, X, Y, w, h, l)) return stan(z, n, w, h, X, Y, l); } return false; };
      if (!niebo) { if (gl > 1 || !oz.some(q => q.z === DRZ)) sadz(DRZ, 40, 0, 40, 9, .19); if (gl < 3) sadz(random() < .5 ? DRZ : NIZ, 62, -36, 50, 7, .24); }
      mapa[et].las.push({ c, j, et, wy, duzy: oz.some(q => q.duzy), mur: 1, gl, oz, ziemia: zestaw === 0 ? kafelLasu(c, j) : floor(random() * 12), t: 0, stan: 'pudelko', op: .1 + mapa[et].dal([c, j]) / 1300 });
  }
  // na koniec gęste krzaki w lukach, najgęściej tuż przy krawędzi
  for (const p of mapa) for (const k of p.las) if (k.gl < 4 && k.wy !== 'przepasc') {
    const x = hx(k.c), y = hy(k.j), stoja = wszystko.filter(q => abs(q.x - x) < 300 && abs(q.y - y) < 300);
    const kr = Areny.lista(KRZ, k.wy); for (let m = 0; m < [0, 6, 5, 2][k.gl] * Areny.gesto(k.wy).krz; m++) { const n = losuj(kr, stoja.filter(q => q.z === KRZ).slice(-6).map(q => q.n)); if (!n) break; const i = I['l_' + n];
      for (let t = 0; t < 20; t++) { const w = kr[n][0] * los(.85, 1.15), h = w * i.height / i.width, X = x + los(-82, 82), Y = y + los(-55, 62), l = random() < .5 ? 1 : -1; if (stoja.some(q => hypot(q.x - X, (q.y - Y) * 1.7) < (q.w + w) * (q.ozd ? .44 : q.z === KRZ ? .2 : .1)) || !bez(zb, n, X, Y, w, h, l)) continue; const q = { n, z: KRZ, w, h, x: X, y: Y, l }; k.oz.push(q); stoja.push(q); wszystko.push(q); break; } }
  }
  if (Nk.jestTu()) Nk.uklad(mapa); if (teren()) teren().sadz(mapa, zb); else if (Areny.OTO[zestaw]) przerzedz(mapa);
  Areny.pojedyncze(mapa, zb); if (zestaw === 0) Barwy.rozdaj(mapa); Skraj.sadz(mapa, zb); // dalej od krawędzi coraz gęściej
}
function przerzedz(mapa) { // w lesie, na cmentarzu i w świątyni nic nie stoi jedno na drugim: zostaje to, co bliżej krawędzi, a krzaki tylko tam, gdzie jest jeszcze miejsce
  const l = mapa.flatMap(p => p.las).filter(k => Areny.oto(k)).sort((a, b) => a.gl - b.gl), zost = mapa.map(p => p.ozd).filter(Boolean), blisko = k => zost.filter(q => abs(q.x - hx(k.c)) < 480 && abs(q.y - hy(k.j)) < 480);
  for (const k of l) { const o = Areny.oto(k).odst, b = blisko(k); k.oz = k.oz.filter(q => { if (q.duzy || q.ozd || q.z === KRZ) return true; /* ozdoba polany zostaje, bo to dla niej robi się miejsce */ if (b.some(p => hypot(p.x - q.x, (p.y - q.y) * 1.35) < (p.w + q.w) / 2 * o * (p.duzy ? .8 : 1))) return false; b.push(q); zost.push(q); return true; }); }
  for (const k of l) { const b = blisko(k), s = []; k.oz = k.oz.filter(q => { if (q.z !== KRZ) return true; if (b.some(p => !p.duzy && hypot(p.x - q.x, (p.y - q.y) * 1.6) < p.w * .34) || s.some(p => hypot(p.x - q.x, (p.y - q.y) * 1.6) < (p.w + q.w) * .45)) return false; s.push(q); return true; }); }
}
function spusc(k, op) { S.kafle.set(klucz(k.c, k.j), k); k.stan = 'spada'; k.t = -(op + k.op); k.obr = los(-.12, .12); }
function poloz(p, op = 0) { for (const k of [...p.kafle, ...p.dalej, ...p.las]) spusc(k, op); p.stan = 'lezy'; }
function poleNa(x, y) { // klucz kafla pod punktem
  let nc = 0, nj = 0, d = 1e9; const c0 = round(x / CW), j = round(y / (HH / 2));
  for (let c = c0 - 1; c <= c0 + 1; c++) for (let q = j - 1; q <= j + 1; q++) if ((c + q) % 2 === 0) { const a = x - hx(c), b = (y - hy(q)) * 1.27, o = a * a + b * b; if (o < d) { d = o; nc = c; nj = q; } }
  return klucz(nc, nj);
}
function stoi(x, y) { const k = S.kafle.get(poleNa(x, y)); return k && !k.mur && !k.brama?.zamk && k.stan === 'lezy' ? k : null; }
const NORM = [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]];
function wolno(x, y, r = 20) { // na kaflu i nie w lesie ani nad stołem
  if (S.glazy.length && S.glazy.some(o => hypot(x - o.x, (y - o.y) * FL) < o.r + r * .6)) return false;
  const k = stoi(x, y); if (!k || k.dol || S.nk && !Nk.wolno(x, y, r)) return false; /* dol: zapadnięty kafel nowej krainy */ const X = x - hx(k.c), Y = (y - hy(k.j)) * 1.27;
  for (let i = 0; i < 6; i++) if (73.6 - X * NORM[i][0] - Y * NORM[i][1] < r * 1.35) { const n = S.kafle.get(klucz(...obok(k.c, k.j, i))); if (!n || n.mur || n.brama?.zamk || n.dol || n.stan !== 'lezy') return false; }
  return true;
}
function doPrzejscia(m, x, y) { // w korytarzu i u jego wejścia: kierunek do tego końca kafla, w którego stronę mniej więcej pcha drążek (i jak daleko przed ścianą zacząć skręcać)
  const k = stoi(m.x, m.y), o = []; if (!k) return null;
  for (let i = 0; i < 6; i++) { const [c, j] = obok(k.c, k.j, i), n = stoi(hx(c), hy(j)); if (n && (k.kor || n.kor)) o.push(NORM[i]); }
  if (!o.length || o.length > 2) return null; const [p, q = [0, 0]] = o, a = p[0] - q[0], b = p[1] - q[1], c = (x * a + y * b) / hypot(a, b), n = c > (o[1] ? .15 : .3) ? p : o[1] && c < -.15 ? q : null; if (!n) return null;
  const X = hx(k.c) + n[0] * 85 - m.x, Y = (hy(k.j) + n[1] * 67 - m.y) / .85, l = hypot(X, Y); return [X / l, Y / l, k.kor ? 300 : 90]; // cel leży tuż za środkiem przejścia, bo wolne jest tam tylko około 22 punktów
}
function krokMaga(m, x, y, v) { // prosto, a gdy przeszkadza ściana: wzdłuż niej, tym wolniej, im bardziej na wprost, i nigdy pod prąd drążka
  const l = hypot(x, y), k0 = atan2(y, x), w = S.idz ? null : doPrzejscia(m, x / l, y / l); let k = k0, s = 1, P;
  if (w) { for (s = 8; s < w[2] && wolno(m.x + x / l * s, m.y + y / l * s * .85); s += 8); s = min(1, s / w[2]); if (s < 1) k = atan2(y / l * s + w[1] * (1 - s), x / l * s + w[0] * (1 - s)); } // im bliżej ściana, tym mocniej do przejścia
  if (s >= 1) { let d = 0; for (let q = 1; q > .03 && d < 1; q /= 2) if (wolno(m.x + x * v * (d + q), m.y + y * v * (d + q) * .85)) d += q; if (d > .05) { m.x += x * v * d; m.y += y * v * d * .85; return; } } // cały krok, a przed samą ścianą tylko do niej
  const t = w ? m.tlum || 1 : 1, ok = k => { const c = cos(k - k0), q = v * l * c * (2 - c) * t; if (c < .1 || w && cos(k) * w[0] + sin(k) * w[1] < 0) return false; P = [m.x + cos(k) * q, m.y + sin(k) * q * .85]; return wolno(...P); };
  if (!ok(k)) { // najmniejszy skręt, przy którym jest wolne, a potem dokładniej, żeby mag szedł równo przy ścianie
    let z = 0, o = .06; for (; o < 3 && !z; o += .06) z = ok(k + o) ? 1 : ok(k - o) ? -1 : 0; if (!z) return;
    let b = o - .06, a = b - .06; for (let i = 0; i < 4; i++) { const q = (a + b) / 2; if (ok(k + z * q)) b = q; else a = q; } ok(k + z * b);
  }
  if (w) { const X = P[0] - m.x, Y = P[1] - m.y; m.tlum = X * m.kx + Y * m.ky < 0 && cos(k0 - m.kd) > .98 ? max(.04, t / 4) : min(1, t * 1.3); m.kx = X; m.ky = Y; m.kd = k0; } // krok tam i z powrotem przy tym samym drążku gaśnie, więc mag nie drży na styku kafli
  m.x = P[0]; m.y = P[1];
}
const srodek = p => p.sr;



/* ---------- początek ---------- */
function nowa(od, pokaz) {
  if (!pokaz) Duo.sianie(1); S = { t: 0, kafle: new Map(), mapa: nowaMapa(od), nr: 0, od, wrogowie: [], zetony: [], kulki: [], kregi: [], monety: [], kurz: [], okruchy: [], kruki: [], rzeczy: [], duszki: [], liscie: [], glazy: [], napisy: [], smugi: [], chmury: [], wiry: [], rzuty: [], kolce: [], fale: [], slupy: [], kaluze: [], sieci: [], zegary: [], cd: [0, 0], cdm: [1, 1], ile: S && !pokaz ? S.ile | 0 : 0, pokaz, koniec: 0 };
  if (pokaz) S.ile = 0;
  const p = S.mapa[0], x = p.we.x, y = pokaz ? p.sr.y + 30 : p.we.y;
  S.mag = fig('mag', x, y, { hp: pokaz ? 6 : pelnia(), max: pokaz ? 6 : pelnia(), r: 27, strzal: .6, nietyk: 0, ratunek: 0, t: -.55 });
  S.szop = fig('szop', x + 52, y + 14, { r: 22, t: -.75, czeka: 1 });
  if (!pokaz) Duo.sianie(2); if (p.ognisko) S.ogn = null; for (const q of S.mapa) drobiazgi(q, krW());
  poloz(p); if (pokaz) p.stan = 'pokaz';
  kam.x = x; kam.y = y - 40; if (!pokaz) Duo.sianie(3); if (PDR && !pokaz) { przygotuj(); if (Nk.jestTu()) Nk.plansza(); } Duo.sianie(0); droga(); if (!pokaz) Duo.nowaMapa();
}
const skala = f => FIG[f.k][3] * (f.zl ? 1.18 : 1) * (f.sk || 1); // silniejszy potwór to ta sama figurka, tylko większa
function fig(k, x, y, o) { return { k, x, y, z: 0, a: 0, t: 0, hp: 1, max: 1, r: FIG[k][2] * FIG[k][3], blysk: 0, tr: 9, ar: 0, waga: 1, ...o }; }
const hpBossa = (h, k) => h && typeof h === 'object' ? h[k] || 1 : h || 1; // w Egzaminie przychodzą też bossowie z innych krain, każdy ma własną liczbę
/* Wejście potwora: najpierw przez ZNAK sekund na ziemi widać czerwony ślad, potem spada, a przez NOWY sekund po wylądowaniu nic go nie trafi i on nikogo nie rusza,
   żeby było widać, że w ogóle przyszedł (autor, 2026-12-29). Spada zawsze daleko od maga (autor, 2026-12-29); gdy mag podejdzie do śladu, ślad przenosi się gdzie indziej. */
const ZNAK = .6, NOWY = .55, DALEKO = 225;
const odMagow = (x, y) => min(...Duo.zywi().map(m => hypot(x - m.x, (y - m.y) * 1.3))); // odległość dla oka: w pionie liczy się mniej niż w walce (FL), bo tuż nad magiem też jest blisko
const nadMagiem = (x, y) => Duo.zywi().some(m => abs(x - m.x) < 66 && y > m.y && y - m.y < 390); // kto ląduje tuż pod magiem, ten po drodze przelatuje mu przed twarzą i wygląda, jakby spadał na niego
const wKadrze = (x, G) => abs(x - (G === S.mag ? kam.x : G.x)) <= min(230, wid.w / 2 - 14); // nikt nie zaczyna poza ekranem
function gdzieSpadnie(p, G, boss, kto) { // na ekranie, daleko od magów i nie na innym potworze; na ciasnej arenie najdalsze z wylosowanych miejsc
  let naj = null; for (let q = 0; q < 200; q++) {
    const [c, h] = p.pola[floor(random() * p.pola.length)], x = hx(c) + los(-38, 38), y = hy(h) + los(-26, 26); if (!wolno(x, y, boss ? 34 : 20) || S.nk && !Nk.laduje(x, y) || q < 150 && (!wKadrze(x, G) || hypot(x - G.x, (y - G.y) * FL) > 430)) continue;
    const o = odMagow(x, y), tlok = nadMagiem(x, y) || S.wrogowie.some(w => w !== kto && !w.pada && hypot(x - w.x, (y - w.y) * FL) < (boss ? 110 : 60)); if (!tlok && o >= DALEKO + (boss ? 35 : 0)) return { x, y, o }; const l = o - (tlok ? 80 : 0); if (!naj || l > naj.l) naj = { x, y, o, l };
  } return naj || { ...srodek(p), o: 0 };
}
function pilnujSladu(w, p0) { // p0: ile było przed tą klatką; gdy ślad się pojawia, i potem, gdy mag do niego podchodzi
  const o = odMagow(w.x, w.y), G = Duo.najblizszy(w), start = p0 < -ZNAK; if (start ? w.t < -ZNAK || o >= DALEKO && !nadMagiem(w.x, w.y) && wKadrze(w.x, G) : o >= 140 + w.r) return; const n = gdzieSpadnie(S.mapa[S.nr], G, w.m.boss, w); if (n.o < min(o + 40, DALEKO)) return;
  if (!start) w.slad0 = { x: w.x, y: w.y, od: S.t, al: silaSladu(w) }; w.x = n.x; w.y = n.y; w.t = min(w.t, -ZNAK); w.prze = (w.prze || 0) + 1;
}
const nieSpadnie = w => { w.pada = 3; w.wydal = 1; Duo.ev('ns', w._i); }; // walka się skończyła, zanim spadł: ślad gaśnie i nikt nie przychodzi
const silaSladu = w => w.t < -ZNAK ? 0 : min(1, (w.t + ZNAK) / .22) * min(1, max(0, (.34 - w.t) / .12));
function wrog(n, x, y, op, zZiemi) { // zZiemi: wstaje z gruzu albo z kości, więc nie spada i nie ma śladu
  if (typeof Bestia !== 'undefined') Bestia.widzi(goly(n)); if (Duo.obcy(n)) return; // u gościa wrogowie przychodzą tylko od gospodarza
  const zl = n[0] === '+' || n[0] === '*', du = n[0] === '!' || n[0] === '*', k = goly(n), b0 = M[k].hp, r1 = (zl ? 1.18 : 1) * (du ? 1.5 : 1), duH = b0 < 70 ? 6 : b0 < 111 ? 4.4 : 3.4, kl = S.mapa[S.nr].klatwa || 0, m0 = du ? { ...M[k], promien: M[k].promien * 1.3 || undefined } : kl ? { ...M[k], krok: M[k].krok * (1 + .12 * kl), czeka: M[k].czeka / (1 + .12 * kl) } : M[k], m = chodz(k, dzwig(k, m0, du), du), hp = m.hp * (zl ? du ? 1.5 : 2 : 1) * (du ? duH : 1) * (1 + .35 * kl) * latwiej() * (PDR && !m.boss ? trud(S.od + S.nr) : PDR && !PDR.egz && !PDR.dal && m.boss ? DLUZEJ : 1) * (PDR && PDR.egz ? m.boss ? hpBossa(S.mapa[S.nr].hpB, k) : 1 : PDR && PDR.kr > 2 && !/kukla/.test(k) ? 1.2 * (m.boss ? hpBossa(S.mapa[S.nr].hpB, k) : 1) : 1); // od cmentarza wszystkie potwory mają o jedną piątą więcej życia // klątwa z kości: więcej życia i szybszy ruch
  S.wrogowie.push(fig(k, x, y, { m, klatwa: kl, img: (IMG[k] || k) + (zl ? '_zloty' : ''), tar: m.tar || 0, zl, du, mnM: PDR && PDR.egz && du ? duH * 1.7 * (zl ? 1.6 : 1) : 0 /* w Egzaminie wielki potwór płaci za całą swoją wielkość */, sk: du ? 1.5 : 1, hp, max: hp, t: -(zZiemi || S.pokaz || /^kukla/.test(k) ? op : max(op, ZNAK)), waga: m.waga, czeka: los(.3, 1), strzal: los(1.2, 2.4), skok: los(1.6, 2.6), zimno: 0, lod: 0, pali: 0, porazenie: 0, wolny: 0, nael: 0 /* bez tych zer spowolnienie z pierścienia maga i z comb liczyło się z NaN i nie działało */, r: FIG[k][2] * FIG[k][3] * r1 })); if ((du && !(PDR && PDR.egz) || m.boss) && POT[k]) { S.napisy = S.napisy.filter(n => n.f !== S.szop); S.napisy.push({ f: S.szop, txt: [tl(POT[k]) + '!'], d: 2.8, t: -.4 - op - max(0, ...S.napisy.filter(n => n.f === S.mag).map(n => n.d - n.t)) /* najpierw niech dokończy mag */ }); } /* nowego potwora zapowiada szop */
  if (zl && PDR && !PDR.zlo && !S.napisy.length && !(PDR.egz && store.get('fig_zloty'))) { PDR.zlo = 1; store.set('fig_zloty', '1'); napis(S.szop, ['Złoty jest silniejszy,', 'ale da więcej monet!'], 3.6); S.napisy[S.napisy.length - 1].t = -.5 - op; } // pierwszy złoty potwór: raz na Podróż, a w Egzaminie tylko temu, kto go jeszcze nie widział
}
const koncowka = p => { // v303 (autor): następna fala wychodzi już przy ostatnim przeciwniku albo gdy reszta ma razem mniej życia niż jeden cały; kto przyszedł sam (wielki nowy potwór) albo jest bossem, ten walczy do końca sam
  if (!p.fala || p.fala >= p.fale.length) return false; const f = p.fale[p.fala - 1]; if (f.length < 2 || [...f, ...p.fale[p.fala]].some(n => M[goly(n)]?.boss)) return false;
  const l = S.wrogowie.filter(w => !w.pada && !w.kukla); return l.length < 2 || l.reduce((a, w) => a + max(0, w.hp), 0) < l.reduce((a, w) => a + w.max, 0) / l.length;
};
function fala(p) {
  if (!p.fala && S.klatwa) { p.klatwa = S.klatwa; S.klatwa = 0; dzw('klatwa'); }
  if (PDR && PDR.egz) Egz.fala(p); const l = p.fale[p.fala++], s = srodek(p), nB = l.filter(n => M[n]?.boss).length; if (PDR && !PDR.kr && !PDR.egz && !PDR.okno && p.nr === 1 && p.fala === 1 && !PDR.por) napis(S.mag, ['Różdżki strzelają same.', 'Ty uciekaj!'], 3.6);
  if (PDR && !PDR.okno && !PDR.egz && !PDR.nk && p.fala === 1 && !PDR.por) { if (PDR.kr === 2 && p.nr === 1) napis(S.mag, ['Uważaj na czerwone pola.', 'Zabierają najwięcej życia.'], 3.6); if (PDR.kr === 3 && p.nr === 2) napis(S.mag, ['Widma widać z bliska', 'albo w świetle.'], 3.6); }
  if (PDR && PDR.egz && PDR.egz.f > 1 && p.fala === 1 && !p.boss && !store.get('fig_pola')) { store.set('fig_pola', '1'); napis(S.mag, ['Uważaj na czerwone pola.', 'Teraz bardziej bolą.'], 3.6); } // od trzeciego biomu Egzaminu; mówi to raz
  if (PDR && PDR.egz && nB && p.fala > 1) { S.mag.nietyk = max(S.mag.nietyk, 1.5); Duo.ev('ni', 1.5); } // chwila oddechu przed następnymi bossami
  l.forEach((n, j) => { // we dwóch: co drugi wróg wychodzi przy drugim magu
    const G = Duo.przy(j) || S.mag, boss = M[n]?.boss, i = j - (nB - 1) / 2; let q = boss ? { x: s.x + i * 135, y: s.y - 90 + abs(i) * 50 } : /^[!*]/.test(n) ? { x: s.x + los(-70, 70), y: s.y + los(-90, 40) } : null;
    if (!q || odMagow(q.x, q.y) < DALEKO || nadMagiem(q.x, q.y) || !boss && (!wolno(q.x, q.y) || S.nk && !Nk.laduje(q.x, q.y))) q = gdzieSpadnie(p, G, boss); wrog(n, q.x, q.y, ZNAK + j * .13); // boss i wielki potwór wolą środek areny
  });
}

/* ---------- walka ---------- */
function bujnij(f, a) { f.tr = 0; f.ar = a / f.waga ** .5; }
function kurz(x, y, k) { if (S.kurz.length < 40) S.kurz.push({ x, y, k, t: 0 }); }
const zywy = w => !w.pada && w.t > .34 && !w.ukr && !(w.nowy > 0); // nowy: dopiero co wylądował
const stopien = w => { const h = w.hp / w.max; return h <= 1 / 3 ? 2 : h <= 2 / 3 ? 1 : 0; };
function peka(w) { // figurka przechodzi w bardziej popękany model
  const n = stopien(w); if (n <= (w.st || 0)) return; w.st = n; dzw('pek', min(1.6, w.waga ** .5)); // bez okruchów: same pęknięcia pokazują, ile zostało życia
}
const KOL = { slime: '#5d7a22', grzyb: '#a86a1e', sowa: '#8a5a30', golem: '#77717a', golemik: '#77717a', ropucha: '#5c5f3a', krolowa: '#5d7a22',
  slimak: '#a8753c', komar: '#7d8a86', utopiec: '#5a5f38', krolzab: '#7a8a34', pajak: '#5f7f99', nietoperz: '#6f7590', troll: '#6f8798', kroltroli: '#7fa0b4', szkielet: '#d9cdb0', widmo: '#8fb0ae', nagrobek: '#8a8a86', wampir: '#3b4470', gargulec: '#8f938c', astrolab: '#c79a4a', zbroja: '#8e95a3', kolos: '#a19c94' };
/* odłamki: osiem malowanych kawałków; szare dostają kolor tego, co pękło, a kawałki podstawek zostają swoje */
const OD = {};
function odlamek(k) {
  const n = k.n ??= k.pod && random() < .35 ? 4 + floor(random() * 4) : floor(random() * 4), id = n > 3 ? n : n + k.kol; if (OD[id]) return OD[id]; const i = I['od' + n]; if (n > 3) return OD[id] = i;
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = i.width; c.height = i.height; q.drawImage(i, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = k.kol; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .38; q.fillRect(0, 0, c.width, c.height); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(i, 0, 0); return OD[id] = c;
}
/* Śmierć potwora: figurka złocieje, maleje w miejscu i zostaje po niej moneta. Nic się nie obraca i nic nie lata, żeby w walce był spokój. */
const FIN = 1.2, FIN_B = .6; // ostatni boss na arenie (w.fin) ginie dłużej: złoto zalewa go od stóp po głowę, a w chwili FIN_B wybucha monetami
const czasZamiany = w => w.dzieli ? DZIEL : w.fin ? FIN : w.m.boss ? .65 : .5, malej = w => { const o = w.fin ? FIN_B : .3, q = max(0, (min(1, w.pada / czasZamiany(w)) - o) / (1 - o)); return q * q * (3 - 2 * q); };
function ozlocona(i) { // złoty odlew figurki: zmienia się sam kolor, cienie i pęknięcia zostają, więc dalej wygląda na bryłę
  const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); k.globalCompositeOperation = 'color'; k.fillStyle = '#e8a01c'; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'soft-light'; k.fillStyle = '#ffd873'; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'destination-in'; k.drawImage(i, 0, 0); return c;
}
function zamien(w) { // monety wypadają dopiero, gdy figurka zniknie
  w.st = 2; w.a = 0; w.zam = []; if (w.k === 'golem') { w.dzieli = 1; dzw('rozpad', 1.2); return; } /* nie ginie, tylko pęka na dwa: jego monety mają w sobie małe golemy */ const mon0 = w.m.mon * (w.mnM || (w.zl || w.du ? 3 : 1)) * (S.mapa[S.nr]?.monM ?? 1), mon = floor(mon0) + (random() < mon0 % 1), /* w egzaminie arena daje podobnie dużo bez względu na to, ilu jest wrogów */ st = mon < 7 ? 1 : 3; for (let q = mon; q > 0; q -= st) w.zam.push(min(st, q)); if (nowaKasa()) { let b = S.bylo[kluczM(S.mapa[S.nr])]; while (b > 0 && w.zam.length) { const q = min(b, w.zam[0]); b -= q; w.zam[0] -= q; if (!w.zam[0]) w.zam.shift(); } S.bylo[kluczM(S.mapa[S.nr])] = b; } /* silniejszy potwór to więcej monet na ziemi; dopiero duże wypłaty lecą w stosikach po trzy */ dzw(w.fin ? 'bossPada' : 'rozpad', .7 * min(1.5, w.waga ** .5)); if (w.m.boss) trzes = max(trzes, w.fin ? 9 : 5);
}
const nowaKasa = () => { if (!PDR || PDR.egz || PDR.nk || PDR.dal || PDR.okno) return 0; const k = kluczM(S.mapa[S.nr]); (S.bylo ||= {})[k] ??= (PDR.zeb || {})[k] || 0; return 1; }; // w Przygodzie arena daje swoje monety tylko raz: gdy gra się ją jeszcze raz po porażce, pierwsi pokonani nie dają tylu, ile gracz już tam zebrał (PDR.zeb)
const zebrane = (q, n = q.ile) => { if (q.zeb && PDR) (PDR.zeb ||= {})[q.zeb] = (PDR.zeb[q.zeb] || 0) + n; };
function wybuchB(w) { // boss pęka: rozbłysk, złote iskry i deszcz monet, które po chwili same lecą do maga
  const p = S.mapa[S.nr]; dzw('bossZloto'); trzes = max(trzes, 7); S.kregi.push({ x: w.x, y: w.y - 20, r: 190, t: 0, typ: 'blysk', d: .55 }); if (p) p.przerwa = max(p.przerwa || 0, 1.9);
  for (let i = 0; i < 30; i++) { const a = i * PI / 15, v = los(60, 190); S.okruchy.push({ x: w.x, y: w.y, z: los(20, 70), vx: cos(a) * v, vy: sin(a) * v * .5, vz: los(90, 260), o: 0, vo: los(-6, 6), r: los(2.5, 5), kol: ['#ffd36a', '#fff2b0', '#e8a01c'][i % 3], t: 0 }); }
  w.zam.forEach((ile, i) => { const a = i * 2.4 + los(-.3, .3), v = los(50, 165); S.monety.push({ ile, lec: 1, zeb: nowaKasa() ? kluczM(p) : 0, x: w.x, y: w.y, vx: cos(a) * v, vy: sin(a) * v * .55, z: 40, vz: los(210, 370), t: 0 }); });
}
/* Golem pęka na dwa małe (autor, 2027-01-01: „niech golem nie daje złota, jak się rozbija na 2 małe, niech będzie animacja, jak się robi na 2”): drży, w poprzek idzie szczelina, połówki rozchodzą się na boki, maleją i każda zamienia się w małego golema. */
const DZIEL = .75, DZ_P = .24, DZ_X = 30, SZCZ = [[0, -20], [14, 48], [-12, 92], [12, 134], [-9, 178], [8, 222], [0, 310]]; // DZ_P: kiedy pęka; DZ_X: jak daleko od środka stają połówki; SZCZ: szczelina [w bok od środka, wysokość] na obrazku
function krokPodzialu(w) { if (w.wydal || w.pada < DZ_P) return; w.wydal = 1; kurz(w.x, w.y, 2); trzes = max(trzes, 4); dzw('pek', 1); for (let i = 0; i < 14; i++) S.okruchy.push({ x: w.x + los(-5, 5), y: w.y, z: los(8, 62), vx: los(-85, 85), vy: los(-22, 30), vz: los(40, 170), o: 0, vo: los(-6, 6), r: los(2, 4.6), kol: ['#8d8790', '#6c6670', '#aaa3aa'][i % 3], t: 0 }); }
function rysPodzial(w) {
  const t = w.pada; if (t >= DZIEL) return; const [bx, by] = FIG.golem, i = V[(w.img || w.k) + '_p2'].n, k0 = skala(w), km = FIG.golemik[3], u = max(0, min(1, (t - DZ_P) / (DZIEL - DZ_P))), e = 1 - (1 - u) ** 3, k = k0 + (km * 1.12 - k0) * u * u * (3 - 2 * u), z = w.z * max(0, 1 - t / .2), zm = max(0, min(1, (u - .5) / .42)), maly = V.golem;
  const dr = t < DZ_P ? (floor(t * 32) % 2 ? 1 : -1) * 3 * (t / DZ_P) : 0;
  for (const q of [-1, 1]) { g.save(); g.translate(w.x + dr + q * DZ_X * e, w.y - z - sin(min(1, u) * PI) * 7);
    if (zm < 1) { g.save(); g.rotate(q * .13 * sin(u * PI)); g.scale(k, k); g.translate(-bx, -by); g.globalAlpha = zm > .6 ? (1 - zm) / .4 : 1; g.beginPath(); SZCZ.forEach(([a, b], n) => g.lineTo(bx + a, b)); g.lineTo(q < 0 ? -40 : i.width + 40, 310); g.lineTo(q < 0 ? -40 : i.width + 40, -20); g.closePath(); g.clip(); g.drawImage(i, 0, 0);
      g.globalCompositeOperation = 'source-atop'; g.restore(); }
    if (zm > 0 && maly) { const s = km; g.globalAlpha = min(1, zm * 1.7); g.drawImage(maly.n, -bx * s, -by * s, maly.n.width * s, maly.n.height * s); } g.restore(); }
  if (t > .06 && t < DZ_P + .05) { const il = min(1, (t - .06) / (DZ_P - .08)), n = SZCZ.slice(0, 2 + floor(il * (SZCZ.length - 2))); g.save(); g.translate(w.x + dr, w.y - z); g.scale(k0, k0); g.translate(0, -by); g.beginPath(); for (const [a, b] of n) g.lineTo(a, max(10, min(262, b))); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#17121c'; g.stroke(); g.restore(); } g.globalAlpha = 1;
}
function krokZamiany(w) { if (w.dzieli) return krokPodzialu(w); if (w.wydal || w.pada < czasZamiany(w) * (w.fin ? FIN_B : 1)) return; w.wydal = 1; if (w.fin) return wybuchB(w); w.zam.forEach((ile, i) => S.monety.push({ ile, zeb: nowaKasa() ? kluczM(S.mapa[S.nr]) : 0, x: w.x, y: w.y, vx: i ? los(-85, 85) : 0, vy: i ? los(-40, 40) : 0, z: 0, vz: i ? los(90, 170) : 60, t: 0 })); }
function rysFinal(w) { // złoto podnosi się od podstawki do czubka, figurka drży coraz mocniej, a po wybuchu maleje i znika
  const p = w.pada / FIN; if (p >= 1) return; const [bx, by] = FIG[w.k], n = V[(w.img || w.k) + '_p2'], i = n.n, zl = n.g ??= ozlocona(i), k = skala(w) * (1 - .8 * malej(w)), u = min(1, p / (FIN_B * .85)), dr = p < FIN_B ? (floor(w.pada * 30) % 2 ? 1 : -1) * 3.2 * u : 0, x = w.x + dr - bx * k, y = w.y - w.z * (1 - min(1, p / .3)) - by * k, W_ = i.width * k, H_ = i.height * k, al = 1 - max(0, (p - .82) / .18), g0 = i.height * (1 - u);
  blaskP(w.x, w.y - H_ * .4, H_ * (.55 + .5 * u), '#ffcf5a', .75 * u * al, .9); g.globalAlpha = al; if (u < 1) g.drawImage(i, x, y, W_, H_); if (u > .01) g.drawImage(zl, 0, g0, i.width, i.height - g0, x, y + g0 * k, W_, H_ - g0 * k);
  g.globalCompositeOperation = 'lighter'; if (u < 1) { const s = min(i.height - g0, i.height * .07); if (s > 1) { g.globalAlpha = .85; g.drawImage(zl, 0, g0, i.width, s, x, y + g0 * k, W_, s * k); } } else { g.globalAlpha = al * .55 * (p < FIN_B ? 1 : 1 - (p - FIN_B) / (1 - FIN_B)); g.drawImage(zl, x, y, W_, H_); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function rysZamiane(w) {
  if (w.dzieli && V[(w.img || w.k) + '_p2']) return rysPodzial(w); if (!V[(w.img || w.k) + '_p2']) return; /* obrazek jeszcze się nie rozpakował: figurka po prostu znika */ if (w.fin) return rysFinal(w); const p = w.pada / czasZamiany(w); if (p >= 1) return; const [bx, by] = FIG[w.k], n = V[(w.img || w.k) + '_p2'], q = malej(w), k = skala(w) * (1 - .72 * q), y = w.y - w.z * (1 - min(1, p / .3)), al = 1 - max(0, (p - .75) / .25), i = n.n, zl = n.g ??= ozlocona(i);
  for (const [o, a] of [[i, al], [zl, al * min(1, p / .3)]]) { g.globalAlpha = a; g.drawImage(o, w.x - bx * k, y - by * k, i.width * k, i.height * k); }
  if (p > .7 && w.zam.length) { const s = 1.15 - .15 * p; g.globalAlpha = min(1, (p - .7) / .2); g.drawImage(I['moneta' + w.zam[0]], w.x - 14 * s, w.y - 28 * s, 28 * s, 33.3 * s); } g.globalAlpha = 1;
}
function traf(w, ile, kier = 1) {
  if (w.pada || w.nowy > 0) return; if (S.nk) ile = Nk.trafiony(w, ile, kier); { const bylo = w.hp, d = PDR ? oslona(w, ile * mnoznik(w)) : ile; w.hp -= d; if (bylo > 0) Liczby.dodaj(w, d); } if (!(w.blCd > S.t)) { w.blysk = .06; w.blCd = S.t + (PDR ? .34 : .15); } /* krótko i nie za często, żeby figurka nie znikała pod bielą */ bujnij(w, -kier * 15); peka(w); w.tkn = 1;
  if (w.hp <= 0) zabij(w, kier);
}
function zabij(w, kier) {
  if (PDR && w.m.boss) { Nowi.padl(); if (!S.wrogowie.some(o => o !== w && o.m.boss && !o.pada)) { w.fin = 1; S.finB = 1; S.wolno = .5; } } Duo.zgon(w, kier); w.pada = .001; w.pk = kier; w.skacze = null; w.cel = null; w.ukr = 0; w.banka = 0; w.wyn = w.niewid = 1; zamien(w); if (PDR) poSmierci(w, kier); if (S.nk) Nk.zabity(w, kier); if (w.k === 'golem' && !Duo.gosc) for (const q of [-1, 1]) { wrog('golemik', w.x, w.y, DZIEL, 1); const g = S.wrogowie[S.wrogowie.length - 1]; g.zGruzu = q; g.m = { ...g.m, mon: g.m.mon + w.m.mon * (w.mnM || (w.zl || w.du ? 3 : 1)) / 2 }; if (wolno(w.x + q * DZ_X, w.y)) g.x += q * DZ_X; }
}
function zamroz(w, t) { w.lod = max(w.lod, w.m.boss ? t * .35 : t); w.zimno = 0; if (w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = 0; } }
const CZUB = [[33.6, 43], [-56.8, 53.4], [60.1, 51.4]]; // gdzie względem podstawki jest kryształ każdej z trzech różdżek
/* Ulepszenia. W Podróży ulepsza się miejsca (tablica.js): każdy poziom różdżki daje czary +25% i kolejny stopień z U dla runy, która w niej siedzi. W szybkiej walce stopnie z U należą do run: ulep[runa] = [stopień]. o = obrazek u_<runa><o>. */
let ulep = {};
const U = { // każdy stopień wzmacnia to, co różdżka już robi, nigdy nie dokłada nowego efektu
  ogien:    [{ nazwa: 'Większy wybuch', opis: 'wybuch szerszy o 35%', o: 0 }, { nazwa: 'Ogromny wybuch', opis: 'wybuch szerszy o 70%', o: 0 }],
  zimno:    [{ nazwa: 'Trzy sople', opis: '3 sople zamiast 2', o: 0 }, { nazwa: 'Cztery sople', opis: '4 sople zamiast 2', o: 0 }],
  piorun:   [{ nazwa: 'Dłuższy łańcuch', opis: 'razi 4 wrogów zamiast 3', o: 0 }, { nazwa: 'Wielki łańcuch', opis: 'razi 5 wrogów zamiast 3', o: 0 }],
  natura:   [{ nazwa: 'Większy duszek', opis: 'duszek bije o 40% mocniej', o: 1 }, { nazwa: 'Ogromny duszek', opis: 'duszek bije o 80% mocniej', o: 1 }],
  woda:     [{ nazwa: 'Większa bańka', opis: 'pęka o 40% mocniej', o: 1 }, { nazwa: 'Ogromna bańka', opis: 'pęka o 80% mocniej', o: 1 }],
  trucizna: [{ nazwa: 'Większa chmura', opis: 'chmura szersza o 30%', o: 0 }, { nazwa: 'Ogromna chmura', opis: 'chmura szersza o 60%', o: 0 }],
  swiatlo:  [{ nazwa: 'Szerszy promień', opis: 'promień szerszy o połowę', o: 0 }, { nazwa: 'Ogromny promień', opis: 'promień 2 razy szerszy', o: 0 }],
  smierc:   [{ nazwa: 'Grubsza nić', opis: 'rani o 20% mocniej', o: 1 }, { nazwa: 'Ogromna nić', opis: 'rani o 40% mocniej', o: 1 }],
  kamien:   [{ nazwa: 'Większy głaz', opis: 'przebija 5 wrogów zamiast 4', o: 0 }, { nazwa: 'Ogromny głaz', opis: 'przebija 6 wrogów zamiast 4', o: 0 }],
  wiatr:    [{ nazwa: 'Większy wir', opis: 'wir szerszy o 25%', o: 0 }, { nazwa: 'Ogromny wir', opis: 'wir szerszy o połowę', o: 0 }]
};
const stU = (k, i) => ulep[k] ? ulep[k][i] : 0, wielkosc = (k, i) => ['', 2, 3][PDR ? poz('r' + i) : stU(k, 0)]; // z siłą zmienia się model żywiołu na czubku, a rozmiar zostaje (robocze/grafiki/rozdzki.py)
const CENAU = [25, 35, 45, 50, 60], cenaU = () => PDR ? CENAU[min(4, PDR.kr)] : 20 + 10 * Object.keys(W).reduce((a, k) => a + stU(k, 0), 0); // w jednej krainie cena się nie zmienia
const SLABSZE = ['ogien', 'piorun', 'swiatlo', 'wiatr']; // ich ulepszenia prawie nic nie dają na jednego wroga, więc na wyższych poziomach dostają trochę siły
let podglad = null; // { l: siła miejsca }: liczby do opisu (ile.js), bez krytyka i bez tego, co mag robi w tej chwili
function moc(k, nr = 0) { // różdżka nr z kryształem k razem z ulepszeniami, przedmiotami i kapeluszem
  const b = { ...W[k], k, nr, zas: 1, dod: [], re: reR(nr) }, a = podglad ? podglad.l : PDR ? poz('r' + nr) : stU(k, 0) + stU(k, 1);
  // różdżka to tylko rodzaj pocisku; podpalanie, mróz, leczenie, odpychanie i pryskanie dają wyłącznie runy obok (OBOK)
  if (k === 'ogien') b.wybuch *= 1 + .35 * a;
  if (k === 'zimno') { b.ileS += min(2, a); b.sila *= [1, .8, .65][min(2, a)]; }
  if (k === 'piorun') b.skoki += a;
  if (k === 'natura') { const q = PDR && PDR.kosci && a > 1; b.sila *= q ? 1 : 1 + .4 * a; b.skD = q ? 1.14 : 1 + .14 * a; /* na najwyższym poziomie duszki są dwa, za to każdy bije zwyczajnie */ b.ile += floor(rz('skok') / 2); }
  if (k === 'woda') b.pryska *= 1 + .4 * a;
  if (k === 'trucizna') b.chmura *= 1 + .3 * a;
  if (k === 'swiatlo') b.szer *= 1 + .5 * a;
  if (k === 'smierc') { b.sila *= 1 + .2 * a; b.gruba = a; b.ileW += rz('skok'); }
  if (k === 'kamien') b.przebija += a;
  if (k === 'wiatr') { b.wir *= 1 + .25 * a; b.ciag *= 1 + .2 * a; }
  if (PDR && PDR.kosci && a > 1) { if (k === 'natura') b.ile++; if (k === 'woda') b.ileB++; if (k === 'smierc') b.ileW++; } if (PDR && PDR.kosci && a && k === 'kamien') b.kamyki = min(2, a); // legendarne miejsce: różdżka strzela czymś więcej (LEG w stol.js)
  if (PDR && !b.re) b.dod = obokR(nr); /* różdżka z reakcją robi tylko ją, bez efektów pojedynczych run */ b.poz = a; if (PDR && !b.re) { b.dodU = {}; for (const n of sasiedzi(nr)) if (n < PDR.ob && PDR.m[n]) { const q = PDR.m[n], c = licz(b.dod, q); b.dodU[q] = (b.dodU[q] || 0) + (1 + .4 * poz('m' + n)) / c; } }
  let f = (1 + (rz('sila') + (PDR && !podglad ? warunki() : 0)) / 100) * (1 + .25 * a) * (b.rytm = b.duszek || b.wiazka ? 1 : rytm()); if (PDR) {
    const K = kap(); f *= (K.sila || 1) * (1 + .45 * KR()) * mocE(nr, k); /* zwykłe czary rosną z krainą tak jak reakcje, więc układ bez reakcji też wystarcza */ b.zas = (K.zasieg || 1) * (1 + rz('zasieg') / 100); if (czysta()) f *= 1.5; if (!podglad && random() < (K.kryt || 0) + rz('kryt') / 100) f *= 3;
  }
  if (PDR && SLABSZE.includes(k)) f *= [1, 1.15, 1.35][min(2, a)]; b.sila *= f; for (const q of ['pryska', 'jad', 'bum']) if (b[q]) b[q] *= f; return b;
}
/* przedmioty ze sklepu */
let przedmioty = [];
/* Różdżki mówią po kolei. Im więcej ich ma mag, tym rzadziej strzela każda z nich, za to tyle samo razy mocniej: na planszy jest mniej pocisków naraz, a siła się nie zmienia. */
const rytm = () => PDR ? [1, 1, 1.5, 2][rozdzki().filter(Boolean).length] : 1;
const tempoR = k => W[k].co * (1 - min(60, rz('tempo')) / 100) * (PDR ? (kap().tempo || 1) * (czysta() ? .87 : 1) : 1);
const skrotT = () => 1 - min(60, max(0, rz('tempo'))) / 100; // o tyle samo, co różdżki, skraca się ich wspólna przerwa (S.kolej); inaczej trzy szybkie różdżki czekają na siebie i klejnoty nic nie dają
const ma = k => przedmioty.includes(k), pelnia = () => PDR && PDR.egz ? Egz.pelnia() : max(2, (PDR ? ZYC : 6) + rz('zycie') + (PDR && kap().hp || 0)), czasTarczy = () => ma('klepsydra') ? 5.5 : 9;
const T = {
  kaczka:    { nazwa: 'Kaczka',      plus: 'czar przeskakuje na drugiego wroga', cena: 26 },
  kula:      { nazwa: 'Mętna kula',  plus: 'czary +25%', minus: 'życie −1', cena: 28 },
  papryczka: { nazwa: 'Papryczka',   plus: 'czary 20% szybsze', cena: 30 },
  buty:      { nazwa: 'Stare buty',  plus: 'szybszy krok', cena: 18 },
  klepsydra: { nazwa: 'Klepsydra',   get plus() { return PDR ? 'przyciski wracają 30% szybciej' : 'tarcza wraca szybciej'; }, cena: 20 },
  bursztyn:  { nazwa: 'Bursztyn',    plus: 'życie +2', cena: 24 },
  // te znajduje się tylko w Podróży
  pioro:     { nazwa: 'Pióro sowy',  plus: 'zasięg +20%', pdr: 1 },
  ksiega:    { nazwa: 'Mądra księga', plus: 'reakcje sięgają dalej', pdr: 1 },
  armata:    { nazwa: 'Fajerwerki', plus: 'pokonani wybuchają', pdr: 1 },
  czosnek:   { nazwa: 'Czosnek',     plus: 'czasem cios nie boli', pdr: 1 },
  lustro:    { nazwa: 'Pęknięte lustro', plus: 'zatrzymuje co drugą kulę', pdr: 1 },
  ksiezyc:   { nazwa: 'Kamień księżyca', plus: 'mocniejsze reakcje', pdr: 1 }
};
for (const k in RZECZY) T[k] = Object.defineProperty(T[k] || { pdr: 1 }, 'nazwa', { value: RZECZY[k][0], enumerable: true, configurable: true, writable: true });
const poswiata = (x, y, R, kol, al = 1) => { const c = g.createRadialGradient(x, y, 0, x, y, R); c.addColorStop(0, '#fffbe8'); c.addColorStop(.25, kol + 'cc'); c.addColorStop(1, kol + '00'); g.save(); g.globalAlpha = al; g.fillStyle = c; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.restore(); };
const rozblyskR = (n, kol) => { S.mag.rozbl = { n, kol, od: S.t }; }; // miękki błysk na czubku różdżki, bez okruchów
function iskry(n) { const m = S.mag, k = rozdzki()[n]; if (!k) return; bujnij(m, 6); dzw(k); rozblyskR(n, W[k].kol); }
const k0 = b => b.k === 'piorun';
function strzel(roz, nr, drugi) { // drugi: kaczka powtarza czar na drugim wrogu
  if (bezCzaru()) return false; const R = PDR && reR(nr); if (R) return rzutR(R, nr); // combo zastępuje zwykły strzał
  const m = S.mag, b = moc(roz, nr); let cel = drugi || celStrzalu(m.x, m.y, (b.promien || (b.wiazka ? ZAS_NICI : 330)) * b.zas, b);
  if (!cel) return false; if (b.duszek) { if (przywolaj(b, nr)) return true; b.sila *= .35 * rytm(); } // natura: gdy duszek już walczy, różdżka sama strzela słabym cierniem
  if (roz === 'swiatlo' && !drugi && !cel.ciern) { const l = m.sw ??= {}, q = l[nr]; if (q && q.w !== cel && zywy(q.w) && S.wrogowie.includes(q.w) && !q.w.kukla && odl(q.w, m) < b.promien * b.zas) cel = q.w; const n = q && q.w === cel ? min(4, q.n + 1) : 0; l[nr] = { w: cel, n }; b.sila *= 1 + .25 * n; b.szer *= 1 + .14 * n; } // światło trzyma się jednego celu i z każdym strzałem bije mocniej, najwyżej dwa razy
  const k = sign(cel.x - m.x) || 1, x = m.x + CZUB[nr][0], y = m.y; if (b.wiazka) { if (!(m.ts < .55)) { m.ts = 0; m.ks = k; } return wiazka(b, nr, cel); /* jej dźwięk gra bez przerwy: Dzwieki.promien */ } m.ts = 0; m.ks = k; dzw(b.duszek ? 'ciern' : roz); if (k0(b)) return lancuch(b, nr, cel); if (b.promien) return promienS({ ...b, promien: b.promien * b.zas }, nr, cel);
  const ile = b.ileS || 1, cele = ile > 1 && !cel.ciern ? [cel, ...S.wrogowie.filter(o => o !== cel && zywy(o) && !o.kukla === !cel.kukla && odl(o, m) < 330 * b.zas).sort((p, q) => odl(p, m) - odl(q, m))].slice(0, ile) : [cel]; // kilka pocisków naraz: każdy leci do innego wroga, a gdy ich brakuje, wracają do pierwszych
  for (let i = 0; i < ile; i++) { const c = cele[i % cele.length]; S.zetony.push({ b, x, y, z: CZUB[nr][1], cel: c, v: b.v, kat: atan2(c.y - y, c.x - x) + (i - (ile - 1) / 2) * .42, byl: [], skoki: b.skoki || 0, przebija: b.przebija || 1, sila: b.sila, t: 0 }); } return true;
}
const podpal = (o, t, zar) => { o.zar = o.pali > 0 ? max(o.zar || 0, zar) : zar; if (!(o.pali > 0)) o.palT = .1; o.pali = max(o.pali || 0, t); }; // słabszy ogień nie gasi mocniejszego
const naCel = w => min(2.4, max(1, w.r / 27)); // ile razy cel jest większy od zwykłego potwora; tyle razy większy jest wybuch na nim
function zetonTrafil(z, w) {
  const b = z.b, k = sign(cos(z.kat)) || 1; z.byl.push(w); traf(Zr(w, b.k), z.sila * (b.sopel && w.lod > 0 ? b.sopel : 1), k); if (PDR) znak(w, b.k); dodatki(w, b);
  if (b.wybuch) { if (!b.re) { dzw('wybuch'); const q = naCel(w); S.kregi.push(PDR ? { x: w.x, y: w.y, r: b.wybuch * .74 * q, t: 0, typ: 'ogien', re: q < 1.25 } : { x: w.x, y: w.y, r: b.wybuch * max(1, q * .8), t: 0, typ: 'ogien' }); } /* przy dużym celu płomienie są też przed figurką, bo za nią by zniknęły */ for (const o of S.wrogowie) if (zywy(o) && odl(o, w) < b.wybuch + o.r * .5 + max(0, w.r - 27)) { if (b.pali && !b.re) podpal(o, b.pali, b.zar); if (o !== w) { traf(Zr(o, b.k), z.sila * .55, sign(o.x - w.x) || 1); if (PDR) { znak(o, b.k); dodatki(o, b); } } } }
  if (PDR) { czystaMagia(w, b); if (trafZywiol(z, w)) { z.odbity = 9; return; } }
  if (b.mroz) { w.zimno++; w.wolny = 1.8; if (w.zimno >= b.prog) zamroz(w, b.mroz); }
  if (b.skoki) {
    w.porazenie = .14; let n = null, d = 135;
    if (z.skoki > 0) for (const o of S.wrogowie) if (zywy(o) && !z.byl.includes(o)) { const q = odl(o, w); if (q < d) { d = q; n = o; } }
    if (n) { z.skoki--; z.sila *= .8; z.cel = n; z.kat = atan2(n.y - z.y, n.x - z.x); return; }
  } else if (--z.przebija > 0) { z.cel = null; return; }
  if ((z.kaczka || 0) < rz('skok') && z.b.k !== 'szop' && z.b.nr !== 9) { let n = null, d = 150; for (const o of S.wrogowie) if (zywy(o) && !z.byl.includes(o)) { const q = odl(o, w); if (q < d) { d = q; n = o; } } if (n) { z.kaczka = (z.kaczka || 0) + 1; z.byl.includes(w) || z.byl.push(w); z.cel = n; z.sila *= .6; z.przebija = 1; z.t = .3; z.kat = atan2(n.y - z.y, n.x - z.x); return; } }
  z.odbity = .001; // po trafieniu pocisk od razu gaśnie, nic nie spada na ziemię
}
function kulka(w, kat, v = 135) { if (PDR) v = v * tempoW(w) * (1 + egz('kulV') / 100) + KUL_PLUS; S.kulki.push({ kto: w, x: w.x, y: w.y, z: 30, vx: cos(kat) * v, vy: sin(kat) * v / 1.25, t: PDR && w.m.gub && (w.nrKuli = (w.nrKuli || 0) + 1) % w.m.gub === 0 ? 99 : 0, img: w.m.poc || 'po_' + (POC[w.k] || 'skala') }); }
/* Zasada autora (2026-12-31): „gracz powinien przetrwać max 2 ciosy od bossa 3 powinien zabić. Wyjątkiem mogą być strzały niech będzie 1 więcej pocisk. , od dużych potworów od ataków które mają indykatory tak samo. Od tych mniejszy co potworów 6 ciosów”.
   Mag ma 12 żyć (ZYC), więc: boss i czerwone pole dużego potwora 4, ich pocisk, dotyk dużego i czerwone pole krainy 3, mały potwór i cała reszta 2. */
const silaCiosu = (kula, duzy) => { const b = S.bije, boss = b && b.m && b.m.boss; return boss ? kula ? 3 : 4 : b && b.du ? duzy ? 4 : 3 : duzy && !(b && b.m) ? 3 : 2; };
function boli(kier, kula, duzy) { // duzy: zapowiedziany czerwonym polem cios
  if (PDR && (PDR.okno || Zdobycz.trwa())) return; /* test okna ulepszeń; po wygranej arenie leżą już kości */
  const m = S.mag; if (m.nietyk > 0 || m.nkSkok /* leci w powietrzu */ || m.pada || S.pokaz || (S.stopDo > S.t || Moce.poDisco() || Duo.stoi() || Duo.disco()) && !kula && !(S.bije && S.bije.k === 'drzewo')) return; if (PDR && !kula) kolceRz(S.bije); if (PDR && magChroniony(kula)) return; const ile = !PDR ? 1 : PDR.egz ? Egz.cios(silaCiosu(kula, duzy)) : silaCiosu(kula, duzy); m.hp = max(0, m.hp - ile); Logi.cios(ile, kula, duzy); m.nietyk = max(1.1, rz('niet')); m.blysk = .12; if (PDR) for (const w of S.wrogowie) if (w.pije && !w.pada && S.bije === w) { w.hp = min(w.max, w.hp + w.max * w.pije); iskierki(w, ['#d8323a', '#8e1420'], 12); } /* Hrabia leczy się krwią maga, ale tylko gdy sam go trafi */ bujnij(m, -kier * 16); trzes = PDR ? 2.5 * ile : 5; dzw('bol');
  if (m.hp <= 0 && PDR && ratujeRz()) { zapisz(); return zycie(); }
  if (m.hp <= 0) { S.zab = S.bije && S.bije.k; m.pada = .001; m.pk = kier; if (Duo.kladzie()) return; /* we dwóch mag leży i czeka na drugiego */ S.koniec = .001; S.napisy = []; /* dymek szopa nie zasłania leżącego maga */ $('ratunek').hidden = true; if (PDR && !S.wygrana) PDR.egz ? Egz.smierc() : Dalej.smierc(); } else if (PDR && PDR.egz) zapisz(); // odświeżenie strony nie oddaje życia, tak samo jak wyjście do menu
}
function ratunek() {
  const m = S && S.mag; if (PDR || tryb !== 'gra' || !m || m.pada || m.ratunek > 0 || pauza) return; m.ratunek = czasTarczy(); m.nietyk = max(m.nietyk, 1.2); dzw('ratunek'); trzes = 3;
  S.kregi.push({ x: m.x, y: m.y, r: 130, t: 0, typ: 'lod' });
  for (const w of S.wrogowie) if (zywy(w) && odl(w, m) < 150) { const k = atan2(w.y - m.y, w.x - m.x), q = w.m.boss ? 20 : 58; for (let j = q; j > 0; j -= 8) if (wolno(w.x + cos(k) * j, w.y + sin(k) * j * .7)) { w.x += cos(k) * j; w.y += sin(k) * j * .7; break; } zamroz(w, 1.8); traf(w, 6, sign(cos(k)) || 1); }
  S.kulki = S.kulki.filter(q => odl(q, m) > 160); const b = $('ratunek'); b.classList.add('wcisk'); setTimeout(() => b.classList.remove('wcisk'), 140);
}
const zegarSkoku = (w, c) => w.cel ? c - w.cel.t : w.skacze?.duzy ? c + w.skacze.t : 99; // czerwone pole idzie w tempie skoku: gdy potwór zwolni albo stanie, ono też czeka
function skocz(w, x, y, d, h, duzy) { w.skacze = { x0: w.x, y0: w.y, x, y, t: 0, d, h, duzy }; }
/* każdy gatunek rusza się inaczej: skok, sunięcie, zawis w powietrzu, kołysanie z nogi na nogę */
function ruchFigurki(w, s, f, e) {
  const k = sign(s.x - s.x0) || 1, r = s.duzy ? 'skok' : w.ruch || w.m.ruch; let q = e; w.a = 0;
  if (r === 'zryw') { q = 1 - (1 - f) ** 2.6; w.z = 0; w.a = 13 * k * (1 - f) ** .7 * min(1, f * 9); if (f < .7 && S.t - (w.pyl || 0) > .06) { w.pyl = S.t; kurz(w.x - k * 12, w.y, .35); } }
  else if (r === 'zawis') { const u = min(1, f / .2), o = max(0, (f - .86) / .14); q = min(1, max(0, (f - .12) / .74)); q = q * q * (3 - 2 * q); w.z = s.h * u * (2 - u) * (1 - o * o) + 4 * sin(f * 14) * u * (1 - o); w.a = 7 * k * sin(min(1, f / .86) * PI); }
  else if (r === 'kolysz') { q = e; w.z = s.h * sin(f * PI); w.a = 11 * (w.noga || 1) * sin(f * PI); }
  else if (r === 'toczy') { const n = max(2, Math.round(hypot(s.x - s.x0, s.y - s.y0) / 60)); w.z = 9 * abs(sin(f * PI * n)); w.a = 26 * k * sin(f * PI * n); if (S.t - (w.pyl || 0) > .06) { w.pyl = S.t; kurz(w.x - k * 12, w.y, .35); } }
  else { w.z = s.h * sin(f * PI) ** .75; w.a = 8 * k * sin(f * PI); }
  w.x = s.x0 + (s.x - s.x0) * q; w.y = s.y0 + (s.y - s.y0) * q;
}
const CZAS = { skok: .36, zryw: .4, zawis: 1.5, kolysz: .36, zaba: .4 };
function ruszWroga(w, dt) {
  const wol = (w.wolny > 0 ? w.wolM || .55 : 1) * (PDR ? w.m.v ? tempoBossa(w) : tempoW(w) * (w.du && !PDR.kr ? .65 : 1) : 1) * (S.nk ? Nk.tempo(w) : 1); S.bije = w; /* pierwszy, wielki potwór w lesie jest wolniejszy */ if (!(w.wolny > 0)) w.wolM = 0;
  w.blysk -= dt; w.tr += dt; w.wolny -= dt; w.porazenie -= dt; w.nael -= dt;
  if (w.zGruzu && w.t < 0) { // mały golem wstaje z gruzu dużego i odskakuje na bok
    w.t += dt; if (w.t >= 0) { w.t = .35; let x = w.x, y = w.y; for (const d of [52, 36, 20]) if (wolno(w.x + w.zGruzu * d, w.y + w.zGruzu * 8)) { x = w.x + w.zGruzu * d; y = w.y + w.zGruzu * 8; break; } kurz(w.x, w.y, 1.4); skocz(w, x, y, .42, 34); w.zGruzu = 0; w.nowy = NOWY; } return;
  }
  if (w.nowy > 0) w.nowy -= dt;
  if (w.t < .34) { const p = w.t; w.t += dt; if (p < 0 && !w.kukla && !S.pokaz) pilnujSladu(w, p); if (p < .34 && w.t >= .34) { w.t = max(w.t, .341); if (!w.kukla) w.nowy = NOWY; /* równe .34 zostawiało potwora nietykalnym */ bujnij(w, 8); kurz(w.x, w.y, w.waga); dzw(w.m.boss ? 'bum' : laduje(w), w.waga * .8); if (w.m.boss) wstrzas(9); } return; }
  if (w.pada) { w.pada += dt; krokZamiany(w); return; }
  if (PDR && w.m.boss) faza2(w);
  if (w.pali > 0) { w.pali -= dt; if ((w.palT = (w.palT ?? .1) - dt) <= 0) { w.palT += .5; /* równo dwa razy na sekundę, także gdy ogień jest podsycany: wtedy liczba w walce zgadza się z opisem */ const zar = S.nk ? Nk.trafiony(w, w.zar || 2.5, 0) : w.zar || 2.5; const d = PDR && (w.kam > 0 || w.straz || w.skorupa > 0 || w.skor > 0) ? oslona(w, zar) : zar; w.hp -= d; Liczby.dodaj(Zr(w, 'ogien', 1), d); /* kamień i skała chronią też przed ogniem */ peka(w); if (w.hp <= 0) { traf(w, 1, 1); return; } } }
  if (w.kukla) { const v = 1 - exp(-1.5 * dt); w.hp = w.max; w.x += (w.x0 - w.x) * v; w.y += (w.y0 - w.y) * v; } // kukła przy stole wraca na miejsce, a te z próby zostają tam, gdzie je przesunięto
  if (PDR && stany(w, dt)) return;
  if (w.m.stoi) { w.lod = max(0, w.lod - dt); w.pnacza = max(0, (w.pnacza || 0) - dt); w.z = 0; return; }
  if (w.lod > 0) { w.lod -= dt; return; }
  if (w.pnacza > 0) { w.pnacza -= dt; return; } // pnącza trzymają w miejscu
  if (w.porazenie > 0 || w.trzyma > S.t) return; // trzyma: niesie go czar drugiego maga
  if (w.m.v && !S.pokaz && !S.mag.pada) { const q = dt * (w.wolny > 0 ? w.wolM || .55 : 1); w.atCd = (w.atCd ?? 1.3) - q; w.skok -= q; } // zegar ataku bossa idzie także wtedy, gdy boss idzie
  if (S.nk && Nk.wrog(w, dt)) return; const ja = S.mag; S.mag = Duo.cel(w) || ja; try { mysliW(w, dt, wol); } finally { S.mag = ja; } // we dwóch S.mag na tę chwilę to ten mag, którego ten wróg goni
}
/* Cios w miejsce na ziemi: koło { x, y, r } albo pas { x, y, kat, dl, szer }. Każdy telefon sprawdza tylko swojego maga. */
const wPolu = (G, m) => { if (G.r) return (G.rowno ? hypot(G.x - m.x, G.y - m.y) : odl(G, m)) < G.r; const x = m.x - G.x, y = m.y - G.y, q = x * cos(G.kat) + y * sin(G.kat); return q > 0 && q < G.dl + 10 && abs(x * sin(G.kat) - y * cos(G.kat)) < G.szer + 12; };
function trafPole(G, w, duzy) { const t = S.mag; S.mag = Duo.ja || t; try { S.bije = w; Duo.pole(G, w, duzy); if (wPolu(G, S.mag)) boli(sign(G.x - S.mag.x) || 1, 0, duzy); } finally { S.mag = t; } }
function mysliW(w, dt, wol) {
  const m = PDR && wabikDla(w) || S.mag, s = w.skacze;
  if (s) {
    s.t += dt * (s.duzy ? 1 : wol); const f = min(1, s.t / s.d), e = f * f * (3 - 2 * f); ruchFigurki(w, s, f, e);
    if (f >= 1) {
      w.skacze = null; w.ruch = null; w.z = w.a = 0; bujnij(w, (w.m.ruch === 'skok' || s.duzy ? 6 : 3) * sign(s.x - s.x0 || 1)); if (w.m.ruch !== 'zryw' && w.m.ruch !== 'kolysz') kurz(w.x, w.y, w.waga * .8); w.czeka = w.seria > 0 ? .1 : w.m.czeka * los(.85, 1.3);
      if (s.duzy) { S.kregi.push({ x: w.x, y: w.y, r: w.m.promien, t: 0, typ: 'slad', d: 2.4 }); if (w.waga < 1) dzw('stuk', 1.2); else { dzw('bum'); wstrzas(w.m.boss ? 10 : 6); } trafPole({ x: w.x, y: w.y, r: w.m.promien + 14 }, w, 1); poSkoku(w); if (w.k === 'krolowa') { const o = random(); const n = w.m.v ? 5 : 9; /* skacze częściej, więc kul jest mniej */ for (let j = 0; j < n; j++) kulka(w, (j + o) / n * 2 * PI, 120); w.czeka = w.m.v ? .35 : 1.6; if (w.hp < w.max * .8 && S.wrogowie.filter(q => !q.pada).length < 6) for (const q of [-1, 1]) { const x = w.x + q * 80; if (wolno(x, w.y)) wrog('slime', x, w.y, .2); } } }
      else if (w.m.ruch !== 'zryw') dzw(laduje(w), w.waga * (laduje(w) === 'stuk' ? .45 : .8));
    } return;
  }
  if (S.pokaz || m.pada) { if (!S.pokaz) return; }
  const d = odl(w, m); let kat = atan2(m.y - w.y, m.x - w.x); const wlasne = !S.pokaz && !(w.napiecie > 0) && zachowaj[w.k]; if (wlasne && wlasne(w, dt, wol, d, kat)) return;
  if (w.m.strzal && !S.pokaz) { w.strzal -= dt * wol; if (w.mierzy > 0) { w.mierzy -= dt; w.a = -10 * (sign(m.x - w.x) || 1) * min(1, (.36 - w.mierzy) / .16) + sin(S.t * 60) * 1.3; if (w.mierzy > 0) return; w.a = 0; w.pal = 1; } else if (w.strzal <= 0 && d < 340) { w.mierzy = .36; return; } /* przed strzałem odchyla się i żarzy, żeby zdążyć uskoczyć */ if (w.pal) { w.pal = 0; w.strzal = w.m.strzal * los(.9, 1.2); bujnij(w, 14 * (sign(w.x - m.x) || 1)); dzw('kulka'); if (w.k === 'grzyb') for (const q of [-.32, 0, .32]) kulka(w, kat + q, 105); else if (w.k === 'krolowa') for (const q of [-.5, -.25, 0, .25, .5]) kulka(w, kat + q, 118); else kulka(w, kat); } }
  if (w.cel) { w.cel.t -= dt * wol; if (w.cel.t <= 0) { skocz(w, w.cel.x, w.cel.y, w.waga < 1 ? .45 : .55, w.waga < 1 ? 70 : 120, 1); w.cel = null; } return; }
  if (w.m.skok && !S.pokaz) { if (!w.m.v) w.skok -= dt * wol; if (w.skok <= 0 && d < (w.m.v ? 560 : 260)) { w.skok = w.m.skok * (w.m.boss && w.hp < w.max / 2 ? .7 : 1); let x = m.x, y = m.y; const l = hypot(x - w.x, y - w.y), z = min(1, 190 / (l || 1)); x = w.x + (x - w.x) * z; y = w.y + (y - w.y) * z; if (wolno(x, y)) { const c = .7 * (w.m.ost || 1); w.cel = { x, y, t: c }; S.kregi.push({ x, y, r: w.m.promien, t: 0, typ: 'uwaga', d: c + (w.waga < 1 ? .45 : .55), w, za: () => zegarSkoku(w, c) }); return; } } }
  if (w.napiecie > 0) { // grzyb przed zrywem odchyla się do tyłu i drży: chwila, żeby zejść mu z drogi
    w.napiecie -= dt * wol; const f = 1 - max(0, w.napiecie) / .38; w.a = -9 * (sign(m.x - w.x) || 1) * min(1, f * 1.6) + sin(S.t * 60) * 1.2 * f; if (w.napiecie > 0) return; w.a = 0; w.zryw = 1;
  } else { w.czeka -= dt * wol; if (w.czeka > 0) return; if (w.m.ruch === 'zryw' && !w.zryw) { w.napiecie = .38; return; } }
  w.zryw = 0; if (w.m.bl && d < w.m.bl && !S.pokaz) { w.czeka = .1; return; } // boss staje krok przed magiem
  if (d > 290 && !S.pokaz) { // daleko: idzie po kaflach, żeby nie utknąć za wyrwą w brzegu polany
    const pola = S.mapa[S.nr].zbior, a = pola.get(poleNa(w.x, w.y)), b = pola.get(poleNa(m.x, m.y)), t = a && b && trasa(pola, a, b, S.nk ? Nk.zakazane() : new Set()); if (t && t.length > 2) kat = atan2(hy(t[1][1]) - w.y, hx(t[1][0]) - w.x);
  }
  let ku = kat; if (w.m.dystans) ku = d < w.m.dystans - 30 ? kat + PI : d > w.m.dystans + 45 ? kat : kat + PI / 2 * (w.waga * 1e3 % 2 ? 1 : random() < .5 ? 1 : -1);
  if (w.m.seria && !(w.seria > 0)) { w.seria = w.m.seria; dzw('rechot'); }
  const nrSkoku = w.m.seria ? w.m.seria - w.seria : 0; // 0, 1, 2: każdy skok ropuchy jest dłuższy i wyższy
  for (const dl of w.m.ruch === 'zryw' ? [1, .65, .35] : w.m.seria ? [.8 + .4 * nrSkoku, .6] : w.m.v || w.m.k0 ? [1, .55, .3] : [1]) for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const k = min(w.m.krok * dl * los(.85, 1.1), w.m.v && !w.m.dystans ? max(20, d - (w.m.bl || 60) * .7) : w.m.k0 && !w.m.dystans ? max(w.m.k0 * dl, d) /* dłuższy krok nie przenosi go za maga */ : 999) /* boss nie wskakuje na maga ani za niego */, x = w.x + cos(ku + o) * k, y = w.y + sin(ku + o) * k * .8; if (wolno(x, y) && (w.m.ruch !== 'zryw' || [.25, .5, .75].every(f => wolno(w.x + (x - w.x) * f, w.y + (y - w.y) * f))) && S.wrogowie.every(q => q === w || q.pada || hypot(x - q.x, (y - q.y) * FL) > min((q.r + w.r) * .92, hypot(w.x - q.x, (w.y - q.y) * FL) + 6))) { w.noga = -(w.noga || 1); if (w.m.ruch === 'zryw') dzw('zryw'); if (w.m.seria) w.seria--; return skocz(w, x, y, (w.m.dSk ? w.m.dSk / (w.m.v ? 1 : w.szyb || 1) : CZAS[w.m.ruch] / (w.szyb || 1) * w.waga ** .3) * (.85 + .15 * nrSkoku), w.m.h * (.7 + .45 * nrSkoku)); } }
  w.czeka = .25;
}
function wstrzas(k) { trzes = max(trzes, k); for (const f of [S.mag, ...S.wrogowie]) if (!f.pada && !f.skacze && !f.ukr) { f.pod = .001; bujnij(f, los(-6, 6)); } }

const okoWalki = (p, m) => { const du = p.ozd && p.ozd.duzy; return Skraj.kamera(m.x + (p.sr.x - m.x) * .16, m.y - 14 - (p.boss ? 46 : du ? 56 : 0) + (p.sr.y - m.y) * (du ? .33 : .16), m); }; // gdzie patrzy kamera w czasie walki
const wPolanie = (p, q) => { const k = stoi(q.x, q.y); return !!k && p.zbior.has(klucz(k.c, k.j)); };
/* ---------- krok gry ---------- */
const ster = { x: 0, y: 0 }, klaw = {};
function krok(dt) {
  S.t += dt; trzes *= exp(-9 * dt); const m = S.mag, p = S.mapa[S.nr];
  for (const k of S.kafle.values()) if (k.stan === 'spada') { k.t += dt; if (k.t >= .3) { k.stan = 'lezy'; k.t = 0; k.wt = S.t; if (teren()?.tu(k) && !(Lod.jest() && k.oz.length)) continue; /* w wodzie i na pustej ziemi nic nie stuka i nie kurzy */ if (!(k.gl > 1)) { dzw('kafel'); kurz(hx(k.c), hy(k.j) + 48, 1.3); } if (!S.pokaz && !k.mur) trzes = max(trzes, 1.4); } }
  for (const q of S.mapa) for (const b of [q.bWe, q.bWy, q.bSk]) if (b && b.f !== b.zamk) b.f = b.zamk ? min(1, b.f + dt / .35) : max(0, b.f - dt / .5); // ciernie wyrastają albo chowają się w ziemię
  if (S.nr && p.stan === 'czeka' && hypot(m.x - p.we.x, m.y - p.we.y) < 960) poloz(p, .1); // następna polana układa się dopiero na oczach maga
  if (p.ognisko && (p.stan === 'lezy' || p.stan === 'walka') && S.ogn?.p !== p) S.ogn = { p, x: p.sr.x + (p.stx || 0), y: p.sr.y - 20, t: -.6, gas: zgaszone(p) ? -9 : null }, PDR && PDR.kosci && Kosci.nakryj(p); // każde ognisko ma własny ogień
  if (S.ogn) { const q = S.ogn.t; S.ogn.t += dt; if (S.ogn.rz) Stolik.rzutKrok(S.ogn, dt); if (q < .34 && S.ogn.t >= .34) { dzw('stuk', 1.4); kurz(S.ogn.x, S.ogn.y, 1.4); } }

  if (S.ogn && !S.ogn.mur && S.ogn.t > .5 && (S.ogn.byl || S.ogn.gas !== null)) { const o = S.ogn, d = odl(m, o); if (d > 64) { o.mur = 1; S.glazy.push({ x: o.x, y: o.y, r: 48 }); } else { const k = atan2((m.y - o.y) * FL, m.x - o.x), x = m.x + cos(k) * 190 * dt, y = m.y + sin(k) * 190 / FL * dt; if (wolno(x, y)) { m.x = x; m.y = y; } } } // użyty stół zostaje na drodze i trzeba go obejść
  if (S.ogn && S.ogn.byl && tryb === 'gra' && !m.pada) { const o = S.ogn, d = odl(m, o), walka = S.wrogowie.some(w => !w.pada && !w.kukla); if (d > 112) o.byl = 2; /* kukła stoi blisko, więc wystarczy odejść o krok */ const l = hypot(ster.x, ster.y), pcha = m.idzie && d < 80 && ((o.x - m.x) * ster.x + (o.y - m.y) * FL * ster.y) / (d * (l || 1)) > .55; /* idzie prosto na stół, z palcem na ekranie */ o.stoi = o.byl === 2 && !walka && (pcha || d < 95 && !m.idzie) ? (o.stoi || 0) + dt * (pcha ? 2 : 1) : 0; if (o.stoi > .25) { o.byl = 1; o.stoi = 0; przyOgniu(); } } // do użytego stołu wraca się, ile razy się chce, także bez niczego na półce (autor, 2027-01-02: „może ktoś chce tylko sprawdzić build na kukłę i zmienić”); trzeba przy nim stanąć albo na niego wejść, samo przejście obok nic nie otwiera
  if (S.stragan) { const s = S.stragan; const q = s.t; s.t += dt; s.tr += dt; if (q < .34 && s.t >= .34) { bujnij(s, 6); kurz(s.x, s.y, 1.5); dzw('stuk', 1.3); } const o = odl(m, s); if (o > 120) s.byl = 0; else if (o < 88 && s.t > .6 && !s.byl && tryb === 'gra' && !m.pada) { s.byl = 1; otworzSklep(); } }

  if (S.nk) Nk.krok(dt, p); // mechanika nowej krainy
  // mag: rusza się od razu i płynnie
  m.blysk -= dt; m.tr += dt; m.nietyk -= dt; m.ratunek -= dt; m.ts = (m.ts ?? 9) + dt;
  if (m.wsuwa && (m.wsuwa.t -= dt) <= 0) { // kupiony kryształ wskakuje w pustą różdżkę
    const n = m.wsuwa.n, k = rozdzki()[n]; iskry(n);
    m.wsuwa = !m.wsuwa.sam && n + 1 < rozdzki().length ? { n: n + 1, t: .5 } : null; m.co[n] = .3;
  }
  if (m.t < .34) { const q = m.t; m.t += dt; if (m.t >= .34 && q < .34) { bujnij(m, 7); kurz(m.x, m.y, 1); dzw('stuk'); } }
  else if (m.pada) m.pada += dt;
  else {
    krokIdz(dt); let x = ster.x + (klaw.p ? 1 : 0) - (klaw.l ? 1 : 0), y = ster.y + (klaw.d ? 1 : 0) - (klaw.g ? 1 : 0); if (S.pokaz || S.stoj || m.nkSkok || PDR && Stolik.rzuca()) x = y = 0; [x, y] = Dzienne.ster(x, y, dt); const l = hypot(x, y), spokoj = !S.wrogowie.some(w => !w.pada && !w.kukla) && (p.stan !== 'walka' || p.ognisko || PDR && czekaNaRune(p)); m.tempo = (m.tempo || 1) + ((spokoj ? 1.4 : 1) - (m.tempo || 1)) * min(1, dt * 5); // drogę między walkami pokonuje się szybciej
    if (l > .12 && !S.pokaz) { const v = 178 * m.tempo * (S.lepi || 1) * (S.nk ? S.nk.tempo : 1) * (1 + rz('krok') / 100) * (PDR && kap().krok || 1) * min(1, l) / l * dt; krokMaga(m, x, y, v); m.idzie = (m.idzie || 0) + dt; } else m.idzie = 0;
    m.z = m.idzie ? abs(sin(m.idzie * 11)) * 7 : 0; if (!S.stoj) m.a = m.idzie ? 4 * sin(m.idzie * 11) : 0; if (m.nkSkok) Nk.lotMaga(dt);
    m.co ??= {}; rozdzki().forEach((n, i) => { if (!n || wsuwana(i)) return; m.co[i] = (m.co[i] ?? .6 + i * .5) - dt; const ry = rytm(), nic = W[n].wiazka && !(PDR && reR(i)); if (m.co[i] <= 0 && (nic /* śmierć rani bez żadnej przerwy */ || !PDR || S.t >= (S.kolej || 0))) { const t = strzel(n, i); m.co[i] = t ? (t > 0 && t !== true ? t : tempoR(n) * (nic ? 1 : ry)) : .06; if (t) Moce.atak(i, nic); if (t && !nic && PDR) { S.kolej = S.t + .32 * skrotT(); Moce.czar(); } if (t && !reR(i) && (rz('skok') && /trucizna|wiatr|swiatlo/.test(n) && (S.kacz = (S.kacz || 0) + 1) % max(2, 5 - rz('skok')) === 0 || random() * 100 < rz('drugi'))) { const c = S.wrogowie.filter(w => zywy(w) && odl(w, m) < 330).sort((a, b) => odl(a, m) - odl(b, m)); if (c[0]) strzel(n, i, c[1] || c[0]); } } });
  }

  // przebieg: polana, walka, następne kafle
  const lezy = p.kafle.every(k => k.stan === 'lezy');
  if (S.pokaz) { if (lezy && m.t >= .34 && S.wrogowie.filter(w => !w.pada).length < 3) { const s = srodek(p); const x = s.x + los(-160, 160), y = s.y + los(-130, 60); if (wolno(x, y) && hypot(x - m.x, (y - m.y) * FL) > 95 && S.wrogowie.every(w => hypot(x - w.x, (y - w.y) * FL) > 62)) wrog(random() < .7 ? 'slime' : 'grzyb', x, y, .1); } }
  else if (p.stan === 'lezy' && lezy && m.t >= .34 && (S.nr === 0 || wPolanie(p, m) && (m.x - p.we.x) * p.kr.x + (m.y - p.we.y) * p.kr.y > -16) && Duo.razem(p)) {
    if (S.nr > 0) {
      p.bWe.zamk = 1; dzw('ciernie'); // przebyte kafle zostają na stole: droga potrafi zawrócić w ich pobliże i wtedy widać by było dziurę
      S.monety.forEach(q => { if (!wPolanie(p, q)) q.zab = 1; }); const z = S.szop; if (!wPolanie(p, z) || z.skacze) { z.skacze = null; z.x = p.we.x + p.kr.x * 30 + 34; z.y = p.we.y + p.kr.y * 20 + 8; z.t = 0; z.z = z.a = 0; }
    }
    if (PDR && PDR.egz && p.fale.length) { PDR.nr = p.nr; zapisz(); } else if (PDR) zapisz(1); // zapis z monetami zebranymi po poprzedniej walce
    p.stan = 'walka'; p.fala = 0; p.przerwa = .4; if (!p.ognisko) S.wrogowie = S.wrogowie.filter(w => !w.kukla);
    if (PDR && p.fale.length && PDR.zd === kluczM(p)) { p.fala = p.fale.length; dalej(p); } // tę walkę wygrał przed odświeżeniem strony, więc zostało tylko wzięcie kości
  } else if (p.stan === 'walka') {
    if (PDR && czekaNaRune(p)) { /* walka zacznie się po podniesieniu runy */ }
    else if (p.ognisko && zgaszone(p)) { if (S.ogn?.p === p && S.ogn.t > .5) { dalej(p); S.ogn.byl = 2; } } // po powrocie do gry: tego stołu już użył, więc droga jest od razu otwarta (autor, 2027-01-01), a do stołu może wrócić, gdy przy nim stanie
    else if (p.ognisko) { if (S.ogn?.p === p && S.ogn.t > .5 && (odl(m, S.ogn) < 105 || S.rzeczy.some(o => o.dar && o.p === p && o.t > .34 && odl(o, m) < 84)) && (!PDR || Stolik.rzucNa(S.ogn))) { // najpierw mag rzuca na stół zebrane kości, a układ różdżek zostaje, więc zaraz potem stół się otwiera
      if (!PDR) m.hp = m.max; /* w Przygodzie i w Egzaminie stół nie leczy */ S.kregi.push({ x: S.ogn.x, y: S.ogn.y, r: 110, t: 0, typ: 'ogien' }); dzw('moneta'); dalej(p); S.ogn.byl = 1; zycie(); przyOgniu(); } }
    else if (Duo.gosc && p.fale.length) Duo.czekaj(dt, p); // falami i końcem walki rządzi gospodarz
    else if (p.czasA) Kom.krokA(dt, p);
    else if (!S.wrogowie.some(w => !w.pada && !w.kukla || w.fin && !w.wydal) || koncowka(p)) { p.przerwa -= dt; if (p.przerwa <= (p.fala < p.fale.length ? ZNAK : 0) /* ślady widać już w przerwie */ && !Duo.leza()) { if (p.fala < p.fale.length) { fala(p); p.przerwa = .7; } else dalej(p); } }
  }
  if (PDR && PDR.egz) Egz.krok(dt, p); if (S.koniec) { S.koniec += dt; if (!S.koniec) S.koniec = .001; Nowi.monety(); /* także te z ostatniej chwili: koniec wyzwania i poprawki nie zapisuje gry */ if (S.koniec > 1.5 && tryb === 'gra') pokazKoniec(); }

  Duo.przedW(); for (const w of S.wrogowie) {
    if (Duo.gosc && !w.kukla) Duo.ruszW(w, dt); else ruszWroga(w, dt);
    if (zywy(w) && !w.m.stoi && w.lod <= 0 && w.z < 9 && !(w.kam > 0) && !w.wl?.lagodny && !w.at?.lagodny /* nowe krainy: wbity kilof i pędzące Wiertło, które rani tylko swoim znakiem */ && odl(w, m) < (w.r + m.r) * (w.m.v ? .74 : .88)) { S.bije = w; /* jego własny krok mógł to zmienić, np. gdy rzucił czymś z góry */ boli(sign(w.x - m.x) || 1); }
  }
  Duo.poW(); S.wrogowie = S.wrogowie.filter(w => !(w.pada > 2)); if (S.nk) Nk.po(dt, p);

  // żetony magii
  for (const z of S.zetony) {
    z.t += dt;
    if (z.odbity) { z.odbity += dt; continue; }
    if (z.cel && zywy(z.cel)) { const k = atan2(z.cel.y - z.y, z.cel.x - z.x); let r = k - z.kat; r = atan2(sin(r), cos(r)); z.kat += max(-9 * dt, min(9 * dt, r)); if (z.b.skoki) z.kat = k; }
    if (z.cel?.ciern && hypot(z.x - z.cel.x, (z.y - z.cel.y) * 1.4) < 36) { spal(z.cel); z.odbity = .001; continue; }
    z.x += cos(z.kat) * z.v * dt; z.y += sin(z.kat) * z.v * dt; z.z += (26 - z.z) * min(1, dt * 6); if (S.nk && !Nk.kula(z, 1, dt)) { z.odbity = .001; continue; }
    for (const w of S.wrogowie) if (zywy(w) && !z.byl.includes(w) && hypot(z.x - w.x, (z.y - w.y) * 1.4) < w.r + 9) { zetonTrafil(z, w); break; }
    if ((z.t > max(1.1, 370 * (z.b.zas || 1) / z.v) /* czar dolatuje tak daleko, jak mag strzela */ || z.b.kamyki && z.t > z.tT + .34) && !z.odbity) { if (z.b.kamyki) pokrusz(z); /* głaz pęka tuż za ostatnim trafionym, żeby kamyki miały w co wrócić */ z.odbity = .001; }
  }
  S.zetony = S.zetony.filter(z => !(z.odbity > .12)); if (!PDR) { for (const s of S.smugi) s.t += dt; S.smugi = S.smugi.filter(s => s.t < s.d); }

  // pociski potworów: lecą równo i gasną po trafieniu albo na końcu lotu, nie spadają na ziemię
  for (const k of S.kulki) { k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z = 22 + 8 * exp(-4 * k.t) + 2 * sin(k.t * 7); if (S.nk && !Nk.kula(k, 0, dt)) k.t = 9; if (!m.pada && !m.nkSkok && k.t < 9 && hypot(k.x - m.x, (k.y - m.y) * FL) < m.r * .8 + 6) { k.t = 9; S.bije = k.kto; boli(sign(k.vx) * -1 || 1, 1); } if (!stoi(k.x, k.y)) k.t = max(k.t, 3.1); }
  S.kulki = S.kulki.filter(k => k.t < 3.4);

  for (const q of S.monety) {
    q.t += dt; if (q.t < .7) { const x = q.x + q.vx * dt, y = q.y + q.vy * dt; if (stoi(x, y)) { q.x = x; q.y = y; } } q.vz -= 520 * dt; q.z = max(0, q.z + q.vz * dt); if (!q.z) q.vz = abs(q.vz) > 50 ? -q.vz * .4 : 0;
    if (q.t > 1 && !q.spr) { q.spr = 1; const c = Nk.wolneObok(q.x, q.y); if (hypot(c.x - q.x, c.y - q.y) > 34) q.do = c; } if (q.do && !q.lec /* moneta wołana do maga leci prosto do niego; obie siły naraz zostawiały ją w połowie drogi */) { const u = 1 - exp(-6 * dt); q.x += (q.do.x - q.x) * u; q.y += (q.do.y - q.y) * u; } /* moneta, do której nie da się dojść, wytacza się na wolne miejsce */
    if (q.lec && q.t > 1.15 && !m.pada) { const u = 1 - exp(-7 * dt); q.x += (m.x - q.x) * u; q.y += (m.y - q.y) * u; }
    if (q.t > .5 && (odl(q, m) < 46 || odl(q, S.szop) < 46) && !q.zab) { q.zab = 1; zebrane(q); const mn = q.ile * max(-90, rz('mon')) / 100 + (S.monU || 0), ile = q.ile + floor(mn); S.ile += ile; S.zar = (S.zar || 0) + ile; S.monU = mn - floor(mn); dzw('moneta'); }
  }
  S.monety = S.monety.filter(q => !q.zab);
  ruszSzopa(dt, p); if (PDR) { krokPodrozy(dt, p); Zdobycz.krok(dt, p); }
  for (const k of S.kregi) { k.t = k.za ? k.za() : k.t + dt; /* za: ostrzeżenie czeka razem z ogłuszonym potworem */ if (k.w && (k.w.pada || (!k.w.cel && !k.w.skacze?.duzy))) k.t = 99; } S.kregi = S.kregi.filter(k => k.t < (k.d || (k.typ === 'ogien' ? .58 : .4)));
  for (const k of S.okruchy) { k.t += dt; k.vz -= 620 * dt; k.z += k.vz * dt; if (k.z < 1) { k.z = 1; k.vz *= -.3; k.vx *= .5; k.vy *= .5; k.vo *= .5; } k.x += k.vx * dt; k.y += k.vy * dt; k.o += k.vo * dt; } S.okruchy = S.okruchy.filter(k => k.t < 1.3).slice(-50);
  for (const k of S.kurz) k.t += dt; S.kurz = S.kurz.filter(k => k.t < .4);
  for (const f of [m, S.szop, ...S.wrogowie]) if (f.pod) { f.pod += dt; if (f.pod > .24) f.pod = 0; }

  // kruki: co jakiś czas przelatują nad lasem, pojedynczo albo po kilka
  const bitwa = S.wrogowie.some(w => !w.pada && !w.kukla); // w czasie walki niebo jest puste, żeby nic nie zasłaniało potworów
  if (!bitwa && krW() !== 2 && !(S.nk && !S.nk.kr.kruki) && (S.nastKruk = (S.nastKruk ?? los(3, 7)) - dt) <= 0) { S.nastKruk = los(8, 17); const k = random() < .5 ? 1 : -1, n = random() < .55 ? 1 : random() < .6 ? 2 : 3, y = kam.y + los(-.35, .3) * wid.h, v = los(150, 200), vy = los(-26, 26); for (let i = 0; i < n; i++) S.kruki.push({ x: kam.x - k * (wid.w / 2 + 90 + i * los(50, 80)), y: y + i * los(-46, 46), k, v: v * los(.95, 1.05), vy, t: los(0, 1), w: los(52, 68) }); }
  for (const q of S.kruki) { q.t += dt; q.x += q.k * q.v * (bitwa ? 2.2 : 1) * dt; q.y += q.vy * dt; } S.kruki = S.kruki.filter(q => (q.x - kam.x) * q.k < wid.w / 2 + 320);

  // kamera
  Skraj.tik(dt); const s = srodek(p), wal = /walka|zdobycz/.test(p.stan), [cx, cy] = S.pokaz ? [s.x, s.y] : wal ? Zdobycz.kadr(okoWalki(p, m)) : Skraj.kamera(m.x + (S.nr ? p.kr.x * 60 : 0), m.y - 10 + p.kr.y * 70, m), q = 1 - exp(-4 * dt);
  Logi.krok(dt); if (S.widok) { const v = 1 - exp(-7 * dt); kam.x += (S.widok.x - kam.x) * v; kam.y += (S.widok.y - kam.y) * v; } else { kam.x += (cx - kam.x) * q; kam.y += (cy - kam.y) * q; }
}
function przyOgniu() { if (PDR) przyOgniuPdr(); else otworzOgien(); }
const PO_ARENIE = 2; // tyle życia oddaje arena w Przygodzie
function dalej(p) {
  Nowi.wygrana(p); // zadania magów (nowi.js)
  if (PDR && p.boss && !PDR.kr && !PDR.egz && PDR.roz < 2) { if (!p.dar) { p.dar = 'r1'; polozRozdzke(p); PDR.zd = kluczM(p); zapisz(); /* boss już nie wróci, także po odświeżeniu strony */ } return; } // po królowej na polanę spada druga różdżka; droga otwiera się po jej podniesieniu
  Duo.koniecW(p); if (PDR && Zdobycz.czeka(p)) return; // najpierw mag bierze jedną kość (zdobycz.js)
  p.stan = 'gotowe';
  if (PDR) { // po bossie wraca całe życie, a przy ognisku i po królowej postęp się zapisuje
    if (PDR.egz) Egz.arena(p); if (p.fale.length) rzPoWalce(); const m = S.mag, ile = p.boss ? m.max : p.fale.length && !PDR.egz ? PO_ARENIE : 0; if (ile && m.hp < m.max) { m.hp = min(m.max, m.hp + ile); /* całe życie wraca za ukończoną krainę, a w Przygodzie każda arena oddaje 2 (autor, 2027-01-01); stół nie leczy */ for (let i = 0; i < (p.boss ? 9 : 6); i++) S.okruchy.push({ x: m.x + los(-20, 20), y: m.y, z: los(20, 70), vx: los(-30, 30), vy: los(-10, 10), vz: los(40, 120), o: 0, vo: los(-6, 6), r: los(2, 4), kol: i % 2 ? '#ffb84a' : '#ffdf95', t: 0 }); }
    if (KRAINA[p.nr + 1]?.zapis && !(PDR.egz && (p.ognisko || p.kupiec))) { /* w Egzaminie stół i kupiec zostają do początku pierwszej areny */ PDR.nr = p.nr + 1; PDR.por = 0; } zapisz(); if (Portal.tu(p)) return Portal.otworz(p);
  } if (S.nr + 1 >= S.mapa.length) { for (const q of S.monety) { const mn = q.ile * (100 + max(-90, rz('mon'))) / 100 + (S.monU || 0); S.ile += floor(mn); S.zar = (S.zar || 0) + floor(mn); S.monU = mn - floor(mn); } S.monety = []; S.koniec = PDR ? S.finB ? -.2 : -1.4 : .001; /* po bossie deszcz monet już się skończył */ S.wygrana = 1; if (PDR && PDR.egz) Egz.biomZa(); else if (PDR) { PDR.koniec = 1; zapisz(); } /* odświeżenie strony nie cofa zwycięstwa */ return; }
  if (p.sklep) { // stragan spada obok maga, w zasięgu wzroku, ale nie pod nogi
    const m = S.mag, w = atan2(p.wy.y - m.y, p.wy.x - m.x); let c = null; for (const d of [150, 175, 130, 205]) { for (const o of [.7, -.7, 1.2, -1.2, .2, -1.8, 1.8, 2.5, -2.5, 3.1]) { const x = m.x + cos(w + o) * d, y = m.y + sin(w + o) * d * .8; if (wolno(x, y, 40) && wPolanie(p, { x, y })) { c = { x, y }; break; } } if (c) break; }
    if (c) S.stragan = fig('stragan', c.x, c.y, { t: -.4 });
  }
  p.bWy.zamk = 0; dzw('ciernie'); S.nr++; droga();
}
/* Gdy na polanie nie ma już nic do zrobienia, szop pokazuje drogę: siada przed magiem po tej stronie, w którą trzeba iść, i podskakuje, dopóki mag za nim nie ruszy. */
function przewodnik(dt) { // punkt na drodze do następnego miejsca albo null
  const m = S.mag, n = S.mapa[S.nr], po = PDR && S.portal && Portal.droga(); if (po) { (S.prow ||= { t: 0, kiedy: -9 }).t += dt; return po; } if (!PDR || !n || !/czeka|lezy/.test(n.stan) || S.stoj || S.pokaz || m.pada || S.monety.some(o => o.t < (o.szop ? 15 : 5)) /* na monetę, której nikt nie podnosi, nie czeka */ || S.wrogowie.some(w => !w.pada && !w.kukla) || Zdobycz.trwa()) { S.prow = null; return null; }
  const q = S.prow ||= { t: 0, kiedy: -9 }; q.t += dt; if (q.t < .7) return null;
  const ku = S.rzeczy.find(o => o.sklep && !o.znany && o.p.stan === 'gotowe' && odl(o, m) < 420); /* najpierw do kupca, u którego mag jeszcze nie był */
  if (S.t - q.kiedy > .5 && (!q.p || q.ku !== ku || hypot(m.x - q.x, m.y - q.y) > 34)) { // droga liczona najwyżej dwa razy na sekundę
    q.kiedy = S.t; q.x = m.x; q.y = m.y; let l = 160, a = m, c = ku ? { x: ku.x + (m.x - ku.x) * 42 / odl(ku, m), y: ku.y + (m.y - ku.y) * 42 / odl(ku, m) } : n.sr; q.p = null; q.ku = ku; if (!ku && (n.stan === 'czeka' || hypot(m.x - n.we.x, m.y - n.we.y) > 420)) { let d = 1e9; for (const k of S.mapa[S.nr - 1]?.dalej || []) if (k.stan === 'lezy' && !k.mur) { const x = hx(k.c), y = hy(k.j), o = hypot(x - n.we.x, y - n.we.y); if (o < d) { d = o; c = { x, y }; } } } /* następna polana daleko albo jeszcze się nie ułożyła: najpierw do końca korytarza */ for (const b of sciezka(m, c)) { const d = hypot(b.x - a.x, b.y - a.y); if (d >= l) { q.p = { x: a.x + (b.x - a.x) * l / d, y: a.y + (b.y - a.y) * l / d }; break; } l -= d; a = b; q.p = { x: b.x, y: b.y }; }
  }
  return q.p && odl(q.p, m) > (q.ku ? 30 : 60) && wolno(q.p.x, q.p.y, 12) ? q.p : null;
}
function ruszSzopa(dt, p) {
  przewodnik(dt); const s = S.szop, m = S.mag, grozi = (x, y) => S.kregi.some(k => k.typ === 'uwaga' && hypot(x - k.x, (y - k.y) * FL) < k.r + 46), ucieka = grozi(s.x, s.y); s.blysk -= dt; s.tr += dt; if (ucieka) s.czeka = 0;
  if (s.mx !== undefined && !S.pokaz) { const x = m.x - s.mx, y = m.y - s.my, l = hypot(x, y); if (l > .3 && l < 40) { const q = min(1, dt * 7); s.kx = (s.kx || 0) * (1 - q) + x / l * q; s.ky = (s.ky || 0) * (1 - q) + y / l * q; } } s.mx = m.x; s.my = m.y; // dokąd idzie mag
  if (s.t < .34) { const q = s.t; s.t += dt; if (s.t >= .34 && q < .34) { bujnij(s, 7); kurz(s.x, s.y, .9); dzw('stuk'); } return; }
  const h = s.skacze; if (h) { h.t += dt; const f = min(1, h.t / h.d), e = f * f * (3 - 2 * f); s.x = h.x0 + (h.x - h.x0) * e; s.y = h.y0 + (h.y - h.y0) * e; s.z = h.h * sin(f * PI) ** .75; s.a = 8 * sign(h.x - h.x0) * sin(f * PI); if (f >= 1) { s.skacze = null; s.z = s.a = 0; s.czeka = s.mon ? 0 : .1; bujnij(s, 5); } return; }
  if ((s.czeka -= dt) > 0 || S.pokaz) return;
  const pr = przewodnik(0);
  // szop trzyma się za plecami maga (chyba że prowadzi) i nigdy nie skacze przez niego
  const mija = (x, y) => { const ax = s.x - m.x, ay = (s.y - m.y) * 1.3, bx = x - m.x, by = (y - m.y) * 1.3, X = bx - ax, Y = by - ay, t = max(0, min(1, -(ax * X + ay * Y) / (X * X + Y * Y || 1))), n = hypot(ax + X * t, ay + Y * t); return ucieka || n > (s.mon || s.utk > 2 ? 34 : 58) || (hypot(bx, by) > hypot(ax, ay) && t < .05); };
  if (pr && !ucieka && odl(s, m) < 420) { const o = odl(s, pr); if (o < 34) { s.czeka = 1.5; /* drogę pokazują same podskoki, bez słów (autor, 2027-01-01: „niech szop nie mówi »tędy«, to mylące”) */ return skocz(s, s.x, s.y, .34, 20); } const k = atan2(pr.y - s.y, pr.x - s.x), l = min(95, o); for (const q of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) { const x = s.x + cos(k + q) * l, y = s.y + sin(k + q) * l; if (wolno(x, y, 12) && mija(x, y)) { s.utk = 0; return skocz(s, x, y, .3, 24); } } s.utk = (s.utk || 0) + 1; s.czeka = .25; if (s.utk > 6) { s.x = pr.x; s.y = pr.y; s.t = s.utk = 0; } return; } /* utk: w ciasnym miejscu przeciska się tuż obok maga */
  const bitwa = S.wrogowie.some(w => !w.pada), o0 = odl(s, m);
  let c = null, d = 1e9; if (!m.pada) for (const q of S.monety) if (q.t > .2 && !q.zab && !q.lec && wPolanie(p, q) && wolno(q.x, q.y, 12) && !grozi(q.x, q.y)) { q.szop = 1; const o = odl(q, s) + (odl(q, m) < 70 ? 90 : 0) /* tę mag ma pod nogami */; if (o < d) { d = o; c = q; } } // szop zbiera wszystkie monety z areny, także w czasie walki (autor, 2027-01-01)
  const mon = s.mon = !!c; if (!c && !ucieka && bitwa && o0 < 250) return; /* bez monet w walce siedzi spokojnie */
  if (!c) { const k = hypot(s.kx || 0, s.ky || 0) > .1 ? atan2(-s.ky, -s.kx) : atan2(s.y - m.y, s.x - m.x); for (const o of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1]) { const x = m.x + cos(k + o) * 84, y = m.y + sin(k + o) * 66; if (wolno(x, y, 12) && !grozi(x, y)) { c = { x, y }; break; } } if (c && (hypot(c.x - s.x, c.y - s.y) < 40 || o0 < 135)) c = null; }
  if (ucieka) for (const d of [96, 130, 70]) { for (let i = 0; i < 12; i++) { const a = atan2(s.y - m.y, s.x - m.x) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .52, x = s.x + cos(a) * d, y = s.y + sin(a) * d * .7; if (wolno(x, y, 12) && !grozi(x, y)) return skocz(s, x, y, .28, 26); } }
  if (!c) return;
  if (!mon && odl(s, m) > 420) { s.x = c.x; s.y = c.y; if (!wolno(s.x, s.y, 12)) { s.x = m.x; s.y = m.y; } s.t = 0; return; }
  const k = atan2(c.y - s.y, c.x - s.x), l = min(mon ? 155 : odl(s, m) > 230 ? 125 : odl(s, m) > 150 ? 95 : 48, hypot(c.x - s.x, c.y - s.y));
  for (const o of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) { const x = s.x + cos(k + o) * l, y = s.y + sin(k + o) * l; if (wolno(x, y, 12) && !grozi(x, y) && (mija(x, y) || mon && s.utk > 2)) { s.utk = 0; return skocz(s, x, y, mon ? .21 : .3, 24); } } if (mon) s.utk = (s.utk || 0) + 1; s.czeka = mon ? .06 : .2;
}

/* ---------- rysowanie ---------- */
const cv = $('c'); let g = cv.getContext('2d', { alpha: false }); /* na chwilę bywa tu płótno podłogi */ let winieta = null, cien = null, mgla = null;
function rozmiar() {
  const d = min(2.5, devicePixelRatio || 1), w = innerWidth, h = innerHeight, s = .8 * max(.72, min(1.5, min(w / 390, h / 640))); wid = { w: w / s, h: h / s, s, d }; cv.width = round(w * d); cv.height = round(h * d);
  robWiniete();
}
function robWiniete() { const f = zestaw === 0; /* brzegi lasu toną w fiolecie */ winieta = g.createRadialGradient(wid.w / 2, wid.h * .47, min(wid.w, wid.h) * (f ? .48 : .42), wid.w / 2, wid.h / 2, hypot(wid.w, wid.h) * .56); winieta.addColorStop(0, f && LASK ? `rgba(${LASK.w},0)` : f ? '#1a0b3a00' : '#05031200'); winieta.addColorStop(1, f && LASK ? `rgba(${LASK.w},.84)` : f ? '#150930d8' : '#050312d0'); }
const round = Math.round;
function robCien() { cien = document.createElement('canvas'); cien.width = 128; cien.height = 64; const c = cien.getContext('2d'); c.scale(1, .5); const q = c.createRadialGradient(64, 64, 20, 64, 64, 64); q.addColorStop(0, '#02030ed8'); q.addColorStop(.6, '#02030e90'); q.addColorStop(1, '#02030e00'); c.fillStyle = q; c.fillRect(0, 0, 128, 128);
  mgla = document.createElement('canvas'); mgla.width = 128; mgla.height = 64; const m = mgla.getContext('2d'); m.scale(1, .5); const p = m.createRadialGradient(64, 64, 0, 64, 64, 64); p.addColorStop(0, '#0b1129e0'); p.addColorStop(.45, '#0b112999'); p.addColorStop(1, '#0b112900'); m.fillStyle = p; m.fillRect(0, 0, 128, 128); }
function rysCien(x, y, z, r) { const k = r * 1.3 * max(.5, 1 - z / 240); g.globalAlpha = 1 / (1 + z / 70); g.drawImage(cien, x - k, y + 3 - k * .46, k * 2, k * .92); g.globalAlpha = 1; } // zawsze prosto pod rzeczą; gdy ona się unosi, cień zostaje na ziemi, maleje i blednie
const koly = f => f.tr < 1.2 ? f.ar * exp(-6.5 * f.tr) * cos(25 * f.tr / f.waga ** .35) : 0;
/* Spoczynek: podstawka stoi nieruchomo, a sama postać ledwo oddycha i przechyla się na boki. Szop od czasu do czasu strzyże uszami. */
const RZECZ = /ognisko|stragan|wieza|skrzynia|kukla|nagrobek/;
function oddech(f, H) {
  const o = f.odd ??= random() * 6, t = S.t + o, w = f.k === 'mag' || f.k === 'mistrz' ? 1.9 : 2.5, p = f.k === 'mag' || f.k === 'mistrz' ? 1 : .75; let x = 3 * p * sin(t * w * .5) / H; const y = 1 + 2 * p * sin(t * w) / H;
  if (f.k === 'szop') { const c = t % 4.4; if (c < .45) x += 2.2 / H * sin(c / .45 * PI * 4) * (1 - c / .45); }
  g.transform(1, 0, x, y, 0, 0);
}
function rysFig(f, img) {
  let z = f.z, a = f.a + koly(f), al = 1, x = f.x; const y = f.y;
  if (f.zam) return rysZamiane(f);
  if (f.t < 0 || f.ukr) return; if (f.t < .34) { const q = f.t / .34; z = (1 - q * q) * 330; al = min(1, f.t / .12); a = 5 * (1 - q); }
  if (f.pod) z += 11 * sin(f.pod / .24 * PI);
  if (f.ts < .3) a += f.ks * 15 * sin(f.ts / .3 * PI);
  const tan = Moce.taniec(f); if (tan) { a += tan[0]; z += tan[1]; } let lez = 0; if (f.pada) { const q = min(1, f.pada / .3); lez = q; a = f.pk * (88 * q ** 2.2 - (q >= 1 ? 9 * sin(min(1, (f.pada - .3) / .16) * PI) : 0)); x += f.pk * 10 * q; }
  const [bx, by, br] = FIG[f.k], k = skala(f), r = br * k, s = 1 + z / 900, n = f.k === 'mag' ? magObraz() : f.k === 'szop' && !f.st ? szopObraz() : V[(img || paszcza(f) || f.img || f.k) + (f.st ? '_p' + f.st : '')], ob = abs(a) < .1 ? 0 : sign(a) * min(1, abs(a) / 6);
  if (!n) return; /* obrazek potwora z innej krainy jeszcze się wczytuje */ g.globalAlpha = 1; al *= f.niewid ?? 1; const wyn = f.wyn ?? 1; // niewid: duch poza światłem, wyn: ile topielca wystaje z błota
  g.save(); g.translate(x + ob * r, y - z); if (wyn < 1) { g.beginPath(); g.rect(-400, -700, 800, 700); g.ellipse(0, 0, br * k * 1.3, br * k * .68, 0, 0, 7); g.clip(); g.translate(0, (1 - wyn) * (by + br * .68) * k); } /* zanurza się za przednim brzegiem kałuży, a nie za prostą kreską */ g.rotate(a * PI / 180); if (f.fik) { const h = by * k / 2; g.translate(0, -h); g.rotate(f.fik); g.translate(0, h); } /* obrót wokół własnego środka (nowe krainy); nie używać bez zgody autora */ g.scale(f.odb ? -s : s, s); if (f.t > .34 && !f.pada && !(f.lod > 0) && !(f.kam > 0) && !RZECZ.test(f.k)) oddech(f, by * k); g.globalAlpha = al;
  const o = f.blysk > 0 ? n.b : f.kam > 0 ? n.k ??= filtr(n.n, '#8c94a3', .66) : f.skor > 0 ? n.s ??= filtr(n.n, '#6d5a45', .38) : f.ozyw ? n.o ??= filtr(n.n, '#46b98a', .42) : n.n; // ozyw: pokonany wróg, który wstał po stronie maga
  g.drawImage(o, (-bx) * k - ob * r, -by * k, o.width * k, o.height * k); const zar = f.blysk <= 0 ? Wyglad.zar(f) : 0; if (zar > .03) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * zar * .55; g.drawImage(Wyglad.swieci(n), (-bx) * k - ob * r, -by * k, n.n.width * k, n.n.height * k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; } /* światło wybuchu */ if (f.zarzy > .02) { for (const [m, a] of [['source-over', .4], ['color-dodge', .75]]) { g.globalCompositeOperation = m; g.globalAlpha = al * a * min(1, f.zarzy); g.drawImage(Wyglad.swieci(n), (-bx) * k - ob * r, -by * k, n.n.width * k, n.n.height * k); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; } /* sam się rozżarza (nowe krainy) */ if (f.nietyk > 0 && !f.pada && floor(f.nietyk * 12) % 2 && f.blysk <= 0 && n.b) { g.globalAlpha = al * .42; g.drawImage(n.b, (-bx) * k - ob * r, -by * k, n.b.width * k, n.b.height * k); } // chwilę po ciosie mag rozbłyska, ale nie znika
  g.restore(); g.globalAlpha = 1;
}
/* ---------- ogień, drobiazgi i światła na planszy ---------- */
const zgaszone = p => !!PDR && !PDR.okno && PDR.ulO.includes(kluczM(p)), swieciOg = o => o.gas === null ? 1 : 1 - min(1, max(0, S.t - o.gas) / .8); // ognisko daje jedno ulepszenie i gaśnie
function rysOgnisko(f, gas = null) { // kamienie i polana stoją w miejscu, a nad nimi idą malowane klatki ognia (nigdy rozciągany płomyk)
  if (f.t < 0) return; const q = min(1, f.t / .34), z = (1 - q * q) * 330, i = I.ognisko_b, w = 132, h = w * i.height / i.width, y = f.y - 4 - z; g.globalAlpha = min(1, f.t / .12); const e = gas === null ? -1 : S.t - gas, zar = 1 - min(1, max(0, e) / .8); if (zar > 0) g.drawImage(i, f.x - w / 2, y - h * .5, w, h); if (zar < 1) { g.globalAlpha *= 1 - zar; g.drawImage(I.ognisko_z, f.x - w / 2, y - h * .5, w, h); } g.globalAlpha = 1; if (q < 1) return;
  if (zar > 0) { const n = floor(S.t * 10) % 8, W = 98, H = W * 384 / 288; g.globalAlpha = zar; g.drawImage(I.ogien_k, n % 4 * 288, floor(n / 4) * 384, 288, 384, f.x - W / 2, f.y + 6 - H, W, H); }
  if (e > .15 && I.e_dym) for (let k = 0; k < 3; k++) { const l = (S.t * .34 + k / 3) % 1, D = 22 + 30 * l; g.globalAlpha = (.2 + .5 * max(0, 1 - e / 2.5)) * min(1, l * 5) * (1 - l); g.drawImage(I.e_dym, f.x - D / 2 + 7 * sin(S.t * 1.1 + k * 2) * l, f.y - 12 - 66 * l, D, D * .54); } // po zgaszeniu wije się cienki dym
  g.globalAlpha = 1;
}
const PRZODY = {};
function przodW(n, c) { // przód wybuchu, który zachodzi na figurkę: ku górze łagodnie znika, więc nie widać linii cięcia
  if (PRZODY[n]) return PRZODY[n]; const i = I[n], o = document.createElement('canvas'), k = o.getContext('2d'), H = i.height, q = k.createLinearGradient(0, H * (c - .62), 0, H * (c - .12)); o.width = i.width; o.height = H; k.drawImage(i, 0, 0); q.addColorStop(0, '#0003'); q.addColorStop(.5, '#0009'); q.addColorStop(1, '#000'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = q; k.fillRect(0, 0, o.width, H); return PRZODY[n] = o;
}
function rysWybuch(k, lista) { if (!k.re) return Wyglad.wybuch(k); // cztery malowane klatki: błysk, kula ognia, dym, żar
  const f = k.t / (k.d || .58), n = f < .1 ? 1 : f < .42 ? 2 : f < .72 ? 3 : 4, i = I['ogw' + n], W = k.r * 2.5 * (n === 1 ? 1.2 : n === 2 ? .82 + .5 * (f - .1) : 1), H = W * i.height / i.width, al = n === 4 ? (1 - f) / .28 : 1, z = k.z ??= random() < .5 ? -1 : 1, c = 225 / 330, prz = przodW('ogw' + n, c);
  blaskP(k.x, k.y, k.r * 1.35, '#ff9a3a', (1 - f) * .6); const pol = (gora, y) => { const rys = () => { g.save(); g.globalAlpha = al * .94; g.translate(k.x, k.y); g.scale(z, 1); g.drawImage(gora ? i : prz, -W / 2, -H * c, W, H); g.restore(); }; if (k.re) rys(); else lista.push([y, rys]); }; pol(1, k.y - k.r * .2); if (!k.re) pol(0, k.y + k.r * .4);
}
const SWIAT = [[8, 9], [], [], [], []], KOLSW = ['#38d8c4', '#ffae48', '#a4dc48', '#a0e868', '#58b4ff', '#ffb450', '', '#ff9038', '#ff9a3a', '#ffa63e']; // 8 i 9: grzybki i latarnia z Mrocznego lasu; w Lodowej jaskini nic, bo kryształy ginęły wśród lodu, a misa z ogniem ze Świątyni wyglądała jak ognisko; na cmentarzu i w świątyni nie ma już gęstych krzaków, które zasłaniałyby dół świec
const SWIECI = { 0: [-.42, .42, .42, .95], 4: [-.32, .32, .4, 1], 5: [-.35, .35, .42, 1], 8: [-.4, .45, .5, 1], 9: [.1, .4, .47, .8] }; // która część ozdoby świeci: [od, do w bok od środka, od, do w górę od ziemi]
const ozdOb = n => n > 7 ? [I[n > 8 ? 'l_la' : 'l_gr'], 0, 0, 0, 0, n > 8 ? 92 : 74] : [I.swiatla, n % 4 * 200, floor(n / 4) * 220, 200, 220, 72], MASKI = {};
function maskaOb(k, i, x, y, w, h) { // siatka 12 na 12: gdzie obrazek naprawdę coś ma; pierwszy wiersz jest na górze
  if (MASKI[k]) return MASKI[k]; const c = document.createElement('canvas'); c.width = c.height = 12; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, x, y, w || i.width, h || i.height, 0, 0, 12, 12); const d = q.getImageData(0, 0, 12, 12).data; return MASKI[k] = Array.from({ length: 144 }, (_, n) => d[n * 4 + 3] > 110);
}
/* Światła krainy (grzybki, latarnia, kryształy, świece) rosną tylko w krzakach, tuż za brzegiem polany: dół zasłaniają liście, świecąca część wystaje. Na samej polanie nic takiego nie stoi,
   bo gracze brali to za rzecz do użycia, jak stół z kośćmi (autor, 2026-12-29). Gdzie nie ma dobrego miejsca, tam nie ma ozdoby. */
function drobiazgi(p, kr) {
  p.sw = []; if (!(SWIAT[kr] || '').length || Areny.ma(p.wyg)) return; const chodzi = S.chodzi ||= new Set(S.mapa.flatMap(q => [...q.kafle, ...q.dalej].map(k => klucz(k.c, k.j)))), ile = p.c > 2 ? 3 : 2;
  const krzaki = S.mapa.flatMap(q => q.las).filter(k => k.gl < 4 && k.oz).flatMap(k => k.oz).filter(q => !q.gas && !q.gs && abs(q.x - p.sr.x) < 760 && abs(q.y - p.sr.y) < 760), dobre = [];
  for (const k of tasuj(p.las.filter(k => k.gl === 1 && !k.brama))) { if (dobre.length > 24) break;
    for (let t = 0; t < 7; t++) { const n = SWIAT[kr][floor(random() * SWIAT[kr].length)], [i, sx, sy, sw, sh, W_] = ozdOb(n), H = W_ * (sh || i.height) / (sw || i.width), l = random() < .5 ? 1 : -1, x = hx(k.c) + los(-80, 80), y = hy(k.j) + los(-50, 60), m = maskaOb('o' + n, i, sx, sy, sw, sh), sl = SWIECI[n];
      const przed = krzaki.filter(q => q.y - 6 > y && abs(q.x - x) < (q.w + W_) / 2); let sw1 = 0, sw0 = 0, d1 = 0, d0 = 0, zle = 0;
      for (let v = 0; v < 144 && !zle; v++) { if (!m[v]) continue; const a = (v % 12 + .5) / 12 - .5, b = 1 - (floor(v / 12) + .5) / 12, X = x + a * W_ * l, Y = y + 10 - b * H; if (chodzi.has(poleNa(X, Y))) { zle = 1; break; } // nic nie wystaje nad polanę
        const zasl = przed.some(q => { const o = I['l_' + q.n], h = q.w * o.height / o.width, A = (X - q.x) / q.w * q.l + .5, B = (Y - (q.y + 8 - h)) / h; return A >= 0 && A < 1 && B >= 0 && B < 1 && maskaOb('l' + zestaw + q.n, o, 0, 0)[floor(B * 12) * 12 + floor(A * 12)]; });
        if (a >= sl[0] && a <= sl[1] && b >= sl[2] && b <= sl[3]) { sw0++; sw1 += zasl ? 0 : 1; } else if (b < .3) { d0++; d1 += zasl ? 1 : 0; } }
      if (!zle && sw0 && sw1 / sw0 > .8 && d1 / max(1, d0) > .55) dobre.push({ n, x, y, l, f: random() * 6, o: sw1 / sw0 + d1 / max(1, d0) + (y < p.sr.y + 60 ? .15 : 0) }); } }
  for (const q of dobre.sort((a, b) => b.o - a.o)) { if (p.sw.length >= ile) break; if (S.mapa.every(r => (r.sw || []).every(o => hypot(o.x - q.x, o.y - q.y) > 330))) p.sw.push(q); }
}
function rysTlo(lista, wi) {
  for (const p of S.mapa) if (p.sw && p.stan !== 'czeka') for (const q of p.sw) { if (!wi(q.x, q.y, 150) || !stoi0(q)) continue; q.t = (q.t || 0) + .05; const al = min(1, q.t), mig = 1 + .1 * sin(S.t * 2.3 + q.f), [i, sx, sy, sw, sh, W_] = ozdOb(q.n), H = W_ * (sh || i.height) / (sw || i.width), s = SWIECI[q.n];
    blaskP(q.x, q.y, 105, KOLSW[q.n], al * .34 * mig); lista.push([q.y, () => { g.save(); g.globalAlpha = al; g.translate(q.x, q.y + 10); g.scale(q.l, 1); g.drawImage(i, sx, sy, sw || i.width, sh || i.height, -W_ / 2, -H, W_, H); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; blaskP(q.x + (s[0] + s[1]) / 2 * W_ * q.l, q.y + 10 - (s[2] + s[3]) / 2 * H, 40, KOLSW[q.n], al * .3 * mig, 1); g.restore(); }]); }
}
const stoi0 = q => S.kafle.get(poleNa(q.x, q.y))?.stan === 'lezy';
/* stany potwora: małe malowane żetony nad głową. Ile zostało życia, widać po pęknięciach figurki. */
function zeton(img, x, y, h, al = 1) { const w = h * img.width / img.height; g.globalAlpha = al; g.drawImage(img, x - w / 2, y - h / 2, w, h); g.globalAlpha = 1; }
function wPochyle(f, rys) { // rysuje w układzie przechylonej figurki, więc blask trzyma się czubków różdżek
  const tan = Moce.taniec(f), a = f.a + koly(f) + (f.ts < .3 ? f.ks * 15 * sin(f.ts / .3 * PI) : 0) + (tan ? tan[0] : 0), r = FIG[f.k][2] * skala(f), x = f.x + (abs(a) < .1 ? 0 : sign(a) * min(1, abs(a) / 6)) * r, y = f.y - f.z;
  g.save(); g.translate(x, y); g.rotate(a * PI / 180); g.translate(-x, -y - (tan ? tan[1] : 0)); rys(); g.restore();
}
function swiatlo(m) { // ulepszony kryształ świeci na różdżce
  if (m.t < .34 || tryb !== 'gra') return;
  rozdzki().forEach((k, i) => { const n = k ? (PDR ? poz('r' + i) : stU(k, 0)) : 0; if (!n || wsuwana(i)) return; const x = m.x + CZUB[i][0], y = m.y - m.z - CZUB[i][1], R = min(34, 16 + 6 * n) + 2 * sin(S.t * 5 + i), c = g.createRadialGradient(x, y, 2, x, y, R); c.addColorStop(0, W[k].kol + '80'); c.addColorStop(1, W[k].kol + '00'); g.fillStyle = c; g.fillRect(x - R, y - R, 2 * R, 2 * R); });
}
/* stany potwora nad głową: same znaki z kości, bez kwadratu ścianki */
const SCIANKA = ['ogien', 'piorun', 'natura', 'zimno', 'woda', 'trucizna', 'swiatlo', 'smierc', 'kamien', 'wiatr'];
function ikonki(f) {
  if (!f.m || f.pada || f.t < .34 || f.ukr || f.wyn < .6) return; const im = laz('znaki_ef'); if (!im) return; const l = [], naM = S.mag && !S.mag.pada && abs(f.x - S.mag.x) < 42 && abs(f.y - f.z - FIG[f.k][1] * skala(f) - S.mag.y + 46) < 62 && f.y > S.mag.y ? .3 : 1 /* znaki dużego wroga przed magiem bledną, bo wyglądały jak jego własne */, kon = t => t < .6 ? .45 + .55 * abs(cos(t * 16)) : 1; // pod koniec miga
  if (f.straz || f.skorupa > 0 || f.pilnuje) l.push([0, 1]); if (f.zly) l.push([1, 1]); if (f.pije) l.push([2, 1]); // tarcza, złość, kieł
  if (f.lod > 0) l.push(['zimno', kon(f.lod)]); else if (f.wolny > 0) l.push(['zimno', min(1, f.wolny * 2)]);
  if (f.pali > 0) l.push(['ogien', kon(f.pali)]); if (f.trut > 0) l.push(['trucizna', kon(f.trutT)]); if (f.nael > 0) l.push(['piorun', kon(f.nael)]); if (f.pnacza > 0) l.push(['natura', kon(f.pnacza)]); if (f.banka > 0) l.push(['woda', kon(f.banka)]); if (f.klat > S.t) l.push(['smierc', kon(f.klat - S.t)]);
  if (!l.length) return; const b = 18 * (f.m.boss ? 1.5 : 1), wR = l.length > 4 ? 3 : 4 /* najwyżej cztery w rzędzie, reszta nad nimi */, y = f.y - f.z - FIG[f.k][1] * skala(f) - b * .7;
  l.forEach(([n, al], i) => { const r = floor(i / wR), wr = min(wR, l.length - r * wR); g.globalAlpha = al * naM; const ob = n >= 0 ? laz('znaki_b') : im; if (ob) g.drawImage(ob, (n >= 0 ? n : SCIANKA.indexOf(n)) * 200, 0, 200, 200, f.x + (i % wR - (wr - 1) / 2) * (b + 2) - b / 2, y - r * (b + 2) - b / 2, b, b); }); g.globalAlpha = 1;
}
let sladI = null; // czerwony krąg z krzyżykiem (autor, 2026-12-30: „resp przeciwnika powinien mieć czerwony indykator”); krzyżyk odróżnia go od znaku ciosu, który zamalowuje się od środka; malowany raz
function sladO() {
  const plo = () => { const c = document.createElement('canvas'); c.width = c.height = 320; return [c, c.getContext('2d')]; }, [t, z] = plo(), [c, k] = plo(); z.drawImage(I.kreda_o, 28, 28, 264, 264); for (const a of [.62, -.62]) { z.save(); z.translate(160, 160); z.rotate(a); z.drawImage(I.kreda_l, 0, 0, 420, I.kreda_l.height, -68, -13, 136, 26); z.restore(); } z.globalCompositeOperation = 'source-in'; z.fillStyle = '#ff4a3a'; z.fillRect(0, 0, 320, 320);
  const q = k.createRadialGradient(160, 160, 0, 160, 160, 124); q.addColorStop(0, 'rgba(70,6,10,.6)'); q.addColorStop(.75, 'rgba(120,14,14,.4)'); q.addColorStop(1, 'rgba(120,14,14,0)'); k.fillStyle = q; k.fillRect(0, 0, 320, 320); k.globalAlpha = 1; k.drawImage(t, 0, 0); return c;
}
function rysSlad(f) { // tu zaraz spadnie potwór
  if (f.t >= .34 && !f.slad0 || f.kukla || f.zGruzu || S.pokaz || f.pada) return; const R = f.r * 1.75, rys = (x, y, al, s) => { if (al <= 0) return; g.globalAlpha = al; g.drawImage(sladI ||= sladO(), x - R * s, y - R * s * .58, R * 2 * s, R * 1.16 * s); g.globalAlpha = 1; };
  if (f.slad0) { const e = (S.t - f.slad0.od) / .25; if (e < 1) rys(f.slad0.x, f.slad0.y, .75 * f.slad0.al * (1 - e), 1 - .4 * e); else f.slad0 = null; } if (f.t < .34) rys(f.x, f.y, .95 * silaSladu(f), .55 + .45 * min(1, (f.t + ZNAK) / ZNAK));
}
function cienFig(f) { if (f.t < 0 || f.ukr || f.niewid < .35 || f.wyn < .95) return; const F = FIG[f.k], s = SPOD[f.k] || [F[0], F[1] + F[2] * .42], k = skala(f); let z = f.z, r = s[2] ? s[2] * k : f.r, x = f.x + (s[0] - F[0]) * k * (f.odb ? -1 : 1); const y = f.y + (s[1] - F[1]) * k - r * .34 - 3; /* środek spodu podstawki */ if (f.t < .34) z = (1 - (f.t / .34) ** 2) * 330; if (f.dzieli) { if (f.pada < DZIEL) { const e = 1 - (1 - max(0, f.pada - DZ_P) / (DZIEL - DZ_P)) ** 3; for (const q of e ? [-1, 1] : [0]) rysCien(x + q * DZ_X * e, y, f.z, r * (1 - .42 * e)); } return; } if (f.zam) { if (f.pada < czasZamiany(f)) rysCien(x, y, f.z, r * (1 - .62 * malej(f))); return; } if (f.pada) { const q = min(1, f.pada / .3); x += f.pk * q * r * 1.5; r *= 1 + .3 * q; } rysCien(x, y, z, r); }
/* Ścieżka: wydeptany pas starych kamieni, który przecina każdy bok kafla w innym miejscu i pod innym kątem, a w środku skręca.
   Bok jest wspólny dla dwóch kafli, więc wszystko się schodzi. Do ścieżki należą całe kamienie z obrazka, stąd nierówny brzeg. */
const los01 = (a, b, k) => { let h = Math.imul(a + 511, 73856093) ^ Math.imul(b + 977, 19349663) ^ Math.imul(k + 31, 83492791) ^ Math.imul(S ? S.mapa.ziarno || 0 : 0, 2654435761); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function bokDrogi(c, j, i) { // gdzie i pod jakim kątem ścieżka przecina bok i
  const [x1, y1, x2, y2] = ROGI[i], [a, b, e] = i < 3 ? [c, j, i] : [...obok(c, j, i), i - 3], t = .5 + (i < 3 ? 1 : -1) * (los01(a, b, e) - .5) * .34, L = hypot(x1 + x2, y1 + y2), k = (los01(a, b, e + 7) - .5) * .7, nx = -(x1 + x2) / L, ny = -(y1 + y2) / L;
  return { x: hx(c) + x1 + (x2 - x1) * t, y: hy(j) + y1 + (y2 - y1) * t, dx: nx * cos(k) - ny * sin(k), dy: nx * sin(k) + ny * cos(k) };
}
function wstega(c, j, m) { // odcinki od każdego boku do środka kafla: { numer boku: punkty }
  const e = [0, 1, 2, 3, 4, 5].filter(i => m >> i & 1), B = e.map(i => bokDrogi(c, j, i)), w = {}, X = hx(c) + (los01(c, j, 20) - .5) * 26, Y = hy(j) + (los01(c, j, 21) - .5) * 18; let tx = 0, ty = 0;
  if (e.length === 2) { const a = atan2(B[1].y - B[0].y, B[1].x - B[0].x) + (los01(c, j, 22) - .5) * .8; tx = cos(a) * 26; ty = sin(a) * 26; }
  e.forEach((i, n) => { const q = B[n], z = n ? -1 : 1, x1 = q.x + q.dx * 30, y1 = q.y + q.dy * 30, x2 = X - tx * z, y2 = Y - ty * z, o = w[i] = []; for (let k = 0; k <= 12; k++) { const t = k / 12, u = 1 - t; o.push([u * u * u * q.x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * X, u * u * u * q.y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * Y]); } });
  return w;
}
const SKALA = 442 / (HW + 2.4), ODL = 33; // połowa szerokości ścieżki
let kamDane = null;
function kamienie() { if (kamDane) return kamDane; const wez = n => { const c = document.createElement('canvas'); c.width = I[n].width; c.height = I[n].height; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(I[n], 0, 0); return k.getImageData(0, 0, c.width, c.height).data; }; return kamDane = { w: I.bruk.width, h: I.bruk.height, kol: wez('bruk'), nr: wez('bruk_nr') }; }
const zarost = (x, y) => { const K = 74, a = floor(x / K), b = floor(y / K), f = q => q * q * (3 - 2 * q), u = f(x / K - a), v = f(y / K - b), z = (los01(a, b, 45) * (1 - u) + los01(a + 1, b, 45) * u) * (1 - v) + (los01(a, b + 1, 45) * (1 - u) + los01(a + 1, b + 1, 45) * u) * v; return max(0, min(1, (z - .34) * 2.3)); }; // 0: równy bruk, 1: ścieżka prawie zarosła
function kafelDrogi(k) {
  const o = document.createElement('canvas'); o.width = 442; o.height = 302; const c = o.getContext('2d', { willReadFrequently: true }), { w, h, kol, nr } = kamienie(); if (!Lod.kafel(c, k.ziemia)) c.drawImage(I['h0_' + k.ziemia], 0, 0); if (Areny.podl(k)) Areny.bloto(c, k);
  const pk = []; for (const [a, b, m] of [[k.c, k.j, k.droga], ...[0, 1, 2, 3, 4, 5].map(i => { const q = obok(k.c, k.j, i); return [...q, S.mapa.drogi.get(klucz(...q)) || 0]; })]) if (m) for (const l of Object.values(wstega(a, b, m))) for (const q of l) if (abs(q[0] - hx(k.c)) < HW / 2 + 60 && abs(q[1] - hy(k.j)) < HH / 2 + 50) pk.push(q);
  const odl2 = (x, y) => { let d = 1e9; for (const [a, b] of pk) { const p = a - x, q = (b - y) * 1.35, e = p * p + q * q; if (e < d) d = e; } return Math.sqrt(d); };
  const las = zestaw === 0, d = c.getImageData(0, 0, 442, 302), D = d.data, X0 = round((hx(k.c) - HW / 2 - 1.2) * SKALA), Y0 = round((hy(k.j) - HH / 2 - 1) * SKALA), pam = new Map(), gr = []; let oid = NaN, ov = 0; // najpierw rzadka siatka odległości, żeby liczyć szybko
  for (let y = 0; y <= 38; y++) for (let x = 0; x <= 56; x++) gr.push(odl2((X0 + x * 8) / SKALA, (Y0 + y * 8) / SKALA));
  for (let y = 0; y < 302; y++) for (let x = 0; x < 442; x++) {
    const i = (y * 442 + x) * 4; if (D[i + 3] < 8) continue; const G = (y >> 3) * 57 + (x >> 3), od = gr[G]; if (od > ODL * 2.3) continue;
    const fx = (x & 7) / 8, fy = (y & 7) / 8, dd = (gr[G] * (1 - fx) + gr[G + 1] * fx) * (1 - fy) + (gr[G + 57] * (1 - fx) + gr[G + 58] * fx) * fy;
    const wx = X0 + x, wy = Y0 + y, t = (((wy % h) + h) % h * w + ((wx % w) + w) % w) * 4, sx = wx + nr[t] - 128, sy = wy + nr[t + 1] - 128, id = sx * 1e5 + sy; let v = id === oid ? ov : pam.get(id);
    if (v === undefined) { const l = los01(sx >> 1, sy >> 1, 40), q = odl2(sx / SKALA, sy / SKALA); const z = zarost(sx / SKALA, sy / SKALA); v = q < ODL * (.84 + .28 * l - .16 * z) && los01(sx >> 1, sy >> 1, 41) > (las ? .62 + z * .4 : z * .5 - .1) ? (las ? .52 : .66 - .44 * z) + .12 * l : 0; pam.set(id, v); } // zarośnięte kamienie toną w ziemi, a niektórych brakuje
    oid = id; ov = v;
    const cie = .22 * max(0, min(1, (ODL * 1.75 - dd) / (ODL * .9))); // udeptana, ciemniejsza ziemia pod kamieniami i tuż obok
    if (las) { const j_ = 1 + cie * 1.5; D[i] = D[i] * j_ + 34 * cie; D[i + 1] = D[i + 1] * j_ + 14 * cie; D[i + 2] *= j_; } else { D[i] = D[i] * (1 - cie) + 12 * cie; D[i + 1] = D[i + 1] * (1 - cie) + 12 * cie; D[i + 2] = D[i + 2] * (1 - cie) + 30 * cie; }
    if (v) { const a = v * nr[t + 2] / 255; D[i] = D[i] * (1 - a) + kol[t] * a; D[i + 1] = D[i + 1] * (1 - a) + kol[t + 1] * a; D[i + 2] = D[i + 2] * (1 - a) + kol[t + 2] * a; }
  }
  c.putImageData(d, 0, 0);
  return o;
}
const gotowe = new Map(); let nowych = 0; // najwyżej jeden nowy kafel drogi na klatkę, żeby telefon nie przycinał
/* łączenia: każdy bok między dwoma kaflami losuje własną szczelinę (12 wzorów, odbicia, różna siła), raz na zawsze dla tego miejsca */
const BOK = [[0, -58, 0, 85], [63.75, -29, atan2(58, 42.5), 71.9], [63.75, 29, atan2(58, -42.5), 71.9]];
/* trawa: dziesięć kępek rysowanych raz na krainę; kolor to ziemia tej krainy, tylko jaśniejsza i odrobinę zielona */
function kepy() {
  if (S.mapa.kepy) return S.mapa.kepy; const p = document.createElement('canvas'); p.width = p.height = 16; const q = p.getContext('2d'); q.drawImage(I.h0_0, 150, 90, 140, 120, 0, 0, 16, 16); const d = q.getImageData(0, 0, 16, 16).data, z = [0, 0, 0]; d.forEach((v, i) => { if (i % 4 < 3) z[i % 4] += v / 256; }); const sr = (z[0] + z[1] + z[2]) / 3 || 1;
  const kol = (j, zi, [r, v, b]) => `rgb(${[r, v, b].map((c, i) => round(j * (z[i] / sr * (1 - zi) + c * zi))).join()})`, ZI = [[.86, 1.14, .8], [.84, 1.12, .95], [1.02, 1.12, .7]]; // j: jasność, zi: ile zieleni
  return S.mapa.kepy = Array.from({ length: 10 }, (_, n) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), R = i => los01(n * 31 + 7, i * 17 + 3, i + n), o = ZI[n % 3], D = kol(sr * .6 + 14, .6, o), M_ = kol(sr * .6 + 46, .68, o), J = kol(sr * .6 + 88, .72, o), Z = []; c.width = 160; c.height = 130; x.translate(80, 112);
    x.fillStyle = '#070b1899'; x.beginPath(); x.ellipse(0, 3, 46, 9, 0, 0, 7); x.fill(); const ile = 9 + floor(R(1) * 5);
    for (let i = 0; i < ile; i++) { const f = (i + .5) / ile * 2 - 1 + (R(10 + i) - .5) * .2; Z.push([f * 30, f * 34 + (R(30 + i) - .5) * 22, 46 + R(50 + i) * 46 - abs(f) * 24, 6.5 + R(70 + i) * 3.5, R(90 + i)]); } Z.sort((a, b) => b[2] - a[2]);
    for (const [bx, tx, h, w, r] of Z) {
      const zr = w => { x.beginPath(); x.moveTo(bx - w / 2, 0); x.quadraticCurveTo(bx - w * .4 + (tx - bx) * .25, -h * .6, tx, -h); x.quadraticCurveTo(bx + w * .5 + (tx - bx) * .35, -h * .5, bx + w / 2, 0); x.quadraticCurveTo(bx, 4, bx - w / 2, 0); x.closePath(); };
      zr(w + 4); x.fillStyle = '#0a0f1e'; x.fill(); zr(w); const G = x.createLinearGradient(0, 0, 0, -h); G.addColorStop(0, D); G.addColorStop(.55, M_); G.addColorStop(1, r > .5 ? J : M_); x.fillStyle = G; x.fill();
      if (r > .35) { x.globalAlpha = .6; x.strokeStyle = J; x.lineWidth = 1.4; x.beginPath(); x.moveTo(bx - w * .2, -6); x.quadraticCurveTo(bx - w * .25 + (tx - bx) * .25, -h * .6, tx, -h + 3); x.stroke(); x.globalAlpha = 1; }
    } return c; });
}
function trawaBoku(k, i, x, y, o, dl) { // dwie, trzy kępki obok siebie mniej więcej w co czwartym łączeniu, zawsze te same
  const L = q => los01(k.c * 7 + i, k.j, 60 + q); if (k.droga >> i & 1 || L(1) > .26) return; const K = kepy(), n = 2 + floor(L(3) * 2), sr = (L(4) - .5) * .5, l = [];
  for (let q = 0; q < n; q++) { const f = (sr + (q / (n - 1) - .5) * .2 + (L(20 + q) - .5) * .09) * dl; l.push([x + cos(o) * f, y + sin(o) * f + 3, 13 + 10 * L(30 + q), floor(L(40 + q) * 10), L(50 + q) < .5 ? -1 : 1]); }
  for (const [a, b, w, e, z] of l.sort((a, b) => a[1] - b[1])) { const h = w * .8125; g.save(); g.translate(a, b); g.scale(z, 1); g.drawImage(K[e], -w / 2, -h * .86, w, h); g.restore(); }
}
let ksiezyc_ = null; function blaskKs() { // plama księżycowego światła, narysowana raz; tylko lekko jaśniejsza od ziemi, żeby środek polany nie robił się biały
  if (ksiezyc_) return ksiezyc_; const c = ksiezyc_ = document.createElement('canvas'), k = c.getContext('2d'), q = k.createRadialGradient(128, 128, 0, 128, 128, 128); c.width = c.height = 256; q.addColorStop(0, '#2b3b46'); q.addColorStop(.35, '#273641d8'); q.addColorStop(.7, '#1f2d3a68'); q.addColorStop(1, '#16223200'); k.fillStyle = q; k.fillRect(0, 0, 256, 256); return c; }
function laczenia(k) {
  for (let i = 0; i < 3; i++) {
    const [c, j] = obok(k.c, k.j, i), n = S.kafle.get(klucz(c, j)); if (!n || n.stan !== 'lezy' || k.dol || n.dol || k.gl > 1 || n.gl > 1 || Areny.bezLacz(k, n)) continue;
    let h = Math.imul(k.c + 511, 73856093) ^ Math.imul(k.j + 977, 19349663) ^ Math.imul(i + 3, 83492791); h = Math.imul(h ^ h >>> 13, 1274126177); h = (h ^ h >>> 16) >>> 0;
    const [x, y, o, dl] = BOK[i]; g.save(); g.translate(hx(k.c) + x, hy(k.j) + y); g.rotate(o); g.scale(h & 1 ? -1 : 1, h & 2 ? -1 : 1);
    g.globalAlpha = (.6 + (h >> 4 & 7) / 18) * (k.droga >> i & 1 ? .35 : 1); g.drawImage(Lod.fugi() || I.laczenia, 0, (h >>> 8) % 12 * 52, 256, 52, -dl / 2 - 1, -9, dl + 2, 18); g.restore(); if (!Areny.bezTrawy(k) && !Lod.jest()) trawaBoku(k, i, hx(k.c) + x, hy(k.j) + y, o, dl);
  }
}
function obrazKafla(k) { if (!k.droga) return I['h0_' + k.ziemia]; let o = gotowe.get(k); if (!o) { if (nowych++) return I['h0_' + k.ziemia]; if (gotowe.size > 64) gotowe.delete(gotowe.keys().next().value); o = kafelDrogi(k); } else gotowe.delete(k); gotowe.set(k, o); return o; } // najdawniej widziane wypadają pierwsze
/* rozmyte gałęzie tuż przed "kamerą": rama ekranu, która lekko płynie za ruchem */
function rama(w, h) {
  const k = min(1.25, max(.8, min(w / 390, h / 760))), px = sin(kam.x / 210) * 9, py = sin(kam.y / 260) * 9, sz = (n, W) => [W * k, W * k * I[n].height / I[n].width];
  const daj = (n, W, pr, dl) => { const [a, b] = sz(n, W); g.drawImage(I[n], pr ? w - a + 10 - px : -10 - px, dl ? h - b + 12 - py : -12 - py, a, b); };
  const al = tryb === 'wybor' ? 1 : Areny.galezie(); if (al > 0) { g.globalAlpha = al; daj('r_lg', 120, 0, 0); daj('r_pg', 132, 1, 0); if (tryb !== 'wybor') { daj('r_ld', 158, 0, 1); daj('r_pd', 128, 1, 1); } g.globalAlpha = 1; } // w sali i na stole nie ma drzew
  const c = g.createLinearGradient(0, h - 70, 0, h); c.addColorStop(0, '#0d0a1e00'); c.addColorStop(1, '#0d0a1e'); g.fillStyle = c; g.fillRect(0, h - 70, w, 70); // dół przechodzi w kolor paska Safari
}
/* Podłoga (stół, kafle, łączenia, trawa, światło, cienie drzew) stoi w miejscu, więc maluje się raz na osobnym płótnie, trochę większym od ekranu. Odświeża się dopiero, gdy kamera odjedzie albo coś się na niej zmieni; gdy kafle spadają, rysuje się na bieżąco. */
const POD = { c: null, k: null, x: 0, y: 0, w: 0, h: 0, zn: '', S: null }, ZAP = 110; let klatkaP = 0;
const pole = (x, y, kol) => { g.save(); g.translate(x, y); g.fillStyle = kol; g.fill(HEKS); g.restore(); };
const lot = k => { if (k.stan !== 'spada') return [0, 1, 0]; const f = k.t / .3; return [(1 - f * f) * 260, min(1, f * 3), k.obr * (1 - f)]; }; // spadający kafel: wysokość, krycie, obrót
function malujPodloge(kaf, wi) {
  const wo = teren(); if (wo) wo.odbicia(kaf); Areny.podSpodem(kaf, wi); if (!wo) for (const k of kaf) if (k.stan === 'lezy' && !k.mur && k.wy !== 'przepasc' && wi(hx(k.c), hy(k.j), 100)) pole(hx(k.c) + 7, hy(k.j) + 19, '#04030c80');
  for (const k of kaf) if (!Areny.plaski(k) && wi(hx(k.c), hy(k.j), 100)) {
    const x = hx(k.c), y = hy(k.j); if (k.stan === 'spada' && k.t < 0) continue; const [z, al, o] = lot(k); if (k.dol) continue; /* dziura w nowej krainie: maluje ją Nk.podloga */
    if (z > 4) { g.globalAlpha = al * (wo ? .2 : .5); pole(x + z * .15, y + z * .1, '#04030c'); }
    g.save(); g.translate(x, y - z); if (o) g.rotate(o); g.globalAlpha = al; const [r1, r2] = Areny.rant(k), b = wo ? 11 * (1 - wo.wys(k)) : 11; /* bok kafla znika pod błotem albo skałą */ if (b > 2) { g.translate(0, b); g.fillStyle = r1; g.fill(HEKS); g.translate(0, -2); g.fillStyle = r2; g.fill(HEKS); g.translate(0, 2 - b); }
    if (Areny.swoj(k)) Areny.kafel(k, x, y); else g.drawImage(k.mur ? I['f' + k.gl + '_' + k.ziemia] : obrazKafla(k), -HW / 2 - 1.2, -HH / 2 - 1, HW + 2.4, HH + 2); Areny.mrok(k); Wyglad.mrok(k);
    g.restore(); g.globalAlpha = 1;
  }
  for (const k of kaf) if (k.stan === 'lezy' && wi(hx(k.c), hy(k.j), 100)) { laczenia(k); Areny.trasaStolu(k); }
  if (zestaw === 0) for (const p of S.mapa) if (p.stan !== 'czeka') { const R = p.c > 2 ? 370 : 300; if (!wi(p.sr.x, p.sr.y, R)) continue; if (Areny.bezKs(p)) { p.ksi = 1; continue; } p.ksi = min(1, (p.ksi || 0) + .012); g.globalAlpha = p.ksi * .3; g.globalCompositeOperation = 'screen'; g.drawImage(blaskKs(), p.sr.x - R, p.sr.y - R * .74, R * 2, R * 1.48); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (wo) wo.brzeg(kaf); if (S.nk) Nk.podloga(kaf, wi); Areny.nakladki(wi); // pod każdym drzewem i skałą: cień, ściółka i ciemna ziemia, żeby wyrastały z podłoża, a nie leżały na nim
  for (const k of kaf) if (k.oz && k.gl < 3 && k.stan === 'lezy' && wi(hx(k.c), hy(k.j), k.duzy ? 330 : 100)) for (const q of k.oz) { if (q.woda || q.gs || q.gas) continue; const h = q.w * I['l_' + q.n].height / I['l_' + q.n].width; g.save(); g.translate(q.x, q.y + 8); g.scale(q.l, 1); g.drawImage(I['c_' + q.n], -q.w * .75, -h * .3, q.w * 1.5, h * .72); g.restore(); }
  if (!Lod.jest() /* tam cień bramy robi Lod.brzeg */) for (const k of kaf) if (k.brama?.f > 0 && k.stan === 'lezy') { const q = k.brama; g.save(); g.globalAlpha = q.f; g.translate(q.x, q.y + 8); g.scale(q.l, 1); g.drawImage(I['c_' + q.n], -q.w * .75, -q.h * .3, q.w * 1.5, q.h * .72); g.restore(); }
  if (Areny.OTO[zestaw] && !wo) for (const k of kaf) { const o = k.mur && k.stan === 'lezy' && !k.brama && Areny.oto(k); if (!o) continue; g.globalAlpha = o.cien * [0, .8, .9, 1, 1][k.gl]; g.drawImage(mrokZa(), hx(k.c) - 128, hy(k.j) - 88, 256, 176); } g.globalAlpha = 1; // pod rzeczami przy krawędzi ziemia jest trochę ciemniejsza
  Skraj.dalekie(kaf, wi);
}
let mrokZ = null; function mrokZa() { if (mrokZ) return mrokZ; const c = mrokZ = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'), q = k.createRadialGradient(64, 64, 8, 64, 64, 64); q.addColorStop(0, '#04060f'); q.addColorStop(.6, '#04060fb0'); q.addColorStop(1, '#04060f00'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); return c; }
function znakPodlogi(wi) { // null: coś się właśnie rusza
  if (S.wst && S.wst.op) return null; let n = 0, br = ''; for (const k of S.kafle.values()) { if (k.stan === 'lezy') n++; else if (k.t >= 0) return null; const f = k.brama ? k.brama.f : 0; if (f > 0) { if (f < 1) return null; br += k.c + ',' + k.j + ';'; } }
  if (zestaw === 0) for (const p of S.mapa) if (p.stan !== 'czeka' && (p.ksi || 0) < 1 && wi(p.sr.x, p.sr.y, 370)) return null; const ar = Areny.znak(wi), wo = teren() ? teren().znak() : 0, nk = S.nk ? Nk.znak() : 0; return ar === null || wo === null || nk === null ? null : (nk ? nk + '|' : '') + n + '|' + br + zestaw + '|' + ar + '|' + wo;
}
function podlogaGotowa(tx, ty, w, h, px, wi) {
  const zn = znakPodlogi(wi); if (zn === null) return false; if (POD.zn === zn && POD.S === S && POD.px === px && POD.ew === w && -tx >= POD.x && -ty >= POD.y && w - tx <= POD.x + POD.w && h - ty <= POD.y + POD.h) return true;
  const W = Math.ceil((w + 2 * ZAP) * px), H = Math.ceil((h + 2 * ZAP) * px), X = floor((-tx - ZAP) * px) / px, Y = floor((-ty - ZAP) * px) / px, wt = (x, y, r) => x > X - r - 20 && x < X + W / px + r + 20 && y > Y - r - 40 && y < Y + H / px + r + 40;
  const kaf = [...S.kafle.values()].filter(k => k.stan === 'lezy' && wt(hx(k.c), hy(k.j), k.zas || 100)).sort((a, b) => a.j - b.j); klatkaP++; for (const k of kaf) if (k.droga && !k.mur && !Areny.swoj(k) && !gotowe.has(k)) { if (klatkaP % 3 === 0) obrazKafla(k); return false; } // brakujące kafle drogi dochodzą po jednym
  if (!POD.c || POD.c.width !== W || POD.c.height !== H) { POD.c = document.createElement('canvas'); POD.c.width = W; POD.c.height = H; POD.k = POD.c.getContext('2d', { alpha: false }); }
  const G = g; g = POD.k; try { g.setTransform(px, 0, 0, px, -X * px, -Y * px); g.globalAlpha = 1; const st = 420; if (teren()) teren().tlo(X, Y, W / px, H / px); else for (let y = floor(Y / st) * st; y < Y + H / px; y += st) for (let x = floor(X / st) * st; x < X + W / px; x += st) g.drawImage(I.stol, x, y, st + .5, st + .5); malujPodloge(kaf, wt); } finally { g = G; }
  Object.assign(POD, { x: X, y: Y, w: W / px, h: H / px, zn, S, px, ew: w }); return true;
}
let rysuje = 0; // zostaje 1, gdy błąd przerwał rysowanie w połowie
function rysuj() {
  if (S && S.portal && S.portal.ide) return; // kafle już się zmieniają, a na ekranie zostaje wir (portal.js)
  if (rysuje) for (let i = 0; i < 40; i++) g.restore(); rysuje = 1; // bez tego przycięcie z przerwanej klatki zasłaniało wszystkie następne i gra wyglądała na zawieszoną
  nowych = 0; teren()?.tik();
  const { w, h, s, d } = wid, dol = tryb === 'wybor' ? min(h * .27, 235) : 0, px = s * d; g.setTransform(px, 0, 0, px, 0, 0);
  const tx = round((w / 2 - kam.x + sin(S.t * 71) * trzes * .4) * px) / px, ty = round((h / 2 - dol + 26 - kam.y + sin(S.t * 63) * trzes) * px) / px; // co do piksela, żeby gotowa podłoga była ostra
  const wi = (x, y, r) => abs(x - kam.x) < w / 2 + r + 20 && y > kam.y - h / 2 - r - 60 && y < kam.y + h / 2 + r + 90;
  const lista = [], kaf = [...S.kafle.values()].filter(k => wi(hx(k.c), hy(k.j), k.duzy ? 330 : k.zas || 200)).sort((a, b) => a.j - b.j), gotowa = podlogaGotowa(tx, ty, w, h, px, wi);
  if (gotowa) g.drawImage(POD.c, POD.x + tx, POD.y + ty, POD.w, POD.h);
  else { const st = 420, ox = ((tx % st) + st) % st - st, oy = ((ty % st) + st) % st - st; if (teren()) { g.save(); g.translate(tx, ty); teren().tlo(-tx, -ty, w, h); g.restore(); } else for (let y = oy; y < h; y += st) for (let x = ox; x < w; x += st) g.drawImage(I.stol, x, y, st + .5, st + .5); const niebo = !!(S.wst && S.wst.op); if (niebo) { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#0b1030'); c.addColorStop(.75, '#1a1a45'); c.addColorStop(1, '#141031'); g.fillStyle = c; g.fillRect(0, 0, w, h); } /* za Wieżą w opowieści jest niebo, nie stół */ }
  g.save(); g.translate(tx, ty); if (!gotowa) malujPodloge(kaf, wi);
  for (const k of kaf) if (wi(hx(k.c), hy(k.j), k.duzy ? 330 : k.zas || 100)) { // to, co wyrasta z podłogi, układa się między figurkami
    const x = hx(k.c), y = hy(k.j); if (k.stan === 'spada' && k.t < 0) continue; const [z, al] = lot(k);
    const b = k.brama; if (b && b.f > 0) lista.push([b.sy, () => { const i = I['l_' + b.n + '_1'], f = 1 - (1 - b.f) ** 2; g.save(); g.globalAlpha = al * min(1, b.f * 2.5); g.translate(b.x, b.y - z); g.scale(b.l * (.7 + .3 * f), f); g.drawImage(i, -b.w / 2, -b.h + 8, b.w, b.h); g.restore(); }]);
    if (k.oz) k.oz.forEach(q => { if (q.da) return; /* dalekie są już na podłodze (skraj.js) */ const jest = q.gas ? Lod.zostaje(q) : 1; if (!jest) return; const i = Skraj.obraz(q, k), hh = q.w * i.height / i.width; const za = [S.mag, ...S.wrogowie].some(f => f && !f.pada && f.y < q.y - 6 && abs(f.x - q.x) < q.w * .36 + f.r * .5 && q.y - hh + 8 < f.y - f.z - FIG[f.k][1] * skala(f) * .3); q.wid = (q.wid ?? 1) + ((za ? .35 : 1) - (q.wid ?? 1)) * .16; /* drzewo, które zasłania figurkę, robi się przezroczyste */ lista.push([q.y - 6, () => { g.save(); g.globalAlpha = al * q.wid * jest; g.translate(q.x, q.y - z + Areny.unos(q)); g.scale(q.l, 1); g.drawImage(i, -q.w / 2, -hh + 8, q.w, hh); g.restore(); if (k.gl === 1 || q.duzy) if (k.stan === 'lezy') Areny.blask(q, hh); }]); });
  }
  if (S.nk) Nk.rys(lista, wi); rysTlo(lista, wi); Areny.krople(wi); Wyglad.podMagiem();
  // rzeczy płaskie na planszy
  Moce.podFigurkami(lista); Dzienne.pod(lista); rysCzary(lista); rysKregi(lista); Duo.rys(lista);
  const og = S.ogn && S.ogn.t > 0 ? S.ogn : null; if (og && swieciOg(og) > 0) if (PDR && PDR.kosci) Stolik.cieplo(og); else { const r = 190 + 9 * sin(S.t * 9) + 6 * sin(S.t * 23), q = g.createRadialGradient(og.x, og.y, 8, og.x, og.y, r); q.addColorStop(0, '#ff9b3a66'); q.addColorStop(1, '#ff7a1a00'); g.fillStyle = q; g.globalAlpha = swieciOg(og); g.fillRect(og.x - r, og.y - r, r * 2, r * 2); g.globalAlpha = 1; }
  if (og) { const f = fig('ognisko', og.x, og.y, { t: og.t }); lista.push([og.y, () => PDR && PDR.kosci ? Stolik.naPlanszy(og) : rysOgnisko(f, og.gas)]); if (og.rz && !og.rz.kon) lista.push([max(og.y, S.mag.y) + 3, () => Stolik.rzutRys(og, true)]); if (PDR && PDR.kosci) rysCien(og.x, og.y + 14, og.t < .34 ? (1 - (og.t / .34) ** 2) * 330 : 0, 46); }
  for (const f of [S.szop, S.mag, ...(S.stragan ? [S.stragan] : []), ...S.duszki, ...S.wrogowie]) { if (f.klatwa && !f.pada && f.t > .34) { const R = f.r * 1.75, c = g.createRadialGradient(0, 0, f.r * .5, 0, 0, R); c.addColorStop(0, '#9a5cff'); c.addColorStop(1, '#9a5cff00'); g.save(); g.translate(f.x, f.y); g.scale(1, .55); g.globalAlpha = .6 + .15 * sin(S.t * 4 + f.x); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); } if (f.m) rysSlad(f); cienFig(f);
    if (f.zl && !f.pada && f.t > .34) { const R = f.r * 1.75, c = g.createRadialGradient(0, 0, f.r * .7, 0, 0, R); c.addColorStop(0, '#ffcf5a80'); c.addColorStop(.35, '#ffc04a46'); c.addColorStop(1, '#ffb52e00'); /* o połowę słabsza (autor, 2027-01-01) */ g.save(); g.translate(f.x, f.y); g.scale(1, .57); g.globalAlpha = .8 + .15 * sin(S.t * 3 + f.waga); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
    if (f.b && !f.nie && f.t > .34 && f.znika === undefined) { blaskP(f.x, f.y + 2, f.r * 1.9, '#6fdc5a', .75 * (f.wyn ?? 1)); g.globalAlpha = 1; } // zielone światło: ten duszek jest po naszej stronie
    rysPnacza(f); lista.push([f.y, () => { const mg = f === S.mag && !f.pada; if (mg) wPochyle(f, () => swiatlo(f)); rysFig(f); if (mg && PDR) wPochyle(f, () => Moce.przyMagu(f)); if (f.mierzy > 0 && !f.pada && !f.ukr) poswiata(f.x, f.y - f.z - FIG[f.k][1] * skala(f) * .45, 16 + 26 * (1 - f.mierzy / .36), '#ff9a3a', .85); if (f.rozbl) { const q = f.rozbl, e = (S.t - q.od) / .5; if (e < 1) wPochyle(f, () => poswiata(f.x + CZUB[q.n][0], f.y - f.z - CZUB[q.n][1], 26 + 40 * e, q.kol, (1 - e) ** 1.5)); } rysPnacza(f, 1); if (f.banka > 0) { const H = FIG[f.k][1] * skala(f); f.bankaR = max(f.r * 1.3, H * .6); f.bankaY = f.z + H * .44; rysBanke(f.x, f.y - f.bankaY, f.bankaR); } }]); }
  if (PDR) { rysLiscie(lista); rysPodroz(lista); Zdobycz.rys(lista); }
  rysZetony(lista);
  for (const k of S.kulki) { rysCien(k.x, k.y, k.z, 8); lista.push([k.y + 8, () => { g.globalAlpha = k.t > 3 ? max(0, 1 - (k.t - 3) / .4) : 1; const i = I[k.img]; if (!i) return; const w = 34 * min(1, .5 + k.t * 3), h = w * i.height / i.width, x = k.x, y = k.y - k.z - 5, a = /duch|galareta|nietoperz|pioro/.test(k.img) ? (k.vx < 0 ? .25 : -.25) * sin(S.t * 9) : k.t * 7 * (sign(k.vx) || 1), c = g.createRadialGradient(x, y, 3, x, y, 23); c.addColorStop(0, '#ff3a22b0'); c.addColorStop(1, '#ff3a2200'); g.fillStyle = c; g.fillRect(x - 23, y - 23, 46, 46); g.save(); g.translate(x, y); if (/duch/.test(k.img) && k.vx > 0) g.scale(-1, 1); g.rotate(a); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); g.globalAlpha = 1; }]); }
  for (const q of S.monety) { rysCien(q.x, q.y, q.z, 9); Wyglad.moneta(q, lista); }
  for (const k of S.okruchy) { g.globalAlpha = .6 * min(1, (1.3 - k.t) * 3) / (1 + k.z / 50); g.fillStyle = '#02030e'; g.beginPath(); g.ellipse(k.x, k.y + 2, k.r * 1.3, k.r * .75, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  for (const k of S.okruchy) lista.push([k.y, () => { const i = odlamek(k), w = k.r * 4.2 * i.width / 56, h = w * i.height / i.width; g.save(); g.translate(k.x, k.y - k.z); g.rotate(k.o); g.globalAlpha = min(1, (1.3 - k.t) * 3); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }]);
  for (const k of S.kurz) lista.push([k.y - 1, () => { const f = k.t / .4; g.fillStyle = 'rgba(158,152,182,' + .3 * (1 - f) + ')'; for (let j = 0; j < 8; j++) { const a = j / 8 * 2 * PI + j, r = (20 + 26 * f ** .5) * k.k ** .45; g.beginPath(); g.ellipse(k.x + r * cos(a), k.y + r * .42 * sin(a) - 6 * f, 4 + 4 * f, 3 + 3 * f, 0, 0, 7); g.fill(); } }]);
  rysCelIdz(lista); for (const f of S.wrogowie) lista.push([f.y + .5, () => ikonki(f)]); /* znaki chowają się za tym, kto stoi bliżej */ lista.sort((a, b) => a[0] - b[0]); for (const l of lista) l[1](); Moce.rysKula(h);
  for (const q of S.kruki) { const f = q.t % 2.6, n = f > 1.5 ? 2 : [1, 2, 3, 2][floor(q.t * 9) % 4], rys = (i, x, y, a) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(q.k, 1); g.drawImage(i, -q.w / 2, -q.w * .44, q.w, q.w * i.height / i.width); g.restore(); }; rys(I['krukc' + n], q.x + 34, q.y + 95, .35); rys(I['kruk' + n], q.x, q.y + 5 * sin(q.t * 5), 1); } // machają kilka razy, potem szybują
  if (S.nk) Nk.nad(wi); g.restore(); Areny.nad(w, h); Wyglad.swiatlo(w, h, tx, ty); Dzienne.nad(w, h, tx, ty); rama(w, h); if (S.nk) Nk.hud(w, h, tx, ty); g.save(); g.translate(tx, ty); Liczby.rys(); rysNapisy(); g.restore(); /* nad liśćmi przy brzegach ekranu */ if (tryb === 'gra') { pozaEkranem(w, h, tx, ty); Duo.rysKraj(w, h, tx, ty); } if (PDR) Zdobycz.rysKubek(w, h, tx, ty); rysPodpowiedz(w, h, s); if (PDR) Portal.zaslona(w, h, tx, ty); rysTytul(w, h); rysuje = 0;
}

function rysKregi(lista) {
  for (const k of S.kregi) {
    if (rysKregu(k, lista)) { g.globalAlpha = 1; continue; }
    if (k.typ === 'uwaga') rysZnak(k);
    else if (k.typ === 'slad') { const q = k.r * 2.1; g.globalAlpha = min(1, (k.d - k.t) * 1.2); g.drawImage(I.pekniecie_c, k.x - q / 2, k.y - q * .295, q, q * .59); }
    else { // malowany wybuch: tył korony rysuje się za figurkami, przód przed nimi, a na planszy zostaje chwila blasku
      const f = k.t / .4, lod = k.typ === 'lod'; if (!lod) { rysWybuch(k, lista); continue; } const i = I.wyb_lod, W = k.r * 2.7 * (.35 + .65 * (1 - (1 - f) ** 3)), H = W * i.height / i.width, al = min(1, f / .08) * min(1, (1 - f) / .5), R = k.r * 1.5, c = g.createRadialGradient(0, 0, 0, 0, 0, R), z = k.z ??= random() < .5 ? -1 : 1;
      c.addColorStop(0, lod ? '#bfe6ffcc' : '#ffc45acc'); c.addColorStop(1, lod ? '#8fd0ff00' : '#ff8a2a00'); g.save(); g.translate(k.x, k.y); g.scale(1, .57); g.globalAlpha = (1 - f) ** 1.5; g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
      const pol = (gora, y) => lista.push([y, () => { g.save(); g.globalAlpha = al; g.translate(k.x, k.y); { const q = 1 + .25 * sin(min(1, f * 2.2) * PI) - .45 * max(0, f - .55) / .45; g.translate(0, H * .3 * (1 - q)); g.scale(z * (1 + .12 * max(0, f - .55)), q); } /* sople strzelają w górę, a potem zapadają się w ziemię */ g.drawImage(gora ? i : przodW('wyb_lod', .5), -W / 2, -H / 2, W, H); g.restore(); }]); pol(1, k.y - k.r * .3); pol(0, k.y + k.r * .4); }
    g.globalAlpha = 1;
  }
}
function rysZetony(lista) { for (const z of S.zetony) { const r = z.b.dl * (1 + .18 * (z.b.poz || 0)); if (!z.odbity) rysCien(z.x, z.y, z.z, min(13, r * .3)); lista.push([odl(z, S.mag) < 58 ? min(z.y + 12, S.mag.y - 1) : z.y + 12, () => { const i = laz(z.b.img); if (!i) return; const kl = z.b.kl, sw = kl ? i.width / 3 : i.width, sh = kl ? i.height / 2 : i.height, n = kl ? floor(z.t * 14) % kl : 0, hh = r * sh / sw; g.save(); g.translate(z.x, z.y - z.z); g.rotate(z.b.toczy ? z.t * 9 : z.b.wir ? -z.t * 5 : z.kat); g.globalAlpha = z.odbity ? max(0, 1 - z.odbity / .12) : 1; if (!kl && !z.b.toczy) { const q = min(1, z.t / .1), s = .07 * sin(z.t * 26); g.scale((.4 + .6 * q) * (1 + s), (.4 + .6 * q) * (1 - s)); } /* pocisk z jednego obrazka rośnie przy różdżce i faluje w locie */ g.drawImage(i, n % 3 * sw, floor(n / 3) * sh, sw, sh, -r * (z.b.gl || .5), -hh / 2, r, hh); /* kl: malowane klatki, po 3 w rzędzie */ /* gl: gdzie na obrazku jest głowica pocisku */ g.restore(); }]); } }
function pozaEkranem(w, h, tx, ty) { // główka figurki przy krawędzi: tam stoi wróg, którego nie widać; czerwona, gdy właśnie atakuje
  for (const f of S.wrogowie) { if (!zywy(f) || f.kukla || f.niewid < .4) continue; const X = f.x + tx, Y = f.y - 24 + ty; if (X > -20 && X < w + 20 && Y > -8 && Y < h + 20) continue;
    const x = max(24, min(w - 24, X)), y = max(134, min(h - 140, Y)), i = (V[f.img || f.k] || {}).n, [bx, , br] = FIG[f.k], z = min(i ? i.height * .7 : 1, br * 1.7), zly = f.cel || f.napiecie > 0 || f.at || f.m.strzal && f.strzal < .5 || f.rz < .5; if (!i) continue;
    g.save(); g.beginPath(); g.arc(x, y, 19, 0, 7); g.fillStyle = zly ? '#5a1712' : '#221b38'; g.fill(); g.lineWidth = 3; g.strokeStyle = zly ? '#ff5a3a' : '#a79fbe'; g.stroke(); g.clip(); g.drawImage(i, bx - z / 2, 0, z, z, x - 17, y - 16, 34, 34); g.restore(); }
}

/* ---------- ekrany ---------- */
function droga() { // żetony na obrazku: 0 i 1 kafel, 2 i 3 stół z kośćmi, 4 i 5 korona, 6 kapelusz maga, 7 sakiewka kupca
  const e = $('droga'), tu = S ? S.od + S.nr : 0; $('zycie').hidden = e.hidden = tryb === 'wybor'; const dluga = MIEJSCA.length > 7; e.style.setProperty('--n', dluga ? 5 : MIEJSCA.length); e.classList.toggle('dluga', dluga); e.classList.remove('bije');
  e.innerHTML = MIEJSCA.map((p, i) => { const byl = S && i < tu, skl = PDR && (p.ognisko || p.kupiec) && Kupcy.jest({ ...p, nr: i }); return `<li class="${skl ? 'skl ' : ''}${S && i === tu ? 'jest' : byl ? 'byl' : ''}" style="--k:${S && i === tu ? 6 : skl ? 7 : (p.boss ? 4 : PDR && p.ognisko ? 2 : 0) + !!byl}"></li>`; }).filter((x, i, l) => { if (!dluga) return 1; const n = tu > l.length - 5 ? 5 : 4, od = max(0, min(l.length - n, tu - 1)); return i >= od && i < od + n || i === l.length - 1; }).join('') /* długa droga: cztery najbliższe miejsca i koniec, za to duże */ + Dalej.znak() + '<li class="pasek_c"><s></s><img src="' + adr('g/eg_klepsydra.webp') + '" alt=""><b></b></li><li class="pasek_b"><i></i><u></u></li>';
}
function wybor() { Duo.wMenu(); const zP = PDR; if (PDR) Stolik.schowaj(); if (PDR && S) zapisz(); PDR = null; Nk.cien(); MIEJSCA = POKOJE; if (ZES[0]) ustawZestaw(0); Kupcy.schowaj(); /* kończy też przejście ze stołu */ $('oferta').hidden = $('tablica').hidden = $('duch').hidden = true; tryb = 'wybor'; dodatkowe = []; przedmioty = []; ulep = {}; $('sklep').hidden = $('palenisko').hidden = true; $('koniec').hidden = $('ratunek').hidden = $('opcje').hidden = $('opowiesc').hidden = true; $('wybor').hidden = false; if (zP) pokazStart(); palec = null; ster.x = ster.y = 0; if (!ZES[0]) return; /* pierwsze menu jest przed lasem */ nowa(0, true); guziki(); }
function graj(od) { tryb = 'gra'; $('wybor').hidden = $('koniec').hidden = true; $('ratunek').hidden = !!PDR; nowa(od); }
function pokazKoniec() { tryb = 'koniec'; S.napisy = []; /* dymek nie prześwituje przez ekran końca */ $('ratunek').hidden = true; palec = null; ster.x = ster.y = 0; $('koniec').hidden = false; $('koniec').querySelector('h2').textContent = S.wygrana ? 'Królowa leży' : 'Mag leży'; $('wynik').hidden = false; $('zebrane').hidden = $('cdn').hidden = true; $('inna').textContent = 'Inna runa'; $('inna').hidden = false; $('koniec').className = S.wygrana ? '' : 'kleska'; $('pokonany').hidden = !S.wygrana; if (S.wygrana) $('pokonany').src = adr('g/krolowa_z.webp'); const zab = S.wygrana ? '' : S.zab; $('zabojca').hidden = !zab; if (zab) $('zabojca').src = S.nk && Nk.zabojca(zab) || adr(`g/${IMG[zab] || zab}.webp`); $('dobil').hidden = S.wygrana; $('dobil').textContent = DOBIL[zab] || 'Różdżki leżą. Mag też.'; $('wynik').querySelector('b').textContent = S.ile; $('jeszcze').textContent = S.wygrana ? 'Od nowa' : 'Jeszcze raz'; if (PDR) koniecPodrozy(); if ($('nowy').hidden) $('jeszcze').focus({ preventScroll: true }); }
$('karty').innerHTML = PIERWSZE.map(k => [k, W[k]]).map(([k, b]) => `<button class="karta" role="radio" data-r="${k}" style="--kol:${b.kol}"><span class="obraz"><img loading="lazy" src="${adr(`g/r_${k}.webp`)}" alt=""></span><b>${b.nazwa}</b><em>${b.opis}</em></button>`).join('');
$('etapy').innerHTML = POKOJE.map((p, i) => `<button role="radio" data-e="${i}" aria-label="Start od miejsca ${i + 1}"><img loading="lazy" src="${adr(`g/${p.ik}.webp`)}" alt=""></button>`).join('');
function zaznacz() { document.querySelectorAll('.karta').forEach(k => k.setAttribute('aria-checked', k.dataset.r === rozdzka)); document.querySelectorAll('#etapy button').forEach(k => k.setAttribute('aria-checked', +k.dataset.e === start)); }
$('karty').onclick = e => { const k = e.target.closest('.karta'); if (k) { rozdzka = k.dataset.r; if (S) { S.zetony = []; S.mag.co = {}; } zaznacz(); } };
$('etapy').onclick = e => { const k = e.target.closest('button'); if (k) { start = +k.dataset.e; zaznacz(); } };
$('graj').onclick = () => { dodatkowe = []; przedmioty = []; ulep = {}; S.ile = POKOJE.slice(0, start).flatMap(p => p.fale.flat()).reduce((a, n) => a + (n[0] === '+' ? 3 * M[n.slice(1)].mon : M[n].mon + (n === 'golem' ? 2 * M.golemik.mon : 0)), 0); graj(start); }; // start dalej: tyle monet, ile zwykle ma się w tym miejscu
$('jeszcze').onclick = () => { if (PDR) { if (PDR.nk) return Nk.dalej(); if (S.nast) podroz(PDR); else if (PDR.dal) Dalej.graj(PDR); else if (S.wygrana) wybor(); /* Przygoda skończona: zostaje tylko menu */ else graj(PDR.nr); return; } if (S.wygrana) { S.ile = 0; dodatkowe = []; przedmioty = []; ulep = {}; } graj(S.wygrana ? 0 : S.od + S.nr); };
$('inna').onclick = () => wybor();
$('ratunek').addEventListener('pointerdown', e => { e.preventDefault(); if (PDR) czar(1); else ratunek(); });
$('atak').addEventListener('pointerdown', e => { e.preventDefault(); czar(0); });

/* ---------- sklep ----------
   Pudełko z trzema kartami. Dotknięcie wybiera kartę, osobny przycisk kupuje. Rzut kością wykłada nowe towary,
   a wynik decyduje: 6 to jedna karta za darmo, 1 wzmacnia potwory w następnej walce, 2-5 to zniżka na każdą kartę. Każdy następny rzut w tym samym sklepie jest droższy. */
const CENY = [25, 35]; let towar = null, toczy = 0, obrX = 0, obrY = 0;
const pula = () => [...PIERWSZE.filter(k => !rozdzki().includes(k)), ...Object.keys(T).filter(k => !ma(k) && !T[k].pdr)];
const cenaT = k => S.stragan.of.dar ? 0 : max(5, (W[k] ? CENY[min(1, dodatkowe.length)] : T[k].cena) - S.stragan.of.zn), cenaRzutu = () => 3 + 2 * S.stragan.of.rz;
const tasujKarty = l => l.map(k => [random(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
function wyloz(stare = []) { // najpierw to, czego przed chwilą nie było; w pierwszym rozdaniu zawsze jest kryształ
  const p = pula(); let l = [...tasujKarty(p.filter(k => !stare.includes(k))), ...tasujKarty(p.filter(k => stare.includes(k)))];
  if (!stare.length) { const r = l.find(k => W[k]); if (r) l = [r, ...l.filter(k => k !== r)]; } return tasujKarty(l.slice(0, 3));
}
function otworzSklep() {
  tryb = 'sklep'; towar = null; toczy = 0; palec = null; ster.x = ster.y = 0; for (const k in klaw) klaw[k] = 0;
  S.stragan.of ??= { karty: wyloz(), zn: 0, rz: 0 }; $('ratunek').hidden = true; $('sklep').hidden = false; dzw('karta'); rysSklep(true);
}
function rysSklep(nowe) {
  const of = S.stragan.of, k0 = towar; $('kasa').textContent = S.ile;
  $('towary').innerHTML = [0, 1, 2].map(n => { const k = of.karty[n]; if (!k) return '<i class="puste"></i>'; const o = W[k] || T[k], c = cenaT(k);
    return `<button class="towar${S.ile < c ? ' drogo' : ''}${nowe ? ' nowa' : ''}${W[k] ? ' roz' : ''}" role="radio" data-r="${k}" aria-checked="${k0 === k}" style="--kol:${o.kol || '#8a6bb8'};--n:${n}"><img src="${adr(`g/${W[k] ? 'r_' : 't_'}${k}.webp`)}" alt=""><span><b>${o.nazwa}</b><em>${o.plus || o.opis}</em>${o.minus ? `<em class="minus">${o.minus}</em>` : ''}</span><i class="${of.zn || of.dar ? 'taniej' : ''}"><img src="${adr('g/moneta1.webp')}" alt="Cena:">${c}</i></button>`; }).join('');
  const c = k0 && cenaT(k0), rz = cenaRzutu(), jest = pula().some(k => !of.karty.includes(k));
  $('kup').disabled = !k0 || S.ile < c || toczy; $('kup').textContent = !k0 ? 'Wybierz kartę' : S.ile < c ? 'Brak monet' : c ? 'Kup za ' + c : 'Weź za darmo';
  $('rzut').disabled = toczy || of.dar || S.ile < rz || !jest; $('rzut').querySelector('b').textContent = rz; $('znizka').className = toczy ? '' : of.dar ? 'dar' : of.wynik === 1 ? 'klatwa' : '';
  $('znizka').textContent = toczy ? 'Kość się toczy…' : of.dar ? 'Dar! Jedna karta za darmo' : of.wynik === 1 ? 'Klątwa! Następne potwory są silniejsze' : of.zn ? `Taniej o ${of.zn}` : of.wynik ? 'Dar odebrany' : 'Rzut: 6 to dar, 1 to klątwa, reszta to zniżka';
}
$('towary').onclick = e => { const k = e.target.closest('.towar'); if (k && !toczy) { towar = towar === k.dataset.r ? null : k.dataset.r; rysSklep(); } };
$('kup').onclick = () => {
  const k = towar; if (!k || toczy) return; const c = cenaT(k), of = S.stragan.of, m = S.mag; if (S.ile < c) return; S.ile -= c; of.dar = 0; of.karty = of.karty.map(q => q === k ? null : q); towar = null;
  if (W[k]) { dodatkowe.push(k); m.wsuwa ??= { n: dodatkowe.length, t: .45 }; } else { const b = m.max; przedmioty.push(k); m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b))); } dzw('moneta'); bujnij(m, 9); zycie(); rysSklep();
};
const SCIANY = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }; // obrót, przy którym dana ściana patrzy na gracza
$('rzut').onclick = () => {
  const of = S.stragan.of, c = cenaRzutu(); if (toczy || S.ile < c) return; S.ile -= c; of.rz++; toczy = 1; towar = null; dzw('kosc');
  const n = 1 + floor(random() * 6), [x, y] = SCIANY[n]; obrX = (floor(obrX / 360) + 2) * 360 + x; obrY = (floor(obrY / 360) + 2) * 360 + y; if (random() < .5) obrX -= 1440;
  $('kosc').style.transform = `rotateX(${obrX}deg) rotateY(${obrY}deg)`; const b = $('rzut'); b.classList.remove('leci'); void b.offsetWidth; b.classList.add('leci'); $('towary').classList.add('zbiera'); rysSklep(); $('towary').classList.add('zbiera');
  const st = S; setTimeout(() => { if (S !== st) { toczy = 0; return; } of.wynik = n; of.zn = n > 1 && n < 6 ? n : 0; of.dar = n === 6 ? 1 : 0; if (n === 1) { S.klatwa = min(3, (S.klatwa || 0) + 1); dzw('klatwa'); } else if (n === 6) dzw('dar'); of.karty = wyloz(of.karty.filter(Boolean)); toczy = 0; $('towary').classList.remove('zbiera'); dzw('karta'); rysSklep(true); }, 950);
};
$('dalej').onclick = () => { if (toczy) return; $('sklep').hidden = true; $('ratunek').hidden = false; tryb = 'gra'; };

/* ---------- ognisko ----------
   Szybka walka: leczy za darmo, a za monety wzmacnia runy w różdżkach (tylko lewa karta z U). Podróż ma do tego tabliczkę run w podroz.js. */
let kr = null, wOgniu = []; const runyUl = () => runyMaga();
function otworzOgien() { tryb = 'ognisko'; kr = runyUl()[0]; wOgniu = []; palec = null; ster.x = ster.y = 0; for (const k in klaw) klaw[k] = 0; $('ratunek').hidden = true; $('palenisko').hidden = false; rysOgien(); }
function rysOgien() {
  const c = cenaU(), l = runyUl(); $('krysztaly').className = l.length > 4 ? 'duzo' : ''; $('kasa2').textContent = S.ile;
  $('krysztaly').innerHTML = l.map(k => `<button class="krysztal" role="radio" data-r="${k}" aria-checked="${k === kr}" aria-label="${W[k].nazwa}" style="--kol:${W[k].kol}"><img class="tlo" src="${adr('g/gn_duze.webp')}" alt=""><img class="glow" src="${adr(`g/gl_${k}.webp`)}" alt=""></button>`).join('');
  $('ulepszenia').innerHTML = [0].map(i => { const n = stU(kr, 0), pelne = n > 1, brak = S.ile < c, u = U[kr][min(n, 1)]; return `<button class="ulepszenie${pelne ? ' pelne' : brak ? ' drogo' : ''}" data-i="${i}" ${pelne ? 'disabled' : ''} aria-label="${u.nazwa}: ${u.opis}, stopień ${n} z 2${pelne ? '' : ', cena ' + c}" style="--kol:${W[kr].kol}"><span class="obraz"><img src="${adr(`g/u_${kr}${u.o}.webp`)}" alt=""></span><b>${u.nazwa}</b><em>${u.opis}</em>${kr === 'natura' ? '' : '<em>czary +25%</em>'}<u>${[0, 1].map(q => `<img src="${adr(`g/klejnot${q < n ? '' : '0'}.webp`)}" alt="">`).join('')}</u><i class="cena">${pelne ? 'Pełna moc' : `<img src="${adr('g/moneta1.webp')}" alt="">${c}`}</i></button>`; }).join('');
}
$('krysztaly').onclick = e => { const k = e.target.closest('.krysztal'); if (k && k.dataset.r !== kr) { kr = k.dataset.r; dzw('kulka'); rysOgien(); } };
$('ulepszenia').onclick = e => { // jedno dotknięcie kupuje: moneta leci na kartę, a po niej zapala się klejnot
  const k = e.target.closest('.ulepszenie'); if (!k || k.disabled) return; const i = +k.dataset.i, c = cenaU(), r = kr; if (S.ile < c || stU(r, i) > 1) { k.classList.remove('nie'); void k.offsetWidth; k.classList.add('nie'); dzw('stuk', .6); return; }
  S.ile -= c; const n = stU(r, i); (ulep[r] ??= [0, 0])[i]++; if (!wOgniu.includes(r)) wOgniu.push(r); $('kasa2').textContent = S.ile; const cel = k.querySelectorAll('u img')[n]; k.disabled = true; dzw('moneta');
  lec(adr('g/moneta1.webp'), srEl($('kasa2'), .8), srEl(cel, 1.6), 380, 40, () => { if (tryb !== 'ognisko') return; rysOgien(); if (kr !== r) return; const q = $('ulepszenia').children[i], g = q.querySelectorAll('u img')[n]; g.classList.add('zapala'); q.querySelector('.obraz').classList.add('rosnie'); rozblysk(q.querySelector('.obraz'), W[r].kol, .8); dzw(r === 'natura' ? 'pnacza' : r); });
};
$('odejdz').onclick = () => { sprzatnijLoty(); $('palenisko').hidden = true; $('ratunek').hidden = false; tryb = 'gra'; for (const k of wOgniu) iskry(rozdzki().indexOf(k)); wOgniu = []; };

/* ---------- sterowanie ---------- */
let palec = null, pauza = false;
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { pauza = false; $('wroc_g').hidden = true; budzik(); }, true); for (const n of ['pointerup', 'click']) addEventListener(n, () => { odNowaDzwiek(); budzik(); }, true); // po powrocie do gry walka czeka na pierwsze dotknięcie
const KL = { ArrowUp: 'g', KeyW: 'g', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'p', KeyD: 'p' };
addEventListener('keydown', e => { if (KL[e.code] && tryb === 'gra') { klaw[KL[e.code]] = 1; e.preventDefault(); } if (e.code === 'Space' && tryb === 'gra') { if (PDR) Srodek.rzuc(); else ratunek(); e.preventDefault(); } if (e.code === 'KeyE' && tryb === 'gra') { if (PDR) czar(1); else ratunek(); } if (e.code === 'Escape') { if (!$('pytanie').hidden) odpowiedz(0); else if (!$('przenies').hidden) zamknijPrz(); else if (!$('opcje').hidden) zamknijOpcje(); else if (!$('pauza').hidden) zamknijPauze(); else if (tryb === 'kram') Kupcy.wroc(); else if (tryb === 'sklep') $('dalej').click(); else if (tryb === 'ognisko') $('odejdz').click(); else if (tryb === 'tablica') zamknijTablice(); else if (tryb === 'rozdzka') Nowa.zamknij(); else if (tryb === 'oferta' && $('oferta').classList.contains('of_ksiega')) wezOferte(); else if ($('opcje').hidden) rogEkranu(); else zamknijOpcje(); } });
addEventListener('keyup', e => { if (KL[e.code]) klaw[KL[e.code]] = 0; });
addEventListener('blur', () => { for (const k in klaw) klaw[k] = 0; });
const schowana = () => document.hidden || Bokiem.jest, naWidoku = () => { if (schowana()) { pauza = true; Dzwieki.utnij(); if (S) puscSter(); $('wroc_g').hidden = tryb !== 'gra' || !S || !$('start').hidden; } else if (tryb !== 'gra') pauza = false; else if (pauza && S && $('start').hidden) { $('wroc_g').hidden = false; if (!wczytuje && dociagniete && $('egz').hidden) rysuj(); } /* kraina wczytała się, gdy karta była schowana */ if (AC) { if (schowana()) AC.suspend()?.catch?.(() => {}); else { wrociDzwiek(); budzik(); } } }; addEventListener('pageshow', e => { if (e.persisted) naWidoku(); }); document.addEventListener('visibilitychange', naWidoku); Bokiem.zmiana = naWidoku; // telefon bokiem to dla gry to samo co schowana karta
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
addEventListener('resize', () => { rozmiar(); if (pauza && S && !wczytuje && dociagniete && tryb === 'gra' && $('start').hidden && $('egz').hidden) rysuj(); /* zmiana rozmiaru czyści płótno, a w pauzie pętla nie rysuje */ });

let bylZyc = -1;
const FALA = Array.from({ length: 26 }, (_, i) => [i * 4, 1.5 * Math.sin(i * .93 + .6) + .7 * Math.sin(i * .41)]); let bylMax = 0; // łagodny brzeg żywicy w sercu
function podzialSerca(n) { if (PDR) n /= 2; /* jedna część to mały cios: dwa życia */ // delikatne rysy dzielą serce na tyle części, ile żyć ma postać; biegną dokładnie tam, gdzie zatrzyma się żywica
  if (n === bylMax) return; bylMax = n; let d = ''; for (let i = 1; i < n; i++) d += FALA.map(([a, b], j) => (j ? 'L' : 'M') + a + ' ' + (12 + 65 * i / n + b).toFixed(2)).join(''); const g = (1.3 * min(1, 9 / n)).toFixed(2);
  $('rysy').innerHTML = `<clipPath id="wsercu"><path d="M50.6 23C45 15.6 37 14 29 15C17.6 16.4 11.4 25 11.6 35C12 47 20.6 56.6 30.4 66C38 73.4 45 79.4 50.6 84.8C56.6 79.4 64 73.4 71 66C80.6 56.6 89.4 47 89.6 35C89.8 25 83.6 16.4 72 15C64 14 56 15.6 50.6 23Z"/></clipPath><g clip-path="url(#wsercu)" fill="none" stroke-linejoin="round"><path d="${d}" transform="translate(0 ${g})" stroke="#ffd98a" stroke-opacity=".22" stroke-width="${g}"/><path d="${d}" stroke="#5a1f04" stroke-opacity=".5" stroke-width="${g}"/></g>`;
}
function zycie() { // jedno serce maga: ubywa z niego żywicy
  podzialSerca(S.mag.max); const h = max(0, S.mag.hp); if (h === bylZyc) return; const z = $('zycie'), spadlo = h < bylZyc; bylZyc = h;
  z.setAttribute('aria-label', 'Życie: ' + h);
  /* pod spodem pusta oprawa, na niej serce z pęknięciami, przycięte do poziomu żywicy: ubywa jej przy każdym ciosie, a puste jest dopiero po ostatnim */
  const f = min(1, h / S.mag.max), et = min(2, floor((1 - f) * 5 + 1e-6)), X = 12 + 65 * (1 - f); z.classList.toggle('malo', h > 0 && h <= (PDR ? 4 : 2));
  z.querySelectorAll('img').forEach((i, n) => { i.hidden = !h ? n !== 5 : n !== et && !(n === 5 && f < 1); i.style.zIndex = n === 5 ? 0 : 1; if (n === et) i.style.clipPath = i.style.webkitClipPath = f < 1 ? `polygon(${FALA.map(([a, b]) => a + '% ' + (X + b) + '%').join()},100% 100%,0 100%)` : ''; });
  if (spadlo) { z.classList.remove('bol'); void z.offsetWidth; z.classList.add('bol'); }
}

let bylIle = -1;
function zycieBossa() { // w walce z bossem tabliczka drogi ustępuje miejsca jego życiu
  const l = S.wrogowie.filter(w => w.m.boss && !w.pada), b = l[0], e = $('droga'), li = e.lastElementChild; if (!li) return; if (b) for (const w of l) { if (!w.wPasku) { w.wPasku = 1; S.maxB = (S.maxB || 0) + w.max; } } else S.maxB = 0; const v = b ? round(l.reduce((a, w) => a + max(0, w.hp), 0) / S.maxB * 250) / 250 : 1; /* kilku bossów naraz ma wspólny pasek */ if (li.hp === v && li.bo === !!b) return; li.hp = v; li.bo = !!b; li.style.setProperty('--hp', v); li.style.setProperty('--br', v > .03 && v < .97 ? 1 : 0); e.classList.toggle('bije', !!b);
}
function kasa() { // ile monet ma mag; sakiewka podskakuje, gdy coś do niej wpada
  const e = $('monety'), w = tryb !== 'gra' && tryb !== 'pauza' && !Przej.wchodzi; if (e.hidden !== w) e.hidden = w; if (S.ile === bylIle) return; const wiecej = S.ile > bylIle; bylIle = S.ile; e.querySelector('b').textContent = S.ile; e.setAttribute('aria-label', 'Monety: ' + S.ile); if (wiecej) { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); }
}

/* ---------- pętla ---------- */
let bylo = 0;
function petla(t) { requestAnimationFrame(petla); let dt = min(.05, (t - bylo) / 1000 || 0); Logi.klatka(t - bylo); bylo = t; Duo.tik(dt); Nowi.tik(dt); Dzwieki.promien(); if (pauza || Duo.milczy || wczytuje || !dociagniete || !$('start').hidden || !$('egz').hidden) return; // menu główne i ekrany Egzaminu to osobne obrazy, gra pod nimi odpoczywa (inaczej słychać spod nich walkę)
  kasa(); zycieBossa(); Kom.zegar(); guziki(); rysGalke(); document.body.classList.toggle('wstep', !!(S.wst && S.wst.op)); document.body.classList.toggle('w_drodze', !!PDR && (tryb === 'gra' || Przej.wchodzi)); if (tryb === 'kram' || tryb === 'sklep' || tryb === 'oferta' || tryb === 'ognisko' || tryb === 'tablica' || tryb === 'stolik' || tryb === 'rozdzka' || tryb === 'pauza' && !Duo.biegnie()) { if (tryb === 'sklep' || tryb === 'pauza' || tryb === 'rozdzka') rysuj(); else if (Przej.plansza) { S.t += dt; if (S.ogn) S.ogn.t += dt; for (const o of S.rzeczy) if (o.tr !== undefined) o.tr += dt; rysuj(); } /* pozostałe ekrany zasłaniają planszę w całości, tylko przy otwieraniu widać ją jeszcze chwilę */ if (PDR) zycie(); return; } if (S.wolno > 0 && !Duo.trwa) { S.wolno -= dt; dt *= .4; } /* ostatni cios w bossa widać w zwolnionym tempie */ while (dt > 0) { krok(min(dt, .017)); dt -= .017; } rysuj(); if (tryb !== 'wybor') zycie(); }
const poLadowaniu = ladowanie();
const czcionki = document.fonts && document.fonts.load ? Promise.race([Promise.all(['600', '700', '800'].map(w => document.fonts.load(w + ' 18px Texturina', 'Podróż ąęłż'))).catch(() => {}), new Promise(r => setTimeout(r, 4000))]) : 0; // bez czcionki gra też ruszy
laduj().then(() => { Zaraz.start(); grzejOkna(['ui_opcje', 'suwak']); return rozpakuj(MENU); }).then(() => czcionki).then(() => document.readyState === 'loading' && new Promise(r => document.addEventListener('DOMContentLoaded', r)) /* obrazki z pamięci potrafią wyprzedzić ostatnie skrypty (opcje.js) */).then(() => { robCien(); rozmiar(); zaznacz(); podrozStart(); dociagnij().catch(() => {}); if (Q.has('pokoj')) dociagnij().then(() => graj(start)); else { wybor(); pokazStart(); } requestAnimationFrame(petla); return poLadowaniu; }).then(koniecLadowania).then(() => { Logi.start(); magazyn(); Zapis.trwaly(); })
  .catch(e => { console.error(e); figStraz.nie(e); }); // napis i guzik: strażnik w index.html
