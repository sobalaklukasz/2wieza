'use strict';
/* Za krawędzią mapy: im dalej, tym gęściej i ciemniej (autor, 2026-12-30: „na mapach poza krawędzią zrób, żeby elementy były gęściej, im dalej są od krawędzi mapy, i niech będą ciemniejsze, im dalej, może gradient wyciemniający”).
   Tuż przy krawędzi zostaje luźno, tak jak stawia zalesienie (gra.js), woda.js i lod.js. Dopiero dalej `sadz` dokłada drzewa, skały i krzaki, coraz bliżej siebie, aż na końcu jest jedna ciemna ściana.
   Jeden gradient ściemnia razem ziemię i dalekie rzeczy, od krawędzi na zewnątrz, bez stopni. Dalekie rzeczy (q.da) są namalowane raz, na gotowej podłodze (POD), więc nic nie kosztują w walce; bliskie rysują się co klatkę między figurkami, a ściemnia je ta sama miara (`obraz`).
   Odległość liczy się od pól, po których się chodzi, i to tych, które już leżą: gdzie dopiero spadnie następna arena, tam do tego czasu też jest ciemny gąszcz (q.gas, jak w lod.js).
   Miejsca zależą tylko od kształtu mapy, bez wspólnych losów gry. Ładuje się po lod.js i areny.js, a z gra.js korzysta dopiero w trakcie gry. */
