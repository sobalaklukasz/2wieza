/* Nowa kraina „Stara kopalnia” (wypada w Egzaminie i jest w trybie testowym, silnik: nowekr.js, opis pól i haków: robocze/NOWE_KRAINY.md). To także wzór dla następnych krain.
   Mechanika: przez arenę biegną tory, a co kilka sekund przelatuje nimi wózek i potrąca każdego, maga i potwory. Tory i tunele leżą w p.tory (układa je hak uklad), jadące wózki w Nk.st.w, dynamity po śmierci w Nk.st.bomby. */
Nk.dodaj((() => {
  const SP = .68, W = 49.65, JEDZIE = 610, SZER = 32, SZERP = 50, NA = 44, TUN = 215, WYLOT = 16; // SP: o ile spłaszczone są leżące tory, W: długość jednego podkładu, JEDZIE: szybkość wózka, SZER i SZERP: pół szerokości miejsca, w którym potrąca maga i potwory, NA: jak blisko środka torów potwór stoi na nich, TUN: szerokość tunelu, WYLOT: o ile wylot jest obok jego środka
  const wsp = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };

  /* ---------- tory: łagodny łuk od tunelu do tunelu ---------- */
  function luk(x0, x1, y) { // punkty co kilka jednostek; q[2]: droga od początku, liczona po ziemi, a nie po ekranie
    const sag = (x1 - x0) * .085, l = []; for (let i = 0; i <= 96; i++) { const u = i / 96, x = x0 + (x1 - x0) * u, Y = y + sag * (1 - abs(2 * u - 1) ** 2.6), o = l[i - 1]; l.push([x, Y, o ? o[2] + hypot(x - o[0], (Y - o[1]) / SP) : 0]); }
    return { x0, x1, y, l, dl: l[96][2], n: Math.round(l[96][2] / W) };
  }
  function pkt(t, s) { // miejsce na torze i jego nachylenie; przed początkiem i za końcem tor idzie dalej prosto, w głąb tunelu
    const { l } = t; let a = 0, b = 96; while (b - a > 1) { const c = a + b >> 1; if (l[c][2] <= s) a = c; else b = c; } const p = l[a], q = l[b], f = (s - p[2]) / (q[2] - p[2]); return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, kat: atan2(q[1] - p[1], q[0] - p[0]) };
  }
  const CIASNO = [0, 30, 70, 130, 300, 900]; // o ile gorsze jest miejsce, na którym jest ciasno
  const przy = (t, x) => t.l[Math.round((x - t.x0) / (t.x1 - t.x0) * 96)], odToru = (t, x, y) => x > t.x0 && x < t.x1 ? abs(przy(t, x)[1] - y) : 1e9, obokTorow = (p, x, y) => min(1e9, ...(p.tory || []).map(t => odToru(t, x, y))); // jak daleko do jednych torów i do najbliższych
  function uklad(p, mapa) { // tory zawsze od lewego do prawego brzegu, daleko od wejścia i wyjścia, a tunele nigdy na cudzej drodze
    const ma = (x, y) => p.zbior.has(poleNa(x, y)), obce = mapa.flatMap(q => [...q.kafle, ...q.dalej]).filter(k => !p.zbior.has(klucz(k.c, k.j))), bramy = [p.we, p.wy, p.bWe, p.bWy].filter(Boolean), ile = p.c > 2 ? 2 : 1, l = [];
    for (let y = p.sr.y - 330; y < p.sr.y + 260; y += 10) {
      if (!ma(p.sr.x, y)) continue; let a = p.sr.x, b = a; for (const Y of [y - 24, y + 14, y + 46]) { let q = p.sr.x; while (ma(q - 6, Y)) q -= 6; a = min(a, q); q = p.sr.x; while (ma(q + 6, Y)) q += 6; b = max(b, q); } // tunele stoją za najdalszym kaflem w tym rzędzie
      const t = luk(a - 72, b + 72, y); for (t.ciasno = 0; t.ciasno < 6; t.ciasno++) { // im ciaśniej, tym gorsze miejsce: bliżej bramy albo tunel zasłania kawałek cudzej drogi
        const c = t.ciasno; if (t.l.some(([x, Y], i) => i > 5 && i < 91 && (x > a + 95 && x < b - 95 && !(ma(x, Y - 24) && ma(x, Y + 24)) || bramy.some(q => hypot(q.x - x, q.y - Y) < [116, 100, 84, 70, 56, 40][c])))) continue;
        if (![[t.x0, 1], [t.x1, -1]].some(([x, k]) => obce.some(q => c < 5 && abs(hx(q.c) - x + WYLOT * k) < 170 - 14 * c && hy(q.j) > y - 200 + 26 * c && hy(q.j) < y + 98 - 8 * c))) break;
      }
      if (t.ciasno < 6) { t.sr = t.l[48][1] - p.sr.y; l.push(t); }
    }
    const naSobie = (a, b, ile) => min(abs(a.x0 - b.x0), abs(a.x1 - b.x1)) < 130 && b.y - a.y < ile; // dwa tunele przy tym samym brzegu nie stoją jeden na drugim; gdy nie da się inaczej, arena ma jedne tory
    let naj = null, nk = 1e9; if (ile > 1) for (const a of l) for (const b of l) { const o = b.sr - a.sr, k = abs(a.sr + 100) + abs(b.sr - 90) + CIASNO[a.ciasno] + CIASNO[b.ciasno] + max(0, 185 - o) * 2 + (naSobie(a, b, 185) ? (185 - b.y + a.y) * 20 : 0); if (o > 145 && !naSobie(a, b, 150) && k < nk) { nk = k; naj = [a, b]; } }
    if (!naj && l.length) naj = [l.reduce((a, b) => abs(a.sr - 5) + CIASNO[a.ciasno] <= abs(b.sr - 5) + CIASNO[b.ciasno] ? a : b)]; if (naj) { p.tory = naj; p.torT = 0; }
    return (p.tory || []).flatMap(t => [[t.x0 - WYLOT, -1], [t.x1 + WYLOT, 1]].flatMap(([x, k]) => [{ x, y: t.y - 40, r: 128 }, { x: x + 24 * k, y: t.y + 74, r: 52 }]));
  }
  function rysTor(t, od, ile, al = 1, dy = 0) { // kawałek torów z podkładów, każdy osobno obrócony, więc tor może zakręcać; od, ile: numery podkładów
    const i = I.nk_tor, sw = i.width / 4, w = t.dl / t.n, h = 198.6 * i.height / i.width; for (let n = od; n < od + ile; n++) { const q = pkt(t, (n + .5) * w); g.save(); g.globalAlpha = al; g.translate(q.x, q.y + dy); g.scale(1, SP); g.rotate(atan2(sin(q.kat) / SP, cos(q.kat))); g.drawImage(i, n % 4 * sw, 0, sw, i.height, -w / 2 - .7, -h / 2, w + 1.4, h); g.restore(); }
  }

  /* ---------- wózek ---------- */
  function wozek(p, nr, k, za = 1.05) { // nr: którymi torami, k: 1 w prawo, -1 w lewo, za: ile sekund wcześniej drżą tory
    const t = p.tory[nr % p.tory.length], o = { p, t, k, za, c: 0, s: -70, byl: new Set(), pyl: 0, ok: 1 }, n = Math.round(t.dl / 175); Nk.st.w.push(o); dzw('kamien', .8);
    for (let i = 0; i < n; i++) { const a = wzdluz(o, t.dl * i / n), b = wzdluz(o, t.dl * (i + 1) / n); Nk.znakPasa(a.x, a.y, atan2(b.y - a.y, b.x - a.x), hypot(b.x - a.x, b.y - a.y), SZER - 4, za + (70 + t.dl * (i + .3) / n) / JEDZIE, () => o.ok && Nk.trwa ? o.c : 99).sam = 1; } // zwykłe znaki, żeby boty wiedziały, gdzie jest groźnie; na ekranie jest jeden pas z rysKrede
  }
  const wzdluz = (o, s) => pkt(o.t, o.k > 0 ? s : o.t.dl - s), gdzieW = o => wzdluz(o, o.s);
  function rysKrede(o) { // znak wózka: jeden pas czerwonej kredy, który zakręca razem z torami (zwykły pas w grze jest prosty). Groty zamalowują się po kolei, aż wózek ruszy, a za wózkiem kreda znika
    if (!o.ok || !Nk.trwa) return; const H = SZER - 4, L = o.t.dl, we = min(1, o.c / .12), f = min(1, o.c / o.za), z = min(1, f / .85), od = max(0, o.s + 30), kr = I.kreda_l, gr = I.kreda_g, gk = 8.4, tr = f > .85 && o.c < o.za ? 1.6 * sin(o.c * 75) : 0; if (od >= L) return;
    const pas = (a, b) => { const l = []; for (let s = a; s < b + 23; s += 24) l.push(wzdluz(o, min(b, s))); return l; }, bok = (q, h) => [q.x - sin(q.kat) * h, q.y + cos(q.kat) * h]; g.save(); g.translate(0, tr);
    const l = pas(od, max(od + 2, L * z)); g.globalAlpha = we * (.13 + .2 * z); g.fillStyle = '#c0142a'; g.beginPath(); l.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...bok(q, -H))); l.reverse().forEach(q => g.lineTo(...bok(q, H))); g.fill();
    g.globalAlpha = we; const skok = 230 / kr.width; for (const h of [-H, H]) for (let s = od; s < L; s += 24) { const dl = min(24, L - s), a = bok(wzdluz(o, s), h), b = bok(wzdluz(o, s + dl), h), sx = 30 + s % 180 / skok; /* końce kreski na obrazku bledną, więc tylko jej środek */ g.save(); g.translate(...a); g.rotate(atan2(b[1] - a[1], b[0] - a[0])); g.drawImage(kr, sx, 0, (dl + .8) / skok, kr.height, 0, -gk / 2, hypot(b[0] - a[0], b[1] - a[1]) + .8, gk); g.restore(); }
    const n = Math.round(L / (H * 2.1)), h = H * 1.36, w = h * gr.width / gr.height; for (let i = 0; i < n; i++) { const s = (i + .5) * L / n, e = max(0, min(1, (z * n - i) * 1.15)), p = 1 + .35 * (1 - e) ** 2; if (s < od) continue; const q = wzdluz(o, s); g.save(); g.translate(q.x, q.y); g.rotate(q.kat + (o.k > 0 ? 0 : PI)); g.globalAlpha = we * .2; g.drawImage(gr, -w / 2, -h / 2, w, h); if (e) { g.beginPath(); g.rect(-w, -h * .56 * e * p, w * 2, h * 1.12 * e * p); g.clip(); g.globalAlpha = we; g.drawImage(gr, -w / 2 * p, -h / 2 * p, w * p, h * p); } g.restore(); }
    g.restore();
  }
  const trzyma = w => Nk.st.w.some(o => { if (!o.ok || o.c < .2 || odToru(o.t, w.x, w.y) > NA) return false; const s = przy(o.t, w.x)[2]; return o.s < (o.k > 0 ? s : o.t.dl - s) + 40; }); // potwór wszedł na tory, które drżą: trzęsie się razem z nimi i nie zejdzie, dopóki wózek go nie minie. Tak gracz może zwabić go pod wózek
  /* Goście ze starych krain (Egzamin) mają własne ataki poza w.wl. zajety: teraz tory go nie zatrzymają, bo Widmo leci swoim pasem, Topielec siedzi w błocie, a Ślimak i Gargulec schowali się w skorupie. zrzuc: zanim wózek go wyrzuci, kończy lot (inaczej po upadku wracał na swój pas) i zamyka błoto, które zostałoby samo */
  const zajety = w => w.wl || w.prz || w.ukr || w.wyn < .95 || w.skor > 0 || w.kam > 0, zrzuc = w => { if (w.prz) { w.prz = null; w.pzCd = 2; } if (w.nur && w.nur.b) w.nur.b = zamknijB(w.nur.b); };
  function potraca(o, q) { // q: to samo miejsce na torze dla wszystkich w tej klatce
    for (const f of Nk.wszystko({ monety: 0, kosci: 0 })) {
      if (o.byl.has(f) || Nk.wLocie(f) || f.m && f.z > 70 /* wielki skok: wózek przejeżdża pod nim */) continue; const dx = f.x - q.x, dy = f.y - q.y, wzd = dx * cos(q.kat) + dy * sin(q.kat), bok = dy * cos(q.kat) - dx * sin(q.kat); if (abs(wzd) > 46 || abs(bok) > (f.m ? SZERP : SZER)) continue; o.byl.add(f); const st = bok < 0 ? -1 : 1, B = f.m && f.m.boss;
      if (f === S.mag) { if (f.nietyk > 0) continue; Nk.rani('wozek', { x: q.x, y: q.y, duzy: 1 }); if (f.pada) continue; Nk.skok(f, { x: f.x + o.k * 46, y: q.y + st * 74, d: .46, h: 54 }); }
      else if (f.m) { if (f.nowy > 0) continue; traf(f, f.max * (B ? .03 : f.du ? .2 : .5), o.k); iskry(f, 9, ['#ffb84a', '#ffe9a0', '#8a7a70']); if (!f.pada) { if (B || f.wyn < .95 /* tkwi w ziemi, więc nie poleci */) bujnij(f, 16 * o.k); else { zrzuc(f); Nk.skok(f, { x: f.x + o.k * 90, y: q.y + st * 86, d: .6, h: f.du ? 60 : 110, prz: f.du ? 11 : 26, po: q => zapal(q) }); } } if (!B && !S.napisy.length /* najpierw niech wybrzmi to, co już ktoś mówi */) Nk.mow('szop', 'Wózek bije też potwory!', 3); }
      else Nk.skok(f, { x: f.x + o.k * 40, y: q.y + st * 66, d: .5, h: 60, prz: 26 });
      dzw('bum'); trzes = max(trzes, 6); kurz(f.x, f.y, 1.5);
    }
  }
  function jada(dt) {
    const s = Nk.st; s.w = s.w.filter(o => {
      const c0 = o.c; o.c += dt; if (!Nk.trwa) { if (o.c < o.za + .1) return false; o.ok = 0; } // wygrana: ten, który już jedzie, wraca do tunelu i nikogo nie rusza
      if (o.c < o.za) { if (floor(o.c / .09) > floor(c0 / .09)) { const q = pkt(o.t, random() * o.t.dl); S.okruchy.push({ x: q.x, y: q.y + los(-12, 12), z: 2, vx: los(-14, 14), vy: 0, vz: los(60, 130) * (.5 + o.c), o: 0, vo: los(-8, 8), r: los(1.2, 2.4), kol: '#6a5f58', t: .5 }); } if (c0 < .5 && o.c >= .5) dzw('kamien', 1.1); return true; }
      const s0 = o.s; o.s = -70 + (o.c - o.za) * JEDZIE; const q = gdzieW(o); if (s0 <= -69) { dzw('zryw', 1.3); trzes = max(trzes, 3); } if (floor(o.s / 105) > floor(s0 / 105)) dzw('stuk', .6); if ((o.pyl -= dt) < 0) { o.pyl = .07; kurz(q.x - o.k * 44, q.y + 9, .8); }
      if (o.ok && dt) potraca(o, q); if (o.s > o.t.dl + 70) { const e = pkt(o.t, o.k > 0 ? o.t.dl : 0); kurz(e.x, e.y + 8, 1.6); dzw('stuk', 1.3); return false; } return true;
    });
  }
  function rysWozek(o) { // widać go tylko między wylotami, a w ciemności tunelu dopiero się pokazuje
    const q = gdzieW(o), i = I.nk_wozek_b, w = 106, h = w * i.height / i.width, vis = min(1, (o.s + 60) / 70, (o.t.dl + 60 - o.s) / 70); if (vis <= 0) return; g.save(); g.beginPath(); g.rect(o.t.x0 - 27, q.y - 300, o.t.x1 - o.t.x0 + 54, 420); g.clip();
    g.globalAlpha = .55 * vis; g.drawImage(cien, q.x - 66, q.y - 8, 132, 46); g.globalAlpha = vis; g.translate(q.x, q.y + 17 - 1.8 * abs(sin(o.s / 19))); g.rotate(q.kat + .022 * sin(o.s / 27)); g.scale(o.k, 1); g.drawImage(i, -w / 2, -h, w, h); g.restore();
  }

  /* ---------- dynamit: lont, wybuch i następne dynamity ---------- */
  const PROMIEN = 74, prom = w => PROMIEN * (w.du ? 1.35 : 1);
  function zapal(w, d = .75) { /* d: ile naprawdę pali się lont, w sekundach */ if (w.k !== 'dynamit' || w.pada || w.wl) return; const q = w.wl = { t: 0, d }; Nk.znakKola(w.x, w.y, prom(w), d, () => w.wl === q ? q.t : 99); dzw('kulka'); bujnij(w, 12); }
  function wybuch(x, y, r) { S.kregi.push({ typ: 'ogien', x, y: y - 6, r: r * 1.12, t: 0 }, { typ: 'slad', x, y, r: r * .8, t: 0, d: 1.8 }); dzw('wybuch', 1.2); wstrzas(7); iskierki({ x, y }, ['#ff8a2a', '#ffd060', '#6a5f58'], 10); for (const w of S.wrogowie) if (zywy(w) && w.k === 'dynamit' && odl(w, { x, y }) < r + 40) zapal(w, .7); Nk.bije({ x, y, r: r + 12 }, 'dynamit', { ile: .35 }); for (const w of S.wrogowie) if (zywy(w) && !w.m.boss && odl(w, { x, y }) < r + 20) pchnij(w, atan2(w.y - y, w.x - x), 46); } // sąsiednie dynamity zapalają się od niego, więc wybuchają jeden po drugim

  const iskry = (f, ile, kol = ['#ff8a2a', '#ffd060']) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: f.x + los(-18, 18), y: f.y + los(-4, 6), z: los(8, 46), vx: los(-26, 26), vy: los(-8, 8), vz: los(50, 130), o: 0, vo: los(-9, 9), r: los(.9, 1.7), kol: kol[i % kol.length], t: .55 }); }; // drobne, szybko gasną

  /* ---------- potwory ---------- */
  const wielk = w => (w.sk || 1) * (w.zl ? 1.18 : 1); // ile razy większy jest olbrzym albo złoty: tyle samo rośnie jego pas i odległość dzioba od podstawki
  const kierunek = kat => sign(cos(kat)) || 1, dokad = (w, kat, l) => { for (const dl of l) { let ok = 1; for (let s = 20; s <= dl && ok; s += 20) ok = wolno(w.x + cos(kat) * s, w.y + sin(kat) * s); if (ok) return dl; } return 0; }; // najdłuższa prosta droga, na której nie ma brzegu
  const PR = .95, bryla = { // rozżarza się, a potem pędzi po zaznaczonym pasie i kołysze się z boku na bok. PR: ile się szykuje; to czas krainy, na ekranie 1,45 raza krótszy
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl; if (!q) { w.zarzy = max(0, (w.zarzy || 0) - dt * 1.4); w.co = (w.co ?? los(1.2, 2.4)) - dt * wol; if (w.co > 0 || d > 270 || d < 40) return false; const dl = dokad(w, kat, [min(d + 90, 270), 170, 110]); if (!dl) return false; const n = w.wl = { t: 0, x: w.x, y: w.y, kat, dl, n: Math.round(dl / 90) || 1 }; Nk.znakPasa(w.x, w.y, kat, dl + 16, 24 * wielk(w), PR, () => w.wl === n ? n.t : 99); dzw('ogien'); return true; }
      const k = kierunek(q.kat), t0 = q.t; q.t += dt * wol; if (q.t < PR) { const f = q.t / PR; w.zarzy = min(1, f * 1.5); w.a = -9 * k * min(1, f * 2.4) + 1.6 * f * sin(S.t * 62); if (floor(q.t / .12) > floor(t0 / .12)) iskry(w, 1); return true; }
      const f = min(1, (q.t - PR) / .5), e = 1 - (1 - f) ** 1.8; if (t0 < PR) dzw('zryw', 1.2); w.x = q.x + cos(q.kat) * q.dl * e; w.y = q.y + sin(q.kat) * q.dl * e; w.a = 24 * k * sin(e * PI * 2 * q.n); w.z = 9 * abs(sin(e * PI * 2 * q.n)); if (floor(q.t / .05) > floor(t0 / .05)) { kurz(w.x, w.y, .6); iskry(w, 2); }
      if (odl(w, S.mag) < w.r + S.mag.r * .8) trafPole({ x: w.x, y: w.y, r: 60 }, w); if (f >= 1) { Nk.przerwij(w); w.zarzy = 1; w.z = 0; bujnij(w, 9); dzw('stuk'); w.co = los(4.4, 6); w.czeka = .9; } return true;
    }
  };
  const DZIOB = 45, WBITY = 62, kilof = { // skacze z zamachem i wbija dziób w środek znaku; wtedy nic nie robi, a czary biją go mocniej. DZIOB: jak daleko od podstawki uderza dziób, WBITY: o ile stopni pochyla się wbity (dziób dotyka wtedy ziemi)
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl, m = S.mag; if (!q) { w.co = (w.co ?? los(1, 2)) - dt * wol; if (w.co > 0 || d > 300) return false; let x = m.x + (m.sx ?? ster.x) * 22, y = m.y + (m.sy ?? ster.y) * 18; const l = hypot(x - w.x, y - w.y), z = min(1, 230 / (l || 1)); x = w.x + (x - w.x) * z; y = w.y + (y - w.y) * z; const k = sign(x - w.x) || 1, dz = DZIOB * wielk(w); if (!wolno(x, y) || !wolno(x - k * dz, y)) return false; const n = w.wl = { t: 0, x0: w.x, y0: w.y, x: x - k * dz, y, k, dz }; Nk.znakKola(x, y, 44, 1.2, () => w.wl === n && !n.lagodny ? n.t : 99); dzw('zryw', .8); return true; }
      const t0 = q.t; q.t += dt * wol; if (q.t < .42) { w.a = -14 * q.k * wsp(q.t / .3); return true; }
      if (q.t < 1.2) { const f = (q.t - .42) / .78; w.x = q.x0 + (q.x - q.x0) * f; w.y = q.y0 + (q.y - q.y0) * f; w.z = 130 * 4 * f * (1 - f); w.a = q.k * (-14 - 12 * wsp(f / .55) + (WBITY + 26) * wsp((f - .6) / .4)); return true; } // odchyla się do tyłu, a tuż nad ziemią bierze zamach
      if (!q.lagodny) { q.lagodny = 1; w.x = q.x; w.y = q.y; w.z = 0; w.a = WBITY * q.k; const x = q.x + q.k * q.dz; dzw('bum'); dzw('kuje', .7); wstrzas(4); kurz(x, w.y, 1.6); S.kregi.push({ typ: 'slad', x, y: w.y, r: 44, t: 0, d: 2.4 }); trafPole({ x, y: w.y, r: 56 }, w); if (w.pada) return true; }
      if (q.t < 3.3) { const u = (q.t - 1.2) % .7; w.a = q.k * (WBITY - 13 * abs(sin(u * 15)) * exp(-u * 5)); return true; } // szarpie się, bo nie może wyciągnąć dzioba
      const f = min(1, (q.t - 3.3) / .4); if (t0 < 3.3) { dzw('pek', 1.4); kurz(w.x + q.k * q.dz, w.y, 1.1); } w.a = q.k * WBITY * (1 - wsp(f)); w.z = 22 * 4 * f * (1 - f); if (f >= 1) { Nk.przerwij(w); w.z = 0; bujnij(w, 8); dzw('stuk'); w.co = los(2, 3); w.czeka = .3; } return true;
    }
  };
  const dynamit = { // podbiega, zatrzymuje się z zapalonym lontem i wybucha
    zachowaj(w, dt, wol, d) {
      const q = w.wl; if (!q) { if (d < 100) { zapal(w, .85); return true; } return false; }
      const t0 = q.t, f = min(1, q.t / q.d); q.t += dt * min(1, wol); /* bez przyspieszenia krainy: znak ma być widać co najmniej .6 s */ w.zarzy = f * f * (.6 + .4 * sin(q.t * (18 + 26 * f))); w.a = 3.4 * f * sin(q.t * 46); if (floor(q.t / .1) > floor(t0 / .1)) dzw('pek', .7); if (q.t >= q.d) { w.wyb = 1; const { x, y } = w; wybuch(x, y, prom(w)); if (!w.pada) traf(w, w.max * 99, 1); } return true;
    }
  };
  const MOJE = { brylka: bryla, kilof, dynamit }; // kto ma atak w w.wl
  const lont = w => { const [bx, by, , s] = FIG.dynamit, k = s * wielk(w), e = w.wl ? 1 - .3 * min(1, w.wl.t / w.wl.d) : 1; return [w.x + (139 - bx) * k * e, w.y - w.z - (by - 24) * k * (.86 + .14 * e)]; }; // czubek lontu na obrazku; gdy się pali, iskra schodzi po nim w dół
  function rysIskra(x, y, s = 1) { const r = (9 + 3 * sin(S.t * 41)) * s; g.save(); g.globalCompositeOperation = 'lighter'; blaskP(x, y, 24 * s, '#ff8a2a', .9, 1); const i = laz('blysk'); if (i) { g.translate(x, y); g.rotate(S.t * 9); g.drawImage(i, -r, -r, 2 * r, 2 * r); } g.restore(); }

  /* ---------- boss ---------- */
  const druga = w => w.hp < w.max / 2;
  function odrzuc(w) { const m = S.mag, k = m.x === w.x && m.y === w.y ? los(0, 6.28) : atan2(m.y - w.y, m.x - w.x); Nk.skok(m, { x: w.x + cos(k) * 132, y: w.y + sin(k) * 104, d: .46, h: 50 }); } // kogo maszyna trafi, ten odlatuje, więc nie stoi pod nią i nie obrywa drugi raz
  const ataki = {
    szarza(w, a, dt) { // celuje wiertłem i jedzie prosto aż do brzegu; w drugiej fazie dwa razy z rzędu
      if (!a.f) { const m = S.mag, kat = atan2(m.y - w.y, m.x - w.x); let dl = 0; while (dl < 440 && wolno(w.x + cos(kat) * (dl + 20), w.y + sin(kat) * (dl + 20), 30)) dl += 20; Object.assign(a, { f: 1, t0: a.t, za: druga(w) ? 1 : 1.25, kat, dl: max(dl, 40), x: w.x, y: w.y, s: 0 }); const n = a.nr = (a.nr || 0) + 1; Nk.znakPasa(w.x, w.y, kat, a.dl + 40, 40, a.za, () => w.at === a && a.nr === n && a.f === 1 && !w.pada ? a.t - a.t0 : 99); }
      const k = kierunek(a.kat), u = a.t - a.t0;
      if (a.f === 1) { w.a = -7 * k * min(1, u * 2.4) + 1.5 * sin(S.t * 70); if (floor(u / .22) > floor((u - dt) / .22)) { dzw('warkot', 1); iskry({ x: w.x + k * 40, y: w.y }, 5); } if (u >= a.za) { a.f = 2; a.lagodny = 1; /* od tej chwili rani tylko to, co pokazał znak: samo dotknięcie szerokiej maszyny obok pasa nie boli */ dzw('zryw', 1.4); S.kregi.push({ typ: 'slad_p', x: a.x, y: a.y, kat: a.kat, dl: a.dl + 40, szer: 34, t: 0, d: 1.6 }); } return false; }
      if (a.f === 2) { a.s = min(a.dl, a.s + 640 * dt); w.x = a.x + cos(a.kat) * a.s; w.y = a.y + sin(a.kat) * a.s; w.a = 9 * k; if ((a.pyl = (a.pyl || 0) - dt) < 0) { a.pyl = .06; kurz(w.x - k * 40, w.y, 1.3); } trafPole({ x: w.x + cos(a.kat) * 26, y: w.y + sin(a.kat) * 18, r: 52 }, w); if (a.s >= a.dl) { a.f = 3; a.t0 = a.t; w.a = 0; dzw('bum'); wstrzas(9); kurz(w.x + k * 30, w.y, 2); bujnij(w, 14 * k); } return false; }
      if (u < (druga(w) && a.nr < 2 ? .35 : .8)) return false; if (druga(w) && a.nr < 2) { a.f = a.lagodny = 0; return false; } return true;
    },
    wozki(w, a) { // gwiżdże parą i puszcza wózki kolejnymi torami
      const p = S.mapa[S.nr], l = druga(w) ? [.3, 1.05, 1.8] : [.3, 1.2]; if (!a.k) { a.k = random() < .5 ? 1 : -1; dzw('gasnie'); bujnij(w, 14); Nk.st.para = { w, t: 0 }; } l.forEach((t, i) => { if (a.p < t && a.t >= t) { wozek(p, i, i % 2 ? -a.k : a.k, 1.1); bujnij(w, 9); dzw('kuje', .8); } }); w.a = 2 * sin(a.t * 24) * min(1, a.t); return a.t > l[l.length - 1] + 1.6; /* następny atak dopiero, gdy ostatni wózek prawie przejechał */
    },
    kopie(w, a, dt) { // wwierca się w ziemię, jedzie pod nią za magiem i wyskakuje na zaznaczonym kole
      const m = S.mag, t0 = a.t0 ||= a.t, u = a.t - t0, KOP = .9, POD = 1.1, CEL = druga(w) ? 1 : 1.2, r = w.m.promien, faza = f => { a.f = f; a.t0 = a.t; };
      if (!a.f) { if (u < dt * 1.5 || !a.dz) { a.dz = 1; dziura(w.x, w.y, KOP + .5); dzw('warkot', 1.2); } w.wyn = max(0, 1 - wsp(u / KOP)); w.a = 2.4 * sin(S.t * 60); if (floor(u / .16) > floor((u - dt) / .16)) { kurz(w.x + los(-40, 40), w.y + 6, 1.2); iskierki(w, ['#6a5f58', '#8a7a70', '#4a4440'], 3); dzw('kamien', .6); } if (u >= KOP) { w.ukr = 1; w.wyn = 0; w.a = 0; a.dz = 0; faza(1); } return false; }
      if (a.f === 1) { const kat = atan2(m.y - w.y, m.x - w.x), v = 230 * dt; if (hypot(m.x - w.x, m.y - w.y) > 12) for (const o of [0, .7, -.7, 1.4, -1.4]) { const x = w.x + cos(kat + o) * v, y = w.y + sin(kat + o) * v * .85; if (wolno(x, y, 30)) { w.x = x; w.y = y; break; } } if ((a.pyl = (a.pyl || 0) - dt) < 0) { a.pyl = .09; kurz(w.x + los(-10, 10), w.y, 1.3); iskierki(w, ['#6a5f58', '#4a4440'], 1); S.kregi.unshift({ typ: 'slad', x: w.x, y: w.y, r: 34, t: 0, d: .8 }); } if (u > POD) { faza(2); const s = a.t0; Nk.znakKola(w.x, w.y, r, CEL, () => w.at === a && a.f === 2 && a.t0 === s && !w.pada ? a.t - s : 99); } return false; }
      if (a.f === 2) { if (u >= CEL - .22 && !a.dz) { a.dz = 1; dziura(w.x, w.y, 1.3); } if (floor(u / .2) > floor((u - dt) / .2)) { dzw('warkot', .7); iskierki(w, ['#6a5f58'], 2); } if (u >= CEL) { w.ukr = 0; w.wyn = .05; faza(3); dzw('bum'); wstrzas(12); kurz(w.x, w.y, 2.6); iskierki(w, ['#6a5f58', '#8a7a70', '#ffb84a'], 14); S.kregi.push({ typ: 'slad', x: w.x, y: w.y, r, t: 0, d: 2 }); trafPole({ x: w.x, y: w.y, r: r + 6 }, w); kulkiKolo(w, druga(w) ? 9 : 7, 112); } return false; }
      w.wyn = min(1, .05 + u * 5); w.z = 34 * sin(min(1, u / .36) * PI); w.a = u < .36 ? 5 * sin(u * 40) : 0; if (u < .8) return false; w.wyn = 1; w.z = w.a = 0; return true;
    }
  };
  const dziura = (x, y, d) => Nk.st.dziury.push({ x, y: y + 4, t: 0, d });

  return {
    id: 'kopalnia', nazwa: 'Stara kopalnia', opis: 'Uważaj na pędzący wózek.', koniec: 'Kopalnia ucichła', lad: 1, dol: '#030205',
    teren: { duze: { wyciag: 168, stemple: 160, korzen: 190 }, srednie: { skala: 132, beczki: 138, lampa: 98, ruda: 128, skrzynia: 114, wozek: [132, 'wozek_w'], opor: [104, 'opor'] }, male: { krysztaly: 88, galezie: 96, podklady: 104, kolo: 80 }, barwy: { dal: [120, 116, 130] } },
    obrazki: ['tor', 'tunel', 'latarnia', 'wozek_b', 'dziura'],
    miejsca: [
      'stol',
      { c: 2, j: 5, fale: [['!brylka'], ['brylka', 'brylka', 'brylka']] },
      { c: 3, j: 5, fale: [['!kilof'], ['kilof', 'kilof', 'brylka']] },
      { c: 3, j: 6, fale: [['!dynamit'], ['dynamit', 'dynamit', 'kilof', 'brylka']], druga: [['dynamit', 'dynamit', 'brylka', 'brylka'], ['+kilof', 'kilof', 'dynamit', 'dynamit', 'brylka']] },
      'stol',
      { c: 3, j: 6, fale: [['wiertlo']], boss: 1 }
    ],
    potwory: {
      brylka: { nazwa: 'Bryłka', fig: [103.5, 156.9, 82.5, .32], spod: [104, 189], kol: '#4a4452', dobil: 'Bryłka miała gorący dzień.', m: { ruch: 'skok', mon: 3, hp: 48, krok: 42, czeka: .35, h: 16, waga: 1.1 }, ...bryla },
      kilof: { nazwa: 'Kilof', fig: [115.5, 205.3, 65.5, .32], spod: [116, 234], kol: '#8a6a44', dobil: 'Kilof pomylił cię z kamieniem.', m: { ruch: 'skok', mon: 3, hp: 60, krok: 46, czeka: .3, h: 24, waga: 1.2 }, ...kilof },
      dynamit: { nazwa: 'Dynamit', fig: [76.5, 279, 72.5, .32], spod: [76, 310], kol: '#a8402a', dobil: 'Dynamit chciał się tylko przytulić.', m: { ruch: 'kolysz', mon: 3, hp: 46, krok: 40, czeka: .06, h: 6, waga: .9 }, ...dynamit },
      wiertlo: { nazwa: 'Stare Wiertło', fig: [202, 262.8, 197, .3], spod: [202, 316], kol: '#8a6a34', dobil: 'Wiertło szukało węgla, a znalazło ciebie.', poc: '/po_skala', m: { ruch: 'kolysz', mon: 55, hp: 19000, krok: 24, czeka: .2, h: 5, waga: 3.4, promien: 84, boss: 1, co: 1.9, ataki: ['szarza', 'wozki', 'kopie'] }, zachowaj: (w, dt, wol, d) => { if (!w.at && w.wyn < 1) w.wyn = min(1, w.wyn + dt * 3); /* druga faza przerwała wkopywanie: wychodzi z ziemi do końca */ return boss(w, dt, wol, d) || d < 150; }, /* podchodzi, ale sama na maga nie wjeżdża */ faza2: { zly: 1, atak: 'grad', mow: 'Wiertło się rozgrzało!' } }
    },
    ataki,
    zrodla: { wozek: { img: 'wozek_s', dobil: 'Ten wózek nie miał hamulców.' } },
    mowa: [[1, 'mag', ['Gdy tory drżą,', 'jedzie wózek!']]],
    ang: {
      'Stara kopalnia': 'Old mine', 'Uważaj na pędzący wózek.': 'Watch out for the speeding cart.', 'Kopalnia ucichła': 'The mine went quiet', 'Bryłka': 'Coal Lump', 'Kilof': 'Pickaxe', 'Dynamit': 'Dynamite', 'Stare Wiertło': 'Old Drill',
      'Bryłka miała gorący dzień.': 'The coal lump had a hot day.', 'Kilof pomylił cię z kamieniem.': 'The pickaxe thought you were a rock.', 'Dynamit chciał się tylko przytulić.': 'The dynamite only wanted a hug.', 'Wiertło szukało węgla, a znalazło ciebie.': 'The drill looked for coal and found you.', 'Ten wózek nie miał hamulców.': 'That cart had no brakes.',
      'Gdy tory drżą,': 'When the rails shake,', 'jedzie wózek!': 'a cart is coming!', 'Wózek bije też potwory!': 'The cart hits monsters too!', 'Wiertło się rozgrzało!': 'The drill is heating up!'
    },
    haki: {
      uklad,
      plansza() { Object.assign(Nk.st, { w: [], bomby: [], dziury: [], co: 0, nr: 0 }); },
      start(p) { Object.assign(Nk.st, { co: p.nr === 1 ? 3 : 2.4, nr: floor(random() * 2), byly: 0 }); },
      koniec() { for (const b of Nk.st.bomby) kurz(b.x, b.y, 1); Nk.st.bomby = []; },
      krok(dt) {
        const s = Nk.st; jada(dt); if (Nk.trwa) s.bomby = s.bomby.filter(b => { b.t += dt; if (b.t < b.d) return true; wybuch(b.x, b.y, b.r); return false; }); /* tyka także wtedy, gdy mag już leży */ for (const p of S.mapa) if (p.tory && p.torT < 1 && p.stan !== 'czeka' && p.kafle.every(k => k.stan === 'lezy')) { p.torT = min(1, p.torT + dt / .7); if (p.torT >= 1) dzw('kuje', .6); } // gdy arena się ułoży, z ziemi wychodzą tunele, a z nich tory
        s.dziury = s.dziury.filter(o => (o.t += dt) < o.d + .3); if (s.para && (s.para.t += dt) > 1.2) s.para = null;
      },
      walka(dt, p) {
        const s = Nk.st;
        s.hp = S.mag.hp; if (p.boss || !p.tory || !S.wrogowie.some(zywy) || (s.co -= dt) > 0) return; // na arenie bossa wózki puszcza on sam
        const m = S.mag, ile = p.tory.map(t => { const strona = m.y - przy(t, max(t.x0, min(t.x1, m.x)))[1]; return S.wrogowie.reduce((a, w) => { if (!zywy(w)) return a; const d = odToru(t, w.x, w.y); return a + (d < NA || d < 130 && (w.y - przy(t, w.x)[1]) * strona < 0 ? w.hp / w.max : 0); }, 0); }), n = max(...ile); // ile zdrowych potworów stoi na torach albo zaraz przez nie przejdzie, bo mag jest po drugiej stronie
        if (n < (s.co > -.6 ? 1.5 : .5) && s.co > (s.byly || p.nr > 1 ? -2.5 : -7)) return; // wózek czeka chwilę na lepszy moment, a pierwszy w tej krainie czeka na wielką Bryłkę, żeby gracz zobaczył, co robi z potworami
        const nr = n ? ile.indexOf(n) : s.nr; s.nr = nr + 1; s.byly++; s.co = [0, 4.4, 4, 3.8][p.nr] || 4; wozek(p, nr, random() < .5 ? 1 : -1, s.byly < 2 ? 1.3 : 1.1);
      },
      wrog(w, dt) { if (w.wl && S.mag.pada && MOJE[w.k]) { MOJE[w.k].zachowaj(w, dt, 1.45, 1e3, 0); return true; } /* mag już leży: kończy zaczęty atak, zamiast zawisnąć w powietrzu */ const d = !(w.m.boss || zajety(w) || w.skacze || w.z > 4) && trzyma(w); if (d) { w.drzy = 1; w.a = 4 * sin(S.t * 55 + w.waga * 40); } else if (w.drzy) w.drzy = w.a = 0; return d; },
      po(dt, p) { const m = S.mag, B = p.boss && Nk.szef(); if (B && !B.ukr && m.hp < Nk.st.hp && !m.pada && odl(B, m) < 100) { Nk.st.hp = m.hp; odrzuc(B); } },
      ladowanie: (x, y) => obokTorow(S.mapa[S.nr], x, y) > 42,
      trafiony: (w, ile) => w.wl && w.wl.lagodny ? ile * 1.6 : ile,
      zabity(w) { if (w.k !== 'dynamit' || w.wyb || !Nk.trwa) return; const b = { x: w.x, y: w.y, r: prom(w), t: 0, d: .62, l: lont(w) }; Nk.st.bomby.push(b); Nk.znakKola(b.x, b.y, b.r, b.d, () => Nk.st && Nk.st.bomby.includes(b) ? b.t : 99); }, // pokonany z daleka też wybucha, zanim wypadnie z niego moneta
      podloga(kaf, wi) { for (const p of S.mapa) if (p.tory && p.torT >= 1) for (const t of p.tory) if (wi((t.x0 + t.x1) / 2, t.y, 640)) rysTor(t, 0, t.n, .9); },
      znak: () => S.mapa.filter(p => p.torT >= 1).length,
      rys(lista, wi) {
        const s = Nk.st; for (const o of s.dziury) { const e = min(1, o.t / .2, (o.d + .3 - o.t) / .3), i = I.nk_dziura, w = 150 * wsp(e); if (w > 2) Nk.plasko(i, o.x, o.y, w, { sp: 1, al: min(1, e * 2) }); }
        for (const p of S.mapa) if (p.tory && p.torT > 0) for (const t of p.tory) {
          if (p.torT < 1) { const n = Math.ceil(t.n / 2 * wsp(p.torT * 1.25 - .25)); rysTor(t, 0, n, .9); rysTor(t, t.n - n, n, .9); } // z obu tuneli do środka
          const jedzie = s.w.filter(o => o.t === t); for (const o of jedzie) { if (o.c < o.za) rysTor(t, 0, t.n, .9 * min(1, o.c * 6), 1.7 * sin(S.t * 78) * min(1, .4 + o.c)); rysKrede(o); } // drżą
          for (const [x, k] of [[t.x0 - WYLOT, 1], [t.x1 + WYLOT, -1]]) { if (!wi(x, t.y - 60, 170)) continue; const e = wsp(p.torT * 1.6), o = jedzie.find(o => o.k === k && o.c < o.za + .3); g.globalAlpha = .7 * e; g.drawImage(cien, x - 128, t.y - 34, 256, 92); g.globalAlpha = 1; lista.push([t.y + 6, () => stoiObr('nk_tunel', x, t.y + 22, TUN, e, 1, k)]);
            const lx = x - 58 * k, ly = t.y + 66; lista.push([ly, () => { rysCien(lx, ly - 3, 0, 15); stoiObr('nk_latarnia', lx, ly, 36, e, 1, k); if (o) blaskP(lx + 5 * k, ly - 45, 52, '#ff3a22', .55 + .45 * sin(o.c * 17), 1); }]); } // czerwona latarnia miga przy tunelu, z którego zaraz wyjedzie
        }
        for (const o of s.w) if (o.c >= o.za) { const q = gdzieW(o); if (wi(q.x, q.y, 90)) lista.push([max(q.y + 14, o.t.y + 8), () => rysWozek(o)]); }
        for (const w of S.wrogowie) if (w.zarzy > .08 && !w.pada) blaskP(w.x, w.y - 6, 40 + 30 * w.zarzy, '#ff7a1a', .7 * w.zarzy);
        for (const w of S.wrogowie) if (w.k === 'dynamit' && w.wl && !w.pada && !(w.t < .34)) lista.push([w.y + .1, () => rysIskra(...lont(w))]); for (const b of s.bomby) lista.push([b.y + .1, () => rysIskra(...b.l)]);
        if (s.para) { const { w, t } = s.para; if (!w.pada && !w.ukr) lista.push([w.y + .2, () => { for (let i = 0; i < 4; i++) { const u = t * 1.5 - i * .16; if (u <= 0 || u >= 1) continue; I.nk_para ||= filtr(I.e_dym, '#cfc6ba', .85); obr('nk_para', w.x + 26 + 10 * i * u, w.y - 84 - 60 * u, 26 + 46 * u, .7 * (1 - u)); } }]); }
      }
    }
  };
})());
