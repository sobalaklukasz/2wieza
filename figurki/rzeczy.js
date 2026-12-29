'use strict';
/* Rzeczy z Podróży i Egzaminu: sześćdziesiąt do noszenia (sześć rzadkości, po dziesięć w każdej i po dziesięć na każde miejsce na postaci) i osiem na stół z kośćmi.
   Rzecz to tylko lista efektów z liczbami na poziomy I, II i III. Opis składa się sam z EF, a grę zmieniają miejsca, które pytają rz('efekt').
   Ładuje się przed sklep.js. Obrazek rzeczy: g/t_<id>.webp. */
const KOLR = ['', '#cfc8b8', '#7fc957', '#57aef0', '#b57bf0', '#ff9a3c', '#ffd84a']; // kolor rzadkości
const RZECZY = { // id: [nazwa, miejsce, rzadkość, efekty]
  lisc: ['Liść dębu', 'kap', 1, { zasieg: [8, 16, 24] }], guzik: ['Stary guzik', 'kap', 1, { sila: [6, 12, 18] }],
  koralik: ['Korale', 'szyja', 1, { zycie: [1, 2, 3] }], muszelka: ['Muszelka', 'szyja', 1, { unik: [8, 16, 24] }],
  sakiewka: ['Sakiewka', 'pas', 1, { mon: [15, 25, 35] }], marchewka: ['Marchewka', 'pas', 1, { tempo: [6, 12, 18] }],
  tarcza: ['Pokrywka', 'plecy', 1, { kule: [25, 34, 50] }], kocyk: ['Kocyk', 'plecy', 1, { kocyk: [4, 3, 2] }],
  kapcie: ['Kapcie', 'buty', 1, { krok: [8, 16, 24] }], worek: ['Worek', 'szop', 1, { magnes: [1, 1, 1], mon: [0, 15, 30] }],

  dzwonek: ['Dzwonek', 'kap', 2, { stop: [1, 1.5, 2] }], szpilka: ['Szpilka', 'kap', 2, { kryt: [6, 9, 12] }],
  bursztyn: ['Bursztyn', 'szyja', 2, { zycie: [2, 3, 4] }], kiel: ['Wilczy kieł', 'szyja', 2, { pierw: [50, 75, 100] }],
  kostka: ['Kostka do gry', 'pas', 2, { darmo: [1, 2, 3] }], wachlarz: ['Wachlarz', 'plecy', 2, { pchn: [12, 19, 26] }],
  buty: ['Stare buty', 'buty', 2, { krok: [15, 22, 30] }], kalosze: ['Kalosze', 'buty', 2, { unik: [12, 17, 22] }],
  miska: ['Miska', 'szop', 2, { szMon: [4, 6, 8] }], gwizdek: ['Gwizdek', 'szop', 2, { guz: [20, 27, 35] }],

  pioro: ['Pióro sowy', 'kap', 3, { zasieg: [20, 30, 40] }], czosnek: ['Czosnek', 'szyja', 3, { unik: [20, 30, 40] }],
  papryczka: ['Papryczka', 'pas', 3, { tempo: [20, 25, 30] }], klepsydra: ['Klepsydra', 'pas', 3, { guz: [30, 40, 50] }],
  ksiega: ['Mądra księga', 'plecy', 3, { reakZ: [30, 45, 60] }], lustro: ['Pęknięte lustro', 'plecy', 3, { kule: [50, 67, 75] }],
  raki: ['Kolczaste buty', 'buty', 3, { kolce: [30, 45, 60] }], trampki: ['Trampki', 'buty', 3, { bieg: [20, 28, 36] }],
  kaczka: ['Kaczka', 'szop', 3, { skok: [1, 2, 3] }], proca: ['Proca', 'szop', 3, { proca: [3, 2, 1.5] }],

  swieczka: ['Świeczka', 'kap', 4, { zar: [5, 7.5, 10] }], gwiazdka: ['Gwiazda', 'kap', 4, { pelny: [30, 42, 55] }],
  ksiezyc: ['Kamień księżyca', 'szyja', 4, { reak: [40, 60, 80] }], kropla: ['Czerwona kropla', 'szyja', 4, { krew: [10, 8, 6] }],
  kula: ['Mętna kula', 'pas', 4, { sila: [35, 50, 65], zycie: [-1, -1, -1] }], mlotek: ['Młotek', 'pas', 4, { boss: [35, 50, 65] }],
  armata: ['Fajerwerki', 'plecy', 4, { wyb: [1, 1.5, 2] }], kolczan: ['Kołczan', 'plecy', 4, { drugi: [25, 35, 45] }],
  lyzwy: ['Łyżwy', 'buty', 4, { mroz: [115, 145, 180] }], trabka: ['Trąbka', 'szop', 4, { stop: [2.5, 3.2, 4] }],

  rogi: ['Rogi', 'kap', 5, { ranny: [40, 55, 70] }], oko: ['Trzecie oko', 'kap', 5, { kryt: [15, 20, 25] }],
  medalion: ['Medalion', 'szyja', 5, { blok: [1, 2, 3] }], slonce: ['Słońce', 'szyja', 5, { powal: [1, 2, 3] }],
  fiolka: ['Fiolka', 'pas', 5, { trut: [6, 9, 12] }], peleryna: ['Peleryna', 'plecy', 5, { unik: [35, 42, 50] }],
  ciezkie: ['Ciężkie buty', 'buty', 5, { stoj: [45, 60, 75] }], wiatrowe: ['Buty wiatru', 'buty', 5, { krok: [35, 45, 55] }],
  bomba: ['Bomba', 'szop', 5, { bomba: [5, 4, 3] }], helm: ['Miód', 'szop', 5, { zycie: [5, 6, 8] }],

  korona: ['Korona', 'kap', 6, { sila: [50, 65, 80] }], feniks: ['Łza feniksa', 'szyja', 6, { ratuje: [3, 5, 8] }],
  zegar: ['Zegar', 'pas', 6, { tempo: [40, 45, 50] }], butelka: ['Burza w butelce', 'pas', 6, { piorun: [3, 2.5, 2] }],
  jajo: ['Smocze jajo', 'plecy', 6, { meteor: [6, 5, 4] }], totem: ['Latarnia duszka', 'plecy', 6, { totem: [1, 1.5, 2] }],
  ogniste: ['Ogniste buty', 'buty', 6, { slad: [1, 1.5, 2] }], cienia: ['Buty cienia', 'buty', 6, { niet: [2.5, 3.2, 4] }],
  zkaczka: ['Złota kaczka', 'szop', 6, { skok: [3, 4, 5], sila: [15, 20, 25] }], rozga: ['Różdżka szopa', 'szop', 6, { szCzar: [1.4, 1.1, .8] }],

  // rzeczy na stół: nie nosi ich nikt, leżą przy kościach i zmniejszają udział losu; kubki dają przerzuty, szkatułka większy wybór kości, farby takie same ścianki, a kowadła łączą różne żywioły; każda działa trochę inaczej
  kubas: ['Obity kubek', 'stol', 2, { rzuty: [1, 2, 3] }], zapasfarb: ['Zapas farb', 'stol', 3, { scianki: [1, 2, 3] }], kowadelko: ['Kowadełko', 'stol', 3, { kow: [1, 2, 3] }],
  gestafarba: ['Gęsta farba', 'stol', 4, { scianki: [1, 2, 2], rzuty: [1, 1, 2] }], szkatulka: ['Szkatułka', 'stol', 4, { wybor: [1, 2, 2], rzuty: [0, 0, 1] }],
  szuler: ['Kubek szulera', 'stol', 5, { rzuty: [2, 3, 4], wybor: [1, 1, 2] }], zkowadlo: ['Złote kowadło', 'stol', 5, { kow: [2, 3, 4], rzuty: [1, 1, 2] }],
  skrzyniafarb: ['Skrzynia farb', 'stol', 6, { scianki: [2, 3, 3], wybor: [1, 1, 2] }]
};
const lp = v => String(v).replace('.', ',');
const EF = { // opis efektu: liczba albo trzy zdania na trzy poziomy
  sila: v => `czary +${v}%`, tempo: v => `czary ${v}% szybsze`, zasieg: v => `zasięg +${v}%`, krok: v => `mag biega ${v}% szybciej`, zycie: v => v > 0 ? `życie +${v}` : `życie −${-v}`, mon: v => `monety +${v}%`, magnes: v => 'przyciąga monety', darmo: v => ['jedna gra u kupca za darmo', 'dwie gry u kupca za darmo', 'trzy gry u kupca za darmo'][v - 1],
  unik: v => `${v}% ciosów nie boli`, kule: v => `zatrzymuje ${v}% kul`, kryt: v => `${v}% czarów bije potrójnie`, reak: v => `comba +${v}%`, reakZ: v => `zasięg comb +${v}%`, guz: v => `przyciski wracają ${v}% szybciej`,
  boss: v => `czary +${v}% na bossa`, pelny: v => `czary +${v}% przy pełnym życiu`, ranny: v => `czary +${v}%, gdy mało życia`, bieg: v => `czary +${v}% w biegu`, stoj: v => `czary +${v}%, gdy mag stoi`, pierw: v => `pierwszy cios we wroga +${v}%`,
  skok: v => `czar skacze na ${v} ${v < 2 ? 'wroga' : 'wrogów'}`, drugi: v => `${v}% czarów leci podwójnie`, krew: v => `co ${v}. zabity wróg leczy`, powal: v => `po walce wraca ${v} ${v < 2 ? 'życie' : 'życia'}`, kocyk: v => `co ${v} walki wraca 1 życie`,
  blok: v => v < 2 ? 'pierwszy cios w walce nie boli' : `${v} pierwsze ciosy w walce nie bolą`, stop: v => `na starcie wrogowie stoją ${lp(v)} s`, niet: v => `po ciosie nic nie boli przez ${lp(v)} s`, szMon: v => `szop znajduje ${v} ${v < 5 ? 'monety' : 'monet'} po walce`,
  /* rzeczy na stół mówią, ile jest razem; r: zdanie krótsze, bo rzecz robi dwie rzeczy naraz albo kupiec mówi o następnej sztuce */
  rzuty: (v, r) => r ? `${v} ${v < 2 ? 'przerzut' : v < 5 ? 'przerzuty' : 'przerzutów'}` : `przy stole przerzucasz kości ${v} ${v < 2 ? 'raz' : 'razy'}`, wybor: (v, r) => r ? `${v} kości do wyboru` : `po arenie wybierasz z ${v} kości`,
  scianki: (v, r) => (r ? '' : 'nowe kości mają ') + (v < 5 ? `${v} takie same ścianki` : `${v} takich samych ścianek`), kow: (v, r) => (r ? '' : 'przy stole ') + `${v} ${v < 2 ? 'raz' : 'razy'} łączysz różne żywioły`,
  proca: v => `szop strzela co ${lp(v)} s`, bomba: v => `szop rzuca bombę co ${v} s`, piorun: v => `co ${lp(v)} s piorun bije wroga`, meteor: v => `co ${v} s spada meteor`,
  wyb: ['pokonani wybuchają', 'wybuch o 50% mocniejszy', 'wybuch 2 razy mocniejszy'], kolce: ['kto dotknie maga, obrywa', 'obrywa o połowę mocniej', 'obrywa 2 razy mocniej'], zar: ['wrogowie obok maga płoną', 'płoną o połowę mocniej', 'płoną 2 razy mocniej'],
  mroz: ['wrogowie obok maga zwalniają', 'zwalniają z daleka', 'zwalniają z bardzo daleka'], pchn: ['czary odpychają wrogów', 'odpychają mocniej', 'odpychają bardzo mocno'], trut: ['czary trują', 'trują o połowę mocniej', 'trują 2 razy mocniej'],
  ratuje: ['raz ratuje przed śmiercią', 'wraca wtedy więcej życia', 'wraca wtedy całe życie'], totem: ['w walce pomaga wielki duszek', 'duszek bije o połowę mocniej', 'duszek bije 2 razy mocniej'],
  slad: ['za magiem zostaje ogień', 'ogień parzy o połowę mocniej', 'ogień parzy 2 razy mocniej'], szCzar: ['szop też rzuca czary', 'szop czaruje częściej', 'szop czaruje bez przerwy']
};
const GDZIE = {}, POZR = {}, RZAD = {}; // miejsce, opisy trzech poziomów i rzadkość każdej rzeczy
const STOL = { rzuty: [1, 99], wybor: [3, 5], scianki: [3, 6], kow: [0, 99] }, naStole = (e, v) => max(0, min(STOL[e][1], STOL[e][0] + v + egz(e))); // ile tego jest bez żadnej rzeczy i ile może być najwięcej (to samo liczy kosci.js); razem z klątwą, postacią i wyzwaniem
const opisSt = (k, n, krotko) => { const f = RZECZY[k][3], l = Object.keys(f).filter(e => f[e][n]); return l.map(e => EF[e](naStole(e, f[e][n]), krotko || l.length > 1)).join(', '); }, opisKr = (k, n) => GDZIE[k] === 'stol' ? opisSt(k, n, 1) : POZR[k][n]; // opisKr: do dopisku „Druga sztuka: …”
for (const [k, [, m, r, ef]] of Object.entries(RZECZY)) { GDZIE[k] = m; RZAD[k] = r; if (m === 'stol') { POZR[k] = Object.defineProperties([], Object.fromEntries([0, 1, 2].map(n => [n, { get: () => opisSt(k, n) }]))); continue; } POZR[k] = [0, 1, 2].map(n => Object.entries(ef).map(([e, v]) => v[n] ? typeof EF[e] === 'function' ? EF[e](v[n]) : EF[e][n] : '').filter(Boolean).join(', ')); }
const SZYBKA = { kaczka: { skok: 1 }, kula: { sila: 25, zycie: -1 }, papryczka: { tempo: 20 }, buty: { krok: 15 }, klepsydra: { guz: 30 }, bursztyn: { zycie: 2 } }; // te same rzeczy w szybkiej walce, bez poziomów
const rz = e => { let s = 0; for (const k of przedmioty) s += PDR ? RZECZY[k]?.[3][e]?.[lvR(k) - 1] || 0 : SZYBKA[k]?.[e] || 0; if (PDR && PDR.egz && efE[e]) s = ODSTEP.includes(e) && s ? min(s, efE[e]) : s + efE[e]; return s; }; // ile danego efektu daje wszystko, co mag i szop mają na sobie
const uzyteczna = k => { const e = RZECZY[k][3]; return !(PDR.egz && Object.keys(e).every(q => ODSTEP.includes(q) && efE[q] && efE[q] <= e[q][min(2, lvR(k))]) /* wyzwanie robi to samo i częściej */ || GDZIE[k] === 'kap' && PDR.egz && LYSI.includes(PDR.egz.p) || e.guz && !PDR.guz || (e.reak || e.reakZ) && (PDR.ob < 2 || egz('bezcomb')) || e.bieg && PDR.egz && PDR.egz.p === 'drzemislawa' || e.unik && rz('unik') >= 65 || GDZIE[k] === 'stol' && (!PDR.kosci || !Object.keys(e).some(q => { const n = lvR(k); return naStole(q, e[q][min(2, n)]) > naStole(q, n ? e[q][n - 1] : 0); })) /* gdy klątwa albo wyzwanie doszło już do granicy, następny poziom nic nie zmieni */); }; // nie proponujemy tego, co jeszcze nic nie da
function losRzeczy(ile, bez = []) { // skrzynia: im dalsza kraina, tym rzadsze rzeczy
  const l = []; for (let i = 0; i < 40 && l.length < ile; i++) { const r = min(6, 1 + floor(random() * 3) + floor(KR() / 2)), k = losZ(Object.keys(RZECZY).filter(q => RZAD[q] === r && wolnaRzecz(q) && !T[q].minus && !l.includes(q) && !bez.includes(q))); if (k) l.push(k); } return l;
}

