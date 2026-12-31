'use strict';
/* Klatki dużych efektów. Autor (2026-12-30): „nie lubię, jak szczególnie duże grafiki pojawiają się jako jedna grafika, bez animacji wejścia, i potem znikają”.
   Każdy obrazek ma więc trzy części: wejście (jak się pojawia), ruch (co robi, dopóki trwa) i zejście (jak odchodzi). Klatki powstają z malowanego obrazka: tnie się go na poziome pasy albo na kawałki i każdy rusza się osobno.
   Nowy duży efekt dopisuje się do RUCHY. Reakcje rysuje przez to reakcje.js (zejście: S.gasna), czary z run i czar na środku czary.js i srodek.js. Z gra.js korzysta dopiero w trakcie gry. */
const Klatki = (() => {
  const o1 = t => t < 0 ? 0 : t > 1 ? 1 : t, wyh = t => 1 - (1 - t) ** 3, odb = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // wyhamowanie i lekkie przestrzelenie na końcu
  const szum = (a, b) => { const q = sin(a * 127.1 + b * 311.7) * 43758.5453; return q - floor(q); };
  // wejście i ile trwa, ruch, zejście i ile trwa
  const RUCHY = {
    re_ogien_kamien_woda: ['rosnie', .24, 'woda', 'opada', .34], re_ogien_natura_natura: ['rosnie', .34, 'ogien', 'opada', .42], re_piorun_woda_woda: ['z_gory', .4, 'chmura', 'gora', .42], re_piorun_swiatlo_wiatr: ['rosnie', .1, 'prad', 'sciska', .2],
    re_natura_trucizna_woda: ['ziemia', .42, 'kiwa', 'ziemia', .42], re_pien: ['ziemia', .3, 'plomyk', 'peka', .16], re_zimno_trucizna_woda: ['rosnie', .16, 'nic', 'kruszy', .4], re_zimno_swiatlo_swiatlo: ['obrot', .45, 'blask', 'kruszy', .42],
    re_woda_ogien_ogien: ['ziemia', .4, 'para', 'ziemia', .4], re_woda_piorun_piorun: ['dmuch', .36, 'banka', 'peka', .22], re_trucizna_ogien_wiatr: ['wybuch', .2, 'chmura', 'rozwiewa', .42], e_jad: ['dmuch', .4, 'chmura', 'peka', .16],
    re_trucizna_natura_smierc: ['ziemia', .3, 'kiwa', 'ziemia', .32], re_swiatlo_zimno_zimno: ['obrot', .4, 'blask', 'sciska', .28], re_swiatlo_smierc_smierc: ['obrot', .5, 'nic', 'gora', .4], re_smierc_natura_piorun: ['ziemia', .28, 'kiwa', 'ziemia', .32],
    re_smierc_kamien_kamien: ['ziemia', .3, 'nic', 'ziemia', .45], re_kamien_ogien_ogien: ['rosnie', .2, 'plomyk', 'kruszy', .45], re_kamien_wiatr_zimno: ['dmuch', .2, 'nic', 'kruszy', .4], re_wiatr_piorun_woda: ['wir', .5, 'wir', 'wir', .42], re_wiatr_trucizna_trucizna: ['rosnie', .4, 'traba', 'rozwiewa', .45],
    e_fala: ['rosnie', .22, 'fala', 'opada', .3], e_slup: ['z_gory', .2, 'slup', 'sciska', .25], e_kwiat: ['rosnie', .4, 'kiwa', 'opada', .35], e_grom: ['z_gory', .06, 'prad', 'sciska', .2], e_dym: ['dmuch', .3, 'chmura', 'rozwiewa', .5], e_meteor: ['nic', .1, 'ogien', 'peka', .1]
  };
  const WEJ = { // e: 0..1; oddaje, jak rozciągnąć i przesunąć obrazek; ziemia: ile obrazka jest jeszcze pod ziemią
    nic: () => ({}), ziemia: e => ({ ziemia: 1 - odb(e) }), rosnie: e => ({ sy: max(.02, odb(e)), sx: .55 + .45 * wyh(e) }), z_gory: e => ({ dy: -((1 - e) ** 2) * .9, sx: .4 + .6 * odb(e), sy: .6 + .4 * wyh(e), al: o1(e * 2.5) }),
    dmuch: (e, t) => { const s = max(.05, odb(e)), q = .26 * exp(-5 * t) * sin(t * 24); return { sx: s * (1 + q), sy: s * (1 - q) }; }, obrot: e => ({ sx: max(.04, abs(cos((1 - e) ** 1.6 * PI * 1.5))), sy: .4 + .6 * odb(e), dy: -.18 * sin(e * PI) }), wybuch: e => ({ sx: .2 + .8 * odb(e), sy: .2 + .8 * odb(e) }), wir: () => ({})
  };
  const RUCH = { // dx i sx pasa na wysokości u (0 dół, 1 góra) w chwili t; s: ruch całego obrazka
    nic: null,
    ogien: { p: (u, t) => [u ** 1.3 * .085 * sin(t * 10 - u * 5.5), 1 + .07 * u * sin(t * 14 - u * 8)], s: t => ({ sy: 1 + .035 * sin(t * 11) }) },
    plomyk: { p: (u, t) => { const q = max(0, u - .55) * 2.2; return [q * .11 * sin(t * 11 - u * 7), 1 + .1 * q * sin(t * 15 - u * 9)]; } },
    para: { p: (u, t) => { const q = max(0, u - .42) * 1.7; return [q * .1 * sin(t * 4.5 - u * 7), 1 + .07 * q * sin(t * 6 - u * 8)]; }, s: t => ({ sx: 1 + .012 * sin(t * 9), sy: 1 - .012 * sin(t * 9) }) },
    woda: { p: (u, t) => [.035 * sin(t * 17 - u * 10), 1 + .08 * sin(t * 13 - u * 9)], s: t => ({ sy: 1 + .06 * sin(t * 12) }) },
    traba: { p: (u, t) => [(.05 + .09 * u) * sin(t * 9 - u * 5.5), 1 + .15 * sin(t * 13 - u * 4.5)] },
    chmura: { p: (u, t) => [.03 * sin(t * 2.6 - u * 5), 1 + .055 * sin(t * 3.6 + u * 6)], s: t => ({ sy: 1 + .035 * sin(t * 3) }) },
    kiwa: { p: (u, t) => [u * .06 * sin(t * 5), 1 + .02 * sin(t * 7 - u * 3)], s: t => ({ sy: 1 + .03 * sin(t * 6.4) }) },
    blask: { s: t => ({ sx: .9 + .1 * cos(t * 2.4) }) },
    banka: { s: t => ({ sx: 1 + .065 * sin(t * 8), sy: 1 - .065 * sin(t * 8) }) },
    prad: { p: (u, t) => [.07 * (szum(floor(u * 7), floor(t * 18)) - .5), 1], s: t => ({ lus: floor(t * 18) % 2, al: .82 + .18 * szum(floor(t * 18), 3) }) },
    fala: { p: (u, t) => [u * .05 * sin(t * 9 - u * 3), 1 + .04 * sin(t * 12 - u * 7)], s: t => ({ sy: 1 + .05 * sin(t * 9) }) },
    slup: { p: (u, t) => [0, 1 + .09 * sin(t * 15 - u * 11)], s: t => ({ sx: 1 + .05 * sin(t * 18) }) }
  };
  const ZEJ = { // z: 0..1
    ziemia: z => ({ ziemia: z * z * (3 - 2 * z) }), opada: z => ({ sy: max(.03, 1 - z ** 1.4), sx: 1 + .22 * z, al: 1 - z ** 4 }), gora: z => ({ dy: -.45 * z * z, sx: 1 + .28 * z, sy: 1 - .35 * z, al: 1 - z }), sciska: z => ({ sx: max(.03, 1 - z * z), sy: 1 + .16 * z, al: 1 - z ** 4 }),
    peka: z => ({ sx: 1 + .5 * wyh(z), sy: 1 + .5 * wyh(z), al: (1 - z) ** 1.4 }), kruszy: z => ({ kaw: z, al: 1 - z ** 2.5 }), rozwiewa: z => ({ roz: z, sx: 1 + .3 * z, dy: -.14 * z, al: (1 - z) ** 1.2 }), wir: () => ({})
  };
  let tp = null; // przezroczysty obrazek składa się najpierw w całości na boku, bo inaczej na stykach pasów widać kreski
  function pasy(i, w, h, f, od = 0, n = 14) { // obrazek stoi dolną krawędzią w punkcie 0,0; od: jaka część od dołu jest schowana
    if (n > 1 && g.globalAlpha < .985) { const s = min(2, 512 / (w * 1.7), 512 / h); tp ||= document.createElement('canvas'); if (tp.width !== 512) tp.width = tp.height = 512; const k = tp.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 512, 512); k.setTransform(s, 0, 0, s, 256, h * s); paski(k, i, w, h, f, od, n); const W_ = w * 1.7 * s, H = min(512, h * s); return g.drawImage(tp, 256 - W_ / 2, 0, W_, H, -w * .85, -h, w * 1.7, H / s); }
    paski(g, i, w, h, f, od, n);
  }
  function paski(g, i, w, h, f, od, n) {
    for (let j = 0; j < n; j++) { const a = od + (1 - od) * j / n, b = od + (1 - od) * (j + 1) / n, [dx, sx] = f((a + b) / 2), W_ = w * sx; g.drawImage(i, 0, (1 - b) * i.height, i.width, (b - a) * i.height, -W_ / 2 + dx * w, -h * b, W_, h * (b - a) + .6); }
  }
  function kawalki(i, w, h, z, nx = 4, ny = 4) { // pęka na krzywe odłamki, które odlatują na boki i spadają
    const V = (a, b) => [(a + (a % nx ? (szum(a, b) - .5) * .85 : 0)) / nx, (b + (b % ny ? (szum(b + 9, a) - .5) * .85 : 0)) / ny]; // rogi odłamków; w środku poprzesuwane, na brzegu obrazka w miejscu
    for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const P = [V(a, b), V(a + 1, b), V(a + 1, b + 1), V(a, b + 1)], cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cy = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4, q = szum(a + 3, b + 5), q2 = szum(b, a + 7), k = 1 - cy;
      const x = (cx - .5) * w * (1 + z * (.7 + 1.5 * q)) + (q2 - .5) * w * .35 * z, y = -k * h - h * (.35 + .7 * q2) * z + h * (1.2 + .5 * q) * z * z, s = 1 - .4 * z; g.save(); g.translate(x, min(h * .06, y)); g.rotate((q - .5) * 6 * z); g.scale(s, s);
      g.beginPath(); P.forEach(([X, Y], n) => g[n ? 'lineTo' : 'moveTo']((X - cx) * w, (Y - cy) * h)); g.closePath(); g.clip(); g.drawImage(i, -cx * w, -cy * h, w, h); g.restore(); }
  }
  /* i stoi w punkcie 0,0. t: ile już trwa, z: zejście 0..1, od: od kiedy liczy się wejście (rzecz, która spada, najpierw spada, a potem ugina się przy ziemi) */
  function rys(n, i, w, h, t, z = 0, spada = 0, k = 1) {
    const R = RUCHY[n] || ['dmuch', .2, 'nic', 'opada', .25], L = RUCH[R[2]], e = o1(t / R[1]), A = spada ? {} : e < 1 ? WEJ[R[0]](e, t) : {}, B = L && L.s ? L.s(t) : {}, C = z > 0 ? ZEJ[R[3]](z) : {}; let sx = (A.sx ?? 1) * (B.sx ?? 1) * (C.sx ?? 1), sy = (A.sy ?? 1) * (B.sy ?? 1) * (C.sy ?? 1);
    if (spada && t > spada) { const u = t - spada, q = .3 * exp(-9 * u) * cos(23 * u); sx *= 1 + q * .8; sy *= 1 - q; } // ugina się przy uderzeniu w ziemię
    const dy = ((A.dy || 0) + (C.dy || 0)) * h, zi = max(A.ziemia || 0, C.ziemia || 0), nad = min(0, A.ziemia || 0) * -.6; g.save(); g.globalAlpha *= (A.al ?? 1) * (B.al ?? 1) * (C.al ?? 1); g.translate(0, dy); g.scale(sx * k * (B.lus ? -1 : 1), sy * (1 + nad));
    if (C.kaw) kawalki(i, w, h, C.kaw); else { if (zi > 0) g.translate(0, h * min(1, zi)); if (L && L.p || C.roz || zi > 0) { const p = L && L.p, od = min(.98, max(0, zi)); pasy(i, w, h, u => { const [a, b] = p ? p(u, t) : [0, 1]; return C.roz ? [a + C.roz * .3 * sin(u * 11 + 2), b * (1 + C.roz * .3 * sin(u * 17))] : [a, b]; }, od, p || C.roz ? 14 : 1); } else g.drawImage(i, -w / 2, -h, w, h); } g.restore();
  }
  const zej = n => (RUCHY[n] || [0, 0, 0, 0, .25])[4];
  /* wir widziany z góry: rozkręca się od środka, środek kręci się szybciej niż brzeg, a na końcu się rozplata. w: szerokość na ekranie, splaszcz: wysokość względem szerokości */
  function wir(i, x, y, w, t, z = 0, al = 1, splaszcz = .57, v = 4.5, wej = .5) {
    if (!i) return; z = min(1, max(0, z)); const e = o1(t / wej), s = max(.03, odb(e)) * (1 + .3 * z), k = v * t - 5 * (1 - e) ** 2 - v * .6 * z * z * .4; g.save(); g.translate(x, y); g.scale(1, splaszcz); g.globalAlpha = al * o1(e * 3) * (1 - z) ** 1.2;
    g.save(); g.rotate(k); g.drawImage(i, -w / 2 * s, -w / 2 * s, w * s, w * s); g.restore(); const s2 = s * (.6 + .03 * sin(t * 7)) * (1 - .5 * z); g.globalAlpha *= .8; g.save(); g.beginPath(); g.arc(0, 0, w * .5 * s2, 0, 7); g.clip(); g.rotate(k * 1.7 + 1); g.drawImage(i, -w / 2 * s2, -w / 2 * s2, w * s2, w * s2); g.restore(); g.restore();
  }
  function stoi_(n, x, y, w, t, z = 0, al = 1, k = 1) { const i = laz(n); if (!i || al <= 0) return; g.save(); g.globalAlpha = al; g.translate(x, y); rys(n, i, w, w * i.height / i.width, t, z, 0, k); g.restore(); } // stoi na ziemi w x, y
  /* kamienie osłony krążą wokół maga: osiem głazów z e_kamienie, każdy osobno */
  const GLAZY = [[118, 0, 62, 56], [211, 31, 52, 52], [247, 90, 53, 54], [206, 149, 58, 52], [117, 176, 63, 59], [33, 151, 57, 51], [0, 89, 50, 56], [36, 30, 53, 52]];
  function glazy(x, y, w, t, z, al, przod) { const i = laz('e_kamienie'); if (!i) return; const e = o1(t / .4), R = w * .42 * (.3 + .7 * odb(e)) * (1 + .7 * z), sk = w / 300; GLAZY.forEach(([a, b, c, d], j) => { const k = j / 8 * 2 * PI + t * 2.6, X = cos(k), Y = sin(k); if (Y >= 0 !== !!przod) return; const s = sk * (1 + .14 * Y) * odb(o1((t - j * .02) / .3)); g.save(); g.globalAlpha = al * (1 - z); g.translate(x + X * R, y + Y * R * .66 + 3 * sin(t * 5 + j) + 40 * z * z); g.rotate(t * (j % 2 ? 2 : -2)); g.drawImage(i, a, b, c, d, -c * s / 2, -d * s / 2, c * s, d * s); g.restore(); }); }
  return { rys, wir, stoi: stoi_, glazy, zej, RUCHY };
})();
