'use strict';
/* Podróż: pięć krain, ich kafle i potwory, znaleziska na polanach, goście przy ogniskach, kapelusze, księga reakcji i powrót do Wieży.
   Ładuje się przed podroz.js i gra.js, a z ich funkcji korzysta dopiero w trakcie gry. */

/* c, j: połowa szerokości i wysokości polany w polach; zapis: tu wraca się po przegranej; dar: leży na polanie i trzeba go podnieść przed walką;
   wyg: własny wygląd areny (areny.js);
   skrytka: skrzynia za bramą, którą otwiera podany żywioł (autor kazał je usunąć, żadna kraina ich teraz nie ma); ob: ile kości run jest od tego stołu; oferta: co czeka przy ogniu */
const KRAINY = [
  { id: '', nazwa: 'Mroczny las', koniec: 'Las za tobą', m: [
    { c: 2, j: 3, fale: [], wieza: 1, zapis: 1 },
    { c: 2, j: 4, fale: [['!slime'], ['slime', 'slime', 'slime']], zapis: 1 },
    { c: 2, j: 5, fale: [['slime', 'slime', 'slime'], ['slime', 'slime', 'slime', 'slime']] },
    { c: 2, j: 5, wyg: 'pien', fale: [['!ropucha'], ['ropucha', 'slime', 'slime']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, ob: 1 },
    { c: 3, j: 5, fale: [['!grzyb'], ['grzyb', 'ropucha', 'slime']], druga: [['grzyb', 'slime', 'slime'], ['grzyb', 'grzyb', 'slime'], ['grzyb', 'ropucha', 'slime', 'slime']] },
    { c: 3, j: 5, wyg: 'oboz', fale: [['!sowa'], ['sowa', 'sowa', 'grzyb']] },
    { c: 2, j: 5, fale: [['!golem'], ['golem', 'slime']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, wyg: 'burza', fale: [['krolowa']], boss: 1 } // autor: po bossie i drugiej różdżce las się kończy
  ] },
  { id: 'bagno', nazwa: 'Mgliste bagno', koniec: 'Bagno za tobą', rz: [{ d1: [186, 1], d2: [158, 1], d6: [150, 1] }, { k1: [88, 1] }, { s1: [46, 1], s2: [46, 1], s5: [66, 1] }], m: [ // rz: to, co stoi w wodzie (woda.js); // reakcje żywiołów, kałuże
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 2, j: 5, fale: [['!slimak'], ['slimak', 'slime', 'slime']] },
    { c: 3, j: 5, fale: [['slime', 'slime', 'ropucha'], ['slimak', 'slimak', 'slime']], kaluze: 2 },
    { c: 3, j: 5, wyg: 'bagno', fale: [['!komar'], ['komar', 'komar', 'komar'], ['komar', 'komar', 'slimak']], kaluze: 2 },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, ob: 2 },
    { c: 3, j: 5, fale: [['slimak', 'slime', 'slime', 'slime'], ['ropucha', 'ropucha', 'komar']], kaluze: 2 },
    { c: 3, j: 5, wyg: 'bagno', fale: [['!utopiec'], ['utopiec', 'komar', 'komar']], kaluze: 2 },
    { c: 3, j: 6, fale: [['utopiec', 'utopiec', 'slimak'], ['+ropucha', 'komar', 'komar', 'slime']], kaluze: 3 },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, ob: 3 },
    { c: 3, j: 6, wyg: 'bagno', fale: [['krolzab']], boss: 1, kaluze: 2 }
  ] },
  { id: 'jaskinia', nazwa: 'Lodowa jaskinia', koniec: 'Jaskinia za tobą', rz: [{ d1: [124, 1], d2: [112, 1], d4: [150, 1], d7: [134, 1], d8: [164, 1] }, { k1: [104, 1], k2: [92, 1] }, { s3: [66, 1], s5: [72, 1] }], m: [ // rz: to, co stoi za krawędzią (lod.js); trzecia różdżka (autor, 2026-12-30: jedna nowa rzecz na krainę), kulki
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, dar: 'r2' }, // leży przed stołem, więc od razu można ją napełnić
    { c: 2, j: 5, fale: [['!pajak'], ['pajak', 'pajak', 'pajak']] },
    { c: 3, j: 5, fale: [['pajak', 'pajak', 'pajak'], ['pajak', 'pajak', 'slimak']] },
    { c: 3, j: 5, wyg: 'smok', fale: [['!nietoperz'], ['nietoperz', 'nietoperz', 'nietoperz', 'pajak']], druga: [['nietoperz', 'nietoperz', 'pajak'], ['nietoperz', 'nietoperz', 'pajak', 'pajak'], ['nietoperz', 'nietoperz', 'nietoperz', 'pajak', 'pajak']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 5, fale: [['golem', 'pajak', 'pajak'], ['pajak', 'pajak', 'pajak', 'nietoperz']] },
    { c: 3, j: 6, wyg: 'smok', fale: [['!troll'], ['troll', 'nietoperz', 'nietoperz', 'pajak']] },
    { c: 3, j: 5, fale: [['troll', 'pajak', 'pajak'], ['+pajak', 'pajak', 'nietoperz', 'nietoperz']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, wyg: 'smok', fale: [['kroltroli']], boss: 1 }
  ] },
  { id: 'cmentarz', nazwa: 'Stary cmentarz', koniec: 'Cmentarz za tobą', rz: [{ d1: [170, 3], d6: [178, 2.6], d4: [80, 4.4], d5: [84, .55] }, { k1: [90, 1.6], s3: [60, 2], s1: [92, 2] }, { s1: [84, 2], s2: [60, 2.6], s4: [88, 2] }], m: [ // czar na środku stołu (srodek.js), duchy widać dopiero w świetle
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 2, j: 5, fale: [['!szkielet'], ['szkielet', 'szkielet', 'szkielet']] },
    { c: 3, j: 5, fale: [['!widmo'], ['widmo', 'widmo', 'szkielet']] },
    { c: 3, j: 5, wyg: 'cmentarz', fale: [['!nagrobek'], ['nagrobek', 'szkielet', 'szkielet']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, fale: [['szkielet', 'szkielet', 'szkielet', 'szkielet'], ['nagrobek', 'widmo', 'widmo']], },
    { c: 3, j: 5, wyg: 'cmentarz', fale: [['szkielet', 'szkielet', 'szkielet', 'nietoperz'], ['nagrobek', 'widmo', 'szkielet']] },
    { c: 3, j: 6, fale: [['nagrobek', 'nagrobek', 'szkielet'], ['+widmo', 'widmo', 'szkielet', 'szkielet']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, wyg: 'cmentarz', fale: [['wampir']], boss: 1 }
  ] },
  { id: 'swiatynia', nazwa: 'Świątynia gwiazd', koniec: 'Przygoda skończona', m: [ // wskazówki zegara w posadzce (zegar: które, od której fali; czary.js), żeby poznać atak Kolosa przed Kolosem
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 2, j: 5, fale: [['!zbroja'], ['zbroja', 'zbroja']] },
    { c: 3, j: 5, fale: [['!astrolab'], ['astrolab', 'zbroja', 'zbroja']], zegar: { l: ['wsk_k'], od: 2 } },
    { c: 3, j: 5, wyg: 'przepasc', fale: [['!gargulec'], ['gargulec', 'gargulec', 'astrolab']], druga: [['gargulec', 'gargulec', 'zbroja'], ['gargulec', 'gargulec', 'astrolab', 'zbroja']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 5, wyg: 'gwiazdy', fale: [['zbroja', 'zbroja', 'nietoperz', 'nietoperz'], ['gargulec', 'gargulec', 'astrolab']], zegar: { l: ['wsk_d'], od: 1 } },
    { c: 3, j: 6, fale: [['gargulec', 'zbroja', 'zbroja'], ['+zbroja', 'astrolab', 'astrolab']] },
    { c: 3, j: 6, wyg: 'przepasc', fale: [['gargulec', 'gargulec', 'astrolab'], ['+gargulec', 'zbroja', 'zbroja']], zegar: { l: ['wsk_d', 'wsk_k'], od: 1 } },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, wyg: 'gwiazdy', fale: [['kolos']], boss: 1, monM: 0 },
    { c: 2, j: 3, fale: [], wieza: 1, final: 1, zapis: 1 }
  ] }
];
/* Monety: wszystkie liczby w jednym miejscu (autor, 2027-01-01: „balans lekki, bo jest mniej więcej ok; skup balans na ilości złota i cenach”). Mierzą je robocze/boty/balans.mjs i zloto.mjs; po każdej zmianie puścić oba.
   ZAROBEK: ile razy więcej monet niż w spisie potworów daje kolejna kraina Przygody (od v298 wszędzie o połowę więcej niż w v296; autor, 2027-01-02: „w każdej krainie 50% więcej monet, nie balansuj, tylko zrób”). ZAROB_1: ile razy więcej dają trzy pierwsze areny lasu, żeby na pierwszym targu starczyło na dwie kości.
   CENY_K: pierwsze zakręcenie kołem w kolejnych krainach; rzecz kosztuje dwa razy tyle, a za zdjętą wraca połowa jej ceny. KOLO_X: ile razy drożeje koło po każdym zakręceniu u tego samego kupca, także w Egzaminie.
   CENY_T: kości na targu: dwie zwykłe, dwie z jedną ścianką więcej, jedna z dwiema i złota. MON_E: pierwsze zakręcenie w Egzaminie. */
