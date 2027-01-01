// Gracze do mierzenia trudności: cała Przygoda od wstępu, z prawdziwym umieraniem. Wkleja się do gry po cala_podroz.js (stamtąd bierze kramBot i srodekBot), uruchamia balans.mjs.
// Ręka i głowa są osobno, żeby było wiadomo, skąd bierze się różnica: dobra ręka ze słabym układem to inny gracz niż słaba ręka z mocnym.
window.REKI = { // co: co ile sekund podejmuje decyzję; reakcja: po ilu sekundach widzi zagrożenie; slepy: jakiej części nie zauważa wcale; wyprz: na ile sekund naprzód patrzy; zapas: o ile szerzej omija; dystans: ile miejsca chce mieć do potwora; stoi: chęć stania w miejscu; drzy: niecelność palca (radiany); blaka: jak często idzie bez sensu; ped: jak niechętnie zmienia kierunek; srodek: jak mocno trzyma się środka areny
  dziecko: { co: .34, reakcja: .62, slepy: .62, wyprz: .3, zapas: 3, dystans: 40, stoi: 20, drzy: .5, blaka: .28, ped: 14, srodek: .07 },
  sredni: { co: .26, reakcja: .46, slepy: .54, wyprz: .35, zapas: 6, dystans: 50, stoi: 17, drzy: .38, blaka: .22, ped: 18, srodek: .07 },
  autor: { co: .18, reakcja: .34, slepy: .45, wyprz: .4, zapas: 8, dystans: 60, stoi: 14, drzy: .28, blaka: .18, ped: 21, srodek: .07 }, // dopasowany do zapisanych walk autora w Jaskini i na Cmentarzu (balans.mjs wzor)
  dobry: { co: .14, reakcja: .27, slepy: .25, wyprz: .62, zapas: 11, dystans: 80, stoi: 11, drzy: .17, blaka: .09, ped: 21, srodek: .08 }, // w połowie drogi od autora do mistrza; nie gra, jeśli się o niego nie poprosi (--kto dobry)
  mistrz: { co: .1, reakcja: .2, slepy: .08, wyprz: .8, zapas: 14, dystans: 100, stoi: 8, drzy: .08, blaka: .02, ped: 21, srodek: .1 }
};
window.GLOWY = { // rez: ile na targu zostawia na kupca, który stoi zaraz obok (1 = cena jednej rzeczy); uklad: ile układów porównuje w głowie, zanim wybierze (0: tylko wkłada w puste miejsca); laczy: jak często widzi parę do połączenia; przerzuca: jak często przerzuca kości; sklep: do ilu kupców na dziesięciu wchodzi; gry: ile razy najwyżej gra u jednego; zet: ile żetonów daje mu jedna gra; pod: statystyka, pod którą się ubiera; czar: po ilu sekundach od naładowania rzuca czar ze środka; czarN: jaką część naładowań w ogóle zauważa
  dziecko: { rez: 0, uklad: 0, laczy: .5, przerzuca: 0, sklep: 7, gry: 2, zet: 3.5, czar: 5, czarN: .5 },
  sredni: { rez: .5, uklad: 2, laczy: .85, przerzuca: .4, sklep: 8, gry: 2, zet: 5, czar: 3, czarN: .8 },
  autor: { rez: 1, uklad: 5, laczy: 1, przerzuca: .5, sklep: 9, gry: 2, zet: 6, czar: 1.6, czarN: 1 },
  dobry: { rez: 1, uklad: 20, laczy: 1, przerzuca: .6, sklep: 10, gry: 4, zet: 7, pod: 'sila', czar: .8, czarN: 1 },
  mistrz: { rez: 1.2, uklad: 60, laczy: 1, przerzuca: .7, sklep: 10, gry: 9, zet: 8, pod: 'sila', czar: .2, czarN: 1 }
};
(() => { // rysowanie i dźwięk nic nie zmieniają w walce, a zabierają dziewięć dziesiątych czasu
  const cisza = () => { window.requestAnimationFrame = () => 0; window.rysuj = window.dzw = window.guziki = () => {}; };
  const losy = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const DT = 1 / 60, H = [.08, .18, .3, .45, .62, .8]; let R = Math.random;

  /* ---------- ręka: dokąd iść w walce ---------- */
  function reka(h, wid) {
    const p = S.mapa[S.nr], m = S.mag, U = PDR.egz && window.OKOLICA ? OKOLICA(h, wid) : null /* Egzamin: mechaniki krain i magów (balans_egz.js); w Przygodzie nic nie zmienia */, v = 178 * (S.lepi || 1) * (1 + rz('krok') / 100) * (U ? U.szyb : 1), zas = U ? U.zas : 235, dys = U ? U.dys : h.dystans;
    const widzi = (o, malo = 1) => { let q = wid.get(o); if (!q) wid.set(o, q = { od: S.t + h.reakcja * (.75 + R() * .5), nie: R() < h.slepy * malo }); return !q.nie && S.t >= q.od; };
    if (R() < h.blaka) { const a = R() * 2 * PI; return [cos(a), sin(a)]; }
    const wr = S.wrogowie.filter(w => !w.pada && !w.ukr && w.t > .2), kul = S.kulki.filter(k => widzi(k) && hypot(k.x - m.x, k.y - m.y) < 300), pola = S.kregi.filter(k => k.t >= 0 && (k.typ === 'uwaga' || k.typ === 'pas') && widzi(k, .6)), sieci = S.sieci.filter(q => q.t > -.3 && q.d - q.t > .3 && widzi(q)), skok = wr.filter(w => w.skacze && widzi(w.skacze, .7)), S_ = H.filter(s => s <= h.wyprz + .01);
    let nb = -1e9, naj = [0, 0];
    for (let q = 0; q <= 16; q++) {
      const a = q / 16 * 2 * PI, cx = q === 16 ? 0 : cos(a), cy = q === 16 ? 0 : sin(a); let o = q === 16 ? U ? U.stoi : h.stoi : 0, dalej = 1, X = m.x, Y = m.y, bylo = 0;
      if (q < 16) { if (!wolno(m.x + cx * 26, m.y + cy * 26)) continue; if (!wolno(m.x + cx * 58, m.y + cy * 58)) o -= 26; if (wid.kier) o += h.ped * (cx * wid.kier[0] + cy * wid.kier[1]); }
      for (const s of S_) {
        const x = m.x + (U ? U.dokad(cx, U.dx, U.vx, v, s) : cx * v * s), y = m.y + (U ? U.dokad(cy, U.dy, U.vy, v, s) : cy * v * s); if (dalej && (q === 16 || wolno(x, y))) { X = x; Y = y; } else dalej = 0; // przed ścianą staje
        for (const k of kul) { const d = hypot(X - k.x - k.vx * s, (Y - k.y - k.vy * s) * FL); if (d < 30) o -= 260 * (1.2 - s); else if (d < 30 + h.zapas) o -= 70 * (1.2 - s); }
        for (const w of wr) { const c = w.skacze && skok.includes(w) ? w.skacze : w, d = hypot(X - c.x, (Y - c.y) * FL) - (w.r + m.r) * .88; if (d < 4) o -= 150 * (1.2 - s); bylo += d < dys ? (dys - d) * .5 : 0; }
      }
      o -= bylo; const kon = S_[S_.length - 1];
      for (const k of pola) { // liczy się miejsce, w którym mag będzie w chwili ciosu
        const zost = max(0, k.d - k.t), s = min(kon, zost), x = dalej ? m.x + (U ? U.dokad(cx, U.dx, U.vx, v, s) : cx * v * s) : X, y = dalej ? m.y + (U ? U.dokad(cy, U.dy, U.vy, v, s) : cy * v * s) : Y; let g = 0;
        if (k.typ === 'uwaga') g = k.r + 14 + h.zapas - hypot(x - k.x, (y - k.y) * FL); else { const a_ = x - k.x, b_ = y - k.y, w = a_ * cos(k.kat) + b_ * sin(k.kat), e = abs(a_ * sin(k.kat) - b_ * cos(k.kat)); g = w > -20 && w < k.dl + 24 ? k.szer + 12 + h.zapas - e : 0; }
        if (g > 0) o -= (140 + g * 3) * (zost < 1 ? 1 : .5);
      }
      for (const z of sieci) if (hypot(X - z.x, (Y - z.y) * FL) < z.r + 10) o -= 45;
      const bl = wr.reduce((a, w) => min(a, odl(w, { x: X, y: Y })), 999); if (wr.length && bl > zas) o -= (bl - zas) * .8; // dalej różdżki nie sięgają
      if (U) o -= U.kara(X, Y); o -= hypot(X - p.sr.x, (Y - p.sr.y) * 1.4) * h.srodek; if (o > nb) { nb = o; naj = [cx, cy]; }
    }
    wid.kier = naj[0] || naj[1] ? naj : null; if (!wid.kier) return naj; const d = (R() + R() - 1) * h.drzy, c = cos(d), s = sin(d); return [naj[0] * c - naj[1] * s, naj[0] * s + naj[1] * c];
  }

  /* ---------- głowa: stół z kośćmi ---------- */
  function glowaUklad(g) { // porównuje kilka układów i bierze najmocniejszy; im więcej porównuje, tym bliżej najlepszego
    const M = Kosci.otwarteM(), K = PDR.kosci, teraz = [...M.map(Kosci.co), ...K.pol], licz = l => Kosci.moc({ r: [0, 1, 2].slice(0, PDR.roz).map(i => l[M.indexOf('r' + i)] || null), m: [0, 1, 2].slice(0, PDR.ob).map(i => l[M.indexOf('m' + i)] || null) }) + Kosci.czarM(M, l);
    if (!g.uklad) { for (const q of M) { const i = K.pol.length ? floor(R() * K.pol.length) : -1; if (i < 0) break; if (!Kosci.co(q)) Kosci.wstaw(q, K.pol.splice(i, 1)[0]); else if (K.pol[i][1] > Kosci.co(q)[1] && R() < .5) { const b = Kosci.co(q); Kosci.wstaw(q, K.pol[i]); K.pol[i] = b; } } return 1; } // dziecko wkłada w puste miejsca i czasem wymienia na większy
    let naj = teraz, s0 = M.some((q, i) => !teraz[i]) ? -1 : licz(teraz); for (let n = 0; n < g.uklad; n++) { const l = teraz.filter(Boolean).map(x => [x, R() + x[1] * .8]).sort((a, b) => b[1] - a[1]).map(x => x[0]); const cz = l.splice(0, M.length); while (cz.length < M.length) cz.push(null); for (let i = 0; i < PDR.roz; i++) if (!cz[i]) { const j = cz.findIndex((x, j) => x && j >= PDR.roz); if (j > 0) { cz[i] = cz[j]; cz[j] = null; } } /* na wierzchu leżą te najsilniejsze, ale kolejność miejsc jest przypadkowa */
      const t = Kosci.tas(cz.filter(Boolean), R), u = M.map((_, i) => t[i] || null), s = licz(u); if (s > s0) { s0 = s; naj = [...u, ...l]; } }
    if (g.uklad > 40) { const pr = [M.map(Kosci.co), [...K.pol]]; Kosci.najmocniej(); const t = [...M.map(Kosci.co), ...K.pol]; if (licz(t) >= s0) return 1; M.forEach((q, i) => Kosci.wstaw(q, pr[0][i])); K.pol = pr[1]; }
    M.forEach((q, i) => Kosci.wstaw(q, naj[i] || null)); K.pol = naj.slice(M.length).filter(Boolean); return 1;
  }
  function stol(g) {
    const T = Stolik._, ru = n => { for (let i = 0; i < n && Stolik.v; i++) T.ruch(1 / 30); }, D = () => { $('sk_dalej').disabled = false; Stolik.dalej(); }; ru(20);
    for (let n = 0; n < 60 && Stolik.v; n++) {
      const v = Stolik.v, f = v.faza;
      if (f === 'kubek') { D(); ru(20); } else if (f === 'wybor') { const zle = g.madry && v.ko.filter(g.madry); if (zle ? zle.length : R() < g.przerzuca && v.ko.length) { for (const o of zle || v.ko) if (zle || R() < .5) T.stuknij({ k: o }); ru(5); D(); ru(90); if (Stolik.v && Stolik.v.faza === 'wybor') { D(); ru(30); } } else { D(); ru(30); } }
      else if (f === 'polka') {
        ru(60); const poz = new Set(); // par, których nie zauważył, nie ogląda drugi raz przy tym samym stole
        for (let q = 0; q < 60 && Stolik.v; q++) { let ok = 0; const P = Stolik.v.pol, G = ['r0', 'r1', 'r2', 'm0', 'm1', 'm2'], proba = (s, d, k) => { if (T.akcja(s, d) !== 'lacz' || poz.has(k)) return 0; if (R() > g.laczy) { poz.add(k); return 0; } return T.wykonaj(s, d); };
          out: for (const o of P) { for (const m of G) if (ok = proba({ o }, { g: m }, m + o.x)) break out; for (const e of P) if (e !== o && (ok = proba({ o }, { o: e }, '' + o.x))) break out; } ru(40); if (!ok) break; }
        T.przestaw(() => glowaUklad(g)); ru(120); D(); ru(10); if (Stolik.v && Stolik.v.faza === 'polka') { D(); ru(30); }
      } else ru(40); if (tryb !== 'stolik') return;
    } throw new Error('stół stanął: ' + (Stolik.v && Stolik.v.faza));
  }

  /* ---------- droga między walkami ---------- */
  function droga(c, gest) {
    const m = S.mag, q = [[0, 0]], z = new Map([['0,0', null]]); let naj = q[0], nd = 1e9;
    for (let i = 0; i < q.length && i < 2600; i++) { const [a, b] = q[i], d = hypot(m.x + a * gest - c.x, m.y + b * gest - c.y); if (d < nd) { nd = d; naj = q[i]; if (d < gest) break; } for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [a + e, b + f], k = n.join(); if (z.has(k) || !wolno(m.x + n[0] * gest, m.y + n[1] * gest)) continue; z.set(k, q[i]); q.push(n); } }
    const r = []; for (let n = naj; n; n = z.get(n.join())) r.unshift({ x: m.x + n[0] * gest, y: m.y + n[1] * gest }); return r;
  }

  const rezT = g => { const T = S.zdob && S.zdob.targ; if (!T) return 0; const p = S.mapa[S.nr], k = p.boss ? (SKLEPY[PDR.kr + 1] || []).includes(0) : SKLEPY[PDR.kr].includes(p.nr + 1); return k ? Math.round((g.rez ?? 1) * 2 * CENY_K[PDR.kr + (p.boss ? 1 : 0)]) : 0; }; // targ: ile monet zostawia na kupca, jeśli stoi przy najbliższym stole (rez razy cena rzeczy)

  window._bal = { cisza, losy, reka, stol, droga, siej: z => { R = losy(z); }, los: () => R() }; // dla balans_egz.js

  /* ---------- cała Przygoda albo jedno miejsce ----------
     o: ziarno, reka, glowa, poddaje: po ilu śmierciach w jednym miejscu dostaje pomoc (nie ginie), żeby dalsze krainy też były zmierzone;
     stan: gotowy stan zamiast nowej Przygody, jedno: 1 = tylko to jedno miejsce, niesm: 1 = nie ginie; zr: co zmienić tuż po wejściu */
  window.graBalans = async o => {
    cisza(); const zasiej = n => window.__ziarno(o.ziarno * 7919 + 13 + n * 101); zasiej(0); // ładowanie obrazków trwa raz dłużej, raz krócej i zużywa inną liczbę losów, więc każda kraina, walka, stół i kupiec zaczyna losy od nowa; dzięki temu to samo ziarno daje tę samą grę
    R = losy(o.ziarno * 104729 + 7); for (const k of ['fig_podroz', 'fig_test', 'fig_ksiega']) store.usun(k); store.set('fig_wstep', '1'); store.set('fig_zyw', '["x"]'); /* żywioły Przygody losują się jak u gracza, który już grał (v278) */
    const h = typeof o.reka === 'string' ? REKI[o.reka] : o.reka, g = typeof o.glowa === 'string' ? GLOWY[o.glowa] : o.glowa, proby = [], stoly = []; let A = null, wid = new WeakMap(), t = 0, cel = null, tr = [], nd = 0, tst = 0, ost = -1, gdzie = '', gl = 0, smierci = {}, wchodzi = new Map(), widz = 0, zac = 0; const zar = {}, targi = [], kramy = []; let il = null, T0 = null; /* monety: ile zarobił w każdym miejscu, co kupił na targu i u kupca (pokazuje je zloto.mjs) */
    const byl = Logi.cios; Logi.cios = (ile, kula, duzy) => { if (A) A.c.push([+(t - A.t0).toFixed(1), S.bije && S.bije.k || '?', ile, kula ? 'pocisk' : duzy ? 'pole' : 'dotyk']); };
    const zamknij = wyn => { if (!A) return; const w = S.wrogowie.filter(w => !w.pada && !w.kukla), p = A.p, n = p.fale.length, ub = p.boss ? 1 - w.filter(q => q.m.boss).reduce((a, q) => a + max(0, q.hp) / q.max, 0) : p.fala ? (p.fala - 1 + 1 - min(1, w.length / p.fale[p.fala - 1].length)) / n : 0; proby.push({ id: A.id, b: p.boss ? 1 : 0, wyn, t: +A.tz.toFixed(1), hp0: A.hp0, max: A.max, c: A.c, post: wyn === 'w' ? 1 : +max(.02, min(1, ub)).toFixed(3), ruch: Math.round(100 * A.ru / max(1, A.n)), bl: A.bl.length ? Math.round(A.bl.sort((a, b) => a - b)[A.bl.length >> 1]) : 0, cz: A.cz, got: +A.got.toFixed(1), pom: A.pom, por: PDR.por || 0, uk: A.uk }); A = null; };
    const uk = () => [0, 1, 2].slice(0, PDR.roz).map(i => (PDR.r[i] || '-') + ((PDR.mie['r' + i] || 0) + 1)).join('/') + '|' + [0, 1, 2].slice(0, PDR.ob).map(i => (PDR.m[i] || '-') + ((PDR.mie['m' + i] || 0) + 1)).join('/') + '|' + przedmioty.join('/') + '|' + [0, 1, 2].filter(i => i < PDR.roz && reR(i)).length + '|' + (Kosci.co('s0') && Kosci.otw('s0') ? PDR.s[0] + ((PDR.mie.s0 || 0) + 1) : '');
    try {
      pauza = false; await podroz(o.stan ? o.stan : nowaPdr()); pauza = true; zasiej(50); if (o.zr) o.zr();
      for (let i = 0; ; i++) {
        if (i % 3000 === 2999) await new Promise(r => setTimeout(r, 0)); if (t > 14400) return { blad: 'za długo', gdzie: ost, proby };
        if (tryb === 'stolik') { zasiej(900 + proby.length); stol(g); stoly.push([PDR.kr * 100 + S.od + S.nr, uk()]); continue; }
        if (tryb === 'kram') { const l = [], z0 = S.ile; window.POD = g.pod; zasiej(1300 + proby.length); const cR = Kupcy.cenaRz(), cK = Kupcy.cenaKola(), w = kramBot(g.zet, 1, l, g.gry); kramy.push({ id: PDR.kr * 100 + S.od + S.nr, z0, z1: S.ile, cR, cK, gry: w.gry, kup: w.kupno, prz: przedmioty.length, zle: l.filter(x => /nie /.test(x)).length }); il = S.ile; continue; }
        if (tryb === 'rozdzka') { await new Promise(r => setTimeout(r, 460)); Nowa.zamknij(); continue; }
        if (tryb === 'oferta') { of_.wyb = of_.l[0]; rysOferte(); wezOferte(); continue; }
        if (tryb === 'koniec') {
          if (o.jedno) return { proby, stoly }; if (S.wygrana && !S.nast) return { ok: 1, t: Math.round(t), proby, stoly, ile: S.ile, zar, targi: targi.map(q => ({ ...q, b: [...q.b] })), kramy };
          pauza = false; const s = S, n = proby.length; zasiej(n + 100); $('jeszcze').onclick(); while (S === s || tryb !== 'gra') await new Promise(r => setTimeout(r, 5)); pauza = true; zasiej(n + 500); cel = null; ost = -1; continue;
        }
        const p = S.mapa[S.nr], m = S.mag, id = PDR.kr * 100 + S.od + S.nr; if (id !== ost) { ost = id; zasiej(1700 + proby.length); tst = t; cel = null; } if (t - tst > 900) return { blad: 'utknął', gdzie: id, stan: p.stan, mag: [m.x, m.y].map(Math.round), targ: S.zdob && S.zdob.targ ? { na: S.zdob.targ.na, l: S.zdob.l.map(q => [q.c, Math.round(q.G.x), Math.round(q.G.y), wolno(q.G.x, q.G.y) ? 1 : 0, q.zn === undefined ? 0 : 1, q.kon ? 1 : 0]), leza: S.zdob.leza, ile: S.ile, mon: S.monety.length, kub: !!S.kubek } : null, proby };
        const bitwa = p.stan === 'walka' && p.fale.length && !czekaNaRune(p);
        if (bitwa && !A && !S.koniec && !m.pada && p.fala < p.fale.length) { zasiej(2100 + proby.length); A = { p, id, t0: t, tz: 0, hp0: m.hp, max: m.max, c: [], ru: 0, n: 0, bl: [], cz: 0, got: 0, pom: o.niesm || (smierci[id] || 0) >= (o.poddaje || 8) ? 1 : 0, uk: uk() }; wid = new WeakMap(); widz = -1; }
        if (A && (A.p !== p || p.stan === 'gotowe' || p.stan === 'zdobycz')) { zamknij('w'); if (o.jedno) return { proby, stoly }; }
        // dokąd iść
        const kosc = koscB(rezT(g)), rzecz = kosc ? kosc.G : S.rzeczy.find(q => (q.runa || q.dar && !q.wziety) && q.krag === undefined && !q.lot && (!q.p || q.p === p));
        if (A && !rzecz) { if (t >= nd) { nd = t + h.co * (.8 + R() * .4); [ster.x, ster.y] = reka(h, wid); } }
        else {
          const kram = S.rzeczy.find(q => q.sklep && !q.bylBot && (q.p === p || /czeka|lezy/.test(p.stan) && q.p.stan === 'gotowe' && q.p.nr === p.nr - 1)); /* po stole liczy się już następne miejsce, a kupiec stoi jeszcze przy tym */ if (kram && !wchodzi.has(kram)) { wchodzi.set(kram, 1); if (R() * 10 >= g.sklep) kram.bylBot = 1; }
          const c = rzecz || (p.stan === 'walka' && S.ogn && S.ogn.p === p ? S.ogn : S.portal && !S.portal.wy ? S.portal : kram && !kram.bylBot ? kram : p.stan === 'czeka' ? p.we : p.sr); if (cel !== c || i % 45 === 0) { cel = c; tr = droga(c, t - tst > 40 ? 17 + R() * 14 : 28); } while (tr.length > 1 && hypot(tr[0].x - m.x, tr[0].y - m.y) < 16) tr.shift(); const n = tr[0] || c, x = n.x - m.x, y = n.y - m.y, l = hypot(x, y); ster.x = l > 5 ? x / l : 0; ster.y = l > 5 ? y / l : 0;
        }
        for (const q of S.rzeczy) if (q.sklep && !q.bylBot && (q.znany || q.p.stan === 'gotowe' && t - tst > 60)) q.bylBot = 1; /* sam blisko to za mało: stół stojący bliżej maga ma pierwszeństwo i sklep się wtedy nie otwiera */ if (S.stoj) ster.x = ster.y = 0;
        // czar ze środka: najpierw musi zauważyć, że jest gotowy
        if (A && Srodek.uklad() && S.wrogowie.some(zywy)) { if (Srodek.lad() >= 1) { A.got += DT; if (widz < 0) widz = R() < g.czarN ? t + g.czar * (.5 + R()) : t + 25; if (t >= widz) { const n0 = Srodek.lad(); srodekBot(); if (Srodek.lad() < n0) { A.cz++; widz = -1; } else widz = t + .3; } } else widz = -1; }
        const s0 = S; if (S.portal && S.portal.ide) { await new Promise(r => setTimeout(r, 0)); continue; } if (il === null) il = S.ile; const T1 = S.zdob && S.zdob.targ; if (T1 && T1.na && !S.monety.length && T0 !== T1) { T0 = T1; targi.push({ id, z0: S.ile, of: T1.of.map(o => o.c), b: T1.st.b, kup: 0 }); } krok(DT); t += DT; if (S !== s0) { il = null; continue; } if (S.ile > il) zar[id] = (zar[id] || 0) + S.ile - il; else if (S.ile < il && T0) T0.wyd = targi.at(-1).kup += il - S.ile; il = S.ile;
        if (A) { A.n++; if (ster.x || ster.y) A.ru++; let n = 0, bl = 1e9; for (const w of S.wrogowie) if (!w.pada && !w.kukla) { n++; bl = min(bl, hypot(w.x - m.x, w.y - m.y)); } if (n) A.tz = t - A.t0; if (n && i % 30 === 0) A.bl.push(bl); if (A.pom && !m.pada) m.hp = m.max; if (S.koniec && !S.wygrana) { smierci[id] = (smierci[id] || 0) + 1; zamknij('s'); if (o.jedno) return { proby, stoly }; } }
      }
    } catch (e) { return { blad: String(e.stack || e).slice(0, 500), gdzie: ost, proby }; } finally { Logi.cios = byl; pauza = true; }
  };
})();
