'use strict';
/* Zestaw kafli. Bok: bit 1 góra, 2 góra-prawo, 4 dół-prawo, 8 dół, 16 dół-lewo, 32 góra-lewo.
   Droga: wszystkie 64 układy są w drogi.webp. Las to osobne elementy l_*, rama ekranu r_*. */
const SASIAD = [[0, -2, 1], [1, -1, 2], [1, 1, 4], [0, 2, 8], [-1, 1, 16], [-1, -1, 32]];
const LAS = [...Array.from({ length: 11 }, (_, i) => 'l_d' + (i + 1)), ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => 'l_s' + i), 'l_k1', 'l_k2', 'l_b1', 'l_b2', 'l_b3', 'l_k4', 'l_gl', 'l_g2', 'l_g3', 'l_g4'];
const OZDOBY = ['l_x1', 'l_x2', 'l_x3', 'l_x4', 'l_x5', 'l_x6', 'l_gr', 'l_la']; // jedna duża ozdoba na polanę i dwa ciepłe światła: grzybki i latarnia
const KAFLE = [...Array.from({ length: 24 }, (_, i) => 'h0_' + i), ...OZDOBY, 'laczenia', 'drogi', 'bruk', 'bruk_nr', ...LAS, ...LAS.map(n => n.replace('l_', 'c_')), 'r_ld', 'r_pd', 'r_lg', 'r_pg'];
/* Mroczny las ma własne pliki: podłoga la_* (12 kafli ubitej ziemi i 12 mchu, które razem tworzą jeden ciągły obraz), liście m_* i rama ekranu v_*. W grze noszą te same nazwy co w innych krainach. */
const PLIK = n => n.replace(/^h0_/, 'la_').replace(/^l_/, 'm_').replace(/^r_/, 'v_');
function zlozKafel(I, ziemia, droga) {
  const c = document.createElement('canvas'); c.width = 442; c.height = 302; const g = c.getContext('2d');
  g.drawImage(I['h0_' + ziemia], 0, 0);
  if (droga) g.drawImage(I.drogi, droga % 8 * 340, (droga >> 3) * 232, 340, 232, 0, 0, 442, 302);
  return c;
}