const ZAROBEK = [1.5, 1.875, 2.1, 1.8, 2.25], ZAROB_1 = [1.35], CENY_K = [20, 25, 30, 35, 40], KOLO_X = 2, CENY_T = [20, 20, 40, 40, 60, 90], MON_E = { kolo: 100 };
function zarobki() { KRAINY.forEach((a, i) => a.m.forEach((p, n) => { if (p.fale.length) p.monM = (p.monM0 ??= p.monM ?? 1) * ZAROBEK[i] * (!i && n < 4 ? ZAROB_1[0] : 1); })); } // woła to gra.js, dopiero po dluzsza(): ona ustawia monM od nowa
const TRUD = [1, 1.7, 5.5, 10, 14.5, 18], TEMPO = [1, 1.1, 1.25, 1.45, 1.55], trud = nr => PDR.egz || PDR.dal ? S.mapa[S.nr].hpM || 1 : PDR.kr ? TRUD[PDR.kr] + (TRUD[PDR.kr + 1] - TRUD[PDR.kr]) * (PDR.nk ? nr + Nk.OD : nr) / 10 : 1; // o ile więcej życia mają potwory w kolejnych krainach i o ile są szybsze
const TRUDNE = { // dźwignie trudności, tylko w Przygodzie (Egzamin i „Gram dalej” mają własne listy); 1 = bez zmiany, mierzy je robocze/boty/balans.mjs
  arena: [[1, 1, .84, .84], [1, 1, .84, .84], [1.1, 1.12, .74, .77], [1.05, 1.05, .76, .78], [1.12, 1.15, .78, .77]], /* v274: życie wraca dopiero za bossa, więc potwory na arenach są o 16% wolniejsze */ // kraina: ile razy więcej życia na pierwszej i na ostatniej arenie, ile razy szybsze potwory na pierwszej i na ostatniej
  miejsce: { 1: { tempo: .75 }, 2: { tempo: .85 }, 3: { tempo: .52 }, 5: { zycie: .92, tempo: .5 }, 6: { tempo: .85 }, 7: { zycie: .68, tempo: .48 },
    101: { zycie: .8, tempo: .42 }, 102: { tempo: .92 }, 103: { tempo: 1.2 }, 105: { tempo: .84 }, 106: { zycie: .88, tempo: .47 }, 107: { zycie: .9, tempo: .68 },
    202: { tempo: 1.1 }, 203: { zycie: 1.1, tempo: 1.1 }, 301: { tempo: .8 }, 302: { tempo: 1.15 }, 303: { tempo: .84 },
    401: { tempo: .85 }, 402: { zycie: 1.05 }, 403: { zycie: 1.3, tempo: 1.2 }, 405: { zycie: 1.35, tempo: 1.05 }, 406: { zycie: 1.3, tempo: 1.1 }, 407: { zycie: 1.1 } }, // jedna arena osobno, dokładane do liczb krainy, np. 105: { zycie: .9, tempo: .9 } (numer = kraina * 100 + miejsce)
  boss: { krolowa: { zycie: .82, tempo: .36 }, krolzab: { zycie: .85, tempo: .42 }, kroltroli: { zycie: 1.1, tempo: .63 }, wampir: { zycie: 1.15, tempo: .62 }, kolos: { zycie: 1.25, tempo: .68 } } // zycie: ile razy więcej, tempo: szybkość pocisków; ataki: cała nowa kolejka ataków (marsz i przerwy: SZEFY niżej)
};
const TRUDNE_E = { // to samo dla bossów w Egzaminie i w wyzwaniu dnia, żeby każdy był tak samo trudny, kto by nie wypadł (v263, mierzy balans_egz.mjs bossowie); zycie, tempo: ile razy więcej, co: ile razy dłuższa przerwa między atakami
  krolowa: { tempo: .62 }, krolzab: { zycie: .9, tempo: .54 }, kroltroli: { tempo: .76 }, wampir: { tempo: .8 }, kolos: { tempo: .66 },
  wiertlo: { zycie: 1.05, tempo: 1.5 }, sfinks: { tempo: 1.3 }, piecuch: { zycie: 1.2, tempo: 1.65 }, tort: { zycie: .92, tempo: 1.3 }, osmiornica: { tempo: 1.12 }, mol: { tempo: 1.3 }, dyrektor: { zycie: 1.25, tempo: 1.65 }
};
const LZEJ_B = [.7, .75], LZEJ_A = [.8, .82]; // v271: cios bossa zabiera trzecią część życia już od pierwszego egzaminu (dawniej szóstą), więc na pierwszym i drugim egzaminie są wolniejsi; dalej .85 i .95. v274: życie wraca dopiero po egzaminie, więc zwykłe potwory są wolniejsze o dalsze kilka procent (.86 zamiast .95); wyzwanie dnia bez zmian
/* Zasada autora (2027-01-01), wszędzie: „Bossowie mają atakować co maksymalnie 4 sekundy, najlepiej 3. Ich szybkość ma być około 70-90% prędkości maga”.
   v: część szybkości maga w marszu (od połowy życia o .1 więcej, najwyżej .9), d: czas jednego kroku, p: postój między krokami, co: co ile sekund zaczyna atak (w pierwszej i w drugiej połowie życia), ost: o ile dłużej widać czerwone pole przed ciosem, gub: co która kula wypada (ataki są częstsze, więc w wachlarzu są przerwy), bl: tak blisko maga staje i bije z miejsca, zamiast na niego wpadać (bossowie nowych krain mają to w swoim zachowaj); długość kroku wychodzi z tych liczb. Krainy, Egzamin i dźwignie trudności już tego nie zmieniają: „tempo” w TRUDNE i TRUDNE_E to u bossa tylko szybkość pocisków. Golem to ten pierwszy wielki w lesie. Mierzy robocze/boty/bossowie.mjs. */
