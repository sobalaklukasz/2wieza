'use strict';
/* Za krawędzią mapy: im dalej, tym gęściej i ciemniej (autor, 2026-12-30: „na mapach poza krawędzią zrób, żeby elementy były gęściej, im dalej są od krawędzi mapy, i niech będą ciemniejsze, im dalej, może gradient wyciemniający”).
   Las, bagno, cmentarz i świątynia: przy krawędzi stoi to, co stawia zalesienie (gra.js) i woda.js, a dalej `sadz` dokłada drzewa, skały i krzaki, coraz bliżej siebie, aż na końcu jest jedna ciemna ściana.
   Jaskinia i nowe krainy (`rowno`): przy krawędzi jest czysty pas (CZYSTO), a za nim równa ściana, rzecz przy rzeczy, wzdłuż linii równoległej do krawędzi (`sciana`), i dopiero za nią gąszcz (autor, 2026-12-30: rzeczy „są tak losowo porozrzucane, że odbiera to grze estetyki”).
   Kamera staje przy krawędzi areny (`kamera`, `kadr`), a jej granice przesuwają się łagodnie (`tik`); jeden krok na klatkę robi gra.js.
   Jeden gradient ściemnia razem ziemię i dalekie rzeczy, od krawędzi na zewnątrz, bez stopni. Dalekie rzeczy (q.da) są namalowane raz, na gotowej podłodze (POD), więc nic nie kosztują w walce; bliskie rysują się co klatkę między figurkami, a ściemnia je ta sama miara (`obraz`).
   Odległość liczy się od pól, po których się chodzi, i to tych, które już leżą: gdzie dopiero spadnie następna arena, tam do tego czasu też jest ciemny gąszcz (q.gas, jak w lod.js).
   Miejsca zależą tylko od kształtu mapy, bez wspólnych losów gry. Ładuje się po lod.js i areny.js, a z gra.js korzysta dopiero w trakcie gry. */
