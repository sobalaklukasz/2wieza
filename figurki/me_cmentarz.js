/* Mechanika cmentarza, tylko w Egzaminie dla jednego gracza (silnik: nowekr.js, mechanika): latarnie.
   Na arenie stoją trzy zgaszone latarnie. Mag zapala latarnię, gdy do niej podejdzie; w kole jej światła potwory płoną. Gdy długo nie pali się żadna, robi się ciemniej i przylatują znudzone duchy: czerwone koło pokazuje, gdzie duch spadnie na maga. Zapalona latarnia płoszy ducha.
   Latarnie: Nk.st.l, duch: Nk.st.d (najwyżej jeden), ciemność: Nk.st.mrok (0-1). */
Nk.mechanika((() => {
  const ZAPAL = 55, SWIATLO = 100, PALI = 8, DYMI = 3, CO = .7, WYS = 116, SLUP = 14, SZYBA = .508, BOK = .194; // z jak bliska mag zapala, promień światła, ile sekund świeci, ile potem dymi i nie da się zapalić, co ile sekund parzy, wysokość latarni, promień słupka, gdzie na obrazku jest szyba: jak wysoko i jak daleko w bok od słupka
  const CIEMNO = [5, 8], NAST = [5, 9], MIERZY = .9, ZNAK = 44, DUCH = 76; // [arena, boss]: po ilu sekundach bez światła robi się ciemno i co ile potem przylatuje duch; ile widać znak, jego promień, wysokość ducha
  const o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }, moc = l => l.pali > 0 ? min(1, l.t / .35, l.pali / 1.1) : 0; // moc: jak jasno świeci, 0-1
  const czeka = l => l.wst >= 1 && !(l.pali > 0) && !(l.dymi > 0), stoiL = l => l.wst > .3 && !l.znika; // czeka: można ją zapalić

  /* ---------- miejsca ---------- */
  const luz = (x, y) => { for (let i = 0; i < 8; i++) if (!stoi(x + cos(i * PI / 4) * 46, y + sin(i * PI / 4) * 34) || !wolno(x + cos(i * PI / 4) * 46, y + sin(i * PI / 4) * 34, 14)) return false; return wolno(x, y, 24); }; // wkoło latarni zostaje przejście
  function miejsca(p) { // trzy miejsca jak najdalej od siebie, a nie przy magu, nie pod potworem i nie za rzeczami przy dolnym brzegu
    const l = [], m = S.mag; for (const k of Nk.wewn(p)) for (const [a, b] of [[0, 0], [34, 0], [-34, 0], [0, 30], [0, -30]]) {
      const q = { x: hx(k.c) + a, y: hy(k.j) + b }; if (!luz(q.x, q.y) || odl(q, m) < 120 || S.wrogowie.some(w => !w.pada && odl(q, w) < 60) || [p.we, p.wy, p.bWe, p.bWy].some(b => b && odl(q, b) < 90)) continue;
      q.zle = (stoi(q.x, q.y + 74) ? 0 : 70) + max(0, 70 - odl(q, p.sr)) + random() * 40; l.push(q); }
    const w = []; while (w.length < 3 && l.length) { let naj = null, nd = -1e9; for (const q of l) { const d = min(260, ...w.map(o => odl(o, q))) - q.zle; if (d > nd) { nd = d; naj = q; } } if (w.some(o => odl(o, naj) < 120)) break; w.push(naj); } return w;
  }

  /* ---------- latarnie ---------- */
  function zapal(l) { l.pali = PALI; l.t = 0; const s = Nk.st; s.bez = 0; s.byla = 1; dzw('ogien'); bujnij(S.mag, 5); for (let i = 0; i < 6; i++) iskra(l.x + l.k * WYS * BOK + los(-6, 6), l.y, WYS * SZYBA + los(-8, 8), 1); if (s.d && s.d.f < 2) plosz(s.d, l); }
  const iskra = (x, y, z, k = 1) => S.okruchy.push({ x, y, z, vx: los(-16, 16), vy: los(-4, 4), vz: los(30, 90) * k, o: 0, vo: los(-6, 6), r: los(.8, 1.5), kol: random() < .5 ? '#ff8a2a' : '#ffd060', t: .6 });
  function krokL(dt) {
    const s = Nk.st, gra = Nk.czynna(), m = S.mag;
    s.l = s.l.filter(l => {
      if (l.znika) { l.pali = min(l.pali, .5); l.wst -= dt / .6; l.kurz = (l.kurz || 0) - dt; if (l.kurz < 0) { l.kurz = .16; kurz(l.x + los(-8, 8), l.y, .8); } if (l.wst <= 0) return false; }
      else if (l.wst < 1) { if ((l.op -= dt) > 0) return true; if (!l.wst) { dzw('kamien', .7); } l.wst = min(1, l.wst + dt / .7); l.kurz = (l.kurz || 0) - dt; if (l.kurz < 0) { l.kurz = .16; kurz(l.x + los(-8, 8), l.y, .9); } if (l.wst >= 1) dzw('stuk', .8); }
      if (l.pali > 0) { l.t += dt; l.pali -= dt; if (l.pali <= 0) { l.pali = 0; l.dymi = DYMI; dzw('gasnie', .7); } } else if (l.dymi > 0) l.dymi -= dt;
      if (gra && czeka(l) && Nk.naZiemi(m) && odl(m, l) < ZAPAL) zapal(l); return true;
    });
    if (!gra || !dt) return;
    for (const w of [...S.wrogowie]) { // w świetle płoną
      if (!zywy(w) || w.kukla || Nk.wLocie(w) || !s.l.some(l => moc(l) > .5 && odl(w, l) < SWIATLO)) { w.meL = .25; continue; }
      w.meP = S.t + .35; if (random() < dt * 5) iskra(w.x + los(-14, 14), w.y, los(10, 50), .8); if ((w.meL = (w.meL ?? .25) - dt) > 0) continue; w.meL = CO; s.hity++; podpal(w, .8, .1); /* sam znak ognia nad głową; boli dopiero cios */ dzw('pek', .5); traf(w, w.max * (w.m.boss ? .007 : w.du || w.zl ? .05 : .12), sign(w.x - S.mag.x) || 1);
    }
  }

  /* ---------- duch ---------- */
  function przylec() { const m = S.mag, k = random() < .5 ? 1 : -1; Nk.st.d = { f: 0, t: 0, k, x: m.x + k * (wid.w / 2 + 70), y: m.y - 50, z: 130, al: 0, a: 0 }; const d = Nk.st.d; d.x0 = d.x; d.y0 = d.y; d.z0 = d.z; dzw('wiatr', .7); }
  const faza = (d, f) => { d.f = f; d.t = 0; d.x0 = d.x; d.y0 = d.y; d.z0 = d.z; d.a0 = d.a; };
  function plosz(d, l) { d.kx = sign(d.x - l.x) || d.k; faza(d, 3); dzw('kich', .7); } // znak gaśnie sam, bo pyta o fazę
  function krokD(dt) {
    const s = Nk.st, d = s.d, m = S.mag; if (!d) return; d.t += dt; if (d.f < 2 && (!Nk.trwa || m.pada)) plosz(d, m);
    if (d.f === 0) { // podlatuje z brzegu ekranu i staje w powietrzu obok maga
      const e = 1 - (1 - o1(d.t / .9)) ** 2; d.x = d.x0 + (m.x + d.k * 74 - d.x0) * e; d.y = d.y0 + (m.y - 4 - d.y0) * e; d.z = d.z0 + (84 - d.z0) * e; d.al = o1(d.t / .3); d.a = 9 * d.k * (1 - e);
      if (d.t >= .9 && Nk.naZiemi(m)) { faza(d, 1); d.cx = m.x; d.cy = m.y; Nk.znakKola(m.x, m.y, ZNAK, MIERZY, () => Nk.st && Nk.st.d === d && d.f === 1 ? d.t : 99); }
    } else if (d.f === 1) { // cofa się do zamachu i spada na znak
      const b = wsp(d.t / .5), u = o1((d.t - .58) / (MIERZY - .58)) ** 1.7, bx = d.x0 + d.k * 20 * b, bz = d.z0 + 22 * b; d.x = bx + (d.cx - bx) * u; d.y = d.y0 + (d.cy + 2 - d.y0) * u; d.z = bz + (6 - bz) * u; d.a = d.k * (10 * b - 30 * u);
      if (d.t >= MIERZY) { faza(d, 2); s.ciosy++; dzw('wiatr', .8); kurz(d.cx, d.cy, 1.3); const h = m.hp; if (dt) Nk.bije({ x: d.cx, y: d.cy, r: ZNAK + 8 }, 'duch', { wrogowie: 0, duzy: 0 }); if (m.hp < h) s.wMaga++; }
    } else { // 2: odlatuje w drugą stronę, 3: ucieka od światła
      const T = d.f === 2 ? 1.1 : .9, u = o1(d.t / T), k = d.f === 2 ? -d.k : d.kx; d.x = d.x0 + k * 270 * u ** (d.f === 2 ? 1 : 1.5); d.y = d.y0 - 40 * u; d.z = d.z0 + (d.f === 2 ? 170 : 90) * wsp(u) + (d.f === 3 ? 26 * sin(min(1, u * 3) * PI) : 0); d.a = d.a0 * (1 - wsp(u * 3)) + 12 * k * wsp(u * 2); d.al = min(d.al, o1((1 - u) / .4)); if (u >= 1) s.d = null;
    }
  }

  /* ---------- rysunek ---------- */
  let plama = null, noc = null; const kolo = (l, R = 128) => { const c = document.createElement('canvas'); c.width = c.height = 2 * R; const k = c.getContext('2d'), q = k.createRadialGradient(R, R, 0, R, R, R); for (const [a, b] of l) q.addColorStop(a, b); k.fillStyle = q; k.fillRect(0, 0, 2 * R, 2 * R); return c; };
  function rysL(l) {
    const i = I.nk_latarnia, h = WYS, w = h * i.width / i.height, e = wsp(l.wst), j = moc(l), dr = l.wst < 1 ? 1.2 * sin(S.t * 60) : 0, mig = j * (.93 + .07 * sin(S.t * 13 + l.x));
    g.save(); g.beginPath(); g.rect(l.x - w, l.y - h - 20, 2 * w, h + 27); g.clip(); g.translate(l.x + dr, l.y + 7 + (1 - e) * h); g.scale(l.k, 1); g.drawImage(i, -w / 2, -h, w, h); if (j > 0) { g.globalAlpha = mig; g.drawImage(I.nk_latarnia_z, -w / 2, -h, w, h); } g.restore();
    const sx = l.x + l.k * h * BOK, sy = l.y + 7 - h * SZYBA; if (j > 0) { g.save(); g.globalCompositeOperation = 'lighter'; blaskP(sx, sy, 40 + 2 * sin(S.t * 11 + l.y), '#ff9a3a', .5 * j, 1); g.restore(); }
    else if (czeka(l) && Nk.st.mrok > .1) blaskP(sx, sy, 24, '#ffb45a', Nk.st.mrok * (.3 + .2 * sin(S.t * 4 + l.x)), 1); // w ciemności szyba lekko się żarzy: tu można zapalić
    if (l.dymi > 0) for (let n = 0; n < 3; n++) { const u = (DYMI - l.dymi) * .55 - n * .3, f = u - floor(u); if (u > 0 && l.dymi > .5 * (1 - f)) obr('e_dym', sx + 7 * sin(u * 3 + n), sy - 22 - 46 * f, 12 + 22 * f, .4 * (1 - f) * min(1, f * 5) * min(1, l.dymi)); }
  }
  function rysD(d) { const i = I.nk_duch, h = DUCH, w = h * i.width / i.height, f = sin(S.t * 5); g.save(); g.globalAlpha = .92 * d.al; g.translate(d.x, d.y - d.z - h * .1 + 3 * f); g.rotate(d.a * PI / 180); g.scale(-d.k * (1 + .03 * f), 1 - .03 * f); g.drawImage(i, -w / 2, -h, w, h); g.restore(); }

  return {
    id: 'cmentarz', obrazki: ['latarnia', 'latarnia_z', 'duch'],
    zrodla: { duch: { img: 'duch', dobil: 'Duch zgasił ci światło.' } },
    ang: { 'Duch zgasił ci światło.': 'The ghost put out your light.', 'Podejdź do latarni,': 'Walk up to a lantern,', 'jej światło parzy potwory!': 'its light burns monsters!', 'Zapal latarnię,': 'Light a lantern,', 'a duch ucieknie!': 'and the ghost will flee!' },
    haki: {
      plansza() { Object.assign(Nk.st, { l: [], d: null, mrok: 0, bez: 0, co: 0, byla: 0, hity: 0, ciosy: 0, wMaga: 0 }); },
      start(p) { const s = Nk.st; s.l = s.l.filter(l => l.znika); s.l.push(...miejsca(p).map((q, i) => ({ x: q.x, y: q.y, k: q.x < p.sr.x ? 1 : -1, wst: 0, op: .15 + .22 * i, pali: 0, dymi: 0, t: 0 }))); s.bez = -2; s.co = .8; },
      koniec() { const s = Nk.st; for (const l of s.l) l.znika = 1; },
      krok(dt, p) { const s = Nk.st, B = p.boss ? 1 : 0; if (!Nk.trwa) dt = max(dt, min(.05, S.t - (s.tt ?? S.t))); s.tt = S.t; /* po walce wszystko schodzi z areny także wtedy, gdy czas stoi */ krokL(dt); krokD(dt); const c = Nk.trwa && !S.mag.pada && s.bez > CIEMNO[B]; s.mrok = o1(s.mrok + (c ? dt / 1 : -dt / .5)); },
      walka(dt, p) {
        const s = Nk.st, B = p.boss ? 1 : 0; if (!s.l.length) return; if (s.l.some(l => moc(l) > 0)) { s.bez = 0; s.co = .8; } else s.bez += dt;
        if (s.bez > CIEMNO[B] && !s.d && (s.co -= dt) <= 0 && !(s.co > -3 && S.kregi.some(k => k.typ === 'uwaga' || k.typ === 'pas' && B))) { s.co = NAST[B] - 2; przylec(); } // chwilę czeka, aż zgasną cudze czerwone znaki; 2 s trwa sam przelot
        if (S.napisy.length) return; // jeden dymek naraz
        if (!B && s.l.every(l => l.wst >= 1) && !s.byla) Nk.mow('mag', ['Podejdź do latarni,', 'jej światło parzy potwory!'], 3); else if (s.d && s.d.f < 2) Nk.mow('szop', ['Zapal latarnię,', 'a duch ucieknie!'], 2.6);
      },
      po() { for (const l of Nk.st.l) if (stoiL(l)) for (const o of [S.mag, S.szop, ...S.wrogowie]) { if (o.pada || o.ukr || o.skacze || Nk.wLocie(o) || o.m && (o.m.boss || o.wl)) continue; const d = odl(o, l); if (d >= SLUP + 11) continue; const k = d ? atan2((o.y - l.y) * FL, o.x - l.x) : 0, x = l.x + cos(k) * (SLUP + 13), y = l.y + sin(k) * (SLUP + 13) / FL; if (stoi(x, y)) { o.x = x; o.y = y; } } }, // kogo cios wepchnął w słupek, ten staje obok
      wolno: (x, y, r) => !Nk.st.l.some(l => stoiL(l) && hypot(x - l.x, (y - l.y) * FL) < SLUP + r * .6),
      ladowanie: (x, y) => !Nk.st.l.some(l => !l.znika && hypot(x - l.x, (y - l.y) * FL) < 46),
      kosci: () => true, // po wygranej latarnie schodzą pod ziemię
      rys(lista, wi) {
        const s = Nk.st; if (s.mrok > 0) { g.globalAlpha = .34 * wsp(s.mrok); g.fillStyle = '#04061a'; g.fillRect(kam.x - wid.w, kam.y - wid.h, 2 * wid.w, 2 * wid.h); g.globalAlpha = 1; } // ciemnieje ziemia; figurki i czerwone znaki leżą nad tym
        plama ||= kolo([[0, 'rgba(255,190,104,.7)'], [.45, 'rgba(255,156,70,.46)'], [.88, 'rgba(244,118,44,.3)'], [1, 'rgba(220,90,30,0)']]);
        for (const l of s.l) if (wi(l.x, l.y, 130)) { const j = moc(l); if (j > 0) { const R = SWIATLO * 1.06 * (.55 + .45 * wsp(j)) * (1 + .012 * sin(S.t * 9 + l.x)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = j * (.92 + .08 * sin(S.t * 13 + l.x)); g.drawImage(plama, l.x - R, l.y - R / FL, 2 * R, 2 * R / FL); g.restore(); } if (l.wst > 0) { g.save(); g.globalAlpha = o1(l.wst); rysCien(l.x, l.y - 1, 60 * (1 - wsp(l.wst)), 15); g.restore(); lista.push([l.y, () => rysL(l)]); } }
        for (const w of S.wrogowie) if (w.meP > S.t && !w.pada && !w.ukr) { const F = laz('ogien_k'), al = o1((w.meP - S.t) / .3), W = w.r * 1.15, H = W * 384 / 288; if (F) for (const [b, y, n0] of [[-.62, -2, 0], [.66, 3, 3], [.05, 9, 5]]) lista.push([w.y + y + .2, () => { const n = floor(S.t * 11 + n0) % 8; g.save(); g.globalAlpha = al; g.drawImage(F, n % 4 * 288, floor(n / 4) * 384, 288, 384, w.x + b * w.r - W / 2, w.y - (w.z || 0) + y + 5 - H, W, H); g.restore(); }]); } // płomyki przy podstawce
        if (s.d) rysCien(s.d.x, s.d.y, s.d.z, 13);
      },
      nad() { const s = Nk.st, m = S.mag; if (s.mrok > 0) { noc ||= kolo([[0, 'rgba(4,5,22,0)'], [.3, 'rgba(4,5,22,0)'], [.75, 'rgba(4,5,22,.4)'], [1, 'rgba(4,5,22,.5)']]); const R = hypot(wid.w, wid.h) * .72; g.save(); g.globalAlpha = wsp(s.mrok); g.drawImage(noc, m.x - R, m.y - 20 - R, 2 * R, 2 * R); g.restore(); } if (s.d) rysD(s.d); }
    }
  };
})());