const MAG_V = 178, BOSS_CO = [3.5, 3], SZEFY = { golem: { v: .77, d: .36, p: .08, bl: 130, co: [3.75, 3.75], ost: 1.7 }, krolowa: { v: .78, d: .5, p: .22, bl: 165, co: [3.55, 3.4], gub: 3, ost: 2 }, krolzab: { v: .86, d: .48, p: .45, bl: 165, co: [3.7, 3.4], gub: 2, ost: 1.7 }, kroltroli: { v: .75, d: .36, p: .06, bl: 170, co: [3.65, 3.3], gub: 3, ost: 1.3 }, wampir: { v: .85, d: .72, p: .14, bl: 160, co: [3.35, 3.1], gub: 2, ost: 1.4 }, kolos: { v: .75, d: .38, p: .08, bl: 180, co: [3.5, 3], gub: 3, ost: 1.3 },
  wiertlo: { v: .75, d: .34, p: .06 }, sfinks: { v: .8, d: .36, p: .06 }, piecuch: { v: .7, d: .38, p: .08 }, tort: { v: .75, d: .44, p: .18 }, osmiornica: { v: .75, d: .36, p: .08 }, mol: { v: .85, d: .7, p: .14 }, dyrektor: { v: .84, d: .36, p: .06 } };
function bossem(k, m, du) { // nadaje bossowi szybkość i zegar ataków
  const b = SZEFY[k]; if (!PDR || !b || k === 'golem' && !(du && !PDR.kr && !PDR.egz)) return m; const cykl = m.seria ? b.d * .925 + (.1 + b.p * 1.075) / 2 : b.d + b.p * 1.075;
  const n = { ...m, v: b.v, dSk: b.d, bl: b.bl, coB: b.co || BOSS_CO, gub: b.gub, ost: b.ost || 1, czeka: b.p, krok: b.v * MAG_V * cykl / .93 }; if (k === 'krolowa') { n.skok = 0; n.ataki = ['hop']; } if (k === 'golem') n.skok = b.co[0]; return n;
}
const dzwig = (k, m, du) => bossem(k, dzwig_(k, m), du);
/* Zwykły potwór idzie najmniej z 50% podstawowej szybkości maga, wszędzie (autor, 2027-01-01; przez chwilę było 60%). Krótszy postój i dłuższy krok, a tempo ataków i pocisków zostaje.
   Bez spowolnień z lodu i plam na ziemi oraz bez postojów na atak. Bossowie mają swoje SZEFY. k0: krok sprzed zmiany. */
