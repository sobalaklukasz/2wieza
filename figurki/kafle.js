'use strict';
/* Zestaw kafli. Bok: bit 1 góra, 2 góra-prawo, 4 dół-prawo, 8 dół, 16 dół-lewo, 32 góra-lewo.
   Droga: 64 układy w drogi.webp. Brzeg mapy: las na dowolnym zestawie boków, składany z b<bok>_<wersja>. */
const SASIAD = [[0, -2, 1], [1, -1, 2], [1, 1, 4], [0, 2, 8], [-1, 1, 16], [-1, -1, 32]];
const KAFLE = ['h0_0', 'h0_1', 'h0_2', 'h0_3', 'h0_4', 'h0_5', 'drogi', 'b0_2'];
for (let i = 0; i < 6; i++) KAFLE.push('b' + i + '_0', 'b' + i + '_1');
function zlozKafel(I, ziemia, droga, las, los) {
  const c = document.createElement('canvas'); c.width = 442; c.height = 302; const g = c.getContext('2d');
  g.drawImage(I['h0_' + ziemia], 0, 0);
  if (droga) g.drawImage(I.drogi, droga % 8 * 340, (droga >> 3) * 232, 340, 232, 0, 0, 442, 302);
  for (const i of [0, 1, 5, 2, 4, 3]) if (las >> i & 1) g.drawImage(I['b' + i + '_' + (i === 0 && los % 7 === 3 && !(droga & 1) ? 2 : (los >> i) & 1)], 0, 0);
  return c;
}
