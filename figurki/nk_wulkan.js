/* Nowa kraina „Ogniste pola” (tryb testowy, silnik: nowekr.js, opis pól i haków: robocze/NOWE_KRAINY.md).
   Mechanika: co kilka sekund parę pól pęka i żarzy się, potem tonie w lawie, a po chwili wraca. Kto na nich stoi, ucieka skokiem i traci życie: mag jedno, potwór ćwiartkę.
   Pola wybiera rozgrzej() (blisko maga i tam, dokąd idą potwory), a bezpiecznie() pilnuje, żeby nikt nie został odcięty. U bossa pole pęka zaraz obok smoka (przyneta()), więc można go na nie zaprowadzić. Kto stoi tuż przy krawędzi dziury, od razu odskakuje (odsun()), bo silnik nie dałby mu tam zrobić kroku. Ogień po ognikach leży w Nk.st.ogien, dziury salamandry w Nk.st.kratery, poduszki bossa w Nk.st.pod. */
Nk.dodaj((() => {
  const o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }, ZAR = ['#ff8a2a', '#ffd060', '#ff5a1a'], pole = k => ({ x: hx(k.c), y: hy(k.j) }), nr = k => klucz(k.c, k.j), KOLO = 64; // KOLO: znak dotyka brzegów kafla
  const iskry = (f, ile, kol = ZAR, m = 1) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: f.x + los(-22, 22), y: f.y + los(-5, 7), z: los(2, 26), vx: los(-34, 34) * m, vy: los(-9, 9), vz: los(60, 150) * m, o: 0, vo: los(-9, 9), r: los(.9, 1.9), kol: kol[i % kol.length], t: .55 }); }; // drobne, szybko gasną

  /* ---------- które pola się zapadną ---------- */
  const zywe = p => p.kafle.filter(k => k.stan === 'lezy'), sasiedzi = (k, ma) => { const l = []; for (let i = 0; i < 6; i++) { const q = klucz(...obok(k.c, k.j, i)); if (ma.has(q)) l.push(q); } return l; };
  function zasieg(p, zle, od) { // ile pól da się obejść, gdy zapadną się wszystkie z zbioru zle (numery pól)
    const ma = new Map(zywe(p).filter(k => !zle.has(nr(k))).map(k => [nr(k), k])), k0 = od && S.kafle.get(poleNa(od.x, od.y)), st = !od ? [ma.keys().next().value] : k0 ? ma.has(nr(k0)) ? [nr(k0)] : sasiedzi(k0, ma) : [], b = new Set(st), wyj = st.length; while (st.length) for (const q of sasiedzi(ma.get(st.pop()), ma)) if (!b.has(q)) { b.add(q); st.push(q); } return { ile: b.size, wszystkie: ma.size, wyj };
  }
  const gorace = p => p.kafle.filter(k => Nk.zajety(k) && k.nkz.f !== 'wraca' || Nk.st.kolej.some(q => q.k === k)); // razem z tymi, które dopiero czekają w kolejce
  function kawalki(p, zle) { const ma = new Map(zywe(p).filter(k => !zle.has(nr(k))).map(k => [nr(k), k])), b = new Set(), l = []; for (const o of ma.keys()) if (!b.has(o)) { b.add(o); const st = [o]; let n = 0; while (st.length) { n++; for (const q of sasiedzi(ma.get(st.pop()), ma)) if (!b.has(q)) { b.add(q); st.push(q); } } l.push(n); } return l; } // na ile części pola dzielą arenę
  function bezpiecznie(p, nowe, luzno) { // zwykle cała arena zostaje w jednym kawałku i mag ma dwie strony do ucieczki; rząd bossa może ją przeciąć, byle magowi zostało dużo miejsca
    const g = gorace(p), zle = new Set([...g, ...nowe].map(nr)), po = new Set([...g.filter(k => !k.dol), ...nowe].map(nr)), /* po: gdy te, które już są w lawie, wrócą */ k0 = S.kafle.get(poleNa(S.mag.x, S.mag.y)), a = zasieg(p, zle, S.mag); if (luzno) return a.wyj > 0 && a.ile >= 8 && zle.size <= p.kafle.length * .34 && [...kawalki(p, zle), ...kawalki(p, po)].every(n => n > 3); return kawalki(p, zle).length === 1 && kawalki(p, po).length === 1 && (a.wyj >= 2 || !(k0 && zle.has(nr(k0))));
  }
  const dokad = w => { const m = S.mag, l = hypot(m.x - w.x, m.y - w.y) || 1, z = min(l, w.m.krok * 1.5) / l; return { x: w.x + (m.x - w.x) * z, y: w.y + (m.y - w.y) * z }; }; // gdzie potwór będzie, gdy pole się zapadnie
  const cieple = k => Nk.zajety(k) || Nk.st.kolej.some(q => q.k === k);
  function bok(o, r = 23, bez = null) { // najbliższe wolne miejsce, najlepiej na chłodnym polu, nie na potworze, a potwór nie wyskoczy magowi na głowę
    const m = S.mag, dm = o.m ? (o.r + m.r) * 1.35 : 0, p = S.mapa[S.nr], tu = k => p.stan !== 'walka' || p.zbior.has(nr(k)); // tu: w czasie walki nikt nie przeskakuje przez cierniową bramę
    for (const od of o === m ? [1.3, .92] : [.92]) for (let R = 8; R < (od > 1 ? 90 : 160); R += 8) for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI + R, x = o.x + cos(a) * R, y = o.y + sin(a) * R * .75; if (!wolno(x, y, r)) continue; const k = stoi(x, y); if (nr(k) !== bez && tu(k) && !cieple(k) && hypot(x - m.x, (y - m.y) * FL) >= dm && !S.wrogowie.some(w => { const c = w.nkSkok || w.skacze || w; /* tam, gdzie zaraz wyląduje */ return w !== o && zywy(w) && hypot(x - c.x, (y - c.y) * FL) < (w.r + o.r) * od; })) return { x, y }; } return Nk.wolneObok(o.x, o.y, 20, bez);
  }
  const uskocz = (o, d, h, b) => { const c = bok(o); Nk.skok(o, { x: c.x, y: c.y, d, h, prz: 6, boss: b }); };
  const wLawie = o => { const k = S.kafle.get(poleNa(o.x, o.y)); return !!k && !!k.dol; }, smok = w => w.k === 'piecuch', nadLawa = w => w.skacze && w.skacze.duzy || w.prz && w.prz.t >= .85; // nadLawa: wielki skok i przelot widma idą górą
  const zajetyA = w => w.m.boss ? w.at && (!smok(w) || /brzuch|zionie/.test(w.at.n0)) : w.prz || w.skor > 0 || w.kam > 0 || w.grN > 0 || w.mierzy > 0 || w.nur && (w.nur.b || w.nur.f !== 'gora'); // zapowiedział atak albo siedzi w skorupie, w kamieniu czy w błocie
  function urwij(w) { // lawa złapała potwora ze starej krainy w środku jego ataku: atak przepada razem ze znakiem, zamiast dokończyć się potem w starym miejscu
    if (w.prz) { w.prz = null; w.pzCd = los(1.6, 3); } if (w.skor > 0 && w.skK !== undefined) { S.kregi = S.kregi.filter(k => k.kto !== w); w.skor = 0; w.stS = (w.st || 0) - 1; } /* ślimak pokaże jeszcze raz, dokąd się potoczy, już z nowego miejsca */ if (w.nur) { zamknijB(w.nur.b); w.nur = { f: 'gora', t: los(1.2, 2.2) }; w.wyn = 1; }
  }
  function odsun(dt) { // wołane co klatkę, gdy jakieś pole leży w lawie. Silnik nie daje zrobić kroku nikomu, kto stoi bliżej niż ok. 27 od krawędzi dziury, więc taki ktoś od razu robi mały skok w bok i znów chodzi
    const m = S.mag, z = S.szop; if (m.t >= .34 && !m.pada && !Nk.wLocie(m) && !wolno(m.x, m.y) && stoi(m.x, m.y)) uskocz(m, .2, 13);
    if (!z.skacze && z.t >= .34 && !wolno(z.x, z.y, 12)) { const c = bok(z, 16); z.skacze = z.nkSkok = { x0: z.x, y0: z.y, x: c.x, y: c.y, t: 0, d: .22, h: 22 }; } if (!dt) return;
    for (const w of S.wrogowie) if (!w.pada && !w.ukr && w.t >= .34 && !w.skacze && !w.cel && !w.wl && !(w.lod > 0) && !(w.banka > 0) && !Nk.wLocie(w) && !(w.z > 2) && !zajetyA(w) && !wolno(w.x, w.y)) uskocz(w, .22, w.m.boss ? 16 : 13, 1); // kto ma już zapowiedziany atak, najpierw go kończy
    for (const w of S.wrogowie) if (w.t < 0 && !w.pada && wLawie(w)) { const c = bok(w); w.x = c.x; w.y = c.y; } // nieumarły, szkielet i połówka golema wracają obok dziury, a nie w lawie
    for (const q of S.monety) if (q.t > .02 && !(q.t < .75 && q.wyl) && wLawie(q)) { const c = Nk.wolneObok(q.x, q.y, 8); q.wyl = 1; q.t = 0; q.vx = (c.x - q.x) / .7; q.vy = (c.y - q.y) / .7; q.vz = 170; } // moneta po kimś, kto padł nad lawą, wyskakuje na brzeg
    for (const d of S.duszki) { const k = S.kafle.get(poleNa(d.x, d.y)); if (k && k.dol && d.t >= .34 && !d.skacze && d.znika === undefined) { const c = Nk.wolneObok(d.x, d.y, 14); d.skacze = { x0: d.x, y0: d.y, x: c.x, y: c.y, t: 0, d: .28, h: 44 }; } } // pomocnicy maga nie stoją w lawie
  }
  function rozsun(dt) { // dwa potwory, które wylądowały w tym samym miejscu, blokowałyby się nawzajem do końca areny (każdy krok zaczyna się za blisko sąsiada), więc rozsuwają się na boki
    const l = S.wrogowie.filter(w => zywy(w) && !w.kukla && !Nk.wLocie(w)); for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) { const a = l[i], b = l[j], x = a.x - b.x, y = (a.y - b.y) * FL, d = hypot(x, y); if (d >= (a.r + b.r) * .9) continue; const k = d > 1 ? atan2(y, x) : i * 2.4, v = 70 * dt; for (const [w, s] of [[a, 1], [b, -1]]) if (!w.skacze) Nk.niesie(w, cos(k) * v * s, sin(k) * v * s / FL); }
  }
  function kara(o, k) { // zamiast zwykłej kary silnika: kto dostaje i jak kto wyskakuje
    const c = pole(k); if (o === S.mag) { if (odl(o, c) < KOLO + 22) { Nk.rani('lawa', c); iskry(o, 10); } const q = bok(o, 23, nr(k)); Nk.skok(o, { x: q.x, y: q.y, d: .28, h: 46 }); return; } if (!o.m || o.nowy > 0) return; if (o.k === 'salamandra') { if (!(o.banka > 0)) nurek(o); return; } /* jej lawa nie parzy */ if (o.m.boss) return poparz(o, k); if (nadLawa(o)) { o.lotK = o.skacze || o.prz; return; } urwij(o);
    iskry(o, 10); traf(o, o.max * (o.du ? .1 : o.zl ? .15 : .25), 1); if (!S.napisy.length) Nk.mow('szop', ['Lawa parzy też potwory!'], 3); if (o.pada) return; if (o.k === 'zolw') return zgas(o, k); const q = bok(o, 23, nr(k)); Nk.skok(o, { x: q.x, y: q.y, d: .36, h: 46 });
  }
  function grzej(k, za, na, znak = 1) { if (!Nk.zapadnij(k, { za, na, znak: 0, gdy: kara })) return 0; const z = k.nkz, { x, y } = pole(k); if (znak) Nk.znakKola(x, y, KOLO, z.za, () => k.nkz === z && z.f === 'drzy' ? z.t : 99); return z; }
  function rozgrzej(p, ile, za, na) {
    const m = S.mag, wr = S.wrogowie.filter(w => zywy(w)).map(w => ({ ...dokad(w), k: w.k })), l = Nk.wewn(p).filter(k => k.stan === 'lezy' && !Nk.zajety(k)), nowe = [], zostalo = floor(p.kafle.length * .32) - gorace(p).length, s = Nk.st; ile = min(ile, zostalo);
    for (let n = 0; n < ile; n++) { const naW = (s.nr + n) % 2 === 1; // na zmianę: pod magiem i na drodze potworów
      const oc = l.filter(k => !nowe.includes(k)).map(k => { const c = pole(k), dm = odl(c, m), dw = wr.reduce((a, w) => min(a, odl(w, c) - (w.k === 'zolw' ? 40 : 0)), 400); return { k, o: (naW ? -dw - max(0, dm - 330) * 2 : -dm - dw * .2) - (dm < 72 && (s.nr < 2 || s.nr % 3) ? 130 : 0) + los(0, 60) }; }).sort((a, b) => b.o - a.o); // pod samymi nogami maga tylko co trzeci raz, a na początku wcale
      const q = oc.slice(0, 12).find(q => bezpiecznie(p, [...nowe, q.k])); if (!q) break; nowe.push(q.k); } s.nr++;
    nowe.forEach((k, i) => s.kolej.push({ k, t: i * .22, za, na, znak: 1 })); if (nowe.length) { dzw('nk_zar'); if (p.nr === 1 && !S.napisy.length) Nk.mow('szop', ['Pole pęka? Uciekaj!'], 3); } // mówi to dopiero wtedy, gdy pierwsze pole naprawdę pęka, i tylko raz; gdy ktoś właśnie mówi, czeka do następnego pola
  }

  function przyneta(p, w) { // boss: gdy smok idzie do maga, pęka pole tuż obok niego. Kto stanie za tym polem, ten wprowadzi smoka prosto w lawę; póki pole pęka, smok tylko idzie
    const m = S.mag, za = smok(w) ? druga(w) ? 1.5 : 1.7 : druga(w) ? 2.1 : 2.5 /* boss ma bić co 3-4 s, więc smok nie czeka długo */, kat = atan2((m.y - w.y) * FL, m.x - w.x), k0 = poleNa(w.x, w.y); let naj = null, ile = -1e9;
    for (const k of Nk.wewn(p)) { const c = pole(k), dx = c.x - w.x, dy = c.y - w.y; if (k.stan !== 'lezy' || cieple(k) || nr(k) === k0 || hypot(dx, dy) > 190) continue; let we = 0; while (we < 1 && poleNa(w.x + dx * we, w.y + dy * we) !== nr(k)) we += .1; const r = atan2(dy * FL, dx) - kat, o = -max(0, we * hypot(dx, dy) - 30) * 1.2 - abs(abs(atan2(sin(r), cos(r))) - .7) * 35 - (odl(c, m) < 90 ? 150 : 0) + los(0, 20); if (o > ile && bezpiecznie(p, [k])) { ile = o; naj = k; } } // we: jak daleko smok ma do brzegu pola
    if (!naj || !grzej(naj, za, 3)) return; if (smok(w)) w.atCd = max(w.atCd ?? 0, za + .05); Nk.st.wab = { t: za }; dzw('nk_zar'); return naj;
  }

  /* ---------- rzędy pól (boss) ---------- */
  const OSIE = [k => k.c, k => (k.c + k.j) / 2, k => (k.j - k.c) / 2]; // w której kolumnie albo na którym skosie leży pole
  function rzad(p, os, ktory, za, na, odw) {
    let l = Nk.wewn(p).filter(k => OSIE[os](k) === ktory && k.stan === 'lezy' && !Nk.zajety(k)).sort((a, b) => os ? a.c - b.c : a.j - b.j); if (odw) l.reverse(); const m = S.mag, st = Nk.st;
    l = l.slice(0, max(0, floor(p.kafle.length * .34) - gorace(p).length)); const po = b => { const z = new Set([...gorace(p), ...l.filter(k => k !== b)].map(nr)); return min(8, zasieg(p, z, m).ile) * 9 + min(4, ...kawalki(p, z)) * 9 - odl(pole(b), m) / 200; };
    while (l.length && !bezpiecznie(p, l, 1)) { const b = l.map(k => [po(k), k]).reduce((a, q) => q[0] > a[0] ? q : a)[1]; l = l.filter(k => k !== b); } if (!l.length) return 0; // zostaje przerwa, przez którą da się wyjść; żaden kawałek areny nie robi się ciasny
    const cz = []; for (const k of l) { const o = cz[cz.length - 1], q = o && o[o.length - 1]; if (q && abs(q.c - k.c) + abs(q.j - k.j) === 2) o.push(k); else cz.push([k]); } let n = 0;
    for (const o of cz) { const a = pole(o[0]), b = pole(o[o.length - 1]), kat = o.length > 1 ? atan2(b.y - a.y, b.x - a.x) : 0; o.forEach((k, i) => st.kolej.push({ k, t: n++ * .05, za, na, znak: 0 })); if (o.length < 2) { st.kolej[st.kolej.length - 1].znak = 1; continue; } const kr = os ? 58 : 48, z = { t: 0 }; st.pasy.push(z); Nk.znakPasa(a.x - cos(kat) * kr, a.y - sin(kat) * kr, kat, hypot(b.x - a.x, b.y - a.y) + 2 * kr, os ? 50 : 56, za + .05 * n + .05, () => Nk.trwa && st.pasy.includes(z) ? z.t : 99); z.d = za + .05 * n + .05; } // kreda znika dopiero, gdy zapadnie się ostatnie pole pasa
    return l.length;
  }

  /* ---------- ognik: skacze po łuku i zostawia palące się ślady ---------- */
  const PALI = 3.4, TLI = .65; // ślad najpierw się tli (nie parzy), potem pali
  const ogniki = w => Nk.st.ogien.filter(o => o.w === w && o.t < o.d), ognik = {
    zachowaj(w, dt, wol, d, kat) {
      w.sk0 ??= w.sk || 1; w.r0 ??= w.r; const n = ogniki(w).length; w.mal = (w.mal ?? 1) + ((1 - .1 * min(3, n)) - (w.mal ?? 1)) * min(1, dt * 5); w.sk = w.sk0 * w.mal; w.r = w.r0 * w.mal; // im dłuższy ślad, tym mniejszy ognik
      const o = w.byl; if (!o) w.byl = { x: w.x, y: w.y, n: 0 }; else if (hypot(w.x - o.x, w.y - o.y) > 26) { if (o.n++ % 2 === 0 && n < 3 && Nk.trwa) { const k = stoi(o.x, o.y); if (k && !Nk.zajety(k)) { const q = { w, x: o.x, y: o.y, t: 0, d: PALI + TLI, kat: los(0, 6), f: floor(los(0, 8)) }; Nk.st.ogien.push(q); Nk.znakKola(q.x, q.y, 10, TLI, () => Nk.trwa && !w.pada ? q.t : 99); } } o.x = w.x; o.y = w.y; }
      w.str ??= random() < .5 ? 1 : -1; if (d > 280) return false; w.czeka -= dt * wol; if (w.czeka > 0) return true; const ku = kat + w.str * (d > 95 ? .85 : .2), kr = w.m.krok * los(.9, 1.1); // idzie dookoła maga, coraz bliżej
      for (const o of [0, -.5 * w.str, .5 * w.str, -1.1 * w.str, 1.1 * w.str, 1.8 * w.str]) { const x = w.x + cos(ku + o) * kr, y = w.y + sin(ku + o) * kr * .8; if (wolno(x, y) && S.wrogowie.every(q => q === w || q.pada || q.ukr || hypot(x - q.x, (y - q.y) * FL) > (q.r + w.r) * .92)) { if (o * w.str > 1.5) w.str *= -1; skocz(w, x, y, .38, w.m.h); return true; } } w.str *= -1; w.czeka = .2; return true;
    }
  };

  /* ---------- żółw: skorupa z przodu, krater na grzbiecie ---------- */
  const DYMI = 3; function zgas(w, k) { const c = bok(w, 23, nr(k)); if (Nk.skok(w, { x: c.x, y: c.y, d: .45, h: 64, prz: 20, po(o) { o.dymi = DYMI; o.wl = { f: 'dymi', t: 0, lagodny: 1 }; dzw('bum'); kurz(o.x, o.y, 1.4); } })) w.wl = null; } // lawa zalała mu krater: siedzi krzywo, dymi i nie może się bronić
  const zolw = {
    zachowaj(w, dt, wol, d, kat) {
      if (w.dymi > 0 && !w.wl) w.wl = { f: 'dymi', t: DYMI - w.dymi, lagodny: 1 }; const q = w.wl, m = S.mag, prawo = m.x > w.x; if (!q) {
        if (!!w.lus !== prawo) { w.obr = (w.obr || 0) + dt * wol; if (w.obr > 1.1) { w.obr = 0; w.lus = prawo ? 1 : 0; w.img = 'zolw' + (prawo ? '_lustro' : '') + (w.zl ? '_zloty' : ''); bujnij(w, 5); } } else w.obr = 0; // powoli obraca się do maga, więc można go obejść
        w.zarzy = 0; w.co = (w.co ?? los(1.2, 2.2)) - dt * wol; if (w.co > 0 || d > 340 || d < 40) return false; w.wl = { f: 'bucha', t: 0 }; dzw('nk_zar'); return true;
      }
      const t0 = q.t; q.t += dt * wol;
      if (q.f === 'dymi') { const f = min(1, q.t / .25), e = 1 - wsp((q.t - DYMI + .3) / .3); w.zarzy = 0; w.dymi = DYMI - q.t; w.a = (w.lus ? 1 : -1) * 17 * wsp(f) * e + 2.6 * sin(q.t * 8) * e; if (floor(q.t / .5) > floor(t0 / .5)) Nk.st.pary.push({ w, t: 0, y: 62, k: 1.1 }); if (q.t >= DYMI) { w.dymi = 0; Nk.przerwij(w); bujnij(w, 8); dzw('stuk'); w.co = los(1.6, 2.4); w.czeka = .4; } return true; } // siedzi przechylony, buja się, a z krateru idzie para
      const g_ = [grzbiet(w).x, w.y + 22]; w.zarzy = q.t < .7 ? .55 * wsp(q.t / .6) : max(0, .55 - (q.t - .7)); w.a = q.t < .7 ? 2.4 * sin(S.t * 52) * q.t : 0; if (q.t < .7 && floor(q.t / .1) > floor(t0 / .1)) iskry({ x: g_[0], y: w.y - 46 }, 1);
      if (t0 < .7 && q.t >= .7) { const kb = kat + PI / 2, v = 34, l = [[m.x + (m.sx ?? ster.x) * v, m.y + (m.sy ?? ster.y) * v]], b = los(92, 116); for (const s of [-1, 1]) l.push([m.x + cos(kb) * b * s, m.y + sin(kb) * b * .7 * s]); dzw('wybuch', .7); bujnij(w, 10); l.forEach(([x, y], i) => { if (!stoi(x, y)) return; const r = Nk.rzuc(w, x, y, { r: 30, d: 1.35, op: i * .2, img: 'kula', szer: 40, kol: '#7a3a24' }); r.x0 = g_[0]; r.y0 = g_[1]; }); }
      if (q.t > 1.5) { Nk.przerwij(w); w.co = los(5, 6.4); } return true;
    }
  };
  const grzbiet = w => ({ x: w.x + (w.lus ? -1 : 1) * 6 * (w.sk || 1), y: w.y - 50 * (w.sk || 1) }), bryzg = r => { r.d = 1e9; r.nie = 1; dzw('bum', .7); kurz(r.x, r.y, 1.4); trzes = max(trzes, 3); S.kregi.push({ typ: 'slad', x: r.x, y: r.y, r: 24, t: 0, d: 1.4 }); trafPole({ x: r.x, y: r.y, r: r.r + 8 }, r.kto); iskry(r, 7, ZAR, 1.2); }; // kula z krateru zabiera jedno życie, nie dwa jak zwykły głaz

  /* ---------- salamandra: nurkuje w lawie i wyskakuje obok maga ---------- */
  function krater(x, y, w, a) { const q = { x, y, t: 0, d: 0, w, a }; /* zamyka się, gdy skończy się atak a */ Nk.st.kratery.push(q); return q; }
  function nurek(w) { w.wl = { f: 'pod', t: 0, x: w.x, y: w.y }; w.ukr = 1; w.wyn = 0; w.z = w.a = 0; w.skacze = null; dzw('nk_plusk'); } // wpada do lawy razem z polem i nic jej nie jest
  const salamandra = {
    zachowaj(w, dt, wol, d) {
      const q = w.wl, m = S.mag; if (!q) { if (w.ukr) { w.ukr = 0; w.wyn = 1; } w.co = (w.co ?? los(.8, 1.8)) - dt * wol; if (w.co > 0 || d > 340) return false; { const n = w.wl = { f: 'nur', t: 0, x: w.x, y: w.y }; n.kr = krater(w.x, w.y, w, n); } dzw('kamien', .8); return true; }
      const t0 = q.t, r = 46; q.t += dt * wol;
      if (q.f === 'nur' && hypot(w.x - q.x, w.y - q.y) > 14) { Nk.przerwij(w); w.z = 0; w.co = los(.8, 1.4); return true; } /* wir albo fala odciągnęły ją od krateru */ if (q.f === 'nur') { const f = o1((q.t - .3) / .4); w.z = 34 * sin(o1(q.t / .5) * PI); w.wyn = 1 - wsp(f); w.a = 0; if (f >= 1) { w.ukr = 1; w.z = 0; q.kr.koniec = 1; q.f = 'pod'; q.t = 0; iskry(w, 8); dzw('nk_plusk', .8); } return true; }
      if (q.f === 'pod') { if (q.t < .3) return true; let c = null; for (let i = 0; i < 30 && !c; i++) { const a = random() * 2 * PI, l = i < 8 ? los(0, 30) : los(20, 120), x = m.x + (m.sx ?? ster.x) * 40 + cos(a) * l, y = m.y + (m.sy ?? ster.y) * 32 + sin(a) * l * .7, k = stoi(x, y); if (k && !Nk.zajety(k) && wolno(x, y, 26)) c = { x, y }; } if (!c) { q.t = .1; return true; } q.x0 = w.x; q.y0 = w.y; Object.assign(q, c, { f: 'cel', t: 0 }); w.x = c.x; w.y = c.y; Nk.znakKola(c.x, c.y, r, 1.3, () => w.wl === q && q.f === 'cel' ? q.t : 99); dzw('kamien', .6); return true; }
      if (q.f === 'cel') { if (t0 < .75 && q.t >= .75) { q.kr = krater(w.x, w.y, w, q); dzw('kamien'); } if (q.t >= 1.3) { q.f = 'wyn'; q.t = 0; q.lagodny = 1; w.ukr = 0; w.wyn = .05; dzw('nk_plusk'); dzw('zryw'); iskry(w, 12, ZAR, 1.3); trafPole({ x: w.x, y: w.y, r: r + 6 }, w, 1); } return true; }
      if (q.f === 'wyn') { const f = o1(q.t / .5); w.wyn = min(1, .05 + f * 3); w.z = 78 * 4 * f * (1 - f); if (f >= 1) { q.f = 'odp'; q.t = 0; q.kr.koniec = 1; w.wyn = 1; w.z = 0; bujnij(w, 8); dzw('stuk'); kurz(w.x, w.y, .8); } return true; }
      w.a = 2.4 * sin(q.t * 7); if (floor(q.t / .55) > floor(t0 / .55)) Nk.st.pary.push({ w, t: 0, y: 58, k: .9 }); if (q.t > 1.9) { Nk.przerwij(w); w.co = los(3.2, 4.4); } return true; // zdyszana, chwilę odpoczywa
    }
  };

  /* ---------- boss ---------- */
  const druga = w => w.hp < w.max / 2, spokoj = w => { w.at = null; w.a = w.z = w.zarzy = 0; w.sk = w.niewid = 1; };
  function poparz(w, k) { // lawa pod smokiem: podskakuje jak oparzony, gubi atak i chwilę sapie
    if (w.z > 10) return; /* leci nad dziurą */ iskry(w, 16, ZAR, 1.4); traf(w, w.max * .05, 1); if (w.pada) return; spokoj(w); w.atCd = 1.5; const c = bok(w, 24, nr(k)); Nk.skok(w, { x: c.x, y: c.y, d: .5, h: 62, prz: 14, boss: 1 }); Nk.st.pary.push({ w, t: 0 }, { w, t: -.45 }); dzw('nk_chrap', 1.3);
  }
  function odrzuc(w) { const m = S.mag, k = m.x === w.x && m.y === w.y ? los(0, 6.28) : atan2(m.y - w.y, m.x - w.x); let c = null; for (const o of [0, .5, -.5, 1, -1]) { const x = w.x + cos(k + o) * 138, y = w.y + sin(k + o) * 108; if (!c && wolno(x, y) && !cieple(stoi(x, y))) c = { x, y }; } Nk.skok(m, { ...(c || { x: w.x + cos(k) * 138, y: w.y + sin(k) * 108 }), d: .46, h: 50 }); } // smok odpycha maga brzuchem, więc nikt nie obrywa pod nim drugi raz
  function dolec() { // kto już skoczył, ten najpierw wyląduje, choćby grało disco albo ogłuszył go czar (tak jak stare potwory); lód, bańkę i zatrzymany czas robi silnik
    const s = Nk.st, dr = S.t - (s.tt ?? S.t); s.tt = S.t; for (const w of S.wrogowie) { w.lot0 = null; if (w.lotK) { w.nkSkok = null; if (w.lotK !== w.prz) w.skacze = w.lotK; w.lotK = null; } } if (S.stopDo > S.t) return dr;
    for (const w of S.wrogowie) { if (S.disco && smok(w) && w.at && w.at.n0 !== 'wulkan_brzuch' && w.z > 0 && !w.nkSkok) w.z = max(0, w.z - 90 * dr); const q = w.pada || w.lod > 0 || w.banka > 0 ? null : w.k === 'salamandra' && w.z > 4 && w.wl && /nur|wyn/.test(w.wl.f) ? w.wl : smok(w) && w.z > 0 && w.at && w.at.n0 === 'wulkan_brzuch' && w.at.f === 1 ? w.at : null; if (!q) continue; if (q.tt === q.t) { if (smok(w)) { q.p = q.t; q.t += dr; ataki.brzuch(w, q, dr); } else salamandra.zachowaj(w, dr, 1.45, odl(w, S.mag)); } q.tt = q.t; } return dr; // ile naprawdę minęło
  }
  const poduszka = (w, x0, y0, x, y, n, d) => { const q = { w, x0, y0, x, y, n, d, t: 0 }; Nk.st.pod.push(q); if (n >= 0) Nk.znakKola(x, y, 48, d, () => Nk.st && Nk.st.pod.includes(q) && !w.pada && Nk.trwa ? q.t : 99); return q; }; // n: ile razy jeszcze się odbije, -1: wraca do smoka
  const ataki = {
    rzedy(w, a) { // klepie łapą w ziemię, a wtedy zapala się cały rząd pól, w którym stoi mag
      const p = S.mapa[S.nr], ii = druga(w), co = ii ? 1.25 : 1.6, ile = 3, za = ii ? 1.35 : 1.6, u = (a.t - .35) % co / co; w.z = a.t > .35 && a.t < .35 + ile * co ? 13 * sin(o1(u * 4) * PI) : 0;
      for (let n = 0; n < ile; n++) if (a.p < .35 + n * co && a.t >= .35 + n * co) { const k = S.kafle.get(poleNa(S.mag.x, S.mag.y)); if (!k) break; let os = floor(random() * 3); if (os === a.os) os = (os + 1) % 3; a.os = os; const v = OSIE[os](k), l = rzad(p, os, v, za, .75, n % 2); if (ii && l) rzad(p, os, v + (random() < .5 ? 2 : -2), za + .2, .75, !(n % 2)); dzw('bum', .5); dzw('nk_zar'); bujnij(w, n % 2 ? 8 : -8); trzes = max(trzes, 3); }
      return a.t > .35 + (ile - 1) * co + za + .7;
    },
    brzuch(w, a, dt) { // wielki skok na brzuch; sąsiednie pola pękają od uderzenia
      const m = S.mag, r = w.m.promien, za = druga(w) ? 1.1 : 1.3; if (!a.f) { let x = m.x, y = m.y; const l = hypot(x - w.x, y - w.y), z = min(1, 250 / (l || 1)); x = w.x + (x - w.x) * z; y = w.y + (y - w.y) * z; if (!wolno(x, y, 30)) ({ x, y } = Nk.wolneObok(x, y, 30)); Object.assign(a, { f: 1, t0: a.t, x0: w.x, y0: w.y, x, y }); const n = a.nr = (a.nr || 0) + 1; Nk.znakKola(x, y, r, za, () => w.at === a && a.nr === n && a.f === 1 && !w.pada ? a.t - a.t0 : 99); dzw('nk_chrap'); }
      const u = a.t - a.t0; if (a.f === 1) { const f = o1((u - .4) / (za - .4)); if (u < .4) { w.a = 1.6 * sin(S.t * 46); return false; } w.a = 0; w.x = a.x0 + (a.x - a.x0) * wsp(f); w.y = a.y0 + (a.y - a.y0) * wsp(f); w.z = 120 * 4 * f * (1 - f); if (f < 1) return false;
        a.f = 2; w.z = 0; dzw('bum'); wstrzas(13); kurz(w.x, w.y, 2.6); S.kregi.push({ typ: 'slad', x: w.x, y: w.y, r, t: 0, d: 2.2 }); trafPole({ x: w.x, y: w.y, r: r + 8 }, w, 1); const p = S.mapa[S.nr], k = S.kafle.get(poleNa(w.x, w.y)), nowe = [], ma = new Map(Nk.wewn(p).map(o => [nr(o), o])); if (k) for (const q of tasuj(sasiedzi(k, ma))) { const o = ma.get(q); if (!Nk.zajety(o) && o.stan === 'lezy' && nowe.length < (druga(w) ? 5 : 4) && bezpiecznie(p, [...nowe, o], 1)) nowe.push(o); } nowe.forEach((o, i) => Nk.st.kolej.push({ k: o, t: .1 + i * .07, za: 1, na: 1, znak: 1 })); dzw('nk_zar'); if (k && k.dol) { poparz(w, k); return true; } /* spadł prosto w lawę */ return false; }
      if (druga(w) && a.nr < 2 && u > za + 1.1) { a.f = 0; return false; } return u > za + (druga(w) ? 1.2 : 1.6);
    },
    chrapie(w, a) { // nabiera powietrza i wypuszcza pierścień iskier
      const ii = druga(w), ile = ii ? 4 : 3, co = ii ? .8 : 1, n = floor(a.t / co), f = a.t / co - n; w.sk = 1 + (n < ile ? .075 * wsp(f / .7) * (f < .7 ? 1 : 1 - wsp((f - .7) / .2)) : 0); if (n < ile && f < .1 && a.k !== n) { a.k = n; dzw('nk_chrap'); }
      for (let i = 0; i < ile; i++) if (a.p < (i + .75) * co && a.t >= (i + .75) * co) { const n0 = S.kulki.length; kulkiKolo(w, ii ? 12 : 9, ii ? 104 : 96, i % 2 * .5 + .25); for (const q of S.kulki.slice(n0)) { const l = hypot(q.vx, q.vy * 1.25) || 1; q.x += q.vx / l * 62; q.y += q.vy / l * 62; q.t = -.16; } /* iskry rosną od zera dookoła smoka, a nie na jego brzuchu */ Nk.st.pary.push({ w, t: 0 }); bujnij(w, 6); } if (a.t < ile * co + .5) return false; w.sk = 1; return true;
    },
    poduszka(w, a) { // rzuca poduszkę, która odbija się raz (zły smok: dwa razy); potem poduszka wraca do smoka
      if (!a.k) { a.k = 1; dzw('zryw', .8); } if (a.t < .45) { w.a = -9 * wsp(a.t / .4) * (sign(S.mag.x - w.x) || 1); return false; } if (a.k < 2) { a.k = 2; w.a = 0; bujnij(w, 14 * (sign(S.mag.x - w.x) || 1)); const m = S.mag; poduszka(w, w.x + 34, w.y + 4, m.x + (m.sx ?? ster.x) * 30, m.y + (m.sy ?? ster.y) * 24, druga(w) ? 2 : 1, druga(w) ? 1.1 : 1.25).pierwszy = 1; dzw('zryw'); }
      return !Nk.st.pod.some(q => q.w === w);
    },
    zionie(w, a) { // rozzłoszczony zieje ogniem: trzy pasy jeden po drugim
      const doBrzegu = (w, kat) => { let dl = 120, d = 120; while (d < 420) { d += 20; if (stoi(w.x + cos(kat) * d, w.y + sin(kat) * d)) dl = d; else if (d - dl > 70) break; } return dl + 14; }; if (!a.l) { a.l = []; a.k = random() < .5 ? 1 : -1; dzw('nk_chrap', 1.3); } const co = .65, za = 1.2; for (let n = 0; n < 3; n++) { const t1 = .25 + n * co; if (a.p < t1 && a.t >= t1) { const m = S.mag, kat = atan2(m.y - w.y, m.x - w.x) + (n === 1 ? 0 : a.k * (n ? .5 : -.5)), o = { t: 0, za, x: w.x, y: w.y, kat, dl: doBrzegu(w, kat), szer: 30, trwa: () => w.at === a && !w.pada }; a.l.push(o); Nk.st.plomien.push(o); Nk.znakPasa(o.x, o.y, kat, o.dl, o.szer, za, () => w.at === a && !w.pada && o.t < za ? o.t : 99); } }
      w.a = 1.4 * sin(S.t * 40) * o1(a.t); w.zarzy = .28 * o1(a.t); for (const o of a.l) if (o.t >= za && !o.bum) { o.bum = 1; dzw('ogien', 1.2); trzes = max(trzes, 4); S.bije = w; trafPole(o, w); for (const q of S.wrogowie) if (q !== w && zywy(q) && wPolu(o, q)) traf(q, q.max * (q.m.boss ? .025 : .25), 1); /* boss: ten drugi, z Egzaminu */ } if (a.t < .25 + 2 * co + za + .8) return false; w.zarzy = 0; return true;
    }
  };
  function lotPod(q, dt) { // poduszka leci łukiem; pierwszy łuk jest najwyższy
    q.t += dt; if (q.t < q.d) return true; if (q.n < 0) { if (!q.w.pada) { bujnij(q.w, 9); dzw('stuk', .8); } return false; } dzw('bum', .8); wstrzas(5); kurz(q.x, q.y, 1.5); S.kregi.push({ typ: 'slad', x: q.x, y: q.y, r: 48, t: 0, d: 1.4 }); if (!q.w.pada && Nk.trwa) { const h = S.mag.hp; trafPole({ x: q.x, y: q.y, r: 50 }, q.w); if (S.mag.hp < h) q.n = 0; } /* kto oberwał, ma spokój: poduszka od razu wraca do smoka */ if (q.w.pada || !Nk.trwa) return false; const m = S.mag; if (!q.n) { poduszka(q.w, q.x, q.y, q.w.x + 34, q.w.y + 4, -1, .7); return false; }
    const x = m.x + (m.sx ?? ster.x) * 26, y = m.y + (m.sy ?? ster.y) * 20, l = hypot(x - q.x, y - q.y) || 1, z = min(1, 210 / l); let X = q.x + (x - q.x) * z, Y = q.y + (y - q.y) * z; if (l < 30) { X = q.x + 1; Y = q.y; } poduszka(q.w, q.x, q.y, X, Y, q.n - 1, druga(q.w) ? 1.05 : 1.15); return false;
  }

  /* ---------- rysowanie ---------- */
  const KATY = [0, 2.09, 4.19], katL = k => KATY[((k.c * 2 + k.j) % 3 + 3) % 3];
  function rysy() { // z obrazka gorącego kafla: osobno sama lawa w pęknięciach i jej rozmyty blask; robi się raz
    const i = I.nk_kafel, w = i.width, h = i.height, pl = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }, [c, k] = pl(w, h); k.drawImage(i, 0, 0); const o = k.getImageData(0, 0, w, h), d = o.data; for (let n = 0; n < d.length; n += 4) { const m = o1((d[n] - d[n + 2] - 48) / 70); d[n] = min(255, d[n] * 1.5); d[n + 1] = min(255, d[n + 1] * 1.25); d[n + 3] *= m; } k.putImageData(o, 0, 0);
    const [m, q] = pl(w >> 4, h >> 4), [b, r] = pl(w >> 1, h >> 1); q.drawImage(c, 0, 0, m.width, m.height); r.imageSmoothingQuality = 'high'; r.drawImage(m, 0, 0, b.width, b.height); I.nk_rysy = c; I.nk_rysy_b = b; I.nk_kafel_c = filtr(i, '#3a140c', .42);
  }
  function zar(k, al, moc) { const { x, y } = pole(k), r = (i, a) => { g.globalAlpha = min(1, a); g.drawImage(I[i], -87, -59.5, 174, 119); }; if (!I.nk_rysy) rysy(); g.save(); g.translate(x, y); g.clip(HEKS); r('nk_kafel_c', al); if (moc > 0) { g.globalCompositeOperation = 'lighter'; r('nk_rysy_b', moc * .9); r('nk_rysy_b', moc * .9 - .5); r('nk_rysy', moc); } g.restore(); } // moc: jak mocno świecą pęknięcia
  function lawa(k, al) { // baniek i żaru przybywa i ubywa, więc lawa żyje, choć jej obrazek leży na gotowej podłodze
    const { x, y } = pole(k), f = (k.c * 7 + k.j * 3) % 5, t = Nk.st.zeg; g.save(); g.translate(x, y); g.clip(HEKS); g.globalCompositeOperation = 'lighter'; blaskP(-20, 8, 84, '#ff5a14', al * (.34 + .12 * sin(t * 2.6 + f))); blaskP(26, 14, 62, '#ff9a2a', al * (.2 + .14 * sin(t * 3.7 + f * 2))); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) { const v = t * .62 + i * .37 + f * .21 + 9, n = floor(v), u = v - n, bx = ((n * 53 + i * 41 + f * 17) % 90) - 45, by = ((n * 29 + i * 31) % 44) - 8, r = 7 * wsp(u * 1.3) * (i ? 1 : 1.4); if (u > .86) { g.globalAlpha = al * (1 - u) * 5; g.strokeStyle = '#ffc45a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(bx, by, r * 1.7, r, 0, 0, 7); g.stroke(); continue; } g.globalAlpha = al * .9; g.fillStyle = '#8a2608'; g.beginPath(); g.ellipse(bx, by, r, r * .72, 0, 0, 7); g.fill(); g.globalAlpha = al * .8; g.fillStyle = '#ffb040'; g.beginPath(); g.ellipse(bx - r * .25, by - r * .25, r * .45, r * .28, 0, 0, 7); g.fill(); } g.restore();
  }
  function plomyk(x, y, w, nr, al = 1) { const n = (floor(Nk.st.zeg * 10) + nr) % 8, H = w * 384 / 288; g.globalAlpha = al; g.drawImage(I.ogien_k, n % 4 * 288, floor(n / 4) * 384, 288, 384, x - w / 2, y - H, w, H); g.globalAlpha = 1; }
  function rysKrater(q, lista) { const s = wsp(q.t / .3) * (1 - wsp(q.d / .45)); if (s <= 0) return; const i = I.nk_krater, w = 138, h = w * i.height / i.width, y = q.y + 30; const cz = (a, b) => { g.save(); g.translate(q.x, y); g.scale(.6 + .4 * s, s); g.globalAlpha = min(1, s * 2); g.drawImage(i, 0, i.height * a, i.width, i.height * (b - a), -w / 2, -h * (1 - a), w, h * (b - a)); g.restore(); }; lista.push([q.y - 30, () => { cz(0, 1); g.save(); g.globalCompositeOperation = 'lighter'; blaskP(q.x, q.y - 6, 40, '#ff5a14', .8 * s, .4); g.restore(); }], [q.y + 6, () => cz(.62, 1)]); }
  function rysPod(q, lista) { const f = o1(q.t / q.d), x = q.x0 + (q.x - q.x0) * f, y = q.y0 + (q.y - q.y0) * f, H = q.n < 0 ? 90 : q.pierwszy ? 170 : 110, z0 = q.n < 0 ? 46 * f : q.pierwszy ? 46 * (1 - f) : 0, z = z0 + H * 4 * f * (1 - f), s = f < .1 && !z0 ? 1 - .25 * (1 - f / .1) : 1; rysCien(x, y, z, 24); lista.push([y + 8, () => { const i = I.nk_poduszka, w = 66, h = w * i.height / i.width; g.save(); g.translate(x, y - z - h / 2); g.scale(1 / s, s); g.rotate((q.x > q.x0 ? 1 : -1) * f * 2 * PI); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }]); }

  const iskra = () => { if (!I.nk_kula || I.nk_iskra) return; const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 116; k.drawImage(filtr(I.nk_kula, '#ff7a20', .45), 0, 0); k.globalCompositeOperation = 'source-atop'; const q = k.createRadialGradient(54, 52, 4, 58, 58, 56); q.addColorStop(0, '#fff0a8'); q.addColorStop(.35, '#ffb13ae0'); q.addColorStop(.75, '#ff6a1a70'); q.addColorStop(1, '#c8301000'); k.fillStyle = q; k.fillRect(0, 0, 116, 116); I.nk_iskra = c; }; // rozżarzony kamyk z obrazka kuli

  function lustro() { // żółw patrzący w prawo: te same obrazki odbite na gotowo. w.odb silnika przy każdym przechyle przesuwa figurkę o całą podstawkę w bok
    const bx = FIG.zolw[0]; for (const z of ['', '_zloty']) for (const s of ['', '_p1', '_p2']) { const v = V['zolw' + z + s], n = 'zolw_lustro' + z + s; if (!v || V[n]) continue; const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 2 * bx; c.height = v.n.height; k.translate(c.width, 0); k.scale(-1, 1); k.drawImage(v.n, 0, 0); V[n] = wersja(c); }
  }

  return {
    id: 'wulkan', nazwa: 'Ogniste pola', opis: 'Pola toną w lawie i wracają.', koniec: 'Wulkan zasnął', lad: 1, dol: '#3a0f06',
    teren: { duze: { komin: 124, kolumny: 160, drzewo: 180, luk: 188 }, srednie: { glaz: 138, kosz: 98, zuzel: 136, skorupa: 126 }, male: { pien: 90, kamienie: 80, korzenie: 104, placek: 96 }, barwy: { bok: ['#1a100d', '#3a2620'] } },
    obrazki: ['lawa', 'kafel', 'krater', 'kula', 'plusk', 'slad', 'poduszka'],
    miejsca: [
      'stol',
      { c: 2, j: 5, fale: [['!ognik'], ['ognik', 'ognik', 'ognik', 'ognik']] },
      { c: 3, j: 5, fale: [['!zolw'], ['zolw', 'ognik', 'ognik']] },
      { c: 3, j: 6, fale: [['!salamandra'], ['salamandra', 'zolw', 'ognik', 'ognik']], druga: [['ognik', 'ognik', 'ognik', 'salamandra'], ['+salamandra', 'zolw', 'ognik', 'ognik']] },
      'stol',
      { c: 3, j: 6, fale: [['piecuch']], boss: 1 }
    ],
    potwory: {
      ognik: { nazwa: 'Ognik', fig: [90, 172.2, 85, .32], spod: [90, 214], kol: '#d8622a', dobil: 'Ognik chciał się tylko ogrzać.', m: { ruch: 'skok', mon: 3, hp: 50, krok: 54, czeka: .32, h: 20, waga: .8 }, ...ognik },
      zolw: { nazwa: 'Żółw Krater', fig: [122.5, 168.5, 98.5, .32], spod: [122, 207], kol: '#6a5a4a', dobil: 'Żółw kichnął, a ty stałeś za blisko.', m: { ruch: 'kolysz', mon: 4, hp: 74, krok: 26, czeka: .35, h: 4, waga: 1.8 }, ...zolw },
      salamandra: { nazwa: 'Salamandra', fig: [103.5, 234.5, 98.5, .32], spod: [104, 279], kol: '#4a5a6a', dobil: 'Salamandra wyskoczyła prosto na ciebie.', m: { ruch: 'skok', mon: 3, hp: 50, krok: 40, czeka: .4, h: 18, waga: 1, dystans: 150 }, ...salamandra },
      piecuch: { nazwa: 'Smok Piecuch', fig: [204.5, 251.2, 199.5, .3], spod: [204, 309], kol: '#a8402a', dobil: 'Smok nawet nie wstał z łóżka.', poc: 'kula', m: { ruch: 'kolysz', mon: 55, hp: 23500, krok: 18, czeka: .25, h: 5, waga: 3.4, promien: 88, boss: 1, co: 2.6, ataki: ['rzedy', 'poduszka', 'brzuch', 'chrapie'] }, zachowaj: (w, dt, wol, d) => boss(w, dt, wol, d) || d < (Nk.st.wab && Nk.st.wab.t > 0 ? 124 : 150), faza2: { zly: 1, atak: 'zionie', mow: 'Smok się zezłościł!' } }
    },
    ataki,
    zrodla: { lawa: { img: 'plusk', dobil: 'Podłoga była z lawy.' } },
    dzwieki: {
      zar: () => { wiew(900, 2300, 1300, .8, .7, .05); for (let i = 0; i < 4; i++) szmer(los(700, 1600), 3, .018, .045, los(.05, .6)); }, // kamień pęka od gorąca
      plusk: () => { ton(120, 52, .2, .1); wiew(260, 900, 200, .8, .4, .13); for (let i = 0; i < 3; i++) { const f = los(150, 260); ton(f, f * 1.7, .06, .025, 'sine', .1 + i * .07); } }, // gęsty plusk lawy
      chrap: () => { wiew(150, 330, 130, 2.4, .62, .16); ton(64, 48, .5, .035, 'sawtooth', .05); }
    },
    ang: {
      'Ogniste pola': 'Fiery fields', 'Pola toną w lawie i wracają.': 'Tiles sink in lava and come back.', 'Wulkan zasnął': 'The volcano fell asleep', 'Ognik': 'Ember', 'Żółw Krater': 'Crater Turtle', 'Salamandra': 'Salamander', 'Smok Piecuch': 'Sleepy Dragon',
      'Ognik chciał się tylko ogrzać.': 'The ember only wanted to warm up.', 'Żółw kichnął, a ty stałeś za blisko.': 'The turtle sneezed and you stood too close.', 'Salamandra wyskoczyła prosto na ciebie.': 'The salamander jumped out right at you.', 'Smok nawet nie wstał z łóżka.': 'The dragon did not even get up.', 'Podłoga była z lawy.': 'The floor was lava.',
      'Pole pęka? Uciekaj!': 'Tile cracking? Run!', 'Lawa parzy też potwory!': 'Lava burns monsters too!', 'Smok się zezłościł!': 'The dragon got angry!'
    },
    haki: {
      wyjscie() { for (const n in V) if (/^zolw_lustro/.test(n)) delete V[n]; },
      plansza() { iskra(); lustro(); M.piecuch.poc = 'nk_iskra'; Object.assign(Nk.st, { kolej: [], pasy: [], ogien: [], kratery: [], pod: [], plomien: [], pluski: [], stygnie: [], pary: [], co: 0, nr: 0, hp: 0, zeg: 0 }); },
      start(p) { Nk.st.co = p.boss ? 1 : p.nr === 1 ? 2.6 : 2.4; Nk.st.nr = 0; Nk.st.atak = 1; Nk.st.ogien = []; },
      koniec() { // wszystko, co było zapowiedziane, gaśnie: żar w polach, tlące się ślady i kule żółwia, które jeszcze lecą
        const s = Nk.st, kule = S.rzuty.filter(r => r.img === 'nk_kula' && !r.nie); s.kolej = []; s.pasy = []; for (const o of s.ogien) o.d = min(o.d, o.t); for (const q of s.kratery) q.koniec = 1; for (const o of s.plomien) if (o.t < o.za) o.t = 99;
        for (const q of s.drza || []) if (!Nk.zajety(q.k)) s.stygnie.push({ k: q.k, t: 0, m: q.m }); for (const k of S.nk.kafle) if (k.nkz.f === 'leci') k.nkz.na = 0;
        for (const r of kule) if (r.t > 0) { const f = min(1, r.t / r.d); kurz(r.x0 + (r.x - r.x0) * f, r.y0 + (r.y - r.y0) * f - 80 * (1 - f) - 120 * sin(f * PI), 1); } S.rzuty = S.rzuty.filter(r => !kule.includes(r)); S.kregi = S.kregi.filter(k => k.typ !== 'uwaga' || !kule.some(r => r.x === k.x && r.y === k.y));
      },
      krok(dt) {
        const s = Nk.st, z = S.szop; { const k = S.kafle.get(poleNa(z.x, z.y)); if (!z.skacze) z.nkSkok = null; else if (k && k.dol) z.nkSkok = z.skacze; } /* bez tego silnik co klatkę zaczyna skok szopa od nowa i szop stoi w lawie */ if (S.nk.pad) odsun(dt); for (const n of S.napisy) if (n.f === z) { const y = z.y - S.mag.y; if (n.dol === undefined) n.dol = y > -36 ? 1 : 0; else if (n.dol ? y < -40 : y > -32) n.dol = n.dol ? 0 : 1; } /* dymek szopa wisi po tej stronie, po której nie ma maga */ const dr = dolec(); if (!dt) { if (Nk.trwa) return; dt = dr; } /* po walce wszystko gaśnie także wtedy, gdy jeszcze gra disco */ s.zeg += dt; s.drza = Nk.trwa ? [...S.nk.kafle].filter(k => k.nkz.f === 'drzy').map(k => ({ k, m: o1(k.nkz.t / k.nkz.za) })) : []; if (s.wab) s.wab.t -= dt; s.pasy = s.pasy.filter(z => (z.t += dt) < z.d); s.ogien = s.ogien.filter(o => (o.t += dt) < o.d + .5); s.kratery = s.kratery.filter(q => { q.t += dt; if (q.w && q.w.wl !== q.a) q.koniec = 1; if (q.koniec) q.d += dt; return q.d < .45; }); { const l = s.pod; s.pod = []; for (const q of l) if (lotPod(q, dt)) s.pod.push(q); } s.plomien = s.plomien.filter(o => (o.t += dt) < o.za + .75 && (o.bum || o.trwa())); s.pluski = s.pluski.filter(q => (q.t += dt) < .75); s.stygnie = s.stygnie.filter(q => (q.t += dt) < .9); s.pary = s.pary.filter(q => (q.t += dt) < 1);
      },
      walka(dt, p) {
        const s = Nk.st, m = S.mag; s.kolej = s.kolej.filter(q => { q.t -= dt; if (q.t > 0) return true; grzej(q.k, q.za, q.na, q.znak); return false; });
        for (const o of s.ogien) { if (o.w.pada && o.t < o.d) { o.t = o.t < TLI ? 99 : o.d; continue; } if (o.t > TLI && o.t < o.d && !(m.nietyk > 0) && !Nk.wLocie(m) && odl(m, o) < 24) { Nk.rani('ognik', { x: o.x, y: o.y }); iskry(o, 6); o.t = o.d; } } // kto wdepnie, gasi płomyk
        const B = p.boss && Nk.szef(); if (B) { if (m.hp < s.hp && !m.pada && odl(B, m) < 104) odrzuc(B); if (B.faza && !s.bc) { s.bc = 1; B.sk = 1; for (let i = 0; i < 3; i++) s.pary.push({ w: B, t: -.35 * i }); if (s.bz > 6 && Nk.skok(B, { x: B.x, y: B.y, d: .3, h: 0, prz: 0, boss: 1 })) B.nkSkok.z0 = s.bz; } /* druga faza: para z uszu; gdy zaczęła się w locie na brzuch, spada łagodnie */ s.bz = B.z; } s.hp = m.hp;
        if (!S.wrogowie.some(w => !w.pada && w.t > .34) || (s.co -= dt) > 0) return; const n = p.nr;
        if (p.boss) { const C = B || S.wrogowie.find(w => w.m.boss && zywy(w)), wA = C && (C.at || C.cel || C.skacze && C.skacze.duzy); s.co = .15; if (wA) s.atak = 1; if (C && !wA && s.atak && !s.kolej.length && gorace(p).filter(k => !k.dol).length < 1 && S.nk.kafle.size < 4 && przyneta(p, C)) s.atak = 0; return; } // rzędy i brzuch same ruszają pola, a po każdym ataku pęka jedno pole obok smoka; gdy smok padł pierwszy, pęka obok drugiego bossa
        s.co = [0, 3.6, 4.2, 4.2][n] || 4.2; rozgrzej(p, s.nr < 2 ? 1 : n === 3 && s.nr % 2 ? 3 : 2, 1.55, 2.8);
      },
      wrog(w) { w.lot0 = w.skacze || w.prz && w.prz.t >= .85 && w.prz || null; return false; },
      po(dt) { rozsun(dt); for (const w of S.wrogowie) if (w.nkSkok && w.lot0) { const l = w.lot0; if (l.t < (l === w.prz ? 1.3 : l.d)) { w.nkSkok = null; if (l !== w.prz) w.skacze = l; } w.lot0 = null; } }, // silnik zawraca każdego, kto znalazł się nad dziurą, a kto właśnie skacze albo przelatuje, ma lecieć dalej
      rzut(r) { if (r.img === 'nk_kula' && r.t >= r.d) bryzg(r); },
      ladowanie(x, y) { const k = stoi(x, y); return !(k && Nk.zajety(k)); },
      zapadl(k) { const { x, y } = pole(k), s = Nk.st; s.pluski.push({ x, y, t: -.16 }); iskry({ x, y }, 8, ZAR, 1.2); dzw('nk_plusk', .8); for (const w of S.wrogowie) if (w.nur && w.ukr && Nk.naKaflu(w, k)) { const c = Nk.wolneObok(x, y, 20, nr(k)), n = w.nur; zamknijB(n.b); w.x = c.x; w.y = c.y; w.nur = { f: 'pod', t: 2.4, min: .8 }; } /* topielec, który płynął pod tym polem, wynurzy się gdzie indziej */ for (const o of s.ogien) if (Nk.naKaflu(o, k)) o.t = max(o.t, o.d); for (const q of s.kratery) if (Nk.naKaflu(q, k)) q.koniec = 1; /* krater gaśnie razem z polem */ },
      wrocil(k) { Nk.st.stygnie.push({ k, t: 0 }); },
      trafiony(w, ile, kier) { const q = w.wl; if (w.k === 'zolw') { if (q && q.f === 'dymi') return ile * 1.9; if (ile < w.max * .24 && (w.lus ? kier < 0 : kier > 0)) { if (!(w.dz > S.t)) { w.dz = S.t + .35; dzw('tarcza', .6); iskry({ x: w.x + (w.lus ? 26 : -26), y: w.y - 20 }, 3, ['#cfc6ba', '#8a7a70']); } return ile * .5; } return ile; } if (w.k === 'salamandra' && q && q.lagodny) return ile * 1.6; if (w.k === 'ognik') return ile * (1 + .25 * ogniki(w).length); return ile; }, // żółwia bije się od tyłu albo gdy dymi, salamandrę, gdy odpoczywa, ognika, gdy zmalał
      dziura(k) { Nk.plasko('nk_lawa', 0, 4, 206, { sp: .788, kat: katL(k) }); },
      rys(lista, wi) {
        const s = Nk.st; for (const k of S.nk.kafle) { const z = k.nkz, c = pole(k); if (!wi(c.x, c.y, 110)) continue; if (z.f === 'drzy') { const f = o1(z.t / z.za); zar(k, wsp(f * 2) * .95, (.15 + .95 * f) * wsp(f * 3) * (.84 + .16 * sin(z.t * 15))); } else lawa(k, z.f === 'leci' ? o1(z.t / .35) : z.f === 'wraca' ? 1 - o1(z.t / .35) : 1); }
        for (const q of s.stygnie) if (wi(hx(q.k.c), hy(q.k.j), 110) && !Nk.zajety(q.k)) zar(q.k, .9 * (q.m ?? 1) * (1 - wsp(q.t / .9)), .8 * (q.m ?? 1) * (1 - wsp(q.t / .7)));
        for (const o of s.ogien) { if (o.t > 90 || !wi(o.x, o.y, 60)) continue; const we = wsp(o.t / .25), wy = 1 - wsp((o.t - o.d) / .5), r = o1((o.t - TLI) / .25) * (1 - wsp((o.t - o.d + .15) / .3)); Nk.plasko('nk_slad', o.x, o.y, 54 * (.6 + .4 * we), { kat: o.kat, al: .9 * we * wy }); if (o.t < TLI) blaskP(o.x, o.y, 22, '#ff5a1a', .5 * we); if (r > 0) { blaskP(o.x, o.y, 34, '#ff5a1a', .55 * r); lista.push([o.y + 3, () => plomyk(o.x, o.y + 7, 64 * (.5 + .5 * r), o.f, r)]); } }
        for (const r of S.rzuty) if (r.img === 'nk_kula' && r.t > 0) { const f = min(1, r.t / r.d), x = r.x0 + (r.x - r.x0) * f, y = r.y0 + (r.y - r.y0) * f, z = 80 * (1 - f) + 120 * sin(f * PI); lista.push([y + 3.9, () => blaskP(x, y - z - 14, 34, '#ff7a1a', .9, 1)], [y + 4.1, () => { g.save(); g.globalCompositeOperation = 'lighter'; blaskP(x, y - z - 14, 17, '#ff8a2a', .75, 1); g.restore(); }]); } // kule żółwia są rozżarzone
        for (const q of s.kratery) if (wi(q.x, q.y, 100)) rysKrater(q, lista); for (const q of s.pod) rysPod(q, lista);
        for (const q of s.pluski) if (q.t > 0 && wi(q.x, q.y, 110)) lista.push([q.y + 24, () => { const f = q.t / .75, e = sin(min(1, f * 1.1) ** .6 * PI); stoiObr('nk_plusk', q.x, q.y + 26, 96 * (.7 + .35 * f), max(.05, e), min(1, (1 - f) * 3)); }]);
        for (const o of s.plomien) { const u = o.t - o.za; if (u < 0) continue; for (let i = 0; 54 + i * 46 < o.dl + 10; i++) { const v = u - i * .035, r = o1(v / .12) * (1 - wsp((v - .28) / .2)); if (r <= 0) continue; const x = o.x + cos(o.kat) * (54 + i * 46), y = o.y + sin(o.kat) * (54 + i * 46); blaskP(x, y, 46, '#ff6a1a', .5 * r); lista.push([y + 12, () => plomyk(x, y + 14, (84 + i * 9) * (.45 + .55 * r), i * 3, r)]); } }
        for (const w of S.wrogowie) { if (w.pada || w.t < .34) continue; if (w.k === 'zolw' && w.wl && w.wl.f === 'bucha' && w.zarzy > .05) { const c = grzbiet(w); lista.push([w.y + .2, () => { g.save(); g.globalCompositeOperation = 'lighter'; blaskP(c.x, c.y, 34, '#ff8a2a', 1.4 * w.zarzy, 1); g.restore(); }]); } if (w.ukr && w.wl && w.wl.f === 'cel' && w.wl.t < .8) { const q = w.wl, f = wsp(q.t / .75); blaskP(q.x0 + (q.x - q.x0) * f, q.y0 + (q.y - q.y0) * f, 40, '#ff6a1a', .75 * sin(o1(q.t / .8) * PI)); } } // żar płynie pod ziemią tam, gdzie salamandra wyskoczy
        for (const q of s.pary) { const w = q.w; if (!w.pada) lista.push([w.y + .3, () => { I.nk_para ||= filtr(I.e_dym, '#cfc6ba', .85); for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const u = q.t * 1.3 - i * .18; if (u > 0 && u < 1) obr('nk_para', w.x + 4 + k * (6 + 34 * u) * (q.k || 1), w.y - (q.y || 44) - 22 * u, (20 + 30 * u) * (q.k || 1), .8 * min(1, u * 6) * (1 - u)); } }]); }
      }
    }
  };
})());
