/* Mechanika bagna w Egzaminie (silnik: nowekr.js, haki: robocze/NOWE_KRAINY.md): po bokach areny rosną dwie rosiczki. Kto podejdzie, tego miejsce zaznacza czerwone koło, a potem paszcza spada i zamyka się: zwykły potwór znika w niej cały, olbrzym, złoty i boss tracą kawałek życia, mag jedno życie.
   Miejsca roślin leżą w p.rosl (hak uklad), same rośliny w Nk.st.r. Obrazek jest w częściach: liście z korzeniami stoją, łodyga się wygina, a głowa (otwarta albo zamknięta) sięga do celu. */
Nk.mechanika((() => {
  const SK = .19, PIEN = 27, SIEGA = 92, SIEGAP = 116, KOLO = 46, ZNAK = .72, SKOK = .14, ZUJE = 5; // SK: jednostek na piksel obrazka, PIEN: promień korzeni, na których nikt nie stanie, SIEGA i SIEGAP: jak blisko musi podejść mag i potwór, KOLO: promień znaku, ZUJE: ile sekund przeżuwa
  const LISC = [12, 445, 685, 337], LOD = [257, 418, 157, 157], OTW = [147, 31, 517, 424], ZAM = [152, 70, 483, 385], KX = 347, KY = 690; // części rośliny w pikselach arkusza: lewo, góra, szerokość, wysokość; KX, KY: środek korzeni
  const SZX = 326, SZY = 440, DOL = 556, GX = [400, 392], GY = [235, 262]; // szyja (tu głowa siedzi na łodydze), dół giętkiej łodygi, środek otwartej i zamkniętej głowy
  const o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }, spr = t => 1 - exp(-6 * t) * cos(t * 13); // spr: dochodzi do 1 z małym odbiciem

  /* ---------- miejsca: po jednej z lewej i z prawej, tak żeby ze środka areny było je widać, daleko od przejść ---------- */
  function uklad(p) {
    const ma = (x, y) => p.zbior.has(poleNa(x, y)), bramy = [p.we, p.wy, p.bWe, p.bWy].filter(Boolean), l = []; p.rosl = [];
    for (const s of [-1, 1]) for (let ox = 150; ox < 330; ox += 12) for (let oy = -130; oy < 210; oy += 14) {
      const x = p.sr.x + s * ox, y = p.sr.y + oy; let ok = 1; for (let i = 0; i < 12 && ok; i++) for (const r of [30, 60, 92]) if (!ma(x + cos(i * PI / 6) * r, y + sin(i * PI / 6) * r * .75)) ok = 0; if (!ok) continue; // dookoła musi dać się przejść
      const b = min(...bramy.map(q => hypot(q.x - x, (q.y - y) * 1.2))); if (b < 130) continue; l.push({ x, y, s, kara: abs(ox - (p.boss ? 245 : 205)) + abs(oy - (s < 0 ? 0 : 60)) * .7 + max(0, 190 - b) * 2 });
    }
    for (const s of [-1, 1]) { const q = l.filter(q => q.s === s).sort((a, b) => a.kara - b.kara)[0]; if (q) p.rosl.push({ x: q.x, y: q.y, k: -s }); } // k: w którą stronę patrzy, zawsze do środka areny
    return p.rosl.map(q => ({ x: q.x, y: q.y, r: 60 }));
  }
  const przyPniu = (x, y, r) => Nk.st.r.some(o => o.f !== 'chowa' && hypot(x - o.x, (y - o.y) * FL) < r);

  /* ---------- co robi roślina ---------- */
  const faza = (o, f) => { o.f = f; o.t = 0; };
  const wKole = (o, w, r = KOLO) => hypot(w.x - o.cx, (w.y - o.cy) * FL) < r, zwykly = w => !(w.m.boss || w.du || w.zl), jadalny = w => zywy(w) && !w.kukla && !Nk.wLocie(w) && !(w.z > 90) && !(w.banka > 0);
  const przed = (o, w) => (w.x - o.x) * o.k > -25; // gryzie tylko tam, gdzie patrzy
  const zajety = w => w.wl || w.cel || w.skacze || w.prz || w.ukr || w.wyn < .95 || w.at; // jest w połowie własnego ruchu albo ataku, więc roślina go nie zatrzyma
  const ziemia = (o, ile, r = 34) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: o.x + los(-r, r), y: o.y + los(-4, 10), z: 2, vx: los(-40, 40), vy: los(-8, 8), vz: los(60, 150), o: 0, vo: los(-8, 8), r: los(1.4, 3), kol: ['#3a3026', '#4a5a2a', '#2c241c'][i % 3], t: .3 }); };
  function wypatruje(o, p) { // najpierw zwykły potwór, potem duży, na końcu sam mag
    const m = S.mag, l = S.wrogowie.filter(w => jadalny(w) && !w.skacze && przed(o, w) && odl(w, o) < SIEGAP + (w.m.boss ? 25 : 0)).sort((a, b) => zwykly(b) - zwykly(a) || odl(a, o) - odl(b, o)), c = l[0] || (!m.pada && !Nk.wLocie(m) && przed(o, m) && odl(m, o) < SIEGA ? m : null); if (!c) return;
    const d = max(1, odl(c, o)), f = min(1, SIEGAP / d), x = o.x + (c.x - o.x) * f, y = o.y + (c.y - o.y) * f; if (p.boss && S.kregi.some(k => (k.typ === 'uwaga' && hypot(k.x - x, (k.y - y) * FL) < k.r + KOLO) || k.typ === 'pas')) return; // przy bossie najpierw jego znaki
    faza(o, 'znak'); o.cx = x; o.cy = y; const nr = o.nr = (o.nr || 0) + 1; Nk.znakKola(x, y, KOLO, ZNAK + SKOK, () => Nk.trwa && o.nr === nr && (o.f === 'znak' || o.f === 'skok') ? o.t + (o.f === 'skok' ? ZNAK : 0) : 99); dzw('nk_syk');
  }
  function kasa(o) { // paszcza się zamyka
    const m = S.mag; o.pelna = 0; dzw('nk_klap'); trzes = max(trzes, 4); kurz(o.cx, o.cy + 4, 1.4);
    const l = S.wrogowie.filter(w => jadalny(w) && wKole(o, w, KOLO + w.r * .3)).sort((a, b) => hypot(a.x - o.cx, a.y - o.cy) - hypot(b.x - o.cx, b.y - o.cy)), z = l.find(zwykly);
    for (const w of l) if (!zwykly(w)) { traf(w, w.max * (w.m.boss ? .03 : .3), o.k); o.pelna = 1; }
    if (z) { o.pelna = 1; Object.assign(z, { tar: 0, kam: 0, skor: 0, skorupa: 0, straz: 0 }); traf(z, z.max * 99, o.k); if (!z.pada) zabij(z, o.k); z.pada = max(z.pada, czasZamiany(z) - .02); Nk.st.zjadl = (Nk.st.zjadl || 0) + 1; } // zwykła śmierć z monetą, tylko figurki już nie widać, bo jest w paszczy
    if (!m.pada && !Nk.wLocie(m) && !(m.nietyk > 0) && wKole(o, m)) { o.pelna = 1; Nk.rani('rosiczka', { x: o.x, y: o.y }); if (!m.pada) { Nk.skok(m, { x: o.x + o.k * 150, y: m.y + (m.y < o.y ? -14 : 14), d: .46, h: 54 }); Nk.st.ugryzla = 1; } }
  }
  function krokR(o, dt, p) {
    const t0 = o.t; o.t += dt; o.c += dt;
    if (o.f === 'rosnie') { if (floor(o.t / .1) > floor(t0 / .1) && o.t < .5) ziemia(o, 3); if (o.t >= .9) { faza(o, 'czeka'); o.co = .5; } }
    else if (o.f === 'czeka') { if (Nk.czynna() && (o.co -= dt) <= 0) wypatruje(o, p); }
    else if (o.f === 'znak') { if (o.t >= ZNAK) { const n = o.t - ZNAK; faza(o, 'skok'); o.t = n; dzw('zryw', 1.3); } }
    else if (o.f === 'skok') { if (o.t >= SKOK) { kasa(o); faza(o, 'wraca'); } }
    else if (o.f === 'wraca') { if (o.t >= .42) faza(o, 'zuje'); }
    else if (o.f === 'zuje') { const d = o.pelna ? ZUJE : .7; if (o.pelna && floor(o.t / .62) > floor(t0 / .62)) dzw('nk_mlask'); if (o.t >= d) { faza(o, 'lyka'); if (o.pelna) dzw('galareta', .8); } }
    else if (o.f === 'lyka' && o.t >= .5) { faza(o, 'czeka'); o.co = p.boss ? 5 : .6; }
  }
  function mowi(kto, txt, d) { const n = S.napisy.length; Nk.mow(kto, txt, d); if (S.napisy.length > n) Nk.st.dym = S.napisy[n]; }
  function chowaj() { for (const o of Nk.st.r) if (o.f !== 'chowa') { o.zam = zamkniete(o); const g_ = glowa(o); o.odX = g_.x; o.odY = g_.y; faza(o, 'chowa'); ziemia(o, 6); dzw('ciernie'); } }

  /* ---------- rysunek ---------- */
  const zamkniete = o => o.f === 'chowa' ? o.zam : o.f === 'wraca' || o.f === 'zuje' || o.f === 'lyka' && o.t < .22;
  function glowa(o) { // gdzie jest szyja względem swojego zwykłego miejsca (x w stronę, w którą patrzy), przechył w stopniach i rozciągnięcie głowy
    const c = o.c + o.k, w = { x: 2.6 * sin(c * 1.5), y: 1.3 * sin(c * 2.3), a: 2.6 * sin(c * 1.5 - .5), sx: 1, sy: 1 + .012 * sin(c * 2.3) }, i = zamkniete(o) ? 1 : 0;
    const cel = { x: (o.cx - o.x) * o.k - (GX[i] - KX) * SK, y: o.cy - 20 - o.y - (GY[i] - KY) * SK }, na = (e, a) => { w.x += (cel.x - w.x) * e; w.y += (cel.y - w.y) * e; w.a = w.a * (1 - e) + a * e; };
    if (o.f === 'znak') { const f = wsp(o.t / .3), d = 1.1 * sin(o.c * 52) * o1(o.t / ZNAK); w.x += -15 * f + d; w.y += -5 * f; w.a -= 13 * f; w.sx += .07 * f; w.sy += .13 * f; }
    else if (o.f === 'skok') { const f = o1(o.t / SKOK), e = f * f; w.x -= 15 * (1 - e); w.y -= 5 * (1 - e) + 22 * sin(f * PI); na(e, 16); w.a -= 13 * (1 - e); w.sx += .1 * (1 - f) + .1 * f; w.sy += .13 + .06 * f; }
    else if (o.f === 'wraca') { const b = exp(-o.t * 11) * cos(o.t * 30), e = 1 - wsp((o.t - .1) / .32); w.y -= 14 * sin((1 - e) * PI) * (e < 1 ? 1 : 0); na(e, 12); w.sx += .2 * b; w.sy -= .24 * b; }
    else if (o.f === 'zuje') { const q = o.pelna ? 1 : .25, s = sin(o.t * 10.1), n = min(1, o.t * 4, max(0, (o.pelna ? ZUJE : .7) - o.t) * 4); w.sy += .055 * s * q * n; w.sx -= .045 * s * q * n; w.x += 2 * sin(o.t * 5.05) * q * n; w.a += 2.4 * sin(o.t * 5.05) * q * n; }
    else if (o.f === 'lyka') { const f = o.t / .5, b = o.t < .22 ? wsp(o.t / .22) : 1 - wsp((o.t - .22) / .28); w.sy -= .2 * b; w.sx += .13 * b; w.y += 3 * b; if (f > .5) w.sy += .08 * sin((f - .5) * 2 * PI); }
    else if (o.f === 'chowa') { const f = wsp(o.t / .2); w.x = o.odX * (1 - f); w.y = o.odY * (1 - f); }
    return w;
  }
  const wzrost = o => o.f === 'rosnie' ? spr(o1(o.t / .9)) * o1(o.t / .12) : o.f === 'chowa' ? 1 - wsp((o.t - .12) / .5) : 1;
  const szer = (o, e) => o.f === 'chowa' ? e ** .7 : .45 + .55 * e; // rosnąc najpierw się rozkłada, a znikając zwija się do środka
  const czesc = (n, [x, y, w, h], ox, oy) => g.drawImage(I[n], (x - ox) * SK, (y - oy) * SK, w * SK, h * SK);
  function rysLisci(o, e) { g.save(); g.translate(o.x, o.y); g.scale(o.k * szer(o, e), e); const c = .012 * sin(o.c * 1.5 + o.k); g.transform(1, 0, c, 1, 0, 0); czesc('nk_lisc', LISC, KX, KY); g.restore(); }
  function rysGlowy(o, e, w) {
    g.save(); g.translate(o.x, o.y); g.scale(o.k * szer(o, e), e); const x0 = (333 - KX) * SK, y0 = (DOL + 6 - KY) * SK, x1 = (SZX - KX) * SK + w.x, y1 = (SZY - KY) * SK + w.y, dl = hypot(x1 - x0, y1 - y0), N = dl > 34 ? 16 : 7, i = I.nk_lodyga, sk = i.width / LOD[2], h0 = DOL + 6 - SZY; // łodyga: paski ułożone po łuku od liści do szyi
    const sx = x0 + (x1 - x0) * .25, sy = min(y0, y1) - 6 - dl * .16, P = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * (dl > 34 ? sx : (x0 + x1) / 2) + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * (dl > 34 ? sy : (y0 + y1) / 2) + t * t * y1], cz = min(1, .72 + 8 / dl);
    for (let n = 0; n < N; n++) { const [a, b] = P(n / N), [c, d] = P((n + 1) / N), l = hypot(c - a, d - b), v = DOL + 6 - h0 * (n + 1) / N, W = LOD[2] * SK * (1 - (1 - cz) * sin((n + .5) / N * PI)); g.save(); g.translate((a + c) / 2, (b + d) / 2); g.rotate(atan2(c - a, -(d - b))); g.drawImage(i, 0, (v - LOD[1]) * sk, i.width, h0 / N * sk, -W * (333 - LOD[0]) / LOD[2], -l / 2 - .7, W, l + 1.4); g.restore(); }
    g.translate(x1, y1); g.rotate(w.a * PI / 180); g.scale(w.sx, w.sy); zamkniete(o) ? czesc('nk_zam', ZAM, SZX, SZY) : czesc('nk_otw', OTW, SZX, SZY); g.restore();
  }

  return {
    id: 'bagno', obrazki: ['lisc', 'lodyga', 'otw', 'zam'],
    zrodla: { rosiczka: { img: 'cala', dobil: 'Rosiczka wzięła cię za muchę.' } },
    dzwieki: { klap: () => { ton(170, 55, .1, .16); szmer(1300, 1.4, .04, .16); szmer(420, .9, .09, .12, .02); }, syk: () => wiew(900, 1700, 600, 1.2, .4, .06), mlask: () => { ton(los(190, 240), 120, .06, .035, 'triangle'); szmer(los(700, 1000), 2, .05, .045); } },
    ang: { 'Rosiczka wzięła cię za muchę.': 'The flytrap thought you were a fly.', 'Zwab potwora do rosiczki,': 'Lure a monster to the flytrap', 'a ona go zje!': 'and it will eat it!', 'Uciekaj z czerwonego koła!': 'Run out of the red circle!' },
    haki: {
      uklad,
      plansza() { Object.assign(Nk.st, { r: [], cisza: 0 }); },
      start(p) { Nk.st.r = (p.rosl || []).map((q, i) => ({ ...q, f: 'rosnie', t: -.18 * i, c: i * 2, co: 0 })); if (Nk.st.r.length) dzw('pnacza'); },
      koniec() { chowaj(); const n = Nk.st.dym; if (n && S.napisy.includes(n)) n.d = min(n.d, max(0, n.t) + .15); },
      krok(dt, p) {
        const s = Nk.st; for (const o of s.r) krokR(o, dt, p); s.r = s.r.filter(o => o.f !== 'chowa' || o.t < .64);
        if (dt) for (const f of Nk.wszystko({ monety: 0, kosci: 0 })) if (przyPniu(f.x, f.y, PIEN + 8) && !Nk.wLocie(f) && !f.skacze && !(f.m && f.m.boss)) { const o = s.r.reduce((a, b) => odl(a, f) < odl(b, f) ? a : b); Nk.skok(f, { x: o.x + o.k * 62, y: f.y, d: .36, h: 40 }); } // kto stał tam, gdzie wyrosła
      },
      walka(dt, p) { // dwie rady, każda raz na egzamin i tylko w ciszy
        const s = Nk.st; if (S.napisy.length || !s.r.length || s.r.some(o => o.f === 'rosnie') || S.wrogowie.every(w => !zywy(w))) { s.cisza = .4; return; } if ((s.cisza -= dt) > 0) return;
        if (s.ugryzla) { s.ugryzla = 0; mowi('szop', ['Uciekaj z czerwonego koła!'], 2.6); } else if (!p.boss) mowi('mag', ['Zwab potwora do rosiczki,', 'a ona go zje!'], 3.4); // bossa nie zje, tylko ugryzie
      },
      wrog(w) { const d = !w.m.boss && !zajety(w) && jadalny(w) && Nk.st.r.some(o => (o.f === 'znak' || o.f === 'skok') && wKole(o, w)); if (d) { w.drzyR = 1; w.a = 3.5 * sin(S.t * 48 + w.waga * 40); } else if (w.drzyR) w.drzyR = w.a = 0; return d; }, // kto wszedł pod otwartą paszczę, ten ze strachu stoi: tak gracz może go tam zwabić
      wolno: (x, y, r) => !przyPniu(x, y, PIEN + r * .45),
      ladowanie: (x, y) => !(S.mapa[S.nr].rosl || []).some(o => hypot(x - o.x, (y - o.y) * FL) < 74),
      kosci: (x, y) => !(S.mapa[S.nr].rosl || []).some(o => hypot(x - o.x, (y - o.y) * FL) < 50),
      rys(lista, wi) {
        for (const o of Nk.st.r) { if (!wi(o.x, o.y - 50, 190)) continue; const e = wzrost(o); if (e < .02) continue; g.globalAlpha = .8 * min(1, e); g.drawImage(cien, o.x - 74, o.y - 27, 148, 60); g.globalAlpha = 1; const w = glowa(o), da = o.f === 'skok' || o.f === 'wraca';
          lista.push([o.y, () => rysLisci(o, e)]); if (da) { const x = o.x + o.k * ((SZX - KX) * SK + w.x + 12); lista.push([o.y + .05, () => rysCien(x, max(o.y, o.cy), 26, 30)]); } lista.push([da ? max(o.y, o.cy + 14) + .2 : o.y + .1, () => rysGlowy(o, e, w)]); }
      }
    }
  };
})());
