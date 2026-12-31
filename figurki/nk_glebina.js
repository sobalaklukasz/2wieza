/* Nowa kraina „Dno morza” (tryb testowy, silnik: nowekr.js, opis pól i haków: robocze/NOWE_KRAINY.md).
   Mechanika: mag ma powietrza na 16 sekund. Szczeliny w podłodze (p.szcz, układa je hak uklad) wypuszczają bąble (Nk.st.b), które płyną w górę areny. Bąbel, w który wejdzie mag, to oddech; bąbel, w który wejdzie potwór, zamyka go na chwilę.
   Nk.st: pow: ile zostało powietrza (1 do 0), b: bąble, pb: drobne bąbelki, m: macki bossa, at: kałuże atramentu. */
Nk.dodaj((() => {
  const ZAPAS = 16, MALO = 4 / ZAPAS, DUSI = 2.5, RB = 21, WYS = 30, PLYNIE = 40, ROSNIE = .8; // ZAPAS: na ile sekund starcza powietrza, MALO: od kiedy wszystko drży, DUSI: co ile sekund ubywa życia, RB: promień bąbla, WYS: jak wysoko nad podłogą płynie, PLYNIE: jak szybko, ROSNIE: ile sekund rośnie na szczelinie
  const wsp = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, druga = w => w.hp < w.max / 2, bossTu = () => Nk.szef(), poWalce = () => { const p = S.mapa[S.nr]; return p.fala >= p.fale.length && !S.wrogowie.some(w => !w.pada); };

  /* ---------- szczeliny i bąble ---------- */
  function uklad(p) { // szczeliny leżą niżej niż środek areny, więc bąble płyną przez nią całą; z daleka od bramy
    const l = Nk.wewn(p, 1).concat(Nk.wewn(p)).map(k => ({ x: hx(k.c), y: hy(k.j) + 8 })), brama = q => min(...[p.we, p.wy].filter(Boolean).map(b => hypot(b.x - q.x, b.y - q.y))), sz = [];
    for (const [dx, dy] of p.c > 2 ? [[-150, 95], [150, 95], ...(p.boss ? [] : [[0, -70]])] : [[-95, 80], [95, 60]]) { let naj = null, n = 1e9; for (const q of l) { const d = hypot(q.x - p.sr.x - dx, q.y - p.sr.y - dy) + (brama(q) < 125 ? 400 : 0) + (sz.some(o => hypot(o.x - q.x, o.y - q.y) < 140) ? 500 : 0); if (d < n) { n = d; naj = q; } } if (naj && n < 500) sz.push({ ...naj, t: 0, e: 0 }); }
    p.szcz = sz; return [];
  }
  function babelki(x, y, ile, r = 12, z = 6) { const l = Nk.st.pb; for (let i = 0; i < ile && l.length < 46; i++) l.push({ x: x + los(-r, r), y: y + los(-r * .4, r * .4), z: z + los(0, 14), r: los(1.6, 4.2), v: los(34, 74), f: los(0, 6), t: 0, d: los(.6, 1.3) }); } // drobne bąbelki, które szybko znikają
  const babel = (v, o) => { Nk.st.b.push({ x: v.x, y: v.y, v, t: 0, f: los(0, 6), ...o }); dzw('nk_babel', .8); };
  function peknij(b, cicho) { b.nie = 1; S.kregi.push({ typ: 'peka', x: b.x, y: b.y, r: RB, h: WYS, t: 0, d: .3 }); if (!cicho) dzw('pek', .9); babelki(b.x, b.y, 4, 14, WYS - 8); }
  const puchnie = w => w.k === 'najezka' && w.wl && w.wl.nad;
  function plyna(dt, p) { // wszystkie bąble na planszy
    const s = Nk.st, m = S.mag; for (const b of s.b) {
      if (b.do && !zywy(b.do)) b.do = null; // Kapitan padł w trakcie wsysania, a drugi boss walczy dalej: bąble znowu płyną same
      b.t += dt; if (b.t < ROSNIE) { if (b.v) { b.x = b.v.x; b.y = b.v.y; } continue; }
      if (b.do) { const w = b.do, k = atan2(w.y - b.y, w.x - b.x); b.vv = min(230, (b.vv || 45) + 130 * dt); b.x += cos(k) * b.vv * dt; b.y += sin(k) * b.vv * dt * .8; } else { b.y -= PLYNIE * min(1, (b.t - ROSNIE) * 2) * dt; b.x += 11 * sin(b.t * 1.5 + b.f) * dt; if (!stoi(b.x, b.y - 8)) { peknij(b); continue; } }
      if (Nk.naZiemi(m) && odl(m, b) < 36) { b.nie = 1; oddech(b); continue; }
      for (const w of S.wrogowie) {
        if (!zywy(w) || w.kukla || !Nk.naZiemi(w) || !w.wl && w.wyn < .95 /* topielec w połowie w błocie: w bańce wisiałaby sama głowa */ || odl(w, b) > w.r * .7 + (b.do === w ? 44 : 24)) continue; if (w.m.boss) { if (b.do === w) { b.nie = 1; babelki(w.x, w.y - 30, 6, 20, 30); s.lyk++; } else peknij(b); break; }
        if (puchnie(w)) { peknij(b); iskierki({ x: b.x, y: b.y - WYS }, ['#bfe6ff'], 3); break; } if (w.bCd > S.t) continue; // napuszona najeżka przebija bąbel kolcami
        if (Nk.banka(w, w.du ? 2.2 : 3, max(10, w.max * .08))) { b.nie = 1; s.zlap++; if (w.k === 'najezka') Nk.obraz(w); dzw('woda'); dzw('nk_babel', 1.1); babelki(w.x, w.y, 6, 20, 20); break; }
      }
    }
    s.b = s.b.filter(b => !b.nie);
  }
  function oddech(b) { const s = Nk.st, m = S.mag; s.wdech++; s.cel = 1; s.bl = 1; s.dusi = 0; dzw('nk_oddech'); babelki(m.x, m.y, 7, 24, 40); }
  function szczeliny(dt, p) { // na zmianę puszczają bąble; w drugiej połowie walki z Kapitanem działa tylko jedna i wędruje
    const s = Nk.st, l = p.szcz.filter(v => !v.zatk), B = p.boss && bossTu(), ile = s.b.filter(b => !b.do).length; if (!l.length) return;
    if (B && druga(B) && !s.jedna && l.length > 1) { s.jedna = 1; const v = l.reduce((a, b) => odl(a, S.mag) < odl(b, S.mag) ? b : a); v.zatk = 1; dzw('kamien'); kurz(v.x, v.y, 1.6); s.wedr = 5; return; }
    if (s.jedna) { const v = l[0]; if (v.do) { const d = hypot(v.do.x - v.x, v.do.y - v.y), k = min(1, 62 * dt / (d || 1)); v.x += (v.do.x - v.x) * k; v.y += (v.do.y - v.y) * k; if ((v.pyl = (v.pyl || 0) - dt) < 0) { v.pyl = .16; kurz(v.x, v.y + 6, .7); } if (d < 3) { v.do = null; s.wedr = 6; } } else if ((s.wedr -= dt) < 0) { const c = Nk.wewn(p, 1).map(k => ({ x: hx(k.c), y: hy(k.j) + 8 })).filter(q => hypot(q.x - v.x, q.y - v.y) > 120 && q.y > p.sr.y - 60 && stoi(q.x, q.y - 150) && (!B || odl(q, B) > 110)); if (c.length) { v.do = c[floor(random() * c.length)]; dzw('kamien', .7); } else s.wedr = 2; } }
    if (s.pow < .45 && !ile) s.co = min(s.co, .25); if ((s.co -= dt) > 0) return; const v = l[s.nr++ % l.length]; babel(v); s.co = B ? s.jedna ? 2.7 : 3 : [0, 3.3, 3.1, 2.9][p.nr] || 3;
  }
  function powietrze(dt) {
    const s = Nk.st, m = S.mag; if (s.cel) { s.pow = min(1, s.pow + dt * 3.2); if (s.pow >= 1) s.cel = 0; return; } const p0 = s.pow; s.pow = max(0, s.pow - dt / ZAPAS);
    if (s.pow < MALO && s.pow > 0 && floor(s.pow * ZAPAS) < floor(p0 * ZAPAS)) { dzw('nk_brak'); babelki(m.x, m.y, 2, 10, 60); }
    if (s.pow > 0) return; if (p0 > 0) { s.dusi = .7; dzw('nk_brak'); } if ((s.dusi -= dt) > 0) return; s.dusi = DUSI; s.bezT++; Nk.rani('woda', { x: m.x, y: m.y }); babelki(m.x, m.y, 9, 16, 60);
  }

  /* ---------- słowa ---------- */
  function wolneSlowo(l, B) { // dymek nad kapeluszem nie może zakryć czerwonego znaku ani miejsca, gdzie ktoś zaraz wyląduje, ani bossa B, jeśli jest podany
    const m = S.mag, F = FIG[m.k], y1 = m.y - F[1] * F[3] * (m.sk || 1) - 12, y0 = y1 - (l[1] ? 58 : 39); g.save(); g.font = `800 23px ${CZCION}`; const w = g.measureText(tl(l[0])).width / 2 + 13; g.restore(); const lim = wid.w / 2 - w - 6, x = max(kam.x - lim, min(kam.x + lim, m.x)), na = (X, Y, r) => abs(X - x) < w + r && Y + r / FL > y0 && Y - r / FL < y1;
    return !(B && abs(B.x - x) < w + 42 && B.y > y0 - 60 && B.y - 92 < y1) && !S.kregi.some(k => k.typ === 'uwaga' ? na(k.x, k.y, k.r) : k.typ === 'pas' && [0, .25, .5, .75, 1].some(f => na(k.x + cos(k.kat) * k.dl * f, k.y + sin(k.kat) * k.dl * f, k.szer))) && !S.wrogowie.some(w => w.t < .34 && !w.pada && na(w.x, w.y, 40));
  }
  function slowa(dt) { // wszystko mówi mag, bo dymek nad kapeluszem nigdy nie zasłania jego ani paska powietrza; jedno zdanie naraz, a gdy odezwie się ktoś inny, mag milknie i dokończy później
    const s = Nk.st, B = bossTu(), l = Nk.rzekl(); if (s.dym && S.napisy.includes(s.dym) && S.napisy.some(n => n !== s.dym && n.t >= 0)) { s.dym.d = min(s.dym.d, s.dym.t + (s.dym.t < .3 ? 0 : .15)); /* odezwali się naraz: dymek maga nawet nie mignie */ if (s.dym.t < 1.3 && l.includes(s.zdanie)) l.splice(l.indexOf(s.zdanie), 1); }
    if (S.napisy.some(n => n.t > -.6)) { s.cisza = .4; return; } if ((s.cisza -= dt) > 0) return;
    for (const [kiedy, t] of [[s.pow < .5 && s.pow > .1, ['Kończy mi się powietrze.', 'Muszę złapać bąbel!']], [B && s.krztusi > 1.3, ['Nie zjadł bąbla i się krztusi!']], [B && s.f2 > S.nk.t, [ZATKAL]], [s.wdech && S.wrogowie.some(w => w.banka > 1.6 && !w.bankaB), ['Bąbel łapie też potwory!']]]) if (kiedy && !l.includes(t.join(' '))) { if (wolneSlowo(t, s.f2 > S.nk.t + 5 && B)) { Nk.mow('mag', t, 2.6); s.dym = S.napisy[S.napisy.length - 1]; s.zdanie = t.join(' '); } return; }
  }
  function podDymkiem() { // czy dymek szopa leży na pasku powietrza
    const m = S.mag; return S.napisy.some(n => { const f = n.f, h = n.txt[1] ? 70 : 39; if (f !== S.szop || n.t < 0) return false; g.save(); g.font = `800 23px ${CZCION}`; let w = g.measureText(n.txt[0]).width; if (n.txt[1]) { g.font = '600 17px Texturina,Georgia,serif'; w = max(w, g.measureText(n.txt[1]).width); } g.restore(); w += (n.txt[1] ? 22 + 2 * DS.l * h / DS.wys : 12 + 224 * h / DS.wys);
      const lim = wid.w / 2 - w / 2 - 6, x = max(kam.x - lim, min(kam.x + lim, f.x)), y = n.dol ? f.y + 26 + h : f.y - f.z - FIG[f.k][1] * FIG[f.k][3] * (f.sk || 1) - 18; return abs(x - m.x + 4) < w / 2 + 34 && y > m.y + 13 && y - h < m.y + 33; });
  }
  const ZATKAL = 'Kapitan zatkał szczelinę!', faza = w => { const s = Nk.st; if (w.k === 'osmiornica' && w.faza && !s.f2) { s.f2 = S.nk.t + 9; S.napisy = S.napisy.filter(n => n.f !== S.szop || n.txt[0] !== tl(ZATKAL)); } }; // o zatkanej szczelinie też mówi mag (slowa), a nie szop, którego dymek leżał na magu

  /* ---------- potwory ---------- */
  const cel = (w, d, kat) => { const r = d / hypot(cos(kat), sin(kat) * FL); return { x: w.x + cos(kat) * r, y: w.y + sin(kat) * r }; }, dokad = (w, kat, l) => { for (const dl of l) { let ok = 1; for (let s = 20; s <= dl && ok; s += 20) ok = wolno(w.x + cos(kat) * s, w.y + sin(kat) * s); if (ok) return dl; } return 0; }; // cel: kogo goni (maga albo przynętę), dokad: najdłuższa prosta droga bez brzegu
  function pilnuj(dt) { // znak leży zawsze tam, gdzie padnie cios: idzie za lekko popchniętym potworem, a gdy wir albo fala go porwie, atak przepada razem ze znakiem
    for (const w of S.wrogowie) { const q = w.wl; if (!q && !w.pada && w.k === 'najezka' && /_nad/.test(w.img)) Nk.obraz(w); /* przerwał jej ktoś inny, np. bańka z różdżki wody: już nie wybuchnie, więc nie jest też napuszona */ if (!q || q.ox === undefined || w.pada) continue; const d = hypot(w.x - q.ox, w.y - q.oy); if (!d) continue;
      if (q.leci ? d > 22 : d > 150 * dt && (q.por = (q.por || 0) + d) > 22) { Nk.przerwij(w); w.z = w.pra = 0; w.co = los(.8, 1.5); if (w.k === 'najezka') Nk.obraz(w); if (w.k === 'meduza') { w.fz = 1.05; w.nr = 0; } continue; }
      if (!q.leci) { q.x = q.ox = q.zn.x = w.x; q.y = q.oy = q.zn.y = w.y; } }
  }
  const krab = { // biega tylko w lewo i w prawo; gdy zrówna się z magiem, szczypie w bok po zaznaczonym pasie i chwilę nie może wyjąć szczypiec
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl, m = cel(w, d, kat), dx = m.x - w.x, dy = m.y - w.y; if (!q) {
        w.co = (w.co ?? los(.8, 1.8)) - dt * wol; const k = sign(dx) || 1; if (w.co <= 0 && abs(dy) < 24 && abs(dx) > 50 && abs(dx) < 270) { const kt = k > 0 ? 0 : PI, dl = dokad(w, kt, [min(abs(dx) + 70, 260), 190, 140, 90]); if (dl) { const n = w.wl = { t: 0, x: w.x, y: w.y, ox: w.x, oy: w.y, kat: kt, k, dl }; w.z = w.a = 0; n.zn = Nk.znakPasa(w.x, w.y, kt, dl + 26, 25, .85, () => w.wl !== n || n.t >= 1.15 ? 99 : min(n.t, .84)); /* pas leży aż do końca szarży */ dzw('kuje', .7); return true; } }
        if ((w.stop = (w.stop || 0) - dt * wol) > 0) { w.a = 0; w.z = 0; return true; } if (!w.bk || (w.bt -= dt * wol) < 0) { w.bk = abs(dx) < 40 ? w.bk || k : k; w.bt = los(.55, 1.05); w.stop = .22; dzw('stuk', .4); return true; } // krótki bieg w bok, chwila postoju i znowu
        const v = w.m.krok * wol * dt, x = w.x + w.bk * v; w.f = (w.f || 0) + dt * wol; if (wolno(x + w.bk * 12, w.y)) w.x = x; else { w.bk *= -1; w.bt = .7; w.stop = .16; } let vy = max(-1, min(1, dy / 14)) * w.m.krok * .3 * wol * dt; for (const o of S.wrogowie) if (o !== w && zywy(o) && odl(o, w) < (o.r + w.r) * .85) vy += (sign(w.y - o.y) || 1) * 40 * dt; if (wolno(w.x, w.y + vy)) w.y += vy;
        w.z = 3.4 * abs(sin(w.f * 17)); w.a = 4.5 * sin(w.f * 17); return true;
      }
      const t0 = q.t; q.t += dt * wol; if (q.t < .85) { w.a = -11 * q.k * min(1, q.t * 3.4) + 1.3 * sin(S.t * 64) * q.t; return true; }
      if (q.t < 1.15) { if (t0 < .85) dzw('zryw', 1.2); q.leci = 1; const f = 1 - (1 - (q.t - .85) / .3) ** 2, x = q.x + q.k * q.dl * f, l = max(0, (x - q.x) * q.k - 10); if (wolno(x, q.y, 8)) w.x = x; w.y = q.y; q.ox = w.x; q.oy = w.y; w.a = 10 * q.k; if (floor(q.t / .05) > floor(t0 / .05)) kurz(w.x - q.k * 14, w.y, .6); trafPole({ x: q.x + q.k * l, y: q.y, kat: q.kat, dl: min(68, q.dl + 26 - l), szer: 25 }, w); return true; }
      if (!q.lagodny) { q.lagodny = 1; q.ox = undefined; dzw('stuk', 1.2); dzw('kuje'); kurz(w.x + q.k * 18, w.y, 1.2); S.kregi.push({ typ: 'slad', x: w.x + q.k * 22, y: w.y + 3, r: 20, t: 0, d: 2 }); trzes = max(trzes, 2); } // szczypce wbite w piasek: miękki
      if (q.t < 3) { const u = (q.t - 1.15) % .62; w.a = 15 * q.k + 7 * sin(u * 34) * exp(-u * 6); w.wyn = .9; return true; } if (t0 < 3) { dzw('pek', 1.2); kurz(w.x + q.k * 18, w.y, .9); } const f = (q.t - 3) / .2; w.wyn = min(1, .9 + f * .1); w.a = 15 * q.k * (1 - f); if (f >= 1) { Nk.przerwij(w); w.a = 0; w.co = los(1.6, 2.8); w.stop = .2; } return true;
    }
  };
  function kolce(w, ile, v, o) { const n = S.kulki.length; kulkiKolo(w, ile, v, o); for (const q of S.kulki.slice(n)) { q.kol = 1; q.img = 'nk_pusty'; q.z = 24; const l = hypot(q.vx, q.vy) || 1; q.x += q.vx / l * 22; q.y += q.vy / l * 15; } } // kolec rysuje się tutaj (hak rys), bo w grze pociski się kręcą, a on musi lecieć ostrzem do przodu
  const najezka = { // nadyma się, strzela kolcami dookoła, a potem leży płaska i zmęczona
    zachowaj(w, dt, wol, d) {
      const q = w.wl; if (!q) { if (/_nad/.test(w.img)) Nk.obraz(w); w.co = (w.co ?? los(1, 2)) - dt * wol; if (w.co > 0 || d > 300) return false; const n = w.wl = { t: 0, x: w.x, y: w.y, ox: w.x, oy: w.y }; n.zn = Nk.znakKola(w.x, w.y, 50 * (w.du ? 1.3 : 1), 1.15, () => w.wl === n ? n.t : 99); dzw('wdech', .8); return true; }
      const t0 = q.t; q.t += dt * wol; if (q.t < .3) { w.a = 4 * sin(S.t * 50) * q.t * 3; return true; } if (t0 < .3) { q.nad = 1; Nk.obraz(w, 'nad'); bujnij(w, 22); dzw('galareta', 1.1); }
      if (q.t < 1.15) { const f = (q.t - .3) / .85; w.a = 5 * f * sin(S.t * (30 + 30 * f)); w.z = 3 * abs(sin(S.t * 14)) * f; return true; }
      if (t0 < 1.15) { q.ox = undefined; w.z = 0; w.a = 0; bujnij(w, 18); trafPole({ x: q.x, y: q.y, r: 62 * (w.du ? 1.3 : 1) }, w); kolce(w, w.du ? 11 : 8, 118); dzw('kulka', 1.2); if (w.pada) return true; }
      if (q.t < 1.6) return true; if (t0 < 1.6) { q.nad = 0; q.lagodny = 1; Nk.obraz(w); bujnij(w, 20); dzw('gasnie', .8); babelki(w.x, w.y, 9, 18, 14); } w.a = 3 * sin(q.t * 5); w.wyn = .92; if (floor(q.t / .4) > floor(t0 / .4)) babelki(w.x, w.y, 1, 8, 24); // wypuściła powietrze
      if (q.t < 3.4) return true; Nk.przerwij(w); w.a = 0; w.co = los(2.2, 3.4); w.czeka = .1; return true;
    }
  };
  const PRAD = 70; // promień kręgu prądu
  const meduza = { // płynie pulsem: sunie i staje; przy postoju razi w zaznaczonym kole, a zaraz potem jest wiotka
    zachowaj(w, dt, wol, d, kat) {
      const q = w.wl, r = PRAD * (w.du ? 1.25 : 1); if (!q) {
        const f0 = w.fz ?? 1.1; w.fz = f0 + dt * wol; if (w.fz >= 1.25) { w.fz = 0; w.fk = kat + los(-.35, .35); w.fv = d > 90 ? 1 : .35; w.nr = (w.nr || 0) + 1; dzw('woda', .4); babelki(w.x, w.y, 2, 10, 8); } const f = w.fz / .9; if (f >= 1) { w.z = 5; w.a = 0; if (f0 < .9 && d < 240 && w.nr > 1) { const n = w.wl = { t: 0, x: w.x, y: w.y, ox: w.x, oy: w.y }; n.zn = Nk.znakKola(w.x, w.y, r, .95, () => w.wl === n ? n.t : 99); dzw('nk_prad', .6); } return true; }
        const v = w.m.krok * 2.1 * (1 - f) ** 1.2 * w.fv * wol * dt; for (const o of [0, .6, -.6, 1.2, -1.2]) { const x = w.x + cos(w.fk + o) * v, y = w.y + sin(w.fk + o) * v * .8; if (wolno(x, y) && !S.wrogowie.some(e => e !== w && zywy(e) && odl(e, { x, y }) < (e.r + w.r) * .7 && odl(e, { x, y }) < odl(e, w))) { w.x = x; w.y = y; w.fk += o * .2; break; } } w.z = 5 + 3.5 * sin(f * PI); w.a = 9 * (sign(cos(w.fk)) || 1) * sin(f * PI); return true;
      }
      const t0 = q.t; q.t += dt * wol; if (q.t < .95) { w.z = 5 + 3 * q.t; w.a = 2.5 * q.t * sin(S.t * 58); w.pra = q.t; if (floor(q.t / .24) > floor(t0 / .24)) dzw('nk_prad', .4 + q.t * .5); return true; }
      if (t0 < .95) { q.lagodny = 1; q.ox = undefined; w.pra = 0; dzw('piorun', 1.1); trzes = max(trzes, 3); bujnij(w, 14); Nk.st.pr.push({ x: q.x, y: q.y, r, t: 0 }); trafPole({ x: q.x, y: q.y, r: r + 10 }, w); if (w.pada) return true; } const u = q.t - .95; w.z = max(0, 8 - u * 22); w.a = 6 * sin(u * 6) * exp(-u); w.wyn = .94; if (u < 1.35) return true; Nk.przerwij(w); w.fz = 1.05; w.z = 5; w.a = 0; w.nr = 0; return true;
    }
  };
  function rysPrad(x, y, r, al, n = 7) { // poszarpany pierścień prądu na podłodze
    const k = floor(S.t * 22), h = q => { const v = Math.sin((q + k * 7.3) * 91.7) * 4375.5; return v - floor(v); }; g.save(); g.translate(x, y); g.scale(1, 1 / FL); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [sz, kol, a] of [[9, '#2f8fd0', .45], [3, '#d8f6ff', 1]]) { g.lineWidth = sz; g.strokeStyle = kol; g.globalAlpha = al * a; g.beginPath(); for (let i = 0; i < n; i++) { const a0 = i / n * 2 * PI + h(i) * .4; for (let j = 0; j < 5; j++) { const a_ = a0 + j * .15, R = r * (.93 + .14 * h(i * 5 + j)); j ? g.lineTo(cos(a_) * R, sin(a_) * R) : g.moveTo(cos(a_) * R, sin(a_) * R); } } g.stroke(); } g.restore();
  }

  /* ---------- macki Kapitana ---------- */
  const SPM = .62, DLM = 202, SZM = 20, WYJDZ = .95, PAS = 1.2, UDERZ = 2.35, LEZY = 3.05, ZNIKA = 3.4; // SPM: o ile spłaszczona jest leżąca macka, DLM: jak daleko sięga od swojej dziury; dalej: kiedy wychodzi, kiedy pokazuje pas, uderza, wraca i znika
  function macka(w, x, y, { op = 0, kat = null } = {}) { const o = { w, x, y, t: -op, kat }; Nk.st.m.push(o); return o; } // kat: z góry ustalony kierunek; bez niego celuje w maga, gdy już stoi
  const pasM = kat => { const k = atan2(sin(kat) / SPM, cos(kat)); return hypot(cos(k) * DLM, sin(k) * DLM * SPM); }; // długość leżącej macki na ekranie
  function macki(dt) {
    const s = Nk.st, m = S.mag; s.m = s.m.filter(o => {
      if (o.w.pada || !Nk.trwa) { if (o.t < WYJDZ) return false; o.t = max(o.t, LEZY); } /* Kapitan padł: macki tylko chowają się w ziemię i nikogo już nie biją */ const t0 = o.t; o.t += dt; if (o.t < 0) return true; if (t0 <= 0) { Nk.znakKola(o.x, o.y, 28, WYJDZ, () => s.m.includes(o) ? o.t : 99); kurz(o.x, o.y, .7); }
      if (o.t < WYJDZ && floor(o.t / .2) > floor(max(0, t0) / .2)) babelki(o.x, o.y, 2, 10, 2);
      if (t0 < WYJDZ && o.t >= WYJDZ) { dzw('bum', .8); dzw('galareta'); kurz(o.x, o.y, 1.5); trzes = max(trzes, 3); const h = m.hp; trafPole({ x: o.x, y: o.y, r: 44 }, o.w); if (m.hp < h && !m.pada) { const a = los(0, 6.28); o.zlap = 1; o.t = LEZY - .78; dzw('zryw'); Nk.skok(m, { x: o.x, y: o.y, d: .36, h: 84, wisi: .4, po: () => Nk.skok(m, { x: o.x + cos(a) * 116, y: o.y + sin(a) * 82, d: .36, h: 34 }) }); } } // kto stał na dziurze, tego macka łapie, podnosi i odrzuca
      if (t0 < PAS && o.t >= PAS && !o.zlap) { o.kat ??= atan2(m.y - o.y, m.x - o.x); o.dl = pasM(o.kat); Nk.znakPasa(o.x, o.y, o.kat, o.dl, SZM, UDERZ - PAS, () => s.m.includes(o) ? o.t - PAS : 99); }
      if (t0 < UDERZ && o.t >= UDERZ && !o.zlap) { dzw('bum'); dzw('woda'); wstrzas(5); for (const f of [.35, .65, .95]) kurz(o.x + cos(o.kat) * o.dl * f, o.y + sin(o.kat) * o.dl * f, 1.1); trafPole({ x: o.x, y: o.y, kat: o.kat, dl: o.dl, szer: SZM }, o.w); } return o.t < ZNIKA;
    });
  }
  function rysMacke(o, lista, wi) {
    if (o.t < WYJDZ - .12 || !wi(o.x, o.y, 240)) return; const k = cos(o.kat ?? 0) < 0 ? -1 : 1, kon = (o.t - LEZY) / (ZNIKA - LEZY);
    if (o.t >= UDERZ && o.t < LEZY && !o.zlap) { const u = min(1, (o.t - UDERZ) / .07), kt = atan2(sin(o.kat) / SPM, cos(o.kat)), d = .326 * 246; lista.push([o.y - 14, () => Nk.plasko('nk_macka_lezy', o.x + cos(kt) * d, o.y + sin(kt) * d * SPM, 246 * (.86 + .14 * u), k > 0 ? { kat: kt, sp: SPM } : { kat: kt - PI, odb: -1, sp: SPM })]); return; }
    lista.push([o.zlap ? min(o.y, S.mag.y - 1) : o.y, () => { if (o.zlap ? o.t < LEZY : o.t >= PAS + .1 && o.t < UDERZ) { const u = o.zlap ? .3 : o.t - PAS, zam = max(0, u - .7) / .3; g.save(); g.translate(o.x, o.y + 17); g.rotate(-.12 * k * zam + .02 * sin(S.t * 30) * u); g.translate(-o.x, -o.y - 17); stoiObr('nk_macka_stoi', o.x, o.y + 17, 84, min(1, .85 + u), 1, k); g.restore(); } else { const e = o.t < LEZY ? wsp((o.t - WYJDZ + .12) / .26) : 1 - wsp(kon); if (e > .03) stoiObr('nk_macka_wys', o.x, o.y + 16, 84 * (.7 + .3 * e), e * (1 + .05 * sin(o.t * 22)), 1, k); } }]);
  }

  /* ---------- boss ---------- */
  function odrzuc(w) { const m = S.mag, k = m.x === w.x && m.y === w.y ? los(0, 6.28) : atan2(m.y - w.y, m.x - w.x); Nk.skok(m, { x: w.x + cos(k) * 136, y: w.y + sin(k) * 106, d: .46, h: 50 }); } // kto dotknie Kapitana, odlatuje, więc nie obrywa drugi raz
  const wolneM = (w, x, y, l) => wolno(x, y, 30) && odl(w, { x, y }) > 96 && !l.some(q => hypot(q.x - x, q.y - y) < 84);
  const ataki = {
    macki(w, a) { // kilka macek wyrasta wokół maga, pierwsza dokładnie tam, gdzie stoi
      const m = S.mag, ile = druga(w) ? 3 : 2; a.l ||= []; w.a = 3 * sin(a.t * 14) * min(1, a.t * 2); for (let i = 0; i < ile; i++) { const t = .35 + i * .7; if (a.p < t && a.t >= t) { bujnij(w, 10); let x = m.x, y = m.y; for (let j = 0; j < 24 && (i || j) && !(j && wolneM(w, x, y, a.l)); j++) { const k = los(0, 6.28), r = los(95, 150); x = m.x + cos(k) * r; y = m.y + sin(k) * r * .72; } if (wolneM(w, x, y, a.l)) a.l.push(macka(w, x, y)); } } return a.t > .35 + ile * .7 + 1.6;
    },
    wsysa(w, a, dt) { // zbiera bąble do siebie; ile zje, tyle więcej kul wypluje, a gdy nie zje nic, krztusi się i jest miękki
      const s = Nk.st, KON = 3.5, p = S.mapa[S.nr]; a.n ||= 0; if (a.t < KON) { for (const [i, t] of [.15, .7, 1.25].entries()) if (a.p < t && a.t >= t) { const l = p.szcz.filter(v => !v.zatk); if (l.length) babel(l[i % l.length]); } if (a.p === 0) { dzw('wdech', 1.3); } if (floor(a.t / .9) > floor(a.p / .9)) dzw('wdech', 1.1);
        for (const b of s.b) { if (b.t > ROSNIE + .25 && a.t > .7) b.do = w; } const n = s.lyk; s.lyk = 0; if (n) { a.n += n; w.sila = min(1, .3 + a.n * .25); bujnij(w, 16); dzw('galareta', 1.3); } w.a = 2.2 * sin(a.t * 26) * min(1, a.t); w.wsysa = min(1, a.t * 2, (KON - a.t) * 3); return false; }
      if (a.p < KON) { w.wsysa = 0; w.a = 0; for (const b of s.b) b.do = null; if (!a.n) { dzw('nk_oddech'); dzw('rechot', 1.2); } else { a.x = w.x; a.y = w.y; Nk.znakKola(a.x, a.y, 66, .7, () => w.at === a && !w.pada ? a.t - KON : 99); dzw('wdech', 1.2); } }
      if (!a.n) { s.krztusi = max(0, KON + 2.6 - a.t); w.a = 9 * sin(a.t * 17) * min(1, (KON + 2.6 - a.t) * 2); if (floor(a.t / .22) > floor(a.p / .22)) babelki(w.x, w.y, 3, 24, 50); return a.t > KON + 2.6; }
      if (a.p < KON + .7 && a.t >= KON + .7) { w.sila = 0; trafPole({ x: a.x, y: a.y, r: 84 }, w); if (w.pada) return true; const n0 = S.kulki.length, ile = min(15, 6 + a.n * 3); kulkiKolo(w, ile, 116); if (druga(w)) kulkiKolo(w, ile, 82, .5); for (const q of S.kulki.slice(n0)) q.img = 'nk_kleks'; dzw('bum'); bujnij(w, 18); trzes = max(trzes, 5); } return a.t > KON + 1.3;
    },
    atrament(w, a) { // pluje atramentem w zaznaczone koła; zostają z niego ciemne kałuże, w których wszyscy chodzą wolniej
      const m = S.mag, l = druga(w) ? [.3, .7, 1.1, 1.5] : [.3, .8, 1.3]; l.forEach((t, i) => { if (!(a.p < t && a.t >= t)) return; bujnij(w, 14); dzw('galareta', 1.1); let x = m.x + (m.sx ?? 0) * 30, y = m.y + (m.sy ?? 0) * 24; for (let j = 0; j < 20 && (i % 2 || !wolno(x, y)); j++) { const k = los(0, 6.28), r = los(70, 140); x = m.x + cos(k) * r; y = m.y + sin(k) * r * .7; if (wolno(x, y)) break; } if (wolno(x, y)) Nk.rzuc(w, x, y, { r: 46, d: 1.3, img: 'atrament', szer: 46, kol: '#2a2748', po: r => { Nk.st.at.push({ x: r.x, y: r.y, t: 0, d: 6.5, r: 84, f: los(0, 6) }); if (Nk.st.at.length > 5) Nk.st.at[0].t = max(Nk.st.at[0].t, Nk.st.at[0].d - .6); } }); }); w.a = 3 * sin(a.t * 20) * min(1, a.t * 2); return a.t > l[l.length - 1] + 1;
    },
    rzad(w, a) { // szereg macek obok siebie, wszystkie biją w tę samą stronę; zaraz potem drugi szereg z przeciwnej strony, w przerwy po pierwszym
      const m = S.mag, OD = 106; for (const [n, t] of [.3, 2.2].entries()) if (a.p < t && a.t >= t) { a.k ??= random() < .5 ? 1 : -1; const k = n ? -a.k : a.k; a.y ??= m.y; bujnij(w, 14); dzw('klatwa', .6); for (let i = -2; i <= 2; i++) { let y = a.y + (i + n * .5) * OD, x = m.x - k * 118; for (const X of [118, 90, 60, 150]) { x = m.x - k * X; if (wolno(x, y, 26)) break; } if (wolno(x, y, 26) && odl(w, { x, y }) > 70) macka(w, x, y, { op: (i + 2) * .07, kat: k > 0 ? 0 : PI }); } } w.a = 4 * sin(a.t * 16) * min(1, a.t * 2); return a.t > 4.4;
    }
  };

  /* ---------- rysowanie: światło na dnie, bąble, wskaźnik powietrza ---------- */
  let REFL = null, BUB = null, KULA = null; function obrazkiWody() { // plamy światła i drobny bąbelek rysują się raz
    if (REFL) return; const n = 200, c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = n; const d = k.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * 6.283, v = y / n * 6.283, a = abs(sin(u * 2 + 1.7 * sin(v * 1.5 + .6)) + sin(v * 2.4 + 1.8 * sin(u * 1.4 + 2.1))), r = hypot(x / n - .5, y / n - .5) * 2, i = (y * n + x) * 4; d.data[i] = 150; d.data[i + 1] = 232; d.data[i + 2] = 235; d.data[i + 3] = 255 * max(0, 1 - a * 1.9) ** 1.6 * wsp((1 - r) * 1.7); } k.putImageData(d, 0, 0); REFL = c;
    const b = BUB = document.createElement('canvas'), q = b.getContext('2d'); b.width = b.height = 24; const gr = q.createRadialGradient(12, 12, 3, 12, 12, 11); gr.addColorStop(0, '#9fe4f000'); gr.addColorStop(.7, '#9fe4f02e'); gr.addColorStop(1, '#c8f4ffb0'); q.fillStyle = gr; q.beginPath(); q.arc(12, 12, 11, 0, 7); q.fill(); q.fillStyle = '#ffffffd0'; q.beginPath(); q.ellipse(8.4, 7.6, 2.4, 1.6, -.7, 0, 7); q.fill();
    const K = KULA = document.createElement('canvas'), z = K.getContext('2d'); K.width = K.height = 180; z.translate(90, 90); const kr = z.createRadialGradient(0, 0, 30, 0, 0, 86); kr.addColorStop(0, '#8fe2f200'); kr.addColorStop(.62, '#8fe2f21c'); kr.addColorStop(.9, '#a8eefa66'); kr.addColorStop(.97, '#e2fbffc0'); kr.addColorStop(1, '#e2fbff00'); z.fillStyle = kr; z.beginPath(); z.arc(0, 0, 86, 0, 7); z.fill(); z.lineCap = 'round'; for (const [R, a, b, w, c_] of [[66, 3.6, 4.55, 9, '#ffffffd8'], [66, 4.78, 4.86, 8, '#ffffffc0'], [68, .55, 1.15, 6, '#d8f8ff70']]) { z.strokeStyle = c_; z.lineWidth = w; z.beginPath(); z.arc(0, 0, R, a, b); z.stroke(); } // bańka powietrza: przezroczysta, z jasnym brzegiem i blikiem
  }
  function rysRefleksy(wi) { // spokojne plamy światła płyną po dnie
    const m = S.mag, W = 250, H = 170, c0 = floor(m.x / W), j0 = floor(m.y / H); g.save(); g.globalCompositeOperation = 'lighter'; for (let c = c0 - 2; c <= c0 + 2; c++) for (let j = j0 - 4; j <= j0 + 4; j++) { const f = c * 2.4 + j * 1.7, x = (c + .5) * W + 46 * sin(S.t * .23 + f), y = (j + .5) * H + 30 * sin(S.t * .19 + f * 1.3); if (!wi(x, y, 150)) continue; g.globalAlpha = .13 + .06 * sin(S.t * .6 + f * 2); g.drawImage(REFL, x - 150, y - 92, 300, 184); } g.restore();
  }
  function kula(x, y, r, al, q = 0) { g.globalAlpha = al; g.drawImage(KULA, x - r * (1 + q), y - r * (1 - q), 2 * r * (1 + q), 2 * r * (1 - q)); g.globalAlpha = 1; }
  function rysBabel(b, malo) { const e = b.t < ROSNIE ? wsp(b.t / ROSNIE) : 1, z = b.t < ROSNIE ? 6 + (WYS - 6) * e : WYS + 2.5 * sin(b.t * 2.2 + b.f), r = RB * (.25 + .75 * e) * (1 + .03 * sin(b.t * 3.1) + malo * .09 * sin(S.t * 7)), x = b.x, y = b.y - z; if (malo > 0) blaskP(x, y, r * 2.3, '#8fe8ff', .5 * malo * (.7 + .3 * sin(S.t * 7)), 1); rysBanke(x, y, r, .8, floor(S.t * 5 + b.f) % 3); kula(x, y, r * 1.12, .95 * e, .03 * sin(b.t * 4 + b.f)); }

  return {
    id: 'glebina', nazwa: 'Dno morza', opis: 'Łap bąble, bo kończy ci się powietrze.', koniec: 'Morze znów jest spokojne', lad: 1, dol: '#02070c',
    teren: { duze: { maszt: 160, wrak: 182, listownica: 150, koral: 178 }, srednie: { kotwica: 144, gabki: 146, kufer: 118, omulki: 124 }, male: { koralik: 88, muszla: 82, amfora: 86, kepka: 90 }, barwy: { ziemia: '#c6e6ee', dal: [70, 110, 128], rant: [78, 132, 146], bok: ['#050b10', '#16303a'], fuga: ['#1c3f4a', .9, .12] } },
    obrazki: ['szczelina', 'macka_wys', 'macka_stoi', 'macka_lezy', 'kolec', 'atrament', 'helm'],
    miejsca: [
      'stol',
      { c: 2, j: 5, fale: [['!krab'], ['krab', 'krab', 'krab']] },
      { c: 3, j: 5, fale: [['!najezka'], ['najezka', 'najezka', 'krab']] },
      { c: 3, j: 6, fale: [['!meduza'], ['meduza', 'meduza', 'krab', 'najezka']], druga: [['meduza', 'meduza', 'krab', 'krab'], ['+krab', 'meduza', 'meduza', 'najezka', 'najezka']] },
      'stol',
      { c: 3, j: 6, fale: [['osmiornica']], boss: 1 }
    ],
    potwory: {
      krab: { nazwa: 'Krab', fig: [142.3, 130.7, 103.7, .32], spod: [142, 179], kol: '#b06a44', dobil: 'Krab chciał ci tylko podać szczypce.', m: { ruch: 'kolysz', mon: 3, hp: 32, krok: 136, czeka: .2, h: 4, waga: 1.1 }, ...krab },
      najezka: { nazwa: 'Najeżka', fig: [104, 151.2, 96, .32], spod: [104, 199], stany: { nad: [117.5, 209.2, 95.5, 1] }, kol: '#c09a4a', dobil: 'Najeżka nie lubi się przytulać.', m: { ruch: 'skok', mon: 3, hp: 52, krok: 34, czeka: .5, h: 12, waga: 1 }, ...najezka },
      meduza: { nazwa: 'Meduza', fig: [105.5, 189.7, 100.5, .32], spod: [106, 239], kol: '#a86ab0', dobil: 'Meduza pogłaskała cię prądem.', m: { ruch: 'zawis', mon: 3, hp: 46, krok: 96, czeka: .3, h: 10, waga: .8 }, ...meduza },
      osmiornica: { nazwa: 'Kapitan Ośmiornica', fig: [198.5, 243.9, 195, .3], spod: [198, 310], kol: '#8a3a52', dobil: 'Kapitan ma osiem ramion, a ty dwie ręce.', m: { ruch: 'kolysz', mon: 55, hp: 19500, krok: 22, czeka: .3, h: 5, waga: 3.4, promien: 84, boss: 1, co: 2, ataki: ['macki', 'wsysa', 'atrament'] }, zachowaj: (w, dt, wol, d) => boss(w, dt, wol, d) || d < 150, faza2: { zly: 1, atak: 'rzad', mow: ZATKAL } }
    },
    ataki,
    zrodla: { woda: { img: 'helm', dobil: 'Zabrakło ci powietrza.' } },
    dzwieki: {
      babel: () => { ton(150, 420, .16, .07); ton(260, 640, .1, .03, 'sine', .09); }, // blup: bąbel odrywa się od szczeliny
      oddech: () => { wiew(420, 1300, 700, 1, .42, .11); for (let i = 0; i < 4; i++) { const f = 380 + i * 90; ton(f, f * 1.7, .06, .03, 'sine', .05 + i * .06); } },
      brak: () => { ton(210, 120, .16, .1); ton(170, 95, .2, .08, 'sine', .17); }, // głuche puk-puk: zaraz zabraknie powietrza
      prad: () => { szmer(3200, 5, .05, .05); ton(1300, 700, .05, .02, 'sawtooth'); }
    },
    mowa: [],
    ang: {
      'Dno morza': 'Bottom of the sea', 'Łap bąble, bo kończy ci się powietrze.': 'Catch bubbles, your air is running out.', 'Morze znów jest spokojne': 'The sea is calm again', 'Krab': 'Crab', 'Najeżka': 'Pufferfish', 'Meduza': 'Jellyfish', 'Kapitan Ośmiornica': 'Captain Octopus',
      'Krab chciał ci tylko podać szczypce.': 'The crab only wanted to shake claws.', 'Najeżka nie lubi się przytulać.': 'The pufferfish does not like hugs.', 'Meduza pogłaskała cię prądem.': 'The jellyfish gave you an electric pat.', 'Kapitan ma osiem ramion, a ty dwie ręce.': 'The captain has eight arms and you have two.', 'Zabrakło ci powietrza.': 'You ran out of air.',
      'Kończy mi się powietrze.': 'I am running out of air.', 'Muszę złapać bąbel!': 'I need to catch a bubble!', 'Bąbel łapie też potwory!': 'Bubbles catch monsters too!', 'Nie zjadł bąbla i się krztusi!': 'He got no bubble and is choking!', 'Kapitan zatkał szczelinę!': 'The captain blocked a vent!'
    },
    haki: {
      uklad,
      plansza() { obrazkiWody(); laz('banka'); /* pierścień pierwszego bąbla ma być od razu */ const c = I.nk_pusty = document.createElement('canvas'); c.width = c.height = 2; { const k = I.nk_kleks = document.createElement('canvas'), z = k.getContext('2d'), i = I.nk_atrament; k.width = k.height = 120; z.drawImage(odcien(i, '#8a7ad0', .5), 24, 32, 72, 72 * i.height / i.width); } Object.assign(Nk.st, { pow: 1, cel: 0, bl: 0, wid: 0, dusi: 0, b: [], pb: [], m: [], at: [], pr: [], co: 0, nr: 0, lyk: 0, krztusi: 0, jedna: 0, wedr: 0, zlap: 0, wdech: 0, bezT: 0, hp: 0, dym: null, zdanie: '', cisza: 0, f2: 0, gora: 0 }); },
      start(p) { const s = Nk.st; s.pow = 1; s.cel = 0; s.co = p.nr === 1 ? .6 : 1.4; s.nr = floor(random() * 2); s.jedna = 0; for (const v of p.szcz) { v.zatk = 0; v.do = null; } },
      koniec() { Nk.st.cel = 1; Nk.st.krztusi = 0; },
      krok(dt, p) {
        const s = Nk.st; if (!Nk.trwa && s.b.length) { for (const b of s.b) if (!b.nie) peknij(b, 1); s.b = []; } /* arena skończona: bąble pękają, zanim wypadną kości, także gdy disco Neonidasa zatrzymało czas */ if (dt) { plyna(dt, p); macki(dt); pilnuj(dt); s.at = s.at.filter(o => (o.t += dt * (Nk.trwa ? 1 : 4)) < o.d); s.pr = s.pr.filter(o => (o.t += dt) < .46); s.bl = max(0, s.bl - dt * 2.4); }
        s.pb = s.pb.filter(o => { o.t += dt; o.z += o.v * dt; o.x += 10 * cos(o.t * 6 + o.f) * dt; return o.t < o.d; }); if (!Nk.trwa && s.cel) s.pow = min(1, s.pow + dt * 2); s.wid += ((Nk.trwa && !S.mag.pada ? 1 : 0) - s.wid) * min(1, dt * 5); s.gora += ((podDymkiem() ? 1 : 0) - s.gora) * min(1, dt * 10);
        for (const q of S.mapa) if (q.szcz && q.stan !== 'czeka' && q.kafle.every(k => k.stan === 'lezy')) for (const v of q.szcz) { v.e = max(0, min(1, v.e + (v.zatk ? -dt : dt) / .5)); if (v.e >= 1 && dt && (v.pb = (v.pb ?? los(0, 1)) - dt) < 0) { v.pb = los(.5, 1.1); babelki(v.x, v.y - 6, 1, 14, 2); } }
      },
      walka(dt, p) { const s = Nk.st, m = S.mag, B = p.boss && bossTu(); if (B) faza(B); if (B && (B.wsysa || B.sila || s.krztusi) && !(B.at && B.at.n0 === 'glebina_wsysa')) { B.wsysa = max(0, (B.wsysa || 0) - dt * 4); B.sila = max(0, (B.sila || 0) - dt * 4); s.krztusi = s.lyk = 0; for (const b of s.b) if (b.do === B) b.do = null; } /* druga faza przerywa atak w środku: wsysanie gaśnie, a bąble płyną dalej same */ if (!S.wrogowie.some(w => !w.pada && w.t > -.4)) return; slowa(dt); szczeliny(dt, p); if (!m.pada && p.szcz.length) powietrze(dt); if (B && !B.ukr && m.hp < s.hp && !m.pada && odl(B, m) < 100) odrzuc(B); s.hp = m.hp; },
      tempo: o => Nk.st.at.some(q => q.t > .15 && q.t < q.d - .4 && odl(q, o) < q.r * .86) && !(o.m && o.m.boss) ? .62 : 1,
      ladowanie: (x, y) => !(S.mapa[S.nr].szcz || []).some(v => hypot(v.x - x, (v.y - y) * FL) < 60),
      trafiony(w, ile) {
        if (w.banka > 0 && !w.bankaB) return ile * 1.7; if (w.m.boss) return w.k === 'osmiornica' && Nk.st.krztusi > 0 ? ile * 1.6 : ile; /* krztusi się tylko Kapitan, a nie drugi boss z Egzaminu */ const mk = w.wl && w.wl.lagodny; if (w.k !== 'krab') return mk ? ile * 1.5 : ile; if (mk) return ile * 1.7;
        if (!(w.taCd > S.t)) { w.taCd = S.t + .4; dzw('tarcza', .7); const k = sign(S.mag.x - w.x) || 1; for (let i = 0; i < 3; i++) S.okruchy.push({ x: w.x + k * 14, y: w.y + 4, z: 24, vx: k * los(30, 80), vy: los(-20, 20), vz: los(40, 90), o: 0, vo: los(-8, 8), r: los(1, 1.8), kol: '#e6d3b0', t: .6 }); } return ile * .4; // szczypce z przodu działają jak tarcza
      },
      wrog(w) { if (w.m.boss) faza(w); },
      kula(q, moja, dt) { if (!moja && (!Nk.trwa || poWalce())) { babelki(q.x, q.y, 2, 6, q.z); return false; } /* walka wygrana: pociski rozpływają się w bąbelki */ if (!moja && q.kol) for (const b of Nk.st.b) if (b.t > .3 && !b.nie && hypot(b.x - q.x, b.y - WYS - q.y + q.z) < RB + 5) { peknij(b); return false; } return true; }, // kolec przebija bąbel i w nim zostaje
      rys(lista, wi) {
        const s = Nk.st, m = S.mag; rysRefleksy(wi); const malo = max(0, 1 - s.pow / .4) * s.wid;
        for (const p of S.mapa) if (p.szcz) for (const v of p.szcz) if (v.e > 0 && wi(v.x, v.y, 80)) { const e = wsp(v.e); Nk.plasko(cien, v.x, v.y + 2, 118 * e, { sp: .5, al: .5 * e }); stoiObr('nk_szczelina', v.x, v.y + 20, 100 * (.6 + .4 * e), e, e); }
        for (const o of s.at) { const e = wsp(min(1, o.t / .3, (o.d - o.t) / .5)); for (const [dx, dy, k, a] of [[0, 0, 1, .8], [-34, 10, .74, .6], [36, -8, .7, .6]]) Nk.plasko('nk_atrament', o.x + dx * e + 3 * sin(S.t + o.f + dx), o.y + dy * e, 172 * k * e, { sp: .62, al: a * e, kat: .3 * sin(o.f + dx) }); }
        for (const o of s.pr) { const f = o.t / .46, al = min(1, (1 - f) * 1.8); blaskP(o.x, o.y, o.r * 1.2, '#8fe6ff', al * .95); rysPrad(o.x, o.y, o.r * (.6 + .4 * min(1, f * 4)), al, 9); rysPrad(o.x, o.y, o.r * .55, al * .8, 6); }
        for (const b of s.b) if (wi(b.x, b.y, 60)) { const e = min(1, b.t / ROSNIE); rysCien(b.x, b.y, 22, 17 * e); lista.push([b.y + (b.t < ROSNIE ? 8 : 0), () => rysBabel(b, malo)]); }
        for (const o of s.m) rysMacke(o, lista, wi);
        for (const o of s.pb) if (wi(o.x, o.y - o.z, 20)) lista.push([o.y + 1, () => { g.globalAlpha = .8 * min(1, o.t * 8, (o.d - o.t) * 4); g.drawImage(BUB, o.x - o.r, o.y - o.z - o.r, o.r * 2, o.r * 2); g.globalAlpha = 1; }]);
        for (const q of S.kulki) if (q.kol) lista.push([q.y + 8.1, () => { const i = I.nk_kolec, w = 38 * min(1, .5 + q.t * 4), h = w * i.height / i.width; g.save(); g.globalAlpha = q.t > 3 ? max(0, 1 - (q.t - 3) / .4) : 1; g.translate(q.x, q.y - q.z - 5); g.rotate(atan2(q.vy, q.vx)); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }]);
        for (const w of S.wrogowie) { if (w.pada) continue; if (w.pra > 0 && w.wl) lista.push([w.y + .1, () => rysPrad(w.x, w.y - 26 - w.z, 24 + 8 * w.pra, .4 + .5 * w.pra, 4)]); if (w.wsysa > 0) { blaskP(w.x, w.y, 120, '#4aa8d8', .5 * w.wsysa); lista.push([w.y + .1, () => { for (let i = 0; i < 9; i++) { const u = (S.t * .9 + i / 9) % 1, a = i * 2.4 + u * 1.6, R = 150 * (1 - u) + 12; g.globalAlpha = .75 * w.wsysa * min(1, u * 4); const r = 2 + 3.4 * (1 - u); g.drawImage(BUB, w.x + cos(a) * R - r, w.y - 34 + sin(a) * R * .6 - r, r * 2, r * 2); } g.globalAlpha = 1; }]); } if (w.sila > 0) blaskP(w.x, w.y, 74 + 40 * w.sila, '#7fdcff', .55 * w.sila); }
        if (s.wid > .02 && !m.pada) { const t = s.pow < MALO ? 1 - s.pow / MALO : 0, r = (31 + 13 * s.pow) * (1 + .14 * s.bl), x = m.x + 1.8 * t * sin(S.t * 47), y = m.y - m.z - 50; if (s.pow > 0) lista.push([m.y + .2, () => { if (s.bl > 0) rysBanke(x, y, r * .86, .6 * s.bl * s.wid, floor(S.t * 9) % 3); kula(x, y, r, s.wid * (.62 + .3 * s.bl), .02 * sin(S.t * 2.6)); }]); }
      },
      hud(w, h, tx, ty) { // mały pasek powietrza pod magiem; gdy leży tam dymek szopa, pasek pokazuje się nad kapeluszem
        const s = Nk.st, m = S.mag; if (s.wid < .02 || m.pada) return; const t = s.pow < MALO ? 1 - s.pow / MALO : 0, x = m.x + tx - 18 + (t ? 1.8 * sin(S.t * 52) : 0), W = 46, k = s.pow < MALO ? '#ff6a4a' : '#7fdcf0'; for (const [al, dy] of [[1 - s.gora, 25], [s.gora, 6 - FIG[m.k][1] * FIG[m.k][3]]]) { if (al < .03) continue; const y = m.y - m.z + ty + dy; g.save(); g.globalAlpha = al * s.wid * (s.pow > .97 && !s.cel ? .75 : 1); g.fillStyle = '#04090dcc'; g.beginPath(); g.roundRect(x - 2, y - 5, W + 4, 10, 5); g.fill(); if (s.pow <= 0) { const p = .5 + .5 * sin(S.t * 9); g.beginPath(); g.roundRect(x - 1, y - 4, W + 2, 8, 4); g.fillStyle = `rgb(${150 + 95 * p},${22 + 40 * p},${18 + 30 * p})`; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#ffd9c4'; g.stroke(); } /* brak powietrza boli, więc właśnie wtedy pasek świeci najmocniej */ else { g.fillStyle = k; g.beginPath(); g.roundRect(x, y - 3, max(6, W * s.pow), 6, 3); g.fill(); g.fillStyle = '#ffffff55'; g.fillRect(x + 3, y - 2, max(0, W * s.pow - 6), 1.4); } const i = I.nk_helm, H = 21 * (1 + (t ? .1 * sin(S.t * 9) : 0) + .25 * s.bl); if (i) g.drawImage(i, x - 10 - H * .43, y - H * .56, H * i.width / i.height, H); g.restore(); }
      }
    }
  };
})());
