'use strict';
/* Muzyka w grze: jeden utwór u kupca, inne na planszach. U kupca zawsze Sakiewka (wybór autora), na planszach utwory wybrane na stronie muzyka.html, a bez wyboru wszystkie pięć po kolei. Każda nowa kraina ma swój własny utwór. Idzie przez tę samą głośność co dźwięki. Neonidas ma własny kawałek disco: gra tylko w czasie jego umiejętności, a zwykła muzyka wtedy milknie. */
const Muzyka = (() => {
  const GLOS = .32, OD = .3, bufory = new Map(), miejsce = {}; let teraz = null, czeka = 0; // OD: skąd zaczyna się pętla; plik ma przed nią i za nią zapas, więc szwu nie słychać
  const wyb = k => (k === 'sklep' ? '1' : store.get('fig_muz_areny') ?? '5,6,7,8,9').split(',').map(Number).filter(n => UTWORY[n - 1]);
  function ktory() { // 0 = cisza
    if (!gra_dzw || !S || wczytuje || !$('start').hidden || tryb === 'wybor') return 0; if (tryb === 'kram') return wyb('sklep')[0] || 0;
    const l = wyb('areny'), wl = l.length && S.nk && UTWORY.find(u => u.kraina === S.nk.kr.id); if (wl) return wl.n; // nowa kraina ma swój utwór
    return l.length ? l[krW() % l.length] : 0; // kilka utworów: każda kraina dostaje następny
  }
  const poziom = () => D.s && Moce.disco() ? 0 : GLOS * (tryb === 'pauza' || tryb === 'koniec' ? .45 : tryb === 'gra' || tryb === 'kram' ? 1 : .7);
  async function wczytaj(n) {
    if (bufory.has(n)) return bufory.get(n); const d = await (await fetch(adr(`muz/${n}.m4a`))).arrayBuffer(), b = await new Promise((r, x) => AC.decodeAudioData(d, r, x));
    for (const k of [...bufory.keys()]) if (bufory.size > 1 && k !== teraz?.n) bufory.delete(k); bufory.set(n, b); return b; // w pamięci najwyżej dwa utwory
  }
  function ucisz(t) { const c = AC.currentTime; miejsce[t.n] = (t.od + c - t.t0) % UTWORY[t.n - 1].dl; t.g.gain.cancelScheduledValues(c); t.g.gain.setTargetAtTime(0, c, .28); t.s.stop(c + 1.6); }
  function pusc(n, b) {
    const s = AC.createBufferSource(), g = AC.createGain(), c = AC.currentTime, dl = UTWORY[n - 1].dl, od = miejsce[n] || 0; s.buffer = b; s.loop = true; s.loopStart = OD; s.loopEnd = OD + dl; g.gain.setValueAtTime(0, c); s.connect(g).connect(GL); s.start(c, OD + od); teraz = { n, s, g, t0: c, od, p: 0 };
  }
  // disco: plik z czterema częściami co 4 s (3 s muzyki i wybrzmienie); każde następne disco gra kolejną część, a po pauzie muzyka wraca w tym samym miejscu tańca
  const D = { b: null, czeka: 0, s: null, g: null, dla: null, cz: -1, t0: 0 }, D_GLOS = .46, D_CZ = 4;
  function urwij() { if (!D.s) return; const c = AC.currentTime; D.g.gain.cancelScheduledValues(c); D.g.gain.setTargetAtTime(0, c, .06); D.s.stop(c + .4); D.s = null; }
  function krokD() {
    if (!(S && PDR && PDR.egz && PDR.egz.p === 'neonidas')) { urwij(); D.b = D.dla = null; return; }
    if (!D.b && !D.czeka) { D.czeka = 1; fetch(adr('muz/disco.m4a')).then(q => q.arrayBuffer()).then(d => new Promise((r, x) => AC.decodeAudioData(d, r, x))).then(b => { D.b = b; D.czeka = 0; }, () => { setTimeout(() => { D.czeka = 0; }, 5000); }); }
    const d = S.disco, wolno = gra_dzw && tryb === 'gra' && !pauza && !S.koniec && !S.mag.pada; if (D.s && (!wolno || !d && AC.currentTime - D.t0 < 2.6 || d && d !== D.dla)) urwij(); if (!wolno || !d || D.s || !D.b || d.t > 2.8) return;
    if (D.dla !== d) { D.dla = d; D.cz = (D.cz + 1) % D_CZ; } const s = AC.createBufferSource(), g = AC.createGain(), c = AC.currentTime; s.buffer = D.b; g.gain.setValueAtTime(d.t > .1 ? 0 : D_GLOS, c); g.gain.setTargetAtTime(D_GLOS, c, .03); s.connect(g).connect(GL); s.start(c, .1 + 4 * D.cz + d.t, 3.95 - d.t); s.onended = () => { if (D.s === s) D.s = null; }; D.s = s; D.g = g; D.t0 = c - d.t;
  }
  function disco() { if (!AC || AC.state !== 'running') return false; krok(); return !!D.s; } // fałsz: pliku jeszcze nie ma, wtedy gra prosty dźwięk
  function krok() {
    if (!AC || AC.state !== 'running') return; krokD(); const n = ktory(); if (teraz && teraz.n !== n) { ucisz(teraz); teraz = null; }
    if (n && !teraz && czeka !== n) { czeka = n; wczytaj(n).then(b => { if (czeka === n) czeka = 0; if (!teraz && ktory() === n) pusc(n, b); }, () => { setTimeout(() => { if (czeka === n) czeka = 0; }, 5000); }); }
    if (teraz) { const p = poziom(); if (teraz.p !== p) { const w = p ? teraz.p ? .5 : .35 : .04; teraz.p = p; teraz.g.gain.setTargetAtTime(p, AC.currentTime, w); } }
  }
  function zapomnij() { // dźwięk staje od nowa: muzyka zagra dalej od tego samego miejsca
    if (teraz) { miejsce[teraz.n] = max(0, teraz.od + AC.currentTime - teraz.t0) % UTWORY[teraz.n - 1].dl; try { teraz.s.stop(); } catch (e) {} teraz = null; } if (D.s) { try { D.s.stop(); } catch (e) {} D.s = null; }
  }
  setInterval(krok, 200); return { zapomnij, wyb, ktory, disco, get teraz() { return teraz; }, get gra_disco() { return D; } };
})();
