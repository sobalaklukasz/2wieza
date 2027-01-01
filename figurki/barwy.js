'use strict';
/* Barwy Mrocznego lasu (makieta L1b, wybór autora 2026-12-30: „stare miedziane i bordowe”): cały las jest fioletowy, a co kawałek stoi jedno stare drzewo z miedzianymi albo bordowymi liśćmi, zawsze samo.
   Układ drzew się nie zmienia: gdy las już stoi (zalesienie w gra.js), rzecz dostaje inną nazwę obrazka ('d1~wino'), w której inny kolor mają same liście, a pień zostaje fioletowy. O barwie decyduje miejsce na mapie, nie random(), więc losy gry są takie same jak bez barw. Jak luźno i jak ciemno jest za krawędzią, mówi OTO w areny.js. */
/* Mroczny las bez fioletu (makieta J2 „mix jesienny”, wybór autora 2027-01-01): pnie brązowe, liście miedziane, bordowe, musztardowe i oliwkowe, tak samo ciemne jak przedtem. null = wraca fioletowy las (L1b).
   pien, gl, kol: barwy pni, gałęzi w rogach i liści; los: jak często która barwa; cz: do czego ciemnieją dalsze rzędy; ob: najdalsza ziemia; w: brzegi ekranu; ja: jasność liści */
