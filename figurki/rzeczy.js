'use strict';
/* Rzeczy z Podróży i Egzaminu: dwadzieścia cztery do noszenia i trzy na stół z kośćmi.
   Zasady autora (2026-12-29): są cztery statystyki: obrażenia, szybkość ataku, szybkość chodzenia i życie. Statystyki podnosi koło u kupca (kupcy.js), a każda rzecz ma swoją moc, którą widać w walce.
   Rzeczy się nie łączą i nie mają poziomów: nowa zastępuje starą.
   Grę zmieniają miejsca, które pytają rz('efekt'). Ładuje się przed sklep.js. Obrazek rzeczy: g/t_<id>.webp. Obrazki rzeczy, których już nie ma w grze, zostały w g/. */
const STATY = { // o: ile daje jeden klejnot (procent, a przy życiu punkty), ik: obrazek, kol: poświata na półce kupca
  zycie: { n: 'Życie', o: 3, ik: 'w_serce0', kol: '#ff8a2c' }, sila: { n: 'Obr', o: 20, ik: 'sy_sila', kol: '#f0563c' },
  tempo: { n: 'Szybkość ataku', o: 10, ik: 't_zegar', kol: '#ffd84a' }, krok: { n: 'Szybkość chodzenia', o: 10, ik: 'sy_krok', kol: '#5cc8ff' }
};
const ZYC = 12; // tyle życia ma mag na starcie Przygody i Egzaminu
const KLEJ = 6; // tyle klejnotów mieści statystyka, bo tyle jest miejsc na rzeczy
const RZECZY = { // id: [nazwa, miejsce, statystyka, moc, opis mocy]
  korona: ['Korona', 'kap', 'zycie', { reak: 40, reakZ: 30 }, 'comba są większe i mocniejsze'], swieczka: ['Świeczka', 'kap', 'sila', { zar: 5 }, 'wrogowie obok maga płoną'],
  oko: ['Trzecie oko', 'kap', 'tempo', { kryt: 15 }, 'niektóre czary biją potrójnie'], pioro: ['Pióro sowy', 'kap', 'krok', { zasieg: 20 }, 'czary lecą dalej'],

  medalion: ['Medalion', 'szyja', 'zycie', { blok: 1 }, 'pierwszy cios w walce nie boli'], kropla: ['Czerwona kropla', 'szyja', 'sila', { krew: 10 }, 'co 10. zabity wróg leczy'],
  slonce: ['Słońce', 'szyja', 'tempo', { ranny: 40 }, 'czary są mocniejsze, gdy masz mało życia'], feniks: ['Łza feniksa', 'szyja', 'krok', { ratuje: 6 }, 'raz w każdej krainie ratuje życie'],

  fiolka: ['Fiolka', 'pas', 'zycie', { trut: 6 }, 'czary trują'], mlotek: ['Młotek', 'pas', 'sila', { pchn: 19 }, 'czary odpychają wrogów'],
  klepsydra: ['Klepsydra', 'pas', 'tempo', { stop: 2 }, 'na starcie walki wrogowie stoją'], butelka: ['Burza w butelce', 'pas', 'krok', { piorun: 3 }, 'co 3 sekundy piorun bije wroga'],

  totem: ['Latarnia duszka', 'plecy', 'zycie', { totem: 1 }, 'w walce pomaga duszek'], jajo: ['Smocze jajo', 'plecy', 'sila', { meteor: 6 }, 'co 6 sekund spada meteor'],
  kolczan: ['Kołczan', 'plecy', 'tempo', { drugi: 25 }, 'niektóre czary lecą podwójnie'], armata: ['Fajerwerki', 'plecy', 'krok', { wyb: 1 }, 'pokonani wrogowie wybuchają'],

  raki: ['Kolczaste buty', 'buty', 'zycie', { kolce: 30 }, 'kto dotknie maga, obrywa'], ogniste: ['Ogniste buty', 'buty', 'sila', { slad: 1 }, 'za magiem zostaje ogień'],
  cienia: ['Buty cienia', 'buty', 'tempo', { niet: 2.5 }, 'po ciosie przez chwilę nic nie boli'], lyzwy: ['Łyżwy', 'buty', 'krok', { mroz: 115 }, 'wrogowie obok maga zwalniają'],

  kaczka: ['Kaczka', 'szop', 'zycie', { skok: 1 }, 'czar skacze na drugiego wroga'], bomba: ['Bomba', 'szop', 'sila', { bomba: 5 }, 'szop rzuca bomby'],
  rozga: ['Różdżka szopa', 'szop', 'tempo', { szCzar: 1.4 }, 'szop też rzuca czary'], worek: ['Worek', 'szop', 'krok', { magnes: 1 }, 'monety same lecą do maga'],

  // rzeczy na stół: nie nosi ich nikt, leżą przy kościach i zmieniają tylko kości (kosci.js i stol.js)
  szkatulka: ['Szkatułka', 'stol', '', { wybor: 2 }, 'po arenie masz więcej kości do wyboru'], zkowadlo: ['Złote kowadło', 'stol', '', { dorzut: 1 }, 'po połączeniu dostajesz też losowy mocniejszy żywioł'],
  kostka: ['Znaczona kostka', 'stol', '', { inny: 1 }, 'po przerzucie zawsze wypada inny żywioł']
};
const GDZIE = { kula: 'pas', papryczka: 'pas', buty: 'buty', bursztyn: 'szyja' }, STAT = {}, OPR = {}; // miejsce, statystyka i opis każdej rzeczy; na początku rzeczy, które są tylko w szybkiej walce
const STATY_RZ = false; // autor, 2027-01-01: „usuń z przedmiotów statystyki”. Statystyki daje tylko koło u kupca, a rzecz ma samą moc. Nazwy statystyk w RZECZY zostały, żeby dało się to cofnąć jednym słowem
for (const k in RZECZY) { [, GDZIE[k], STAT[k], , OPR[k]] = RZECZY[k]; if (!STATY_RZ) STAT[k] = ''; }
const SZYBKA = { kaczka: { skok: 1 }, kula: { sila: 25, zycie: -1 }, papryczka: { tempo: 20 }, buty: { krok: 15 }, klepsydra: { guz: 30 }, bursztyn: { zycie: 2 } }; // rzeczy w szybkiej walce
const rz = e => { let s = 0; for (const k of przedmioty) { const r = PDR && RZECZY[k]; s += PDR ? r ? (r[3][e] || 0) + (STAT[k] === e ? STATY[e].o : 0) : 0 : SZYBKA[k]?.[e] || 0; } if (PDR && PDR.dok && STATY[e]) s += (PDR.dok[e] || 0) * STATY[e].o; if (PDR && PDR.egz && efE[e]) s = ODSTEP.includes(e) && s ? min(s, efE[e]) : s + efE[e]; return s; }; // ile danego efektu daje wszystko, co mag i szop mają na sobie, a w Egzaminie też klątwy, postać i kraina
const klej = e => max(-KLEJ, (e === 'zycie' ? pelnia() - ZYC : rz(e)) / STATY[e].o); // ile klejnotów ma teraz statystyka; klątwa albo wada bohatera może zejść poniżej zera, a statystyki za monety mogą dać więcej niż sześć
const dokupione = () => PDR && PDR.dok ? Object.values(PDR.dok).reduce((a, b) => a + b, 0) : 0; // ile statystyk gracz kupił za monety w tej Przygodzie albo w tym Egzaminie (kupcy.js)
const klejPo = (e, k) => { const a = przedmioty; przedmioty = [...a.filter(q => GDZIE[q] !== GDZIE[k]), k]; const v = klej(e); przedmioty = a; return v; }; // ile by miała po założeniu rzeczy k
const pokS = (e, v) => e === 'zycie' ? String(max(1, Math.round(v))) : (v = Math.round(e === 'tempo' ? min(60, v) : v), (v < 0 ? '−' : v ? '+' : '') + abs(v) + '%'), ileStat = e => pokS(e, e === 'zycie' ? pelnia() : rz(e)), zKlej = (e, k) => pokS(e, (e === 'zycie' ? ZYC : 0) + k * STATY[e].o); // liczba przy statystyce: punkty życia albo procent, na starcie 0%; zKlej: z liczby klejnotów
const uzyteczna = k => { const e = RZECZY[k][3], m = GDZIE[k]; return !(PDR.egz && Object.keys(e).every(q => ODSTEP.includes(q) && efE[q] && efE[q] <= e[q]) /* wyzwanie robi to samo i częściej */ || m === 'kap' && PDR.egz && LYSI.includes(PDR.egz.p) || e.reak && (PDR.ob < 2 || egz('bezcomb')) || m === 'stol' && !PDR.kosci || e.wybor && (Kosci.naStole() || egz('wybor') > 1) /* w Przygodzie nie ma już kości do wyboru */ || e.inny && Kosci.rzuty() < 1); }; // nie proponujemy tego, co jeszcze nic nie da