/* ---------- co rzeczy robią w walce ---------- */
const mocRz = () => (1 + .55 * KR()) * (1 + rz('sila') / 100);
const warunki = () => { const m = S.mag; return (m.hp >= m.max ? rz('pelny') : 0) + (m.hp <= m.max / 2 ? rz('ranny') : 0) + (m.idzie ? rz('bieg') : rz('stoj')); }; // dodatek do siły czaru zależny od tego, co robi mag
const naWroga = w => 1 + ((w.m.boss ? rz('boss') : 0) + (w.tkn ? 0 : rz('pierw'))) / 100;
function trafRzeczy(w) { // przy każdym bezpośrednim trafieniu
  const t = rz('trut'), p = rz('pchn'); if (t) zatruj(w, t * (1 + .3 * KR())); if (p && !(w.pchCd > S.t)) { w.pchCd = S.t + .4; pchnij(w, atan2(w.y - S.mag.y, w.x - S.mag.x), p); }
}
function kolceRz(w) { const v = rz('kolce'); if (!v || !w || !zywy(w) || odl(w, S.mag) > 130) return; traf(w, v * mocRz(), sign(w.x - S.mag.x) || 1); pchnij(w, atan2(w.y - S.mag.y, w.x - S.mag.x), 40); }
function ratujeRz() { // raz po każdym starcie mag nie umiera
  const v = rz('ratuje'), m = S.mag; const E = PDR.egz; if (!v || S.wskrz || E && E.wskrz === E.f + 1) return false; S.wskrz = 1; if (E) E.wskrz = E.f + 1; /* raz na biom, także po odświeżeniu strony */ m.hp = min(m.max, v > 7 ? m.max : v); m.nietyk = 3; S.kulki = []; krag(m, 'rea', 150, { a: '#ff9a3c', b: '#fff0b0', d: .7 }); iskierki(m, ['#ffb84a', '#ff7a2c', '#fff0b0'], 22); dzw('dar'); dzw('wybuch'); return true;
}
function rzPoWalce() {
  for (let i = rz('powal'); i > 0; i--) lecz(1); const k = rz('kocyk'); if (k && (PDR.kocN = (PDR.kocN || 0) + 1) % k === 0) lecz(1);
  for (let n = rz('szMon'); n > 0; n -= 3) S.monety.push({ ile: min(3, n), x: S.szop.x, y: S.szop.y, vx: los(-60, 60), vy: los(-40, 40), z: 24, vz: los(90, 170), t: 0 });
}
function rzutSzopa(b, cel) { const s = S.szop; bujnij(s, 9); S.zetony.push({ b: { k: 'szop', dl: 17, dod: [], zas: 1, nr: 9, ...b }, x: s.x, y: s.y - 2, z: 30, cel, v: b.v || 320, kat: atan2(cel.y - s.y, cel.x - s.x), byl: [], skoki: b.skoki || 0, przebija: b.przebija || 1, sila: b.sila, t: 0 }); }
const SZC = { ogien: { wybuch: 50, pali: 2, zar: 5 }, piorun: { skoki: 2 }, zimno: { mroz: 1.1, prog: 2 }, kamien: { przebija: 3 } };
function krokEfektow(dt, p) {
  if (!przedmioty.length && !(PDR && PDR.egz)) return; const m = S.mag, T_ = S.rzT ??= {}, bitwa = S.wrogowie.some(w => zywy(w) && !w.kukla), W_ = bitwa && !m.pada;
  if (p.fale.length && p.stan === 'walka' && !czekaNaRune(p) && S.rzP !== p) { S.rzP = p; S.rzB = 0; const v = rz('stop'); S.stopV = v; S.stopDo = v ? S.t + 1.2 + v : 0; }
  const co = (e, f) => { const v = rz(e); if (!v || !W_) return; if ((T_[e] = min(T_[e] ?? v * .4, v) - dt) <= 0) T_[e] = f(v) === false ? .15 : v; };
  const blisko = (z, r) => S.wrogowie.filter(w => zywy(w) && !w.kukla && odl(w, z) < r).sort((a, b) => odl(a, z) - odl(b, z))[0];
  co('proca', () => { const c = blisko(S.szop, 330); if (!c) return false; rzutSzopa({ img: 'po_skala', sila: 32 * mocRz(), v: 360 }, c); dzw('zryw'); });
  co('bomba', () => { const c = blisko(S.szop, 330); if (!c) return false; rzutSzopa({ img: 't_bomba', dl: 26, sila: 62 * mocRz(), v: 250, wybuch: 66, pali: 2, zar: 3 * (1 + .3 * KR()) }, c); dzw('zryw'); });
  co('szCzar', () => { const c = blisko(S.szop, 330), l = runyMaga(), k = l[(S.szN = (S.szN || 0) + 1) % l.length], o = W[k]; if (!c || !o) return false; rzutSzopa({ img: o.img, kl: o.kl, gl: o.gl, dl: o.dl * .7, toczy: o.toczy, sila: 34 * mocRz(), v: 360, ...SZC[k] }, c); dzw(k); }); // szop powtarza po kolei żywioły maga, w prostszej wersji
  co('piorun', () => { const c = blisko(m, 330); if (!c) return false; rN = 8; rK = '#ffd84a'; const q = miejsceRe(c, 58); zjawa('re_piorun_swiatlo_wiatr', q.x, q.y, 58, .6, { spada: .1 }); traf(c, 90 * mocRz(), 1); if (!c.pada && raz(c, 'r')) c.porazenie = max(c.porazenie, c.m.boss ? .2 : .6); dzw('piorun'); });
  co('meteor', () => { const c = grupa(); if (!c) return false; rN = 7; rK = '#ff9a3c'; const q = miejsceRe(c, 64), s = 70 * mocRz(); zjawa('re_kamien_ogien_ogien', q.x, q.y, 64, .8, { spada: .34, skos: 1, kon1() { krag(this, 'ogien', 34, { re: 1 }); wkolo(c, 95, s, { pali: 3, zar: 4 * (1 + .3 * KR()) }); dzw('bum'); } }); });
  const z = rz('zar'); if (z && W_ && (T_.zar = (T_.zar || 0) - dt) <= 0) { T_.zar = .5; for (const w of wZasiegu(m, 105)) if (!w.kukla) podpal(w, 1.1, z * (1 + .3 * KR())); }
  const s = rz('slad'); if (s && W_ && m.idzie && (T_.slad = (T_.slad || 0) - dt) <= 0) { T_.slad = .26; dajChmure({ typ: 'zar', x: m.x, y: m.y + 3, r: 30, t: 0, d: 2.2, ogn: 1, sila: 3.4 * s * mocRz() }); }
  const t = rz('totem'); if (t && W_ && !S.duszki.some(d => d.totem) && (T_.totem = (T_.totem || 0) - dt) <= 0) { T_.totem = 3; const x = m.x - 44; S.duszki.push(fig(nowyDuszek(), wolno(x, m.y, 14) ? x : m.x, m.y, { b: { k: 'natura', sila: 16 * t * mocRz(), zyje: 30, dod: [] }, totem: 1, zyje: 30, czeka: .1, t: .05, waga: 1.5, sk: 1.45 })); dzw('natura'); }
}
function rysRzeczyNaZiemi(lista) { // delikatna poświata pod magiem, gdy rzecz działa dookoła niego
  if (rz('zar')) blaskP(S.mag.x, S.mag.y, 108, '#ff9a3c', .36 + .06 * sin(S.t * 5)); const z = rz('mroz'); if (z) blaskP(S.mag.x, S.mag.y, z, '#8fd0ff', .34);
  for (const c of S.chmury) if (c.ogn && c.t > 0) { const n = floor(S.t * 10 + c.x) % 8, W_ = 30, H = W_ * 384 / 288, al = min(1, c.t / .2) * min(1, (c.d - c.t) / .5); if (al > 0) lista.push([c.y, () => { g.globalAlpha = al; g.drawImage(I.ogien_k, n % 4 * 288, floor(n / 4) * 384, 288, 384, c.x - W_ / 2, c.y + 4 - H, W_, H); g.globalAlpha = 1; }]); } // ślad Ognistych butów: te same malowane klatki co w ognisku
}
