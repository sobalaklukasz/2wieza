'use strict';
/* Kości po walce: gdy arena się kończy, obok maga spadają kości i droga otwiera się dopiero, gdy weźmie tyle, ile może. Z bossa wypada też złota, która od razu sama wpada do kubka.
   Same zasady (jakie to kości i co się z nimi dzieje dalej) są w kosci.js, rysowanie bryły i toczenie w kostka.js. Ładuje się po nich, a z gra.js korzysta dopiero w trakcie gry.
   Miejsce ma wtedy stan „zdobycz”: walki już nie ma, zegar Egzaminu stoi, a zapis jeszcze nie liczy tej areny. p.zdob: 1 = kości leżą, 2 = wziął już tyle, ile może (Kosci.ile: w Podróży dwie, potem trzy, w Egzaminie jedną).
   W Przygodzie areny kości nie dają, robi to tylko boss (sama złota); reszta czeka przy stołach (Kosci.nakryj).
   S.zdob = { p, l: [kości na ziemi] }, S.kubek = kubek, który na chwilę wyskakuje w rogu z wziętą kością. */
const Zdobycz = (() => {
  const BOK = 62, BOK_ZL = 70, WZIAC = 54, STANAL = 96, BLISKO = 132, ODSKOK = 118, SKOK = .52, { SA, RR } = Kostka, o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); }; // bok kości (na telefonie ok. 50 px); jak blisko mag ją bierze i od kiedy ona go widzi; ODSKOK: kość, która zatrzymała się bliżej maga, odskakuje dalej, bo inaczej wziąłby ją, zanim obejrzy resztę (autor, 2026-12-30: „niech kostki nagrody nie padają na maga”)
  const ROZPISKA = true; // sześć ścianek wypisanych pod kością: autor je wyłączył, a potem kazał przywrócić (2026-12-30: „na kościach nagrody też powinny się pojawiać możliwe żywioły”)
  const SAMA = .75; // tak długo widać leżącą złotą kość, zanim sama poleci do kubka
  const PW = 77, PH = 50, LOT = .6, STOI = 2.1; // ścianki pod kością; ile leci do kubka i jak długo widać kubek

  /* ---------- światła i ścianki malowane raz ---------- */
  const PL = {}, plotno = (n, w, h, rys) => { if (PL[n]) return PL[n]; const c = PL[n] = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d')); return c; };
  const krag_ = (kol, a, b) => k => { const q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, kol + a); q.addColorStop(.45, kol + b); q.addColorStop(1, kol + '00'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); };
  const cieplo = () => plotno('cieplo', 128, 128, krag_('#ffab4a', 'c8', '6a')), dym = () => plotno('dym', 128, 128, krag_('#b9b0cc', 'e0', '90'));
  const slup = () => plotno('slup', 96, 256, k => { const a = k.createLinearGradient(0, 0, 0, 256); a.addColorStop(0, '#ffc84a00'); a.addColorStop(.5, '#ffc84a70'); a.addColorStop(.7, '#ffd873b8'); a.addColorStop(.8, '#ffdc80a0'); a.addColorStop(.9, '#ffe08a44'); a.addColorStop(1, '#ffe08a00'); /* na dole gaśnie powoli, żeby nie było widać kreski */ k.fillStyle = a; k.fillRect(0, 0, 96, 256); k.globalCompositeOperation = 'destination-in'; const b = k.createLinearGradient(0, 0, 96, 0); b.addColorStop(0, '#0000'); b.addColorStop(.3, '#0007'); b.addColorStop(.5, '#000'); b.addColorStop(.7, '#0007'); b.addColorStop(1, '#0000'); k.fillStyle = b; k.fillRect(0, 0, 96, 256); });
  function scianki(d) { // sześć ścianek w dwóch rzędach; najpierw te, których jest najwięcej
    const a = laz(d.z ? 'sk_kosci_zl' : 'sk_kosci'); if (!a) return null; const c = document.createElement('canvas'), k = c.getContext('2d'), ile = r => d.f.filter(q => q === r).length; c.width = 252; c.height = 168; k.imageSmoothingQuality = 'high'; k.fillStyle = '#0a0714d8';
    [...d.f].sort((x, y) => ile(y) - ile(x) || RR.indexOf(x) - RR.indexOf(y)).forEach((r, i) => { const x = 6 + i % 3 * 84, y = 6 + floor(i / 3) * 84; k.beginPath(); k.roundRect ? k.roundRect(x - 4, y - 4, 80, 82, 13) : k.rect(x - 4, y - 4, 80, 82); k.fill(); k.drawImage(a, RR.indexOf(r) * 200 + 3, 3, 194, 194, x, y, 72, 72); }); return c;
  }
  function zywioly(d) { // te same ścianki w jednym rzędzie, każdy żywioł raz: na stole, gdy kości jest dużo
    const a = laz(d.z ? 'sk_kosci_zl' : 'sk_kosci'); if (!a) return null; const ile = r => d.f.filter(q => q === r).length, l = [...new Set(d.f)].sort((x, y) => ile(y) - ile(x) || RR.indexOf(x) - RR.indexOf(y)), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 84 * l.length; c.height = 84; k.imageSmoothingQuality = 'high'; k.fillStyle = '#0a0714d8';
    l.forEach((r, i) => { const x = 6 + i * 84; k.beginPath(); k.roundRect ? k.roundRect(x - 4, 2, 80, 80, 13) : k.rect(x - 4, 2, 80, 80); k.fill(); k.drawImage(a, RR.indexOf(r) * 200 + 3, 3, 194, 194, x, 6, 72, 72); }); return c;
  }

  /* ---------- gdzie kości mają leżeć: na wolnej ziemi, na oczach gracza, nie pod magiem, nie pod interfejsem i nie na sobie ---------- */
  function miejsca(p, n, mowi, zaj = []) { // mowi: szop zaraz się odezwie i jego dymek zasłoni kawałek areny; zaj: miejsca kości, które już leżą
    const m = S.mag, z = S.szop.skacze || S.szop, { w, h, s } = wid, [kx, ky] = okoWalki(p, m), tx = w / 2 - kx, ty = h / 2 + 26 - ky, gora = ($('zycie').getBoundingClientRect().bottom || 69) / s + 8, gal = 162 / s, zasl = [];
    for (const k of S.kafle.values()) { const l = k.oz ? k.oz.filter(q => !q.da) : []; if (k.brama && k.brama.zamk) l.push({ x: k.brama.x, y: k.brama.y, w: k.brama.w, h: k.brama.h }); for (const q of l) if (abs(q.x - m.x) < w && abs(q.y - m.y) < h) { const i = q.h ? 0 : I['l_' + q.n], H = q.h || q.w * i.height / i.width; zasl.push([q.x - q.w * .4, q.x + q.w * .4, q.y + 8 - H * .9, q.y - 6]); } } // drzewa i krzaki rysują się przed wszystkim, co leży wyżej na ekranie
    const zakryte = (x0, x1, y0, y1, y) => zasl.some(q => q[3] > y && q[0] < x1 && q[1] > x0 && q[2] < y1 && q[3] > y0), dymek = mowi || S.napisy.some(q => q.f === S.szop);
    const widac = (x, y) => { const X = x + tx, Y = y + ty; return X > 56 && X < w - 56 && Y - 88 > gora && Y + 92 < h - 62 && !(X + 44 > w - gal && Y + 92 > h - gal); };
    const dobre = (x, y, st) => { // st: 0 wszystko ma być idealnie, dalej coraz mniej wymagań
      if (!wPolanie(p, { x, y }) || odl(m, { x, y }) < [156, 144, 132, 114, 92][st] || !wolno(x, y, 20) || st < 4 && ![[-36, 0], [36, 0], [0, -22], [0, 24]].every(([a, b]) => wolno(x + a * (st < 3 ? 1 : .7), y + b, st < 3 ? 8 : 4))) return false;
      if (!widac(x, y) || st < 3 && x + tx < 166 && y + ty + 92 > h - 180 - Srodek.wys() / wid.s /* tu stoi kubek */ || st < 2 && abs(x - m.x) < 88 && y > m.y - 212 && y < m.y + 98 || st < 4 && zakryte(x - 42, x + 42, y - 84, y + 34, y)) return false; return st > 0 || [[-34, 48], [34, 48], [-34, 86], [34, 86]].every(([a, b]) => wolno(x + a, y + b, 4)) && !zakryte(x - 40, x + 40, y + 34, y + 90, y);
    };
    const osobno = (a, b, st) => { const x = abs(a.x - b.x), y = abs(a.y - b.y); return st < 1 ? x >= 112 || y >= 186 : st < 2 ? x >= 96 || y >= 180 : st < 3 ? x >= 90 || y >= 118 : x >= 84 || y >= 101; };
    const koszt = q => { const x = q.x - m.x, y = q.y - m.y; return abs(hypot(x, y) - 196) * .45 + (y > 0 ? 16 + y * .08 : 0) /* na dole ekranu bywa kciuk */ + (dymek && abs(q.x - max(kx - w / 2 + 194, min(kx + w / 2 - 194, z.x))) < 232 && q.y - 84 < z.y - 52 && q.y + 90 > z.y - 142 ? 220 : 0) + (odl(q, z) < 62 ? 14 : 0) + (S.kaluze.some(o => hypot(o.x - q.x, (o.y - q.y) * FL) < o.r + 26) ? 24 : 0) + (S.nk && !Nk.kosci(q.x, q.y) ? 90 : 0); }; /* w nowej krainie nie na torach ani na portalu */
    for (let st = 0; st < 5; st++) {
      const l = []; for (let i = 0; i < 700 + 500 * st && l.length < 260; i++) { const x = kx + los(-.5, .5) * w, y = ky + los(-.5, .5) * h; if (dobre(x, y, st)) l.push({ x, y }); } for (const q of l) q.k = koszt(q); let naj = null, ile = 1e9;
      for (let i = 0; i < 50 && l.length >= n; i++) { const t = l.map(q => [q.k + random() * 50, q]).sort((a, b) => a[0] - b[0]), w_ = []; let k = 0; for (const [, q] of t) if (w_.every(o => osobno(o, q, st)) && zaj.every(o => osobno(o, q, st))) { w_.push(q); k += q.k; if (w_.length === n) break; } if (w_.length === n && k < ile) { ile = k; naj = w_; } } if (naj) return naj;
    }
    const l = []; for (let q = 0; q < 900 && l.length < n; q++) { const [c, j] = p.pola[floor(random() * p.pola.length)], x = hx(c) + los(-50, 50), y = hy(j) + los(-34, 34), r = 60 + q * .5; if (wolno(x, y, 12) && hypot(x - m.x, y - m.y) < 150 + r && odl(m, { x, y }) > 100 - q * .04 && [...l, ...zaj].every(o => hypot(o.x - x, o.y - y) > 84 - q * .05)) l.push({ x, y }); } while (l.length < n) l.push({ x: p.sr.x + (l.length - (n - 1) / 2) * 90, y: p.sr.y }); return l; // ostatnia deska ratunku: byle na arenie
  }

  /* ---------- koniec areny ---------- */
  function czeka(p) { // true: droga jest jeszcze zamknięta, bo na ziemi leżą kości; woła to dalej(p)
    if (!p.fale.length || p.zdob === 2 || !PDR.egz && !Kosci.daje(p.nr, KRAINA)) return false; if (p.zdob) return true; if (p.boss && PDR.egz && Egz.ostatni()) return false; /* po ostatnim bossie wyzwania dnia nie ma już stołu */
    const zl = p.boss && !egz('bezzlotej'), ile = zl && (PDR.egz || Kosci.naStole()) ? 0 : zl ? Kosci.BOSS_ILE : Kosci.ile(), k = zl ? [Kosci.zlota(p), ...(ile ? Kosci.wybor(p) : [])] : Kosci.wybor(p); if (!k.length) return false; PDR.kosci.kub = PDR.kosci.kub.filter(d => d.n !== kluczM(p)); /* odświeżył stronę w połowie zbierania: bierze od nowa */ p.zdob = 1; p.stan = 'zdobycz'; const mowi = !PDR.egz && !store.get(zl ? 'fig_kosc2' : 'fig_kosc1'), gdzie = miejsca(p, k.length, mowi), m = S.mag;
    S.zdob = { p, zl, ile /* ile wybiera gracz, złota się nie liczy */, wz: 0, mowi, bez: 0, l: k.map((d, i) => { const G = gdzie[i], s = d.z ? BOK_ZL : BOK, cel = [G.x, G.y - s / 2 * SA], ok = (x, y) => wolno(x, y + s / 2 * SA, 18) && hypot(x - m.x, (y - m.y) * FL) > 74 && gdzie.every(q => q === G || hypot(x - q.x, (y - q.y) * 1.3) > 78);
      return { d, G, cel, s, r: Kostka.plan([G.x + los(-70, 70), G.y - los(70, 130)], cel, s, ok), t: (zl ? -.75 : -.4) - i * .17, un: 0, nad: 0, po: 0, w: 0, hop: 0, x: G.x, y: G.y, H: 0 }; }) }; pamietaj(p); return true;
  }
  function dalej_(o, p) { // mag stoi tam, gdzie kość ma leżeć: nowe miejsce, dalej od niego; false, gdy lepszego nie ma
    const Z = S.zdob, G = miejsca(p, 1, Z.mowi && !Z.rzekl, Z.l.filter(q => q !== o && q.zn === undefined).map(q => q.G))[0]; if (odl(G, S.mag) < odl(o.G, S.mag) + 12) return false; o.G = G; o.cel = [G.x, G.y - o.s / 2 * SA]; return true;
  }
  const odskok = (o, p) => { if (o.d.z || odl(o.G, S.mag) >= ODSKOK || (o.ods || 0) > 1 || !dalej_(o, p)) return; o.ods = (o.ods || 0) + 1; o.sus = { t: 0, x: o.x, y: o.y, k: o.cel[0] < o.x ? -1 : 1 }; o.kon = o.po = o.pro = o.un = o.nad = 0; dzw('stuk', 1.1); kurz(o.x, o.y + 18, .8); };
  function pamietaj(p) { // walka jest wygrana już teraz: po odświeżeniu strony mag stoi na tej arenie, wrogów nie ma, a na ziemi leżą te same kości (PDR.zd, czyta to gra.js)
    S.zdob.nr0 = PDR.nr; PDR.nr = p.nr; PDR.zd = kluczM(p); zapisz(); // monety, które jeszcze leżą, też są już w zapisie (Zapis.lezy)
  }
  function kadr([x, y]) { // dopóki mag wybiera, wszystkie kości, które jeszcze leżą, zostają na ekranie; najważniejszy jest dalej sam mag
    const Z = S.zdob; if (!Z || Z.p.zdob !== 1) return [x, y]; const m = S.mag, { w, h, s } = wid, gora = ($('zycie').getBoundingClientRect().bottom || 69) / s + 8, l = Z.l.filter(o => o.zn === undefined).map(o => o.G), miedzy = (a, b, v) => a > b ? (a + b) / 2 : max(a, min(b, v)); if (!l.length) return [x, y];
    const X = l.map(q => q.x), Y = l.map(q => q.y); x = miedzy(max(...X) + 52 - w / 2, min(...X) - 52 + w / 2, x); y = miedzy(max(...Y) + 128 - h / 2, min(...Y) - 62 - gora + h / 2, y);
    return [max(m.x - w / 2 + 60, min(m.x + w / 2 - 60, x)), max(m.y - h / 2 + 110, min(m.y + h / 2 - 74 - gora, y))];
  }
  const trwa = () => !!(S.zdob && S.zdob.p.zdob === 1); // wygranej areny nic już nie odbierze: do wzięcia kości mag nie dostaje ciosów
  function mow(zl) { // szop mówi to najwyżej raz na arenę, tylko w Podróży i tylko dopóki gracz ani razu nie wziął takich kości
    const n = zl ? 'fig_kosc2' : 'fig_kosc1'; if (PDR.egz || store.get(n)) return 1; if (S.napisy.some(q => q.f === S.mag)) return 0; /* najpierw niech dokończy mag */ napis(S.szop, zl ? ['Złota kość!', 'Żywioł z niej jest mocniejszy.'] : [Kosci.ile() > 2 ? 'Weź trzy kości!' : 'Weź dwie kości!', 'Rzucisz nimi przy stole.'], 4.4); S.szop.czeka = max(S.szop.czeka, 3); dzw('szop'); return 1;
  }
  function krok(dt, p) {
    const m = S.mag, Z = S.zdob; if (p.fale.length) { GRZ = ['sk_kosci', 'sk_kubek', ...(p.boss ? ['sk_kosci_zl'] : [])]; GRZ.forEach(laz); } if (S.kubek && (S.kubek.t += dt) > STOI + .42) S.kubek = null; if (!Z) return; let cel = null, zla = null, d0 = 1e9, lezy = 1;
    for (const o of Z.l) {
      if (o.zn !== undefined) { o.zn += dt; continue; } o.t += dt; if (o.t < 0) { lezy = 0; continue; }
      if (o.sus) { lezy = 0; const c = o.sus, f = o1((c.t += dt) / SKOK); o.x = c.x + (o.cel[0] - c.x) * f; o.y = c.y + (o.cel[1] - c.y) * f; o.H = 4 * (o.d.z ? 96 : 74) * f * (1 - f); o.R = Kostka.razy(Kostka.przewrot([c.k, 0], (f - 1) * 2 * PI), Kostka.Rf(o.d.g)); if (f < 1) continue; o.sus = null; o.H = 0; o.kon = 1; o.pro = odl(o.G, m) < WZIAC ? .9 : 0; dzw('stuk', .8); kurz(o.x, o.y + 18, 1); continue; } // odskakuje od maga i po drodze robi jeden przewrót
      if (!o.kon) { lezy = 0; if (!o.ruszyla) { o.ruszyla = 1; if (odl(o.G, m) < 150 && dalej_(o, p)) { const s = o.s, ok = (x, y) => wolno(x, y + s / 2 * SA, 18) && hypot(x - m.x, (y - m.y) * FL) > 74; o.r = Kostka.plan([o.G.x + los(-70, 70), o.G.y - los(70, 130)], o.cel, s, ok); } } /* mag przeszedł już gdzie indziej */ const q = Kostka.lot(o, o.d, (st, x, y) => { kurz(x, y + 18, st < 2 ? 1.3 : .7); if (o.d.z && st < 2) { o.bl = 1; wstrzas(10); trzes = max(trzes, 11); dzw('bum'); kurz(x, y + 20, 3.4); krag({ x, y: y + 20 }, 'blysk', 190, { d: .7 }); } }), f = o1(o.t / o.r.t1); Object.assign(o, { x: q.x, y: q.y, R: q.R, H: q.H + (1 - f * f) * (o.d.z ? 520 : 330), kon: q.kon });
        if (q.kon) { [o.x, o.y] = o.cel; o.H = 0; o.R = Kostka.Rf(o.d.g); o.pro = odl(o.G, m) < WZIAC ? .9 : 0; if (o.d.z) dzw('dar'); odskok(o, p); } continue; } // kto stał tam, gdzie kość się zatrzymała, ma chwilę, żeby ją obejrzeć
      o.po += dt; o.R = obrot(o); if (o.d.z) { zla = o; continue; } const d = odl(o.G, m); if (d < d0) { d0 = d; cel = o; }
    }
    if (zla && zla.po > SAMA && !m.pada && tryb === 'gra' && p.zdob === 1 && Z.p === p) { wez(zla); if (p.zdob === 2) return; } // złota nie czeka na maga
    if (lezy && !Z.leza) { Z.leza = 1; for (const o of Z.l) if (o.zn === undefined) odskok(o, p); if (Z.l.some(o => o.sus)) lezy = 0; } // wszystkie już leżą: żadna nie zostaje pod magiem
    if (!podK) { podK = 1; cv.addEventListener('pointerdown', dotykK); } for (const o of Z.l) if (o.sk > 0) o.sk -= dt;
    Z.l = Z.l.filter(o => !(o.zn >= .5)); if (p.zdob === 2 || Z.p !== p) { Z.l = Z.l.filter(o => o.zn !== undefined); if (!Z.l.length) S.zdob = null; return; }
    S.nastKruk = max(S.nastKruk ?? 3, 3); /* kruki nie zasłaniają kości */ if (Z.mowi && !Z.rzekl) S.szop.czeka = max(S.szop.czeka, .5); /* zanim się odezwie, nie biega, bo jego dymek nakryłby kości */ Z.bez = lezy && !m.idzie ? Z.bez + dt : 0; if (lezy && !Z.rzekl) Z.rzekl = mow(Z.zl);
    const q = 1 - exp(-11 * dt); for (const o of Z.l) { if (o.zn !== undefined) continue; const b = o === cel && d0 < BLISKO; o.un += (b - o.un) * q; o.nad += ((b && m.y > o.G.y + 8 && abs(m.x - o.G.x) < 96) - o.nad) * q; if (o.bl) o.bl = max(.5, o.bl - dt * .5); o.hop = o === cel && Z.bez > 4 ? abs(sin(min(1, (Z.bez - 4) % 1.5 / .8) * 2 * PI)) * ((Z.bez - 4) % 1.5 < .4 ? 20 : 9) : 0; } // długo stoi: najbliższa kość podskakuje dwa razy, raz wyżej, raz niżej
    Z.szedl = lezy && (Z.szedl || m.idzie); /* mag, który podszedł i stanął tuż obok, też chce tę kość; w biegu trzeba na nią wejść */ if (cel && Z.leza && !Z.l.some(o => o.sus || o.d.z && o.zn === undefined) && (d0 < WZIAC || d0 < STANAL && Z.szedl && Z.bez > .45)) { cel.w += dt; if (cel.w > cel.pro && !m.pada && tryb === 'gra') wez(cel); } else for (const o of Z.l) o.w = o.pro = 0;
  }
  let podK = 0;
  function dotykK(e) { // stuknięta kość odpowiada podskokiem, a mag idzie do niej tylko przy sterowaniu „dotknij, by iść”
    const Z = S && S.zdob; if (!Z || tryb !== 'gra' || !trwa()) return; const x = e.clientX / wid.s - wid.w / 2 + kam.x, y = e.clientY / wid.s - wid.h / 2 - 26 + kam.y; let c = null, d = 1e9;
    for (const o of Z.l) { if (o.zn !== undefined || !o.kon) continue; const Y = o.y - wys(o) * SA, q = abs(x - o.x); if (q < 48 && y > Y - 48 && y < o.G.y + 84 && q < d) { d = q; c = o; } } if (!c) return;
    c.sk = .5; dzw('kostki'); if (sterTyp === 'idz' && !S.stoj) S.idz = { x: c.G.x, y: c.G.y, tr: sciezka(S.mag, c.G), t: 0, kiedy: performance.now(), stoi: 0 };
  }
  function wez(o) { // od razu do kubka i do zapisu, a lot do kubka to już tylko obrazek
    const Z = S.zdob, p = Z.p; if (p.zdob !== 1) return; const k0 = S.kubek, sama = o.d.z; S.kubek = { t: 0, ile: Z.ile, ma: Z.wz + (sama ? 0 : 1), sama, juz: !!k0 && k0.t < STOI, /* kubek jeszcze stoi, więc nie wjeżdża drugi raz */ d: o.d, R: o.R, x: o.x, y: o.y - (o.H + wys(o)) * SA, s: o.s, l: PDR.kosci.kub.slice(-4) }; Kosci.wez(o.d, p); (Z.w ||= []).push({ d: o.d, t: S.t }); if (!sama) { Z.wz++; Z.szedl = 0; } const zos = Z.ile - Z.wz;
    Z.l = Z.l.filter(q => q !== o); for (const q of Z.l) if (q.zn === undefined && zos < 1) { q.zn = 0; kurz(q.G.x, q.G.y, 1.4); } dzw('kulka'); if (!sama) bujnij(S.mag, 7); krag({ x: o.G.x, y: o.G.y }, 'blysk', 90, { d: .4 }); if (Z.zl) { if (!Z.rzekl) Z.rzekl = mow(1); } else for (const n of S.napisy) if (n.f === S.szop && Z.rzekl) n.d = min(n.d, n.t + .15); if (zos > 0 && Z.l.some(q => q.zn === undefined)) { if (!Z.zl && !PDR.egz && !store.get('fig_kosc1')) { Z.rzekl ||= 1; napis(S.szop, [zos > 1 ? 'Jeszcze dwie!' : 'Jeszcze jedna!'], 2.6); S.szop.czeka = max(S.szop.czeka, 1.5); dzw('szop'); } return; } Z.ile = Z.wz; p.zdob = 2; if (!PDR.egz && (Z.rzekl || !Z.zl)) store.set(Z.zl ? 'fig_kosc2' : 'fig_kosc1', '1'); /* wziął wszystkie, więc już to umie */ PDR.nr = Z.nr0; delete PDR.zd; dalej(p);
  }
  // leżąca kość pokazywała na wierzchu jeden żywioł i gracz brał ją dla niego (autor: „niech lewitują i się obracają w każdej płaszczyźnie”), więc wisi i koziołkuje, aż pokaże każdą ściankę
  const obrot = o => { const t = o.po * o.po / (o.po + .5), z = o.G.x % 1 - .5; return Kostka.razy(Kostka.przewrot([1, 0], t * (1.15 + .2 * z)), Kostka.razy(Kostka.przewrot([0, 1], t * (.8 - .2 * z)), Kostka.razy(Kostka.Rz(t * .55), Kostka.Rf(o.d.g)))); };
  const wys = o => wsp(o.po / .7) * (17 + 5 * sin(o.po * 2.1)) + 14 * o.un + 42 * o.nad + 2.5 * o.un * sin(S.t * 3.4) + (o.hop || 0) + (o.sk > .2 ? 34 * sin(PI * (.5 - o.sk) / .3) : o.sk > 0 ? 12 * sin(PI * o.sk / .2) : 0); // gdy mag stoi przed kością, ona wznosi się nad jego kapelusz

  /* ---------- rysowanie ---------- */
  function rys(lista) {
    const Z = S.zdob; if (!Z) return; 
    for (const o of Z.l) {
      if (o.t < 0 || !o.R || abs(o.x - kam.x) > wid.w / 2 + 110 || abs(o.y - kam.y) > wid.h / 2 + 380) continue; const { G, s, d } = o, zn = o.zn === undefined ? 0 : o1(o.zn / .3), al = min(1, o.t / .1) * (1 - zn), H = o.H + wys(o), gy = o.y + s / 2 * SA, sw = o.kon ? o1(o.po / .5) : 0;
      if (zn < 1) { const r = (d.z ? 112 : 84) * (1 + .22 * o.un + .03 * sin(S.t * 2.6 + G.x)); g.save(); g.globalAlpha = (d.z ? max(sw, o.bl || 0) * .8 : sw * (.5 + .42 * o.un)) * (1 - zn); g.drawImage(cieplo(), o.x - r, gy - r * .62, r * 2, r * 1.24); g.restore(); Kostka.cien(g, o.x, o.y, min(H, 130), s, al); } // miękkie ciepłe światło na ziemi, pod figurkami
      if (o.bl) lista.push([gy - 34, () => { const W_ = 92 + 46 * max(0, o.bl - .5) * 2, h_ = 430; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (o.bl * .95 + .07 * sin(S.t * 3)) * (1 - zn); g.drawImage(slup(), o.x - W_ / 2, gy + 34 - h_, W_, h_); g.restore(); }]);
      lista.push([gy, () => { if (zn < 1) Kostka.rys(g, d, o.R, o.x, o.y, H, s * (1 - .55 * zn), al); if (o.zn !== undefined && o.zn < .5) { const f = o.zn / .5; g.globalAlpha = .75 * (1 - f) ** 1.4; for (let i = 0; i < 6; i++) { const a = i * 1.05 + G.x, r = 8 + 34 * wsp(f * 1.3), D = 34 + 34 * f + i % 3 * 7; g.drawImage(dym(), o.x + cos(a) * r - D / 2, o.y - 14 - 14 * f + sin(a) * r * .62 - D / 2, D, D); } g.globalAlpha = 1; } }]);
      const c = ROZPISKA && sw && zn < 1 && (o.sc ||= scianki(d)); if (!c) continue; const sk = 1 + .52 * o.un, w = PW * sk * 252 / 240, h = PH * sk * 168 / 156, na = (y, a, k) => a > .02 && lista.push([k, () => { g.globalAlpha = a * (1 - zn); g.drawImage(c, G.x - w / 2, y, w, h); g.globalAlpha = 1; }]);
      na(G.y + s * .56, wsp(sw) * (.94 + .06 * o.un) * (1 - o.nad), G.y + 92); na(G.y - s * 1.62 - 12 - h - wys(o) * SA, wsp(sw) * o.nad, G.y + 600); // gdy mag podchodzi od dołu, zasłoniłby ścianki, więc przechodzą nad kość
    }
  }
  const WK = [[[0, -46]], [[-18, -44], [18, -46]], [[0, -64], [-19, -42], [19, -42]], [[-17, -64], [18, -62], [-20, -41], [19, -40]], [[-28, -58], [0, -67], [28, -58], [-16, -40], [17, -39]]]; // jak kości wystają z kubka, tak samo jak przy stole
  const przod = i => plotno('przod', i.width, i.height, k => { k.drawImage(i, 0, 0); k.globalCompositeOperation = 'destination-out'; k.fillRect(0, 0, i.width, 62); k.beginPath(); k.ellipse(153, 62, 121, 62, 0, 0, 7); k.fill(); }); // sama przednia ścianka: kości siedzą za nią
  const Rk = (d, n) => Kostka.razy(Kostka.przewrot([cos(n * 2.1), sin(n * 2.1)], .3), Kostka.razy(Kostka.Rz(n * 1.1), Kostka.SCI[d.g]));
  let GRZ = ['sk_kosci', 'sk_kubek'], gk = 0; // te obrazki są rozpakowane, zanim spadnie pierwsza kość: raz na sekundę każdy rysuje się jednym pustym pikselem
  function rysKubek(w, h, tx, ty) { // na wierzchu ekranu: kubek w lewym dolnym rogu i kość, która do niego leci; a gdy kości zostały poza ekranem, najbliższa pokazuje się przy krawędzi
    { const i = I[GRZ[gk++ % 60]]; if (i) { rozgrzej(g, i); if (i === I.sk_kubek) przod(i); } } wskaz(w, h, tx, ty); const Z = S.zdob, brak = Z && Z.ile > 1 && Z.p.zdob === 1 ? Z.ile - Z.wz : 0, i = laz('sk_kubek'); if (brak && i && tryb === 'gra' && Z.leza && !S.kubek) S.kubek = { t: LOT, ile: Z.ile, ma: Z.wz, dz: 1, bez: 1, wj: S.t, l: PDR.kosci.kub.slice(-4) };
    const q = S.kubek; if (!q || !i) return; if (brak) q.t = min(q.t, STOI - .05); /* stoi, póki czegoś w nim brakuje */ if (q.bez) q.wj ??= S.t; const t = q.t, a = q.juz ? 1 : o1((q.bez ? S.t - q.wj : t) / .24), wy = o1((t - STOI) / .4), dol = 210 + Srodek.wys() / wid.s, jest = t >= LOT, u = t - LOT, sq = jest && q.d ? .2 * exp(-8 * u) * cos(23 * u) : 0, X = 70, Y = h - 116 - Srodek.wys() / wid.s + (1 - a) ** 3 * dol - 14 * sin(a * PI) + wy * wy * (2.3 * wy - 1.3) * dol, W_ = 92, H_ = 92 * i.height / i.width;
    const l = jest && q.d ? [...q.l, q.d] : q.l, m = l.length, raz_ = min(5, m + (jest ? 0 : 1)), kub = im => g.drawImage(im, -W_ / 2, -60, W_, H_); g.save(); g.translate(X, Y + 60); g.scale(1 + sq * .55, 1 - sq); g.translate(0, -60);
    if (jest && q.d && u < .5) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85 * (1 - u / .5); const R = 60 + 70 * u; g.drawImage(cieplo(), -R, -56 - R, R * 2, R * 2); g.restore(); }
    kub(i); if (brak) { const R = 62 + 5 * sin(S.t * 5); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * a; g.drawImage(cieplo(), -R, -52 - R, R * 2, R * 2); g.restore(); }
    l.forEach((d, n) => { const [x, y] = WK[max(m, raz_) - 1][n], hop = jest && q.d ? 15 * max(0, sin(min(1, u / .3) * PI)) * (n === m - 1 ? 1 : .55) : 0; Kostka.rys(g, d, Rk(d, n), x, y - hop, 0, 35); }); const leci = () => { const f = o1(t / LOT), e = wsp(f), [px, py] = WK[raz_ - 1][min(raz_ - 1, q.l.length)], x0 = q.x + tx, y0 = q.y + ty, s = q.s + (35 - q.s) * e, k = x0 > X ? -1 : 1; g.save(); g.setTransform(wid.s * wid.d, 0, 0, wid.s * wid.d, 0, 0); Kostka.rys(g, q.d, Kostka.razy(Kostka.przewrot([k, 0], (f - 1) * 2 * PI), Rk(q.d, q.l.length)), x0 + (X + px - x0) * e, y0 + (Y + py - y0) * e - 150 * sin(f * PI) * (1 - .3 * f), 0, s); g.restore(); };
    if (!jest && t > LOT * .88) leci(); kub(przod(i)); if (q.ile > 1) licznik(q.ma - (jest || q.sama ? 0 : 1), q.ile, jest && q.d && !q.sama ? u : 9); if (!jest && t <= LOT * .88) leci(); g.restore(); if (jest && !q.dz) { q.dz = 1; dzw('stuk', .8); dzw(q.d.z ? 'dar' : 'kostki'); }
  }
  function pelny(l) { // stojący kubek z tymi kośćmi, środek w (0, 0) i szerokość 92; tak samo wygląda na stole na polanie (stol.js)
    const i = laz('sk_kubek'); if (!i) return; const H_ = 92 * i.height / i.width, w = WK[min(5, l.length) - 1]; g.drawImage(i, -46, -60, 92, H_); l.slice(-5).forEach((d, n) => Kostka.rys(g, d, Rk(d, n), w[n][0], w[n][1], 0, 35)); g.drawImage(przod(i), -46, -60, 92, H_);
  }
  /* Ile kości jeszcze wziąć (autor, 2026-12-31: „jak dostajesz 3 kości i 2 wybierasz, to nie jest jasne dla gracza”): kubek stoi na ekranie, odkąd kości leżą, a na nim tabliczka z licznikiem 0/2, 1/2, 2/2.
     Do v276 brakujące kości były szarymi kostkami w kubku, ale wyglądały jak prawdziwe szare kości (autor, 2027-01-01: „czemu mam jakieś szare kości w kubku”). */
  function licznik(ma, ile, u) { const sk = 1 + .35 * max(0, 1 - u / .3); g.save(); g.translate(0, 12); g.scale(sk, sk); g.beginPath(); g.roundRect ? g.roundRect(-25, -15, 50, 30, 15) : g.rect(-25, -15, 50, 30); g.fillStyle = '#1b0f1c'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#c98f3a'; g.stroke(); g.font = '800 20px ' + CZCION; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe2a0'; g.fillText(`${max(0, ma)}/${ile}`, 0, 1.5); g.restore(); }
  function wskaz(w, h, tx, ty) {
    const Z = S.zdob; if (!trwa() || tryb !== 'gra' || Z.l.some(o => !o.kon)) return; let c = null, d = 1e9; for (const o of Z.l) { if (o.zn !== undefined) continue; const X = o.G.x + tx, Y = o.G.y + ty; if (X > 0 && X < w && Y > 40 && Y < h - 10) return; const q = odl(o.G, S.mag); if (q < d) { d = q; c = o; } } if (!c) return;
    const x = max(30, min(w - 30, c.G.x + tx)), y = max(134, min(h - 150, c.G.y + ty)) + 2 * sin(S.t * 5); g.save(); g.beginPath(); g.arc(x, y, 23, 0, 7); g.fillStyle = '#221b38'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ffcf6a'; g.stroke(); Kostka.rys(g, c.d, c.R, x, y - 1, 0, 23); g.restore();
  }

  const cele = () => trwa() && S.zdob.l.every(o => o.kon || o.zn !== undefined) ? S.zdob.l.filter(o => o.zn === undefined) : []; // kości, które mag może teraz wziąć: dla botów
  return { cele, czeka, trwa, kadr, krok, rys, rysKubek, pelny, wylot: (n, ile) => WK[min(5, ile) - 1][min(4, n)], miejsca, scianki, zywioly };
})();
