'use strict';
/* Stół z kośćmi: stoi w Podróży i w Egzaminie tam, gdzie dawniej było ognisko. Same zasady (kości, półka, siła) są w kosci.js, a rysowanie kości i żywiołów w kostka.js.
   Kolejność: 1. kubek: wszystkie kości lecą naraz; 2. wybor: raz za darmo można przerzucić dowolne z nich; 3. otwiera: kości otwierają się jak szkatułki, a żywioły wyskakują; 4. polka: żywioły stoją na półce rzędami według siły.
   Na półce i w gniazdach dwa takie same żywioły tej samej siły łączy się palcem w jeden mocniejszy. Nic nie łączy się samo i niczego się nie rozłącza. Żywioły można dowolnie przekładać między półką a gniazdami, także te same do kilku różdżek. Różdżka nigdy nie zostaje pusta.
   Stuknięcie pokazuje opis w pasku pod kręgiem; przeciąganie robi resztę. „Comba” (w lewym dolnym rogu) otwiera księgę, a combo z księgi układa się samo.
   Na środku kręgu jest miejsce na jeden żywioł: to czar, który gracz rzuca w walce (zasady i rysunek: srodek.js). Runy działają tylko na różdżki, więc do środka nie płynie żadna rynna.
   Miejsca na runy są wyraźnie mniejsze od różdżek (autor, 2026-12-30: „sloty na różdżki i na runy są zbyt podobne do siebie, te na runy powinny być mniejsze”).
   Dwie rzeczy na stół: „inny” – przerzucona kość nie pokaże drugi raz tego samego żywiołu, „dorzut” – każde połączenie dwóch takich samych daje jeszcze jeden losowy żywioł (kosci.js: sciankaPo i dorzuc).
   Nauka jest tylko w Podróży i zależy od tego, czego gracz jeszcze nie zrobił (K.nau): rzut, włożenie żywiołu, połączenie, combo. Gest pokazuje łapa szopa.
   Pierścienie (atak i ratunek) są tu wyłączone, PDR.guz = 0: za dużo naraz. Wrócą później, w innym miejscu niż stół.
   Zaznaczenie nigdy nie jest obrysem: to, co wybrane, podnosi się i pada na nie światło. */
