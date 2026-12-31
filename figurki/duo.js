'use strict';
/* Egzamin we dwóch na dwóch telefonach (łącze: siec.js, plan: robocze/KOOPERACJA.md).
   Każdy telefon sam prowadzi swojego maga: ruch, czary, stół, kupca i monety. Wrogami rządzi gospodarz: u niego wychodzą, myślą i strzelają, a gość dostaje ich położenie kilkanaście razy na sekundę i rysuje je wygładzone, około 0,12 s później.
   Pociski, głazy i czerwone pola gość dostaje raz i liczy je u siebie; każdy telefon sprawdza tylko, czy oberwał jego własny mag. Czary gościa ranią wrogów od razu u niego, a do gospodarza idzie sama różnica (życie, odepchnięcie, lód, ogień…). Kto pierwszy pokona wroga, tego śmierć się liczy na obu telefonach.
   Pola z podkreśleniem należą do tego pliku: _i numer wroga albo czaru, _b wróg po ostatnim ruchu (u gościa), _w co już wysłano, _d skąd się wzięło (1: moje, 2: od wrogów).
   W grze samemu (trwa === false) wszystkie wołania stąd nic nie robią. Plik ładuje się przed gra.js, więc z jej rzeczy korzysta tylko w środku funkcji. */
const Duo = (() => {
  const CO_ILE = .062, OPOZ = .12, BLISKO = 64, PODNOS = 2, CISZA = 1.6, ZNIKL = 24; // sekundy: co ile idzie paczka, o ile gość widzi później, ile trwa podnoszenie, po ilu sekundach ciszy pokazuje się napis i po ilu uznajemy, że drugi gracz wyszedł
  const WROGOW = 2, HP_W = 1.2, HP_B = 2.5; // zasady autora z poprzedniej gry: dwa razy więcej wrogów, każdy z życiem większym o 20%, a bossowie z 250% życia
  const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, r5 = v => Math.round(v * 2) / 2;
  let trwa = false, gosc = false, moj = null, druh = null, widok = null, los_ = '', inst = 0; // trwa: gram teraz z kimś; moj: mój mag; druh: figurka drugiego maga; widok: S widziane jego oczami, do rysowania; inst: numer mapy, żeby spóźnione paczki nie trafiły na następną
  let kolej = [], start = {}, koncz = {}, got = -1, podp = 0, nrW = 0, nrO = 0, tFl = 0, nr = 0, potw = 0, zeg = null, ostatnia = 0, tikOd = 0, gotOd = 0, mowione = 0, czekaNa = -1; // kolej: zdarzenia, które czekają na wysłanie; start, koncz: areny, których walkę gospodarz zaczął i skończył; got: arena, w której stoję
  let idW = new Map(), paczki = [], zm = new Map(), sledz = new Map(), listyW = {}, wyslW = {}, obce = {}, cudzy = 0, cicho = 0, tworze = false, nagrywa = false, pod = 0, tsB = 9, nrCz = 0, rozB = 0, wygl = '', wyglT = 0, ziarnoM = '', mapaM = null, prob = 0, mapaI = 0, zawczasu = [], sumaG = null; // mapaI: która mapa już stoi; zawczasu: paczki, które przyszły przed nią

  /* ---------- start i koniec gry we dwóch ---------- */
  function zacznij(g) { trwa = true; gosc = !!g; mapaM = null; mapaI = prob = 0; sumaG = null; zawczasu = []; ja_.g = 0; if (on_) on_.g = 0; zero(); podsluch(); }
  function zero() { druh = widok = moj = null; kolej = []; start = {}; koncz = {}; got = -1; podp = nrW = nr = potw = 0; tFl = 0; zeg = null; ostatnia = 0; idW = new Map(); paczki = []; zm = new Map(); sledz = new Map(); listyW = {}; wyslW = {}; obce = {}; pod = 0; tsB = 9; wygl = ''; wyglT = 0; czekaNa = -1; nagrywa = tworze = false; cudzy = cicho = 0; }
  function sam() { // drugi gracz zniknął: gram dalej sam; gość przejmuje wrogów takich, jakich widział
    const g_ = gosc; trwa = false; gosc = false; nagrywa = false; mapaM = null; cisza(0); if (!S || !S.egz || !S.egz.duo || S.pokaz || S.koniec) return; const p = S.mapa[S.nr]; naJednego();
    if (g_) { for (const w of S.wrogowie) if (!w.kukla && !w.pada) { Object.assign(w, { skacze: null, at: null, cel: null, napiecie: 0, mierzy: 0, z: 0, a: 0, czeka: .6, strzal: los(1.2, 2.4), skok: los(1.6, 2.6), banka: 0, bankaC: 0, hp: max(1, w.hp) }); if (w.t < .34 && !w.zGruzu) w.t = max(-ZNAK, w.t); } for (const z of S.zegary) z.a = null; if (p.stan === 'walka' && p.fale.length) { p.przerwa = .7; p.fala ||= 0; } } else for (const w of S.wrogowie) if (w.bankaC) w.banka = w.bankaC = w.z = 0;
    if (S.mag.pada && !S.koniec) wstan(); if (koncz[p.nr]) p.zost = 0; napis(S.szop, ['Drugi gracz wyszedł.', 'Grasz dalej sam.'], 4); druh = widok = null;
  }
  /* W kroku wrogów gospodarz zapisuje dźwięki, kurz i wstrząsy, żeby gość też je miał. Podmiana następuje dopiero przy pierwszej grze we dwóch. */
  let slucha = false; function podsluch() {
    if (slucha) return; slucha = true; const d0 = dzw, k0 = kurz, w0 = wstrzas, n0 = napis;
    window.dzw = (n, k = 1) => { if (nagrywa && n !== 'bol') ev('d', n, r2(k)); d0(n, k); }; window.kurz = (x, y, k) => { if (nagrywa) ev('k', r5(x), r5(y), r2(k)); k0(x, y, k); };
    window.wstrzas = k => { if (nagrywa) ev('w', k); w0(k); }; window.napis = (f, t, d, du) => { if (nagrywa && f === S.szop) ev('na', t, d, du); n0(f, t, d, du); };
  }
  const ev = (k, ...v) => { if (trwa) kolej.push([k, ...v]); };

  /* ---------- mapa: na obu telefonach powstaje z tych samych losów ---------- */
  function sianie(n) { losuje = trwa && n && mapaM && PDR && PDR.egz && PDR.egz.duo ? Egz._.ziarno(ziarnoM + '/' + n) : Math.random; }
  function nowaMapa() {
    if (!PDR || !PDR.egz || !PDR.egz.duo) return; if (!trwa) return naJednego(); /* wyszedł, gdy mapa się wczytywała */ zero(); moj = S.mag; const o = gosc ? 30 : -30; moj.x += o; S.szop.x = moj.x + sign(o) * 52; /* gospodarz staje po lewej, gość po prawej */ druh = fig('mag', moj.x - 2 * o, moj.y, { hp: 6, max: 6, r: 27, nietyk: 0, t: -.3, sx: 0, sy: 0, nr: 0, got: -1, pod: 0, l: [], jest: 0 });
    widok = Object.assign(Object.create(S), { mag: druh, sieci: [], zegary: [], kaluze: [], kulki: [], napisy: [], rzeczy: [], monety: [], kom: {}, srod: { po: [], kl: [], sk: [] }, oslona: null, aura: null, kwiat: null, disco: null, iskryB: [], zacm: 0, pdr: null, prz: [] }); for (const n of LISTY) widok[n] = [];
    mapaI = inst; Siec.wyslij({ t: 'c', i: inst, s: suma() }); porownaj(); const l = zawczasu.filter(q => q.i === inst); zawczasu = []; for (const q of l) paczka(q);
  }
  function porownaj() { if (gosc || !sumaG || sumaG.i !== inst || mapaI !== inst) return; const zla = sumaG.s !== suma(); sumaG = null; if (!zla) { prob = 0; return; } console.warn('duo: inna mapa'); if (prob++ < 4) setTimeout(wyslijMape, 50); } // różne telefony różnie liczą sinusy; gdyby mapa wyszła inna, losujemy nową
  function suma() { // odcisk tego, co na mapie decyduje o grze
    let h = 7; const d = n => { h = Math.imul(h ^ Math.round(n), 16777619) >>> 0; }; for (const k of S.kafle.values()) { d(k.c); d(k.j); d(k.mur ? 1 : 0); d(k.gl || 0); } for (const q of [...S.glazy, ...S.kaluze]) { d(q.x); d(q.y); d(q.r); } for (const p of S.mapa) { d(p.sr.x); d(p.sr.y); d(p.we.x); d(p.wy ? p.wy.x : 0); } return h;
  }
  function naDwoch(m) { // miejsca z Egzaminu dla dwóch magów; monety za wroga dostaje każdy, a wrogów jest dwa razy więcej, więc każdy zarabia tyle, co sam
    for (const p of m) if (p.boss) { p.x2 = 1; for (const k in p.hpB) p.hpB[k] *= HP_B; } else if (p.fale.length) { p.x2 = 1; p.fale = p.fale.map(f => f.flatMap(k => Array(WROGOW).fill(k))); p.naraz *= WROGOW; p.hpM *= HP_W; p.monM /= WROGOW; } return m;
  }
  function naJednego() { // drugi wyszedł: wrogów jest znowu tylu i są tacy, jak w grze samemu; ci, którzy już stoją, zostają, tylko boss słabnie
    if (S.mapa[S.nr].x2) for (const w of S.wrogowie) if (w.m.boss && !w.pada && !w.kukla) { w.max /= HP_B; w.hp /= HP_B; }
    for (const p of S.mapa) if (p.x2) { p.x2 = 0; if (p.boss) p.hpB = Object.fromEntries(Object.entries(p.hpB).map(([k, v]) => [k, v / HP_B])); else { p.fale = p.fale.map(f => f.filter((_, i) => i % WROGOW === 0)); p.naraz /= WROGOW; p.hpM /= HP_W; p.monM *= WROGOW; } }
  }
  function wyslijMape() { // tylko gospodarz: obaj stoją przy guziku „Do stołu”
    if (!trwa || gosc) return; ziarnoM = Math.random().toString(36).slice(2); inst = inst + 1; mapaM = JSON.stringify(naDwoch(Egz.mapa(PDR))); Siec.wyslij({ t: 'm', i: inst, z: ziarnoM, m: mapaM }); Egz.duo.naMape();
  }
  const miejsca = () => trwa && mapaM ? JSON.parse(mapaM) : null;

  /* ---------- paczki ---------- */
  function odbierz(q) {
    ostatnia = performance.now();
    if (q.t === 'x') { if (!trwa || q.i !== inst) return; if (mapaI !== inst) { if (zawczasu.length < 900) zawczasu.push(q); } else if (S.mag === moj) paczka(q); return; }
    if (q.t === 'm') { if (!trwa || !gosc) return; inst = q.i; ziarnoM = q.z; mapaM = q.m; return Egz.duo.naMape(); }
    if (q.t === 'c') { sumaG = q; return porownaj(); }
    Egz.duo.wiad(q);
  }
  const PN = (k, w) => (w.zl ? w.du ? '*' : '+' : w.du ? '!' : '') + w.k;
  /* Liczby wroga, które gość tylko pokazuje. Idą wtedy, gdy się zmienią. */
  const STAN = { x: w => r5(w.x), y: w => r5(w.y), z: w => Math.round(w.z), a: w => Math.round(w.a), h: w => r1(w.hp), mx: w => r1(w.max), st: w => w.st || 0, sk: w => r1(w.skorupa || 0), sr: w => r1(w.skor || 0), ta: w => r1(w.tar || 0), ka: w => w.kam > 0 ? 1 : 0, sz: w => w.straz ? 1 : 0, uk: w => w.ukr ? 1 : 0, nw: w => w.niewid === undefined ? -1 : r1(w.niewid), wy: w => w.wyn === undefined ? -1 : r1(w.wyn), ws: w => r2(w.sk || 1), rr: w => r1(w.r),
    fz: w => w.faza || 0, zl: w => w.zly ? 1 : 0, pi: w => w.pije || 0, mi: w => w.mierzy > 0 ? 1 : 0, gr: w => w.cel || w.napiecie > 0 || w.at || w.m.strzal && w.strzal < .5 || w.rz < .5 ? 1 : 0, ld: w => w.lad || 0, pl: w => w.pilnuje ? 1 : 0, sj: w => w.skacze ? w.skacze.duzy ? 2 : 1 : 0, at: w => w.at ? w.at.n0 : 0, ar: w => w.tr < .3 ? r1(w.ar) : 0, pr: w => w.prze || 0 };
  const CZASY = ['lod', 'pali', 'porazenie', 'wolny', 'nael', 'pnacza', 'trutT'], ILE = ['zar', 'wolM', 'naM', 'trut'], DO_KIEDY = ['klat', 'widoczny', 'wDymie', 'strach', 'wirM']; // zegary, które same ubywają; liczby obok nich; godziny z S.t
  const zostalo = (w, k) => max(0, DO_KIEDY.includes(k) ? (w[k] || 0) - S.t : w[k] || 0), WSZ = [...CZASY, ...DO_KIEDY];
  function paczkaW() { // gospodarz: nowi wrogowie i różnice u starych
    const n = [], l = []; for (const w of S.wrogowie) {
      if (w.kukla || w.pada) continue; const b = w._w ||= {}, d = {}; let coś = 0;
      if (!w._i) { w._i = ++nrW; idW.set(w._i, w); const o = { t: r2(w.t), h: w.hp, mx: w.max }; for (const k of ['wst', 'zGruzu', 'zKosci', 'waga', 'klatwa', 'szyb']) if (w[k] !== undefined) o[k] = w[k]; if (w.m.mon !== M[w.k].mon) o.mon = w.m.mon; n.push([w._i, PN(0, w), r5(w.x), r5(w.y), o]); }
      for (const k in STAN) { const v = STAN[k](w); if (v !== b[k]) { b[k] = d[k] = v; coś = 1; } }
      for (const k of WSZ) { const v = zostalo(w, k), c = b[k] ? max(0, b[k][0] - (S.t - b[k][1])) : 0; if (abs(v - c) > .12 || !v !== !c && max(v, c) > .05) { b[k] = [v, S.t]; d[k] = r2(v); coś = 1; } }
      for (const k of ILE) { const v = r2(w[k] || 0); if (v !== (b[k] || 0)) { b[k] = d[k] = v; coś = 1; } }
      const bk = w.banka > 0 && !w.bankaC ? w.banka : 0, bc = b.bk ? max(0, b.bk[0] - (S.t - b.bk[1])) : 0; if (abs(bk - bc) > .12 || !bk !== !bc) { b.bk = [bk, S.t]; d.bk = r2(bk); coś = 1; }
      if (coś) l.push([w._i, d]);
    }
    return [n, l];
  }
  function nowyW([id, n, x, y, o]) { // gość: wróg od gospodarza
    tworze = true; try { wrog(n, x, y, 0); } finally { tworze = false; } const w = S.wrogowie[S.wrogowie.length - 1]; w._i = id; idW.set(id, w); w.hp = w._h = o.h; w.max = o.mx; w.t = o.t - (o.t < .34 ? OPOZ : 0); for (const k of ['wst', 'zGruzu', 'zKosci', 'waga', 'klatwa', 'szyb']) if (o[k] !== undefined) w[k] = o[k]; if (o.mon !== undefined) w.m = { ...w.m, mon: o.mon }; w._c = { x, y, z: 0, a: 0 }; w._s = []; w._ox = w._oy = w._px = w._py = w._nd = 0; w._ws = []; w.strzal = w.skok = 99;
  }
  const SK1 = { duzy: 0, t: 0, d: 1 }, SK2 = { duzy: 1, t: 0, d: 1 };
  function zmianyW([id, d]) {
    const w = idW.get(id); if (!w || w.pada) return; for (const k in d) { const v = d[k]; if (k === 'x' || k === 'y' || k === 'z' || k === 'a') w._c[k] = v; else if (k === 'h') w._h = v; else if (WSZ.includes(k)) w[k] = DO_KIEDY.includes(k) ? S.t + v : v; else if (ILE.includes(k)) w[k] = v; else ZMIEN[k](w, v); } if (w._b) wzor(w, 1);
  }
  const ZMIEN = { pr: (w, v) => { if (!v || w.t >= .34) return; w.slad0 = { x: w.x, y: w.y, od: S.t, al: silaSladu(w) }; w._s = []; w.x = w._c.x; w.y = w._c.y; w.t = min(w.t, -ZNAK); } /* ślad uciekł przed magiem */, mx: (w, v) => w.max = v, st: (w, v) => { if (v > (w.st || 0)) { w.st = v; dzw('pek', min(1.6, w.waga ** .5)); } else w.st = v; }, sk: (w, v) => w.skorupa = v, sr: (w, v) => w.skor = v, ta: (w, v) => w.tar = v, ka: (w, v) => w.kam = v, sz: (w, v) => w.straz = v, uk: (w, v) => w.ukr = v, nw: (w, v) => w.niewid = v < 0 ? undefined : v, wy: (w, v) => w.wyn = v < 0 ? undefined : v, ws: (w, v) => w.sk = v, rr: (w, v) => w.r = v,
    fz: (w, v) => { if (v > (w.faza || 0)) w.blysk = .12; w.faza = v; }, zl: (w, v) => w.zly = v, pi: (w, v) => w.pije = v, mi: (w, v) => w.mierzy = v ? .3 : 0, gr: (w, v) => w.napiecie = v ? 1 : 0, ld: (w, v) => w.lad = v, pl: (w, v) => w.pilnuje = v, sj: (w, v) => w.skacze = v ? v > 1 ? SK2 : SK1 : null, at: (w, v) => w.at = v ? { n0: v, t: 0, p: 0 } : null, ar: (w, v) => { if (v) { w.tr = 0; w.ar = v; } }, bk: (w, v) => { if (!w._mb) { w.banka = v; if (!v) w.z = w._c.z; } } };

  /* ---------- gość: ruch wrogów i to, co zrobiły im jego czary ---------- */
  const PAM = ['hp', 'x', 'y', 'skorupa', 'tar', 'skor', 'banka', ...WSZ, ...ILE];
  function wzor(w, bezMiejsca) { const b = w._b ||= {}; for (const k of PAM) if (!bezMiejsca || k !== 'x' && k !== 'y' && k !== 'hp') b[k] = w[k] || 0; b.sj = !!w.skacze; }
  function zbierz(w) { // wszystko, co od ostatniego ruchu zmieniły w nim moje czary, idzie do gospodarza
    const b = w._b; if (!b) return; let z = zm.get(w._i); const d = () => z || (zm.set(w._i, z = { h: 0, x: 0, y: 0, p: 0, q: 0, v: {} }), z), hp = b.hp - w.hp; if (hp) { d().h += hp; w._nd += hp; }
    for (const [k, s] of [['skorupa', 's'], ['tar', 't'], ['skor', 'r']]) { const v = b[k] - (w[k] || 0); if (v) d()[s] = (d()[s] || 0) + v; }
    if (w.wKuli) { const q = d(); q.ab = [r5(w.x), r5(w.y)]; } else { const x = w.x - b.x, y = w.y - b.y; if (abs(x) + abs(y) > .01) { const q = d(); q.x += x; q.y += y; w._ox += x; w._oy += y; } }
    if (w.px || w.py) { const q = d(); q.p += w.px; q.q += w.py; w._px += w.px; w._py += w.py; w.px = w.py = 0; }
    for (const k of WSZ) if ((w[k] || 0) > b[k] + .03) d().v[k] = r2(zostalo(w, k)); for (const k of ILE) if ((w[k] || 0) !== b[k]) d().v[k] = r2(w[k] || 0);
    if (b.sj && !w.skacze) d().sn = 1; if ((w.banka || 0) !== b.banka) { if (!b.banka && w.banka > 0) { w._mb = 1; d().bk = r2(w.banka); } else if (!w._mb && w.banka > 0) d().bt = 1; } if (w.lata || w.wKuli) d().tz = [Math.round(w.z), Math.round(w.a) % 360];
  }
  function miejsceW(w, dt) { // między dwoma ostatnimi położeniami od gospodarza, z poprawką na to, co sam przed chwilą odepchnąłem
    const s = w._s; let x = w._c.x, y = w._c.y, z = w._c.z, a = w._c.a; if (s.length && zeg !== null) { while (s.length > 2 && s[1][0] <= zeg) s.shift(); const p = s[0], q = s[1]; if (!q || zeg <= p[0]) [, x, y, z, a] = p; else { const u = min(1, (zeg - p[0]) / (q[0] - p[0] || 1)), daleko = hypot(q[1] - p[1], q[2] - p[2]) > 170; if (daleko) [, x, y, z, a] = u > .5 ? q : p; else { x = p[1] + (q[1] - p[1]) * u; y = p[2] + (q[2] - p[2]) * u; z = p[3] + (q[3] - p[3]) * u; a = abs(q[4] - p[4]) > 90 ? q[4] : p[4] + (q[4] - p[4]) * u; } } }
    const v = min(1, dt * 9); if (w._px || w._py) { w._ox += w._px * v; w._oy += w._py * v; w._px *= 1 - v; w._py *= 1 - v; if (abs(w._px) + abs(w._py) < 1) w._px = w._py = 0; } if (w._ox || w._oy) { if (abs(w._ox) + abs(w._oy) > 2 && !wolno(x + w._ox, y + w._oy)) w._ox = w._oy = w._px = w._py = 0; x += w._ox; y += w._oy; const e = exp(-6 * dt); w._ox *= e; w._oy *= e; }
    w.x = x; w.y = y; w.z = z; w.a = a;
  }
  function ruszW(w, dt) {
    S.bije = w; w.blysk -= dt; w.tr += dt; if (w.pada) { w.pada += dt; krokZamiany(w); return; }
    if (w.zGruzu && w.t < 0) { w.t += dt; miejsceW(w, dt); if (w.t >= 0) { w.t = .35; w.zGruzu = 0; w.nowy = NOWY; } return; }
    if (w.t < .34) { const p = w.t; w.t += dt; miejsceW(w, dt); w.z = w.a = 0; if (p < .34 && w.t >= .34) { w.t = max(w.t, .341); w.nowy = NOWY; bujnij(w, 8); kurz(w.x, w.y, w.waga); dzw(w.m.boss ? 'bum' : laduje(w), w.waga * .8); if (w.m.boss) wstrzas(9); } return; }
    if (w.nowy > 0) w.nowy -= dt; zbierz(w); for (const k of CZASY) if (w[k] > 0) w[k] = max(0, w[k] - dt); if (w.mierzy > 0) w.mierzy = .06 + (w.mierzy - .06) * exp(-8 * dt); if (w.at && !(w.lod > 0)) w.at.t += dt; miejsceW(w, dt);
    w.hp = w._h - w._nd - w._ws.reduce((s, q) => s + q[1], 0); if (w.hp <= 0) w.hp = .01; // nie wolno mu zniknąć od samego liczenia: śmierć przychodzi z trafieniem albo od gospodarza
    if (w.lata || w.wKuli || w.wirM > S.t) stanR(w, dt); if (w.banka > 0) { w.banka -= dt; if (w._mb) { w._bz = (w._bz ?? w.z) + (16 + 3 * sin(S.t * 5) - (w._bz ?? w.z)) * min(1, dt * 8); w.z = w._bz; if (w.banka <= 0) { w._bz = undefined; w._mb = 0; wzor(w); pekaBanka(w); const z = zm.get(w._i) || { h: 0, x: 0, y: 0, p: 0, q: 0, v: {} }; z.bp = 1; if (!w.pada) zm.set(w._i, z); return; } } else w.banka = max(.02, w.banka); }
    wzor(w); for (const c of S.chmury) if (c.typ === 'dym' && c.t > 0 && odl(w, c) < c.r) w.wDymie = S.t + .3; const mr = max(kap().mroz || 0, rz('mroz')); if (mr && odl(w, S.mag) < mr) w.wolny = max(w.wolny, .3);
  }
  function odGoscia([id, z]) { // gospodarz: czary gościa działają też tutaj
    const w = idW.get(id); if (!w || w.pada || w.t < .34) return; const b = w._w || {};
    for (const [k, s] of [['skorupa', 's'], ['tar', 't'], ['skor', 'r']]) if (z[s]) w[k] = max(0, (w[k] || 0) - z[s]);
    if (z.ab) { w.x = z.ab[0]; w.y = z.ab[1]; if (w.skacze && !w.skacze.duzy) w.skacze = null; } else if ((z.x || z.y) && !w.skacze && wolno(w.x + z.x, w.y + z.y)) { w.x += z.x; w.y += z.y; } if (z.p || z.q) { w.px = (w.px || 0) + z.p; w.py = (w.py || 0) + z.q; }
    for (const k in z.v) { const v = z.v[k]; if (DO_KIEDY.includes(k)) w[k] = max(w[k] || 0, S.t + v); else if (CZASY.includes(k)) w[k] = max(w[k] || 0, v); else w[k] = v; if (WSZ.includes(k)) b[k] = [zostalo(w, k), S.t]; else b[k] = v; }
    if (z.sn && w.skacze && !w.skacze.duzy) { w.skacze = null; w.z = w.a = 0; } if (z.tz) { w.trzyma = S.t + .3; if (!w.skacze) [w.z, w.a] = z.tz; } else if (w.trzyma > S.t && !z.ab) { w.trzyma = 0; w.z = w.a = 0; }
    if (z.bk) { w.banka = z.bk; w.bankaC = 1; w._cz = 0; if (w.skacze && !w.skacze.duzy) w.skacze = null; } if (z.bt && w.banka > 0 && !w.bankaC) w.banka = .01; if (z.bp && w.bankaC) { w.banka = w.bankaC = 0; w.z = 0; w.bCd = S.t + 1.6; }
    if (z.h) { w.hp = min(w.max, w.hp - z.h); if (z.h > 0) { w.tkn = 1; if (!(w.blCd > S.t)) { w.blysk = .06; w.blCd = S.t + .34; } peka(w); if (w.hp <= 0) zabijC(w, z.x < 0 || z.p < 0 ? -1 : 1, 1); } }
  }
  function zabijC(w, kier, dajZnac) { if (!w || w.pada) return; cudzy = 1; cicho = dajZnac ? 0 : 1; const b = S.bije; try { w.hp = 0; zabij(w, kier); } finally { cudzy = cicho = 0; S.bije = b; } }
  function zgon(w, kier) { if (!trwa || cicho || w.kukla || !w._i) return; ev('zg', w._i, kier, cudzy ? 1 : 0); zm.delete(w._i); }

  /* ---------- pociski i pola: od gospodarza raz, potem każdy liczy je u siebie ---------- */
  const POLA = ['kulki', 'rzuty', 'sieci', 'zegary', 'kregi', 'smugi'];
  function przedW() { if (!trwa || gosc) return; for (const n of POLA) for (const o of S[n]) o._d ||= 1; nagrywa = true; }
  function poW() { if (!trwa || gosc) return; nagrywa = false; for (const n of POLA) for (const o of S[n]) if (!o._d) { o._d = 2; o._i = ++nrO; sledz.set(o._i, [n, o]); } }
  const ref = v => v && v._i && v.m && v.k ? { $w: v._i } : null; // wróg w środku innej rzeczy idzie jako sam numer
  function kopia(o) { const k = {}; for (const n in o) { const v = o[n]; if (n[0] === '_' || typeof v === 'function' || v === undefined || n === 'a' && typeof v === 'object') continue; if (v && typeof v === 'object') { const w = ref(v); if (w) k[n] = w; else if (Array.isArray(v)) k[n] = v; } else k[n] = typeof v === 'number' ? Math.round(v * 1e3) / 1e3 : v; } return k; }
  const POZW = new Map(); // co gość już wie o kręgach, które idą w tempie wroga
  function paczkaP() { // nowe rzeczy i te, których czas nie płynie równo
    const n = [], z = [], zyje = {}; for (const q of POLA) zyje[q] = new Set(S[q]);
    for (const [id, [q, o]] of sledz) {
      if (!zyje[q].has(o)) { sledz.delete(id); if (o._p && (q === 'kulki' ? o.t < 3.1 || o.t >= 9 : q === 'zegary' || o._p.r || q === 'sieci' && o.t < 0)) z.push([id, 0]); continue; }
      if (!o._p) { o._p = { t: o.t, T: S.t, r: q === 'kregi' && (o.za || o.w) ? 1 : 0 }; n.push([id, q, kopia(o)]); continue; }
      if (q === 'zegary') z.push([id, [o.n, r2(o.f), o.kon > 0 ? 1 : 0]]); else if (o._p.r) { if (o.typ === 'bagno') { if (o.kon && !o._p.k) { o._p.k = 1; z.push([id, 'k']); } } else if (abs(o.t - (o._p.t + S.t - o._p.T)) > .05) { o._p.t = o.t; o._p.T = S.t; z.push([id, r2(o.t)]); } }
    } return [n, z];
  }
  function nowePole([id, q, o]) {
    for (const k in o) if (o[k] && o[k].$w) o[k] = idW.get(o[k].$w) || { k: '', x: o.x, y: o.y }; o._d = 2; o._i = id; if (q === 'zegary') { o.w = { at: 1, pada: 0 }; o.a = 1; } delete o.za; if (q === 'kregi') delete o.w;
    if (o.typ === 'bagno') { o.o = S.t; o.kon = 0; o.za = () => { const dt = S.t - o.o; o.o = S.t; o.s = max(0, min(1, (o.s || 0) + (o.kon ? -dt / .4 : dt / .26))); return o.kon && o.s <= 0 ? 99 : 0; }; S.kregi.unshift(o); } else S[q].push(o); sledz.set(id, [q, o]);
  }
  function zmianaPola([id, v]) {
    const s = sledz.get(id); if (!s) return; const [q, o] = s; if (!v) { sledz.delete(id); if (o.typ === 'bagno') o.kon = 1; else if (q === 'zegary') o.a = null; else S[q] = S[q].filter(k => k !== o); } else if (v === 'k') o.kon = 1; else if (Array.isArray(v)) { o.n = v[0]; o.f = v[1]; if (v[2]) o.a = null; } else o.t = v;
  }
  function pole(G, w, duzy) { if (trwa && !gosc) ev('po', { ...G, x: r5(G.x), y: r5(G.y) }, w && w._i || 0, duzy ? 1 : 0); }

  /* ---------- zdarzenia ---------- */
  const ZD = { // u gościa wykonują się wtedy, gdy zegar wrogów do nich dojdzie
    st: n => { start[n] = 1; }, ko: n => { koncz[n] = 1; }, ka: () => { Kom.koniecCzasu(); }, ni: v => { moj.nietyk = max(moj.nietyk, v); }, le: () => przegrana(), po: (G, id, duzy) => trafPole(G, idW.get(id) || { k: '', x: G.x, y: G.y, pada: 1 }, duzy),
    d: (n, k) => dzw(n, k), k: (x, y, k) => kurz(x, y, k), w: k => wstrzas(k), na: (t, d, du) => napis(S.szop, t, d, du), rb: (n, kol) => { druh.rozbl = { n, kol, od: S.t }; },
    ns: id => { const w = idW.get(id); if (w) { w.pada = 3; w.wydal = 1; } }, zg: (id, kier, twoj) => { const w = idW.get(id); if (!w || w.pada) return; if (twoj) { cicho = 1; const b = S.bije; try { w.hp = 0; zabij(w, kier); } finally { cicho = 0; S.bije = b; } } else zabijC(w, kier); }, // twoj: dobiły go moje czary, tylko policzył to gospodarz
    bt: id => { const w = idW.get(id); if (w && w._mb && w.banka > 0) w.banka = .01; }, ws: () => { if (moj.pada && !S.koniec) wstan(); }
  };

  /* ---------- drugi mag i jego czary ---------- */
  const LISTY = ['zetony', 'trwa', 'smugi', 'chmury', 'wiry', 'kolce', 'fale', 'slupy', 'drzewa', 'duszki', 'rzuty', 'kregi'], BEZ = new Set(['byl', 'bron', 'co', 'czeka', 'zyje', 'tr', 'skacze', 'R', 'odm', 'l', 'sila', 'cd', 'blysk', 'zas', 'dod', 'kx', 'ky', 'mx', 'my', 'dalej', 'e']);
  const listaS = n => n === 'kl' || n === 'sk' ? S.srod ? S.srod[n] : [] : n === 'kregi' ? S.kregi.filter(k => k._d !== 2) : n === 'smugi' ? S.smugi.filter(k => k._d !== 2) : n === 'rzuty' ? S.rzuty.filter(k => k.mag) : S[n] || [];
  function zakoduj(k, v) { if (typeof v === 'number') return k === 'x' || k === 'y' || k === 'z' || k === 'x0' || k === 'y0' ? r5(v) : Math.round(v * 1e3) / 1e3; if (typeof v !== 'object' || v === null) return v; if (v === moj) return '$m'; const w = ref(v); if (w) return w; if (v.kukla) return { $k: v.k, x: v.x, y: v.y, r: v.r }; if (Array.isArray(v)) return v.every(q => typeof q !== 'object') ? v : undefined; if (v.x !== undefined || v instanceof Map || v instanceof Set) return undefined; const o = {}; for (const n in v) if (typeof v[n] !== 'object' && typeof v[n] !== 'function') o[n] = v[n]; return o; }
  function paczkaC() {
    const wy = {}; let cos = 0; for (const n of [...LISTY, 'kl', 'sk']) {
      const l = listaS(n), id = [], z = []; for (const o of l) { const b = o._w ||= {}, d = {}; let c = 0; o._i ||= ++nrO; id.push(o._i);
        for (const k in o) { if (k[0] === '_' || BEZ.has(k)) continue; const v = o[k], y = typeof v; if (y === 'function') continue; if (k === 't' && y === 'number') { const p = b.t ? b.t[0] + S.t - b.t[1] : null; if (p === null || abs(p - v) > .07) { b.t = [v, S.t]; d.t = r2(v); c = 1; } continue; } if (y === 'object' && v !== null) { if (b['$' + k] === v) continue; b['$' + k] = v; const q = zakoduj(k, v); if (q !== undefined) { d[k] = q; c = 1; } continue; } const q = zakoduj(k, v); if (q !== b[k]) { b[k] = d[k] = q; c = 1; } }
        if (c) z.push([o._i, d]); } const s = id.join(); if (z.length || s !== (wyslW[n] || '')) { wyslW[n] = s; wy[n] = [id, z]; cos = 1; } } return cos ? wy : null;
  }
  function czaryD(c) { for (const n in c) { const [id, z] = c[n], b = obce[n] ||= new Map(); for (const [i, d] of z) { let o = b.get(i); const nowy = !o; if (nowy) b.set(i, o = { _i: i, t: 0 }); for (const k in d) { let v = d[k]; if (v && v.$w) { v = idW.get(v.$w); if (!v) { o._zle = 1; continue; } } else if (v && v.$k) v = { ...v, k: v.$k, m: {}, z: 0, a: 0, t: 9, hp: 1, max: 1, pada: 0, kukla: 1 }; if (v === '$m') v = druh; if (!nowy && (k === 'x' || k === 'y')) { o['_c' + k] = v; continue; } if (k === 'ar') o.tr = 0; o[k] = v; } if (nowy) { o._cx = o.x; o._cy = o.y; if (n === 'duszki') Object.assign(o, { tr: 9, blysk: 0 }); } } const s = new Set(id); for (const i of b.keys()) if (!s.has(i)) b.delete(i); const l = id.map(i => b.get(i)).filter(o => o && !o._zle); if (n === 'kl' || n === 'sk') widok.srod[n] = l; else widok[n] = l; } }
  function plynie(dt) { // między paczkami czary drugiego maga lecą dalej
    for (const n in obce) for (const o of obce[n].values()) { o.t += dt; if (n === 'kregi') o.t = min(o.t, o.d || (o.typ === 'ogien' ? .58 : .4)); /* gdy tamten gracz stoi na pauzie, krąg nie rośnie bez końca */ if (n === 'duszki') o.tr += dt; if (o._cx === undefined) continue; if (n === 'zetony' && !o.odbity || n === 'fale') { const v = (o.v || 0) * dt, x = cos(o.kat) * v, y = sin(o.kat) * v * (n === 'fale' ? .9 : 1); o.x += x; o._cx += x; o.y += y; o._cy += y; } const u = min(1, dt * 14); o.x += (o._cx - o.x) * u; o.y += (o._cy - o.y) * u; }
    const V_ = widok; if (V_.oslona && (V_.oslona.t -= dt) <= 0) V_.oslona = null; if (V_.aura && (V_.aura.t -= dt) <= 0) V_.aura = null; if (V_.disco) V_.disco.t += dt; if (V_.kwiat) V_.kwiat.t += dt;
  }
  function paczkaE() { // tarcza, zatrzymany czas, noc, taniec: to, co mój czar robi z całą areną
    const e = {}; if (S.stopDo > S.t) e.s = [r2(S.stopDo - S.t), S.stopV || 0]; if (S.zacm > S.t) e.z = r2(S.zacm - S.t); if (S.disco) e.d = r2(S.disco.t); if (S.oslona) e.o = [S.oslona.typ, r2(S.oslona.t)]; if (S.aura) e.a = r2(S.aura.t); if (S.kwiat) e.k = [r5(S.kwiat.x), r5(S.kwiat.y), r2(S.kwiat.t), S.kwiat.d]; return e;
  }
  function efektyD(e) { const W_ = widok; W_.stopD = e.s ? S.t + e.s[0] : 0; W_.stopW = e.s ? e.s[1] : 0; W_.zacm = e.z ? S.t + e.z : W_.zacm > S.t ? S.t : W_.zacm; W_.disco = e.d === undefined ? null : W_.disco && abs(W_.disco.t - e.d) < .15 ? W_.disco : { t: e.d, x: druh.x, y: druh.y }; W_.oslona = e.o ? { typ: e.o[0], t: e.o[1] } : null; W_.aura = e.a ? { t: e.a } : null; W_.kwiat = e.k ? { x: e.k[0], y: e.k[1], t: e.k[2], d: e.k[3] } : null; }
  const wyglad = () => { const { r, m, p, mie, roz, ob, kap: k, egz: E, kr } = PDR; return { r, m, p, mie, roz, ob, kap: k, kr, egz: { p: E.p, w: null, f: E.f, broda: Math.round(E.broda || 0), wlosy: r1(E.wlosy || 0) }, prz: przedmioty }; };

  /* ---------- wysyłanie i odbiór ---------- */
  function wyslij() {
    const m = moj, p = S.mapa[S.nr], q = { t: 'x', i: inst, T: Math.round(S.t * 1e3) / 1e3, n: ++nr, a: potw }; if (m.ts < tsB) nrCz++; tsB = m.ts ?? 9; if (m.rozbl && m.rozbl.od !== rozB) { rozB = m.rozbl.od; ev('rb', m.rozbl.n, m.rozbl.kol); }
    q.m = [r5(m.x), r5(m.y), m.hp, m.max, (m.pada ? 1 : 0) + (m.idzie ? 2 : 0) + (m.nietyk > 0 ? 4 : 0) + (m.pk < 0 ? 8 : 0), r1(kier().x), r1(kier().y), S.nr, got, r2(pod), nrCz, m.ks || 1]; q.f = paczkaE();
    if ((wyglT -= CO_ILE) <= 0) { wyglT = .4; const w = JSON.stringify(wyglad()); if (w !== wygl) { wygl = w; q.p = w; } }
    if (!gosc) { const [n, l] = paczkaW(), [pn, pz] = paczkaP(); if (n.length) q.w = n; if (l.length) q.d = l; if (pn.length) q.h = pn; if (pz.length) q.j = pz; if (p.stan === 'walka' && p.fale.length) q.g = [p.nr, p.fala, r2(p.zost ?? 0)]; if (nr % 16 === 0) q.v = S.wrogowie.filter(w => w._i && !w.pada).map(w => w._i); }
    else { if (zm.size) { q.z = []; for (const [id, z] of zm) { const w = idW.get(id); if (!w || w.pada) continue; w._ws.push([nr, w._nd]); w._nd = 0; for (const k of ['h', 'x', 'y', 'p', 'q', 's', 't', 'r']) if (z[k]) z[k] = r2(z[k]); q.z.push([id, z]); } zm.clear(); } const s = new Set(S.kulki), u = []; for (const [id, [n, o]] of sledz) if (n === 'kulki' && !s.has(o)) { sledz.delete(id); if (o.t < 3.1 || o.t >= 9) u.push(id); } if (u.length) q.u = u; }
    if (Siec.zaleglo < 6e4) { const c = paczkaC(); if (c) q.c = c; } if (kolej.length) { q.e = kolej; kolej = []; } Siec.wyslij(q);
  }
  const kier = () => { const x = ster.x + (klaw.p ? 1 : 0) - (klaw.l ? 1 : 0), y = ster.y + (klaw.d ? 1 : 0) - (klaw.g ? 1 : 0); return moj.idzie ? { x, y } : { x: 0, y: 0 }; };
  function paczka(q) {
    potw = q.n; if (zeg === null || abs(q.T - OPOZ - zeg) > .5) zeg = q.T - OPOZ; else zeg += (q.T - OPOZ - zeg) * .12;
    const [x, y, hp, mx, f, sx, sy, n, g_, pd, cz, ks] = q.m, d = druh; if (!d.jest) { d.jest = 1; d.x = x; d.y = y; d.cz = cz; d.hp = hp; } if (hp < d.hp && !(f & 1)) { d.blysk = .12; bujnij(d, 16); } if (hypot(x - d.x, y - d.y) > 260) d.l = []; Object.assign(d, { hp, max: mx, sx, sy, nr: n, got: g_, pod: pd, pk: f & 8 ? -1 : 1, idz: f & 2, nt: f & 4 }); if (cz !== d.cz) { d.cz = cz; d.ts = 0; d.ks = ks; } if (f & 1) { if (!d.pada) { d.pada = .001; d.t = 1; dzw('rozpad', .8); } } else if (d.pada) { d.pada = 0; d.nietyk = 2; } d.l.push([q.T, x, y]); while (d.l.length > 8) d.l.shift();
    if (q.p) { const w = JSON.parse(q.p); widok.pdr = w; widok.prz = w.prz; w.runy = []; w.ksiega = []; } efektyD(q.f || {});
    if (gosc) {
      for (const w of q.w || []) nowyW(w); for (const w of S.wrogowie) if (w._ws && w._ws.length) w._ws = w._ws.filter(s => s[0] > q.a); for (const w of q.d || []) zmianyW(w); for (const w of S.wrogowie) if (w._c && !w.pada) { w._s.push([q.T, w._c.x, w._c.y, w._c.z, w._c.a]); if (w._s.length > 8) w._s.shift(); }
      if (q.v) { const z = new Set(q.v); for (const w of S.wrogowie) if (w._i && !w.pada) { w._nie = z.has(w._i) ? 0 : (w._nie || 0) + 1; if (w._nie > 1) Object.assign(w, { pada: .001, pk: 1, zam: [], wydal: 1, banka: 0, st: 2 }); } } // raz na sekundę spis żywych: kogo nie ma na nim dwa razy z rzędu, ten znika i u mnie
      if (q.g) { const p = S.mapa[q.g[0]]; p.falaG = q.g[1]; p.zostG = q.g[2]; } if (q.h || q.j || q.e) paczki.push([q.T - .02, q.h || [], q.j || [], q.e || []]);
    } else { for (const z of q.z || []) odGoscia(z); for (const id of q.u || []) { const s = sledz.get(id); if (s) { sledz.delete(id); S.kulki = S.kulki.filter(k => k !== s[1]); } } for (const e of q.e || []) zdarz(e); }
    if (q.c) czaryD(q.c);
  }
  function zdarz([k, ...v]) { if (ZD[k]) ZD[k](...v); }

  /* ---------- co klatkę ---------- */
  function tik(dt) {
    const te = performance.now(), luka = te - tikOd; tikOd = te; if (!trwa) return; if (luka > 1000 && ostatnia) ostatnia += luka; /* mój telefon spał, więc cisza liczy się od nowa */ const cis = ostatnia ? (te - ostatnia) / 1000 : 0; if (!wGrze()) { cisza(0); return; } if (cis > ZNIKL && tryb === 'gra') return Siec.koniec('zerwane'); /* na ekranach drugi może już czekać w pokoju, tam łącza pilnuje siec.js */
    if (got >= 0 && !start[got] && te - gotOd > 400) got = -1; /* wyszedłem z areny, zanim się zaczęło */ cisza(cis > CISZA && !pauza && biegnie()); if (pauza) return; if (zeg !== null) zeg += dt; const d = druh, m = moj;
    if (d.jest) { const l = d.l; while (l.length > 2 && l[1][0] <= zeg) l.shift(); if (l.length) { const p = l[0], q = l[1], u = q ? min(1, max(0, (zeg - p[0]) / (q[0] - p[0] || 1))) : 0; d.x = q ? p[1] + (q[1] - p[1]) * u : p[1]; d.y = q ? p[2] + (q[2] - p[2]) * u : p[2]; }
      if (d.t < .34) d.t += dt; d.blysk -= dt; d.tr += dt; d.ts = (d.ts ?? 9) + dt; d.nietyk = d.nt ? max(.2, d.nietyk - dt) : 0; if (d.pada) d.pada += dt; d.idzie = d.idz && !d.pada ? (d.idzie || 0) + dt : 0; d.z = d.idzie ? abs(sin(d.idzie * 11)) * 7 : 0; d.a = d.idzie ? 4 * sin(d.idzie * 11) : 0; plynie(dt); }
    while (paczki.length && zeg >= paczki[0][0]) { const [, h, j, e] = paczki.shift(); for (const o of h) nowePole(o); for (const o of j) zmianaPola(o); for (const o of e) zdarz(o); }
    if (d.jest && d.pada && !m.pada && !S.koniec) { const bl = odl(m, d) < BLISKO; pod = bl ? pod + dt / PODNOS : max(0, pod - dt); if (pod >= 1) { pod = 0; ev('ws'); dzw('dar'); } } else pod = 0; // stoję przy leżącym, więc wstaje
    if (m.pada && d.jest && !d.pada) S.widok = { x: d.x + (m.x - d.x) * .35, y: d.y + (m.y - d.y) * .35 - 20 }; // leżący patrzy, jak radzi sobie drugi
    if (!gosc && m.pada && d.pada && !S.koniec) { ev('le'); przegrana(); }
    if ((tFl += dt) >= CO_ILE) { tFl = min(CO_ILE, tFl - CO_ILE); wyslij(); }
  }
  const wGrze = () => !!(trwa && druh && S && S.mag === moj && S.egz && S.egz.duo && PDR && PDR.egz === S.egz);
  function wstan() { const m = S.mag; Object.assign(m, { pada: 0, hp: max(1, Math.ceil(m.max / 2)), nietyk: 2.5, a: 0, z: 0 }); S.widok = null; iskierki(m, ['#ffb84a', '#fff0b0', '#9be08a'], 20); krag(m, 'rea', 110, { a: '#8fe08a', b: '#fff0b0', d: .6 }); dzw('dar'); zycie(); }
  function przegrana() { if (S.koniec) return; S.widok = null; S.koniec = .001; if (!S.wygrana) Egz.smierc(); }
  function kladzie() { if (!wGrze() || !druh.jest) return false; dzw('rozpad'); return true; }
  const leza = () => !!(S.mag.pada && (!wGrze() || !druh.jest || druh.pada));
  let napCiszy = null; function cisza(tak) { if (!!tak === !!napCiszy) return; const e = napCiszy = tak ? 1 : null; const p = $('duo_c'); if (p) p.hidden = !e || tryb !== 'gra'; } // walka staje na tę chwilę (gra.js, petla), bo przez zasłonę nic nie widać
  const biegnie = () => wGrze() && S.mapa[S.nr].stan === 'walka' && S.mapa[S.nr].fale.length > 0;

  /* ---------- przebieg walki ---------- */
  function razem(p) { // areny zaczynają się, gdy obaj są w środku
    if (!wGrze() || !p.fale.length) return true; got = p.nr; gotOd = performance.now(); if (start[p.nr]) return true; if (!gosc && druh.jest && druh.got === p.nr) { start[p.nr] = 1; ev('st', p.nr); return true; }
    if (czekaNa !== p.nr) { czekaNa = p.nr; mowione = S.t - 3.2; } if (S.t - mowione > 5) { mowione = S.t; napis(S.szop, 'Czekamy na drugiego maga.', 2.6); } return false;
  }
  function czekaj(dt, p) { // u gościa: fale i koniec walki przychodzą od gospodarza
    if (p.falaG && !p.falaB) { p.falaB = 1; p.fala = 0; Egz.fala(p); } p.fala = p.falaG || 0;
    if (p.czasA) { if (p.zostG !== undefined) { p.zost = p.zost === undefined || abs(p.zost - p.zostG) > .4 ? p.zostG : p.zost; p.zostG = undefined; } p.zost ??= p.czasA; if (p.fala && !leza()) { const b = Math.ceil(p.zost); p.zost = max(0, p.zost - dt); if (b < 6 && b > 0 && Math.ceil(p.zost) < b) dzw('stuk', .5 + .1 * b); } }
    if (koncz[p.nr]) { for (const w of S.wrogowie) if (!w.pada && !w.kukla) Object.assign(w, { pada: .001, pk: 1, zam: [], wydal: 1, banka: 0, st: 2 }); dalej(p); }
  }
  function koniecW(p) { // walka skończona: gospodarz mówi to gościowi, a leżący wstaje
    if (!wGrze() || !p.fale.length || p.konW) return; p.konW = 1; if (!gosc) ev('ko', p.nr); if (S.mag.pada && !S.koniec) wstan();
  }
  const cel = w => { if (!wGrze() || !druh.jest || w.kukla) return null; const m = moj; if (druh.pada) return null; if (m.pada) return druh; const a = odl(w, m), b = odl(w, druh); w._cel = w._cel ? b < a + 40 : b < a - 40; return w._cel ? druh : null; }; // bliższy żywy mag; z zapasem, żeby wróg nie wahał się między dwoma
  const przy = j => !wGrze() || gosc || !druh.jest ? null : druh.pada ? null : moj.pada || j % 2 ? druh : null, zywi = () => { const l = wGrze() ? [moj, druh].filter(m => m === moj || druh.jest).filter(m => !m.pada) : []; return l.length ? l : [S.mag]; }, najblizszy = w => zywi().reduce((a, b) => odl(a, w) <= odl(b, w) ? a : b);
  const wabik = w => { let n = null, d = 330; if (!wGrze() || gosc || w.m.boss) return null; for (const q of widok.trwa) if (q.wab && q.t < q.d && odl(q, w) < d) { d = odl(q, w); n = q; } return n; };
  function cudzaBanka(w, dt) { // bańka drugiego maga: pęka dopiero, gdy on da znać
    if (!w.bankaC) return false; if (w.banka <= .0101 && !w._cz) { ev('bt', w._i); w._cz = .001; } w.banka -= dt; w.z += (16 + 3 * sin(S.t * 5) - w.z) * min(1, dt * 8); if (w.banka <= 0) { w._cz = (w._cz || 0) + dt; if (w._cz < .7) w.banka = .005; else w.banka = w.bankaC = w.z = 0; } return true;
  }

  /* ---------- rysowanie drugiego maga ---------- */
  let zle = 0; function jako(f) { // na chwilę świat widziany z jego telefonu: jego mag, czary, różdżki i rzeczy
    const s = S, p = PDR, z = przedmioty, c = [...CZUB[0]]; S = widok; PDR = widok.pdr; przedmioty = widok.prz; try { f(); } catch (e) { if (!zle++) console.error('duo', e); } finally { S = s; PDR = p; przedmioty = z; [CZUB[0][0], CZUB[0][1]] = c; }
  }
  const kredaZ = n => V['kr_' + n] ||= filtr(I['kreda_' + n], '#9be87e', .95);
  function krazek(f, q) { // zielona kreda wokół leżącego: zamalowuje się, gdy drugi mag stoi obok
    const R = BLISKO, D = R * 2.1, al = .55 + .2 * sin(S.t * 4); g.save(); g.translate(f.x, f.y); g.scale(1, .59); g.globalAlpha = al; g.drawImage(kredaZ('o'), -D / 2, -D / 2, D, D); if (q > .02) { g.globalAlpha = .9; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 1.05, -PI / 2, -PI / 2 + 2 * PI * min(1, q)); g.closePath(); g.clip(); g.drawImage(kredaZ('s'), -D / 2, -D / 2, D, D); } g.restore(); g.globalAlpha = 1;
  }
  function figurkaD(f, l) { if ((f.k === 'kudlacz' || f.img === 'kudlacz_a') && !V.kudlacz) { for (const n of ['kudlacz', 'kudlacz_a']) if (laz(n)) V[n] = wersja(I[n]); return; } if (!FIG[f.k]) return; cienFig(f); if (f.b && !f.nie && f.t > .34 && f.znika === undefined) { blaskP(f.x, f.y + 2, f.r * 1.9, '#6fdc5a', .75 * (f.wyn ?? 1)); g.globalAlpha = 1; } l.push([f.y, () => { const mg = f === druh && !f.pada; if (mg) wPochyle(f, () => swiatlo(f)); rysFig(f); if (mg) wPochyle(f, () => Moce.przyMagu(f)); if (f.rozbl) { const q = f.rozbl, e = (S.t - q.od) / .5; if (e < 1) wPochyle(f, () => poswiata(f.x + CZUB[q.n][0], f.y - f.z - CZUB[q.n][1], 26 + 40 * e, q.kol, (1 - e) ** 1.5)); } }]); }
  const widac = () => wGrze() && druh.jest && widok.pdr && (druh.nr === S.nr || !!stoi(druh.x, druh.y));
  function rys(lista) {
    if (!wGrze()) return; if (moj.pada && !S.koniec) krazek(moj, druh.pod); if (!widac()) return; if (druh.pada && !S.koniec) krazek(druh, pod);
    const l = []; jako(() => { Moce.podFigurkami(l); rysCzary(l); rysKregi(l); rysZetony(l); for (const f of [...S.duszki, druh]) figurkaD(f, l); }); for (const [y, f] of l) lista.push([y, () => jako(f)]);
  }
  function rysKraj(w, h, tx, ty) { // jego głowa przy brzegu ekranu, w pierścieniu z życia
    if (!wGrze() || !druh.jest || !widok.pdr) return; const X = druh.x + tx, Y = druh.y - 24 + ty; if (X > -10 && X < w + 10 && Y > 0 && Y < h + 24) return; const i = laz('ek_glowy'), x = max(26, min(w - 26, X)), y = max(134, min(h - 140, Y)), n = max(0, POSTACIE.findIndex(p => p.id === widok.pdr.egz.p)); if (!i) return;
    const s = i.width / 14, f = druh.pada ? 1 : max(0, min(1, druh.hp / druh.max)), kol = druh.pada ? floor(S.t * 3) % 2 ? '#ff6a4a' : '#7a2a20' : '#9be87e'; g.save(); g.beginPath(); g.arc(x, y, 21, 0, 7); g.fillStyle = '#17241c'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#0c0a18'; g.stroke(); g.strokeStyle = kol; g.beginPath(); g.arc(x, y, 21, -PI / 2, -PI / 2 + 2 * PI * f); g.stroke(); g.beginPath(); g.arc(x, y, 19, 0, 7); g.clip(); g.drawImage(i, n * s, 0, s, i.height, x - 19, y - 19, 38, 38); g.restore();
  }

  /* ---------- pokój: kod, dwie postacie i wspólny start ---------- */
  const wersja_ = () => WYDANIE;
  let ja_ = { p: '', g: 0 }, on_ = null, blad = '';
  Siec.poStanie = (s, powod) => { if (s === 'gra') { on_ = null; blad = ''; ostatnia = performance.now(); wyslijL(); } if (s === 'brak') { const gral = trwa; on_ = null; blad = powod; ja_.g = 0; if (gral) sam(); } Egz.duo.stan(s, powod); };
  Siec.poWiad = odbierz; Siec.poProbie = o => Logi.lacze(o);
  const wyslijL = () => Siec.wyslij({ t: 'l', p: ja_.p, g: ja_.g, v: wersja_() });
  function wejdz(p) { ja_ = { p, g: 0 }; blad = ''; on_ = null; }
  function wybral(p) { if (ja_.p === p) return; ja_.p = p; ja_.g = 0; wyslijL(); }
  function gotow(g_) { ja_.g = g_ ? 1 : 0; wyslijL(); ruszaj(); }
  function lobby(q) { on_ = { p: POSTACIE.some(p => p.id === q.p) ? q.p : '', g: q.g, zlaWer: q.v !== wersja_() }; ruszaj(); }
  function ruszaj() { if (Siec.gosp && ja_.g && on_ && on_.g && !on_.zlaWer) { const z = Math.random().toString(36).slice(2); Siec.wyslij({ t: 's', z }); Egz.duo.start(z, 0); } }

  return { get gosc() { return gosc; }, get cudzy() { return cudzy; }, get ja() { return trwa ? moj : null; }, get trwa() { return trwa; }, get druh() { return druh; }, get widok() { return widok; }, zacznij, sianie, nowaMapa, obcy: n => trwa && gosc && !tworze && wGrze() && !/^kukla/.test(goly(n)), przy, zywi, najblizszy, ev, zgon, kladzie, leza, cel, pole, razem, czekaj, przedW, ruszW, poW, koniecW, rys, rysKraj, wMenu() { if (trwa) { trwa = false; gosc = false; Siec.koniec(); } cisza(0); }, tik, biegnie, get milczy() { return !!(trwa && napCiszy); }, cudzaBanka, stoi: w => wGrze() && widok.stopD > S.t + (w && w.m && w.m.boss ? widok.stopW / 2 : 0), wabik, zacm: () => wGrze() && widok.zacm > S.t, disco: () => wGrze() && widok.disco && widok.disco.t < 9 ? widok.disco : null, razy: () => trwa ? WROGOW : 1, miejsca, wyslijMape,
    pokoj: { wejdz, wybral, gotow, lobby, wyjdz() { on_ = null; Siec.koniec(); }, wroc() { trwa = gosc = false; ja_.g = 0; wyslijL(); }, get ja() { return ja_; }, get on() { return on_; }, get blad() { return blad; }, set blad(b) { blad = b; } }, _: { get idW() { return idW; }, get zeg() { return zeg; }, get sledz() { return sledz; }, get zle() { return zle; }, get got() { return got; }, get start() { return start; } } };
})();
