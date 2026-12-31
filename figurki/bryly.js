'use strict';
/* Kości komisji: prawdziwe bryły na jednym płótnie nad ekranem rzutu. Na środku ekranu otwiera się wir światła, kości w nim krążą, zbiegają się w jeden punkt, wystrzeliwują z niego po kolei, odbijają się, przetaczają przez krawędzie i kładą się na swoich miejscach.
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
  const cieple = new Set(); let wolnych = 1e9; // obrazki już raz rozpakowane; ile ścianek można jeszcze pomalować w tej klatce (nowy obrazek liczy się za sześć)
  function tex(typ, n) { // jedna ścianka 150×150; null, dopóki obrazek się nie wczyta
    const kl = typ + n; if (TX[kl]) return TX[kl]; const zl = n[0] === '+', po = typ === 'b' || typ === 'w', i = laz(po ? 'eg_puste' : { kr: 'eg_krainy12', r: 'eg_rodzaje', 12: 'ek_k12', 4: 'ek_k4' }[typ]), f = po ? laz(Kom.obr(goly(n))) : null; if (!i || po && !f || wolnych <= 0) return null; /* pliki zamawia zawsze, nawet gdy w tej klatce już nie maluje */ for (const q of [i, f]) if (q && !cieple.has(q)) { cieple.add(q); wolnych -= 5; } wolnych--;
    const e = document.createElement('canvas'); e.width = e.height = 150; const k = e.getContext('2d'); k.imageSmoothingQuality = 'high'; if (typ > 6) { k.beginPath(); for (let q = 0; q < 5; q++) k.lineTo(76.3 + 55 * sin(q * .4 * PI), 74.6 - 55 * cos(q * .4 * PI)); k.closePath(); k.clip(); }
    k.drawImage(i, (typ === 'b' ? 2 : typ === 'w' ? +zl : n) * 150, 0, 150, 150, 0, 0, 150, 150); if (f) { const m = 120 / max(f.width, f.height); k.shadowColor = '#000a'; k.shadowBlur = 5; k.shadowOffsetY = 3; k.drawImage(f, 75 - f.width * m / 2, 75 - f.height * m / 2, f.width * m, f.height * m); } return TX[kl] = e;
  }
  const UKL = { 6: [75, 75, 142, 142], 12: [76.3, 74.6, 0, 0], 4: [75, 94, 0, 0] }; for (const [b, r] of [[12, 55], [4, 88]]) { const p = BR[b].s[0].p, R = Math.hypot(...p[0]); UKL[b][2] = b === 4 ? 72 / (R * Math.sqrt(.75)) : r / R; UKL[b][3] = r / R; } // środek ścianki na obrazku i ile pikseli ma jednostka

  /* ---------- stan ---------- */
  let k = null, c = null, e = null, kosci = [], op = null, faza = '', T = 0, ost = 0, chodzi = 0, u_ = 1, dp_ = 1, sr = {}, pyly = [], cien = null, blask = null, mrok = null, fiolet = null, tk = 0, ktory = 0;
  const plama = (r, l) => { const q = document.createElement('canvas'); q.width = q.height = 96; const g = q.getContext('2d'), w = g.createRadialGradient(48, 48, r, 48, 48, 48); l.forEach(([a, b]) => w.addColorStop(a, b)); g.fillStyle = w; g.fillRect(0, 0, 96, 96); return q; };
  const gdzie = b => { let x = b.offsetWidth / 2, y = b.offsetHeight / 2, q = b; while (q && q !== e) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent; } return [x / u_, y / u_]; };
  function rozmiar() { u_ = e.clientWidth / 440; const dp = dp_ = min(3, devicePixelRatio || 1) * u_; if (c.width !== Math.round(440 * dp)) { c.width = Math.round(440 * dp); c.height = Math.round(786 * dp); } k = c.getContext('2d'); k.setTransform(dp, 0, 0, dp, 0, 0); k.imageSmoothingQuality = 'high'; sr.x = 220; sr.y = e.clientHeight / u_ * .54; }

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
    if (t < t1) { const u = t / t1; x = sr.x + (o.B[0] - sr.x) * u; y = sr.y + (o.B[1] - sr.y) * u; h = 20 * (1 - u) + 4 * o.h1 * u * (1 - u); th = o.thG + o.v * t2 + o.v * 1.1 * (t1 - t); zw = 1 - .6 * u; sk = .3 + .7 * wsp(o1(u * 1.9)); }
    else if (t < t1 + t2) { const u = (t - t1) / t2; x = o.B[0] + (o.G[0] - o.B[0]) * u; y = o.B[1] + (o.G[1] - o.B[1]) * u; h = 4 * o.h2 * u * (1 - u); th = o.thG + o.v * t2 * (1 - u); zw = .4 * (1 - u); }
    else if (t < t1 + t2 + tr) { const z = t1 + t2 + tr - t; let i = 1; while (i < o.l.length - 1 && o.l[i][2] < z) i++; const A = o.l[i - 1], B = o.l[i], q = o1((z - A[2]) / (B[2] - A[2] || 1)), d = (A[1] + (B[1] - A[1]) * q) * s; th = A[0] + (B[0] - A[0]) * q; x = o.sx - o.D[0] * d; y = o.sy - o.D[1] * d; }
    else { const q = t - t1 - t2 - tr; x = o.sx; y = o.sy; th = q < .13 ? .075 * sin(PI * q / .13) : q < .21 ? .025 * sin(PI * (q - .13) / .08) : 0; if (q >= .21) o.st = 'lezy'; }
    let R = razy(przewrot(o.a, -th), o.Rk); if (zw) R = razy(Rz(o.sig * zw * zw), razy(przewrot(o.a + P2, o.tau * zw * sin(t * 12)), R)); Object.assign(o, { x, y, R, sk, H: (wys(o.b, R) - BR[o.b].r) * s * (o.b === 4 ? 1 : 1) + h });
    const e_ = o.kr || 0, kr = t < t1 ? 0 : t < t1 + t2 ? 1 : t < t1 + t2 + tr ? 2 : 3; if (kr > e_) { o.kr = kr; dzw('kostka', [0, 1, .8, 1.15][kr]); pyl(x, y + s * .35, kr === 1 ? 6 : 4); if (kr === 3) op.padla(o.k); } else if (kr === 2) { const z = t1 + t2 + tr - t; while (o.stuki.length && o.stuki[o.stuki.length - 1] > z) { if (o.stuki.pop() < tr - .02) { dzw('kostka', .65); pyl(x, y + s * .35, 2); } } }
  }
  const pyl = (x, y, n) => { for (let i = 0; i < n; i++) { const a = los(0, 7), q = los(14, 52); pyly.push({ x: x + cos(a) * 14, y: y + sin(a) * 5, vx: cos(a) * q, vy: sin(a) * q * .5 - 8, t: 0, d: los(.25, .5), r: los(2.5, 6) }); } }, iskry = n => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + los(-.2, .2), q = los(110, 300); pyly.push({ x: sr.x + cos(a) * 12, y: sr.y + sin(a) * 9, vx: cos(a) * q, vy: sin(a) * q * SP, t: 0, d: los(.35, .7), r: los(1.4, 3.2), zl: 1 }); } };

  /* ---------- rysowanie ---------- */
  function rys(o) {
    const B = BR[o.b], s = o.s * (o.sk || 1), z = s * (1 + max(0, o.H) / 460), X = o.x - o.ox, Y = o.y - o.oy - o.H * SA, R = o.R, ob = p => [il(R[0], p), il(R[1], p), il(R[2], p)], pt = p => [X + p[0] * z, Y + (p[1] * CA - p[2] * SA) * z], [kj, kc] = KRAW[o.typ === 'w' && o.f[o.g][0] === '+' ? 'zl' : o.typ], zao = o.b === 6 ? .05 : .025;
    const l = B.s.map((q, i) => { const n = ob(q.n); return { i, n, u: ob(q.u), v: ob(q.v), c: ob(q.c), p: q.p, w: n[1] * SA + n[2] * CA }; }).filter(q => q.w > .012).sort((a, b) => a.w - b.w); k.save(); k.lineJoin = 'round';
    for (const q of l) { const P = q.p.map(([a, b]) => pt([0, 1, 2].map(n => (q.c[n] + q.u[n] * a + q.v[n] * b) * (1 - zao)))); sciezka(k, P); k.fillStyle = k.strokeStyle = q.w > .6 ? kj : kc; k.lineWidth = zao * 1.7 * z; k.fill(); k.stroke(); }
    for (const q of l) {
      const [cx, cy, mx, my] = UKL[o.b], O = pt(q.c), a = q.u[0] * z / mx, b = (q.u[1] * CA - q.u[2] * SA) * z / mx, d = q.v[0] * z / my, f = (q.v[1] * CA - q.v[2] * SA) * z / my, im_ = tex(o.typ, o.f[q.i]), sw = -.4 * q.n[0] - .34 * q.n[1] + .85 * q.n[2], ci = max(0, min(.72, (.78 - sw) * .5 + (q.i === o.g ? 0 : o.sp * (o.b === 12 ? .34 : .1)))), bl = max(0, sw - .9) * 1.5; k.save(); k.transform(a, b, d, f, O[0], O[1]);
      if (im_) k.drawImage(im_, -cx, -cy); else if (/[bw]/.test(o.typ) && cieple.has(I.eg_puste)) k.drawImage(I.eg_puste, (o.typ === 'b' ? 2 : +(o.f[q.i][0] === '+')) * 150, 0, 150, 150, -cx, -cy, 150, 150); /* zanim ścianka się pomaluje, widać samą ramkę, a nie gładki kolor */ k.beginPath(); if (o.b === 6) { if (k.roundRect) k.roundRect(-71, -71, 142, 142, 17); else k.rect(-71, -71, 142, 142); } else { q.p.forEach(([a_, b_], i) => i ? k.lineTo(a_ * mx, b_ * my) : k.moveTo(a_ * mx, b_ * my)); k.closePath(); } if (ci > .02) { k.fillStyle = `rgba(14,6,20,${ci})`; k.fill(); } if (bl > .01) { k.fillStyle = `rgba(255,244,206,${bl})`; k.fill(); } if (o.b !== 6) { k.restore(); k.save(); const P = q.p.map(([a_, b_]) => pt([0, 1, 2].map(n => q.c[n] + q.u[n] * a_ * .985 + q.v[n] * b_ * .985))); sciezka(k, P); k.strokeStyle = o.b === 12 ? '#9fe0a870' : '#d79bff80'; k.lineWidth = .9; k.stroke(); } k.restore();
    } k.restore();
  }
  function rysCien_(o) { const s = o.s * (o.sk || 1), H = max(0, o.H), w = s * (1.75 + H / 90), h = w * .62, y = o.y - o.oy + BR[o.b].r * s * SA; k.save(); k.globalAlpha = max(.15, .95 - H / 150) * o1((o.sk || 1) * 2 - .9); k.drawImage(cien, o.x - o.ox - w / 2 + 3 + H * .12, y - h / 2 + 2 + H * .06, w, h); if (o.wz > .02) { const r = s * 1.25, rx = min(r, o.x + 4, 444 - o.x) /* nie ucina się na brzegu płótna */; k.globalAlpha = o.wz * (.8 + .12 * sin(T * 5)); k.globalCompositeOperation = 'lighter'; k.drawImage(blask, o.x - rx, o.y - r * .92, 2 * rx, 2 * r); } k.restore(); }
  /* wir na środku ekranu: przygasza to, co pod nim, świeci, a za każdą kością ciągnie się smuga w jej kolorze; na końcu rozchodzi się jedna fala światła */
  const SP = .74, SMUGA = { kr: '#ffd27a', r: '#ffb84a', b: '#c070ff', w: '#ffe9b8', 12: '#6fe08a', 4: '#c070ff' }; // SP: wir widać trochę z boku, więc jest spłaszczony
  function rysWir() {
    const A = sr.a || 0, X = sr.x, Y = sr.y - 12; if (A < .01) return; const ob_ = (i, r, h, a) => { k.globalAlpha = o1(a); k.drawImage(i, X - r, Y - h, 2 * r, 2 * h); }; k.save(); ob_(mrok, 300, 250, A * .85); k.globalCompositeOperation = 'lighter'; const p = 1 + .05 * sin(T * 9); ob_(fiolet, 205 * p, 160 * p, A * .55); k.globalCompositeOperation = 'source-over'; const r = (46 + 40 * sr.sc) * p; ob_(blask, r, r * .86, A * (.4 + .6 * sr.sc)); k.globalCompositeOperation = 'lighter';
    if (sr.r > 4) for (const o of wKubku()) { if (o.st !== 'krazy') continue; const L = 1.25 * o.wj, w = o.s * .3 * o.wj, n = 12, l = [], pk = (a, r) => [X + cos(a) * r, Y + sin(a) * r * SP], g = k.createLinearGradient(...pk(o.ka - L, sr.r), ...pk(o.ka, sr.r)), c_ = SMUGA[o.typ]; g.addColorStop(0, c_ + '00'); g.addColorStop(1, c_ + 'c0'); for (let i = 0; i <= n; i++) l.push(pk(o.ka - L * (1 - i / n), sr.r + w * i / n)); for (let i = n; i >= 0; i--) l.push(pk(o.ka - L * (1 - i / n), sr.r - w * i / n)); k.globalAlpha = A * .75; k.fillStyle = g; sciezka(k, l); k.fill(); }
    k.restore();
  }
  function rysFale() { const u = (sr.f ?? 1); if (u >= 1) return; const q = 1 - (1 - u) ** 3, r = 24 + 250 * q; k.save(); k.globalCompositeOperation = 'lighter'; k.strokeStyle = '#ffb43c'; k.globalAlpha = .8 * (1 - u) ** 2; k.lineWidth = 1 + 7 * (1 - u); k.beginPath(); k.ellipse(sr.x, sr.y - 12, r, r * SP, 0, 0, 7); k.stroke(); const b = 60 + 110 * q; k.globalAlpha = (1 - u) ** 2; k.drawImage(blask, sr.x - b, sr.y - 12 - b * .86, 2 * b, 2 * b * .86); k.restore(); }
  function maluj() {
    k.clearRect(0, -20, 440, 830); const l = kosci.filter(o => o.st !== 'kubek').sort((a, b) => (a.H > 12) - (b.H > 12) || a.y - b.y), wa = q => { for (const o of q) rysCien_(o); for (const o of q) rys(o); }; wa(l.filter(o => !o.leci)); rysWir(); wa(l.filter(o => o.leci)); rysFale(); // kości, które zostały na miejscu, są pod wirem
    for (const q of pyly) { const u = q.t / q.d; k.globalAlpha = (q.zl ? .9 : .34) * (1 - u); k.fillStyle = q.zl ? '#ffe2a0' : '#a99bc4'; k.beginPath(); k.arc(q.x, q.y, q.r * (q.zl ? 1 - u * .6 : .6 + u), 0, 7); k.fill(); } k.globalAlpha = 1;
  }

  /* ---------- przebieg: krazy (kości wylatują ze światła albo ze swoich miejsc i krążą), zwija (zbiegają się w punkt), rzuca, leży ---------- */
  const CZAS_W = .95, CZAS_Z = .22;
  const lezy = o => { o.st = 'lezy'; o.R = o.Rk; o.x = o.sx; o.y = o.sy; o.H = 0; o.sk = 1; }, wKubku = () => kosci.filter(o => o.leci); // te, które są teraz w wirze albo z niego lecą
  function krok(dt) {
    T += dt; tk += dt; let rusza = 0; const l = wKubku();
    if (faza === 'krazy' || faza === 'zwija') {
      rusza = 1; const zw = faza === 'zwija' ? o1(tk / CZAS_Z) : 0, R = min(122, 50 + 7 * l.length); sr.kat += dt * (3 + 6.5 * o1(sr.t / .9) + 9 * zw); sr.t += dt; sr.a = o1(sr.t / .3); sr.sc = .25 * o1(sr.t / .5) + zw * zw * .95; sr.r = R * (1 - zw * zw);
      l.forEach((o, i) => { const u = o1((sr.t - i * .022) / .46), q = wsp(u), ka = o.ka = sr.kat + i * 2 * PI / l.length, ox = sr.x + cos(ka) * sr.r, oy = sr.y + sin(ka) * sr.r * SP, H = 26 + 5 * sin(T * 3 + i * 1.7); if (u > 0 && o.st !== 'krazy') { o.st = 'krazy'; if (!o.nowa) dzw('stuk', .7); } if (o.nowa) { o.x = sr.x + (ox - sr.x) * q; o.y = sr.y + (oy - sr.y) * q; o.H = H; o.sk = max(.01, q); } else { o.x = o.x0 + (ox - o.x0) * q; o.y = o.y0 + (oy - o.y0) * q; o.H = o.H0 + (H - o.H0) * q + 40 * sin(PI * u); o.sk = 1; o.wz = o.wz0 * max(0, 1 - u * 3); }
        o.wj = q; o.sk *= (1 + .1 * sin(ka) * q) * (1 - .72 * zw * zw); o.R = razy(przewrot(o.os, dt * (1.5 + 8 * o1(sr.t / .8)) * q), o.R); });
      if (faza === 'krazy') { if (sr.t > .5 && !sr.dz) { sr.dz = 1; dzw('zryw'); } if (sr.t >= CZAS_W && !op.brak) { faza = 'zwija'; tk = 0; } } /* dopóki obrazki się wczytują, kości dalej krążą */
      else if (tk >= CZAS_Z) { faza = 'rzuca'; tk = 0; sr.f = 0; iskry(20); l.forEach(o => { if (o.n_) Object.assign(o, o.n_); o.st = 'kubek'; [o.sx, o.sy] = gdzie(o.el); plan(o); }); /* w tym czasie mogła się wczytać czcionka */ dzw('swiatlo'); dzw('stuk', 1.4); }
    }
    else if (faza === 'rzuca') { rusza = 1; const D = l.length * .07, w = o1((tk - D) / .35); sr.a = 1 - w; sr.sc = 1.2 * (1 - o1(tk / (D + .2))); sr.r = 0; l.forEach((o, i) => { const t = tk - .02 - i * .07; if (t < 0 || o.st === 'lezy') return; o.st = 'leci'; o.t = t; ruch(o); if (o.st === 'lezy') lezy(o); }); if (w >= 1 && l.every(o => o.st === 'lezy')) { faza = ''; sr.a = 0; l.forEach(o => { o.leci = 0; }); op.koniec(); } }
    if (sr.f < 1) { sr.f = min(1, sr.f + dt / .5); rusza = 1; }
    for (const o of kosci) {
      if (o.su !== undefined) { rusza = 1; o.su += dt; const u = wsp(o1(o.su / .38)); o.x = o.x0 + (o.sx - o.x0) * u; o.y = o.y0 + (o.sy - o.y0) * u; if (o.su >= .38) { delete o.su; lezy(o); } }
      const sp = o.st === 'lezy' ? 1 : 0; if (o.sp !== sp) { rusza = 1; o.sp += max(-dt * 6, min(dt * 5, sp - o.sp)); } /* gdy kość legnie, boki trochę ciemnieją i wyraźnie widać, co wypadło */ if (o.st === 'lezy' && o.su === undefined) { const cel = o.wyb ? 1 : 0; o.wz += (cel - o.wz) * (1 - exp(-dt * 13)); if (abs(cel - o.wz) < .01) o.wz = cel; if (o.wz !== cel) rusza = 1; if (o.wz > 0) { rusza = 1; o.H = o.wz * (17 + 2.5 * sin(T * 3.2 + o.i)); o.R = razy(Rz(.09 * o.wz * sin(T * 2.1 + o.i * 2)), razy(przewrot(P2, -.12 * o.wz), o.Rk)); } else if (o.H) lezy(o); } }
    for (const q of pyly) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; } pyly = pyly.filter(q => q.t < q.d); return rusza || pyly.length;
  }
  function petla(nr, t) { // kręci się tylko wtedy, gdy coś się rusza albo wczytuje
    if (nr !== ktory || !c.isConnected) { if (nr === ktory) chodzi = 0; return; } const dt = max(0, min(.04, (t - ost) / 1000 || 0)); /* pierwsza klatka bywa starsza niż stuknięcie, które ją zamówiło */ ost = t; rozmiar(); wolnych = faza === 'krazy' ? 6 : 1e9; /* na początku kości są w wirze jak ziarenka, więc ścianki malują się po kilka, a nie wszystkie w jednej klatce */ const bez = kosci.reduce((s, o) => s + [...o.f, ...(o.n_ ? o.n_.f : [])] /* także ścianki po przerzucie, zanim kość wyleci */.filter(n => !tex(o.typ, n)).length, 0); op.brak = bez && (op.czeka += dt) < 5; let dalej = op.brak; if (krok(dt)) dalej = 1; if (op.brak && !faza) k.clearRect(0, 0, 440, 786); else maluj(); if (dalej) requestAnimationFrame(q => petla(nr, q)); else { chodzi = 0; if (bez) setTimeout(() => { if (nr === ktory) rusz(); }, 500); } // obrazek, który przyszedł dopiero po rzucie, też trafi na ściankę
  }
  const rusz = () => { if (chodzi) return; chodzi = 1; ost = performance.now(); const nr = ++ktory; requestAnimationFrame(q => petla(nr, q)); };

  /* l: [{ el, k, typ, b, f (co jest na ściankach), g (która wypadła), wDol, krotko, leci }], o: { padla(k), koniec() }; poprzednie kości zostają, więc przy przerzucie widać, które wpadają do wiru, a które się przesuwają */
  function pokaz(ek, l, o) {
    const byly = o.byly || new Map(); e = ek; if (!c) { c = document.createElement('canvas'); c.className = 'bryly'; } else if (!o.byly) c.width = 0; e.append(c); /* jedno płótno na zawsze: Safari długo trzyma w pamięci porzucone */ cien ||= plama(12, [[0, '#010208f0'], [.5, '#010208a0'], [1, '#01020800']]); blask ||= plama(4, [[0, '#ffe6a0d0'], [.45, '#ffb84a70'], [1, '#ff9a2000']]); mrok ||= plama(6, [[0, '#04021af2'], [.5, '#04021ab0'], [1, '#04021a00']]); fiolet ||= plama(2, [[0, '#9a5cff90'], [.4, '#6a34d060'], [1, '#3a108000']]); sr = { a: 0, t: 0, r: 0, sc: 0, kat: los(0, 7), f: 1 }; rozmiar(); op = { ...o, czeka: 0 }; pyly = []; tk = 0; const rz = l.some(q => q.leci);
    kosci = l.map((q, i) => { const [sx, sy] = gdzie(q.el), s = q.el.offsetWidth / u_ * (q.wDol ? .8 : q.b === 6 ? .76 : q.b === 4 ? .86 : .88), p = byly.get(q.k), n = { ...q, i, s, sx, sy, sk: 1, H: 0, wz: 0, wyb: 0, sp: q.leci && !p ? 0 : 1, ox: 0, oy: 0 }; const Rk = n.Rk = lezaca(q.b, q.g, OBR[q.b] + .05 * sin(i * 2.3 + sx)); const Y = BR[q.b].W.map(w => (il(Rk[1], w) * CA - il(Rk[2], w) * SA) * s); n.oy = (max(...Y) + min(...Y)) / 2;
      if (q.leci && p) { Object.assign(n, { f: p.f, g: p.g, R0: p.R, x0: p.x, y0: p.y, H0: p.H, R: p.R, x: p.x, y: p.y, H: p.H, wz: p.wz, wz0: p.wz, os: los(0, 7), st: 'lezy', n_: { f: q.f, g: q.g, kr: 0, wz: 0 } }); n.s = p.s; n.n_.s = s; }
      else if (q.leci) { n.st = 'kubek'; n.nowa = 1; n.os = los(0, 7); n.R = razy(Rz(los(0, 7)), Rk); n.x = sr.x; n.y = sr.y; } else { lezy(n); if (p && Math.hypot(p.x - sx, p.y - sy) > 2) Object.assign(n, { x0: p.x, y0: p.y, x: p.x, y: p.y, su: 0 }); if (p) n.Rk = n.R = p.Rk; } return n; });
    faza = rz ? 'krazy' : ''; if (rz) dzw('wiatr'); chodzi = 0; rusz();
  }
  function zwin() { ktory++; grz++; chodzi = 0; if (c) c.width = 0; for (const n in TX) delete TX[n]; cieple.clear(); for (const k of [...Object.keys(LAZ), ...Object.keys(I)]) if (k.includes('/') && !k.startsWith('nk_')) { delete I[k]; delete LAZ[k]; } } // ekran zamknięty: oddaje pamięć; figurki nowych krain (z ukośnikiem w nazwie) są w pamięci tylko na ścianki, ale obrazki z planszy (nk_) zostają: ta sama kraina drugi raz z rzędu już ich nie wczytuje
  function grzej(l) { // na ekranie wyboru maluje po jednej ścianki [typ, n], które mogą być na kościach, więc w czasie rzutu nic się już nie rozpakowuje; oddaje je zwin()
    const q = document.createElement('canvas'); q.width = q.height = 8; const g = q.getContext('2d'), nr = ++grz; l = [...l]; let prob = 0; wolnych = 0; for (const o of l) tex(...o); /* wszystkie pliki naraz, bo przy wolnej sieci kolejka po jednym trwa dłużej */
    const dalej = () => { if (nr !== grz || !l.length || ++prob > 400) return; if (!chodzi) { wolnych = 1e9; const q = l.shift(), i = tex(...q); if (i) g.drawImage(i, 0, 0, 8, 8); else l.push(q); } setTimeout(dalej, 60); }; dalej();
  }
  let grz = 0;
  return { pokaz, zwin, grzej, stan: () => new Map(kosci.map(o => [o.k, o])), wez(kl, jest) { const o = kosci.find(q => q.k === kl); if (o) { o.wyb = jest; rusz(); } }, _: { get kosci() { return kosci; }, get faza() { return faza; }, get chodzi() { return chodzi; }, BR, lezaca, wys, przewrot, razy } };
})();