const KUL_PLUS = .15 * MAG_V; // każdy pocisk wroga leci o 15 punktów procentowych szybkości maga szybciej, niż wychodzi z tempa (autor, 2027-01-01)
const NAJWOLNIEJ = .5, WLASNY_KROK = { balonik: 1, krab: .78, meduza: .69 }; // ci trzej suną sami: jaka część krok to ich średnia szybkość
function chodz(k, m, du) { // krocej: zryw skrócony po wszystkim (autor, 2027-01-01: „zmniejsz o 30% długość dashu grzyba”); gdyby przez to szedł wolniej niż NAJWOLNIEJ, krócej stoi między zrywami
  const a = chodz_(k, m, du); if (!m.krocej) return a; const tempo = (PDR ? tempoW_({ m }) * (du && !PDR.kr ? .65 : 1) : 1) || 1, krok = a.krok * m.krocej, c = a.dSk || CZAS[m.ruch] * m.waga ** .3, T_ = krok / (NAJWOLNIEJ * MAG_V / tempo / .93);
  return { ...a, krok, k0: (a.k0 || m.krok) * m.krocej, czeka: max(.1, min(a.czeka, (T_ - c - .38) / 1.075)) };
}
function chodz_(k, m, du) {
  if (m.v || m.stoi || !m.krok || /^kukla/.test(k)) return m;
  const tempo = (PDR ? tempoW_({ m }) * (du && !PDR.kr ? .65 : 1) : 1) || 1, cel = NAJWOLNIEJ * MAG_V / tempo / .93;
  if (WLASNY_KROK[k]) return { ...m, krok: max(m.krok, cel / WLASNY_KROK[k]) };
  const n = m.seria || 1, c0 = CZAS[m.ruch] * m.waga ** .3, c = c0 * min(1, tempo) /* wolne tempo nie spowalnia samego kroku */ * (m.ruch === 'zawis' ? .6 : 1), st = m.ruch === 'zryw' ? .38 : (n - 1) * .1; let ile = 0, cz = 0; for (let i = 0; i < n; i++) { ile += m.seria ? .8 + .4 * i : 1; cz += .85 + .15 * i; }
  if (m.krok * ile >= cel * (c0 * cz + st + m.czeka * 1.075)) return m; // i tak idzie dość szybko
  const q = cel * (c * cz + st + m.czeka * 1.075) / (m.krok * ile), czeka = max(min(m.czeka, .1), m.czeka / max(1, q)); return { ...m, czeka, dSk: c, k0: m.krok, krok: max(m.krok, cel * (c * cz + st + czeka * 1.075) / ile) };
}
function dzwig_(k, m) { // m: cechy potwora z M; oddaje to samo, gdy dźwignie są obojętne
  if (PDR && PDR.egz && m.boss) { const { zycie = 1, tempo = 1, co = 1 } = TRUDNE_E[k] || {}, l = PDR.egz.w === null ? LZEJ_B[PDR.egz.f] ?? .85 : .85; return { ...m, hp: m.hp * zycie, tempo: tempo * l, co: m.co && m.co * co }; }
  if (PDR && PDR.egz && !/kukla/.test(k)) return { ...m, tempo: (S.mapa[S.nr].tempoA || 1) * (PDR.egz.w === null ? LZEJ_A[PDR.egz.f] ?? .86 : .95) }; // arena Egzaminu (komisja.js)
  if (!PDR || PDR.egz || PDR.dal || PDR.nk || /kukla/.test(k)) return m; const nr = S.od + S.nr, a = TRUDNE.arena[PDR.kr], f = min(1, max(0, nr - 1) / 6), q = TRUDNE.miejsce[PDR.kr * 100 + nr] || {}, d = m.boss ? TRUDNE.boss[k] || {} : { zycie: (a[0] + (a[1] - a[0]) * f) * (q.zycie ?? 1), tempo: (a[2] + (a[3] - a[2]) * f) * (q.tempo ?? 1) }, { zycie = 1, tempo = 1, co = 1, ataki } = d; if (zycie === 1 && tempo === 1 && co === 1 && !ataki) return m;
  const n = { ...m, hp: m.hp * zycie, tempo }; if (m.co) n.co = m.co * co; if (ataki) n.ataki = ataki; return n;
}

