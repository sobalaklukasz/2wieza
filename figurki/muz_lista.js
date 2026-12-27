'use strict';
/* Utwory do wyboru: wspólna lista strony z muzyką (muzyka.html) i gry (muzyka.js). dl: długość pętli w sekundach, co do próbki. */
const UTWORY = [
  { n: 1, gdzie: 'sklep', nazwa: 'Sakiewka', opis: 'Skoczna i figlarna. Okaryna i marimba.', fig: 'ps_goblin', bpm: 116, dl: 128 * 60 / 116 },
  { n: 2, gdzie: 'sklep', nazwa: 'Herbata u kupca', opis: 'Spokojny, ciepły walc. Pozytywka i harfa.', fig: 'ps_niedzwiedz', bpm: 92, dl: 96 * 60 / 92 },
  { n: 3, gdzie: 'sklep', nazwa: 'Szop na palcach', opis: 'Żartobliwa skradanka. Klarnet i pstryki.', fig: 'szop', bpm: 104, dl: 128 * 60 / 104 },
  { n: 4, gdzie: 'sklep', nazwa: 'Jarmark', opis: 'Szybki taniec. Cymbały, akordeon, bęben.', fig: 'ps_krasnolud', bpm: 112, dl: 384 * 60 / 336 },
  { n: 5, gdzie: 'areny', nazwa: 'Leśny szlak', opis: 'Marsz przez las. Okaryna, harfa, bębny.', fig: 'grzyb', bpm: 100, dl: 144 * 60 / 100 },
  { n: 6, gdzie: 'areny', nazwa: 'Mokradła', opis: 'Bulgocząca i dziwna. Kalimba i niski klarnet.', fig: 'krolzab', bpm: 112, dl: 140 * 60 / 112 },
  { n: 7, gdzie: 'areny', nazwa: 'Kryształowa jaskinia', opis: 'Cicha i tajemnicza. Szkło, czelesta, echo.', fig: 'pajak', bpm: 76, dl: 112 * 60 / 76 },
  { n: 8, gdzie: 'areny', nazwa: 'Cmentarny walc', opis: 'Straszna na wesoło. Organki i pozytywka.', fig: 'szkielet', bpm: 144, dl: 168 * 60 / 144 },
  { n: 9, gdzie: 'areny', nazwa: 'Gwiezdna świątynia', opis: 'Podniosła. Chór, smyczki, wielki bęben.', fig: 'gargulec', bpm: 84, dl: 112 * 60 / 84 },
  { n: 10, gdzie: 'areny', nazwa: 'Bitwa na planszy', opis: 'Szybka i groźna. Pasuje do bossów.', fig: 'kroltroli', bpm: 138, dl: 176 * 60 / 138 }
];
