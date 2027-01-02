/* Dźwięki wybrane przez autora ze strony do odsłuchu (2027-01-01: 70 z 70, style A, B i C; dziesięć odrzuconych zrobionych od nowa według jego uwag). „Obecny” = dźwięk został po staremu, w DZW (gra.js) albo w pliku krainy.
   Każdy dźwięk liczy się raz do krótkiego nagrania (mono), a potem gra samo nagranie: w grze to zawsze dwa węzły, nawet gdy słychać w nim dwadzieścia warstw i pogłos. Kilka wersji nagrania gra na zmianę, za każdym razem odrobinę wyżej albo niżej.
   Nagrania szykują się same, po jednym, w spokojnych chwilach: menu, ekrany, droga bez potworów; nigdy w pierwszej chwili dźwięku ani w walce (szykuj). Nieprzygotowany dźwięk też zagra, tylko policzy się w tej chwili. Dźwięki krain (nk_) są w pamięci tylko w swojej krainie.
   Nagranie nie należy do żadnego AudioContext, więc gdy dźwięk staje od nowa (odNowaDzwiek w gra.js), nic nie trzeba liczyć jeszcze raz.
   LISTA: nazwa: [ile sekund, co w środku, { g: głośność, war: ile wersji, wys i gl: jak siła k zmienia wysokość i głośność, gama: k chodzi po gamie, drob: ile losowej różnicy wysokości }].
   g jest wyrównane pomiarem do dźwięku, który był tu przedtem razem z jego WZM, dlatego tych nazw nie ma już w WZM; kto je tam dopisze, zmieni głośność tak samo jak przy starych dźwiękach.
   Nić śmierci gra bez przerwy, jak długo widać promień (promien, wołane co klatkę z petla). Wczytuje się przed gra.js, która dopisuje tabelę do DZW. Sprawdza robocze/boty/dzwieki.mjs. */
