'use strict';
/* Stół z kośćmi: stoi w Podróży tam, gdzie dawniej było ognisko, i zastępuje też kowadło i tabliczkę z runami.
   Nauka: każdy z pierwszych siedmiu stołów pokazuje coś nowego (pole lekcja w krainy.js): 1 rzut jedną kością, 2 malowanie świeżo zdobytym żywiołem i wybór żywiołu do różdżki, 3 malowanie bez podpowiedzi, a farb przybywa z każdą nową runą, 4 druga kość i combo, 5 trzecia kość i zamiana miejsc, 6 młot szopa, 7 różdżka, która wymaga więcej uderzeń. Etapów, których gracz jeszcze nie zna, nie ma na stole. Gest pokazuje łapa szopa.
   Zasady: 1. farby: wylosowane słoiki (runy minus 2, najwyżej 6; w egzaminie 5), każdy maluje jedną ściankę, można użyć ile się chce; 2. rzuty: na początku zawsze lecą wszystkie kości, dlatego wolno zamalować każdą ściankę, a potem gracz trzy razy wrzuca do kubka dowolne kości i rzuca nimi naraz; kości run może przy tym zamieniać miejscami, także kość z kubka z kością na stole;
   3. układanie: kości zamieniają się miejscami, a na stole leżą trzy żywioły wylosowane ze zdobytych, których nie ma w różdżkach. Gracz wymienia, ile chce, a reszta różdżek zostaje. Kości leżą tak aż do następnego stołu.
   Po rzutach szop bierze młot: światło biega po miejscach, a gracz zatrzymuje je tam, gdzie szop ma uderzyć. Przy każdym stole jest zawsze jedno darmowe uderzenie, więcej dają tylko rzeczy od kupców (efekt mlot).
   Kość ulepsza się po jednym uderzeniu, a na drugi poziom po dwóch następnych; różdżka za każdym razem potrzebuje o jedno więcej (KOSZT). Uderzenia zostają na zawsze przy miejscu, w K.ud.
   Pierścienie (atak i ratunek) są tu wyłączone, PDR.guz = 0: za dużo naraz. Wrócą później, w innym miejscu niż stół.
   Zaznaczenie nigdy nie jest obrysem: to, co wybrane, podnosi się ze stołu i pada na nie światło świecy. */
