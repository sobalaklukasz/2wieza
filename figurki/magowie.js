'use strict';
/* Czterej nowi magowie (Egzamin): ich umiejętności i wszystko, co przy nich widać. Same postacie są w POSTACIE (egzamin.js).
   Żarosław: siwa broda rozpala się od czarów głównej różdżki, a bez ataku stygnie. Sztormir: rude włosy rosną i zeskakują jako potworek. Neonidas: disco co 12 sekund. Rąbisław: co dziesiąty czar przewraca drzewo.
   Ładuje się przed egzamin.js i gra.js, więc przy wczytywaniu nie może z nich niczego użyć. */
const USTA = { zaroslaw: [0, -16], sztormir: [4, -25], neonidas: [-1, -2], rabislaw: [6, -13] }; // o ile dalej niż u pozostałych postaci leżą zęby i różdżka w ustach
const ustaP = p => USTA[p] || [0, 0];
const KAPEL = { zaroslaw: [-13], neonidas: [-23], rabislaw: [-30, { dzwonek: -36, lisc: 24, pioro: 24, swieczka: 24 }] }; // o ile wyżej (i w bok) siedzą rzeczy na ich kapeluszach
const nosP = q => { const [x, y] = NOS[q], k = GDZIE[q] === 'kap' && PDR && PDR.egz && KAPEL[PDR.egz.p]; return k ? [x + (k[1] && k[1][q] || 0), y + k[0]] : [x, y]; };
const LYSI = ['sztormir']; // nie noszą kapeluszy, więc nie dostają rzeczy na kapelusz

