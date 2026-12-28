'use strict';
/* Muzyka w grze: jeden utwór u kupca, inne na planszach. U kupca zawsze Sakiewka (wybór autora), na planszach utwory wybrane na stronie muzyka.html, a bez wyboru wszystkie pięć po kolei. Idzie przez tę samą głośność co dźwięki. */
const Muzyka = (() => {
  const GLOS = .32, OD = .3, bufory = new Map(), miejsce = {}; let teraz = null, czeka = 0; // OD: skąd zaczyna się pętla; plik ma przed nią i za nią zapas, więc szwu nie słychać
  const wyb = k => (k === 'sklep' ? '1' : store.get('fig_muz_areny') ?? '5,6,7,8,9').split(',').map(Number).filter(n => UTWORY[n - 1]);
  function ktory() { // 0 = cisza
    if (!gra_dzw || !S || wczytuje || !$('start').hidden || tryb === 'wybor') return 0; if (tryb === 'kram') return wyb('sklep')[0] || 0;
    const l = wyb('areny'); return l.length ? l[(PDR ? PDR.kr : 0) % l.length] : 0; // kilka utworów: każda kraina dostaje następny
  }
  const poziom = () => GLOS * (tryb === 'pauza' || tryb === 'koniec' ? .45 : tryb === 'gra' || tryb === 'kram' ? 1 : .7);
  async function wczytaj(n) {
    if (bufory.has(n)) return bufory.get(n); const d = await (await fetch(`muz/${n}.m4a?v=179`)).arrayBuffer(), b = await new Promise((r, x) => AC.decodeAudioData(d, r, x));
    for (const k of [...bufory.keys()]) if (bufory.size > 1 && k !== teraz?.n) bufory.delete(k); bufory.set(n, b); return b; // w pamięci najwyżej dwa utwory
  }
  function ucisz(t) { const c = AC.currentTime; miejsce[t.n] = (t.od + c - t.t0) % UTWORY[t.n - 1].dl; t.g.gain.cancelScheduledValues(c); t.g.gain.setTargetAtTime(0, c, .28); t.s.stop(c + 1.6); }
  function pusc(n, b) {
    const s = AC.createBufferSource(), g = AC.createGain(), c = AC.currentTime, dl = UTWORY[n - 1].dl, od = miejsce[n] || 0; s.buffer = b; s.loop = true; s.loopStart = OD; s.loopEnd = OD + dl; g.gain.setValueAtTime(0, c); s.connect(g).connect(GL); s.start(c, OD + od); teraz = { n, s, g, t0: c, od, p: 0 };
  }
  function krok() {
    if (!AC || AC.state !== 'running') return; const n = ktory(); if (teraz && teraz.n !== n) { ucisz(teraz); teraz = null; }
    if (n && !teraz && czeka !== n) { czeka = n; wczytaj(n).then(b => { if (czeka === n) czeka = 0; if (!teraz && ktory() === n) pusc(n, b); }, () => { setTimeout(() => { if (czeka === n) czeka = 0; }, 5000); }); }
    if (teraz) { const p = poziom(); if (teraz.p !== p) { teraz.p = p; teraz.g.gain.setTargetAtTime(p, AC.currentTime, .5); } }
  }
  setInterval(krok, 200); return { wyb, ktory, get teraz() { return teraz; } };
})();
