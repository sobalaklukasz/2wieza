'use strict';
/* Stół z kośćmi: na razie tylko w testach. Zastępuje ognisko, kowadło i tabliczkę z runami.
   Zasady: 1. farby: trzy wylosowane słoiki i jeden z żarem, każdy maluje jedną ściankę, można użyć ile się chce; 2. rzuty: pomalowana kość musi być rzucona (za darmo), resztę rzuca się, jeśli się chce;
   3. układanie: kości zamieniają się miejscami, a do różdżek wchodzi każdy zdobyty żywioł, każdy raz. Kości leżą tak aż do następnego stołu.
   Stalowa kość: ścianka to mapa sześciu miejsc z zapalonymi lampkami. Te, które wypadły, są legendarne aż do następnego rzutu. Słoik z żarem dokłada lampkę na wybranej ściance. */
const SK_IM = ['sk_blat', 'sk_stol0', 'sk_stol1', 'sk_farby', 'sk_kosci', 'sk_bryly', 'sk_plyta', 'sk_kubek', 'sk_kubek_p', 'sk_zar'];
const LEG = { ogien: 'ogromny wybuch', piorun: 'razi 5 wrogów', natura: 'dwa duszki', zimno: 'trzy sople', woda: 'dwie bańki', trucizna: 'ogromna chmura', swiatlo: 'ogromny promień', smierc: 'dwie nici', kamien: 'sypie kamykami', wiatr: 'ogromny wir' }; // co robi różdżka na złotym miejscu
const SKROT = { ogien: 'podpala', piorun: 'osłabia', natura: 'łapie w pnącza', zimno: 'spowalnia', woda: 'pryska', trucizna: 'zatruwa', swiatlo: 'bije podwójnie', smierc: 'leczy maga', kamien: 'odpycha', wiatr: 'zdmuchuje' };
const Stolik = (() => {
  const RR = 'ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split(' '); // kolejność na arkuszach
  const PZ = [[220, 98], [92, 246], [348, 246], [117, 143], [323, 143], [220, 303]], SR = [220, 204], PP = [[376, 337], [64, 337]], KUB = [220, 604]; // różdżki, runy, stalowa kość, kamienie przycisków, kubek
  const LP = [[100, 42], [44, 136], [156, 136], [57, 84], [143, 84], [100, 154]]; // te same miejsca na stalowej ściance
  const ORD = [[0, 3, 4, 1, 2, 5], [1, 5, 3, 0, 2, 4], [2, 4, 5, 0, 1, 3], [3, 1, 0, 5, 4, 2], [4, 0, 2, 3, 5, 1], [5, 2, 1, 4, 3, 0]]; // w jakiej kolejności zapalają się lampki każdej ścianki
  const TACA = ['ogien', 'piorun', 'woda', 'natura', 'trucizna', 'zimno', 'kamien', 'swiatlo', 'smierc', 'wiatr'], BOK = 66, RZUTY = 3, FARB = 3;
  let K = null, v = null, c = null, k = null, T = 0, bylo = 0, cienK = null, przod = null; const plyty = {};

  /* ---------- stan ---------- */
  const kosc = l => { const z = tasuj([...l]); return { f: tasuj([0, 1, 2, 3, 4, 5].map(i => z[i % z.length])), g: floor(random() * 6), nowa: 1 }; };
  const nowy = () => ({ d: [], z: null, n: 0 }), lampki = i => ORD[i].slice(0, K.z.n[i]);
  const ile = () => PDR.ob, lezy = j => v.ko[j] && v.ko[j].stan === 'lezy', kostki = () => [...K.d.slice(0, ile()).keys(), ...(K.z ? [3] : [])], wRuchu = () => kostki().some(j => !lezy(j)), da = j => j > 2 ? K.z : K.d[j];
  function zgraj() { // układ na stole od razu trafia do Podróży, więc comba liczy ta sama funkcja co w walce
    for (let j = 0; j < 3; j++) PDR.m[j] = j < ile() && K.d[j] && (!v || lezy(j)) ? K.d[j].f[K.d[j].g] : null;
    const l = K.z && (!v || lezy(3)) ? lampki(K.z.g) : []; PDR.mie = {}; for (const i of l) PDR.mie[i < 3 ? 'r' + i : 'm' + (i - 3)] = 2;
  }
  const zlote = i => (PDR.mie[i < 3 ? 'r' + i : 'm' + (i - 3)] || 0) > 0, otw = i => i < 3 ? i < PDR.roz : i - 3 < ile();
  const perm = l => l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map(q => [x, ...q]));
  function najlepiej() { // ile różnych comb da się ułożyć z tego, co teraz leży
    let naj = 0; const m = K.d.slice(0, ile()).map(d => d.f[d.g]); if (m.length < 2) return 0;
    for (const p of perm(m)) { const op = [...Array(PDR.roz).keys()].map(i => { const l = sasiedzi(i).map(n => p[n]); return PDR.runy.map(r => przepis(r, l)).filter(Boolean); }); const f = (i, u) => i === op.length ? 0 : max(f(i + 1, u), ...op[i].filter(R => !u.includes(R.k)).map(R => 1 + f(i + 1, [...u, R.k]))); naj = max(naj, f(0, [])); } return naj;
  }
  const mam = () => [0, 1, 2].filter(i => i < PDR.roz && reR(i)).length;

  /* ---------- wejście i wyjście ---------- */
  function otworz(nowaR = null) {
    K = PDR.kosci; tryb = 'stolik'; przyOgnisku = true; palec = null; ster.x = ster.y = 0; for (const q in klaw) klaw[q] = 0; const od = !PDR.okno && PDR.ulO.includes(idOgniska());
    for (let j = 0; j < ile(); j++) K.d[j] ||= kosc(PDR.runy); if (!K.z && PDR.kr > 1) K.z = { n: [1, 1, 1, 1, 1, 1], g: floor(random() * 6), nowa: 1 };
    for (let n = 0; n < PDR.guz; n++) PDR.p[n] ||= PDR.runy[PDR.runy.length - 1 - n] || PDR.runy[0];
    v = { faza: od ? 'uklad' : 'farby', ko: {}, sloje: [], wyb: null, rzuty: RZUTY, sel: 'r0', a: { siatki: 0, krag: od ? 1 : 0, kubek: 0, taca: 0, wejscie: 0 }, zl: [0, 0, 0, 0, 0, 0], iskry: [], loty: [], kregi: [], za: [], kub: { stan: 'pusty', t: 0, w: [] }, byl: PDR.r.join(), trz: null, cg: null };
    if (!od) { const zn = PDR.runy, l = []; if (nowaR || S.zalozona) l.push(nowaR || S.zalozona.k); let p = []; while (l.length < FARB) { if (!p.length) p = tasuj(zn.filter(q => zn.length <= FARB || !l.includes(q))); l.push(p.pop()); } v.sloje = tasuj(l).map(r => ({ r, uz: null })); if (K.z && K.z.n.some(n => n < 6)) v.sloje.push({ r: 'zar', uz: null }); }
    for (const j of kostki()) v.ko[j] = { stan: od ? 'lezy' : 'siatka', x: mj(j)[0], y: mj(j)[1], t: 0 }; if (od) zgraj(); else { PDR.m = [null, null, null]; PDR.mie = {}; } if (od) for (let i = 0; i < 6; i++) v.zl[i] = +zlote(i);
    $('stolik').hidden = false; dzw('karta'); rozmiar_(); teksty(); T = 0; bylo = 0; v.nr = (otworz.nr = (otworz.nr || 0) + 1); requestAnimationFrame(t => klatka(t, v.nr));
  }
  function zejdz() { // różdżki błyskają, świeca gaśnie, a mag idzie dalej
    zgraj(); K.n++; for (const j of kostki()) delete da(j).nowa; const b = v.byl.split(','); v = null; $('stolik').hidden = true; tryb = 'gra'; dzw('stuk', 1.2); odkryj(); swieza = null;
    rozdzki().forEach((q, i) => { if (q && b[i] !== q) iskry(i); }); S.duszki = []; S.mag.co = {}; S.kom = {}; S.trwa = []; S.wabik = null; for (const w of S.wrogowie) w.mor = 0;
    postawKukle(); if (!PDR.okno && !PDR.ulO.includes(idOgniska())) { PDR.ulO.push(idOgniska()); if (S.ogn && S.ogn.gas === null) { S.ogn.gas = S.t + .5; const st = S; setTimeout(() => { if (S === st) dzw('gasnie'); }, 500); } } zapisz();
  }

  /* ---------- fazy ---------- */
  const mj = j => j > 2 ? SR : PZ[j + 3]; // miejsce kości w kręgu
  function ps(j) { // środek rozłożonej siatki kości na suknie
    const l = kostki(), n = l.indexOf(j); if (l.length < 2) return [220, 196]; if (l.length < 3) return [n ? 311 : 129, 196]; if (l.length < 4) return [[129, 116], [311, 116], [220, 262]][n]; return [[129, 116], [311, 116], [129, 262], [311, 262]][n];
  }
  const kratka = (j, i) => { const [x, y] = ps(j); return [x + (i % 3 - 1) * 54, y + (floor(i / 3) - .5) * 54]; };
  const pom = j => v.sloje.some(s => s.uz && s.uz.j === j) || !!da(j).nowa; // ta kość musi być rzucona
  const poz_ = (s, d, f) => v.za.push({ t: -d, d: s, f, raz: 0 }); // drobne odliczanie na wspólnym zegarze
  function doRzutow() {
    v.faza = 'rzuty'; v.wyb = null; const l = kostki().filter(pom); for (const j of kostki()) { const o = v.ko[j], [x, y] = ps(j); o.stan = 'sklada'; o.t = 0; o.x = x; o.y = y; o.po = l.includes(j) ? 'kubek' : 'miejsce'; } dzw('karta'); v.kub = { stan: 'pusty', t: 0, w: [] }; teksty();
  }
  function rzuc(j) { // dotknięta kość wskakuje do kubka; dopóki kubek się trzęsie, można dorzucić następne
    if (v.faza !== 'rzuty' || !lezy(j) || !v.rzuty || v.kub.stan === 'rzuca') return; v.rzuty--; doKubka(j, 0); zgraj(); teksty();
  }
  function doKubka(j, op) { const o = v.ko[j]; Object.assign(o, { stan: 'skok', t: -op, x0: o.x, y0: o.y, os: los(0, 7) }); v.kub.w.push(j); v.kub.stan = 'zbiera'; v.kub.t = 0; v.kub.ost = 1e9; if (j > 2) v.gas = 1; }
  function wysyp() { // wynik losuje się tutaj, a kość dotacza się do wylosowanej ścianki
    v.kub.stan = 'rzuca'; v.kub.t = 0; dzw('stuk', 1.4); v.kub.w.sort((a, b) => a - b).forEach((j, n) => { da(j).g = floor(random() * 6); delete da(j).nowa; const o = v.ko[j]; o.stan = 'rzut'; o.t = -.06 - n * .09; o.r = plan(mj(j), j); }); v.kub.w = [];
  }
  function plan(cel, j) {
    const C = [KUB[0] + los(-6, 6), KUB[1] - 62], a0 = atan2(cel[1] - C[1], cel[0] - C[0]), a = a0 + los(-.4, .4), d = [cos(a), sin(a)], G = [cel[0] - d[0] * 2 * BOK, cel[1] - d[1] * 2 * BOK], q = los(.52, .64), B = [C[0] + (G[0] - C[0]) * q + los(-14, 14), C[1] + (G[1] - C[1]) * q];
    return { C, B, G, d, psi: a - Math.round(a / (PI / 2)) * PI / 2, sig: los(-2.4, 2.4), tau: los(.7, 1.2) * (random() < .5 ? -1 : 1), h: los(84, 120), w: los(5.4, 7.6), lean: random() < .4 ? los(.42, .7) : 0, t1: los(.36, .44), t2: .27, t3: .17, t4: los(.3, .42), sp: j > 2 ? 1.5 : 1 };
  }
  function padlo(j) { // kość leży: błysk w kolorze żywiołu, a stalowa rozsyła żar na wylosowane miejsca
    const o = v.ko[j], [x, y] = mj(j); Object.assign(o, { stan: 'lezy', x, y, t: 0 }); zgraj(); if (j < 3) { const r = da(j).f[da(j).g]; blysk_(x, y, W[r].kol, 1); dzw(r === 'natura' ? 'pnacza' : r); } else zar();
    if (!wRuchu()) { const n = v.mam || 0; v.mam = mam(); if (v.mam > n) dzw('dar'); } teksty();
  }
  function zar() { const l = lampki(K.z.g); blysk_(SR[0], SR[1], '#ffc24a', 1); dzw('kuje'); l.forEach((i, n) => v.loty.push({ x0: SR[0], y0: SR[1], x: PZ[i][0], y: PZ[i][1], t: -.12 - n * .13, d: .36, kol: '#ffb63a', r: 9, luk: n % 2 ? 40 : -40, f: () => { v.zl[i] = 1; blysk_(PZ[i][0], PZ[i][1], '#ffd36a', 1.25); dzw('kuje'); } })); }
  function doRozdzek() { v.faza = 'uklad'; v.sel = PDR.guz && !v.bylP && nowe_g && nowe_g[0] === 'p' ? nowe_g : 'r0'; nowe_g = null; dzw('karta'); teksty(); }
  function maluj(n, j, i) { // farba leci na ściankę; druga farba na tej samej ściance zdejmuje poprzednią
    const s = v.sloje[n]; if (!s || s.uz || (s.r === 'zar') !== (j > 2)) return dzw('stuk', .6); const d = da(j); if (j > 2 ? d.n[i] > 5 : d.f[i] === s.r) return dzw('stuk', .6); const st = v.sloje.find(q => q.uz && q.uz.j === j && q.uz.i === i); if (st) zmyj(st);
    s.uz = { j, i, byl: j > 2 ? 0 : d.f[i], leci: 1 }; v.wyb = null; const [x, y] = kratka(j, i), [sx, sy] = slojXY(n), kol = s.r === 'zar' ? '#ffb02e' : W[s.r].kol; dzw('kulka');
    v.loty.push({ x0: sx, y0: sy - 34, x, y, t: 0, d: .34, kol, r: 13, luk: (x < sx ? -1 : 1) * 46, plama: 1, f: () => { if (!s.uz) return; s.uz.leci = 0; if (j > 2) d.n[i]++; else d.f[i] = s.r; plusk(x, y, kol); dzw(j > 2 ? 'ogien' : 'galareta'); v.pop = { j, i, t: 0 }; teksty(); } }); teksty();
  }
  function zmyj(s) { const { j, i, byl, leci } = s.uz, d = da(j); if (!leci) { if (j > 2) d.n[i]--; else d.f[i] = byl; } s.uz = null; dzw('kulka'); }
  const slojXY = n => { const l = v.sloje.length, w = min(104, 416 / l); return [220 + (n - (l - 1) / 2) * w, 556]; };

  /* ---------- układanie ---------- */
  function wsadz(r, g) { // każdy żywioł tylko raz w różdżkach, więc zajęty zamienia się miejscami
    if (g[0] === 'p') { PDR.p[+g[1]] = r; } else { const i = +g[1], w = PDR.r.indexOf(r); if (w === i) return; if (w >= 0) PDR.r[w] = PDR.r[i]; PDR.r[i] = r; }
    const [x, y] = gdzie(g); blysk_(x, y - 8, W[r].kol, 1); dzw(r === 'natura' ? 'pnacza' : r); poKlocku();
  }
  function zamien(a, b) { [K.d[a], K.d[b]] = [K.d[b], K.d[a]]; for (const [q, z] of [[a, b], [b, a]]) { const o = v.ko[q]; o.stan = 'sunie'; o.t = 0; [o.x0, o.y0] = v.cg && v.cg.a === 'k' && v.cg.i === z ? [v.cg.px, v.cg.py] : mj(z); } dzw('kulka'); }
  function poKlocku() { zgraj(); const n = v.mam || 0; v.mam = mam(); if (v.mam > n) dzw('dar'); odkryj(); teksty(); }
  const gdzie = g => g[0] === 'p' ? PP[+g[1]] : PZ[+g[1]];

  /* ---------- napisy: to jedyna część w zwykłych elementach strony, żeby działało tłumaczenie ---------- */
  const combo_ = n => n === 1 ? '1 combo' : n + ' comba', rz_ = n => n === 1 ? 'Został 1 rzut' : `Zostały ${n} rzuty`;
  function teksty() {
    if (!v) return; const f = v.faza, h = $('sk_hi'), g = $('sk_dalej'), kr = $('sk_karty'), ruch = wRuchu(); let a = '', b = ''; h.className = f; kr.hidden = f === 'farby';
    if (f === 'farby') { const m = v.sloje.filter(s => s.uz).length, now = kostki().filter(j => da(j).nowa); a = 'Farby'; const s = v.wyb !== null && v.sloje[v.wyb]; b = s ? s.r === 'zar' ? 'Wybierz ściankę, na której zapali się nowa lampka' : 'Wybierz ściankę do zamalowania' : m ? 'Pomalowana kość wraca do kubka' : now.length ? now.includes(3) && K.n ? 'Nowa kość: jej lampki robią miejsca legendarnymi' : 'Nowa kość na stole' : 'Użyj, ile chcesz, na dowolnych kościach'; g.textContent = kostki().some(pom) ? 'Rzucaj' : 'Nie maluję'; g.disabled = v.sloje.some(s => s.uz && s.uz.leci); }
    if (f === 'rzuty') { const n = !ruch && ile() > 1 ? najlepiej() : -1; a = ruch ? 'Kości się toczą' : v.rzuty ? 'Dotknij kości, żeby nią rzucić' : 'Koniec rzutów'; b = n < 0 ? '' : n ? `Da się z nich ułożyć ${combo_(n)}` : 'Combo z nich nie wyjdzie'; g.textContent = 'Układam'; g.disabled = ruch; $('sk_ile').textContent = v.rzuty ? rz_(v.rzuty) : ''; }
    if (f === 'uklad') { const n = ile() > 1 ? najlepiej() : 0, m = mam(); a = v.sel[0] === 'p' ? (v.sel === 'p0' ? 'Atak: ' : 'Ratunek: ') + OPISP[PDR.p[+v.sel[1]]][+v.sel[1]] : n > m ? `Szop widzi ${combo_(n)}, masz ${m}` : n ? 'Lepiej się nie da' : 'Włóż żywioły do różdżek'; b = ''; g.textContent = 'W drogę'; g.disabled = false; }
    $('sk_ile').hidden = f !== 'rzuty' || !v.rzuty; const H = `<b>${a}</b>${b ? `<span>${b}</span>` : ''}`; if (h.st !== H) h.innerHTML = h.st = H;
    const Q = [1, 0, 2].map(i => { if (!otw(i)) return '<div class="pus"></div>'; const r = PDR.r[i], R = reR(i), Z = !R && zajetaR(i), zl = zlote(i), ob = [...new Set(sasiedzi(i).filter(n => n < ile() && PDR.m[n]))]; return `<button data-r="${i}" class="${R ? 'c' : ''}${zl ? ' zl' : ''}${f === 'uklad' && v.sel === 'r' + i ? ' jest' : ''}">${R ? im('re_' + R.id) : r ? `<i style="--n:${RR.indexOf(r)}"></i>` : ''}<b>${R ? R.nazwa : r ? W[r].nazwa : 'Pusta'}</b>${R ? `<span>${zl ? '<em>ogromne i mocniejsze</em>' : R.opis}</span>` : Z ? '<span>to combo ma inna różdżka</span>' : (zl && r ? `<em>${LEG[r]}</em>` : '') + (ob.length ? `<span>${[...new Set(ob.map(n => PDR.m[n]))].map(q => { const zz = ob.some(n => PDR.m[n] === q && zlote(3 + n)); return zz ? `<em>${SKROT[q]}</em>` : SKROT[q]; }).join(', ')}</span>` : zl || !r ? '' : `<span>${W[r].opis}</span>`)}</button>`; }).join(''); if (kr.st !== Q) kr.innerHTML = kr.st = Q; if (!kr.hidden) for (const b of kr.children) if (b.scrollHeight > b.clientHeight) b.classList.add('mal'); // długi opis dostaje mniejszy obrazek
  }

  /* ---------- rysowanie ---------- */
  function rozmiar_() { const e = $('sk_sc'), w = $('stolik').clientWidth, h = $('stolik').clientHeight, s = min(w / 440, h / 764, 1.25); e.style.transform = `translate(${(w - 440 * s) / 2}px,${w < 520 ? 0 : max(0, (h - 764 * s) / 2)}px) scale(${s})`; c = $('sk_c'); const dp = min(3, (devicePixelRatio || 1) * s); c.width = 440 * dp; c.height = 764 * dp; k = c.getContext('2d'); k.dp = dp; }
  const wsp = t => t * t * (3 - 2 * t), o1 = t => max(0, min(1, t));
  const obr = (n, x, y, w, h = 0) => { const i = laz(n); if (i) { h ||= w * i.height / i.width; k.drawImage(i, x - w / 2, y - h / 2, w, h); } };
  const pasek = (n, i, ileK, x, y, w) => { const q = laz(n); if (q) { const s = q.height; k.drawImage(q, i * s, 0, s, s, x - w / 2, y - w / 2, w, w); } };
  function lampka(g, i, moc) { // okrągła to różdżka, kwadratowa to kość, tak jak na stole
    const [x, y] = LP[i], r = i < 3 ? 23 : 16, ks = q => { g.beginPath(); if (i < 3) g.arc(x, y, q, 0, 7); else if (g.roundRect) g.roundRect(x - q, y - q, 2 * q, 2 * q, 6); else g.rect(x - q, y - q, 2 * q, 2 * q); };
    ks(r); g.fillStyle = '#0f151c'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#8f7a48'; g.stroke(); if (!moc) return; g.globalAlpha = moc; const p = g.createRadialGradient(x, y, r * .5, x, y, r * 1.75); p.addColorStop(0, '#ffb83acc'); p.addColorStop(1, '#ff9a1a00'); g.fillStyle = p; g.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
    ks(r); const q = g.createRadialGradient(x - r * .25, y - r * .3, 1, x, y, r); q.addColorStop(0, '#fff3b8'); q.addColorStop(.5, '#ffcf4d'); q.addColorStop(1, '#f08a18'); g.fillStyle = q; g.fill(); g.lineWidth = 4; g.strokeStyle = '#4e2706'; g.stroke(); g.globalAlpha = 1;
  }
  function plyta(i, n) { const id = i + '_' + n; if (plyty[id]) return plyty[id]; const p = laz('sk_plyta'); if (!p) return null; const e = document.createElement('canvas'); e.width = e.height = 200; const g = e.getContext('2d'); g.drawImage(p, 0, 0); const l = ORD[i].slice(0, n); for (let q = 0; q < 6; q++) if (!l.includes(q)) lampka(g, q, 0); for (const q of l) lampka(g, q, 1); return plyty[id] = e; }
  const sciana = (j, i) => j > 2 ? [plyta(i, K.z.n[i]), 0] : [laz('sk_kosci'), RR.indexOf(da(j).f[i]) * 200];
  function plasko(j, i, x, y, w) { const [q, sx] = sciana(j, i); if (q) k.drawImage(q, sx, 0, 200, 200, x - w / 2, y - w / 2, w, w); }

  const SCI = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]]]; // prawo, dół i przód każdej ścianki
  const razy = (A, B) => [0, 1, 2].map(i => [0, 1, 2].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j])), Rz = a => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]];
  const przewrot = (d, a) => { const D = [d[0], d[1], 0], Z = [0, 0, 1], C = cos(a) - 1, s = sin(a); return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + D[i] * D[j] * C + D[i] * Z[j] * s - Z[i] * D[j] * s + Z[i] * Z[j] * C)); }; // toczenie w stronę d
  const NACH = .3, CA = Math.cos(NACH), SA = Math.sin(NACH);
  function rysKosc(j, R, x, y, H, s, al = 1) { // prawdziwy sześcian: widoczne ścianki leżą na swoich bokach, a wierzch jest najjaśniejszy
    const h = s / 2, z = 1 + H / 620, X = x, Y = y - H * .5, rz = p => [X + p[0] * z, Y + (p[1] * CA - p[2] * SA) * z], obr3 = q => [R[0][0] * q[0] + R[0][1] * q[1] + R[0][2] * q[2], R[1][0] * q[0] + R[1][1] * q[1] + R[1][2] * q[2], R[2][0] * q[0] + R[2][1] * q[1] + R[2][2] * q[2]];
    const l = SCI.map(([a, b, n], i) => { const N = obr3(n); return { i, N, U: obr3(a), V: obr3(b), w: N[1] * SA + N[2] * CA }; }).filter(q => q.w > .015).sort((a, b) => a.w - b.w); k.save(); k.globalAlpha *= al; k.lineJoin = 'round'; k.lineWidth = s * .075;
    for (const q of l) { const p = (a, b) => rz([0, 1, 2].map(n => (q.N[n] + q.U[n] * a + q.V[n] * b) * h * .955)); const w = [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]; k.beginPath(); w.forEach((e, n) => n ? k.lineTo(...e) : k.moveTo(...e)); k.closePath(); k.fillStyle = k.strokeStyle = j > 2 ? '#6b4f1c' : '#6f5c43'; k.fill(); k.stroke(); }
    for (const q of l) { const [im_, sx] = sciana(j, q.i); if (!im_) continue; const O = rz([0, 1, 2].map(n => (q.N[n] - q.U[n] - q.V[n]) * h)), m = s / 190 * z, a = q.U[0] * m, b = (q.U[1] * CA - q.U[2] * SA) * m, e = q.V[0] * m, f = (q.V[1] * CA - q.V[2] * SA) * m; k.save(); k.transform(a, b, e, f, O[0] - 5 * (a + e), O[1] - 5 * (b + f)); k.drawImage(im_, sx, 0, 200, 200, 0, 0, 200, 200);
      const sw = -.42 * q.N[0] - .5 * q.N[1] + .76 * q.N[2], ci = max(0, min(.5, (.72 - sw) * .5)); if (ci > .02) { k.fillStyle = `rgba(14,6,16,${ci})`; k.beginPath(); k.roundRect ? k.roundRect(5, 5, 190, 190, 22) : k.rect(5, 5, 190, 190); k.fill(); } k.restore(); }
    k.restore();
  }
  function cienKosci(x, y, H, s, al = 1) { cienK ||= (() => { const e = document.createElement('canvas'); e.width = e.height = 96; const g = e.getContext('2d'), q = g.createRadialGradient(48, 48, 18, 48, 48, 48); q.addColorStop(0, '#02060af0'); q.addColorStop(.55, '#02060aa0'); q.addColorStop(1, '#02060a00'); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return e; })(); const w = s * (1.5 + H / 160); k.save(); k.globalAlpha *= al * max(.18, .85 - H / 190); k.drawImage(cienK, x - w / 2 + 5 + H * .16, y - w * .42 + 10 + H * .12, w, w * .92); k.restore(); }
  const Rf = g => SCI[g], wys = R => (abs(R[2][0]) + abs(R[2][1]) + abs(R[2][2])) * BOK / 2;
  const droga_ = p => { const n = floor(p / (PI / 2) + 1e-6), q = p - n * PI / 2; return BOK * (n + .5) - BOK / Math.SQRT2 * cos(PI / 4 + q); }, zwol = (u, a) => u + a * sin(2 * PI * u) / (2 * PI);
  function lot(o, j) { // gdzie jest i jak leży tocząca się kość: dwa odbicia, dwa przewroty przez krawędź, czasem jeszcze się zawaha
    const r = o.r, sp = r.sp, t = o.t, a1 = r.t1, a2 = a1 + r.t2, a3 = a2 + r.t3 * sp, a4 = a3 + r.t4 * sp, a5 = a4 + (r.lean ? .46 : 0), a6 = a5 + .17, E = Rf(da(j).g); let x, y, b = 0, f = 0, psi = r.psi, zw = 0, kon = 0;
    if (t < a1) { const u = t / a1; x = r.C[0] + (r.B[0] - r.C[0]) * u; y = r.C[1] + (r.B[1] - r.C[1]) * u; b = (1 - u) * 40 + 4 * r.h * u * (1 - u); f = PI + 1.9 + r.w * (1 - u); zw = 1 - .55 * u; }
    else if (t < a2) { const u = (t - a1) / r.t2; x = r.B[0] + (r.G[0] - r.B[0]) * u; y = r.B[1] + (r.G[1] - r.B[1]) * u; b = 4 * 26 * u * (1 - u); f = PI + 1.9 * (1 - u); zw = .45 * (1 - u); }
    else { if (t < a3) f = PI - zwol((t - a2) / (a3 - a2), .3) * PI / 2; else if (t < a4) f = PI / 2 - zwol((t - a3) / (a4 - a3), .86) * PI / 2; else if (t < a5) f = -r.lean * sin(PI * (t - a4) / (a5 - a4)); else { const u = o1((t - a5) / .17); psi *= 1 - wsp(u); b = 9 * sin(PI * u); if (t >= a6) kon = 1; } const A = droga_(PI - f); x = r.G[0] + r.d[0] * A; y = r.G[1] + r.d[1] * A; }
    let R = razy(Rz(psi), E); R = razy(przewrot(r.d, -f), R); if (zw) R = razy(Rz(r.sig * zw * zw), razy(przewrot([-r.d[1], r.d[0]], r.tau * zw * sin(t * 13)), R));
    const e = o.st || 0, st = t < a1 ? 0 : t < a2 ? 1 : t < a3 ? 2 : t < a4 ? 3 : t < a5 ? 4 : t < a6 ? 5 : 6; if (st > e) { o.st = st; dzw('stuk', (j > 2 ? 1.5 : 1) * [1, 1.15, .9, .8, .75, .7, 1][st]); if (st < 3) pyl(x, y, st < 2 ? 7 : 4); if (st === 1) v.trzes = 5; } return { x, y, H: wys(R) - BOK / 2 + b, R, kon };
  }

  function pyl(x, y, n) { for (let i = 0; i < n; i++) { const a = random() * 7, q = los(20, 80); v.iskry.push({ x: x + cos(a) * 16, y: y + 18 + sin(a) * 10, vx: cos(a) * q, vy: sin(a) * q * .6, t: 0, d: los(.25, .5), r: los(3, 7), kol: '#7fb0a8', pyl: 1 }); } }
  function plusk(x, y, kol) { for (let i = 0; i < 16; i++) { const a = random() * 7, q = los(40, 190); v.iskry.push({ x, y, vx: cos(a) * q, vy: sin(a) * q - 50, g: 380, t: 0, d: los(.25, .55), r: los(2, 5.5), kol }); } v.kregi.push({ x, y, t: 0, d: .3, kol, R: 40 }); }
  function blysk_(x, y, kol, s) { v.kregi.push({ x, y, t: 0, d: .42, kol, R: 62 * s, bl: 1 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + random() * .4, q = los(70, 210) * s; v.iskry.push({ x: x + cos(a) * 24, y: y + sin(a) * 24, vx: cos(a) * q, vy: sin(a) * q, t: 0, d: los(.25, .5), r: los(1.8, 3.6), kol: i % 3 ? kol : '#fff3cf' }); } }

  function kubekRys(front) { // stojący kubek; front = sama przednia ścianka, żeby kość wpadała do środka
    const a = v.a.kubek; if (a < .02) return; const q = v.kub, [x, y] = KUB, dy = (1 - wsp(a)) * 220, rz = q.stan === 'rzuca'; if (rz && front) return; k.save(); k.globalAlpha = min(1, a * 2);
    if (rz) { const u = o1(q.t / .1), w = o1((q.t - .42) / .22), kat = -.76 * (1 - w) * u, i = laz(w > .5 ? 'sk_kubek' : 'sk_kubek_p'); k.translate(x, y + dy - 14 * u * (1 - w)); if (i) { if (w > .5) k.drawImage(i, -43, -56, 86, 86 * i.height / i.width); else { k.rotate(kat); k.drawImage(i, -61, -62, 122, 122 * i.height / i.width); } } k.restore(); return; }
    const sh = q.stan === 'zbiera' && q.t > q.ost, w = sh ? sin(q.t * 46) : 0; k.translate(x + w * 5, y + dy + (sh ? -10 - 5 * abs(cos(q.t * 46)) : 0)); k.rotate(w * .13); let i = laz('sk_kubek'); if (i && front) { if (!przod) { przod = document.createElement('canvas'); przod.width = i.width; przod.height = i.height; const g = przod.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 0, i.width, 62); g.beginPath(); g.ellipse(153, 62, 121, 62, 0, 0, 7); g.fill(); } i = przod; } if (i) k.drawImage(i, -43, -56, 86, 86 * i.height / i.width); k.restore();
  }
  function gniazdo(i) {
    const [x, y] = PZ[i], r = i < 3, D = r ? 112 : 92, n = r ? 'gn_d' : 'gn_m'; if (!otw(i)) { k.save(); k.globalAlpha *= .55; obr(r ? 'wieko' : 'wieko_m', x, y, D); k.restore(); return; }
    const R = r && !(wRuchu() && v.faza === 'rzuty') && reR(i), cel = v.cg && v.cg.leci && (r ? v.cg.a !== 'k' : v.cg.a === 'k' && v.cg.i !== i - 3), sel = v.faza === 'uklad' && (r ? v.sel === 'r' + i : v.kSel === i - 3);
    if (R) { const p = D * (.78 + .02 * sin(T * 3 + i)), q = k.createRadialGradient(x, y, D * .4, x, y, p); q.addColorStop(0, '#ffd15a'); q.addColorStop(.6, '#ffb03a88'); q.addColorStop(1, '#ffa02a00'); k.fillStyle = q; k.fillRect(x - p, y - p, 2 * p, 2 * p); }
    obr(n + 1, x, y, D); if (v.zl[i] > .02) { k.save(); k.globalAlpha *= v.zl[i]; obr(n + 3, x, y, D); k.restore(); }
    if (cel || sel) { k.beginPath(); k.arc(x, y, D / 2 + 1, 0, 7); k.lineWidth = cel && v.cg.nad === (r ? 'r' + i : 'k' + (i - 3)) ? 6 : 3; k.strokeStyle = cel ? '#ffd36a' : '#fff6df'; k.stroke(); }
    if (r && PDR.r[i]) { k.save(); if (v.cg && v.cg.leci && v.cg.a === 'r' && v.cg.i === i) k.globalAlpha *= .25; obr('gl_' + PDR.r[i], x + (PDR.r[i] === 'smierc' ? -3 : 0), y - 6, 72); k.restore(); }
  }
  function rysuj_(dt) {
    const a = v.a, f = v.faza; k.setTransform(k.dp, 0, 0, k.dp, 0, 0); k.clearRect(0, 0, 440, 764); if (v.trzes > .1) { k.translate(los(-1, 1) * v.trzes * .5, los(-1, 1) * v.trzes * .5); v.trzes *= exp(-12 * dt); }
    if (a.krag > .01) { k.save(); k.globalAlpha = a.krag; for (let i = 5; i >= 0; i--) gniazdo(i); if (K.z) { const g = k.createRadialGradient(SR[0], SR[1], 20, SR[0], SR[1], 52); g.addColorStop(0, '#02080a99'); g.addColorStop(1, '#02080a00'); k.fillStyle = g; k.fillRect(160, 144, 120, 120); }
      for (let n = 0; n < PDR.guz; n++) { const [x, y] = PP[n]; obr('guz' + n, x, y, 58); if (PDR.p[n]) obr('ru_' + PDR.p[n], x, y, 34); if (f === 'uklad' && v.sel === 'p' + n || v.cg && v.cg.leci && v.cg.a === 'e') { k.beginPath(); k.arc(x, y, 30, 0, 7); k.lineWidth = 3; k.strokeStyle = v.cg && v.cg.leci ? '#ffd36a' : '#fff6df'; k.stroke(); } } k.restore(); }
    // farby: rozłożone kości na suknie i słoiki na desce
    const s = wsp(o1(a.siatki)), wy = v.wyb !== null && v.sloje[v.wyb]; if (f === 'farby') { for (const j of kostki()) { const d = da(j), [x, y] = ps(j), moze = wy && (wy.r === 'zar') === (j > 2), p = pom(j); k.save(); k.globalAlpha = wy && !moze ? .42 : 1;
        if (s > .5) { k.save(); k.globalAlpha *= (s - .5) * 2; k.fillStyle = '#021a1d88'; k.beginPath(); k.roundRect ? k.roundRect(x - 85, y - 58, 170, 116, 14) : k.rect(x - 85, y - 58, 170, 116); k.fill(); if (p) { k.lineWidth = 2.5; k.strokeStyle = '#e8a24a'; k.stroke(); } k.restore(); }
        for (let i = 0; i < 6; i++) { const [cx, cy] = kratka(j, i), po = v.pop && v.pop.j === j && v.pop.i === i ? 1 + .32 * sin(PI * o1(v.pop.t / .26)) : 1, m = v.sloje.some(q => q.uz && q.uz.j === j && q.uz.i === i && !q.uz.leci), X = x + (cx - x) * s, Y = y + (cy - y) * s; plasko(j, i, X, Y, 50 * po * (.6 + .4 * s));
          if (j > 2 && moze && d.n[i] < 6) { k.save(); k.translate(X - 25, Y - 25); k.scale(.25, .25); k.globalAlpha = .35 + .65 * abs(sin(T * 4)); lampka(k, ORD[i][d.n[i]], .35 + .65 * abs(sin(T * 4))); k.restore(); }
          if (m || i === d.g && !d.nowa && s > .9) { k.beginPath(); k.roundRect ? k.roundRect(X - 26, Y - 26, 52, 52, 9) : k.rect(X - 26, Y - 26, 52, 52); k.lineWidth = m ? 3.5 : 2.5; k.strokeStyle = m ? '#ffd36a' : '#ffffff'; k.stroke(); } }
        if (p && s > .9) obr('sk_kubek', x + 80, y - 56, 27); k.restore(); }
      v.sloje.forEach((q, n) => { const [x, y] = slojXY(n), w = q.uz ? 0 : 1, sel = v.wyb === n, Y = y + (1 - s) * 60 - (sel ? 9 : 0); k.save(); k.globalAlpha = s * (w ? 1 : .32); if (sel) { const g = k.createRadialGradient(x, Y, 20, x, Y, 70); g.addColorStop(0, '#ffd66aaa'); g.addColorStop(1, '#ffc04a00'); k.fillStyle = g; k.fillRect(x - 70, Y - 70, 140, 140); } if (v.cg && v.cg.leci && v.cg.a === 's' && v.cg.i === n) k.globalAlpha *= .4;
        if (q.r === 'zar') obr('sk_zar', x, Y + 1, 86); else { pasek('sk_farby', RR.indexOf(q.r), 10, x, Y, 94); k.drawImage(laz('sk_kosci') || cienK || c, RR.indexOf(q.r) * 200, 0, 200, 200, x - 20, Y + 2, 40, 40); } k.restore(); }); }
    if (a.taca > .01) { TACA.forEach((r, n) => { const [x, y] = taca(n), ma_ = PDR.runy.includes(r), dy = (1 - wsp(a.taca)) * 60, w = PDR.r.indexOf(r); k.save(); k.globalAlpha = a.taca; const g = k.createRadialGradient(x, y + dy - 6, 6, x, y + dy, 37); g.addColorStop(0, '#120606'); g.addColorStop(1, '#2c120c'); k.fillStyle = g; k.beginPath(); k.arc(x, y + dy, 37, 0, 7); k.fill(); k.lineWidth = 1.5; k.strokeStyle = '#7a3f2a'; k.stroke();
        if (ma_) { const cb = w < 0 && v.sel[0] === 'r' && ile() > 1 && !reR(+v.sel[1]) && przepis(r, sasiedzi(+v.sel[1]).map(q => PDR.m[q])); if (cb) { k.beginPath(); k.arc(x, y + dy, 37, 0, 7); k.lineWidth = 4 + sin(T * 4); k.strokeStyle = '#ffcf5a'; k.stroke(); } if (w >= 0 && w < PDR.roz || v.cg && v.cg.leci && v.cg.a === 'e' && v.cg.i === r) k.globalAlpha *= .3; pasek('sk_bryly', RR.indexOf(r), 10, x, y + dy, 60); } k.restore(); }); }
    kubekRys(0); if (f === 'rzuty' && a.kubek > .5) { k.save(); k.globalAlpha = (a.kubek - .5) * 2; k.restore(); }
    // kości: najpierw leżące, na wierzchu lecące
    const l = kostki().filter(j => v.ko[j].stan !== 'siatka' && v.ko[j].stan !== 'kubek').map(j => { const o = v.ko[j], P = { j, x: o.x, y: o.y, H: 0, R: Rf(da(j).g), s: BOK, al: 1, g: 0 };
      if (o.stan === 'sklada') { const u = wsp(o1(o.t / .22)); P.siatka = 1 - u; } if (o.stan === 'sunie') { const u = wsp(o1(o.t / .3)), [x, y] = mj(j); P.x = o.x0 + (x - o.x0) * u; P.y = o.y0 + (y - o.y0) * u; P.H = 26 * sin(PI * u); }
      if (o.stan === 'skok') { const u = o1(o.t / .36); P.x = o.x0 + (KUB[0] - o.x0) * u; P.y = o.y0 + (KUB[1] - 22 - o.y0) * wsp(u) + 34 * max(0, u - .8) * 5; P.H = 190 * sin(PI * min(1, u * 1.02)); P.R = razy(przewrot([cos(o.os), sin(o.os)], u * 6), P.R); P.s = BOK * (1 - .32 * u); P.g = 2; P.sk = u; }
      if (o.stan === 'rzut' && o.t >= 0) { const q = lot(o, j); Object.assign(P, q); P.g = 1; P.s = BOK * min(1, .7 + o.t * 1.6); if (q.kon) P.kon = 1; } else if (o.stan === 'rzut') P.al = 0; if (v.cg && v.cg.leci && v.cg.a === 'k' && v.cg.i === j) { P.x = v.cg.px; P.y = v.cg.py; P.H = 22; P.g = 3; } return P; }).sort((p, q) => p.g - q.g || p.y - q.y);
    for (const P of l) if (P.al && !P.siatka) cienKosci(P.x, P.y, P.H, P.s, P.sk ? 1 - P.sk : 1); for (const P of l) { if (!P.al) continue; if (P.siatka) { for (let i = 0; i < 6; i++) if (i !== da(P.j).g) { const [cx, cy] = kratka(P.j, i); plasko(P.j, i, P.x + (cx - P.x) * P.siatka, P.y + (cy - P.y) * P.siatka, 50); } const [cx, cy] = kratka(P.j, da(P.j).g); plasko(P.j, da(P.j).g, P.x + (cx - P.x) * P.siatka, P.y + (cy - P.y) * P.siatka, 50 + 12 * (1 - P.siatka)); continue; }
      if (f === 'rzuty' && v.rzuty && lezy(P.j) && v.kub.stan !== 'rzuca') { const q = k.createRadialGradient(P.x, P.y, 30, P.x, P.y, 54); q.addColorStop(0, '#fff2c8aa'); q.addColorStop(1, '#fff2c800'); k.save(); k.globalAlpha = .35 + .25 * sin(T * 3.4); k.fillStyle = q; k.fillRect(P.x - 54, P.y - 54, 108, 108); k.restore(); } rysKosc(P.j, P.R, P.x, P.y, P.H, P.s); if (P.sk > .72) kubekRys(1); }
    for (const P of l) if (P.kon) padlo(P.j);
    // błyski, krople i żar
    for (const q of v.kregi) { const u = q.t / q.d; k.save(); k.globalAlpha = 1 - u; if (q.bl) { const i = laz('blysk'), w = q.R * (1.3 + 1.2 * u); if (i) k.drawImage(i, q.x - w / 2, q.y - w / 2, w, w); } k.beginPath(); k.arc(q.x, q.y, q.R * (.5 + .6 * u), 0, 7); k.lineWidth = 7 * (1 - u) + 1; k.strokeStyle = q.kol; k.stroke(); k.restore(); }
    for (const q of v.loty) if (q.t >= 0) { const u = wsp(o1(q.t / q.d)), dx = q.x - q.x0, dy = q.y - q.y0, L = hypot(dx, dy) || 1, g = sin(PI * u) * q.luk, x = q.x0 + dx * u - dy / L * g, y = q.y0 + dy * u + dx / L * g - (q.plama ? 46 * sin(PI * u) : 0); k.fillStyle = q.kol; k.beginPath(); k.arc(x, y, q.r, 0, 7); k.fill(); k.fillStyle = '#fff4d088'; k.beginPath(); k.arc(x - q.r * .3, y - q.r * .35, q.r * .32, 0, 7); k.fill(); if (random() < .8) v.iskry.push({ x, y, vx: los(-20, 20), vy: los(-20, 20), g: q.plama ? 260 : 0, t: 0, d: .3, r: los(1.5, q.r * .4), kol: q.kol }); }
    for (const q of v.iskry) { const u = q.t / q.d; k.globalAlpha = q.pyl ? .4 * (1 - u) : 1 - u * u; k.fillStyle = q.kol; k.beginPath(); k.arc(q.x, q.y, q.r * (q.pyl ? 1 + u : 1 - .5 * u), 0, 7); k.fill(); } k.globalAlpha = 1;
    if (v.cg && v.cg.leci) { const g = v.cg; if (g.a === 'e' || g.a === 'r') { cienKosci(g.px, g.py + 40, 30, 50); pasek('sk_bryly', RR.indexOf(g.a === 'e' ? g.i : PDR.r[g.i]), 10, g.px, g.py, 84); } if (g.a === 's') { const q = v.sloje[g.i]; if (q.r === 'zar') obr('sk_zar', g.px, g.py, 80); else pasek('sk_farby', RR.indexOf(q.r), 10, g.px, g.py, 88); } }
  }
  const taca = n => [54 + n % 5 * 83, 565 + floor(n / 5) * 79];

  function klatka(t, nr) {
    if (!v || v.nr !== nr) return; requestAnimationFrame(q => klatka(q, nr)); const dt = min(.05, (t - bylo) / 1000 || 0); bylo = t; ruch(dt);
  }
  function ruch(dt) {
    T += dt; const f = v.faza, a = v.a, ku = (n, c) => { a[n] += (c - a[n]) * min(1, dt * 9); if (abs(a[n] - c) < .004) a[n] = c; };
    if (f === 'farby') a.siatki = min(1, a.siatki + dt / .4); ku('krag', f === 'farby' ? 0 : 1); ku('kubek', f === 'rzuty' ? 1 : 0); ku('taca', f === 'uklad' ? 1 : 0); if (v.pop && (v.pop.t += dt) > .3) v.pop = null;
    if (v.gas) { let j = 0; for (let i = 0; i < 6; i++) { v.zl[i] = max(0, v.zl[i] - dt * 5); j += v.zl[i]; } if (!j) v.gas = 0; }
    for (const j of kostki()) { const o = v.ko[j]; o.t += dt; if (o.stan === 'sklada' && o.t > .24) { if (o.po === 'kubek') doKubka(j, .1 * kostki().filter(pom).indexOf(j)); else { Object.assign(o, { stan: 'sunie', t: 0, x0: o.x, y0: o.y }); } } if (o.stan === 'sunie' && o.t > .3) { const [x, y] = mj(j); Object.assign(o, { stan: 'lezy', x, y }); dzw('stuk', .8); zgraj(); if (j > 2 && f === 'rzuty') zar(); if (f === 'uklad') { if (!wRuchu()) poKlocku(); } else teksty(); } if (o.stan === 'skok' && o.t > .36) { o.stan = 'kubek'; dzw('stuk', .9); v.kub.ost = v.kub.w.every(q => v.ko[q].stan === 'kubek') ? v.kub.t : 1e9; } }
    const q = v.kub; q.t += dt; if (q.stan === 'zbiera' && q.t > q.ost) { if (floor((q.t - q.ost) * 13) !== floor((q.t - q.ost - dt) * 13)) dzw('stuk', .7 + random() * .3); if (q.t - q.ost > (q.w.length > 1 ? .62 : .4)) wysyp(); } if (q.stan === 'rzuca' && q.t > .66) { q.stan = 'pusty'; }
    for (const [n, l] of [['iskry'], ['kregi'], ['loty']]) { for (const e of v[n]) { e.t += dt; if (e.vx !== undefined) { e.x += e.vx * dt; e.y += e.vy * dt; if (e.g) e.vy += e.g * dt; } } const kon = v[n].filter(e => e.t >= e.d); v[n] = v[n].filter(e => e.t < e.d); if (n === 'loty') for (const e of kon) e.f(); } rysuj_(dt);
  }

  /* ---------- dotyk ---------- */
  const pkt = e => { const r = c.getBoundingClientRect(), s = r.width / 440; return [(e.clientX - r.left) / s, (e.clientY - r.top) / s]; }, blisko = (x, y, [a, b], r) => hypot(a - x, b - y) < r;
  function co(x, y) { // co leży pod palcem
    if (v.faza === 'farby') { for (const j of kostki()) for (let i = 0; i < 6; i++) { const [a, b] = kratka(j, i); if (abs(a - x) < 27 && abs(b - y) < 27) return { a: 'f', j, i }; } for (let n = 0; n < v.sloje.length; n++) { const [a, b] = slojXY(n); if (abs(a - x) < 51 && abs(b - y) < 56) return { a: 's', i: n }; } return null; }
    for (const j of kostki()) if (lezy(j) && blisko(x, y, mj(j), 43)) return { a: 'k', i: j }; if (v.faza !== 'uklad') return null;
    for (let n = 0; n < PDR.guz; n++) if (blisko(x, y, PP[n], 34)) return { a: 'p', i: n }; for (let i = 0; i < PDR.roz; i++) if (blisko(x, y, PZ[i], 57)) return { a: 'r', i }; for (let n = 0; n < 10; n++) if (blisko(x, y, taca(n), 41) && PDR.runy.includes(TACA[n])) return { a: 'e', i: TACA[n] }; return null;
  }
  function cel(x, y, a) { if (a === 's') { const q = co(x, y); return q && q.a === 'f' ? q : null; } if (a === 'k') { for (let j = 0; j < ile(); j++) if (blisko(x, y, mj(j), 58)) return 'k' + j; return null; } for (let i = 0; i < PDR.roz; i++) if (blisko(x, y, PZ[i], 66)) return 'r' + i; if (a === 'e') for (let n = 0; n < PDR.guz; n++) if (blisko(x, y, PP[n], 40)) return 'p' + n; return null; }
  function stuknij(q) {
    if (q.a === 's') { const s = v.sloje[q.i]; if (s.uz) { if (!s.uz.leci) { zmyj(s); teksty(); } return; } v.wyb = v.wyb === q.i ? null : q.i; dzw('kulka'); return teksty(); }
    if (q.a === 'f') { if (v.wyb !== null) return maluj(v.wyb, q.j, q.i); const s = v.sloje.find(e => e.uz && !e.uz.leci && e.uz.j === q.j && e.uz.i === q.i); if (s) { zmyj(s); return teksty(); } const w = v.sloje.findIndex(e => !e.uz && (e.r === 'zar') === (q.j > 2)); if (w >= 0 && v.sloje.filter(e => !e.uz && (e.r === 'zar') === (q.j > 2)).length === 1) maluj(w, q.j, q.i); else dzw('stuk', .6); return; }
    if (q.a === 'k') { if (v.faza === 'rzuty') return rzuc(q.i); if (q.i > 2) return; if (v.kSel === undefined || v.kSel === null) v.kSel = q.i; else { const a = v.kSel; v.kSel = null; if (a !== q.i) return zamien(a, q.i); } dzw('kulka'); return; }
    if (q.a === 'r' || q.a === 'p') { v.sel = q.a + q.i; v.kSel = null; dzw('kulka'); return teksty(); } if (q.a === 'e') wsadz(q.i, v.sel);
  }
  function podepnij() {
    const e = $('sk_c'); e.addEventListener('pointerdown', z => { if (!v || v.cg || z.button) return; const [x, y] = pkt(z), q = co(x, y); if (!q) { if (v.wyb !== null) { v.wyb = null; teksty(); } return; } v.cg = { ...q, id: z.pointerId, x, y, px: x, py: y, leci: 0 }; try { e.setPointerCapture(z.pointerId); } catch (_) {} });
    e.addEventListener('pointermove', z => { const g = v && v.cg; if (!g || g.id !== z.pointerId) return; const [x, y] = pkt(z), moze = g.a === 's' ? !v.sloje[g.i].uz : v.faza === 'uklad' && (g.a === 'e' || g.a === 'r' && PDR.r[g.i] || g.a === 'k' && g.i < 3); if (!g.leci && moze && hypot(x - g.x, y - g.y) > 9) { g.leci = 1; if (g.a === 's') { v.wyb = g.i; teksty(); } dzw('kulka'); } g.px = x; g.py = y - 24; if (g.leci) { const n = cel(g.px, g.py, g.a); g.nad = n; } });
    const pusc = z => { const g = v && v.cg; if (!g || g.id !== z.pointerId) return; if (z.type === 'pointercancel') { v.cg = null; v.wyb = null; return teksty(); } if (!g.leci) { v.cg = null; return stuknij(g); } const n = cel(g.px, g.py, g.a) || cel(...pkt(z), g.a);
      if (g.a === 's') { v.cg = null; if (n) maluj(g.i, n.j, n.i); else { v.wyb = null; teksty(); } return; } if (g.a === 'k') { if (n && +n[1] !== g.i) zamien(g.i, +n[1]); else { const o = v.ko[g.i]; Object.assign(o, { stan: 'sunie', t: 0, x0: g.px, y0: g.py }); } v.cg = null; return; } v.cg = null; if (n) { v.sel = n; wsadz(g.a === 'e' ? g.i : PDR.r[g.i], n); } }; e.addEventListener('pointerup', pusc); e.addEventListener('pointercancel', pusc);
    $('sk_dalej').onclick = dalej_; $('sk_karty').onclick = z => { const b = z.target.closest('button'); if (b && v && v.faza === 'uklad') { v.sel = 'r' + b.dataset.r; dzw('kulka'); teksty(); } };
    $('sk_ksiega').onclick = () => { if (!v || wRuchu() && v.faza === 'rzuty') return; $('stolik').hidden = true; otworzOferte('ksiega', () => { tryb = 'stolik'; $('stolik').hidden = false; teksty(); }); }; addEventListener('resize', () => { if (v) rozmiar_(); });
  }
  function dalej_() { if (!v || $('sk_dalej').disabled) return; if (v.faza === 'farby') doRzutow(); else if (v.faza === 'rzuty') { if (!wRuchu()) doRozdzek(); } else zejdz(); }

  /* ---------- na planszy i w testach ---------- */
  function naPlanszy(o) { // stół spada na polanę tak jak ognisko; po odejściu świeca gaśnie, a kubek leży do góry dnem
    if (o.t < 0) return; const q = min(1, o.t / .34), z = (1 - q * q) * 330, i = laz(o.gas !== null && S.t > o.gas ? 'sk_stol1' : 'sk_stol0'); if (!i) return; const w = 112, h = w * i.height / i.width; g.globalAlpha = min(1, o.t / .12); g.drawImage(i, o.x - w / 2, o.y + 26 - z - h, w, h); g.globalAlpha = 1;
  }
  const czytaj_ = () => { try { const s = JSON.parse(store.get('fig_kosci') || 'null'); return s && s.kosci && !s.koniec && KRAINY[s.kr] && KRAINY[s.kr].m[s.nr] ? s : null; } catch (e) { return null; } };
  const podrozK = od => podroz(!od && czytaj_() || { ...nowaPdr(), test: 1, kosci: nowy() });
  function sam() { // od razu stół z połowy drogi: wszystkie żywioły i miejsca, stalowa kość z kilkoma lampkami
    const s = stanNa(3, 4); Object.assign(s, { okno: 1, runy: [...RUNY], r: tasuj([...RUNY]).slice(0, 3), m: [null, null, null], p: ['kamien', 'swiatlo'], roz: 3, ob: 3, guz: 2, mie: {}, czysta: 0, przeb: 0, prz: [], prp: {}, ile: 999, ksiega: [], kosci: nowy() });
    s.kosci.d = [0, 1, 2].map(() => ({ ...kosc(RUNY), nowa: 0 })); s.kosci.z = { n: tasuj([2, 2, 2, 1, 1, 1]), g: floor(random() * 6) }; s.kosci.n = 6;
    podroz(s).then(() => { const t = setInterval(() => { if (PDR !== s) return clearInterval(t); if (tryb === 'gra' && S.ogn && !S.pokaz && !S.stoj) { clearInterval(t); otworz(); } }, 200); });
  }
  return { otworz, dalej: dalej_, naPlanszy, nowy, podrozK, sam, podepnij, czytaj: czytaj_, get v() { return v; }, _: { stuknij, maluj, ruch, teksty } };
})();
