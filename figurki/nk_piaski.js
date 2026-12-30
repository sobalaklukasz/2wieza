/* Nowa kraina „Gorące piaski” (tryb testowy, silnik: nowekr.js, opis pól i haków: robocze/NOWE_KRAINY.md, wzór: nk_kopalnia.js).
   Mechanika: wiatr. Cisza, potem wstęgi na słupach unoszą się i po ziemi biegną smugi piasku (znak), potem kilka sekund wieje i pcha wszystko: maga, potwory, monety, czary i igły. Czar, który leci z wiatrem, bije mocniej.
   Cały wiatr siedzi w Nk.st (f: co się teraz dzieje, kat: dokąd wieje, sila: 0-1, burza: w drugiej fazie bossa nie cichnie), słupy w p.slupy, biegacze (kule z gałęzi) w Nk.st.bieg, zasypana połowa areny w Nk.st.piach. */
Nk.dodaj((() => {
  const PCHA = 88, NIESIE = 92, BIEG = 390, SZER = 27, RUSZ = 14; // PCHA: jak szybko wiatr przesuwa maga (mag chodzi 178), NIESIE: o tyle szybciej lecą w nim pociski potworów, BIEG: szybkość biegacza, SZER: pół szerokości jego drogi, RUSZ: czar, który przesunie potwora dalej, przerywa mu atak
  const wsp = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, dazy = (a, b, k) => a + (b - a) * min(1, k), druga = w => w.hp < w.max / 2, mod = (a, b) => ((a % b) + b) % b;
  const pyl = (f, ile, sz = 18, kol = ['#c9a56a', '#8a6a3c', '#e0c48c']) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: f.x + los(-sz, sz), y: f.y + los(-4, 6), z: los(3, 30), vx: los(-30, 30), vy: los(-9, 9), vz: los(40, 120), o: 0, vo: los(-9, 9), r: los(.8, 1.6), kol: kol[i % kol.length], t: .6 }); }; // drobny piasek, szybko gaśnie

  /* ---------- wiatr ---------- */
  function zawiej(kat, { znak = 1.2, wieje = 3, moc = 1 } = {}) { Object.assign(Nk.st, { f: 'znak', t: 0, dz: znak, dw: wieje, moc, kc: kat }); // kc: dokąd wiatr skręca, kat: dokąd wieje teraz
    dzw('nk_lopot'); }
  function krokWiatru(dt) {
    const s = Nk.st; if (!dt) return; if (!Nk.trwa && (s.f === 'znak' || s.f === 'wieje')) { s.f = 'gasnie'; s.t = 0; } s.t += dt;
    if (s.f === 'znak' && s.t >= s.dz) { s.f = 'wieje'; s.t = 0; dzw('nk_wicher', .5 + .5 * s.moc); } else if (s.f === 'wieje' && s.t >= s.dw) { s.f = 'gasnie'; s.t = 0; } else if (s.f === 'gasnie' && s.t > 1) { s.f = 'cisza'; s.t = 0; }
    const w = s.f === 'wieje', z = s.f === 'znak'; s.sila = dazy(s.sila, w ? s.moc : z && s.burza ? .35 : 0, dt * (w ? 5 : 3.4)); if (s.sila < .01) s.sila = 0; s.wid = dazy(s.wid, w ? .55 + .45 * s.moc : z ? .6 : 0, dt * 3.4);
    if (s.wid < .12) s.kat = s.kc; else { const r = s.kc - s.kat; s.kat += atan2(sin(r), cos(r)) * min(1, dt * 6); } const k = sign(cos(s.kc)) || 1; if ((z || w) && s.strona !== k) { s.lop = dazy(s.lop, 0, dt * 9); if (s.lop < .12) s.strona = k; } else s.lop = dazy(s.lop, z || w ? 1 : 0, dt * (z || w ? 5 : 2.6)); s.obr = dazy(s.obr, s.strona, dt * 11); // wstęga najpierw opada, a dopiero potem unosi się na drugą stronę
    if (s.wid > .01) for (const q of s.smugi) { q.x += cos(s.kat) * q.v * dt; q.y += sin(s.kat) * q.v * dt; }
  }
  const ZDANIE = ['Gdy wstęgi fruną,', 'zaraz zawieje!'];
  function mowi(p) { // najwyżej jeden dymek naraz: w Egzaminie na początku walki mówi czasem sama gra (złoty wróg, czerwone pola), wtedy zdanie o wietrze czeka na następne wstęgi
    const s = Nk.st, d = s.dym; if (d && d.t < d.d - .15 && S.napisy.includes(d) && S.napisy.some(n => n !== d && n.t >= 0)) { d.d = d.t + .15; const l = Nk.rzekl(), i = l.indexOf(ZDANIE.join(' ')); if (d.f === S.mag && d.t < 1.3 && i >= 0) { l.splice(i, 1); s.mowi = s.potem = 1; } } // komu przerwano po chwili, ten powie to jeszcze raz
    if (!s.mowi || !Nk.trwa || !PDR.nk && !p.fala) return; if (S.napisy.length) { s.potem = 1; return; } if (s.potem && !(s.f === 'znak' && s.t < .4)) return; s.mowi = 0; powiedz('mag', ZDANIE);
  }
  function powiedz(kto, txt, d) { const n = S.napisy.length; Nk.mow(kto, txt, d); if (S.napisy.length > n) Nk.st.dym = S.napisy[n]; }
  const podDymkiem = (x, y) => abs(x - S.mag.x) < 130 && y < S.mag.y && y > S.mag.y - 255;
  const zWiatrem = w => { const s = Nk.st, m = S.mag; return s.sila * cos(atan2((w.y - m.y) * 1.25, w.x - m.x) - s.kat); }; // od -1 (pod wiatr) do 1 (z wiatrem), gdy mag celuje w potwora w

  /* ---------- słupy ze wstęgami ---------- */
  function uklad(p, mapa) { // stoją tuż za brzegiem areny, nigdy na cudzej drodze ani przed kaflem
    const kaf = mapa.flatMap(q => [...q.kafle, ...q.dalej]).map(k => [hx(k.c), hy(k.j)]).filter(([x, y]) => abs(x - p.sr.x) < 760 && abs(y - p.sr.y) < 800), bramy = [p.we, p.wy, p.bWe, p.bWy].filter(Boolean), X = p.kafle.map(k => hx(k.c)), Y = p.kafle.map(k => hy(k.j)), l = min(...X) - 104, r = max(...X) + 104, a = min(...Y), b = max(...Y), miejsca = [];
    for (let x = l - 60; x <= r + 60; x += 20) for (let y = a - 90; y <= b + 40; y += 20) if (!kaf.some(([u, v]) => abs(u - x) < 92 && v > y - 158 && v < y + 62) && bramy.every(q => hypot(q.x - x, q.y - y) > 130)) miejsca.push({ x, y });
    p.slupy = []; p.slT = 0; const ile = [0, 0], dal = q => max(abs(q.x - p.sr.x) / 230, abs(q.y - 40 - p.sr.y) / 410); miejsca.sort((e, f) => dal(e) - dal(f)); // najpierw te, które widać, gdy mag stoi na środku; najwyżej dwa u góry i dwa u dołu
    for (const q of miejsca) { const g_ = q.y < p.sr.y ? 0 : 1; if (ile[g_] < 2 && p.slupy.every(e => hypot(e.x - q.x, e.y - q.y) > 230)) { ile[g_]++; p.slupy.push({ ...q, o: p.slupy.length * 1.7 }); } }
    return p.slupy.map(q => ({ x: q.x, y: q.y - 40, r: 86 }));
  }
  const PX = .4156; // ile jednostek ma jeden piksel obrazków słupa
  function rysSlup(q, e) { // e: ile już wyszedł z ziemi; słup stoi, a wstęga zwisa, unosi się i łopocze
    const s = Nk.st, i = I.nk_slup, k = s.obr, lop = wsp(s.lop), faluje = sin(S.t * 11 + q.o); rysCien(q.x, q.y - 3, 0, 20 * e); g.save(); g.translate(q.x, q.y); g.scale(PX, PX * e); g.drawImage(i, -62, -278); g.drawImage(I.nk_kopczyk, -150, -30, 270, 55);
    g.translate(28 + 22 * k, -227 + 3 * k); g.scale(k || .01, 1); if (lop < .75) { g.save(); g.globalAlpha = min(1, (.75 - lop) / .3); g.rotate(-1.15 * lop + .03 * sin(S.t * 1.7 + q.o) + .1 * lop * faluje); g.drawImage(I.nk_plotno_c, -22, -9); g.restore(); }
    if (lop > .3) { g.globalAlpha = min(1, (lop - .3) / .3); g.rotate(.95 * (1 - lop)); g.transform(1, .075 * faluje, 0, 1 + .05 * sin(S.t * 17 + q.o), 0, 0); g.drawImage(I.nk_plotno_w, -12, -18); } g.restore();
  }

  /* ---------- smugi piasku na ziemi ---------- */
  const los1 = i => mod(sin(i * 127.1) * 43758.5453, 1); // stałe liczby od 0 do 1: rysowanie nie może ruszać losów gry
  function kleb() { // kłąb gnanego piasku: kilkanaście cienkich, falujących smug, z przodu gęstszych
    const c = document.createElement('canvas'); c.width = 440; c.height = 130; const k = c.getContext('2d'); k.lineCap = 'round'; for (let i = 0; i < 15; i++) { const R = j => los1(i * 7 + j), y = 12 + 106 * (i + R(1)) / 15, dl = 150 + 190 * R(2), x = 430 - dl - (430 - dl) * R(3), l = k.createLinearGradient(x, 0, x + dl, 0), kol = R(6) < .4 ? '#f2dcae' : '#d8b272'; l.addColorStop(0, kol + '00'); l.addColorStop(.75, kol + 'd0'); l.addColorStop(1, kol + '00'); k.strokeStyle = l; k.globalAlpha = .35 + .65 * R(4); k.lineWidth = 1.2 + 3.2 * R(5) ** 2; k.beginPath(); k.moveTo(x, y); k.bezierCurveTo(x + dl * .3, y - 9, x + dl * .6, y + 8, x + dl, y - 2); k.stroke(); } return c;
  }
  function rysSmugi() { // leży na ziemi, pod figurkami
    const s = Nk.st; if (s.wid < .02) return; const i = I.nk_kleb ||= kleb(), W = wid.w + 420, H = wid.h + 200, n = min(s.smugi.length, Math.round(W * H / 44000)); for (let j = 0; j < n; j++) { const q = s.smugi[j], x = mod(q.x - kam.x + W / 2, W) - W / 2, y = mod(q.y - kam.y + H / 2, H) - H / 2; g.save(); g.globalAlpha = s.wid * q.al; g.translate(kam.x + x, kam.y + y); g.rotate(s.kat); g.scale(1, j % 2 ? 1 : -1); g.drawImage(i, -q.dl / 2, -q.dl * .13, q.dl, q.dl * .26); g.restore(); } g.globalAlpha = 1;
  }

  /* ---------- biegacz: kula z suchych gałęzi, toczy się z wiatrem przez całą arenę ---------- */
  function biegacz(p, x, y, za = 1.2, sk = 1) { // jego droga prowadzi przez punkt x, y; za: ile sekund wcześniej ją widać
    const kat = Nk.st.kc, c = cos(kat), s = sin(kat), ma = t => p.zbior.has(poleNa(x + c * t, y + s * t)); let a = 0, b = 0; for (let t = 0; t < 900; t += 15) { if (ma(-t)) a = -t; if (ma(t)) b = t; }
    const o = { x0: x + c * a, y0: y + s * a, kat, c, s, dl: b - a, k: sign(c) || 1, za, t: 0, d: -BIEG * .5, sk, byl: new Set(), ok: 1, pyl: 0 }, n = max(1, Math.round(o.dl / 105)); Nk.st.bieg.push(o);
    for (let i = 0; i < n; i++) Nk.znakPasa(o.x0 + c * o.dl * i / n, o.y0 + s * o.dl * i / n, kat, o.dl / n + 8, SZER * sk - 4, za + (o.dl * (i + 1) / n + 36) / BIEG, () => o.ok && Nk.trwa ? o.t : 99); // kawałek kredy znika dopiero wtedy, gdy kula już z niego zjechała
  }
  function celB(p, kat, za) { // którędy ma się toczyć, żeby potrącić jak najwięcej potworów naraz; oddaje punkt na tej drodze i wynik; za: ile sekund potrwa znak
    const c = cos(kat), s = sin(kat), bok = q => { const R = odl(q, S.mag), d = q.wl || q.k === 'kaktus' && R < 420 ? 0 : max(0, min(R - 65, (za + .8) * (q.k === 'mumia' ? 48 : 72))) / (R || 1); return (q.y + (S.mag.y - q.y) * d) * c - (q.x + (S.mag.x - q.x) * d) * s; } /* tam, gdzie potwór wtedy dojdzie */, l = S.wrogowie.filter(w => zywy(w) && !(w.t < .34) && !Nk.wLocie(w) && p.zbior.has(poleNa(w.x, w.y))), M = bok(S.mag), waz = w => (.35 + .65 * min(1, 1.3 * w.hp / w.max)) * (.55 + .45 * min(1, odl(w, S.mag) / 230)); /* ranny i bliski zwykle zginie od czarów, zanim kula dojedzie */ let naj = null;
    for (const a of l) for (const b of l) { const o = (bok(a) + bok(b)) / 2, ile = l.reduce((v, w) => v + max(0, 1 - ((bok(w) - o) / (SZER + 18)) ** 2) * waz(w), 0) - .2 * min(1, abs(o - M) / 300); if (!naj || ile > naj.ile + .01) { const d = o - a.y * c + a.x * s; naj = { x: a.x - s * d, y: a.y + c * d, ile }; } } return naj; // przy równym wyniku woli drogę bliżej maga, bo tę widać
  }
  const nurkuje = w => !!w.nur && (w.nur.f !== 'gora' || !!w.nur.b || w.wyn < 1), zapowiada = w => !!w.prz || nurkuje(w) || w.skor > 0 && w.skK !== undefined; // goście ze starych krain (w Egzaminie) mają własne znaki: widmo przed przelotem, topielec w swoim błocie, ślimak przed toczeniem. Wiatr ich wtedy nie przesuwa, bo znak zostałby tam, gdzie ich już nie ma
  function urwij(w) { w.prz = null; w.grN = 0; if (w.skor > 0) { w.skor = 0; w.skK = undefined; S.kregi = S.kregi.filter(k => !(k.typ === 'pas' && k.kto === w)); } } // to samo, co Nk.przerwij, dla gości: potrącony traci zapowiedziany atak razem ze znakiem
  const wysB = o => 20 * abs(sin(o.d / 62)); // podskakuje
  function potraca(o) {
    const x = o.x0 + o.c * o.d, y = o.y0 + o.s * o.d; for (const f of Nk.wszystko({ monety: 0, kosci: 0 })) {
      if (o.byl.has(f) || Nk.wLocie(f)) continue; const dx = f.x - x, dy = f.y - y, wzd = dx * o.c + dy * o.s, bok = dy * o.c - dx * o.s; if (abs(wzd) > 34 || abs(bok) > SZER * o.sk + (f.m && !f.m.boss ? f.r * .8 : 0)) continue; o.byl.add(f); const st = bok < 0 ? -1 : 1, X = f.x + o.c * 64 - o.s * st * 34, Y = f.y + o.s * 64 + o.c * st * 40;
      if (f === S.mag) { if (f.nietyk > 0) continue; Nk.rani('biegacz', { x, y }); if (f.pada) continue; Nk.skok(f, { x: X, y: Y, d: .4, h: 40 }); }
      else if (f.m) { if (f.nowy > 0) continue; const B = f.m.boss; Nk.st.bez = 1; traf(f, f.max * (B ? .03 : f.du ? .1 : f.zl ? .15 : .25), o.k); Nk.st.bez = 0; if (!f.pada) { if (B || f.m.stoi || nurkuje(f)) bujnij(f, 14 * o.k); else { urwij(f); Nk.skok(f, { x: X, y: Y, d: .5, h: f.du ? 44 : 84 }); f.co = max(f.co || 0, los(.9, 1.5)); } } } // potrącony wróg traci zaczęty atak i chwilę zbiera się do nowego
      else Nk.skok(f, { x: X, y: Y, d: .45, h: 50 }); dzw('pek', 1.2); kurz(f.x, f.y, 1); pyl({ x, y }, 5, 18, ['#6e6250', '#8f826a']);
    }
  }
  function tocza(dt) {
    const s = Nk.st; s.bieg = s.bieg.filter(o => { o.t += dt; if (!Nk.trwa) { o.ok = 0; if (o.t < o.za - .4) return false; } if (o.t < o.za - .5) return true; const d0 = o.d; o.d = (o.t - o.za) * BIEG; if (floor(o.d / 195) > floor(d0 / 195) && dt) { dzw('ciern', .5); kurz(o.x0 + o.c * o.d, o.y0 + o.s * o.d, .7); } if (o.ok && dt) potraca(o); return o.d < o.dl + 190; });
  }
  function rysBiegacz(o) { const x = o.x0 + o.c * o.d, y = o.y0 + o.s * o.d, al = min(1, (o.d + 165) / 70, (o.dl + 190 - o.d) / 80), z = wysB(o), r = 31 * o.sk; if (al <= 0) return; I.nk_biegacz2 ||= filtr(I.nk_biegacz, '#e6c48a', .42); /* jaśniejszy, bo na ciemnej ziemi ginął */ rysCien(x, y, z, 25 * o.sk); g.globalAlpha = .5 * al; g.fillStyle = '#1c1209'; g.beginPath(); g.arc(x, y - z - r + 6, r * .82, 0, 7); g.fill(); g.globalAlpha = 1; obr('nk_biegacz2', x, y - z - r + 6, 68 * o.sk, al, 1, o.k * o.d / r); }

  /* ---------- zasypana połowa areny ---------- */
  const PIACH = 9; // tyle sekund leży
  const plotnoP = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  function lata(o, k, n) { // jedna łata piasku przycięta miękko do kafli areny: piasek nad przepaścią wyglądałby jak ziemia, po której można chodzić
    const W = 410, H = 270, c = I['nk_lata' + n] ||= plotnoP(W * 1.5, H * 1.5), q = c.getContext('2d'), m = I.nk_latam ||= plotnoP(W / 10, H / 10), r = m.getContext('2d');
    r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, m.width, m.height); r.setTransform(.1, 0, 0, .1, m.width / 2, m.height / 2); r.fillStyle = '#000'; for (const f of S.kafle.values()) { const x = hx(f.c) - o.x, y = hy(f.j) - o.y; if (f.mur || f.stan !== 'lezy' || abs(x) > W / 2 + 90 || abs(y) > H / 2 + 60) continue; r.save(); r.translate(x, y); r.fill(HEKS); r.restore(); }
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.save(); q.translate(c.width / 2, c.height / 2); q.scale(k, 1); q.drawImage(I.nk_nawiew_d, -c.width / 2, -c.height / 2, c.width, c.height); q.restore(); q.globalCompositeOperation = 'destination-in'; q.imageSmoothingEnabled = true; q.drawImage(m, 0, 0, c.width, c.height); return c;
  }
  function zasyp(p, k) { const l = [-215, -10, 195].map((y, i) => ({ x: p.sr.x + k * [196, 214, 190][i], y: p.sr.y + y, i })); for (const o of l) o.o = lata(o, k, o.i); Nk.st.piach = { t: 0, k, l }; dzw('nk_piach'); }
  const ileP = (q, o) => wsp((q.t - o.i * .16) / .9) * wsp((PIACH - q.t) / .8), naPiachu = f => { const q = Nk.st.piach; return !!q && q.l.some(o => ileP(q, o) > .5 && ((f.x - o.x) / 190) ** 2 + ((f.y - o.y) / 118) ** 2 < 1); };

  /* ---------- potwory ---------- */
  const kierunek = kat => sign(cos(kat)) || 1, niesiony = w => w.banka > 0 || w.wirM > S.t; // wirM: kręci nim czar
  function porwane(dt) { // potwór, którego czar przesunął albo zamknął w bańce, traci zaczęty atak: czerwony znak zostałby tam, gdzie go już nie ma
    for (const w of S.wrogowie) { const q = w.wl; if (w.m.boss) continue; if (!q) { if (/_bez/.test(w.img)) Nk.obraz(w); continue; } if (w.pada) continue;
      if (q.cofa !== undefined) { q.cofa += dt; if (w.k === 'skorpion') q.t = .85 + WBITY + q.cofa; else { q.s = 26 + (q.z0 - 26) * (1 - wsp(q.cofa / .3)); q.hx = w.x + cos(q.kat) * q.s; q.hy = w.y + sin(q.kat) * q.s; } if (q.cofa >= .3) { Nk.przerwij(w); if (w.k === 'skorpion') Nk.obraz(w); w.co = los(1.2, 2); } continue; } // ogon i bandaż jeszcze przez chwilę się chowają
      if (!(w.banka > 0) && hypot(w.x - q.x0, w.y - q.y0) < RUSZ || w.k === 'kaktus' && q.lagodny) continue; if (w.k === 'skorpion' ? q.lagodny : w.k === 'mumia' && q.hx !== undefined) { if (w.k === 'mumia') { q.kat = atan2(q.hy - w.y, q.hx - w.x); q.z0 = min(q.dl, hypot(q.hx - w.x, q.hy - w.y)); q.f = 'zwija'; } q.cofa = 0; q.lagodny = 1; dzw('pek'); } else { Nk.przerwij(w); w.co = los(1, 1.7); } bujnij(w, 9); pyl(w, 3); }
  }
  const kaktus = { // stoi, nadyma się i strzela igłami na osiem stron; potem jest sflaczały i czary biją go mocniej
    zachowaj(w, dt, wol, d) {
      const q = w.wl; w.skB ??= w.sk || 1; if (!q) { w.sk = dazy(w.sk || 1, w.skB, dt * 8); w.co = (w.co ?? los(.7, 1.7)) - dt * wol; if (w.co > 0 || d > 420 || niesiony(w)) return true; const n = w.wl = { t: 0, x0: w.x, y0: w.y, o: random() < .5 ? 0 : PI / 8 }, R = 26 * (w.du ? 1.45 : 1); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + n.o; Nk.znakPasa(w.x + cos(a) * R, w.y + sin(a) * R * .7, atan2(sin(a) / 1.25, cos(a)), 58, 7, 1.05, () => w.wl === n && !n.lagodny ? n.t : 99); } dzw('nk_nadyma'); return true; }
      const t0 = q.t; q.t += dt * wol; if (q.t < 1.05) { const f = q.t / 1.05; w.sk = w.skB * (1 + .3 * wsp(f) + .02 * f * sin(q.t * 40)); w.a = 3 * f * sin(q.t * 52); return true; }
      if (!q.lagodny) { q.lagodny = 1; w.a = 0; for (let i = 0; i < 8; i++) kulka(w, i * PI / 4 + q.o, 138); dzw('nk_igly'); bujnij(w, 10); pyl(w, 5); }
      const u = q.t - 1.05; w.sk = w.skB * (u < .16 ? 1.3 - .5 * u / .16 : .8 + .2 * wsp((u - 1.1) / .5)); w.a = 4 * sin(u * 9) * exp(-u * 1.6); if (u >= 1.6) { Nk.przerwij(w); w.sk = w.skB; w.co = S.mapa[S.nr].nr === 1 ? los(2.4, 3.6) : los(1.5, 2.5); } return true;
    }
  };
  const OGON = 150, WBITY = 1.8; // OGON: jak daleko sięga cios, WBITY: przez tyle sekund żądło siedzi w ziemi
  const zBoku = (w, q) => { const m = S.mag; return abs(sin(atan2((m.y - w.y) * 1.25, m.x - w.x) - q.kat)) > .55 || cos(atan2(m.y - w.y, m.x - w.x) - q.kat) < 0; };
  const skorpion = { // krąży wokół maga i kłuje na wprost; póki ogon tkwi w ziemi, jest bezbronny, najbardziej z boku
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl, L = OGON * (w.du ? 1.25 : 1); if (!q) { if (w.img && !w.pada) Nk.obraz(w); w.co = (w.co ?? los(.8, 1.6)) - dt * wol; if (w.co > 0 || d > L + 14 || w.skacze || niesiony(w)) return false; const n = w.wl = { t: 0, x0: w.x, y0: w.y, kat, L, x: w.x + cos(kat) * L, y: w.y + sin(kat) * L }; Nk.znakPasa(w.x, w.y, kat, L + 6, 20, .85, () => w.wl === n && !n.lagodny ? n.t : 99); dzw('ciern', .8); return true; }
      if (q.cofa !== undefined) return true; const k = kierunek(q.kat), t0 = q.t; q.t += dt * wol; if (q.t < .85) { w.a = -9 * k * wsp(q.t / .4) + 1.2 * sin(q.t * 50); return true; }
      if (!q.lagodny) { q.lagodny = 1; w.a = 7 * k; Nk.obraz(w, 'bez'); dzw('kuje', .7); trzes = max(trzes, 3); kurz(q.x, q.y, 1); pyl(q, 6, 10); S.kregi.push({ typ: 'slad', x: q.x, y: q.y, r: 24, t: 0, d: 2 }); trafPole({ x: q.x0, y: q.y0, kat: q.kat, dl: L, szer: 20 }, w); if (w.pada) return true; }
      const u = q.t - .85; w.a = u < WBITY ? 7 * k * exp(-u * 7) + 3.4 * sin(u * 24) * (u % .8 < .34 ? 1 : 0) : 0; if (t0 < .85 + WBITY && u >= WBITY) { dzw('pek', 1.2); pyl(q, 5, 8); } if (u >= WBITY + .3) { Nk.przerwij(w); Nk.obraz(w); bujnij(w, 7); w.co = los(1.6, 2.6); w.czeka = .2; } return true;
    }
  };
  function rysOgon(w) { // ogon złożony z członów: łuk od grzbietu do żądła w ziemi
    const q = w.wl, k = .32 * (w.sk || 1) * (w.zl ? 1.18 : 1), u = q.t - .85, f = u < WBITY ? wsp(u / .1) : 1 - wsp((u - WBITY) / .3), bx = w.x + 58 * k, by = w.y - 92 * k, tx = w.x - 16 * k + (q.x - w.x + 16 * k) * f, ty = w.y - 122 * k + (q.y - 5 - w.y + 122 * k) * f, cx = (bx + tx) / 2 + 26 * k * (1 - f), cy = min(by, ty) - 118 * k * (1 - .3 * f), n = 9;
    const P = t => [(1 - t) ** 2 * bx + 2 * t * (1 - t) * cx + t * t * tx, (1 - t) ** 2 * by + 2 * t * (1 - t) * cy + t * t * ty], dl = []; let s = 0, o = P(0); for (let i = 0; i <= 40; i++) { const e = P(i / 40); s += hypot(e[0] - o[0], e[1] - o[1]); dl.push(s); o = e; } const gdzie = d => { let i = 1; while (i < 40 && dl[i] < d) i++; return (i - 1 + (d - dl[i - 1]) / (dl[i] - dl[i - 1] || 1)) / 40; }, Z = 79 * k * .92, zl = n => w.zl ? I[n + '_z'] ||= zloty(I[n]) : I[n]; // złoty skorpion ma też złoty ogon
    for (let i = 0; i < n; i++) { const t = gdzie((s - Z * .55) * (i + .5) / n), [x, y] = P(t), [x2, y2] = P(min(1, t + .03)), i1 = zl('nk_czlon'), W = max((s - Z * .55) / n * 1.7, 45 * k); g.save(); g.translate(x, y); g.rotate(atan2(y2 - y, x2 - x)); g.drawImage(i1, -W / 2, -49 * k * (1.02 - .022 * i) / 2, W, 49 * k * (1.02 - .022 * i)); g.restore(); }
    const [x, y] = P(1), [x1, y1] = P(gdzie(s - Z * .8)), i = zl('nk_zadlo'); g.save(); if (f > .9) { g.beginPath(); g.rect(x - 200, y - 400, 400, 402); g.clip(); } g.translate(x, y); g.rotate(atan2(y - y1, x - x1)); g.drawImage(i, -Z * .94, -Z * i.height / i.width / 2, Z, Z * i.height / i.width); g.restore();
  }
  const mumia = { // rzuca bandaż po zaznaczonej linii; złapanego ciągnie do siebie, a na końcu uderza w swoim kole. Gdy chybi, zwija bandaż i wtedy jest słaba
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl, m = S.mag; if (!q) { w.co = (w.co ?? los(1, 2.2)) - dt * wol; if (w.co > 0 || d < 125 || d > 300 || w.skacze || niesiony(w)) return false; const n = w.wl = { t: 0, x0: w.x, y0: w.y, f: 'cel', kat, s: 26, dl: min(hypot(m.x - w.x, m.y - w.y) + 70, 330) }; Nk.znakPasa(w.x, w.y, kat, n.dl, 15, .9, () => w.wl !== n ? 99 : n.f === 'cel' ? n.t : n.f === 'leci' ? .89 : 99); dzw('ciernie', .6); return true; } if (q.cofa !== undefined) return true; // znak leży, dopóki bandaż leci
      const k = kierunek(q.kat), faza = f => { q.f = f; q.t = 0; }; q.t += dt * wol; q.hx = w.x + cos(q.kat) * q.s; q.hy = w.y + sin(q.kat) * q.s;
      if (q.f === 'cel') { w.a = -9 * k * wsp(q.t / .45); if (q.t >= .9) { faza('leci'); dzw('zryw'); w.a = 0; bujnij(w, -12 * k); } return true; }
      if (q.f === 'leci') { q.s = min(q.dl, q.s + 540 * dt * wol); if (hypot(q.hx - m.x, (q.hy - m.y) * 1.25) < 32 && !m.nkSkok && !(m.nietyk > 0) && !m.pada) { faza('trzyma'); q.x0 = w.x; q.y0 = w.y; q.lagodny = 1; q.R = 62 * (w.du ? 1.3 : 1); Nk.znakKola(w.x, w.y, q.R, 1.5, () => w.wl === q && q.f === 'trzyma' ? q.t : 99); dzw('klatwa'); bujnij(m, 10 * k); } else if (q.s >= q.dl) { faza('lezy'); q.lagodny = 1; kurz(q.hx, q.hy, .8); dzw('stuk', .5); } return true; }
      if (q.f === 'trzyma') { w.a = -8 * kierunek(kat) + 2 * sin(q.t * 30); if (d > 350 || m.nkSkok || m.pada) { q.s = min(q.dl, hypot(m.x - w.x, m.y - w.y)); q.kat = kat; faza('lezy'); dzw('pek'); return true; } const c = 120 - max(0, -cos(kat - Nk.st.kat) * PCHA * Nk.st.sila); if (d > 40) Nk.niesie(m, -cos(kat) * c * dt * wol, -sin(kat) * c * dt * wol); /* razem z wiatrem ciągnie nie mocniej niż bez niego, więc zawsze da się wyrwać */ w.z = q.t > 1.2 ? 26 * sin((q.t - 1.2) / .3 * PI) : 0; if (q.t >= 1.5) { w.z = 0; q.kat = kat; q.s = min(q.dl, hypot(m.x - w.x, m.y - w.y)); faza('zwija'); q.z0 = q.s; dzw('bum', .7); wstrzas(4); kurz(w.x, w.y, 1.4); S.kregi.push({ typ: 'slad', x: w.x, y: w.y, r: q.R, t: 0, d: 1.6 }); trafPole({ x: q.x0, y: q.y0, r: q.R + 6 }, w); } return true; }
      if (q.f === 'lezy') { w.a = 5 * sin(q.t * 7); if (q.t >= 1.5) { faza('zwija'); q.z0 = q.s; dzw('zryw', .6); } return true; }
      q.s = 26 + (q.z0 - 26) * (1 - wsp(q.t / .4)); w.a = 0; if (q.t >= .4) { Nk.przerwij(w); w.co = los(2.4, 3.6); w.czeka = .4; } return true;
    }
  };
  function rysBandaz(w, lista) { const q = w.wl, m = S.mag; if (!q || q.f === 'cel' || q.hx === undefined) return; I.nk_bandaz2 ||= filtr(I.nk_bandaz, '#d9c9a4', .6); const k = .32 * (w.sk || 1) * (w.zl ? 1.18 : 1), x0 = w.x + 112 * k, y0 = w.y - w.z - 92 * k, lezy = q.f === 'lezy' ? wsp(q.t / .25) : 0, x1 = q.f === 'trzyma' ? m.x : q.hx, y1 = q.f === 'trzyma' ? m.y - m.z - 20 : q.hy - 20 * (1 - lezy); lista.push([min(w.y, y1 + 24) + .3, () => Nk.pasek('nk_bandaz2', x0, y0, x1, y1, 72, { sp: .8 })]); if (q.f === 'trzyma') lista.push([m.y + .3, () => Nk.pasek('nk_bandaz2', m.x - 17, m.y - m.z - 18, m.x + 17, m.y - m.z - 21, 56, { sp: .8 })]); else { if (!lezy) rysCien(x1, y1 + 22, 18, 12); lista.push([y1 + 24, () => obr('nk_klebek', x1, y1 - 2, 30, 1, k, .03 * q.s)]); } } // złapany mag jest owinięty jednym zwojem

  /* ---------- boss ---------- */
  const R_LAPA = 80, R_SKOK = 116;
  const ku = (x, y) => { const k = sign(x) || 1, s = max(-.5, min(.5, atan2(y, abs(x) || 1))); return k > 0 ? s : PI - s; }; // wiatr zawsze wieje mniej więcej w lewo albo w prawo, wtedy widać go na wstęgach
  const ataki = {
    oddech(w, a) { // wciąga powietrze: wiatr ciągnie maga do niego, a na końcu podskakuje i uderza dookoła siebie
      const T = 1.9, Z = 1.5, m = S.mag; if (!a.k) { a.k = 1; w.wl = { t: 0, lagodny: 1 }; zawiej(ku(w.x - m.x, w.y - m.y), { znak: 1.1, wieje: 2.5 }); bujnij(w, 12); } if (a.t < T + Z) { w.a = 3 * sin(a.t * 3) * min(1, a.t); w.sk = 1 + .09 * wsp(a.t / T); } // kogo wiatr do niego dowieje, tego samo dotknięcie nie rani; widać, że to on wciąga powietrze: kołysze się i puchnie
      if (a.p < T && a.t >= T) { a.x = w.x; a.y = w.y; Nk.znakKola(a.x, a.y, R_SKOK, Z, () => w.at === a && !w.pada ? a.t - T : 99); } const u = a.t - T - Z; if (u > -.4 && u < 0) { w.z = 60 * sin((u + .4) / .4 * PI); w.a = 0; } if (a.p < T + Z && u >= 0) { w.z = w.a = 0; dzw('bum'); wstrzas(12); kurz(w.x, w.y, 2.4); S.kregi.push({ typ: 'slad', x: a.x, y: a.y, r: R_SKOK, t: 0, d: 2 }); trafPole({ x: a.x, y: a.y, r: R_SKOK + 6 }, w, 1); if (druga(w)) kulkiKolo(w, 8, 118); } if (u <= .6) return false; w.wl = null; return true;
    },
    lapa(w, a) { // wielka łapa spada z góry na zaznaczone koło, dwa albo trzy razy
      const n = druga(w) ? 3 : 2, CO = 1.05, Z = druga(w) ? 1.05 : 1.2, m = S.mag; for (let i = 0; i < n; i++) { const t = .2 + i * CO; if (a.p < t && a.t >= t) { let x = m.x + (m.sx ?? 0) * 20 + cos(Nk.st.kat) * 40 * Nk.st.sila, y = m.y + (m.sy ?? 0) * 16; if (!wolno(x, y)) { x = m.x; y = m.y; } const l = { x, y, a, w, t0: t, t: 0, z: Z, po: 0, k: i % 2 ? -1 : 1 }; Nk.st.lapy.push(l); Nk.znakKola(x, y, R_LAPA, Z, () => !l.po && !l.cof ? l.t : 99); bujnij(w, 10 * l.k); dzw('kamien', .7); } } return a.t > .2 + (n - 1) * CO + Z + .3;
    },
    biegacze(w, a) { // trzy biegacze jeden obok drugiego
      const p = S.mapa[S.nr], m = S.mag, ZA = 1.25; if (!a.k) { a.k = 1; zawiej((random() < .5 ? 0 : PI) + los(-.25, .25), { znak: 1.1, wieje: 2.4 }); a.l = tasuj([0, 1, -1]); bujnij(w, 12); } [.15, .6, 1.05].forEach((t, i) => { if (a.p < t && a.t >= t) { const o = a.l[i] * 112, k = Nk.st.kc; let x = (a.x ??= m.x) - sin(k) * o, y = (a.y ??= m.y) + cos(k) * o; if (!p.zbior.has(poleNa(x, y))) { x = p.sr.x; y = a.y + (a.l[i] || 1) * 60; } biegacz(p, x, y, ZA, 1.12); } }); w.a = 2 * sin(a.t * 20) * min(1, a.t); return a.t > 2.6;
    },
    zasypuje(w, a) { // wiatr zwiewa piasek na tę połowę areny, na której stoi mag; po piasku chodzi się wolniej
      const p = S.mapa[S.nr]; if (!a.k) { a.k = sign(S.mag.x - p.sr.x) || 1; zawiej(a.k > 0 ? 0 : PI, { znak: 1.1, wieje: 2.2 }); bujnij(w, 12); } if (a.p < 1.1 && a.t >= 1.1) zasyp(p, a.k); if (druga(w) && a.p < 2.2 && a.t >= 2.2) kulkiKolo(w, 9, 118); w.a = 2.4 * sin(a.t * 17) * min(1, a.t); return a.t > 2.5;
    },
    kamienie(w, a) { // druga faza: kręgi kamieni, które znosi burza
      for (let i = 0; i < 4; i++) { const t = .5 + i * .55; if (a.p < t && a.t >= t) { kulkiKolo(w, 9, 122, i % 2 / 2); bujnij(w, 9 * (i % 2 ? 1 : -1)); } } w.a = 0; return a.t > 2.6;
    }
  };
  function lapy(dt) { const s = Nk.st; s.lapy = s.lapy.filter(l => { if (l.cof) return (l.cof += dt) < .4; if (!l.po) { if (l.w.at !== l.a || l.w.pada) { l.cof = dt || .001; return true; } l.t = l.a.t - l.t0; if (l.t < l.z) return true; l.po = .001; dzw('bum'); wstrzas(9); kurz(l.x, l.y, 2.2); pyl(l, 9, 50); S.kregi.push({ typ: 'slad', x: l.x, y: l.y, r: R_LAPA, t: 0, d: 1.8 }); trafPole({ x: l.x, y: l.y, r: R_LAPA + 6 }, l.w, 1); return true; } return (l.po += dt) < .7; }); }
  function rysLapa(l, lista) { // spada, chwilę leży i wraca do góry
    const u = l.t - l.z + .3, f = l.po ? 1 : max(0, u / .3), g_ = l.po > .28 ? wsp((l.po - .28) / .42) : l.cof ? min(1, l.cof / .4) : 0, z = l.po ? 300 * g_ * g_ : 340 * (1 - f * f), al = (l.po ? 1 : min(1, f * 2.2)) * (1 - g_ ** 2), c = l.cof ? 0 : l.po ? 1 - g_ : wsp(l.t / l.z); g.globalAlpha = .75 * c; g.drawImage(cien, l.x - 104, l.y - 46, 208, 98); g.globalAlpha = 1; if (al > .01 && (l.po || u > 0)) lista.push([l.y + 38, () => stoiObr('nk_lapa', l.x, l.y - z + 34 + (l.po && l.po < .1 ? 4 : 0), 176, 1, al, l.k)]);
  }

  return {
    id: 'piaski', nazwa: 'Gorące piaski', opis: 'Wiatr pcha wszystko, nawet czary.', koniec: 'Burza ucichła', lad: 1, dol: '#0a0603',
    teren: { duze: { drzewo: 188, kot: 176, kolumny: 172, obelisk: 150 }, srednie: { bloki: 142, iglica: 136, dzbany: 128, kolo: 128 }, male: { zebra: 88, plyty: 88, ciernie: 86, dzban: 66 }, barwy: { dal: [140, 122, 98], bok: ['#150c05', '#4a3216'] } },
    obrazki: ['slup', 'plotno_c', 'plotno_w', 'biegacz', 'kopczyk', 'igla', 'klebek', 'bandaz', 'nawiew_d', 'zadlo', 'czlon', 'lapa'],
    miejsca: [
      'stol',
      { c: 3, j: 5, fale: [['!kaktus'], ['kaktus', 'kaktus']], druga: [['kaktus', 'kaktus'], ['kaktus', 'kaktus', 'kaktus']] },
      { c: 3, j: 5, fale: [['!skorpion'], ['skorpion', 'skorpion', 'kaktus']] },
      { c: 3, j: 6, fale: [['!mumia'], ['mumia', 'skorpion', 'kaktus']], druga: [['mumia', 'skorpion', 'skorpion'], ['+skorpion', 'mumia', 'mumia', 'kaktus']] },
      'stol',
      { c: 3, j: 6, fale: [['sfinks']], boss: 1 }
    ],
    potwory: {
      kaktus: { nazwa: 'Kaktus', fig: [106.5, 183.6, 89.5, .32], spod: [106, 228], kol: '#5a7a34', dobil: 'Kaktus chciał tylko przybić piątkę.', poc: 'igla', m: { ruch: 'kolysz', mon: 3, hp: 52, krok: 30, czeka: .4, h: 4, waga: 1.5 }, ...kaktus },
      skorpion: { nazwa: 'Skorpion', fig: [106, 180, 94, .32], spod: [106, 220], stany: { bez: [106, 180, 94, 1] }, kol: '#a8743a', dobil: 'Skorpion ukłuł cię na do widzenia.', m: { ruch: 'kolysz', mon: 3, hp: 50, krok: 46, czeka: .05, h: 5, waga: 1, dystans: 118 }, ...skorpion },
      mumia: { nazwa: 'Mumia', fig: [94.5, 220.7, 90.5, .32], spod: [94, 264], kol: '#b8a888', dobil: 'Mumia zawinęła cię jak prezent.', m: { ruch: 'kolysz', mon: 3, hp: 62, krok: 34, czeka: .2, h: 5, waga: 1.2 }, ...mumia },
      sfinks: { nazwa: 'Sfinks', fig: [203.5, 232.4, 198.5, .3], spod: [204, 286], kol: '#b08a50', dobil: 'Sfinks nie lubi, gdy ktoś go budzi.', poc: '/po_skala', m: { ruch: 'kolysz', mon: 55, hp: 25700, krok: 24, czeka: .3, h: 4, waga: 3.6, promien: 88, boss: 1, co: 1.3, ataki: ['oddech', 'lapa', 'biegacze', 'zasypuje', 'lapa'] }, zachowaj: (w, dt, wol, d) => { if (w.wl && !w.at) w.wl = null; if (w.at?.n0 !== 'piaski_oddech' || w.at.t > 3.4) w.sk = dazy(w.sk || 1, 1, dt * 9); return boss(w, dt, wol, d) || d < 160; }, faza2: { zly: 1, atak: 'kamienie', mow: 'Sfinks rozpętał burzę!' } }
    },
    ataki,
    zrodla: { biegacz: { img: 'biegacz', dobil: 'Ten krzak bardzo się spieszył.' } },
    mowa: [], // mówi sama: mowi()
    dzwieki: {
      wicher(k = 1) { wiew(170, 640, 220, .8, 3, .075 * k); wiew(520, 1350, 430, 1.5, 2.3, .03 * k, .15); }, lopot(k = 1) { for (let i = 0; i < 4; i++) szmer(360 + 40 * (i % 2), 1.1, .08, .07 * k, .05 + i * .13); }, nadyma(k = 1) { ton(120, 260, .9, .035 * k, 'triangle'); wiew(280, 460, 640, 1, .95, .03 * k); },
      igly(k = 1) { szmer(2600, 2.5, .07, .07 * k); ton(980, 380, .09, .04 * k, 'triangle'); }, piach(k = 1) { wiew(420, 1050, 300, .7, 1.5, .08 * k); }
    },
    ang: {
      'Gorące piaski': 'Hot sands', 'Wiatr pcha wszystko, nawet czary.': 'The wind pushes everything, even spells.', 'Burza ucichła': 'The storm has passed', 'Kaktus': 'Cactus', 'Skorpion': 'Scorpion', 'Mumia': 'Mummy', 'Sfinks': 'Sphinx',
      'Kaktus chciał tylko przybić piątkę.': 'The cactus only wanted a high five.', 'Skorpion ukłuł cię na do widzenia.': 'The scorpion gave you a goodbye sting.', 'Mumia zawinęła cię jak prezent.': 'The mummy wrapped you up like a present.', 'Sfinks nie lubi, gdy ktoś go budzi.': 'The Sphinx does not like being woken up.', 'Ten krzak bardzo się spieszył.': 'That bush was in a big hurry.',
      'Gdy wstęgi fruną,': 'When the ribbons fly,', 'zaraz zawieje!': 'the wind is coming!', 'Z wiatrem czary biją mocniej!': 'Spells hit harder with the wind!', 'Sfinks rozpętał burzę!': 'The Sphinx has raised a storm!'
    },
    haki: {
      uklad,
      plansza() { Object.assign(Nk.st, { f: 'cisza', t: 0, kat: 0, kc: 0, burza: 0, sila: 0, moc: 1, wid: 0, lop: 0, strona: 1, obr: 1, co: 3, nr: 0, bez: 0, bieg: [], lapy: [], piach: null, smugi: Array.from({ length: 40 }, (_, i) => ({ x: los1(i) * 4000, y: los1(i + 99) * 4000, v: 430 + 240 * los1(i + 33), dl: 210 + 150 * los1(i + 55), al: .6 + .4 * los1(i + 77) })) }); },
      start(p) { Object.assign(Nk.st, { mowi: (PDR.nk ? p.nr === 1 : !p.boss && !!store.get('fig_czas')) && !Nk.rzekl().includes(ZDANIE.join(' ')), potem: 0, dym: null, co: 1.9, nr: 0, dr: 0, hp: S.mag.hp, k: random() < .5 ? 1 : -1 }); },
      krok(dt) {
        const s = Nk.st; for (const f of [S.mag, S.szop, ...S.wrogowie]) if (f.nkA && dt) { if (f.a === f.nkB) f.a -= f.nkA; /* przerwany atak zdążył ją już wyprostować */ f.nkA = 0; } if (!s.nr && dt) for (const w of S.wrogowie) if (w.t < -.5 && !w.nkD) { w.nkD = 1; if (S.mapa[S.nr].nr === 1 && podDymkiem(w.x, w.y)) { const n = gdzieSpadnie(S.mapa[S.nr], S.mag, 0, w); w.x = n.x; w.y = n.y; } } porwane(dt); // pierwszy kaktus ląduje obok miejsca, w którym mag mówi
        mowi(S.mapa[S.nr]); krokWiatru(dt); tocza(dt); lapy(dt); if (s.piach) { if (!Nk.trwa && s.piach.t < PIACH - .8) s.piach.t = PIACH - .8; if ((s.piach.t += dt) > PIACH) s.piach = null; }
        for (const p of S.mapa) if (p.slupy && p.slT < 1 && p.stan !== 'czeka' && p.kafle.every(k => k.stan === 'lezy')) { p.slT = min(1, p.slT + dt / .6); if (p.slT >= 1) for (const q of p.slupy) kurz(q.x, q.y, .8); } // gdy arena się ułoży, z ziemi wychodzą słupy
      },
      walka(dt, p) {
        const s = Nk.st, m = S.mag, B = p.boss && Nk.szef(); if (B && m.hp < s.hp && !m.pada && odl(B, m) < 100) { const k = atan2(m.y - B.y, m.x - B.x); Nk.skok(m, { x: B.x + cos(k) * 136, y: B.y + sin(k) * 104, d: .44, h: 46 }); } s.hp = m.hp; // kto dostał tuż przy Sfinksie, ten odlatuje, więc wiatr go do niego nie przyklei
        if (p.boss) { if (/cisza|gasnie/.test(s.f) && B && druga(B) && B.faza) { s.burza = 1; zawiej((cos(s.kc) > 0 ? PI : 0) + los(-.4, .4), { znak: .9, wieje: 4.2, moc: .62 }); } return; } // druga faza: wieje bez przerwy, tylko zmienia stronę; wcześniej wiatr budzi sam boss
        if (s.dr && s.f === 'wieje' && s.t > 1.7) { s.dr = 0; const q = celB(p, s.kc, 1); if (q && q.ile > .7) biegacz(p, q.x, q.y, 1); } // gdy pierwszy już przejechał, a jest w co trafić, toczy się drugi
        if (s.f !== 'cisza' || !S.wrogowie.some(zywy) || (s.co -= dt) > 0) return; const n = s.nr++; s.co = [0, 1.3, 1.2, 1.1][p.nr] || 1.3; s.k = -s.k; // wieje przez ponad połowę walki, na zmianę w lewo i w prawo
        const w0 = s.k > 0 ? 0 : PI, l = (p.nr === 1 ? [0, .25, -.25] : [0, .3, -.3, .5, -.5]).map(o => ({ kat: w0 + o, q: celB(p, w0 + o, 1.25), k: abs(o) * .6 })).filter(o => o.q).sort((a, b) => b.q.ile - b.k - a.q.ile + a.k)[0]; zawiej(l && n ? l.kat : w0, { znak: p.nr === 1 && !n ? 1.7 : 1.25, wieje: 4.2 });
        if (n && l) { biegacz(p, l.q.x, l.q.y, 1.1); s.dr = p.nr > 1 || n > 2 ? 1 : 0; } // wiatr skręca tak, żeby biegacz, który toczy się z drugim i każdym następnym podmuchem, trafił w grupę potworów
      },
      po(dt) {
        const s = Nk.st; if (s.sila > .01) { const v = PCHA * s.sila * dt, X = cos(s.kat) * v, Y = sin(s.kat) * v * .85; for (const o of Nk.wszystko()) { if (zapowiada(o)) continue; const k = o === S.mag ? 1 : o.m ? .62 / o.waga : .8; Nk.niesie(o, X * k, Y * k); } }
        const n = 7 * cos(s.kat) * s.sila; if (abs(n) > .1) for (const f of [S.mag, S.szop, ...S.wrogowie]) if (!f.pada && !(f.t < .34) && !f.fik) { f.nkA = n / (f.waga || 1) ** .8; f.nkB = f.a += f.nkA; } // wszyscy pochylają się z wiatrem
      },
      ladowanie: (x, y) => !((S.napisy.some(n => n.f === S.mag) || S.mapa[S.nr].nr === 1 && !Nk.st.nr) && podDymkiem(x, y)), // gdy mag mówi albo zaraz powie pierwsze zdanie, nikt nie spada pod jego dymek
      zabity(w) { if (/_bez/.test(w.img)) Nk.obraz(w); }, // skorpion znów ma ogon, gdy zamienia się w monetę
      tempo: o => naPiachu(o) ? .6 : 1,
      kula(q, moja, dt) {
        const s = Nk.st; if (moja) { if (s.sila > .05 && dt) { const c = cos(q.kat - s.kat), v = q.v * s.sila * dt; q.x += cos(s.kat) * v * .42; q.y += sin(s.kat) * v * .36; if (c > .4 && (q.nkP = (q.nkP || 0) + dt) > .07) { q.nkP = 0; S.okruchy.push({ x: q.x, y: q.y, z: q.z, vx: -cos(q.kat) * 40, vy: 0, vz: los(-10, 30), o: 0, vo: 0, r: 1.1, kol: '#e6c98f', t: .85 }); } } return; } // czar leci z wiatrem szybciej, pod wiatr wolniej
        if (q.img === 'nk_igla') { q.igla = 1; q.img = 'nk_nic'; I.nk_nic ||= Object.assign(document.createElement('canvas'), { width: 2, height: 2 }); } const v = NIESIE * s.sila; q.wx = q.vx + cos(s.kat) * v; q.wy = q.vy + sin(s.kat) * v / 1.25; q.x += (q.wx - q.vx) * dt; q.y += (q.wy - q.vy) * dt; // igły rysuje ta kraina, bo pocisk z gry kręci się w kółko, a igła ma lecieć ostrzem do przodu
      },
      trafiony(w, ile) {
        const s = Nk.st, q = w.wl; if (!s.bez && s.sila > .2) { const c = zWiatrem(w); if (c > .3) { ile *= 1 + .6 * c; if (S.t > (w.nkZ || 0)) { w.nkZ = S.t + .3; pyl(w, 3); } if (c > .6 && !S.napisy.length && S.szop.y > S.mag.y + 15) powiedz('szop', 'Z wiatrem czary biją mocniej!', 2.4); /* tylko gdy szop stoi niżej niż mag, bo wtedy dymek go nie zasłania */ } else if (c < -.3) ile *= 1 + .2 * c; }
        if (q && q.lagodny && !w.m.boss) return ile * (w.k === 'skorpion' ? zBoku(w, q) ? 2 : 1.25 : 1.5); if (w.k === 'skorpion' && !s.bez) { if (S.t > (w.nkI || 0)) { w.nkI = S.t + .45; pyl(w, 3, 22, ['#e8dcc0', '#a89a80']); } return ile * .7; } return ile; // skorpion z przodu zasłania się szczypcami
      },
      rys(lista, wi) {
        const s = Nk.st, q = s.piach; if (q) for (const o of q.l) { const e = ileP(q, o); if (e > .01) { Nk.plasko(o.o, o.x, o.y, 410 * (.8 + .2 * e), { al: min(1, e * 1.5) * .94, sp: 1 }); } } rysSmugi();
        for (const p of S.mapa) if (p.slupy && p.slT > 0) for (const o of p.slupy) if (wi(o.x, o.y - 60, 150)) lista.push([o.y, () => rysSlup(o, wsp(p.slT))]);
        for (const o of s.bieg) if (o.t >= o.za - .5) { const y = o.y0 + o.s * o.d; if (wi(o.x0 + o.c * o.d, y, 60)) lista.push([y + 8, () => rysBiegacz(o)]); } for (const l of s.lapy) rysLapa(l, lista);
        for (const w of S.wrogowie) { if (w.pada || !w.wl) continue; if (w.k === 'mumia') rysBandaz(w, lista); else if (w.k === 'skorpion' && w.wl.lagodny) lista.push([w.wl.y < w.y - 20 ? w.y - .2 : max(w.y, w.wl.y) + .3, () => rysOgon(w)]); }
        for (const k of S.kulki) if (k.igla && k.t < 3.4 && wi(k.x, k.y, 40)) lista.push([k.y + 8.1, () => obr('nk_igla', k.x, k.y - k.z - 5, 38 * min(1, .5 + k.t * 4), k.t > 3 ? max(0, 1 - (k.t - 3) / .4) : 1, 1, atan2(k.wy ?? k.vy, k.wx ?? k.vx))]);
      }
    }
  };
})());
