'use strict';
/* Areny z własnym wyglądem. Miejsce na mapie ma pole `wyg` (krainy.js, komisja.js, egzamin.js), a tu jest wszystko, co się wtedy zmienia:
   wielka rzecz nad górnym brzegiem areny (obrazek ar_NAZWA_0), sześć drobiazgów wokół niej (1-6), podłoga i to, co widać dookoła.
   Zasady walki, kształt areny, ściany i przejścia są takie same jak wszędzie. Bez wczytanych obrazków arena wygląda zwyczajnie. */
/* Nad arenami nie stoi już żadna wielka rzecz (autor, 2027-01-01: „usuń te grafiki z góry aren, gracze myślą, że mogą w nie wejść”): w jej miejscu rośnie to, co dookoła. 1 = wracają. */
const WIELKIE = 0;
const Areny = (() => {
  /* w: szerokość wielkiej rzeczy; d, n, k: co staje wśród drzew, skał i krzaków, numer: [szerokość, jak często]; sam: 1 = bez drzew tej krainy;
     brzeg, dal, krz: jak gęsto stoją rzeczy przy krawędzi, dalej od niej i w lukach; dno: obraz dookoła areny zamiast ziemi; podl: własne kafle areny; bez: nie ma gałęzi w rogach ekranu;
     mrok: o ile ciemniejsze są zwykłe kafle krainy; slepa: nie ma stąd wyjścia, więc nie ma i ścieżki */
  const WYG = {
    pien: { w: 560, mrok: '#a3adbd', d: { 1: [132, 2.4], 4: [112, 1.8], 5: [150, 2.4] }, n: { 2: [80, 4], 3: [94, 3], 6: [104, 3] } },
    burza: { w: 580, mrok: '#7f8aad', d: { 1: [168, 3], 2: [150, 2], 5: [92, 1.6] }, n: { 3: [104, 3], 4: [104, 2] }, k: { 6: [62, 1.6] } },
    oboz: { w: 560, d: { 6: [128, 4.5], 1: [92, 3], 5: [88, 2.6] }, n: { 2: [112, 3], 3: [92, 3], 4: [90, 3] }, podl: 'ar_bloto', krz: .8 },
    bagno: { w: 560, mrok: '#b4c2bd', d: { 3: [84, 1] } }, // woda dookoła i to, co w niej stoi: woda.js
    smok: { w: 580, mrok: '#a6bfd0' }, // dookoła jest zamarznięty las i lodowe skały (lod.js), więc drobnych rzeczy (ar_smok_1 do 6) już nie widać
    cmentarz: { w: 580, mrok: '#a7b0a6', d: { 3: [92, 1.2], 4: [140, 1], 2: [86, 1] }, n: { 1: [118, 1.2], 5: [118, .9], 6: [104, .7] } },
    gwiazdy: { w: 540, mrok: '#b3a59d' }, // dookoła jest niebo, więc drobnych rzeczy (ar_gwiazdy_1 do 6) już nie widać
    przepasc: { w: 580, mrok: '#bdb2b0', d: { 1: [92, 2], 5: [104, 2], 6: [132, 1.4], 3: [112, 1.2] }, n: { 4: [88, 3], 3: [92, 1] }, k: { 4: [60, 1] }, sam: 1, dno: 'ar_niebo', pl: ['ar_klif'] },
    stol: { w: 520, d: { 1: [150, 2], 3: [104, 1.6], 4: [104, 1.8], 5: [82, 1.6] }, n: { 2: [128, 3], 6: [92, 3] }, k: { 2: [70, 1], 6: [54, 1.2] }, sam: 1, dno: 'ar_blat', podl: 'ar_deska', brzeg: .34, dal: .6, krz: .2, bez: 1 },
    sala: { w: 640, d: { 2: [104, 4], 1: [84, 3], 4: [92, 1.6], 5: [126, 1.8] }, n: { 3: [132, 2], 6: [118, 3], 1: [70, 2] }, k: { 6: [78, 1] }, sam: 1, slepa: 1, dno: 'ar_parkiet', podl: 'ar_parkiet', brzeg: .62, dal: .9, krz: .5, bez: 1 }
  };
  /* Otoczenie całych krain: na cmentarzu i w świątyni ruiny stały jedna na drugiej i zlewały się w szary mur (autor, 2026-12-29). Każda rzecz stoi teraz osobno: odst mówi, jak daleko od następnej (1 = tyle, ile mają szerokości).
     rzeczy, ziemia: o ile ciemniejsze są kolejne rzędy; cien: miękki mrok na ziemi za krawędzią. W świątyni ziemia jest tylko wokół obozu, stołu i sali, wszędzie indziej niebo (`niebo` niżej) */
  const OTO = { 0: { odst: .82, rzeczy: [0, .1, .42, .66, .84], ziemia: [0, .28, .58, .8, .9], cien: .4 }, 1: { odst: 1, rzeczy: [0, .04, .22, .42, .6], ziemia: [0, .28, .58, .8, .9], cien: .35 } /* bagno: dookoła jest woda (woda.js) */, 2: { odst: 1, rzeczy: [0, 0, .14, .34, .52], ziemia: [0, 0, 0, 0, 0], cien: 0 } /* jaskinia: dookoła jest lód i skała (lod.js) */, 3: { odst: .92, rzeczy: [0, .1, .45, .68, .84], ziemia: [0, .3, .6, .8, .9], cien: .45 }, 4: { odst: 1.1, rzeczy: [0, .16, .48, .72, .86], ziemia: [0, .36, .64, .82, .9], cien: .5 } }, NIEBO = 4;
  const oto = k => !(k.wy && WYG[k.wy].sam) && OTO[zestaw];
  const NAK = { smok: 'ar_szkielet', gwiazdy: 'ar_mapa' }; // obraz na podłodze całej areny
  const SWIATLA = { // co świeci: [gdzie w bok od środka, na jakiej wysokości (części obrazka), promień, kolor, siła]
    pien_2: [[.018, .6, 78, '#ffb04e', .62]], burza_0: [[.075, .42, 74, '#ff7a2e', .5]], burza_4: [],
    oboz_0: [[-.014, .36, 120, '#ff8a36', .62]], bagno_0: [[.1, .74, 86, '#ffc05a', .5]], bagno_3: [[-.3, .627, 88, '#ffc05a', .6]], cmentarz_0: [[.05, .3, 110, '#9a5cff', .5]], cmentarz_2: [[.24, .27, 54, '#ffb04e', .6], [-.23, .14, 40, '#ffb04e', .5]],
    przepasc_0: [[-.168, .43, 80, '#ff9a3e', .55], [.176, .43, 80, '#ff9a3e', .55]], przepasc_2: [[.015, .88, 84, '#ff9a3e', .6]], sala_0: [[-.343, .44, 104, '#ffb85a', .5], [.353, .41, 96, '#ffb85a', .5]], sala_1: [[.13, .93, 74, '#ffb85a', .6]], stol_0: [[.343, .57, 130, '#ffb85a', .6]], smok_0: [[0, .4, 230, '#4aa8ff', .16]]
  };
  const DESKI = ['rgb(58,82,106)', 'rgb(58,90,86)', 'rgb(92,62,84)'], KOSZ = {}, WZORY = {};
  const nazwa = (n, i) => 'ar_' + n + '_' + i, ma = n => !!(n && I['l_ar_' + n + '_ok']) /* wygląd jest wczytany */, los_ = (a, b, k) => { let h = Math.imul(a + 511, 73856093) ^ Math.imul(b + 977, 19349663) ^ Math.imul(k + 31, 83492791); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

  /* ---------- wczytywanie: tylko te wyglądy, które są na tej mapie ---------- */
  const ktore = nr => [...new Set([...(wlasnaMapa(PDR) || krN(nr).m).map(p => p.wyg), nr === NIEBO ? 'przepasc' : ''].filter(Boolean))], numery = (n, nr = zestaw) => nr === 2 && !WYG[n].sam ? WIELKIE ? [0] : [] /* w jaskini drobne rzeczy stawia lod.js */ : [...new Set([...(WIELKIE ? [0] : []), ...['d', 'n', 'k'].flatMap(t => Object.keys(WYG[n][t] || {}).map(Number))])];
  const obrazy = (n, nr) => [...numery(n, nr).map(i => nazwa(n, i)), ...new Set([WYG[n].dno, WYG[n].podl, NAK[n], ...(WYG[n].pl || [])].filter(Boolean))], pliki = nr => [...new Set([...ktore(nr).flatMap(n => obrazy(n, nr)), ...Woda.pliki(nr), ...Lod.pliki(nr)])];
  function cien_(im, plywa) { // miękki cień pod rzeczą: dolny kawałek jej kształtu, zmniejszony i rozciągnięty z powrotem
    const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 45; c.height = 22; if (plywa) return c; const h = im.height * .3;
    for (const [dx, dy, a] of [[0, 0, .4], [-1.4, 1, .24], [1.4, 1, .24], [0, 2.2, .22]]) { k.globalAlpha = a; k.drawImage(im, 0, im.height - h, im.width, h, 7.5 + dx, 4 + dy, 30, 9); } k.globalAlpha = 1; k.globalCompositeOperation = 'source-in'; k.fillStyle = '#050914'; k.fillRect(0, 0, 45, 22); return c;
  }
  function wloz(nr) { // po zmianie krainy: rzeczy wchodzą między jej drzewa pod nazwami l_ i c_, a niepotrzebne znikają z pamięci
    const l = ktore(nr), po = new Set(pliki(nr)); for (const k of Object.keys(I)) if (/^([lc]_)?ar_/.test(k) && !(/_ok$/.test(k) && l.includes(k.slice(5, -3))) && !po.has(k.replace(/^[lc]_/, '').replace(/~[a-z]+/, '').replace(/^(ar_[a-z]+_\d)_\d$/, '$1'))) delete I[k]; for (const k in WZORY) delete WZORY[k];
    for (const n of l) if (!ma(n) && (I['l_ar_' + n + '_ok'] = document.createElement('canvas'))) for (const i of numery(n, nr)) { const a = nazwa(n, i), im = I[a]; I['l_' + a] = im; I['c_' + a] = cien_(im, n === 'przepasc' || n === 'bagno' && i === 5); for (let gl = 1; gl <= (WYG[n].sam ? GLAB : 1); gl++) { /* dalsze rzeczy ściemnia skraj.js, a na stole i w sali, które mają dookoła swoją podłogę, każdy rząd ma swoją ciemność */ const o = !WYG[n].sam && OTO[nr], moc = o ? o.rzeczy[gl] * .8 : [0, 0, .3, .55, .76][gl]; I['l_' + a + '_' + gl] = !i || !moc ? im : filtr(zestaw || WYG[n].sam ? im : odcien(im, LASK ? LASK.pien : '#4a3a86', LASK ? .7 : .4, .5), zestaw ? '#04060f' : LASK ? LASK.cz : '#0c0720', moc, gl > 1 && (zestaw || WYG[n].sam) ? .5 : 1); } }
    Woda.przygotuj(nr); Lod.przygotuj(nr);
  }

  /* ---------- mapa: które kafle należą do jakiego wyglądu i co na nich stoi ---------- */
  function oznacz(mapa, gleb) {
    const l = new Map(), wyg = p => p && ma(p.wyg) ? p.wyg : '', daj = (k, w) => { l.set(klucz(k.c, k.j), w); if (!w) return; k.wy = w; if (WYG[w].slepa) k.droga = 0; };
    mapa.forEach((p, i) => { for (const k of p.kafle) daj(k, wyg(p)); p.dalej.forEach((k, q) => daj(k, wyg(q < p.dalej.length / 2 ? p : mapa[i + 1]))); });
    for (let d = 1; d <= GLAB; d++) { const n = []; for (const k of gleb.values()) if (k.gl === d) { const g_ = {}; let naj = '', m = 0; for (let q = 0; q < 6; q++) { const w = l.get(klucz(...obok(k.c, k.j, q))); if (w !== undefined && (g_[w] = (g_[w] || 0) + 1) > m) { m = g_[w]; naj = w; } } n.push([k, naj]); } for (const [k, w] of n) { if (w) k.wy = w; l.set(klucz(k.c, k.j), w); } }
    if (zestaw === NIEBO && ma('przepasc')) for (const k of gleb.values()) if (!k.wy || k.wy === 'gwiazdy') k.wy = 'przepasc'; // cała świątynia unosi się na niebie
  }
  function postaw(mapa, gleb, zb) { // wielka rzecz: jak najbliżej środka górnego brzegu, jak największa i nigdy na drodze
    if (!WIELKIE) return; for (const p of mapa) { if (!ma(p.wyg)) continue; const n = nazwa(p.wyg, 0), i = I['l_' + n], ob = sylwetka(n); let naj = null, kara = 1e9;
      for (const sk of [1, .9, .8, .7, .6]) for (const dx of [0, 45, -45, 90, -90, 135, -135, 190, -190, 240, -240, 290, -290]) { const w = WYG[p.wyg].w * sk, h = w * i.height / i.width, x = p.sr.x + dx; let y = p.sr.y; while (zb.has(poleNa(x, y - 12))) y -= 12;
        for (let d = 0; d < 170; d += 6) { const Y = y - 4 - d, ile = d * 1.3 + abs(dx) * .5 + (1 - sk) * 420; if (ile >= kara) break; const k = gleb.get(poleNa(x, Y - 26)); if (!k || k.gl > 3 || !ob.every(([a, b]) => !zb.has(poleNa(x + a * w * .97, Y + 8 - b * h)))) continue; kara = ile; naj = { n, z: DRZ, w, h, x, y: Y, l: 1, ozd: 1, duzy: 1, k: klucz(k.c, k.j) }; break; } }
      if (naj) p.ozd = naj;
    }
  }
  /* Rzeczy, które ktoś tu postawił (pieniek z siekierą, kozioł z kłodą, skrzynie, nagrobny anioł): najwyżej jedna na arenę i nigdy dwie blisko siebie (autor, 2027-01-01: „takie elementy dekoracyjne nie mogą być koło siebie, max 1 na arenę”).
     Na miejscu reszty rośnie zwykłe drzewo albo skała tej krainy. Stół i sala komisji to same meble, więc ich to nie dotyczy. */
  const JEDNA = /^ar_(pien_[1-6]|burza_5|oboz_[1-6]|bagno_[2-4]|cmentarz_[1-5]|przepasc_6)$/, OSOBNO = 700;
  function pojedyncze(mapa, zb) {
    const { los1 } = Woda.silnik, zost = []; for (const [nr, p] of mapa.entries()) {
      const l = p.las.flatMap(k => k.oz.filter(q => JEDNA.test(q.n)).map(q => [k, q])); if (!l.length) continue;
      const traf_ = l.filter(([k, q]) => k.gl === 1 && q.y < p.sr.y + 60 && zost.every(o => hypot(o.x - q.x, o.y - q.y) > OSOBNO)), jest = traf_.length ? traf_[floor(los1(nr, round(p.sr.x), 51) * traf_.length)][1] : null; if (jest) zost.push(jest);
      for (const [k, q] of l) { if (q === jest) continue; const z = q.z === KRZ ? KRZ : q.z === NIZ ? NIZ : DRZ, n_ = Object.keys(k.wy === 'przepasc' ? lista(z, k.wy) : z).filter(n => !JEDNA.test(n) && I['l_' + n]); let ok = 0;
        if (!teren()) for (let t = 0; t < 6 && !ok && n_.length; t++) { const n = n_[floor(los1(round(q.x), round(q.y), 60 + t) * n_.length)], i = I['l_' + n], w = q.w * (1.1 - .1 * t), h = w * i.height / i.width; if (sylwetka(n).every(([a, b]) => !zb.has(poleNa(q.x + a * w * q.l, q.y + 8 - b * h)))) { Object.assign(q, { n, w, h }); ok = 1; } }
        if (!ok) k.oz.splice(k.oz.indexOf(q), 1); }
    }
  }
  function lista(z, wy) { // z czego losują się drzewa, skały i krzaki przy tej arenie
    const o = WYG[wy]; if (!o) return z; const t = z === DRZ ? 'd' : z === NIZ ? 'n' : 'k'; return KOSZ[wy + t + zestaw] ||= { ...(o.sam ? {} : z), ...Object.fromEntries(Object.entries(o[t] || {}).map(([i, v]) => [nazwa(wy, i), v])) };
  }
  const gesto = wy => { const o = WYG[wy]; if (teren() && !(o && o.sam)) return { brzeg: 0, dal: 0, krz: 0 }; /* tam sadzi Woda.sadz albo Lod.sadz */ return o ? { brzeg: o.brzeg ?? 1, dal: o.dal ?? 1, krz: o.krz ?? 1 } : { brzeg: 1, dal: 1, krz: 1 }; }, wlasne = p => !!(ma(p.wyg) && (WYG[p.wyg].sam || WYG[p.wyg].podl)), bezKs = p => wlasne(p) || ma(p.wyg) && p.wyg === 'burza'; // w burzy nie świeci księżyc

  /* ---------- podłoga ---------- */
  const plaski = k => !!(k.mur && k.wy && WYG[k.wy].dno) || !!teren()?.tu(k), podl = k => !k.mur && k.wy && WYG[k.wy].podl, swoj = k => !!podl(k) && !(k.droga && k.wy === 'oboz') /* w obozie ścieżka jest z kamieni jak w lesie, a na stole namalowana */, W6 = [[-42.5, -58], [42.5, -58], [85, 0], [42.5, 58], [-42.5, 58], [-85, 0]];
  const obrys = (x, y, r) => { g.beginPath(); for (const [a, b] of W6) g.lineTo(x + a * r, y + b * r); g.closePath(); };
  function wzor(n, gl = 0) { // powtarzany obraz; im dalej od areny, tym ciemniejszy
    const id = n + gl; if (WZORY[id]) return WZORY[id]; const m = gl > 1 ? .5 : 1, moc = [0, n === 'ar_parkiet' ? .3 : n === 'ar_blat' ? .12 : 0, n === 'ar_woda' ? .22 : .4, n === 'ar_woda' ? .5 : .68, .84][gl], i = gl ? filtr(I[n], '#050611', moc, m) : I[n], s = ({ ar_niebo: 420, ar_blat: 460, ar_deska: 260, ar_woda: 330, ar_parkiet: 300, ar_bloto: 420 }[n] || 400) / i.width, w = g.createPattern(i, 'repeat');
    w.setTransform(new DOMMatrix([s, 0, 0, s * .82, 0, 0])); return WZORY[id] = w;
  }
  function podSpodem(kaf, wi) { // woda, niebo, stół albo parkiet dookoła areny; nad przepaścią spod kafli wystaje skała
    for (const k of kaf) if (plaski(k) && !teren()?.tu(k) && wi(hx(k.c), hy(k.j), 100) && !(k.stan === 'spada' && k.t < 0)) { g.globalAlpha = k.stan === 'spada' ? min(1, k.t / .3) : 1; g.fillStyle = wzor(WYG[k.wy].dno, k.gl); obrys(hx(k.c), hy(k.j), 1.012); g.fill(); } g.globalAlpha = 1;
    if (!I.ar_klif) return; const i = I.ar_klif, H = 96; for (const k of kaf) if (!k.mur && k.stan === 'lezy' && wi(hx(k.c), hy(k.j), 100)) for (const q of [4, 2, 3]) { const n = S.kafle.get(klucz(...obok(k.c, k.j, q))); if (!n || !plaski(n) || n.wy !== 'przepasc') continue; let [x1, y1, x2, y2] = ROGI[q]; if (x1 > x2) [x1, y1, x2, y2] = [x2, y2, x1, y1]; const w = x2 - x1, sw = w / 330 * i.width, sx = los_(k.c, k.j, q) * (i.width - sw);
      g.save(); g.transform(1, (y2 - y1) / w, 0, 1, hx(k.c) + x1, hy(k.j) + y1 + 6); g.drawImage(i, sx, 0, sw, i.height, -.6, 0, w + 1.2, H * (.85 + .3 * los_(k.c, k.j, q + 9))); g.restore(); }
  }
  function kafel(k, x, y) { // własny kafel areny; układ współrzędnych jest już na środku kafla
    obrys(0, 0, 1.01); if (k.wy !== 'stol') { g.save(); g.translate(-x, -y); g.fillStyle = wzor(WYG[k.wy].podl); g.fill(); g.restore(); return; }
    const L = los_(k.c, k.j, 5); g.save(); g.rotate(floor(los_(k.c, k.j, 6) * 3) * PI / 3 + .04); g.translate(L * 200, L * 90); g.fillStyle = wzor('ar_deska'); g.fill(); g.restore(); // plansza do gry: każde pole ma swój kolor i swój kierunek słojów
    g.globalCompositeOperation = 'multiply'; g.fillStyle = DESKI[L < .38 ? 0 : L < .74 ? 1 : 2]; g.fill(); g.globalCompositeOperation = 'source-over'; obrys(0, 0, .95); g.lineWidth = 1.6; g.strokeStyle = '#c9b48a1c'; g.stroke(); obrys(0, 0, .995); g.lineWidth = 3; g.strokeStyle = '#0a0710c0'; g.stroke();
  }
  function mrok(k) { const m = !k.mur && k.wy && WYG[k.wy].mrok; if (!m) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = m; g.fill(HEKS); g.globalCompositeOperation = 'source-over'; } // spokojniejsza ziemia, żeby było widać to, co na niej narysowane
  function bloto(c, k) { const m = 302 / (HH + 2); c.save(); c.globalCompositeOperation = 'source-atop'; c.setTransform(SKALA, 0, 0, m, -(hx(k.c) - HW / 2 - 1.2) * SKALA, -(hy(k.j) - HH / 2 - 1) * m); c.fillStyle = wzor(podl(k)); c.fillRect(hx(k.c) - HW, hy(k.j) - HH, HW * 2, HH * 2); c.restore(); } // ziemia pod kamieniami ścieżki
  function trasaStolu(k) { // droga na planszy: rząd wytartych złotych kropek
    if (!k.droga || k.wy !== 'stol' || k.mur) return; g.fillStyle = '#d2ae62'; for (const l of Object.values(wstega(k.c, k.j, k.droga))) for (let i = 1; i < l.length; i += 4) { const [a, b] = l[i]; g.globalAlpha = .2 + .16 * los_(k.c + i, k.j, 8); g.beginPath(); g.ellipse(a, b, 6.5, 4.6, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  const RANT = { stol: ['#140c0a', '#3b2820'], sala: ['#140e0c', '#2a201b'], bagno: ['#07120f', '#1d3a30'], lod: ['#050a12', '#1b3446'], przepasc: ['#15100f', '#3a2f2c'] }, rant = k => !k.mur && (RANT[k.wy] || zestaw === NIEBO && RANT.przepasc || Woda.jest() && RANT.bagno || Lod.jest() && Lod.t.bok) || ['#1b1430', '#3a2f55']; // boki kafli: drewno, muł i kamień zamiast fioletu
  const bezLacz = (k, n) => plaski(k) || plaski(n) || podl(k) === 'ar_deska' && podl(n) === 'ar_deska', bezTrawy = k => !!(k.wy && WYG[k.wy].sam);
  const calosc = p => { if (p.obrys) return p.obrys; const s = new Path2D(); for (const k of p.kafle) { const x = hx(k.c), y = hy(k.j); W6.forEach(([a, b], i) => i ? s.lineTo(x + a, y + b) : s.moveTo(x + a, y + b)); s.closePath(); } return p.obrys = s; };
  function nakladki(wi) { // rysunek na całej podłodze areny: szkielet pod lodem, mapa gwiazd, światło księżyca, kałuże
    for (const p of S.mapa) { if (p.stan === 'czeka' || !ma(p.wyg) || !wi(p.sr.x, p.sr.y, 420) || !p.nak && Lod.jest() && p.kafle.some(k => k.stan !== 'lezy') /* w jaskini szkielet pojawia się dopiero w lodzie, nie na skale */) continue; const a = p.nak = min(1, (p.nak || 0) + .02), n = p.wyg, { x, y } = p.sr; if (!NAK[n] && n !== 'cmentarz' && n !== 'burza') continue; if (n === 'smok' && Lod.jest()) { const c = p.szk; if (!c) { p.nak = 0; continue; } g.globalAlpha = a * .62; g.drawImage(c, c.x, c.y, c.w, c.h); g.globalAlpha = 1; continue; } g.save(); g.clip(calosc(p)); g.globalAlpha = a;
      if (n === 'smok') { const w = 760, h = w * I.ar_szkielet.height / I.ar_szkielet.width; g.globalAlpha = a * .62; g.translate(x, y + 30); g.rotate(-.1); g.scale(p.nr & 1 ? -1 : 1, .86); g.drawImage(I.ar_szkielet, -w / 2, -h / 2, w, h); }
      else if (n === 'gwiazdy') { const w = p.c > 2 ? 820 : 640; g.globalAlpha = a * .8; g.translate(x, y); g.scale(1, .8); g.drawImage(I.ar_mapa, -w / 2, -w / 2, w, w); }
      else if (n === 'cmentarz') { g.globalCompositeOperation = 'screen'; g.translate(x, y); g.rotate(.62); for (const [o, s, m] of [[-150, 120, .5], [40, 170, .62], [250, 80, .4]]) { const c = g.createLinearGradient(0, o - s, 0, o + s); c.addColorStop(0, '#2a345000'); c.addColorStop(.5, '#2a3450'); c.addColorStop(1, '#2a345000'); g.globalAlpha = a * m; g.fillStyle = c; g.fillRect(-620, o - s, 1240, 2 * s); } }
      else for (const k of p.kafle) { const L = q => los_(k.c, k.j, 40 + q); if (L(0) > .34) continue; const r = 40 + 26 * L(3), c = g.createRadialGradient(0, 0, r * .2, 0, 0, r); c.addColorStop(0, '#4a5c94b0'); c.addColorStop(.75, '#2c3860b8'); c.addColorStop(.9, '#10152cc0'); c.addColorStop(1, '#10152c00'); g.save(); g.translate(hx(k.c) + (L(1) - .5) * 60, hy(k.j) + (L(2) - .5) * 34); g.scale(1, .44); g.fillStyle = c; g.globalAlpha = a * .8; g.beginPath(); for (let q = 0; q <= 20; q++) { const o = q / 20 * 2 * PI, R = r * (.84 + .1 * sin(o * 2 + L(5) * 6) + .06 * sin(o * 3 + L(6) * 6)); g.lineTo(R * cos(o), R * sin(o)); } g.fill(); g.restore(); } // kałuże odbijają niebo
      g.restore(); }
  }
  const znak = wi => { let n = 0; for (const p of S.mapa) if (p.stan !== 'czeka' && ma(p.wyg)) { if ((p.nak || 0) >= 1) n++; else if (wi(p.sr.x, p.sr.y, 420)) return null; } return n; }; // null: podłoga jeszcze się rozjaśnia

  /* ---------- to, co się rusza ---------- */
  const unos = q => q.n.startsWith('ar_przepasc') && !q.duzy ? 5 * sin(S.t * .9 + q.x * .05) : 0; // kamienie nad przepaścią unoszą się i opadają
  function blask(q, h) { const l = SWIATLA[q.n.slice(3)]; if (l) for (const [a, b, r, kol, m] of l) blaskP(q.x + a * q.w * q.l, q.y + 8 - b * h + unos(q), r, kol, m * (q.wid ?? 1) * (.88 + .09 * sin(S.t * 5.3 + q.x) + .05 * sin(S.t * 11.7 + q.y)), 1); }
  function krople(wi) { // kręgi na mokrej ziemi
    if (teraz.n !== 'burza') return; g.strokeStyle = '#9aa6de'; g.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const t = S.t / .8 + i * .37, f = t % 1, m = floor(t), x = kam.x + (los_(m, i, 1) - .5) * wid.w, y = kam.y + (los_(m, i, 2) - .5) * wid.h; if (!stoi(x, y)) continue; g.globalAlpha = .3 * (1 - f) * teraz.a; g.beginPath(); g.ellipse(x, y, 3 + 11 * f, 1.6 + 6 * f, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
  }
  const teraz = { n: '', a: 0, S: null }; let blysk = 9; // wygląd areny, na której stoi mag, i jak mocno go już widać
  function nad(w, h) { // deszcz i dalekie błyskawice
    const p = S.mapa[S.nr], n = p && ma(p.wyg) ? p.wyg : ''; if (teraz.S !== S) Object.assign(teraz, { S, n, a: 1 }); if (teraz.n === n) teraz.a = min(1, teraz.a + .03); else if ((teraz.a -= .03) <= 0) { teraz.n = n; teraz.a = 0; } if (teraz.n !== 'burza') return;
    g.save(); g.strokeStyle = '#aeb9ea'; for (const [ile, dl, v, al, gr] of [[34, 26, 620, .16, 1], [22, 40, 860, .24, 1.5]]) { g.globalAlpha = al * teraz.a; g.lineWidth = gr; g.beginPath(); for (let i = 0; i < ile; i++) { const W_ = w + 120, H_ = h + 80, y = ((los_(i, ile, 1) * H_ + S.t * v * (.9 + .2 * los_(i, ile, 3)) - kam.y) % H_ + H_) % H_ - 40, x = ((los_(i, ile, 2) * W_ - S.t * v * .16 - kam.x) % W_ + W_) % W_ - 60; g.moveTo(x, y); g.lineTo(x - dl * .16, y + dl); } g.stroke(); }
    if (S.t > blysk + 1 || blysk > S.t + 20) blysk = S.t + 6 + 8 * los_(floor(S.t), 3, 7); const t = S.t - blysk; if (t > 0) { g.globalAlpha = teraz.a * .13 * (t < .06 ? t / .06 : exp(-(t - .06) * 6)); g.fillStyle = '#aab6ff'; g.fillRect(0, 0, w, h); } g.restore(); // jeden łagodny błysk co kilka sekund, nigdy seria
  }
  const galezie = () => teraz.n && WYG[teraz.n].bez ? 1 - teraz.a : 1;
  return { WYG, OTO, oto, ma, pliki, ktore, wloz, oznacz, postaw, pojedyncze, JEDNA, lista, gesto, wlasne, plaski, podl, podSpodem, kafel, bezLacz, bezTrawy, nakladki, znak, rant, swoj, mrok, bloto, trasaStolu, bezKs, unos, blask, krople, nad, galezie };
})();