const SK_IM = ['sk_blat', 'sk_stol0', 'sk_stol1', 'sk_stol2', 'sk_zywe', 'sk_farby', 'sk_kosci', 'sk_bryly', 'szop_mlot', 'sk_kubek', 'sk_kubek_p', 'sk_rynna', 'sk_plyn', 'sk_znak'];
const LEG = { ogien: ['wybucha przy trafieniu', 'robi duży wybuch', 'robi ogromny wybuch'], piorun: ['skacze po 3 wrogach', 'skacze po 4 wrogach', 'skacze po 5 wrogach'], natura: ['strzela, woła duszka', 'strzela, woła dużego duszka', 'strzela, woła dwa duszki'], zimno: ['strzela dwoma soplami', 'strzela trzema soplami', 'strzela czterema soplami'], woda: ['zamyka wroga w bańce', 'zamyka wroga w dużej bańce', 'puszcza dwie bańki na wrogów'], trucizna: ['trująca chmura goni wroga', 'duża trująca chmura goni wroga', 'ogromna trująca chmura goni wroga'], swiatlo: ['bije ten sam cel coraz mocniej', 'szeroko, coraz mocniej bije cel', 'bardzo szeroko, coraz mocniej bije'], smierc: ['rani z bliska bez przerwy', 'mocno rani z bliska bez przerwy', 'rani z bliska dwóch naraz'], kamien: ['przesuwa wrogów głazem', 'toczy głaz, z którego leci kamyk', 'toczy głaz i sypie kamykami'], wiatr: ['wciąga wrogów w wir', 'wciąga wrogów w duży wir', 'wciąga wrogów w ogromny wir'] }; // co robi strzał różdżki: zwykły, z pierwszym i z drugim poziomem ulepszenia
const trzy = o => { for (const k in o) if (o[k].length < 3) o[k].push('bardzo ' + o[k][1]); return o; }; // trzeci opis to drugi poziom ulepszenia
const SKROT = trzy({ ogien: ['podpala', 'mocno podpala'], piorun: ['zwiększa obrażenia', 'mocno zwiększa obrażenia'], natura: ['oplątuje', 'mocno oplątuje'], zimno: ['spowalnia', 'mocno spowalnia'], woda: ['pryska na innych', 'mocno pryska na innych', 'bardzo mocno pryska'], trucizna: ['zatruwa', 'mocno zatruwa'], swiatlo: ['czasem bije podwójnie', 'często bije podwójnie'], smierc: ['leczy maga', 'mocno leczy maga'], kamien: ['odpycha', 'mocno odpycha'], wiatr: ['dobija słabych', 'częściej dobija słabych', 'dużo częściej dobija słabych'] }); // co kość dodaje różdżce
const CO_ROBI = trzy({ ogien: ['podpala wroga', 'mocno podpala wroga'], piorun: ['trafiony wróg mocniej obrywa', 'trafiony wróg dużo mocniej obrywa', 'trafiony wróg obrywa najmocniej'], natura: ['łapie wroga w pnącza', 'długo trzyma wroga w pnączach'], zimno: ['spowalnia wroga', 'mocno spowalnia wroga'], woda: ['pryska na wrogów obok', 'mocno pryska na wrogów obok'], trucizna: ['zatruwa wroga', 'mocno zatruwa wroga'], swiatlo: ['czasem bije podwójnie', 'często bije podwójnie'], smierc: ['leczy maga', 'mocno leczy maga'], kamien: ['odpycha wroga', 'mocno odpycha wroga'], wiatr: ['dobija ledwo żywych, oprócz bossów', 'częściej dobija ledwo żywych wrogów', 'dużo częściej dobija ledwo żywych'] }); // opis kości jednym zdaniem
const KOL_COMBO = { 'Gejzer': '#25cdb4', 'Pożar lasu': '#d8a60a', 'Burza': '#4657ff', 'Grom': '#ffec5c', 'Bagienne duszki': '#1f9a62', 'Wściekłe pieńki': '#c9611c', 'Zatruty sopel': '#35dd98', 'Lodowe lustro': '#a9d8ee', 'Wrzątek': '#b145e2', 'Bańka pod prądem': '#18d2ff', 'Wybuch gazu': '#ff9420', 'Zaraza': '#87992a', 'Pryzmat': '#ff6ed8', 'Zaćmienie': '#6f35e6', 'Ożywieniec': '#4df262', 'Nagrobki': '#8492ab', 'Meteoryt': '#f5301f', 'Śnieżna kula': '#dcefff', 'Oko cyklonu': '#17a3bd', 'Trujący tuman': '#c3ec3c' }; // każde combo ma własny kolor płynu w oknie różdżki
const Stolik = (() => {
  const RR = 'ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split(' '); // kolejność na arkuszach
  const PZ = [[220, 92], [76, 232], [364, 232], [99, 114], [341, 114], [220, 312]], SR = [220, 203], PP = [[60, 312], [380, 312]], KUB = [220, 450]; // różdżki, kości run, środek kręgu, pierścienie, kubek
  const BOK = 54, RO = (a, b) => PDR.egz ? (PDR.egz.f >= a) + (PDR.egz.f >= b) : 0, /* w egzaminie stół rośnie z biomami, żeby na końcu prawie zawsze dało się złożyć dwa lub trzy comba */ ILE_R = () => max(1, 3 + rz('rzuty') + RO(3, 9)), ILE_F = () => max(0, min(6, (PDR.egz ? 5 : max(0, min(6, PDR.runy.length - 2))) + rz('farby'))), /* farby: tyle, ile zdobytych run, minus 2; w egzaminie 5; rzeczy i klątwy zmieniają tę liczbę, ale słoików nigdy nie ma więcej niż 6 */ ILE_Z = () => min(7, 3 + rz('zywioly') + RO(1, 3)), NAJ_Z = 7, LAPA = [6, 2]; // LAPA: czubek palca na obrazku łapy
  const KOSZT = i => i < 3 ? [2, 3] : [1, 2], KOLEJ = [0, 4, 2, 5, 1, 3]; // ile uderzeń na pierwszy i drugi poziom; którędy biegnie światło
  let K = null, v = null, c = null, k = null, T = 0, bylo = 0, cienK = null, przod = null; 

  /* ---------- stan ---------- */
  const o1 = t => max(0, min(1, t)), wsp = t => t * t * (3 - 2 * t);
  let rs = null; const rnd = () => rs ? rs() : random(), tasuj = a => { for (let i = a.length - 1; i > 0; i--) { const q = floor(rnd() * (i + 1)); [a[i], a[q]] = [a[q], a[i]]; } return a; }; // w Egzaminie stół losuje z ziarna biegu: po odświeżeniu strony leżą te same farby i wypadają te same ścianki
  const kosc = l => { const z = tasuj([...l]); return { f: tasuj([0, 1, 2, 3, 4, 5].map(i => z[i % z.length])), g: floor(rnd() * 6), nowa: 1 }; };
  const nowy = () => ({ d: [], n: 0, ud: {} }); // ud: ile uderzeń młota dostało każde miejsce
  const lekcja = () => PDR.okno || !S.ogn ? 0 : KRAINA[S.ogn.p.nr].lekcja || 0;
  const ile = () => PDR.ob, lezy = j => v.ko[j] && v.ko[j].stan === 'lezy', kostki = () => [...K.d.slice(0, ile()).keys()], czeka = () => v.kub.stan === 'zbiera' && !v.kub.juz, wRuchu = () => kostki().some(j => !lezy(j) && !(czeka() && /skok|kubek/.test(v.ko[j].stan))), wyjma = j => czeka() && v.kub.w.includes(j), // czeka: kości leżą w kubku i można jeszcze dorzucać; wyjma: tę wolno z niego wyjąć
     da = j => K.d[j];
  function zgraj() { // układ na stole od razu trafia do Podróży, więc comba liczy ta sama funkcja co w walce
    for (let j = 0; j < 3; j++) PDR.m[j] = j < ile() && K.d[j] && (!v || lezy(j)) ? K.d[j].f[K.d[j].g] : null;
    PDR.mie = {}; for (let i = 0; i < 6; i++) { const p = zUd(i); if (p) PDR.mie[mie(i)] = p; }
  }
  const ud = i => K.ud[mie(i)] || 0, zUd = i => { const [a, b] = KOSZT(i), u = ud(i); return u >= a + b ? 2 : u >= a ? 1 : 0; }, brakuje = i => { const [a, b] = KOSZT(i), u = ud(i); return u < a ? [u, a] : u < a + b ? [u - a, b] : null; }; // brakuje: ile uderzeń już jest na następny poziom i ile ich trzeba
  const doBicia = () => KOLEJ.filter(i => otw(i) && brakuje(i)), jestMlot = () => PDR.kr > 1 || !!PDR.egz || !!PDR.okno, uderzen = () => PDR.egz && egz('bezmlota') ? 0 : 1 + rz('mlot');
  const mie = i => i < 3 ? 'r' + i : 'm' + (i - 3), poziom = i => PDR.mie[mie(i)] || 0, otw = i => i < 3 ? i < PDR.roz : i - 3 < ile();
  const mam = () => [0, 1, 2].filter(i => i < PDR.roz && reR(i)).length;

  function mozliwe() { // comba, które da się ułożyć z tego, co widać na stole: różdżka i dwie różne kości; przy malowaniu liczą się wszystkie ścianki, a przy układaniu także żywioły pod stołem
    if (!v || ile() < 2 || PDR.egz && egz('bezcomb')) return []; const kol = kostki().map(j => v.faza === 'farby' ? da(j).f : PDR.m[j] ? [PDR.m[j]] : []), roz = [...PDR.r.slice(0, PDR.roz), ...(v.faza === 'uklad' ? K.los : [])];
    return Object.values(REAKCJE).filter(R => roz.includes(R.k) && kol.some((a, i) => a.includes(R.a) && kol.some((b, j) => j !== i && b.includes(R.b)))).map(R => R.id);
  }

  /* ---------- wejście i wyjście ---------- */
  function otworz(nowaR = null) {
    rs = PDR.egz ? Egz._.ziarno((PDR.egz.zs || PDR.egz.z) + '/stol' + PDR.egz.f) : null; K = PDR.kosci; PDR.guz = 0; if (PDR.okno && S.ogn) S.ogn.gas = null; K.ud ||= {}; if (K.kul || K.l || K.s) { if (K.kul) for (let i = 0; i < 6; i++) { const n = min(2, K.kul.filter(q => q.m === i).length), [a, b] = KOSZT(i); K.ud[mie(i)] = max(ud(i), n > 1 ? a + b : n ? a : 0); } delete K.kul; delete K.l; delete K.s; delete K.p; delete K.z; } /* starsze zapisy miały kulki: każda zamienia się w tyle uderzeń, ile trzeba na jej poziom */ tryb = 'stolik'; przyOgnisku = true; palec = null; ster.x = ster.y = 0; for (const q in klaw) klaw[q] = 0; const od = !PDR.okno && PDR.ulO.includes(idOgniska());
    const rt = S.ogn && S.ogn.p && S.ogn.p.runa, swz = S.zalozona || (!PDR.okno && rt && PDR.runy[PDR.runy.length - 1] === rt ? { k: rt } : null); // świeży żywioł, także po odświeżeniu strony
    const lek = lekcja(); for (let j = 0; j < ile(); j++) K.d[j] ||= kosc(PDR.runy);
    for (let n = 0; n < PDR.guz; n++) PDR.p[n] ||= PDR.runy[PDR.runy.length - 1 - n] || PDR.runy[0];
    if (od && K.los) K.los = K.los.map(r => PDR.r.includes(r) ? null : r); else { const z = swz, wolne = tasuj(PDR.runy.filter(r => !PDR.r.includes(r))), pew = z && [z.k, z.st].find(r => wolne.includes(r)); K.los = PDR.egz && PDR.egz.w !== null && !PDR.egz.f ? [] /* tylko w wyzwaniu dnia pierwszy stół gra samymi różdżkami postaci; bez pustych dołków, bo wyglądały na błąd */ : tasuj((pew ? [pew, ...wolne.filter(r => r !== pew)] : wolne).slice(0, ILE_Z())); } // świeżo zdobyty żywioł, albo ten, który on wypchnął z różdżki, zawsze jest wśród wylosowanych
    v = { lek, mal: lek !== 1, ukl: lek !== 1, spok: 0, dot: 0, faza: od ? 'uklad' : 'farby', ko: {}, sloje: [], wyb: null, rz0: ILE_R(), rzuty: ILE_R(), sel: 'r0', a: { siatki: 0, krag: od ? 1 : 0, kubek: 0, taca: 0, wejscie: 0 }, zl: [0, 0, 0, 0, 0, 0], iskry: [], loty: [], kregi: [], za: [], sk: Array(8 + NAJ_Z).fill(0), tz: 0, op: null, pl: DROGI.map(() => ({ r: null, a: 0, b: 0 })), ok: [0, 1, 2].map(() => ({ r: [null, null], f: [0, 0], c: 0, R: null })), kub: { stan: 'pusty', t: 0, w: [], s: 1, kat: 0, x: 0, y: 0, sq: 0, vs: 0 }, byl: PDR.r.join(), trz: null, cg: null };
    const na = K.d.flatMap(d => d.f), brak = PDR.runy.find(r => !na.includes(r)); if (!od && lek === 2) v.sloje = [{ r: brak || PDR.runy[PDR.runy.length - 1], uz: null }]; /* pierwsza farba to żywioł, którego nie ma jeszcze na kości */ else if (!od && v.mal) { const zn = PDR.runy, l = []; if (nowaR || swz) l.push(nowaR || swz.k); else if (lek === 3 && brak) l.push(brak); /* kto nie zamalował ścianki przy poprzednim stole, dostaje ten żywioł jeszcze raz */ let p = []; const nF = ILE_F(); while (l.length < nF) { if (!p.length) p = tasuj(zn.filter(q => zn.length <= nF || !l.includes(q))); l.push(p.pop()); } v.sloje = tasuj(l.slice(0, nF)).map(r => ({ r, uz: null, kr: lek ? 0 : rz('krople') })); }
    v.cb = !od && !PDR.okno && ile() > 1 && (lek === 4 || !PDR.ksiega.length) ? 1 : 0; /* pierwsze combo stół tylko podpowiada, gracz nie musi go robić: 1 jeszcze nie ma, 2 kości już pasują, 0 bez podpowiedzi */
    v.musi = !od && (lek === 2 || lek === 3 && !!brak); /* pierwszego malowania nie można pominąć */
    for (const j of kostki()) { const [x, y] = mj(j); v.ko[j] = { stan: od ? 'lezy' : 'siatka', x, y, t: 0 }; } if (od) zgraj(); else { zgraj(); PDR.m = [null, null, null]; } for (let i = 0; i < 6; i++) v.zl[i] = poziom(i);
    Przej.wejdz($('stolik'), S.ogn); T = 0; bylo = 0; dzw('karta'); $('sk_ksiega').hidden = ile() < 2; $('sk_fazy').hidden = lek === 1; $('sk_fazy').firstElementChild.hidden = !v.mal; $('sk_fazy').children[2].hidden = !jestMlot(); $('sk_lapa').hidden = true; { const q = wMiejscu('stol'), e = $('sk_rzecz'); e.hidden = !q; if (q) e.src = `g/t_${q}.webp?v=210`; } rozmiar_(); teksty(); v.nr = (otworz.nr = (otworz.nr || 0) + 1); requestAnimationFrame(t => v && klatka(t, v.nr));
  }
  function zejdz() { // różdżki błyskają, świeca gaśnie, a mag idzie dalej
    for (const j of kostki()) v.ko[j].stan = 'lezy'; /* kość, która jeszcze leci na miejsce, też się liczy */ zgraj(); K.n++; for (const j of kostki()) delete da(j).nowa; const b = v.byl.split(','); v = null; Przej.wyjdz($('stolik'), S.ogn); tryb = 'gra'; dzw('stuk', 1.2); odkryj(); swieza = null; const pu = S.puste, st0 = S; S.puste = 0; S.psik = null; /* żywioły wracają ze stołu do różdżek */
    rozdzki().forEach((q, i) => { if (q && (pu || b[i] !== q)) setTimeout(() => { if (S === st0) iskry(i); }, 420 + 170 * i); }); /* błyskają dopiero, gdy krąg się zamknie */ S.duszki = []; S.mag.co = {}; S.kom = {}; S.trwa = []; S.wabik = null; for (const w of S.wrogowie) w.mor = 0;
    postawKukle(); if (PDR.okno || !PDR.ulO.includes(idOgniska())) { if (!PDR.okno) PDR.ulO.push(idOgniska()); /* w testach stół też gaśnie, ale można do niego wrócić */ if (S.ogn && S.ogn.gas === null) { S.ogn.gas = S.t + .8; const st = S; setTimeout(() => { if (S === st) dzw('gasnie'); }, 800); } } zapisz();
  }

  /* ---------- fazy ---------- */
  const mj = j => [PZ[j + 3][0], PZ[j + 3][1] - 6]; // miejsce kości w kręgu
  function ps(j) { // środek ścianek jednej kości na suknie
    const n = min(3, ile()); return n < 2 ? [220, 200] : n < 3 ? [j ? 311 : 129, 200] : [[129, 122], [311, 122], [220, 274]][j];
  }
  const kratka = (j, i) => { const [x, y] = ps(j); return [x + (i % 3 - 1) * 54, y + (floor(i / 3) - .5) * 54]; }; // trzy ścianki w rzędzie, dwa rzędy
  const poz_ = (s, d, f) => v.za.push({ t: -d, d: s, f, raz: 0 }); // drobne odliczanie na wspólnym zegarze
  function doRzutow() {
    v.faza = 'rzuty'; v.wyb = null; v.pierw = 1; for (const j of kostki()) { const o = v.ko[j]; o.t = 0; [o.x, o.y] = ps(j); o.stan = 'sklada'; o.t = -j * .16; o.st = 0; } v.tempo = v.lek === 1 ? 1 : 1.5; dzw('karta'); teksty();
  }
  function rzuc(j) { // kość wskakuje do kubka i czeka tam na rzut
    if (v.faza !== 'rzuty' || !lezy(j) || wRuchu()) return; if (!v.rzuty) return dzw('stuk', .6); v.op = null; dzw('kulka'); doKubka(j, 0); zgraj(); teksty();
  }
  function przestaw(a, b, g) { // kość a upuszczona na miejsce b; wyciągnięta z kubka zamienia się z kością ze stołu, która wskakuje do kubka za nią
    v.zam = 1; const o = v.ko[a], z = v.ko[b], wk = v.kub.w.includes(b); [K.d[a], K.d[b]] = [K.d[b], K.d[a]]; v.ko[b] = o; v.ko[a] = z; v.kub.w = v.kub.w.map(q => q === b ? a : q); Object.assign(o, { stan: 'sunie', t: 0, x0: g.px, y0: g.py }); [z.x, z.y] = mj(b);
    if (!wk) { if (g.kub && v.rzuty) doKubka(a, 0); else Object.assign(z, { stan: 'sunie', t: 0, x0: z.x, y0: z.y }); } dzw('kulka'); zgraj(); teksty();
  }
  function wyjmij(j) { v.op = null; v.kub.w = v.kub.w.filter(q => q !== j); Object.assign(v.ko[j], { stan: 'sunie', t: 0, x0: KUB[0], y0: KUB[1] - 60 }); if (!v.kub.w.length) v.kub.stan = 'pusty'; dzw('kulka'); teksty(); }
  function rzucKubkiem() { if (!v || v.faza !== 'rzuty' || !czeka() || !v.rzuty || wRuchu()) return; v.rzuty--; v.op = null; v.kub.juz = 1; teksty(); } // jeden rzut, wszystkie kości z kubka
  function doKubka(j, op) { v.pew = 0; const o = v.ko[j]; Object.assign(o, { stan: 'skok', t: -op, x0: o.x, y0: o.y, os: los(0, 7) }); v.kub.w.push(j); v.kub.stan = 'zbiera'; v.kub.t = 0; v.kub.ost = 1e9; v.kub.juz = 0; }
  function wysyp() { // wynik losuje się tutaj, a kość dotacza się do wylosowanej ścianki
    const wyn = ustawione(); v.kub.stan = 'rzuca'; v.kub.t = 0; v.kub.s = random() < .5 ? -1 : 1; v.kub.syp = 0; v.kub.w.sort((a, b) => a - b).forEach((j, n) => { const o = v.ko[j]; o.stan = 'rzut'; o.r = null; o.t = -.2 - n * .07; o.st = 0; da(j).g = wyn[j] ?? floor(rnd() * 6); delete da(j).nowa; o.r = plan(mj(j)); }); v.kub.w = [];
  }
  /* pierwsze combo: górna różdżka i dwie górne kości. Po pierwszym rzucie jedna kość pasuje, a pierwszy przerzut drugiej daje combo. Potem decyduje już tylko los. */
  const cbR = () => [PDR.r[0], ...K.los, ...PDR.r.slice(1, PDR.roz)].filter(Boolean), cbJest = () => v.cbk && lezy(0) && lezy(1) && !!przepis(v.cbk, [PDR.m[0], PDR.m[1]]), cbCzeka = () => v.cb > 1 && !v.wlozyl && !mam() && cbJest(), cbZla = () => [1, 0].find(j => da(j).f.some(q => przepis(v.cbk, [PDR.m[1 - j], q]))) ?? 1;
  function cbPara(l) { for (const k_ of l) for (const R of Object.values(REAKCJE)) if (R.k === k_) for (const p of [[R.a, R.b], [R.b, R.a]]) if (p.every((r, j) => da(j).f.includes(r))) return [k_, p]; return null; }
  function ustawione() { // tylko przy stołach, które uczą, pojedynczy rzut pokazuje to, o czym mowa; poza tym zawsze decyduje los
    const w = {}, pier = v.rzuty === v.rz0, kt = (j, f) => tasuj([0, 1, 2, 3, 4, 5].filter(i => f(da(j).f[i])))[0];
    if (v.lek === 1 && v.rzuty >= v.rz0 - 1) { const z = pier ? PDR.r[0] : da(0).f[da(0).g]; w[0] = kt(0, r => r !== z); } // inny żywioł niż w różdżce, a po pierwszym przerzucie inny niż przed chwilą
    if (v.lek === 2 && pier) for (const s of v.sloje) if (s.uz) w[s.uz.j] = s.uz.i; // świeżo pomalowana ścianka
    if (v.cb === 1) { const kub = j => v.kub.w.includes(j), P = pier || kub(0) && kub(1) ? cbPara(v.cbk ? [v.cbk] : cbR()) : null;
      if (P) { v.cbk = P[0]; w[0] = kt(0, r => r === P[1][0]); w[1] = (pier ? kt(1, r => !przepis(P[0], [P[1][0], r])) : undefined) ?? kt(1, r => r === P[1][1]); }
      else if (pier) v.cb = 0; else for (const j of [0, 1]) if (kub(j) && !kub(1 - j)) w[j] = kt(j, r => przepis(v.cbk, [PDR.m[1 - j], r])); if (!pier) v.cbR = 1; }
    return w;
  }
  function plan(cel) {
    const Bk = BOK, s = v.kub.s, C = [KUB[0] + s * 46 + los(-7, 7), KUB[1] - 84], wew = ([x, y]) => x > 54 && x < 386 && y > 66 && y < 336; let naj = null; // kość odbija się tylko od sukna, więc nigdy nie wpada na napisy
    for (let i = 0; i < 80; i++) { const a = los(0, 2 * PI), d = [cos(a), sin(a)], G = [cel[0] - d[0] * 2 * Bk, cel[1] - d[1] * 2 * Bk * CA], e = a + los(-.6, .6), q = los(46, 92), B = [G[0] - cos(e) * q, G[1] - sin(e) * q * CA]; if (!wew(G) || !wew(B)) continue; const u = atan2(B[1] - C[1], B[0] - C[0]) - e, w = abs(atan2(sin(u), cos(u))) + random() * .9; if (!naj || w < naj.w) naj = { w, a, d, G, B }; }
    const { a, d, G, B } = naj || { a: PI / 2, d: [0, 1], G: [cel[0], cel[1] - 2 * Bk * CA], B: [cel[0], cel[1] - 2 * Bk * CA - 40] };
    return { C, B, G, d, psi: a - Math.round((a - YAW) / (PI / 2)) * PI / 2, sig: los(-2.4, 2.4), tau: los(.7, 1.2) * (random() < .5 ? -1 : 1), h: los(84, 120), w: los(5.4, 7.6), lean: random() < .4 ? los(.42, .7) : 0, t1: los(.36, .44), t2: .27, t3: .17, t4: los(.3, .42) };
  }
  function padlo(j) { // kość leży: błysk w kolorze żywiołu
    const o = v.ko[j], [x, y] = mj(j); Object.assign(o, { stan: 'lezy', x, y, t: 0 }); zgraj(); const r = da(j).f[da(j).g]; blysk_(x, y, W[r].kol, 1); dzw(r === 'natura' ? 'pnacza' : r);
    if (!wRuchu()) { const n = v.mam || 0; v.mam = mam(); if (v.mam > n) dzw('dar'); } teksty();
  }
  function koncz() { // zostały rzuty: pierwsze dotknięcie tylko pyta, a drugie, trochę później, kończy
    if (!v || v.faza !== 'rzuty' || wRuchu() || v.kub.w.length) return; if (v.pew) { if (T - v.pew > .35) doMlota(); return; } v.pew = T; v.op = null; dzw('kulka'); teksty();
  }
  /* ---------- młot szopa ---------- */
  function doMlota() { // darmowe uderzenie jest zawsze, także wtedy, gdy zostały rzuty
    v.pew = 0; v.op = null; if (!v.ukl || !jestMlot() || !uderzen() || !doBicia().length) return doRozdzek(); v.faza = 'mlot'; v.ml = { n: uderzen(), st: 'biega', t: 0, i: doBicia()[0], kr: 0 }; zgraj(); dzw('szop'); teksty();
  }
  const TAKT = () => v.lek === 6 ? .5 : .34, stoiM = i => { const x = PZ[i][0], s = x > SR[0] + 20 ? -1 : 1; return [x + s * 74, PZ[i][1] + 42, s]; }; // co ile światło przeskakuje; gdzie staje szop, żeby młot trafił w środek
  function uderz() { const m = v && v.ml; if (!m || v.faza !== 'mlot' || m.st !== 'biega' || m.t < .3 && !m.kr) return; m.st = 'bije'; m.t = 0; m.traf = 0; m.byl = poziom(m.i); dzw('kulka'); teksty(); }
  function mlotRuch(dt) {
    const m = v.ml; if (!m || v.faza !== 'mlot') return; m.t += dt;
    if (m.st === 'biega') { if (m.t >= TAKT()) { m.t -= TAKT(); m.kr = 1; const l = doBicia(); m.i = l[(l.indexOf(m.i) + 1) % l.length]; dzw('stuk', .45); } return; }
    if (m.st === 'bije') {
      if (m.t > .82 && !m.traf) { m.traf = 1; K.ud[mie(m.i)] = ud(m.i) + 1; m.n--; zgraj(); const [x, y] = PZ[m.i], up = poziom(m.i) > m.byl; m.up = up; v.trzes = up ? 9 : 6; blysk_(x, y, '#ffd36a', up ? 1.8 : 1.1); pyl(x, y, 8); dzw('kuje'); if (up) dzw('dar'); teksty(); }
      if (m.t > 1.75) { m.t = 0; m.st = m.n > 0 && doBicia().length ? 'biega' : 'koniec'; if (m.st === 'biega') { m.kr = 0; if (!doBicia().includes(m.i)) m.i = doBicia()[0]; } teksty(); }
    }
  }
  function nity() { // złote kamienie pod miejscem: ile uderzeń już ma i ile trzeba na następny poziom
    const pe = laz('klejnot'), pu = laz('klejnot0'); if (!pe || !pu) return; const m = v.ml; for (let i = 0; i < 6; i++) { if (!otw(i)) continue; const swiezo = m.i === i && m.st !== 'biega' && m.traf && m.up, q = swiezo ? [1, 1] : brakuje(i); if (!q) continue; const n = swiezo ? KOSZT(i)[m.byl] : q[1], ma_ = swiezo ? n : q[0], [x, y] = PZ[i];
      for (let e = 0; e < n; e++) { const X = x + (e - (n - 1) / 2) * 21, Y = y + (i < 3 ? 45 : 44) + (n > 2 && e !== 1 ? -3 : 0), nowy_ = m.i === i && m.traf && m.st !== 'biega' && e === ma_ - 1, s = nowy_ ? 1 + .7 * max(0, 1 - (m.t - .82) / .3) : 1, h = 27 * s; k.save(); k.shadowColor = '#000c'; k.shadowBlur = 5; k.drawImage(e < ma_ ? pe : pu, X - h * .287, Y - h / 2, h * .573, h); k.restore(); } }
  }
  const SZ_M = { w: 396, h: 409, x: 225.7, y: 406, k: .4 }; // szop_mlot: trzy pozy obok siebie (czeka, zamach, uderzenie); x, y: środek dołu podstawki
  function szopM() { // szop z młotem w łapach: czeka na środku stołu, przeskakuje do wybranego miejsca, bierze zamach i uderza
    const m = v.ml, i = laz('szop_mlot'); if (!m || !i) return; const A = [SR[0], SR[1] + 52, 1]; let [x, y, s] = A, z = 0, poza = 0, gn = 1 + .01 * sin(T * 2.4), wych = 0;
    if (m.st === 'bije') { const B = stoiM(m.i), t = m.t, u = t < .1 ? 0 : t < .42 ? (t - .1) / .32 : t < 1.35 ? 1 : max(0, 1 - (t - 1.35) / .34), e = wsp(o1(u)); x = A[0] + (B[0] - A[0]) * e; y = A[1] + (B[1] - A[1]) * e; z = u > 0 && u < 1 ? 40 * sin(PI * u) : 0; s = u > .4 ? B[2] : 1;
      if (t > .44 && t < .78) { const q = wsp(o1((t - .44) / .26)); poza = 1; gn = .95 + .07 * q; wych = .07 * q; } else if (t >= .78 && t < 1.3) { poza = 2; gn = 1 - .07 * exp(-9 * (t - .78)) * cos(26 * (t - .78)); } }
    const M = SZ_M; cienK && k.drawImage(cienK, x - 50 + z * .16, y - 31 + z * .06, 100, 40); k.save(); k.translate(x, y - z); k.scale(s * M.k, M.k * gn); k.rotate(wych); k.drawImage(i, poza * M.w, 0, M.w, M.h, -M.x, -M.y, M.w, M.h); k.restore();
  }
  function doRozdzek() { if (!v.ukl) return zejdz(); v.pew = 0; v.faza = 'uklad'; v.op = null; zgraj(); v.sel = PDR.guz && !v.bylP && nowe_g && nowe_g[0] === 'p' ? nowe_g : 'r0'; nowe_g = null; dzw('karta'); teksty(); }
  function maluj(n, j, i) { // farba leci na ściankę; druga farba na tej samej ściance zdejmuje poprzednią
    const s = v.sloje[n]; if (!s || s.uz) return dzw('stuk', .6); const d = da(j); if (d.f[i] === s.r) return dzw('stuk', .6); const st = v.sloje.find(q => q.uz && q.uz.j === j && q.uz.i === i); if (st) zmyj(st);
    s.uz = { j, i, byl: d.f[i], leci: 1 }; v.wyb = null; const [x, y] = kratka(j, i), [sx, sy] = slojXY(n), kol = W[s.r].kol; dzw('kulka');
    v.loty.push({ x0: sx, y0: sy - 34, x, y, t: 0, d: .34, kol, r: 13, luk: (x < sx ? -1 : 1) * 46, plama: 1, f: () => { const u = s.uz; if (!u) return; u.leci = 0; u.od = T; d.f[i] = s.r; plusk(x, y, kol); dzw('galareta'); v.pop = { j, i, t: 0 }; if (s.kr) { s.kr--; s.uz = null; v.sloje.push({ r: s.r, uz: u, sl: s }); } teksty(); } }); teksty();
  }
  function zmyj(s) { const { j, i, byl, leci } = s.uz, d = da(j); if (!leci) d.f[i] = byl; s.uz = null; if (s.sl) { v.sloje.splice(v.sloje.indexOf(s), 1); const q = s.sl; if (q.uz && !q.uz.leci) { v.sloje.push({ r: q.r, uz: q.uz, sl: q }); q.uz = null; } else q.kr++; } dzw('kulka'); }
  const widS = () => v.sloje.filter(q => !q.sl).length, slojS = () => [1, 1, 1, 1, .86][widS()] || .8, /* słoiki nigdy na siebie nie nachodzą: im ich więcej, tym są mniejsze, a od pięciu stoją w dwóch rzędach */ slojXY = n => { const l = widS(), g = l > 4 ? 3 : l, d = n >= g, w = d ? l - g : g, i = d ? n - g : n; return [220 + (i - (w - 1) / 2) * (l > 4 ? 122 : min(132, 412 / l)), l > 4 ? d ? 634 : 535 : 560]; };

  /* ---------- układanie ---------- */
  const naM = g => (g[0] === 'e' ? K.los : PDR.r)[+g[1]];
  function wsadz(z, g) { // z miejsca z na miejsce g: żywioły zamieniają się miejscami, więc każdą wymianę da się cofnąć
    const r = naM(z), st = naM(g); if (z === g || !r) return; if (!st && z[0] === 'r' && g[0] === 'e') return dzw('stuk', .6); (g[0] === 'e' ? K.los : PDR.r)[+g[1]] = r; (z[0] === 'e' ? K.los : PDR.r)[+z[1]] = st || null;
    const [x, y] = gdzie(g); blysk_(x, y - 8, W[r].kol, 1); dzw(r === 'natura' ? 'pnacza' : r); v.wlozyl = 1; poKlocku();
  }
  function zamien(a, b) { [K.d[a], K.d[b]] = [K.d[b], K.d[a]]; for (const [q, z] of [[a, b], [b, a]]) { const o = v.ko[q]; o.stan = 'sunie'; o.t = 0; [o.x0, o.y0] = v.cg && v.cg.a === 'k' && v.cg.i === z ? [v.cg.px, v.cg.py] : mj(z); } dzw('kulka'); }
  function poKlocku() { zgraj(); const n = v.mam || 0; v.mam = mam(); if (v.mam > n) dzw('dar'); odkryj(); teksty(); }
  const gdzie = g => g[0] === 'e' ? taca(+g[1]) : PZ[+g[1]];

  /* ---------- napisy: to jedyna część w zwykłych elementach strony, żeby działało tłumaczenie ---------- */
  const rz_ = n => n === 1 ? 'Został 1 rzut' : `Zostały ${n} rzuty`, spis = l => l.map((q, n) => `<q class="${q[1] ? 'zl' : ''}${n && n === l.length - 1 && !q[2] ? ' i' : ''}">${q[0]}</q>`).join('');
  function nauka(f) { // jedno zdanie o nowej rzeczy, dopóki gracz sam czegoś nie zrobi
    if (v.cb && v.cbk && f === 'rzuty') return v.cb > 1 ? cbJest() ? 'Dwie kości dały różdżce combo!' : '' : v.kub.w.length ? 'Teraz rzuć' : 'Przerzuć jedną kość, żeby powstało combo'; if (f === 'uklad' && cbCzeka()) return 'Ułóż combo na górnej różdżce';
    const L = v.lek, dl = T - v.spok > 3; if (!L) return '';
    if (f === 'uklad') return L === 2 ? 'Przeciągnij żywioł na różdżkę' : ''; if (f === 'farby') return L === 2 ? v.sloje[0].uz ? 'Teraz może wypaść w rzucie' : K.d.some(d => d.f.includes(v.sloje[0].r)) ? '' : 'Tego żywiołu nie ma jeszcze na kości' : '';
    if (v.kub.w.length) return L === 1 && v.rzuty === v.rz0 && !v.dorz ? 'Teraz rzuć' : ''; if (v.rzuty < v.rz0) return '';
    return L === 1 ? dl ? 'Chcesz inny żywioł? Rzuć jeszcze raz' : 'Kość wzmacnia różdżkę obok' : L === 5 ? v.zam ? '' : 'Kości możesz zamieniać miejscami' : '';
  }
  function gest() { // co pokazuje łapa: [skąd, dokąd], a bez drugiego punktu samo dotknięcie
    const L = v.lek, f = v.faza, G = [276, 730]; if (!L && !v.cb || v.cg || v.pew || v.op !== null || T - max(v.dot, v.spok) < 1) return null;
    if (v.cb === 1 && v.cbk && f === 'rzuty') return wRuchu() ? null : v.kub.w.length ? [G] : [mj(cbZla()), [220, 430]]; if (f === 'uklad' && cbCzeka()) { const n = K.los.indexOf(v.cbk), q = PDR.r.indexOf(v.cbk); return v.tz > 1.2 && (n >= 0 || q > 0) ? [n >= 0 ? taca(n) : PZ[q], PZ[0]] : null; }
    if (f === 'farby') { if (L === 1) return T > 1.6 ? [G] : null; if (L !== 2 || v.sloje[0].uz || v.a.siatki < 1) return null; const l = da(0).f, i = l.findIndex((r, n) => l.indexOf(r) !== n); return v.wyb !== null ? [kratka(0, max(0, i))] : [slojXY(0), kratka(0, max(0, i))]; }
    if (f === 'uklad') return L === 2 && !v.wlozyl && v.tz > 1.2 && K.los[0] ? [taca(0), PZ[0]] : null; if (f === 'mlot') return L === 6 && v.ml.st === 'biega' && T - v.spok > 4 ? [G] : null;
    if (wRuchu() || v.rzuty < v.rz0) return null; if (v.kub.w.length) return L === 1 ? [G] : null; const dl = T - v.spok > 3;
    return L === 1 && dl ? [mj(0), [220, 430]] : L === 5 && !v.zam ? [mj(0), mj(1)] : null;
  }
  function lapa(dt) { // łapa szopa powtarza gest, dopóki gracz go nie zrobi; dotknięcie stołu od razu ją chowa
    const e = $('sk_lapa'), q = gest(), id = q ? q.map(p => p.map(Math.round)).join() : ''; if (id !== v.gid) { v.gid = id; v.gt = 0; } if (!q) { if (!e.hidden) e.hidden = true; return; } v.gt += dt;
    const [A, B] = q, C = B ? 2.5 : 1.7, t = v.gt % C, kon = B ? 1.75 : 1.05, al = o1(t / .2) * o1((kon - t) / .25), wc = o1((t - .22) / .14) * o1((kon - .22 - t) / .14), u = B ? wsp(o1((t - .42) / .85)) : 0, od_ = 16 * (1 - wc), x = A[0] + (B ? (B[0] - A[0]) * u : 0) + od_ * .7, y = A[1] + (B ? (B[1] - A[1]) * u : 0) + od_;
    e.hidden = false; e.style.opacity = al; e.style.transform = `translate(${x - LAPA[0]}px,${y - LAPA[1]}px) scale(${1.1 - .1 * wc})`;
  }
  function teksty() {
    if (!v) return; const zd = nauka(v.faza); const f = v.faza, h = $('sk_hi'), g = $('sk_dalej'), kr = $('sk_karty'), ruch = wRuchu(), op = f === 'rzuty' && v.op !== null; let a = '', b = ''; if (f !== 'farby' && !ruch) odkryj(1); /* combo, które widać na pergaminie, jest od razu w księdze */ h.className = f; kr.className = f + (op ? ' opis' : ''); kr.hidden = f === 'farby' || f === 'mlot' && !(v.ml.traf && v.ml.st !== 'biega');
    if (f === 'farby' && !v.mal) { a = 'Twoja pierwsza kość'; b = 'Na ściankach ma twoje żywioły'; g.textContent = 'Rzuć'; g.disabled = false; }
    else if (f === 'farby' && !v.sloje.length) { a = 'Twoje kości'; b = 'Tym razem bez farb'; g.textContent = 'Dalej'; g.disabled = false; } else if (f === 'farby') { a = 'Pomaluj ścianki'; b = v.wyb !== null ? 'Wybierz ściankę do zamalowania' : zd ? zd : v.musi && !v.sloje.some(s => s.uz) ? 'Pomaluj choć jedną ściankę' : K.d.slice(0, ile()).some(d => d.nowa) ? 'Nowa kość na stole' : v.sloje.length < 2 ? 'Masz jedną farbę' : 'Użyj tylu farb, ile chcesz'; g.textContent = v.musi || v.sloje.some(s => s.uz) ? 'Dalej' : 'Pomiń malowanie'; g.disabled = v.sloje.some(s => s.uz && s.uz.leci) || v.musi && !v.sloje.some(s => s.uz); }
    if (f === 'rzuty') { a = zd && !v.pew && !ruch ? zd : v.pew ? v.rzuty === 1 ? 'Masz jeszcze 1 rzut' : `Masz jeszcze ${v.rzuty} rzuty` : ruch ? 'Kości się toczą' : v.kub.w.length ? kostki().some(lezy) ? 'Dorzuć kości albo rzucaj' : 'Wyciągnij kość albo rzucaj' : v.rzuty ? ile() > 1 ? 'Przeciągnij kości do kubka' : 'Przeciągnij kość do kubka' : 'Koniec rzutów'; g.textContent = v.kub.w.length || ruch ? 'Rzuć' : !v.rzuty ? v.ukl ? jestMlot() && uderzen() && doBicia().length ? 'Młot szopa' : 'Ułóż różdżki' : 'W drogę' : v.pew ? 'Na pewno?' : 'Pomiń rzuty'; g.disabled = ruch; $('sk_ile').textContent = v.rzuty ? rz_(v.rzuty) : ''; $('sk_ile').className = ruch ? 'cicho' : ''; }
    if (f === 'mlot') { const m = v.ml, po = m.traf && m.st !== 'biega', q = po && brakuje(m.i), n = q ? q[1] - q[0] : 0; a = po ? m.up ? 'Ulepszone!' : 'Celny cios!' : 'Młot szopa'; b = po ? m.up ? '' : n === 1 ? 'Brakuje jeszcze 1 uderzenia' : `Brakuje jeszcze ${n} uderzeń` : m.n > 1 ? m.n < 5 ? `Masz ${m.n} uderzenia` : `Masz ${m.n} uderzeń` : v.lek === 7 ? 'Różdżka potrzebuje więcej uderzeń niż kość' : 'Zatrzymaj światło na miejscu, które chcesz ulepszyć'; g.textContent = m.st === 'koniec' ? 'Ułóż różdżki' : 'Uderz!'; g.disabled = m.st === 'bije'; }
    if (f === 'uklad') { const nl = K.los.filter(Boolean).length; a = 'Ułóż różdżki'; b = zd && !v.wlozyl ? zd : nl > 1 ? 'Możesz użyć żywiołów poniżej' : nl ? 'Możesz użyć żywiołu poniżej' : ''; g.textContent = 'W drogę'; g.disabled = false; }
    g.classList.toggle('ciemny', f === 'rzuty' && !ruch && !v.kub.w.length && v.rzuty > 0 && !v.pew); [...$('sk_fazy').children].forEach((e, n) => { const t = ['farby', 'rzuty', 'mlot', 'uklad'].indexOf(f); e.className = n === t ? 'tu' : n < t ? 'byl' : ''; });
    $('sk_ile').hidden = f !== 'rzuty' || !v.rzuty; const H = `<b>${a}</b>${b ? `<span>${b}</span>` : ''}`; if (h.st !== H) h.innerHTML = h.st = H;
    const Q = f === 'mlot' ? opisM() : op ? opisK(v.op) : [0, 1, 2].filter(otw).map(i => { const r = PDR.r[i], R = reR(i), zl = poziom(i), l = []; if (R) l.push([zl ? R.opisU : R.opis, zl]); else if (!r) l.push(['pusta', 0]); else { l.push([LEG[r][zl], zl]); /* najpierw sam strzał, potem to, co dokładają kości */ const ob = sasiedzi(i).filter(n => n < ile() && PDR.m[n]); for (const q of new Set(ob.map(n => PDR.m[n]))) { const u = max(...ob.map(n => PDR.m[n] === q ? poziom(3 + n) : 0)); l.push([SKROT[q][u], u]); } if (zajetaR(i)) l.push(['to combo ma już inna różdżka', 0, 1]); }
      return `<button data-r="${i}"><i class="${['', 'zl1', 'zl'][zl]}">${R ? im('re_' + R.id) : r ? `<s style="--n:${RR.indexOf(r)}"></s>` : ''}</i><p><b>${R ? R.nazwa : r ? W[r].nazwa : 'Różdżka'}</b>${spis(l)}</p></button>`; }).join(''); if (kr.st !== Q) { kr.innerHTML = kr.st = Q; if (!kr.hidden && !op && f !== 'mlot') for (const b of kr.children) if (b.lastChild.offsetHeight > 24) b.classList.add('mal'); }
  }

  function opisM() { // co teraz robi miejsce, w które uderzył szop
    const i = v.ml.i, zl = poziom(i), w = i < 3, r = w ? PDR.r[i] : PDR.m[i - 3]; if (!r) return ''; $('sk_karty').classList.add('opis'); const [ma_, n_] = v.ml.up ? [KOSZT(i)[v.ml.byl], KOSZT(i)[v.ml.byl]] : brakuje(i) || [0, 0]; // te same kamienie co pod miejscem: ile uderzeń już jest i ile trzeba
    return `<i class="${w ? 'roz' : ''}"><s style="--n:${RR.indexOf(r)}"></s></i><p><b>${W[r].nazwa}</b> <span>${w ? LEG[r][zl] : CO_ROBI[r][zl]}</span></p><u>${Array.from({ length: n_ }, (_, e) => `<img src="g/klejnot${e < ma_ ? '' : '0'}.webp?v=210" alt="">`).join('')}</u>`;
  }
  function opisK(j) { // co daje dotknięta kość: nic się przez to nie rzuca
    const w = v.kub.w.includes(j), g = da(j).g, l = q => `<s style="--n:${RR.indexOf(q)}"></s>`; const d = da(j), r = d.f[g];
    return `<i>${l(r)}</i><p><b>${W[r].nazwa}</b> <span>${CO_ROBI[r][poziom(3 + j)]}</span><em>${d.f.filter((_, i) => i !== g).map(l).join('')}</em></p>${w ? '<button data-k="0">Wyjmij</button>' : v.rzuty ? '<button data-k="1">Do kubka</button>' : ''}`;
  }

  /* ---------- rynny: płyn z każdej kości spływa do obu różdżek, na które ona działa ---------- */
  const DROGI = [[0, 0], [1, 0], [0, 1], [2, 1], [1, 2], [2, 2]].map(([w, j]) => { // łuk na zewnątrz kręgu, od kości do różdżki
    const A = PZ[3 + j], B = PZ[w], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = Math.hypot(B[0] - A[0], B[1] - A[1]), s = Math.sign((A[1] - B[1]) * (M[0] - 220) + (B[0] - A[0]) * (M[1] - 204)) || 1, q = s * (j > 1 ? .42 : .5), C = [M[0] + (A[1] - B[1]) * q, M[1] + (B[0] - A[0]) * q], P = []; let px = A[0], py = A[1], L = 0;
    for (let i = 1; i <= 400; i++) { const t = i / 400, u = 1 - t, x = u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], y = u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]; L += Math.hypot(x - px, y - py); if (L >= P.length * 1.6) { if (Math.hypot(x - A[0], y - A[1]) > 38 && Math.hypot(x - B[0], y - B[1]) > 40) P.push([x, y, Math.atan2(y - py, x - px)]); else L = P.length * 1.6; } px = x; py = y; } const z = P[P.length - 1]; return { w, j, P, kat: Math.atan2(z[1] - B[1], z[0] - B[0]) }; });
  const plyny = {}; let rynny = null;
  const plyn = r => barwa('sk_plyn', W[r].kol);
  function barwa(n, kol) { // malowany szary nurt zabarwiony na kolor żywiołu albo comba
    const r = n + kol; if (plyny[r]) return plyny[r]; const i = laz(n); if (!i) return null; const e = document.createElement('canvas'); e.width = i.width; e.height = i.height; const g = e.getContext('2d'); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, e.width, e.height), d = D.data; g.fillStyle = kol; g.fillRect(0, 0, 1, 1); const c0 = g.getImageData(0, 0, 1, 1).data, sr = (c0[0] + c0[1] + c0[2]) / 3, c_ = [0, 1, 2].map(q => max(0, min(255, sr + (c0[q] - sr) * 1.35 + 6)));
    for (let n = 0; n < d.length; n += 4) { const l = d[n] / 255; for (let q = 0; q < 3; q++) d[n + q] = l < .66 ? c_[q] * (.3 + 1.06 * l) : c_[q] + (255 - c_[q]) * (l - .66) * 1.9; } g.putImageData(D, 0, 0); return plyny[r] = e;
  }
  const wzdluz = (g, im_, P, n0, n1, sz, prz, sk) => { const w = im_.width, h = im_.height, kr = 1.6 * h / sz * sk; for (let n = max(0, n0); n < min(P.length, n1); n++) { const [x, y, a] = P[n], sx = (((n * kr - prz) % (w - kr - 2)) + w - kr - 2) % (w - kr - 2); g.save(); g.translate(x, y); g.rotate(a); g.drawImage(im_, sx, 0, kr + 1, h, -1.1, -sz / 2, 2.5, sz); g.restore(); } };
  function drogi() {
    const id = PDR.roz + '_' + ile() + '_' + k.dp, i = laz('sk_rynna'); if (!i) return; const jest = q => otw(q.w) && otw(3 + q.j);
    if (!rynny || rynny.id !== id) { rynny = document.createElement('canvas'); rynny.id = id; rynny.width = 440 * k.dp; rynny.height = 400 * k.dp; const g = rynny.getContext('2d'); g.scale(k.dp, k.dp); for (const q of DROGI) if (jest(q)) { g.strokeStyle = '#02060a66'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); q.P.forEach(([x, y], n) => n ? g.lineTo(x + 2, y + 4) : g.moveTo(x + 2, y + 4)); g.stroke(); wzdluz(g, i, q.P, 0, 1e9, 27, 0, 1); } }
    k.drawImage(rynny, 0, 0, 440, 400);
    DROGI.forEach((q, n) => { const e = v.pl[n]; if (!jest(q) || !e.r || e.a <= e.b) return; const im_ = plyn(e.r); if (!im_) return; const L = q.P.length, zl = poziom(3 + q.j); wzdluz(k, im_, q.P, floor(e.b * L), Math.ceil(e.a * L), 15 + .8 * sin(T * 2.6 + n), T * (zl ? 105 : 62), .62); if (e.a < 1) { const p = q.P[min(L - 1, floor(e.a * L))]; k.fillStyle = W[e.r].kol; k.beginPath(); k.arc(p[0], p[1], 7.5, 0, 7); k.fill(); }
      if (e.a === 1 && random() < (zl ? .07 : .025)) { const p = q.P[floor(random() * L)]; v.iskry.push({ x: p[0], y: p[1], vx: los(-8, 8), vy: los(-26, -10), t: 0, d: los(.4, .8), r: los(1.4, 2.8), kol: W[e.r].kol }); } });
  }
  function drogiRuch(dt) { // nowy żywioł napełnia rynnę od strony kości, a po podniesieniu kości płyn spływa do końca
    DROGI.forEach((q, n) => { const e = v.pl[n], c_ = v.faza !== 'farby' && lezy(q.j) && !(v.cg && v.cg.leci && v.cg.a === 'k' && v.cg.i === q.j) ? PDR.m[q.j] : null; if (c_ && c_ === e.r && !e.b) e.a = min(1, e.a + dt * 2.2); else if (e.r && e.b < e.a) { e.b = min(e.a, e.b + dt * 4); if (e.a < 1) e.a = min(1, e.a + dt * 2.2); } else { e.r = c_; e.a = e.b = 0; } });
    v.ok.forEach((o, i) => { if (!otw(i)) return; sasiedzi(i).forEach((j, h) => { const e = v.pl[DROGI.findIndex(q => q.w === i && q.j === j)], r = e.r && e.a === 1 && !e.b ? e.r : null; if (r && r === o.r[h]) o.f[h] = min(1, o.f[h] + dt * 1.9); else if (o.f[h] > 0) o.f[h] = max(0, o.f[h] - dt * 3.6); else o.r[h] = r; });
      const R = o.f[0] === 1 && o.f[1] === 1 && PDR.r[i] ? reR(i) : null; if (R && R === o.R) o.c = min(1, o.c + dt * 1.7); else if (o.c > 0) o.c = max(0, o.c - dt * 4); else { o.R = R; if (R) { const [x, y] = PZ[i], q = KOL_COMBO[R.nazwa]; for (let n = 0; n < 16; n++) { const a = n / 16 * 2 * PI, s = los(50, 130); v.iskry.push({ x: x + cos(a) * 20, y: y + sin(a) * 20, vx: cos(a) * s, vy: sin(a) * s, t: 0, d: los(.3, .6), r: los(1.6, 3.4), kol: q }); } } } });
  }
  const wyciete = {};
  function przodOkna(n) { // sama oprawa z kolcami, bez ciemnego środka, żeby płyn był pod kolcami
    if (wyciete[n]) return wyciete[n]; const i = laz(n); if (!i) return null; const e = document.createElement('canvas'), w = e.width = i.width, h = e.height = i.height, g = e.getContext('2d'); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, w, h), d = D.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hypot(x - w / 2, y - h / 2) < w * .37) { const q = (y * w + x) * 4; d[q + 3] = max(0, min(255, (max(d[q], d[q + 1], d[q + 2] * .55) - 24) * 14)); } g.putImageData(D, 0, 0); return wyciete[n] = e;
  }
  const OBR = [1, -1].map(s => Array.from({ length: 136 }, (_, n) => { const a = Math.PI * (.5 + s * n / 67.5); return [Math.cos(a) * 34.5, Math.sin(a) * 34.5, a + s * Math.PI / 2]; })); // obręcz okna od dołu dookoła, w lewo i w prawo
  function okno(i, D) { // cienka strużka płynu dookoła okna: lewa połowa to jeden żywioł, prawa drugi, a przy combie cała obręcz ma jeden kolor
    const o = v.ok[i], O = 40; if (!o.f[0] && !o.f[1]) return; const K_ = sasiedzi(i).map(j => DROGI.find(q => q.w === i && q.j === j).kat), lewy = cos(K_[0]) > cos(K_[1]) ? 1 : 0, N = OBR[0].length;
    k.save(); k.beginPath(); k.arc(0, 0, O, 0, 7); k.clip();
    if (o.c < 1) for (let h = 0; h < 2; h++) { const im_ = o.r[h] && o.f[h] && barwa('sk_plyn', W[o.r[h]].kol); if (!im_) continue; k.save(); if (o.f[h] < 1) { k.beginPath(); k.arc(cos(K_[h]) * O, sin(K_[h]) * O, 6 + 76 * wsp(o.f[h]), 0, 7); k.clip(); } wzdluz(k, im_, OBR[h === lewy ? 0 : 1], 0, N / 2 + 1, 9, T * 40, .5); k.restore(); }
    if (o.c > 0 && o.R) { const im_ = barwa('sk_plyn', KOL_COMBO[o.R.nazwa] || '#ffd36a'); if (im_) wzdluz(k, im_, OBR[0], 0, Math.ceil(N * wsp(o.c)), 9, T * 58, .5); }
    k.restore();
    for (const [n, a] of [['gn_d1', 1], ['gn_d2', min(1, v.zl[i])], ['gn_d3', v.zl[i] - 1]]) { const e = a > .02 && przodOkna(n); if (e) { k.save(); k.globalAlpha *= a; k.drawImage(e, -D / 2, -D * e.height / e.width / 2, D, D * e.height / e.width); k.restore(); } }
  }

  /* ---------- rysowanie ---------- */
  function rozmiar_() { const e = $('sk_sc'), w = $('stolik').clientWidth, h = $('stolik').clientHeight, s = min(w / 440, h / 764, 1.25); e.style.transform = `translate(${(w - 440 * s) / 2}px,${w < 520 ? 0 : max(0, (h - 764 * s) / 2)}px) scale(${s})`; c = $('sk_c'); const dp = min(3, (devicePixelRatio || 1) * s); c.width = 440 * dp; c.height = 764 * dp; k = c.getContext('2d'); k.dp = dp; }
  const obr = (n, x, y, w, h = 0) => { const i = laz(n); if (i) { h ||= w * i.height / i.width; k.drawImage(i, x - w / 2, y - h / 2, w, h); } };
  const pasek = (n, i, ileK, x, y, w) => { const q = laz(n); if (q) { const s = q.height; k.drawImage(q, i * s, 0, s, s, x - w / 2, y - w / 2, w, w); } };
  function plasko(j, i, x, y, w) { const q = laz('sk_kosci'); if (q) k.drawImage(q, RR.indexOf(da(j).f[i]) * 200, 0, 200, 200, x - w / 2, y - w / 2, w, w); }

  const SCI = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]]]; // prawo, dół i przód każdej ścianki
  const razy = (A, B) => [0, 1, 2].map(i => [0, 1, 2].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j])), Rz = a => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]];
  const przewrot = (d, a) => { const D = [d[0], d[1], 0], Z = [0, 0, 1], C = cos(a) - 1, s = sin(a); return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + D[i] * D[j] * C + D[i] * Z[j] * s - Z[i] * D[j] * s + Z[i] * Z[j] * C)); }; // toczenie w stronę d
  const NACH = .7, CA = Math.cos(NACH), SA = Math.sin(NACH), YAW = -.5; // kość widać tak jak figurki: z góry i trochę z boku, wierzch i dwie ścianki
  function rysKosc(j, R, x, y, H, s, al = 1) { // prawdziwy sześcian: widoczne ścianki leżą na swoich bokach, a wierzch jest najjaśniejszy
    const h = s / 2, z = 1 + H / 620, X = x, Y = y - H * SA, rz = p => [X + p[0] * z, Y + (p[1] * CA - p[2] * SA) * z], obr3 = q => [R[0][0] * q[0] + R[0][1] * q[1] + R[0][2] * q[2], R[1][0] * q[0] + R[1][1] * q[1] + R[1][2] * q[2], R[2][0] * q[0] + R[2][1] * q[1] + R[2][2] * q[2]];
    const l = SCI.map(([a, b, n], i) => { const N = obr3(n); return { i, N, U: obr3(a), V: obr3(b), w: N[1] * SA + N[2] * CA }; }).filter(q => q.w > .015).sort((a, b) => a.w - b.w); k.save(); k.globalAlpha *= al; k.lineJoin = 'round'; k.lineWidth = s * .075;
    for (const q of l) { const p = (a, b) => rz([0, 1, 2].map(n => (q.N[n] + q.U[n] * a + q.V[n] * b) * h * .955)); const w = [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]; k.beginPath(); w.forEach((e, n) => n ? k.lineTo(...e) : k.moveTo(...e)); k.closePath(); k.fillStyle = k.strokeStyle = '#6f5c43'; k.fill(); k.stroke(); }
    for (const q of l) { const im_ = laz('sk_kosci'), sx = RR.indexOf(da(j).f[q.i]) * 200; if (!im_) continue; const O = rz([0, 1, 2].map(n => (q.N[n] - q.U[n] - q.V[n]) * h)), m = s / 190 * z, a = q.U[0] * m, b = (q.U[1] * CA - q.U[2] * SA) * m, e = q.V[0] * m, f = (q.V[1] * CA - q.V[2] * SA) * m; k.save(); k.transform(a, b, e, f, O[0] - 5 * (a + e), O[1] - 5 * (b + f)); k.drawImage(im_, sx, 0, 200, 200, 0, 0, 200, 200);
      const sw = -.42 * q.N[0] - .5 * q.N[1] + .76 * q.N[2], ci = max(0, min(.56, (.7 - sw) * .46)); if (ci > .02) { k.fillStyle = `rgba(14,6,16,${ci})`; k.beginPath(); k.roundRect ? k.roundRect(5, 5, 190, 190, 22) : k.rect(5, 5, 190, 190); k.fill(); } k.restore(); }
    k.restore();
  }
  /* Składanie kości: ścianki zjeżdżają się w krzyż, krzyż unosi się i zagina boki w dół, spód zamyka się na końcu, a gotowa kość obraca się raz w powietrzu i spada na sukno. */
  const SKL = { zjazd: 1, zgin: 1.25, bok: .8, spod: 1.95, klik: 2.65, obrot: 1.1, lad: 3.98, kon: 4.3 }, KIER = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // sekundy
  function skladanie(j, t) { // zwraca wysokość i obrót gotowej kości albo rysuje ścianki, które się jeszcze składają
    const [X0, Y0] = ps(j), E = SCI[da(j).g], h = BOK / 2, na = q => E.map(w => w[0] * q[0] + w[1] * q[1] + w[2] * q[2]), wz = wsp(o1((t - SKL.zgin) / (SKL.klik - SKL.zgin)));
    if (t >= SKL.klik) { const u = wsp(o1((t - SKL.klik) / SKL.obrot)), sp = o1((t - SKL.klik - SKL.obrot) / (SKL.lad - SKL.klik - SKL.obrot)); return { H: t < SKL.lad ? (40 + 12 * sin(PI * u)) * (1 - sp * sp) : 7 * sin(PI * o1((t - SKL.lad) / .16)), R: razy(Rz(YAW + 2 * PI * u), E) }; }
    const nach = NACH * wz, ca = cos(nach), sa = sin(nach), yaw = YAW * wz, cy = cos(yaw), sy = sin(yaw), sc = 1 - (ile() > 2 ? .2 : 0) * wsp(o1(t / SKL.zjazd)) * (1 - wz), H = 40 * wz, z = sc * (1 + H / 620), OY = Y0 - h * sc * wsp(o1(t / SKL.zjazd)) * (1 - wz) - H * SA, dl = 47.5 + 6.5 * wz;
    const ob = p => [p[0] * cy - p[1] * sy, p[0] * sy + p[1] * cy, p[2]], ek = p => [X0 + p[0] * z, OY + (p[1] * ca - p[2] * sa) * z], dod = (a, x, b, y) => a.map((q, n) => q * x + b[n] * y), kat = n => PI / 2 * wsp(o1((t - SKL.zgin - n * .14) / SKL.bok));
    const l = SCI.map(([a, b, n], i) => { const N = na(n), U = na(a), V = na(b), top = [0, 0, h * wz]; let C, F = q => q;
      if (N[2] > .5) C = top; else {
        const dol = N[2] < -.5, D = dol ? [0, 1, 0] : N, m = KIER.findIndex(q => q[0] === Math.round(D[0]) && q[1] === Math.round(D[1])), al = kat(m), be = dol ? al + PI / 2 * wsp(o1((t - SKL.spod) / (SKL.klik - SKL.spod))) : al, S = [-D[1], D[0], 0], e = a_ => dod(D, cos(a_), [0, 0, -1], sin(a_)), n_ = a_ => dod(D, sin(a_), [0, 0, 1], cos(a_)), il = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], kon = dol ? [-D[0], -D[1], 0] : [0, 0, -1];
        F = q => abs(il(q, N)) > .5 ? n_(be) : dod(S, il(q, S), e(be), il(q, kon)); C = dod(dod(top, 1, D, h), 1, e(al), dol ? 2 * h : h); if (dol) C = dod(C, 1, e(be), h); }
      return { i, N: ob(F(N)), U: ob(F(U)), V: ob(F(V)), C: ob(C) }; }).map(q => ({ ...q, g: q.C[1] * sa + q.C[2] * ca, w: q.N[1] * sa + q.N[2] * ca })).sort((a, b) => a.g - b.g);
    const im_ = laz('sk_kosci'); if (wz < 1) { k.save(); k.globalAlpha *= 1 - wz; const g = k.createRadialGradient(X0, Y0, 30, X0, Y0, 118); g.addColorStop(0, '#021014cc'); g.addColorStop(1, '#02101400'); k.fillStyle = g; k.fillRect(X0 - 118, Y0 - 118, 236, 236); k.restore(); } if (wz > .05) cienKosci(X0, Y0, H, BOK * (1.35 - .35 * wz), wz);
    for (const q of l) {
      const u = wsp(o1((t - q.i * .05) / (SKL.zjazd - .25))), [gx, gy] = kratka(j, q.i), kr = atan2(q.U[1], q.U[0]);
      if (t < SKL.zgin) { const [cx, cy_] = ek(q.C); k.save(); k.translate(gx + (cx - gx) * u, gy + (cy_ - gy) * u - 9 * sin(PI * u)); k.rotate(kr * u); plasko(j, q.i, 0, 0, 50 * (1 + (sc - 1) * u) * (1 + .1 * sin(PI * u))); k.restore(); continue; }
      const p = (a, b, r) => ek([0, 1, 2].map(n => q.C[n] + (q.U[n] * a + q.V[n] * b) * r)); k.save(); k.lineJoin = 'round'; k.lineWidth = 4 * wz; k.fillStyle = k.strokeStyle = q.w > 0 ? '#6f5c43' : '#4a3a29'; const r = dl / 2 * .955; k.beginPath(); [p(-1, -1, r), p(1, -1, r), p(1, 1, r), p(-1, 1, r)].forEach((e, n) => n ? k.lineTo(...e) : k.moveTo(...e)); k.closePath(); if (q.w <= 0) k.fill(); else { k.globalAlpha *= min(1, wz * 3); k.fill(); if (wz > 0) k.stroke(); k.globalAlpha = 1; } // od spodu widać gołe drewno
      if (q.w > .015 && im_) { const O = p(-1, -1, dl / 2), m = dl / 190 * z, a = q.U[0] * m, b = (q.U[1] * ca - q.U[2] * sa) * m, e = q.V[0] * m, f = (q.V[1] * ca - q.V[2] * sa) * m; k.transform(a, b, e, f, O[0] - 5 * (a + e), O[1] - 5 * (b + f)); k.drawImage(im_, RR.indexOf(da(j).f[q.i]) * 200, 0, 200, 200, 0, 0, 200, 200); const sw = -.42 * q.N[0] - .5 * q.N[1] + .76 * q.N[2], ci = max(0, min(.56, (.7 - sw) * .46)); if (ci > .02) { k.fillStyle = `rgba(14,6,16,${ci})`; k.beginPath(); k.roundRect ? k.roundRect(5, 5, 190, 190, 22) : k.rect(5, 5, 190, 190); k.fill(); } } k.restore();
    } return null;
  }
  function dzwSkl(j, o) { // ciche stuknięcia w rytm tego, co widać
    const l = [[.12, () => dzw('karta')], ...[0, 1, 2, 3].map(n => [SKL.zgin + n * .14 + SKL.bok * .8, () => dzw('stuk', .6 + n * .06)]), [SKL.klik, () => { const [x, y] = ps(j); dzw('stuk', 1.1); dzw('dar'); blysk_(x, y - 26, '#ffd98a', .9); }], [SKL.lad, () => { const [x, y] = ps(j); dzw('stuk', 1); pyl(x, y, 7); }]]; while (o.st < l.length && o.t >= l[o.st][0]) l[o.st++][1]();
  }
  const FARBA_ = { ogien: [186, 38, 27], piorun: [224, 161, 16], natura: [52, 101, 32], zimno: [90, 156, 198], woda: [23, 74, 136], trucizna: [150, 160, 12], swiatlo: [222, 150, 16], smierc: [64, 61, 62], kamien: [146, 80, 30], wiatr: [84, 119, 121] }; // kolor tła każdej ścianki
  function mokra(r, x, y, w, t, z) { // świeżo pomalowana ścianka: farba w kolorze tej ścianki spływa po niej z góry na dół, a znak zostaje na wierzchu; t: ile sekund od pomalowania, z: który układ zacieków
    const q = FARBA_[r], zn = laz('sk_znak'), kol = (m, d = 0) => `rgb(${q.map(c => max(0, min(255, Math.round(c * m + d))))})`, lu = z % 2 ? -1 : 1; k.save(); k.translate(x, y); k.scale(w / 50, w / 50); k.save(); k.scale(lu, 1);
    const D = [[18.6, 16 + z % 3 * 3, 3], [10.4, -1 + z % 2 * 5, 2.3], [1, 11 + (z + 1) % 3 * 3, 3], [-8.4, 2 + (z + 2) % 3 * 2, 2.4], [-18, 24.5, 3.4]].map(([a, e, h], n) => { const u = 1 - (1 - o1((t - (n * 3 % 5) * .09) / (1.3 + (e + 24) * .03))) ** 2.4; return [a, -21 + (e + 21) * u + (n > 3 ? 1.6 : .7) * sin(t * .9 + n * 2 + z) * u, h, u]; }); // zacieki od prawej do lewej: gdzie, dokąd już spłynęły, pół szerokości
    const ksz = () => { k.beginPath(); k.moveTo(-23.4, -17); k.quadraticCurveTo(-23.6, -24.2, -17, -24.2); k.lineTo(17, -24.2); k.quadraticCurveTo(23.6, -24.2, 23.4, -17); let px = 23.4, py = -17; for (const [a, e, h, u] of D) { const g = min(-21 + 9 * u, e), p = a + h; if (px !== 23.4) k.quadraticCurveTo(px, py - 3.4, (px + p) / 2, py - 3.4); k.quadraticCurveTo(p, g - 3.4, p, g); k.lineTo(p, e); k.arc(a, e, h, 0, PI); k.lineTo(a - h, g); px = a - h; py = g; } k.quadraticCurveTo(-23.4, py - 2, -23.4, -17); k.closePath(); };
    k.save(); k.translate(.5, 1.3); ksz(); k.fillStyle = '#0a030470'; k.fill(); k.restore(); ksz(); const g = k.createLinearGradient(0, -24, 0, 24); g.addColorStop(0, kol(1.22, 14)); g.addColorStop(.3, kol(1.1, 5)); g.addColorStop(1, kol(1.04, 3)); k.fillStyle = g; k.fill();
    k.save(); k.clip(); D.forEach(([a, e, h], n) => { const p = (t * .16 + n * .37 + z * .21) % 1, by = -14 + (e + 13) * p, s = sin(PI * p); if (e < -8) return; k.globalAlpha = s; k.fillStyle = kol(1.3, 20); k.beginPath(); k.ellipse(a, by, h * .8, h * 1.5, 0, 0, 7); k.fill(); }); k.globalAlpha = 1; // krople, które co chwilę spływają po zaciekach
    k.lineWidth = 1.7; k.save(); k.translate(-.9 * lu, -.9); ksz(); k.strokeStyle = kol(.62); k.stroke(); k.restore(); k.save(); k.translate(.9 * lu, .9); ksz(); k.strokeStyle = kol(1.35, 38); k.globalAlpha = .75; k.stroke(); k.restore(); k.restore();
    ksz(); k.strokeStyle = kol(.36); k.lineWidth = .7; k.stroke(); k.fillStyle = '#ffffffb0'; for (const [a, e, h] of D) if (e > -14) { k.beginPath(); k.ellipse(a - h * .35 * lu, e - .2, h * .24, h * .42, 0, 0, 7); k.fill(); } k.restore();
    if (zn) k.drawImage(zn, RR.indexOf(r) * 200, 0, 200, 200, -25, -25, 50, 50); k.restore();
  }
  function cienKosci(x, y, H, s, al = 1) { cienK ||= (() => { const e = document.createElement('canvas'); e.width = e.height = 96; const g = e.getContext('2d'), q = g.createRadialGradient(48, 48, 18, 48, 48, 48); q.addColorStop(0, '#02060af0'); q.addColorStop(.55, '#02060aa0'); q.addColorStop(1, '#02060a00'); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return e; })(); const w = s * (2 + H / 160), h = w * .78; k.save(); k.globalAlpha *= al * max(.18, .9 - H / 190); k.drawImage(cienK, x - w / 2 + 5 + H * .16, y + s * .5 * SA - h / 2 + 2 + H * .1, w, h); k.restore(); }
  const Rf = g => razy(Rz(YAW), SCI[g]), wys = (R, b) => (abs(R[2][0]) + abs(R[2][1]) + abs(R[2][2])) * b / 2;
  const droga_ = (p, b) => { const n = floor(p / (PI / 2) + 1e-6), q = p - n * PI / 2; return b * (n + .5) - b / Math.SQRT2 * cos(PI / 4 + q); }, zwol = (u, a) => u + a * sin(2 * PI * u) / (2 * PI);
  function lot(o, j) { // gdzie jest i jak leży tocząca się kość: dwa odbicia, dwa przewroty przez krawędź, czasem jeszcze się zawaha
    const r = o.r, t = o.t, a1 = r.t1, a2 = a1 + r.t2, a3 = a2 + r.t3, a4 = a3 + r.t4, a5 = a4 + (r.lean ? .46 : 0), a6 = a5 + .17, E = SCI[da(j).g], Bk = BOK; let x, y, b = 0, f = 0, psi = r.psi, zw = 0, kon = 0;
    if (t < a1) { const u = t / a1; x = r.C[0] + (r.B[0] - r.C[0]) * u; y = r.C[1] + (r.B[1] - r.C[1]) * u; b = (1 - u) * 40 + 4 * r.h * u * (1 - u); f = PI + 1.9 + r.w * (1 - u); zw = 1 - .55 * u; }
    else if (t < a2) { const u = (t - a1) / r.t2; x = r.B[0] + (r.G[0] - r.B[0]) * u; y = r.B[1] + (r.G[1] - r.B[1]) * u; b = 4 * 26 * u * (1 - u); f = PI + 1.9 * (1 - u); zw = .45 * (1 - u); }
    else { if (t < a3) f = PI - zwol((t - a2) / (a3 - a2), .3) * PI / 2; else if (t < a4) f = PI / 2 - zwol((t - a3) / (a4 - a3), .86) * PI / 2; else if (t < a5) f = -r.lean * sin(PI * (t - a4) / (a5 - a4)); else { const u = o1((t - a5) / .17); psi += (YAW - psi) * wsp(u); b = 9 * sin(PI * u); if (t >= a6) kon = 1; } const A = droga_(PI - f, Bk); x = r.G[0] + r.d[0] * A; y = r.G[1] + r.d[1] * A * CA; }
    let R = razy(Rz(psi), E); R = razy(przewrot(r.d, -f), R); if (zw) R = razy(Rz(r.sig * zw * zw), razy(przewrot([-r.d[1], r.d[0]], r.tau * zw * sin(t * 13)), R));
    const e = o.st || 0, st = t < a1 ? 0 : t < a2 ? 1 : t < a3 ? 2 : t < a4 ? 3 : t < a5 ? 4 : t < a6 ? 5 : 6; if (st > e) { o.st = st; dzw('stuk', [1, 1.15, .9, .8, .75, .7, 1][st]); if (st < 3) pyl(x, y, st < 2 ? 7 : 4); if (st === 1) v.trzes = 5; } return { x, y, H: wys(R, Bk) - Bk / 2 + b, R, kon };
  }

  function pyl(x, y, n) { for (let i = 0; i < n; i++) { const a = random() * 7, q = los(20, 80); v.iskry.push({ x: x + cos(a) * 16, y: y + 18 + sin(a) * 10, vx: cos(a) * q, vy: sin(a) * q * .6, t: 0, d: los(.25, .5), r: los(3, 7), kol: '#7fb0a8', pyl: 1 }); } }
  function plusk(x, y, kol) { for (let i = 0; i < 16; i++) { const a = random() * 7, q = los(40, 190); v.iskry.push({ x, y, vx: cos(a) * q, vy: sin(a) * q - 50, g: 380, t: 0, d: los(.25, .55), r: los(2, 5.5), kol }); } }
  function blysk_(x, y, kol, s) { v.kregi.push({ x, y, t: 0, d: .42, kol, R: 62 * s, bl: 1 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + random() * .4, q = los(70, 210) * s; v.iskry.push({ x: x + cos(a) * 24, y: y + sin(a) * 24, vx: cos(a) * q, vy: sin(a) * q, t: 0, d: los(.25, .5), r: los(1.8, 3.6), kol: i % 3 ? kol : '#fff3cf' }); } }

  const swiatlo = (x, y, r, al) => { const q = k.createRadialGradient(x, y, r * .2, x, y, r); q.addColorStop(0, '#ffdf9a'); q.addColorStop(.55, '#ffc46a66'); q.addColorStop(1, '#ffb04a00'); k.save(); k.globalAlpha *= al; k.fillStyle = q; k.fillRect(x - r, y - r, 2 * r, 2 * r); k.restore(); }; // miękkie światło świecy zamiast obrysu
  function kubekRuch(dt) { // kubek jest na sprężynie: pochyla się po kość, ugina, gdy wpadnie, trzęsie się i robi zamach
    const q = v.kub, t = q.t, e = t - q.ost, S_ = q.s; let kat = 0, x = 0, y = 0, sz = 16;
    if (q.stan === 'zbiera' && e < 0) { const j = q.w.find(j => v.ko[j].stan === 'skok'), dx = j === undefined ? 0 : max(-1, min(1, (v.ko[j].x0 - KUB[0]) / 110)); kat = dx * .3; x = dx * 12; y = j === undefined ? 0 : 7; if (v.cg && v.cg.leci) { const d = max(-1, min(1, (v.cg.px - KUB[0]) / 110)); kat = d * .24; x = d * 10; y = 4; } else if (j === undefined && t % 2.3 > 1.7) { kat = .13 * sin(t * 34); x = 5 * sin(t * 34 - .5); } } // czeka z kośćmi w środku i co chwilę nimi zagrzechocze
    else if (q.stan === 'zbiera') { const u = min(1, e / .14), f = e * 27; kat = .42 * sin(f) * u; x = 27 * sin(f - .5) * u; y = (-34 + 9 * cos(f * 2)) * u; sz = 34; }
    else if (q.stan === 'rzuca') { if (t < .17) { kat = -S_ * .62; x = -S_ * 40; y = -8; sz = 22; } else if (t < .3) { kat = S_ * .42; x = S_ * 40; y = -52; sz = 40; } else if (t < .58) { kat = S_ * .12; x = S_ * 26; y = -40; sz = 9; } else sz = 13; }
    const m = 1 - exp(-sz * dt); q.kat += (kat - q.kat) * m; q.x += (x - q.x) * m; q.y += (y - q.y) * m; q.vs += (-q.sq * 460 - q.vs * 15) * dt; q.sq += q.vs * dt;
    if (q.stan === 'rzuca' && t > .18 && !q.syp) { q.syp = 1; q.vs = -6; v.trzes = 4; dzw('stuk', 1.4); } if (q.stan === 'rzuca' && t > .58 && q.syp === 1) { q.syp = 2; q.vs = 4.5; dzw('stuk', .7); }
  }
  const WK = [[[0, -46]], [[-18, -44], [18, -46]], [[0, -64], [-19, -42], [19, -42]], [[-17, -64], [18, -62], [-20, -41], [19, -40]], [[-28, -58], [0, -67], [28, -58], [-16, -40], [17, -39]]]; // jak kości wystają z kubka: każdą widać, więc każdą da się chwycić
  const wKubku = () => v.kub.stan === 'zbiera' ? v.kub.w.filter(j => v.ko[j].stan === 'kubek') : [];
  function chwyt(x, y) { const l = wKubku().filter(wyjma), p = WK[l.length - 1]; let n = -1, b = 1e9; l.forEach((j, i) => { const q = p[i], d = hypot(KUB[0] + q[0] - x, KUB[1] + q[1] - 6 - y) - i * 2; if (d < b) { b = d; n = j; } }); return n < 0 ? {} : { i: n, na: b < 27 }; } // kość w kubku najbliżej palca; na: palec jest na niej, a nie na samym kubku
  function wyciagnij(g) { const j = g.i; v.kub.w = v.kub.w.filter(q => q !== j); if (!v.kub.w.length) v.kub.stan = 'pusty'; v.kub.vs = -3; const [x, y] = mj(j); Object.assign(v.ko[j], { stan: 'lezy', x, y, t: 0, H: 0 }); g.a = 'k'; g.kub = 1; dzw('stuk', .8); teksty(); }
  function kubekRys(front) { // front = sama przednia ścianka, żeby kość wpadała do środka
    const a = v.a.kubek; if (a < .02) return; const q = v.kub, dy = (1 - wsp(a)) * 90, prz = q.stan === 'rzuca' && q.t > .17 && q.t < .6; if (prz && front) return; const X = KUB[0] + q.x, Y = KUB[1] + q.y + dy; k.save(); k.globalAlpha = min(1, a * 1.6);
    if (!front) { const w = 128 + q.y * .5; k.save(); k.globalAlpha *= max(.3, .95 + q.y / 90); cienK && k.drawImage(cienK, KUB[0] + q.x * .8 - w / 2 + 8, KUB[1] + dy + 34, w, 48); k.restore(); }
    k.translate(X, Y + 56); k.scale(1 + q.sq * .55, 1 - q.sq); k.translate(0, -56); if (prz) { const i = laz('sk_kubek_p'); k.scale(q.s, 1); k.rotate(q.s * q.kat - .3); if (i) k.drawImage(i, -61, -66, 122, 122 * i.height / i.width); k.restore(); return; }
    k.rotate(q.kat); if (!front && q.stan === 'zbiera' && q.t <= q.ost && q.w.some(j => v.ko[j].stan === 'kubek')) { const i = laz('sk_kubek'), l = wKubku(), m = l.length; if (i) k.drawImage(i, -46, -60, 92, 92 * i.height / i.width); l.forEach((j, n) => { const [x, y] = WK[m - 1][n], gora = v.op === j || v.cg && v.cg.a === 'kub' && v.cg.i === j && v.cg.na ? 11 : 0; if (gora) swiatlo(x, y - gora, 34, .7); rysKosc(j, razy(przewrot([cos(n * 2.1), sin(n * 2.1)], .3), razy(Rz(n * 1.1), SCI[da(j).g])), x, y - gora, 0, 35); }); k.restore(); return kubekRys(1); }
    if (!front && q.stan === 'zbiera' && q.t > q.ost) { const i = laz('sk_kubek'); if (i) k.drawImage(i, -46, -60, 92, 92 * i.height / i.width); q.w.forEach((j, n) => { const e = (q.t - q.ost) * 21 + n * 2.1, m = q.w.length; rysKosc(j, razy(Rz(e * .7 + n), przewrot([1, 0], e * .5)), (n - (m - 1) / 2) * min(26, 60 / m) + 5 * sin(e * 1.3), -38 - 26 * abs(sin(e)), 0, 33); }); k.restore(); return kubekRys(1); }
    let i = laz('sk_kubek'); if (i && front) { if (!przod) { przod = document.createElement('canvas'); przod.width = i.width; przod.height = i.height; const g = przod.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 0, i.width, 62); g.beginPath(); g.ellipse(153, 62, 121, 62, 0, 0, 7); g.fill(); } i = przod; } if (i) k.drawImage(i, -46, -60, 92, 92 * i.height / i.width); k.restore();
  }
  function gniazdo(i, pod) { // pod: samo światło pod oprawami, żeby nie padało na sąsiednie; oprawa nigdy się nie rusza, podnosi się tylko różdżka
    const [x, y] = PZ[i], r = i < 3, D = r ? 104 : 100, n = r ? 'gn_d' : 'gn_m'; if (!otw(i)) { if (pod) return; k.save(); k.globalAlpha *= .55; obr(r ? 'wieko' : 'wieko_m', x, y, D); k.restore(); return; }
    const R = r && !(wRuchu() && v.faza === 'rzuty') && reR(i), p = v.sk[i], leci = r && v.cg && v.cg.leci && v.cg.a === 'r' && v.cg.i === i;
    if (pod) { if (R) { swiatlo(x, y, D * .86, .75 + .12 * sin(T * 3 + i)); if (random() < .05) v.iskry.push({ x: x + los(-46, 46), y: y + los(-20, 40), vx: 0, vy: los(-50, -24), t: 0, d: los(.5, .9), r: los(1.6, 3), kol: '#ffe2a0' }); } if (p > .02) swiatlo(x, y, D * .92, min(1, p * .85)); return; }
    k.save(); k.translate(x, y); obr(n + 1, 0, 0, D); for (const [m, z] of [[2, min(1, v.zl[i])], [3, v.zl[i] - 1]]) if (z > .02) { k.save(); k.globalAlpha *= z; obr(n + m, 0, 0, D); k.restore(); }
    if (r) okno(i, D); if (r && p > .02) swiatlo(0, 0, 42, min(1, p * .6)); if (r && PDR.r[i]) { k.translate(0, -5 * p); k.scale(1 + .13 * p, 1 + .13 * p); if (leci) k.globalAlpha *= .25; obr('gl_' + PDR.r[i], PDR.r[i] === 'smierc' ? -3 : 0, -7, 80); } k.restore();
  }
  function rysuj_(dt) {
    const a = v.a, f = v.faza, zi = v.cg && v.cg.leci ? '3' : ''; if (c.style.zIndex !== zi) c.style.zIndex = zi; k.setTransform(k.dp, 0, 0, k.dp, 0, 0); k.clearRect(0, 0, 440, 764); if (v.trzes > .1) { k.translate(los(-1, 1) * v.trzes * .5, los(-1, 1) * v.trzes * .5); v.trzes *= exp(-12 * dt); }
    if (a.krag > .01) { k.save(); k.globalAlpha = a.krag; drogi(); for (let i = 0; i < 6; i++) gniazdo(i, 1); for (let i = 5; i >= 0; i--) gniazdo(i);
      for (let n = 0; n < PDR.guz; n++) { const [x, y] = PP[n], p = v.sk[6 + n]; if (p > .02) swiatlo(x, y, 74, p * .85); k.save(); k.translate(x, y - 6 * p); k.scale(1 + .1 * p, 1 + .1 * p); const i = laz('guz' + n); if (i) k.drawImage(i, -43, -43, 86, 86 * i.height / i.width); if (PDR.p[n]) pasek('sk_bryly', RR.indexOf(PDR.p[n]), 10, 0, 0, 50); k.restore(); } k.restore(); }
    // farby: rozłożone kości na suknie i słoiki na desce
    const s = wsp(o1(a.siatki)), wy = v.wyb !== null && v.sloje[v.wyb]; if (f === 'farby') { for (const j of kostki()) { const [x, y] = ps(j); k.save();
        if (s > .5) { k.save(); k.globalAlpha *= (s - .5) * 2; const g = k.createRadialGradient(x, y, 30, x, y, 118); g.addColorStop(0, '#021014cc'); g.addColorStop(1, '#02101400'); k.fillStyle = g; k.fillRect(x - 118, y - 118, 236, 236); k.restore(); }
        for (let i = 0; i < 6; i++) { const [cx, cy] = kratka(j, i), po = v.pop && v.pop.j === j && v.pop.i === i ? 1 + .32 * sin(PI * o1(v.pop.t / .26)) : 1, X = x + (cx - x) * s, Y = y + (cy - y) * s - (wy ? 2.5 * sin(T * 6 - i % 3 * .8 - floor(i / 3) * .5) : 0);
          plasko(j, i, X, Y, 50 * po * (.6 + .4 * s)); const m = v.sloje.find(q => q.uz && !q.uz.leci && q.uz.j === j && q.uz.i === i); if (m) mokra(m.r, X, Y, 50 * po, T - m.uz.od, j + i); }
        k.restore(); }
      const razy = []; v.sloje.forEach((q, n) => { if (q.sl) return; const [x, y] = slojXY(n), w = q.uz ? 0 : 1, sel = v.wyb === n, z = slojS(), Y = y + (1 - s) * 60 - (sel ? 10 * z : 0); k.save(); k.globalAlpha = s; if (sel) swiatlo(x, Y + 10, 84 * z, .8); cienK && k.drawImage(cienK, x - 62 * z, y + 22 * z, 124 * z, 46 * z); k.globalAlpha = s * (w ? 1 : .3); if (v.cg && v.cg.leci && v.cg.a === 's' && v.cg.i === n) k.globalAlpha *= .4;
        pasek('sk_farby', RR.indexOf(q.r), 10, x, Y, (sel ? 122 : 114) * z); const i = laz('sk_kosci'); if (i) k.drawImage(i, RR.indexOf(q.r) * 200, 0, 200, 200, x - 24 * z, Y + 3 * z, 48 * z, 48 * z); if (w && q.kr) razy.push(() => { k.font = '800 21px Texturina, serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 5; k.lineJoin = 'round'; k.strokeStyle = '#1b0a06'; k.strokeText('×' + (q.kr + 1), x + 36 * z, Y - 32 * z); k.fillStyle = '#ffe2a0'; k.fillText('×' + (q.kr + 1), x + 36 * z, Y - 32 * z); }); k.restore(); }); razy.forEach(f => f()); /* napis nad wszystkimi słojami */ }
    if (a.taca > .01) { K.los.forEach((r, n) => { const [x, y0] = taca(n), y = y0 + (1 - wsp(a.taca)) * 60, sk = v.sk[8 + n], u = o1((v.tz - .15 - n * .16) / .34); k.save(); k.globalAlpha = a.taca; k.fillStyle = '#a2583a55'; k.beginPath(); k.arc(x, y + 3, 50, 0, 7); k.fill(); const g = k.createRadialGradient(x, y + 16, 10, x, y, 51); g.addColorStop(0, '#321610'); g.addColorStop(.75, '#1d0b08'); g.addColorStop(1, '#0c0403'); k.fillStyle = g; k.beginPath(); k.arc(x, y, 50, 0, 7); k.fill(); if (sk > .02) swiatlo(x, y, 62, min(1, sk * .8)); // wgłębienie w desce
        if (r && u > 0) { const cb = u === 1 && v.sel[0] === 'r' && ile() > 1 && !reR(+v.sel[1]) && przepis(r, sasiedzi(+v.sel[1]).map(q => PDR.m[q])), h = cb ? abs(sin(T * 3.4)) : 0; if (cb) swiatlo(x, y, 54, .55); if (v.cg && v.cg.leci && v.cg.a === 'e' && v.cg.i === n) k.globalAlpha *= .28; k.globalAlpha *= min(1, u * 3); pasek('sk_bryly', RR.indexOf(r), 10, x, y - 2 - 9 * h - 90 * (1 - u) * (1 - u) + (u < 1 ? 0 : -3 * sk), (cb ? 92 : 86) + 5 * sk); } k.restore(); }); }
    const wol = f === 'rzuty' && v.rzuty && !wRuchu() ? kostki().filter(lezy) : [];
    // kości: najpierw leżące, na wierzchu lecące
    const l = kostki().filter(j => !/siatka|kubek/.test(v.ko[j].stan)).map(j => { const o = v.ko[j], P = { j, x: o.x, y: o.y, H: 0, R: Rf(da(j).g), s: BOK, al: 1, g: 0 };
      if (o.stan === 'sklada') { if (o.t < SKL.klik) P.siatka = 1; else Object.assign(P, skladanie(j, o.t)); } if (o.stan === 'sunie') { const u = wsp(o1(o.t / .3)), [x, y] = mj(j); P.x = o.x0 + (x - o.x0) * u; P.y = o.y0 + (y - o.y0) * u; P.H = 26 * sin(PI * u); }
      if (o.stan === 'skok') { const u = o1(o.t / .36); P.x = o.x0 + (KUB[0] - o.x0) * u; P.y = o.y0 + (KUB[1] - 26 - o.y0) * wsp(u) + 34 * max(0, u - .8) * 5; P.H = 150 * sin(PI * min(1, u * 1.02)); P.R = razy(przewrot([cos(o.os), sin(o.os)], u * 6), P.R); P.s = BOK - (BOK - 37) * u; P.g = 2; P.sk = u; }
      if (o.stan === 'rzut' && o.t >= 0) { const q = lot(o, j); Object.assign(P, q); P.g = 1; P.s = BOK * min(1, .6 + o.t * 1.6); if (q.kon) P.kon = 1; } else if (o.stan === 'rzut') P.al = 0; if (v.cg && v.cg.leci && v.cg.a === 'k' && v.cg.i === j) { P.x = v.cg.px; P.y = v.cg.py; P.H = 22; P.g = 3; } const h = wol.indexOf(j); if (h >= 0) { const u = (T * .8 - h * .2) % 1.6; if (u > 0 && u < .26) P.H = 15 * sin(PI * u / .26); } if (f === 'uklad' && v.kSel === j || f === 'rzuty' && v.op === j && o.stan === 'lezy') { P.H = 17 + 2 * sin(T * 4); P.lit = 1; } if (f === 'mlot' && v.ml.i === j + 3 && v.ml.st !== 'koniec') { P.H = v.ml.traf && v.ml.st === 'bije' ? max(0, 10 * sin(PI * o1((v.ml.t - .82) / .3))) : 13; P.lit = 1; } return P; }).sort((p, q) => p.g - q.g || p.y - q.y);
    for (const P of l) if (P.al && !P.siatka) cienKosci(P.x, P.y, P.H, P.s, P.sk ? 1 - P.sk : 1); let kub_ = 0; for (const P of l) { if (P.g && !kub_) { kub_ = 1; kubekRys(0); } if (!P.al) continue; if (P.siatka) { skladanie(P.j, max(0, v.ko[P.j].t)); continue; }
      if (P.lit) swiatlo(P.x, P.y, 66, .8); rysKosc(P.j, P.R, P.x, P.y, P.H, P.s); if (P.sk > .72) kubekRys(1); } if (!kub_) kubekRys(0); if (f === 'mlot') { nity(); szopM(); } // kubek jest przed kośćmi, które leżą, a za tymi, które lecą
    for (const P of l) if (P.kon) padlo(P.j);
    // błyski, krople i żar
    for (const q of v.kregi) { const u = q.t / q.d; k.save(); k.globalAlpha = 1 - u; if (q.bl) { const i = laz('blysk'), w = q.R * (1.3 + 1.2 * u); if (i) k.drawImage(i, q.x - w / 2, q.y - w / 2, w, w); } swiatlo(q.x, q.y, q.R * (.8 + .5 * u), .8); k.restore(); }
    for (const q of v.loty) if (q.t >= 0) { const u = wsp(o1(q.t / q.d)), dx = q.x - q.x0, dy = q.y - q.y0, L = hypot(dx, dy) || 1, g = sin(PI * u) * q.luk, x = q.x0 + dx * u - dy / L * g, y = q.y0 + dy * u + dx / L * g - (q.plama ? 46 * sin(PI * u) : 0); k.fillStyle = q.kol; k.beginPath(); k.arc(x, y, q.r, 0, 7); k.fill(); k.fillStyle = '#fff4d088'; k.beginPath(); k.arc(x - q.r * .3, y - q.r * .35, q.r * .32, 0, 7); k.fill(); if (random() < .8) v.iskry.push({ x, y, vx: los(-20, 20), vy: los(-20, 20), g: q.plama ? 260 : 0, t: 0, d: .3, r: los(1.5, q.r * .4), kol: q.kol }); }
    for (const q of v.iskry) { const u = q.t / q.d; k.globalAlpha = q.pyl ? .4 * (1 - u) : 1 - u * u; k.fillStyle = q.kol; k.beginPath(); k.arc(q.x, q.y, q.r * (q.pyl ? 1 + u : 1 - .5 * u), 0, 7); k.fill(); } k.globalAlpha = 1;
    if (v.cg && v.cg.leci) { const g = v.cg; if (g.a === 'e' || g.a === 'r') { cienKosci(g.px, g.py + 40, 30, 50); pasek('sk_bryly', RR.indexOf(naM(g.a + g.i)), 10, g.px, g.py, 92); } if (g.a === 's') { const q = v.sloje[g.i]; pasek('sk_farby', RR.indexOf(q.r), 10, g.px, g.py, 104 * slojS()); } }
  }
  const taca = n => { const l = K.los.length; return l < 4 ? [220 + (n - (l - 1) / 2) * 126, 615] : [220 + (n - (l - 1) / 2) * (396 / l), l > 4 ? 612 + (n % 2 ? 22 : -20) : 615]; };

  function klatka(t, nr) {
    if (!v || v.nr !== nr) return; requestAnimationFrame(q => klatka(q, nr)); const dt = min(.05, (t - bylo) / 1000 || 0); bylo = t; if (tryb === 'stolik') ruch(Przej.gotowe ? dt : 0); // pod księgą stół odpoczywa
  }
  function ruch(dt) {
    T += dt; const f = v.faza, a = v.a, ku = (n, c) => { a[n] += (c - a[n]) * min(1, dt * 9); if (abs(a[n] - c) < .004) a[n] = c; };
    if (f === 'farby') a.siatki = min(1, a.siatki + dt / .4); const skl = kostki().some(j => v.ko[j].stan === 'sklada' && v.ko[j].t < SKL.lad); ku('krag', f === 'farby' || skl ? 0 : 1); ku('kubek', f === 'rzuty' && !skl ? 1 : 0); ku('taca', f === 'uklad' ? 1 : 0); if (f === 'uklad') { const p = v.tz; v.tz += dt; K.los.forEach((r, n) => { const c_ = .49 + n * .16; if (r && p < c_ && v.tz >= c_) { const [x, y] = taca(n); blysk_(x, y, W[r].kol, .9); dzw('stuk', .9 + n * .15); } }); } if (v.pop && (v.pop.t += dt) > .3) v.pop = null;
    for (let i = 0; i < 6; i++) if (v.zl[i] > poziom(i)) v.zl[i] = max(poziom(i), v.zl[i] - dt * 5); else if (v.zl[i] < poziom(i) && !v.loty.length) v.zl[i] = min(poziom(i), v.zl[i] + dt * 4); // zgaszone ulepszenia
    for (let i = 0; i < 8 + NAJ_Z; i++) { const g = v.cg && v.cg.leci ? v.cg : null, id = i > 7 ? 'e' + (i - 8) : i > 5 ? 'p' + (i - 6) : i > 2 ? 'k' + (i - 3) : 'r' + i, moze = g && (id[0] === 'k' ? g.a === 'k' && 'k' + g.i !== id : id[0] === 'r' ? g.a === 'e' || g.a === 'r' && 'r' + g.i !== id : id[0] === 'e' && g.a === 'r' && !!K.los[i - 8]), c = f === 'mlot' ? v.ml.i === i && v.ml.st !== 'koniec' ? 1.35 : 0 : f !== 'uklad' && !(f === 'rzuty' && g && g.a === 'k' && g.i < 3) ? 0 : g ? !moze ? 0 : g.nad === id ? 1.5 : .45 + .2 * sin(T * 6) : v.sel === id ? 1 : 0; v.sk[i] += (c - v.sk[i]) * min(1, dt * 14); }
    if (v.cb === 1 && f === 'rzuty' && !v.pierw && v.cbk && !v.kub.w.length && !wRuchu()) { if (cbJest()) { v.cb = 2; teksty(); } else if (v.cbR || !v.rzuty) { v.cb = 0; teksty(); } }
    if (v.pew && T - v.pew > 4) { v.pew = 0; teksty(); } drogiRuch(dt); kubekRuch(dt); mlotRuch(dt); if (f === 'rzuty' && wRuchu()) v.spok = T; else if (v.lek && T - v.spok > 3 && T - dt - v.spok <= 3) teksty(); lapa(dt);
    for (const j of kostki()) { const o = v.ko[j]; o.t += o.stan === 'sklada' ? dt * v.tempo : dt; if (o.stan === 'sklada') { dzwSkl(j, o); if (o.t > SKL.kon) doKubka(j, 0); } if (o.stan === 'sunie' && o.t > .3) { const [x, y] = mj(j); Object.assign(o, { stan: 'lezy', x, y }); dzw('stuk', .8); zgraj(); if (f === 'uklad') { if (!wRuchu()) poKlocku(); } else teksty(); } if (o.stan === 'skok' && o.t > .36) { o.stan = 'kubek'; dzw('stuk', .9); v.kub.vs = 5.5; teksty(); } }
    const q = v.kub; q.t += dt; if (v.pierw && f === 'rzuty' && !kostki().some(j => v.ko[j].stan === 'sklada')) { v.pierw = 0; q.juz = 1; } if (q.juz && q.stan === 'zbiera' && q.ost > 1e8 && q.w.every(j => v.ko[j].stan === 'kubek')) q.ost = q.t; if (q.stan === 'zbiera' && q.t > q.ost) { if (floor((q.t - q.ost) * 13) !== floor((q.t - q.ost - dt) * 13)) dzw('stuk', .7 + random() * .3); if (q.t - q.ost > (q.w.length > 1 ? 1 : .8)) wysyp(); } if (q.stan === 'rzuca' && q.t > .8) { q.stan = 'pusty'; }
    for (const [n, l] of [['iskry'], ['kregi'], ['loty']]) { for (const e of v[n]) { e.t += dt; if (e.vx !== undefined) { e.x += e.vx * dt; e.y += e.vy * dt; if (e.g) e.vy += e.g * dt; } } const kon = v[n].filter(e => e.t >= e.d); v[n] = v[n].filter(e => e.t < e.d); if (n === 'loty') for (const e of kon) e.f(); } rysuj_(dt);
  }

  /* ---------- dotyk ---------- */
  const pkt = e => { const r = c.getBoundingClientRect(), s = r.width / 440; return [(e.clientX - r.left) / s, (e.clientY - r.top) / s]; }, blisko = (x, y, [a, b], r) => hypot(a - x, b - y) < r;
  function co(x, y) { // co leży pod palcem
    if (v.faza === 'farby') { for (const j of kostki()) for (let i = 0; i < 6; i++) { const [a, b] = kratka(j, i); if (abs(a - x) < 27 && abs(b - y) < 27) return { a: 'f', j, i }; } for (let n = 0; n < widS(); n++) { const [a, b] = slojXY(n); if (abs(a - x) < (widS() > 4 ? 60 : min(62, 206 / widS())) && abs(b - y) < (widS() > 4 ? 49 : 56)) return { a: 's', i: n }; } return null; }
    if (v.faza === 'rzuty' && (v.kub.w.length || v.op !== null) && abs(x - KUB[0]) < 68 && y > 358 && y < 520) return { a: 'kub', ...chwyt(x, y) };
    if (v.faza === 'mlot') return null; const kk = kostki().filter(lezy).map(j => [hypot(mj(j)[0] - x, mj(j)[1] - y), j]).sort((a, b) => a[0] - b[0])[0]; if (kk && kk[0] < 44) return { a: 'k', i: kk[1] }; if (v.faza !== 'uklad') return null;
    for (let n = 0; n < PDR.guz; n++) if (blisko(x, y, PP[n], 48)) return { a: 'p', i: n }; for (let i = 0; i < PDR.roz; i++) if (blisko(x, y, PZ[i], 57)) return { a: 'r', i }; for (let n = 0; n < K.los.length; n++) if (blisko(x, y, taca(n), 58) && K.los[n]) return { a: 'e', i: n }; return null;
  }
  function cel(x, y, a) { if (a === 's') { const q = co(x, y); return q && q.a === 'f' ? q : null; } if (a === 'k') { for (let j = 0; j < ile(); j++) if (blisko(x, y, mj(j), 58)) return 'k' + j; return null; } for (let i = 0; i < PDR.roz; i++) if (blisko(x, y, PZ[i], 66)) return 'r' + i; if (a === 'r') for (let n = 0; n < K.los.length; n++) if (K.los[n] && blisko(x, y, taca(n), 66)) return 'e' + n; return null; }
  function stuknij(q) {
    if (q.a === 's') { const s = v.sloje[q.i]; if (s.uz) { if (!s.uz.leci) { zmyj(s); teksty(); } return; } v.wyb = v.wyb === q.i ? null : q.i; dzw('kulka'); return teksty(); }
    if (q.a === 'f') { if (v.wyb !== null) return maluj(v.wyb, q.j, q.i); const s = v.sloje.find(e => e.uz && !e.uz.leci && e.uz.j === q.j && e.uz.i === q.i); if (s) { zmyj(s); return teksty(); } const w = v.sloje.findIndex(e => !e.uz); if (w >= 0 && !v.sloje[w].kr && v.sloje.filter(e => !e.uz).length === 1) maluj(w, q.j, q.i); else dzw('stuk', .6); return; }
    if (q.a === 'kub' && q.na) { v.op = v.op === q.i ? null : q.i; dzw('kulka'); return teksty(); } if (q.a === 'kub') return v.op !== null && lezy(v.op) ? rzuc(v.op) : rzucKubkiem(); if (q.a === 'k') { if (v.faza === 'rzuty') { if (wRuchu()) return; v.op = v.op === q.i ? null : q.i; dzw('kulka'); return teksty(); } if (v.kSel === undefined || v.kSel === null) v.kSel = q.i; else { const a = v.kSel; v.kSel = null; if (a !== q.i) return zamien(a, q.i); } dzw('kulka'); return; }
    if (q.a === 'r' || q.a === 'p') { v.sel = q.a + q.i; v.kSel = null; dzw('kulka'); return teksty(); } if (q.a === 'e') wsadz('e' + q.i, v.sel);
  }
  function podepnij() {
    const e = $('sk_c'); e.addEventListener('pointerdown', z => { if (!v || v.cg || z.button) return; v.dot = T; if (v.faza === 'mlot') return uderz(); const [x, y] = pkt(z), q = co(x, y); if (!q) { if (v.wyb !== null || v.op !== null) { v.wyb = v.op = null; teksty(); } return; } v.cg = { ...q, id: z.pointerId, x, y, px: x, py: y, leci: 0 }; try { e.setPointerCapture(z.pointerId); } catch (_) {} });
    e.addEventListener('pointermove', z => { const g = v && v.cg; if (!g || g.id !== z.pointerId) return; const [x, y] = pkt(z), moze = g.a === 's' ? !v.sloje[g.i].uz : v.faza === 'rzuty' ? g.a === 'kub' ? g.i !== undefined && wyjma(g.i) && !wRuchu() : g.a === 'k' && lezy(g.i) && !wRuchu() && v.rzuty > 0 : v.faza === 'uklad' && (g.a === 'e' || g.a === 'r' && PDR.r[g.i] || g.a === 'k'); if (!g.leci && moze && hypot(x - g.x, y - g.y) > 9) { g.leci = 1; if (v.op !== null) { v.op = null; teksty(); } if (g.a === 'kub') wyciagnij(g); if (g.a === 's') { v.wyb = g.i; teksty(); } dzw('kulka'); } g.px = x; g.py = y - 24; if (g.leci) { const n = cel(g.px, g.py, g.a); g.nad = n; } });
    const pusc = z => { const g = v && v.cg; if (!g || g.id !== z.pointerId) return; if (z.type === 'pointercancel') { v.cg = null; v.wyb = null; return teksty(); } if (!g.leci) { v.cg = null; return stuknij(g); } v.dot = T; const n = cel(g.px, g.py, g.a) || cel(...pkt(z), g.a);
      if (g.a === 's') { v.cg = null; if (n) maluj(g.i, n.j, n.i); else { v.wyb = null; teksty(); } return; } if (g.a === 'k' && v.faza === 'rzuty') { const o = v.ko[g.i]; v.cg = null; if (g.py > 330 && v.rzuty) { o.x = g.px; o.y = g.py; return rzuc(g.i); } if (n && g.py <= 330 && +n[1] !== g.i) return przestaw(g.i, +n[1], g); Object.assign(o, { stan: 'sunie', t: 0, x0: g.px, y0: g.py }); return teksty(); } if (g.a === 'k') { if (n && +n[1] !== g.i) zamien(g.i, +n[1]); else { const o = v.ko[g.i]; Object.assign(o, { stan: 'sunie', t: 0, x0: g.px, y0: g.py }); } v.cg = null; return; } v.cg = null; if (n) { if (n[0] === 'r') v.sel = n; wsadz(g.a + g.i, n); } }; e.addEventListener('pointerup', pusc); e.addEventListener('pointercancel', pusc);
    $('sk_dalej').onclick = dalej_; $('sk_karty').onclick = z => { const q = z.target.closest('[data-k]'); if (q && v && v.op !== null) return +q.dataset.k ? rzuc(v.op) : wyjma(v.op) && wyjmij(v.op); const b = z.target.closest('button'); if (b && b.dataset.r && v && v.faza === 'uklad') { v.sel = 'r' + b.dataset.r; dzw('kulka'); teksty(); } };
    $('sk_ksiega').onclick = () => { if (!v || wRuchu() && v.faza === 'rzuty') return; otworzOferte('ksiega', () => { tryb = 'stolik'; }); };
    addEventListener('resize', () => { if (v) rozmiar_(); }); // stół zostaje pod księgą, więc przy powrocie nic nie rysuje się od nowa
  }
  function dalej_() { if (!v || $('sk_dalej').disabled) return; if (v.faza === 'farby') doRzutow(); else if (v.faza === 'rzuty') { if (v.kub.w.length) rzucKubkiem(); else if (wRuchu()) return; else if (v.rzuty) koncz(); else doMlota(); } else if (v.faza === 'mlot') { if (v.ml.st === 'koniec') doRozdzek(); else uderz(); } else if (v.tz > .6) zejdz(); } // szybkie drugie dotknięcie nie pomija układania

  /* ---------- na planszy i w testach ---------- */
  /* Nieużyty stół żyje: im bliżej jest mag, tym wyżej podskakują kości, kubek się trzęsie, a świeca świeci mocniej. Z daleka co jakiś czas podskakuje jedna kość. */
  const CZ = { k: [36, 24, 120, 145, 0], a: [70, 132, 80, 80, 124], b: [104, 164, 76, 76, 208], c: [147, 138, 80, 82, 288] }, CYKL = 1.9, zywy_ = o => o.gas === null && o.t > .5, blisko_ = o => min(1, max(0, (400 - odl(S.mag, o)) / 150)) * min(1, (o.t - .5) * 2);
  function cieplo(o) { if (o.t <= .5) return; const b = blisko_(o), m = (1 + .05 * sin(S.t * 9) + .04 * sin(S.t * 23)) * min(1, (o.t - .5) * 2) * swieciOg(o); blaskP(o.x, o.y + 6, 250, '#ffb04a', (.12 + .22 * b) * m); blaskP(o.x, o.y + 6, 120, '#ffc868', (.12 + .24 * b) * m); g.globalAlpha = 1; }
  function naPlanszy(o) { // stół spada na polanę tak jak ognisko; po odejściu świeca gaśnie, a kubek leży do góry dnem
    if (o.t < 0) return; const q = min(1, o.t / .34), z = (1 - q * q) * 330, i = laz('sk_stol0'), j = laz('sk_stol1'), pu = laz('sk_stol2'), cz = laz('sk_zywe'), zg = o.gas === null || !j ? 0 : min(1, max(0, S.t - o.gas) / .35); if (!i) return; const w = 112, h = w * i.height / i.width, al = min(1, o.t / .12), daj = (q, a) => { if (a > 0) { g.globalAlpha = al * a; g.drawImage(q, o.x - w / 2, o.y + 26 - z - h, w, h); } };
    if (zywy_(o) && pu && cz) { const b = blisko_(o), n = floor((o.t - .5) / CYKL), t = (o.t - .5) / CYKL - n, s = w / 297, X = o.x - w / 2, Y = o.y + 26 - h, hop = (a, c, w) => t > a && t < c ? w * 4 * (t - a) * (c - t) / (c - a) ** 2 : 0, obr = (a, c, w) => t > a && t < c ? w * sin((t - a) / (c - a) * PI) : 0, A = max(b, n % 2 ? 0 : .6);
      const cien_ = (x, y, d) => { if (d < 1) return; g.globalAlpha = min(.4, d * .05); g.fillStyle = '#05080c'; g.beginPath(); g.ellipse(X + x * s, Y + y * s, 27 * s, 12 * s, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
      const kaw = (k, dy, kat, ox, oy) => { const [x, y, w, h, u] = CZ[k]; g.save(); g.translate(X + ox * s, Y + (oy - dy) * s); g.rotate(kat * PI / 180); g.drawImage(cz, u, 0, w, h, (x - ox) * s, (y - oy) * s, w * s, h * s); g.restore(); };
      const c = A * (hop(.14, .4, 34) + hop(.4, .52, 9)), d = b * (hop(.05, .29, 24) + hop(.29, .4, 7)), kub = b * (t > .52 && t < .9 ? 6 * sin((t - .52) * CYKL * 34) * (1 - (t - .52) / .38) : 0);
      daj(pu, 1); g.globalAlpha = 1; cien_(140, 222, d); cien_(190, 203, c); kaw('k', 0, kub, 88, 160); kaw('a', 0, 0, 106, 170); kaw('c', c, A * obr(.14, .4, 13), 188, 180); kaw('b', d, b * obr(.05, .29, -11), 140, 202);
      if (o.cyk !== n) { o.cyk = n; o.stuk = 0; } if (!o.stuk && t > .4) { o.stuk = 1; if (b > .5 && tryb === 'gra') dzw('kostki'); }
      g.save(); g.globalCompositeOperation = 'lighter'; blaskP(X + 227 * s, Y + 62 * s, 34 + 16 * b, '#ffb648', (.2 + .28 * b) * (1 + .08 * sin(S.t * 9) + .05 * sin(S.t * 23)), 1); g.restore(); g.globalAlpha = 1; return; }
    daj(i, zg < 1 ? 1 : 0); daj(j, zg); g.globalAlpha = 1;
  }
  function dobierz(s, st) { // skróty do testów: kości i uderzenia młota, jakie gracz miałby po st stołach
    const q = s.kosci; q.ud = {}; for (let j = 0; j < s.ob; j++) { const zn = s.runy.slice(0, [2, 4, 5][j]), poz_ = s.runy.slice(zn.length), d = q.d[j] = kosc(zn); if (s.kr > 1) for (let i = 0; i < 3 && poz_.length; i++) d.f[floor(random() * 6)] = tasuj([...poz_])[0]; else if (s.nr && !j) d.f[0] = 'natura'; delete d.nowa; s.m[j] = d.f[d.g]; } s.mie = {};
    for (let n = 0, i = -1; n < st; n++) { const l = [0, 1, 2, 3, 4, 5].filter(m => (m < 3 ? m < s.roz : m - 3 < s.ob) && (q.ud[mie(m)] || 0) < KOSZT(m)[0] + KOSZT(m)[1]); if (!l.length) break; const u = i < 0 ? 0 : q.ud[mie(i)], [a, b] = i < 0 ? [0, 0] : KOSZT(i); if (i < 0 || u === a || u === a + b) i = tasuj(l)[0]; q.ud[mie(i)] = (q.ud[mie(i)] || 0) + 1; }
    for (let i = 0; i < 6; i++) { const u = q.ud[mie(i)] || 0, [a, b] = KOSZT(i); if (u >= a) s.mie[mie(i)] = u >= a + b ? 2 : 1; }
  }
  function sam() { // od razu stół z połowy drogi: wszystkie żywioły i miejsca
    const s = stanNa(3, 4); Object.assign(s, { okno: 1, runy: [...RUNY], r: tasuj([...RUNY]).slice(0, 3), m: [null, null, null], p: [null, null], roz: 3, ob: 3, guz: 0, mie: {}, czysta: 0, prz: [], prp: {}, ile: 999, ksiega: [], kosci: nowy() });
    s.kosci.d = [0, 1, 2].map(() => ({ ...kosc(RUNY), nowa: 0 })); s.kosci.n = 6;
    podroz(s).then(() => { const t = setInterval(() => { if (PDR !== s) return clearInterval(t); if (tryb === 'gra' && S.ogn && !S.pokaz && !S.stoj) { clearInterval(t); otworz(); } }, 200); });
  }
  return { otworz, mozliwe, farb: ILE_F, zyw: ILE_Z, kuc: () => [0, 1, 2, 3, 4, 5].some(i => otw(i) && ((PDR.kosci.ud || {})[mie(i)] || 0) < KOSZT(i)[0] + KOSZT(i)[1]), dalej: dalej_, naPlanszy, cieplo, nowy, sam, dobierz, podepnij, get v() { return v; }, _: { stuknij, maluj, ruch, teksty } };
})();
