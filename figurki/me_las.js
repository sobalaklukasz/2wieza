/* Mechanika Mrocznego lasu, tylko w Egzaminie dla jednego gracza (silnik: nowekr.js, opis haków: robocze/NOWE_KRAINY.md).
   Na arenie rosną śpiące purchawki. Nadepnięta puchnie i pęka, a potwory w jej chmurze zasypiają; mag w chmurze idzie dwa razy wolniej. Purchawki leżą w Nk.st.p, chmury w Nk.st.ch, a sen potwora w w.wl (sen: 1). */
Nk.mechanika((() => {
  const R = 95, STOPA = 40, ZA = .75, CHM = 2.4, GASNIE = .5, SEN = 3, SZER = 92; // R: promień chmury, STOPA: jak blisko trzeba podejść, ZA: ile puchnie, CHM i GASNIE: ile chmura działa i ile się rozwiewa, SEN: ile śpi zwykły potwór, SZER: szerokość purchawki
  const o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }, spi = w => !!(w.wl && w.wl.sen), LILA = ['#b98ae0', '#d9b8f0', '#8a62b4'];
  const pylki = (x, y, ile, v) => { for (let i = 0; i < ile; i++) { const a = i / ile * 2 * PI + random(); S.okruchy.push({ x: x + cos(a) * 14, y: y + sin(a) * 8, z: los(16, 50), vx: cos(a) * 80 * v, vy: sin(a) * 46 * v, vz: los(40, 120) * v, o: 0, vo: los(-6, 6), r: los(1.1, 2.3), kol: LILA[i % 3], t: .45 }); } };

  /* ---------- purchawki ---------- */
  function miejsce(p) { // wolne miejsce: na całym kaflu, z dala od przejść, maga, bossów i innych purchawek
    const s = Nk.st, bramy = [p.we, p.wy].filter(Boolean); let naj = null, nk = 1e9;
    for (const k of Nk.wewn(p)) for (let i = 0; i < 3; i++) {
      const x = hx(k.c) + los(-34, 34), y = hy(k.j) + los(-20, 24), c = { x, y }; if (![[0, 0], [40, 0], [-40, 0], [0, -30], [0, 14]].every(([a, b]) => wolno(x + a, y + b, 22) && wPolanie(p, { x: x + a, y: y + b })) || S.kaluze.some(q => odl(q, c) < q.r + 40) || S.ogn && odl(S.ogn, c) < 120) continue;
      let kara = random() * 40; const blisko = (o, ile, razy) => { const d = odl(o, c); if (d < ile) kara += (ile - d) * razy; }; blisko(S.mag, 190, 3); for (const b of bramy) blisko(b, 150, 2); for (const q of s.p) blisko(q, 250, 2); for (const q of s.ch) blisko(q, 200, 1); if (s.ost) blisko(s.ost, 160, 1); for (const w of S.wrogowie) if (!w.pada) blisko(w, w.m.boss ? 190 : 70, 1.5);
      if (kara < nk) { nk = kara; naj = c; }
    } return naj;
  }
  function rosnij(p) { const c = miejsce(p); if (!c) return false; Nk.st.p.push({ ...c, f: 'rosnie', t: 0, k: random() < .5 ? -1 : 1, o: random() * 6 }); kurz(c.x, c.y, 1); dzw('pek', 1.2); return true; }
  const zmien = (b, f) => { b.f = f; b.t = 0; };
  function peknij(b) {
    zmien(b, 'skora'); Nk.st.ch.push({ x: b.x, y: b.y, t: 0, k: b.k, o: b.o, byl: new Set() }); Nk.st.ost = { x: b.x, y: b.y }; pylki(b.x, b.y, 10, 1); kurz(b.x, b.y, 1.6); dzw('kich'); trzes = max(trzes, 3);
  }
  function krokP(dt, p) {
    const s = Nk.st; s.p = s.p.filter(b => {
      b.t += dt; if (b.f === 'rosnie' && b.t >= .5) zmien(b, 'stoi'); else if (b.f === 'puchnie' && b.t >= ZA) peknij(b); else if (b.f === 'skora' && b.t > 1.5) zmien(b, 'znika'); return !(b.f === 'znika' && b.t >= .5);
    }); s.ch = s.ch.filter(c => (c.t += dt) < CHM + GASNIE);
  }
  const zasieg = c => R * wsp(c.t / .3), wChmurze = o => Nk.st.ch.some(c => c.t < CHM && odl(c, o) < zasieg(c));

  /* ---------- sen ---------- */
  const moze = w => zywy(w) && !w.kukla && !w.m.stoi && !w.wl && !Nk.wLocie(w) && !(w.banka > 0) && !(w.skor > 0 || w.kam > 0) /* schowany w skorupie albo w kamieniu nie wdycha pyłku */ && !((w.wyn ?? 1) < .95) && !(w.skacze && w.skacze.duzy) && !(w.prz && w.prz.leci) && !(w.at && (w.niewid ?? 1) < .95) && wolno(w.x, w.y);
  function porzuc(w) { // stare potwory trzymają zapowiedziany atak we własnych polach: znika razem ze swoim znakiem
    if (w.prz) { w.prz = null; w.pzCd = los(2, 3.4); } const n = w.nur; if (n) { n.b = zamknijB(n.b); n.f = 'gora'; n.t = max(n.t, 1.2); } if (w.grN > 0) w.grN = 0; const gr = S.rzuty.filter(r => r.typ === 'grob' && r.kto === w); if (gr.length) { S.rzuty = S.rzuty.filter(r => !gr.includes(r)); S.kregi = S.kregi.filter(k => k.typ !== 'uwaga' || !gr.some(r => r.x === k.x && r.y === k.y)); }
    if (w.mierzy > 0) { w.mierzy = 0; w.strzal = w.m.strzal; } w.pal = 0; if (w.lad) { w.lad = 0; w.rz = 1.2; } w.napiecie = w.zryw = w.seria = 0; w.ruch = w.skacze = w.cel = null; if (w.at) { w.at = null; w.atCd = 1; }
  }
  function uspij(w) { const z = w.z || 0; porzuc(w); w.wl = { t: 0, d: w.m.boss ? .8 : w.du ? 1.7 : SEN, z, a: w.a || 0, k: random() < .5 ? -1 : 1, sen: 1, lagodny: 1 /* śpiący nie rani dotykiem */ }; bujnij(w, 7); Nk.st.uspil++; }
  function krokSnu(w, dt) {
    const q = w.wl; if (w.pada) return; q.t += dt; const u = o1(q.t / .22), e = min(1, q.t * 3, (q.d - q.t) * 4); w.z = q.z * (1 - u * u); w.a = q.a * (1 - u) + (7 * q.k + 3.5 * sin(q.t * 2.6)) * max(0, e); /* głowa opada na bok i lekko się kiwa */
    if (q.t >= q.d) { w.z = 0; Nk.przerwij(w); w.czeka = .35; bujnij(w, 8); }
  }

  /* ---------- rysunek ---------- */
  function rysP(b) {
    const i = b.f === 'skora' || b.f === 'znika' && !b.cala ? 'nk_skora' : 'nk_kula', od = 1 - o1(b.t / .3); let sx = 1, sy = 1, w = 1;
    if (b.f === 'rosnie') { const u = o1(b.t / .5); w = wsp(u * 1.25); sx = sy = .72 + .28 * wsp(u) + .07 * sin(u * PI); }
    else if (b.f === 'stoi') { const q = .025 * sin(b.t * 2.1); sx = 1 - q; sy = 1 + q; }
    else if (b.f === 'puchnie') { const u = b.t / ZA, q = .3 * wsp(u) + .025 * u * sin(b.t * 46); sx = 1 + q; sy = 1 + q * .85; }
    else if (b.f === 'skora') { sx = 1 + .24 * od * od; sy = 1 - .3 * od * od + .06 * sin(min(1, b.t / .5) * PI * 2) * (1 - o1(b.t / .5)); }
    else { const u = b.t / .5; w = 1 - wsp(u); sx = sy = 1 - .2 * u; }
    const n = I[i], W = SZER * sx, H = SZER * n.height / n.width * sy; g.save(); g.translate(b.x, b.y + 11); if (w < 1) { g.beginPath(); g.rect(-120, -200, 240, 194); g.ellipse(0, -7, W * .5, 9, 0, 0, 7); g.clip(); } g.scale(b.k, 1); g.drawImage(n, -W / 2, -H * w, W, H); g.restore();
  }
  const widac = c => wsp(c.t / .25) * (1 - wsp((c.t - CHM) / GASNIE)), rozm = c => 2.45 * R * (.3 + .7 * wsp(c.t / .34)) * (1 + .12 * o1((c.t - CHM) / GASNIE));
  function rysCh(c, gora) { // jedna warstwa leży pod figurkami, druga, bledsza, unosi się przed nimi, więc widać, kto jest w środku
    const u = c.t + c.o, W = rozm(c) * (1 + .025 * sin(u * 2.3 + gora * 2)); Nk.plasko('nk_chmura', c.x + 4 * sin(u * 1.4 + gora * 3), c.y - (gora ? 20 : 0), W * (gora ? .9 : 1), { sp: .59, kat: .12 * sin(u * .9 + gora), al: widac(c) * (gora ? .36 : .8), odb: gora ? -c.k : c.k });
  }
  function rysSen(w) { // małe obłoczki pyłku nad głową
    const q = w.wl, H = FIG[w.k][1] * skala(w), s = w.m.boss ? 1.5 : w.du ? 1.3 : 1, e = min(1, q.t * 4, (q.d - q.t) * 4); if (e <= 0) return;
    for (const f of [0, .33, .67]) { const u = (q.t * .6 + f) % 1; obr('nk_chmura', w.x + (6 + 16 * u + 4 * sin(u * 7)) * s, w.y - w.z - H - (4 + 36 * u) * s, (15 + 20 * u) * s, e * .95 * min(1, u * 5, (1 - u) * 2.5)); }
  }

  return {
    id: 'las', obrazki: ['kula', 'skora', 'chmura'],
    ang: { 'Nadepnij na purchawkę,': 'Step on a puffball', 'a uśpi potwory!': 'to put monsters to sleep!', 'W tej chmurze zwalniam!': 'This cloud slows me down!' },
    haki: {
      plansza() { Object.assign(Nk.st, { p: [], ch: [], co: 0, ost: null, mowi: 0, wCh: 0, uspil: 0 }); },
      start(p) { Object.assign(Nk.st, { co: p.boss ? 3 : .5, mowi: !p.boss && !!store.get('fig_czas') }); }, // na zupełnie pierwszej arenie szop tłumaczy klepsydrę, więc o purchawkach mag mówi na drugiej
      koniec() { const s = Nk.st; for (const b of s.p) if (b.f !== 'znika' && b.f !== 'skora') { b.cala = 1; zmien(b, 'znika'); } else if (b.f === 'skora') zmien(b, 'znika'); for (const c of s.ch) c.t = max(c.t, CHM); for (const w of S.wrogowie) if (spi(w)) Nk.przerwij(w); },
      krok(dt, p) { if (dt) { krokP(dt, p); for (const w of S.wrogowie) if (spi(w)) krokSnu(w, dt); } },
      walka(dt, p) {
        const s = Nk.st, m = S.mag, ile = p.boss ? 1 : 3;
        if ((s.co -= dt) <= 0) { const n = s.p.filter(b => b.f !== 'skora' && b.f !== 'znika').length; s.co = n < ile && !(n + s.ch.length >= ile) && rosnij(p) && n + 1 < ile ? .45 : .5; }
        for (const b of s.p) if (b.f === 'stoi' && Nk.naZiemi(m) && odl(b, m) < STOPA) { zmien(b, 'puchnie'); s.co = max(s.co, p.boss ? 12 : 6); dzw('wdech'); Nk.znakKola(b.x, b.y, R, ZA, () => b.f === 'puchnie' && Nk.trwa ? b.t : 99); }
        for (const c of s.ch) if (c.t < CHM) for (const w of S.wrogowie) if (!c.byl.has(w) && odl(c, w) < zasieg(c) && moze(w)) { c.byl.add(w); uspij(w); }
        s.wCh = wChmurze(m) ? s.wCh + dt : 0; if (S.napisy.length || !p.fala) return; if (s.mowi && s.p.some(b => b.f === 'stoi')) { s.mowi = 0; Nk.mow('mag', ['Nadepnij na purchawkę,', 'a uśpi potwory!']); } else if (s.wCh > .3) Nk.mow('mag', 'W tej chmurze zwalniam!', 2.4);
      },
      wrog: w => spi(w),
      tempo: o => o === S.mag && wChmurze(o) ? .5 : 1,
      trafiony(w, ile, kier) { if (!kier || !spi(w) || w.wl.bity) return ile; w.wl.bity = 1; pylki(w.x, w.y, 6, .7); return ile * 2; }, // pierwszy cios w śpiącego jest dwa razy mocniejszy
      ladowanie: (x, y) => Nk.st.p.every(b => odl(b, { x, y }) > 60),
      rys(lista, wi) {
        const s = Nk.st; for (const c of s.ch) if (wi(c.x, c.y, 130)) { rysCh(c, 0); lista.push([c.y + 46, () => rysCh(c, 1)]); }
        for (const b of s.p) if (wi(b.x, b.y, 80)) { const e = b.f === 'rosnie' ? o1(b.t / .4) : b.f === 'znika' ? 1 - o1(b.t / .45) : 1; if (e > .05) { g.save(); g.globalAlpha = .8 * e; g.drawImage(cien, b.x - 56, b.y - 17, 112, 40); g.restore(); } lista.push([b.y, () => rysP(b)]); }
        for (const w of S.wrogowie) if (spi(w) && !w.pada && !w.ukr) lista.push([w.y + .4, () => rysSen(w)]);
      }
    }
  };
})());