const Moce = (() => {
  const BRODA = .05, ZAR_MAX = 8 /* tekst: do +40% */, STYGNIE = 3, ZAR_CO = .6; // o ile mocniejsze są czary za jeden stopień żaru, ile jest stopni, co ile sekund bez ataku ubywa jeden i jak często może przybyć od śmierci, która rani bez przerwy
  const ROSNA = 10, POMOC = 9; // ile sekund walki rosną włosy i jak długo potworek pomaga (tyle samo co duszek natury)
  const DISCO_CO = 12, DISCO_D = 2.6; // co ile sekund i jak długo gra muzyka
  const CZAROW = 10, DL = 205, SZER = 32, TOPOR = .16, SCIETE = .5, LEZY = 1.08, ZNIKA = 2.3, KONIEC = 2.7; // drzewo: długość, połowa szerokości i kolejne chwile: leci topór, trafia, drzewo leży, znika
  const SKALA_D = DL / 562, POZY = { dr_1: [118, 560], dr_2: [140, 546], dr_3: [552, 146] }; // czubek pnia na każdym obrazku: wokół niego drzewo się przewraca
  const kto = () => PDR && PDR.egz ? PDR.egz.p : '', walka = () => S.wrogowie.some(w => zywy(w) && !w.kukla);
  const OBRAZKI = { zaroslaw: ['mb_zaroslaw_b', 'mb_zaroslaw_s0', 'mb_zaroslaw_s1', 'mb_zaroslaw_s2', 'mb_zaroslaw_s3'], sztormir: ['mb_sztormir_1', 'mb_sztormir_2', 'mb_sztormir_3', 'kudlacz', 'kudlacz_a'], neonidas: ['ek_kula'], rabislaw: ['dr_1', 'dr_2', 'dr_3', 'dr_topor'] }, obrazki = p => OBRAZKI[p] || [];

  /* ---------- Żarosław ---------- */
  const zar = () => kto() === 'zaroslaw' ? max(0, min(ZAR_MAX, PDR.egz.broda || 0)) : 0, broda = () => BRODA * zar(); // stopnie żaru i o ile mocniejsze są przez nie czary
  function krokBrody(dt) { // kto nie atakuje, traci co 3 sekundy jeden stopień, także w drodze między arenami
    if (S.mag.pada || !zar()) { S.bezAt = 0; return; } S.bezAt = (S.bezAt || 0) + dt; if (S.bezAt < STYGNIE) return;
    S.bezAt -= STYGNIE; PDR.egz.broda = zar() - 1; if (!zar()) { S.iskryB = []; S.dymB = { od: S.t }; dzw('gasnie'); }
  }
  function atak(i, ciagly) { // po każdym ataku; stopień daje tylko główna różdżka, czyli ta w ustach
    S.bezAt = 0; if (kto() !== 'zaroslaw' || i !== rozdzki().findIndex(Boolean) || ciagly && S.t < (S.zarOd || 0)) return; S.zarOd = S.t + ZAR_CO; PDR.egz.broda = min(ZAR_MAX, zar() + 1);
  }
  const stopien = () => kto() === 'sztormir' ? etap() : kto() === 'zaroslaw' ? 1 + Math.ceil(zar() * 8 / ZAR_MAX) : 0; // figurka zapamiętuje się w dziewięciu odcieniach brody, a z włosami w trzech
  function naMagu(k) { const n = stopien(); if (kto() === 'sztormir') { const w = n && laz('mb_sztormir_' + n); if (w) k.drawImage(w, 0, 0); return; } if (!n) return; const o = n - 1, zr = o > 2 && laz('mb_zaroslaw_b'), si = o < 4 && laz('mb_zaroslaw_s' + o); /* 0: cała siwa, potem ruda schodzi od góry do końca, a od połowy broda coraz mocniej się żarzy */ if (zr) { k.save(); k.globalAlpha = min(1, (o - 2) / 6); k.drawImage(zr, 0, 0); k.restore(); } if (si) k.drawImage(si, 0, 0); }

  const WAS = document.createElement('canvas'); WAS.width = 62; WAS.height = 40;
  function wargi(c, p, zeby, x, y) { // co leży na patyku w ustach: u Żarosława wąsy, wycięte z tego, co już jest narysowane, więc zawsze w kolorze brody; wołać przed narysowaniem różdżki
    if (p !== 'zaroslaw') return zeby; const k = WAS.getContext('2d'); k.globalCompositeOperation = 'copy'; k.drawImage(c, -x, -y); k.globalCompositeOperation = 'destination-in'; k.drawImage(zeby, 0, 0); return WAS;
  }

  /* ---------- Sztormir ---------- */
  const KUDLY = ['#e2672a', '#b8431a', '#f08a3c', '#5a1c0c'], KUD = ['kudlacz', 'kudlacz_a']; // spokojny i w ataku
  const kudlacz = () => S.duszki.find(d => d.wlos && !d.nie);
  const wlosy = () => kto() === 'sztormir' && !kudlacz() ? min(1, (PDR.egz.wlosy || 0) / ROSNA) : 0, etap = () => { const w = wlosy(); return w < .15 ? 0 : w < .45 ? 1 : w < .85 ? 2 : 3; }; // łysina, meszek, czupryna, a na końcu czupryna z oczami
  function klaki(x, y, z, ile, sila = 1, kol = KUDLY, duze = 1) { for (let i = 0; i < ile; i++) (S.klaki ??= []).push({ x: x + los(-13, 13), y: y + los(-4, 4), z: z + los(-8, 8), vx: los(-75, 75) * sila, vz: los(20, 130) * sila, o: random() * 6, vo: los(-5, 5), r: los(6, 11) * duze, gr: duze ** .7, kr: los(.5, 1.1), kol: kol[i % 3], obr: kol[3], t: 0 }); }
  function krokWlosow(dt) {
    for (const n of KUD) if (!V[n] && laz(n)) V[n] = wersja(I[n]); const m = S.mag, E = PDR.egz, k = kudlacz();
    if (k) k.img = k.skacze && k.skacze.w || k.t2 > S.t ? 'kudlacz_a' : ''; if (k && k.skacze && k.skacze.w) k.t2 = S.t + .2; // paszcza zostaje otwarta jeszcze chwilę po ugryzieniu
    if (k || m.pada || !walka()) return; const e0 = etap(); E.wlosy = min(ROSNA, (E.wlosy || 0) + dt); const e1 = etap();
    if (e1 !== e0) { bujnij(m, 5); dzw(e1 === 3 ? 'warkot' : 'pnacza'); klaki(m.x, m.y, 92, 3 + e1, .5); S.rosnie = S.t; }
    if (E.wlosy >= ROSNA && V.kudlacz && V.kudlacz_a) zeskok();
  }
  function zeskok() { // czupryna zeskakuje z głowy i walczy dalej jako potworek
    const m = S.mag, c = bliski(m, 420), k0 = c ? atan2(c.y - m.y, c.x - m.x) : 0; let x = m.x, y = m.y + 20; for (const q of [0, .7, -.7, 1.4, -1.4, 2.4, PI]) { const X = m.x + cos(k0 + q) * 66, Y = m.y + sin(k0 + q) * 46; if (wolno(X, Y, 12)) { x = X; y = Y; break; } }
    const sily = rozdzki().map((k, i) => k && !W[k].wiazka ? moc(k, i).sila : 0); PDR.egz.wlosy = 0;
    S.duszki.push(fig('kudlacz', m.x, m.y + 1, { wlos: 1, nr: 9, zyje: POMOC, czeka: .2, t: .35, waga: 1, b: { k: 'natura', sila: 1.5 * max(20, ...sily), zyje: POMOC, dod: [], zas: 1 }, skacze: { x0: m.x, y0: m.y + 1, x, y, t: 0, d: .5, h: 34, z0: 74 } }));
    klaki(m.x, m.y, 92, 9); bujnij(m, 9); dzw('warkot'); dzw('zryw');
  }
  function rozsyp(d) { klaki(d.x, d.y, 26, 16); dzw('rozpad'); } // po walce potworek rozlatuje się na kudły
  function rysKlaki(lista) { // skręcone kosmyki opadają na ziemię
    for (const q of S.klaki || []) lista.push([q.y, () => { g.save(); g.globalAlpha = min(1, (1.5 - q.t) * 2.5); g.translate(q.x, q.y - q.z); g.rotate(q.o); g.lineCap = 'round'; for (const [kol, sz] of [[q.obr, 2.9], [q.kol, 1.5]]) { g.strokeStyle = kol; g.lineWidth = sz * q.gr; g.beginPath(); for (const d of [-.35, 0, .4]) { g.moveTo(-q.r, 0); g.quadraticCurveTo(-q.r * .1, -q.r * (q.kr + d), q.r * (.9 + d * .3), -q.r * (.1 + d)); } g.stroke(); } g.restore(); g.globalAlpha = 1; }]);
  }

  /* ---------- Neonidas ---------- */
  const disco = () => !!(S && S.disco), rytmD = () => S.disco.t * 2 * PI; // dwa uderzenia na sekundę
  function krokDisco(dt) {
    if (S.disco) { S.discoT += dt; S.disco.t += dt; if (S.disco.t >= DISCO_D || S.mag.pada) { S.disco = null; S.poDisco = S.t + .4; /* tuż po tańcu chwila na odejście: potwór stojący obok nie bije od razu */ } return; } if (!walka() || S.mag.pada) return;
    S.discoT = (S.discoT || 0) + dt; if (S.discoT >= DISCO_CO) { S.discoT = 0; S.disco = { t: 0, x: S.mag.x, y: S.mag.y }; if (!Muzyka.disco()) dzw('disco'); } }
  const tancza = w => (disco() || Duo.disco()) && !w.kukla && !w.skacze && !(w.z > 4 && (w.wl || w.at)) && w.t > .34; // kto już skoczył, najpierw wyląduje
  function taniec(f) { // [przechył, podskok]: tylko rysunek, więc po tańcu nikt nie zostaje krzywo
    if (f.k === 'mag' && !f.pada && etap() === 3) return [2.2 * sin(S.t * 38), 0]; // czupryna szarpie się, zanim zeskoczy
    if (f.strach > S.t && !f.pada) return [2.4 * sin(S.t * 46), 0]; const D = S.disco || f.k !== 'mag' && Duo.disco(); if (!D || f.pada || f.k !== 'mag' && !(f.m && tancza(f))) return null; const f0 = f.odd ??= random() * 6, r = D.t * 2 * PI + (f0 > 3 ? PI : 0), s = min(1, D.t / .25, (DISCO_D - D.t) / .25), k = f.m && f.m.boss ? .55 : 1; return [11 * k * s * sin(r), 13 * k * s * abs(sin(r))];
  }
  const PLAMY = ['#ff4fc3', '#38e1e6', '#ffc94a'];
  function rysPlamy() { // światełka z kuli wędrują po ziemi
    const d = S.disco; if (!d) return; const al = min(1, d.t / .3, (DISCO_D - d.t) / .3), m = S.mag; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 15; i++) { const o = i % 3, r = 60 + 62 * o + 14 * sin(i * 7), a = i * 2 * PI / 5 + o * .6 + d.t * (o % 2 ? -1.1 : 1.1), x = m.x + cos(a) * r * 1.15, y = m.y + sin(a) * r * .72; blaskP(x, y, 24 + 7 * o, PLAMY[(i + floor(d.t * 2)) % 3], .62 * al); }
    g.restore(); g.globalAlpha = 1;
  }
  function rysKula(h) { // kula zjeżdża na łańcuchu spod górnej krawędzi ekranu
    const d = S.disco, i = d && laz('ek_kula'); if (!i) return; const w = 74, H = w * i.height / i.width, u = min(1, d.t / .3), v = min(1, (DISCO_D - d.t) / .3), q = min(1 - (1 - u) ** 3, 1 - (1 - v) ** 2), x = kam.x + 3 * sin(d.t * 4), gora = kam.y - h / 2 + 26, y = gora + 46 * q - H * (1 - q);
    g.save(); poswiata(x, y + H - w / 2, 74, PLAMY[floor(d.t * 2) % 3], .5 * q); if (y > gora - H) g.drawImage(i, 0, 0, i.width, 90, x - w / 2, y - 90 * w / i.width + 1, w, 90 * w / i.width); for (let k = y - 88 * w / i.width; k > gora - H - 60; k -= 84 * w / i.width) g.drawImage(i, 0, 0, i.width, 88, x - w / 2, k - 84 * w / i.width, w, 88 * w / i.width); g.drawImage(i, x - w / 2, y, w, H);
    for (let n = 0; n < 7; n++) { const e = (d.t * 1.7 + n / 7) % 1, a = n * 2.4 + floor(d.t * 1.7 + n / 7) * 1.9, r = w * .4 * ((n * .37) % 1) ** .5; g.globalAlpha = q * sin(e * PI); g.fillStyle = '#fff'; const X = x + cos(a) * r, Y = y + H - w / 2 + sin(a) * r, s = 5.5 * sin(e * PI); g.beginPath(); g.moveTo(X, Y - s); g.quadraticCurveTo(X, Y, X + s, Y); g.quadraticCurveTo(X, Y, X, Y + s); g.quadraticCurveTo(X, Y, X - s, Y); g.quadraticCurveTo(X, Y, X, Y - s); g.fill(); } g.restore(); g.globalAlpha = 1;
  }

  /* ---------- Rąbisław ---------- */
  const wPasie = (d, o, zapas) => { const x = o.x - d.x, y = o.y - d.y, p = x * cos(d.kat) + y * sin(d.kat); return p > 12 && p < DL + 10 && abs(x * sin(d.kat) - y * cos(d.kat)) < SZER + zapas; };
  function miejsce() { // skąd i w którą stronę drzewo przykryje najwięcej wrogów
    const m = S.mag, l = S.wrogowie.filter(w => zywy(w) && odl(w, m) < 380); let naj = null, ile = 0;
    for (const c of l) for (const s of [-1, 1]) for (const n of [-.34, -.12, .12, .34]) for (const q of [80, 125, 165]) { const d = { x: c.x - s * cos(n) * q, y: c.y - sin(n) * q, s, n, kat: atan2(sin(n), s * cos(n)) }; let p = 0; for (const o of l) if (wPasie(d, o, o.r * .5)) p += o.m.boss ? 3 : 1; if (!stoi0(d)) p -= 1.5; if (odl(d, m) < 60) p -= .7; if (abs(d.x - kam.x) > wid.w / 2 - 34 || abs(d.x + cos(d.kat) * DL * .7 - kam.x) > wid.w / 2) p -= 1.4; /* żeby było widać, jak pada */ p += random() * .3; if (p > ile) { ile = p; naj = d; } }
    return naj;
  }
  function czar() { // po każdym rzuconym czarze
    if (kto() !== 'rabislaw') return; S.czarow = (S.czarow || 0) + 1; if (S.czarow < CZAROW) return; const d = miejsce(); if (!d) return; S.czarow = 0;
    const sily = rozdzki().map((k, i) => k && !W[k].wiazka ? moc(k, i).sila : 0); (S.drzewa ??= []).push(Object.assign(d, { t: 0, sila: 3 * max(20, ...sily), x0: S.mag.x, y0: S.mag.y })); dzw('natura'); kurz(d.x, d.y, 1.6);
    S.kregi.push({ typ: 'pas', x: d.x, y: d.y, kat: d.kat, dl: DL, szer: SZER, t: 0, d: LEZY, za: () => d.t < LEZY ? d.t : 99 });
  }
  const igly = (x, y, z, ile, kol) => { for (let i = 0; i < ile; i++) S.okruchy.push({ x: x + los(-12, 12), y: y + los(-9, 9), z: z + los(0, 14), vx: los(-70, 70), vy: los(-26, 26), vz: los(60, 170), o: random() * 6, vo: los(-7, 7), r: los(2, 4.2), kol: kol[i % kol.length], t: 0 }); };
  const IGLY = ['#6fa39a', '#4f7f7c', '#8f9a45'], DREWNO = ['#e8c27a', '#c99a55'];
  function krokDrzew(dt) {
    if (!S.drzewa) return; for (const d of S.drzewa) {
      const p = d.t, po = q => p < q && d.t >= q; d.t += dt;
      if (d.t < LEZY) for (const w of S.wrogowie) if (zywy(w) && !w.m.boss && !w.skacze && wPasie(d, w, w.r * .5)) { w.porazenie = max(w.porazenie, .06); w.strach = S.t + .06; } // kto stoi w cieniu drzewa, zastyga ze strachu
      if (po(SCIETE)) { dzw('stuk', 1.5); dzw('ciernie'); igly(d.x, d.y, 12, 7, DREWNO); }
      if (po(LEZY)) { // uderzenie
        dzw('bum'); dzw('natura'); wstrzas(8); for (let i = 0; i < 4; i++) { const q = 45 + i * 48; kurz(d.x + cos(d.kat) * q, d.y + sin(d.kat) * q + 6, 1.5); igly(d.x + cos(d.kat) * q, d.y + sin(d.kat) * q, 10, 4, IGLY); }
        for (const w of [...S.wrogowie]) if (zywy(w) && wPasie(d, w, w.r * .5)) { traf(w, d.sila, d.s); if (!w.pada) w.porazenie = max(w.porazenie, w.m.boss ? .3 : .9); }
        const m = S.mag, g_ = S.mapa[S.nr]; if (!m.pada && !g_.ognisko && wPasie(d, m, 10)) { S.bije = { k: 'drzewo', x: d.x, y: d.y, pada: 1 }; boli(-d.s, 0); } // przy stole tylko się przewraca
      }
      if (po(ZNIKA)) for (let i = 0; i < 4; i++) igly(d.x + cos(d.kat) * (45 + i * 45), d.y + sin(d.kat) * (45 + i * 45), 8, 3, IGLY);
    } S.drzewa = S.drzewa.filter(d => d.t < KONIEC);
  }
  function rysDrzewa(lista) {
    for (const d of S.drzewa || []) {
      const t = d.t, f = max(0, min(1, (t - SCIETE - .06) / (LEZY - SCIETE - .06))), pad = f ** 2.3, konc = max(0, min(1, (t - ZNIKA) / (KONIEC - ZNIKA))), al = 1 - konc;
      { const L = 34 + (DL - 14) * pad, sz = 34 + 34 * pad, w = min(1, t / .25); g.save(); g.translate(d.x, d.y + 3); g.rotate(d.kat); g.globalAlpha = al * w * (.35 + .5 * pad); g.drawImage(cien, -20 * (1 - pad) - 8, -sz / 2, L + 16, sz); g.restore(); g.globalAlpha = 1; } // cień wydłuża się po ziemi, gdy drzewo się kładzie
      lista.push([d.y + (pad > .5 ? sin(d.kat) * DL * .5 + 14 : 2), () => {
        const lezy = t >= LEZY, n = lezy ? 'dr_3' : t < SCIETE ? 'dr_1' : 'dr_2', i = laz(n); if (!i) return; const [px, py] = POZY[n]; g.save(); g.globalAlpha = al; g.translate(d.x, d.y + 4);
        if (lezy) { const u = t - LEZY, b = u < .34 ? sin(u / .34 * PI) * (1 - u / .34) : 0, sc = u < .1 ? .1 - u : 0; g.rotate(d.s * d.n - d.s * b * .11); g.translate(0, -b * 7 + konc * 5); g.scale(-d.s * SKALA_D * (1 + sc), SKALA_D * (1 - 2.2 * sc) * (1 - .25 * konc)); }
        else { const w = min(1, t / .26), ros = w < 1 ? 1 - (1 - w) ** 3 * cos(w * 5) : 1, traf_ = t > SCIETE && t < SCIETE + .16 ? sin((t - SCIETE) / .16 * PI) * -5 : 0; g.rotate((d.s * (traf_ + (90 + d.n * 180 / PI) * pad)) * PI / 180); g.scale((t >= SCIETE && d.s < 0 ? -1 : 1) * SKALA_D * (1.12 - .12 * ros), SKALA_D * max(.02, ros)); }
        g.drawImage(i, -px, -py); g.restore(); g.globalAlpha = 1; }]);
      if (t < TOPOR + .34 + .5) { const tp = laz('dr_topor'); if (tp) lista.push([d.y + 6, () => { // topór leci od maga i wbija się w pień
        const q = max(0, min(1, (t - TOPOR) / (SCIETE - TOPOR))), wb = t >= SCIETE; if (t < TOPOR || t > SCIETE + .3) return; const x1 = d.x - d.s * 9, y1 = d.y - 13, x = d.x0 + (x1 - d.x0) * q, y = d.y0 - 40 + (y1 - d.y0 + 40) * q - 46 * sin(q * PI), k = sign(x1 - d.x0) || 1, h = 46, w = h * tp.width / tp.height; g.save(); g.globalAlpha = wb ? max(0, 1 - (t - SCIETE) / .3) : 1; g.translate(x, y); g.scale(k, 1); g.rotate(wb ? .9 : .9 - (1 - q) * 4 * PI); g.drawImage(tp, -w / 2, -h * .3, w, h); g.restore(); g.globalAlpha = 1; }]); }
    }
  }

  /* ---------- wspólne ---------- */
  function mocne() { return 1 + broda(); }
  function krok(dt) { const k = kto(); if (k === 'sztormir') krokWlosow(dt); if (S.klaki) { for (const q of S.klaki) { q.t += dt; q.vz -= 260 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.vx *= 1 - 2.2 * dt; q.o += q.vo * dt; if (q.z < 1) { q.z = 1; q.vz = 0; q.vx = 0; q.vo = 0; } } S.klaki = S.klaki.filter(q => q.t < 1.5); } if (k === 'neonidas') krokDisco(dt); krokDrzew(dt); if (k === 'zaroslaw') krokBrody(dt); if (k === 'zaroslaw' && zar() > 4 && random() < dt * 12 * broda() && !S.mag.pada) (S.iskryB ??= []).push({ x: los(-17, 17), z: los(34, 48), v: los(16, 34), t: 0 }); if (S.iskryB) { for (const q of S.iskryB) { q.t += dt; q.z += q.v * dt; } S.iskryB = S.iskryB.filter(q => q.t < .8); } }
  function cios() { if (kto() === 'sztormir' && etap()) { klaki(S.mag.x, S.mag.y, 92, 6 * etap()); PDR.egz.wlosy = 0; dzw('rozpad'); } }
  function podFigurkami(lista) { rysKlaki(lista); rysPlamy(); rysDrzewa(lista); }
  function przyMagu(m) { // w układzie przechylonej figurki: żar brody i iskry
    const b = .75 * zar() / ZAR_MAX /* rozżarzona do końca świeci tak samo, ile by stopni nie było */, x = m.x - 1, y = m.y - m.z - 40; if (b > 0) { g.save(); g.globalCompositeOperation = 'lighter'; blaskP(x, y, 26 + 20 * b, '#ff7a1a', (.16 + .4 * b) * (1 + .13 * sin(S.t * 9) + .09 * sin(S.t * 23)), .8); g.restore(); g.globalAlpha = 1; for (const q of S.iskryB || []) { const f = q.t / .8; g.globalAlpha = 1 - f; g.fillStyle = f < .4 ? '#ffe08a' : '#ff8a2a'; g.beginPath(); g.arc(m.x + q.x + 4 * sin(q.t * 9 + q.v), m.y - m.z - q.z, 1.9 * (1 - f * .6), 0, 7); g.fill(); } g.globalAlpha = 1; }
    const d = S.dymB; if (d) { const f = (S.t - d.od) / .7, i = f < 1 && laz('e_dym'); if (f >= 1) S.dymB = null; else if (i) { const w = 34 + 26 * f; g.globalAlpha = .75 * (1 - f); g.drawImage(i, x - w / 2, y - 14 - 30 * f - w * i.height / i.width / 2, w, w * i.height / i.width); g.globalAlpha = 1; } }
  }
  return { obrazki, wargi, mocne, czar, atak, krok, cios, disco, poDisco: () => !!(S && (S.disco || S.poDisco > S.t)), tancza, taniec, stopien, naMagu, rozsyp, etap, podFigurkami, przyMagu, rysKula };
})();
