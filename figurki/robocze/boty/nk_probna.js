/* Kraina na próbę: sprawdza silnik nowych krain (nowe_krainy.mjs) i jest pełnym, krótkim przykładem pliku krainy. Gra jej nie wczytuje, bo leży w robocze/. Wszystkie obrazki są pożyczone ze starej gry, więc nie ma własnego folderu w g/.
   Prawdziwa kraina leży w figurki/nk_<id>.js i ma obrazki w g/<id>/. Opis każdego pola: robocze/NOWE_KRAINY.md. */
Nk.dodaj((() => {
  const co = 3.2; // stałe i funkcje krainy są tutaj, w środku, bo wszystkie pliki gry mają wspólne nazwy
  const padaj = (p, ile) => { const l = Nk.wewn(p).filter(k => !Nk.zajety(k)); while (ile-- > 0 && l.length > 4) Nk.zapadnij(l.splice(floor(random() * l.length), 1)[0], { za: 1, na: 2.4, zrodlo: 'dziura' }); };
  return {
    id: 'probna', nazwa: 'Kraina na próbę', opis: 'Podłoga zapada się i wraca.', koniec: 'Próba skończona', dol: '#050308',
    teren: { ziemia: '/ar_skala', podloga: '/ar_tafla', skad: 'cmentarz', rogi: 'cmentarz', bruk: '#5a5068', brama: ['k1', 'k2', 's3'], duze: { d1: 160, d2: 170, d3: 150 }, srednie: { d4: 150, d5: 130, k1: 112 }, male: { k2: 60, s3: 62, s5: 66 }, barwy: { dal: [60, 60, 80] } },
    obrazki: [['kolo', '/ui_krag']], stare: ['siec_z'],
    miejsca: ['stol', { c: 3, j: 5, fale: [['pr_grzyb', 'pr_grzyb'], ['pr_grzyb', 'pr_grzyb', 'pr_grzyb']] }, { c: 3, j: 6, fale: [['!pr_slimak'], ['+pr_grzyb', 'pr_slimak']] }, { c: 3, j: 6, fale: [['pr_duch', 'pr_grzyb'], ['+pr_slimak', 'pr_duch', 'pr_duch']] }, 'stol', { c: 3, j: 6, fale: [['pr_szef']], boss: 1 }],
    potwory: {
      pr_grzyb: { nazwa: 'Piłkarz', img: 'grzyb', kol: '#a86a1e', dobil: 'Piłka była szybsza.', poc: '/po_skala', m: { ruch: 'kolysz', mon: 2, hp: 50, krok: 34, h: 4, waga: 1 },
        zachowaj(w, dt, wol, d, kat) { w.rz = (w.rz ?? los(1, 2)) - dt * wol; if (w.rz < 0 && d < 330) { w.rz = 3; bujnij(w, 12); kulka(w, kat, 150); } } }, // nic nie oddaje, więc potem i tak idzie na maga
      pr_slimak: { nazwa: 'Chowacz', img: 'slimak', stany: { schowany: [94, 200, 88, 0, '/nagrobek'] }, kol: '#6a7a80', dobil: 'Chowacz się nie schował.', m: { ruch: 'kolysz', mon: 3, hp: 70, krok: 26, h: 3, waga: 1.4 },
        zachowaj(w, dt) { w.rz = (w.rz ?? 2) - dt; if (w.rz < 0) { w.sch = !w.sch; w.rz = w.sch ? 1.6 : 2.4; Nk.obraz(w, w.sch && 'schowany'); bujnij(w, 10); } return w.sch; } },
      pr_duch: { nazwa: 'Rzucacz', img: 'duch', pek: 0, kol: '#c8d8d0', dobil: 'Rzucacz trafił w kapelusz.', m: { ruch: 'zawis', mon: 3, hp: 44, krok: 60, h: 36, waga: .8, dystans: 130 },
        zachowaj(w, dt, wol, d) { w.rz = (w.rz ?? 1.5) - dt * wol; if (w.rz < 0 && d < 330) { w.rz = 3.4; const m = S.mag; Nk.rzuc(w, m.x, m.y, { r: 40, d: 1, img: 'z_kamien', szer: 34, zrodlo: 'rzut' }); } } },
      pr_szef: { nazwa: 'Szef próby', img: 'kroltroli', z: 'kroltroli_z', kol: '#7a8aa0', dobil: 'Szef próby jest zadowolony.', m: { ruch: 'kolysz', mon: 55, hp: 12000, krok: 28, h: 5, waga: 3.4, promien: 90, boss: 1, co: 1.4, ataki: ['dziury', 'tup', 'hop', 'wachlarz'] }, faza2: { zly: 1, atak: 'dziury', mow: 'Szef się zdenerwował!' } }
    },
    ataki: {
      dziury(w, a) { if (!a.k) { a.k = 1; bujnij(w, 14); padaj(S.mapa[S.nr], w.hp < w.max / 2 ? 5 : 3); } return a.t > 1.4; },
      hop(w, a) { if (!a.k) { a.k = 1; const m = S.mag, c = Nk.wolneObok(m.x, m.y, 34); Nk.znakKola(c.x, c.y, 90, 1.1); Nk.skok(w, { x: c.x, y: c.y, d: 1.1, h: 200, boss: 1, po: q => { wstrzas(10); trafPole({ x: q.x, y: q.y, r: 90 }, q, 1); } }); } return a.t > 1.5; }
    },
    zrodla: { dziura: { img: '/z_kamien', dobil: 'Podłogi zabrakło.' }, rzut: { img: '/duch', dobil: 'Kamień leciał prosto na ciebie.' } },
    mowa: [[1, 'mag', ['Podłoga się rusza!']]],
    ang: { 'Kraina na próbę': 'Test land', 'Podłoga zapada się i wraca.': 'The floor falls and comes back.', 'Próba skończona': 'Test complete' },
    haki: {
      plansza() { Nk.st.co = 2; },
      walka(dt, p) { if ((Nk.st.co -= dt) < 0) { Nk.st.co = co; padaj(p, 2); } },
      kula(q, moja, dt) { if (!moja && q.kto.k === 'pr_grzyb' && Nk.odbij(q, dt)) { q.odb = (q.odb || 0) + 1; dzw('stuk'); return q.odb < 4; } },
      tempo: o => o === S.mag ? 1 : .95,
      trafiony: (w, ile) => w.sch ? ile * .3 : ile
    }
  };
})());
