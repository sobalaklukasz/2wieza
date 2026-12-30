/* Mechanika Świątyni gwiazd, tylko w Egzaminie dla jednego gracza (silnik: nowekr.js, „mechaniki pięciu starych krain”).
   „Gwiazdozbiór”: w podłodze leżą trzy płyty z gwiazdą. Mag zapala je, gdy na nie wejdzie. Gdy świecą wszystkie, między nimi pojawia się czerwona kreda, a zaraz potem uderza światło: rani każdego, kto stoi na linii, maga też. Potem płyty chowają się i wychodzą nowe w innych miejscach.
   Gwiazdozbiory leżą w Nk.st.l; f: wstaje, lezy, znak, bije, gasnie, a t to czas od początku tej chwili. */
Nk.mechanika((() => {
  const W = 84, WEJDZ = 38, SZER = 21, ZA = .85, BIJE = .42, CIOS = [.05, .24], WYCHODZI = .55, CHOWA = .6, PAMIETA = 14; // W: szerokość płyty, WEJDZ: jak blisko środka mag ją zapala, SZER: pół szerokości linii, ZA: jak długo widać kredę, CIOS: kiedy światło rani, WYCHODZI, CHOWA: ruch jednej płyty, PAMIETA: po ilu sekundach bez następnej płyty gasną
  const o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }, ziem = (a, b) => hypot(a.x - b.x, (a.y - b.y) * FL);

  /* ---------- gdzie leżą płyty: szeroki trójkąt na wolnej podłodze ---------- */
  function zaslania(p, x, y) { return p.kafle.some(k => (k.oz || []).some(q => q.y > y + 6 && abs(q.x - x) < q.w * .34 && q.y - q.w * .8 < y)); } // tu stałoby coś przed płytą
  const poPodlodze = (a, b) => { for (let i = 1; i < 12; i++) if (!stoi(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12)) return 0; return 1; };
  function rozstaw(p, stare) {
    const l = [], m = S.mag; for (const k of Nk.wewn(p)) for (let i = 0; i < 4; i++) { const x = hx(k.c) + los(-34, 34), y = hy(k.j) + los(-22, 22); if (wolno(x, y, 34) && !zaslania(p, x, y)) l.push({ x, y, kara: max(0, 120 - ziem(m, { x, y })) * 1.5 + (stare || []).reduce((a, q) => a + max(0, 90 - ziem(q, { x, y })), 0) }); }
    let naj = null, ile = 0; if (l.length > 2) for (let i = 0; i < 260; i++) {
      const [a, b, c] = [0, 0, 0].map(() => l[floor(random() * l.length)]), s = [ziem(a, b), ziem(b, c), ziem(c, a)], dl = max(...s), pole = abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) * FL, wys = pole / (dl || 1); if (min(...s) < 150 || wys < 110) continue;
      const w = min(270, ...s) + min(wys, 210) * .9 - max(0, dl - 430) - a.kara - b.kara - c.kara - (poPodlodze(a, b) && poPodlodze(b, c) && poPodlodze(c, a) ? 0 : 160); if (!naj || w > ile) { naj = [a, b, c]; ile = w; }
    }
    return naj;
  }
  function nowy(p) {
    const s = Nk.st, l = rozstaw(p, s.stare); if (!l) return false; s.stare = l; s.l.push({ p, f: 'wstaje', t: 0, ok: 1, od: 0, zle: 0, kol: [], nici: [], linie: [], byl: new Set(), pl: l.map((q, i) => ({ x: q.x, y: q.y, op: i * .14, e: 0, sw: 0, zap: 0, bl: 9, nr: i })) }); return true;
  }
  const faza = (u, f) => { u.f = f; u.t = 0; };
  function chowaj(u) { if (u.f === 'gasnie') return; faza(u, 'gasnie'); u.ok = 0; for (const q of u.pl) q.zap = 0; for (const n of u.nici) n.gas = 1; dzw('kamien', .5); }

  const podDymkiem = q => { const x = q.x - S.mag.x, y = q.y - S.mag.y; return abs(x) < 160 && y < -40 && y > -170; }; // dymek maga zasłoniłby płytę, o której mowa: poczeka, aż mag się przesunie

  /* ---------- zapalanie i cios ---------- */
  function zapal(u, q) {
    q.zap = 1; q.bl = 0; u.od = 0; const o = u.kol[u.kol.length - 1]; if (o) u.nici.push({ a: o, b: q, c: 0, al: 1 }); u.kol.push(q); dzw('nk_gwiazda' + u.kol.length); if (u.kol.length < 3) return;
    u.nici.push({ a: q, b: u.kol[0], c: 0, al: 1 }); faza(u, 'znak'); const [a, b, c] = u.kol; for (const [z, d] of [[a, b], [b, c], [c, a]]) { const G = { x: z.x, y: z.y, kat: atan2(d.y - z.y, d.x - z.x), dl: hypot(d.x - z.x, d.y - z.y), szer: SZER }; u.linie.push(G); Nk.znakPasa(G.x, G.y, G.kat, G.dl, SZER, ZA, () => u.f === 'znak' && Nk.trwa ? u.t : 99); }
  }
  function iskry(f, ile) { for (let i = 0; i < ile; i++) S.okruchy.push({ x: f.x + los(-18, 18), y: f.y + los(-4, 6), z: los(8, 46), vx: los(-30, 30), vy: los(-8, 8), vz: los(50, 130), o: 0, vo: los(-9, 9), r: los(.9, 1.7), kol: ['#ffe9a0', '#ffc84a', '#fff6d8'][i % 3], t: .55 }); }
  function uderz(u) { // jedno światło bije każdego najwyżej raz, także tego, kto stoi na dwóch liniach
    for (const f of Nk.wszystko({ szop: 0, monety: 0, kosci: 0 })) {
      if (u.byl.has(f) || Nk.wLocie(f) || f.m && (f.nowy > 0 || f.z > 70)) continue; const G = u.linie.find(G => wPolu(f.m ? { ...G, szer: SZER + 12 } : G, f)); if (!G) continue; u.byl.add(f);
      if (f === S.mag) Nk.rani('swiatlo', { x: f.x - cos(G.kat), y: f.y }); else { u.ile = (u.ile || 0) + 1; const B = f.m.boss; traf(f, f.max * (B ? .03 : f.du || f.zl ? .2 : .5), f.x < u.sr.x ? -1 : 1); iskry(f, 8); }
    }
  }
  function krokU(u, dt, r) {
    const m = S.mag; u.t += u.f === 'gasnie' ? r : dt; // chowają się także wtedy, gdy czas stoi
    for (const q of u.pl) { // zapalone płyty żyją dalej także wtedy, gdy czas stoi (dt = 0), dlatego liczą prawdziwy czas r
      const e0 = q.e; q.e = u.f === 'wstaje' ? o1((u.t - q.op) / WYCHODZI) : u.f === 'gasnie' ? min(q.e, o1(1 - (u.t - .15 - q.op) / CHOWA)) : 1; if (e0 === 0 && q.e > 0) { dzw('kamien', .5); kurz(q.x, q.y, 1.5); } if (e0 < 1 && q.e === 1) { dzw('stuk', .8); kurz(q.x, q.y, .9); }
      const cel = q.zap ? u.f === 'lezy' && u.od > PAMIETA - 3 ? .6 + .4 * cos((u.od - PAMIETA + 3) * 9) : 1 : 0; q.sw += (cel - q.sw) * min(1, r * 9); q.bl += r;
    }
    for (const n of u.nici) { n.c = min(1, n.c + r / .3); if (n.gas) n.al -= r / .35; } u.nici = u.nici.filter(n => n.al > 0);
    if (u.f === 'wstaje' && u.pl.every(q => q.e === 1)) faza(u, 'lezy');
    if (u.f === 'lezy' && Nk.trwa && !m.pada) {
      if (u.kol.length) u.od += dt; if (u.od > PAMIETA) { u.od = 0; u.kol = []; for (const q of u.pl) q.zap = 0; for (const n of u.nici) n.gas = 1; dzw('gasnie', .5); }
      if (Nk.naZiemi(m)) for (const q of u.pl) if (!q.zap && ziem(m, q) < WEJDZ && u.f === 'lezy') zapal(u, q);
      if (u.f === 'lezy') { u.zle = u.pl.some(q => !q.zap && !wolno(q.x, q.y, 6)) ? u.zle + dt : 0; if (u.zle > 2) chowaj(u); } // coś spadło na płytę i nie da się na nią wejść: wyjdą nowe
    } else if (u.f === 'znak' && u.t >= ZA) { faza(u, 'bije'); u.sr = { x: (u.pl[0].x + u.pl[1].x + u.pl[2].x) / 3 }; for (const n of u.nici) n.gas = 1; for (const q of u.pl) q.bl = 0; dzw('nk_uderz'); trzes = max(trzes, 6); }
    else if (u.f === 'bije') { if (dt && u.ok && u.t >= CIOS[0] && u.t <= CIOS[1]) uderz(u); if (u.t >= BIJE) { const s = Nk.st; if (u.ile) s.bylo = 1; else if (u.ok) s.pudlo = 1; chowaj(u); } }
    return u.f !== 'gasnie' || u.pl.some(q => q.e > 0 || q.sw > .02);
  }

  /* ---------- rysunek ---------- */
  function smuga() { // pas światła z malowanego słupa (e_slup), położony na bok; zwraca ostry pas i jego rozmytą poświatę
    const c = Nk.st.pas; if (c) return c; const i = I.nk_slup, W = i.width, H = i.height, a = document.createElement('canvas'), k = a.getContext('2d', { willReadFrequently: true }); a.width = 160; a.height = 48; const t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0);
    for (let n = 0; n < 160; n++) { const y = floor(H * (.16 + .44 * n / 160)), d = q.getImageData(0, y, W, 1).data; let l = 0, p = W - 1; while (l < p && d[l * 4 + 3] < 128) l++; while (p > l && d[p * 4 + 3] < 128) p--; k.save(); k.translate(n, 0); k.transform(0, 1, 1, 0, 0, 0); k.drawImage(t, l, y, p - l + 1, 1, 0, 0, 48, 1.2); k.restore(); }
    k.globalCompositeOperation = 'destination-in'; const g_ = k.createLinearGradient(0, 0, 0, 48); for (const [s, o] of [[0, 0], [.22, .75], [.5, 1], [.78, .75], [1, 0]]) g_.addColorStop(s, `rgba(0,0,0,${o})`); k.fillStyle = g_; k.fillRect(0, 0, 160, 48); const kon = k.createLinearGradient(0, 0, 160, 0); for (const [s, o] of [[0, 0], [.09, 1], [.91, 1], [1, 0]]) kon.addColorStop(s, `rgba(0,0,0,${o})`); k.fillStyle = kon; k.fillRect(0, 0, 160, 48); /* brzegi i końce miękko gasną */
    const b = document.createElement('canvas'); b.width = 20; b.height = 10; b.getContext('2d').drawImage(a, 0, 2, 20, 6); return Nk.st.pas = [a, b];
  }
  function pas(a, b, od, do_, h, al, i) { // pas światła na ziemi od punktu a do b; od, do_: która część drogi
    const x = b.x - a.x, y = b.y - a.y, L = hypot(x, y); if (do_ <= od || al <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.translate(a.x, a.y); g.rotate(atan2(y, x)); g.drawImage(i, 0, 0, i.width, i.height, L * od, -h / 2, L * (do_ - od), h); g.restore();
  }
  function blysk(x, y, w, al, sp = 1) { if (al <= 0 || w < 1) return; const i = I.nk_blysk; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, al); g.translate(x, y); g.scale(1, sp); g.drawImage(i, -w / 2, -w / 2, w, w * i.height / i.width); g.restore(); }
  function rysPlyte(u, q, lista) {
    const e = wsp(q.e), w = W * (.8 + .2 * e), y = q.y + 7 * (1 - e) - 4 * sin(e * PI), al = o1(q.e * 2.4), sw = q.sw * (.93 + .07 * sin(S.t * 3.1 + q.nr * 2)); if (al <= 0) return;
    g.globalAlpha = .75 * al; g.drawImage(cien, q.x - w * .6, y - w * .36, w * 1.2, w * .78); g.globalAlpha = 1; if (sw > .02) blaskP(q.x, y, 78, '#ffc04a', .55 * sw * al); Nk.plasko(I.nk_plyta, q.x, y + 3, w, { sp: 1, al }); if (sw > .01) Nk.plasko(I.nk_plyta_s, q.x, y + 3, w, { sp: 1, al: al * o1(sw) });
    if (q.bl < .45) { const f = q.bl / .45; blysk(q.x, y, 60 + 90 * wsp(f * 1.4), 1 - f, .6); }
    if (!q.zap && u.f === 'lezy') { const f = (S.t * .42 + q.nr / 3) % 1; if (f < .22) blysk(q.x, y - 1, 15 + 20 * sin(f / .22 * PI), .75 * sin(f / .22 * PI), .75); } // po kolei mrugają, żeby było widać, że czekają
    if (sw > .3) lista.push([q.y + 14, () => { for (let i = 0; i < 3; i++) { const f = (S.t * .55 + i / 3 + q.nr * .21) % 1; blysk(q.x + 24 * sin(i * 2.4 + q.nr) + 3 * sin(S.t * 3 + i), q.y + 6 - 42 * f, 9, sw * al * sin(f * PI) * .9); } }]);
  }

  return {
    id: 'swiatynia',
    obrazki: ['plyta', 'plyta_s', ['blysk', '/blysk'], ['slup', '/e_slup'], ['gwiazda', '/sw_gw']],
    zrodla: { swiatlo: { img: 'plyta_s', dobil: 'Gwiazdy miały ci tylko świecić.' } },
    dzwieki: {
      gwiazda1() { ton(523, 523, .5, .05); ton(1046, 1046, .35, .018, 'sine', .03); }, gwiazda2() { ton(659, 659, .5, .05); ton(1318, 1318, .35, .018, 'sine', .03); }, gwiazda3() { ton(784, 784, .6, .055); ton(1568, 1568, .4, .02, 'sine', .03); ton(1046, 1046, .5, .03, 'sine', .1); }, // trzy coraz wyższe dźwięki
      uderz() { ton(1040, 330, .3, .07); ton(150, 52, .3, .13); wiew(3600, 1900, 500, .8, .4, .13); szmer(4200, 1, .06, .07); }
    },
    ang: { 'Gwiazdy miały ci tylko świecić.': 'The stars were only meant to shine for you.', 'Zapal trzy gwiazdy,': 'Light up three stars', 'a uderzy światło!': 'and light will strike!', 'Zwab potwory na linie': 'Lure monsters onto the lines', 'między gwiazdami!': 'between the stars!' },
    haki: {
      plansza() { Object.assign(Nk.st, { l: [], co: 0, stare: null, pas: null, s0: S.t, bylo: 0, pudlo: 0 }); },
      start(p) { Object.assign(Nk.st, { co: p.boss ? 6 : 1.4, stare: null }); },
      koniec() { for (const u of Nk.st.l) { if (u.f === 'bije') u.ok = 0; else chowaj(u); } }, // światło, które już uderzyło, dogasa i nikogo nie rusza
      krok(dt) { const s = Nk.st, r = min(.05, max(0, S.t - s.s0)); s.s0 = S.t; s.l = s.l.filter(u => krokU(u, dt, r)); },
      walka(dt, p) {
        const s = Nk.st; if (s.l.length) s.co = p.boss ? 10 : 5; else if ((s.co -= dt) <= 0 && !nowy(p)) s.co = 1;
        if (S.napisy.length || p.boss || !p.fala || S.nk.t < 1) return; if (s.l.some(u => u.f === 'lezy' && !u.kol.length && !u.pl.some(q => podDymkiem(q)))) { if (s.pudlo && !s.bylo) Nk.mow('szop', ['Zwab potwory na linie', 'między gwiazdami!'], 3); else Nk.mow('mag', ['Zapal trzy gwiazdy,', 'a uderzy światło!']); } // gdy pierwsze światło nikogo nie trafiło, szop podpowiada, po co ono jest
      },
      rys(lista, wi) {
        const l = Nk.st.l; if (!l.length) return; const [ostry, miekki] = smuga();
        for (const u of l) {
          for (const n of u.nici) { const m = n.c, al = n.al * (.42 + .08 * sin(S.t * 4)) * (u.f === 'znak' ? 1.5 : 1); pas(n.a, n.b, 0, m, 22, al * .7, miekki); pas(n.a, n.b, 0, m, 7, al, ostry); const f = (S.t * .5) % 1; if (f < m) blysk(n.a.x + (n.b.x - n.a.x) * f, n.a.y + (n.b.y - n.a.y) * f, 16, n.al * sin(f * PI) * .9); }
          for (const q of u.pl) if (wi(q.x, q.y, 90)) rysPlyte(u, q, lista);
          if (u.f !== 'bije') continue; const we = wsp(u.t / .07), wy = 1 - wsp((u.t - .2) / (BIJE - .2)), dr = 1 + .1 * sin(u.t * 90);
          for (const G of u.linie) { const a = G, b = { x: G.x + cos(G.kat) * G.dl, y: G.y + sin(G.kat) * G.dl }; pas(a, b, 0, we, SZER * 5 * wy, .5 * wy, miekki); pas(a, b, 0, we, SZER * 2.6 * wy * dr, .85 * wy, ostry); pas(a, b, 0, we, SZER * .9 * wy, .6 * wy, ostry);
            const f = o1(u.t / .3), i = I.nk_gwiazda; if (f < 1) lista.push([max(a.y, b.y) + 8, () => { g.save(); g.globalAlpha = min(1, (1 - f) * 4); g.translate(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f - 16); g.rotate(G.kat); g.drawImage(i, -52, -7.5, 104, 104 * i.height / i.width); g.restore(); }]); } // złota gwiazda, ta sama co w różdżce światła, przelatuje całą linią
        }
      }
    }
  };
})());
