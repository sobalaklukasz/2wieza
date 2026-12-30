/* Nowa kraina „Kraina słodyczy” (tryb testowy, silnik: nowekr.js, opis pól i haków: robocze/NOWE_KRAINY.md).
   Mechanika: na arenie leżą 2-3 galaretki. Kto na nią wejdzie, mag albo potwór, leci łukiem na drugą stronę i spada innym na głowy. Galaretki leżą w p.tr (układa je hak uklad): { x, y, cel: gdzie się ląduje, f: co teraz robi, t: od kiedy, zn: jak mocno widać drogę lotu }. */
Nk.dodaj((() => {
  const R = 42, SZ = 118, UGINA = .15, ODP = 1.5, LOT = .95; // R: jak blisko środka trzeba wejść, SZ: szerokość obrazka, UGINA: ile sekund się ugina, ODP: ile odpoczywa po wyrzucie, LOT: ile trwa lot
  const wsp = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, odT = (t, o) => hypot(o.x - t.x, (o.y - t.y) * FL), tutaj = () => S.mapa[S.nr].tr || [];
  const CUKIER = ['#cfd8ea', '#8fa6cf', '#f3e6cc'], OKRUCHY = ['#8a4a26', '#b9743c', '#f0e0c0'];

  /* ---------- gdzie leżą galaretki i gdzie się z nich ląduje ---------- */
  const MIEJSCA_T = { 2: [[-128, 104], [128, -112]], 3: [[-176, 112], [176, -118]], 6: [[-178, 128], [178, 84], [-6, -186]] };
  function uklad(p) {
    const ma = (x, y, r) => { for (let i = 0; i < 10; i++) { const a = i / 5 * PI; if (!p.zbior.has(poleNa(x + cos(a) * r, y + sin(a) * r * .7))) return false; } return true; }, bramy = p.boss ? [p.we] : [p.we, p.wy], odB = (x, y, r) => bramy.every(b => hypot(b.x - x, (b.y - y) * 1.3) > r);
    const szukaj = (x0, y0, ok) => { let n = null, d = 1e9; for (let a = -176; a <= 176; a += 16) for (let b = -176; b <= 176; b += 16) { const o = hypot(a, b * 1.2); if (o < d && ok(x0 + a, y0 + b)) { d = o; n = { x: x0 + a, y: y0 + b }; } } return n; }; // najbliższe dobre miejsce
    const l = [], { x: X, y: Y } = p.sr; for (const [a, b] of MIEJSCA_T[p.c < 3 ? 2 : p.j > 5 ? 6 : 3]) { const t = szukaj(X + a, Y + b, (x, y) => ma(x, y, 72) && odB(x, y, 138) && hypot(x - X, y - Y) > 125 && l.every(q => hypot(q.x - x, (q.y - y) * FL) > 190)); if (t) l.push(t); }
    for (const t of l) t.cel = szukaj(X - (t.x - X) * .4, Y - (t.y - Y) * 1.05, (x, y) => ma(x, y, 50) && odB(x, y, 96) && l.every(q => hypot(q.x - x, (q.y - y) * FL) > 104 && (!q.cel || q === t || hypot(q.cel.x - x, q.cel.y - y) > 76)) && hypot(x - t.x, y - t.y) > 215 && hypot(x - t.x, y - t.y) < 420);
    p.tr = l.filter(t => t.cel).map((t, nr) => ({ ...t, nr, f: 'spi', t: 0, zn: 0 })); p.trT = 0; return [];
  }

  /* ---------- skok ---------- */
  const okruchy = (x, y, kol, ile, v = 1) => { for (let i = 0; i < ile; i++) { const a = i / ile * 2 * PI + random(); S.okruchy.push({ x: x + cos(a) * 20, y: y + sin(a) * 12, z: 6, vx: cos(a) * 95 * v, vy: sin(a) * 52 * v, vz: los(50, 140) * v, o: 0, vo: los(-8, 8), r: los(1.6, 3), kol: kol[i % kol.length], t: .3 }); } };
  function przerwijS(w) { // potwór ze starej krainy porzuca to, co zaczął: bez tego widmo po lądowaniu wracało jednym skokiem na swój dawny pas, a topielec zostawiał otwarte bagno pod galaretką
    if (w.prz) { w.prz = null; w.z = w.a = 0; w.pzCd = los(2, 3.4); } const n = w.nur; if (n && (n.f === 'tonie' || n.f === 'gora' && n.b)) { n.b = zamknijB(n.b); n.f = 'gora'; n.t = max(n.t, 1.2); w.wyn = 1; } w.ruch = null;
  }
  function oglusz(w, d) { if (w.m.boss || w.pada || Nk.wLocie(w)) return; Nk.przerwij(w); przerwijS(w); w.skacze = w.cel = null; w.z = w.a = 0; w.wl = { t: 0, d, lagodny: 1, ogl: 1 }; } // lagodny: przez ten czas nie rani dotykiem
  function spada(o, x, y, r, ile) { // ktoś spadł: miażdży i rozpycha tych, którzy tam stali
    dzw('bum', .8); wstrzas(o === S.mag ? 5 : 3); trzes = max(trzes, o === S.mag ? 5 : 3); kurz(x, y, 2); Nk.st.fale.push({ x, y, r, t: 0 }); okruchy(x, y, CUKIER, 9); let n = 0;
    for (const w of [...S.wrogowie]) if (w !== o && zywy(w) && !w.kukla && !Nk.wLocie(w) && odl(w, { x, y }) < r) { n++; Nk.bije({ x: w.x, y: w.y, r: 1 }, 'skok', { mag: 0, ile }); if (w.pada || w.m.boss) continue; const k = w.x === x && w.y === y ? los(0, 6) : atan2(w.y - y, w.x - x); pchnij(w, k, 74); oglusz(w, .9); } return n;
  }
  const powiedz = (kto, txt, d) => { if (!S.napisy.length) Nk.mow(kto, txt, d); }; // nigdy dwa dymki naraz: gdy ktoś już mówi, powie to przy następnej okazji
  function ladujeMag(m) {
    const { x, y } = m, n = spada(m, x, y, 98, .25), B = S.wrogowie.find(w => w.k === 'tort' && zywy(w)); m.nietyk = max(m.nietyk, .8); if (n && !S.mapa[S.nr].boss) powiedz('mag', 'Ląduj na potworach!', 2.6);
    if (B && !Nk.wLocie(B) && odl(B, m) < 190) { gas(B); Nk.st.gas = { w: B, t: .16 }; if (odl(B, m) < 112) { const k = m.x === B.x && m.y === B.y ? 1.5 : atan2((m.y - B.y) * FL, m.x - B.x); Nk.skok(m, { x: B.x + cos(k) * 142, y: B.y + sin(k) * 96, d: .42, h: 54 }); m.nietyk = max(m.nietyk, 1.1); dzw('nk_hop', .7); } } // odbija się od tortu
  }
  function ladujeW(w) { if (w.pada) return; spada(w, w.x, w.y, 78, .25); traf(w, w.max * .12, 1); oglusz(w, 1.5); }
  function leciZ(o, t) { // t: z której galaretki
    if (o === S.mag) return Nk.skok(o, { ...t.cel, d: LOT, h: 180, po: ladujeMag }); if (o.k === 'zelek' && o.zc) { const n = o.zc; return Nk.skok(o, { x: n.x, y: n.y, d: n.d - UGINA, h: 220, po: plask }); } return Nk.skok(o, { ...t.cel, d: LOT, h: o.du ? 120 : 160, po: ladujeW });
  }
  const pusc = t => { const o = t.kto; t.kto = null; if (o && o.naTr === t) o.naTr = null; }, zmien = (t, f) => { pusc(t); t.f = f; t.t = 0; }; // każda zmiana puszcza tego, kto się na galaretce uginał, więc nikt na niej nie utknie
  const siedzi = o => !!o.naTr && o.naTr.kto === o, hopNa = t => S.wrogowie.some(w => !w.pada && w.at && w.at.tr === t && w.at.f === 1) || !!Nk.st.hop && Nk.st.hop.a.tr === t, moze = o => Nk.naZiemi(o) && !siedzi(o) && !o.wKuli && !o.lata && !(o.m && (o.m.boss || o.m.stoi || o.kukla || o.zGruzu || o.nowy > 0 || o.prz || o.wyn < 1)); // widmo w przelocie mija ją górą, a topielec w bagnie dołem
  const naNiej = (t, bez) => S.wrogowie.find(w => w !== bez && w.m.boss && !w.pada && !w.ukr && !Nk.wLocie(w) && w.t > .34 && odT(t, w) < 74); // boss, także ten ze starej krainy, który na niej stoi
  function krokT(t, dt, p) {
    const c0 = t.t, m = S.mag, gra = Nk.trwa && p === S.nk.p; t.t += dt;
    if (!gra && t.f !== 'spi' && t.f !== 'sprezyna' && t.f !== 'ugina') zmien(t, 'spi'); // po walce i przed nią śpi: jest wklęsła i nikogo nie wyrzuca
    if (t.f === 'spi') { if (gra && t.t > .25 + t.nr * .22) zmien(t, 'budzi'); }
    else if (t.f === 'budzi') { if (c0 < .16 && t.t >= .16) dzw('galareta', .5); if (t.t > .42) zmien(t, 'gotowa'); }
    else if (t.f === 'gotowa') {
      const B = p.boss && naNiej(t); if (B) return zmien(t, 'odpoczywa'); // boss ją przygniótł
      const o = [m, ...S.wrogowie].filter(o => moze(o) && odT(t, o) < R).sort((a, b) => odT(t, a) - odT(t, b))[0]; if (o) { zmien(t, 'ugina'); t.kto = o; o.naTr = t; if (o.m) { o.skacze = o.cel = null; if (o.k === 'zelek') celuj(o); else { Nk.przerwij(o); przerwijS(o); } } dzw('galareta', .8); }

    }
    else if (t.f === 'ugina') {
      const o = t.kto, u = min(1, t.t / UGINA); if (o && (o.wKuli || o.lata)) return zmien(t, 'gotowa'); /* porwał go czar */ if (t.t < 0 && !(Nk.trwa && S.wrogowie.some(w => w.k === 'tort' && !w.pada))) return zmien(t, 'sprezyna'); /* siedzi na niej boss */ if (o && !o.pada) { const q = min(1, dt * 22); o.x += (t.x - o.x) * q; o.y += (t.y - o.y) * q; o.z = 15 - 11 * u; o.a = 0; if (o === m) m.nietyk = max(m.nietyk, .12); }
      if (u >= 1) { zmien(t, 'sprezyna'); if (o && !o.pada) { leciZ(o, t); dzw('nk_hop'); okruchy(t.x, t.y - 14, CUKIER, 6, .7); if (o === m) t.lot = 1; } }
    }
    else if (t.f === 'zajeta') { if (t.t > 1.2 && !hopNa(t)) zmien(t, 'odpoczywa'); } // boss już na nią skacze: nikogo innego nie weźmie
    else if (t.f === 'sprezyna') { if (t.t > .8) zmien(t, 'odpoczywa'); } else if (t.f === 'odpoczywa') { if (t.t > ODP && !naNiej(t)) zmien(t, 'budzi'); }
    if (t.lot && !Nk.wLocie(m)) t.lot = 0; const d = odT(t, m), idzie = d < 172 && (t.d0 ?? d) - d > 50 * dt; t.d0 = d; t.ku = idzie ? .5 : (t.ku || 0) - dt; const z = t.lot || gra && !m.pada && (t.f === 'gotowa' || t.f === 'ugina' && t.kto === m) && Nk.naZiemi(m) && (d < 76 || t.ku > 0); /* drogę widać, gdy mag idzie w stronę galaretki; gdy obok niej stoi, jest spokój */ t.zn = max(0, min(1, t.zn + (z ? 5 : -4) * dt));
  }

  /* ---------- rysowanie galaretki i drogi lotu ---------- */
  const zmeczona = () => I.nk_tr_z ||= filtr(I.nk_trampolina_w, '#1c1a22', .46);
  function rysT(t, e) { // trzy obrazki o wspólnym dole i środku przechodzą jeden w drugi
    const o = sin(Nk.st.c * 2.1 + t.nr * 2), l = []; let sy = 1, sx = 1; const u = t.t;
    if (t.f === 'gotowa' || t.f === 'zajeta') { l.push(['nk_trampolina', 1]); sy = 1 + .02 * o; sx = 1 - .008 * o; }
    else if (t.f === 'ugina') { const q = u < 0 ? 1 : min(1, u / UGINA); l.push(['nk_trampolina', 1], ['nk_trampolina_w', wsp(q * 1.3)]); sy = 1 - .07 * q; sx = 1 + .03 * q; }
    else if (t.f === 'sprezyna') { const q = exp(-4.6 * u) * cos(u * 24), zm = wsp((u - .3) / .5); l.push(['nk_trampolina', 1], q > 0 ? ['nk_trampolina_g', wsp((q - .4) / .2)] : ['nk_trampolina_w', min(1, -q * 2.2)], [zmeczona(), zm]); sy = 1 + (q > 0 ? .3 - .14 * wsp((q - .4) / .2) : .16) * q; sx = 1 - .05 * q; }
    else if (t.f === 'budzi') { const q = min(1, u / .42), z = sin(q * PI) * (q > .5 ? 1 : 0); l.push([zmeczona(), 1], ['nk_trampolina', wsp(q * 1.8)], ['nk_trampolina_g', .8 * z]); sy = 1 + .07 * z; }
    else l.push([zmeczona(), 1]);
    g.save(); g.translate(t.x, t.y + 25); g.scale(.6 + .4 * e, e); for (const [n, al] of l) { if (al <= 0) continue; const i = typeof n === 'string' ? I[n] : n, w = SZ * sx, h0 = SZ * i.height / i.width, b = I.nk_trampolina, hb = SZ * b.height / b.width, h = (n === 'nk_trampolina_g' ? hb + (h0 - hb) * min(1, al) /* rośnie z zwykłej, więc nie widać nad nią cienia */ : h0) * sy; g.globalAlpha = al * min(1, e * 2); g.drawImage(i, -w / 2, -h, w, h); } g.restore(); g.globalAlpha = 1;
  }
  const JASNY = '#cfe0ff';
  function rysCel(t) { // spokojny krążek tam, gdzie się wyląduje
    const { x, y } = t.cel, c = Nk.st.c, r = 47 + 2.5 * sin(c * 4); g.save(); g.translate(x, y + 3); g.scale(.6 + .4 * t.zn, .58 * (.6 + .4 * t.zn)); g.globalAlpha = .16 * t.zn; g.fillStyle = JASNY; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.globalAlpha = .75 * t.zn; g.strokeStyle = JASNY; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([15, 14.4]); g.lineDashOffset = -c * 16; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.restore(); g.globalAlpha = 1;
  }
  function rysLuk(t) { if (t.lot) return; const n = 9, f = Nk.st.c * .9 % 1; g.fillStyle = JASNY; for (let i = 0; i < n; i++) { const u = (i + f) / n, z = 14 * (1 - u) + 175 * 4 * u * (1 - u), al = t.zn * .8 * min(1, u * 6, (1 - u) * 6); g.globalAlpha = al; g.beginPath(); g.arc(t.x + (t.cel.x - t.x) * u, t.y + (t.cel.y - t.y) * u - z, 4.3, 0, 7); g.fill(); } g.globalAlpha = 1; }
  function rysFale() { for (const f of Nk.st.fale) { const q = f.t / .45, r = f.r * (.35 + .75 * (1 - (1 - q) ** 3)); g.save(); g.translate(f.x, f.y); g.scale(1, .58); g.globalAlpha = .5 * (1 - q); g.strokeStyle = '#f3e6cc'; g.lineWidth = 9 * (1 - q) + 1; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.restore(); } g.globalAlpha = 1; }
  function rysGwiazdki(w) { // krążą nad głową tego, komu się kręci
    const q = w.wl, H = FIG[w.k][1] * skala(w), al = min(1, q.t * 6, (q.d - q.t) * 5), r = w.r * .8; for (let i = 0; i < 3; i++) { const a = Nk.st.c * 4.4 + i * 2.094, x = w.x + cos(a) * r, y = w.y - w.z - H - 7 + sin(a) * r * .3, s = 5 + sin(a); g.globalAlpha = al * (.7 + .3 * sin(a)); g.fillStyle = '#f6e2b0'; g.beginPath(); for (let k = 0; k < 10; k++) { const b = k * PI / 5 - PI / 2, d = k % 2 ? s * .45 : s; g.lineTo(x + cos(b) * d, y + sin(b) * d); } g.closePath(); g.fill(); g.strokeStyle = '#2a1712'; g.lineWidth = 1; g.stroke(); } g.globalAlpha = 1;
  }

  /* ---------- potwory ---------- */
  const strona = kat => sign(cos(kat)) || 1, dokad = (x, y, kat, ile, r = 20) => { let s = 0; while (s < ile && wolno(x + cos(kat) * (s + 10), y + sin(kat) * (s + 10), r)) s += 10; return s; }; // jak daleko prosto przed siebie, zanim będzie brzeg
  const odpocznij = (w, d) => { w.z = w.a = 0; w.wl = { t: 0, d, lagodny: 1, sap: 1 }; };
  const TUP = 1.05, BIEG = 330;
  function plan(w) { const q = w.wl; if (!q) return 0; const e = q.l ? q.l[max(0, q.i)] : q; if (e.kat === undefined) return 0; const s = q.l ? q.i < 0 ? 0 : q.s : min(q.dl, max(0, q.t - TUP) * BIEG); return [e.x + cos(e.kat) * s, e.y + sin(e.kat) * s]; } // gdzie według znaku powinien teraz być ten, kto szykuje się do biegu albo biegnie
  const naPlan = (w, [x, y], dt) => { const c = plan(w), z = exp(-12 * dt); w.x = c[0] + (w.x - x) * z; w.y = c[1] + (w.y - y) * z; }; // x, y: plan sprzed klatki; lekko popchnięty płynnie wraca na swój pas
  const utnij = (k, s) => { const L = k.dl - 6, n = Math.round(L / (k.szer * 2.1)), st = L / n; if (n > 2 && s - (k.uc || 0) > st + 14) { k.uc = (k.uc || 0) + st; k.x += cos(k.kat) * st; k.y += sin(k.kat) * st; k.dl -= st; } }; // pas znika grot po grocie za tym, kto już przebiegł, więc czerwone jest tylko to, co przed nim
  const piernik = { // tupie w miejscu, biegnie prosto po zaznaczonym pasie i nie umie skręcić; potem łapie oddech
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl; if (!q) { w.co = (w.co ?? los(.9, 1.8)) - dt * wol; if (w.co > 0 || d > 330 || d < 50) return false; const dl = min(300, dokad(w.x, w.y, kat, d + 120)); if (dl < 90) { w.co = .5; return false; } const n = w.wl = { t: 0, x: w.x, y: w.y, kat, dl }; n.zn = Nk.znakPasa(w.x, w.y, kat, dl + 16, 25, TUP, () => w.wl === n && !w.pada ? min(n.t, TUP - .01) : 99); /* pas widać, dopóki nie dobiegnie */ dzw('stuk'); return true; }
      const k = strona(q.kat), t0 = q.t, c0 = plan(w); q.t += dt * wol; naPlan(w, c0, dt); if (q.t < TUP) { w.a = -7 * k * min(1, q.t * 3); w.z = 5 * abs(sin(q.t * 15)); if (floor(q.t / .21) > floor(t0 / .21)) { dzw('stuk', .5); kurz(w.x - k * 10, w.y, .4); } return true; }
      if (t0 < TUP) dzw('zryw', 1.1); const s = min(q.dl, (q.t - TUP) * BIEG); utnij(q.zn, s); w.a = 9 * k; w.z = 9 * abs(sin(s / 24)); if (floor(s / 38) > floor(((q.t - dt * wol) - TUP) * BIEG / 38)) kurz(w.x - k * 14, w.y, .7);
      if (odl(w, S.mag) < w.r + S.mag.r * .8) trafPole({ x: w.x, y: w.y, r: 60 }, w); if (s >= q.dl) { odpocznij(w, 1.4); bujnij(w, 12 * k); dzw('stuk'); w.co = los(3, 4.4); } return true;
    }
  };
  const zloc = k => { FIG[k + '_zloty'] ||= FIG[k]; for (const s of ['', '_p1', '_p2']) V[k + '_zloty' + s] ||= wersja(I[k + '_zloty' + s] = zloty(I[k + s])); }; // połówek nie ma w spisie potworów areny, więc gra sama ich nie złoci
  function peka2(w) { // pół życia mniej: rozłamuje się na dwie połówki
    const { x, y } = w, hp = w.max * .22, sk = w.sk > 1 ? 1.25 : 1; Nk.przerwij(w); w.pada = 3; w.wydal = 1; dzw('pek', 1.6); dzw('rozpad', 1.2); okruchy(x, y - 4, OKRUCHY, 10, .8); trzes = max(trzes, 2);
    for (const [k, q] of [['piernik_l', -1], ['piernik_p', 1]]) { if (w.zl) zloc(k); wrog((w.zl ? '+' : '') + k, x, y, 0, 1); const f = S.wrogowie[S.wrogowie.length - 1], d = [54, 36, 18, 0].find(d => wolno(x + q * d, y + q * 7)) || 0; f.t = .35; f.nowy = NOWY; skocz(f, x + q * d, d ? y + q * 7 : y, .42, 36); f.hp = f.max = hp; f.sk = sk; f.r = FIG[k][2] * skala(f); f.waga *= sk; if (w.du) f.mnM = w.mnM || 3; /* w Egzaminie wielki piernik płaci za całą swoją wielkość, także w połówkach */ }
  }
  const polowka = q => ({ // skacze na jednej nodze: lewa zachodzi maga z lewej, prawa z prawej
    zachowaj(w, dt, wol, d, kat) {
      if (w.czeka > dt * wol || d < 105) return false; const m = S.mag, X = m.x + q * 92, Y = m.y, ku = hypot(X - w.x, (Y - w.y) * FL) < 34 ? kat : atan2(Y - w.y, X - w.x); if (d > 300) return false;
      for (const o of [0, .5, -.5, 1, -1, 1.6]) { const x = w.x + cos(ku + o) * w.m.krok, y = w.y + sin(ku + o) * w.m.krok * .8; if (wolno(x, y) && S.wrogowie.every(f => f === w || f.pada || hypot(x - f.x, (y - f.y) * FL) > (f.r + w.r) * .9)) { skocz(w, x, y, .38 / (w.szyb || 1), w.m.h); return true; } } return false;
    }
  });
  function celuj(w) { // żelek wybrał: spadnie tam, gdzie teraz idzie mag
    const m = S.mag; let x = m.x + (m.sx ?? ster.x) * 26, y = m.y + (m.sy ?? ster.y) * 20; for (const t of tutaj()) { const o = odT(t, { x, y }); if (o < 78) { const k = atan2(y - t.y, x - t.x); x = t.x + cos(k) * 80; y = t.y + sin(k) * 80 / FL; } } if (!wolno(x, y)) { const c = Nk.wolneObok(x, y); x = c.x; y = c.y; }
    const n = w.zc = { t: 0, x, y, d: UGINA + 1.15, r: 50 * (w.du ? 1.3 : 1) }; Nk.znakKola(x, y, n.r, n.d, () => w.zc === n && !w.pada ? n.t : 99);
  }
  function plask(w) { const n = w.zc; w.zc = null; if (w.pada || !n) return; dzw('galareta', 1.5); dzw('bum', .7); trzes = max(trzes, 4); kurz(w.x, w.y, 1.8); okruchy(w.x, w.y, ['#e0806a', '#b8472a'], 9, .8); S.kregi.push({ typ: 'slad', x: w.x, y: w.y, r: n.r * .9, t: 0, d: 1.4 }); trafPole({ x: w.x, y: w.y, r: n.r + 8 }, w, 1); odpocznij(w, 1.6); bujnij(w, 16); }
  const zelek = { // idzie do najbliższej gotowej galaretki i skacze z niej na zaznaczone koło; bez galaretki tylko się turla
    zachowaj(w, dt, wol) {
      const t = tutaj().filter(t => t.f === 'gotowa' || t.f === 'budzi').sort((a, b) => odT(a, w) - odT(b, w))[0]; if (!t || odT(t, w) > 400) return false; w.czeka -= dt * wol; if (w.czeka > 0) return true;
      const l = hypot(t.x - w.x, t.y - w.y), k = min(l, w.m.krok), ku = atan2(t.y - w.y, t.x - w.x); if (l < 6) return true; for (const o of [0, .5, -.5, 1, -1]) { const x = w.x + cos(ku + o) * k, y = w.y + sin(ku + o) * k; if (wolno(x, y) && S.wrogowie.every(f => f === w || f.pada || hypot(x - f.x, (y - f.y) * FL) > (f.r + w.r) * .85)) { skocz(w, x, y, .4 / (w.szyb || 1), w.m.h); return true; } } return false;
    }
  };
  const WIR = 350;
  function odcinek(w, q) { // następny prosty odcinek: od brzegu do brzegu, mniej więcej w stronę maga; ostatni kończy się tuż za nim, więc oszołomiony lizak stoi na widoku
    const m = S.mag, p = q.l[q.l.length - 1], x = p ? p.x + cos(p.kat) * p.dl : w.x, y = p ? p.y + sin(p.kat) * p.dl : w.y, k0 = atan2(m.y - y, m.x - x) + (p ? los(-.22, .22) : 0), ost = q.l.length === 2; let naj = null;
    for (const o of [0, .3, -.3, .7, -.7, 1.2, -1.2]) { const dl = dokad(x, y, k0 + o, ost ? min(560, hypot(m.x - x, m.y - y) + 95) : 560, 24); if (dl > 170) { naj = [k0 + o, dl]; break; } if (!naj || dl > naj[1]) naj = [k0 + o, dl]; } if (naj[1] < 60) return 0; q.l.push({ x, y, kat: naj[0], dl: naj[1] }); return 1;
  }
  const lizak = { // wiruje, odbija się trzy razy od brzegów, a potem kręci mu się w głowie
    zachowaj(w, dt, wol, d, kat) {
      let q = w.wl; if (!q) { w.co = (w.co ?? los(1, 2)) - dt * wol; if (w.co > 0 || d > 400) return false; q = { t: 0, l: [], i: -1, s: 0, tm: [], za: .95 }; if (!odcinek(w, q)) { w.co = .6; return false; } w.wl = q; znakL(w, q, 0, q.za); dzw('wiatr', .7); return true; }
      q.t += dt * wol; for (let j = 0; j < q.tm.length; j++) q.tm[j] += dt * wol; const e = q.l[q.i], c0 = plan(w);
      if (!e) { const f = min(1, q.t / q.za); naPlan(w, c0, dt); w.a = 11 * f * sin(q.t * (10 + 14 * f)); w.z = 3 * f; if (q.t < q.za) return true; q.i = 0; q.s = 0; dzw('zryw', 1.2); if (odcinek(w, q)) znakL(w, q, 1, max(.65, q.l[0].dl / WIR)); return true; }
      w.a = 8 * sin(Nk.st.c * 30); w.z = 4 + 2 * sin(Nk.st.c * 19); q.s = min(e.dl, q.s + WIR * dt * wol); naPlan(w, c0, dt); utnij(e.zn, q.s); if ((w.pyl = (w.pyl || 0) - dt) < 0) { w.pyl = .07; kurz(w.x, w.y, .7); } if (odl(w, S.mag) < w.r + S.mag.r * .82) trafPole({ x: w.x, y: w.y, r: 60 }, w); if (q.s < e.dl) return true;
      if (!q.odb) { q.odb = 1; dzw('stuk', 1.4); trzes = max(trzes, 2.5); kurz(w.x, w.y, 1.6); okruchy(w.x, w.y, ['#e8c9c4', '#a8485a'], 5, .7); } if (q.i + 1 < q.l.length) { if (q.tm[q.i + 1] < .65) return true; q.i++; q.s = 0; q.odb = 0; if (q.l.length < 3 && odcinek(w, q)) znakL(w, q, q.i + 1, max(.65, q.l[q.i].dl / WIR)); return true; } // następny odcinek zawsze widać co najmniej .65 s wcześniej
      w.z = w.a = 0; w.wl = { t: 0, d: 2.4, lagodny: 1, ogl: 1 }; w.co = los(2, 3.2); return true;
    }
  };
  function znakL(w, q, j, d) { q.tm[j] = 0; const e = q.l[j]; e.zn = Nk.znakPasa(e.x, e.y, e.kat, e.dl + 10, 25, d, () => w.wl === q && q.i <= j && !w.pada ? min(q.tm[j], d - .01) : 99); } // pas widać, dopóki lizak po nim nie przejedzie
  function rysWir(w) { // smugi pędu: figurka się nie obraca, kręci się tylko powietrze wokół niej
    const q = w.wl, f = q.i < 0 ? min(1, q.t / q.za) : 1, H = FIG.lizak[1] * skala(w), c = Nk.st.c * 17; g.lineCap = 'round'; g.strokeStyle = '#f6e6d2'; for (const [h, r, n] of [[.08, 1.25, 0], [.5, .95, 2], [.8, 1.45, 4]]) for (const k of [0, PI]) { g.globalAlpha = .5 * f; g.lineWidth = 2.6; g.beginPath(); g.ellipse(w.x, w.y - w.z - H * h, w.r * r, w.r * r * .34, 0, c + n + k, c + n + k + 1.15); g.stroke(); } g.globalAlpha = 1;
  }

  /* ---------- Król Tort: świeczki ---------- */
  const SW = [[122, 24], [172, 12.5], [243, 12.5], [300, 22]], KOLEJ = [0, 3, 1, 2], CHRONI = [1.25, .8, .62, .48, .38], druga = w => w.hp < w.max / 2; // SW: gdzie stoją na obrazku tortu; CHRONI: jaka część ciosu dochodzi, gdy tyle się pali
  const pala = w => w.sw ? w.sw.filter(q => q.p).length : 0;
  function ukladT(w) { // to samo przekształcenie, którym gra rysuje figurkę, więc świeczki nie odstają od tortu nawet o włos
    let z = w.z, a = w.a + koly(w); if (w.t < .34) { const q = w.t / .34; z = (1 - q * q) * 330; a = 5 * (1 - q); } if (w.pod) z += 11 * sin(w.pod / .24 * PI); if (w.ts < .3) a += w.ks * 15 * sin(w.ts / .3 * PI); const tan = Moce.taniec(w); if (tan) { a += tan[0]; z += tan[1]; }
    const [bx, by, br] = FIG.tort, k = skala(w), s = 1 + z / 900, ob = (abs(a) < .1 ? 0 : sign(a) * min(1, abs(a) / 6)) * br * k; return { z, a, bx, by, k, s, ob };
  }
  function punktT(w, [px, py]) { const { z, a, bx, by, k, s, ob } = ukladT(w), c = cos(a * PI / 180), n = sin(a * PI / 180), x = ((px - bx) * k - ob) * s, y = (py - by) * k * s; return { x: w.x + ob + x * c - y * n, y: w.y - z + x * n + y * c }; }
  function gas(w) { const n = KOLEJ.find(i => w.sw[i].p); if (n === undefined) return; const q = w.sw[n]; q.p = 0; q.t = 0; w.swL = 0; Nk.st.dym.push({ ...punktT(w, [SW[n][0], SW[n][1] - 95]), t: 0 }); dzw('gasnie', .8); bujnij(w, 9); if (!pala(w)) { w.swT = druga(w) ? 5.5 : 8.5; w.atCd = max(w.atCd || 0, 1.2); powiedz('mag', ['Świeczki zgasły!', 'Teraz mocno go boli!'], 2.8); } }
  function krokSw(w, dt) {
    for (const q of w.sw) q.t += dt; if (pala(w) || w.zap) { if (w.zap && (w.zapT -= dt) <= 0) { const n = KOLEJ.find(i => !w.sw[i].p); if (n === undefined) { w.zap = 0; return; } w.sw[n] = { p: 1, t: 0 }; w.zapT = .2; dzw('ogien', .5); const c = punktT(w, [SW[n][0], SW[n][1] - 95]); for (let i = 0; i < 4; i++) S.okruchy.push({ x: c.x, y: w.y + 1, z: w.y - c.y, vx: los(-40, 40), vy: 0, vz: los(30, 90), o: 0, vo: 0, r: los(.8, 1.5), kol: '#ffd060', t: .6 }); } return; }
    if ((w.swT -= dt) <= 0 && !Nk.wLocie(w)) { w.zap = 1; w.zapT = 0; bujnij(w, 10); }
  }
  function rysSwieczki(w) {
    const { z, a, bx, by, k, s, ob } = ukladT(w); g.save(); g.translate(w.x + ob, w.y - z); g.rotate(a * PI / 180); g.scale(w.odb ? -s : s, s); if (w.t > .34 && !(w.lod > 0) && !(w.kam > 0)) oddech(w, by * k); const al = w.t < .34 ? min(1, w.t / .12) : 1, nast = KOLEJ.find(i => w.sw[i].p);
    SW.forEach(([px, py], n) => { const q = w.sw[n], x = (px - bx) * k - ob, y = (py - by) * k, i = q.p ? I.nk_swieczka : I.nk_swieczka_z, W_ = 10.5, H = W_ * i.height / i.width; g.globalAlpha = al; const dr = n === nast && w.swL ? .5 * sin(Nk.st.c * 40) * w.swL / TRAF : 0; g.drawImage(i, x - W_ / 2 + dr, y - H, W_, H); if (q.p) { const m = (.5 + .12 * sin(Nk.st.c * 13 + n * 2)) * (n === nast ? 1 - .5 * (w.swL || 0) / TRAF : 1) * min(1, q.t * 4); blaskP(x, y - H * .86, 17, '#ffb84a', al * m, 1); } }); g.restore(); g.globalAlpha = 1;
  }
  const TRAF = 9; // tyle ciosów gasi jedną świeczkę
  function oslonaT(w, ile) { if (!w.sw) return ile; if (pala(w) && ile > 0 && S.t > (w.swH || 0)) { w.swH = S.t + .26; w.swL = (w.swL || 0) + 1; if (w.swL >= TRAF) gas(w); } return ile * CHRONI[pala(w)]; }

  const znaki0 = window.ikonki; window.ikonki = f => { if (f.k !== 'tort') return znaki0(f); g.save(); g.translate(0, -36); znaki0(f); g.restore(); }; // znaki stanu (ogień, trucizna) wiszą nad świeczkami, a nie na nich

  /* ---------- Król Tort: ataki ---------- */
  function syrop(r) { const l = Nk.st.kal; l.push({ x: r.x, y: r.y, t: 0, d: 7.5, k: random() < .5 ? -1 : 1 }); if (l.length > 6) l[0].t = max(l[0].t, l[0].d - .5); dzw('galareta', 1.1); }
  const blisko = (m, od, ile) => { for (let i = 0; i < 20; i++) { const k = los(0, 6.28), l = los(od, ile), x = m.x + cos(k) * l, y = m.y + sin(k) * l * .8; if (wolno(x, y) && tutaj().every(t => odT(t, { x, y }) > 84)) return { x, y }; } return Nk.wolneObok(m.x + od, m.y); };
  const ataki = {
    lukier(w, a) { // chlapie syropem: na znaki spadają kałuże, które potem spowalniają każdego
      const m = S.mag, n = druga(w) ? 4 : 3; w.a = a.t < .45 ? -6 * min(1, a.t * 4) : 0; if (a.p < .45 && a.t >= .45) { bujnij(w, 16); dzw('galareta', 1.2); for (let i = 0; i < n; i++) { const c = i ? blisko(m, 85, 165) : { x: m.x, y: m.y }; Nk.rzuc(w, c.x, c.y, { r: 42, d: 1.15, op: i * .16, img: 'syrop', szer: 58, prosto: 1, kol: '#6a3416', po: syrop }).lekki = 1; } } return a.t > 2.1;
    },
    lopatka(w, a) { // wielka łopatka unosi się nad zaznaczonym pasem i spada na płask; w drugiej fazie dwa razy
      const m = S.mag, za = druga(w) ? 1 : 1.2; if (!a.n) { a.n = 1; a.t0 = a.t; const kat = atan2(m.y - w.y, m.x - w.x), n = a.nr = (a.nr || 0) + 1, L = Nk.st.lop = { w, a, nr: n, x: w.x + cos(kat) * 34, y: w.y + sin(kat) * 24, kat, dl: 310, t: 0, za, k: 0 }; Nk.znakPasa(L.x, L.y, kat, L.dl, 44, za, () => w.at === a && a.nr === n && !w.pada ? a.t - a.t0 : 99); dzw('zryw', .8); }
      const u = a.t - a.t0, L = Nk.st.lop; if (L && L.a === a && !L.k) L.t = u; w.a = u < za ? -5 * strona(L ? L.kat : 0) * min(1, u * 3) : 0;
      if (u >= za && a.n === 1) { a.n = 2; if (L) { L.k = 1; L.t = 0; trafPole({ x: L.x, y: L.y, kat: L.kat, dl: L.dl, szer: 44 }, w); S.kregi.push({ typ: 'slad_p', x: L.x, y: L.y, kat: L.kat, dl: L.dl, szer: 38, t: 0, d: 1.2 }); for (const s of [.3, .6, .9]) kurz(L.x + cos(L.kat) * L.dl * s, L.y + sin(L.kat) * L.dl * s, 1.5); } bujnij(w, 14 * strona(L ? L.kat : 0)); dzw('bum', 1.2); dzw('kuje', .6); wstrzas(8); }
      if (u < za + (druga(w) && a.nr < 2 ? .5 : .85)) return false; if (druga(w) && a.nr < 2) { a.n = 0; return false; } return true;
    },
    landrynki(w, a) { // twarde landrynki spadają na znaki
      const m = S.mag, n = druga(w) ? 11 : 8, co = .19; if (a.p <= 0) { bujnij(w, 14); dzw('stuk', 1.4); } w.z = a.t < n * co ? 5 * abs(sin(a.t * 9)) : 0; const i = floor((a.t - .3) / co); if (a.t > .3 && i < n && floor((a.p - .3) / co) < i) { const c = i % 3 ? blisko(m, 60, 215) : { x: m.x + (m.sx ?? ster.x) * 30, y: m.y + (m.sy ?? ster.y) * 24 }; Nk.rzuc(null, c.x, c.y, { r: 34, d: 1.1, img: 'landrynka', szer: 31, kol: '#b8606a' }).lekki = 1; } return a.t > n * co + 1.3;
    },
    hop(w, a, dt) { // wskakuje na galaretkę, ugina ją i leci na zaznaczone koło
      const m = S.mag; if (!a.f) { const t = a.tr = tutaj().filter(t => !t.kto).sort((p, q) => odT(p, w) - odT(q, w))[0]; /* gdy ktoś się już na niej ugina, boss bierze inną */ if (!t) return true; a.f = 1; a.c = 0; zmien(t, 'zajeta'); Nk.znakKola(t.x, t.y, 74, .85, () => !w.pada && (w.at === a && a.f === 1 || Nk.st.hop && Nk.st.hop.a === a) ? a.c : 99); dzw('zryw', .7); }
      const t = a.tr; if (a.f === 1) { a.c += dt; w.a = 5 * sin(a.c * 20) * min(1, a.c * 4); if (a.c >= .3 && Nk.skok(w, { x: t.x, y: t.y, d: .55, h: 70, boss: 1, po: () => { Nk.st.hop = null; dzw('galareta', 1.6); wstrzas(5); trafPole({ x: t.x, y: t.y, r: 82 }, w); if (w.at !== a) return zmien(t, 'odpoczywa'); /* w locie zaczęła się druga faza: spada tam, gdzie był znak, i dalej nie skacze */ a.f = 2; a.c = 0; zmien(t, 'ugina'); t.t = -9; const c = { x: m.x, y: m.y }, d = druga(w) ? 1.5 : 1.7, n = w.zc = { t: 0, x: c.x, y: c.y, d, r: 92, a, gal: t }; Nk.znakKola(c.x, c.y, n.r, d, () => w.zc === n && !w.pada ? n.t : 99); } })) Nk.st.hop = { w, a }; return false; }
      if (a.f === 2) { a.c += dt; const n = w.zc, prz = n.d - 1.15; w.z = 8 * (1 - min(1, a.c / prz)); if (a.c < prz) return false; if (!Nk.skok(w, { x: n.x, y: n.y, d: 1.15, h: 290, boss: 1, po: () => { w.zc = null; a.f = 4; a.c = 0; dzw('bum', 1.4); wstrzas(11); kurz(w.x, w.y, 2.6); okruchy(w.x, w.y, OKRUCHY, 10); S.kregi.push({ typ: 'slad', x: w.x, y: w.y, r: 96, t: 0, d: 2 }); Nk.st.fale.push({ x: w.x, y: w.y, r: 118, t: 0 }); trafPole({ x: w.x, y: w.y, r: 100 }, w, 1); if (druga(w)) kulkiKolo(w, 8, 105); } })) return false; a.f = 3; zmien(t, 'sprezyna'); dzw('nk_hop', 1.4); okruchy(t.x, t.y - 14, CUKIER, 9); return false; }
      if (a.f === 4) { a.c += dt; return a.c > .9; } return false;
    },
    zelki(w, a) { // druga faza: odrywają się od niego małe żelki
      if (!a.n) { a.n = 1; a.ile = min(2, 3 - S.wrogowie.filter(f => f.k === 'zelek' && !f.pada).length); if (a.ile <= 0) return true; dzw('warkot', .7); } w.a = a.t < .6 ? 4 * sin(a.t * 40) : 0; if (a.p < .6 && a.t >= .6) { bujnij(w, 18); dzw('galareta', 1.4); for (let i = 0; i < a.ile; i++) { const k = i ? -1 : 1, c = Nk.wolneObok(w.x + k * 118, w.y + 34); wrog('zelek', w.x + k * 20, w.y + 4, 0, 1); const f = S.wrogowie[S.wrogowie.length - 1]; f.t = .35; f.sk = .74; f.r *= .74; f.hp = f.max *= .4; f.m = { ...f.m, mon: 0 }; f.odKr = 1; Nk.skok(f, { x: c.x, y: c.y, d: .6, h: 100, po: q => oglusz(q, .5) }); } } return a.t > 1.3;
    }
  };
  function rysLop(L) { // najpierw wisi nad pasem, prawie przezroczysta, żeby było widać maga i brzegi pasa; potem spada na płask, a na końcu odlatuje w górę
    const sp = .6, c = cos(L.kat), s = sin(L.kat), kat = atan2(s / sp, c) + PI / 2, h = L.dl * hypot(c, s / sp), X = L.x + c * L.dl / 2, Y = L.y + s * L.dl / 2; let z, al, sk = 1; if (!L.k) { const u = L.t / L.za, q = wsp(u / .45), sp_ = max(0, (u - .86) / .14); z = 150 * (.35 + .65 * q) * (1 - sp_ * sp_); al = q * (.4 + .6 * wsp((u - .82) / .14)); sk = .72 + .28 * q; } else { const u = max(0, (L.t - .4) / .35); z = 130 * u * u; al = 1 - u; }
    if (al <= 0) return; g.save(); g.translate(X, Y); g.scale(1, sp); g.rotate(kat); g.globalAlpha = al * .3 * (1 - z / 260); g.fillStyle = '#05030a'; g.beginPath(); g.ellipse(0, 0, 40 * sk, h * .5 * sk, 0, 0, 7); g.fill(); g.restore(); Nk.plasko('nk_lopatka', X, Y - z, 98 * sk, { kat, sp, h: h * sk, al });
  }

  return {
    id: 'slodycze', nazwa: 'Kraina słodyczy', opis: 'Galaretki wyrzucają cię wysoko w górę.', koniec: 'Tort zjedzony', lad: 1, dol: '#0c0504',
    teren: { duze: { wata: 190, wafle: 160, sciana: 152, czekolada: 136, laska: 128, lukrecja: 122 }, srednie: { landrynki: 128, korzen: 124, babeczka: 118 }, male: { nugat: 90, cukierki: 88, herbatnik: 84 }, barwy: { ziemia: '#ffe2cc', dal: [118, 104, 112], bok: ['#0e0605', '#4a281a'] } },
    obrazki: ['trampolina', 'trampolina_w', 'trampolina_g', 'swieczka', 'swieczka_z', 'syrop', 'landrynka', 'lopatka'],
    miejsca: [
      'stol',
      { c: 2, j: 5, fale: [['!piernik'], ['piernik', 'piernik']] },
      { c: 3, j: 5, fale: [['!zelek'], ['zelek', 'zelek', 'piernik']] },
      { c: 3, j: 6, fale: [['!lizak'], ['lizak', 'zelek', 'piernik']], druga: [['lizak', 'lizak', 'piernik'], ['+lizak', 'zelek', 'zelek', 'piernik']] },
      'stol',
      { c: 3, j: 6, fale: [['tort']], boss: 1 }
    ],
    potwory: {
      piernik: { nazwa: 'Piernik', fig: [95, 200.7, 90, .32], spod: [95, 243], kol: '#8a4a26', dobil: 'Piernik biegł i nie umiał skręcić.', m: { ruch: 'kolysz', mon: 2, hp: 54, krok: 33, czeka: .14, h: 7, waga: 1, slugi: ['piernik_l', 'piernik_p'] /* żeby połówki wczytały się razem z nim */ }, ...piernik },
      piernik_l: { nazwa: 'Lewa połówka', fig: [95.5, 204.7, 90.5, .32], spod: [96, 245], kol: '#8a4a26', dobil: 'Lewa połówka szukała prawej.', m: { ruch: 'skok', mon: 1, hp: 20, krok: 40, czeka: .6, h: 24, waga: .8 }, ...polowka(-1) },
      piernik_p: { nazwa: 'Prawa połówka', fig: [94.5, 203.6, 89.5, .32], spod: [94, 245], kol: '#8a4a26', dobil: 'Prawa połówka szukała lewej.', m: { ruch: 'skok', mon: 1, hp: 20, krok: 46, czeka: .3, h: 24, waga: .8 }, ...polowka(1) },
      zelek: { nazwa: 'Żelek', fig: [106, 143.9, 93, .32], spod: [106, 184], kol: '#b8472a', dobil: 'Żelek wylądował prosto na tobie.', laduje: 'galareta', m: { ruch: 'skok', mon: 3, hp: 52, krok: 40, czeka: .34, h: 12, waga: 1.1 }, ...zelek },
      lizak: { nazwa: 'Lizak', fig: [88.5, 261, 83.5, .32], spod: [88, 299], kol: '#a8485a', dobil: 'Lizakowi zakręciło się w głowie.', m: { ruch: 'skok', mon: 3, hp: 56, krok: 38, czeka: .4, h: 16, waga: 1 }, ...lizak },
      tort: { nazwa: 'Król Tort', fig: [205, 238, 198, .3], spod: [205, 293], kol: '#5a3028', dobil: 'Król Tort nie lubi się dzielić.', poc: 'landrynka', m: { ruch: 'skok', mon: 55, hp: 13000, krok: 30, czeka: .9, h: 14, waga: 3.4, promien: 90, boss: 1, co: 1.8, ataki: ['lukier', 'hop', 'lopatka', 'landrynki'] }, zachowaj: (w, dt, wol, d) => boss(w, dt, wol, d) || d < 118, faza2: { zly: 1, atak: 'zelki', mow: 'Król Tort się zagotował!' } }
    },
    ataki,
    dzwieki: { hop(k) { ton(150, 520, .2, .1 * k, 'triangle'); ton(300, 760, .13, .035 * k, 'sine', .03); wiew(400, 1500, 600, .9, .3, .07 * k); } },
    ang: {
      'Kraina słodyczy': 'Land of Sweets', 'Galaretki wyrzucają cię wysoko w górę.': 'Jellies throw you high into the air.', 'Tort zjedzony': 'The cake is eaten',
      'Piernik': 'Gingerbread', 'Lewa połówka': 'Left half', 'Prawa połówka': 'Right half', 'Żelek': 'Gummy', 'Lizak': 'Lollipop', 'Król Tort': 'King Cake',
      'Piernik biegł i nie umiał skręcić.': 'The gingerbread ran and could not turn.', 'Lewa połówka szukała prawej.': 'The left half was looking for the right one.', 'Prawa połówka szukała lewej.': 'The right half was looking for the left one.', 'Żelek wylądował prosto na tobie.': 'The gummy landed right on you.', 'Lizakowi zakręciło się w głowie.': 'The lollipop got dizzy.', 'Król Tort nie lubi się dzielić.': 'King Cake does not like to share.',
      'Wejdź na galaretkę,': 'Step on a jelly', 'a polecisz!': 'and you will fly!', 'Ląduj na potworach!': 'Land on the monsters!', 'Świeczki chronią tort.': 'The candles protect the cake.', 'Spadnij obok i zgaś je!': 'Land nearby to put them out!', 'Świeczki zgasły!': 'The candles are out!', 'Teraz mocno go boli!': 'Now hit him hard!', 'Król Tort się zagotował!': 'King Cake is boiling mad!'
    },
    haki: {
      uklad,
      plansza() { Object.assign(Nk.st, { c: 0, fale: [], kal: [], dym: [], lop: null, hop: null, gas: null }); },
      start(p) { Nk.st.mowi = p.boss || (PDR.nk ? p.nr === 1 : !!store.get('fig_czas')); }, // na zupełnie pierwszej arenie Egzaminu szop tłumaczy klepsydrę, więc o galaretce mag mówi na drugiej
      walka(dt, p) { // pole „mowa” tu nie wystarcza: imię bossa i rada o czerwonych polach padają w tej samej chwili i kasowały te dymki, zanim było je widać
        if (!Nk.st.mowi || S.napisy.length || !p.boss && !p.fala) return; /* rada o czerwonych polach i o złotym potworze padają razem z pierwszą falą i mają pierwszeństwo */ if (!p.boss) { Nk.st.mowi = 0; return Nk.mow('mag', ['Wejdź na galaretkę,', 'a polecisz!']); } const B = S.wrogowie.find(w => w.k === 'tort' && zywy(w)); if (B && B.sw && pala(B)) { Nk.st.mowi = 0; Nk.mow('szop', ['Świeczki chronią tort.', 'Spadnij obok i zgaś je!']); }
      },
      koniec() { for (const k of Nk.st.kal) k.t = max(k.t, k.d - .5); },
      krok(dt) { if (Nk.czasStoi() && siedzi(S.mag)) { zmien(S.mag.naTr, 'gotowa'); S.mag.z = 0; } /* gdy czas staje, galaretka też stoi, więc puszcza maga */ if (dt > 0) for (const r of S.rzuty) if (r.lekki && r.t >= 0 && r.t + dt >= r.d) trafPole({ x: r.x, y: r.y, r: r.r + 14 }, r.kto); /* mała rzecz z góry zabiera jedno życie, nie dwa */ for (const p of S.mapa) if (p.tr && p.trT < 1 && p.stan !== 'czeka' && p.kafle.every(k => k.stan === 'lezy')) { p.trT = min(1, p.trT + dt / .45); if (p.trT >= 1) dzw('galareta', .5); } }, // gdy arena się ułoży, z ziemi wychodzą galaretki
      po(dt, p) {
        const s = Nk.st, B = S.wrogowie.find(w => w.k === 'tort' && !w.pada); s.c += dt; for (const q of S.mapa) if (q.tr && q.trT >= 1) for (const t of q.tr) krokT(t, dt, q);
        for (const w of S.wrogowie) {
          if (w.nkSkok && (w.wKuli || w.lata)) { w.nkSkok = w.zc = null; if (w.lata && !wolno(w.x, w.y)) { const c = Nk.wolneObok(w.x, w.y); w.x = c.x; w.y = c.y; } } // czar złapał go w locie: skok i znak przepadają
          const z = w.zc; if (z && z.a) { if (w.nkSkok) z.t = z.d - w.nkSkok.d + w.nkSkok.t; else if (w.at === z.a) z.t = z.a.c; else { w.zc = null; if (z.gal.f === 'ugina' && !z.gal.kto) zmien(z.gal, 'odpoczywa'); } } /* znak bossa idzie jego zegarem, a gdy skok przepadnie, znika od razu */ else if (z) { z.t = min(z.d - .01, z.t + dt); if (!w.pada && w.k === 'zelek' && !siedzi(w) && !Nk.wLocie(w)) w.zc = null; }
          if (!w.pada && !w.m.boss) { if (w.skacze && !w.skacze.duzy && w.porazenie > 0 && S.fale.length) { w.skacze = null; w.z = w.a = 0; } /* fala go niesie, więc nie wraca do starego skoku */ const c = plan(w); if (c && (w.wKuli || w.lata || hypot(w.x - c[0], w.y - c[1]) > 30)) { Nk.przerwij(w); w.z = w.a = 0; w.co = .4; } } // czar odciągnął go od pasa: zaczyna od nowa, z nowym znakiem
          if (w.k === 'piernik' && !w.pada && !Nk.wLocie(w) && !siedzi(w) && w.t > .34 && Nk.trwa && !w.wst && w.hp <= w.max / 2 + .01) peka2(w);
        }
        if (s.hop && s.hop.w.pada) s.hop = null; /* padł w locie, a drugi boss walczy dalej: galaretka wraca do gry */ if (s.hop) s.hop.a.c = min(.849, s.hop.a.c + dt); if (B) { B.sw ||= [0, 0, 0, 0].map(() => ({ p: 1, t: 9 })); if (B.t > .34) krokSw(B, dt); if (s.gas && (s.gas.t -= dt) <= 0) { gas(B); s.gas = null; } }
        s.fale = s.fale.filter(f => (f.t += dt) < .45); s.dym = s.dym.filter(f => (f.t += dt) < 1); s.kal = s.kal.filter(k => (k.t += dt) < k.d); if (s.lop) { const L = s.lop; if (L.k) L.t += dt; else if (L.w.pada || L.w.at !== L.a) { L.k = 1; L.t = .4; } if (L.k && L.t > .8) s.lop = null; }
        for (const t of p.tr || []) { for (const q of S.monety) if (q.t > .5 && odT(t, q) < 64) { const k = atan2(q.y - t.y, q.x - t.x); q.x += cos(k) * 130 * dt; q.y += sin(k) * 90 * dt; } /* moneta zsuwa się na podłogę */ const z = S.szop; if (Nk.naZiemi(z) && !z.skacze && odT(t, z) < 46) { const k = atan2(z.y - t.y, z.x - t.x), c = Nk.wolneObok(t.x + cos(k) * 84, t.y + sin(k) * 60, 12); z.skacze = { x0: z.x, y0: z.y, x: c.x, y: c.y, t: 0, d: .34, h: 44 }; } }
      },
      tempo(o) { if (siedzi(o)) return 0; if (o.m && o.m.boss || Nk.wLocie(o)) return 1; for (const k of Nk.st.kal) if (k.t < k.d - .4 && hypot(o.x - k.x, (o.y - k.y) * 1.8) < 66) return o.m ? .6 : .5; return 1; },
      wrog(w, dt) { if (siedzi(w)) return true; const q = w.wl; if (!q || !q.ogl && !q.sap) return false; q.t += dt; w.a = q.ogl ? 9 * sin(q.t * 5.5) * min(1, (q.d - q.t) * 2) : 2.5 * sin(q.t * 9); if (q.t >= q.d) { Nk.przerwij(w); w.czeka = .3; } return true; },
      trafiony(w, ile) { if (w.wl && w.wl.lagodny) ile *= 1.5; if (w.k === 'tort') return oslonaT(w, ile); if (w.k === 'piernik' && !w.wst && Nk.trwa) { if (oslona(w, ile * (mnoznik(w) || 1)) < w.hp - w.max / 2) return ile; w.hp = w.max / 2; return 0; } return ile; }, // piernik nigdy nie pada w całości: cios, który sięga połowy życia, zatrzymuje się na niej i piernik pęka na pół. Liczy się to, co przejdzie przez pancerz z kości walki; przedtem piernik w pancerzu zostawał tuż nad połową i nic go nie ruszało
      ladowanie: (x, y) => tutaj().every(t => odT(t, { x, y }) > 80),
      kosci: (x, y) => tutaj().every(t => abs(x - t.x) > 92 || t.y - y < -46 || t.y - y > 126), // pod kością wisi lista jej ścian, galaretka nie może jej zasłonić
      rys(lista, wi) {
        const s = Nk.st; for (const k of s.kal) { const e = wsp(k.t / .22) * wsp((k.d - k.t) / .5); if (e > 0) Nk.plasko('nk_syrop', k.x, k.y, 150 * (.4 + .6 * e), { sp: 1, al: min(1, e * 1.5), odb: k.k }); }
        rysFale(); for (const p of S.mapa) if (p.tr && p.trT > 0) for (const t of p.tr) { if (t.zn > 0) rysCel(t); if (!wi(t.x, t.y, 90)) continue; const e = wsp(p.trT); g.globalAlpha = .8 * e; g.drawImage(cien, t.x - 74, t.y - 14, 148, 56); g.globalAlpha = 1; lista.push([t.y - (p.stan === 'zdobycz' && t.f === 'spi' ? 150 : 14), () => rysT(t, e)]); } // po wygranej śpiąca galaretka leży pod wszystkim
        for (const w of S.wrogowie) { if (w.pada || w.ukr) continue; if (w.sw && w.t > 0) lista.push([w.y + .1, () => rysSwieczki(w)]); if (w.wl && w.wl.ogl && w.t > .34) lista.push([w.y + .2, () => rysGwiazdki(w)]); if (w.k === 'lizak' && w.wl && w.wl.l) lista.push([w.y + .2, () => rysWir(w)]); }
        for (const f of s.dym) lista.push([f.y + 260, () => { I.nk_dym ||= filtr(I.e_dym, '#d8d2ca', .85); for (const k of [0, 1]) { const u = f.t - k * .13; if (u > 0) obr('nk_dym', f.x + 5 * sin(u * 6 + k * 2), f.y - 44 * u - 4 * k, 20 + 36 * u, .85 * max(0, 1 - u / .85)); } }]);
        if (s.lop) lista.push([s.lop.y + max(0, sin(s.lop.kat)) * s.lop.dl + (s.lop.k ? 0 : 60), () => s.lop && rysLop(s.lop)]);
      },
      nad() { for (const t of tutaj()) if (t.zn > 0) rysLuk(t); }
    }
  };
})());
