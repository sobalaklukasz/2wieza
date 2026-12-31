'use strict';
/* Adresy plików. Każdy plik ma w adresie skrót własnej treści, więc telefon pobiera od nowa tylko to, co się zmieniło.
   W js adres pisze się zawsze przez adr('g/nazwa.webp'); w css i html skrót wpisuje robocze/wersje.py przy publikacji, ono też robi tabelę wersje.js.
   Numer wydania jest w <meta name="wydanie"> w index.html i zmienia się przy każdej publikacji. */
performance.setResourceTimingBufferSize?.(3000); // zwykle przeglądarka pamięta 250 pobrań, a logi.js liczy wszystkie
const WYDANIE = (/v=(\d+)/.exec((document.querySelector('meta[name=wydanie]') || {}).content) || [0, '0'])[1];
const adr = f => f + '?v=' + (WERSJE[f] || WYDANIE); // plik spoza tabeli (nowy, jeszcze przed publikacją) dostaje numer wydania
let zMag = 0, bMag = 0; if (navigator.serviceWorker) navigator.serviceWorker.onmessage = e => { if (e.data.siec) { zMag++; bMag += e.data.siec; } }; // co z sieci wziął magazyn
const zSieci = () => { const l = performance.getEntriesByType('resource').filter(e => e.transferSize > 0 && !e.workerStart); return { pliki: l.length + zMag, mb: Math.round((l.reduce((a, e) => a + e.transferSize, 0) + bMag) / 1e4) / 100 }; }; // od włączenia gry; samo pytanie „czy plik się zmienił” też się liczy, a to, co było w telefonie, nie
let bylaWTle = document.hidden; document.addEventListener('visibilitychange', () => { if (document.hidden) bylaWTle = true; }); // do zapisu „start”: w tle telefon pobiera dużo wolniej
/* Magazyn (sw.js): GitHub Pages po każdej publikacji daje nową datę także plikom, których nikt nie ruszał, i po 10 minutach telefon pobierałby je drugi raz. Magazyn trzyma je w telefonie po adresie ze skrótem.
   Dostaje listę: co jest aktualne (resztę wyrzuca), co ta strona już pobrała, zanim zaczął działać, i która strona właśnie działa (jej kopia włącza grę bez internetu). Tylko na prawdziwej stronie; próba na localhost: ?sw. Bez niego gra działa tak samo, tylko więcej pobiera. */
async function magazyn() {
  if (window.DEMO || !navigator.serviceWorker || !/(\.github\.io|(^|\.)hoshibit\.com)$/.test(location.hostname) && !/[?&]sw\b/.test(location.search)) return;
  try {
    await navigator.serviceWorker.register('sw.js'); const r = await navigator.serviceWorker.ready, l = [...Object.keys(WERSJE).map(adr), ...[...document.querySelectorAll('script[src],link[href]')].map(e => e.getAttribute('src') || e.getAttribute('href'))];
    r.active.postMessage({ nr: +WYDANIE, strona: location.href.split('#')[0], teraz: l.map(a => new URL(a, document.baseURI).href), mam: performance.getEntriesByType('resource').map(e => e.name) });
  } catch (e) { console.warn('magazyn', e); } // prywatne okno albo brak miejsca
}
