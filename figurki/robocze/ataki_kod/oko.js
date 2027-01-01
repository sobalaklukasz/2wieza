/* Trzy delikatniejsze wyglądy Oka cyklonu. window.OKO = 1, 2 albo 3 (0: dzisiejszy). Zasady i zasięg się nie zmieniają, tylko rysunek.
   Każdy wygląd ma wejście (pierwsze pół sekundy), ruch i zejście (ZEJ sekund). Wszystko leży na ziemi pod figurkami, tylko listki i krople mijają figurki z przodu i z tyłu.
   Obrazki: g/ok_wstegi (3 cienkie wstęgi z wir1 i wir2), g/ok_mgla (kłąb z e_dym), g/ok_krople (krople z Burzy), g/ok_strzepy (6 strzępków wyciętych z Oka), do tego pi3 i e_liscie. Robi je oko_obrazy.py. */
const Oko = (() => {
  const ZEJ = .65, SQ = .667, P2 = PI * 2, o1 = t => t < 0 ? 0 : t > 1 ? 1 : t, gl = t => (t = o1(t)) * t * (3 - 2 * t), wyh = t => 1 - (1 - o1(t)) ** 3, sz = (a, b = 0) => { const q = sin(a * 127.1 + b * 311.7) * 43758.5453; return q - floor(q); };
  const R0 = s => 118 * (1 + .45 * (s - 1)); // tu krążą wrogowie; z siłą krąg rośnie mniej niż dawny obrazek, za to ma więcej wstęg, kropel i strzępków
  function luk(n, nr, x, y, R, kat, al, sx = 1) { const i = laz(n); if (!i || al <= .004) return; g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(1, SQ); g.rotate(kat); const r = R * 128 / 108 * sx; g.drawImage(i, nr * 256, 0, 256, 256, -r, -r, 2 * r, 2 * r); g.restore(); }
  function prad(x0, y0, x1, y1, al, gr = .5, n = 3) { const i = laz('pi' + n); if (!i || al <= 0) return; const l = hypot(x1 - x0, y1 - y0); g.save(); g.globalAlpha = al; g.translate(x0, y0); g.rotate(atan2(y1 - y0, x1 - x0)); g.drawImage(i, 0, -i.height * gr / 2, l, i.height * gr); g.restore(); }
  /* O1 Cienkie wstęgi: wiatr widać po kilku jasnych smugach i paru listkach */
  function wstegi(x, y, s, t, z, lista, q) {
    const R = R0(s), ile = s > 1.25 ? 9 : s > 1.1 ? 8 : 6, zn = (1 - z) ** 1.3;
    for (let j = 0; j < ile; j++) {
      const od = j * .07, e = wyh((t - od) / .55); if (e <= 0) continue; const f = [1.02, .74, .9, .58, 1.1, .82, .68, .96, 1.06][j], v = 2.7 + (1 - f) * 2.4, zyc = 1.5 + .5 * sz(j, 4), u = (t / zyc + sz(j, 1)) % 1, oddech = .35 + .65 * sin(u * PI) ** .8;
      const r = R * f * (.25 + .75 * e) * (1 + .05 * sin(t * 2.1 + j * 2)) * (1 + .38 * z * z), k = j * P2 * .382 * 1.7 + v * t - 2.2 * (1 - e);
      luk('ok_wstegi', j % 3, x, y - 2, r, k, .62 * e * oddech * zn);
    }
    const i = laz('e_liscie'); if (i) for (let j = 0; j < (s > 1.1 ? 5 : 3); j++) { const e = wyh((t - .12 - j * .1) / .6); if (e <= 0) continue; const k = 1.3 + j * P2 / (s > 1.1 ? 5 : 3) + 2.9 * t, r = R * (.86 + .13 * sin(t * 1.7 + j * 2.4)) * (.2 + .8 * e) * (1 + .25 * z), X = x + cos(k) * r, Y = y + sin(k) * r * SQ, h = (10 + 9 * sin(t * 3.1 + j * 1.9)) * (1 - z * z), w = 21;
      g.globalAlpha = .3 * e * (1 - z); g.fillStyle = '#02030e'; g.beginPath(); g.ellipse(X, Y + 1, 5, 2.6, 0, 0, 7); g.fill(); g.globalAlpha = 1; lista.push([Y, () => { g.save(); g.globalAlpha = .92 * e * (1 - z ** 3); g.translate(X, Y - h - 3); g.rotate(t * (j % 2 ? 4 : -3.4) + j); g.scale(1, .45 + .55 * abs(cos(t * 3.6 + j))); g.drawImage(i, j % 4 * 144, 0, 144, 100, -w / 2, -w * .35, w, w * .7); g.restore(); }]); }
  }
  /* O2 Deszczowy krąg: niska mgła i drobny deszcz tylko na obwodzie, w środku pusto i spokojnie */
  function deszcz(x, y, s, t, z, lista, q) {
    const R = R0(s), i = laz('ok_mgla'), d = laz('ok_krople'), p = laz('e_plusk'), n = s > 1.25 ? 11 : 9, e = wyh(t / .6);
    { const c = g.createRadialGradient(0, 0, R * .62, 0, 0, R * 1.24); c.addColorStop(0, '#0d233800'); c.addColorStop(.5, '#0b2033'); c.addColorStop(1, '#0d233800'); g.save(); g.translate(x, y); g.scale(1, SQ); g.globalAlpha = .2 * e * (1 - z); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R * 1.24, 0, 7); g.fill(); g.restore(); } // mokra ziemia pod kręgiem
    if (i) for (let j = 0; j < n; j++) { const k = j / n * P2 + 1.15 * t + .25 * sz(j, 2), r = R * (.3 + .7 * e) * (1 + .07 * sin(t * 1.3 + j * 1.7)) * (1 + .3 * z), X = x + cos(k) * r, Y = y + sin(k) * r * SQ, w = (94 + 26 * sz(j, 3)) * (.45 + .55 * e) * (1 + .08 * sin(t * 2.2 + j * 2)) * (1 + .5 * z), h = w * i.height / i.width * .6; g.save(); g.globalAlpha = (.4 + .12 * sin(t * 1.9 + j * 2.6)) * e * (1 - z) ** 1.2; g.translate(X, Y + 3); if (j % 2) g.scale(-1, 1); g.drawImage(i, -w / 2, -h * .62, w, h); g.restore(); }
    const ile = s > 1.25 ? 34 : s > 1.1 ? 28 : 22; if (d) for (let j = 0; j < ile; j++) { const T = .62 + .22 * sz(j, 5), tt = t - .25 - sz(j, 6) * T; if (tt < 0) continue; const nr = floor(tt / T), u = tt / T - nr; if (z && u < .62 && z > .25) continue; /* na końcu deszcz ustaje pierwszy, a mgła rozchodzi się po nim */ const k = sz(j, nr + 7) * P2 + .6 * t, r = R * (.84 + .32 * sz(j, nr + 9)), X = x + cos(k) * r, Y = y + sin(k) * r * SQ;
      if (u < .62) { const f = u / .62, h = 74 * (1 - f); lista.push([Y, () => { g.globalAlpha = .95 * min(1, f * 5) * (1 - z); g.drawImage(d, j % 4 * 32, 0, 32, 48, X - 7 + h * .3, Y - h - 19, 14, 21); g.globalAlpha = 1; }]); }
      else if (p) { const f = (u - .62) / .38, w = 13 + 15 * f, H = w * p.height / p.width * sin(min(1, f * 1.2) * PI) * 1.1; if (H > .5) { g.globalAlpha = .85 * (1 - f) * (1 - z); g.drawImage(p, X - w / 2, Y - H, w, H); g.globalAlpha = 1; } } }
  }
  /* O3 Strzępki chmur: małe kawałki dzisiejszej chmury pojawiają się, obiegają maga i topnieją; czasem między dwoma przeskoczy cienka błyskawica */
  function strzepy(x, y, s, t, z, lista, q) {
    const R = R0(s), ile = s > 1.25 ? 10 : s > 1.1 ? 9 : 7, zn = (1 - z) ** 1.2, W2 = [];
    for (let j = 0; j < ile; j++) { const T = 1.25 + .35 * sz(j, 1), tt = t - j * .09; if (tt < 0) continue; const nr = floor(tt / T), u = tt / T - nr, al = gl(u / .28) * gl((1 - u) / .42), nb = (j + nr * 2) % 6, b = [-.4, .95, 2.3, 3.6, 4.9, 1.9][nb], k = j / ile * P2 + sz(j, nr) * .5 + 2.3 * t, r = R * ([1.18, 1.18, 1.14, 1.2, 1.16, 1.5][nb] + .1 * sz(nr, j) - .16 * u) * (1 + .3 * z), m = .82 + .3 * u; // k: gdzie jest środek strzępka
      luk('ok_strzepy', nb, x, y, r * .84, k - b, .64 * al * zn, 1); W2.push([k, al]); }
    const cykl = 1.1, n = floor((t - .55) / cykl), f = (t - .55) / cykl - n; if (n >= 0 && f < .3 && !z && W2.length > 3) { const a = W2[(n * 3 + 1) % W2.length][0], b = a + .95, r = R * .98, mig = f < .06 || f > .1 && f < .17 ? 1 : .55; prad(x + cos(a) * r, y + sin(a) * r * SQ - 6, x + cos(b) * r, y + sin(b) * r * SQ - 6, .85 * mig * (1 - f / .3) ** .6, .55); blaskP(x + cos(a + .47) * r, y + sin(a + .47) * r * SQ, 40, '#bfe2ff', .28 * (1 - f / .3)); }
  }
  const W_ = [null, wstegi, deszcz, strzepy];
  const rys = (o, x, y, s, q, Z, lista) => { const t = q.t + (q.zej || 0); W_[o]?.(x, y, s, t, Z, lista, q); g.globalAlpha = 1; };
  // trafienie: dawniej żółta błyskawica od środka przez całą arenę; teraz drobna iskra przy samym wrogu
  function iskra(o, c, w) { const k = atan2(w.y - c.y, w.x - c.x), a = { x: w.x - cos(k) * 34, y: w.y - sin(k) * 34 * SQ }; S.smugi.push({ typ: 'iskra', re: 1, x0: a.x, y0: a.y, z0: 12, x: w.x, y: w.y, z: 20, t: 0, d: .2 }); }
  return { rys, iskra, ZEJ };
})();
