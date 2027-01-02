'use strict';
/* Liczby zadanych obrażeń nad trafionym wrogiem (autor, 2027-01-01): „krótkie pokazanie ile dmg zostało zadane, z koloru żywiołu i szybko niech znikają, w ustawieniach opcja na wyłączenie”.
   Zr(w, żywioł albo kolor) mówi, od czego jest następny cios w tego wroga, a traf i rani (gra.js, czary.js) oddają tu, ile naprawdę zabrał.
   Ciosy tego samego żywiołu w jednego wroga w ciągu ćwierci sekundy to jedna rosnąca liczba, żeby promień śmierci nie sypał dziesięcioma naraz.
   Cyfry są raz malowane do pamięci (pismo ze skalowaną wielkością co klatkę za dużo kosztuje telefon). Ładuje się przed gra.js. */
const Zr = (w, k, ciagle) => { w.lzK = k; w.lzC = ciagle; return w; }; // ciagle: ogień, trucizna i promień śmierci ranią bez przerwy, więc ich liczba rośnie przez sekundę i kończy na tym, co mówi opis („6 obrażeń na sekundę”)
const Liczby = (() => {
  const RAZEM = .25, ZYJE = .6, NAJ = 22, H = 64, CYFRY = '0123456789', PAS = new Map(), BOK = [0, 16, -15, 8, -22, 24, -8]; let wl = null;
  const jest = () => wl ??= store.get('fig_liczby') !== '0', ustaw = v => { wl = !!v; store.set('fig_liczby', v ? '1' : '0'); if (S) S.liczby = []; };
  const gora = w => w.y - w.z - min(118, FIG[w.k][1] * skala(w) * .82), wiek = q => S.t - (q.C ? q.byl : q.od);
  function dodaj(w, ile) { // ile: o tyle naprawdę ubyło mu życia
    const k = w.lzK || '', C = w.lzC; w.lzK = w.lzC = null; if (w.kukla && ile > 0 && ile < 9e4 && !S.pokaz) naKukle(w, ile); if (!jest() || !(ile > .05) || ile >= 9e4 || S.pokaz) return; const l = S.liczby ||= [], o = l.find(q => q.w === w && q.k === k && S.t - q.od < (C ? .9 : RAZEM));
    if (o) { o.n += ile; o.byl = S.t; if (C) { o.x = w.x + o.bok; o.y = gora(w); } return; } const n = w.lzN = (w.lzN ?? -1) + 1; if (l.length >= NAJ) l.shift();
    l.push({ w, k, C, n: ile, od: S.t, byl: S.t, bok: BOK[n % 7], x: w.x + BOK[n % 7], y: gora(w), dy: n % 3 * 7 });
  }
  /* Kukła przy stole (autor, 2027-01-02: „pokazuj nad nimi dps, sprawdź jak inne gry to robią i zrób tak”): jak w ARK średnia z ostatnich 5 sekund, pokazana jako liczba na sekundę. Widać ją po sekundzie bicia, odświeża się trzy razy na sekundę, a 3 s po ostatnim ciosie gaśnie i liczy od nowa. Działa też z wyłączonymi liczbami. */
  const OKNO = 5, KONIEC = 3;
  function naKukle(w, ile) { let q = w.dps; if (!q || S.t - q.ost > KONIEC || S.t < q.ost) q = w.dps = { od: S.t, l: [], n: 0, kiedy: 0 }; q.ost = S.t; const o = q.l[q.l.length - 1]; if (o && S.t - o.t < .1) o.n += ile; else q.l.push({ t: S.t, n: ile }); }
  function rysKukle() { for (const w of S.wrogowie) { const q = w.kukla && !w.pada && w.dps; if (!q) continue; const cisza = S.t - q.ost, al = min(1, (S.t - q.od - 1) / .25, (KONIEC - cisza) / .5); if (!(al > 0)) continue;
    if (S.t >= q.kiedy && cisza < .6) { q.kiedy = S.t + .34; q.l = q.l.filter(o => S.t - o.t < OKNO); q.n = q.l.reduce((a, o) => a + o.n, 0) / min(OKNO, max(1, S.t - q.od)); } const txt = tl(max(1, Math.round(q.n)) + ' obr/s'), x = w.x, y = w.y - w.z - FIG[w.k][1] * skala(w) - 34;
    g.save(); g.globalAlpha = al; g.font = '800 17px ' + CZCION; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#0a0712cc'; g.strokeText(txt, x, y); g.fillStyle = '#ffe2a0'; g.fillText(txt, x, y); g.restore(); } }
  function pas(k) { // dziesięć cyfr w kolorze żywiołu, z ciemnym brzegiem
    let p = PAS.get(k); if (p || !document.fonts.check('800 48px Texturina')) return p; const c = document.createElement('canvas'), q = c.getContext('2d'), f = '800 48px ' + CZCION, kol = W[k] ? W[k].kol : k[0] === '#' ? k : '#f6ead0'; q.font = f; const s = [...CYFRY].map(z => Math.ceil(q.measureText(z).width)); c.width = s.reduce((a, b) => a + b + 12, 0); c.height = H;
    q.font = f; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 6; let x = 0; p = { c, x: [], s }; s.forEach((d, i) => { p.x.push(x); q.strokeStyle = '#0a0712b8'; q.strokeText(CYFRY[i], x + 6, H / 2); q.fillStyle = kol; q.fillText(CYFRY[i], x + 6, H / 2); q.globalAlpha = .28; q.fillStyle = '#fff'; q.fillText(CYFRY[i], x + 6, H / 2); q.globalAlpha = 1; x += d + 12; }); PAS.set(k, p); return p;
  }
  function rys() {
    const l = S.liczby; if (!l || !l.length) return rysKukle(); S.liczby = l.filter(q => wiek(q) < ZYJE);
    for (const q of S.liczby) { const p = pas(q.k); if (!p) continue; const t = wiek(q), sila = min(1, q.n / (.4 * q.w.max)), r = (13 + 8 * sila) * (1 + .35 * max(0, 1 - (S.t - q.byl) / .09)) / 48, c = [...String(max(1, Math.round(q.n)))], W_ = c.reduce((a, z) => a + p.s[z], 0) * r; let x = q.x - W_ / 2; const y = q.y - q.dy - 30 * (1 - (1 - t / ZYJE) ** 2);
      g.globalAlpha = min(1, (ZYJE - t) / .2); for (const z of c) { g.drawImage(p.c, p.x[z], 0, p.s[z] + 12, H, x - 6 * r, y - H / 2 * r, (p.s[z] + 12) * r, H * r); x += p.s[z] * r; } }
    g.globalAlpha = 1; rysKukle();
  }
  return { dodaj, rys, jest, ustaw };
})();
