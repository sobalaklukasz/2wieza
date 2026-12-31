'use strict';
/* Rysowanie kości z żywiołami: prawdziwy sześcian widziany tak jak figurki (z góry i trochę z boku), jego toczenie, cień i otwieranie. Używa tego stół (stol.js) i kości leżące na arenie (zdobycz.js).
   k: rysik płótna; d: kość { f: sześć żywiołów, g: ścianka na wierzchu, z: 1 = złota }; R: obrót 3×3; x, y: środek podstawy na ekranie; H: wysokość nad ziemią; s: bok. */
const Kostka = (() => {
  const RR = 'ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split(' '); // kolejność na arkuszach sk_kosci i sk_kosci_zl
  const SCI = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]]]; // prawo, dół i przód każdej ścianki
  const razy = (A, B) => [0, 1, 2].map(i => [0, 1, 2].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j])), Rz = a => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]];
  const przewrot = (d, a) => { const D = [d[0], d[1], 0], Z = [0, 0, 1], C = cos(a) - 1, s = sin(a); return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + D[i] * D[j] * C + D[i] * Z[j] * s - Z[i] * D[j] * s + Z[i] * Z[j] * C)); }; // toczenie w stronę d
  const NACH = .7, CA = Math.cos(NACH), SA = Math.sin(NACH), YAW = -.5, o1 = t => max(0, min(1, t)), wsp = t => t * t * (3 - 2 * t);
  const Rf = g => razy(Rz(YAW), SCI[g]), ark = d => laz(d.z ? 'sk_kosci_zl' : 'sk_kosci'), drewno = d => d.z ? ['#9a6a1c', '#5d3c0c'] : ['#6f5c43', '#4a3a29'];
  function sciana(k, d, i, O, U, V, N, m) { // jedna ścianka: O to jej lewy górny róg na ekranie
    const im_ = ark(d); if (!im_) return; const a = U[0] * m, b = (U[1] * CA - U[2] * SA) * m, e = V[0] * m, f = (V[1] * CA - V[2] * SA) * m; k.save(); k.transform(a, b, e, f, O[0] - 5 * (a + e), O[1] - 5 * (b + f)); k.drawImage(im_, RR.indexOf(d.f[i]) * 200, 0, 200, 200, 0, 0, 200, 200);
    const sw = -.42 * N[0] - .5 * N[1] + .76 * N[2], ci = max(0, min(.56, (.7 - sw) * .46)); if (ci > .02) { k.fillStyle = `rgba(14,6,16,${ci})`; k.beginPath(); k.roundRect ? k.roundRect(5, 5, 190, 190, 22) : k.rect(5, 5, 190, 190); k.fill(); } k.restore();
  }
  function rys(k, d, R, x, y, H, s, al = 1) { // widoczne ścianki leżą na swoich bokach, a wierzch jest najjaśniejszy
    const h = s / 2, z = 1 + H / 620, Y = y - H * SA, rz = p => [x + p[0] * z, Y + (p[1] * CA - p[2] * SA) * z], ob = q => [0, 1, 2].map(n => R[n][0] * q[0] + R[n][1] * q[1] + R[n][2] * q[2]);
    const l = SCI.map(([a, b, n], i) => { const N = ob(n); return { i, N, U: ob(a), V: ob(b), w: N[1] * SA + N[2] * CA }; }).filter(q => q.w > .015).sort((a, b) => a.w - b.w); k.save(); k.globalAlpha *= al; k.lineJoin = 'round'; k.lineWidth = s * .075; k.fillStyle = k.strokeStyle = drewno(d)[0];
    for (const q of l) { const p = (a, b) => rz([0, 1, 2].map(n => (q.N[n] + q.U[n] * a + q.V[n] * b) * h * .955)); k.beginPath(); [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)].forEach((e, n) => n ? k.lineTo(...e) : k.moveTo(...e)); k.closePath(); k.fill(); k.stroke(); }
    for (const q of l) sciana(k, d, q.i, rz([0, 1, 2].map(n => (q.N[n] - q.U[n] - q.V[n]) * h)), q.U, q.V, q.N, s / 190 * z); k.restore();
  }
  let cienK = null; function cien(k, x, y, H, s, al = 1) {
    cienK ||= (() => { const e = document.createElement('canvas'); e.width = e.height = 96; const g = e.getContext('2d'), q = g.createRadialGradient(48, 48, 18, 48, 48, 48); q.addColorStop(0, '#02060af0'); q.addColorStop(.55, '#02060aa0'); q.addColorStop(1, '#02060a00'); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return e; })();
    const w = s * (2 + H / 160), h = w * .78; k.save(); k.globalAlpha *= al * max(.18, .9 - H / 190); k.drawImage(cienK, x - w / 2 + 5 + H * .16, y + s * .5 * SA - h / 2 + 2 + H * .1, w, h); k.restore();
  }

  const slupy = {};
  function slup(kol) { // słup światła o miękkich brzegach, u góry szerszy
    if (slupy[kol]) return slupy[kol]; const e = document.createElement('canvas'); e.width = 84; e.height = 68; const q = e.getContext('2d'); q.fillStyle = kol; q.fillRect(0, 0, 84, 68); const D = q.getImageData(0, 0, 84, 68), d = D.data;
    for (let y = 0; y < 68; y++) for (let x = 0; x < 84; x++) { const v = 1 - (y + .5) / 68, u = (x - 41.5) / (15 + 24 * v), b = max(0, 1 - u * u); d[(y * 84 + x) * 4 + 3] = 255 * b * b * min(1, v / .22) * (1 - v) ** 1.5; } q.putImageData(D, 0, 0); return slupy[kol] = e;
  }
  /* ---------- otwieranie: kość jest szkatułką; wieko odskakuje na tylnym zawiasie, a w wyściełanym środku świeci żywioł ---------- */
  function otworz(k, d, x, y, t, s, kol = '#ffd98a', al = 1) { // t: ile sekund już się otwiera (ujemne: jeszcze zamknięta), kol: kolor żywiołu
    const im_ = laz('sk_srodek'); if (t <= 0 || !im_) return rys(k, d, Rf(d.g), x, y, 0, s, al);
    const h = s / 2, w0 = d.z ? 600 : 0, [cy, sy] = [cos(YAW), sin(YAW)], ek = ([a, b, c]) => { const X = a * cy - b * sy, Y = a * sy + b * cy; return [X, Y * CA - (c + h) * SA]; }, tr = (p, q) => p.map((e, n) => q[n] - e), E = SCI[d.g], na = q => E.map(w => w[0] * q[0] + w[1] * q[1] + w[2] * q[2]);
    const w = o1((t - .13) / .34), kat = (t < .13 ? .1 * sin(o1(t / .13) * PI) : 0) + 2.12 * (w < 1 ? 1 - (1 - w) ** 3 * cos(w * 4.6) : 1), zam = o1((t - .13) / .1), gas = o1((t - .72) / .3), sq = t < .13 ? .07 * sin(t / .13 * PI) : -.08 * exp(-9 * (t - .13)) * cos(24 * (t - .13)), blask = zam * (1 - gas) * (1 + .08 * sin(t * 40));
    const obrazek = (i, n, O, U, V, r = 0, H = 200) => { if (!i) return; /* obrazek kości jeszcze się wczytuje */ const o = ek(O), u = tr(o, ek(U)), z = tr(o, ek(V)); k.save(); k.transform(u[0] / 200, u[1] / 200, z[0] / H, z[1] / H, o[0], o[1]); if (r) { k.beginPath(); k.roundRect ? k.roundRect(0, 0, 200, 200, r) : k.rect(0, 0, 200, 200); k.clip(); } k.drawImage(i, n, 0, 200, H, 0, 0, 200, H); k.restore(); }, czworo = (...P) => { k.beginPath(); P.map(ek).forEach((p, n) => n ? k.lineTo(...p) : k.moveTo(...p)); k.closePath(); };
    k.save(); k.globalAlpha *= al * (1 - gas); k.translate(x, y + h * SA + 4 * gas); k.scale((1 + sq) * (1 - .12 * gas), (1 - sq) * (1 - .12 * gas)); k.lineJoin = 'round';
    const wieko = () => { const c = cos(kat), q = sin(kat), g = s * .13, p = (a, b, n) => [a, -h + b * c - n * q, h + b * q + n * c]; // b: od zawiasu do przodu, n: w stronę wierzchu; g: grubość deski
      const spod = SA * (sin(kat) * cy) - CA * cos(kat) > 0; // widać spód wieka
      k.fillStyle = k.strokeStyle = drewno(d)[1]; k.lineWidth = s * .03; for (const a of [-h, h]) { czworo(p(a, 0, 0), p(a, s, 0), p(a, s, -g), p(a, 0, -g)); k.fill(); k.stroke(); obrazek(im_, w0 + 200, p(a, 0, 0), p(a, s, 0), p(a, 0, -g), 0, 26); } k.fillStyle = k.strokeStyle = drewno(d)[0]; czworo(p(-h, s, 0), p(h, s, 0), p(h, s, -g), p(-h, s, -g)); k.fill(); k.stroke(); obrazek(im_, w0 + 200, p(-h, s, 0), p(h, s, 0), p(-h, s, -g), 0, 26);
      if (spod) { obrazek(im_, w0, p(h, 0, -g), p(-h, 0, -g), p(h, s, -g), 14); if (blask > .02) { k.save(); czworo(p(-h, 0, -g), p(h, 0, -g), p(h, s, -g), p(-h, s, -g)); k.clip(); const o = ek(p(0, 0, -g)), z = k.createRadialGradient(o[0], o[1], 0, o[0], o[1], s * .95); z.addColorStop(0, kol); z.addColorStop(1, kol + '00'); k.globalCompositeOperation = 'lighter'; k.globalAlpha *= .55 * blask; k.fillStyle = z; k.fillRect(-2 * s, -3 * s, 4 * s, 4 * s); k.restore(); } }
      else { obrazek(ark(d), RR.indexOf(d.f[d.g]) * 200, p(-h, 0, 0), p(h, 0, 0), p(-h, s, 0), 22); } };
    if (kat > 1.35) wieko();
    const g = s * .14, b_ = h - g, dn = -h + g; k.save(); czworo([-b_ - 1, -b_ - 1, h], [b_ + 1, -b_ - 1, h], [b_ + 1, b_ + 1, h], [-b_ - 1, b_ + 1, h]); k.clip(); // środek widać tylko przez otwór
    k.fillStyle = '#0b0616'; k.fillRect(-2 * s, -2 * s, 4 * s, 4 * s); obrazek(im_, w0 + 400, [-b_, -b_, dn], [b_, -b_, dn], [-b_, b_, dn]);
    const mrok = (...P) => { czworo(...P); const A = ek(P[0]), B = ek(P[3]), z = k.createLinearGradient(A[0], A[1], B[0], B[1]); z.addColorStop(0, '#07031000'); z.addColorStop(1, '#070310cc'); k.fillStyle = z; k.fill(); };
    obrazek(im_, w0 + 400, [-b_, -b_, h], [b_, -b_, h], [-b_, -b_, dn]); mrok([-b_, -b_, h], [b_, -b_, h], [b_, -b_, dn], [-b_, -b_, dn]);
    { const a = sy < 0 ? b_ : -b_; obrazek(im_, w0 + 400, [a, -b_, h], [a, b_, h], [a, -b_, dn]); mrok([a, -b_, h], [a, b_, h], [a, b_, dn], [a, -b_, dn]); k.fillStyle = '#07031055'; czworo([a, -b_, h], [a, b_, h], [a, b_, dn], [a, -b_, dn]); k.fill(); }
    if (blask > .02) { const o = ek([0, 0, dn + s * .2]), z = k.createRadialGradient(o[0], o[1], 0, o[0], o[1], s * .72); z.addColorStop(0, '#fff6da'); z.addColorStop(.3, kol); z.addColorStop(1, kol + '00'); k.globalCompositeOperation = 'lighter'; k.globalAlpha *= .9 * blask; k.fillStyle = z; k.fillRect(-2 * s, -2 * s, 4 * s, 4 * s); } k.restore();
    for (const i of SCI.keys()) { const N = na(SCI[i][2]), N_ = [N[0] * cy - N[1] * sy, N[0] * sy + N[1] * cy, N[2]]; if (abs(N[2]) > .5 || N_[1] * SA < .015) continue; const U = na(SCI[i][0]), V = na(SCI[i][1]), O = N.map((e, n) => (e - U[n] - V[n]) * h), rot = q => [q[0] * cy - q[1] * sy, q[0] * sy + q[1] * cy, q[2]]; const P = (a, b) => N.map((e, n) => (e + U[n] * a + V[n] * b) * h * .955); k.fillStyle = k.strokeStyle = drewno(d)[0]; k.lineWidth = s * .075; czworo(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)); k.fill(); k.stroke(); sciana(k, d, i, ek(O), rot(U), rot(V), N_, s / 190); }
    obrazek(im_, w0 + 200, [-h, -h, h], [h, -h, h], [-h, h, h]); // drewniany brzeg z okuciami
    if (blask > .02) { const o = ek([0, 0, h]), H_ = s * 1.7; k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha *= .75 * blask; k.drawImage(slup(kol), o[0] - s * 1.05, o[1] + s * .22 - H_, s * 2.1, H_); k.restore(); } // słup światła ze środka
    if (kat <= 1.35) wieko(); k.restore();
  }

  /* ---------- toczenie: dwa odbicia, dwa przewroty przez krawędź, a czasem kość jeszcze się zawaha ---------- */
  const wys = (R, b) => (abs(R[2][0]) + abs(R[2][1]) + abs(R[2][2])) * b / 2, droga_ = (p, b) => { const n = floor(p / (PI / 2) + 1e-6), q = p - n * PI / 2; return b * (n + .5) - b / Math.SQRT2 * cos(PI / 4 + q); }, zwol = (u, a) => u + a * sin(2 * PI * u) / (2 * PI);
  function plan(C, cel, s, wolno_ = () => true) { // C: skąd leci, cel: gdzie się zatrzyma; wolno_(x, y): czy może tam dotknąć stołu
    let naj = null; for (let i = 0; i < 80; i++) { const a = los(0, 2 * PI), d = [cos(a), sin(a)], G = [cel[0] - d[0] * 2 * s, cel[1] - d[1] * 2 * s * CA], e = a + los(-.6, .6), q = los(.85, 1.7) * s, B = [G[0] - cos(e) * q, G[1] - sin(e) * q * CA]; if (!wolno_(...G) || !wolno_(...B)) continue; const u = atan2(B[1] - C[1], B[0] - C[0]) - e, w = abs(atan2(sin(u), cos(u))) + random() * .9; if (!naj || w < naj.w) naj = { w, a, d, G, B }; }
    const { a, d, G, B } = naj || { a: PI / 2, d: [0, 1], G: [cel[0], cel[1] - 2 * s * CA], B: [cel[0], cel[1] - 2 * s * CA - 40] };
    return { C, B, G, d, s, psi: a - Math.round((a - YAW) / (PI / 2)) * PI / 2, sig: los(-2.4, 2.4), tau: los(.7, 1.2) * (random() < .5 ? -1 : 1), h: los(84, 120), w: los(5.4, 7.6), lean: random() < .4 ? los(.42, .7) : 0, t1: los(.36, .44), t2: .27, t3: .17, t4: los(.3, .42) };
  }
  function lot(o, d, stuk) { // gdzie jest i jak leży tocząca się kość; o: { r: plan, t: ile sekund leci, st }, stuk(n, x, y): każde uderzenie o stół
    const r = o.r, t = o.t, a1 = r.t1, a2 = a1 + r.t2, a3 = a2 + r.t3, a4 = a3 + r.t4, a5 = a4 + (r.lean ? .46 : 0), a6 = a5 + .17, Bk = r.s; let x, y, b = 0, f = 0, psi = r.psi, zw = 0, kon = 0;
    if (t < a1) { const u = t / a1; x = r.C[0] + (r.B[0] - r.C[0]) * u; y = r.C[1] + (r.B[1] - r.C[1]) * u; b = (1 - u) * 40 + 4 * r.h * u * (1 - u); f = PI + 1.9 + r.w * (1 - u); zw = 1 - .55 * u; }
    else if (t < a2) { const u = (t - a1) / r.t2; x = r.B[0] + (r.G[0] - r.B[0]) * u; y = r.B[1] + (r.G[1] - r.B[1]) * u; b = 4 * 26 * u * (1 - u); f = PI + 1.9 * (1 - u); zw = .45 * (1 - u); }
    else { if (t < a3) f = PI - zwol((t - a2) / (a3 - a2), .3) * PI / 2; else if (t < a4) f = PI / 2 - zwol((t - a3) / (a4 - a3), .86) * PI / 2; else if (t < a5) f = -r.lean * sin(PI * (t - a4) / (a5 - a4)); else { const u = o1((t - a5) / .17); psi += (YAW - psi) * wsp(u); b = 9 * sin(PI * u); if (t >= a6) kon = 1; } const A = droga_(PI - f, Bk); x = r.G[0] + r.d[0] * A; y = r.G[1] + r.d[1] * A * CA; }
    let R = razy(Rz(psi), SCI[d.g]); R = razy(przewrot(r.d, -f), R); if (zw) R = razy(Rz(r.sig * zw * zw), razy(przewrot([-r.d[1], r.d[0]], r.tau * zw * sin(t * 13)), R));
    const e = o.st || 0, st = t < a1 ? 0 : t < a2 ? 1 : t < a3 ? 2 : t < a4 ? 3 : t < a5 ? 4 : t < a6 ? 5 : 6; if (st > e) { o.st = st; dzw('stuk', [1, 1.15, .9, .8, .75, .7, 1][st]); if (stuk) stuk(st, x, y); } return { x, y, H: wys(R, Bk) - Bk / 2 + b, R, kon };
  }

  /* ---------- żywioł w oprawie: im mocniejszy, tym lepsza oprawa i tym większy sam żywioł ---------- */
  const znak = (r, l) => laz(l === 1 ? 'zy_' + r : `zw_${r}${l + 1}`) || laz('zy_' + r), WZ = [.44, .6, .84]; // l: siła 0, 1, 2
  function zywiol(k, [r, l], x, y, D, { al = 1, rama = 1, sk = 1 } = {}) { // D: średnica oprawy; sk: skala samego żywiołu
    k.save(); k.globalAlpha *= al; const o = rama && laz('gn_m' + (l + 1)); if (o) k.drawImage(o, x - D / 2, y - D / 2 * o.height / o.width, D, D * o.height / o.width); const i = znak(r, l); if (i) { const w = D * WZ[l] * sk, q = w / max(i.width, i.height); k.drawImage(i, x - i.width * q / 2, y - i.height * q / 2 - (l > 1 ? D * .03 : 0), i.width * q, i.height * q); } k.restore();
  }
  return { RR, SCI, razy, Rz, przewrot, CA, SA, YAW, Rf, rys, cien, slup, otworz, plan, lot, zywiol, znak, wsp, o1 };
})();
