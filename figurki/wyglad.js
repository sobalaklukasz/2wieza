'use strict';
/* Czytelność walki (autor, 2026-12-29: „zrób wszystkie wizualne zmiany, które polecasz”): wybuch leży pod figurkami, ciemniej jest dalej od maga, monety są złote, znaki stanów małe, kości na tacy.
   Same obrazki, żadnych zasad. Woła to gra.js, krainy.js i stol.js; pasek drogi i ciemniejszy stół są w styl.css. Ładuje się przed gra.js, a z niej korzysta dopiero w trakcie gry. */
const Wyglad = (() => {
  /* ---------- wybuch: leży na ziemi, trwa krócej, a jego światło pada na figurki ---------- */
  const TEMPO = 1.35;
  function wybuch(k) {
    const z = k.z ??= random() < .5 ? -1 : 1, f = min(1, k.t / (k.d || .58) * TEMPO); if (f >= 1) return; const n = f < .1 ? 1 : f < .42 ? 2 : f < .72 ? 3 : 4, i = I['ogw' + n], w = k.r * 2.25 * (n === 1 ? 1.2 : n === 2 ? .82 + .5 * (f - .1) : 1), h = w * i.height / i.width;
    blaskP(k.x, k.y, k.r * 1.7, '#ff9a3a', (1 - f) * .75); g.save(); g.globalAlpha = (n === 4 ? (1 - f) / .28 : n === 3 ? .72 : 1) * .94; g.translate(k.x, k.y); g.scale(z, 1); g.drawImage(i, -w / 2, -h * 225 / 330, w, h); g.restore();
  }
  function zar(f) { // jak mocno ogień oświetla tę figurkę, 0–1
    let m = 0; for (const k of S.kregi) { if (/uwaga|slad|lod/.test(k.typ) || k.re) continue; m = max(m, (1 - hypot(f.x - k.x, (f.y - k.y) * 1.6) / (k.r * 1.7)) * (1 - min(1, k.t / (k.d || .58) * TEMPO))); } return min(1, m * 1.5);
  }
  function swieci(n) { // pomarańczowa kopia figurki, o połowę mniejsza, żeby nie zajmowała pamięci telefonu
    if (n.zr) return n.zr; const q = filtr(n.n, '#ff7a1a', .62), c = document.createElement('canvas'); c.width = Math.ceil(q.width / 2); c.height = Math.ceil(q.height / 2); c.getContext('2d').drawImage(q, 0, 0, c.width, c.height); return n.zr = c;
  }

  /* ---------- światło: najjaśniej jest tam, gdzie stoi mag ---------- */
  const ZIEMIA = ['#c4ccda', '#f0f0f0', '#cad7e8', '#eeeef3', '#dedae0'], SCIANY = [[0, .2, .42, .64, .82], [0, .1, .37, .62, .8], [0, .24, .45, .66, .82]], CIEN = [[.2, .62], [.18, .6], [.1, .48], [.18, .6], [.18, .6]]; /* v235: autor „za mocno to poszło, szczególnie w zimowej krainie”, więc przyciemnienie jest o połowę słabsze; CIEN: w połowie drogi i na brzegu ekranu */ // kolejno krainy; ściany tylko tam, gdzie były za jasne
  const kraj = (nr, { ziemia, cien } = {}) => { ZIEMIA[nr] = ziemia; CIEN[nr] = cien; }; // barwy nowej krainy (nowekr.js)
  const sciany = nr => SCIANY[nr] && { rzeczy: SCIANY[nr], ziemia: [0, .05, .43, .68, .86] }, mag = () => Duo.ja || S.mag;
  function mrok(k) { const m = !k.mur && !k.wy && ZIEMIA[zestaw]; if (!m) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = m; g.fill(HEKS); g.globalCompositeOperation = 'source-over'; }
  function podMagiem() { const m = mag(); if (!m || m.pada) return; g.save(); g.globalCompositeOperation = 'lighter'; blaskP(m.x, m.y, 150, '#ffd9a0', .2); g.restore(); }
  function swiatlo(w, h, tx, ty) { const m = mag(), x = m.x + tx, y = m.y - 30 + ty, q = g.createRadialGradient(x, y, 120, x, y, hypot(w, h) * .62), kol = zestaw === 0 ? LASK ? LASK.w : '18,9,44' : '5,4,20', [c1, c2] = CIEN[zestaw] || CIEN[1]; q.addColorStop(0, `rgba(${kol},0)`); q.addColorStop(.45, `rgba(${kol},${c1})`); q.addColorStop(1, `rgba(${kol},${c2})`); g.fillStyle = q; g.fillRect(0, 0, w, h); }

  /* ---------- monety: złote jak ta w liczniku, z lekkim blaskiem ---------- */
  const zlote = {}, ZL = [[0, 34, 14, 4], [.22, 92, 44, 8], [.42, 196, 112, 18], [.62, 250, 184, 46], [.82, 255, 228, 128], [1, 255, 250, 214]]; // jasność oryginału -> kolor
  function zlota(n) {
    if (zlote[n]) return zlote[n]; const i = I['moneta' + n], c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); const d = k.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let j = 0; j < p.length; j += 4) if (p[j + 3]) { const l = min(1, max(0, ((p[j] * .3 + p[j + 1] * .59 + p[j + 2] * .11) / 255 - .1) * 1.5)); let a = 1; while (a < ZL.length - 1 && ZL[a][0] < l) a++; const A = ZL[a - 1], B = ZL[a], u = (l - A[0]) / (B[0] - A[0]); for (let e = 0; e < 3; e++) p[j + e] = A[e + 1] + (B[e + 1] - A[e + 1]) * u; } k.putImageData(d, 0, 0); return zlote[n] = c;
  }
  function moneta(q, lista) {
    const i = zlota(q.ile), w = 29, h = w * 100 / 84; if (q.z < 4) blaskP(q.x, q.y - 2, w * .95, '#ffc34a', .36);
    lista.push([q.y, () => { g.drawImage(i, q.x - w / 2, q.y - q.z - h * .84, w, h); const u = (S.t * .55 + q.x * .013 + q.y * .007) % 1, b = u >= 0 && u < .16 && laz('blysk'); if (!b) return; const r = 15.3 * sin(u / .16 * PI); g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(b, q.x + w * .2 - r, q.y - q.z - h * (.42 + .12 * q.ile) - r, r * 2, r * 2); g.restore(); }]); // co jakiś czas błyśnie
  }

  /* ---------- taca na kości: rama i aksamit półki, tylko bez przegródek ---------- */
  let tac = null; function taca() { if (tac) return tac; const i = laz('sk_polka'); if (!i) return null; const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); for (const y of [178, 318]) k.drawImage(i, 62, 100, 636, 60, 62, y, 636, 60); return tac = c; }

  return { wybuch, zar, swieci, kraj, sciany, mrok, podMagiem, swiatlo, moneta, taca };
})();