/* ---------- wczytywanie krainy: jej kafle wchodzą na miejsce leśnych pod tymi samymi nazwami ---------- */
const ZES = {}, LAZ = {}; let zestaw = -1, wczytuje = 0;
const NOWE_FIG = ['slimak', 'komar', 'utopiec', 'krolzab', 'pajak', 'nietoperz', 'troll', 'kroltroli', 'szkielet', 'nagrobek', 'wampir', 'gargulec', 'astrolab', 'zbroja', 'kolos', 'kudlacz', ...['goblin', 'kret', 'lis', 'niedzwiedz', 'krasnolud', 'sroka', 'ropucha'].map(k => 'ps_' + k)];
const EFEKTY = ['wir1', 'wir2', 'e_dym', 'e_fala', 'e_grom', 'e_jad', 'e_kamienie', 'e_kolce', 'e_kwiat', 'e_meteor', 'e_plusk', 'e_slup', 'e_wir', 'e_klatwa', 'e_zderzenie', 'kaluza1', 'kaluza2', 'kaluza3', 'kaluza4', 'z_woda', 'z_trucizna', 'z_swiatlo', 'z_smierc', 'sw_gw', 'pr_smierc1', 'pr_smierc2', 'z_kamien', 'z_wiatr'];
const ELEM = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 's1', 's2', 's3', 's4', 's5', 'k1', 'k2', 'k3', 'k4', 'b1', 'b2', 'b3'], PLIKI = [...Array.from({ length: 12 }, (_, i) => 'h0_' + i), 'bruk', 'r_ld', 'r_pd', 'r_lg', 'r_pg', ...ELEM.flatMap(n => ['l_' + n, 'c_' + n])];
function obrazek(n, kat = '', pilny = 0) { return new Promise((ok, zle) => { const i = new Image(); if (pilny) i.fetchPriority = 'high'; /* przed resztą kolejki */ i.onload = () => ok(i); i.onerror = () => zle(new Error('Brak pliku ' + kat + n)); i.src = adr(`g/${kat}${n}.webp`); }); }
function laz(n) { if (I[n]) return I[n]; if (!LAZ[n]) { LAZ[n] = 1; obrazek(n).then(i => { I[n] = i; if (/^(kn|mn|ma)_/.test(n) && tryb === 'tablica' && !Object.keys(leca).length) rysMagaT(); }, () => { setTimeout(() => { LAZ[n] = 0; }, 4000); }); } return null; } // obrazek, który doczytuje się dopiero, gdy jest potrzebny
/* Obrazek rozpakowuje się dopiero przy pierwszym rysowaniu, a duży zatrzymuje wtedy całą klatkę, na przykład w połowie rzutu. Tu rysuje się jego jeden pusty (przezroczysty) piksel w spokojnej chwili: nic nie widać, a obrazek jest już gotowy. */
const rozgrzej = (k, i, x = 0) => { if (i) k.drawImage(i, x, 0, 1, 1, 0, 0, 1, 1); return !!i; };
function potworyKrainy(nr) { const l = new Set(); for (const p of [...krN(nr).m, ...(wlasnaMapa(PDR) || [])]) /* w Egzaminie i w graniu dalej także goście z innych krain */ for (const n of p.fale.flat()) { const k = goly(n); l.add(k); for (const s of M[k].slugi || []) l.add(s); } if (nr > 99) for (const k in Nk.kraina(nr).potwory) l.add(k); /* w nowej krainie także ci, których woła dopiero jej kod, np. dwie połówki po śmierci */ if (PDR) for (const k of Kupcy.krainy(nr)) l.add(k); return [...l].filter(k => NOWE_FIG.includes(k)); }
function zloty(i) { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); k.globalCompositeOperation = 'soft-light'; k.fillStyle = '#ffb52e'; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'source-over'; k.globalAlpha = .22; k.fillStyle = '#ffc23a'; k.fillRect(0, 0, c.width, c.height); k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.drawImage(i, 0, 0); return c; }
/* Obrazki okna z runami: muszą być w pamięci, zanim zacznie się Podróż, bo inaczej okno domalowuje się na oczach gracza. Razem z nimi kapelusz i różdżki, które mag ma teraz na sobie. */
let male_ = null; const MALE = () => male_ ||= ['blysk', 'ulepsz', 'klejnot', 'klejnot0', 'gn_d1', 'gn_d2', 'gn_d3', 'gn_m1', 'gn_m2', 'gn_m3', 'wieko', 'wieko_m', 'gl_pusta', 'ksiega_ik', 'e_dym', ...RUNY.flatMap(k => ['gl_' + k, ...new Set(U[k].map(u => 'u_' + k + u.o))])]; // dopiero przy użyciu, bo runy i kapelusze są w plikach wczytywanych później
const mrRuny = k => ['', 2, 3].flatMap(s => ['p', 'l', 'u'].map(h => `mn_${h}_${k}${s}`)), male = () => [...MALE(), ...(PDR ? [...PDR.r.filter(Boolean).flatMap(mrRuny), ...(PDR.kosci ? PDR.runy.flatMap(k => [1, 2, 3].map(n => `gl_${k}${n}`)) : []), ...czynne().map(R => 're_' + R.id), ...(PDR.kap ? ['kn_' + PDR.kap] : []), ...(PDR.egz && PDR.egz.p !== 'kichot' ? ['mb_' + PDR.egz.p, 'mz_' + PDR.egz.p, ...Moce.obrazki(PDR.egz.p)] : []), ...(PDR.kosci ? [...SK_IM, ...Object.keys(REAKCJE).map(k => 're_' + k)] : [])] : [])];
async function grzejMale() { // w menu, po cichu: areny lasu, okna, stół, combo, rzeczy, a na końcu pozostałe różdżki
  const wez = l => poKolei(l.filter(n => !I[n]), n => obrazek(n).then(i => { I[n] ||= i; }, () => {})); if (Egz.otwarty()) Egz.grzej(); /* postacie do Egzaminu przed potworami, bo na nie gracz patrzy najpierw */ await dociagnij().catch(() => {}); if (!(czytaj() || {}).kr) await wez(Areny.pliki(0)); await okna().catch(() => {}); await wez([...SK_IM, ...MALE()]); await wez([...Object.keys(REAKCJE).map(k => 're_' + k), 're_pien', 'e_jad', 'e_kolce']); await wez(Object.keys(RZECZY).map(k => 't_' + k)); await wez(Object.keys(NOS).map(k => 'no_' + k)); for (const k of RUNY) await wez(mrRuny(k)); magazyn();
}
const nowyG = () => PDR && !(PDR.egz || PDR.dal || PDR.okno || PDR.test || PDR.kr || PDR.nr); // sam początek Podróży: do stołu daleko, więc jego obrazki i okna dociągną się w czasie wstępu
const potrzeba = nr => [...new Set([...efektyKr(nr), ...(nowyG() ? PDR.zst && PDR.zst !== 'ogien' ? ['l', 'p', 'u'].map(h => `mn_${h}_${PDR.zst}`) : [] : [...male(), ...OKNA]), ...Areny.pliki(nr)])]; // bez tego gra się nie zaczyna
const efektyKr = nr => PDR && (PDR.egz || PDR.dal) ? [...EFEKTY, 'siec_z', 'wsk_d', 'wsk_k'] : [...(nr ? EFEKTY : []), ...(nr === 2 ? ['siec_z'] : nr === 4 ? ['wsk_d', 'wsk_k', 'portal', 'wir_portal'] : [])]; // sieć pająka i wskazówki kolosa
async function wczytajKraine(nr, post = () => {}) {
  const cz = dociagniete ? 0 : .75; naD = f => post(cz * f); await dociagnij(); naD = null;
  const K = krN(nr), nk = nr > 99, obr = {}, pot = potworyKrainy(nr).filter(n => !V[n]), l = [...(ZES[nr] ? [] : nk ? Nk.pliki(K, obr) : PLIKI.filter(n => !(nr === 2 && /^c_/.test(n)) /* w jaskini cienie rysuje lod.js */ && (!K.rz || !/^[lc]_[dks]/.test(n) || K.rz.some(z => z[n.slice(2)]))).map(n => [K.id + '/', n, obr])), ...pot.flatMap(n => nk && Nk.figPliki(n) || (/^ps_/.test(n) ? [n] : [n, n + '_p1', n + '_p2', ...(n === 'krolzab' ? ['krolzab_u', 'jezyk', 'pas_slina'] : [])]).map(q => Array.isArray(q) ? q : ['', q, I])), ...potrzeba(nr).filter(n => !I[n]).map(n => ['', n, I])];
  let jest = 0; await Promise.all(l.map(async ([kat, n, o, jako = n]) => { o[jako] = await obrazek(n, kat); post(cz + (1 - cz) * ++jest / l.length); })); if (!nowyG()) await okna(); post(1);
  if (!ZES[nr]) { const lista = (re, naj, wys) => Object.fromEntries(PLIKI.filter(k => obr[k] /* w stałej kolejności, a nie tak, jak przyszły z sieci: inaczej to samo ziarno sadzi inne drzewa */ && re.test(k) && !(K.bez || []).includes(k)).map(k => [k.slice(2), [min(naj, wys * obr[k].width / obr[k].height), 1]])); ZES[nr] = { obr, listy: K.rz || [lista(/^l_d/, 158, 172), lista(/^l_k/, 100, 95), lista(/^l_s/, 84, 80)] }; }
  const wV = n => { V[n] = wersja(I[n]); }; for (const n of pot) { if (nk && Nk.swoj(n)) Nk.popekaj(n); wV(n); if (!/^ps_/.test(n)) { wV(n + '_p1'); wV(n + '_p2'); } if (n === 'krolzab') { I.pas_slina_c = filtr(I.pas_slina, '#0e1a0a', .55); for (const s of ['', '_p1', '_p2']) { const i = I[n + s], c = I['krolzab_o' + s] = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); k.drawImage(I.krolzab_u, 0, 0); wV('krolzab_o' + s); } } /* ta sama figurka z otwartą paszczą, na czas ataku językiem */ }
  for (const n of new Set(K.m.flatMap(p => p.fale.flat()).filter(n => n[0] === '+').map(n => IMG[n.slice(1)] || n.slice(1)))) if (!V[n + '_zloty']) for (const s of ['', '_p1', '_p2']) { I[n + '_zloty' + s] = zloty(I[n + s]); wV(n + '_zloty' + s); }
}
function odcien(i, kol, moc, sk = 1) { // zmienia sam kolor obrazka, światło i cień zostają
  const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = Math.ceil(i.width * sk); c.height = Math.ceil(i.height * sk); k.drawImage(i, 0, 0, c.width, c.height); k.globalCompositeOperation = 'color'; k.globalAlpha = moc; k.fillStyle = kol; k.fillRect(0, 0, c.width, c.height); k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.drawImage(i, 0, 0, c.width, c.height); return c;
}
function ustawZestaw(nr) { // podmienia kafle i drzewa na zestaw krainy i przyciemnia je dla dalszych rzędów
  if (zestaw === nr) return; const Z = ZES[nr]; for (const k of Object.keys(I)) if (/^[lc]_|^f\d_/.test(k)) delete I[k]; Object.assign(I, Z.obr); Nk.zestaw(nr); /* kafle nowej krainy powstają z jej podłogi, a obrazki poprzedniej znikają */ Lod.kafle(nr); [DRZ, NIZ, KRZ] = Z.listy; const el = [...Object.keys(DRZ), ...Object.keys(NIZ), ...Object.keys(KRZ), 'b1', 'b2', 'b3'];
  for (let gl = 1; gl <= GLAB; gl++) { // im dalej od polany, tym ciemniejsza podłoga i drzewa; głębię wystarczy trzymać w połowie rozmiaru
    const ciemny = nr ? '#04060f' : LASK ? LASK.cz : '#0c0720', oto = Areny.OTO[nr] || Wyglad.sciany(nr); for (let i = nr === 1 || nr === 2 || nr > 99 ? 12 : 0; /* na bagnie, w jaskini i w nowych krainach nie ma kafli za krawędzią */ i < 12; i++) I['f' + gl + '_' + i] = filtr(I['h0_' + (nr ? i : i + 12)], ciemny, (oto ? oto.ziemia : [0, 0, .4, .66, .85])[gl], gl > 1 ? .5 : 1);
    if (gl === 1 /* dalsze rzeczy ściemnia skraj.js */ && nr !== 2 && nr < 100) for (const n of el) I['l_' + n + '_' + gl] = gl > 1 || oto ? filtr(nr ? I['l_' + n] : (LASK ? Barwy.mk(n) : odcien(I['l_' + n], '#4a3a86', .58, .5)), ciemny, oto ? oto.rzeczy[gl] : [0, 0, .3, nr ? .56 : .5, .76][gl], nr && gl > 1 ? .5 : 1) : I['l_' + n];
    if (!nr && gl === 1) for (const n of OZDOBY) I[n + '_' + gl] = I[n];
  }
  for (const k in SYL) delete SYL[k]; gotowe.clear(); kamDane = null; for (const k in ZES) if (+k && +k !== nr) delete ZES[k]; zestaw = nr; robWiniete(); /* dopiero teraz: brzegi ekranu mają barwę tej krainy, a nie poprzedniej */
}
async function wejdzDo(nr) { // ekran ładowania z tytułem gry i nazwą krainy
  const K = krN(nr); if (dociagniete && (zestaw === nr || PDR && PDR.las && S && S.portal && ZES[nr]) && potworyKrainy(nr).every(n => V[n]) && potrzeba(nr).every(n => I[n])) { ustawZestaw(nr); return Areny.wloz(nr); } /* portal: bez ekranu ładowania, bo wszystko już jest, a wir zakrywa ekran */ wczytuje = 1; const e = $('ladowanie'), ob = $('lad_kr'); const lad_ = nr > 99 ? Nk.lad(K) : adr(`g/lad${nr}.webp`); e.classList.toggle('kraina', !!lad_); ob.style.opacity = 0; ob.onload = () => { ob.style.opacity = 1; }; if (lad_) ob.src = lad_; e.hidden = false; e.classList.remove('znika'); $('laduje').hidden = false; $('laduje').textContent = K.nazwa; cel_lad = lad = 0; const pasek = ladowanie();
  for (let n = 0; ; n++) { try { await wczytajKraine(nr, postep); break; } catch (x) { if (n > 2) { $('laduje').textContent = 'Nie udało się wczytać krainy. Odśwież stronę.'; e.onclick = () => location.reload(); /* gra z ikony na ekranie telefonu nie ma guzika odświeżania */ throw x; } await new Promise(r => setTimeout(r, 900)); } }
  ustawZestaw(nr); Areny.wloz(nr); await pasek; wczytuje = 0; koniecLadowania(); if (nr < 4 && !window.DEMO) new Image().src = adr(`g/lad${nr + 1}.webp`);
}

