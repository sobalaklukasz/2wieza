// kocioł: osobno sposób celowania, osobno tempo
(() => {
const nor = s => { let a = 0; for (let i = 0; i < 6; i++) a += Math.random(); return (a - 3) / Math.sqrt(.5) * s; }, K = Kupcy.KUPCY[6];
const kon = () => { const c = new MessageChannel(); return new Promise(r => { c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }); };
const spad = (G, x, r) => { let y = 215; for (; y < 599 - r; y += 4) if (G.l.some(b => Math.hypot(b.x - x, b.y - y) < b.r + r)) break; return y; };
const xs = []; for (let x = 106; x <= 334; x += 12) xs.push(x);
const naj = (G, r) => [...xs].sort((a, b) => spad(G, b, r) - spad(G, a, r));
const trafia = (G, r) => { const w = []; for (let x = 106; x <= 334; x += 4) { let y = 215, h = null; for (; y < 599 - r && !h; y += 2) h = G.l.find(b => Math.hypot(b.x - x, b.y - y) < b.r + r); if (h && h.j === G.n) w.push(x); } return w; };
window.POL = {
  slepy: G => 106 + Math.random() * 228,
  srodek: G => 220 + nor(20),
  slaby: G => { const s = G.l.filter(b => !b.v && b.j === G.n).sort((a, b) => a.y - b.y)[0]; return (s && Math.random() < .6 ? s.x : 106 + Math.random() * 228) + nor(15); },
  sredni: (G, r) => { const t = trafia(G, r); return (t.length && Math.random() < .85 ? t[t.length >> 1] : naj(G, r)[Math.floor(Math.random() * 5)]) + nor(9); },
  dobry: (G, r) => { const t = trafia(G, r); if (t.length) return t[t.length >> 1] + nor(5); // nie zakrywaj tego, co się zaraz przyda; kładź blisko swoich
    let best = -1e9, bx = 220; for (const x of xs) { const y = spad(G, x, r); let o = y * 1.2; for (const b of G.l) { if (b.v) continue; const kr = Math.abs(b.x - x) < b.r * .8 && b.y > y && Math.hypot(b.x - x, b.y - y) < b.r + r + 10; if (kr) o -= b.j === G.n2 ? 90 : 22; } if (o > best) { best = o; bx = x; } } return bx + nor(5); },
};
window.graK = (pol, wol) => { const k = Kupcy._, P = k.P; k.zagraj(0); k.ek = 'gra'; let n = 0, cel = null, t = 0, rz = 0; while (k.s.ek === 'gra' && n < 60 * 150) { const G = k.G; P.dn = 0; if (k.s.kon) P.d = 0; else if (G.cd > 0) { P.d = 0; cel = null; t = 0; } else { t++; if (cel === null) cel = Math.max(106, Math.min(334, POL[pol](G, K.RR[G.n]))); P.x = cel; P.y = 400; P.d = t < wol ? 1 : 0; } rz = G.ile; k.klatka(1 / 60); n++; } P.d = P.dn = 0; return { z: k.s.zysk, t: n / 60, rz }; };
window.serK = async (pol, wol, N) => { cicho_(1); const w = []; let t0 = performance.now(); try { for (let i = 0; i < N; i++) { w.push(graK(pol, wol)); Kupcy._.s.st.gry = 3; if (performance.now() - t0 > 60) { await kon(); t0 = performance.now(); } } } finally { cicho_(0); } const av = f => w.reduce((a, q) => a + f(q), 0) / N; return `${pol}: ${av(q => q.z).toFixed(1)} (0:${Math.round(av(q => !q.z) * 100)}% 12:${Math.round(av(q => q.z >= 12) * 100)}%) rz ${av(q => q.rz).toFixed(0)} ${av(q => q.t).toFixed(0)}s`; };
const RR0 = [44, 37, 48, 45, 42, 46]; window.WY = {};
window.ust = o => { K.POCZ = o.pocz ?? 6; K.RR = RR0.map(r => Math.round(r * (o.sk || 1))); K.LIN = o.lin || 326; K.CZ = o.cz ?? .7; K.los = () => Math.floor(Math.random() * (o.kin || 6)); };
window.probyK = async (l, N = 40, pp = ['slepy', 'slaby', 'sredni', 'dobry']) => { window.gotS = 0; for (const [n, o, wol] of l) { ust(o); const w = []; for (const p of pp) w.push(await serK(p, wol || { slepy: 24, srodek: 24, slaby: 24, sredni: 34, dobry: 48 }[p], N)); WY[n] = w; } window.gotS = 1; };
})();
