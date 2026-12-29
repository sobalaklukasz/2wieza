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

  /* ---------- otwieranie: kość jest pudełkiem; wieko odskakuje do tyłu, boki kładą się na stół, a w środku siedzi żywioł ---------- */
  function otworz(k, d, x, y, u, s, al = 1) { // u: 0 zamknięta, 1 rozłożona na płasko
    if (u <= 0) return rys(k, d, Rf(d.g), x, y, 0, s, al);
    const h = s / 2, E = SCI[d.g], na = q => E.map(w => w[0] * q[0] + w[1] * q[1] + w[2] * q[2]), [cy, sy] = [cos(YAW), sin(YAW)], obr = p => [p[0] * cy - p[1] * sy, p[0] * sy + p[1] * cy, p[2]], ek = p => [x + p[0], y + p[1] * CA - (p[2] - h) * SA], dod = (a, p, b, q) => a.map((e, n) => e * p + b[n] * q), Z = [0, 0, 1];
    const skok = t => { t = o1(t); return t < 1 ? 1 - (1 - t) ** 3 * cos(t * 5) : 1; }, th = PI / 2 * skok((u - .3) / .7), wieko = PI / 2 * skok(u / .55), [dr, ds] = drewno(d);
    const l = SCI.map(([a, b, n], i) => { const N0 = na(n), U0 = na(a), V0 = na(b); let F = q => q, C = [0, 0, 0];
      if (N0[2] > .5) { const D = [0, -1, 0], e = dod(D, sin(th), Z, cos(th)), ps = th - PI / 2 + wieko, w = dod(D, sin(ps), Z, cos(ps)), nn = dod(D, cos(ps), Z, -sin(ps)); F = q => dod(dod([1, 0, 0], q[0], nn, q[2]), 1, w, q[1]); C = dod(dod(dod(D, h, Z, 0), 1, e, 2 * h), 1, w, h); } // wieko trzyma się tylnego boku
      else if (N0[2] > -.5) { const D = N0, S_ = [-D[1], D[0], 0], e = dod(D, sin(th), Z, cos(th)), nn = dod(D, cos(th), Z, -sin(th)), il = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; F = q => dod(dod(S_, il(q, S_), nn, il(q, D)), 1, e, q[2]); C = dod(dod(D, h, Z, 0), 1, e, h); }
      return { i, N: obr(F(N0)), U: obr(F(U0)), V: obr(F(V0)), C: obr(C), dno: N0[2] < -.5 }; }).map(q => ({ ...q, g: q.dno ? -1e9 : q.C[1] * SA + q.C[2] * CA, w: q.N[1] * SA + q.N[2] * CA })).sort((a, b) => a.g - b.g);
    k.save(); k.globalAlpha *= al; k.lineJoin = 'round'; k.lineWidth = s * .06;
    for (const q of l) { const p = (a, b, r) => ek([0, 1, 2].map(n => q.C[n] + (q.U[n] * a + q.V[n] * b) * r)), sc = r => { k.beginPath(); [p(-1, -1, r), p(1, -1, r), p(1, 1, r), p(-1, 1, r)].forEach((e, n) => n ? k.lineTo(...e) : k.moveTo(...e)); k.closePath(); }; k.fillStyle = k.strokeStyle = dr; sc(h * .955); k.fill(); k.stroke(); if (q.w > .015) sciana(k, d, q.i, p(-1, -1, h), q.U, q.V, q.N, s / 190); else { k.fillStyle = ds; sc(h * .8); k.fill(); } } // od środka widać gołe drewno
    k.restore();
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
  return { RR, SCI, razy, Rz, przewrot, CA, SA, YAW, Rf, rys, cien, otworz, plan, lot, zywiol, znak, wsp, o1 };
})();
