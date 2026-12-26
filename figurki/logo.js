'use strict';
/* Tytuł WIZZZRD z malowanych liter. Ruszają się tylko trzy litery Z, czyli trzy różdżki maga: pierwsza płonie, po środkowej chodzi prąd, trzecia zamarza i sypie śniegiem.
   Litery są w g/logo.webp jedna obok drugiej: [x w pliku, x w napisie, y w napisie, szerokość, wysokość, obrys]. */
const Logo = (() => {
  const [LW, LH, LIT] = [1100,301,[[0,0,54,286,247,[97,54,70,63,43,75,16,88,2,115,1,142,19,142,34,160,43,187,48,215,56,242,57,269,60,296,87,296,114,291,129,272,137,245,149,270,160,297,187,293,214,286,218,259,224,232,235,205,242,178,252,151,255,124,267,102,268,80,241,61,214,68,188,89,192,109,204,122,192,149,177,139,163,111,143,97,124,124,109,151,99,127,95,100,109,99,121,77]],[290,232,86,113,208,[327,87,315,89,303,91,291,93,278,97,266,103,256,110,256,122,257,135,254,147,256,159,257,171,257,184,257,196,256,208,255,220,254,233,251,245,240,257,234,269,236,282,239,292,251,290,263,288,276,286,288,285,300,284,312,284,325,272,333,260,333,248,329,236,327,223,326,211,325,199,326,187,326,174,327,162,329,150,330,138,329,125,334,113,339,101,341,89]],[407,311,83,183,212,[364,84,346,97,339,104,330,123,333,134,335,153,349,172,365,168,379,153,384,163,372,182,359,201,347,220,334,239,334,258,321,277,326,284,344,292,363,284,382,280,401,279,420,281,439,284,458,292,475,281,486,262,492,243,490,224,481,205,462,193,454,211,435,218,432,205,443,186,455,167,468,148,481,129,491,110,479,92,460,93,441,95,422,95,403,94,384,91]],[594,463,0,172,199,[498,0,480,14,468,32,469,50,470,68,483,85,501,91,510,73,527,72,516,90,504,108,491,126,478,144,468,162,467,180,484,189,502,184,520,181,538,181,556,182,574,186,592,193,611,191,623,173,631,161,631,149,631,131,629,113,618,103,602,103,592,121,574,122,578,107,589,89,601,71,615,53,631,35,626,16,608,9,590,12,572,12,554,13,536,11,518,8]],[770,611,83,176,212,[656,84,637,99,631,118,632,137,633,157,644,175,657,164,674,153,673,167,660,186,647,206,633,226,621,245,612,265,616,284,635,287,654,282,674,280,693,279,713,281,732,286,752,293,770,291,769,277,771,257,781,238,784,218,780,199,777,207,760,194,748,205,732,217,719,211,730,191,742,172,757,152,770,134,772,115,771,96,755,92,736,94,716,95,697,95,677,91]],[950,766,83,179,217,[855,84,838,88,820,91,802,92,784,90,772,96,773,114,772,132,776,150,777,168,778,186,782,204,785,221,782,239,772,257,769,275,778,291,796,288,814,286,832,284,850,285,857,273,873,289,890,297,908,295,919,285,925,267,937,249,941,231,935,213,929,217,911,214,902,219,894,201,910,185,920,167,925,149,928,140,930,144,926,126,921,124,910,106,892,92,874,86]],[1133,914,82,186,216,[930,83,917,95,919,110,926,125,930,140,931,154,931,169,931,184,931,199,936,213,941,228,940,243,933,258,923,273,920,287,929,296,944,293,959,292,973,292,988,292,1003,294,1018,296,1033,294,1047,286,1062,273,1073,258,1083,243,1089,229,1095,214,1097,199,1099,184,1097,170,1093,155,1085,140,1076,125,1064,110,1050,100,1035,91,1020,87,1005,83,991,83,976,86,961,90,946,90]]]];
  const { sin, cos, min, random, PI, floor, hypot, atan2 } = Math, los = (a, b) => a + random() * (b - a), OG = 2, PR = 3, LO = 4, GORA = 150, BOK = 60, DOL = 90;
  const obr = new Image(); obr.src = 'g/logo.webp?v=48'; const jez = [2, 3, 4].map(n => { const i = new Image(); i.src = 'g/plomien' + n + '.webp?v=48'; return i; }); const plat = new Image(); plat.src = 'g/sniezynki.webp?v=48'; // trzy małe języki ognia i osiem płatków śniegu
  let gotowe = null; // litery stoją, ruszają się tylko efekty, więc przy ograniczonym ruchu nic się nie zmienia
  const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function przygotuj() { // litery zgaszone i podkolorowane robimy raz
    const kol = (i, k, moc, grad) => { const [sx, , , w, h] = LIT[i], c = plotno(w, h), g = c.getContext('2d'); g.drawImage(obr, sx, 0, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; if (grad) { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, k); q.addColorStop(1, grad); g.fillStyle = q; } else g.fillStyle = k; g.globalAlpha = moc; g.fillRect(0, 0, w, h); return c; };
    const zmien = (i, R, m1, m2) => { // złoto zamienia się w lód albo w żar: jasność zostaje, zmienia się kolor
      const [sx, , , w, h] = LIT[i], c = plotno(w, h), g = c.getContext('2d'); g.drawImage(obr, sx, 0, w, h, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), p = d.data;
      for (let n = 0; n < p.length; n += 4) { if (!p[n + 3]) continue; const zl = p[n] - p[n + 2] > 40, v = min(1, (p[n] * .45 + p[n + 1] * .45 + p[n + 2] * .1) / 255 * (zl ? m1 : m2)); let q = 1; while (q < 4 && v > R[q][0]) q++; const a = R[q - 1], b = R[q], f = (v - a[0]) / (b[0] - a[0]); for (let m = 0; m < 3; m++) p[n + m] = a[m + 1] + (b[m + 1] - a[m + 1]) * f; }
      g.putImageData(d, 0, 0); return c; };
    const kula = (a, b) => { const c = plotno(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, a); q.addColorStop(.35, b); q.addColorStop(1, b.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return c; };
    gotowe = { ciemne: LIT.map((_, i) => kol(i, '#0a0820', .8)), zar: zmien(OG, [[0, 34, 6, 12], [.3, 124, 18, 14], [.55, 204, 48, 18], [.78, 246, 116, 40], [1, 255, 226, 150]], 1.2, .95), bialy: zmien(OG, [[0, 90, 14, 10], [.3, 206, 48, 14], [.55, 255, 122, 30], [.78, 255, 204, 96], [1, 255, 250, 220]], 1.25, 1.1), mroz: zmien(LO, [[0, 14, 26, 70], [.3, 36, 92, 176], [.55, 92, 178, 238], [.8, 190, 234, 255], [1, 255, 255, 255]], 1.28, 1.1), lunaZ: null };
    { /* rozgrzana litera: od góry jaśniejsza, ku dołowi stygnie; wokół niej miękka czerwona poświata */
      const [, , , w, h] = LIT[OG], b = gotowe.bialy.getContext('2d'), q = b.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#000'); q.addColorStop(.45, '#0009'); q.addColorStop(1, '#0002'); b.globalCompositeOperation = 'destination-in'; b.fillStyle = q; b.fillRect(0, 0, w, h);
      const c = plotno(w + 120, h + 120), g = c.getContext('2d'); g.shadowColor = '#ff4a18'; g.shadowBlur = 26; g.drawImage(gotowe.zar, 60, 60); gotowe.lunaZ = c;
    }
  }
  function nowe(e) { // jeden napis na jednym ekranie
    const c = plotno(8, 8); c.setAttribute('aria-hidden', 'true'); e.append(c); const g = c.getContext('2d');
    const L = LIT.map(() => ({ swieci: 0, jasno: 0 })); let t = 0, bylo = 0, iskry = [], luki = [], snieg = [], nast = 0, sz = 0, id = 0, pali = 0;
    const pkt = (i, n) => { const p = LIT[i][5], k = ((n % (p.length / 2)) + p.length / 2) % (p.length / 2) * 2; return [p[k], p[k + 1]]; }, ile = i => LIT[i][5].length / 2;
    function lamana(p) { // prąd idzie po krawędzi litery: łamana między kolejnymi punktami obrysu i kilka krótkich odnóg w bok
      if (p.l && p.z > 0) return; p.z = .05; const [, x0, y0, w, h] = LIT[PR], sx = x0 + w / 2, sy = y0 + h / 2; p.l = []; p.od = [];
      if (p.wsk) { const [ax, ay] = pkt(PR, floor(p.n)), [bx, by] = pkt(PR, floor(p.wsk)), l = hypot(bx - ax, by - ay) || 1, N = Math.ceil(l / 10); for (let i = 0; i <= N; i++) { const f = i / N, o = i && i < N ? los(-6, 6) : 0; p.l.push([ax + (bx - ax) * f - (by - ay) / l * o, ay + (by - ay) * f + (bx - ax) / l * o]); } return; } // skok wprost przez literę
      for (let i = 0; i <= p.ile * 3; i++) { const n = p.n + p.k * i / 3, q = floor(n), f = n - q, [ax, ay] = pkt(PR, q), [bx, by] = pkt(PR, q + 1), x = ax + (bx - ax) * f, y = ay + (by - ay) * f, o = los(-4, 6), l = hypot(x - sx, y - sy) || 1; p.l.push([x + (x - sx) / l * o, y + (y - sy) / l * o]);
        if (i && random() < .2) { const a = atan2(y - sy, x - sx) + los(-.9, .9), d = los(8, 17), [u, v] = p.l[p.l.length - 1]; p.od.push([[u, v], [u + cos(a) * d * .5 + los(-3, 3), v + sin(a) * d * .5 + los(-3, 3)], [u + cos(a) * d, v + sin(a) * d]]); } }
    }
    function krok(dt) {
      t += dt; for (const l of L) l.jasno = min(1, l.jasno + (l.swieci ? dt * 3 : 0)); if (L[OG].swieci) { pali = min(1, pali + dt * 1.4); if (random() < dt * 1.1) { const [, x, y, w] = LIT[OG]; iskry.push({ x: x + los(.1, .9) * w, y: y + los(-10, 14), vx: los(-10, 10), vy: los(-62, -34), t: 0, d: los(.5, .9), f: los(0, 6) }); } }
      if (L[LO].swieci && random() < dt * 4.6) { const [, x, y, w, h] = LIT[LO]; snieg.push({ x: x + los(-.02, 1.02) * w, y: y + los(-.12, .5) * h, vx: los(-9, 9), vy: los(16, 30), r: los(7.5, 14), t: 0, d: los(2.6, 4.2), f: los(0, 6), o: los(0, 6), vo: los(-.7, .7), n: floor(random() * 8) }); }
      if (L[PR].swieci && (nast -= dt) <= 0) { nast = los(.1, .42); const wsk = random() < .3, n = random() * ile(PR); luki.push({ n, k: random() < .5 ? -1 : 1, ile: random() < .45 ? 9 + floor(random() * 8) : 4 + floor(random() * 4), wsk: wsk ? n + ile(PR) * los(.35, .65) : 0, t: 0, dl: los(.2, .42), z: 0, l: null, od: [] }); }
      for (const o of iskry) { o.t += dt; o.x += (o.vx + sin(t * 6 + o.f) * 14) * dt; o.y += o.vy * dt; } iskry = iskry.filter(o => o.t < o.d);
      for (const o of snieg) { o.t += dt; o.x += (o.vx + sin(t * 1.3 + o.f) * 13) * dt; o.y += o.vy * dt; o.o += o.vo * dt; } snieg = snieg.filter(o => o.t < o.d);
      for (const o of luki) { o.t += dt; o.z -= dt; } luki = luki.filter(o => o.t < o.dl);
    }
    /* Lekki płomień tylko nad górną krawędzią litery: kilka cienkich, świecących języków faluje paskami (im wyżej, tym mocniej) i na zmianę rośnie i gaśnie. */
    const pom = plotno(150, 170), pg = pom.getContext('2d'); // język powstaje na boku w pełnym kryciu, żeby nakładające się paski nie świeciły
    function jezyk(i, x, y, h, al, f) { // x: środek, y: dół
      if (!i.complete || !i.naturalWidth || al <= .01) return; const N = 22, W = h * i.naturalWidth / i.naturalHeight * .82, hs = i.naturalHeight / N; pg.clearRect(0, 0, 150, 170);
      for (let q = 0; q < N; q++) { const u = 1 - (q + .5) / N, o = u ** 1.4 * h * .13 * (sin(u * 4 - t * 4.2 + f) + .5 * sin(u * 9 - t * 6.6 + f * 2)); pg.drawImage(i, 0, q * hs, i.naturalWidth, hs, 75 - W / 2 + o, 170 - h + q * h / N, W, h / N + .6); }
      g.globalAlpha = al; g.drawImage(pom, x - 75, y - 170);
    }
    const JEZ = [[0, .14, 22, 0, 16], [1, .29, 30, 2.1, 13], [2, .44, 38, 4.4, 12], [1, .59, 33, 5.2, 12], [0, .74, 28, 1.2, 12], [1, .88, 20, 3.3, 15]]; // [obrazek, miejsce na szerokości, wysokość, faza, jak głęboko schowany za literą]
    function plomienie() {
      if (!L[OG].swieci) return; const [, x, y, w] = LIT[OG]; g.globalAlpha = pali * (.42 + .08 * sin(t * 2.1)); g.drawImage(gotowe.lunaZ, x - 60, y - 60);
      g.globalCompositeOperation = 'lighter'; for (const [n, a, h, f, d] of JEZ) { const p = .5 + .5 * sin(t * (1.5 + f * .12) + f * 3); jezyk(jez[n], x + w * a, y + d, (h + d) * (.72 + .28 * p) * pali, pali * (.34 + .3 * p), f); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    function rys() {
      const k = c.width / (LW + 2 * BOK); g.setTransform(k, 0, 0, k, BOK * k, GORA * k); g.clearRect(-BOK, -GORA, LW + 2 * BOK, LH + GORA + DOL); plomienie();
      LIT.forEach(([sx, x, y, w, h], i) => { const l = L[i]; if (l.jasno < 1) g.drawImage(gotowe.ciemne[i], x, y); if (!l.jasno) return; g.globalAlpha = l.jasno; if (i === OG) { g.drawImage(gotowe.zar, x, y); g.globalAlpha = l.jasno * (.42 + .16 * sin(t * 1.9) + .06 * sin(t * 5.3)); g.drawImage(gotowe.bialy, x, y); } else if (i === LO) g.drawImage(gotowe.mroz, x, y); else g.drawImage(obr, sx, 0, w, h, x, y, w, h); g.globalAlpha = 1; });
      g.lineCap = g.lineJoin = 'round';
      for (const p of luki) { lamana(p); const al = 1 - (p.t / p.dl) ** 3; for (const [s, kol, a] of [[5, '#2f55e8', .5], [2.8, '#8fbaff', .9], [1.3, '#ffffff', 1]]) { g.globalAlpha = al * a; g.strokeStyle = kol; for (const l of [p.l, ...p.od]) { g.lineWidth = l === p.l ? s : s * .55; g.beginPath(); l.forEach(([x, y], n) => n ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } } }
      for (const o of iskry) { g.globalAlpha = 1 - o.t / o.d; g.strokeStyle = o.f > 3 ? '#ffc25a' : '#ff7a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.vx * .06, o.y - o.vy * .06); g.stroke(); }
      if (plat.complete && plat.naturalWidth) for (const o of snieg) { g.save(); g.globalAlpha = min(1, o.t * 2.5) * min(1, (o.d - o.t) * 1.4); g.translate(o.x, o.y); g.rotate(o.o); g.drawImage(plat, o.n * 84, 0, 84, 84, -o.r, -o.r, 2 * o.r, 2 * o.r); g.restore(); } g.globalAlpha = 1;
    }
    function klatka(czas) {
      id = requestAnimationFrame(klatka); const dt = min(.05, (czas - bylo) / 1000 || 0); bylo = czas; if (!gotowe) { if (!obr.complete || !obr.naturalWidth) return; przygotuj(); }
      const w = e.clientWidth; if (!w) return; if (w !== sz) { sz = w; const d = min(2.5, devicePixelRatio || 1), s = w / LW; c.width = Math.round((LW + 2 * BOK) * s * d); c.height = Math.round((LH + GORA + DOL) * s * d); c.style.cssText = `left:${-BOK * s}px;top:${-GORA * s}px;width:${(LW + 2 * BOK) * s}px;height:${(LH + GORA + DOL) * s}px`; }
      krok(dt); rys();
    }
    return {
      gra(tak) { if (tak && !id) { bylo = 0; id = requestAnimationFrame(klatka); } else if (!tak && id) { cancelAnimationFrame(id); id = 0; } },
      zapal(n) { L.forEach((l, i) => { if (i < n) l.swieci = 1; }); }
    };
  }
  return { nowe };
})();
