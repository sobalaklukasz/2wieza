// Logo studia na samym początku dema (autor, 2027-01-02: „dodaj na początek logo Hoshibit”). demo.py wkleja to do strony zaraz po <body>, razem z hoshibit-intro.js.
// Gra wczytuje się w tym czasie pod spodem. Dźwięk gra od razu tam, gdzie przeglądarka pozwala, a na iPhonie dopiero od dotknięcia, od tego miejsca, w którym jest animacja. Gdy gracz wyciszył demo, jest cisza.
(() => {
  const e = document.getElementById('hoshi'), cv = e.firstElementChild, zl = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'], wez = k => { try { return localStorage.getItem('wizzzrd_demo_' + k); } catch (x) { return null; } };
  let t0 = 0, AC = null, dz = null, gra = 0, koniec = 0; const teraz = () => t0 ? (performance.now() - t0) / 1000 : 0;
  function glos() { if (gra || koniec || !t0 || !dz || !AC || AC.state !== 'running') return; const od = teraz(); if (od > 2.6) return; gra = 1; const s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = Math.min(1, +(wez('fig_glos') ?? 1)) ** 1.6; s.buffer = dz; s.connect(g); g.connect(AC.destination); s.start(0, od); }
  const lap = x => { if (!e.isConnected || koniec) return; x.stopImmediatePropagation(); if (x.cancelable && x.type !== 'keydown') x.preventDefault(); if (AC && AC.state !== 'running') AC.resume().then(glos, () => {}); }; // dotknięcie nie trafia do gry pod spodem, tylko włącza dźwięk
  for (const z of zl) addEventListener(z, lap, { capture: true, passive: false });
  function zejdz() { if (koniec) return; koniec = 1; HoshibitIntro.frame(cv, 9); e.classList.add('znika'); setTimeout(() => { e.remove(); for (const z of zl) removeEventListener(z, lap, { capture: true }); if (AC) setTimeout(() => AC.close().catch(() => {}), 2500); }, 450); }
  if (wez('fig_dzwiek') !== '0') try { const A = window.AudioContext || window.webkitAudioContext; AC = new A(); AC.onstatechange = glos; fetch('hoshibit.m4a').then(r => r.arrayBuffer()).then(b => new Promise((ok, zle) => AC.decodeAudioData(b, ok, zle))).then(b => { dz = b; glos(); }).catch(() => {}); } catch (x) { AC = null; }
  const klatka = () => { if (koniec) return; const t = teraz(); HoshibitIntro.frame(cv, t); if (t >= HoshibitIntro.END) return zejdz(); requestAnimationFrame(klatka); };
  const rusz = () => { if (t0) return; t0 = performance.now(); setTimeout(zejdz, 4200); /* gdy karta jest schowana, klatek nie ma */ requestAnimationFrame(klatka); glos(); };
  HoshibitIntro.frame(cv, 0); const czek = setInterval(() => { if (!AC || dz) { clearInterval(czek); rusz(); } }, 30); setTimeout(() => { clearInterval(czek); rusz(); }, 500); // pół sekundy na dźwięk, potem animacja rusza i bez niego
})();
