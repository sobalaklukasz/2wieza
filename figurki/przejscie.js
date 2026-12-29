'use strict';
/* Przejście między polaną a stołem z kośćmi albo sklepem (autor, 2026-12-29: ekran nie może wyskakiwać od razu).
   Wejście: obraz polany przybliża się do stołu albo kupca i lekko ciemnieje, a z tego miejsca otwiera się krąg światła, w którym widać już nowy ekran.
   Wyjście: krąg zamyka się z powrotem na tym samym stole, a polana wraca na miejsce. Gracz może iść dalej od razu, nie czeka na koniec.
   Ekran pod spodem jest gotowy od pierwszej chwili, tu zmienia się tylko jego wycięcie (clip-path) i skala. Ładuje się przed stol.js i kupcy.js. */
const Przej = (() => {
  const WEJ = .62, WYJ = .46, ZBLIZ = .4;
  let e = null, cel = null, kier = 0, f = 0, por = 0, nr = 0, krag = null;
  const spokojnie = () => matchMedia('(prefers-reduced-motion:reduce)').matches, gl = u => u * u * (3 - 2 * u), od01 = u => Math.min(1, Math.max(0, u));
  function gdzie() { // środek stołu albo kupca na ekranie, w pikselach strony; to samo przesunięcie co w rysuj()
    const { w, h, s } = wid, [x, y] = cel ? [(w / 2 - kam.x + cel.x) * s, (h / 2 + 26 - kam.y + cel.y - 52) * s] : [w * s / 2, h * s / 2];
    return [Math.min(w * s * .88, Math.max(w * s * .12, x)), Math.min(h * s * .85, Math.max(h * s * .15, y))];
  }
  function rysujP() {
    const c = $('c'); if (spokojnie()) { e.style.opacity = f; return; }
    const [x, y] = gdzie(), W = innerWidth, H = innerHeight, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 30, z = gl(f), q = od01((f - .16) / .84), r = R * Math.pow(q, 1.9) + (q > 0 ? 16 * Math.min(1, q * 6) : 0), sk = 1.12 - .12 * gl(q), o = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    c.style.transformOrigin = e.style.transformOrigin = o; c.style.transform = `scale(${(1 + ZBLIZ * z).toFixed(4)})`; c.style.opacity = (1 - .45 * z).toFixed(3);
    e.style.transform = `scale(${sk.toFixed(4)})`; e.style.clipPath = e.style.webkitClipPath = `circle(${(r / sk).toFixed(1)}px at ${o})`;
    if (!krag) { krag = document.createElement('i'); krag.id = 'krag_sw'; document.body.appendChild(krag); } krag.hidden = !q; krag.style.transform = `translate(${x - 200}px,${y - 200}px) scale(${(r / 140).toFixed(4)})`; krag.style.opacity = (Math.min(1, q * 8) * (1 - .75 * q)).toFixed(3); // świetlisty brzeg kręgu, w obrazku promień 140
  }
  function petlaP(t, n) {
    if (n !== nr || !e) return; f = od01(f + kier * Math.min(.04, por ? (t - por) / 1000 : .001) / (kier > 0 ? WEJ : WYJ)); por = t;
    if (kier > 0 ? f >= 1 : f <= 0) return koniec(); rysujP(); requestAnimationFrame(q => petlaP(q, n));
  }
  function koniec() { // sprząta po sobie wszystko, także przerwane w połowie
    if (!e) return; if (kier < 0) e.hidden = true; for (const q of [e, $('c')]) for (const k of ['transform', 'transformOrigin', 'opacity', 'clipPath', 'webkitClipPath', 'pointerEvents']) q.style[k] = ''; if (krag) krag.hidden = true; e = cel = null; nr++; f = 0;
  }
  function start(q, c, k) { if (e && e !== q) koniec(); if (!e) f = k > 0 ? 0 : 1; e = q; cel = c || null; kier = k; por = 0; q.hidden = false; q.style.pointerEvents = 'none'; rysujP(); const n = ++nr; requestAnimationFrame(t => petlaP(t, n)); }
  return { wejdz: (q, c) => start(q, c, 1), wyjdz: (q, c) => start(q, c, -1), koniec, get wchodzi() { return !!e && kier > 0; }, get plansza() { return !!e && kier > 0 && f < .7; }, /* dalej krąg zasłania już prawie wszystko */ get gotowe() { return !e || f > .5; } };
})();