/* ---------- co stoi na polanach ---------- */
const maDar = d => d === 'r1' ? PDR.roz > 1 : d === 'r2' ? PDR.roz > 2 : d === 'atak' ? PDR.guz > 0 : d === 'ratunek' ? PDR.guz > 1 : !!PDR[d];
const kluczSk = p => p.skrytka === 'czysta' ? PDR.r.find(Boolean) : p.skrytka; // w świątyni skrzynię otwiera żywioł głównej różdżki
/* Kamienie przycisków leżą przy pierwszym ognisku jaskini i cmentarza, bo tylko przy ogniu da się włożyć w nie runę. Kto ma starszy zapis, znajdzie zaległy kamień przy najbliższym ognisku. */
const guzKr = kr => PDR && PDR.kosci ? 0 : max(0, min(2, kr - 1)), guzTu = p => p.ognisko && PDR.guz < guzKr(PDR.kr) && !S.mapa.some(q => q.ognisko && q.nr < p.nr);
const kluczM = p => (PDR.nk ? krW() * 100 : PDR.egz ? 1000 + PDR.egz.f * 100 : PDR.dal ? (PDR.dal.n - 1) * 100 : PDR.kr * 100) + p.nr; // w Egzaminie ta sama kraina może wypaść znowu, a jej stół i półka mają być nowe
function kamienOgniska(p) {
  if (guzTu(p)) { const a = p.we.x - p.sr.x, b = p.we.y - p.sr.y, l = hypot(a, b) || 1; S.rzeczy.push({ dar: PDR.guz ? 'ratunek' : 'atak', x: p.sr.x + a / l * 74, y: p.sr.y - 4 + b / l * 66, z: 0, p, t: -.9 }); }
}
function rozstaw(p) {
  const na = (x, y) => p.zbior.has(poleNa(x, y));
  if (p.dar && !maDar(p.dar)) { const a = p.we.x - p.sr.x, b = p.we.y - p.sr.y, l = hypot(a, b) || 1, d = p.ognisko ? 128 : 0; S.rzeczy.push({ dar: p.dar, x: p.sr.x + a / l * d, y: p.sr.y + b / l * d, z: 0, p, t: /^r/.test(p.dar) && p.dar !== 'ratunek' ? -.3 - Nowa.WYB : -.7 }); } // przy stole leży na drodze od wejścia
  kamienOgniska(p);
  if (Kupcy.jest(p)) postawKupca(p, na);
  for (let n = 0, t = 0; n < (p.kaluze || 0) && t < 90; t++) { const q = p.pola[floor(random() * p.pola.length)], x = hx(q[0]) + los(-24, 24), y = hy(q[1]) + los(-16, 16); if (![[-56, 0], [56, 0], [0, -34], [0, 34]].every(o => na(x + o[0], y + o[1])) || hypot(x - p.sr.x, (y - p.sr.y) * FL) < 120 || S.kaluze.some(o => hypot(o.x - x, (o.y - y) * FL) < 150)) continue; S.kaluze.push({ x, y, r: los(48, 60), n: (p.nr * 3 + n) % 4 + 1, l: random() < .5 ? -1 : 1, p, prad: 0 }); n++; }
}
function polozRozdzke(p) { // spada na widoku, ale nie prosto na maga: trzeba po nią podejść
  const m = S.mag; let c = p.sr, naj = 1e9; for (let i = 0; i < 200; i++) { const a = random() * 2 * PI, r = los(95, 150), q = { x: m.x + cos(a) * r, y: m.y + sin(a) * r * .8 }; if (!wolno(q.x, q.y, 26) || !wPolanie(p, q)) continue; const d = hypot(q.x - p.sr.x, q.y - p.sr.y); if (d < naj) { naj = d; c = q; } }
  S.rzeczy.push({ dar: 'r1', x: c.x, y: c.y, z: 0, p, t: -.5 - Nowa.WYB });
}
function wezDar(o) {
  const m = S.mag, d = o.dar; dzw('dar'); bujnij(m, 9); o.nie = 1; krag({ x: o.x, y: o.y }, 'blysk', 80, { d: .5 });
  let g_ = null; if (d === 'r1') { PDR.roz = 2; g_ = 'r1'; } if (d === 'r2') { PDR.roz = 3; PDR.ob = max(PDR.ob, 2); g_ = 'r2'; }
  zapisz(); if (g_) { nowe_g = g_; Nowa.pokaz(+g_[1]); }
}
function krokRzeczy(p) { // goście odzywają się, gdy mag podejdzie
  krokKupca();
  for (const o of S.rzeczy) if (o.gosc && !o.rzekl && o.t > .5 && o.p === p && odl(o, S.mag) < 190 && tryb === 'gra') { o.rzekl = 1; const q = Kupcy.mowa(o.k); if (q) { napis(o, q, 2.8); bujnij(o, 7); } }
}
function rysDar(o, lista) {
  if (Nowa.wMapie(o)) { const i = laz('rz_pusta'); if (i) Nowa.naMapie(o, i, 104, lista); return; }
  const spad = o.t < .34 ? (1 - (max(0, o.t) / .34) ** 2) * 260 : 0, kol = '#ffd76a';
  const z = spad + 10 + 4 * sin(S.t * 2.6), i = laz(o.dar[0] === 'r' && o.dar !== 'ratunek' ? 'rz_pusta' : o.dar === 'atak' ? 'guz0' : 'guz1'), w = /^r\d/.test(o.dar) ? 104 : 66; if (o.t > .34) blaskP(o.x, o.y, 78 + 6 * sin(S.t * 3), kol, .8); rysCien(o.x, o.y, z, 20); if (i) lista.push([o.y, () => g.drawImage(i, o.x - w / 2, o.y - z - w * .8, w, w * i.height / i.width)]);
}
function rysKlucz(lista) { // nad zamkniętą bramą do skrzyni wisi znak żywiołu, który ją otwiera
  for (const p of S.mapa) if (p.bSk && p.bSk.zamk && p.stan !== 'czeka' && p.bSk.f > .9) { const b = p.bSk, y = b.sy - b.h * .75 - 18 + 3 * sin(S.t * 2.4), sk = kluczSk(p), kol = W[sk].kol; lista.push([b.sy + 60, () => { blaskP(b.x, y, 40, kol, .7, 1); zeton(I['ru_' + sk], b.x, y, 36); }]); }
}