const Skraj = (() => {
  const { odlK, los1, gl_, plotno } = Woda.silnik, S16 = 16, DALEKO = 122, OD = 34, DO = 390, KR = 200, ST = 8, MAX = 460; // DALEKO: od tej odległości rzecz jest namalowana na podłodze; OD, DO: gdzie gradient się zaczyna i kończy
  const CIEMNE = { 0: [26, 21, 46], 1: [16, 29, 36], 2: [24, 34, 50], 3: [26, 31, 35], 4: [18, 18, 40] }, NOWA = [27, 26, 34], kolor = () => CIEMNE[zestaw] || NOWA; // tym mnoży się najdalsza ziemia
  const moc = d => gl_(OD, DO, d) ** .8, niebo = k => k.wy === 'przepasc', wlasna = k => Areny.bezTrawy(k) && !niebo(k); // wlasna: stół i sala komisji mają dookoła swoją podłogę

  /* ---------- jak daleko stąd do pola, po którym się chodzi ---------- */
  function pola(l) { const m = new Map(); for (const k of l) { const e = { k, x: hx(k.c), y: hy(k.j) }, id = floor(e.x / KR) + ',' + floor(e.y / KR); m.has(id) ? m.get(id).push(e) : m.set(id, [e]); } return m; }
  function odl_(m, x, y, war) { let n = MAX; const a = floor(x / KR), b = floor(y / KR); for (let r = 0; r <= 3 && (r - 1) * KR < n; r++) for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) { if (max(abs(i - a), abs(j - b)) !== r) continue; const l = m.get(i + ',' + j); if (l) for (const e of l) { if (war && !war(e.k)) continue; const o = odlK(e.x - x, e.y - y); if (o < n) n = o; } } return n; }

  /* ---------- co gdzie stoi ---------- */
  const srodek = q => q.y - q.h * .42; // środek rzeczy na ekranie: od niego liczy się i ciemność, i gęstość
  function sadz(mapa, zb) {
    const lad = mapa.flatMap(p => [...p.kafle, ...p.dalej]), las = mapa.flatMap(p => p.las), P = pola(lad), LK = new Map(lad.map(k => [klucz(k.c, k.j), k])), zi = lad.reduce((h, k) => Math.imul(h ^ (k.c * 64 + k.j), 16777619), 7) >>> 8, KO = 170, siatka = new Map();
    const dodaj = q => { const id = floor(q.x / KO) + ',' + floor(srodek(q) / KO); siatka.has(id) ? siatka.get(id).push(q) : siatka.set(id, [q]); }, obok_ = (x, y) => { const l = [], a = floor(x / KO), b = floor(y / KO); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) l.push(...(siatka.get(i + ',' + j) || [])); return l; };
    const duze = mapa.map(p => p.ozd).filter(Boolean), wolne_ = mapa.wolne || [];
    for (const k of las) for (const q of k.oz) { q.h ||= q.w * I['l_' + q.n].height / I['l_' + q.n].width; q.od = q.gas ? odl_(P, q.x, srodek(q), o => o.et < q.gas.et) : odl_(P, q.x, srodek(q)); q.da = q.od >= DALEKO && !q.duzy && !q.ozd && !wlasna(k) ? 1 : 0; dodaj(q); }
    const maski = {}, maska = n => maski[n] ||= sylwetka(n), T = teren(), listy = k => T && !Areny.bezTrawy(k) ? T.gaszcz : [DRZ, NIZ, KRZ].map(z => Object.entries(Areny.lista(z, k.wy)).map(([n, v]) => [n, v[0]]));
    const zas = q => q.x - q.w * .42, kolej = (l, t) => l.map(k => [los1(k.c + zi % 997, k.j, t), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const proba = (k, K, nr, t, war) => { // jedna rzecz w okolicy pola k; K: pole lasu, z którym spada
      const R = q => los1(k.c * 31 + zi % 991, k.j, 9000 + nr * 1000 + t * 10 + q), L = listy(K), l = L[nr === 2 ? 2 : R(7) < .72 || !L[1].length ? 0 : 1]; if (!l || !l.length) return; const n0 = floor(R(4) * l.length), [n, w0] = l[n0], i = I['l_' + n]; if (!i) return;
      const w = w0 * (.78 + .3 * R(5)), h = w * i.height / i.width, q = { n, z: nr === 2 ? KRZ : DRZ, w, h, x: hx(k.c) + (R(1) - .5) * 160, y: hy(k.j) + (R(2) - .5) * 116 + h * .42, l: R(6) < .5 ? 1 : -1 }, s = srodek(q), d = odl_(P, q.x, s, war); if (d < DALEKO - 18) return;
      const gest = (niebo(K) ? .92 : .74) - (niebo(K) ? .3 : .46) * gl_(DALEKO - 10, 290, d); for (const o of obok_(q.x, s)) { const dx = abs(o.x - q.x), a = hypot(dx, (srodek(o) - s) * 1.3); if (o.n === n && a < 170 - 90 * gl_(150, 320, d) || a < (o.w + w) / 2 * (o.da ? gest : max(gest, .62))) return; if (!o.da && q.y > o.y - 4 && q.y - h * .9 < o.y + 6 && dx < (o.w + w) * .36) return; } // nic nie zasłania od przodu rzeczy, która rysuje się nad podłogą
      if (duze.some(o => q.y > o.y - 20 && q.y - h * .92 < o.y + 24 && abs(o.x - q.x) < (o.w + w) * .48) || wolne_.some(o => hypot(o.x - q.x, (s - o.y) * .9) < o.r + w * .4)) return;
      let gas = null; for (const [a, b] of maska(n)) { const X = q.x + a * w * q.l, Y = q.y + 8 - b * h, id = poleNa(X, Y), o = LK.get(id); if (o) { if (!war || war(o)) return; if (!gas || o.et < gas.et || o.et === gas.et && o.op < gas.op) gas = o; } if (odl_(P, X, Y, war) < 52) return; }
      if (gas) q.gas = gas; if (T) q.woda = 1; q.od = d; q.da = q.gs = 1; K.oz.push(q); K.zas = max(K.zas || 200, abs(q.x - hx(K.c)) + w / 2 + 40, abs(q.y - hy(K.j)) + h + 40); dodaj(q);
    };
    for (const [nr, ile] of [[0, 10], [2, 12]]) { for (const k of kolej(las, nr)) if (!wlasna(k)) for (let t = 0; t < ile; t++) proba(k, k, nr, t);
      for (const k of kolej(lad.filter(k => k.et > 0), nr + 5)) { let K = null, od = 420; const x = hx(k.c), y = hy(k.j); for (const q of las) if (q.et < k.et && !wlasna(q)) { const o = hypot(hx(q.c) - x, hy(q.j) - y); if (o < od) { od = o; K = q; } } if (K) for (let t = 0; t < ile; t++) proba(k, K, nr, 100 + t, o => o.et < k.et); } } // miejsce następnej areny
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
    const l = [], op = S.wst && S.wst.op; for (const k of kaf) { if (!k.mur || k.stan === 'spada' && k.t < 0) continue; const x = hx(k.c), y = hy(k.j), [z, al] = lot(k); if (k.gl > 1 && !teren()?.tu(k)) l.push([y + 42, () => { g.globalAlpha = al * .62; g.drawImage(mgla, x - 135, y - 48 - z, 270, 140); }]); /* mgła między rzędami drzew */
      if (k.oz) for (const q of k.oz) { if (!q.da) continue; const jest = q.gas ? Lod.zostaje(q) : 1; if (jest && wi(q.x, q.y - q.h / 2, max(q.w, q.h) / 2)) l.push([q.y, () => { const i = maly(q.n); g.save(); g.globalAlpha = al * jest; g.translate(q.x, q.y - z); g.scale(q.l, 1); g.drawImage(i, -q.w / 2, 8 - q.h, q.w, q.h); g.restore(); }]); } }
    l.sort((a, b) => a[0] - b[0]); for (const q of l) q[1](); g.globalAlpha = 1; if (!op) gradient();
  }
  function swiatlo() { if (sw && swZ === zestaw) return sw; swZ = zestaw; const K = kolor(), w = 2 * Math.ceil((DO + 85) / S16) + 1, h = 2 * Math.ceil((DO + 58) / S16) + 1, i = new ImageData(w, h); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const p = moc(odlK((a - (w - 1) / 2) * S16, (b - (h - 1) / 2) * S16)), o = (b * w + a) * 4; K.forEach((v, n) => { i.data[o + n] = 255 - (255 - v) * p; }); i.data[o + 3] = 255; } sw = plotno(w, h); sw.getContext('2d').putImageData(i, 0, 0); return sw; }
  let pl = null;
  function gradient() { // wokół każdego pola, które już leży, jest jasno; gdzie sięga kilka pól, liczy się najbliższe
    const m = g.getTransform(), x = -m.e / m.a, y = -m.f / m.d, w = g.canvas.width / m.a, h = g.canvas.height / m.d, X = floor(x / S16) - 1, Y = floor(y / S16) - 1, a = Math.ceil(w / S16) + 3, b = Math.ceil(h / S16) + 3, i = swiatlo(); if (!pl || pl.width !== a || pl.height !== b) pl = plotno(a, b);
    const k = pl.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.fillStyle = `rgb(${kolor()})`; k.fillRect(0, 0, a, b); k.globalCompositeOperation = 'lighten';
    for (const q of S.kafle.values()) { if (q.mur && !wlasna(q)) continue; const X_ = hx(q.c), Y_ = hy(q.j); if (X_ < x - 450 || X_ > x + w + 450 || Y_ < y - 420 || Y_ > y + h + 420) continue; const t = q.stan === 'lezy' ? 1 : max(0, min(1, q.t / .3)); if (!t) continue; k.globalAlpha = t; k.drawImage(i, X_ / S16 - X - (i.width - 1) / 2, Y_ / S16 - Y - (i.height - 1) / 2); }
    g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'low'; g.drawImage(pl, X * S16 - S16 / 2, Y * S16 - S16 / 2, a * S16, b * S16); g.restore();
  }
  return { sadz, obraz, dalekie, _: { moc, odl_, pola } };
})();
