window.KRW_ = ''; window.KRZ_ = {};
{ const stare = malujPodloge, L = (a, b, n) => { const q = Math.sin(a * 12.9898 + b * 78.233 + n * 37.7) * 43758.5453; return q - Math.floor(q); };
  const wolny = k => k && !k.mur && k.stan === 'lezy' && !(k.brama && k.brama.zamk), kl = (x, y) => Math.round(x * 2) + '_' + Math.round(y);
  window.petle = () => { const od = new Map(); for (const k of S.kafle.values()) if (wolny(k)) for (let i = 0; i < 6; i++) { const [c, j] = obok(k.c, k.j, i); let s = null; for (const q of S.kafle.values()) if (q.c === c && q.j === j) s = q; if (wolny(s)) continue; const r = ROGI[i], a = [hx(k.c) + r[0], hy(k.j) + r[1]], b = [hx(k.c) + r[2], hy(k.j) + r[3]]; const u = kl(...a); if (!od.has(u)) od.set(u, []); od.get(u).push([a, b]); }
    const P = []; while (od.size) { const u0 = od.keys().next().value; let u = u0; const p = []; for (;;) { const l = od.get(u); if (!l) break; const [a, b] = l.pop(); if (!l.length) od.delete(u); p.push(a); u = kl(...b); if (u === u0) break; } if (p.length > 2) P.push(p); }
    return P.map(p => { let q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; for (let t = 0; t < 4; t++) { const x = a[0] + (b[0] - a[0]) * t / 4, y = a[1] + (b[1] - a[1]) * t / 4, n = 9; q.push([x + (L(x, y, 1) - .5) * n, y + (L(x, y, 2) - .5) * n]); } }); for (let z = 0; z < 2; z++) { const r = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; r.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }); q = r; } return q; }); };
  const droga = (P, dy = 0) => { const d = new Path2D(); for (const p of P) { p.forEach((a, i) => i ? d.lineTo(a[0], a[1] + dy) : d.moveTo(a[0], a[1] + dy)); d.closePath(); } return d; };
  const pas = (d, r, n, kol, a) => { g.lineJoin = 'round'; g.strokeStyle = kol; g.globalAlpha = a; for (let i = 1; i <= n; i++) { g.lineWidth = 2 * r * i / n; g.stroke(d); } g.globalAlpha = 1; };
  const poza = (P, f) => { g.save(); const d = droga(P); d.rect(-9000, -9000, 18000, 18000); g.clip(d, 'evenodd'); f(); g.restore(); };
  const wszystko = (kol, a) => { g.globalAlpha = a; g.fillStyle = kol; g.fillRect(-9000, -9000, 18000, 18000); g.globalAlpha = 1; };
  malujPodloge = (kaf, wi) => { stare(kaf, wi); if (!KRW_) return; const P = petle(), d = droga(P), z = KRZ_; g.save();
    if (KRW_ === 'mrok') { poza(P, () => { wszystko('#03040c', .62); pas(d, 26, 8, '#03040c', .1); }); g.save(); g.clip(d); pas(d, 16, 6, z.jas, .035); g.restore(); }
    if (KRW_ === 'kamienie') { poza(P, () => wszystko('#03040c', .3)); const l = []; for (const p of P) { let s = 0, cel = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.3); if (s < cel) return; const r = L(a[0], a[1], 3), w = z.kw * (.75 + .6 * r), dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; l.push([a[0] + dy / m * 7, a[1] - dx / m * 5, w, z.kam[Math.floor(L(a[0], a[1], 4) * z.kam.length)], L(a[0], a[1], 5) < .5 ? -1 : 1]); cel = s + w * .7; }); }
      l.sort((a, b) => a[1] - b[1]); for (const [x, y, w, n, o] of l) { const i = I[n], h = w * i.height / i.width; g.fillStyle = '#02030a80'; g.beginPath(); g.ellipse(x, y + 4, w * .58, w * .24, 0, 0, 7); g.fill(); g.save(); g.translate(x, y); g.scale(o, 1); g.drawImage(i, -w / 2, -h + w * .25, w, h); g.restore(); } }
    if (KRW_ === 'czerwien') poza(P, () => { wszystko('#0c0306', .4); pas(d, 40, 14, '#b8322a', .029); pas(d, 5, 3, '#dc5240', .1); });
    if (KRW_ === 'podest') { poza(P, () => { wszystko('#03040c', .5); for (let i = 1; i <= 7; i++) { g.globalAlpha = .13; g.fillStyle = '#01020a'; g.fill(droga(P, 18 + i * 4)); } g.globalAlpha = 1; for (let i = 18; i > 0; i--) { g.fillStyle = z.bok[i > 15 ? 0 : i > 3 ? 1 : 2]; g.fill(droga(P, i)); } });
      g.save(); g.clip(d); pas(d, 4, 2, z.jas, .22); g.restore(); }
    const linia = (kol, a) => { g.lineJoin = 'round'; g.strokeStyle = '#02030a'; g.globalAlpha = .45; g.lineWidth = 5; g.stroke(d); g.strokeStyle = kol; g.globalAlpha = a; g.lineWidth = 2.4; g.stroke(d); g.globalAlpha = 1; };
    const lekki = () => { poza(P, () => { wszystko('#03040c', .28); for (let i = 1; i <= 4; i++) { g.globalAlpha = .13; g.fillStyle = '#01020a'; g.fill(droga(P, 8 + i * 3)); } g.globalAlpha = 1; for (let i = 8; i > 0; i--) { g.fillStyle = z.bok[i > 6 ? 0 : i > 1 ? 1 : 2]; g.fill(droga(P, i)); } }); };
    if (KRW_ === 'linia') linia('#c8483c', .75);
    if (KRW_ === 'podest2') { lekki(); g.save(); g.clip(d); pas(d, 2.5, 2, z.jas, .14); g.restore(); }
    if (KRW_ === 'jasna') linia(z.jas, .6);
    if (KRW_ === 'podest3') { lekki(); g.strokeStyle = '#c8483c'; g.globalAlpha = .75; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(d); g.globalAlpha = 1; }
    g.restore(); };
}