/* ---------- powrót do Wieży ---------- */
function final(dt) {
  const w = S.wst, m = S.mag, p = w.p; if (S.portal) return; if (p.stan !== 'walka' || m.t < .34) return; if (!w.idzie) { if (odl(m, w.mistrz) > 188 && odl(m, p.sr) > 70) return; w.idzie = 1; S.stoj = 1; palec = null; ster.x = ster.y = 0; }
  const q = w.t; w.t += dt; const chw = t => q < t && w.t >= t;
  if (chw(.1)) { laz('final'); laz('eg_komisja'); } if (chw(.3)) { PDR.runy.forEach((r, i, l) => S.rzeczy.push({ runa: r, krag: i / l.length * 2 * PI, x: m.x, y: m.y, z: 50, t: -.1 - i * .09 })); dzw('dar'); }
  for (const o of S.rzeczy) if (o.krag !== undefined) { const a = o.krag + w.t * .8, R = 92 * min(1, max(0, (w.t - .3) * 1.4)); o.x = m.x + cos(a) * R; o.y = m.y + 6 + sin(a) * R * .5; o.z = 48 + 5 * sin(w.t * 3 + o.krag * 3); }
  if (chw(2.6)) { napis(m, 'A… a…', 1.5); dzw('wdech'); } if (w.t > 2.6 && w.t < 4) m.a = -11 * min(1, (w.t - 2.6) / .8) + sin(S.t * 55) * 1.1;
  if (chw(4)) { m.a = 0; napis(w.mistrz, 'Nawet nie próbuj.', 3); bujnij(w.mistrz, 13); w.mistrz.pod = .001; dzw('stuk', 1.4); } if (chw(7.4)) { S.wygrana = 1; S.koniec = .001; dzw('dar'); }
}