const Dzwieki = (() => {
  const los = (a, b) => a + Math.random() * (b - a);
  /* ---------- pracownia: do nagrania dokłada się warstwy; o: kiedy, t: po ilu sekundach cichnie, g: głośność ---------- */
  class Masa {
    constructor(sek, sr) { this.sr = sr; this.d = new Float32Array(Math.ceil(sek * sr)); }
    /* ton, który płynie od f do f2; typ: sin, troj, pila, mocny (przesterowany, więc niski bas ma wyższe składniki i zagra go też głośnik telefonu) */
    ton(o, f, f2, t, g, { typ = 'sin', att = .0015, tg = t, vib = 0, glab = 0, fm = 0, luk = 0, drz = 0, glr = .5 } = {}) {
      const { d, sr } = this, i0 = Math.max(0, o * sr | 0), n = Math.min(d.length - i0, (luk ? t : t * 1.15) * sr | 0), ra = Math.exp(-6.9 / (t * sr)), rf = Math.exp(Math.log(f2 / f) / (tg * sr)), ng = tg * sr, na = att * sr; let p = 0, a = 1, w = f;
      for (let i = 0; i < n; i++) {
        const x = i / sr; let y = w; if (vib) y *= 1 + glab * Math.sin(6.2832 * vib * x); p += y / sr; if (i < ng) w *= rf; const q = p - Math.floor(p); let v;
        if (typ === 'sin') v = Math.sin(6.28318 * q + (fm ? fm[1] * Math.exp(-6.9 * x / (fm[2] || t)) * Math.sin(6.28318 * p * fm[0]) : 0)); else if (typ === 'troj') v = 1 - 4 * Math.abs(q - .5); else if (typ === 'mocny') v = Math.tanh(2.8 * Math.sin(6.28318 * q)); else { const h = y / sr; v = 2 * q - 1; if (q < h) { const e = q / h; v -= e + e - e * e - 1; } else if (q > 1 - h) { const e = (q - 1) / h; v -= e * e + e + e + 1; } }
        let e; if (luk) { e = Math.sin(Math.PI * Math.pow(i / n, luk)); e *= e; } else { e = i < na ? a * i / na : a; a *= ra; } if (drz) e *= 1 - glr + glr * Math.sin(6.2832 * drz * x); d[i0 + i] += v * e * g;
      } return this;
    }
    /* uderzenie w rzecz: kilka drgań naraz, każde cichnie po swojemu; tab: [ile razy wyżej, głośność, czas], mlot: miękkość młotka w sekundach */
    uderz(o, f, tab, g, { t = 1, mlot = .0006, roz = .012 } = {}) {
      const { d, sr } = this, i0 = Math.max(0, o * sr | 0), na = Math.max(1, mlot * sr);
      for (const [r, h, c] of tab) { const w = f * r * (1 + (Math.random() - .5) * roz); if (w > sr * .42) continue; const k = c * t, n = Math.min(d.length - i0, k * 1.15 * sr | 0), q = Math.exp(-6.9 / (k * sr)), b = 2 * q * Math.cos(6.28318 * w / sr), c2 = q * q; let y1 = 0, y2 = -Math.sin(6.28318 * w / sr) / q * (.8 + .4 * Math.random()) * h * g; for (let i = 0; i < n; i++) { const y = b * y1 - c2 * y2; y2 = y1; y1 = y; d[i0 + i] += i < na ? y * i / na : y; } } return this;
    }
    /* szum przez filtr, który płynie przez trzy wysokości; luk: podmuch (rośnie i opada, mniejsza liczba = szybszy szczyt), bez niego uderzenie i gaśnięcie */
    szum(o, t, g, { f = 1000, f2 = f, f3 = f2, q = .8, typ = 'bp', att = .0008, luk = 0, drz = 0, glr = .5 } = {}) {
      const { d, sr } = this, i0 = Math.max(0, o * sr | 0), n = Math.min(d.length - i0, (luk ? t : t * 1.1) * sr | 0), ra = Math.exp(-6.9 / (t * sr)), na = att * sr, k = 1 / q; let a = 1, s1 = 0, s2 = 0, G = 0, a1 = 0, sk = 1;
      for (let i = 0; i < n; i++) {
        if (!(i & 31)) { const u = i / n, w = Math.min(sr * .42, u < .4 ? f * Math.pow(f2 / f, u / .4) : f2 * Math.pow(f3 / f2, (u - .4) / .6)); G = Math.tan(Math.PI * w / sr); a1 = 1 / (1 + G * (G + k)); sk = typ === 'bp' ? Math.min(9, Math.sqrt(sr / 2 / (1.57 * w * k))) * .62 : typ === 'lp' ? Math.min(9, Math.sqrt(sr / 2 / (1.3 * w))) * .62 : .75; }
        const x = Math.random() * 2 - 1, v3 = x - s2, v1 = a1 * (s1 + G * v3), v2 = s2 + G * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; const v = typ === 'bp' ? k * v1 : typ === 'lp' ? v2 : x - k * v1 - v2;
        let e; if (luk) { e = Math.sin(Math.PI * Math.pow(i / n, luk)); e *= e; } else { e = i < na ? a * i / na : a; a *= ra; } if (drz) e *= 1 - glr + glr * Math.sin(6.2832 * drz * i / sr); d[i0 + i] += v * e * sk * g;
      } return this;
    }
    /* gardło: brzęczenie strun głosowych przez samogłoskę (form: [wysokość, ostrość, głośność]); chr: chropowatość, syk: powietrze w głosie, drz: warczenie */
    glos(o, t, g, { f = 200, f2 = f, form = [[700, 6, 1], [1200, 8, .6], [2600, 9, .25]], luk = .6, chr = .02, syk = .1, drz = 0, glr = .6 } = {}) {
      const { d, sr } = this, i0 = o * sr | 0, n = Math.min(d.length - i0, t * sr | 0), F = form.map(([w, q, h]) => { const G = Math.tan(Math.PI * w / sr), k = 1 / q; return { G, k, a: 1 / (1 + G * (G + k)), h, x: 0, y: 0 }; }); let p = 0, j = 0, m = 0;
      for (let i = 0; i < n; i++) { const u = i / n; if (!(i % 90)) j = (Math.random() * 2 - 1) * chr; m += (j - m) * .03; const w = f * Math.pow(f2 / f, u) * (1 + m); p += w / sr; if (p >= 1) p -= 1; const h = w / sr; let v = 2 * p - 1; if (p < h) { const e = p / h; v -= e + e - e * e - 1; } else if (p > 1 - h) { const e = (p - 1) / h; v -= e * e + e + e + 1; } v += (Math.random() * 2 - 1) * syk * 2; let s = 0; for (const q of F) { const v3 = v - q.y, v1 = q.a * (q.x + q.G * v3), v2 = q.y + q.G * v1; q.x = 2 * v1 - q.x; q.y = 2 * v2 - q.y; s += q.k * v1 * q.h; } let e = Math.sin(Math.PI * Math.pow(u, luk)); if (drz) e *= 1 - glr + glr * Math.sin(6.2832 * drz * i / sr); d[i0 + i] += s * e * g * 2; } return this;
    }
    /* szarpnięta struna; jasn 0-1 */
    struna(o, f, t, g, { jasn = .5, f2 = f } = {}) {
      const { d, sr } = this, i0 = o * sr | 0, n = Math.min(d.length - i0, t * sr | 0), N = Math.ceil(sr / Math.min(f, f2)) + 3, b = new Float32Array(N), L0 = sr / f - .5; const q0 = .08 + .6 * jasn; let z = 0, zz = 0, m = 0; for (let i = -60; i < L0; i++) { z += ((Math.random() * 2 - 1) - z) * q0; zz += (z - zz) * q0; if (i >= 0) { b[i] = zz * 1.6 / q0; m += b[i]; } } m /= L0; for (let i = 0; i < L0; i++) b[i] -= m; const q = Math.pow(.001, 1 / (t * f)); let w = Math.ceil(L0), s = 0;
      for (let i = 0; i < n; i++) { const L = sr / (f * Math.pow(f2 / f, i / n)) - .5; let r = w - L; while (r < 0) r += N; const r0 = Math.floor(r), e = r - r0, v = b[r0 % N] * (1 - e) + b[(r0 + 1) % N] * e, y = (v + s) * .5 * q; s = v; b[w] = y; w = (w + 1) % N; d[i0 + i] += v * g * (i < 20 ? i / 20 : 1) * (n - i < 300 ? (n - i) / 300 : 1); } return this;
    }
    /* skrzypienie: trzaski jeden za drugim, coraz szybciej albo wolniej (r ... r2 na sekundę), każdy odbija się w pudle o wysokości f */
    skrzyp(o, t, g, { r = 60, r2 = r, f = 600, f2 = f, c = .02, luk = .8, tab = [[1, 1, 1], [1.8, .5, .7], [3.1, .3, .5]] } = {}) { for (let x = 0; x < t;) { const u = x / t; this.uderz(o + x, f * Math.pow(f2 / f, u), tab, g * Math.sin(Math.PI * Math.pow(u * .96 + .02, luk)) * (.7 + .6 * Math.random()), { t: c, roz: .05 }); x += (.85 + .3 * Math.random()) / (r * Math.pow(r2 / r, u)); } return this; }
    /* n drobnych trzasków rozsypanych w czasie; f, f2: między jakimi wysokościami, gas: im dalej, tym ciszej */
    trzaski(o, t, n, g, { f = 1000, f2 = 3000, q = 3, c = .008, gas = .6, skup = 1 } = {}) { for (let i = 0; i < n; i++) { const u = Math.pow((i + Math.random()) / n, skup); this.szum(o + u * t, c * (.6 + .9 * Math.random()), g * (1 - gas * u) * (.5 + .7 * Math.random()), { f: f * Math.pow(f2 / f, Math.random()), q }); } return this; }
    /* mały pokój albo sala dokoła wszystkiego, co już jest w nagraniu */
    poglos(ile, t, { ciem = .45, pred = .008 } = {}) {
      const { d, sr } = this, N = d.length, w = new Float32Array(N), p = pred * sr | 0; for (const L of [.0253, .0297, .0341, .0389]) { const n = L * sr | 0, b = new Float32Array(n), q = Math.pow(.001, L / t); let j = 0, z = 0; for (let i = p; i < N; i++) { const y = b[j]; z += (y - z) * (1 - ciem); b[j] = d[i - p] + z * q; w[i] += y; if (++j === n) j = 0; } }
      for (const L of [.0051, .0017]) { const n = L * sr | 0, b = new Float32Array(n); let j = 0; for (let i = 0; i < N; i++) { const y = b[j], x = w[i] + y * .6; b[j] = x; w[i] = y - x * .6; if (++j === n) j = 0; } } for (let i = 0; i < N; i++) d[i] += w[i] * ile * .5; return this;
    }
    /* miękkie ściśnięcie całości: głośniejsze wnętrze, bez ostrych szczytów */
    scisk(k) { const { d } = this; let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); if (m) { const q = k / m, z = Math.tanh(k); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * q) / z; } return this; }
    miekko(f) { const { d, sr } = this, a = 1 - Math.exp(-6.2832 * f / sr); let y = 0; for (let i = 0; i < d.length; i++) { y += (d[i] - y) * a; d[i] = y; } return this; }
    /* dwa składniki dźwięku bez końca: wypełniają całe nagranie równo, a falują w rytmie r (pełne okresy w kółku, więc szew się zgadza) */
    wiatr(f, q, g, r, glr) { const { d, sr } = this, k = 1 / q; let s1 = 0, s2 = 0, G = 0, a = 0; for (let i = 0; i < d.length; i++) { const u = 6.28318 * r * i / sr; if (!(i & 63)) { G = Math.tan(Math.PI * f * (1 + .14 * Math.sin(u + f)) / sr); a = 1 / (1 + G * (G + k)); } const v3 = Math.random() * 2 - 1 - s2, v1 = a * (s1 + G * v3), v2 = s2 + G * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; d[i] += k * v1 * g * (1 - glr + glr * Math.sin(u * 2 + f)) * Math.min(9, Math.sqrt(sr / 2 / (1.57 * f * k))) * .62; } return this; }
  }

  /* ---------- instrumenty ---------- */
  const T_DREWNO = [[1, 1, .1], [2.42, .55, .055], [3.9, .32, .035], [5.6, .2, .022], [8.1, .1, .012]];
  const T_STOL = [[1, 1, .11], [1.63, .7, .085], [2.45, .5, .06], [3.7, .35, .04], [5.9, .2, .022]];
  const T_KAMIEN = [[1, 1, .05], [1.47, .8, .045], [2.09, .75, .034], [2.56, .5, .03], [3.73, .45, .02], [5.1, .3, .014]];
  const T_SZKLO = [[1, 1, .3], [2.32, .4, .17], [4.25, .2, .08], [6.6, .08, .04]];
  const drewno = (s, o, f, g, t = 1) => s.uderz(o, f, T_DREWNO, g, { t }).szum(o, .009, g * .5, { f: Math.min(4200, f * 7), q: .8 });
  const stol = (s, o, g, f = 165, t = 1) => s.uderz(o, f, T_STOL, g, { t, mlot: .0012 }).szum(o, .03, g * .45, { f: 620, q: .7 });
  const kam = (s, o, f, g, t = 1) => s.uderz(o, f, T_KAMIEN, g, { t, roz: .05 }).szum(o, .012, g * .55, { f: f * 3.2, q: .9 });
  const szklo = (s, o, f, g, t = 1, mlot = .0006) => s.uderz(o, f, T_SZKLO, g, { t, mlot });
  const papier = (s, o, t, g, f = 2800) => s.szum(o, t, g * .6, { f: f * .8, f2: f * 1.25, f3: f * .9, q: .9, luk: .6 }).trzaski(o, t * .9, Math.ceil(t * 110), g, { f: f * .6, f2: f * 2.2, q: 1.6, c: .006, gas: .4 });
  const liscie = (s, o, t, g) => s.szum(o, t, g * .5, { f: 1500, f2: 2600, f3: 1700, q: .7, luk: .6, drz: 31, glr: .35 }).trzaski(o, t * .9, Math.ceil(t * 70), g, { f: 1300, f2: 3800, q: 1.3, c: .012, gas: .3 });
  const materia = (s, o, t, g, f = 700) => s.szum(o, t, g, { f: f * .5, f2: f * 1.3, f3: f * .45, q: .8, luk: .6 }).szum(o, t, g * .3, { f: f * 3, f2: f * 5, f3: f * 2.4, q: .9, luk: .55, drz: 38, glr: .5 });
  const nuta = i => 293.66 * 2 ** (Math.floor(i / 5) + [0, 2, 4, 7, 9][((i % 5) + 5) % 5] / 12);
  const kal = (s, o, i, g, t = .35) => s.uderz(o, nuta(i), [[1, 1, 1], [2, .16, .5], [5.35, .16, .14], [8.7, .05, .07]], g, { t, mlot: .002, roz: .002 }).szum(o, .012, g * .12, { f: 1500, q: 1 });
  const poz = (s, o, i, g, t = .5) => s.uderz(o, nuta(i), [[1, 1, 1], [2.01, .22, .7], [2.76, .22, .35], [5.4, .09, .15]], g, { t, mlot: .0015, roz: .0015 });
  const mar = (s, o, i, g, t = .25) => s.uderz(o, nuta(i), [[1, 1, 1], [3.93, .3, .32], [9.3, .07, .1]], g, { t, mlot: .003, roz: .002 }).szum(o, .02, g * .1, { f: 900, q: .8 });
  const tafla = (s, o, i, g, t = .4) => s.ton(o, nuta(i), nuta(i), t, g, { luk: .55, vib: 5.5, glab: .004 }).ton(o, nuta(i) * 2.003, nuta(i) * 2.003, t, g * .3, { luk: .5 }); // pocierane szkło
  const chor = (s, o, t, g, l, { ust = 'a', w = 1, luk = .6 } = {}) => { for (const i of l) for (const r of [.996, 1.005]) s.glos(o, t, g / Math.sqrt(l.length), { f: nuta(i) * r, f2: nuta(i) * r * w, luk, chr: .012, syk: .22, form: ust === 'a' ? [[760, 5, 1], [1180, 7, .6], [2700, 8, .22]] : [[380, 4, 1], [820, 6, .5], [2300, 8, .08]] }); return s; };
  const filc = (s, o, f, f2, t, g) => s.ton(o, f, f2, t, g, { typ: 'troj', att: .004, tg: t * .4 }).ton(o, f * 2, f2 * 2, t * .6, g * .35, { att: .004 }).szum(o, .05, g * .25, { f: 480, q: .7, att: .003 }); // bęben z miękką pałką
  const klik = (s, o, g, f = 3200) => s.szum(o, .006, g, { f, q: .7, att: .0002 }).ton(o, f * .8, f * .25, .008, g * .6, { att: .0002 });
  const kop = (s, o, f, f2, t, g) => s.ton(o, f, f2, t, g * .8, { typ: 'mocny', tg: t * .45, att: .001 }).ton(o, f * 3.1, f2 * 3.1, t * .7, g * .5, { typ: 'mocny', tg: t * .3, att: .0008 }); // bas i jego „mięso” wyżej, które słychać z telefonu
  const huk = (s, o, t, g, f = 3000, f2 = 320) => s.szum(o, t, g, { f, f2: Math.sqrt(f * f2), f3: f2, q: .6, typ: 'lp' });
  const swist = (s, o, t, g, f, f2, f3, q = 1, luk = .6) => s.szum(o, t, g, { f, f2, f3, q, luk });
  const T_STAL = [[1, 1, .2], [1.48, .8, .17], [2.17, .7, .12], [2.93, .5, .09], [4.15, .35, .05], [5.7, .25, .03]];
  const sala = (s, ile = .3, t = .3) => s.poglos(ile, t, { ciem: .5, pred: .012 }).scisk(1.6);
  const aura = (s, ile = .22, t = .45) => s.poglos(ile, t, { ciem: .55, pred: .006 });
  const prad = (s, o, t, g, f = 100, w = 2600) => { let x = 0, m = 1; while (x < t) { const d = los(.018, .05), h = g * m * (1 - .5 * x / t); s.glos(o + x, d, h * .7, { f, f2: f * .97, form: [[w * .5, 2, .7], [w, 2, 1], [w * 1.9, 3, .6]], syk: .2, chr: .18, luk: .5 }); for (let y = 0; y < d; y += los(.8, 1.3) / f) if (Math.random() < .5) s.szum(o + x + y, .003, h * los(.5, 1.7), { f: los(1800, 5200), q: .8, att: .0002 }); x += d; m = m > .5 ? los(.08, .3) : los(.75, 1.1); } return s; }; // prąd: brzęczy, rwie się i strzela
  const odlamek = (s, o, f, g) => s.uderz(o, f, [[1, 1, .11], [1.57, .45, .07], [2.13, .25, .04]], g, { mlot: .0003, roz: .03 }).szum(o, .004, g * .4, { f: 6000, q: .8 });
  const lodek = (s, o, f, g) => { for (const d of [0, .009, .021]) s.uderz(o + d, f * los(.85, 1.2), [[1, 1, .045], [1.37, .9, .035], [1.91, .7, .03], [2.64, .5, .02]], g * (1 - d * 20), { mlot: .0003, roz: .06 }).szum(o + d, .008, g, { f: f * 2.2, q: .9 }); return s; };
  const patyk = (s, o, f, g, t = 1) => s.szum(o, .0035, g * 1.1, { f: 3000, q: .6, att: .0001 }).uderz(o, f, [[1, 1, .03], [1.72, .8, .02], [2.63, .6, .014], [4.1, .35, .008]], g, { t, mlot: .0002, roz: .08 }).szum(o, .014 * t, g * .5, { f: f * 1.6, q: 1.1 }); // pęka suche drewno
  const oddech = (s, o, t, g) => s.szum(o, t, g * .7, { f: 620, f2: 820, f3: 980, q: 2.2, luk: 1.25 }).szum(o, t, g * .6, { f: 1250, f2: 1650, f3: 1900, q: 2.6, luk: 1.3 }).szum(o, t, g * .3, { f: 2700, f2: 3200, f3: 3600, q: 1.8, luk: 1.35 }); // powietrze wciągane ustami
  const kosteczka = (s, o, f, g) => s.uderz(o, f, [[1, 1, .035], [2.1, .5, .022], [3.6, .25, .012]], g, { mlot: .001, roz: .04 });
  const tchnienie = (s, T, g, l) => { for (const [f, q, h, n] of l) s.wiatr(f, q, g * h, n / T, .3); return s; }; // szum bez początku i końca; n: ile razy w kółku faluje

  /* ---------- przepisy ---------- */
  const LISTA = {
    ogien: [.48, s => { kop(s, 0, 190, 72, .16, .7); s.szum(0, .36, 1.1, { f: 380, f2: 1700, f3: 420, q: .7, luk: .38, drz: 44, glr: .35 }).trzaski(.02, .28, 9, .9, { f: 1200, f2: 3600, q: 2, c: .014 }); sala(s, .2, .2); }, { g: .0749, war: 3 }], // ryk płomienia
    piorun: [.4, s => { s.ton(0, 100, 100, .34, .6, { typ: 'pila', luk: .5 }).ton(0, 201, 199, .34, .5, { typ: 'pila', luk: .5 }).ton(0, 400, 402, .32, .35, { typ: 'pila', luk: .5, drz: 50, glr: .4 }); s.trzaski(.02, .3, 7, .9, { f: 2200, f2: 5000, q: 1.2, c: .006, gas: .2 }); }, { g: .0698, war: 3, drob: .05 }], // prąd buczy i strzela iskrami
    natura: [.34, s => { drewno(s, 0, 820, .7, .5); drewno(s, .035, 1130, .5, .4); liscie(s, .02, .26, .9); }, { g: .11, war: 3 }], // pęka patyk, szeleszczą liście
    ciern: [.15, s => { swist(s, 0, .07, .8, 1500, 3000, 1500, 1, .8); klik(s, .03, .9, 2100); s.ton(.03, 620, 260, .035, .5, { typ: 'troj' }); }, { g: .0563, war: 3 }],
    zimno: [.42, s => { klik(s, 0, .9, 4600); lodek(s, 0, 1750, .8); for (const [o, f, g] of [[.03, 3350, .55], [.075, 4300, .5], [.12, 3750, .4], [.19, 5100, .3]]) odlamek(s, o + los(0, .014), f * los(.92, 1.08), g); }, { g: .1, war: 3, drob: .04 }], // pęka tafla i dzwonią drobne odłamki
    woda: [.34, s => { s.szum(0, .045, .9, { f: 620, q: .7, att: .003 }).szum(.004, .26, 1, { f: 1000, f2: 2600, f3: 1100, q: .6, luk: .36 }).trzaski(.03, .2, 14, .55, { f: 1500, f2: 4300, q: 1.2, c: .016 }); }, { g: .0682, war: 3, drob: .05 }], // sam plusk
    trucizna: [.44, s => { for (const [o, n, g] of [[0, 1, .8], [.06, 3, .6], [.12, 0, .7], [.18, 2, .5]]) { s.ton(o, nuta(n), nuta(n) * 1.42, .08, g, { att: .006, vib: 24, glab: .05 }); mar(s, o + .01, n - 2, .25, .12); } aura(s, .14, .22); }, { g: .0489, war: 3 }], // miękkie bąble, trochę krzywe
    swiatlo: [.38, s => { tafla(s, 0, 7, .5, .2); poz(s, 0, 8, .45, .15); poz(s, .03, 10, .35, .15); s.szum(0, .18, .18, { f: 3200, f2: 5000, f3: 3600, q: 1.2, luk: .5 }); aura(s, .14, .18); }, { g: .0692, war: 3 }],
    kamien: [.3, s => { kam(s, 0, 320, 1); kam(s, .045, 450, .6); stol(s, 0, .7, 190); s.trzaski(.03, .17, 15, .6, { f: 420, f2: 1500, q: 1.4, c: .016 }); }, { g: .074, war: 2 }], // kamień toczy się po kamieniu
    wiatr: [.5, s => { s.szum(0, .44, .9, { f: 520, f2: 1250, f3: 560, q: .8, luk: .6, drz: 21, glr: .4 }).szum(0, .44, .5, { f: 360, f2: 620, f3: 380, q: 4, luk: .6 }); papier(s, .05, .3, .3, 2600); }, { g: .0911, war: 2 }], // ktoś macha płaszczem
    pnacza: [.25, s => { s.skrzyp(0, .17, .8, { r: 75, r2: 140, f: 640, f2: 860, c: .018 }); liscie(s, .02, .17, .6); }, { g: .0409, war: 2 }], // skręcana lina i liście
    smierc: [2.4, (s, T) => { tchnienie(s, T, .8, [[470, 5, 1, 1], [330, 4, .6, 2], [1150, 3, .16, 3]]); for (let i = 0; i < 15; i++) kosteczka(s, i * T / 15 + los(0, .09), los(560, 980), los(1, 1.9)); }, { g: .0389, war: 3 }], // zimny oddech i ciche kości, bez przerwy
    wybuch: [.8, s => { huk(s, 0, .6, 1.6, 1500, 120); kop(s, 0, 120, 40, .42, 1.6); huk(s, .11, .5, 1.2, 900, 120); s.szum(.05, .6, .7, { f: 300, f2: 220, f3: 140, q: .7, drz: 11, glr: .45 }); s.scisk(2.4); s.poglos(.45, .6, { ciem: .7, pred: .03 }); }, { g: .0777, war: 3, wys: .2, drob: .05 }], // grzmot: dwa niskie huki i echo
    pek: [.11, s => { patyk(s, 0, los(480, 580), 1, 1.5); s.szum(0, .02, .5, { f: 700, q: .8 }); }, { g: .0189, war: 4, wys: .15, gl: 1, drob: .07 }], // łamie się gruba gałąź
    rozpad: [.42, s => { for (const [o, f, g] of [[0, 620, .8], [.085, 540, 1], [.17, 460, 1.2]]) { patyk(s, o + los(0, .01), f * los(.93, 1.07), g, 1.5); s.szum(o, .03, g * .5, { f: 800, q: .8 }); } s.trzaski(.19, .17, 8, .35, { f: 1000, f2: 2600, q: 2, c: .01 }); }, { g: .0358, war: 4, wys: .15, gl: 1, drob: .06 }], // trzy trzaski łamanej gałęzi i drzazgi
    tarcza: [.2, s => { klik(s, 0, 1.2, 2800); s.uderz(0, 540, T_STAL, .8, { t: .45 }); kop(s, 0, 230, 120, .07, .9); sala(s, .15, .15); }, { g: .0758, war: 2 }], // miecz o tarczę
    bol: [.24, s => { klik(s, 0, 1, 1700); kop(s, 0, 260, 72, .12, 1.3); s.glos(.012, .13, 1, { f: 230, f2: 125, form: [[640, 4, 1], [1100, 6, .6]], syk: .12, luk: .4 }); sala(s, .1, .12); }, { g: .0684, war: 3 }],
    ratunek: [.48, s => { for (let i = 0; i < 6; i++) s.struna(i * .02, nuta(2 + i), .2, .55, { jasn: .5 }); tafla(s, .05, 7, .4, .22); tafla(s, .07, 10, .25, .2); aura(s, .16, .2); }, { g: .123, war: 1 }], // harfa w górę i szklana bańka
    moneta: [.14, s => { klik(s, 0, .5, 3400); s.ton(0, 990, 985, .05, .5, { typ: 'troj' }).ton(.035, 1480, 1475, .085, .55, { typ: 'troj' }).uderz(.035, 2960, T_STAL, .12, { t: .25 }); }, { g: .117, war: 3, drob: .01 }],
    kulka: [.11, s => { s.ton(0, nuta(4), nuta(7), .045, .7, { att: .003, tg: .03 }); kal(s, .006, 7, .4, .08); }, { g: .0331, war: 1, gama: .5, drob: .003 }],
    terkot: [.075, s => { klik(s, 0, .9, 2300); s.uderz(0, 1150 * los(.97, 1.03), [[1, 1, .03], [1.71, .55, .02], [2.63, .35, .014]], .9, { mlot: .0003 }); s.uderz(.0015, 430, [[1, .8, .045], [2.2, .3, .02]], .7); }, { g: .05, war: 5, wys: .45, gl: 1.3, drob: .035 }], // języczek wskaźnika odskakuje od kołka na kole; k: im wolniej się kręci, tym głośniej i niżej
    kafel: [.13, s => { kal(s, 0, [5, 7, 8, 10, 6, 9][Math.floor(los(0, 6))], .8, .09); s.szum(0, .025, .15, { f: 620, q: .9, att: .003 }); }, { g: .00531, war: 6, drob: .003 }], // układana mapa gra sobie cichą melodyjkę
    zryw: [.34, s => { materia(s, 0, .3, 1, 760); }, { g: .031, war: 3 }],
    dar: [.72, s => { drewno(s, 0, 300, .25, .4); for (const [o, n] of [[0, 2], [.11, 3], [.22, 5]]) s.uderz(o, nuta(n), [[1, 1, .42], [3.95, .35, .12], [9.1, .1, .04]], .8, { mlot: .0012 }).szum(o, .012, .25, { f: 1900, q: .9 }); szklo(s, .32, nuta(10), .22, 1); }, { g: .0741, war: 1 }], // drewniane cymbałki
    ciernie: [.46, s => { s.skrzyp(0, .38, .7, { r: 34, r2: 70, f: 620, f2: 820, c: .024 }); liscie(s, .02, .36, .35); for (let i = 0; i < 3; i++) drewno(s, los(.08, .34), los(900, 1500), .4, .3); }, { g: .0224, war: 1 }], // gałęzie się splatają
    warkot: [.3, s => { s.glos(0, .27, 1, { f: 104, f2: 84, form: [[340, 2, 1], [700, 3, .55], [1300, 4, .12]], syk: .18, drz: 25, glr: .5, chr: .05, luk: .7 }); s.miekko(1500); }, { g: .0371, war: 2, drob: .06 }], // niski, okrągły pomruk
    rechot: [.28, s => { for (const o of [0, .13]) s.skrzyp(o, .095, 1, { r: 75, r2: 105, f: 480, f2: 640, c: .016, luk: .7 }); }, { g: .0141, war: 3 }], // drewniana żabka z patyczkiem
    kwak: [.34, s => { for (const [o, f] of [[0, 330], [.16, 295]]) s.glos(o, .115, 1, { f: f * 1.1, f2: f * .82, form: [[880, 7, 1], [1500, 8, .8], [2900, 8, .3]], syk: .12, luk: .5, chr: .04 }); }, { g: .0251, war: 1 }], // wabik na kaczki
    szop: [.36, s => { for (const [o, f] of [[0, 560], [.065, 700], [.13, 610], [.215, 760]]) s.glos(o, .055, .9, { f: f * los(.95, 1.05), f2: f * .74, form: [[900, 3, 1], [2100, 5, .6]], syk: .25, drz: 62, glr: .45, chr: .05 }); for (const o of [.02, .11, .2, .28]) drewno(s, o, los(900, 1200), .16, .3); }, { g: .029, war: 2 }], // terkotanie i pazurki po blacie
    klatwa: [1.05, s => { chor(s, 0, .85, .9, [-3, -1], { ust: 'u', w: .84, luk: .5 }); for (const [o, n] of [[0, 3], [.14, 2], [.28, 1], [.44, -1]]) s.ton(o, nuta(n), nuta(n) * .955, .34, .3, { att: .008, vib: 7, glab: .012 }); aura(s, .3, .5); }, { g: .0178, war: 1 }], // chór i cztery nuty, które się osuwają
    bossPada: [1.35, s => { stol(s, 0, 1, 110, 1.5); kam(s, 0, 240, .9, 1.6); s.skrzyp(.05, .36, .35, { r: 34, r2: 60, f: 420, f2: 300, c: .03 }); for (let i = 0; i < 9; i++) kam(s, .1 + i * .045 + los(0, .03), los(420, 980), .42, .8); stol(s, .46, 1.3, 92, 1.8); kam(s, .47, 190, 1, 1.8); s.szum(.46, .4, .8, { f: 900, f2: 420, f3: 200, q: .6 }); for (let i = 0; i < 8; i++) kam(s, .56 + i * .06 + los(0, .03), los(450, 1200), .5 - i * .05, .7); }, { g: .163, war: 1 }], // wali się kamienny posąg
    gasnie: [1, s => { s.szum(0, .8, .5, { f: 3000, f2: 1900, f3: 800, q: .9, luk: .4 }); for (const [i, n] of [12, 10, 9, 7, 5, 3].entries()) poz(s, .02 + i * .095, n, .42 - i * .045, .26); aura(s, .28, .45); }, { g: .0654, war: 1 }], // iskierki spadają i cichną
    wdech: [1.12, s => { for (const [o, t, f] of [[0, .4, 190], [.48, .56, 215]]) { oddech(s, o, t, .55); s.glos(o + .03, t - .08, .5, { f, f2: f * 1.28, form: [[760, 5, 1], [1220, 6, .6], [2600, 7, .2]], syk: .55, luk: 1.1, chr: .05 }); } }, { g: .025, war: 1, drob: .04 }], // dwa wdechy z głosem: „a… a…”
    kuje: [.38, s => { klik(s, 0, 1.4, 3800); s.uderz(0, 930, T_STAL, 1, { t: 1 }); kop(s, 0, 200, 85, .12, 1); sala(s, .22, .25); }, { g: .117, war: 2 }], // wielkie kowadło
    nk_syk: [.45, s => { s.szum(0, .42, 1, { f: 2400, f2: 4300, f3: 2900, q: 1.1, luk: .7, drz: 26, glr: .4 }); }, { g: .0295, war: 1 }],
    nk_klap: [.15, s => { s.szum(0, .05, 1, { f: 900, q: .7 }); drewno(s, 0, 270, .8, .7); drewno(s, .022, 410, .4, .4); }, { g: .0617, war: 2 }], // zatrzaśnięta księga
    nk_mlask: [.24, s => { s.trzaski(0, .07, 6, .9, { f: 700, f2: 1900, q: 1.6, c: .012, gas: .5 }).szum(0, .07, .8, { f: 520, f2: 900, q: 1.6, luk: .5 }); s.szum(.1, .06, .9, { f: 1300, f2: 560, q: 2.4, luk: .6 }); s.ton(.135, 300, 520, .045, .55, { att: .006 }); }, { g: .0161, war: 3, drob: .08 }], // gryzie coś chrupkiego i mlaska zamkniętą paszczą
    nk_uderz: [.44, s => { for (let i = 0; i < 8; i++) poz(s, i * .016, 15 - i * 1.5 | 0, .4, .14); filc(s, .02, 220, 110, .18, .7); chor(s, 0, .22, .4, [0, 3], { luk: .4 }); aura(s, .18, .25); }, { g: .104, war: 1 }],
    nk_dzwonek: [.5, s => { poz(s, 0, 8, .7, .34); poz(s, .075, 10, .55, .34); aura(s, .22, .35); }, { g: .0733, war: 1, drob: .002 }],
    nk_szarp: [.2, s => { klik(s, 0, 1.2, 1600); kop(s, 0, 170, 55, .1, 1.4); s.uderz(0, 410, T_STAL, .4, { t: .35 }); s.skrzyp(.02, .08, .6, { r: 130, r2: 60, f: 900, f2: 650, c: .012 }); sala(s, .12, .12); }, { g: .0248, war: 2 }], // żelazny hamulec
    nk_pek: [.18, s => { klik(s, 0, 2, 3000); s.szum(0, .05, 1.5, { f: 2200, f2: 1200, q: .5 }); kop(s, 0, 360, 90, .07, 1); sala(s, .22, .16); }, { g: .169, war: 3 }],
    nk_babel: [.28, s => { s.ton(0, nuta(5), nuta(10), .1, .8, { att: .008 }); s.ton(.07, nuta(8), nuta(12), .08, .5, { att: .005 }); kal(s, 0, 5, .25, .1); aura(s, .15, .22); }, { g: .0221, war: 3 }],
    nk_oddech: [.55, s => { chor(s, 0, .36, .7, [2, 5], { luk: .7, w: 1.06 }); for (let i = 0; i < 5; i++) s.ton(.03 + i * .055, nuta(2 + i) * .85, nuta(2 + i) * 1.2, .06, .3, { att: .005 }); s.szum(0, .36, .3, { f: 700, f2: 1300, f3: 1000, q: 1.4, luk: .7 }); aura(s, .15, .22); }, { g: .035, war: 1 }],
    nk_brak: [.48, s => { for (const [o, n] of [[0, 2], [.17, 1]]) { s.ton(o, nuta(n), nuta(n) * .97, .18, .8, { att: .012 }); s.ton(o, nuta(n + 5), nuta(n + 5) * .97, .12, .25, { att: .012 }); } aura(s, .2, .3); }, { g: .0208, war: 1 }], // serduszko
    nk_prad: [.11, s => { for (let i = 0; i < 4; i++) poz(s, i * .013, i % 2 ? 11 : 13, .5, .04); s.trzaski(0, .04, 3, .4, { f: 3000, f2: 5000, q: 2, c: .005 }); }, { g: .0108, war: 3 }],
    nk_wicher: [3, s => { s.szum(0, 2.9, 1, { f: 260, f2: 820, f3: 330, q: 2, luk: .8, drz: .9, glr: .15 }).szum(.1, 2.5, .5, { f: 2100, f2: 3800, f3: 2400, q: .8, luk: .7, drz: 7, glr: .3 }).trzaski(.3, 2, 60, .12, { f: 2600, f2: 6000, q: 1.5, c: .01, gas: 0 }); materia(s, .5, 1.6, .25, 420); }, { g: .0316, war: 1 }], // wiatr z piaskiem
    nk_hop: [.38, s => { s.ton(0, nuta(-2), nuta(5), .24, .9, { att: .006, tg: .2, typ: 'troj' }).ton(0, nuta(3), nuta(10), .2, .25, { att: .006, tg: .2 }); mar(s, 0, -2, .5, .15); aura(s, .18, .3); }, { g: .0596, war: 2 }],
    nk_zar: [.78, s => { swist(s, 0, .68, .7, 700, 2600, 1400, .7, .6); s.ton(0, 70, 60, .6, .3, { typ: 'mocny', luk: .7, drz: 21 }); for (let i = 0; i < 6; i++) { const o = .02 + i * .1 + los(0, .05); klik(s, o, .8, los(1400, 2600)); kam(s, o, los(420, 900), .8, .7); } sala(s, .18, .2); }, { g: .0328, war: 2 }], // ziemia pęka
    nk_plusk: [.46, s => { klik(s, 0, .7, 1500); kop(s, 0, 170, 48, .2, 1); huk(s, 0, .3, 1.5, 2600, 260); s.szum(.01, .3, .9, { f: 500, f2: 1700, f3: 420, q: 1.2, luk: .35 }).trzaski(.06, .26, 12, .8, { f: 1300, f2: 3800, q: 1.6, c: .016 }); sala(s, .2, .22); }, { g: .0381, war: 2 }], // lawa chlapie
    nk_chrap: [.66, s => { s.glos(0, .58, .8, { f: 72, f2: 58, form: [[330, 3, 1], [820, 4, .5], [1700, 5, .2]], syk: .7, drz: 27, glr: .5, chr: .1, luk: .8 }); }, { g: .0319, war: 2 }]
  };

  /* ---------- nagrania ---------- */
  const ZAP = {}, ZAKLADKA = .25; let NIC = null; // ZAP: gotowe nagrania każdego dźwięku, NIC: kółko nici śmierci; dźwięk bez końca zachodzi na siebie na tyle sekund
  const czest = () => Math.min(48000, AC.sampleRate); // są urządzenia z 96 kHz: dwa razy więcej pamięci i nic więcej do usłyszenia
  function nagranie(d, N, sr, rowno) { let m = 0; for (let i = 0; i < N; i++) m = rowno ? m + d[i] * d[i] : Math.max(m, Math.abs(d[i])); if (rowno) m = Math.sqrt(m / N) * 6; /* rowno: liczy się średnia, a nie najgłośniejszy stuk, więc dźwięk bez końca jest za każdym razem tak samo głośny */ const b = AC.createBuffer(1, N, sr), c = b.getChannelData(0); for (let i = 0; i < N; i++) c[i] = d[i] / (m || 1); return b; }
  function licz(n) { // jedna nowa wersja dźwięku n; cichy koniec nagrania jest obcięty
    const [sek, rob] = LISTA[n], sr = czest(), s = new Masa(sek, sr); rob(s, sek); const { d } = s; let m = 0, N = d.length; for (const v of d) m = Math.max(m, Math.abs(v)); while (N > 400 && Math.abs(d[N - 1]) < m * .0015) N--; const k = Math.min(N, sr * .012 | 0); for (let i = 0; i < k; i++) d[N - 1 - i] *= i / k; const l = ZAP[n] ||= []; l.push(nagranie(d, N, sr)); return l;
  }
  function kolko() { // nić śmierci: koniec przechodzi płynnie w początek
    const [T, rob] = LISTA.smierc, sr = czest(), s = new Masa(T + ZAKLADKA, sr), N = T * sr | 0, k = ZAKLADKA * sr | 0; rob(s, T); const { d } = s; for (let i = 0; i < k; i++) { const u = i / k * Math.PI / 2; d[i] = d[i] * Math.sin(u) + d[N + i] * Math.cos(u); } return NIC = nagranie(d, N, sr, 1);
  }
  const bezKonca = n => n === 'smierc';
  function graj(n, k = 1) {
    const { g, wys = .3, gl = .8, gama = 0, drob = .02 } = LISTA[n][2], l = ZAP[n] || licz(n), i = l.length > 1 ? ((l.ost || 0) + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length : 0, s = AC.createBufferSource(), a = AC.createGain(), sila = Math.max(.05, k); l.ost = i; s.buffer = l[i];
    s.playbackRate.value = gama ? 2 ** (Math.round(-Math.log2(sila) * gama * 5) * 2.4 / 12) : sila ** -wys * (1 + (Math.random() * 2 - 1) * drob); a.gain.value = g * wzm * sila ** gl; s.connect(a).connect(GD); s.onended = () => a.disconnect(); s.start();
  }
  function jedna(k = 1) { // nić śmierci raz: kość na stole, czar, wsunięty kryształ
    const b = NIC || kolko(), n = AC.currentTime, s = AC.createBufferSource(), a = AC.createGain(), G = LISTA.smierc[2].g * 1.5 * wzm * k ** .8; s.buffer = b; a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(G, n + .05); a.gain.setValueAtTime(G, n + .16); a.gain.setTargetAtTime(0, n + .16, .07); s.connect(a).connect(GD); s.onended = () => a.disconnect(); s.start(n, los(0, 1.8)); s.stop(n + .6);
  }

  /* ---------- szykowanie w spokojnych chwilach ---------- */
  const tuNk = () => { const k = typeof S !== 'undefined' && S && S.nk && S.nk.kr; return k && k.dzwieki ? Object.keys(k.dzwieki).map(n => 'nk_' + n) : null; };
  function brakuje() { // co następne: najpierw po jednej wersji wszystkiego, potem reszta
    const t = tuNk() || [], l = Object.keys(LISTA).filter(n => !bezKonca(n) && (n.slice(0, 3) !== 'nk_' || t.includes(n))); if (!NIC && ZAP.zimno) return 'smierc'; for (let i = 0; i < 9; i++) for (const n of l) if ((ZAP[n] || []).length <= i && i < (LISTA[n][2].war || 3)) return n; return null;
  }
  const spokojnie = () => { // nikt nie walczy i nic się akurat nie toczy po stole
    if (!AC || AC.state !== 'running' || AC.currentTime < 1.5 || schowana() || wczytuje) return false; if (!S || !$('start').hidden || tryb === 'wybor' || tryb === 'pauza' || pauza) return true;
    if (tryb !== 'gra') return tryb !== 'stolik' && tryb !== 'kram'; const p = S.mapa[S.nr]; return !S.koniec && !S.pokaz && !(p && p.stan === 'walka' && !p.ognisko) && !S.wrogowie.some(w => !w.pada && !w.kukla);
  };
  function szykuj() {
    if (typeof gra_dzw === 'undefined' /* gra.js jeszcze się wczytuje */ || !gra_dzw || !spokojnie()) return; const t = tuNk(); if (t && t.length) for (const n in ZAP) if (n.slice(0, 3) === 'nk_' && !t.includes(n)) delete ZAP[n]; // poprzednia kraina
    const n = brakuje(); if (n === 'smierc') kolko(); else if (n) licz(n);
  }
  setInterval(szykuj, 160);

  /* ---------- nić śmierci ---------- */
  const P = { s: null, g: null, ac: null, cel: 0, pusto: 0 }; // s: grające kółko, cel: dokąd idzie jego głośność, pusto: od kiedy jest cicho
  const widac = l => (l || []).some(s => s.typ === 'smierc' && s.id < 900 && s.cel && !s.cel.pada && s.t < s.d - .2); // tak samo liczy rysPromien; od 900 są czary, a nie różdżka
  function chce() { // 1: mój promień, ciszej: tylko drugiego maga
    if (!gra_dzw || !S || tryb !== 'gra' || pauza || wczytuje || S.koniec || S.stoj || Duo.milczy || !$('start').hidden || !$('egz').hidden) return 0; if (!S.mag.pada && widac(S.smugi)) return 1; return Duo.trwa && Duo.druh && !Duo.druh.pada && Duo.widok && widac(Duo.widok.smugi) ? .6 : 0;
  }
  function utnij() { if (P.s && P.ac === AC) try { P.s.stop(); } catch (e) {} P.s = null; P.cel = 0; } // od razu: karta znika z ekranu
  function promien() {
    if (P.s && P.ac !== AC) P.s = null; const c = chce(); if (!AC || AC.state !== 'running') return; const t = AC.currentTime;
    if (c && !P.s) { const s = P.ac === AC && P.g ? P.g : AC.createGain(), q = AC.createBufferSource(); P.ac = AC; P.g = s; s.gain.cancelScheduledValues(t); s.gain.setValueAtTime(0, t); s.connect(GD); q.buffer = NIC || kolko(); q.loop = true; q.connect(s); q.start(t, los(0, 2)); q.onended = () => { q.disconnect(); if (!P.s) s.disconnect(); }; P.s = q; P.cel = 0; }
    if (P.s && c !== P.cel) { P.cel = c; P.g.gain.cancelScheduledValues(t); P.g.gain.setTargetAtTime(c * LISTA.smierc[2].g, t, c ? .07 : .05); P.pusto = t; } // wchodzi i gaśnie miękko, bez trzasku
    if (P.s && !P.cel && t - P.pusto > .7) { P.s.stop(); P.s = null; }
  }

  const tabela = Object.fromEntries(Object.keys(LISTA).map(n => [n, bezKonca(n) ? jedna : k => { graj(n, k); }]));
  return { tabela, LISTA, szykuj, promien, utnij, chce, P, brakuje, licz, kolko, ZAP, get NIC() { return NIC; }, get pamiec() { return [...Object.values(ZAP).flat(), NIC].reduce((a, b) => a + (b ? b.length * 4 : 0), 0); } };
})();