/* ---------- co rzeczy robią w walce ---------- */
const mocRz = () => (1 + .55 * KR()) * (1 + rz('sila') / 100);
const warunki = () => { const m = S.mag; return (m.hp >= m.max ? rz('pelny') : 0) + (m.hp <= m.max / 2 ? rz('ranny') : 0) + (m.idzie ? rz('bieg') : rz('stoj')); }; // dodatek do siły czaru zależny od tego, co robi mag
const naWroga = w => 1 + ((w.m.boss ? rz('boss') : 0) + (w.tkn ? 0 : rz('pierw'))) / 100;
function trafRzeczy(w) { // przy każdym bezpośrednim trafieniu
  const t = rz('trut'), p = rz('pchn'); if (t) zatruj(w, t * (1 + .3 * KR())); if (p && !(w.pchCd > S.t)) { w.pchCd = S.t + .4; pchnij(w, atan2(w.y - S.mag.y, w.x - S.mag.x), p); }
}
function kolceRz(w) { const v = rz('kolce'); if (!v || !w || !zywy(w) || odl(w, S.mag) > 130) return; traf(w, v * mocRz(), sign(w.x - S.mag.x) || 1); pchnij(w, atan2(w.y - S.mag.y, w.x - S.mag.x), 40); }
function ratujeRz() { // raz po każdym starcie mag nie umiera
  const v = rz('ratuje'), m = S.mag; const E = PDR.egz, D = E || PDR, kr = (E ? E.f : PDR.dal ? PDR.dal.n : PDR.kr) + 1; if (!v || S.wskrz || D.wskrz === kr) return false; S.wskrz = 1; D.wskrz = kr; /* raz na biom albo krainę, także po odświeżeniu strony; po porażce znowu działa (Dalej.smierc) */ m.hp = min(m.max, v > 7 ? m.max : v); m.nietyk = 3; S.kulki = []; krag(m, 'rea', 150, { a: '#ff9a3c', b: '#fff0b0', d: .7 }); iskierki(m, ['#ffb84a', '#ff7a2c', '#fff0b0'], 22); dzw('dar'); dzw('wybuch'); return true;
}
function rzPoWalce() {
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
  co('piorun', () => { const c = blisko(m, 330); if (!c) return false; rN = 8; rK = '#ffd84a'; const q = miejsceRe(c, 58); zjawa('re_piorun_swiatlo_wiatr', q.x, q.y, 58, .6, { spada: .1 }); traf(Zr(c, 'piorun'), 90 * mocRz(), 1); if (!c.pada && raz(c, 'r')) c.porazenie = max(c.porazenie, c.m.boss ? .2 : .6); dzw('piorun'); });
  co('meteor', () => { const c = grupa(); if (!c) return false; rN = 7; rK = '#ff9a3c'; const q = miejsceRe(c, 64), s = 70 * mocRz(); zjawa('re_kamien_ogien_ogien', q.x, q.y, 64, .8, { spada: .34, skos: 1, kon1() { krag(this, 'ogien', 34, { re: 1 }); wkolo(c, 95, s, { pali: 3, zar: 4 * (1 + .3 * KR()) }); dzw('bum'); } }); });
  const z = rz('zar'); if (z && W_ && (T_.zar = (T_.zar || 0) - dt) <= 0) { T_.zar = .5; for (const w of wZasiegu(m, 105)) if (!w.kukla) podpal(w, 1.1, z * (1 + .3 * KR())); }
  const s = rz('slad'); if (s && W_ && m.idzie && (T_.slad = (T_.slad || 0) - dt) <= 0) { T_.slad = .26; dajChmure({ typ: 'zar', x: m.x, y: m.y + 3, r: 30, t: 0, d: 2.2, ogn: 1, sila: 3.4 * s * mocRz() }); }
  const t = rz('totem'); if (t && W_ && !S.duszki.some(d => d.totem) && (T_.totem = (T_.totem || 0) - dt) <= 0) { T_.totem = 3; const x = m.x - 44; S.duszki.push(fig(nowyDuszek(), wolno(x, m.y, 14) ? x : m.x, m.y, { b: { k: 'natura', sila: 16 * t * mocRz(), zyje: 30, dod: [] }, totem: 1, zyje: 30, czeka: .1, t: .05, waga: 1.5, sk: 1.45 })); dzw('natura'); }
}
function rysRzeczyNaZiemi(lista) { // delikatna poświata pod magiem, gdy rzecz działa dookoła niego
  if (rz('zar')) blaskP(S.mag.x, S.mag.y, 108, '#ff9a3c', .36 + .06 * sin(S.t * 5)); const z = rz('mroz'); if (z) blaskP(S.mag.x, S.mag.y, z, '#8fd0ff', .34);
  for (const c of S.chmury) if (c.ogn && c.t > 0) { const n = floor(S.t * 10 + c.x) % 8, W_ = 30, H = W_ * 384 / 288, al = min(1, c.t / .2) * min(1, (c.d - c.t) / .5); if (al > 0) lista.push([c.y, () => { g.globalAlpha = al; g.drawImage(I.ogien_k, n % 4 * 288, floor(n / 4) * 384, 288, 384, c.x - W_ / 2, c.y + 4 - H, W_, H); g.globalAlpha = 1; }]); } // ślad Ognistych butów: te same malowane klatki co w ognisku
}
const nazwaRz = k => T[k].nazwa; // stół ma własne T (czas)
