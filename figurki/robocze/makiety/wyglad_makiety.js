/* MAKIETY WYGLĄDU: MAK.a … MAK.f = 0 to gra jak teraz, 1–3 to wersje. */
const MAK = { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0 };
const Mk = {
  // A: wybuch leży na ziemi, pod figurkami; trwa krócej, a jego światło pada na figurki
  wybuch(k, lista) {
    const z = k.z ??= random() < .5 ? -1 : 1, v = MAK.a, f0 = k.t / (k.d || .58), f = v > 1 ? min(1, f0 * 1.35) : f0; if (f >= 1) return; const n = f < .1 ? 1 : f < .42 ? 2 : f < .72 ? 3 : 4, i = I['ogw' + n], roz = v === 2 ? .74 : v === 3 ? .9 : 1, W = k.r * 2.5 * roz * (n === 1 ? 1.2 : n === 2 ? .82 + .5 * (f - .1) : 1), H = W * i.height / i.width, c = 225 / 330, al = (n === 4 ? (1 - f) / .28 : 1) * (v > 1 && n === 3 ? .72 : 1);
    blaskP(k.x, k.y, k.r * (v === 3 ? 1.7 : 1.35), '#ff9a3a', (1 - f) * (v === 3 ? .75 : .6)); const rys = y => { g.save(); g.globalAlpha = al * .94; g.translate(k.x, k.y); g.scale(z, 1); g.drawImage(y, -W / 2, -H * c, W, H); g.restore(); };
    if (v === 2 && !k.re) { lista.push([k.y - k.r * .2, () => rys(i)]); lista.push([k.y + k.r * .4, () => rys(przodW('ogw' + n, c))]); } else rys(i);
  },
  zar(f) { if (MAK.a !== 3 || !S.kregi) return 0; let m = 0; for (const k of S.kregi) { if (k.typ === 'uwaga' || k.typ === 'slad' || k.typ === 'lod' || k.re) continue; const q = min(1, k.t / (k.d || .58) * 1.35), o = hypot(f.x - k.x, (f.y - k.y) * 1.6) / (k.r * 1.7); m = max(m, (1 - o) * (1 - q)); } return max(0, min(1, m * 1.5)); },
  // B: światło tam, gdzie walka
  ziemia: ['#98a5bb', '#e2e2e2', '#7f8fa9', '#dcdce4', '#bdb7c0'], sciana: [[0, .42, .58, .76, .88], [0, .2, .45, .68, .84], [0, .5, .67, .82, .9]],
  mrok(k) { if (MAK.b < 2 || k.mur || k.wy) return; const m = Mk.ziemia[zestaw]; if (!m) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = m; g.fill(HEKS); g.globalCompositeOperation = 'source-over'; },
  swiatlo(w, h, tx, ty) { // zamiast winiety na środku ekranu: jaśniej przy magu, ciemniej dalej
    const m = Duo.ja || S.mag, x = m.x + tx, y = m.y - 30 + ty, sl = .8, q = g.createRadialGradient(x, y, 120, x, y, hypot(w, h) * .62), kol = zestaw === 0 ? '18,9,44' : '5,4,20'; q.addColorStop(0, `rgba(${kol},0)`); q.addColorStop(.45, `rgba(${kol},${.42 * sl})`); q.addColorStop(1, `rgba(${kol},${.93 * sl})`); g.fillStyle = q; g.fillRect(0, 0, w, h);
  },
  podMagiem() { if (MAK.b < 3) return; const m = Duo.ja || S.mag; if (!m || m.pada) return; g.save(); g.globalCompositeOperation = 'lighter'; blaskP(m.x, m.y, 150, '#ffd9a0', .2); g.restore(); },
  // C: monety złote jak ta w liczniku
  mon: {}, moneta(n) {
    if (Mk.mon[n]) return Mk.mon[n]; const i = I['moneta' + n], c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); const d = k.getImageData(0, 0, c.width, c.height), p = d.data, T = [[0, 34, 14, 4], [.22, 92, 44, 8], [.42, 196, 112, 18], [.62, 250, 184, 46], [.82, 255, 228, 128], [1, 255, 250, 214]];
    for (let j = 0; j < p.length; j += 4) if (p[j + 3]) { const l = min(1, max(0, ((p[j] * .3 + p[j + 1] * .59 + p[j + 2] * .11) / 255 - .1) * 1.5)); let a = 1; while (a < T.length - 1 && T[a][0] < l) a++; const [A, B] = [T[a - 1], T[a]], u = (l - A[0]) / (B[0] - A[0]); for (let e = 0; e < 3; e++) p[j + e] = A[e + 1] + (B[e + 1] - A[e + 1]) * u; } k.putImageData(d, 0, 0); return Mk.mon[n] = c;
  },
  rysMonete(q, lista) {
    const v = MAK.c, i = Mk.moneta(q.ile), W = v === 3 ? 36 : 29, H = W * 100 / 84; if (v > 1 && q.z < 4) blaskP(q.x, q.y - 2, W * .95, '#ffc34a', v === 3 ? .5 : .36);
    lista.push([q.y, () => { g.drawImage(i, q.x - W / 2, q.y - q.z - H * .84, W, H); if (v < 2) return; const u = (S.t * .55 + (q.x * .013 + q.y * .007)) % 1; if (u > .16) return; const e = sin(u / .16 * PI), R = 9 * e, x = q.x + W * .2, y = q.y - q.z - H * (.42 + .12 * q.ile); g.save(); g.globalCompositeOperation = 'lighter'; const bl = laz('blysk'); if (bl) g.drawImage(bl, x - R * 1.7, y - R * 1.7, R * 3.4, R * 3.4); g.restore(); }]);
  },
  // E: tacka z półki: ta sama rama i aksamit, tylko bez przegródek
  tac: null, tacka() { if (Mk.tac) return Mk.tac; const i = laz('sk_polka'); if (!i) return null; const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); const x = 62, w = 636, r = [[70, 120]]; for (const [y, h] of [[178, 60], [318, 60]]) k.drawImage(i, x, 100, w, 60, x, y, w, h); return Mk.tac = c; },
  // F: znaki stanów
  znaki(f, l, ob) {
    const v = MAK.f, bos = f.m.boss ? 1.5 : 1, H = FIG[f.k][1] * skala(f), n = l.length; if (v === 1) { const b = (f.m.boss ? 30 : 20), kr = b * .98; l.forEach((q, i) => ob(q, f.x + (i - (n - 1) / 2) * kr, f.y - f.z + FIG[f.k][2] * skala(f) * .34 + 2, b)); }
    else if (v === 2) { const b = 18 * bos; l.forEach((q, i) => ob(q, f.x + (i - (n - 1) / 2) * (b + 1), f.y - f.z - H - b * .55, b)); }
    else { const b = 25 * bos, u = (S.t / 1.1 + (f.odd || 0)) % n, i = floor(u), e = min(1, (u - i) * 9, (i + 1 - u) * 9), [q, al] = l[i]; ob([q, al * e], f.x, f.y - f.z - H - b * .6, b); } // jeden znak naraz, co chwilę następny
  }
};
