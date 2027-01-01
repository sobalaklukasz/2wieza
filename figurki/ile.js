'use strict';
/* Konkretne liczby przy różdżkach i runach (autor, 2027-01-01): „przy różdżkach i runach daj konkretne liczby, np. 6 obrażeń na sekundę, kolorem żywiołu, bo tym samym kolorem widać je w walce; przy ulepszonych większe”.
   Liczby biorą się z tych samych wzorów, z których liczy walka: różdżka z moc() (gra.js), runa z dodatki() i dodatkiNowe() (podroz.js, czary.js). Gdy zmienia się tam wzór, trzeba zmienić go też tu; pilnuje tego test robocze/boty/v275.mjs.
   Skróty (autor, 2027-01-01): po polsku „obr” i „obr/s”, po angielsku „dmg” i „dps” (WZORY w jezyk.js).
   Krytyk, życie maga i to, czy stoi, nie są wliczone. Ładuje się przed opcje.js. */
const Ile = (() => {
  const calk = n => max(1, Math.round(n)), kol = (k, t) => `<i class="ilo" style="--k:${W[k].kol}">${t}</i>`, ob = n => n + ' obr';
  function bije(k, l, nr = 0) { podglad = { l }; const b = moc(k, nr); podglad = null; return b; }
  const sek = (k, l, nr) => bije(k, l, nr).sila * 60 / Math.ceil(tempoR(k) * 60 - .01); // śmierć rani co kilka klatek bez przerwy, więc liczy się sekunda
  function liczba(k, l, nr) { // najważniejsza liczba różdżki
    const b = bije(k, l, nr); return calk(k === 'smierc' ? sek(k, l, nr) : k === 'trucizna' ? b.jad * 2.4 : k === 'woda' ? b.pryska : k === 'wiatr' ? b.bum : b.sila);
  }
  function ileRoz(k, l, nr) {
    const n = liczba(k, l, nr), t = k === 'smierc' || k === 'trucizna' ? n + ' obr/s' : k === 'zimno' || k === 'natura' && l > 1 ? 'po ' + ob(n) : k === 'piorun' ? `do ${n} obr` : k === 'swiatlo' ? `od ${n} do ${calk(bije(k, l, nr).sila * 2)} obr` : ob(n); return kol(k, t);
  }
  const robi = (k, l, nr) => k === 'ogien' ? `${['wybuch', 'duży wybuch', 'ogromny wybuch'][l]}: ${kol(k, ob(calk(bije(k, l, nr).sila * .55)))}` : LEG[k][l]; // wybuch ognia rani wrogów obok trafionego i ma własną liczbę (autor, 2027-01-01); .55 jak w gra.js
  const roz = (k, l, nr) => k === 'ogien' ? `${ileRoz(k, l, nr)}, ${robi(k, l, nr)}` : `${LEG[k][l]}: ${ileRoz(k, l, nr)}`; // co robi różdżka: zdanie z LEG i liczba
  const ulamek = n => String(Math.round(n * 10) / 10).replace('.', ',');
  function ileRuny(k, n, u) { // n: ile takich run przy różdżce, u: poziom ich miejsc (1, 1,4 albo 1,8)
    const kr = 1 + .5 * KR(); switch (k) {
      case 'ogien': return calk(4 * n * kr * u) + ' obr/s'; case 'trucizna': return calk(3.4 * n * kr * u) + ' obr/s'; case 'woda': return ob(calk(4 * n * kr * u * rytm()));
      case 'piorun': return `+${calk((n > 1 ? 50 : 28) * u)}%`; case 'zimno': return `${calk(100 * (1 - (.55 - .25 * (u - 1))))}%`; case 'natura': return ulamek(1.3 * (n > 1 ? 1.5 : 1) * u) + ' s';
      case 'swiatlo': return calk(min(1, .16 * n * u) * 100) + '% szans'; case 'smierc': return `1 życie na ${calk(1 / (.05 * n * u * rytm()))} trafień`; case 'wiatr': return `poniżej ${calk(100 * (.16 * u + .08 * (n - 1)))}% życia`;
    } return '';
  }
  const runa = (k, l, krotko, n = 1, u = 1 + .4 * l) => { const t = ileRuny(k, n, u), s = krotko ? SKROT[k][0] /* siłę mówi już liczba */ : CO_ROBI[k][l]; return t ? `${s}: ${kol(k, t)}` : s; };
  const obok = nr => { const g = sasiedzi(nr).filter(n => n < PDR.ob && PDR.m[n]); return [...new Set(g.map(n => PDR.m[n]))].map(k => { const l = g.filter(n => PDR.m[n] === k).map(n => poz('m' + n)); return [k, runa(k, max(...l), 1, l.length, l.reduce((a, p) => a + 1 + .4 * p, 0) / l.length)]; }); }; // runy przy różdżce nr: [żywioł, opis z liczbą]
  return { roz, robi, ileRoz, runa, obok, liczba, ileRuny };
})();