/* ---------- przyciski ataku i ratunku ---------- */
const bylGuz = ['', ''];
/* Runa w przycisku stygnie po użyciu: znak robi się szary jak wykuty w kamieniu, a potem jego kolor powoli wraca od dołu, aż rozżarzy się cały. Oprawa i kamień się nie zmieniają. */
const ZNAKI = {}, WZ = 150;
const SUROWE = {};
function surowy(k) { // w Podróży z kośćmi w pierścieniu siedzi surowy żywioł z tacy
  if (SUROWE[k]) return SUROWE[k]; const i = laz('sk_bryly'); if (!i) return null; const c = document.createElement('canvas'), s = i.height; c.width = c.height = s; c.getContext('2d').drawImage(i, 'ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split(' ').indexOf(k) * s, 0, s, s, 0, 0, s, s); return SUROWE[k] = c;
}
function znakRuny(k) { // z obrazka runy wycina sam znak: to, co na szarym kamieniu jest kolorowe; daje zimną runę i maskę znaku
  const ko = !!(PDR && PDR.kosci), kl = k + (ko ? '_e' : ''); if (ZNAKI[kl]) return ZNAKI[kl]; const i = ko ? surowy(k) : laz('ru_' + k); if (!i) return null; const pl = () => { const c = document.createElement('canvas'); c.width = c.height = WZ; return c; }, z = pl(), m = pl(), a = z.getContext('2d', { willReadFrequently: true }), b = m.getContext('2d'), s = WZ / max(i.width, i.height), w = i.width * s, h = i.height * s;
  a.drawImage(i, (WZ - w) / 2, (WZ - h) / 2, w, h); const d = a.getImageData(0, 0, WZ, WZ), e = b.createImageData(WZ, WZ), p = d.data, q = e.data, jasny = /smierc|kamien|wiatr/.test(k);
  for (let n = 0; n < p.length; n += 4) { const mx = max(p[n], p[n + 1], p[n + 2]), mn = min(p[n], p[n + 1], p[n + 2]), y = .3 * p[n] + .59 * p[n + 1] + .11 * p[n + 2], x = (n / 4) % WZ - WZ / 2, v = floor(n / 4 / WZ) - WZ / 2, sr = 1 - max(0, min(1, (hypot(x, v) / WZ - .37) * 14)), zn = min(1, max(0, (jasny ? (y - 105) / 50 : max((mx - mn - 70) / 60, (y - 165) / 40)))) * sr * p[n + 3] / 255; if (ko) { const g_ = 16 + y * .42; q[n + 3] = p[n + 3]; q[n] = q[n + 1] = q[n + 2] = 255; p[n] = p[n + 1] = g_; p[n + 2] = g_ * 1.16; continue; } q[n] = q[n + 1] = q[n + 2] = 255; q[n + 3] = zn * 255; const g_ = 34 + y * .3; p[n] += (g_ - p[n]) * zn; p[n + 1] += (g_ - p[n + 1]) * zn; p[n + 2] += (g_ * 1.16 - p[n + 2]) * zn; }
  a.putImageData(d, 0, 0); b.putImageData(e, 0, 0); return ZNAKI[kl] = { zimna: z, maska: m, i, w, h, rob: pl() };
}
function zarRuny(e, k, f) {
  const c = e.querySelector('canvas'), z = znakRuny(k); if (!z) return; const pelny = f >= 1, op = k + (PDR && PDR.kosci ? 'e' : '') + (pelny ? 1 : ''); if (pelny && c.op === op) return; if (pelny && c.op === op.slice(0, -1)) { e.classList.remove('gotowy'); void e.offsetWidth; e.classList.add('gotowy'); } c.op = op;
  const q = c.getContext('2d'); if (c.width !== WZ) c.width = c.height = WZ; q.clearRect(0, 0, WZ, WZ); if (pelny) { q.drawImage(z.i, (WZ - z.w) / 2, (WZ - z.h) / 2, z.w, z.h); return; }
  q.drawImage(z.zimna, 0, 0); const y = WZ * (.86 - .72 * f), t = performance.now() / 1000, fala = p => { p.beginPath(); p.moveTo(0, WZ); for (let x = 0; x <= WZ; x += 6) p.lineTo(x, y + 3 * sin(x * .07 + t * 2.4) + 2 * sin(x * .13 - t * 1.7)); p.lineTo(WZ, WZ); p.closePath(); };
  q.save(); fala(q); q.clip(); q.drawImage(z.i, (WZ - z.w) / 2, (WZ - z.h) / 2, z.w, z.h); q.restore();
  const r = z.rob.getContext('2d'); r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, WZ, WZ); r.lineWidth = 9; r.lineJoin = 'round'; r.strokeStyle = W[k].kol; fala(r); r.stroke(); r.lineWidth = 3.5; r.strokeStyle = '#fff8dc'; r.stroke(); r.globalCompositeOperation = 'destination-in'; r.drawImage(z.maska, 0, 0); q.globalCompositeOperation = 'lighter'; q.drawImage(z.rob, 0, 0); q.globalCompositeOperation = 'source-over';
}
function guziki() {
  Srodek.guzik();
  const gra_ = (tryb === 'gra' || Przej.wchodzi) && S && !S.koniec && !S.pokaz;
  for (const n of [0, 1]) {
    const e = $(n ? 'ratunek' : 'atak'), k = PDR ? n < PDR.guz && PDR.p[n] : n ? 'test' : null, jest = gra_ && !!k; if (e.hidden === jest) e.hidden = !jest; if (!jest) continue;
    if (bylGuz[n] !== k) { bylGuz[n] = k; const a = e.querySelector('img'), b = e.querySelector('canvas'); a.src = k === 'test' ? adr('g/przycisk_ratunek.webp') : adr(`g/guz${n}.webp`); b.hidden = k === 'test'; b.op = ''; e.style.opacity = ''; if (k !== 'test') { e.setAttribute('aria-label', (n ? 'Ratunek: ' : 'Atak: ') + OPISP[k][n]); } else e.setAttribute('aria-label', 'Ratunek: odepchnij i zamroź'); }
    const cd = PDR ? S.cd[n] / (S.cdm[n] || 1) : max(0, S.mag.ratunek) / czasTarczy(); if (k === 'test') e.style.opacity = cd > 0 ? .35 + .4 * (1 - cd) : 1; else zarRuny(e, k, 1 - cd);
    e.classList.toggle('podpowiedz', !!PDR && !(PDR.uzyte >> n & 1) && cd <= 0 && S.wrogowie.some(zywy));
  }
}
function rysTytul(w, h) { // nazwa krainy na początku drogi
  const q = S.tytul; if (!q || S.t > q.d) return; const al = min(1, S.t / .4) * min(1, (q.d - S.t) / .6); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 46px ${CZCION}`; const sz = g.measureText(tl(q.txt)).width; if (sz > w - 40) g.font = `800 ${46 * (w - 40) / sz}px ${CZCION}`; /* długa nazwa mieści się na wąskim telefonie */ g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0d0a1ee0'; g.strokeText(tl(q.txt), w / 2, h * .18); g.fillStyle = '#ffd98a'; g.fillText(tl(q.txt), w / 2, h * .18); g.restore();
}