const SK_IM = ['sk_blat', 'sk_stol0', 'sk_stol1', 'sk_stol2', 'sk_zywe', 'sk_kosci', 'sk_kosci_zl', 'sk_kubek', 'sk_kubek_p', 'sk_srodek', 'sk_rynna', 'sk_rynna2', 'sk_rynna3', 'sk_plyn', 'sk_polka', 'gn_d1', 'gn_d2', 'gn_d3', 'gn_m1', 'gn_m2', 'gn_m3'];
const LEG = { ogien: ['wybucha przy trafieniu', 'robi duży wybuch', 'robi ogromny wybuch'], piorun: ['skacze po 3 wrogach', 'skacze po 4 wrogach', 'skacze po 5 wrogach'], natura: ['strzela i woła duszka', 'strzela i woła dużego duszka', 'strzela i woła dwa duszki'], zimno: ['strzela dwoma soplami', 'strzela trzema soplami', 'strzela czterema soplami'], woda: ['zamyka wroga w bańce', 'zamyka wroga w dużej bańce', 'puszcza dwie bańki na wrogów'], trucizna: ['trująca chmura goni wroga', 'duża trująca chmura goni wroga', 'ogromna trująca chmura goni wroga'], swiatlo: ['bije ten sam cel coraz mocniej', 'bije szerzej i coraz mocniej', 'bije bardzo szeroko i coraz mocniej'], smierc: ['rani z bliska bez przerwy', 'mocno rani z bliska bez przerwy', 'rani z bliska dwóch naraz'], kamien: ['przesuwa wrogów głazem', 'toczy głaz, z którego leci kamyk', 'toczy głaz i sypie kamykami'], wiatr: ['wciąga wrogów w wir', 'wciąga wrogów w duży wir', 'wciąga wrogów w ogromny wir'] }; // co robi strzał różdżki: siła I, II i III
const trzy = o => { for (const k in o) if (o[k].length < 3) o[k].push('bardzo ' + o[k][1]); return o; }; // trzeci opis to siła III
const SKROT = trzy({ ogien: ['podpala', 'mocno podpala'], piorun: ['zwiększa obr', 'mocno zwiększa obr'], natura: ['oplątuje', 'mocno oplątuje'], zimno: ['spowalnia', 'mocno spowalnia'], woda: ['pryska na innych', 'mocno pryska na innych', 'bardzo mocno pryska'], trucizna: ['zatruwa', 'mocno zatruwa'], swiatlo: ['czasem bije podwójnie', 'często bije podwójnie'], smierc: ['leczy maga', 'mocno leczy maga'], kamien: ['odpycha', 'mocno odpycha'], wiatr: ['dobija słabych', 'częściej dobija słabych', 'dużo częściej dobija słabych'] }); // co runa dodaje różdżce
const CO_ROBI = trzy({ ogien: ['podpala wroga', 'mocno podpala wroga'], piorun: ['trafiony wróg mocniej obrywa', 'trafiony wróg dużo mocniej obrywa', 'trafiony wróg obrywa najmocniej'], natura: ['łapie wroga w pnącza', 'długo trzyma wroga w pnączach'], zimno: ['spowalnia wroga', 'mocno spowalnia wroga'], woda: ['pryska na wrogów obok', 'mocno pryska na wrogów obok'], trucizna: ['zatruwa wroga', 'mocno zatruwa wroga'], swiatlo: ['czasem bije podwójnie', 'często bije podwójnie'], smierc: ['leczy maga', 'mocno leczy maga'], kamien: ['odpycha wroga', 'mocno odpycha wroga'], wiatr: ['dobija ledwo żywych, oprócz bossów', 'częściej dobija ledwo żywych wrogów', 'dużo częściej dobija ledwo żywych'] }); // opis runy jednym zdaniem
const KOL_COMBO = { 'Gejzer': '#25cdb4', 'Pożar lasu': '#d8a60a', 'Burza': '#4657ff', 'Grom': '#ffec5c', 'Bagienne duszki': '#1f9a62', 'Wściekłe pieńki': '#c9611c', 'Zatruty sopel': '#35dd98', 'Lodowe lustro': '#a9d8ee', 'Wrzątek': '#b145e2', 'Bańka pod prądem': '#18d2ff', 'Wybuch gazu': '#ff9420', 'Zaraza': '#87992a', 'Pryzmat': '#ff6ed8', 'Zaćmienie': '#6f35e6', 'Ożywieniec': '#4df262', 'Nagrobki': '#8492ab', 'Meteoryt': '#f5301f', 'Śnieżna kula': '#dcefff', 'Oko cyklonu': '#17a3bd', 'Trujący tuman': '#c3ec3c' }; // każde combo ma własny kolor płynu w oknie różdżki
const Stolik = (() => {
  const { RR, CA, wsp, o1 } = Kostka, PZ = [[220, 92], [76, 232], [364, 232], [99, 114], [341, 114], [220, 312], [220, 203]], SR = PZ[6], SD = 92, SM = 66, G_ = ['r0', 'r1', 'r2', 'm0', 'm1', 'm2', 's0']; // różdżki, runy i środek kręgu; średnica okna z czarem i oprawy runy
  const KSIEGA = [44, 718], LAPA = [6, 2], GUZ = [220, 726], POL = [9, 392, 422, 290], RZAD = [611, 537, 461], KUB0 = [220, 520], KUBL = [82, 548], SKUB = 1.32; // LAPA: czubek palca na obrazku łapy; POL: półka; RZAD: wysokość rzędu dla siły I, II, III; KUB0: kubek przed pierwszym rzutem, KUBL: przy desce, gdy sypie
  let K = null, v = null, c = null, k = null, T = 0, bylo = 0, rnd = Math.random;
  const nr = g => G_.indexOf(g), gdzie = g => PZ[nr(g)], otw = i => Kosci.otw(G_[i]), poziom = i => PDR.mie[G_[i]] || 0, DZ = g => g[0] === 'm' ? SM : 100 /* jak duży jest żywioł w tym miejscu */, taki = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1], uczy = () => !PDR.egz && !PDR.okno;

  /* ---------- wejście i wyjście ---------- */
  function otworz() {
    K = PDR.kosci; PDR.guz = 0; K.nau ||= {}; tryb = 'stolik'; przyOgnisku = true; palec = null; ster.x = ster.y = 0; for (const q in klaw) klaw[q] = 0; if (PDR.okno && S.ogn) S.ogn.gas = null;
    rnd = PDR.okno ? Math.random : Kosci.los('stol' + (S.ogn ? kluczM(S.ogn.p) : 0) + '/' + K.kub.length); if ((!S.ogn || S.ogn.gas === null) /* powrót do użytego stołu nie daje nowych żywiołów za darmo */ && !(PDR.egz && PDR.egz.r1) /* w Egzaminie dwie różdżki zaczynają puste i zapełnia je tylko gracz */) for (const g of Kosci.otwarteM()) if (g[0] === 'r') Kosci.nowaRozdzka(+g[1]);
    v = { faza: K.kub.length ? 'kubek' : 'polka', ko: K.kub.map((d, i) => ({ d, i, stan: 'kubek', t: 0, x: 0, y: 0, u: 0 })), prz: Kosci.rzuty(), kow: max(0, Kosci.laczyRozne() - (K.uz || 0)), pol: K.pol.map(x => ({ x, px: 220, py: 760, sk: 0 })), ukr: {}, sel: null, cg: null, dot: 0, zl: G_.map((_, i) => poziom(i)), sk: Array(7).fill(0), a: { polka: 0, wej: 0 }, kub: { x: KUB0[0], y: KUB0[1], kat: 0, sq: 0, vs: 0, stan: 'stoi', t: 0, w: [...K.kub.keys()], al: K.kub.length ? 1 : 0 },
      iskry: [], kregi: [], loty: [], lacz: [], nap: [], za: [], pl: DROGI.map(() => ({ r: null, a: 0, b: 0 })), ok: [0, 1, 2].map(() => ({ r: [null, null], f: [0, 0], c: 0, R: null })), byl: PDR.r.join(), combo: combaT(), sr: { u: Srodek.uklad(), t: 9 }, nowe: null, trzes: 0, gid: '', gt: 0 };
    if (nowe_g && nowe_g[0] === 'm' && !Kosci.co(nowe_g)) { v.nowe = { i: nr(nowe_g), t: 0, p: 0 }; K.nm = nowe_g; } nowe_g = null; ustaw(1); Przej.wejdz($('stolik'), S.ogn); T = 0; stare = null; bylo = 0; dzw('karta'); grz = null; laz('eg_przerzut'); $('sk_lapa').hidden = true; { const q = wMiejscu('stol'), e = $('sk_rzecz'); e.hidden = !q; $('stolik').classList.toggle('zrz', !!q); v.rz = 0; if (q) { e.firstElementChild.src = adr(`g/t_${q}.webp`); e.setAttribute('aria-label', nazwaRz(q)); } } rozmiar_(); teksty(); Logi.stol(1, K.pol); v.nr = (otworz.nr = (otworz.nr || 0) + 1); requestAnimationFrame(t => v && klatka(t, v.nr));
  }
  function zejdz() { // różdżki błyskają, świeca gaśnie, a mag idzie dalej
    if (v.zamW) store.set('fig_zamr', '1'); // łapa pokazała już całą zamianę
    const b = v.byl.split(','), st0 = S; if (v.srW) K.nau.srod = 1; K.pol = v.pol.map(o => o.x); Logi.stol(0, K.pol); K.n++; K.uz = 0; v = null; Przej.wyjdz($('stolik'), S.ogn); tryb = 'gra'; dzw('stuk', 1.2); odkryj(); swieza = null;
    rozdzki().forEach((q, i) => { if (q && b[i] !== q) setTimeout(() => { if (S === st0) iskry(i); }, 420 + 170 * i); }); /* błyskają dopiero, gdy krąg się zamknie */ S.duszki = []; S.mag.co = {}; S.kom = {}; S.trwa = []; S.wabik = null; for (const w of S.wrogowie) w.mor = 0;
    postawKukle(); if (PDR.okno || !PDR.ulO.includes(idOgniska())) { if (!PDR.okno) PDR.ulO.push(idOgniska()); /* w testach stół też gaśnie, ale można do niego wrócić */ if (S.ogn && S.ogn.gas === null) { S.ogn.gas = S.t + .8; /* już użyty: nowych żywiołów za darmo nie da */ } } zapisz();
  }
  function schowaj() { if (!v) return; K.pol = v.pol.map(o => o.x); v = null; $('stolik').hidden = true; } // wyjście do menu prosto ze stołu: po powrocie stół czeka taki, jaki był
  const poz_ = (s, f) => v.za.push({ t: 0, d: s, f }); // drobne odliczanie na wspólnym zegarze

  /* ---------- rzut ---------- */
  const bokK = () => { const n = (v.ko.length ? v.ko : v.stare || []).length; return n < 4 ? 66 : n < 5 ? 58 : n < 7 ? 48 : 46; }, ruch_ = () => v.ko.some(o => o.stan !== 'lezy');
  function miejsceK(i) { // gdzie na desce zatrzymuje się kość
    const n = v.ko.length, g = n < 5 ? n : Math.ceil(n / 2), d = i >= g, w = d ? n - g : g, m = d ? i - g : i; return [226 + (m - (w - 1) / 2) * min(108, 336 / w), n < 5 ? 488 + (m % 2 ? -14 : 10) : d ? 556 : 456]; // pod każdą kością mieszczą się jeszcze jej ścianki, a niżej napis
  }
  function rzuc() { if (v.faza !== 'kubek' || v.kub.stan !== 'stoi') return; K.nau.rzut = 1; v.faza = 'leca'; Object.assign(v.kub, { stan: 'trzesie', t: 0 }); teksty(); }
  function przerzuc() { // wybrane kości wskakują do kubka i lecą jeszcze raz
    const l = v.ko.filter(o => o.wyb); if (v.faza !== 'wybor' || !l.length || !v.prz) return; v.prz--; Logi.licz('przerz', l.length); v.faza = 'leca'; Object.assign(v.kub, { stan: 'zbiera', t: 0, x: -70, y: KUBL[1], al: 1, w: [] }); l.forEach((o, n) => Object.assign(o, { bylo: o.d.f[o.d.g], stan: 'skok', t: -.22 - n * .09, x0: o.x, y0: o.y, os: los(0, 7), wyb: 0 })); dzw('kulka'); teksty();
  }
  function wysyp() { // wynik losuje się tutaj, a kość dotacza się do wylosowanej ścianki
    const q = v.kub; q.stan = 'syp'; q.t = 0; q.kon = .3 + .07 * q.w.length; /* kubek czeka, aż wyleci ostatnia kość */ const s = bokK(), wolno_ = (x, y) => x > 40 && x < 402 && y > 410 && y < 640; q.w.forEach((i, n) => { const o = v.ko[i]; o.d.g = o.bylo && rz('inny') > 0 ? Kosci.sciankaPo(o.d, o.bylo, rnd) : floor(rnd() * 6); o.bylo = null; Object.assign(o, { stan: 'rzut', t: -.16 - n * .07, st: 0, r: Kostka.plan([KUBL[0] + 74, KUBL[1] - 26], miejsceK(i), s, wolno_) }); }); q.w = []; v.trzes = 4; dzw('stuk', 1.4);
  }
  function padlo(o) { const [x, y] = miejsceK(o.i), r = o.d.f[o.d.g]; Object.assign(o, { stan: 'lezy', x, y, t: 0 }); blysk_(x, y, W[r].kol, .9); dzw(r === 'natura' ? 'pnacza' : r); if (ruch_()) return; if (v.prz > 0) { v.faza = 'wybor'; teksty(); } else poz_(.6, otwieraj); }
  function otwieraj() { // żywioły są już gracza, zanim animacja się skończy, więc odświeżenie strony niczego nie gubi
    if (!v || v.faza === 'otwiera' || ruch_()) return; v.faza = 'otwiera'; v.ko.forEach((o, n) => { const x = [o.d.f[o.d.g], o.d.z ? 1 : 0]; Object.assign(o, { stan: 'otwiera', t: -n * .2, wyb: 0, zy: x, st: 0 }); }); const nowe = v.ko.map(o => o.zy); K.pol = [...v.pol.map(q => q.x), ...nowe]; K.kub = []; zapisz(); Logi.licz('padlo', nowe.map(x => x[0] + (x[1] + 1))); teksty();
  }
  function poOtwarciu() { // półka wjeżdża pod żywioły, a one po kolei na nią wskakują
    v.faza = 'polka'; v.odP = T; v.stare = v.ko; v.ko.forEach((o, n) => { const e = { x: o.zy, px: o.x, py: o.y - 74, sk: 0, ukr: 1 }; v.pol.push(e); }); ustaw(); const l = v.pol.slice(-v.ko.length); l.forEach((e, n) => lec(e.x, [v.ko[n].x, v.ko[n].y - 74], () => [e.tx, e.ty], .42 + n * .13, .4, 66, 60, () => { e.ukr = 0; [e.px, e.py] = [e.tx, e.ty]; e.pop = T; blysk_(e.tx, e.ty, W[e.x[0]].kol, .7); dzw('stuk', .8 + n * .08); })); v.ko = []; dzw('karta'); teksty();
  }
  const lec = (x, A, B, op, d, D0, D1, f) => v.loty.push({ x, A, B, t: -op, d, D0, D1, f, luk: los(-1, 1) * 26 });

  /* ---------- półka i gniazda ---------- */
  function ustaw(od_razu) { // gdzie na półce stoi każdy żywioł: rząd to siła, a takie same stoją obok siebie
    for (let l = 0; l < 3; l++) { const q = v.pol.filter(o => o.x[1] === l).sort((a, b) => RR.indexOf(a.x[0]) - RR.indexOf(b.x[0])), n = q.length, G = new Set(q.map(o => o.x[0])).size, w = n - G; let sp = n > 5 ? 290 / (n - 1) : 62, ta = sp, X = 77; if (sp < 46 && w) { sp = G > 1 ? min(52, (290 - 6 * w) / (G - 1)) : 0; ta = min(max(sp, G > 1 ? 0 : 62), (290 - sp * (G - 1)) / w); } /* na pełnej półce takie same leżą w stosikach, a każdy rodzaj widać */ q.forEach((o, i) => { if (i) X += q[i - 1].x[0] === o.x[0] ? ta : sp; o.tx = X; o.ty = RZAD[l]; o.para = l < 2 && [q[i - 1], q[i + 1]].some(e => e && e.x[0] === o.x[0]); if (od_razu) { o.px = o.tx; o.py = o.ty; } }); }
  }
  const coS = s => s.o ? s.o.x : s.g ? Kosci.co(s.g) : null, gdzieS = s => s.o ? [s.o.px, s.o.py] : gdzie(s.g); // s: { o: żywioł z półki } albo { g: gniazdo } albo { polka: 1 }
  function akcja(s, d) { // co się stanie, gdy s spadnie na d
    if (!s || !d || s.o && s.o === d.o || s.g && s.g === d.g) return null; const a = coS(s), b = coS(d); if (!a) return null;
    if (Kosci.laczySie(a, b)) return 'lacz'; if (s.o && d.o) return v.kow > 0 && a[1] === b[1] && a[1] < Kosci.NAJ_S ? 'kow' : null;
    if (d.g) return b ? 'zamien' : 'wloz'; return s.g ? 'odloz' : null; // z różdżki też wolno zdjąć żywioł; od stołu nie da się odejść dopiero wtedy, gdy puste są wszystkie różdżki (goly)
  }
  const goly = () => !Kosci.otwarteM().some(g => g[0] === 'r' && Kosci.co(g)); // żadna różdżka nie ma żywiołu
  const zdejm = o => { const n = v.pol.indexOf(o); if (n >= 0) v.pol.splice(n, 1); }, naPolke = (x, P) => { const o = { x, px: P[0], py: P[1], sk: 0 }; v.pol.push(o); return o; };
  function wykonaj(s, d, P = gdzieS(s)) { // P: skąd rusza, gdy był w palcach
    const co = akcja(s, d); if (!co) return 0; Logi.licz(co); for (const h of [s.g, d.g]) if (h && v.ukr[h]) { v.lacz = v.lacz.filter(q => q.g !== h); delete v.ukr[h]; } const a = coS(s), b = coS(d), B = d.polka ? null : gdzieS(d);
    if (co === 'zamien' && [s.g, d.g].some(g => g && g[0] === 'r')) { v.zam = 1; store.set('fig_zamr', '1'); } // gracz już wie, że żywioł w różdżce można wymienić
    if (co === 'lacz' || co === 'kow') { // powstaje jeden mocniejszy, w gnieździe, jeśli choć jeden z nich był w gnieździe
      if (co === 'kow') { v.kow--; K.uz = (K.uz || 0) + 1; } /* w zapisie, żeby odświeżenie strony nie oddawało kowadełka */ else K.nau.lacz = 1; const x = [b[0], b[1] + 1]; for (const q of [s, d]) if (q.o) zdejm(q.o); else Kosci.wstaw(q.g, null); const g = s.g && (s.g[0] === 'r' && (d.g || '')[0] !== 'r' || !d.g) ? s.g : d.g || null, C = g && g === s.g ? gdzie(g) : B; let o = null; if (g) { Kosci.wstaw(g, x); v.ukr[g] = 1; } else { o = naPolke(x, B); o.ukr = 1; } // łączenie nie zostawia pustego miejsca: mocniejszy żywioł wraca do różdżki albo do runy
      v.lacz.push({ a, b, x, A: [...P], B: [...C], t: 0, st: 0, g, o, D: g ? DZ(g) : 60 }); dzw('kulka'); if (co === 'lacz' && rz('dorzut') > 0) dorzut(a[0], C); }
    else if (co === 'wloz' || co === 'zamien') { const g = d.g || s.g, z = d.g ? s : d; // g: gniazdo, z: to drugie miejsce
      if (z.g) { Kosci.wstaw(d.g, a); Kosci.wstaw(s.g, b); wGniezdzie(d.g, P); if (b) { v.ukr[s.g] = 1; lec(b, B, () => gdzie(s.g), 0, .3, DZ(d.g), DZ(s.g), () => { delete v.ukr[s.g]; blysk_(...gdzie(s.g), W[b[0]].kol, .7); }); } }
      else { const bylo_ = Kosci.co(g), nowy = z.o.x, Q = d.g ? P : [z.o.px, z.o.py]; zdejm(z.o); Kosci.wstaw(g, nowy); if (d.g) wGniezdzie(g, Q); else { v.ukr[g] = 1; lec(nowy, Q, () => gdzie(g), 0, .3, 60, DZ(g), () => { delete v.ukr[g]; wGniezdzie(g, Q); }); } if (bylo_) naPolke(bylo_, d.g ? gdzie(g) : P); } K.nau.wloz = 1; }
    else { Kosci.wstaw(s.g, null); naPolke(a, P); dzw('kulka'); } poZmianie(); return 1;
  }
  function dorzut(r, C) { // Złote kowadło: w chwili błysku z połączonych żywiołów wyskakuje jeszcze jeden i leci na półkę; w zapisie jest od razu
    const x = Kosci.dorzuc(r); if (!x) return; const o = { x, px: C[0], py: C[1], sk: 0, ukr: 1 }; v.pol.push(o); lec(x, [...C], () => [o.tx, o.ty], .56, .62, 84, 60, () => { o.ukr = 0; o.px = o.tx; o.py = o.ty; o.pop = T; blysk_(o.tx, o.ty, W[x[0]].kol, .9); dzw('stuk', 1.1); }); Object.assign(v.loty[v.loty.length - 1], { uk: 1, sk: 70 });
    poz_(.56, () => { blysk_(C[0], C[1], W[x[0]].kol, .8); dzw('kulka', 1.2); const e = $('sk_rzecz'); if (!e.hidden && e.animate) e.animate([{ transform: 'none' }, { transform: 'translateY(-9px) scale(1.18)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); });
  }
  function wGniezdzie(g, P) { const r = Kosci.co(g)[0], [x, y] = gdzie(g); v.wpadl = { g, t: 0, x0: P[0] - x, y0: P[1] - y }; blysk_(x, y, W[r].kol, 1); dzw(r === 'natura' ? 'pnacza' : r); }
  const combaT = () => [0, 1, 2].map(i => i < PDR.roz && reR(i) ? reR(i).id : '');
  function poZmianie() { K.pol = v.pol.map(o => o.x); ustaw(); v.sel = null; v.pew = 0; odkryj(1); zapisz(); teksty(); }
  function noweCombo() { // nazwa comba wyskakuje przy różdżce, gdy żywioły są już na miejscu
    const n = combaT(); let ile = 0; if (n.join() === v.combo.join() || v.loty.length || v.lacz.length) return; n.forEach((id, i) => { if (id && id !== v.combo[i]) { K.nau.combo = 1; const R = reR(i), [x, y] = PZ[i]; const s = tl(R.nazwa); k.font = NAPIS; const w = k.measureText(s).width / 2 + 14, X = min(440 - w, max(w, x)), Y = y + 68; const pokaz = () => { v.nap = v.nap.filter(q => q.i !== i); v.nap.push({ i, t: 0, s, x: X, y: Y, kol: KOL_COMBO[R.nazwa] || '#ffd36a' }); blysk_(x, y, KOL_COMBO[R.nazwa] || '#ffd36a', 1.6); dzw('dar'); }; if (ile++) poz_(.55 * (ile - 1), pokaz); else pokaz(); /* kilka naraz: jedno po drugim */ } }); v.combo = n;
  }
  function przestaw(f) { // f zmienia układ, a żywioły przelatują ze starych miejsc na nowe
    v.cg = null; if (v.loty.length) { v.loty = []; v.ukr = {}; for (const o of v.pol) if (o.ukr) { o.ukr = 0; o.px = o.tx; o.py = o.ty; } } // to, co było w palcach albo w locie, jest już na miejscu
    const M = Kosci.otwarteM(), st = [...M.map(g => ({ x: Kosci.co(g), P: gdzie(g), g })), ...v.pol.map(o => ({ x: o.x, P: [o.px, o.py], o }))].filter(q => q.x); K.pol = v.pol.map(o => o.x); if (!f()) return 0; const wol = new Set(st), wez = (x, w) => { const q = [...wol].find(q => taki(q.x, x) && w(q)); if (q) wol.delete(q); return q; };
    const stoi = new Set(), pol = []; for (const g of M) { const x = Kosci.co(g); if (x && wez(x, q => q.g === g)) stoi.add(g); } const res = K.pol.map(x => [x, wez(x, q => q.o)]); let n = 0;
    for (const g of M) { const x = Kosci.co(g); if (!x || stoi.has(g)) continue; const q = wez(x, () => 1); v.ukr[g] = 1; lec(x, q ? q.P : SR, () => gdzie(g), n++ * .06, .36, 60, DZ(g), () => { delete v.ukr[g]; blysk_(...gdzie(g), W[x[0]].kol, .8); dzw('stuk', .9); }); }
    for (const [x, q] of res) { if (q) { pol.push(q.o); q.o.x = x; continue; } const z = wez(x, () => 1), o = { x, px: 220, py: 500, sk: 0, ukr: 1 }; pol.push(o); lec(x, z ? z.P : SR, () => [o.tx, o.ty], n++ * .06, .36, 100, 60, () => { o.ukr = 0; o.px = o.tx; o.py = o.ty; }); } v.pol = pol; dzw(n ? 'karta' : 'stuk'); poZmianie(); return n;
  }
  function uloz(id) { if (!v || v.faza !== 'polka') return; const byl = v.combo; v.combo = ['', '', '']; if (przestaw(() => Kosci.uloz(id)) === 0) v.combo = byl.map((q, i) => combaT()[i] === id ? '' : q); K.nau.combo = 1; } // z księgi: combo układa się samo z tego, co gracz ma
  const zajete = () => v.loty.length > 0 || v.lacz.length > 0;

  /* ---------- nauka: tylko w Podróży, każda rzecz raz ---------- */
  function para() { const l = [...v.pol.filter(o => !o.ukr).map(o => ({ o })), ...Kosci.otwarteM().map(g => ({ g }))]; for (const s of l) for (const d of l) if (akcja(s, d) === 'lacz' && !(s.g && d.g && s.g[0] === 'r' && d.g[0] === 'r')) return s.g && d.o ? [d, s] : [s, d]; return null; }
  const ZAM = 'Zmień czar w różdżce';
  function zamianaR() { // raz w życiu: różdżka nie ma swojego żywiołu na stałe; nie psuje przy tym comba i nie namawia na słabszy
    if (v.zam ??= store.get('fig_zamr') ? 1 : 0) return null; for (const g of Kosci.otwarteM()) { const x = g[0] === 'r' && !reR(+g[1]) && Kosci.co(g), o = x && v.pol.filter(o => !o.ukr && o.x[0] !== x[0] && o.x[1] >= x[1]).pop(); if (o) return [o, g]; } return null;
  }
  const uczyComba = () => !!(uczy() && PDR.ob > 1 && !K.nau.combo && (K.nau.ks || 0) < 3 && !znaneR().length); // gracz nie ułożył jeszcze żadnego comba: łapa prowadzi do księgi, a w niej do „Ułóż” (tablica.js), najwyżej trzy razy
  function lekcja() { // co teraz pokazać: [zdanie, skąd, dokąd]
    if (!v || !uczy() && !v.pew && !v.goly) return null; const f = v.faza, N = K.nau; if (f === 'kubek') return N.rzut ? null : ['Co wypadnie, jest twoje', GUZ]; if (f !== 'polka' || zajete()) return null; const pu = Kosci.otwarteM().find(g => !Kosci.co(g)), wl = v.pol[v.pol.length - 1];
    if (v.goly && goly()) { const g = Kosci.otwarteM().find(g => Kosci.co(g)); return ['Włóż żywioł do różdżki', wl ? [wl.px, wl.py] : g ? gdzie(g) : null, gdzie('r0')]; } if (v.pew && pu && wl) return ['Zostało puste miejsce', [wl.px, wl.py], gdzie(pu)]; if (!uczy()) return null; if (!N.wloz && pu && wl) return ['Przeciągnij żywioł w puste miejsce', [wl.px, wl.py], gdzie(pu)]; if (!N.srod && Kosci.otw('s0')) { if (Srodek.uklad()) return ['Środek to czar! Rzucisz go w walce.', SR]; if (wl) return ['Środek to czar! Włóż tu żywioł.', [wl.px, wl.py], SR]; } const p = !N.lacz && para(); if (p) return ['Połącz dwa takie same w jeden mocniejszy', gdzieS(p[0]), gdzieS(p[1])]; if (uczyComba() && !v.combo.some(Boolean) && Kosci.mozliwe().length) return ['', KSIEGA]; const zr = !pu && zamianaR(); if (zr) return [ZAM, [zr[0].px, zr[0].py], gdzie(zr[1])]; return null;
  }
  function lapa(dt) { // łapa szopa powtarza gest, dopóki gracz go nie zrobi; dotknięcie stołu od razu ją chowa
    const e = $('sk_lapa'), L = v.cg || v.sel || T - v.dot < 1.2 ? null : lekcja(), id = L ? L.map(p => Array.isArray(p) ? p.map(Math.round) : p).join() : ''; if (id !== v.gid) { v.gid = id; v.gt = 0; teksty(); } if (!L) { if (!e.hidden) e.hidden = true; return; } v.gt += dt; if (v.gt > 1.8 && L[0] === ZAM) v.zamW = 1;
    const [, A, B] = L, C = B ? 2.5 : 1.7, t = v.gt % C, kon = B ? 1.75 : 1.05, al = o1(t / .2) * o1((kon - t) / .25), wc = o1((t - .22) / .14) * o1((kon - .22 - t) / .14), u = B ? wsp(o1((t - .42) / .85)) : 0, od_ = 16 * (1 - wc), x = A[0] + (B ? (B[0] - A[0]) * u : 0) + od_ * .7, y = A[1] + (B ? (B[1] - A[1]) * u : 0) + od_;
    e.hidden = false; e.style.opacity = al; e.style.transform = `translate(${x - LAPA[0]}px,${y - LAPA[1]}px) scale(${1.1 - .1 * wc})`;
  }

  /* ---------- napisy: zwykłe elementy strony, żeby działało tłumaczenie ---------- */
  function teksty() {
    if (!v) return; const f = v.faza, h = $('sk_hi'), g = $('sk_dalej'), wyb = v.ko.some(o => o.wyb), L = v.cg ? null : lekcja(); let t = '';
    if (f === 'kubek') { t = L ? L[0] : ''; g.textContent = v.ko.length > 1 ? 'Rzuć kośćmi' : 'Rzuć kością'; } if (f === 'wybor') { t = wyb ? v.prz < 2 ? 'Ostatni rzut!' : '' : `Jeszcze ${v.prz} ${v.prz < 2 ? 'rzut' : v.prz < 5 ? 'rzuty' : 'rzutów'}: stuknij ${v.ko.length > 1 ? 'kości' : 'kość'}`; g.textContent = wyb ? 'Rzuć jeszcze raz' : v.ko.length > 1 ? 'Biorę te' : 'Biorę'; } if (f === 'polka') g.textContent = v.pew ? 'Na pewno?' : 'W drogę';
    g.hidden = /leca|otwiera/.test(f); g.classList.toggle('ciemny', f === 'wybor' && !wyb && 0); if (h.st !== t) h.textContent = h.st = t; h.hidden = !t || !!v.pod; $('sk_pod').hidden = !/kubek|wybor/.test(f) || !v.pol.length; if ($('sk_pod').hidden && v.pod) podglad(0);
    const o = $('sk_op'), s = $('sk_sr'), op = v.rz && wMiejscu('stol') && !/leca|otwiera/.test(f) ? opisRz(wMiejscu('stol')) : f !== 'polka' ? '' : v.sel ? opis(v.sel) : L && L[0] ? `<p>${L[0]}</p>` : ''; if (!v.sel && L && L[1] === SR) v.srW = 1; if (o.st !== op) { o.innerHTML = o.st = op; o.className = o.children.length > 1 ? '' : 'nk'; } o.hidden = !op; s.hidden = f !== 'polka'; $('sk_comba').hidden = PDR.ob < 2 || !!(PDR.egz && egz('bezcomb'));
    const kw = f === 'polka' && Kosci.laczyRozne() > 0, e = $('sk_ile'); e.hidden = !kw; if (kw) e.textContent = v.kow; $('sk_rzecz').classList.toggle('zuzyte', kw && !v.kow); // kowadło: ile jeszcze razy połączy dwa różne
  }
  const opisRz = k => `<b>${nazwaRz(k)}</b><div><p>${OPR[k]}</p></div>`; // stuknięta rzecz na stół mówi, co robi; następne stuknięcie gdziekolwiek ją chowa
  function opis(s) { // co daje dotknięty żywioł
    const w = (o, t) => `<span><img src="${adr(`g/${o}.webp`)}" alt=""><span>${t}</span></span>`, dwa = (n, t, kol) => `<b${kol ? ` style="color:${kol}"` : ''}>${n}</b><div>${t}</div>`, obok_ = l => l.length ? `<div>${l.map(([q, t]) => w('ru_' + q, t)).join('')}</div>` : ''; // po lewej nazwa, po prawej co robi, a pod spodem co dokładają runy
    if (s.g === 's0') { const u = Srodek.uklad(); return u ? dwa(Srodek.nazwa(u), `<p>${Srodek.co(u)}</p>`) : '<p>Włóż tu żywioł. Rzucisz go w walce.</p>'; }
    const x = coS(s); if (!x) return '<p>Puste miejsce na żywioł</p>'; const [r, l] = x; if (s.o) return dwa(W[r].nazwa, w(`gl_${r}${l + 1}`, Ile.roz(r, l)) + (PDR.ob ? w('ru_' + r, Ile.runa(r, l)) : '')); if (s.g[0] === 'm') return dwa(W[r].nazwa, `<p>${Ile.runa(r, l)}</p>`);
    const i = +s.g[1], R = reR(i); if (R) return dwa(R.nazwa, `<p>${l ? R.opisU : R.opis}</p>`, KOL_COMBO[R.nazwa]); return dwa(W[r].nazwa, `<p>${Ile.roz(r, l, i)}</p>${obok_(Ile.obok(i))}`);
  }

  /* ---------- rynny: płyn z każdej runy spływa do obu różdżek, na które ona działa ---------- */
  const DROGI = [[0, 0], [1, 0], [0, 1], [2, 1], [1, 2], [2, 2]].map(([w, j]) => { // łuk na zewnątrz kręgu, od runy do różdżki
    const A = PZ[3 + j], B = PZ[w], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = Math.hypot(B[0] - A[0], B[1] - A[1]), s = Math.sign((A[1] - B[1]) * (M[0] - 220) + (B[0] - A[0]) * (M[1] - 204)) || 1, q = s * (j > 1 ? .42 : .5), C = [M[0] + (A[1] - B[1]) * q, M[1] + (B[0] - A[0]) * q], P = []; let px = A[0], py = A[1], L = 0;
    for (let i = 1; i <= 400; i++) { const t = i / 400, u = 1 - t, x = u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], y = u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]; L += Math.hypot(x - px, y - py); if (L >= P.length * 1.6) { if (Math.hypot(x - A[0], y - A[1]) > SM * .38 && Math.hypot(x - B[0], y - B[1]) > 40) P.push([x, y, Math.atan2(y - py, x - px)]); else L = P.length * 1.6; } px = x; py = y; } const z = P[P.length - 1]; return { w, j, P, kat: Math.atan2(z[1] - B[1], z[0] - B[0]) }; });
  const plyny = {}; let rynny = null, stare = null, zmR = 0; // stare: rynny sprzed ulepszenia, z których nowe się wyłaniają; zmR: kiedy się zmieniły
  const plyn = r => barwa('sk_plyn', W[r].kol);
  function barwa(n, kol) { // malowany szary nurt zabarwiony na kolor żywiołu albo comba
    const r = n + kol; if (plyny[r]) return plyny[r]; const i = laz(n); if (!i) return null; const e = document.createElement('canvas'); e.width = i.width; e.height = i.height; const g = e.getContext('2d'); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, e.width, e.height), d = D.data; g.fillStyle = kol; g.fillRect(0, 0, 1, 1); const c0 = g.getImageData(0, 0, 1, 1).data, sr = (c0[0] + c0[1] + c0[2]) / 3, c_ = [0, 1, 2].map(q => max(0, min(255, sr + (c0[q] - sr) * 1.35 + 6)));
    for (let n = 0; n < d.length; n += 4) { const l = d[n] / 255; for (let q = 0; q < 3; q++) d[n + q] = l < .66 ? c_[q] * (.3 + 1.06 * l) : c_[q] + (255 - c_[q]) * (l - .66) * 1.9; } g.putImageData(D, 0, 0); return plyny[r] = e;
  }
  const wzdluz = (g, im_, P, n0, n1, sz, prz, sk) => { const w = im_.width, h = im_.height, kr = 1.6 * h / sz * sk, kon = min(P.length, n1); for (let n = max(0, n0), m = 1; n < kon; n += m) { const [x, y, a] = P[n], sx = (((n * kr - prz) % (w - kr - 2)) + w - kr - 2) % (w - kr - 2); m = g === k && n + 1 < kon && sx + 2 * kr + 2 < w ? 2 : 1; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(im_, sx, 0, kr * m + 1, h, -1.1, -sz / 2, 1.6 * m + .9, sz); g.restore(); } }; // płyn: jeden kawałek na dwa punkty drogi, bo przy trzech runach było ich 700 w każdej klatce; rynna maluje się raz, więc drobniej
  const swiatlo_ = (x, y, r, kol, a) => { const q = k.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#fffbe8'); q.addColorStop(.3, kol + 'c0'); q.addColorStop(1, kol + '00'); k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha = .75 * a; k.fillStyle = q; k.fillRect(x - r, y - r, 2 * r, 2 * r); k.restore(); }; // światło biegnące rynną
  function drogi() {
    /* Rynna od mocniejszej runy jest z tego samego metalu co jej oprawa (autor, 2027-01-01: „niech rura, która idzie od niej do różdżki, też będzie ulepszona”): siła II mosiądz, III złoto z bursztynami; płyn jest szerszy i szybszy, a do różdżki biegnie nim światło. */
    const g_ = v.cg, sila = [0, 1, 2].map(j => v.ukr['m' + j] || g_ && g_.s.g === 'm' + j ? 0 : min(2, poziom(3 + j))), ob = ['sk_rynna', 'sk_rynna2', 'sk_rynna3'].map(laz), i = ob[0];
    const id = PDR.roz + '_' + PDR.ob + '_' + k.dp, zn = id + '_' + sila.map(s => ob[s] ? s : 0).join(''); if (!i) return; const jest = q => otw(q.w) && otw(3 + q.j);
    if (!rynny || rynny.zn !== zn) { const byly = rynny && rynny.id === id ? rynny : null; rynny = stare && byly ? stare : document.createElement('canvas'); stare = byly; zmR = T; rynny.id = id; rynny.zn = zn; rynny.width = 440 * k.dp; rynny.height = 400 * k.dp; const g = rynny.getContext('2d'); g.scale(k.dp, k.dp); for (const q of DROGI) if (jest(q)) { g.strokeStyle = '#02060a66'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); q.P.forEach(([x, y], n) => n ? g.lineTo(x + 2, y + 4) : g.moveTo(x + 2, y + 4)); g.stroke(); const s = sila[q.j]; wzdluz(g, ob[s] || i, q.P, 0, 1e9, 27 + 2.5 * s, 0, 1); } }
    const ws = stare ? min(1, (T - zmR) / .4) : 1; if (ws < 1) k.drawImage(stare, 0, 0, 440, 400); k.save(); k.globalAlpha *= ws; k.drawImage(rynny, 0, 0, 440, 400); k.restore();
    DROGI.forEach((q, n) => { const e = v.pl[n]; if (!jest(q) || !e.r || e.a <= e.b) return; const im_ = plyn(e.r); if (!im_) return; const L = q.P.length, zl = sila[q.j]; wzdluz(k, im_, q.P, floor(e.b * L), Math.ceil(e.a * L), 15 + 1.6 * zl + .8 * sin(T * 2.6 + n), T * [62, 105, 140][zl], .62); if (zl && e.a === 1 && !e.b) for (let u = 0; u < zl; u++) { const f = (T * .62 + u / zl + n * .13) % 1, p = q.P[floor(f * (L - 1))]; swiatlo_(p[0], p[1], 17 + 3 * zl, W[e.r].kol, sin(f * PI)); } if (e.a < 1) { const p = q.P[min(L - 1, floor(e.a * L))]; k.fillStyle = W[e.r].kol; k.beginPath(); k.arc(p[0], p[1], 7.5, 0, 7); k.fill(); }
      if (e.a === 1 && random() < [.025, .07, .12][zl]) { const p = q.P[floor(random() * L)]; v.iskry.push({ x: p[0], y: p[1], vx: los(-8, 8), vy: los(-26, -10), t: 0, d: los(.4, .8), r: los(1.4, 2.8), kol: W[e.r].kol }); } });
  }
  function drogiRuch(dt) { // nowy żywioł napełnia rynnę od strony runy, a po jego podniesieniu płyn spływa do końca
    DROGI.forEach((q, n) => { const e = v.pl[n], g = 'm' + q.j, c_ = v.ukr[g] || v.cg && v.cg.leci && v.cg.s.g === g ? null : PDR.m[q.j]; if (c_ && c_ === e.r && !e.b) e.a = min(1, e.a + dt * 2.2); else if (e.r && e.b < e.a) { e.b = min(e.a, e.b + dt * 4); if (e.a < 1) e.a = min(1, e.a + dt * 2.2); } else { e.r = c_; e.a = e.b = 0; } });
    v.ok.forEach((o, i) => { if (!otw(i)) return; sasiedzi(i).forEach((j, h) => { const e = v.pl[DROGI.findIndex(q => q.w === i && q.j === j)], r = e.r && e.a === 1 && !e.b ? e.r : null; if (r && r === o.r[h]) o.f[h] = min(1, o.f[h] + dt * 1.9); else if (o.f[h] > 0) o.f[h] = max(0, o.f[h] - dt * 3.6); else o.r[h] = r; });
      const R = o.f[0] === 1 && o.f[1] === 1 && PDR.r[i] && !v.ukr['r' + i] ? reR(i) : null; if (R && R === o.R) o.c = min(1, o.c + dt * 1.7); else if (o.c > 0) o.c = max(0, o.c - dt * 4); else { o.R = R; if (R) { const [x, y] = PZ[i], q = KOL_COMBO[R.nazwa]; for (let n = 0; n < 16; n++) { const a = n / 16 * 2 * PI, s = los(50, 130); v.iskry.push({ x: x + cos(a) * 20, y: y + sin(a) * 20, vx: cos(a) * s, vy: sin(a) * s, t: 0, d: los(.3, .6), r: los(1.6, 3.4), kol: q }); } } } });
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
  function pyl(x, y, n) { for (let i = 0; i < n; i++) { const a = random() * 7, q = los(20, 80); v.iskry.push({ x: x + cos(a) * 16, y: y + 18 + sin(a) * 10, vx: cos(a) * q, vy: sin(a) * q * .6, t: 0, d: los(.25, .5), r: los(3, 7), kol: '#c08a5a', pyl: 1 }); } }
  function blysk_(x, y, kol, s) { v.kregi.push({ x, y, t: 0, d: .42, kol, R: 62 * s, bl: 1 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + random() * .4, q = los(70, 210) * s; v.iskry.push({ x: x + cos(a) * 24, y: y + sin(a) * 24, vx: cos(a) * q, vy: sin(a) * q, t: 0, d: los(.25, .5), r: los(1.8, 3.6), kol: i % 3 ? kol : '#fff3cf' }); } }

  const swiatlo = (x, y, r, al) => { const q = k.createRadialGradient(x, y, r * .2, x, y, r); q.addColorStop(0, '#ffdf9a'); q.addColorStop(.55, '#ffc46a66'); q.addColorStop(1, '#ffb04a00'); k.save(); k.globalAlpha *= al; k.fillStyle = q; k.fillRect(x - r, y - r, 2 * r, 2 * r); k.restore(); }; // miękkie światło świecy zamiast obrysu
  const razy = Kostka.razy, przewrot = Kostka.przewrot, Rz = Kostka.Rz, DS = g => g[0] === 'r' ? 104 : SM; // DS: średnica oprawy gniazda
  const WK = [[[0, -46]], [[-18, -44], [18, -46]], [[0, -64], [-19, -42], [19, -42]], [[-17, -64], [18, -62], [-20, -41], [19, -40]], [[-28, -58], [0, -67], [28, -58], [-16, -40], [17, -39]]]; // jak kości wystają z kubka
  function kubekRuch(dt) { // kubek jest na sprężynie: podskakuje, gdy wpadnie do niego kość, trzęsie się, sypie i wyjeżdża za lewy brzeg ekranu; kat: przechył w prawo
    const q = v.kub, p = q.t, st = q.stan; q.t += dt; let [x, y] = st === 'stoi' ? KUB0 : KUBL, kat = 0, sz = 11; const t = q.t; // st: nowy stan rusza dopiero od następnej klatki, bo t liczy jeszcze poprzedni
    if (st === 'stoi' && t % 2.6 > 2.1) kat = .1 * sin(t * 34);
    if (st === 'zbiera' && v.ko.every(o => o.stan !== 'skok') && t > .5) { q.stan = 'trzesie'; q.t = 0; }
    if (st === 'trzesie') { const u = min(1, t / .16), f = t * 27; kat = .34 * sin(f) * u; x += 20 * sin(f - .5) * u; y += (-30 + 9 * cos(f * 2)) * u; sz = 26; if (floor(t * 13) !== floor(p * 13)) dzw('kostka', .7 + random() * .3); if (t > .85) wysyp(); }
    if (st === 'syp') { if (t < .13) { kat = -.6; x -= 26; sz = 22; } else { kat = .5; x += 14; y -= 12; sz = 34; if (t > q.kon) Object.assign(q, { stan: 'precz', t: 0, x0: q.x, y0: q.y }); } }
    if (st === 'precz') { const u = min(1, t / .7), e = u * u * (1.7 * u - .7); q.x = x = q.x0 - 230 * e; q.y = y = q.y0 - 16 * sin(u * PI) + 14 * u; kat = -.12; sz = 7; if (u === 1) { q.stan = 'nie'; q.al = 0; } } // najpierw lekko w prawo, a potem coraz szybciej w lewo
    const m = 1 - exp(-sz * dt); q.kat += (kat - q.kat) * m; q.x += (x - q.x) * m; q.y += (y - q.y) * m; q.vs += (-q.sq * 460 - q.vs * 15) * dt; q.sq += q.vs * dt;
  }
  function kubekRys() {
    const q = v.kub, i = laz('sk_kubek'); if (!q.al || q.stan === 'nie' || !i) return; const w = 92, h = w * i.height / i.width; k.save(); k.globalAlpha *= q.al; if (/zbiera|precz/.test(q.stan) && c.getBoundingClientRect().left > 2) k.globalAlpha *= max(0, min(1, q.x / 72)); /* na szerokim ekranie stół kończy się przed brzegiem ekranu, więc kubek tam znika stopniowo */ Kostka.cien(k, q.x + 4, q.y + 34, max(0, 20 - q.y * .02), 74, .9); k.translate(q.x, q.y); k.scale(SKUB, SKUB);
    if (/syp|precz/.test(q.stan) && q.kat > .16) { const p = laz('sk_kubek_p'); k.rotate(q.kat - .63); if (p) k.drawImage(p, -61, -66, 122, 122 * p.height / p.width); return k.restore(); } // przechylony, żeby kości wyleciały na deskę; na obrazku jest już przechylony o .63
    k.translate(0, 56); k.scale(1 + q.sq * .55, 1 - q.sq); k.translate(0, -56); k.rotate(q.kat); k.drawImage(i, -46, -60, w, h); const l = q.w.slice(0, 5), W_ = WK[l.length - 1], trz = q.stan === 'trzesie';
    l.forEach((n, m) => { const d = v.ko[n].d; if (trz) { const e = q.t * 21 + m * 2.1; Kostka.rys(k, d, razy(Rz(e * .7 + m), przewrot([1, 0], e * .5)), (m - (l.length - 1) / 2) * min(26, 60 / l.length) + 5 * sin(e * 1.3), -38 - 26 * abs(sin(e)), 0, 33); } else Kostka.rys(k, d, razy(przewrot([cos(m * 2.1), sin(m * 2.1)], .3), razy(Rz(m * 1.1), Kostka.SCI[d.g])), ...W_[m], 0, 35); });
    przodK ||= (() => { const e = document.createElement('canvas'); e.width = i.width; e.height = i.height; const g = e.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 0, i.width, 62); g.beginPath(); g.ellipse(153, 62, 121, 62, 0, 0, 7); g.fill(); return e; })(); k.drawImage(przodK, -46, -60, w, h); k.restore(); // sama przednia ścianka, żeby kości siedziały w środku
  }
  let grz = null, grzT = 0; // zanim gracz rzuci, a kubek tylko stoi, po jednym na dwie klatki szykuje się to, co zaraz pierwszy raz się pokaże
  function grzej_() {
    if (v.faza !== 'kubek' || v.kub.stan !== 'stoi' || Przej.wchodzi || grzT++ % 2) return; const zy = [...new Set(v.ko.flatMap(o => o.d.f.map(r => r + (o.d.z ? 1 : 0))))];
    grz ||= [...[['sk_srodek', 200], ['sk_kubek_p'], ['blysk'], ['eg_przerzut'], ['sk_polka']].map(([n, x]) => () => rozgrzej(k, laz(n), x)), ...zy.map(q => () => rozgrzej(k, Kostka.znak(q.slice(0, -1), +q.slice(-1)))), ...new Set(zy.map(q => W[q.slice(0, -1)].kol))].map(q => q.call ? q : () => rozgrzej(k, Kostka.slup(q)));
    const f = grz.shift(); if (f && !f()) grz.push(f); // jeszcze się nie wczytał: spróbuje później
  }
  let przodK = null; const NAPIS = '800 27px Texturina, serif';
  const czubek = (r, l, sk = 1) => obr(`gl_${r}${l + 1}`, 0, -7, 80 * sk); // różdżka w gnieździe: rozmiar jest zawsze ten sam, a z siłą zmienia się model żywiołu na jej czubku
  function gniazdo(i, pod) { // pod: samo światło pod oprawami, żeby nie padało na sąsiednie; oprawa nigdy się nie rusza, podnosi się tylko żywioł
    const [x, y] = PZ[i], r = i < 3, g = r ? 'r' + i : 'm' + (i - 3), D = DS(g), n = r ? 'gn_d' : 'gn_m'; if (!otw(i)) { if (pod) return; k.save(); k.globalAlpha *= .55; obr(r ? 'wieko' : 'wieko_m', x, y, D); k.restore(); return; }
    const R = r && !v.ukr[g] && reR(i), p = v.sk[i], leci = v.cg && v.cg.leci && v.cg.s.g === g, q = !v.ukr[g] && Kosci.co(g);
    if (pod) { if (R) { swiatlo(x, y, D * .86, .75 + .12 * sin(T * 3 + i)); if (random() < .05) v.iskry.push({ x: x + los(-46, 46), y: y + los(-20, 40), vx: 0, vy: los(-50, -24), t: 0, d: los(.5, .9), r: los(1.6, 3), kol: '#ffe2a0' }); } if (p > .02) swiatlo(x, y, D * .92, min(1, p * .85)); const nw = v.nowe && v.nowe.i === i ? v.nowe.t : 9; if (nw > .35 && nw < PEKA) swiatlo(x, y, D * .8, .6 * (nw - .35) / (PEKA - .35)); else if (nw >= PEKA && g === K.nm && !q) { swiatlo(x, y, D * .95, .55 + .25 * sin(T * 3.2)); if (random() < .06) v.iskry.push({ x: x + los(-26, 26), y: y + los(-10, 24), vx: 0, vy: los(-46, -22), t: 0, d: los(.5, .9), r: los(1.5, 2.8), kol: '#ffe2a0' }); } return; }
    const nw = v.nowe && v.nowe.i === i ? v.nowe.t : 9; if (nw < PEKA) return peka_(r ? 'wieko' : 'wieko_m', x, y, D, nw); // nowe miejsce otwiera się na oczach gracza: wieko pęka i spada, a pod nim jest gniazdo
    k.save(); k.translate(x, y); obr(n + 1, 0, 0, D); for (const [m, z] of [[2, min(1, v.zl[i])], [3, v.zl[i] - 1]]) if (z > .02) { k.save(); k.globalAlpha *= z; obr(n + m, 0, 0, D); k.restore(); }
    if (r) okno(i, D); if (p > .02) swiatlo(0, 0, D * .41, min(1, p * .6)); if (g === K.nm && !q) swiatlo(0, 0, D * .4, .5 + .25 * sin(T * 3.2));
    if (!q) { if (!leci && !v.ukr[g] && v.pol.length && v.faza === 'polka') swiatlo(0, 0, D * .35, .28 + .2 * sin(T * 3)); return k.restore(); } if (leci) k.globalAlpha *= .22;
    const wp = v.wpadl && v.wpadl.g === g ? v.wpadl : null, u = wp ? wsp(o1(wp.t / .17)) : 1, od = wp ? o1((wp.t - .17) / .3) : 1, s = (1 + .13 * p) * (u < 1 ? 1.16 - .1 * u : 1 + .16 * (1 - od) * cos(od * 9)); if (wp) k.translate(wp.x0 * (1 - u), wp.y0 * (1 - u)); k.translate(0, -5 * p); k.scale(s, s);
    if (r) czubek(q[0], q[1]); else Kostka.zywiol(k, q, 0, 0, D * 1.08, { rama: 0 }); k.restore();
  }
  /* Nowe miejsce (autor, 2027-01-02: „Animacja przy stole”): wieko drży, trzy rysy idą od środka i świeci z nich złoto, potem rozpada się na trzy kawałki, które spadają ze stołu. Miejsce świeci, aż leży w nim runa (K.nm, zostaje w zapisie). */
  const PEKA = 1.05, RYSY = [[-.62, .07, -.1, .08], [1.5, -.09, .1, -.05], [3.35, .1, -.08, .09]].map(([a, ...d]) => [[0, 0], ...d.map((e, i) => { const q = [.17, .33, .53][i]; return [Math.cos(a + e * 2) * q, Math.sin(a + e * 2) * q]; })]);
  function peka_(n, x, y, D, t) {
    const f = max(0, min(1, (t - .25) / (PEKA - .25))), d = 2.4 * f; k.save(); k.globalAlpha *= .55 + .45 * min(1, t / .25); k.translate(x + d * sin(t * 83), y + d * .6 * sin(t * 67)); k.rotate(.03 * f * sin(t * 59)); obr(n, 0, 0, D); k.lineCap = k.lineJoin = 'round';
    RYSY.forEach((P, i) => { const u = min(1, (t - .35 - .22 * i) / .16); if (u <= 0) return; k.beginPath(); P.forEach(([a, b], j) => { const w = min(1, max(0, u * 3 - j + 1)); if (!j) k.moveTo(0, 0); else if (w > 0) { const [c, e] = P[j - 1]; k.lineTo((c + (a - c) * w) * D * .93, (e + (b - e) * w) * D * .93); } }); k.strokeStyle = '#0b0910'; k.lineWidth = 4.5; k.stroke(); k.strokeStyle = '#ffcf70'; k.lineWidth = 1 + 1.3 * f; k.stroke(); }); k.restore();
  }
  function kawalki_() { // rysowane po oprawach, żeby spadały przed nimi
    const q = v.nowe; if (!q || q.t < PEKA) return; const t = q.t - PEKA, [x, y] = PZ[q.i], r = q.i < 3, D = DS(G_[q.i]); RYSY.forEach((A, i) => { const B = RYSY[(i + 1) % 3], a0 = atan2(A[3][1], A[3][0]); let a1 = atan2(B[3][1], B[3][0]); if (a1 < a0) a1 += 2 * PI; const s = (a0 + a1) / 2;
      k.save(); k.globalAlpha *= max(0, min(1, (.8 - t) / .25)); k.translate(x + cos(s) * 95 * t, y + sin(s) * 50 * t - 95 * t + 430 * t * t); k.rotate((i - 1 || .6) * 2.6 * t); k.beginPath(); A.forEach(([a, b], j) => k[j ? 'lineTo' : 'moveTo'](a * D, b * D)); k.arc(0, 0, D * .56, a0, a1); for (let j = 3; j > 0; j--) k.lineTo(B[j][0] * D, B[j][1] * D); k.closePath(); k.clip(); obr(r ? 'wieko' : 'wieko_m', 0, 0, D); k.restore(); });
  }
  function srodekRys(dt) { // okno z czarem: puste zaprasza światłem, a nowy żywioł zmienia rysunek od razu i lekko nim podskakuje
    if (!otw(6)) return; const wp = v.wpadl && v.wpadl.g === 's0' && v.wpadl.t < .15 && Kosci.co('s0') ? v.wpadl : null, wez = wp || v.ukr.s0 || v.cg && v.cg.leci && v.cg.s.g === 's0', u = wez ? null : Srodek.uklad(), q = v.sr, id = u ? u.id : ''; if ((q.u ? q.u.id : '') !== id) { v.sr = { u, st: q.u, t: 0 }; return srodekRys(0); } q.t += dt; if (u && q.w !== id) { q.w = id; Srodek.wczytaj(u); }
    const [x, y] = SR, p = v.sk[6], t = q.t, s = (1 + .05 * min(1, p)) * (u && t < .45 ? 1 + .17 * (1 - t / .45) * cos(t * 17) : 1); if (u || p > .02) swiatlo(x, y, SD * .82, min(1, (u ? .34 : 0) + .5 * p + max(0, u ? .6 - t : 0))); k.save(); k.translate(x, y); k.scale(s, s); Srodek.rysuj(k, u, 0, 0, SD, 1, k.dp);
    if (q.st && t < .16) { k.globalAlpha *= 1 - t / .16; Srodek.rysuj(k, q.st, 0, 0, SD, 1, k.dp); k.globalAlpha /= max(.01, 1 - t / .16); } if (!u && !wez && v.pol.length && v.faza === 'polka') swiatlo(0, 0, 34, .28 + .2 * sin(T * 3)); if (wp) { const z = 1 - wsp(o1(wp.t / .15)); Kostka.zywiol(k, Kosci.co('s0'), wp.x0 * z, wp.y0 * z, 62 + 14 * z, { rama: 0 }); } /* żywioł wpada do środka i dopiero tam zmienia się w czar */ k.restore();
  }
  function polka() { // półka wjeżdża od dołu, a żywioły stoją na niej rzędami według siły
    const a = wsp(v.a.polka); if (a < .01) return; const dy = v.faza === 'polka' ? (1 - a) * 90 : 0, i = laz('sk_polka'); k.save(); k.globalAlpha *= min(1, a * 1.4); k.translate(0, dy); if (i) k.drawImage(i, ...POL);
    const c_ = v.cg && v.cg.leci ? v.cg : null, l = v.pol.filter(o => !o.ukr); if (c_ && c_.s.g && c_.s.g[0] === 'm' && c_.nad && c_.nad.polka) swiatlo(220, 536, 190, .4);
    for (const o of l) { const p = o.sk; if (p > .02) swiatlo(o.px, o.py, 48, min(1, p * .8)); }
    for (const o of l) { const p = o.sk, w = c_ && c_.s.o === o, mg = o.para && !c_ ? abs(sin(T * 2.6 + o.tx * .02)) ** 6 : 0, b = c_ && !w && akcja(c_.s, { o }) === 'lacz' ? c_ : null, po = o.pop === undefined ? 1 : 1 + .22 * max(0, 1 - (T - o.pop) / .25), X = o.px + (b ? max(-9, min(9, (b.px - o.px) * .1)) : 0), Y = o.py - 7 * p - 3 * mg + (b ? max(-9, min(9, (b.py - o.py) * .1)) : 0); Kostka.zywiol(k, o.x, X, Y, 60 * po * (1 + .14 * p), { al: w ? .22 : 1 }); } // takie same żywioły co chwilę lekko podskakują, a pod palcem wychylają się do niego
    k.restore();
  }
  function laczRys(q) { // dwa żywioły wirują coraz ciaśniej, błysk i wyskakuje jeden większy
    const t = q.t, [bx, by] = q.B, sr = .16, ko = .52; if (t < ko) { const u = wsp(o1(t / sr)), w = o1((t - sr) / (ko - sr)), R = 27 * (1 - w * w), a = w * w * 9 + .6, D = q.D * (1 - .25 * w); for (const [x, z, P] of [[q.a, 1, q.A], [q.b, -1, q.B]]) { const X = bx + cos(a) * R * z, Y = by + sin(a) * R * z * .8 - 10 * w; swiatlo(P[0] + (X - P[0]) * u, P[1] + (Y - P[1]) * u, 46, .3 + .6 * w); Kostka.zywiol(k, x, P[0] + (X - P[0]) * u, P[1] + (Y - P[1]) * u, D); } }
    else { const u = o1((t - ko) / .42), s = 1 + .55 * (1 - u) * cos(u * 8), H = 26 * (1 - wsp(o1((t - ko - .14) / .3))); swiatlo(bx, by - H, 74 * s, 1 - .5 * u); Kostka.zywiol(k, q.x, bx, by - H, q.D * s);
      const s_ = o1((t - ko) / .75), Y = by - 48 - H - 24 * s_; k.save(); k.globalAlpha *= 1 - s_ ** 3; k.lineJoin = k.lineCap = 'round'; for (const [w, c] of [[13, '#2a1206'], [6.5, '#ffd36a']]) { k.lineWidth = w; k.strokeStyle = c; for (const z of [0, 14]) { k.beginPath(); k.moveTo(bx - 14, Y + 12 + z); k.lineTo(bx, Y + z); k.lineTo(bx + 14, Y + 12 + z); k.stroke(); } } k.restore(); } // strzałki w górę: jest mocniejszy
  }
  function laczRuch(dt) {
    for (const q of v.lacz) { q.t += dt; const [x, y] = q.B, kol = W[q.x[0]].kol; if (q.t > .16 && q.t < .52 && random() < .7) { const a = random() * 7; v.iskry.push({ x: x + cos(a) * 44, y: y + sin(a) * 44, vx: -cos(a) * 110, vy: -sin(a) * 110, t: 0, d: .32, r: los(1.6, 3.4), kol: random() < .5 ? kol : '#ffe2a0' }); }
      if (!q.st && q.t > .52) { q.st = 1; v.trzes = q.x[1] > 1 ? 9 : 6; blysk_(x, y - 20, '#ffd36a', q.x[1] > 1 ? 1.9 : 1.4); blysk_(x, y - 20, kol, 1.1); dzw(q.x[0] === 'natura' ? 'pnacza' : q.x[0]); dzw('dar'); } }
    for (const q of v.lacz.filter(q => q.t > 1.02)) { if (q.g) delete v.ukr[q.g]; if (q.o) { q.o.ukr = 0; q.o.px = q.B[0]; q.o.py = q.B[1]; } dzw('stuk', .8); } v.lacz = v.lacz.filter(q => q.t <= 1.02);
  }
  function kosciRys() {
    const s = bokK(), l = v.ko.filter(o => !/kubek/.test(o.stan)).map(o => { const P = { o, x: o.x, y: o.y, H: 0, R: Kostka.Rf(o.d.g), s, g: 0 };
      if (o.stan === 'lezy') { if (o.wyb) { P.H = 20 + 2 * sin(T * 4); P.lit = 1; } else if (v.faza === 'wybor' && !v.ko.some(q => q.wyb)) { const u = (T * .8 - o.i * .2) % 1.9; if (u > 0 && u < .26) P.H = 11 * sin(PI * u / .26); } }
      if (o.stan === 'skok') { const u = o1(o.t / .38), q = v.kub; P.x = o.x0 + (q.x - o.x0) * u; P.y = o.y0 + (q.y - 40 - o.y0) * wsp(u); P.H = 130 * sin(PI * u); P.R = razy(przewrot([cos(o.os), sin(o.os)], u * 6), P.R); P.s = s - (s - 42) * u; P.g = 1; }
      if (o.stan === 'rzut') { if (o.t < 0) return null; Object.assign(P, Kostka.lot(o, o.d, (n, x, y) => { if (n < 3) pyl(x, y, n < 2 ? 6 : 3); if (n === 1) v.trzes = 4; }), { g: 1, s: s * min(1, .6 + o.t * 1.6) }); }
      if (o.stan === 'otwiera') P.u = o1(o.t / 1.02); return P; }).filter(Boolean).sort((p, q) => p.g - q.g || p.y - q.y);
    for (const P of l) Kostka.cien(k, P.x, P.y, P.H, P.s, 1 - o1((P.u || 0) * 3.4 - 2.4)); for (const P of l) if (P.lit) swiatlo(P.x, P.y, 62, .8);
    if (/wybor|leca/.test(v.faza)) for (const P of l) { const o = P.o, malo = v.ko.length < 5; if (o.stan !== 'lezy') continue; const c = o.sc ||= malo ? Zdobycz.scianki(o.d) : Zdobycz.zywioly(o.d); if (!c) continue; const e = wsp(o1(o.t / .28)), w = (malo ? 82 : 19 * c.width / 84), h = w * c.height / c.width; const ga = k.globalAlpha; k.globalAlpha = ga * e; k.drawImage(c, P.x - w / 2, P.y + s * .62 + (malo ? 5 : 3) - 8 * (1 - e), w, h); k.globalAlpha = ga; } // co jeszcze może wypaść na tej kości
    let kub = 1; const kubek = () => { kub = 0; kubekRys(); }; // kubek jest nad kośćmi, które leżą (autor), a pod tymi, które do niego wskakują albo z niego lecą
    for (const P of l) { if (kub && P.g) kubek(); if (P.u === undefined) Kostka.rys(k, P.o.d, P.R, P.x, P.y, P.H, P.s); else Kostka.otworz(k, P.o.d, P.x, P.y, P.o.t, P.s, W[P.o.zy[0]].kol); } if (kub) kubek(); // pusta szkatułka znika, gdy tylko żywioł z niej wyskoczy
    for (const P of l) if (P.u) { const o = P.o, u = o1((o.t - .24) / .46), e = 1 - (1 - u) ** 3; if (u > 0) { swiatlo(o.x, o.y - 30 - 44 * e, 58, .75 * u); Kostka.zywiol(k, o.zy, o.x, o.y - 8 - 66 * e, 62 * (.3 + .7 * e) * (1 + .1 * sin(PI * u)), { al: min(1, u * 3) }); } } // żywioł wyskakuje ze środka
    for (const P of l) { const q = P.o.pz || 0; if (q > .03) { k.save(); k.globalAlpha *= min(1, q * 1.5); obr('eg_przerzut', P.x + s * .62, P.y - P.H * .8 - s * .6, s * .66 * q * (1 + .06 * sin(T * 5))); k.restore(); } } // ten sam znak przerzutu co w Egzaminie: tę kość rzucisz jeszcze raz
    if (v.faza === 'wybor' && Kosci.rzuty() > 1) for (let i = 0; i < v.prz; i++) { const x = 226 + (i - (v.prz - 1) / 2) * 27, y = 657; /* w rzędzie pod napisem; w rogu na dole jest teraz ikonka półki */ Kostka.cien(k, x, y, 0, 19, .8); Kostka.rys(k, v.ko[0].d, Kostka.Rf(v.ko[0].d.g), x, y, 0, 19); } // tyle przerzutów zostało, po jednej kostce na każdy
    for (const P of l) if (P.kon) padlo(P.o);
  }
  function rysuj_(dt) {
    const g = v.cg && v.cg.leci ? v.cg : null; k.setTransform(k.dp, 0, 0, k.dp, 0, 0); k.clearRect(0, 0, 440, 764); if (v.trzes > .1) { k.translate(los(-1, 1) * v.trzes * .5, los(-1, 1) * v.trzes * .5); v.trzes *= exp(-12 * dt); }
    const ta = Wyglad.taca(); if (ta) k.drawImage(ta, ...POL); drogi(); for (let i = 0; i < 6; i++) gniazdo(i, 1); for (let i = 5; i >= 0; i--) gniazdo(i); srodekRys(dt); polka(); { const w = v.faza === 'polka' ? 1 : 1 - wsp(v.a.polka); if (w > .01) { k.save(); k.globalAlpha *= w; kosciRys(); k.restore(); } } /* gdy gracz trzyma ikonkę półki, kości na chwilę znikają */ kawalki_(); grzej_();
    for (const q of v.kregi) { const u = q.t / q.d; k.save(); k.globalAlpha = 1 - u; const i = laz('blysk'), w = q.R * (1.3 + 1.2 * u); if (i) k.drawImage(i, q.x - w / 2, q.y - w / 2, w, w); swiatlo(q.x, q.y, q.R * (.8 + .5 * u), .8); k.restore(); }
    for (const q of v.loty) { if (q.uk && q.t < 0) continue; /* jeszcze siedzi w środku */ const u = wsp(o1(q.t / q.d)), B = q.B(), dx = B[0] - q.A[0], dy = B[1] - q.A[1], L = hypot(dx, dy) || 1, z = sin(PI * u) * q.luk; Kostka.zywiol(k, q.x, q.A[0] + dx * u - dy / L * z, q.A[1] + dy * u + dx / L * z - (q.sk || 18) * sin(PI * u) + (q.t < 0 ? 3 * sin(T * 6 + q.luk) : 0), q.D0 + (q.D1 - q.D0) * u); if (q.t > 0 && random() < .6) v.iskry.push({ x: q.A[0] + dx * u, y: q.A[1] + dy * u, vx: los(-20, 20), vy: los(-20, 20), t: 0, d: .35, r: los(1.5, 3.4), kol: W[q.x[0]].kol }); }
    for (const q of v.lacz) laczRys(q);
    if (g) { for (const s of g.para) { const [x, y] = gdzieS(s), dx = x - g.px, dy = y - g.py, L = hypot(dx, dy) || 1; if (random() < .3) v.iskry.push({ x: g.px, y: g.py, vx: dx / .5 + los(-14, 14), vy: dy / .5 + los(-14, 14), t: 0, d: .5 * max(.2, 1 - 34 / L), r: los(1.8, 3.6), kol: '#ffe08a' }); } } // iskry lecą do każdego żywiołu, z którym ten się połączy
    for (const q of v.iskry) { const u = q.t / q.d; k.globalAlpha = q.pyl ? .4 * (1 - u) : 1 - u * u; k.fillStyle = q.kol; k.beginPath(); k.arc(q.x, q.y, q.r * (q.pyl ? 1 + u : 1 - .5 * u), 0, 7); k.fill(); } k.globalAlpha = 1;
    if (g) { Kostka.cien(k, g.px, g.py + 34, 26, 44, .8); if (g.co === 'lacz') swiatlo(g.px, g.py, 58, .7); Kostka.zywiol(k, g.x, g.px, g.py, 76 + (g.co ? 4 * sin(T * 12) : 0)); }
    for (const q of v.nap) { const u = q.t / 1.7, s = u < .1 ? .6 + 4.6 * u : 1.06 - .06 * o1((u - .1) / .06); k.save(); k.globalAlpha = o1((1 - u) / .25); k.translate(q.x, q.y - 14 * u); k.scale(s, s); k.font = NAPIS; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = 11; k.strokeStyle = q.kol; k.strokeText(q.s, 0, 0); k.lineWidth = 7; k.strokeStyle = '#1b0a06'; k.strokeText(q.s, 0, 0); k.fillStyle = '#fff0c8'; k.fillText(q.s, 0, 0); k.restore(); }
  }

  function klatka(t, nr) {
    if (!v || v.nr !== nr) return; requestAnimationFrame(q => klatka(q, nr)); const dt = min(.05, (t - bylo) / 1000 || 0); bylo = t; if (tryb === 'stolik') ruch(Przej.gotowe ? dt : 0); // pod księgą stół odpoczywa
  }
  function ruch(dt) {
    T += dt; const f = v.faza, a = v.a, g = v.cg && v.cg.leci ? v.cg : null; a.polka += ((f === 'polka' || v.pod ? 1 : 0) - a.polka) * min(1, dt * (f === 'wybor' || f === 'kubek' ? 18 : 7)); if (f === 'polka' && abs(a.polka - 1) < .004) { a.polka = 1; v.stare = null; } if (v.nowe && !Przej.wchodzi) { const q = v.nowe, p = q.t, [x, y] = PZ[q.i]; q.t += dt; if (p < PEKA && Kosci.co(G_[q.i])) q.t = PEKA; if (q.p < 3 && q.t >= .35 + .22 * q.p && q.t < PEKA) { q.p++; dzw('pek', .8 + .2 * q.p); pyl(x, y, 3 + q.p); } if (p < PEKA && q.t >= PEKA) { blysk_(x, y, '#ffd36a', 1.3); pyl(x, y, 14); dzw('rozpad'); dzw('dar'); } if (q.t > PEKA + .8) v.nowe = null; } if (K.nm && Kosci.co(K.nm)) K.nm = null; /* runa już w nim leży: przestaje świecić */
    for (let i = 0; i < 7; i++) { const q = G_[i], c_ = v.ukr[q] || g && g.s.g === q ? 0 : poziom(i); v.zl[i] += max(-dt * 5, min(dt * 4, c_ - v.zl[i])); const co_ = g && f === 'polka' ? akcja(g.s, { g: q }) : null, c = g ? !co_ ? 0 : g.nad && g.nad.g === q ? 1.5 : (co_ === 'lacz' ? .8 : .4) + .2 * sin(T * 6) : v.sel && v.sel.g === q ? 1 : 0; v.sk[i] += (c - v.sk[i]) * min(1, dt * 14); }
    for (const o of v.pol) { const co_ = g ? akcja(g.s, { o }) : null, c = g ? !co_ ? 0 : g.nad && g.nad.o === o ? 1.5 : co_ === 'lacz' ? .8 + .2 * sin(T * 6) : co_ === 'kow' ? .45 : 0 : v.sel && v.sel.o === o ? 1 : 0; o.sk += (c - o.sk) * min(1, dt * 14); if (!o.ukr) { const m = 1 - exp(-13 * dt); o.px += (o.tx - o.px) * m; o.py += (o.ty - o.py) * m; } }
    if (v.wpadl && (v.wpadl.t += dt) > .6) v.wpadl = null; if (v.pew && T - v.pew > 4) { v.pew = 0; teksty(); }
    drogiRuch(dt); kubekRuch(dt); laczRuch(dt); lapa(dt); if (f === 'polka') noweCombo(); for (const q of v.nap) q.t += dt; v.nap = v.nap.filter(q => q.t < 1.7);
    for (const o of v.ko) { const p = o.t; o.t += dt; if (o.stan === 'skok' && o.t > .38) { o.stan = 'kubek'; v.kub.w.push(o.i); v.kub.vs = 5.5; dzw('stuk', .9); } if (o.stan === 'otwiera') { if (p < 0 && o.t >= 0) dzw('karta'); if (p < .16 && o.t >= .16) { blysk_(o.x, o.y - 20, W[o.zy[0]].kol, o.d.z ? 1.5 : 1); dzw(o.d.z ? 'dar' : o.zy[0] === 'natura' ? 'pnacza' : o.zy[0]); } if (p < .36 && o.t >= .36) dzw('stuk', .7); } }
    for (const o of v.ko) o.pz = (o.pz || 0) + ((o.wyb ? 1 : 0) - (o.pz || 0)) * min(1, dt * 14);
    if (f === 'otwiera' && v.ko.length && v.ko.every(o => o.t > 1.15)) poOtwarciu();
    for (const e of v.za) if ((e.t += dt) >= e.d) e.f(); v.za = v.za.filter(e => e.t < e.d);
    for (const n of ['iskry', 'kregi', 'loty']) { for (const e of v[n]) { e.t += dt; if (e.vx !== undefined) { e.x += e.vx * dt; e.y += e.vy * dt; } } const kon = v[n].filter(e => e.t >= e.d); v[n] = v[n].filter(e => e.t < e.d); if (n === 'loty') for (const e of kon) e.f(); } if (v) rysuj_(dt);
  }

  /* ---------- dotyk ---------- */
  const pkt = e => { const r = c.getBoundingClientRect(), s = r.width / 440; return [(e.clientX - r.left) / s, (e.clientY - r.top) / s]; };
  function co(x, y, R = 1) { // co leży pod palcem: kość albo żywioł na półce i w gnieździe
    if (v.faza === 'wybor') { const l = v.ko.map(o => [hypot(o.x - x, o.y - y), o]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 50 ? { k: l[1] } : null; } if (v.faza !== 'polka') return null;
    const l = [...Kosci.otwarteM().map(g => [hypot(gdzie(g)[0] - x, gdzie(g)[1] - y) / (g[0] === 'r' ? 56 : g[0] === 's' ? 50 : 44), { g }]), ...v.pol.filter(o => !o.ukr).map(o => [hypot(o.tx - x, o.ty - y) / 38, { o }])].filter(q => q[0] < R).sort((a, b) => a[0] - b[0])[0]; return l ? l[1] : null;
  }
  function cel(g, x, y) { // gdzie spadnie niesiony żywioł: najpierw to, z czym da się coś zrobić
    const s = g.s, l = [...Kosci.otwarteM().map(q => [hypot(gdzie(q)[0] - x, gdzie(q)[1] - y) / 64, { g: q }]), ...v.pol.filter(o => !o.ukr).map(o => [hypot(o.tx - x, o.ty - y) / 44, { o }])].filter(q => q[0] < 1 && akcja(s, q[1])).map(q => [q[0] + (akcja(s, q[1]) === 'kow' ? 1 : 0), q[1]]).sort((a, b) => a[0] - b[0])[0]; /* takie same mają pierwszeństwo przed różnymi */ if (l) return l[1]; return s.g && y > POL[1] && akcja(s, { polka: 1 }) ? { polka: 1 } : null;
  }
  const wolneS = s => s.o ? !s.o.ukr : !v.ukr[s.g] && !!Kosci.co(s.g);
  function stuknij(q) {
    if (!q) { if (v.sel) { v.sel = null; teksty(); } return; } if (q.k) { if (v.faza !== 'wybor' || !v.prz) return; q.k.wyb = q.k.wyb ? 0 : 1; dzw('kulka'); return teksty(); }
    if (v.sel && v.sel.o && q.g && !Kosci.co(q.g)) return wykonaj(v.sel, q); const to = v.sel && (v.sel.o && v.sel.o === q.o || v.sel.g && v.sel.g === q.g); v.sel = to ? null : q; dzw('kulka'); teksty(); // stuknięcie tylko pokazuje opis; wybrany żywioł można jeszcze stuknięciem wstawić w puste miejsce
  }
  function podepnij() {
    const e = $('sk_c'); e.addEventListener('pointerdown', z => { if (!v || v.cg || z.button || v.pod) return; v.dot = T; const [x, y] = pkt(z), s = co(x, y); if (v.faza === 'kubek' && hypot(x - v.kub.x, y - v.kub.y) < 112) return rzuc(); if (!s || s.k) return stuknij(s); /* kości i puste miejsca nie zajmują palca, więc można stukać dwoma kciukami */ v.cg = { s, id: z.pointerId, X: x, Y: y, dal: 0, px: x, py: y, leci: 0, para: [] }; try { e.setPointerCapture(z.pointerId); } catch (_) {} });
    const rusz = z => { const g = v && v.cg; if (!g || g.id !== z.pointerId || !g.s) return; const [x, y] = pkt(z); g.dal = max(g.dal, hypot(x - g.X, y - g.Y)); if (!g.leci && v.faza === 'polka' && wolneS(g.s) && g.dal > 8) { g.leci = 1; g.x = coS(g.s); v.sel = null; g.para = [...v.pol.filter(o => !o.ukr).map(o => ({ o })), ...Kosci.otwarteM().map(q => ({ g: q }))].filter(d => akcja(g.s, d) === 'lacz'); dzw('kulka'); teksty(); } if (!g.leci) return; g.px = x; g.py = y - 30; g.nad = cel(g, g.px, g.py) || cel(g, x, y); g.co = g.nad ? akcja(g.s, g.nad) : null; };
    e.addEventListener('pointermove', rusz);
    const pusc = z => { const g = v && v.cg; if (!g || g.id !== z.pointerId) return; if (g.leci) rusz(z); v.cg = null; v.dot = T; if (!g.leci) { if (z.type !== 'pointercancel') stuknij(g.s); return; } const malo = g.dal < 26; /* palec prawie nie ruszył: to stuknięcie, a nie łączenie z sąsiadem */ if (z.type !== 'pointercancel' && !malo && g.nad && wykonaj(g.s, g.nad, [g.px, g.py])) return;
      if (g.s.o) { g.s.o.px = g.px; g.s.o.py = g.py; } else { const [x, y] = gdzie(g.s.g); v.wpadl = { g: g.s.g, t: 0, x0: g.px - x, y0: g.py - y }; } if (malo && z.type !== 'pointercancel') return stuknij(g.s); dzw('stuk', .6); teksty(); }; e.addEventListener('pointerup', pusc); e.addEventListener('pointercancel', pusc); // puszczony obok wraca na swoje miejsce
    $('sk_rzecz').onclick = () => { if (!v || v.cg || v.lacz.length) return; v.sel = null; v.rz = v.rz ? 0 : 1; dzw('kulka'); teksty(); }; $('stolik').addEventListener('pointerdown', z => { if (v && v.rz && !z.target.closest('#sk_rzecz')) { v.rz = 0; teksty(); } }, true);
    $('sk_dalej').onclick = dalej_; $('sk_kolo').onclick = otworzOpcje; $('sk_comba').onclick = () => { if (!v || v.faza !== 'polka' || v.lacz.length) return; v.sel = null; Logi.licz('ksiega'); otworzOferte('ksiega', () => { tryb = 'stolik'; }); };
    { const e = $('sk_pod'); let id = null; const pusc = z => { if (z && z.pointerId !== undefined && z.pointerId !== id) return; id = null; podglad(0); }; e.addEventListener('pointerdown', z => { if (!v || z.button || id !== null && v.pod) return; id = z.pointerId; try { e.setPointerCapture(id); } catch (_) {} podglad(1); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, pusc); e.addEventListener('contextmenu', z => z.preventDefault()); addEventListener('blur', () => pusc()); document.addEventListener('visibilitychange', () => pusc()); }
    addEventListener('resize', () => { if (v) rozmiar_(); }); // stół zostaje pod księgą, więc przy powrocie nic nie rysuje się od nowa
  }
  function podglad(w) { if (!v || !!v.pod === !!w) return; v.pod = w; $('sk_pod').classList.toggle('trzyma', !!w); if (w) { dzw('kulka'); Logi.licz('podglad'); } teksty(); } // autor, 2027-01-02: „daj jakąś ikonkę, która jak trzymasz, to widzisz widok półek z żywiołami, i tyle”
  function dalej_() {
    if (!v || $('sk_dalej').hidden || v.pod) return; const f = v.faza; if (f === 'kubek') return rzuc(); if (f === 'wybor') return v.ko.some(o => o.wyb) ? przerzuc() : otwieraj(); if (f !== 'polka' || v.lacz.length || T - (v.odP || 0) < .5) return; // szybkie drugie dotknięcie nie zamyka stołu
    if (goly()) { v.goly = 1; v.sel = null; dzw('kulka'); const e = $('sk_dalej'); if (e.animate) e.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '7px' }, { translate: '0' }], 220); return teksty(); } v.goly = 0; if (!v.pew && v.pol.length && Kosci.otwarteM().some(g => !Kosci.co(g))) { v.pew = T; v.sel = null; dzw('kulka'); return teksty(); } if (v.pew && T - v.pew < .5) return; zejdz();
  }

  /* ---------- na planszy i w testach ---------- */
  /* Nieużyty stół żyje: im bliżej jest mag, tym wyżej podskakują kości, kubek się trzęsie, a świeca świeci mocniej. Z daleka co jakiś czas podskakuje jedna kość. */
  const CZ = { k: [36, 24, 120, 145, 0], a: [70, 132, 80, 80, 124], b: [104, 164, 76, 76, 208], c: [147, 138, 80, 82, 288] }, CYKL = 1.9, zywy_ = o => o.gas === null && o.t > .5, blisko_ = o => min(1, max(0, (400 - odl(S.mag, o)) / 150)) * min(1, (o.t - .5) * 2);
  /* Autor (2027-01-01): „światło od stołu z kośćmi jest za mocne i brzydko wygląda”: jedna miękka poświata, która gaśnie łagodnie i nie ma widocznego brzegu, zamiast trzech nałożonych plam i blasku ogniska. */
  let sw_ = null; const poswiata = () => { if (sw_) return sw_; const c = document.createElement('canvas'), k = c.getContext('2d'), q = k.createRadialGradient(128, 128, 0, 128, 128, 128); c.width = c.height = 256; for (let n = 0; n <= 12; n++) { const u = n / 12; q.addColorStop(u, `rgba(255,186,104,${((1 - u * u) ** 2.4).toFixed(3)})`); } k.fillStyle = q; k.fillRect(0, 0, 256, 256); return sw_ = c; };
  function cieplo(o) { if (o.t <= .5) return; const b = blisko_(o), m = (1 + .03 * sin(S.t * 9) + .02 * sin(S.t * 23)) * min(1, (o.t - .5) * 2) * swieciOg(o), r = 175; g.globalAlpha = max(0, (.18 + .1 * b) * m); g.drawImage(poswiata(), o.x - r, o.y - 4 - r * .62, r * 2, r * 1.24); g.globalAlpha = 1; }
  /* Autor (2026-12-31): „jak gracz podchodzi do stołu, niech będzie pierw animacja, że rzuca kości, które zebrał, na stół”. Mag staje, kości lecą z jego ręki na blat, odbijają się, wskakują do kubka i dopiero wtedy otwiera się stół.
     o.rz = { t, l: [{ d, x0, y0, x, y, t: ile sekund leci, stuk }], kon }; póki kości czekają u maga, na blacie stoi sam kubek. */
  const NA = [[118, 206], [184, 214], [226, 184], [70, 186], [168, 178]], LEC = .42, ODB = .24, CZEKA = .3, WPADA = .3, BL = 23, zebrane = () => PDR && PDR.kosci && !PDR.okno ? PDR.kosci.kub : [], lap = o => [o.x - 56, o.y + 26 - 112 * 420 / 297]; // punkty na obrazku stołu; BL: bok kości na blacie
  function rzucNa(o) { // true: rzucać nie ma już czego, stół może się otworzyć
    const l = zebrane(); if (!l.length || !I.sk_stol2) return true; if (o.rz) return !!o.rz.kon; const m = S.mag, k = o.x < m.x ? -1 : 1, [X, Y] = lap(o), s = 112 / 297; laz('sk_kubek');
    o.rz = { t: 0, l: l.map((d, n) => { const q = NA[n % 5]; return { d, k, x0: m.x + 16 * k, y0: m.y - 50, x: X + q[0] * s + (n > 4 ? 8 : 0), y: Y + q[1] * s, t: -.12 - n * .14, st: 0 }; }) }; S.idz = null; return false;
  }
  const rzuca = () => !!(S.ogn && S.ogn.rz && !S.ogn.rz.kon);
  function rzutKrok(o, dt) {
    const z = o.rz; if (!z || z.kon) return; z.t += dt; const n = z.l.length, leza = .12 + (n - 1) * .14 + LEC + ODB + CZEKA;
    z.l.forEach((q, i) => { const p = q.t; q.t += dt; if (p < 0 && q.t >= 0) { dzw('kulka'); bujnij(S.mag, 8); } if (p < LEC && q.t >= LEC) { dzw('kostki'); o.drg = S.t; } if (p < LEC + ODB && q.t >= LEC + ODB) dzw('stuk', .9); const w = z.t - leza - i * .07; if (w >= WPADA && q.st < 2) { q.st = 2; o.drg = S.t; dzw('stuk', .75 + .06 * i); } });
    if (z.t > leza + (n - 1) * .07 + WPADA + .22) z.kon = 1;
  }
  function rzutRys(o, wLocie) { // wLocie: kości w powietrzu są nad magiem i nad stołem, a te, które leżą, rysuje sam stół
    const z = o.rz; if (!z) return; const n = z.l.length, leza = .12 + (n - 1) * .14 + LEC + ODB + CZEKA, [X, Y] = lap(o), s = 112 / 297;
    z.l.map((q, i) => [q, i]).sort((a, b) => a[0].y - b[0].y).forEach(([q, i]) => {
      if (q.t < 0 || q.st === 2) return; const w = z.t - leza - i * .07, leci = q.t < LEC, R0 = Kostka.Rf(q.d.g), obr = a => Kostka.razy(Kostka.przewrot([q.k, 0], a), R0);
      if (w > 0) { if (!wLocie) return; const f = o1(w / WPADA), [px, py] = Zdobycz.wylot(i, n), x1 = X + 96 * s + px * .49, y1 = Y + 92 * s + py * .49; return Kostka.rys(g, q.d, obr(-f * 2 * PI), q.x + (x1 - q.x) * f, q.y - 8 + (y1 - q.y + 8) * f - 74 * f * (1 - f), 0, BL + (17 - BL) * f); }
      if (leci !== wLocie) return; if (leci) { const f = q.t / LEC, e = .45 + .55 * o1(f / .35); return Kostka.rys(g, q.d, obr(-PI - (1 - f) * 2.5 * PI), q.x0 + (q.x - q.x0) * f, q.y0 + (q.y - 8 - q.y0) * f - 4 * 62 * f * (1 - f), 0, BL * 1.15 * e); }
      const u = o1((q.t - LEC) / ODB), H = 4 * 15 * u * (1 - u); Kostka.cien(g, q.x, q.y - 8, H, BL, .8); Kostka.rys(g, q.d, obr(-PI * (1 - u)), q.x, q.y - 8, H, BL);
    });
  }
  function naPlanszy(o) { // stół spada na polanę tak jak ognisko; po odejściu świeca gaśnie, a kubek leży do góry dnem
    if (o.t < 0) return; const q = min(1, o.t / .34), z = (1 - q * q) * 330, i = laz('sk_stol0'), j = laz('sk_stol1'), pu = laz('sk_stol2'), cz = laz('sk_zywe'), zg = 0 /* użyty stół wygląda tak samo jak przed użyciem, bo można do niego wracać bez końca (autor, 2027-01-02) */; if (!i) return; const w = 112, h = w * i.height / i.width, al = min(1, o.t / .12), daj = (q, a) => { if (a > 0) { g.globalAlpha = al * a; g.drawImage(q, o.x - w / 2, o.y + 26 - z - h, w, h); } };
    if (PDR && PDR.kosci && !PDR.okno && pu && zg < 1) { // namalowane kości nie są jego: dopóki stół działa, stoi na nim sam kubek, także gdy spada i zaraz po odejściu (autor, 2027-01-01)
      const b = o.gas === null ? blisko_(o) : 0, s = w / 297, X = o.x - w / 2, Y = o.y + 26 - h - z, zb = zebrane(), r = zb.length ? o.rz : null, t = (o.t - .5) / CYKL % 1, kat = b * (t > .52 && t < .9 ? 6 * sin((t - .52) * CYKL * 34) * (1 - (t - .52) / .38) : 0), D = max(0, 1 - (S.t - (o.drg ?? -9)) / .3), sq = .12 * D * sin((S.t - (o.drg ?? 0)) * 26);
      daj(pu, 1); if (laz('sk_kubek')) { g.save(); g.globalAlpha = al; g.translate(X + 96 * s, Y + 160 * s); g.rotate(r ? 0 : kat * PI / 180); g.scale(.49 * (1 + sq * .6), .49 * (1 - sq)); g.translate(0, -56); Zdobycz.pelny(r ? r.l.filter(q => q.st === 2).map(q => q.d) : []); g.restore(); } g.globalAlpha = 1; if (r) rzutRys(o, false);
      g.save(); g.globalCompositeOperation = 'lighter'; blaskP(X + 227 * s, Y + 62 * s, 34 + 16 * b, '#ffb648', al * (.13 + .15 * b) * (1 + .08 * sin(S.t * 9) + .05 * sin(S.t * 23)), 1); g.restore(); g.globalAlpha = 1; daj(j, zg); g.globalAlpha = 1; return;
    }
    if (zywy_(o) && pu && cz) { const b = blisko_(o), n = floor((o.t - .5) / CYKL), t = (o.t - .5) / CYKL - n, s = w / 297, X = o.x - w / 2, Y = o.y + 26 - h, hop = (a, c, w) => t > a && t < c ? w * 4 * (t - a) * (c - t) / (c - a) ** 2 : 0, obr = (a, c, w) => t > a && t < c ? w * sin((t - a) / (c - a) * PI) : 0, A = max(b, n % 2 ? 0 : .6);
      const cien_ = (x, y, d) => { if (d < 1) return; g.globalAlpha = min(.4, d * .05); g.fillStyle = '#05080c'; g.beginPath(); g.ellipse(X + x * s, Y + y * s, 27 * s, 12 * s, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
      const kaw = (k, dy, kat, ox, oy) => { const [x, y, w, h, u] = CZ[k]; g.save(); g.translate(X + ox * s, Y + (oy - dy) * s); g.rotate(kat * PI / 180); g.drawImage(cz, u, 0, w, h, (x - ox) * s, (y - oy) * s, w * s, h * s); g.restore(); };
      const c = A * (hop(.14, .4, 34) + hop(.4, .52, 9)), d = b * (hop(.05, .29, 24) + hop(.29, .4, 7)), kub = b * (t > .52 && t < .9 ? 6 * sin((t - .52) * CYKL * 34) * (1 - (t - .52) / .38) : 0);
      daj(pu, 1); g.globalAlpha = 1;
      cien_(140, 222, d); cien_(190, 203, c); kaw('k', 0, kub, 88, 160); kaw('a', 0, 0, 106, 170); kaw('c', c, A * obr(.14, .4, 13), 188, 180); kaw('b', d, b * obr(.05, .29, -11), 140, 202);
      if (o.cyk !== n) { o.cyk = n; o.stuk = 0; } if (!o.stuk && t > .4) { o.stuk = 1; if (b > .5 && tryb === 'gra') dzw('kostki'); }
      g.save(); g.globalCompositeOperation = 'lighter'; blaskP(X + 227 * s, Y + 62 * s, 34 + 16 * b, '#ffb648', (.13 + .15 * b) * (1 + .08 * sin(S.t * 9) + .05 * sin(S.t * 23)), 1); g.restore(); g.globalAlpha = 1; return; }
    daj(i, zg < 1 ? 1 : 0); daj(j, zg); g.globalAlpha = 1;
  }
  function sam() { // od razu stół z połowy drogi: pełna półka, wszystkie miejsca i cztery kości w kubku
    const s = stanNa(3, 4); Object.assign(s, { okno: 1, p: [null, null], roz: 3, ob: 3, guz: 0, czysta: 0, prz: [], prp: {}, ile: 999, ksiega: [], ulO: [] }); Kosci.dobierz(s, 9, 1); s.kosci.kub = [0, 1, 2, 3].map(i => Kosci.kosc(s.runy[floor(random() * 7)], Math.random, i > 2 ? 1 : 0, s.runy));
    podroz(s).then(() => { const t = setInterval(() => { if (PDR !== s) return clearInterval(t); if (tryb === 'gra' && S.ogn && !S.pokaz && !S.stoj) { clearInterval(t); otworz(); } }, 200); });
  }
  return { otworz, schowaj, uczyComba, uloz, dalej: dalej_, naPlanszy, rzucNa, rzuca, rzutKrok, rzutRys, cieplo, sam, podepnij, get v() { return v; }, _: { stuknij, ruch, teksty, wykonaj, akcja, przestaw, otwieraj } };
})();
