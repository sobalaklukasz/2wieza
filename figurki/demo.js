'use strict';
/* Demo na stronę studia: sam Mroczny las, od razu z trzema różdżkami i z trzema otwartymi miejscami obok nich; po golemie nie ma już kości ani stołu, od razu jest boss (autor, 2026-12-31).
   Działa tylko z window.DEMO = 1, które wpisuje do strony robocze/demo.py. W zwykłej grze ten plik niczego nie zmienia: Demo jest wtedy puste, a reszta gry pyta o window.DEMO.
   Mapa: 0 Wieża, 1 i 2 slime'y, 3 ropucha (dwie kości), 4 stół, 5 grzyby, 6 sowy (dwie kości), 7 stół i kupiec, 8 golem (bez kości, za to oddaje całe życie), 9 królowa.
   Demo niczego nigdzie nie wysyła, a postęp trzyma pod własnymi nazwami, więc nie miesza się z grą z tej samej strony.
   Ładuje się jako pierwszy, przed adres.js; mapa() woła podroz.js, gotowe() też podroz.js, gdy wszystko jest już wczytane, a koniec() ekran po bossie. */
const Demo = !window.DEMO ? null : (() => {
  const PRZED = 'wizzzrd_demo_', ROZDZKI = [null, 'piorun', 'natura']; // ogień wskakuje do pierwszej różdżki na końcu opowieści; z tych trzech żywiołów najłatwiej o combo

  /* ---------- pamięć: te same nazwy co w grze, ale z przedrostkiem ---------- */
  function osobno(ktora) {
    let P = null; try { P = window[ktora]; } catch (e) {} const T = () => { if (!P) throw new Error('brak pamięci'); return P; }, moje = () => Object.keys(T()).filter(k => k.startsWith(PRZED)).map(k => k.slice(PRZED.length));
    const F = { getItem: k => T().getItem(PRZED + k), setItem: (k, v) => T().setItem(PRZED + k, v), removeItem: k => T().removeItem(PRZED + k), clear: () => moje().forEach(F.removeItem), key: n => moje()[n] ?? null };
    const W = new Proxy(F, { get: (f, k) => k === 'length' ? moje().length : typeof k !== 'string' ? undefined : k in f ? f[k] : F.getItem(k) ?? undefined, set: (f, k, v) => { F.setItem(k, String(v)); return true; }, has: (f, k) => k in f || F.getItem(k) !== null, deleteProperty: (f, k) => { F.removeItem(k); return true; }, ownKeys: moje, getOwnPropertyDescriptor: (f, k) => { const v = F.getItem(k); return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; } });
    try { Object.defineProperty(window, ktora, { value: W, configurable: true }); } catch (e) {}
  }
  osobno('localStorage'); osobno('sessionStorage');

  /* ---------- adres: ?pl albo ?en ustawia język, reszta (testy, pokoje) w demo nie działa ---------- */
  const j = /[?&](pl|en)\b/.exec(location.search); if (j) try { localStorage.setItem('fig_jezyk', j[1]); } catch (e) {}
  if (location.search || location.hash) try { history.replaceState(null, '', location.pathname); } catch (e) {} // bez tego odświeżenie cofałoby język zmieniony w opcjach

  const nowa = () => ({ roz: 3, ob: 3, r: [...ROZDZKI] }); // co ma nowa gra ponad zwykły początek
  function mapa() { // przed gra.js, które wydłuża areny
    const m = KRAINY[0].m; m.splice(8, 1) /* bez stołu przed bossem */; m.splice(7, 0, { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 }); m[8].pelne = 1; Object.assign(m[9], { ost: 1, zapis: 1 /* po śmierci u bossa golema nie bije się drugi raz */ }); /* po królowej nie ma już stołu, więc nie ma i kości */ SKLEPY[0] = [7];
    // las jest zrobiony pod jedną różdżkę, więc z trzema pierwsze areny nikomu nie robiły krzywdy (autor, 2026-12-31): potworów przychodzi więcej naraz, żyją dłużej i są szybsze
    const w = (k, n) => Array(n).fill(k); m[1].fale = [['!slime'], w('slime', 5)]; m[2].fale = [w('slime', 4), w('slime', 6)]; m[3].fale = [['!ropucha'], ['ropucha', 'ropucha', 'slime', 'slime']]; m[5].fale = [['!grzyb'], ['grzyb', 'ropucha', 'slime', 'slime']]; m[5].druga = [['grzyb', 'grzyb', 'slime'], ['grzyb', 'ropucha', 'slime', 'slime'], ['grzyb', 'grzyb', 'ropucha', 'slime']]; m[6].fale = [['!sowa'], ['sowa', 'sowa', 'grzyb', 'slime']];
    Object.assign(TRUDNE.miejsce, { 1: { zycie: 1.6, tempo: 1.15 }, 2: { zycie: 1.6, tempo: 1.4 }, 3: { zycie: 1.2, tempo: .68 }, 5: { zycie: 1.2, tempo: .62 }, 6: { zycie: 1.5, tempo: 1.22 } });
    delete TRUDNE.miejsce[7]; TRUDNE.miejsce[8] = { tempo: 1.25 }; TRUDNE.boss.krolowa = { zycie: 1.05, tempo: .7, co: 1.5 }; // golem stoi o jedno miejsce dalej; z trzema różdżkami las jest za łatwy, więc golem zabiera średniemu graczowi około jednej trzeciej życia, a królowa około połowy (mierzy boty/demo.mjs gracze); życia nie dokładamy, żeby walki nie były dłuższe
    const sa = zywiolyP(); RUNY.splice(0, 99, ...sa); for (const k in REAKCJE) if (k.split('_').some(q => !sa.includes(q))) delete REAKCJE[k]; // trzech żywiołów ten mag nie ma wcale, więc demo nie pobiera ich obrazków
    Object.assign(ANG, { 'Zagraj w demo': 'Play the demo', 'Wróć do gry': 'Back to the game', 'To koniec demo': 'That is the end of the demo', 'W całej grze czekają nowe krainy, bossowie i magowie.': 'New lands, bosses and mages are waiting in the full game.', 'O grze': 'About the game', 'Jeszcze\u00a0raz': 'Play again' /* twarda spacja: po przegranej ten sam napis znaczy „Try again” */, 'Zacznij demo od nowa': 'Start the demo over' });
  }
  function gotowe() { // wszystko, co w grze prowadzi poza las, znika
    const start = pokazStart, opcje = rysOpcje; Nowi.pokaz = potem => potem && potem(); Nowi.tik = () => {};
    window.pokazStart = () => { start(); $('miejsca').hidden = true; $('podroz').textContent = wPrzygodzie() ? 'Wróć do gry' : 'Zagraj w demo'; $('podroz').classList.add('dlugi'); /* mniejsze litery, bo po angielsku napis jest dłuższy */ };
    window.rysOpcje = () => { opcje(); for (const n of ['o_testy', 'o_kod', 'o_pryw']) if ($(n)) $(n).hidden = true; if (!$('start').hidden) $('o_menu').hidden = true; if (!$('o_reset').classList.contains('pewny')) $('o_reset').textContent = 'Zacznij demo od nowa'; };
    $('o_deska').querySelector('h2').onclick = null; // pięć dotknięć nie odsłania testów
    const jeszcze = $('jeszcze').onclick, inna = $('inna').onclick; $('jeszcze').onclick = () => S.wygrana ? podroz(nowaPdr()) : jeszcze(); $('inna').onclick = () => { if (!S.wygrana) return inna(); const a = jezyk === 'pl' ? '../wizzzrd-pl.html' : '../wizzzrd.html?en'; try { window.top.location.href = new URL(a, location.href).href; } catch (e) { location.href = a; } }; // także wtedy, gdy strona pokazuje demo w ramce
  }
  function koniec() { // po królowej: ten sam ekran co po każdej krainie, z różdżkami, które ułożył gracz
    PDR.por = 0; PDR.koniec = 1; zapisz(); $('koniec').querySelector('h2').textContent = 'To koniec demo'; $('wynik').hidden = $('reakcja').hidden = true; /* napis z ostatniego ciosu nie może zostać na obrazku królowej */ $('zebrane').hidden = $('cdn').hidden = $('inna').hidden = false; $('zebrane').innerHTML = ukladHtml(); $('cdn').textContent = 'W całej grze czekają nowe krainy, bossowie i magowie.'; $('cdn').style.cssText = 'max-width:330px;text-align:center;text-wrap:balance'; $('pokonany').style.maxHeight = 'calc(40dvh - 115px)'; /* na małym telefonie wszystko ma się zmieścić */ $('jeszcze').textContent = 'Jeszcze\u00a0raz'; $('inna').textContent = 'O grze';
  }
  return { nowa, mapa, gotowe, koniec };
})();
