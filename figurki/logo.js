'use strict';
/* Tytuł WIZZZRD: szop stoi na literach i próbuje wyszarpać środkowe Z na linie.
   W g/logo.webp są dwie warstwy, jedna pod drugą: u góry litery, które stoją, niżej szop z liną i środkowym Z. Druga warstwa odchyla się cała wokół jego stóp. */
const Logo = (() => {
  const LW = 1100, LH = 428, GRAN = [0, 242, 312, 457, 645, 803, 937, 1100], STOPY = [320, 238], BOK = 30, GORA = 30, DOL = 60, LUZ = 3; // GRAN: granice liter; LUZ: która litera jest na linie
  const { sin, min, random, PI, round } = Math, los = (a, b) => a + random() * (b - a), obr = new Image(); obr.src = 'g/logo.webp?v=54'; let ciemne = null;
  const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function zgas() { const c = plotno(LW, LH * 2), g = c.getContext('2d'); g.drawImage(obr, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .8; g.fillStyle = '#0a0820'; g.fillRect(0, 0, LW, LH * 2); ciemne = c; }
  function nowe(e) { // jeden napis na jednym ekranie
    const c = plotno(8, 8); c.setAttribute('aria-hidden', 'true'); e.append(c); const g = c.getContext('2d'), L = GRAN.slice(1).map(() => ({ swieci: 0, jasno: 0 })); let t = 0, bylo = 0, id = 0, sz = 0, kr = [], nast = 1.4, od = -1, sila = 1, sypie = 0;
    /* jedno szarpnięcie: szop odchyla się do tyłu, chwilę trzyma i drży z wysiłku, a Z osuwa się z powrotem i raz podskakuje */
    function kat() { if (od < 0) return .12 * sin(t * 1.7); const f = od; let k; if (f < .28) k = 1 - (1 - f / .28) ** 3; else if (f < .95) k = 1 + .07 * sin(f * 58); else if (f < 1.13) k = 1 - ((f - .95) / .18) ** 2; else k = .16 * sin((f - 1.13) / .22 * PI); return -2.1 * sila * k; }
    function krok(dt) {
      t += dt; for (const l of L) l.jasno = min(1, l.jasno + (l.swieci ? dt * 3 : 0));
      if (L[LUZ].jasno >= 1) { if (od >= 0) { od += dt; if (od > .2 && !sypie) { sypie = 1; for (let i = 0; i < 5; i++) kr.push({ x: los(480, 610), y: los(338, 356), vx: los(-22, 22), vy: los(-30, 10), r: los(2.5, 5.5), o: los(0, 6), vo: los(-7, 7), t: 0, k: i % 3 ? '#e9a52c' : '#4a2a66' }); } if (od > 1.35) { od = -1; nast = random() < .35 ? .12 : los(1.5, 3); } } else if ((nast -= dt) <= 0) { od = 0; sypie = 0; sila = los(.75, 1.15); } }
      for (const q of kr) { q.t += dt; q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.o += q.vo * dt; } kr = kr.filter(q => q.t < .75);
    }
    function rys() {
      const k = c.width / (LW + 2 * BOK); g.setTransform(k, 0, 0, k, BOK * k, GORA * k); g.clearRect(-BOK, -GORA, LW + 2 * BOK, LH + GORA + DOL);
      L.forEach((l, i) => { if (i === LUZ) return; const x = GRAN[i], w = GRAN[i + 1] - x; if (l.jasno < 1) g.drawImage(ciemne, x, 0, w, LH, x, 0, w, LH); if (l.jasno) { g.globalAlpha = l.jasno; g.drawImage(obr, x, 0, w, LH, x, 0, w, LH); g.globalAlpha = 1; } });
      for (const q of kr) { g.save(); g.globalAlpha = min(1, (.75 - q.t) * 4); g.translate(q.x, q.y); g.rotate(q.o); g.fillStyle = q.k; g.beginPath(); g.moveTo(-q.r, q.r * .5); g.lineTo(-q.r * .2, -q.r); g.lineTo(q.r, -q.r * .1); g.lineTo(q.r * .3, q.r * .9); g.fill(); g.restore(); }
      g.save(); g.translate(...STOPY); g.rotate(kat() * PI / 180); g.translate(-STOPY[0], -STOPY[1]); const l = L[LUZ]; if (l.jasno < 1) g.drawImage(ciemne, 0, LH, LW, LH, 0, 0, LW, LH); if (l.jasno) { g.globalAlpha = l.jasno; g.drawImage(obr, 0, LH, LW, LH, 0, 0, LW, LH); g.globalAlpha = 1; } g.restore();
    }
    function klatka(czas) {
      id = requestAnimationFrame(klatka); const dt = min(.05, (czas - bylo) / 1000 || 0); bylo = czas; if (!ciemne) { if (!obr.complete || !obr.naturalWidth) return; zgas(); }
      const w = e.clientWidth; if (!w) return; if (w !== sz) { sz = w; const d = min(2.5, devicePixelRatio || 1), s = w / LW; c.width = round((LW + 2 * BOK) * s * d); c.height = round((LH + GORA + DOL) * s * d); c.style.cssText = `left:${-BOK * s}px;top:${-GORA * s}px;width:${(LW + 2 * BOK) * s}px;height:${(LH + GORA + DOL) * s}px`; }
      krok(dt); rys();
    }
    return {
      gra(tak) { if (tak && !id) { bylo = 0; id = requestAnimationFrame(klatka); } else if (!tak && id) { cancelAnimationFrame(id); id = 0; } },
      zapal(n) { L.forEach((l, i) => { if (i < n) l.swieci = 1; }); }
    };
  }
  return { nowe };
})();
