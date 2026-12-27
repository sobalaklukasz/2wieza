'use strict';
/* Rzeczy maga i kupiec na trasie. Mag ma pięć miejsc, a szop szóste; w każdym mieści się jedna rzecz, na poziomie od I do III. Same rzeczy i to, co robią, są w rzeczy.js, a okno kupca z mini grami w kupcy.js.
   Stół z kośćmi jest od run i za darmo, kupiec od rzeczy i za monety. Ładuje się przed podroz.js, dane T są w gra.js, więc korzystamy z nich dopiero w funkcjach. */
const RZYM = ['', 'I', 'II', 'III'], NAJR = 3;
const NA = { kap: 'Kapelusz', szyja: 'Szyja', pas: 'Pas', plecy: 'Ramię', buty: 'Buty', szop: 'Szop' };
const lvR = k => ma(k) ? PDR ? PDR.prp[k] || 1 : 1 : 0; // poziom rzeczy
const wMiejscu = m => przedmioty.find(k => GDZIE[k] === m) || null, wolnaRzecz = k => !ma(k) && uzyteczna(k);
function zmienZycie(f) { const m = S.mag, b = m.max; f(); m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b))); zycie(); }
function zaloz(k) { const o = wMiejscu(GDZIE[k]); zmienZycie(() => { if (o) { przedmioty.splice(przedmioty.indexOf(o), 1); delete PDR.prp[o]; } przedmioty.push(k); PDR.prp[k] = 1; }); }
function znalezione() { // skrzynia: najpierw rzecz na wolne miejsce, potem lepszy poziom tej, którą mag już ma
  const u = przedmioty.filter(k => lvR(k) < NAJR), l = losRzeczy(6).filter(k => !wMiejscu(GDZIE[k])), k = losZ(l.length ? l : u); if (!k) return null;
  if (l.length) zaloz(k); else zmienZycie(() => { PDR.prp[k] = lvR(k) + 1; }); return k;
}
const losZ = l => l[floor(random() * l.length)];
function na4(s) { // zapisy sprzed sklepu: zostaje jedna rzecz na miejsce, resztę kupiec odkupił
  s.prz = (s.prz || []).filter(k => RZECZY[k]); if (s.wer > 3) return s; const l = []; s.prp = {}; s.skl = {}; for (const k of [...(s.prz || [])].reverse()) if (GDZIE[k]) { if (l.some(q => GDZIE[q] === GDZIE[k])) s.ile += 15; else { l.unshift(k); s.prp[k] = 1; } } s.prz = l; s.wer = 4; return s;
}