const Skraj = (() => {
  const { odlK, los1, gl_, plotno } = Woda.silnik, S16 = 16, DALEKO = 122, OD = 34, DO = 390, KR = 200, ST = 8, MAX = 460; // DALEKO: od tej odległości rzecz jest namalowana na podłodze; OD, DO: gdzie gradient się zaczyna i kończy
  const CIEMNE = { 0: [26, 21, 46], 1: [16, 29, 36], 2: [24, 34, 50], 3: [26, 31, 35], 4: [18, 18, 40] }, NOWA = [27, 26, 34], kolor = () => zestaw === 0 && LASK ? LASK.ob : CIEMNE[zestaw] || NOWA; // tym mnoży się najdalsza ziemia
  const moc = d => gl_(OD, DO, d) ** .8, niebo = k => k.wy === 'przepasc', wlasna = k => Areny.bezTrawy(k) && !niebo(k); // wlasna: stół i sala komisji mają dookoła swoją podłogę

  /* ---------- jak daleko stąd do pola, po którym się chodzi ---------- */
  function pola(l) { const m = new Map(); for (const k of l) { const e = { k, x: hx(k.c), y: hy(k.j) }, id = floor(e.x / KR) + ',' + floor(e.y / KR); m.has(id) ? m.get(id).push(e) : m.set(id, [e]); } return m; }
  function najblizsze(m, x, y, war) { let n = MAX, naj = null; const a = floor(x / KR), b = floor(y / KR); for (let r = 0; r <= 3 && (r - 1) * KR < n; r++) for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) { if (max(abs(i - a), abs(j - b)) !== r) continue; const l = m.get(i + ',' + j); if (l) for (const e of l) { if (war && !war(e.k)) continue; const o = odlK(e.x - x, e.y - y); if (o < n) { n = o; naj = e.k; } } } return [n, naj]; }
  const odl_ = (m, x, y) => najblizsze(m, x, y)[0];
  /* Ta sama odległość na siatce co 12 jednostek, policzona raz przy budowie mapy: pola[e] zna pola etapów od zera do e, bo następne areny dopiero spadną. */
  function siatka_(lad) {
    const O = 12, E = max(...lad.map(k => k.et)) + 1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const k of lad) { x0 = min(x0, hx(k.c)); x1 = max(x1, hx(k.c)); y0 = min(y0, hy(k.j)); y1 = max(y1, hy(k.j)); } x0 -= 620; y0 -= 620; const W = Math.ceil((x1 + 620 - x0) / O), H = Math.ceil((y1 + 620 - y0) / O), D = new Float32Array(W * H).fill(MAX), pola = [], okna = [];
    for (let e = 0; e < E; e++) { let a0 = 1e9, b0 = 1e9, a1 = 0, b1 = 0; for (const k of lad) if (k.et === e) { const X = hx(k.c), Y = hy(k.j); for (let b = floor((Y - 84 - y0) / O); b <= (Y + 84 - y0) / O; b++) for (let a = floor((X - 110 - x0) / O); a <= (X + 110 - x0) / O; a++) { const o = odlK(x0 + a * O - X, y0 + b * O - Y), i = b * W + a; if (o < D[i]) D[i] = o; } a0 = min(a0, (X - x0) / O); a1 = max(a1, (X - x0) / O); b0 = min(b0, (Y - y0) / O); b1 = max(b1, (Y - y0) / O); }
      if (a1) { const M = 46; a0 = max(1, floor(a0) - M); b0 = max(1, floor(b0) - M); a1 = min(W - 2, floor(a1) + M); b1 = min(H - 2, floor(b1) + M); for (const [q, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) for (let b = q > 0 ? b0 : b1; b >= b0 && b <= b1; b += q) for (let a = z > 0 ? a0 : a1; a >= a0 && a <= a1; a += z) { const i = b * W + a, m = min(D[i - z] + O, D[i - q * W] + O, D[i - q * W - z] + O * 1.41); if (m < D[i]) D[i] = m; } }
      pola.push(D.slice()); okna.push([a0, b0, a1, b1]); }
    const od = (e, x, y) => { const A = pola[e], X = (x - x0) / O, Y = (y - y0) / O, a = max(0, min(W - 2, floor(X))), b = max(0, min(H - 2, floor(Y))), u = X - a, v = Y - b, i = b * W + a; return (A[i] * (1 - u) + A[i + 1] * u) * (1 - v) + (A[i + W] * (1 - u) + A[i + W + 1] * u) * v; };
    const linie = (e, P) => { // linia w stałej odległości od krawędzi, punkt po punkcie: po niej idzie równa ściana
      const A = pola[e], nast = new Map(), [a0, b0, a1, b1] = e < E - 1 ? okna[e] : [1, 1, W - 2, H - 2], pk = (a, b, c, d) => { const u = (P - A[b * W + a]) / (A[d * W + c] - A[b * W + a]); return [x0 + (a + (c - a) * u) * O, y0 + (b + (d - b) * u) * O]; }, id = p => round(p[0] * 4) + ',' + round(p[1] * 4);
      for (let b = b0; b < b1; b++) for (let a = a0; a < a1; a++) { const r = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]], w = r.map(([p, q]) => A[q * W + p] < P); if (w[0] === w[1] && w[1] === w[2] && w[2] === w[3]) continue; const we = [], wy = []; for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; if (w[i] !== w[n]) (w[i] ? wy : we).push(pk(...r[i], ...r[n])); } we.forEach((p, i) => nast.set(id(p), [p, wy[i] || wy[0]])); }
      const wyn = []; while (nast.size) { let [k, [p]] = nast.entries().next().value; const l = [p]; while (nast.has(k)) { const q = nast.get(k)[1]; nast.delete(k); l.push(q); k = id(q); } if (l.length > 12) wyn.push(l); } return wyn;
    };
    return { E, od, linie };
  }

  /* ---------- co gdzie stoi ---------- */
  const srodek = q => q.y - q.h * .42; // środek rzeczy na ekranie: od niego liczy się i ciemność, i gęstość
  /* Równa ściana (autor, 2026-12-30, o rzeczach za krawędzią: „same w sobie są fajne, ale są tak losowo porozrzucane, że odbiera to grze estetyki”): tam, gdzie za krawędzią jest pusta ziemia (jaskinia i nowe krainy),
     przy samej arenie nie stoi nic, a CZYSTO dalej zaczyna się ściana: rzecz przy rzeczy, wzdłuż linii równoległej do krawędzi. Tak samo działa bagno: czysta woda, a za nią drzewa. */
  const CZYSTO = 60, WZOR = [1, 2, 1, 0, 2]; // WZOR: kolejne rzeczy w pierwszym rzędzie ściany (0 duża, 1 średnia, 2 mała)
  const rowno = () => Lod.jest();
  function sadz(mapa, zb) {
    const lad = mapa.flatMap(p => [...p.kafle, ...p.dalej]), las = mapa.flatMap(p => p.las), SI = siatka_(lad), OST = SI.E - 1, P = pola(lad), LK = new Map(lad.map(k => [klucz(k.c, k.j), k])), GL = new Map(las.map(k => [klucz(k.c, k.j), k])), zi = lad.reduce((h, k) => Math.imul(h ^ (k.c * 64 + k.j), 16777619), 7) >>> 8, KO = 170, siatka = new Map(), ROW = rowno();
    const dodaj = q => { const id = floor(q.x / KO) + ',' + floor(srodek(q) / KO); siatka.has(id) ? siatka.get(id).push(q) : siatka.set(id, [q]); }, obok_ = (x, y) => { const l = [], a = floor(x / KO), b = floor(y / KO); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) l.push(...(siatka.get(i + ',' + j) || [])); return l; };
    const duze = mapa.map(p => p.ozd).filter(Boolean), wolne_ = mapa.wolne || [];
    if (ROW) for (const k of las) if (!wlasna(k)) k.oz = k.oz.filter(q => q.duzy || q.ozd);
    for (const k of las) for (const q of k.oz) { q.h ||= q.w * I['l_' + q.n].height / I['l_' + q.n].width; q.od = SI.od(q.gas ? max(0, q.gas.et - 1) : OST, q.x, srodek(q)); q.da = q.od >= DALEKO && !q.duzy && !q.ozd && !wlasna(k) ? 1 : 0; q.et = k.et; dodaj(q); }
    for (const k of las) for (const q of k.oz) if (q.da && obok_(q.x, srodek(q)).some(o => !o.da && o !== q && o.y < q.y && abs(o.x - q.x) < (o.w + q.w) * .4 && q.y - q.h * .9 < o.y)) q.da = 0; // rzecz z podłogi nie może stać przed rzeczą, która rysuje się nad podłogą
    const maski = {}, maska = n => maski[n] ||= sylwetka(n), T = teren(), listy = k => T && !Areny.bezTrawy(k) ? T.gaszcz : [DRZ, NIZ, KRZ].map(z => Object.entries(Areny.lista(z, k.wy)).filter(([n]) => !Areny.JEDNA.test(n)).map(([n, v]) => [n, v[0]]));
    const kolej = (l, t) => l.map(k => [los1(k.c + zi % 997, k.j, t), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const zajete = (x, y, s, w, h) => duze.some(o => y > o.y - 20 && y - h * .92 < o.y + 24 && abs(o.x - x) < (o.w + w) * .48) || wolne_.some(o => hypot(o.x - x, (s - o.y) * .9) < o.r + w * .4);
    const wlasciciel = (x, y, e) => { const k = GL.get(poleNa(x, y)); if (k && k.et <= e && !wlasna(k)) return k; let naj = null, od = 420; for (const q of las) if (q.et <= e && !wlasna(q)) { const o = hypot(hx(q.c) - x, hy(q.j) - y); if (o < od) { od = o; naj = q; } } return naj; }; // kafel lasu, z którym ta rzecz spada
    const wstaw = (q, e, K, odst, blisko) => { // q stoi, gdy leżą etapy 0..e; odst: tyle pustego miejsca zostaje do krawędzi
      let gas = null; const s = srodek(q); for (const [a, b] of maska(q.n)) { const X = q.x + a * q.w * q.l, Y = q.y + 8 - b * q.h; if (SI.od(e, X, Y) < odst) return 0; if (e < OST && SI.od(OST, X, Y) < blisko) { let f = e + 1; while (SI.od(f, X, Y) >= blisko) f++; const o = LK.get(poleNa(X, Y)), t = o && o.et === f ? o : najblizsze(P, X, Y, k => k.et === f)[1]; if (t && (!gas || t.et < gas.et || t.et === gas.et && t.op < gas.op)) gas = t; } }
      if (gas) q.gas = gas; if (T) q.woda = 1; q.od = SI.od(e, q.x, s); q.et = K.et; q.da = q.gs = 1; K.oz.push(q); K.zas = max(K.zas || 200, abs(q.x - hx(K.c)) + q.w / 2 + 40, abs(q.y - hy(K.j)) + q.h + 40); dodaj(q); return 1;
    };
    const PROG = ROW ? CZYSTO + 60 : DALEKO - 18;
    const proba = (k, K, nr, t, e) => { // jedna rzecz w okolicy pola k; K: pole lasu, z którym spada
      const R = q => los1(k.c * 31 + zi % 991, k.j, 9000 + nr * 1000 + t * 10 + q), L = listy(K), l = L[nr === 2 ? 2 : R(7) < .72 || !L[1].length ? 0 : 1]; if (!l || !l.length) return; const n0 = floor(R(4) * l.length), [n, w0] = l[n0], i = I['l_' + n]; if (!i) return;
      const w = w0 * (.78 + .3 * R(5)), h = w * i.height / i.width, q = { n, z: nr === 2 ? KRZ : DRZ, w, h, x: hx(k.c) + (R(1) - .5) * 160, y: hy(k.j) + (R(2) - .5) * 116 + h * .42, l: R(6) < .5 ? 1 : -1 }, s = srodek(q), d = SI.od(e, q.x, s); if (d < PROG) return;
      const gest = ROW ? .5 - .22 * gl_(PROG, PROG + 110, d) : (niebo(K) ? .92 : .74) - (niebo(K) ? .3 : .46) * gl_(DALEKO - 10, 290, d); for (const o of obok_(q.x, s)) { if (e < OST && o.et > e) continue; const dx = abs(o.x - q.x), a = hypot(dx, (srodek(o) - s) * 1.3); if (o.n === n && a < (ROW ? 130 - 50 * gl_(PROG, PROG + 80, d) : 170 - 90 * gl_(150, 320, d)) || a < (o.w + w) / 2 * (o.da ? gest : max(gest, .62))) return; if (!o.da && q.y > o.y - 4 && q.y - h * .9 < o.y + 6 && dx < (o.w + w) * .36) return; } // nic nie zasłania od przodu rzeczy, która rysuje się nad podłogą
      if (!zajete(q.x, q.y, s, w, h)) wstaw(q, e, K, ROW ? CZYSTO : 52, ROW ? CZYSTO : 20);
    };
    function sciana(e) { // pierwszy rząd: rzecz przy rzeczy wzdłuż linii równoległej do krawędzi. Etapy przed ostatnim dokładają tylko to, co stoi na miejscu następnych aren
      let nr = 0; const R = () => los1(zi, nr++, 733 + e), G = T.gaszcz.map((l, i) => l.length ? l : T.gaszcz[0]), byly = [], gr = (x, y) => { const a = SI.od(e, x + 30, y) - SI.od(e, x - 30, y), b = SI.od(e, x, y + 30) - SI.od(e, x, y - 30), l = hypot(a, b) || 1; return [a / l, b / l]; };
      const wez = z => { let naj = null, m = -1; for (const o of G[z]) { const i = byly.lastIndexOf(o[0]), s = (i < 0 ? 30 : min(30, byly.length - i)) + R() * 3; if (s > m) { m = s; naj = o; } } byly.push(naj[0]); const w = naj[1] * (.92 + .16 * R()), i = I['l_' + naj[0]]; return { n: naj[0], w, h: w * i.height / i.width }; }; // najdawniej użyta rzecz z tej grupy, więc obok siebie nie stoją dwie takie same
      for (const p of SI.linie(e, CZYSTO + 14)) { const S_ = [0]; for (let i = 1; i < p.length; i++) S_.push(S_[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = S_[S_.length - 1]; let j = 1; const pkt = s => { while (j < p.length - 1 && S_[j] < s) j++; const u = (s - S_[j - 1]) / (S_[j] - S_[j - 1] || 1); return [p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u]; };
        for (let s = 0, i = 0; s < L - 50; i++) { const q = wez(WZOR[i % WZOR.length]), [x0, y0] = pkt(s), [mx, my] = gr(x0, y0), sz = abs(my) * q.w + abs(mx) * q.h * .8, [x, y] = pkt(s + sz * .4), [nx, ny] = gr(x, y); s += sz * .72; if (e < OST && SI.od(OST, x, y) > CZYSTO + 4) continue;
          const d = CZYSTO + abs(nx) * q.w * .46 + abs(ny) * q.h * .46 - SI.od(e, x, y); q.l = R() < .5 ? 1 : -1; q.z = DRZ; q.x = x + nx * d; q.y = y + ny * d + q.h * .42; const K = wlasciciel(q.x, srodek(q), e); if (!K) continue;
          if (zajete(q.x, q.y, srodek(q), q.w, q.h) || obok_(q.x, srodek(q)).some(o => !(e < OST && o.et > e) && hypot(o.x - q.x, (srodek(o) - srodek(q)) * 1.2) < (o.w + q.w) * (o.n === q.n ? .5 : .24))) continue; for (let t = 0; t < 9 && !wstaw(q, e, K, CZYSTO - 2, CZYSTO); t++) { q.x += nx * 9; q.y += ny * 9; } } }
    }
    if (ROW) for (let e = OST; e >= 0; e--) sciana(e);
    for (const [nr, ile] of [[0, 10], [2, 12]]) { for (const k of kolej(las, nr)) if (!wlasna(k)) for (let t = 0; t < ile; t++) proba(k, k, nr, t, OST);
      for (const k of kolej(lad.filter(k => k.et > 0), nr + 5)) { const K = wlasciciel(hx(k.c), hy(k.j), k.et - 1); if (K) for (let t = 0; t < ile; t++) proba(k, K, nr, 100 + t, k.et - 1); } } // miejsce następnej areny
    for (const k of las) for (const q of k.oz) if (q.da) maly(q.n);
  }
  const maly = n => { const i = I['l_' + n + '_1'] || I['l_' + n]; return I['l_' + n + '_d'] ||= filtr(i, '#000', 0, i.width > 200 ? .5 : 1); }; // daleko wystarczy połowa rozmiaru; zawsze płótno, bo zwykłe obrazki przeglądarka przy takiej liczbie rozpakowuje w kółko od nowa

  /* ---------- bliskie rzeczy: tak samo ciemne jak ziemia, na której stoją ---------- */
  let lezy = null, ile = -1, czyje = null, sw = null, swZ = -1;
  function odswiez() { if (czyje === S && ile === S.kafle.size) return; czyje = S; ile = S.kafle.size; lezy = pola([...S.kafle.values()].filter(k => !k.mur)); }
  function obraz(q, k) {
    odswiez(); const p1 = I['l_' + q.n + '_1'] || I['l_' + q.n]; if (q.duzy || q.ozd || wlasna(k)) return p1; if (q.lz !== lezy) { q.lz = lezy; q.cel = .92 * moc(odl_(lezy, q.x, srodek(q))); q.ci ??= q.cel; } q.ci += (q.cel - q.ci) * .08; const s = round(q.ci * ST); if (!s) return p1; const id = 'l_' + q.n + '_c' + s; return I[id] ||= filtr(p1, `rgb(${kolor()})`, s / ST, p1.width > 200 ? .5 : 1);
  }

  /* ---------- dalekie rzeczy i gradient: na gotowej podłodze ---------- */
  function dalekie(kaf, wi) {
    const l = []; for (const k of kaf) { if (!k.mur || k.stan === 'spada' && k.t < 0) continue; const x = hx(k.c), y = hy(k.j), [z, al] = lot(k); if (k.gl > 1 && !teren()?.tu(k)) l.push([y + 42, () => { g.globalAlpha = al * .62; g.drawImage(mgla, x - 135, y - 48 - z, 270, 140); }]); /* mgła między rzędami drzew */
      if (k.oz) for (const q of k.oz) { if (!q.da) continue; const jest = q.gas ? Lod.zostaje(q) : 1; if (jest && wi(q.x, q.y - q.h / 2, max(q.w, q.h) / 2)) l.push([q.y, () => { const i = maly(q.n); g.save(); g.globalAlpha = al * jest; g.translate(q.x, q.y - z); g.scale(q.l, 1); g.drawImage(i, -q.w / 2, 8 - q.h, q.w, q.h); g.restore(); }]); } }
    l.sort((a, b) => a[0] - b[0]); for (const q of l) q[1](); g.globalAlpha = 1; gradient();
  }
  function swiatlo() { if (sw && swZ === zestaw) return sw; swZ = zestaw; const K = kolor(), w = 2 * Math.ceil((DO + 85) / S16) + 1, h = 2 * Math.ceil((DO + 58) / S16) + 1, i = new ImageData(w, h); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const p = moc(odlK((a - (w - 1) / 2) * S16, (b - (h - 1) / 2) * S16)), o = (b * w + a) * 4; K.forEach((v, n) => { i.data[o + n] = 255 - (255 - v) * p; }); i.data[o + 3] = 255; } sw = plotno(w, h); sw.getContext('2d').putImageData(i, 0, 0); return sw; }
  let pl = null;
  function gradient() { // wokół każdego pola, które już leży, jest jasno; gdzie sięga kilka pól, liczy się najbliższe
    const m = g.getTransform(), x = -m.e / m.a, y = -m.f / m.d, w = g.canvas.width / m.a, h = g.canvas.height / m.d, X = floor(x / S16) - 1, Y = floor(y / S16) - 1, a = Math.ceil(w / S16) + 3, b = Math.ceil(h / S16) + 3, i = swiatlo(); if (!pl || pl.width !== a || pl.height !== b) pl = plotno(a, b);
    const k = pl.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.fillStyle = `rgb(${kolor()})`; k.fillRect(0, 0, a, b); k.globalCompositeOperation = 'lighten';
    for (const q of S.kafle.values()) { if (q.mur && !wlasna(q)) continue; const X_ = hx(q.c), Y_ = hy(q.j); if (X_ < x - 450 || X_ > x + w + 450 || Y_ < y - 420 || Y_ > y + h + 420) continue; const t = q.stan === 'lezy' ? 1 : max(0, min(1, q.t / .3)); if (!t) continue; k.globalAlpha = t; k.drawImage(i, X_ / S16 - X - (i.width - 1) / 2, Y_ / S16 - Y - (i.height - 1) / 2); }
    g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'low'; g.drawImage(pl, X * S16 - S16 / 2, Y * S16 - S16 / 2, a * S16, b * S16); g.restore();
  }
  /* ---------- kamera staje przy krawędzi areny ---------- */
  /* Autor, 2026-12-30: „żeby jak mag jest przy krawędzi, to żeby kamera przestała trzymać maga po środku”. Kadr nie wyjeżdża dalej niż BOK za arenę (u góry i u dołu trochę więcej, bo tam są paski i kciuk), a mag i tak nigdy nie chowa się pod nimi.
     Po walce kadr obejmuje też drogę i następną arenę, więc kamera znowu idzie za magiem. */
  const BOK = 50, GORA = 135, DOL = 105; let ram = null, czyj = null, akt = null; // ram: gdzie kadr ma się zatrzymywać, akt: to samo, ale przesuwa się tam łagodnie, więc kamera nie szarpie przy wejściu na arenę
  function kadr(m) { const k = S.kafle.get(poleNa(m.x, m.y)); if (!k || k.mur) return czyj === S ? ram : null; const p = S.mapa[k.et], n = S.mapa[k.et + 1], otw = p.stan === 'gotowe' || k.kor, id = k.et + (otw ? n && n.stan !== 'czeka' ? 'n' : 'g' : ''); if (czyj === S && ram && ram.id === id) return ram;
    const l = otw ? [...p.kafle, ...p.dalej, ...(n && n.stan !== 'czeka' ? n.kafle : [])] : p.kafle, X = l.map(q => hx(q.c)), Y = l.map(q => hy(q.j)); if (czyj !== S) akt = null; czyj = S; return ram = { id, a: min(...X) - 85, b: max(...X) + 85, c: min(...Y) - 58 - (p.ozd && p.ozd.duzy ? 150 : 0), d: max(...Y) + 58 }; }
  function tik(dt) { const r = S.mag && kadr(S.mag); if (!r) return; if (!akt) akt = { ...r }; const q = 1 - exp(-2.4 * dt); for (const n of 'abcd') akt[n] += (r[n] - akt[n]) * q; }
  function kamera(x, y, m) {
    const r = kadr(m) && akt; if (!r) return [x, y]; const W = wid.w / 2, H = wid.h / 2, w = (a, b, v) => a > b ? (a + b) / 2 : max(a, min(b, v)); x = w(r.a - BOK + W, r.b + BOK - W, x); y = w(r.c - GORA + H + 26, r.d + DOL - H + 26, y);
    return [max(m.x - W + 78, min(m.x + W - 78, x)), max(m.y - H + 170, min(m.y + H - 175, y))];
  }
  return { rowno, kamera, tik, sadz, obraz, dalekie, _: { moc, odl_, pola, siatka_ } };
})();
