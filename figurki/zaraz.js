'use strict';
/* Ekran pokazuje się od razu cały (autor, 2027-01-01: „pierwsze otworzenie ustawień doczytuje tło po czasie”). Dwie części:
   1. Zaraz po obrazkach menu po cichu przychodzą obrazki ekranów, w kolejności, w jakiej gracz może do nich dojść: opcje, Egzamin, napisy i guziki walki, a po potworach cała reszta. Lista robi się sama ze strony i z styl.css; ręcznie są tylko te, które ekran wstawia dopiero przy otwarciu.
   2. Ekran otwarty wcześniej czeka na swoje obrazki, najwyżej 2 s, i dopiero wtedy go widać. Gra o tym nie wie: ekran ma atrybut data-czeka (styl.css), a stuknięty guzik zostaje wciśnięty.
   Obrazki ukrytych ekranów mają w index.html loading="lazy", żeby nie zabierały sieci obrazkom menu; tu się je budzi. Nowy ekran: dopisać do EKRANY. Pilnuje tego boty/pierwsze.mjs. */
const Zaraz = (() => {
  const LIMIT = 2000, MAM = new Map() /* adres: obrazek już pobrany i rozpakowany */, TRWA = new Map(), cicho = () => {}, czas = ms => new Promise(r => setTimeout(r, ms)), el = id => document.getElementById(id);
  const EKRANY = ['opcje', 'przenies', 'pytanie', 'egz', 'pauza', 'bestia', 'stolik', 'kupcy', 'oferta', 'koniec', 'nowa', 'nowy', 'tablica', 'sklep', 'palenisko', 'bokiem'], NAD = ['opcje', 'przenies', 'pytanie', 'oferta', 'koniec', 'nowa', 'nowy', 'sklep', 'bokiem']; // NAD: ekran z przyciemnionym tłem, to tło widać od razu
  const WALKA = ['gora', 'zycie', 'monety', 'opowiesc', 'atak', 'ratunek', 'galka', 'strzalki'];
  const EGZ = () => ['ui_tlo', 'ik_dom', 'ui_pergamin', 'ek_glowy', 'plyta_zloto', 'plyta_drewno', 'klawisz', 'sk_pergamin', 'gl_pusta', 'gl_ogien', ...RUNY.map(k => 'zy_' + k), 'eg_oceny', 'moneta3', 'klodka', 'ek_4', 'ek_6', 'ek_8', 'ek_12', ZASADA[WYZWANIA[Egz.wyzwanie()][4]].ob /* dzisiejsze wyzwanie */, 'eg_komisja' /* duża i dopiero do rzutu */];
  const magR = () => PDR ? rozdzki().map((k, i) => `mn_${'ulp'[i]}_${k ? k + wielkosc(k, i) : 'pusta'}`) : [], MALE_Z = l => l.flatMap(k => ['zw_' + k + 1, 'zw_' + k + 3]), PLOTNA = { pauza: magR, stolik: () => MALE_Z(PDR && PDR.runy || []), kupcy: () => ['ik_kolo', 'sy_dalej', ...Object.values(STATY).map(e => e.ik), 'ps_moneta', 'ps_zet1', 'ps_zet2', 'ps_zet3', 'ps_zet4', 'ui_krag', 'sy_koniczyna', 'ps_wskaz', 'ps_zwoj'] }; // te rysuje kod, więc leżą w I
  const jest = n => !!WERSJE['g/' + n + '.webp'] /* w demo części obrazków nie ma */, adresy = l => l.filter(jest).map(n => new URL(adr(`g/${n}.webp`), document.baseURI).href), TU = new URL('.', document.baseURI).href, znany = u => !!WERSJE[u.replace(TU, '').split('?')[0]];
  function wez(u, pilny) { // pobiera i rozpakowuje; zgubiony plik nikogo nie zatrzymuje
    if (MAM.has(u)) return MAM.get(u); if (TRWA.has(u)) return TRWA.get(u);
    const p = new Promise(ok => { const i = new Image(), koniec = tak => { TRWA.delete(u); if (tak) MAM.set(u, i); ok(); }; i.onload = () => Promise.race([i.decode ? i.decode().catch(cicho) : 0, czas(1500)]).then(() => koniec(1)); i.onerror = () => koniec(0); if (pilny) i.fetchPriority = 'high'; i.src = u; }); TRWA.set(u, p); return p;
  }
  const obok = q => { const r = q.getBoundingClientRect(); for (let p = q.parentElement, n = 0; p && n < 4; p = p.parentElement, n++) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) { const s = p.getBoundingClientRect(); if (r.top > s.bottom || r.bottom < s.top) return true; } return r.top > innerHeight || r.bottom < 0; }; // przewinięte poza ekran
  function pliki(e, widac) { // obrazki i tła ekranu; widac: tylko to, co gracz teraz zobaczy
    const l = new Set(); for (const q of [e, ...e.querySelectorAll('*')]) {
      if (widac && (!q.getClientRects().length || getComputedStyle(q).visibility === 'hidden')) continue; if (q.tagName === 'IMG') { const s = q.getAttribute('src') || q.dataset.src; if (s && !(widac && q.loading === 'lazy' && obok(q))) { l.add(new URL(s, document.baseURI).href); q.decoding = 'sync'; if (q.loading === 'lazy' && (widac || q.closest('#be_lista') === null)) q.loading = 'eager'; } }
      for (const z of ['', '::before', '::after']) { const s = getComputedStyle(q, z || null); if (z && /^(none|normal|)$/.test(s.content)) continue; for (const t of [s.backgroundImage, s.borderImageSource]) for (const m of (t || '').matchAll(/url\("?([^")]+)"?\)/g)) l.add(m[1]); }
    } return [...l].filter(znany);
  }
  const ide = (l, pilny) => Promise.all(l.map(u => wez(u, pilny))), strona = (...id) => id.flatMap(n => el(n) ? pliki(el(n)) : []);
  const plotna = l => Promise.all(l.filter(n => jest(n) && !I[n]).map(n => wezObraz(n, cicho, 1).catch(cicho)));
  let bylyR = ''; const wiersz = k => [1, 2, 3].map(n => `gl_${k}${n}`); // różdżki w pauzie (autor, 2027-01-01: „różdżka załadowała się po czasie”): ich obrazki przychodzą, zanim gracz otworzy pauzę
  function rozdzkiP() { if (!PDR || document.hidden) return; const r = rozdzki().map((k, i) => k ? k + (poz('r' + i) + 1) : ''), id = r + '|' + PDR.runy; if (id === bylyR) return; bylyR = id; ide(adresy([...r.filter(Boolean).flatMap(k => ['gl_' + k, 'gn_d' + k.at(-1)]), ...(PDR.nr || r[0] ? [] : ['gl_' + PDR.zst + 1, 'gn_d1'])]), 1).then(() => ide(adresy(['gn_d1', 'gn_d2', 'gn_d3', ...(PDR && PDR.runy || []).flatMap(wiersz)]))); }
  setInterval(() => { try { rozdzkiP(); } catch (e) {} }, 300);
  async function start() { // woła gra.js, gdy obrazki menu już są, a przed całą resztą gry; logo zapala się jeszcze ponad sekundę, więc pierwsze ekrany zwykle zdążą przed menu
    try { const p = [ide([...strona('opcje'), ...adresy(['ik_cisza']), ...strona('przenies', 'pytanie'), ...(Egz.otwarty() ? adresy(EGZ()) : [])], 1), ide([...strona(...WALKA), ...adresy(['ui_zetony', 'guz0', 'guz1'])])]; await Promise.all(p); await ide(strona('pauza'), 1); /* pauzę można otworzyć zaraz po wejściu do lasu, a kupiec stoi dużo dalej */ await dociagnij(); await okna();
      await plotna([...PLOTNA.kupcy(), ...MALE_Z(RUNY)]); await ide([...strona(...EKRANY), ...adresy(['pieczec', 'sk_pergamin', 'klodka', 'znaki_b'])]); } catch (e) { console.warn('zaraz', e); }
  }

  /* ---------- ekran czeka, aż będzie cały ---------- */
  let guzik = null, kiedy = 0; for (const n of ['pointerdown', 'pointerup', 'click']) addEventListener(n, e => { const q = e.target.closest ? e.target : null; if (q && e.isTrusted && q.closest('[data-czeka]')) { e.stopPropagation(); e.preventDefault(); } else if (q) { guzik = q.closest('button,a'); kiedy = performance.now(); } }, true); // ekranu jeszcze nie widać, więc dotknięcie też w nim nic nie robi
  function pusc(e) { e.zaraz = null; e.removeAttribute('data-czeka'); if (!EKRANY.some(id => el(id)?.zaraz)) for (const q of document.querySelectorAll('[data-wcis]')) q.removeAttribute('data-wcis'); }
  function patrz(e) { // jeszcze przed pierwszą klatką ekranu
    const k = e.hidden ? '' : e.id === 'egz' ? 'egz ' + e.className : e.id; if (k === (e.ekranZ || '')) return; const bylo = e.ekranZ; e.ekranZ = k; if (!k) return pusc(e);
    const l = pliki(e, 1).filter(u => !MAM.has(u)), m = (PLOTNA[e.id] ? PLOTNA[e.id]() : []).filter(n => jest(n) && !I[n]); if (!l.length && !m.length) return pusc(e); const t = e.zaraz = {}; if (!e.dataset.czeka) e.dataset.czeka = bylo || NAD.includes(e.id) ? 'srodek' : 'caly';
    if (guzik && guzik.isConnected && !e.contains(guzik) && performance.now() - kiedy < 800) guzik.dataset.wcis = ''; Promise.race([Promise.all([ide(l, 1), plotna(m)]), czas(LIMIT)]).then(() => { for (const u of l) if (!MAM.has(u)) MAM.set(u, 0); /* drugi raz już na niego nie czeka */ if (e.zaraz === t) { if (e.id === 'pauza' && m.length) rysMagP(); pusc(e); } });
  }
  const mo = new MutationObserver(l => { for (const e of new Set(l.map(m => m.target))) patrz(e); }); for (const id of EKRANY) if (el(id)) mo.observe(el(id), { attributes: true, attributeFilter: ['hidden', 'class'] });
  return { start, _: { MAM, pliki } };
})();
