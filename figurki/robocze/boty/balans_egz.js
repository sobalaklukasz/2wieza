// Gracze z balans.js w Egzaminie przed komisją i w wyzwaniu dnia: cały bieg z prawdziwym umieraniem, od rzutu komisji do oblania (i raz poprawki). Wkleja się po balans.js, uruchamia balans_egz.mjs.
// Ręka jest ta sama co w Przygodzie; OKOLICA dokłada jej to, czego w Przygodzie nie ma: powietrze, latarnie, gwiazdy, purchawki, śnieżną kulę, wiatr, karuzelę, zasady dnia i nawyki niektórych magów.
window.UMIE = { dziecko: .3, sredni: .6, autor: .85, dobry: .95, mistrz: 1 }; // jaką część okazji, które daje mechanika krainy, w ogóle próbuje wykorzystać
window.ZNA = { dziecko: .15, sredni: .5, autor: .8, dobry: .95, mistrz: 1 }; // jaką część kości komisji umie ocenić przed przerzutem
window.OCENY_K = { ro: { 0: 1.35, 1: .85, 2: 1.45, 3: .95, 4: 1.2, 5: .4 }, bo: { 0: 1.2, 1: 1.3, 2: .8, 3: .9, 4: 1.35 }, kl: { '4.3': 1.6, '12.7': 1.3, '12.3': 1.2 } }; // jak trudne są kości: strata z pomiaru v262, 1 = średnia (wzgledem w balans_egz.mjs); gdy null, nikt nie przerzuca
(() => {
  const B = window._bal, DT = 1 / 60, R = () => B.los();

  /* ---------- to, co ręka widzi w Egzaminie ponad Przygodę ---------- */
  window.OKOLICA = (h, wid) => {
    const m = S.mag, p = S.mapa[S.nr], E = PDR.egz, u = h.umie ?? .8, U = { szyb: (S.nk ? S.nk.tempo : 1) * (PDR && kap().krok || 1), zas: 235 * (1 + rz('zasieg') / 100), dys: h.dystans, stoi: h.stoi, dx: 0, dy: 0, vx: null, vy: null, dokad: (c, d, p, v, s) => { if (p === null) return (c * v + d) * s; const k = .4 * (1 - exp(-s / .4)); return c * v * (s - k * u) + p * v * k * u + d * s; } /* dx, dy: co go niesie; vx, vy: rozpęd na śliskiej podłodze */ }, l = [], wr = S.wrogowie.filter(w => !w.pada && !w.ukr && w.t > .2), s = S.nk && Nk.st;
    const chce = (o, u_ = u) => { let q = wid.get(o); if (!q || q.ch === undefined) wid.set(o, q = { ...(q || {}), ch: R() < u_ }); return q.ch; }, do_ = (x, y, w) => l.push((X, Y) => hypot(X - x, (Y - y) * FL) * w);
    if (E.p === 'drzemislawa') { U.stoi = h.stoi + 55 * u; U.dys = h.dystans * .75; } // bije tylko stojąc, więc odchodzi dopiero wtedy, gdy musi
    if (E.p === 'lunetta') { U.dys = max(h.dystans, 90 + 60 * u); U.zas *= 1.3; } // z bliska bije trzy razy słabiej
    if (s && p.stan === 'walka') {
      if (s.pow !== undefined && s.b) { const od = .3 + .35 * u; if (s.pow < od) { const c = s.b.filter(b => !b.nie && b.t > .3).sort((a, b) => odl(a, m) - odl(b, m))[0] || (p.szcz || []).filter(v => !v.zatk).sort((a, b) => odl(a, m) - odl(b, m))[0]; if (c) do_(c.x, c.y - (c.vv ? 0 : 14), (s.pow < .16 ? 2.2 : .5 + 1.3 * (od - s.pow)) * (.7 + 1.3 * u * u)); } }
      if (PDR.kr === 101 && s.sila !== undefined && s.kat !== undefined) { const v = 88 * (s.sila || 0) * u; U.dx = cos(s.kat) * v; U.dy = sin(s.kat) * v * .85; }
      if (s.k && s.k.r && s.v && s.dk !== undefined) { const x = m.x - s.k.x, y = m.y - s.k.y; if (hypot(x, y * 1.4) < s.k.r) { U.dx = -y * s.v * u; U.dy = x * s.v * u; } }
      if (PDR.kr === 3 && s.l) { const pal = s.l.some(q => q.pali > 1.2), q = s.l.filter(q => !q.znika && q.wst >= 1 && !(q.pali > 0) && !(q.dymi > .6)).sort((a, b) => odl(a, m) - odl(b, m))[0]; if (q && !pal && chce(q)) do_(q.x, q.y, .25 + (s.bez > 3 ? .45 : .15)); else if (pal && h.umie > .7) { const q = s.l.filter(q => q.pali > 1.2).sort((a, b) => odl(a, m) - odl(b, m))[0]; const d0 = 130; l.push((X, Y) => max(0, abs(hypot(X - q.x, (Y - q.y) * FL) - d0) - 40) * .12); } }
      if (PDR.kr === 4 && s.l && s.l[0]?.pl) for (const q of s.l) if (q.f === 'lezy' && chce(q)) { const c = q.pl.filter(q => !q.zap).sort((a, b) => odl(a, m) - odl(b, m))[0]; if (c) do_(c.x, c.y, .28); break; }
      if (PDR.kr === 0 && s.p && s.ch) { const q = s.p.filter(q => q.f === 'stoi' && chce(q) && wr.some(w => odl(w, q) < 115)).sort((a, b) => odl(a, m) - odl(b, m))[0]; if (q) do_(q.x, q.y, .3); for (const c of s.ch) if (c.t < 2.4) l.push((X, Y) => hypot(X - c.x, (Y - c.y) * FL) < 95 ? 60 * u : 0); }
      if (PDR.kr === 2 && s.k && s.k.x !== undefined && s.k.f !== 'jedzie' && !s.k.nr && wr.length && chce(s.k)) { const o = s.k, c = wr.sort((a, b) => odl(a, o) - odl(b, o))[0], a = atan2(c.y - o.y, c.x - o.x), za = [o.x - cos(a) * 60, o.y - sin(a) * 45]; if (odl(m, o) < 260 && odl(c, o) > 60) do_(...(hypot(m.x - za[0], m.y - za[1]) < 26 ? [o.x, o.y] : za), .22); }
    }
    const z = S.dz; if (z && p.stan === 'walka') { if (z.cie && z.cie.r) { const c = z.cie; l.push((X, Y) => max(0, hypot(X - c.x, (Y - c.y) * 1.25) - c.r + 22) * 3); } if (z.duch && !(z.duch.odp > 0)) { const d = z.duch, c = p.sr, dx = d.x + d.vx * .35 * u, dy = d.y + d.vy * .35 * u; l.push((X, Y) => { const o = hypot(X - dx, (Y - dy) * FL); return max(0, 85 - o) * 2.5 + max(0, 170 - o) * .9 * u + (o < 220 ? max(0, hypot(X - c.x, (Y - c.y) * FL) - 110) * .5 * u : 0); }); } /* duch jest wolniejszy od maga: zdążyć odejść zawczasu i nie dać się zapędzić na brzeg */ if (E.zas === 'parzy') U.stoi = -90 * u; if (E.zas === 'wiatr' && z.sila) { U.dx += cos(z.kat) * 62 * z.sila * u; U.dy += sin(z.kat) * 53 * z.sila * u; } if (E.zas === 'slisko') { U.vx = z.vx; U.vy = z.vy; } }
    U.kara = l.length ? (X, Y) => l.reduce((a, f) => a + f(X, Y), 0) : () => 0; return U;
  };

  /* ---------- decyzje ---------- */
  const masa = () => { const o = {}, K = PDR.kosci; for (const x of [...Kosci.otwarteM().map(Kosci.co), ...K.pol]) if (x) o[x[0]] = (o[x[0]] || 0) + 2 ** x[1]; return o; }; // ile „kostek” każdego żywiołu już ma: dwie takie same łączą się w mocniejszą
  const wart = (r, o) => { const n = o[r] || 0; return n ? n % 4 ? 1.6 + min(4, n) * .25 : 1.2 : 1 / (1 + Object.keys(o).length * .25); };
  const wartK = d => { const o = masa(); return d.f.reduce((a, r) => a + wart(r, o), 0) / 6; };
  function przerzuty(kto) { // które kości komisji oddaje: te, które z pomiaru są trudniejsze niż przeciętne
    const O = window.OCENY_K, E = PDR.egz, z = E.rz, zna = ZNA[kto] ?? 1; if (!O) return []; const l = [], zle = (t, n, prog = 1.12) => (O[t]?.[n] ?? 1) > prog && R() < zna; if (zle('kr', z.kr)) l.push('kr'); z.bo.forEach((b, i) => { if (!(z.kr > 99 && !i) && zle('bo', b)) l.push('b' + i); }); z.ro.forEach((r, i) => { if (zle('ro', r)) l.push('r' + i); }); z.wr.forEach((_, i) => { if (!(z.kr > 99 && i < 3) && zle('wr', goly(Kom.potwor(z, i)), 1.2)) l.push('w' + i); }); if (z.kl) { const [a, b] = E.kl.at(-1); if (zle('kl', a + '.' + b)) l.push('kl'); } return l;
  }
  function kram(g) { // to samo co kramBot z cala_podroz.js, tylko z ceną z Egzaminu: gra, dopóki go stać, i kupuje
    Kupcy.stoj = 1; const k = Kupcy._; cicho_(1); const kl = n => { for (let i = 0; i < n; i++) k.klatka(1 / 30); }, tap = (x, y) => { k.P.x = x; k.P.y = y; k.P.dn = k.P.d = 1; k.klatka(1 / 60); k.P.dn = k.P.d = 0; }, z0 = S.ile, kup = [], polka = []; let gry = 0;
    try { kl(14); const st = k.s.st; polka.push(...st.pol.filter(Boolean)); const jest = Kom.jest(PDR); while (st.gry > 0) { const c = (st.dar || 0) < rz('darmo') ? 0 : max(5, Math.round((jest ? CENA_EGZ : 26 + 4 * PDR.egz.f) * (1 + egz('cena') / 100))); if (S.ile < c) break; if (!c) st.dar = (st.dar || 0) + 1; S.ile -= c; st.gry--; gry++; PDR.zet += max(0, min(12, Math.round(g.zet + (R() + R() - 1) * g.zet * .9))); }
      for (let q = 0; q < 8; q++) { const pod = g.pod, l = st.pol.map((r, i) => [r, i]).filter(([r]) => r && Kupcy.CENA - (wMiejscu(GDZIE[r]) ? Kupcy.CENA / 2 : 0) <= PDR.zet && (!wMiejscu(GDZIE[r]) || pod && STAT[r] === pod && STAT[wMiejscu(GDZIE[r])] !== pod)).sort((a, b) => (STAT[b[0]] === pod) - (STAT[a[0]] === pod)); if (!l.length) break; const [r, i] = l[0]; tap(Kupcy.xP(i), 350); kl(14); tap(220, 618); kl(60); if (k.s.ek === 'ubiera') tap(220, 681); kl(14); if (st.pol[i] === r) break; kup.push(r); }
      return { z0, gry, kup, polka, zet: PDR.zet, zl: S.ile };
    } finally { cicho_(0); Kupcy.zamknij(); }
  }

  /* ---------- cały bieg ----------
     o: ziarno, reka, glowa, p: mag, w: numer wyzwania dnia (bez niego: Egzamin), maxF: po ilu zdanych przestać; popr: 1 = po oblaniu bierze poprawkę
     stany: 1 = oddaje też stan sprzed każdego egzaminu; kop: taki stan zamiast nowego biegu, kr: w której krainie ma go zagrać, jeden: 1 = tylko ten jeden egzamin, niesm: 1 = nie ginie; bo: podani bossowie, tylko: od którego miejsca zacząć (4 = od razu boss), dokad: na którym miejscu przestać (3 = same areny) */
  window.graEgz = async o => {
    B.cisza(); const zasiej = n => window.__ziarno(o.ziarno * 7919 + 13 + n * 101); zasiej(0); B.siej(o.ziarno * 104729 + 7); store.set('fig_czas', '1');
    const kto = typeof o.reka === 'string' ? o.reka : 'mistrz', h = { umie: UMIE[kto] ?? .85, ...(typeof o.reka === 'string' ? REKI[o.reka] : o.reka) }, g = { ...(typeof o.glowa === 'string' ? GLOWY[o.glowa] : o.glowa) }; if (g.uklad > 4) g.madry = q => { const o = masa(), r = q.d.f[q.d.g], s = q.d.f.reduce((a, r) => a + wart(r, o), 0) / 6; return r && wart(r, o) < s - .15; };
    const proby = [], kupcy = [], rzuty = [], stany = []; let A = null, wid = new WeakMap(), t = 0, cel = null, tr = [], nd = 0, tst = 0, ost = '', widz = 0, L = 0, zd1 = null, s = null, A0 = null;
    const byl = Logi.cios, kon0 = Egz.koniec, kon1 = Nowi.pokaz; Egz.koniec = () => {}; Logi.cios = (ile, kula, duzy) => { if (A) A.c.push([+(t - A.t0).toFixed(1), S.bije && S.bije.k || '?', ile, kula ? 'pocisk' : duzy ? 'pole' : 'dotyk']); };
    const uk = () => [0, 1, 2].slice(0, PDR.roz).map(i => (PDR.r[i] || '-') + ((PDR.mie['r' + i] || 0) + 1)).join('/') + '|' + [0, 1, 2].slice(0, PDR.ob).map(i => (PDR.m[i] || '-') + ((PDR.mie['m' + i] || 0) + 1)).join('/') + '|' + przedmioty.join('/') + '|' + [0, 1, 2].filter(i => i < PDR.roz && reR(i)).map(i => reR(i).id || reR(i).nazwa).join('/') + '|' + (Kosci.co('s0') && Kosci.otw('s0') ? PDR.s[0] + ((PDR.mie.s0 || 0) + 1) : ''), moc = () => { const f = (q, n) => [0, 1, 2].slice(0, n).map(i => Kosci.co(q + i) || null); return +Kosci.moc({ r: f('r', PDR.roz), m: f('m', PDR.ob) }).toFixed(2); };
    const zamknij = wyn => { if (!A) return; const w = S.wrogowie.filter(w => !w.pada && !w.kukla), p = A.p, n = p.fale.length, ub = p.boss ? 1 - w.filter(q => q.m.boss).reduce((a, q) => a + max(0, q.hp) / q.max, 0) / max(1, p.nB || 1) : p.czasA ? min(1, A.tz / p.czasA) : p.fala ? (p.fala - min(1, w.length / p.fale[p.fala - 1].length)) / n : 0; proby.push({ f: PDR.egz.f, nr: S.nr, kr: PDR.kr, b: p.boss ? 1 : 0, wyn, t: +A.tz.toFixed(1), hp0: A.hp0, max: A.max, hp1: m_().hp, c: A.c, post: wyn === 'w' ? 1 : +max(.02, min(1, ub)).toFixed(3), cz: A.cz, uk: A.uk, moc: A.moc, mon: Math.round(S.ile - A.ile), zab: PDR.egz.zab - A.zab, kto: wyn === 's' ? S.zab : 0, pop: PDR.egz.pop ? 1 : 0 }); A = null; }, m_ = () => S.mag;
    const rusz = async s_ => { s = s_; if (o.stany && Kom.jest(s) && !s.egz.pop) stany[s.egz.f] = s.egz.kop; if (Kom.jest(s)) { PDR = s; const l = o.jeden ? [] : przerzuty(kto); if (l.length) { Kom.przerzuc(s, l); await Nk.przynies(s.kr, 1); } const z = s.egz.rz; rzuty.push({ f: s.egz.f, kr: z.kr, wr: z.wr.map((_, i) => Kom.potwor(z, i)), bo: z.bo.map(Kom.boss), ro: [...z.ro], kl: s.egz.kl.map(q => q.join('.')), prz: l, pop: s.egz.pop ? 1 : 0 }); } pauza = false; Egz.przelicz(s); await podroz(s); for (let i = 0; i < 400 && wczytuje; i++) await new Promise(r => setTimeout(r, 25)); pauza = true; zasiej(500 + ++L * 40); cel = null; ost = ''; };
    const wynik = (kon, x = {}) => ({ kon, zd1: zd1 ?? PDR.egz.f + (PDR.egz.nast ? 1 : 0), zd: PDR.egz.f + (PDR.egz.nast ? 1 : 0), t: Math.round(t), proby, kupcy, rzuty, ...(o.stany ? { stany } : {}), ...x });
    try {
      let s0; if (o.kop) { s0 = Kosci.stary(JSON.parse(o.kop)); s0.egz.z = String(o.z || 'k' + o.ziarno); for (let i = 0; i < 4000; i++) { s0.egz.pr = i; const kl = s0.egz.kl.length; Kom.poziom(s0); if (o.kr === undefined || s0.kr === o.kr) break; s0.egz.kl.length = kl; } } else s0 = Egz.nowy({ p: o.p || 'kichot', w: o.w ?? null, z: o.z || 'b' + o.ziarno, l: o.l || 0, ...(o.w !== undefined ? { dz: null } : {}) }); if (o.bo) s0.egz.rz.bo = o.bo; if (o.tylko) s0.nr = o.tylko; if (o.zr) o.zr(s0); await rusz(s0);
      for (let i = 0; ; i++) {
        if (i % 3000 === 2999) await new Promise(r => setTimeout(r, 0)); if (t > 14400) return wynik('czas');
        if (tryb === 'stolik') { zasiej(900 + ++L * 7); B.stol(g); continue; }
        if (tryb === 'kram') { zasiej(1300 + ++L * 7); kupcy.push({ f: PDR.egz.f, ...kram(g) }); continue; }
        if (tryb === 'rozdzka') { await new Promise(r => setTimeout(r, 460)); Nowa.zamknij(); continue; }
        if (tryb === 'koniec') {
          const P = PDR, E = P.egz; if (A) zamknij(S.wygrana ? 'w' : 's');
          if (S.wygrana) { P.ile = S.ile; P.prz = przedmioty; if (!Kom.jest(P) && E.f >= 2) return wynik('wygrana', { ok: 1 }); if (o.jeden || o.maxF && E.f + 1 >= o.maxF) return wynik('dosc'); Egz.nastepny(P); await rusz(P); continue; }
          if (!Kom.jest(P)) return wynik('porazka'); if (zd1 === null) zd1 = E.f; if (E.obl && !E.pop && o.popr !== 0) { await rusz(Kom.poprawka(P)); continue; } return wynik('porazka');
        }
        if (tryb !== 'gra') return wynik('dziwny tryb', { blad: 'tryb ' + tryb });
        const p = S.mapa[S.nr], m = S.mag, id = PDR.egz.f + '/' + S.nr; if (id !== ost) { ost = id; zasiej(1700 + ++L * 7); tst = t; cel = null; } if (t - tst > 700) return wynik('utknął', { blad: 'utknął ' + id + ' kr ' + PDR.kr + ' stan ' + p.stan + ' wr ' + S.wrogowie.filter(w => !w.pada).map(w => w.k + Math.round(w.x - p.sr.x) + ',' + Math.round(w.y - p.sr.y) + (w.ukr ? 'u' : '') + ':' + Math.round(w.hp)).join(' ') + ' mag ' + Math.round(m.x - p.sr.x) + ',' + Math.round(m.y - p.sr.y) + ' wolno ' + wolno(m.x, m.y) + ' cel ' + (cel ? Math.round(cel.x - p.sr.x) + ',' + Math.round(cel.y - p.sr.y) : '-') + ' droga ' + tr.length + ' kości ' + JSON.stringify((S.zdob?.l || []).map(q => [Math.round(q.G.x - p.sr.x), Math.round(q.G.y - p.sr.y), q.kon, q.zn])) + ' stoj ' + S.stoj + ' ster ' + [ster.x, ster.y].map(x => +x.toFixed(2)) });
        if (o.dokad && S.nr >= o.dokad) return wynik('dosc'); const bitwa = p.stan === 'walka' && p.fale.length && !czekaNaRune(p);
        if (bitwa && !A && !S.koniec && !m.pada && p.fala < p.fale.length) { zasiej(2100 + ++L * 7); A = { p, t0: t, tz: 0, hp0: m.hp, max: m.max, c: [], cz: 0, uk: uk(), moc: moc(), ile: S.ile, zab: PDR.egz.zab }; wid = new WeakMap(); widz = -1; }
        if (A && (A.p !== p || p.stan === 'gotowe' || p.stan === 'zdobycz')) zamknij('w');
        let kosc = null; if (!Zdobycz.trwa()) A0 = null; if (Zdobycz.trwa() && S.zdob.l.every(q => q.kon)) { const l = S.zdob.l.filter(q => q.zn === undefined); A0 ??= t; kosc = l.sort((a, b) => (g.uklad > 4 && t - A0 < 12 ? wartK(b.d) - wartK(a.d) : 0) || odl(a.G, m) - odl(b.G, m))[0]; }
        const rzecz = kosc ? kosc.G : S.rzeczy.find(q => (q.runa || q.dar && !q.wziety) && q.krag === undefined && !q.lot && (!q.p || q.p === p));
        if (A && !rzecz) { if (t >= nd) { nd = t + h.co * (.8 + R() * .4); [ster.x, ster.y] = B.reka(h, wid); if (PDR.egz.zas === 'odwrot' && S.dz && R() > .3 - .29 * (h.umie ?? .8)) { ster.x = -ster.x; ster.y = -ster.y; } } }
        else {
          const kr = S.rzeczy.find(q => q.sklep && !q.bylBot && q.p === p), c = rzecz || (p.stan === 'walka' && S.ogn && S.ogn.p === p ? S.ogn : p.stan === 'czeka' ? p.we : kr || p.sr); if (cel !== c || i % 45 === 0) { cel = c; tr = B.droga(c, t - tst > 40 ? 17 + R() * 14 : 28); } while (tr.length > 1 && hypot(tr[0].x - m.x, tr[0].y - m.y) < 16) tr.shift(); const n = tr[0] || c, x = n.x - m.x, y = n.y - m.y, l = hypot(x, y); ster.x = l > 5 ? x / l : 0; ster.y = l > 5 ? y / l : 0;
          if (S.zdob && Zdobycz.trwa() && !kosc) ster.x = ster.y = 0; if (kosc && g.uklad > 4) for (const q of S.zdob.l) if (q.G !== c && q.zn === undefined && hypot(q.G.x - m.x, q.G.y - m.y) < 72) { const x = m.x - q.G.x, y = m.y - q.G.y, l = hypot(x, y) || 1, b = sign(ster.x * -y + ster.y * x) || 1; ster.x = ster.x * .35 + (-y / l * b + x / l * .35); ster.y = ster.y * .35 + (x / l * b + y / l * .35); } // obchodzi kości, których nie chce
        }
        for (const q of S.rzeczy) if (q.sklep && !q.bylBot && hypot(q.x - m.x, q.y - m.y) < 70) q.bylBot = 1; if (S.stoj) ster.x = ster.y = 0;
        if (A && Srodek.uklad() && S.wrogowie.some(zywy)) { if (Srodek.lad() >= 1) { if (widz < 0) widz = R() < g.czarN ? t + g.czar * (.5 + R()) : t + 25; if (t >= widz) { const n0 = Srodek.lad(); srodekBot(); if (Srodek.lad() < n0) { A.cz++; widz = -1; } else widz = t + .3; } } else widz = -1; }
        const s1 = S; krok(DT); t += DT; if (S !== s1) continue;
        if (A) { if (S.wrogowie.some(w => !w.pada && !w.kukla)) A.tz = t - A.t0; if (o.niesm && !m.pada) m.hp = m.max; if (S.koniec && !S.wygrana) zamknij('s'); }
      }
    } catch (e) { return { kon: 'blad', blad: String(e.stack || e).slice(0, 700), zd1: zd1 ?? 0, zd: PDR && PDR.egz ? PDR.egz.f : 0, proby, kupcy, rzuty, gdzie: ost }; } finally { Logi.cios = byl; Egz.koniec = kon0; pauza = true; }
  };
})();