/* ---------- rzeczy na figurce: domalowane na tym samym magu, więc pasek, sznurek i klamry leżą na szacie ---------- */
const NOS = { // lewy górny róg obrazka no_* na magu 609 × 487; szop ma własny
  buty_t: [225, 390], buty: [227, 372], pioro: [205, 89], ksiezyc: [250, 276], bursztyn: [256, 276], czosnek: [257, 276], ksiega: [278, 276], lustro: [278, 273],
  kapcie: [229, 393], kalosze: [229, 393], trampki: [229, 393], ciezkie: [229, 393], cienia: [220, 384], ogniste: [222, 386], lyzwy: [227, 393], raki: [228, 393], wiatrowe: [227, 372], lisc: [207, 118], guzik: [266, 148], dzwonek: [336, 154], szpilka: [244, 108], swieczka: [203, 109], gwiazdka: [275, 118], oko: [268, 122], korona: [236, 109], rogi: [224, 89], koralik: [244, 276], muszelka: [258, 276], kiel: [241, 276], kropla: [256, 276], medalion: [252, 276], slonce: [236, 276], feniks: [258, 276], tarcza: [278, 276], kocyk: [278, 276], wachlarz: [278, 276], kolczan: [278, 270], jajo: [278, 274], peleryna: [170, 226]
}; // buty_t = nogi i podstawka pod nowymi butami, bez nich spod butów wystawałyby stare trzewiki
const PODEST = 'sakiewka marchewka kostka papryczka klepsydra kula mlotek fiolka zegar butelka armata totem helm'.split(' '), MIEJSCE_P = [[367, 437, 1], [306, 445, .84], [218, 434, .8]]; // te rzeczy leżą na podeście: pierwsza przy prawym bucie, następne między butami i po lewej; środek, dół, wielkość
const naPodescie = () => ['plecy', 'pas', 'szop'].map(wMiejscu).filter(k => PODEST.includes(k));
const naSobie = () => Object.keys(NOS).filter(q => q === 'buty_t' ? ma('buty') || ma('wiatrowe') : ma(q));
function dolozRzeczy(k, za = false) { /* za: peleryna wisi za plecami, więc rysuje się przed ciałem */ // rysuje na płótnie maga wszystko, co ma na sobie; najwyższy poziom lekko świeci
  for (const q of naSobie()) if ((q === 'peleryna') === za) { const i = I['no_' + q]; if (!i) continue; k.save(); if (lvR(q) === NAJR) { k.shadowColor = '#ffc94a'; k.shadowBlur = 11; } k.drawImage(i, ...NOS[q]); k.restore(); }
  if (!za) naPodescie().map((q, n) => [q, ...MIEJSCE_P[n]]).sort((a, b) => a[2] - b[2]).forEach(([q, x, y, s]) => { const i = I['no_' + q]; if (!i) return; k.save(); if (lvR(q) === NAJR) { k.shadowColor = '#ffc94a'; k.shadowBlur = 11; } k.drawImage(i, x - i.width * s / 2, y - (i.height - 8) * s, i.width * s, i.height * s); k.restore(); });
}
const rzeczyGotowe = () => [...naSobie(), ...naPodescie()].map(q => laz('no_' + q)).every(Boolean); // bez tego figurka zapamiętałaby się bez rzeczy
const znakRzeczy = () => przedmioty.filter(q => NOS[q] || PODEST.includes(q)).map(q => q + lvR(q)).join();
const SZN = { trabka: [34, 104, 70], rozga: [36, 92, 64] };
function szopObraz() { // szop trzyma swoją rzecz w łapkach; hełm leży na podeście maga
  const r = wMiejscu('szop'), i = r && !PODEST.includes(r) && laz('t_' + r); if (!i) return V.szop; const zl = lvR(r) === NAJR, id = 'szop_' + r + zl; if (V[id]) return V[id]; const b = I.szop, c = document.createElement('canvas'), k = c.getContext('2d'), [sx, sy, w] = SZN[r] || [40, 101, 58]; c.width = b.width; c.height = b.height; k.drawImage(b, 0, 0);
  k.shadowColor = zl ? '#ffc94a' : '#12091ccc'; k.shadowBlur = zl ? 12 : 6; k.shadowOffsetY = zl ? 0 : 3; k.drawImage(i, sx, sy, w, w * i.height / i.width); return V[id] = { n: c, b: filtr(c, '#fff', .5) };
}

/* ---------- kupiec na trasie ---------- */
function postawKupca(p, na) { // staje obok ogniska, ale nie na drodze; miejsce musi się znaleźć zawsze
  const pas = (x, y, d) => [[0, 0], [34, 0], [-34, 0], [0, -20], [0, 20]].every(q => na(x + q[0], y + q[1])) && [p.we, p.wy].every(q => hypot(q.x - x, q.y - y) > d) && !S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 70);
  let naj = null; for (const d of [84, 60, 0]) { for (const [a, b] of [[150, -36], [150, 24], [-150, -36], [-150, 24], [128, -30], [130, 30], [-128, -30], [-130, 30], [104, -72], [-104, -72], [112, 62], [-112, 62]]) if (pas(p.sr.x + a, p.sr.y + b, d)) { naj = [p.sr.x + a, p.sr.y + b]; break; } if (naj) break; }
  if (!naj) naj = [p.sr.x + 105, p.sr.y - 40]; S.rzeczy.push(fig('ps_' + Kupcy.kto(p), naj[0], naj[1], { p, gosc: 1, sklep: 1, t: -1.1 })); S.glazy.push({ x: naj[0], y: naj[1], r: 24 });
}
function krokKupca() { // podejście otwiera sklep; drugi raz dopiero, gdy mag odejdzie i wróci
  const m = S.mag; for (const o of S.rzeczy) if (o.sklep && o.t > .5 && o.p.stan !== 'czeka') { const d = odl(o, m); if (d < 640 && !o.grzany) { o.grzany = 1; Kupcy.grzej(o.k.slice(3)); } if (d > 112) o.byl = 0; else if (d < 84 && !(S.ogn && odl(S.ogn, m) < d) && !o.byl && tryb === 'gra' && !S.potem && !S.stoj && !m.pada && !S.pokaz) { o.byl = o.znany = 1; bujnij(o, 8); Kupcy.otworz(o.p); } }
}
function rysSzyld(lista) { // moneta nad kupcem mówi, że tu się kupuje
  for (const o of S.rzeczy) if (o.sklep && o.t > .6 && o.p.stan !== 'czeka' && tryb === 'gra') { const by = FIG[o.k][1] * skala(o), i = I.moneta3; if (i && odl(o, S.mag) > 84) lista.push([o.y + 200, () => zeton(i, o.x, o.y - by - 16 + 3 * sin(S.t * 3), 21, .95)]); }
}
