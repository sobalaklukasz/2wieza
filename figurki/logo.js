'use strict';
/* Tytuł WIZZZRD: szop stoi na literach i próbuje wyszarpać środkowe Z na linie.
   W g/logo.webp są trzy warstwy, jedna pod drugą: litery, które stoją, szop z liną i środkowe Z z węzłem. */
const Logo = (() => {
  const LW = 1100, LH = 428, GRAN = [0, 242, 312, 457, 645, 803, 937, 1100], STOPY = [320, 238], WEZEL = [538, 174], BOK = 30, GORA = 30, DOL = 60, LUZ = 3, PX = 70, PY = 270; // PX, PY: punkt, który zawsze jest zamalowany; GRAN: granice liter; LUZ: która litera jest na linie
  const { sin, min, max, floor, random, PI, round } = Math, los = (a, b) => a + random() * (b - a), obr = new Image(); let proba = 0, proszek = null, oSpr = 0; obr.onerror = () => setTimeout(() => { obr.src = adr('g/logo.webp') + '&p=' + ++proba; }, min(8000, 600 * proba + 400)); /* zgubiony plik pobiera się jeszcze raz */ obr.src = adr('g/logo.webp'); let ciemne = null, jasne = null, cienie = null; const ZAP = 60;
  const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function zgas() { /* każda warstwa dostaje własne płótno: Safari rysowało cień także od liter z sąsiedniej warstwy i nad szopem ruszał się ciemny pasek */ jasne = [0, 1, 2].map(n => { const c = plotno(LW, LH); c.getContext('2d').drawImage(obr, 0, -LH * n); return c; });
    ciemne = jasne.map(j => { const c = plotno(LW, LH), g = c.getContext('2d'); g.drawImage(j, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .8; g.fillStyle = '#0a0820'; g.fillRect(0, 0, LW, LH); return c; });
    cienie = [0, 1, 2].map(n => { const q = plotno(LW + 2 * ZAP, LH + 2 * ZAP), k = q.getContext('2d'); k.shadowColor = '#000000bb'; k.shadowBlur = 30; k.shadowOffsetY = 15; k.drawImage(jasne[n], ZAP, ZAP); return q; }); } // cień jest w obrazku, bo filtr CSS nad ruszającym się płótnem zostawia w Safari stary ślad
  /* Telefon w tle potrafi wyczyścić płótna: gra rysuje się co klatkę, a warstwy logo były malowane raz i zostawały puste (autor, 2027-01-01: „czasem logo się nie ładuje”).
     Dlatego po każdym powrocie powstają od nowa, a co sekundę sprawdza się jeden punkt środka litery W. */
  const nowaW = () => { for (const l of [jasne, ciemne, cienie]) for (const c of l || []) c.width = c.height = 0; ciemne = null; wersja++; }; let wersja = 0; addEventListener('visibilitychange', () => { if (!document.hidden) nowaW(); }); addEventListener('pageshow', e => { if (e.persisted) nowaW(); });
  function puste(c, x, y) { try { if (!proszek) proszek = plotno(1, 1).getContext('2d', { willReadFrequently: true }); proszek.clearRect(0, 0, 1, 1); proszek.drawImage(c, x, y, 1, 1, 0, 0, 1, 1); return proszek.getImageData(0, 0, 1, 1).data[3] < 40; } catch (e) { return false; } }
  /* Ruch jest jeden dla całej strony: gdy ekran ładowania znika, logo w menu pod nim stoi dokładnie tak samo i nic nie prześwituje. */
  const L = GRAN.slice(1).map(() => ({ swieci: 0, jasno: 0 })); let t = 0, bylo = 0, kr = [], nast = .5, ile = 0, ciag = 0, kS = 0, vS = 0, kZ = 0, vZ = 0;
  /* Seria: 2-4 krótkie szarpnięcia, potem odpoczynek. Szop odchyla się wokół stóp, a Z wisi na węźle i kołysze się samo jak na sprężynie. */
  function szarp(dt) {
    if (L[LUZ].jasno < 1) return; nast -= dt;
    if (nast <= 0) { if (ile > 0) { ile--; ciag = .17; vZ -= los(62, 88); vS -= los(30, 40); nast = ile ? los(.3, .42) : los(1, 2); sypie(); } else { ile = 2 + floor(random() * 3); nast = .02; } }
    ciag = max(0, ciag - dt); const cel = ciag > 0 ? -3.4 : ile > 0 ? -1.5 : 0; vS += ((cel - kS) * 210 - vS * 17) * dt; kS += vS * dt; vZ += (-kZ * 150 - vZ * 6.5) * dt; kZ += vZ * dt;
  }
  function sypie() { for (let i = 0; i < 3; i++) kr.push({ x: los(480, 610), y: los(338, 356), vx: los(-22, 22), vy: los(-30, 10), r: los(2.5, 5.5), o: los(0, 6), vo: los(-7, 7), t: 0, k: i % 3 ? '#e9a52c' : '#4a2a66' }); }
  function krok(dt) {
    t += dt; for (const l of L) l.jasno = min(1, l.jasno + (l.swieci ? dt * 3 : 0));
    for (let i = 0; i < 4; i++) szarp(dt / 4);
    for (const q of kr) { q.t += dt; q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.o += q.vo * dt; } kr = kr.filter(q => q.t < .75);
  }
  function nowe(e) { // jeden napis na jednym ekranie
    const c = plotno(8, 8); c.setAttribute('aria-hidden', 'true'); e.append(c); const g = c.getContext('2d'); let id = 0, sz = 0, wer = 0;
    function rys() {
      const k = c.width / (LW + 2 * BOK); g.setTransform(k, 0, 0, k, BOK * k, GORA * k); g.clearRect(-BOK, -GORA, LW + 2 * BOK, LH + GORA + DOL);
      const cien = n => g.drawImage(cienie[n], -ZAP, -ZAP); cien(0); L.forEach((l, i) => { if (i === LUZ) return; const x = GRAN[i], w = GRAN[i + 1] - x; if (l.jasno < 1) g.drawImage(ciemne[0], x, 0, w, LH, x, 0, w, LH); if (l.jasno) { g.globalAlpha = l.jasno; g.drawImage(jasne[0], x, 0, w, LH, x, 0, w, LH); g.globalAlpha = 1; } });
      for (const q of kr) { g.save(); g.globalAlpha = min(1, (.75 - q.t) * 4); g.translate(q.x, q.y); g.rotate(q.o); g.fillStyle = q.k; g.beginPath(); g.moveTo(-q.r, q.r * .5); g.lineTo(-q.r * .2, -q.r); g.lineTo(q.r, -q.r * .1); g.lineTo(q.r * .3, q.r * .9); g.fill(); g.restore(); }
      const l = L[LUZ], w = n => { cien(n); if (l.jasno < 1) g.drawImage(ciemne[n], 0, 0); if (l.jasno) { g.globalAlpha = l.jasno; g.drawImage(jasne[n], 0, 0); g.globalAlpha = 1; } }, obrot = ([x, y], a) => { g.translate(x, y); g.rotate(a * PI / 180); g.translate(-x, -y); };
      g.save(); obrot(STOPY, kS + .15 * sin(t * 1.7)); w(1); obrot(WEZEL, kZ); w(2); g.restore();
    }
    function klatka(czas) {
      id = requestAnimationFrame(klatka); if (!ciemne) { if (!obr.complete || !obr.naturalWidth) return; zgas(); }
      const w = e.clientWidth; if (!w) return; if (w !== sz || wer !== wersja) { sz = w; wer = wersja; const d = min(2.5, devicePixelRatio || 1), s = w / LW; c.width = round((LW + 2 * BOK) * s * d); c.height = round((LH + GORA + DOL) * s * d); c.style.cssText = `left:${-BOK * s}px;top:${-GORA * s}px;width:${(LW + 2 * BOK) * s}px;height:${(LH + GORA + DOL) * s}px`; }
      if (czas !== bylo) { krok(min(.05, max(0, czas - bylo) / 1000)); bylo = czas; } rys(); if (czas - oSpr > 1000) { oSpr = czas; const k = c.width / (LW + 2 * BOK); if (puste(jasne[0], PX, PY) || puste(c, round((PX + BOK) * k), round((PY + GORA) * k))) nowaW(); } // dwa ekrany naraz to nadal jeden krok
    }
    return {
      gra(tak) { if (tak && !id) { oSpr = 0; id = requestAnimationFrame(klatka); } else if (!tak && id) { cancelAnimationFrame(id); id = 0; } },
      zapal(n) { L.forEach((l, i) => { if (i < n) l.swieci = 1; }); }
    };
  }
  return { nowe, czysc() { for (const l of [jasne, ciemne, cienie]) for (const c of l || []) c.getContext('2d').clearRect(0, 0, c.width, c.height); } /* do testu: tak wygląda powrót z tła */ };
})();