const LASK = { pien: '#5c4232', gl: '#8a4a22', kol: { miedz: '#a04a24', wino: '#8c2c34', musztarda: '#a5782a', oliwka: '#66682e' }, los: [0, 0, 0, 1, 1, 2, 2, 2, 3, 3], cz: '#100a08', ob: [36, 27, 24], w: '15,11,15', ja: .78 };
const Barwy = (() => {
  const KOL = { miedz: ['#94402c', .97], wino: ['#8c2c40', .94] }, BLISKO = .84, CO = 400; // [barwa liści, ich jasność w dalszych rzędach]; BLISKO: jasność przy samej arenie; CO: najbliższa odległość dwóch starych drzew
  const ILE = 5, SIEGA = 230, WICHER = /^ar_burza_1/; // najwyżej tyle krzaków i z tak bliska bierze barwę jednego drzewa; WICHER: pochylone drzewo z areny burzy, jedyna rzecz z aren, która ma koronę
  const los1 = (x, y, k) => { let h = Math.imul(floor(x) + 511, 73856093) ^ Math.imul(floor(y) + 977, 19349663) ^ Math.imul(k + 31, 83492791); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

  /* ---------- obrazki: liście w innym kolorze, pień i kamień bez zmian ---------- */
  const tn = x => x < 0 ? 0 : x > 1 ? 1 : x;
  function rozmyj(m, W, H, r) { const o = new Float32Array(m.length), w = new Float32Array(m.length), q = 1 / (2 * r + 1); // średnia z kwadratu, wszerz i w dół
    for (let y = 0; y < H; y++) { const a = y * W; let s = 0; for (let x = 0; x < r; x++) s += m[a + x]; for (let x = 0; x < W; x++) { if (x + r < W) s += m[a + x + r]; if (x > r) s -= m[a + x - r - 1]; o[a + x] = s * q; } }
    const s = new Float32Array(W); for (let y = 0; y < r; y++) for (let x = 0; x < W; x++) s[x] += o[y * W + x]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (y + r < H) s[x] += o[(y + r) * W + x]; if (y > r) s[x] -= o[(y - r - 1) * W + x]; w[y * W + x] = s[x] * q; } return w; }
  function liscie(i, wi) { // wi: drzewo z burzy, liście ma tylko w górnej połowie, niżej jest sam mech; sama korona: zielone liście razem z niebieskimi końcami, bez mchu na pniu
    const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }), W = c.width = Math.ceil(i.width * .5), H = c.height = Math.ceil(i.height * .5); k.drawImage(i, 0, 0, W, H); const d = k.getImageData(0, 0, W, H), p = d.data, m = new Float32Array(W * H), z = new Float32Array(W * H);
    for (let j = 0; j < m.length; j++) { const A = p[j * 4 + 3]; if (!A) continue; const R = p[j * 4], G = p[j * 4 + 1], B = p[j * 4 + 2], s = max(R, G, B) || 1, al = tn(A / 90), gr = (G - R) / s; m[j] = al * tn((gr - .08) / .14) * tn(((G - B) / s + .18) / .12); z[j] = al * tn((gr + .06) / .1); } // z: wszystko, co nie jest brązowofioletową korą
    const g1 = rozmyj(m, W, H, 5); for (let j = 0; j < m.length; j++) m[j] *= tn((g1[j] - .3) / .2); // drobne wysepki mchu na korze odpadają
    const g2 = rozmyj(rozmyj(m, W, H, 3), W, H, 1); for (let j = 0; j < m.length; j++) p[j * 4 + 3] *= max(m[j], tn(g2[j] * 5 - .15) * z[j]) * (wi ? tn((.56 - j / W / H) / .08) : 1); k.putImageData(d, 0, 0); return c;
  }
  function obraz(n, b, gl, rob) { // jeden rząd rzeczy n w barwie b; rob: półprodukty wspólne dla rzędów i barw, tylko na czas jednej mapy
    const a = n + '~' + b, id = 'l_' + a + '_' + gl, i = I['l_' + n]; I['l_' + a] = i; I['c_' + a] = I['c_' + n]; if (I[id]) return;
    const [kol, jas] = LASK ? [LASK.kol[b], .9] : KOL[b], wi = WICHER.test(n), ja = LASK ? LASK.ja : gl < 2 ? BLISKO : jas, z = rob[a] ||= odcien(rob[n + '#'] ||= odcien(rob[n] ||= liscie(i, wi), '#808080', wi ? .8 : .5), kol, wi ? .6 : .66), c = I[id] = odcien(i, LASK ? LASK.pien : '#4a3a86', LASK ? .8 : wi ? .4 : .58, .5), k = c.getContext('2d'); // fiolet jak w ustawZestaw, drzewo z burzy jak w Areny.wloz
    k.globalCompositeOperation = 'source-atop'; k.drawImage(rob[a + gl] = filtr(z, '#000', 1 - ja * (wi ? .8 : 1)), 0, 0); k.globalAlpha = Areny.OTO[0].rzeczy[gl] * (wi ? .8 : 1); k.fillStyle = LASK ? LASK.cz : '#0c0720'; k.fillRect(0, 0, c.width, c.height);
  }

  /* ---------- kto dostaje barwę: jedno stare drzewo i krzaki, które się z nim stykają, żeby jedna sylwetka miała jeden kolor ---------- */
  const wsp = (a, b) => { const x = min(a.x + a.w * .5, b.x + b.w * .5) - max(a.x - a.w * .5, b.x - b.w * .5), y = min(a.y, b.y) - max(a.y - a.h, b.y - b.h); return x > 0 && y > 0 ? x * y / min(a.w * a.h, b.w * b.h) : 0; }; // jaką częścią mniejsza rzecz zachodzi na większą
  const LI = n => WICHER.test(n) || /^([dks]\d|g4)/.test(n) && !/^(d5|s7)$/.test(n); // co ma liście
  function mk(n) { const i = I['l_' + n], c = odcien(i, LASK.pien, .8, .5); if (!LI(n)) return c; const k = c.getContext('2d'); k.globalCompositeOperation = 'source-atop'; const m = Object.values(LASK.kol), h = [...n].reduce((a, z) => a * 31 + z.charCodeAt(0), 7) % 10, z = odcien(odcien(liscie(i, 0), '#808080', .5), m[LASK.los[h]], .7); k.drawImage(filtr(z, '#000', 1 - LASK.ja), 0, 0); return c; }
  function rozdaj(mapa) {
    if (LASK) { const nz = Object.keys(LASK.kol), rob = {}, uz = new Set(); for (const p of mapa) for (const k of p.las) for (const q of k.oz) { if (q.duzy || q.ozd || !LI(q.n)) continue; const b = nz[LASK.los[floor(los1(floor(q.x / 95), floor(q.y / 95), 3) * 10)]]; obraz(q.n, b, 1, rob); q.n += '~' + b; uz.add('l_' + q.n + '_1'); } sprzatnij(rob, uz); return; }
    const wsz = mapa.flatMap(p => p.las.flatMap(k => k.oz.filter(q => !q.duzy && !q.ozd).map(q => ({ q, gl: k.gl })))), GL = 1 /* dalsze rzędy ściemnia skraj.js */, lisc = n => WICHER.test(n) || /^([dks]\d|g4)/.test(n) && !/^(d5|d9|s7)$/.test(n), d = (a, b) => hypot(a.x - b.x, a.y - b.y); // d5, d9, s7: prawie bez liści
    const st = [], kol_ = f => wsz.filter(e => e.gl < 3 && lisc(e.q.n) && f(e.q)).sort((a, b) => a.gl - b.gl || los1(a.q.x, a.q.y, 1) - los1(b.q.x, b.q.y, 1)), drz = kol_(q => /^d/.test(q.n)), duze = kol_(q => /^s/.test(q.n) && q.w > 78), byle = kol_(q => 1).sort((a, b) => b.q.w * b.q.h - a.q.w * a.q.h),
      naSrodku = (p, q) => abs(q.x - p.sr.x) < 215 && abs(q.y - q.h / 2 - p.sr.y + 60) < 360, // na ekranie telefonu, gdy mag stoi na środku areny
      widac = (p, q) => { const x = q.x - p.sr.x, y = q.y - q.h * .55 - p.sr.y, o = p.ozd; return abs(x) < 225 && y > -375 && y < 320 && !(o && o.y > q.y && abs(q.x - o.x) < o.w * .4 && q.y - q.h * .55 > o.y - o.h * .8); }, // to samo dokładniej: pod górną belką i nie za wielką rzeczą areny
      daj = (l, co) => { const e = l.find(e => !st.some(s => d(s, e.q) < co)); if (!e) return; e.q.kol = los1(e.q.x, e.q.y, 15) < .5 ? 'miedz' : 'wino'; st.push(e.q); return e; }, kazda = (l, co, w, ar = mapa) => { for (const p of ar) if (!st.some(q => w(p, q))) daj(l.filter(e => w(p, e.q)), co); };
    kazda(drz, CO, naSrodku); kazda(drz, CO * .85, naSrodku); kazda(duze, CO, naSrodku); // najpierw po jednym na widoku każdej areny (gdy nie ma tam drzewa, wystarczy duży krzak)
    const byle_ = ar => { for (const m of [.85, .7, .6]) kazda(byle, CO * m, widac, ar); }; byle_(mapa.filter(p => p.wyg)); while (daj(drz, CO)); byle_(mapa); // gdzie dalej nic nie widać (burza, obóz, pień mają mało drzew), barwę bierze największa rzecz z liśćmi, choćby stała trochę bliżej następnej; pomiędzy nimi reszta mapy
    const stoi = wsz.filter(e => /^g4/.test(e.q.n) || e.q.kol || /^(d|ar)/.test(e.q.n) && lisc(e.q.n)).map(e => e.q), krz = wsz.filter(e => !e.q.kol && (e.q.n === 'd9' || /^[ks]/.test(e.q.n) && lisc(e.q.n))).map(e => e.q), grupy = new Map(st.map(s => [s, []])); // d9, złamany pień z jedną gałązką, dopasowuje się jak krzak
    for (const q of krz) { let s = null, r = 1e9, r2 = 1e9; for (const o of st) { const m = d(o, q); if (m < r) { r2 = r; r = m; s = o; } else if (m < r2) r2 = m; } if (r < SIEGA && r2 - r > 90) grupy.get(s).push({ q, ile: 0, od: null }); } // krzaki w połowie drogi między dwoma starymi drzewami zostają fioletowe, żeby ich barwy się nie zeszły
    for (const [s, l] of grupy) { let ile = 0; const gleb = new Map(), sprawdz = (e, o) => { if (gleb.get(o) > 1) return; const v = wsp(o, e.q) * (/^(d|ar)/.test(o.n) ? 2 : 1); if (v > .14 && v > e.ile) { e.ile = v; e.od = o; } }; // krzak bierze barwę tego, z czym najbardziej się styka; barwa idzie najwyżej przez jeden krzak na drugi i kończy się po ILE krzakach, żeby zostało jedno drzewo, a nie czerwona łąka
      for (const o of stoi) if (abs(o.x - s.x) < 560 && abs(o.y - s.y) < 560) { gleb.set(o, 0); for (const e of l) sprawdz(e, o); }
      while (l.length) { let i = 0; for (let j = 1; j < l.length; j++) if (l[j].ile > l[i].ile) i = j; const { q, od } = l[i]; if (!od) break; l.splice(i, 1); if (od.kol && ile++ < ILE) q.kol = od.kol; gleb.set(q, gleb.get(od) + 1); for (const e of l) sprawdz(e, q); } }
    const rob = {}, uz = new Set(); for (const { q } of wsz) if (q.kol) { obraz(q.n, q.kol, GL, rob); q.n += '~' + q.kol; uz.add('l_' + q.n + '_' + GL); } sprzatnij(rob, uz);
  }
  function sprzatnij(rob, uz) { for (const k in rob) rob[k].width = 0; // telefon od razu odzyskuje pamięć
    for (const k in I) if (/^l_.*~.*_\d$/.test(k) && !uz.has(k)) { I[k].width = 0; delete I[k]; } // zostaje tylko to, co stoi na tej mapie
  }
  return { rozdaj, mk };
})();
