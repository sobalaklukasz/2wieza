/* Mechanika Lodowej jaskini, tylko w Egzaminie dla jednego gracza (silnik: nowekr.js, haki i pomoce: robocze/NOWE_KRAINY.md): śnieżna kula.
   Z kupki śniegu wyrasta wielka kula. Mag ją popycha, a ona toczy się w stronę, w którą ją pchnął, i porywa potwory. Od brzegu odbija się raz, wraca tą samą drogą przez całą arenę (wtedy może potrącić maga) i na drugim brzegu się rozpada.
   Kula leży w Nk.st.k, znaki drogi w Nk.st.kr, bryły po rozpadnięciu w Nk.st.br. Potwór przyklejony do kuli ma w.nkKula. */
Nk.mechanika((() => {
  const R = 34, SZER = 31, SZERP = 46, ZNAK_ = .75, ILE = 5; // R: promień kuli, SZER i SZERP: pół szerokości miejsca, w którym potrąca maga i porywa potwory, ZNAK_: ile sekund przed powrotem widać znak, ILE: ilu wrogów naraz się przyklei
  const o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }, spr = t => t >= 1 ? 1 : 1 - exp(-5 * t) * cos(9 * t); // spr: rośnie i lekko sprężynuje
  const BIEL = ['#dcecff', '#b4d0f4', '#8fb2e4'], arena = () => S.mapa[S.nr];
  const snieg = (x, y, z, ile, sila = 1) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: x + los(-16, 16), y: y + los(-5, 7), z: z + los(0, 14), vx: los(-46, 46) * sila, vy: los(-16, 16) * sila, vz: los(40, 130) * sila, o: 0, vo: los(-7, 7), r: los(1.1, 2.5), kol: BIEL[i % 3], t: .5 }); };
  const mozna = (p, x, y, r = 22) => p.zbior.has(poleNa(x, y)) && wolno(x, y, r);

  /* ---------- obraz toczącej się kuli: śnieg jedzie po jej powierzchni razem z drogą, a światło i obrys stoją w miejscu ---------- */
  const N = 120, T = 72, SE = 1 / FL, CE = Math.sqrt(1 - SE * SE); let B = null; // N: wielkość obrazka, T: bok jednej z sześciu ścian, na których leży śnieg; SE i CE: pod jakim kątem gra patrzy na ziemię
  const piksele = (i, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(i, 0, 0, n, n); return k.getImageData(0, 0, n, n).data; };
  function przygotuj_() { // raz na całą grę, ok. 20 ms, gdy pierwsza kula dopiero rośnie
    const sk = piksele(I.nk_skora, 160), sw = piksele(I.nk_swiatlo, N), sc = new Float32Array(6 * T * T * 3), c = document.createElement('canvas'); c.width = c.height = N; const k = c.getContext('2d'), im = k.createImageData(N, N), l = [];
    const daj = (u, v) => (floor(o1(v * .5 + .5) * 159) * 160 + floor(o1(u * .5 + .5) * 159)) * 4;
    for (let s = 0; s < 6; s++) for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { // ten sam śnieg z trzech stron, w narożnikach przenika się, więc nie widać szwów
      const a = (i + .5) / T * 2 - 1, b = (j + .5) / T * 2 - 1, z = s & 1 ? -1 : 1, q = s >> 1, d = 1 / hypot(a, b, 1), n = q === 0 ? [z * d, a * d, b * d] : q === 1 ? [a * d, z * d, b * d] : [a * d, b * d, z * d], w = n.map(e => e ** 8), W = w[0] + w[1] + w[2], m = [daj(n[2] * sign(n[0]), n[1]), daj(-n[0], n[2] * sign(n[1])), daj(n[0] * sign(n[2]), n[1])], g0 = ((s * T + j) * T + i) * 3;
      for (let e = 0; e < 3; e++) sc[g0 + e] = (sk[m[0] + e] * w[0] + sk[m[1] + e] * w[1] + sk[m[2] + e] * w[2]) / W / 150;
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) / N * 2.06 - 1.03, y = (j + .5) / N * 2.06 - 1.03, a = atan2(y, x), r = hypot(x, y) * (1 + .012 * sin(a * 7) + .01 * sin(a * 12 + 1)), g0 = (j * N + i) * 4; if (r >= 1.01) continue; const z = Math.sqrt(max(.0004, 1 - min(1, r * r))), b = o1((r - .945) / .04) * .8; im.data[g0 + 3] = 255 * o1((1.01 - r) / .028); l.push(g0, x, y, z, sw[g0] * (1 - b) + 24 * b, sw[g0 + 1] * (1 - b) + 34 * b, sw[g0 + 2] * (1 - b) + 64 * b); }
    B = { sc, c, k, im, l: new Float32Array(l) };
  }
  function tocz(o, x, y) { // x, y: o ile kula przesunęła się na ekranie; obrót wokół osi leżącej na ziemi
    const X = x, Z = y * FL, dl = hypot(X, Z); if (dl < .01) return; const dx = X / dl, dy = Z / dl * SE, dz = Z / dl * CE, u = -CE, v = SE, ax = u * dz - v * dy, ay = v * dx, az = -u * dx, k = dl / o.r, c = cos(k), s = sin(k), t = 1 - c, M = o.M, Q = [t * ax * ax + c, t * ax * ay - s * az, t * ax * az + s * ay, t * ax * ay + s * az, t * ay * ay + c, t * ay * az - s * ax, t * ax * az - s * ay, t * ay * az + s * ax, t * az * az + c];
    const n = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) n.push(Q[i * 3] * M[j] + Q[i * 3 + 1] * M[3 + j] + Q[i * 3 + 2] * M[6 + j]); o.M = n; o.droga += k; o.nowa = 1;
  }
  function maluj(o) {
    if (!B) przygotuj_(); if (!o.nowa || abs(S.t - (o.mal ?? -9)) < .03) return; o.nowa = 0; o.mal = S.t; /* najwyżej 30 razy na sekundę, żeby telefon miał lżej */ const { l, sc, im } = B, D = im.data, [a, b, c, d, e, f, p, q, r] = o.M, H = T / 2;
    for (let i = 0; i < l.length; i += 7) { const x = l[i + 1], y = l[i + 2], z = l[i + 3], X = a * x + d * y + p * z, Y = b * x + e * y + q * z, Z = c * x + f * y + r * z, x_ = X < 0 ? -X : X, y_ = Y < 0 ? -Y : Y, z_ = Z < 0 ? -Z : Z; let s, u, v, m;
      if (x_ >= y_ && x_ >= z_) { s = X > 0 ? 0 : 1; m = x_; u = Y; v = Z; } else if (y_ >= z_) { s = Y > 0 ? 2 : 3; m = y_; u = X; v = Z; } else { s = Z > 0 ? 4 : 5; m = z_; u = X; v = Y; }
      let i_ = (u / m + 1) * H | 0, j_ = (v / m + 1) * H | 0; if (i_ > T - 1) i_ = T - 1; if (j_ > T - 1) j_ = T - 1; const n = ((s * T + j_) * T + i_) * 3, h = l[i]; D[h] = l[i + 4] * sc[n]; D[h + 1] = l[i + 5] * sc[n + 1]; D[h + 2] = l[i + 6] * sc[n + 2]; }
    B.k.putImageData(im, 0, 0);
  }

  /* ---------- skąd i dokąd ---------- */
  function miejsce(p) { // wolne pole daleko od maga i wrogów, raczej w środku areny, żeby było gdzie pchać
    const m = S.mag; let naj = null, nk = 1e9; for (const k of Nk.wewn(p)) for (let i = 0; i < 3; i++) {
      const x = hx(k.c) + los(-30, 30), y = hy(k.j) + los(-20, 20); if (!mozna(p, x, y, 34)) continue; const d = odl(m, { x, y }); if (d < 130) continue;
      let c = abs(d - 220) * .3 + hypot(x - p.sr.x, y - p.sr.y) * .35 + (mozna(p, x, y - 74) ? 0 : 60) + los(0, 30); for (const w of S.wrogowie) if (!w.pada) { const e = odl(w, { x, y }), g_ = w.m.boss ? 170 : 85; if (e < g_) c += (g_ - e) * 4; } for (const q of S.kaluze) if (odl(q, { x, y }) < q.r + 30) c += 80; if (odl(S.szop, { x, y }) < 60) c += 60;
      if (c < nk) { nk = c; naj = { x, y }; }
    } return nk < 260 ? naj : null;
  }
  const dokad = (p, x, y, kat) => { let s = 0; const a = cos(kat) * 6, b = sin(kat) * 6; while (s < 900 && mozna(p, x + a, y + b)) { x += a; y += b; s += 6; } return { x, y, s }; };
  const kreda = (x, y, kat, L) => { const k = { x, y, kat, L, od: 0, c: 0, zn: 0 }; Nk.st.kr.push(k); return k; }, zmaz = k => { if (k && !k.zn) k.zn = .001; };

  function pchnij_(o, p) { // rusza od maga: trochę tam, gdzie mag idzie, a trochę tam, gdzie kula przed nim leży
    const m = S.mag, l = hypot(o.x - m.x, o.y - m.y) || 1, h = hypot(ster.x, ster.y) || 1, kat = atan2((o.y - m.y) / l + ster.y / h, (o.x - m.x) / l + ster.x / h), a = dokad(p, o.x, o.y, kat);
    Object.assign(o, { f: 'toczy', t: 0, nr: 0, kat, v: 235, s: 0, dl: a.s, x0: o.x, y0: o.y, byl: new Set() }); o.kr = kreda(o.x, o.y, kat, a.s + 14); bujnij(m, 8 * (sign(cos(kat)) || 1)); dzw('zryw', .8); dzw('kamien', .7); kurz(o.x, o.y, 1.4); snieg(o.x, o.y, 6, 5, .8); Nk.st.pchn++; for (const n of S.napisy) if (n.txt[0] === tl('Pchnij śnieżną kulę,')) n.d = min(n.d, n.t + .5); // rada już wykorzystana
  }
  function wroci(o, p) { // znak drogi powrotnej: od brzegu, przy którym kula zaraz będzie, aż do drugiego brzegu
    const x = o.x0 + cos(o.kat) * o.dl, y = o.y0 + sin(o.kat) * o.dl, kat = o.kat + PI, b = dokad(p, x, y, kat); zmaz(o.kr); const q = o.kr2 = kreda(x, y, kat, b.s + 14); o.wr = { x, y, kat, dl: b.s };
    q.z = Nk.znakPasa(x, y, kat, b.s + 14, SZER, 1, () => Nk.st && Nk.st.k === o && o.kr2 === q && !q.zn && !S.mag.pada ? .5 : 99); q.z.sam = 1; dzw('kamien', 1.1); // ten znak widzą boty; na ekranie rysuje go rysKrede
    if (!S.napisy.length) Nk.mow('mag', ['Kula wraca!', 'Uciekaj na bok!'], 2.2);
  }

  /* ---------- kogo spotka po drodze ---------- */
  const twardy = w => bezRuchu(w) || w.prz || w.ukr || w.wyn < .95 || w.skor > 0 || w.skorupa > 0 || w.nur && w.nur.b || w.zGruzu; // tkwi w ziemi, schował się w skorupie albo leci swoim pasem: kula go tylko uderza
  const strata = w => w.max * (w.m.boss ? .03 : w.du || w.zl ? .2 : .5);
  function spotyka(o, p) {
    const c = cos(o.kat), s = sin(o.kat), m = S.mag, gdzie = f => { const x = f.x - o.x, y = f.y - o.y; return [x * c + y * s, y * c - x * s]; };
    for (const w of S.wrogowie) {
      if (w.nkKula || o.byl.has(w) || w.kukla || !zywy(w) || Nk.wLocie(w) || w.banka > 0 || w.z > 70 /* wielki skok: kula przejeżdża pod nim */) continue; const [wz, bok] = gdzie(w), b = w.m.boss; if (wz < -30 || wz > (b ? 74 : 44) || abs(bok) > (b ? 66 : SZERP)) continue;
      o.byl.add(w); Nk.st.traf++; const st = bok < 0 ? -1 : 1, k = sign(c) || 1; dzw('zimno'); snieg(w.x, w.y, 20, 5);
      if (b) { traf(w, strata(w), k); bujnij(w, 14 * k); rozpad(o); return; }
      if (w.du || twardy(w) || o.jad.length >= ILE || !puscSkok(w)) { traf(w, strata(w), k); trzes = max(trzes, 3); if (!w.pada) { if (twardy(w) || w.skacze) bujnij(w, 14 * k); else Nk.skok(w, { x: w.x + c * 34 - s * st * 74, y: w.y + s * 34 + c * st * 62, d: .5, h: w.du ? 46 : 80, prz: w.du ? 9 : 22 }); } continue; }
      Nk.przerwij(w); w.nkKula = o; w.kuF = o.jad.length * 2.4 + 2.6; w.kuT = 0; w.kuO = o.droga; w.kuX = w.x; w.kuY = w.y; o.jad.push(w); bujnij(w, 12 * k);
    }
    if (o.nr && !m.pada && !m.nkSkok && !o.byl.has(m)) { const [wz, bok] = gdzie(m); if (wz > -24 && wz < 40 && abs(bok) < SZER) { o.byl.add(m); if (!(m.nietyk > 0)) { Nk.rani('kula', { x: o.x, y: o.y }); Nk.st.mag++; } if (!m.pada) { const st = bok < 0 ? -1 : 1; Nk.skok(m, { x: m.x + c * 30 - s * st * 76, y: m.y + s * 30 + c * st * 66, d: .44, h: 46 }); } dzw('bum'); trzes = max(trzes, 5); snieg(m.x, m.y, 20, 7); } }
  }
  function pusc(w) { w.nkKula = null; w.a = 0; if (w.wKuli || w.lata || w.nkSkok) return; w.z = 0; if (!wolno(w.x, w.y)) { const c = Nk.wolneObok(w.x, w.y); w.x = c.x; w.y = c.y; } } // stoi znowu na ziemi
  function wioz(o, dt) { // przyklejeni jadą na kuli górą i dołem i bujają się na boki, ale nigdy nie stają na głowie
    o.jad = o.jad.filter(w => { if (w.nkKula !== o) return false; if (w.pada || w.wKuli || w.lata || w.nkSkok || w.banka > 0 || !S.wrogowie.includes(w)) { pusc(w); return false; } return true; });
    o.jad.forEach((w, i) => { w.kuT += dt; const k = wsp(w.kuT / .18), f = w.kuF + (o.droga - w.kuO) * .62, c = cos(f) * o.r * .95, x = o.x + cos(o.kat) * c, y = o.y + sin(o.kat) * c * .5 + (i % 2 ? 2 : -2), z = max(0, o.r * (.55 + .95 * sin(f))); w.x = w.kuX + (x - w.kuX) * k; w.y = w.kuY + (y - w.kuY) * k; w.z = z * k; w.a = 20 * cos(f) * (sign(cos(o.kat)) || 1) * k; w.czeka = max(w.czeka || 0, .3); });
  }
  function rozpad(o) { // wszyscy odlatują, a z kuli zostają bryły śniegu
    const s = Nk.st, n = o.jad.length, wst = o.kat + PI; if (s.k !== o) return; s.k = null; s.co = arena().boss ? 9 : 5; zmaz(o.kr); zmaz(o.kr2); dzw('bum'); dzw('zimno', 1.2); wstrzas(6); kurz(o.x, o.y, 2.2); snieg(o.x, o.y, 24, 16, 1.6); S.kregi.push({ typ: 'lod', x: o.x, y: o.y, r: 46, t: 0 });
    o.jad.forEach((w, i) => { const { x, y, z } = w; pusc(w); traf(w, strata(w), sign(cos(wst)) || 1); s.jazd++; if (w.pada) return; w.x = x; w.y = y; w.z = z; const l = 78 + 22 * (i % 2); let c = null; for (const q of [0, .9, -.9, 1.7, -1.7]) { const k = wst + (i - (n - 1) / 2) * .7 + q, e = { x: o.x + cos(k) * l, y: o.y + sin(k) * l * .8 }; c ||= e; if (odl(e, S.mag) > 105 && wolno(e.x, e.y)) { c = e; break; } } /* nikt nie spada magowi na głowę */ if (!Nk.skok(w, { ...c, d: .62, h: 95, prz: 26, po: w => { w.czeka = max(w.czeka || 0, .7); } })) pusc(w); }); o.jad = [];
    for (let i = 0; i < 5; i++) { const k = i * 1.256 + .5 + los(-.3, .3), l = los(26, 54); s.br.push({ n: 'nk_b' + (i + 1), w: [33, 30, 24, 21, 16][i], x0: o.x, y0: o.y, dx: cos(k) * l, dy: sin(k) * l * .55, h: los(24, 58), a: los(-14, 14), t: 0, d: los(.36, .5) }); }
  }
  function sprzatnij() { // koniec walki w środku toczenia: nikogo już nie rusza, zapada się w kupkę śniegu
    const s = Nk.st, o = s.k; for (const k of s.kr) zmaz(k); for (const w of S.wrogowie) if (w.nkKula) pusc(w); if (o) { o.jad = []; if (o.f === 'sterta') { o.f = 'chowa'; o.t = max(0, .4 - o.t); } else if (o.f !== 'znika' && o.f !== 'chowa') { o.sk0 = o.f === 'rosnie' ? o1(o.t / .7) : 1; o.f = 'znika'; o.t = 0; } } s.co = 1e9;
  }

  /* ---------- rysowanie ---------- */
  function rysKrede(q) { // prosty pas czerwonej kredy, który znika za kulą; groty zamalowują się od niej do brzegu
    const H = SZER - 3, L = q.L, we = min(1, q.c / .12) * (1 - o1(q.zn / .2)), z = o1(q.c / .5), od = max(0, q.od), kr = I.kreda_l, gr = I.kreda_g, gk = 8.4; if (od >= L - 4 || we <= 0) return; g.save(); g.translate(q.x, q.y); g.rotate(q.kat); g.fillStyle = '#c0142a'; g.globalAlpha = we * (.13 + .2 * z); const K = max(od, L * z); g.fillRect(od, -H, K - od, 2 * H);
    g.globalAlpha = we; for (const h of [-H, H]) for (let s = od; s < K; s += 200) { const dl = min(200, K - s); g.drawImage(kr, 14, 0, (kr.width - 28) * dl / 200, kr.height, s, h - gk / 2, dl, gk); }
    const n = max(1, Math.round(L / (H * 2.1))), h = H * 1.36, w = h * gr.width / gr.height; for (let i = 0; i < n; i++) { const s = (i + .5) * L / n, e = o1((z * n - i) * 1.15); if (s < od || !e) continue; const r = 1 + .35 * (1 - e) ** 2; g.globalAlpha = we * e; g.drawImage(gr, s - w / 2 * r, -h / 2 * r, w * r, h * r); } g.restore();
  }
  function rysKule(o, sk = 1, sx = 1, sy = 1) { // sk: wielkość, sx i sy: zgniecenie; spód zostaje na ziemi
    const r = o.r * sk, i = I.nk_kula, toczona = o.droga > 0, al = toczona ? o1((o.droga - .02) / .5) : 0, w = 2.07 * r, h = w * i.height / i.width; g.save(); g.translate(o.x, o.y + r * .19); g.rotate(o.prz || 0); g.scale(sx, sy); if (al < 1) g.drawImage(i, -w / 2, -h, w, h); if (al > 0) { maluj(o); const q = 2.06 * r; g.globalAlpha = al; g.drawImage(B.c, -q / 2, -q * .985, q, q); } g.restore();
  }
  const rysSterte = (x, y, sk, al = 1) => { if (sk > .02) stoiObr('nk_sterta', x, y + 11, 86 * (.6 + .4 * sk), sk, al); };
  function rysO(lista, o) {
    const u = o.t; if (o.f === 'sterta' || o.f === 'chowa') { const e = o.f === 'sterta' ? spr(u / .5) : 1 - wsp(u / .4); if (e > .05) rysCien(o.x, o.y, 0, 26 * e); lista.push([o.y, () => rysSterte(o.x, o.y, e)]); return; }
    if (o.f === 'rosnie') { const e = .3 + .7 * spr(u / .7), k = 1 - wsp((u - .25) / .45); rysCien(o.x, o.y, 0, 26 + 8 * e); lista.push([o.y, () => rysKule(o, e)]); if (k > 0) lista.push([o.y + .5, () => rysSterte(o.x, o.y + 2, k)]); return; }
    if (o.f === 'znika') { const k = wsp(u / .35), e = o1(u / .2) * (1 - wsp((u - .4) / .35)); rysCien(o.x, o.y, 0, 34 * (1 - .4 * k) * (1 - wsp((u - .4) / .35))); if (k < 1) lista.push([o.y, () => rysKule(o, max(.05, (.3 + .7 * o.sk0) * (1 - k)), 1 + .3 * k, 1 - .3 * k)]); lista.push([o.y + .5, () => rysSterte(o.x, o.y, e)]); return; }
    const z = o.f === 'lezy' ? .02 * sin(o.t * 2.6) : 0, q = o.f === 'odbija' ? sin(o1(o.t / .3) * PI) * .16 : 0, h = abs(cos(o.kat || 0)); rysCien(o.x, o.y, 0, o.r); lista.push([o.y, () => rysKule(o, 1, 1 - z - q * h + q * (1 - h) * .5, 1 + z + q * h * .6 - q * (1 - h) * .7)]);
  }
  const rysBryle = b => { const f = o1(b.t / b.d), k = 1 - wsp((b.t - b.d - .9) / .5), i = I[b.n]; if (!i || k <= 0) return; const x = b.x0 + b.dx * f, y = b.y0 + b.dy * f, z = b.h * 4 * f * (1 - f) + 14 * (1 - f), w = b.w, h = w * i.height / i.width; g.save(); g.translate(x, y - z + 5); g.rotate(b.a * PI / 180 * f); g.scale(.7 + .3 * k, k); g.drawImage(i, -w / 2, -h, w, h); g.restore(); };

  return {
    id: 'jaskinia', obrazki: ['kula', 'sterta', 'skora', 'swiatlo', 'b1', 'b2', 'b3', 'b4', 'b5'],
    zrodla: { kula: { img: 'kula', dobil: 'Śnieżna kula wróciła po ciebie.' } },
    ang: { 'Śnieżna kula wróciła po ciebie.': 'The snowball came back for you.', 'Pchnij śnieżną kulę,': 'Push the snowball', 'a porwie potwory!': 'and it will sweep up monsters!', 'Kula wraca!': 'It is coming back!', 'Uciekaj na bok!': 'Step aside!' },
    haki: {
      plansza() { Object.assign(Nk.st, { k: null, kr: [], br: [], co: 1e9, pchn: 0, traf: 0, jazd: 0, mag: 0 }); }, // pchn, traf, jazd, mag: ile razy pchnięta, ilu wrogów spotkała, ilu przewiozła, ile razy trafiła maga (dla prób)
      start(p) { Nk.st.co = p.boss ? 5 : 2.2; },
      koniec: sprzatnij,
      krok(dt, p) {
        const s = Nk.st, o = s.k; for (const q of s.kr) { q.c += dt; if (q.zn) q.zn += dt; } s.kr = s.kr.filter(q => q.zn < .2); for (const b of s.br) { const t = b.t; b.t += dt; if (t < b.d && b.t >= b.d) { kurz(b.x0 + b.dx, b.y0 + b.dy, .5); } } s.br = s.br.filter(b => b.t < b.d + 1.4); if (!o || !dt) return; o.t += dt; const m = S.mag;
        if (o.f === 'chowa') { if (o.t > .4) s.k = null; return; } if (o.f === 'znika') { if (o.t > .75) s.k = null; return; }
        if (o.f === 'sterta') { if (o.t > .8) { o.f = 'rosnie'; o.t = 0; dzw('zimno', .7); snieg(o.x, o.y, 8, 5); } return; }
        if (o.f === 'rosnie') { if (!B) przygotuj_(); if (o.t > .7) { o.f = 'lezy'; o.t = 0; kurz(o.x, o.y, 1.2); dzw('stuk', .8); } return; }
        if (o.f === 'lezy') { // leży i czeka na maga; co chwilę zakołysze się i sypnie śniegiem
          const u = o.t % 2.6; o.prz = .075 * sin(u * 13) * exp(-u * 3.4); if (u < dt) snieg(o.x, o.y, 40, 2, .5); if (!Nk.trwa) return;
          for (const w of S.wrogowie) if (zywy(w) && !Nk.wLocie(w) && !(w.z > 12) && odl(w, o) < (w.m.boss ? 84 : 48)) { if (w.m.boss) { o.kat = atan2(o.y - w.y, o.x - w.x) + PI; return rozpad(o); } /* boss ją rozdeptał */ const k = atan2(w.y - o.y, w.x - o.x); Nk.niesie(w, cos(k) * 130 * dt, sin(k) * 100 * dt); }
          if (!m.pada && !m.nkSkok && m.idzie && odl(m, o) < 58) { if ((o.x - m.x) * ster.x + (o.y - m.y) * ster.y > 0) { o.prz = 0; pchnij_(o, p); } else { const k = atan2(m.y - o.y, m.x - o.x); if (odl(m, o) < 48) Nk.niesie(m, cos(k) * 90 * dt, sin(k) * 70 * dt); } } return; }
        if (o.f === 'odbija') { o.r += (R + 2 * o.jad.length - o.r) * min(1, dt * 6); if (o.t > .3 && o.kr2.c >= ZNAK_) { const q = o.wr; Object.assign(o, { f: 'toczy', t: 0, nr: 1, x0: q.x, y0: q.y, kat: q.kat, dl: q.dl, s: 0, v: 210, kr: o.kr2, byl: new Set(o.jad) }); dzw('zryw', .8); kurz(o.x, o.y, 1.3); } return; }
        o.v = min(o.nr ? 430 : 410, o.v + 330 * dt); o.r += (R + 2 * o.jad.length - o.r) * min(1, dt * 6); const d = min(o.dl - o.s, o.v * (1 - .15 * abs(sin(o.kat))) * dt), x = cos(o.kat) * d, y = sin(o.kat) * d; o.s += d; o.x = o.x0 + cos(o.kat) * o.s; o.y = o.y0 + sin(o.kat) * o.s; tocz(o, x, y); o.kr.od = o.s + 20; const z = o.kr.z; if (z) { z.x = o.x; z.y = o.y; z.dl = max(1, o.dl - o.s + 14); }
        if ((o.pyl = (o.pyl || 0) - dt) < 0) { o.pyl = .08; kurz(o.x - cos(o.kat) * 26, o.y - sin(o.kat) * 14, .7); snieg(o.x - cos(o.kat) * 24, o.y, 4, 1, .6); } if (floor(o.s / 90) > floor((o.s - d) / 90)) dzw('stuk', .5);
        if (Nk.trwa) spotyka(o, p); if (s.k !== o) return; if (!o.nr && !o.kr2 && o.dl - o.s < o.v * .42) wroci(o, p);
        if (o.s >= o.dl - .01) { trzes = max(trzes, 4); if (o.nr) return rozpad(o); o.f = 'odbija'; o.t = 0; dzw('bum', .8); kurz(o.x, o.y, 1.8); snieg(o.x + cos(o.kat) * 22, o.y, 16, 9); for (const w of o.jad) bujnij(w, -14 * (sign(cos(o.kat)) || 1)); }
      },
      walka(dt, p) {
        const s = Nk.st; if (!s.k && S.wrogowie.some(zywy) && (s.co -= dt) <= 0) { const q = miejsce(p); if (!q) { s.co = .5; return; } s.k = { ...q, f: 'sterta', t: 0, r: R, M: [1, 0, 0, 0, 1, 0, 0, 0, 1], droga: 0, jad: [], byl: new Set(), kat: 0 }; kurz(q.x, q.y, 1); dzw('zimno', .5); }
        if (s.k && s.k.f === 'lezy' && s.k.t > .4 && !S.napisy.length && !S.wrogowie.some(w => !w.pada && w.t < .34) && !(abs(s.k.x - S.mag.x) < 130 && s.k.y < S.mag.y - 40 && s.k.y > S.mag.y - 230)) Nk.mow('mag', ['Pchnij śnieżną kulę,', 'a porwie potwory!'], 3); // tylko gdy nikt nie mówi i nikt właśnie nie spada, a dymek nie zasłoni kuli
      },
      po(dt) { const o = Nk.st.k; if (o && o.jad.length) wioz(o, dt); },
      wrog: w => !!w.nkKula,
      ladowanie(x, y) { const o = Nk.st.k; return !o || odl(o, { x, y }) > 78; },
      rys(lista, wi) { const s = Nk.st; for (const q of s.kr) rysKrede(q); if (s.k && wi(s.k.x, s.k.y, 90)) rysO(lista, s.k); for (const b of s.br) lista.push([b.y0 + b.dy * o1(b.t / b.d), () => rysBryle(b)]); }
    }
  };
})());
