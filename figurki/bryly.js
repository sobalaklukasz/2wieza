'use strict';
/* Kości komisji: prawdziwe bryły na jednym płótnie nad ekranem rzutu. Mistrz grzechocze kubkiem, kości z niego wypadają, odbijają się, przetaczają przez krawędzie i kładą się na swoich miejscach.
   Miejscami są niewidoczne przyciski .kosc z egzamin.js: stamtąd bierze się położenie, wielkość i dotyk. Co wypadło, wiadomo przed rzutem (komisja.js), a kość toczy się tak, żeby wylądować na tej ściance.
   Sześcian ma sześć ścianek, łatwa klątwa jest dwunastościanem, a najgorsza czworościanem. Ładuje się przed egzamin.js. */
const Bryly = (() => {
  const { sin, cos, atan2, floor, abs, min, max, exp, PI } = Math; // gra.js, który je nazywa, ładuje się później
  const NACH = .5, CA = Math.cos(NACH), SA = Math.sin(NACH), OBR = { 6: -.26, 12: -.12, 4: -.07 } /* jak kość jest skręcona, gdy leży */, P2 = Math.PI / 2; // patrzymy z góry i trochę z przodu, żeby wierzch był czytelny
  const il = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], wek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], raz = (a, x) => a.map(q => q * x), dod = (a, b) => a.map((q, i) => q + b[i]), jed = a => raz(a, 1 / Math.hypot(...a));
  const razy = (A, B) => [0, 1, 2].map(i => [0, 1, 2].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j])), Rz = a => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]];
  const przewrot = (a, k) => { const D = [cos(a), sin(a), 0], C = cos(k) - 1, s = sin(k), Z = [0, 0, 1]; return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + D[i] * D[j] * C + D[i] * Z[j] * s - Z[i] * D[j] * s + Z[i] * Z[j] * C)); }; // toczenie o k w stronę kąta a
  const los = (a, b) => a + Math.random() * (b - a), o1 = u => max(0, min(1, u)), wsp = u => u * u * (3 - 2 * u);

  /* ---------- bryły: wierzchołki i ścianki (n: na zewnątrz, u: w prawo, v: w dół obrazka) ---------- */
  function bryla(W, N, os) {
    const s = N.map((n, i) => { n = jed(n); const d = max(...W.map(w => il(w, n))), c = raz(n, d), l = W.filter(w => il(w, n) > d - 1e-4).map(w => dod(w, raz(c, -1))), v = os ? os[i] : raz(jed(l[0]), -1), u = wek(v, n); return { n, u, v, c, p: l.map(w => [il(w, u), il(w, v)]).sort((a, b) => atan2(a[1], a[0]) - atan2(b[1], b[0])) }; });
    return { W, s, r: il(s[0].c, s[0].n) };
  }
  const F = (1 + Math.sqrt(5)) / 2, zn = [-1, 1], S3 = zn.flatMap(a => zn.flatMap(b => zn.map(c => [a, b, c])));
  const N6 = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], V6 = [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]; // naprzeciw siebie leżą ścianki 0 i 1, 2 i 3, 4 i 5
  const W12 = [...S3, ...zn.flatMap(a => zn.flatMap(b => [[0, a / F, b * F], [a / F, b * F, 0], [a * F, 0, b / F]]))], N12 = zn.flatMap(a => zn.flatMap(b => [[0, a * F, b], [a * F, b, 0], [a, 0, b * F]]));
  const BR = { 6: bryla(S3.map(w => raz(w, .5)), N6, V6), 12: bryla(W12.map(w => raz(w, .72 / Math.sqrt(3))), N12), 4: bryla([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(w => raz(w, .84 / Math.sqrt(3))), [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]]) };
  const JAK = { 6: [0, 1, 0, 0, 0, 1], 12: [0, 1, 0, 0, 0, 1], 4: [0, 1 / 3, -Math.sqrt(8) / 3, 0, Math.sqrt(8) / 3, 1 / 3] }; // gdzie na końcu patrzą v i n wylosowanej ścianki: do góry, a w czworościanie do gracza
  const TOR = { 6: Math.PI, 12: P2 + .4 * Math.PI, 4: Math.PI * 5 / 6 }; // w lewo, zawsze przez krawędź dolnej ścianki
  const lezaca = (b, g, yaw) => { const q = BR[b].s[g], J = JAK[b], v = J.slice(0, 3), n = J.slice(3), u = wek(v, n); return razy(Rz(yaw), [0, 1, 2].map(i => [0, 1, 2].map(j => u[i] * q.u[j] + v[i] * q.v[j] + n[i] * q.n[j]))); };
  const wys = (b, R) => -min(...BR[b].W.map(w => il(R[2], w))); // jak wysoko nad stołem jest środek, gdy bryła dotyka go najniższym rogiem

  /* ---------- obrazki ścianek ---------- */
  const TX = {}, KRAW = { kr: ['#8a7148', '#5e4b2e'], r: ['#9a6c24', '#5f3f12'], b: ['#6a2399', '#3a0f58'], w: ['#a58a5c', '#6f5736'], zl: ['#b9801c', '#74480c'], 12: ['#1c7a3c', '#0b3a1b'], 4: ['#6a2399', '#3a0f58'] }, sciezka = (k, p, x = 1) => { k.beginPath(); p.forEach(([a, b], i) => i ? k.lineTo(a * x, b * x) : k.moveTo(a * x, b * x)); k.closePath(); };
  function tex(typ, n) { // jedna ścianka 150×150; null, dopóki obrazek się nie wczyta
    const kl = typ + n; if (TX[kl]) return TX[kl]; const zl = n[0] === '+', po = typ === 'b' || typ === 'w', i = laz(po ? 'eg_puste' : { kr: 'eg_krainy', r: 'eg_rodzaje', 12: 'ek_k12', 4: 'ek_k4' }[typ]), f = po ? laz(IMG[goly(n)] || goly(n)) : null; if (!i || po && !f) return null;
    const e = document.createElement('canvas'); e.width = e.height = 150; const k = e.getContext('2d'); k.imageSmoothingQuality = 'high'; if (typ > 6) { k.beginPath(); for (let q = 0; q < 5; q++) k.lineTo(76.3 + 55 * sin(q * .4 * PI), 74.6 - 55 * cos(q * .4 * PI)); k.closePath(); k.clip(); }
    k.drawImage(i, (typ === 'b' ? 2 : typ === 'w' ? +zl : n) * 150, 0, 150, 150, 0, 0, 150, 150); if (f) { const m = 120 / max(f.width, f.height); k.shadowColor = '#000a'; k.shadowBlur = 5; k.shadowOffsetY = 3; k.drawImage(f, 75 - f.width * m / 2, 75 - f.height * m / 2, f.width * m, f.height * m); } return TX[kl] = e;
  }
  const UKL = { 6: [75, 75, 142, 142], 12: [76.3, 74.6, 0, 0], 4: [75, 94, 0, 0] }; for (const [b, r] of [[12, 55], [4, 88]]) { const p = BR[b].s[0].p, R = Math.hypot(...p[0]); UKL[b][2] = b === 4 ? 72 / (R * Math.sqrt(.75)) : r / R; UKL[b][3] = r / R; } // środek ścianki na obrazku i ile pikseli ma jednostka

  /* ---------- stan ---------- */
  let k = null, c = null, e = null, kosci = [], op = null, faza = '', T = 0, ost = 0, chodzi = 0, u_ = 1, dp_ = 1, kub = null, pyly = [], cien = null, blask = null, tk = 0, ktory = 0;
  const plama = (r, l) => { const q = document.createElement('canvas'); q.width = q.height = 96; const g = q.getContext('2d'), w = g.createRadialGradient(48, 48, r, 48, 48, 48); l.forEach(([a, b]) => w.addColorStop(a, b)); g.fillStyle = w; g.fillRect(0, 0, 96, 96); return q; };
  const gdzie = b => { let x = b.offsetWidth / 2, y = b.offsetHeight / 2, q = b; while (q && q !== e) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent; } return [x / u_, y / u_]; };
  function rozmiar() { u_ = e.clientWidth / 440; const dp = dp_ = min(3, devicePixelRatio || 1) * u_; if (c.width !== Math.round(440 * dp)) { c.width = Math.round(440 * dp); c.height = Math.round(786 * dp); } k = c.getContext('2d'); k.setTransform(dp, 0, 0, dp, 0, 0); k.imageSmoothingQuality = 'high'; const i = e.querySelector('.kom>img'), [x, y] = gdzie(i), w = i.offsetWidth / u_, h = i.offsetHeight / u_; kub = { ...kub, w, h, x: x - w / 2, y: y - h / 2, ux: x - w / 2 + w * .5, uy: y - h / 2 + h * .598 }; }

  /* ---------- tor kości, liczony od końca: ostatnie przetoczenie ledwo przechodzi przez krawędź, a wcześniejsze są coraz szybsze ---------- */
  function plan(o) {
    const b = o.b, yaw = OBR[b] + los(-.06, .06), E = o.Rk = lezaca(b, o.g, yaw), a = (o.wDol ? P2 : TOR[b]) + yaw, th = o.krotko ? los(.7, 1) : o.wDol ? los(1.75, 2.35) : los(1.9, 2.7), KR = .03, l = []; let d = 0, t = 0, dno = 9, szcz = 0, w0 = 11; o.stuki = [];
    const H = []; for (let q = 0; q <= th + KR; q += KR) H.push(wys(b, razy(przewrot(a, -q), E)));
    for (let i = 0; i < H.length; i++) { if (i && H[i] <= H[i - 1] && (i + 1 >= H.length || H[i + 1] > H[i])) { w0 *= 1.8; dno = 9; o.stuki.push(t); } if (dno === 9) { dno = H[i]; szcz = 0; for (let n = i; n < H.length && (n === i || H[n] > dno - .001); n++) { szcz = max(szcz, H[n]); if (n > i + 3 && H[n] < H[n - 1] && H[n] - dno < .012) break; } } const w = Math.sqrt(w0 + 330 * max(0, szcz - H[i])); l.push([i * KR, d, t, w]); d += H[i] * KR; t += KR / w; }
    const n = l[l.length - 1], v = min(13, n[3]), s = o.s, D = [cos(a), sin(a) * CA], G = [o.sx - D[0] * n[1] * s, o.sy - D[1] * n[1] * s], t2 = los(.2, .26), t1 = los(.36, .44), q = a + los(-.5, .5) * (o.wDol ? .7 : .4), dl = v * s * .42 * t2, B = [max(30, min(410, G[0] - cos(q) * dl)), G[1] - sin(q) * dl * CA];
    Object.assign(o, { l, a, D, G, B, t1, t2, tr: n[2], thG: n[0], v, h1: los(55, 95), h2: los(16, 28), sig: los(-1.8, 1.8), tau: los(.5, 1.1) * (Math.random() < .5 ? -1 : 1) });
  }
  function ruch(o) { // gdzie jest i jak leży lecąca kość w chwili o.t
    const t = o.t, { t1, t2, tr, s } = o; let x, y, th, zw = 0, h = 0, sk = 1;
    if (t < t1) { const u = t / t1; x = kub.ux + (o.B[0] - kub.ux) * u; y = kub.uy + 26 + (o.B[1] - kub.uy - 26) * u; h = 54 * (1 - u) + 4 * o.h1 * u * (1 - u); th = o.thG + o.v * t2 + o.v * 1.1 * (t1 - t); zw = 1 - .6 * u; sk = .42 + .58 * wsp(o1(u * 1.9)); }
    else if (t < t1 + t2) { const u = (t - t1) / t2; x = o.B[0] + (o.G[0] - o.B[0]) * u; y = o.B[1] + (o.G[1] - o.B[1]) * u; h = 4 * o.h2 * u * (1 - u); th = o.thG + o.v * t2 * (1 - u); zw = .4 * (1 - u); }
    else if (t < t1 + t2 + tr) { const z = t1 + t2 + tr - t; let i = 1; while (i < o.l.length - 1 && o.l[i][2] < z) i++; const A = o.l[i - 1], B = o.l[i], q = o1((z - A[2]) / (B[2] - A[2] || 1)), d = (A[1] + (B[1] - A[1]) * q) * s; th = A[0] + (B[0] - A[0]) * q; x = o.sx - o.D[0] * d; y = o.sy - o.D[1] * d; }
    else { const q = t - t1 - t2 - tr; x = o.sx; y = o.sy; th = q < .13 ? .075 * sin(PI * q / .13) : q < .21 ? .025 * sin(PI * (q - .13) / .08) : 0; if (q >= .21) o.st = 'lezy'; }
    let R = razy(przewrot(o.a, -th), o.Rk); if (zw) R = razy(Rz(o.sig * zw * zw), razy(przewrot(o.a + P2, o.tau * zw * sin(t * 12)), R)); Object.assign(o, { x, y, R, sk, H: (wys(o.b, R) - BR[o.b].r) * s * (o.b === 4 ? 1 : 1) + h });
    const e_ = o.kr || 0, kr = t < t1 ? 0 : t < t1 + t2 ? 1 : t < t1 + t2 + tr ? 2 : 3; if (kr > e_) { o.kr = kr; dzw('stuk', [0, 1, .8, 1.15][kr]); pyl(x, y + s * .35, kr === 1 ? 6 : 4); if (kr === 3) op.padla(o.k); } else if (kr === 2) { const z = t1 + t2 + tr - t; while (o.stuki.length && o.stuki[o.stuki.length - 1] > z) { if (o.stuki.pop() < tr - .02) { dzw('stuk', .65); pyl(x, y + s * .35, 2); } } }
  }
  const pyl = (x, y, n) => { for (let i = 0; i < n; i++) { const a = los(0, 7), q = los(14, 52); pyly.push({ x: x + cos(a) * 14, y: y + sin(a) * 5, vx: cos(a) * q, vy: sin(a) * q * .5 - 8, t: 0, d: los(.25, .5), r: los(2.5, 6) }); } };

  /* ---------- rysowanie ---------- */
  function rys(o) {
    const B = BR[o.b], s = o.s * (o.sk || 1), z = s * (1 + max(0, o.H) / 460), X = o.x - o.ox, Y = o.y - o.oy - o.H * SA, R = o.R, ob = p => [il(R[0], p), il(R[1], p), il(R[2], p)], pt = p => [X + p[0] * z, Y + (p[1] * CA - p[2] * SA) * z], [kj, kc] = KRAW[o.typ === 'w' && o.f[o.g][0] === '+' ? 'zl' : o.typ], zao = o.b === 6 ? .05 : .025;
    const l = B.s.map((q, i) => { const n = ob(q.n); return { i, n, u: ob(q.u), v: ob(q.v), c: ob(q.c), p: q.p, w: n[1] * SA + n[2] * CA }; }).filter(q => q.w > .012).sort((a, b) => a.w - b.w); k.save(); k.lineJoin = 'round';
    for (const q of l) { const P = q.p.map(([a, b]) => pt([0, 1, 2].map(n => (q.c[n] + q.u[n] * a + q.v[n] * b) * (1 - zao)))); sciezka(k, P); k.fillStyle = k.strokeStyle = q.w > .6 ? kj : kc; k.lineWidth = zao * 1.7 * z; k.fill(); k.stroke(); }
    for (const q of l) {
      const [cx, cy, mx, my] = UKL[o.b], O = pt(q.c), a = q.u[0] * z / mx, b = (q.u[1] * CA - q.u[2] * SA) * z / mx, d = q.v[0] * z / my, f = (q.v[1] * CA - q.v[2] * SA) * z / my, im_ = tex(o.typ, o.f[q.i]), sw = -.4 * q.n[0] - .34 * q.n[1] + .85 * q.n[2], ci = max(0, min(.72, (.78 - sw) * .5 + (q.i === o.g ? 0 : o.sp * (o.b === 12 ? .34 : .1)))), bl = max(0, sw - .9) * 1.5; k.save(); k.transform(a, b, d, f, O[0], O[1]);
      if (im_) k.drawImage(im_, -cx, -cy); k.beginPath(); if (o.b === 6) { if (k.roundRect) k.roundRect(-71, -71, 142, 142, 17); else k.rect(-71, -71, 142, 142); } else { q.p.forEach(([a_, b_], i) => i ? k.lineTo(a_ * mx, b_ * my) : k.moveTo(a_ * mx, b_ * my)); k.closePath(); } if (ci > .02) { k.fillStyle = `rgba(14,6,20,${ci})`; k.fill(); } if (bl > .01) { k.fillStyle = `rgba(255,244,206,${bl})`; k.fill(); } if (o.b !== 6) { k.restore(); k.save(); const P = q.p.map(([a_, b_]) => pt([0, 1, 2].map(n => q.c[n] + q.u[n] * a_ * .985 + q.v[n] * b_ * .985))); sciezka(k, P); k.strokeStyle = o.b === 12 ? '#9fe0a870' : '#d79bff80'; k.lineWidth = .9; k.stroke(); } k.restore();
    } k.restore();
  }
  function rysCien_(o) { const s = o.s * (o.sk || 1), H = max(0, o.H), w = s * (1.75 + H / 90), h = w * .62, y = o.y - o.oy + BR[o.b].r * s * SA; k.save(); k.globalAlpha = max(.15, .95 - H / 150) * o1((o.sk || 1) * 2 - .9); k.drawImage(cien, o.x - o.ox - w / 2 + 3 + H * .12, y - h / 2 + 2 + H * .06, w, h); if (o.wz > .02) { const r = s * 1.25; k.globalAlpha = o.wz * (.8 + .12 * sin(T * 5)); k.globalCompositeOperation = 'lighter'; k.drawImage(blask, o.x - r, o.y - r * .92, 2 * r, 2 * r); } if (o.bl > 0) { const r = s * (1.1 + .5 * (1 - o.bl)); k.globalAlpha = o.bl; k.globalCompositeOperation = 'lighter'; k.drawImage(blask, o.x - r, o.y - r, 2 * r, 2 * r); } k.restore(); }
  function rysKubek() { // ręka z kubkiem to kawałek obrazka komisji: środek się trzęsie, a im dalej od niego, tym słabiej, więc nie widać żadnego brzegu
    const A = kub.a || 0, i = e.querySelector('.kom>img'); if (A < .02 || !i.complete || !i.naturalWidth) return; const m = i.naturalWidth / kub.w, X = .473 * i.naturalWidth, Y = .53 * i.naturalHeight, R = 128, KW = 8, dx = kub.dx * m, dy = kub.dy * m, q = dp_ / m, w = (x, y) => wsp(o1((R - Math.hypot(x, y)) / 66)); k.save();
    for (let y = -R; y < R; y += KW) for (let x = -R; x < R; x += KW) { const f = w(x, y), a = (w(x + KW, y) - f) / KW, b = (w(x, y + KW) - f) / KW; if (!f && !a && !b) continue; k.setTransform(q * (1 + dx * a), q * dy * a, q * dx * b, q * (1 + dy * b), dp_ * kub.x + q * (X + x + dx * f), dp_ * kub.y + q * (Y + y + dy * f)); k.drawImage(i, X + x, Y + y, KW + 1, KW + 1, 0, 0, KW + 1, KW + 1); } k.restore(); // każda kratka jest pochylona tak, żeby stykała się z sąsiednimi
  }
  function maluj() {
    k.clearRect(0, -20, 440, 830); rysKubek(); const l = kosci.filter(o => o.st !== 'kubek').sort((a, b) => (a.H > 12) - (b.H > 12) || a.y - b.y); for (const o of l) rysCien_(o); for (const o of l) rys(o);
    for (const q of pyly) { const u = q.t / q.d; k.globalAlpha = .34 * (1 - u); k.fillStyle = '#a99bc4'; k.beginPath(); k.arc(q.x, q.y, q.r * (.6 + u), 0, 7); k.fill(); } k.globalAlpha = 1;
  }

  /* ---------- przebieg: zbiera (wybrane kości wracają do kubka), grzechocze, rzuca, leży ---------- */
  const lezy = o => { o.st = 'lezy'; o.R = o.Rk; o.x = o.sx; o.y = o.sy; o.H = 0; o.sk = 1; }, wKubku = () => kosci.filter(o => o.leci);
  function krok(dt) {
    T += dt; tk += dt; let rusza = 0; const l = wKubku();
    if (faza === 'zbiera') { rusza = 1; l.forEach((o, i) => { const u = o1((tk - i * .06) / .36); if (u <= 0) return; if (o.st !== 'kubek' && u >= 1) { o.st = 'kubek'; dzw('stuk', .7); return; } if (o.st === 'kubek') return; o.st = 'wraca'; const q = wsp(u); o.x = o.x0 + (kub.ux - o.x0) * q; o.y = o.y0 + (kub.uy + 18 - o.y0) * q; o.H = o.H0 * (1 - u) + 110 * sin(PI * u) + 38 * u; o.sk = 1 - .58 * u * u; o.wz = o.wz0 * max(0, 1 - u * 3); o.R = razy(przewrot(o.os, u * 5), o.R0); }); if (l.every(o => o.st === 'kubek')) { faza = 'grzechocze'; tk = 0; l.forEach(o => Object.assign(o, o.n_)); } }
    else if (faza === 'grzechocze') { rusza = 1; const D = .62, f = tk * 30; kub.a = o1(tk / .1); kub.dx = 5.5 * sin(f) * kub.a; kub.dy = (-2 + 2.2 * cos(f * 2)) * kub.a; const n = floor(f / PI); if (n > (kub.n || 0)) { kub.n = n; dzw('stuk', .45 + .2 * (n % 2)); } if (tk >= D && !op.brak) { /* dopóki obrazki się wczytują, mistrz dalej grzechocze */ faza = 'rzuca'; tk = 0; kub.n = 0; l.forEach(o => { [o.sx, o.sy] = gdzie(o.el); plan(o); }); /* w tym czasie mógł się wczytać obrazek komisji albo czcionka */ dzw('stuk', 1.4); } }
    else if (faza === 'rzuca') { rusza = 1; const u = o1(tk / .16), w = o1((tk - .16 - l.length * .08) / .3); kub.a = 1 - w; kub.dx = 7 * wsp(u) * (1 - wsp(w)); kub.dy = 5 * wsp(u) * (1 - wsp(w)); l.forEach((o, i) => { const t = tk - .05 - i * .095; if (t < 0 || o.st === 'lezy') return; o.st = 'leci'; o.t = t; ruch(o); if (o.st === 'lezy') lezy(o); }); if (w >= 1 && l.every(o => o.st === 'lezy')) { faza = ''; kub.a = 0; l.forEach(o => { o.leci = 0; }); op.koniec(); } }
    for (const o of kosci) {
      if (o.su !== undefined) { rusza = 1; o.su += dt; const u = wsp(o1(o.su / .38)); o.x = o.x0 + (o.sx - o.x0) * u; o.y = o.y0 + (o.sy - o.y0) * u; if (o.su >= .38) { delete o.su; lezy(o); } }
      const sp = o.st === 'lezy' ? 1 : 0; if (o.sp !== sp) { rusza = 1; o.sp += max(-dt * 6, min(dt * 5, sp - o.sp)); } /* gdy kość legnie, boki trochę ciemnieją i wyraźnie widać, co wypadło */ if (o.st === 'lezy' && o.su === undefined) { const cel = o.wyb ? 1 : 0; o.wz += (cel - o.wz) * (1 - exp(-dt * 13)); if (abs(cel - o.wz) < .01) o.wz = cel; if (o.wz > 0) { rusza = 1; o.H = o.wz * (17 + 2.5 * sin(T * 3.2 + o.i)); o.R = razy(Rz(.09 * o.wz * sin(T * 2.1 + o.i * 2)), razy(przewrot(P2, -.12 * o.wz), o.Rk)); } else if (o.H) lezy(o); } if (o.bl > 0) { rusza = 1; o.bl = max(0, o.bl - dt * 1.7); } }
    for (const q of pyly) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; } pyly = pyly.filter(q => q.t < q.d); return rusza || pyly.length;
  }
  function petla(nr, t) { // kręci się tylko wtedy, gdy coś się rusza albo wczytuje
    if (nr !== ktory || !c.isConnected) { if (nr === ktory) chodzi = 0; return; } const dt = min(.04, (t - ost) / 1000 || 0); ost = t; rozmiar(); op.brak = kosci.reduce((s, o) => s + o.f.filter(n => !tex(o.typ, n)).length, 0) && (op.czeka += dt) < 5; let dalej = op.brak; if (krok(dt)) dalej = 1; if (op.brak && !faza) k.clearRect(0, 0, 440, 786); else maluj(); if (dalej) requestAnimationFrame(q => petla(nr, q)); else chodzi = 0;
  }
  const rusz = () => { if (chodzi) return; chodzi = 1; ost = performance.now(); const nr = ++ktory; requestAnimationFrame(q => petla(nr, q)); };

  /* l: [{ el, k, typ, b, f (co jest na ściankach), g (która wypadła), wDol, krotko, leci }], o: { padla(k), koniec() }; poprzednie kości zostają, więc przy przerzucie widać, które wracają do kubka, a które się przesuwają */
  function pokaz(ek, l, o) {
    const byly = o.byly || new Map(); e = ek; if (!c) { c = document.createElement('canvas'); c.className = 'bryly'; } else if (!o.byly) c.width = 0; e.append(c); /* jedno płótno na zawsze: Safari długo trzyma w pamięci porzucone */ cien ||= plama(12, [[0, '#010208f0'], [.5, '#010208a0'], [1, '#01020800']]); blask ||= plama(4, [[0, '#ffe6a0d0'], [.45, '#ffb84a70'], [1, '#ff9a2000']]); kub = null; rozmiar(); op = { ...o, czeka: 0 }; pyly = []; tk = 0; const rz = l.some(q => q.leci);
    kosci = l.map((q, i) => { const [sx, sy] = gdzie(q.el), s = q.el.offsetWidth / u_ * (q.wDol ? .8 : q.b === 6 ? .76 : q.b === 4 ? .86 : .88), p = byly.get(q.k), n = { ...q, i, s, sx, sy, sk: 1, H: 0, wz: 0, wyb: 0, bl: 0, sp: q.leci && !p ? 0 : 1, ox: 0, oy: 0 }; const Rk = n.Rk = lezaca(q.b, q.g, OBR[q.b] + .05 * sin(i * 2.3 + sx)); const Y = BR[q.b].W.map(w => (il(Rk[1], w) * CA - il(Rk[2], w) * SA) * s); n.oy = (max(...Y) + min(...Y)) / 2;
      if (q.leci && p) { Object.assign(n, { f: p.f, g: p.g, R0: p.R, x0: p.x, y0: p.y, H0: p.H, R: p.R, x: p.x, y: p.y, H: p.H, wz: p.wz, wz0: p.wz, os: los(0, 7), st: 'wraca', n_: { f: q.f, g: q.g, kr: 0, wz: 0 } }); n.s = p.s; n.n_.s = s; }
      else if (q.leci) { n.st = 'kubek'; n.R = Rk; n.x = sx; n.y = sy; } else { lezy(n); if (p && Math.hypot(p.x - sx, p.y - sy) > 2) Object.assign(n, { x0: p.x, y0: p.y, x: p.x, y: p.y, su: 0 }); if (p) n.Rk = n.R = p.Rk; } return n; });
    faza = !rz ? '' : kosci.some(q => q.st === 'wraca') ? 'zbiera' : 'grzechocze'; chodzi = 0; rusz();
  }
  function zwin() { ktory++; chodzi = 0; if (c) c.width = 0; for (const n in TX) delete TX[n]; } // ekran zamknięty: oddaje pamięć
  return { pokaz, zwin, stan: () => new Map(kosci.map(o => [o.k, o])), wez(kl, jest) { const o = kosci.find(q => q.k === kl); if (o) { o.wyb = jest; rusz(); } }, blysk(l) { for (const o of kosci) if (l.includes(o.k)) o.bl = 1; rusz(); }, _: { get kosci() { return kosci; }, get faza() { return faza; }, get chodzi() { return chodzi; }, BR, lezaca, wys, przewrot, razy } };
})();
