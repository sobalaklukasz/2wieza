/* Nowa kraina „Zaczarowana biblioteka” (tryb testowy, silnik: nowekr.js, opis pól i haków: robocze/NOWE_KRAINY.md).
   Mechanika: na arenie leżą dwie otwarte księgi z wirem; kto wejdzie w jedną, wychodzi drugą i idzie dalej w tę samą stronę: mag, potwory, czary i pociski. Potwór wychodzi oszołomiony. Wir porywa też za magiem najwyżej dwa potwory stojące blisko księgi (porywa) i mocno nimi rzuca. Między falami księgi zamykają się i przenoszą gdzie indziej.
   Księgi leżą w Nk.st.ks (kolejność to obieg: pierwsza prowadzi do drugiej, ostatnia do pierwszej), kto właśnie przechodzi, ma pole ksT, pociski w środku czekają w Nk.st.kule, plamy atramentu i pyłu w Nk.st.plamy.
   Zasada ciosów: każdy cios ląduje na czerwonym znaku, który widać aż do trafienia (pasLotu, naPasie). Kto wychodzi z księgi albo spada po cyklonie, ma wl.lagodny i nie rani dotykiem. */
Nk.dodaj((() => {
  const SZ = 124, SK = SZ / 140, PX = 4 * SK, PY = 47 * SK, WIR = 36, WCH = .17, SEN = 1.5, PORWIE = 190; // SZ: szerokość otwartej księgi, PX, PY: gdzie jest przód księgi względem środka wiru, WIR: promień wiru, WCH: ile sekund się w nim tonie, SEN: jak długo księgi odpoczywają po magu, PORWIE: z jak daleka wir porywa potwory za magiem
  const wsp = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, o1 = t => max(0, min(1, t)), wKole = (o, b, r) => hypot(o.x - b.x, (o.y - b.y) * FL) < r, tu = () => S.mapa[S.nr], druga = w => w.hp < w.max / 2;

  /* ---------- księgi: spadają zamknięte, otwierają się, a potem budzi się w nich wir ---------- */
  function miejsce(p, inne, r = 270) { // wolny środek kafla: daleko od innych ksiąg i od wejścia, nie pod magiem, ale razem z inną księgą na jednym ekranie
    const m = S.mag; let naj = null, nk = -1e9; for (const k of Nk.wewn(p)) {
      const x = hx(k.c), y = hy(k.j), dm = hypot(x - m.x, y - m.y); if (dm < 115 || [p.we, p.wy].some(q => hypot(q.x - x, q.y - y) < 120)) continue; let s = random() * 90 - max(0, abs(x - m.x) - 170) * 3 - max(0, abs(y - m.y) - 330) * 2;
      for (const b of inne) { const dx = abs(b.x - x), o = hypot(dx, b.y - y); s -= max(0, r - o) * 4 + max(0, dx - 262) * 3 + max(0, o - 430) * 1.5; } for (const w of S.wrogowie) if (!w.pada && (w.m.boss || w.t < .34) && hypot(w.x - x, w.y - y) < 130) s -= 250; if (Nk.st.bylo.some(q => hypot(q.x - x, q.y - y) < 40)) s -= 160; if (s > nk) { nk = s; naj = { x, y }; }
    } return naj || Nk.wolneObok(p.sr.x, p.sr.y);
  }
  const dodaj = (q, op) => { const b = { ...q, f: 'leci', t: -op, moc: 0, kat: random() * 6, bl: -9, cz: -9 }; Nk.st.ks.push(b); return b; }, faza = (b, f) => { b.f = f; b.t = 0; };
  const otwarte = () => Nk.st.ks.filter(b => b.f === 'jest'), dokad = b => { const l = otwarte(), i = l.indexOf(b); return i < 0 || l.length < 2 ? null : l[(i + 1) % l.length]; }, dziala = b => b.moc > .75 && b.f === 'jest' && !b.zaj && !b.pluje;
  const goscie = () => S.wrogowie.some(w => w.ksT && w.ksT.za), wejscie = (o, r = WIR) => { if (!Nk.trwa || Nk.czasStoi() || Nk.st.sen > 0) return null; for (const b of Nk.st.ks) if (dziala(b) && wKole(o, b, r)) { const c = dokad(b); if (c && dziala(c)) return [b, c]; } return null; };
  function przenies(p, l = Nk.st.ks) { // zamykają się i lecą nisko na nowe miejsca
    const s = Nk.st, zost = s.ks.filter(b => !l.includes(b)); s.bylo = l.map(b => ({ x: b.x, y: b.y })); for (const b of l) if (b.f === 'jest' || b.f === 'otw') { faza(b, 'zam'); b.do = miejsce(p, zost); zost.push(b.do); }
  }
  function krokKs(dt) {
    const s = Nk.st, za = goscie(); if (!za) s.sen = max(0, s.sen - dt); /* wir zasypia dopiero, gdy przejdą też ci, których porwał za magiem */ for (const b of s.ks) {
      const t0 = b.t; b.t += dt; const budz = b.pluje || Nk.trwa && b.f === 'jest' && (za || !(s.sen > 0)) && otwarte().length > 1; b.moc = o1(b.moc + (budz ? dt / .45 : -dt / .2)); b.kat += dt * (1.2 + 1.6 * b.moc);
      if (b.f === 'leci' && t0 < .42 && b.t >= .42) { faza(b, 'otw'); dzw('stuk', 1.2); kurz(b.x, b.y + 14, 1.3); }
      else if (b.f === 'otw' && b.t >= .34) { faza(b, 'jest'); dzw('karta'); s.nicT = .5; }
      else if (b.f === 'zam' && b.t >= .3) { dzw('stuk', .8); if (b.do) { faza(b, 'slizg'); b.x0 = b.x; b.y0 = b.y; dzw('zryw', .7); } else faza(b, 'ucieka'); }
      else if (b.f === 'slizg') { const f = wsp(b.t / .85); b.x = b.x0 + (b.do.x - b.x0) * f; b.y = b.y0 + (b.do.y - b.y0) * f; if (b.t >= .85) { b.do = null; faza(b, 'otw'); dzw('stuk'); kurz(b.x, b.y + 14, 1); } }
    } s.ks = s.ks.filter(b => !(b.f === 'ucieka' && b.t > .75));
    if (Nk.trwa && dt && otwarte().length > 1) { // papierowa nić co jakiś czas pokazuje, dokąd prowadzi która księga, a gdy mag podchodzi do wiru, od razu
      if ((s.nicT -= dt) < 0) { s.nicT = s.ks.length > 2 ? 3 : 5; if (s.ks.length > 2) for (const b of s.ks) nic(b); else nic(s.ks[s.nr ^= 1]); } const m = S.mag; for (const b of s.ks) { const blisko = dziala(b) && wKole(m, b, 135); if (blisko && !b.blisko && !(b.nicT > S.t)) { b.nicT = S.t + 1.6; nic(b); } b.blisko = blisko; b.jasny = (b.jasny || 0) + ((blisko || otwarte().some(q => q.blisko && dokad(q) === b) ? 1 : 0) - (b.jasny || 0)) * min(1, dt * 6); }
    } for (const q of s.nici) q.t += dt; s.nici = s.nici.filter(q => q.t < 1.5);
  }
  const nic = b => { const c = dokad(b); if (c && dziala(b) && dziala(c)) Nk.st.nici.push({ x0: b.x, y0: b.y, x: c.x, y: c.y, t: 0 }); };

  /* ---------- przejście: tonie w wirze, wyskakuje z drugiego i idzie dalej w tę samą stronę ---------- */
  function wciaga(o, b, c, czas = WCH) { // o: mag, potwór albo szop
    let x = o.x - (o.kx0 ?? o.x), y = o.y - (o.ky0 ?? o.y); if (o === S.mag && hypot(ster.x, ster.y) > .1) { x = ster.x; y = ster.y; } else if (o.skacze) { x = o.skacze.x - o.skacze.x0; y = o.skacze.y - o.skacze.y0; } let l = hypot(x, y); if (l < .05) { x = tu().sr.x - c.x; y = tu().sr.y - c.y; l = hypot(x, y) || 1; }
    Nk.przerwij(o); if (o.m) { staryAtak(o); o.wl = PRZEJSCIE(); } o.skacze = o.cel = null; o.napiecie = 0; o.a = 0; o.kuKs = null; o.ksT = { t: 0, b, c, d: czas, x: x / l, y: y / l, x0: o.x, y0: o.y, z0: o.z || 0 }; b.bl = S.t; dzw('zryw', 1.1); if (o === S.mag) { S.idz = null; o.nietyk = max(o.nietyk, WCH + .1); porywa(b, c, atan2(y, x)); }
  }
  function staryAtak(w) { // potwór ze starej krainy trzyma swój atak we własnych polach: gdy porywa go księga, atak i jego znak znikają, inaczej widmo wracało na swój pas, ślimak toczył się nie tam, gdzie pokazał, a błoto topielca zostawało bez niego
    const n = w.nur; w.prz = null; w.ruch = null; w.mierzy = 0; if (w.skK !== undefined) { w.skK = undefined; w.skor = 0; S.kregi = S.kregi.filter(k => !(k.typ === 'pas' && k.kto === w)); } if (n && !w.ukr) { n.b = zamknijB(n.b); n.f = 'gora'; n.t = los(1.2, 2.2); n.rzut = 0; }
  }
  const PRZEJSCIE = () => ({ t: 0, ks: 1, lagodny: 1 }); // potwór w drodze przez księgę nikogo nie rani, bo wyskakuje bez czerwonego znaku
  function porywa(b, c, kat) { // za magiem wir wciąga najwyżej dwa potwory, które stoją blisko księgi. Wypadają za jego plecami i długo są oszołomione, więc warto je tu przyprowadzić
    S.wrogowie.filter(w => zywy(w) && !w.kukla && !w.m.boss && !w.m.stoi && !w.ksT && !Nk.wLocie(w) && !(w.banka > 0) && !w.wKuli && !w.lata && !(w.k === 'ptak' && w.wl && !w.wl.lagodny) && wKole(w, b, PORWIE)).sort((p, q) => odl(p, b) - odl(q, b)).slice(0, 2).forEach((w, i) => { wciaga(w, b, c, .42 + odl(w, b) / 480 + i * .16); const k = kat + (i ? -2.1 : 2.1); Object.assign(w.ksT, { za: 1, x: cos(k), y: sin(k) }); strzepy(w.x, w.y, 4, 8); });
  }
  function wylot(c, x, y, w = null) { // gdzie wyląduje ten, kto wyskakuje: przed siebie, a gdy tam nie ma podłogi, najbliżej jak się da. Potwór szuka też miejsca bez innego potwora: dwa w jednym punkcie blokują sobie nawzajem każdy krok i stoją tak do końca
    if (w) for (const r of [1, 1.45]) for (const o of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.2, -2.2, PI]) { const k = atan2(y, x) + o, X = c.x + cos(k) * 78 * r, Y = c.y + sin(k) * 60 * r; if (wolno(X, Y, 22) && S.wrogowie.every(q => { const l = q.nkSkok || q.skacze || q; return q === w || q.pada || hypot(X - l.x, (Y - l.y) * FL) > (q.r + w.r) * .92; })) return { x: X, y: Y }; }
    for (const o of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.2, -2.2, PI]) { const k = atan2(y, x) + o, X = c.x + cos(k) * 78, Y = c.y + sin(k) * 60; if (wolno(X, Y, 22)) return { x: X, y: Y }; } return Nk.wolneObok(c.x, c.y + 50);
  }
  function przechodzi(o, dt) {
    const q = o.ksT, m = o === S.mag; if (o.pada) { o.ksT = null; o.wyn = 1; return; } q.t += dt;
    if (!q.c1) { const f = min(1, q.t / q.d), p = q.za ? f * f : f, u = o1((q.t - q.d + WCH) / WCH); o.x = q.x0 + (q.b.x - q.x0) * p; o.y = q.y0 + (q.b.y - q.y0) * p; o.z = q.z0 * (1 - f); o.wyn = max(.03, 1 - u * u); if (q.za) { o.a = 7 * sin(q.t * 32); q.b.bl = S.t - .2; if (floor(q.t / .12) > floor((q.t - dt) / .12)) strzepy(o.x, o.y, 1, 6); } if (f < 1) return;
      const c = q.c, l = wylot(c, q.x, q.y, o.m ? o : null); q.c1 = 1; q.t = 0; o.x = c.x; o.y = c.y; o.z = o.a = 0; c.bl = S.t; dzw('karta'); if (o.nkP) o.nkP = null;
      if (m) { o.nietyk = max(o.nietyk, .36 + .5); Nk.st.kam = .6; Nk.st.sen = SEN; Nk.st.przeszedl = (Nk.st.przeszedl || 0) + 1; } if (!m && !o.m) { o.czeka = .3; o.skacze = { x0: o.x, y0: o.y, x: l.x, y: l.y, t: 0, d: .36, h: 44 }; } else { Nk.skok(o, { x: l.x, y: l.y, d: .36, h: 44, po: w => { if (!w.m) return; oszolom(w, q.za ? 1.8 : 1); if (q.za) { dzw('stuk', .8); kurz(w.x, w.y, 1); strzepy(w.x, w.y, 6, 4); traf(w, w.max * (w.du ? .1 : .25), sign(q.x) || 1); } } }); if (o.m) o.wl = PRZEJSCIE(); } return; }
    o.wyn = min(1, .05 + q.t / .2); if (q.t >= .36) { o.wyn = 1; o.ksT = null; }
  }
  function oszolom(w, d = 1) { w.wl = { t: 0, d, osz: 1, lagodny: 1 }; Nk.st.wyszlo = (Nk.st.wyszlo || 0) + 1; w.co = max(w.co || 0, .9); if (w.k === 'ksiega') otworz(w); if (w.m.widmo) { w.niewid = 1; w.widoczny = S.t + d + .5; } /* oszołomione widmo widać */ if (wolnyDymek()) Nk.mow('szop', 'Kręci mu się w głowie!', 2.8); } // przez chwilę nic nie robi, można go dotknąć, a czary biją go mocniej
  function wolnyDymek() { // szop odzywa się dopiero 3 s po ostatnim dymku i tylko wtedy, gdy nie zasłoni maga, potwora ani czerwonego znaku
    if (S.napisy.length || S.t - Nk.st.dymek < 3) return false; const z = S.szop, y = z.y - z.z - FIG[z.k][1] * FIG[z.k][3] - 18, w = (o, x, b, a, c) => abs(x - z.x) < 120 + b && c > o[0] && a < o[1], f = (o, q) => !q.pada && w(o, q.x, 24, q.y - 84, q.y + 4), nad = [y - 42, y + 6], o = f(nad, S.mag) ? [z.y + 8, z.y + 68] : nad; /* gdy dymek nad szopem zasłoniłby maga, gra rysuje go pod szopem */
    return ![S.mag, ...S.wrogowie].some(q => f(o, q)) && !S.kregi.some(k => k.typ === 'uwaga' && w(o, k.x, k.r + 14, k.y - k.r * .7, k.y + k.r * .7));
  }
  const lezy = o => o.pada || o.ukr || o.t < .34 || Nk.wLocie(o) || o.ksT || o.banka > 0 || o.skacze && o.skacze.duzy;
  function wchodza() {
    const zap = o => { o.kx0 = o.x; o.ky0 = o.y; };
    for (const o of [S.mag, S.szop, ...S.duszki, ...S.wrogowie]) { if (o.ksT || o.znika !== undefined || o.kukla || o.m && (o.m.boss || o.m.stoi)) continue; const w = lezy(o) || o.wl && !o.wl.osz ? null : wejscie(o, o.m ? WIR - 4 : WIR); if (Nk.wszedl(o, 'ksiega', w) && !(o === S.szop && o.czeka > 9)) wciaga(o, ...w); zap(o); }
    for (const q of S.monety) if (q.t > .75 && !q.zab) { const w = wejscie(q, WIR - 6); if (!w || q.ksC > S.t) continue; const c = w[1], l = wylot(c, q.x - w[0].x || 1, q.y - w[0].y || .3); w[0].bl = c.bl = S.t; Object.assign(q, { x: c.x, y: c.y, t: 0, vx: (l.x - c.x) / .7, vy: (l.y - c.y) / .7, z: 2, vz: 170, ksC: S.t + 1.5 }); dzw('moneta'); }
  }
  /* czary i pociski: znikają w wirze i po chwili wylatują z drugiego. Czar maga jest potem mocniejszy i sam skręca do najbliższego potwora; księga, z której zaraz wyleci pocisk potwora, najpierw czerwienieje */
  function kula(q, moja, dt) {
    if (q.sc && stoi(q.x, q.y) && (q.sc += dt) < 7) q.t = min(q.t, 2); if (!moja && q.ksN && !Nk.czasStoi()) for (const w of S.wrogowie) if (zywy(w) && !w.kukla && w.z < 9 && wKole(w, q, 34)) { Nk.st.wlasne = (Nk.st.wlasne || 0) + 1; strzepy(q.x, q.y, 5, 12); dzw('stuk', 1.4); traf(w, w.max * (w.m.boss ? .012 : w.du ? .1 : .25), sign(q.vx) || 1); return false; } /* pocisk, który przeszedł przez księgę, bije też swoich */ if (q.ksB > S.t || (q.ksN || 0) > 2) return; const w = wejscie(q, WIR - 5); if (!w) return; const [b, c] = w; b.bl = S.t; Nk.st[moja ? 'czary' : 'pociski'] = (Nk.st[moja ? 'czary' : 'pociski'] || 0) + 1;
    Nk.st.kule.push({ q: { ...q, byl: q.byl && [], ksN: (q.ksN || 0) + 1 }, moja, c, t: moja ? .09 : .62 }); return false;
  }
  function wylatuja(dt) {
    const s = Nk.st; s.kule = s.kule.filter(o => {
      if (!o.moja && dt) o.c.cz = S.t; /* księga czerwieni się aż do chwili, gdy pocisk z niej wyleci */ if ((o.t -= dt) > 0) return true; const { q, c, moja } = o, k = moja ? q.kat : atan2(q.vy, q.vx); if (c.f !== 'jest') return false; c.bl = S.t; Object.assign(q, { x: c.x + cos(k) * 12, y: c.y + sin(k) * 8, ksB: S.t + .7, odbity: 0 });
      if (moja) { q.t = 0; q.z = 20; if (!q.ks) { q.ks = 1; q.sila *= 1.5; q.b = { ...q.b, dl: q.b.dl * 1.2 }; } let n = null, d = 300; for (const w of S.wrogowie) if (zywy(w) && !w.kukla) { const e = odl(w, q), r = atan2(w.y - q.y, w.x - q.x) - k; if (e < d && (e < 90 || cos(r) > .1)) { d = e; n = w; } } q.cel = n; S.zetony.push(q); } else { q.t = min(q.t, 1); S.kulki.push(q); } return true && false;
    });
  }

  /* ---------- plamy: w atramencie i w pyle każdy idzie wolniej ---------- */
  const plama = (x, y, r, d, pyl) => { const s = Nk.st; if (s.ks.some(b => b.f !== 'zjedz' && wKole({ x, y }, b, 74))) { for (const b of s.ks) if (wKole({ x, y }, b, 74)) b.bl = S.t; return; } /* w księdze atrament znika */ const l = s.plamy.filter(q => !q.pyl === !pyl); if (l.length > 4) l[0].d = min(l[0].d, l[0].t + .4); s.plamy.push({ x, y, r, d, pyl, t: 0, k: random() * 6 }); };
  function rzuca(w, x, y, r, d, pyl) { const q = { w, x, y, r, d, pyl, x0: w.x, y0: w.y, t: 0, k: random() * 6 }; Nk.st.lot.push(q); Nk.znakKola(x, y, r, d, () => Nk.st.lot.includes(q) ? q.t : 99); } // kropla albo chmurka pyłu leci na znak; tam, gdzie spadnie, zostaje plama
  function krokLotu(dt) { const s = Nk.st; for (const q of s.lot) { if ((q.t += dt) < q.d) continue; q.nie = 1; trafPole({ x: q.x, y: q.y, r: q.r + 8 }, q.w); plama(q.x, q.y, q.r * 1.3, q.pyl ? 6 : 9, q.pyl); if (q.pyl) { dzw('gasnie', .7); kurz(q.x, q.y, 1.6); } else { dzw('galareta', .9); krople(q.x, q.y, 10); } } s.lot = s.lot.filter(q => !q.nie); }
  const rozm = q => wsp(min(1, q.t / .22, (q.d - q.t) / .4)), wPlamie = o => Nk.st.plamy.some(q => rozm(q) > .5 && wKole(o, q, q.r * rozm(q)));

  /* ---------- potwory ---------- */
  function skrot(w, d) { // gdy mag uciekł przez księgę, potwór idzie za nim tą samą drogą, bo tak ma bliżej
    const m = S.mag; if (w.kuKs) { if (dziala(w.kuKs) && d > 130 && (w.kuT -= 1 / 60) > 0) return w.kuKs; w.kuKs = null; } if (d < 190) return null; for (const b of otwarte()) { const c = dokad(b); if (c && dziala(b) && dziala(c) && odl(w, b) + odl(c, m) < d * .72) { w.kuT = 5; return w.kuKs = b; } } return null;
  }
  function idz(w, b, dt, wol) { // krok w stronę punktu b, w rytmie tego potwora
    if ((w.czeka -= dt * wol) > 0) return true; const l = hypot(b.x - w.x, b.y - w.y), kat = atan2(b.y - w.y, b.x - w.x); for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const k = min(l, w.m.krok * los(.9, 1.1)), x = w.x + cos(kat + o) * k, y = w.y + sin(kat + o) * k * (k < l ? .85 : 1); if (wolno(x, y)) { w.noga = -(w.noga || 1); skocz(w, x, y, CZAS[w.m.ruch] / (w.szyb || 1) * w.waga ** .3 * .85, w.m.h); return true; } } w.czeka = .25; return true;
  }
  const potwor = f => ({ zachowaj(w, dt, wol, d, kat) { if (!w.wl) { const b = skrot(w, d); if (b) return idz(w, b, dt, wol); } const r = f(w, dt, wol, d, kat); if (w.wl) { w.wl.px = w.x; w.wl.py = w.y; } return r; } }), naMaga = (w, dal, r = 20) => { const m = S.mag; let x = m.x + (m.sx ?? ster.x) * r, y = m.y + (m.sy ?? ster.y) * r * .8; const l = hypot(x - w.x, y - w.y), z = min(1, dal / (l || 1)); x = w.x + (x - w.x) * z; y = w.y + (y - w.y) * z; return wolno(x, y) ? { x, y } : wolno(m.x, m.y) && l < dal ? { x: m.x, y: m.y } : null; };
  function porwany(w, dt) { // cyklon, fala albo bańka zabrały potwora w środku ataku: atak i jego znak znikają, a on spada tam, gdzie teraz jest
    const q = w.wl; if (w.skacze && !w.skacze.duzy && w.porazenie > .1 && S.fale.some(f => wKole(w, f, 90))) { w.skacze = null; w.z = w.a = 0; w.czeka = .3; } /* fala niesie też tego, kto właśnie robi krok */ if (w.k === 'ptak' && (!q || q.ks || q.osz) && w.niewid < 1) w.niewid = min(1, w.niewid + dt * 5); if (!q) return;
    if (!q.sp) { if (q.px === undefined || q.lagodny && !q.pije || !(w.banka > 0 || w.wKuli || w.lata) && hypot(w.x - q.px, w.y - q.py) < 12) return; const n = { t: 0, sp: 1, lagodny: 1, z0: w.z, a0: w.a || 0, n0: w.niewid ?? 1, zl0: q.zl || 0, zl: q.zl || 0, kat: q.kat, f: 1 }; Nk.przerwij(w); w.wl = n; return; }
    q.t += dt; const f = o1(q.t / .26); if (!(w.banka > 0) && !w.wKuli && !w.lata) { w.z = q.z0 * (1 - f * f); w.a = q.a0 * (1 - f); } w.niewid = q.n0 + (1 - q.n0) * f; q.zl = q.zl0 * (1 - f); if (f < 1) return; Nk.przerwij(w); w.co = max(w.co || 0, 1.2); w.czeka = .3; if (q.z0 > 9) { bujnij(w, 9); kurz(w.x, w.y, .9); dzw('stuk', .8); }
  }
  const otworz = w => { if (w.zamk > 0) { dzw('pek', 1.3); bujnij(w, 9); } w.zamk = 0; w.ran = 0; Nk.obraz(w); };
  const ksiega = potwor((w, dt, wol, d) => { // podlatuje i kłapie w zaznaczone miejsce; potem chwilę ma zęby w podłodze. Trafiona kilka razy zamyka się i jest twarda
    const q = w.wl, R = 48 * (w.du ? 1.3 : 1); if (!q) {
      if (w.zamk > 0) { w.zamk -= dt * wol; if (w.zamk < .3) w.a = 5 * sin(S.t * 50); if (w.zamk <= 0) { w.a = 0; otworz(w); } return true; }
      if (w.ran > w.max * .3) { w.zamk = 1.7; w.ran = 0; Nk.obraz(w, 'zam'); bujnij(w, 12); dzw('tarcza'); kurz(w.x, w.y, .8); return true; }
      w.co = (w.co ?? (w.du ? 3 : los(.8, 1.8))) - dt * wol; if (w.co > 0 || d > 270) return false; const c = naMaga(w, 215); if (!c) return false; const n = w.wl = { t: 0, x0: w.x, y0: w.y, ...c }; Nk.znakKola(c.x, c.y, R, 1.12, () => w.wl === n && !n.lagodny ? n.t : 99); dzw('karta'); bujnij(w, 10); return true;
    }
    const t0 = q.t; q.t += dt * wol; if (q.t < 1.12) { const u = wsp(q.t / .4), f = wsp((q.t - .3) / .62), dol = o1((q.t - .98) / .14); w.x = q.x0 + (q.x - q.x0) * f; w.y = q.y0 + (q.y - q.y0) * f; w.z = (62 * u + 4 * sin(q.t * 16)) * (1 - dol * dol); w.a = 9 * sin(q.t * 21) * u * (1 - dol); if (floor(q.t / .15) > floor(t0 / .15) && q.t < .95) dzw('karta'); return true; }
    if (!q.lagodny) { q.lagodny = 1; w.x = q.x; w.y = q.y; w.z = 0; w.a = 0; dzw('stuk', .7); dzw('pek', 1.5); kurz(w.x, w.y, 1.3); trzes = max(trzes, 3); S.kregi.push({ typ: 'slad', x: w.x, y: w.y, r: R * .8, t: 0, d: 1.4 }); trafPole({ x: w.x, y: w.y, r: R + 8 }, w, 1); if (w.pada) return true; }
    const u = q.t - 1.12; w.a = 10 + 4 * sin(u * 34) * exp(-(u % .5) * 7); if (u < 1.15) return true; Nk.przerwij(w); w.co = los(1.9, 2.8); w.ran = 0; bujnij(w, 9); w.czeka = .2; return true;
  });
  const PELNY = 3, kalamarz = potwor((w, dt, wol, d) => { // rzuca trzy razy atramentem, z czego robią się kałuże; pusty maleje i musi iść się napić do którejś z nich
    const q = w.wl; w.ink ??= PELNY; w.sk0 ??= w.sk; const cel = w.sk0 * (.8 + .2 * w.ink / PELNY); w.sk += (cel - w.sk) * min(1, dt * 7);
    if (q) { q.t += dt * wol;
      if (q.pije) { const k = q.pije; w.a = 3 * sin(q.t * 22); if (!Nk.st.plamy.includes(k)) { Nk.przerwij(w); return true; } k.r = max(6, k.r - 34 * dt * wol); w.ink = min(PELNY, q.t / 1.3 * PELNY); if (floor(q.t / .16) > floor((q.t - dt * wol) / .16)) krople(w.x, w.y, 2); if (q.t < 1.3) return true; k.d = min(k.d, k.t + .3); w.ink = PELNY; Nk.przerwij(w); bujnij(w, 10); dzw('galareta'); w.co = 1; return true; }
      w.a = -8 * o1(q.t / .3) + 1.4 * sin(q.t * 60); if (q.t < .42) return true; Nk.przerwij(w); const c = naMaga(w, 330, 34); if (c) { w.ink--; rzuca(w, c.x, c.y, 44 * (w.du ? 1.3 : 1), .95); bujnij(w, 13); dzw('kulka'); } w.co = los(1.6, 2.3); return true;
    }
    if (w.ink < 1) { const k = Nk.st.plamy.filter(k => !k.pyl && k.d - k.t > 1.4).sort((a, b) => odl(a, w) - odl(b, w))[0]; if (k) { if (wKole(w, k, k.r * .55)) { if (!w.skacze) { w.wl = { t: 0, pije: k, lagodny: 1 }; dzw('galareta', .6); } return true; } return idz(w, k, dt, wol * 1.5); } if ((w.such = (w.such || 0) + dt) > 4) { w.such = 0; w.ink = 1; bujnij(w, 8); } return false; }
    w.co = (w.co ?? los(1, 2)) - dt * wol; if (w.co > 0 || d > 340) return false; w.wl = { t: 0 }; return true;
  });
  const krople = (x, y, ile, kol = ['#22385e', '#3f66a8', '#101a30']) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: x + los(-16, 16), y: y + los(-4, 6), z: 3, vx: los(-40, 40), vy: los(-14, 14), vz: los(70, 150), o: 0, vo: los(-6, 6), r: los(1.2, 2.6), kol: kol[i % kol.length], t: .3 }); }, strzepy = (x, y, ile, z = 20) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: x + los(-22, 22), y: y + los(-6, 8), z: z + los(0, 26), vx: los(-70, 70), vy: los(-24, 24), vz: los(50, 150), o: los(0, 6), vo: los(-8, 8), r: los(1.4, 3), kol: ['#cbb88c', '#a8956a', '#8a784f'][i % 3], t: .2 }); };
  function tor(w, kat) { // prosta droga aż do brzegu; gdy trafi w wir, ciągnie się dalej od drugiej księgi
    const l = []; let x = w.x, y = w.y, dl = 0, bylo = 0; for (let n = 0; n < 3; n++) { const s = { x, y, dl: 0 }; l.push(s); let w2 = null; while (dl < 900) { const X = x + cos(kat) * 9, Y = y + sin(kat) * 9; if (!wolno(X, Y, 18)) break; x = X; y = Y; s.dl += 9; dl += 9; w2 = n < 2 && s.dl > (n ? 60 : 30) && wejscie({ x, y }, WIR - 8); if (w2) break; } if (!w2) break; s.b = w2[0]; s.c = w2[1]; x = s.c.x; y = s.c.y; bylo++; } return l;
  }
  const pasLotu = (s, kat, dl, szer, za, t) => Nk.znakPasa(s.x, s.y, kat, dl, szer, za, () => { const u = t(); return u > 90 ? 99 : min(u, za * .98); }), naPasie = (s, kat, szer) => wPolu({ x: s.x, y: s.y, kat, dl: s.dl, szer }, S.mag); // czerwony pas zamalowuje się do startu (za) i leży, dopóki ten, kto po nim leci, nie doleci do końca; bije tylko na tym pasie
  const LOT = 560, ptak = potwor((w, dt, wol, d, kat) => { // składa się w strzałę, przelatuje przez całą arenę po znaku, także przez księgi, a potem rozkłada się i odpoczywa
    const q = w.wl; if (!q) { w.co = (w.co ?? los(1.2, 2.4)) - dt * wol; if (w.co > 0 || d > 330 || d < 60) return false; const m = S.mag, k = atan2(m.y + (m.sy ?? ster.y) * 26 - w.y, m.x + (m.sx ?? ster.x) * 32 - w.x), l = tor(w, k); if (l.reduce((a, s) => a + s.dl, 0) < 150) { w.co = .5; return false; } const n = w.wl = { t: 0, kat: k, l, nr: 0, s: 0, f: 0 }; let za = .9; l.forEach((s, i) => { s.zn = s.dl > 20; if (s.zn) pasLotu(s, k, s.dl + 14, 21, za, () => w.wl === n && n.f < 2 && n.nr <= i ? n.t : 99); za += s.dl / LOT + .16; }); dzw('karta'); bujnij(w, 9); return true; }
    q.t += dt * wol; if (!q.f) { const f = o1(q.t / .32); w.niewid = 1 - f; q.zl = f; w.z = 26 * wsp(f); q.cof = -9 * wsp((q.t - .4) / .5); if (q.t >= .9) { q.f = 1; dzw('zryw', 1.3); } return true; }
    if (q.f === 1) { const s = q.l[q.nr]; w.z = 26; q.cof = 0; if (q.czek > 0) { if ((q.czek -= dt * wol) <= 0) { q.nr++; q.s = 0; const n = q.l[q.nr]; w.x = n.x; w.y = n.y; q.zl = 1; n0(s.c); } return true; }
      q.s = min(s.dl, q.s + LOT * dt * wol); w.x = s.x + cos(q.kat) * q.s; w.y = s.y + sin(q.kat) * q.s; if (s.zn && wKole(S.mag, w, 34) && naPasie(s, q.kat, 21)) trafPole({ x: w.x, y: w.y, r: 36 }, w); for (const o of S.wrogowie) if (o !== w && zywy(o) && !o.kukla && o.z < 9 && !(q.byl ??= []).includes(o) && wKole(o, w, 38)) { q.byl.push(o); strzepy(o.x, o.y, 4); traf(o, o.max * (o.du ? .1 : .25), sign(cos(q.kat)) || 1); } /* po drodze kłuje też innych */ if (q.s < s.dl) return true; if (s.b && dziala(s.b)) { q.czek = .16; q.zl = 0; s.b.bl = S.t; s.c.cz = S.t; dzw('karta'); return true; } q.f = 2; q.t = 0; q.lagodny = 1; dzw('karta'); return true; }
    const f = o1(q.t / .28); q.zl = 1 - f; w.niewid = f; w.z = 26 * (1 - wsp(f)); if (f >= 1 && !q.osiadl) { q.osiadl = 1; bujnij(w, 10); kurz(w.x, w.y, .8); } if (q.osiadl) w.a = 4 * sin(q.t * 5); if (q.t < 1.5) return true; Nk.przerwij(w); w.niewid = 1; w.z = 0; w.co = los(1.8, 2.7); return true;
  }), n0 = c => { c.bl = S.t; dzw('karta'); };

  /* ---------- boss ---------- */
  const zegar = (a, f) => { a.f = f; a.t0 = a.t; }, zajmij = a => { for (const b of Nk.st.ks) b.zaj = a; }, blizsza = o => otwarte().filter(b => b.moc > .6 || b.zaj).sort((p, q) => odl(p, o) - odl(q, o))[0];
  function doKsiegi(w, a, b, d = .55) { const u = o1((a.t - a.t0) / d), f = wsp(u); a.m ??= { x: w.x, y: w.y }; w.x = a.m.x + (b.x - a.m.x) * f; w.y = a.m.y + (b.y - a.m.y) * f; w.z = 12 + 44 * sin(u * PI); w.a = 6 * sin(a.t * 19); if (u >= 1) a.m = null; return u >= 1; } // leci nad księgę
  function tonie(w, a, b, d = .32) { const u = o1((a.t - a.t0) / d); w.z = 12 * (1 - u); w.a = 0; w.wyn = max(.03, 1 - u * u); b.bl = S.t; if (u < 1) return false; w.ukr = 1; w.wyn = 0; w.z = 0; dzw('zryw', 1.2); strzepy(b.x, b.y, 5, 4); return true; }
  const nieBije = (w, tak) => { w.wl = tak ? { t: 0, lagodny: 1 } : null; }; // boss, który wchodzi do księgi albo z niej wychodzi, rani tylko na czerwonym znaku, nie dotykiem
  const stronaKartek = (w, x, y, kat, v) => { kulka(w, kat, v); return Object.assign(S.kulki[S.kulki.length - 1], { x, y }); };
  const ataki = {
    przejdz(w, a) { // wchodzi w jedną księgę i wyskakuje z tej, przy której widać czerwony znak
      if (!a.f) { a.b = blizsza(w); if (!a.b || otwarte().length < 2) return a.t > .4; zajmij(a); nieBije(w, 1); zegar(a, 1); return false; }
      if (a.f === 1) { if (doKsiegi(w, a, a.b)) zegar(a, 2); return false; }
      if (a.f === 2) { if (tonie(w, a, a.b)) { const l = otwarte(), m = S.mag; a.c = random() < .65 ? l.sort((p, q) => odl(p, m) - odl(q, m))[0] : l[floor(random() * l.length)]; w.x = a.c.x; w.y = a.c.y; a.cel = druga(w) ? 1 : 1.2; zegar(a, 3); Nk.znakKola(w.x, w.y, w.m.promien, a.cel, () => w.at === a && a.f === 3 && !w.pada ? a.t - a.t0 : 99); } return false; }
      const u = a.t - a.t0; if (a.f === 3) { a.c.cz = S.t; if (floor(u / .2) > floor((u - (a.t - a.p)) / .2)) { strzepy(a.c.x, a.c.y, 2, 4); dzw('karta'); } if (u < a.cel) return false; w.ukr = 0; w.wyn = .05; zegar(a, 4); a.c.bl = S.t; dzw('bum'); wstrzas(10); strzepy(w.x, w.y, 12); S.kregi.push({ typ: 'slad', x: w.x, y: w.y, r: w.m.promien, t: 0, d: 1.8 }); trafPole({ x: w.x, y: w.y, r: w.m.promien + 8 }, w, 1); kulkiKolo(w, druga(w) ? 11 : 8, 112); return false; }
      w.wyn = o1(.05 + u * 6); w.z = 46 * sin(o1(u / .4) * PI); if (u < .8) return false; w.wyn = 1; w.z = 0; zajmij(null); przenies(tu(), Nk.st.ks.filter(b => b !== a.c)); return true;
    },
    sciana(w, a) { // trzepocze skrzydłami: z ziemi wstaje rząd kartek z przerwą i sunie przez arenę
      const ile = druga(w) ? 2 : 1, co = 1.35; for (let n = 0; n < ile; n++) { const t0 = .25 + n * co; if (a.p < t0 && a.t >= t0) murek(w, a, n); } w.a = 7 * sin(a.t * 26) * o1(a.t * 4) * o1((.3 + ile * co - a.t) * 3); w.z = 9 * abs(sin(a.t * 13)) * o1((.3 + ile * co - a.t) * 3); if (floor(a.t / .24) > floor(a.p / .24) && a.t < ile * co) dzw('zryw', .6); return a.t > .7 + ile * co;
    },
    pyl(w, a) { // strząsa pył ze skrzydeł: spada w zaznaczone miejsca i zostaje, a w pyle idzie się wolniej
      const n = druga(w) ? 5 : 3, m = S.mag; w.a = 8 * sin(a.t * 30) * o1((1 - a.t) * 3); if (!a.k) { a.k = 1; dzw('gasnie'); } for (let i = 0; i < n; i++) { const t0 = .3 + i * .28; if (a.p < t0 && a.t >= t0) { let x = m.x + ster.x * 30, y = m.y + ster.y * 24; if (i % 2) { const k = (a.o ??= random() * 6) + i * 1.9; x = m.x + cos(k) * 122; y = m.y + sin(k) * 84; } if (!wolno(x, y)) { x = m.x; y = m.y; } rzuca(w, x, y, 48, 1.1, 1); } } return a.t > 1.6 + n * .28;
    },
    zjada(w, a) { // zjada jedną księgę; druga wtedy pluje kartkami, a on siedzi z pełną buzią i mocniej obrywa. Na koniec wypluwa księgę w nowe miejsce
      const u = a.t - (a.t0 || 0), dt = a.t - a.p; if (!a.f) { if (otwarte().length < 2) return a.t > .4; a.b = blizsza(w); if (!a.b) return true; zajmij(a); nieBije(w, 1); zegar(a, 1); return false; }
      if (a.f === 1) { if (doKsiegi(w, a, { x: a.b.x, y: a.b.y - 16 })) { w.z = 0; w.a = 0; zegar(a, 2); dzw('stuk'); } return false; }
      if (a.f === 2) { const n = floor(u / .32); if (n > (a.n || 0)) { a.n = n; a.b.gryz = n; dzw('pek', 1.6); dzw('karta'); bujnij(w, n % 2 ? 8 : -8); strzepy(a.b.x, a.b.y + 14, 7, 8); } if (n < 4) return false; nieBije(w, 0); faza(a.b, 'zjedz'); a.b.kto = a; for (const b of otwarte()) { b.pluje = a; b.zaj = null; b.cz = S.t; } a.d = druga(w) ? 4.2 : 4.6; a.k = random() * 6; zegar(a, 3); return false; }
      if (a.f === 3) { w.a = 3 * sin(u * 9); const l = otwarte(); for (const b of l) { b.cz = S.t; if (u > .9 && u < a.d - .3 && (b.co = (b.co || 0) - dt) <= 0) { b.co = l.length > 1 ? .34 : .2; b.o = (b.o ?? random() * 6) + .47; stronaKartek(w, b.x, b.y, b.o, 104); dzw('kulka'); } } if (floor(u / .5) > floor((u - dt) / .5)) { bujnij(w, 5); if (u < 2.5) strzepy(w.x, w.y + 6, 2, 30); } if (u < a.d) return false; for (const b of l) b.pluje = null; const q = miejsce(tu(), l), b = a.b; Object.assign(b, { f: 'pluty', t: 0, x0: w.x, y0: w.y, x: q.x, y: q.y, gryz: 0, zaj: null }); Nk.znakKola(q.x, q.y, 54, .95, () => b.f === 'pluty' && !w.pada ? b.t : 99); bujnij(w, 16); dzw('kwak'); zegar(a, 4); return false; }
      return u > .9;
    },
    przelot(w, a) { // druga faza: przelatuje kolejno między wszystkimi księgami, każdy odcinek najpierw widać na czerwono; na koniec sam się chwieje
      const l = otwarte(), u = a.t - (a.t0 || 0); if (!a.f) { if (l.length < 3 && a.t < 2.2) return false; if (l.length < 2) return true; a.b = blizsza(w); if (!a.b) return a.t > 3; zajmij(a); nieBije(w, 1); a.l = [...l]; a.n = 0; zegar(a, 1); return false; }
      if (a.f === 1) { if (doKsiegi(w, a, a.b, .5)) zegar(a, 2); return false; } if (a.f === 2) { if (tonie(w, a, a.b, .24)) odcinek(w, a); return false; }
      const s = a.s; if (a.f === 3) { a.b.cz = S.t; if (floor(u / .2) > floor((u - (a.t - a.p)) / .2)) { strzepy(a.b.x, a.b.y, 2, 4); dzw('karta'); } if (u < s.za) return false; w.ukr = 0; w.wyn = .1; w.z = 20; zegar(a, 4); dzw('zryw', 1.4); a.b.bl = S.t; return false; }
      if (a.f === 4) { const d = u * 640; w.wyn = o1(.1 + u * 9); w.x = s.x + cos(s.kat) * min(d, s.dl); w.y = s.y + sin(s.kat) * min(d, s.dl); w.z = 20; w.a = 9 * (sign(cos(s.kat)) || 1); if (wKole(S.mag, w, 52) && naPasie(s, s.kat, 40)) trafPole({ x: w.x, y: w.y, r: 54 }, w, 1); if (floor(d / 70) > floor((d - 640 * (a.t - a.p)) / 70)) strzepy(w.x, w.y, 1, 24); if (d < s.dl) return false; w.a = 0; a.b = s.b; a.b.bl = S.t; if (++a.n < a.l.length) { zegar(a, 5); return false; } zegar(a, 6); zajmij(null); dzw('bum'); wstrzas(7); w.z = 0; return false; }
      if (a.f === 5) { if (tonie(w, a, a.b, .14)) odcinek(w, a); return false; }
      a.osz = 1; w.a = 9 * sin(u * 7) * o1((2.2 - u) * 2); return u > 2.2;
    }
  };
  function odcinek(w, a) { const l = a.l.filter(b => b.f === 'jest'), b = l[(l.indexOf(a.b) + 1) % l.length] || a.b, kat = atan2(b.y - a.b.y, b.x - a.b.x), s = a.s = { x: a.b.x, y: a.b.y, kat, dl: hypot(b.x - a.b.x, b.y - a.b.y), b, za: a.n ? .85 : 1 }; w.x = s.x; w.y = s.y; zegar(a, 3); const n = a.n; pasLotu(s, kat, s.dl + 10, 40, s.za, () => w.at === a && a.n === n && !w.pada ? a.t - a.t0 + (a.f === 4 ? s.za : 0) : 99); }
  function murek(w, a, n) { // rząd kartek w poprzek drogi do maga; przerwa zawsze blisko niego, ale nie na wprost
    const m = S.mag, kat = atan2(m.y - w.y, m.x - w.x), c = cos(kat), s = sin(kat), X = w.x + c * 46, Y = w.y + s * 38, pop = (x, y) => (x - X) * -s + (y - Y) * c * 1.4, im = pop(m.x, m.y); let gdzie = null; for (const o of (random() < .5 ? [95, -95, 60, -60, 0] : [-95, 95, -60, 60, 0])) if (wolno(m.x - s * o, m.y + c * o / 1.4)) { gdzie = im + o; break; } gdzie ??= im;
    const l = [], pol = druga(w) ? 88 : 100; for (let q = -9; q <= 9; q++) { const o = q * 42 + im * .5; if (abs(o - gdzie) < pol) continue; l.push({ x: X - s * o, y: Y + c * o / 1.4 }); } Nk.st.mury.push({ w, l, kat, t: 0, d: .95, v: druga(w) ? 118 : 104 }); dzw('karta');
  }
  function krokMurow(dt) { const s = Nk.st; s.mury = s.mury.filter(q => { if (q.w.pada) return false; if (floor((q.t + dt) / .15) > floor(q.t / .15)) dzw('karta'); q.t += dt; if (q.t < q.d) return true; dzw('zryw'); for (const o of q.l) if (stoi(o.x, o.y)) { stronaKartek(q.w, o.x, o.y, q.kat, q.v).sc = .01; } return false; }); }

  /* ---------- rysunek ---------- */
  function rysKs(b) {
    const zx = b.x - PX, zy = b.y + PY; let z = 0, sx = 1, sy = 1, zam = 1, al = 1, x = zx;
    if (b.f === 'leci') { if (b.t < 0) return; const f = b.t / .42; z = 420 * (1 - f * f); al = min(1, f * 5); } else if (b.f === 'otw') { const f = b.t / .34; z = 12 * sin(f * PI); if (f < .45) sx = 1 - .5 * wsp(f / .45); else { zam = 0; sx = .55 + .45 * wsp((f - .45) / .55); sy = 1 + .12 * sin(f * PI); } } else if (b.f === 'jest') { zam = 0; if (b.gryz) { sx = 1 - .2 * b.gryz; sy = 1 - .1 * b.gryz; } }
    else if (b.f === 'zam') { const f = min(1, b.t / .3); if (f < .55) { zam = 0; sx = 1 - .45 * wsp(f / .55); } else sx = .5 + .5 * wsp((f - .55) / .45); } else if (b.f === 'slizg') { const f = o1(b.t / .85); z = 26 * sin(f * PI) + 3 * sin(b.t * 20) * sin(f * PI); } else if (b.f === 'ucieka') { const f = b.t / .75; z = 760 * f * f; } else if (b.f === 'pluty') { const f = min(1, b.t / .95); x = b.x0 + (zx - b.x0) * f; z = 60 * (1 - f) + 170 * sin(f * PI); } else return;
    const y = b.f === 'pluty' ? b.y0 + (zy - b.y0) * o1(b.t / .95) : zy, w = zam ? 105 * SK : SZ, cs = max(.25, 1 - z / 420); g.globalAlpha = .75 * al * cs; g.drawImage(cien, x - w * .62 * cs * sx, y - 34 * cs, w * 1.24 * cs * sx, 48 * cs);
    const rys = () => { g.save(); g.globalAlpha = al; g.translate(x, y - z); g.scale(sx, sy); const i = zam ? I.nk_ks_zam : I.nk_ks_spi, h = w * i.height / i.width; g.drawImage(i, -w / 2, -h, w, h); g.restore(); }; if (z > 60) return rys;
    rys(); if (zam || b.moc < .02 && !b.gryz) return; const m = wsp(b.moc), e = o1(1 - (S.t - b.bl) / .5), cz = o1(1 - (S.t - b.cz) / .4), r = SZ * .7 * (.35 + .65 * m) * (1 + .16 * e); // wir: dwie warstwy, środek kręci się szybciej
    Nk.plasko('nk_wir', b.x, b.y, r * 1.08, { kat: b.kat, al: m * .9 }); Nk.plasko('nk_wir', b.x, b.y, r * .66, { kat: b.kat * 1.9, al: m }); const j = (b.jasny || 0) * .5; if (e + j > .04) { g.save(); g.globalCompositeOperation = 'lighter'; blaskP(b.x, b.y, 62 + 20 * e, '#5a6ae0', min(1, .75 * e + j) * m); g.restore(); } if (cz > .03) { g.save(); g.globalCompositeOperation = 'lighter'; blaskP(b.x, b.y, 66, '#ff3a22', .75 * cz); g.restore(); }
  }
  function rysNic(q) { // strzępki papieru płyną łukiem od księgi do księgi i giną w wirze
    const dx = q.x - q.x0, dy = q.y - q.y0, l = hypot(dx, dy) || 1; for (let i = 0; i < 15; i++) { const u = q.t / 1.5 * 1.5 - i * .032; if (u <= .02 || u >= .98) continue; const v = wsp(u) * .5 + u * .5, o = sin(v * PI) * (l * .12 + 7 * sin(i * 2.1 + q.t * 5)), x = q.x0 + dx * v - dy / l * o, y = q.y0 + dy * v + dx / l * o - 14 * sin(v * PI), k = 3.6 + i * 5 % 4; g.save(); g.globalAlpha = .75 * min(1, u * 7, (1 - u) * 7) * (1 - i * .04); g.translate(x, y); g.rotate(i * 1.7 + q.t * 4); g.fillStyle = i % 3 ? '#cdbd95' : '#8f9ad8'; g.beginPath(); g.moveTo(-k, -k * .5); g.lineTo(k, -k * .7); g.lineTo(k * .8, k * .6); g.lineTo(-k * .8, k * .5); g.fill(); g.restore(); } g.globalAlpha = 1;
  }
  const pylO = () => { if (I.nk_pyl) return; const c = I.nk_pyl = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 128; for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 8 + i * 2.7, x = 64 + cos(a) * r, y = 64 + sin(a) * r, R = 30 - i * .8, q = k.createRadialGradient(x, y - 3, 0, x, y, R); q.addColorStop(0, ['#dcc896', '#b89a66', '#c9b080'][i % 3] + '70'); q.addColorStop(1, '#a88a5800'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); } }; // miękki obłoczek pyłu
  function rysPlame(q) { const e = rozm(q); if (e <= 0) return; if (!q.pyl) { blaskP(q.x, q.y, q.r * 1.35, '#4a6ab0', .42 * e); return Nk.plasko('nk_kaluza', q.x, q.y, q.r * 2.35 * (.4 + .6 * e), { al: min(1, e * 1.6), sp: 1 / FL * 1.15 }); } blaskP(q.x, q.y, q.r * 1.15, '#a88d58', .55 * e); for (let i = 0; i < 9; i++) { const a = q.k + i * 2.4, r = q.r * .85 * (i % 3 + 1) / 3, u = (S.t * .35 + i * .37) % 1; g.globalAlpha = .55 * e * sin(u * PI); g.fillStyle = '#d8c18c'; g.beginPath(); g.arc(q.x + cos(a) * r, q.y + sin(a) * r / FL - 16 * u, 1.7, 0, 7); g.fill(); } g.globalAlpha = 1; }
  function rysStrzale(w) { const q = w.wl; if (!q || !q.kat && q.kat !== 0 || !(q.zl > .02)) return; const i = w.zl ? I.nk_strzala_zl ||= zloty(I.nk_strzala) : I.nk_strzala, s = (.35 + .65 * q.zl) * (w.zl ? 1.18 : 1) * (w.sk || 1), k = 84 * s, h = k * i.height / i.width, x = w.x + cos(q.kat) * (q.cof || 0) + (q.f ? 0 : 1.2 * sin(S.t * 70) * o1(q.t - .4)), y = w.y - w.z + sin(q.kat) * (q.cof || 0); g.save(); g.globalAlpha = min(1, q.zl * 1.4); g.translate(x, y); g.rotate(q.kat); if (cos(q.kat) < 0) g.scale(1, -1); g.drawImage(i, -k * .55, -h / 2, k, h); g.restore(); }
  function rysLot(r) { const f = min(1, r.t / r.d), h = r.pyl ? 60 : 120, x = r.x0 + (r.x - r.x0) * f, y = r.y0 + (r.y - r.y0) * f - (r.pyl ? 120 : 80) * (1 - f) - h * sin(f * PI) - 10, i = I.nk_kropla, w = 50 * min(1, .4 + r.t * 4); if (r.pyl) { const k = 112 * (.35 + .65 * f); g.save(); g.globalAlpha = min(1, r.t * 5); g.translate(x, y); g.rotate(r.k + r.t * .7); g.drawImage(I.nk_pyl, -k / 2, -k / 2, k, k); g.restore(); return; } const k = atan2(r.y - r.y0 + 80 - h * PI * cos(f * PI), r.x - r.x0); g.save(); g.translate(x, y); g.rotate(k); g.drawImage(i, -w * .6, -w * i.height / i.width / 2, w, w * i.height / i.width); g.restore(); } // kropla leci grubym końcem do przodu
  let wirJ = null; const jasnyWir = () => { if (wirJ && wirJ.z === I.nk_wir) return wirJ; const c = wirJ = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 96; c.z = I.nk_wir; k.drawImage(I.nk_wir, 0, 0, 96, 96); k.globalCompositeOperation = 'source-atop'; k.fillStyle = '#d4e4ffc4'; k.fillRect(0, 0, 96, 96); k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(48, 48, 9, 0, 7); k.fill(); return c; }; // wir z księgi, tylko jasny: na ciemnej podłodze widać go nad głową
  const zawrot = (w, al) => { const y = w.y - w.z - FIG[w.k][1] * skala(w) - (w.m.boss ? 8 : 7), r = w.m.boss ? 84 : 56 * min(1.35, w.sk || 1); g.save(); g.globalAlpha = al; g.translate(w.x + 3 * sin(S.t * 9), y); g.scale(1, .42); g.rotate(S.t * 7); g.drawImage(jasnyWir(), -r / 2, -r / 2, r, r); g.restore(); };

  /* pierwsza arena zaczyna się spokojnie: zanim spadnie pierwszy potwór, szop wskakuje w księgę bliższą magowi i wychodzi tą dalszą, więc jego dymek nikogo nie zasłania. s.pokaz: 0 czeka na wir, 1 skacze, 2 mówi, 3 koniec, 9 bez pokazu */
  const POKAZ = ['Wchodzę jedną księgą,', 'wychodzę drugą!']; function pokaz(p) {
    const s = Nk.st, z = S.szop; if (p.fala || s.przeszedl || S.nk.t > 8) { s.pokaz = 3; return; } p.przerwa = max(p.przerwa, .85);
    if (!s.pokaz) { if (s.ks.length < 2 || !s.ks.every(dziala) || z.skacze || z.t < .34) return; const b = blizsza(S.mag); s.pokaz = 1; z.skacze = { x0: z.x, y0: z.y, x: b.x, y: b.y, t: 0, d: .5, h: 70 }; return; }
    if (s.pokaz === 1) { if (z.ksT) s.wPol = 1; else if (!z.skacze) { s.pokaz = s.wPol ? 2 : 0; if (s.wPol) Nk.mow('szop', POKAZ, 2.4); } return; }
    z.czeka = max(z.czeka, .2); if (S.napisy.some(n => n.f === z)) return; s.pokaz = 3; if (hypot(z.kx || 0, z.ky || 0) < .3) { z.kx = z.x < S.mag.x ? .8 : -.8; z.ky = -.3; } // wraca na bok maga, a nie za jego kapelusz
  }

  return {
    id: 'biblioteka', nazwa: 'Zaczarowana biblioteka', opis: 'Wchodzisz jedną księgą, wychodzisz drugą.', koniec: 'Cisza w bibliotece', lad: 1, dol: '#07040d',
    teren: { duze: { regal: 164, drabina: 142, wieza: 128, globus: 122, fotel: 130 }, srednie: { stos: 134, kufer: 118, lampa: 100 }, male: { tom: 80, zwoje: 82, swieca: 66, pioro: 88 }, barwy: { dal: [104, 98, 146], rant: [118, 98, 152], bok: ['#0a0712', '#2a2040'], fuga: ['#33284a', .9, .12] } },
    obrazki: ['ks_wir', 'ks_spi', 'ks_zam', 'wir', 'strzala', 'kaluza', 'kropla', 'kartka'],
    miejsca: [
      'stol',
      { c: 3, j: 5, fale: [['!ksiega'], ['ksiega', 'ksiega', 'ksiega']] },
      { c: 3, j: 6, fale: [['!kalamarz'], ['kalamarz', 'kalamarz', 'ksiega', 'ksiega']] },
      { c: 3, j: 6, fale: [['!ptak'], ['ptak', 'ptak', 'kalamarz', 'ksiega']], druga: [['ptak', 'ptak', 'ksiega', 'ksiega', 'kalamarz'], ['+ptak', 'ptak', 'kalamarz', 'ksiega', 'ksiega']] },
      'stol',
      { c: 3, j: 6, fale: [['mol']], boss: 1 }
    ],
    potwory: {
      ksiega: { nazwa: 'Gryząca księga', fig: [95.5, 214.4, 87.5, .32], spod: [96, 256], stany: { zam: [93, 211.5, 88, 1] }, kol: '#7a2f24', dobil: 'Ta książka naprawdę wciąga.', m: { ruch: 'skok', mon: 3, hp: 52, krok: 50, czeka: .3, h: 18, waga: 1 }, ...ksiega },
      kalamarz: { nazwa: 'Kałamarz', fig: [88, 233.9, 82, .32], spod: [88, 269], kol: '#3a4c6c', dobil: 'Został z ciebie kleks.', m: { ruch: 'kolysz', mon: 3, hp: 54, krok: 34, czeka: .12, h: 5, waga: 1.2, dystans: 150 }, ...kalamarz },
      ptak: { nazwa: 'Papierowy ptak', fig: [135, 211.4, 87, .32], spod: [135, 254], kol: '#cbb27c', dobil: 'To był tylko papier. Ale ostry.', m: { ruch: 'skok', mon: 3, hp: 48, krok: 56, czeka: .24, h: 24, waga: .8, dystans: 140 }, ...ptak },
      mol: { nazwa: 'Mól książkowy', fig: [217.5, 287.7, 197.5, .3], spod: [218, 341], kol: '#a08a68', dobil: 'Mól zjadł książkę, a ciebie na deser.', poc: 'kartka', m: { ruch: 'zawis', mon: 55, hp: 19000, krok: 56, czeka: .7, h: 18, waga: 2.8, promien: 84, boss: 1, co: 1.3, ataki: ['sciana', 'przejdz', 'pyl', 'zjada'] }, zachowaj: (w, dt, wol, d) => boss(w, dt, wol, d) || d < 150, faza2: { zly: 1, atak: 'przelot', mow: 'Otworzył trzecią księgę!' } }
    },
    ataki,
    ang: {
      'Zaczarowana biblioteka': 'Enchanted library', 'Wchodzisz jedną księgą, wychodzisz drugą.': 'Walk into one book, come out of the other.', 'Cisza w bibliotece': 'Silence in the library', 'Gryząca księga': 'Biting Book', 'Kałamarz': 'Inkwell', 'Papierowy ptak': 'Paper Bird', 'Mól książkowy': 'Bookworm Moth',
      'Ta książka naprawdę wciąga.': 'This book really pulls you in.', 'Został z ciebie kleks.': 'All that is left of you is an ink blot.', 'To był tylko papier. Ale ostry.': 'It was only paper. But sharp.', 'Mól zjadł książkę, a ciebie na deser.': 'The moth ate a book, and you for dessert.',
      'Wchodzę jedną księgą,': 'I walk into one book', 'wychodzę drugą!': 'and come out of the other!', 'Kręci mu się w głowie!': 'It is dizzy!', 'Otworzył trzecią księgę!': 'He opened a third book!'
    },
    haki: {
      plansza() { pylO(); Object.assign(Nk.st, { ks: [], kule: [], plamy: [], lot: [], mury: [], nici: [], bylo: [], nicT: 3, nr: 0, sen: 0, kam: 0, fala: 0, s0: 0, dymek: -9, pokaz: 9 }); },
      start(p) { const s = Nk.st; s.fala = 0; s.ks = []; for (let i = 0; i < 2; i++) dodaj(miejsce(p, s.ks), .15 + .2 * i); if (p.nr === 1 && !Nk.rzekl().includes(POKAZ.join(' '))) s.pokaz = 0; },
      wyjscie() { wirJ = null; },
      koniec() { const s = Nk.st; s.kule = []; s.mury = []; s.lot = []; for (const q of s.plamy) q.d = min(q.d, q.t + .4); for (const b of s.ks) { b.do = null; b.pluje = b.zaj = null; if (b.f === 'jest' || b.f === 'otw') faza(b, 'zam'); else faza(b, 'ucieka'); } }, // po wygranej księgi zamykają się i odlatują
      krok(dt, p) {
        const s = Nk.st, r = min(.05, S.t - s.s0); s.s0 = S.t; if (S.napisy.some(n => n.t >= 0)) s.dymek = S.t; if (S.mag.ksT) przechodzi(S.mag, r); /* mag nie utknie w wirze nawet wtedy, gdy czas stanie */ krokKs(dt); wylatuja(dt); krokLotu(dt); for (const q of s.plamy) q.t += dt; s.plamy = s.plamy.filter(q => q.t < q.d);
        if (s.kam > 0 && Nk.trwa) { s.kam -= r; const [x, y] = okoWalki(p, S.mag), q = 1 - exp(-6 * r); kam.x += (x - kam.x) * q; kam.y += (y - kam.y) * q; } // kamera szybciej dogania maga
      },
      walka(dt, p) {
        const s = Nk.st, B = p.boss && S.wrogowie.find(w => w.k === 'mol' && !w.pada); krokMurow(dt); if (s.pokaz < 3) pokaz(p);
        if (p.boss) { // w Egzaminie obok Mola bywa drugi boss: gdy Mól padnie pierwszy, księgi, którymi akurat się bawił, mają dalej działać
          const at = B && B.at || null; if (B && B.wl && !at) nieBije(B, 0); if (B && !at && !B.ukr && B.wyn < 1) B.wyn = 1; for (const b of s.ks) { if (b.zaj && b.zaj !== at) b.zaj = null; if (b.pluje && b.pluje !== at) b.pluje = null; if (b.gryz && b.f === 'jest' && !b.zaj) b.gryz = 0; if (b.f === 'zjedz' && b.kto !== at) { Object.assign(b, miejsce(p, otwarte()), { f: 'leci', t: 0, gryz: 0 }); } if (b.f === 'pluty' && b.t >= .95) { faza(b, 'otw'); dzw('stuk', .8); kurz(b.x, b.y + 14, 1.6); if (B) trafPole({ x: b.x, y: b.y, r: 60 }, B, 1); } } if (B && B.faza && s.ks.length < 3 && !s.trzy) { s.trzy = 1; dodaj(miejsce(p, s.ks, 240), .1); } return;
        }
        if (p.fala > 0 && p.fala < p.fale.length && !S.wrogowie.some(w => !w.pada && !w.kukla) && s.fala !== p.fala) { s.fala = p.fala; przenies(p); } // padła cała fala: księgi zmieniają miejsca, zanim przyjdzie następna
      },
      po(dt) { const z = S.szop; for (const w of S.wrogowie) if (!w.pada && !w.m.boss) porwany(w, dt); if (Nk.trwa) { wchodza(); if (!z.ksT && !z.skacze && z.t > .34) for (const b of Nk.st.ks) if (wKole(z, b, 75)) { const l = wylot(b, z.x - b.x || 1, z.y - b.y); z.skacze = { x0: z.x, y0: z.y, x: l.x, y: l.y, t: 0, d: .34, h: 30 }; break; } } /* szop nie siada na księdze */ for (const o of [S.szop, ...S.duszki, ...S.wrogowie]) if (o.ksT) przechodzi(o, dt); },
      tempo: o => o.ksT ? 0 : o.k !== 'kalamarz' && !(o.m && o.m.boss) && Nk.st.plamy.length && wPlamie(o) ? .55 : 1,
      ladowanie: (x, y) => !Nk.st.ks.some(b => wKole({ x, y }, b.do || b, 84)), kosci: () => true,
      hud(w, h) { // nazwa krainy na początku drogi: gra pisze ją zawsze tak samo dużą i długa wychodzi za ekran, więc tu maluje się tak jak tam, tylko dopasowana do szerokości
        const s = Nk.st, q = S.tytul || s.tytul; if (!q || S.t > q.d) return; S.tytul = null; s.tytul = q; const t = tl(q.txt); g.save(); g.globalAlpha = min(1, S.t / .4) * min(1, (q.d - S.t) / .6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `800 46px ${CZCION}`; if (s.tytT !== t) { s.tytT = t; s.tytR = min(1, (w - 56) / g.measureText(t).width); } g.translate(w / 2, h * .18); g.scale(s.tytR, s.tytR); g.lineWidth = 7; g.strokeStyle = '#0d0a1ee0'; g.strokeText(t, 0, 0); g.fillStyle = '#ffd98a'; g.fillText(t, 0, 0); g.restore();
      },
      wrog(w, dt) { if (w.ksT) return true; const q = w.wl; if (q && q.sp) return true; if (q && q.ks) { w.wl = null; return false; } if (!q || !q.osz) return false; q.t += dt; w.a = 9 * sin(q.t * 9) * (1 - .6 * q.t / q.d); if (q.t >= q.d) { Nk.przerwij(w); w.czeka = .25; } return true; },
      trafiony(w, ile) { if (w.zamk > 0) return ile * .15; if (w.k === 'ksiega' && !w.wl) w.ran = (w.ran || 0) + ile; const q = w.wl; if (q && q.osz) return ile * 1.5; if (q && q.lagodny && !w.m.boss || w.k === 'kalamarz' && w.ink < 1) return ile * 1.6; if (w.m.boss && w.at && (w.at.osz || w.at.n0 === 'biblioteka_zjada' && w.at.f === 3)) return ile * 1.4; return ile; },
      zabity(w) { w.ksT = null; if (w.k === 'mol') Nk.st.kule = Nk.st.lot = []; },
      kula,
      rys(lista, wi) {
        const s = Nk.st; for (const q of s.plamy) if (wi(q.x, q.y, 90)) rysPlame(q); for (const b of s.ks) if (b.f === 'ucieka' || wi(b.x, b.y, 460)) { const r = rysKs(b); if (r) lista.push([b.y + 300, r]); } for (const q of s.nici) rysNic(q);
        for (const q of s.mury) for (const o of q.l) if (stoi(o.x, o.y) && wi(o.x, o.y, 40)) { const e = wsp(q.t / .5), i = I.nk_kartka, z = 26 * e + 2 * sin(S.t * 12 + o.x); rysCien(o.x, o.y, z, 7); lista.push([o.y + 8, () => { blaskP(o.x, o.y - z, 21, '#ff3a22', .55 * e, 1); g.save(); g.globalAlpha = e; g.translate(o.x, o.y - z); g.rotate(.4 * sin(S.t * 9 + o.y)); const k = 34 * (.4 + .6 * e); g.drawImage(i, -k / 2, -k / 2, k, k * i.height / i.width); g.restore(); }]); }
        for (const r of s.lot) { const f = min(1, r.t / r.d); rysCien(r.x0 + (r.x - r.x0) * f, r.y0 + (r.y - r.y0) * f, 100 * (1 - f), 9); lista.push([r.y0 + (r.y - r.y0) * f + 5, () => rysLot(r)]); }
        for (const z of S.zetony) if (z.ks && !z.odbity) lista.push([z.y + 11, () => blaskP(z.x, z.y - z.z, 34, '#7a86ff', .85, 1)]); // czar, który przeszedł przez księgę, świeci mocniej
        for (const w of S.wrogowie) { if (w.pada || w.ukr) continue; if (w.k === 'ptak' && w.wl && w.wl.zl > .02) { rysCien(w.x, w.y, w.z, 20 * w.wl.zl); lista.push([w.y + 1, () => rysStrzale(w)]); } if (w.wl && w.wl.osz) lista.push([w.y + 1, () => zawrot(w, o1(w.wl.t * 6) * o1((w.wl.d - w.wl.t) * 5))]); else if (w.at && w.at.osz) lista.push([w.y + 1, () => zawrot(w, 1)]); }
      }
    }
  };
})());
