/* Nowa kraina „Nocny cyrk” (tryb testowy, silnik: nowekr.js, opis pól i haków: robocze/NOWE_KRAINY.md).
   Mechanika: środek areny to karuzela (p.kar), która wozi maga, potwory, monety i kości. Co kilka sekund dzwoni dzwonek, koło zwalnia, staje i rusza w drugą stronę; przy szarpnięciu potwory, które na nim stoją, chwieją się (gwiazdki nad głową): nic nie robią, obrywają dużo mocniej, a pokonane w tej chwili dają monetę więcej.
   Stan jednej planszy leży w Nk.st: k (karuzela, która się teraz kręci), v (szybkość w radianach na sekundę), dk (kierunek), faza, obr (toczące się obręcze), strz (strzępy balonika), bicze. */
Nk.dodaj((() => {
  const R0 = 176, CO = 8, DZW_T = 1.25, CHW = 1.8, RP = 86, PT = .95, STOI = .65, RB = 128, OFF = 56, OBR_V = 235, DRUGI = 260, PRZED = 300; // R0: promień koła, CO: co ile sekund zawraca, DZW_T: ile przedtem dzwoni, CHW: jak długo potwór się chwieje, RP: jak daleko bije pudełko, PT: jak długo przedtem drży, STOI: tyle sekund przed ciosem znak już się nie rusza, RB: jak daleko odpycha pęknięty balonik, OFF: jak daleko od środka obręczy jest jej ogień, OBR_V: szybkość obręczy, DRUGI: ile najwyżej piłka foki leci po odbiciu, PRZED: na ile przed obręczą widać jej ślady
  const o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }, odb = t => 1 + 2.7 * (o1(t) - 1) ** 3 + 1.7 * (o1(t) - 1) ** 2, druga = w => w.hp < w.max / 2, strona = kat => sign(cos(kat)) || 1;

  /* ---------- znaki: cios spada zawsze tam, gdzie leży czerwona kreda, i dopóki ona leży ---------- */
  const powiedz = (txt, d = 2.4) => { if (!S.napisy.length && !S.wrogowie.some(w => !w.pada && w.t < .34)) Nk.mow('szop', txt, d); }; // jeden dymek naraz i nigdy, gdy ktoś właśnie spada: wtedy powie to przy następnej okazji
  const luz = w => { Nk.przerwij(w); if (w.k === 'pudelko') w.wl = { lagodny: 1 }; }; // koniec ataku; pudełka można dotknąć, bije tylko jego sprężyna
  const GROT = 2.1; // co ile półszerokości pasa leży na nim grot (tak rysuje pas gra)
  function okno(k, s, przed = 0) { // pas razem z jadącą obręczą albo lecącą piłką: z tyłu znika po jednym grocie, a z przodu po jednym przybywa; s: ile drogi już za nią, przed: na ile przed nią leży znak (0: do końca)
    k.o ??= { x: k.x, y: k.y, n: max(1, Math.round((k.dl - 6) / (k.szer * GROT))), d: k.dl - 6 }; const o = k.o, D = o.d / o.n, a = max(0, min(o.n - 1, floor(s / D))), b = przed ? max(a + 1, min(o.n, Math.ceil((s + przed) / D))) : o.n; k.x = o.x + cos(k.kat) * a * D; k.y = o.y + sin(k.kat) * a * D; k.dl = (b - a) * D + 6;
  }
  function pilnuj() { // kogo cyklon, fala albo podmuch odciągnie od jego znaku, ten zaczyna atak od nowa
    for (const w of S.wrogowie) { if (w.pada) continue; if (w.k === 'pudelko' && !w.nkSpada /* zamrożone w podskoku najpierw spada na ziemię */) w.wl ||= { lagodny: 1 }; const q = w.wl; if (q && q.zn && hypot(w.x - q.zn.x, (w.y - q.zn.y) * FL) > 20) { luz(w); w.z = 0; w.co = 1; } }
  }

  /* ---------- karuzela ---------- */
  function uklad(p) { // największe koło, które całe leży na kaflach, jak najbliżej środka areny
    const ma = (x, y) => p.zbior.has(poleNa(x, y)), miesci = (x, y, r) => { for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI; if (!ma(x + cos(a) * r, y + sin(a) * r / FL)) return false; } return true; }; let naj = null, nk = -1e9;
    for (let dy = -100; dy <= 100; dy += 10) for (let dx = -80; dx <= 80; dx += 16) { const x = p.sr.x + dx, y = p.sr.y + dy; let r = R0; while (r > 116 && !miesci(x, y, r + 20)) r -= 6; const o = r * 2 - hypot(dx, dy * 1.2) - (miesci(x, y, r + 20) ? 0 : 400); if (o > nk) { nk = o; naj = { x, y, r }; } }
    p.kar = { ...naj, kat: 0, t: 0 };
  }
  const na = (k, q, o = 0) => hypot(q.x - k.x, (q.y - k.y) * FL) < k.r + o, naKole = q => Nk.st.k && na(Nk.st.k, q);
  const predkosc = () => { const s = Nk.st; return s.dk * s.moc * (s.szybko > 0 ? 1.65 : 1); };
  function wiez(o, k, a) { // kto szykuje atak, jedzie razem ze swoim znakiem na ziemi, a tuż przed ciosem zapiera się i stoi
    if (o.prz || o.skK !== undefined) return; /* widmo przed przelotem i ślimak przed pierwszym toczeniem trzymają się swojego czerwonego pasa */ const q = o.m && o.wl; if (!q || !q.zn) { if (q) o.wl = null; Nk.obroc(o, k.x, k.y, a); if (q) o.wl = q; if (o.nur && o.nur.b) { o.nur.b.x = o.x; o.nur.b.y = o.y; } /* błoto topielca jedzie razem z nim */ return; } if (q.stoi || Nk.wLocie(o)) return; const X = o.x - k.x, Y = (o.y - k.y) * FL, c = cos(a), s = sin(a), x = k.x + X * c - Y * s, y = k.y + (X * s + Y * c) / FL; if (!wolno(x, y)) return; q.zn.x += x - o.x; q.zn.y += y - o.y; o.x = x; o.y = y;
  }
  function kreci(dt) {
    const s = Nk.st, k = s.k; if (!k) return; if (!Nk.trwa) { s.faza = 'staje'; if (s.dz) s.dz.t = max(s.dz.t, s.dz.d); /* po walce dzwonek od razu odjeżdża */ }
    if (s.faza === 'jedzie') { s.v += (predkosc() - s.v) * min(1, dt * 2); if ((s.co -= dt) <= 0) dzwoni(); }
    else if (s.faza === 'dzwoni') { const t0 = s.t; s.t += dt; for (const t of [.02, .34, .66]) if (t0 < t && s.t >= t) dzw('nk_dzwonek'); s.v = s.v0 * (1 - wsp((s.t - .3) / (s.dT - .3))); if (s.t >= s.dT) szarpie(); }
    else s.v *= exp(-2.6 * dt); // wygrana: koło staje łagodnie
    if (s.szybko > 0) s.szybko -= dt; if (s.dz) { s.dz.t += dt; let h = 0; for (const f of [S.mag, ...S.wrogowie]) if (!f.pada && f.t > .34 && abs(f.x - k.x) < 34 + f.r) h = max(h, k.y - f.y + f.z + FIG[f.k][1] * FIG[f.k][3] * (f.sk || 1) + 8 - 112 + 26); k.wyz = (k.wyz || 0) + (h - (k.wyz || 0)) * min(1, dt * 9); } if (s.dz && s.dz.t > s.dz.d + .35) s.dz = null;
    if (s.szarp > 0) { s.szarp -= dt; for (const w of S.wrogowie) if (!s.byl.has(w) && zywy(w) && Nk.naZiemi(w) && na(k, w)) { s.byl.add(w); chwiej(w); if (!w.m.boss) { const X = w.x - k.x, Y = (w.y - k.y) * FL; pchnij(w, atan2(X * -s.dk / FL, Y * s.dk), 46 * hypot(X, Y) / k.r); } } }
    k.bieg = (k.bieg || 0) + s.v * dt * 4.4; if (abs(s.v) < .004) return; const a = s.v * dt; k.kat += a; for (const o of Nk.wszystko()) if (na(k, o.G || o)) wiez(o, k, a); for (const d of S.duszki) if (d.zyje > 0 && !(d.z > 9) && na(k, d)) Nk.obroc(d, k.x, k.y, a); // pomocnicy też jadą
    for (const l of [S.kregi, S.kaluze, S.sieci]) for (const q of l) if ((l === S.kaluze || q.typ === 'slad' || l === S.sieci && q.t >= 0) && na(k, q)) { const X = q.x - k.x, Y = (q.y - k.y) * FL; q.x = k.x + X * cos(a) - Y * sin(a); q.y = k.y + (X * sin(a) + Y * cos(a)) / FL; } // ślady, kałuże i sieci pająka na deskach jadą razem z nimi
  }
  function dzwoni(d = DZW_T) { const s = Nk.st; s.faza = 'dzwoni'; s.t = 0; s.dT = d; s.v0 = s.v; s.dz = { t: 0, d }; if (s.razy) powiedz('Karuzela zaraz zawróci!', 2); }
  function szarpie() {
    const s = Nk.st, k = s.k, m = S.mag, pierwszy = !s.razy++; s.faza = 'jedzie'; s.v = 0; s.co = s.coIle; if (pierwszy) return; s.dk *= -1; s.szarp = .3; s.byl = new Set(); dzw('nk_szarp'); trzes = max(trzes, 3); k.drga = S.t;
    if (na(k, m) && !m.idzie) bujnij(m, 22); if (na(k, S.szop)) bujnij(S.szop, 14); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + k.kat; kurz(k.x + cos(a) * k.r, k.y + sin(a) * k.r / FL, .5); }
  }
  function chwiej(w, d = CHW) { // potwór traci równowagę: przerywa to, co robił, i przez chwilę jest bezbronny
    if (w.kam > 0 || w.skor > 0 || w.prz && w.prz.leci || w.at && w.at.n0 === 'znik') return; // kamienny gargulec, ślimak w skorupie, widmo w przelocie i znikający hrabia nie tracą równowagi
    if (w.m.boss) { if (w.odp > S.t) return; w.odp = S.t + 6.5; w.chw = { t: 0, d: d * .75, z: w.z }; } else { luz(w); w.skacze = w.cel = w.prz = null; w.z = 0; w.chw = { t: 0, d }; if (w.k === 'pudelko' && !(w.otw > 0)) otworz(w); }
    if (!w.straz && !(w.skorupa > 0)) powiedz('Zachwiał się! Bij go!');
  }

  /* ---------- potwory ---------- */
  const pudelko = { // zamknięte jest twarde i drepcze za magiem; potem drży, wyskakuje na sprężynie i przez chwilę jest miękkie. Samo dotknięcie nie boli
    zachowaj(w, dt, wol, d) {
      if (w.otw > 0) { const t = w.otwD - w.otw; w.otw -= dt * wol; w.z = t < .34 ? 30 * sin(t / .34 * PI) : 0; w.a = 7 * sin(t * 9) * exp(-t * .8); if (t < .34 && t + dt * wol >= .34) { kurz(w.x, w.y, 1.2); dzw('stuk'); } if (w.otw <= 0) { w.z = w.a = 0; Nk.obraz(w); bujnij(w, 10); dzw('stuk', 1.3); w.co = los(1.2, 2); } return true; }
      const q = w.wl, r = RP * (w.du ? 1.3 : 1); if (!q || !q.zn) { w.co = (w.co ?? los(.8, 1.5)) - dt * wol * (d < r + 40 ? 1 : .5); if (w.co > 0) return false; const n = w.wl = { t: 0, lagodny: 1 }; n.zn = Nk.znakKola(w.x, w.y, r, PT, () => w.wl === n ? n.t : 99); dzw('nk_korba'); return true; }
      const t0 = q.t; q.t += dt * wol; const f = q.t / PT; w.a = 5 * f * sin(q.t * 44); w.z = 3 * abs(sin(q.t * 22)) * f; if (floor(q.t / .24) > floor(t0 / .24)) dzw('nk_korba'); if (q.t > PT - STOI) zaprzyj(w); if (q.t < PT) return true; const G = { x: q.zn.x, y: q.zn.y, r: r + 6 }; w.z = 0; luz(w); otworz(w); trafPole(G, w); S.kregi.push({ typ: 'slad', x: G.x, y: G.y, r: r * .8, t: 0, d: 1 }); return true;
    }
  };
  function zaprzyj(w) { if (w.wl.stoi) return; w.wl.stoi = 1; if (Nk.st.k && na(Nk.st.k, w)) kurz(w.x, w.y, .7); }
  function otworz(w) { w.otw = w.otwD = w.du ? 2.8 : 2.5; Nk.obraz(w, 'otw'); dzw('nk_spreza'); }
  const doBrzegu = (x, y, kat, naj = 900) => { let s = 0; while (s < naj && stoi(x + cos(kat) * (s + 10), y + sin(kat) * (s + 10))) s += 10; return s; };
  const foka = { // trzyma się z daleka, bierze piłkę na nos i rzuca po zaznaczonym pasie; piłka raz odbija się od brzegu, też po pasie
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl; if (!q) { if (w.klask > 0) { w.klask -= dt * wol; w.a = 5 * sin(w.klask * 16); if (w.klask <= 0) w.a = 0; return true; } w.co = (w.co ?? los(.6, 1.4)) - dt * wol; if (w.co > 0 || d > 340 || S.wrogowie.filter(f => f.k === 'foka' && !f.pada && f.wl).length > 1 /* najwyżej dwie celują naraz */) return false; const n = w.wl = { t: 0, kat }; n.zn = Nk.znakPasa(w.x, w.y, kat, doBrzegu(w.x, w.y, kat), 15, 1, () => w.wl === n ? n.t : 99); dzw('kwak'); return true; }
      q.t += dt * wol; w.a = -7 * strona(q.kat) * wsp(q.t / .5) + 1.5 * sin(q.t * 12); if (!q.stoi) q.zn.dl = doBrzegu(q.zn.x, q.zn.y, q.kat); if (q.t > 1 - STOI) zaprzyj(w); if (q.t < 1) return true; pilka(w, q.kat, q.zn); luz(w); bujnij(w, 14 * strona(q.kat)); w.klask = 1; w.co = los(.7, 1.4); return true;
    }
  };
  function pilka(w, kat, zn, v = 230 * (1 + egz('kulV') / 100) + KUL_PLUS) { // pierwszy pas jest ten z celowania; pas po odbiciu pokazuje się w chwili rzutu, czyli długo przed piłką
    kulka(w, kat, 1); const k = S.kulki[S.kulki.length - 1], f = 1 / hypot(cos(kat), sin(kat) * 1.25), p = k.pil = { o: 0, t: 0, d: 0, s: 0, byl: new Set(), zn, x: zn.x, y: zn.y, vx: cos(kat) * v * f, vy: sin(kat) * v * f }; dzw('nk_pilka');
    const q = { x: p.x, y: p.y, vx: p.vx, vy: p.vy }; let t = 0; while (t < 3 && !Nk.odbij(q, 1 / 60, 6)) { q.x += q.vx / 60; q.y += q.vy / 60; t += 1 / 60; } p.d = t; const jest = () => Nk.trwa && S.kulki.includes(k); zn.za = () => jest() && !p.o ? .82 : 99; k.x = p.x; k.y = p.y; k.vx = k.vy = 0;
    if (t > .7) { const K = atan2(q.vy, q.vx), dl = min(DRUGI, doBrzegu(q.x, q.y, K)); if (dl > 60) { p.q = q; p.d2 = (dl - 8) / hypot(q.vx, q.vy); p.zn2 = Nk.znakPasa(q.x, q.y, K, dl, 15, t, () => jest() ? min(p.o ? 9 : p.s, t * .82) : 99); } }
  }
  function lotPilki(k, dt) { // leci po pasie, raz się odbija i wraca po drugim pasie, a po drodze obija też potwory
    const p = k.pil; dt ||= 1 / 60; p.t += dt; p.s += dt; const pyl = () => { kurz(k.x, k.y, .6); return false; }; if (!Nk.trwa) return pyl();
    if (!p.o && p.s >= p.d) { if (!p.q) return pyl(); p.o = 1; p.s -= p.d; Object.assign(p, p.q); p.byl.clear(); dzw('nk_pilka'); kurz(p.x, p.y, .5); } if (p.o && p.s >= p.d2) return pyl();
    k.t = min(k.t, .8); k.x = p.x + p.vx * p.s; k.y = p.y + p.vy * p.s; k.z = 20 + 44 * exp(-6 * p.t) + 12 * abs(sin(p.t * 6)); okno(p.o ? p.zn2 : p.zn, hypot(k.x - p.x, k.y - p.y) - 42);
    for (const w of S.wrogowie) if (zywy(w) && !w.kukla && !p.byl.has(w) && (w !== k.kto || p.o) && hypot(k.x - w.x, (k.y - w.y) * 1.4) < w.r + 8) { p.byl.add(w); traf(w, w.max * (w.m.boss ? .01 : w.du ? .08 : .22), sign(p.vx) || 1); if (!w.pada && !w.m.boss) { pchnij(w, atan2(p.vy, p.vx), 40); if (w === k.kto) chwiej(w, .9); } dzw('nk_pilka'); }
    return true;
  }
  const balonik = { // płynie powoli i kołysze się; nic nie robi, tylko pcha się na maga
    zachowaj(w, dt, wol, d, kat) {
      const v = w.m.krok * wol * dt, t = w.pl = (w.pl ?? los(0, 6)) + dt * wol, ku = kat + .75 * sin(t * 1.3); w.a = 6 * sin(t * 2.1); w.z = 5 + 3 * sin(t * 2.7); if (w.odsk > 0) w.odsk -= dt; const z = w.odsk > 0 ? -2.4 : 1;
      for (const o of [0, .7, -.7, 1.5, -1.5]) { const x = w.x + cos(ku + o) * v * z, y = w.y + sin(ku + o) * v * z * .8; if (wolno(x, y) && S.wrogowie.every(q => q === w || q.pada || hypot(x - q.x, (y - q.y) * FL) > (q.r + w.r) * .8 || hypot(x - q.x, (y - q.y) * FL) > hypot(w.x - q.x, (w.y - q.y) * FL))) { w.x = x; w.y = y; break; } }
      if (d < (w.r + S.mag.r) * .88) w.odsk = .7; return true;
    }
  };
  function odrzuc(w) { // kogo boss trafi z bliska, ten odlatuje, więc nie obrywa zaraz drugi raz
    const m = S.mag, k = m.x === w.x && m.y === w.y ? los(0, 6.28) : atan2(m.y - w.y, m.x - w.x); for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const x = w.x + cos(k + o) * 136, y = w.y + sin(k + o) * 106; if (wolno(x, y)) { Nk.skok(m, { x, y, d: .42, h: 40 }); return; } }
  }
  function peknij(w, kier) { // pęka: podmuch odpycha wszystkich, a z dużego zostają dwa małe
    const s = Nk.st, m = S.mag, r = RB * (w.maly ? .62 : w.du ? 1.3 : 1), y0 = w.y - w.z - 46 * (w.sk || 1); w.sk = .001; w.r = .1; S.kregi.push({ typ: 'wiatr', x: w.x, y: w.y, r: r * .8, t: 0, d: .5 }); dzw('nk_pek'); trzes = max(trzes, w.maly ? 1 : 3);
    for (const [i, n] of [[-1, 'strzep1'], [1, 'strzep2']]) s.strz.push({ n, x: w.x + i * 8, y: w.y, z: w.y - y0, vx: i * los(50, 95), vz: los(90, 150), o: 0, vo: i * los(3, 6), t: 0, sk: w.maly ? .55 : w.du ? 1.4 : 1 });
    for (const o of S.wrogowie) if (o !== w && zywy(o) && odl(o, w) < r + o.r * .5) { const k = atan2(o.y - w.y, o.x - w.x); pchnij(o, k, w.maly ? 40 : 90); if (!w.maly && !o.m.boss && Nk.naZiemi(o)) chwiej(o, .7); }
    if (odl(m, w) < r && !m.pada && !Nk.wLocie(m)) s.pch = { k: atan2(m.y - w.y, m.x - w.x), t: 0, ile: w.maly ? 34 : 84 };
    if (!w.maly) for (const q of w.du ? [-1, 0, 1] : [-1, 1]) { wrog('balonik', w.x, w.y, .3, 1); const g = S.wrogowie[S.wrogowie.length - 1]; g.zGruzu = q || .2; g.maly = g.wst = 1; /* wst: mały już nie wraca (Nieumarli), wraca tylko ten duży */ g.sk = .66; g.r *= .66; g.hp = g.max *= .3; g.m = { ...g.m, krok: g.m.krok * 1.35, mon: 0 }; g.waga = .5; }
  }

  /* ---------- boss: bicz, obręcze, karuzela i baloniki ---------- */
  const LAPA = [-42, -51], skad = w => ({ x: w.x - 42, y: w.y + 5 }); // gdzie na figurce jest łapa z biczem i miejsce na ziemi, z którego bije
  function strzel_(w, G) { // bicz trafia w cały zaznaczony pas; potwory po drodze też
    Nk.st.bicze.push({ w, G, t: 0, d: .42 }); dzw('nk_bat'); trzes = max(trzes, 4); for (let i = 1; i < 6; i++) kurz(G.x + cos(G.kat) * G.dl * i / 5.2, G.y + sin(G.kat) * G.dl * i / 5.2, .45); S.kregi.push({ typ: 'blysk', x: G.x + cos(G.kat) * G.dl, y: G.y + sin(G.kat) * G.dl, r: 24, t: 0, d: .25 }); trafPole(G, w, G.lzej ? 0 : 1); for (const o of [...S.wrogowie]) if (o !== w && zywy(o) && wPolu(G, o)) traf(o, o.max * (o.m.boss ? .03 : .3), strona(G.kat)); bujnij(w, -12 * strona(G.kat));
  }
  function obrecz(x, gora, za) { // obręcz toczy się przez całą arenę; pali tylko jej brzeg, środkiem można przejść
    const p = S.mapa[S.nr], k = gora ? 1 : -1; let a = p.sr.y, b = a; for (; stoi(x, a - 10) && a > p.sr.y - 420; a -= 10); for (; stoi(x, b + 10) && b < p.sr.y + 420; b += 10); const dl = b - a; if (dl < 200) return false; const o = { x, y0: gora ? a : b, k, dl, za, t: 0, s: 0, byl: new Set() }; Nk.st.obr.push(o);
    o.zn = [-1, 1].map(q => Nk.znakPasa(x + q * OFF, o.y0 - k * 12, k * PI / 2, dl + 6, 13, za, () => Nk.trwa && !o.kon ? min(o.t, za * .82) : 99)); for (const q of o.zn) okno(q, 0, PRZED); return true;
  }
  const rzucObrecz = (x, gora, za) => { const p = S.mapa[S.nr], z = sign(p.sr.x - x) || 1; for (let i = 0; i < 5; i++) if (obrecz(x + z * i * 45, gora, za)) return; }; // przy samym brzegu pas przesuwa się do środka areny
  function tocza(dt) {
    const s = Nk.st, m = S.mag, gasna = !Nk.trwa || !S.wrogowie.some(w => w.k === 'dyrektor' && !w.pada); /* bez dyrektora obręcze od razu gasną, także gdy obok żyje drugi boss */ s.obr = s.obr.filter(o => { o.t += dt; if (gasna) o.kon ||= .001; if (o.kon) { o.kon += dt; return o.kon < .35; } if (o.t < o.za) return true; const s0 = o.s; o.s = (o.t - o.za) * OBR_V; if (s0 <= 0) dzw('ogien'); o.y = o.y0 + o.k * o.s; for (const q of o.zn) okno(q, o.s - 22, PRZED + 22); if (o.s >= o.dl) { o.kon = .001; kurz(o.x, o.y, 1); return true; }
      const traf_ = f => { const q = (f.y - o.y0) * o.k; return q > -8 && q < o.dl + 6 /* za końcem śladów już nie pali */ && abs(q - o.s) < 20 && abs(abs(f.x - o.x) - OFF) < 22; }; if (!o.byl.has(m) && !Nk.wLocie(m) && traf_(m)) { o.byl.add(m); Nk.rani('obrecz', { x: o.x, y: o.y }); } for (const w of [...S.wrogowie]) if (zywy(w) && !w.m.boss && !o.byl.has(w) && traf_(w)) { o.byl.add(w); podpal(w, 2, 6); traf(w, w.max * .3, 1); } return true; });
  }
  const ataki = {
    bicz(w, a) { // długi prosty strzał w stronę maga; w drugiej fazie dwa razy
      const m = S.mag, ZA = 1; if (!a.G) { const o = skad(w), t0 = a.t; a.G = { ...o, kat: atan2(m.y - o.y, m.x - o.x), dl: 330, szer: 26, t0 }; const G = a.G; Nk.znakPasa(G.x, G.y, G.kat, G.dl, G.szer, ZA, () => w.at === a && a.G === G && !G.b && !w.pada ? a.t - t0 : 99); dzw('zryw'); }
      const G = a.G, u = a.t - G.t0; if (u < ZA) { w.a = -6 * strona(G.kat) * wsp(u * 2); return false; } if (!G.b) { G.b = 1; w.a = 0; strzel_(w, G); } if (u < ZA + .5) return false; if (druga(w) && !a.nr) { a.nr = 1; a.G = null; return false; } return true;
    },
    zamach(w, a) { // ćwierć koła: trzy trzaski po kolei, stać można między pasami; w drugiej fazie bicz wraca przez te przerwy
      const m = S.mag; if (!a.l) { const o = skad(w), z = random() < .5 ? -1 : 1, k = atan2(m.y - o.y, m.x - o.x), l = [[-1, .95], [0, 1.2], [1, 1.45]]; if (druga(w)) l.push([.5, 2.35, 1.5], [-.5, 2.6, 1.55]); a.t0 = a.t; dzw('zryw');
        a.l = l.map(([n, za, od = 0]) => { const kat = k + z * n * .6, G = { x: o.x + cos(kat) * 46, y: o.y + sin(kat) * 46, kat, dl: 205, szer: 23, za, lzej: 1 }; Nk.znakPasa(G.x, G.y, kat, 205, 23, za - od, () => w.at === a && !w.pada ? a.t - a.t0 - od : 99); return G; }); }
      const u = a.t - a.t0; for (const G of a.l) if (!G.b && u >= G.za) { G.b = 1; strzel_(w, G); } w.a = u < .95 ? -5 * strona(a.l[1].kat) * wsp(u * 2) : 0; return u > a.l[a.l.length - 1].za + .5;
    },
    obrecze(w, a) { if (!a.k) { a.k = 1; a.t0 = a.t; const m = S.mag; bujnij(w, 14); dzw('nk_bat'); rzucObrecz(m.x + los(-34, 34), m.y > S.mapa[S.nr].sr.y - 120, 1.1); } return a.t - a.t0 > 1.5; },
    dwie(w, a) { // druga obręcz jedzie obok, z przeciwnej strony i dopiero po chwili, więc naraz nie ma ośmiu kresek
      const daj = (x, g) => { bujnij(w, 14); dzw('nk_bat'); rzucObrecz(x, g, 1.1); }; if (!a.k) { a.k = 1; a.t0 = a.t; const m = S.mag; a.x = m.x + los(-20, 20); a.x2 = a.x + 170 * (sign(S.mapa[S.nr].sr.x - m.x) || 1); daj(a.x, 1); } if (a.k < 2 && a.t - a.t0 > 1) { a.k = 2; daj(a.x2, 0); } return a.t - a.t0 > 2.8;
    },
    szybciej(w, a) { // strzela z bicza i karuzela pędzi, a on rzuca piłkami dookoła; czerwone koło pod nim pokazuje, skąd zaraz wyskoczą, i gaśnie, gdy piłki z niego wylecą
      const s = Nk.st; if (!a.k) { a.k = 1; a.n = 0; a.t0 = a.t; s.szybko = 5; if (s.faza === 'jedzie') s.co = max(s.co, 4); bujnij(w, 14); dzw('nk_bat'); dzw('zryw', 1.3); } const u = a.t - a.t0; w.a = u < .75 ? 3 * sin(u * 30) * u : 0; const KIEDY = [.75, 2.15, 9], c0 = [0, 1.4, 9][a.n]; if (u >= c0 && a.zn !== a.n) { a.zn = a.n; Nk.znakKola(w.x, w.y, 110, .75, () => { const q = a.t - a.t0 - c0; return w.at === a && !w.pada && q < 1.45 ? min(q, .74) : 99; }); } if (u >= KIEDY[a.n]) { a.n++; kulkiKolo(w, druga(w) ? 8 : 6, 104); bujnij(w, 10); } return u > 2.9;
    },
    baloniki(w, a) { if (!a.k) { a.k = 1; bujnij(w, 14); dzw('dar'); if (S.wrogowie.filter(q => !q.pada && q.k === 'balonik').length < 4) for (const z of [-1, 1]) { const c = Nk.wolneObok(w.x + z * 110, w.y + 20); wrog('balonik', c.x, c.y, .3); } } return a.t > 1; }
  };

  /* ---------- rysowanie ---------- */
  const LAMP = 18;
  function rysKaruzele(k) { // nieruchoma obręcz z lampkami, a w niej obracające się koło; światełka biegną w tę stronę, w którą kręci się koło, a przy dzwonku mrugają
    const s = Nk.st, e = o1(k.t * 4), dr = k.drga && S.t - k.drga < .5 ? 2.4 * exp(-(S.t - k.drga) * 8) * sin((S.t - k.drga) * 50) : 0, r = k.r * (.3 + .7 * odb(k.t)), y = k.y - 5, R = r + 9; if (e <= 0) return; const el = (y, r, kol, al) => { g.globalAlpha = al * e; g.fillStyle = kol; g.beginPath(); g.ellipse(k.x, y, r, r / FL, 0, 0, 7); g.fill(); };
    el(k.y + 5, r + 20, '#060308', .5); el(k.y + 3, r + 15, '#150d10', 1); el(k.y, r + 15, '#33242a', 1); el(k.y, r + 3, '#060308', 1); g.globalAlpha = 1; Nk.plasko('nk_karuzela', k.x + dr, y + 1, 2 * r, { kat: k.kat + (1 - wsp(k.t)) * 2.4, al: e, sp: 1 / FL });
    const jedzie = s.k === k ? o1(abs(s.v) / .3) : 0, dzwoni = s.k === k && s.dz && s.dz.t < s.dz.d; for (let i = 0; i < LAMP; i++) { const a = i / LAMP * 2 * PI, X = k.x + cos(a) * R, Y = k.y - 1 + sin(a) * R / FL, j = e * (dzwoni ? .55 + .45 * sin(S.t * 18) : jedzie * max(0, cos(3 * a - (k.bieg || 0))) ** 3); g.globalAlpha = e; g.fillStyle = '#120a0c'; g.beginPath(); g.ellipse(X, Y + 1, 4.6, 3.4, 0, 0, 7); g.fill(); g.fillStyle = '#6b4a24'; g.beginPath(); g.arc(X, Y - 1, 3.1, 0, 7); g.fill(); if (j > .06) { g.globalAlpha = j; g.fillStyle = '#ffd48a'; g.beginPath(); g.arc(X, Y - 1, 3.1, 0, 7); g.fill(); blaskP(X, Y - 1, 17, '#ffab4a', .5 * j); } } g.globalAlpha = 1;
  }
  function rysDzwonek(k, z) { // zjeżdża nad środek koła, kołysze się i odjeżdża w górę
    const we = wsp(z.t / .28), wy = wsp((z.t - z.d) / .35), h = 112 + (k.wyz || 0) + 90 * (1 - we) + 110 * wy, i = I.nk_dzwonek, w = 34, H = w * i.height / i.width; g.save(); g.globalAlpha = we * (1 - wy); g.translate(k.x, k.y - h - H / 2); g.rotate(.5 * sin(z.t * 15) * o1(z.t * 6) * (1 - .5 * wy)); g.drawImage(i, -w / 2, 0, w, H); g.restore();
  }
  function rysObrecz(o) { // sama obręcz bez stopki, a na niej małe, spokojne płomienie z klatek gry
    const i = I.nk_obrecz, we = wsp((o.t - o.za + .35) / .35), wy = o.kon ? wsp(o.kon / .35) : 0, al = we * (1 - wy), W = 138, sh = i.height * .735, H = 118, y = (o.y ?? o.y0) + 6 - 3 * abs(sin(o.s / 26)); if (al <= 0) return; g.save(); g.globalAlpha = al; g.translate(o.x, y); g.rotate(.05 * sin(o.s / 40)); g.scale(1, 1 - .5 * wy); g.drawImage(i, 0, 0, i.width, sh, -W / 2, -H, W, H);
    const f = I.ogien_k; for (let n = 0; n < 11; n++) { const a = n / 11 * 2 * PI + .3, x = cos(a) * W * .385, Y = -H * .5 + sin(a) * H * .44, kl = (floor(S.t * 10) + n * 3) % 8, q = 36 + n % 3 * 5; g.drawImage(f, kl % 4 * 288, floor(kl / 4) * 384, 288, 384, x - q / 2, Y - q * 1.08, q, q * 1.333); } g.restore();
  }
  function rysGwiazdki(w) { // trzy małe złote gwiazdki krążą nad głową tego, kto się chwieje: teraz obrywa najmocniej
    const c = w.chw, we = odb(c.t / .22) * wsp((c.d - c.t) / .25), y = w.y - w.z - skala(w) * FIG[w.k][1] - 9, x = w.x; if (we <= 0) return; g.save(); g.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const a = c.t * 5 + i * 2.1, p = sin(a), r = (6.2 + 1.3 * p) * we; g.globalAlpha = .75 + .25 * p; g.beginPath(); for (let n = 0; n < 10; n++) { const b = n * PI / 5 - PI / 2, q = n % 2 ? r * .46 : r; g.lineTo(x + cos(a) * 21 + cos(b) * q, y + p * 6 + sin(b) * q); } g.closePath(); g.strokeStyle = '#2a1606'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#ffd05a'; g.fill(); } g.restore();
  }
  function rysBicz(b) { // bicz wystrzela z łapy, faluje i wraca
    const i = I.nk_bicz, f = b.t / b.d, w = b.w, G = b.G, x0 = w.x + LAPA[0], y0 = w.y + LAPA[1] - w.z, z = f < .22 ? 1 - (1 - f / .22) ** 2 : f < .5 ? 1 : max(0, 1 - ((f - .5) / .5) ** 1.6), X = x0 + (G.x + cos(G.kat) * G.dl - x0) * z, Y = y0 + (G.y + sin(G.kat) * G.dl - 4 - y0) * z, L = hypot(X - x0, Y - y0); if (L < 12) return; const h = 20, kr = 6, n = Math.ceil(L / kr);
    g.save(); g.translate(x0, y0); g.rotate(atan2(Y - y0, X - x0)); for (let q = 0; q < n; q++) { const u = q / n; g.drawImage(i, i.width * u, 0, i.width / n + 1, i.height, q * kr, 13 * (1 - f) * sin(u * 8 - b.t * 40) * sin(u * PI) - h / 2, kr + .6, h); } g.restore();
  }

  return {
    id: 'cyrk', nazwa: 'Nocny cyrk', opis: 'Karuzela wozi ciebie i potwory.', koniec: 'Koniec przedstawienia', lad: 1, dol: '#07030a',
    teren: { duze: { maszt: 190, konik: 150, budka: 124, obrecz_st: 136, klatka: 164 }, srednie: { beben: 118, maczugi: 116, podest: 122 }, male: { pilka_st: 88, but: 80, lina: 96, gwiazda: 82 }, barwy: { dal: [108, 92, 122], bok: ['#0a0509', '#30191f'], cien: [.18, .56] } },
    obrazki: ['karuzela', 'obrecz', 'pilka', 'strzep1', 'strzep2', 'dzwonek', 'bicz'],
    miejsca: [
      'stol',
      { c: 3, j: 5, fale: [['!pudelko'], ['pudelko', 'pudelko']], druga: Array(3).fill(['pudelko', 'pudelko']) }, // najłatwiejsza arena: najwyżej dwa naraz
      { c: 3, j: 5, fale: [['!foka'], ['foka', 'foka', 'pudelko', 'pudelko']] },
      { c: 3, j: 6, fale: [['!balonik'], ['balonik', 'balonik', 'foka', 'pudelko']], druga: [['balonik', 'pudelko', 'pudelko', 'foka'], ['+foka', 'balonik', 'balonik', 'pudelko']] },
      'stol',
      { c: 3, j: 6, fale: [['dyrektor']], boss: 1 }
    ],
    potwory: {
      pudelko: { nazwa: 'Pudełko', fig: [90, 160.3, 86, .32], spod: [90, 202], stany: { otw: [90.5, 259.2, 85.5, 1] }, kol: '#a8402a', dobil: 'Pudełko miało dla ciebie niespodziankę.', m: { ruch: 'kolysz', mon: 3, hp: 54, krok: 35, czeka: .1, h: 7, waga: 1.3, dystans: 50 }, ...pudelko },
      foka: { nazwa: 'Foka', fig: [101.5, 181.4, 97.5, .32], spod: [102, 219], kol: '#6a7a8a', dobil: 'Foka chciała tylko pograć w piłkę.', poc: 'pilka', m: { ruch: 'kolysz', mon: 3, hp: 62, krok: 34, czeka: .25, h: 6, waga: 1.3, dystans: 150 }, ...foka },
      balonik: { nazwa: 'Balonik', fig: [88, 250.1, 84, .32], spod: [88, 285], kol: '#b8483a', dobil: 'Balonik pękł ze śmiechu.', m: { ruch: 'zawis', mon: 3, hp: 56, krok: 43, czeka: .3, h: 8, waga: .8 }, ...balonik },
      dyrektor: { nazwa: 'Dyrektor cyrku', fig: [222, 377.9, 196, .3], spod: [222, 436], kol: '#a02a2a', dobil: 'Dyrektor ukłonił się i zwinął bicz.', poc: 'pilka', m: { ruch: 'kolysz', mon: 55, hp: 22000, krok: 19, czeka: .25, h: 5, waga: 3.4, promien: 80, dystans: 125, boss: 1, co: 2.05, ataki: ['bicz', 'obrecze', 'szybciej', 'zamach', 'baloniki'] }, faza2: { zly: 1, atak: 'dwie', mow: 'Karuzela oszalała!' } }
    },
    ataki,
    zrodla: { obrecz: { img: 'obrecz', dobil: 'Przez obręcz skacze się środkiem.' } },
    dzwieki: {
      dzwonek: () => { ton(1480, 1470, .5, .05); ton(2960, 2930, .28, .022); ton(4300, 4260, .12, .01); }, szarp: () => { ton(120, 60, .16, .16); szmer(900, 2, .12, .1); szmer(1700, 3, .05, .08, .05); }, korba: () => { szmer(2200, 5, .02, .06); ton(640, 560, .03, .02, 'triangle'); },
      spreza: () => { for (let i = 0; i < 4; i++) ton(210 + 120 * i, 330 + 150 * i, .07, .05, 'triangle', i * .05); szmer(1500, 1.5, .04, .1); }, pilka: () => { ton(260, 150, .09, .1, 'triangle'); szmer(700, 1.2, .03, .06); }, pek: () => { szmer(1800, .6, .06, .3); ton(420, 90, .08, .12, 'triangle'); }, bat: () => { wiew(500, 1900, 3600, 1, .16, .1); szmer(3600, .7, .05, .32, .13); szmer(1500, .8, .06, .2, .14); }
    },
    ang: {
      'Nocny cyrk': 'Night circus', 'Karuzela wozi ciebie i potwory.': 'The carousel carries you and the monsters.', 'Koniec przedstawienia': 'The show is over', 'Pudełko': 'Jack-in-the-box', 'Foka': 'Seal', 'Balonik': 'Balloon', 'Dyrektor cyrku': 'Ringmaster',
      'Pudełko miało dla ciebie niespodziankę.': 'The box had a surprise for you.', 'Foka chciała tylko pograć w piłkę.': 'The seal only wanted to play ball.', 'Balonik pękł ze śmiechu.': 'The balloon burst out laughing.', 'Dyrektor ukłonił się i zwinął bicz.': 'The ringmaster bowed and rolled up his whip.', 'Przez obręcz skacze się środkiem.': 'You jump through the middle of a hoop.',
      'Karuzela zaraz zawróci!': 'The carousel will turn back!', 'Zachwiał się! Bij go!': 'It lost its balance! Hit it!', 'Bij, gdy się otworzy!': 'Hit it when it opens!', 'Karuzela oszalała!': 'The carousel has gone mad!'
    },
    haki: {
      uklad,
      plansza() { Object.assign(Nk.st, { k: null, v: 0, v0: 0, dk: 1, moc: .55, co: CO, coIle: CO, faza: 'stoi', t: 0, dT: DZW_T, szybko: 0, szarp: 0, byl: new Set(), razy: 0, dz: null, obr: [], strz: [], bicze: [], pch: null, tw: 0 }); },
      start(p) { const s = Nk.st; s.k = p.kar; s.dk = random() < .5 ? 1 : -1; s.moc = p.boss ? .6 : [0, .5, .58, .62][p.nr] || .58; s.coIle = p.nr === 1 ? 7.5 : CO; s.razy = 0; s.v = 0; dzwoni(1.1); },
      krok(dt) {
        const s = Nk.st; for (const p of S.mapa) if (p.kar && p.kar.t < 1 && p.stan !== 'czeka' && p.kafle.every(k => k.stan === 'lezy')) { p.kar.t = min(1, p.kar.t + dt / .85); if (p.kar.t >= 1) dzw('kuje', .6); }
        tocza(dt); s.bicze = s.bicze.filter(b => (b.t += dt) < b.d && !b.w.pada); s.strz = s.strz.filter(q => { q.t += dt; q.vz -= 260 * dt; q.z = max(0, q.z + max(q.vz, -70) * dt); q.vx *= exp(-1.6 * dt); q.x += (q.vx + (q.z ? 26 * sin(q.t * 6 + q.vo) : 0)) * dt; if (q.z) q.o += q.vo * dt; return q.t < 1.5; });
        if (s.pch) { const q = s.pch, u = min(1, q.t / .28); q.t += dt; const v = min(1, q.t / .28), e = (wsp(v * .5 + .5) - wsp(u * .5 + .5)) * 2 * q.ile; Nk.niesie(S.mag, cos(q.k) * e, sin(q.k) * e * .75); if (v >= 1) s.pch = null; }
      },
      walka(dt, p) { pilnuj(); const s = Nk.st, m = S.mag, B = p.boss && Nk.szef(); if (B && m.hp < s.hp && !m.pada && !Nk.wLocie(m) && odl(B, m) < 92) odrzuc(B); s.hp = m.hp; if (p.boss) { const c = B && druga(B) ? 3 : CO; if (c < s.coIle) s.co = min(s.co, 2); s.coIle = c; } }, // karuzela szaleje tylko, póki dyrektor stoi
      po(dt) { kreci(dt); },
      wrog(w, dt) { const c = w.chw; if (!c) return false; c.t += dt; if (c.t >= c.d) { w.chw = null; w.a = 0; return false; } if (w.k === 'pudelko' && w.otw > 0) { w.otw = max(w.otw - dt, 1); w.z = c.t < .34 ? 30 * sin(c.t / .34 * PI) : 0; } if (c.z) w.z = c.z * max(1 - c.t / .14, 1 - (c.d - c.t) / .14, 0); /* boss zatrzymany w podskoku staje na ziemi, a potem kończy atak */ w.a = 15 * sin(c.t * 10.5) * (1 - c.t / c.d) ** .6; return true; },
      trafiony(w, ile) { if (w.k === 'pudelko' && !(w.otw > 0)) { const s = Nk.st; if (S.t > s.tw) { s.tw = S.t + .3; dzw('tarcza'); } powiedz('Bij, gdy się otworzy!'); return ile * .35; } if (!w.chw) return ile; if (!(w.zlIsk > S.t)) { w.zlIsk = S.t + .3; iskierki(w, ['#ffd48a', '#ffab4a'], 3); } return ile * (w.m.boss ? 2 : 2.5); }, // zachwiany potwór obrywa dużo mocniej
      zabity(w, kier) { if (w.chw && !w.maly && !w.m.boss) w.zam.push(1); /* pokonany, gdy się chwieje: moneta więcej */ if (w.k === 'balonik') peknij(w, kier); },
      kula(k, moja, dt) { return moja || !k.pil || lotPilki(k, dt); },
      rys(lista, wi) {
        const s = Nk.st; for (const p of S.mapa) if (p.kar && p.kar.t > 0 && wi(p.kar.x, p.kar.y, p.kar.r)) rysKaruzele(p.kar); if (s.dz && s.k) lista.push([s.k.y + 4, () => rysDzwonek(s.k, s.dz)]);
        for (const o of s.obr) if (o.t > o.za - .35) { const y = o.y ?? o.y0; rysCien(o.x, y, 0, 30); blaskP(o.x, y, 88, '#ff8a2a', .5 * (o.kon ? 1 - o.kon / .35 : 1)); lista.push([y, () => rysObrecz(o)]); } for (const b of s.bicze) lista.push([max(b.w.y, b.w.y + sin(b.G.kat) * b.G.dl) + 6, () => rysBicz(b)]);
        for (const w of S.wrogowie) if (w.k === 'foka' && w.wl && !w.pada) { const e = odb(w.wl.t / .3), y = w.y - w.z - 72 * (w.sk || 1) * (w.zl ? 1.18 : 1); lista.push([w.y + .1, () => obr('nk_pilka', w.x + 5 + w.a * 1.1, y - 3 * abs(sin(w.wl.t * 9)), 34 * e, 1, 1, w.wl.t * 5)]); }
        for (const w of S.wrogowie) if (w.chw && !w.pada) lista.push([w.y + 30, () => rysGwiazdki(w)]);
        for (const q of s.strz) { rysCien(q.x, q.y, q.z, 9 * q.sk); lista.push([q.y, () => obr('nk_' + q.n, q.x, q.y - q.z - 6, 36 * q.sk, o1((1.5 - q.t) * 3), 1, q.o)]); }
      }
    }
  };
})());
