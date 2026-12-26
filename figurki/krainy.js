'use strict';
/* Podróż: pięć krain, ich kafle i potwory, znaleziska na polanach, goście przy ogniskach, kapelusze, księga reakcji i powrót do Wieży.
   Ładuje się przed podroz.js i gra.js, a z ich funkcji korzysta dopiero w trakcie gry. */

/* c, j: połowa szerokości i wysokości polany w polach; zapis: tu wraca się po przegranej; runa / dar: leży na polanie i trzeba ją podnieść przed walką;
   skrytka: skrzynia za bramą, którą otwiera podany żywioł; ob: ile miejsc między różdżkami jest otwartych od tego ogniska; oferta: co czeka przy ogniu */
const KRAINY = [
  { id: '', nazwa: 'Mroczny las', koniec: 'Las za tobą', m: [
    { c: 2, j: 3, fale: [], wieza: 1, zapis: 1 },
    { c: 2, j: 4, fale: [['slime', 'slime', 'slime'], ['slime', 'slime', 'slime', 'slime']], zapis: 1 },
    { c: 2, j: 5, fale: [['slime', 'slime', 'slime', 'slime', 'slime'], ['ropucha', 'slime', 'slime']], runa: 'piorun' },
    { c: 2, j: 5, fale: [['grzyb', 'grzyb', 'slime'], ['grzyb', 'grzyb', '+slime', 'slime']], skrytka: 'ogien' },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 5, fale: [['ropucha', 'ropucha', 'slime', 'slime'], ['ropucha', 'ropucha', '+grzyb', 'slime']], runa: 'natura' },
    { c: 3, j: 5, fale: [['duch', 'duch', 'grzyb'], ['duch', '+duch', 'ropucha', 'slime', 'slime']], skrytka: 'ogien' },
    { c: 2, j: 5, fale: [['golem', 'slime', 'slime'], ['golem', '+grzyb', 'duch', 'slime', 'slime']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, fale: [['krolowa']], boss: 1 },
    { c: 2, j: 5, fale: [['slime', 'slime', 'slime', 'slime', 'slime', 'slime'], ['+slime', 'ropucha', 'grzyb', 'grzyb', 'slime', 'slime', 'slime']], zapis: 1 } // próba drugiej różdżki
  ] },
  { id: 'bagno', nazwa: 'Mgliste bagno', koniec: 'Bagno za tobą', m: [ // reakcje żywiołów, kałuże, trzecia różdżka
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, oferta: 'kapelusz' },
    { c: 2, j: 5, fale: [['slimak', 'slime', 'slime'], ['slimak', 'slimak', 'slime', 'slime']] },
    { c: 3, j: 5, fale: [['slimak', 'slime', 'slime', 'slime'], ['slimak', 'slimak', 'ropucha', 'slime']], runa: 'woda', kaluze: 2 },
    { c: 3, j: 5, fale: [['komar', 'komar', 'komar'], ['komar', 'komar', 'komar', 'slimak', 'slime'], ['slimak', 'slimak', 'komar', 'komar', '+slime']], skrytka: 'woda', kaluze: 2 },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 5, fale: [['utopiec', 'slime', 'slime'], ['utopiec', 'utopiec', 'komar', 'komar']], runa: 'trucizna', kaluze: 2 },
    { c: 3, j: 5, fale: [['ropucha', 'ropucha', 'slimak', 'slimak'], ['utopiec', 'utopiec', '+slimak', 'komar', 'komar'], ['utopiec', 'ropucha', 'ropucha', 'slimak', 'komar', 'komar']], dar: 'r2', kaluze: 2 },
    { c: 3, j: 6, fale: [['slimak', 'slimak', 'komar', 'komar', 'komar'], ['utopiec', 'utopiec', '+ropucha', 'slimak', 'komar'], ['utopiec', 'utopiec', 'utopiec', '+komar', 'komar', 'slimak']], skrytka: 'trucizna', kaluze: 3 },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, ob: 3 },
    { c: 3, j: 6, fale: [['krolzab']], boss: 1, kaluze: 2 }
  ] },
  { id: 'jaskinia', nazwa: 'Lodowa jaskinia', koniec: 'Jaskinia za tobą', bez: ['l_s2'], m: [ // przycisk ataku
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, oferta: 'dar' },
    { c: 2, j: 5, fale: [['pajak', 'pajak', 'nietoperz'], ['pajak', 'pajak', 'nietoperz', 'nietoperz', 'slime']] },
    { c: 3, j: 5, fale: [['pajak', 'pajak', 'pajak'], ['nietoperz', 'nietoperz', 'nietoperz', 'pajak', 'pajak']], runa: 'zimno' },
    { c: 3, j: 5, fale: [['troll', 'nietoperz', 'nietoperz'], ['troll', 'pajak', 'pajak', 'nietoperz', 'nietoperz'], ['pajak', 'pajak', 'pajak', 'pajak', '+nietoperz', 'nietoperz']], skrytka: 'zimno' },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 5, fale: [['golem', 'pajak', 'pajak'], ['troll', 'troll', 'nietoperz', 'nietoperz']], runa: 'kamien' },
    { c: 3, j: 6, fale: [['pajak', 'pajak', 'pajak', 'pajak', 'nietoperz', 'nietoperz'], ['troll', '+pajak', 'pajak', 'pajak', 'nietoperz', 'nietoperz', 'nietoperz'], ['troll', 'troll', 'pajak', 'pajak', 'pajak', 'nietoperz', 'nietoperz']], dar: 'atak' },
    { c: 3, j: 5, fale: [['troll', 'troll', 'pajak', 'pajak'], ['golem', '+troll', 'nietoperz', 'nietoperz', 'nietoperz'], ['troll', '+pajak', '+pajak', 'pajak', 'pajak', 'nietoperz']], skrytka: 'kamien' },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, fale: [['kroltroli']], boss: 1 }
  ] },
  { id: 'cmentarz', nazwa: 'Stary cmentarz', koniec: 'Cmentarz za tobą', m: [ // przycisk ratunku, duchy widać dopiero w świetle
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, oferta: 'dar' },
    { c: 2, j: 5, fale: [['szkielet', 'szkielet', 'szkielet'], ['szkielet', 'szkielet', 'szkielet', 'nietoperz', 'nietoperz']] },
    { c: 3, j: 5, fale: [['widmo', 'widmo', 'szkielet'], ['widmo', 'widmo', 'widmo', 'szkielet', 'szkielet']], runa: 'swiatlo' },
    { c: 3, j: 5, fale: [['nagrobek', 'szkielet', 'szkielet'], ['nagrobek', 'nagrobek', 'widmo', 'widmo', 'szkielet'], ['szkielet', 'szkielet', '+szkielet', 'widmo', 'widmo', 'widmo']], skrytka: 'swiatlo' },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, fale: [['szkielet', 'szkielet', 'szkielet', 'szkielet', 'widmo'], ['nagrobek', 'nagrobek', '+szkielet', 'widmo', 'widmo'], ['szkielet', 'szkielet', 'szkielet', 'widmo', 'widmo', 'nietoperz', 'nietoperz']], dar: 'ratunek' },
    { c: 3, j: 5, fale: [['nagrobek', 'utopiec', 'utopiec', 'szkielet'], ['+widmo', 'widmo', 'szkielet', 'szkielet', 'nietoperz', 'nietoperz']], runa: 'smierc' },
    { c: 3, j: 6, fale: [['nagrobek', 'nagrobek', 'szkielet', 'szkielet'], ['+nagrobek', 'widmo', 'widmo', 'szkielet', 'szkielet', 'szkielet'], ['utopiec', 'utopiec', '+widmo', 'widmo', 'nagrobek', 'szkielet', 'szkielet']], skrytka: 'smierc' },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, fale: [['wampir']], boss: 1 }
  ] },
  { id: 'swiatynia', nazwa: 'Świątynia gwiazd', koniec: 'Podróż skończona', m: [ // czysta magia i przebudzenie
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, oferta: 'dar' },
    { c: 2, j: 5, fale: [['zbroja', 'zbroja'], ['zbroja', 'zbroja', 'astrolab']] },
    { c: 3, j: 5, fale: [['astrolab', 'zbroja', 'zbroja'], ['astrolab', 'astrolab', 'zbroja', 'zbroja']], dar: 'czysta' },
    { c: 3, j: 5, fale: [['gargulec', 'gargulec', 'astrolab'], ['gargulec', 'gargulec', 'zbroja', 'zbroja', 'astrolab'], ['astrolab', 'astrolab', 'gargulec', 'nietoperz', 'nietoperz', 'nietoperz']], skrytka: 'natura' },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 5, fale: [['zbroja', 'zbroja', 'nietoperz', 'nietoperz', 'nietoperz'], ['gargulec', 'gargulec', 'astrolab', 'astrolab', 'zbroja']], runa: 'pustka' },
    { c: 3, j: 6, fale: [['gargulec', 'gargulec', 'zbroja', 'zbroja', 'astrolab'], ['+zbroja', 'gargulec', 'astrolab', 'astrolab', 'zbroja'], ['gargulec', 'gargulec', 'gargulec', 'nietoperz', 'nietoperz', '+astrolab']], dar: 'przeb' },
    { c: 3, j: 6, fale: [['gargulec', 'gargulec', 'gargulec', 'astrolab'], ['+gargulec', 'zbroja', 'zbroja', 'astrolab', 'astrolab'], ['+zbroja', '+zbroja', 'gargulec', 'gargulec', 'astrolab', 'astrolab']], skrytka: 'pustka' },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, fale: [['kolos']], boss: 1 },
    { c: 2, j: 3, fale: [], wieza: 1, final: 1, zapis: 1 }
  ] }
];
const TRUD = [1, 1.35, 3.2, 4.8, 6.1, 7.3], TEMPO = [1, 1.07, 1.16, 1.25, 1.34], trud = nr => PDR.kr ? TRUD[PDR.kr] + (TRUD[PDR.kr + 1] - TRUD[PDR.kr]) * nr / 10 : 1; // o ile więcej życia mają potwory w kolejnych krainach i o ile są szybsze
const MOWA = { // co mówią goście przy ogniskach: [kraina * 100 + miejsce] = [kto, tekst]
  200: ['kupiec', 'Weź jedno.'], 204: ['kupiec', 'Zimno w plecy.'], 208: ['kupiec', 'Król rzuca głazami.'], 300: ['kupiec', 'Znów ty? Weź.'], 304: ['kupiec', 'Tu widać mało.'], 308: ['kupiec', 'Hrabia nie śpi.'],
  400: ['wampir', 'Przegrałem. Siadam.'], 404: ['wampir', 'Herbata wystygła.'], 408: ['wampir', 'Najpierw strażnicy!']
};

/* ---------- wczytywanie krainy: jej kafle wchodzą na miejsce leśnych pod tymi samymi nazwami ---------- */
const ZES = {}, LAZ = {}; let zestaw = -1, wczytuje = 0;
const NOWE_FIG = ['slimak', 'komar', 'utopiec', 'krolzab', 'pajak', 'nietoperz', 'troll', 'kroltroli', 'szkielet', 'nagrobek', 'kupiec', 'wampir', 'gargulec', 'astrolab', 'zbroja', 'kolos'];
const EFEKTY = ['e_dym', 'e_fala', 'e_grom', 'e_jad', 'e_kamienie', 'e_kolce', 'e_kwiat', 'e_meteor', 'e_plusk', 'e_slup', 'e_wir', 'e_zderzenie', 'kaluza', 'z_woda', 'z_trucizna', 'z_swiatlo', 'z_smierc', 'z_kamien', 'z_pustka'];
const ELEM = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 's1', 's2', 's3', 's4', 's5', 'k1', 'k2', 'k3', 'k4', 'b1', 'b2', 'b3'], PLIKI = [...Array.from({ length: 12 }, (_, i) => 'h0_' + i), 'bruk', 'r_ld', 'r_pd', 'r_lg', 'r_pg', ...ELEM.flatMap(n => ['l_' + n, 'c_' + n])];
function obrazek(n, kat = '') { return new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => zle(new Error('Brak pliku ' + kat + n)); i.src = `g/${kat}${n}.webp?v=41`; }); }
function laz(n) { if (I[n]) return I[n]; if (!LAZ[n]) { LAZ[n] = 1; obrazek(n).then(i => { I[n] = i; }, () => { setTimeout(() => { LAZ[n] = 0; }, 4000); }); } return null; } // obrazek, który doczytuje się dopiero, gdy jest potrzebny
function potworyKrainy(nr) { const l = new Set(nr > 3 ? ['wampir'] : []); for (const p of KRAINY[nr].m) for (const n of p.fale.flat()) { const k = n.replace('+', ''); l.add(k); for (const s of M[k].slugi || []) l.add(s); } if (nr > 1) l.add('kupiec'); return [...l].filter(k => NOWE_FIG.includes(k)); }
function zloty(i) { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); k.globalCompositeOperation = 'soft-light'; k.fillStyle = '#ffb52e'; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'source-over'; k.globalAlpha = .22; k.fillStyle = '#ffc23a'; k.fillRect(0, 0, c.width, c.height); k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.drawImage(i, 0, 0); return c; }
async function wczytajKraine(nr, post = () => {}) {
  const K = KRAINY[nr], obr = {}, pot = potworyKrainy(nr).filter(n => !V[n]), l = [...(ZES[nr] ? [] : PLIKI.map(n => [K.id + '/', n, obr])), ...pot.flatMap(n => (n === 'kupiec' ? [n] : [n, n + '_p1', n + '_p2']).map(q => ['', q, I])), ...(nr ? EFEKTY : []).filter(n => !I[n]).map(n => ['', n, I])];
  let jest = 0; await Promise.all(l.map(async ([kat, n, o]) => { o[n] = await obrazek(n, kat); post(++jest / l.length); })); post(1);
  if (!ZES[nr]) { const lista = (re, naj, wys) => Object.fromEntries(Object.keys(obr).filter(k => re.test(k) && !(K.bez || []).includes(k)).map(k => [k.slice(2), [min(naj, wys * obr[k].width / obr[k].height), 1]])); ZES[nr] = { obr, listy: [lista(/^l_d/, 158, 172), lista(/^l_k/, 100, 95), lista(/^l_s/, 84, 80)] }; }
  const wV = n => { V[n] = { n: I[n], b: filtr(I[n], '#fff', .8) }; }; for (const n of pot) { wV(n); if (n !== 'kupiec') { wV(n + '_p1'); wV(n + '_p2'); } }
  for (const n of new Set(K.m.flatMap(p => p.fale.flat()).filter(n => n[0] === '+').map(n => IMG[n.slice(1)] || n.slice(1)))) if (!V[n + '_zloty']) for (const s of ['', '_p1', '_p2']) { I[n + '_zloty' + s] = zloty(I[n + s]); wV(n + '_zloty' + s); }
}
function ustawZestaw(nr) { // podmienia kafle i drzewa na zestaw krainy i przyciemnia je dla dalszych rzędów
  if (zestaw === nr) return; const Z = ZES[nr]; for (const k of Object.keys(I)) if (/^[lc]_|^f\d_/.test(k)) delete I[k]; Object.assign(I, Z.obr); [DRZ, NIZ, KRZ] = Z.listy; const el = [...Object.keys(DRZ), ...Object.keys(NIZ), ...Object.keys(KRZ), 'b1', 'b2', 'b3'];
  for (let gl = 1; gl <= GLAB; gl++) { // im dalej od polany, tym ciemniejsza podłoga i drzewa; głębię wystarczy trzymać w połowie rozmiaru
    for (let i = 0; i < 12; i++) I['f' + gl + '_' + i] = filtr(I['h0_' + i], '#04060f', [0, 0, .4, .66, .85][gl], gl > 1 ? .5 : 1);
    for (const n of el) I['l_' + n + '_' + gl] = gl > 1 ? filtr(I['l_' + n], '#04060f', [0, 0, .3, .56, .78][gl], .5) : I['l_' + n];
  }
  for (const k in SYL) delete SYL[k]; gotowe.clear(); kamDane = null; for (const k in ZES) if (+k && +k !== nr) delete ZES[k]; zestaw = nr;
}
async function wejdzDo(nr) { // ekran ładowania z tytułem gry i nazwą krainy
  const K = KRAINY[nr]; if (zestaw === nr && potworyKrainy(nr).every(n => V[n])) return; wczytuje = 1; const e = $('ladowanie'); e.hidden = false; e.classList.remove('znika'); $('laduje').hidden = false; $('laduje').textContent = K.nazwa; e.querySelector('.tlo').src = 'g/lad2.webp?v=41'; /* między krainami mag i szop idą dalej */ cel_lad = lad = 0; const pasek = ladowanie();
  for (let n = 0; ; n++) { try { await wczytajKraine(nr, postep); break; } catch (x) { if (n > 2) { $('laduje').textContent = 'Nie udało się wczytać krainy. Odśwież stronę.'; throw x; } await new Promise(r => setTimeout(r, 900)); } }
  ustawZestaw(nr); await pasek; wczytuje = 0; koniecLadowania();
}

/* ---------- co stoi na polanach ---------- */
const OLTARZ = { czysta: 1, przeb: 1 }, maDar = d => d === 'r2' ? PDR.roz > 2 : d === 'atak' ? PDR.guz > 0 : d === 'ratunek' ? PDR.guz > 1 : !!PDR[d];
const kluczM = p => PDR.kr * 100 + p.nr;
function rozstaw(p) {
  const na = (x, y) => p.zbior.has(poleNa(x, y));
  if (p.dar && (OLTARZ[p.dar] || !maDar(p.dar))) { S.rzeczy.push({ dar: p.dar, wziety: maDar(p.dar), x: p.sr.x, y: p.sr.y, z: 0, p, t: -.7 }); if (OLTARZ[p.dar]) S.glazy.push({ x: p.sr.x, y: p.sr.y, r: 40 }); }
  if (p.ognisko) for (const [k, s] of [...(PDR.kr > 1 ? [['kupiec', 1]] : []), ...(PDR.kr > 3 ? [['wampir', -1]] : [])]) for (const [a, b] of [[112, -34], [118, 26], [92, -70], [100, 56], [-112, -34], [-112, 30]]) { // goście stoją przy ogniu, ale nie na drodze
    const x = p.sr.x + a * s, y = p.sr.y + b, z = sign(a) * s; if (![[0, 0], [34 * z, 0], [0, -20], [0, 20]].every(q => na(x + q[0], y + q[1])) || [p.we, p.wy].some(q => hypot(q.x - x, q.y - y) < 80) || S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 70)) continue;
    S.rzeczy.push(fig(k, x, y, { p, gosc: 1, t: -1.1 - .2 * (s < 0) })); S.glazy.push({ x, y, r: 24 }); break; }
  for (let n = 0, t = 0; n < (p.kaluze || 0) && t < 90; t++) { const q = p.pola[floor(random() * p.pola.length)], x = hx(q[0]) + los(-24, 24), y = hy(q[1]) + los(-16, 16); if (![[-56, 0], [56, 0], [0, -34], [0, 34]].every(o => na(x + o[0], y + o[1])) || hypot(x - p.sr.x, (y - p.sr.y) * FL) < 120 || S.kaluze.some(o => hypot(o.x - x, (o.y - y) * FL) < 150)) continue; S.kaluze.push({ x, y, r: 54, p, prad: 0 }); n++; }
}
function wezDar(o) {
  const m = S.mag, d = o.dar, ol = OLTARZ[d]; dzw('dar'); bujnij(m, 9); if (ol) { o.wziety = 1; o.blask = S.t; } else o.nie = 1; for (let i = 0; i < 20; i++) S.okruchy.push({ x: o.x, y: o.y, z: 30, vx: los(-110, 110), vy: los(-30, 30), vz: los(60, 230), o: los(0, 6), vo: los(-9, 9), r: los(2, 4.5), kol: ['#fff3d0', '#e2b04a', '#ffcf5a'][i % 3], t: 0 });
  let g_ = null; if (d === 'r2') { PDR.roz = 3; PDR.ob = max(PDR.ob, 2); g_ = 'r2'; } if (d === 'atak') { PDR.guz = 1; g_ = 'p0'; } if (d === 'ratunek') { PDR.guz = 2; g_ = 'p1'; }
  if (d === 'czysta') { const k = PDR.r[0]; PDR.czysta = 1; PDR.runy.push(k, k); PDR.nowa = k; } if (d === 'przeb') { PDR.przeb = 1; iskry(0); dzw('wybuch'); S.kregi.push({ x: m.x, y: m.y, r: 130, t: 0, typ: 'rea', a: W[PDR.r[0]].kol, b: '#fff6d8', d: .7 }); napis(m, 'Różdżka się budzi!', 2.2); }
  zapisz(); if (d !== 'przeb') S.potem = { t: .5, f: () => { nowe_g = g_; otworzTablice(); } };
}
function krokRzeczy(p) { // goście odzywają się, gdy mag podejdzie
  for (const o of S.rzeczy) if (o.gosc && !o.rzekl && o.t > .5 && o.p === p && odl(o, S.mag) < 190 && tryb === 'gra') { o.rzekl = 1; const q = MOWA[kluczM(p)]; if (q && q[0] === o.k) { napis(o, q[1], 2.8); bujnij(o, 7); } }
}
function rysDar(o, lista) {
  const ol = OLTARZ[o.dar], spad = o.t < .34 ? (1 - (max(0, o.t) / .34) ** 2) * 260 : 0, kol = '#ffd76a';
  if (ol) { const i = laz('oltarz'), w = 128, sw = o.wziety ? .35 : .75 + .2 * sin(S.t * 3); blaskP(o.x, o.y, 118, o.dar === 'przeb' && PDR.r[0] ? W[PDR.r[0]].kol : kol, sw); rysCien(o.x, o.y + 4, spad, 50); if (i) lista.push([o.y + 6, () => g.drawImage(i, o.x - w / 2, o.y - w * i.height / i.width * .62 - spad, w, w * i.height / i.width)]);
    if (!o.wziety && o.t > .34 && PDR.r[0]) { const n = o.dar === 'czysta' ? 3 : 1, ru = I['ru_' + PDR.r[0]]; lista.push([o.y + 40, () => { for (let q = 0; q < n; q++) { const a = S.t * 1.3 + q / n * 2 * PI, R = n > 1 ? 34 : 0; zeton(ru, o.x + cos(a) * R, o.y - 62 + sin(a) * R * .4 + 4 * sin(S.t * 2.6), n > 1 ? 30 : 46); } }]); } return; }
  const z = spad + 10 + 4 * sin(S.t * 2.6), i = laz(o.dar === 'r2' ? 'rz_pusta' : o.dar === 'atak' ? 'guz0' : 'guz1'), w = o.dar === 'r2' ? 104 : 66; if (o.t > .34) blaskP(o.x, o.y, 78 + 6 * sin(S.t * 3), kol, .8); rysCien(o.x, o.y, z, 20); if (i) lista.push([o.y, () => g.drawImage(i, o.x - w / 2, o.y - z - w * .8, w, w * i.height / i.width)]);
}
function rysKlucz(lista) { // nad zamkniętą bramą do skrzyni wisi znak żywiołu, który ją otwiera
  if (!PDR.kr) return; for (const p of S.mapa) if (p.bSk && p.bSk.zamk && p.stan !== 'czeka' && p.bSk.f > .9) { const b = p.bSk, y = b.sy - b.h * .75 - 18 + 3 * sin(S.t * 2.4), kol = W[p.skrytka].kol; lista.push([b.sy + 60, () => { blaskP(b.x, y, 40, kol, .7, 1); zeton(I['ru_' + p.skrytka], b.x, y, 36); }]); }
}

/* ---------- powrót do Wieży ---------- */
function final(dt) {
  const w = S.wst, m = S.mag, p = w.p; if (p.stan !== 'walka' || m.t < .34) return; if (!w.idzie) { if (odl(m, w.mistrz) > 138 && odl(m, p.sr) > 70) return; w.idzie = 1; S.stoj = 1; palec = null; ster.x = ster.y = 0; }
  const q = w.t; w.t += dt; const chw = t => q < t && w.t >= t;
  if (chw(.3)) { RUNY.forEach((r, i) => S.rzeczy.push({ runa: r, krag: i / 10 * 2 * PI, x: m.x, y: m.y, z: 50, t: -.1 - i * .09 })); dzw('dar'); }
  for (const o of S.rzeczy) if (o.krag !== undefined) { const a = o.krag + w.t * .8, R = 92 * min(1, max(0, (w.t - .3) * 1.4)); o.x = m.x + cos(a) * R; o.y = m.y + 6 + sin(a) * R * .5; o.z = 48 + 5 * sin(w.t * 3 + o.krag * 3); }
  if (chw(2.6)) { napis(m, 'A… a…', 1.5); dzw('wdech'); } if (w.t > 2.6 && w.t < 4) m.a = -11 * min(1, (w.t - 2.6) / .8) + sin(S.t * 55) * 1.1;
  if (chw(4)) { m.a = 0; napis(w.mistrz, 'Nawet nie próbuj.', 3); bujnij(w.mistrz, 13); w.mistrz.pod = .001; dzw('stuk', 1.4); } if (chw(7.4)) { S.wygrana = 1; S.koniec = .001; dzw('dar'); }
}

/* ---------- wybór przy ognisku: kapelusz, prezent kupca, księga reakcji ---------- */
let of_ = null;
function otworzOferte(co, potem) {
  of_ = { co, potem, wyb: null, l: [] }; if (co === 'kapelusz') { of_.l = ['', ...RUNY.filter(r => PDR.runy.includes(r))]; of_.wyb = PDR.kap || ''; }
  if (co === 'dar') { of_.l = tasuj(Object.keys(T).filter(k => !ma(k) && (k !== 'klepsydra' || PDR.guz))).slice(0, 3); if (!of_.l.length) return potem(); }
  tryb = 'oferta'; palec = null; ster.x = ster.y = 0; for (const k in klaw) klaw[k] = 0; $('oferta').hidden = false; dzw('karta'); rysOferte(1);
}
function rysOferte(nowe) {
  const { co, wyb, l } = of_, e = $('wybierz'), o = $('opis2'); e.className = co; $('oferta').querySelector('h1').textContent = { kapelusz: 'Wybierz kapelusz', dar: 'Weź jedno', ksiega: 'Księga reakcji' }[co];
  if (co === 'kapelusz') { e.innerHTML = l.map(k => `<button role="radio" data-k="${k}" aria-checked="${k === wyb}" aria-label="${KAP[k].nazwa}"><img src="g/ki_${k}.webp?v=41" alt=""></button>`).join(''); const K = KAP[wyb]; o.innerHTML = `<b>${K.nazwa}</b><span class="plus">${K.plus}</span><span class="minus">${K.minus}</span>`; }
  if (co === 'dar') { e.innerHTML = l.map((k, n) => `<button class="towar${nowe ? ' nowa' : ''}" role="radio" data-k="${k}" aria-checked="${k === wyb}" style="--kol:#8a6bb8;--n:${n}"><img src="g/t_${k}.webp?v=41" alt=""><span><b>${T[k].nazwa}</b><em>${T[k].plus}</em>${T[k].minus ? `<em class="minus">${T[k].minus}</em>` : ''}</span></button>`).join(''); o.innerHTML = ''; }
  if (co === 'ksiega') { const z = Object.keys(REAKCJE); e.innerHTML = PDR.ksiega.filter(k => REAKCJE[k]).map(k => { const [a, b] = k.split('+'); return `<p><img src="g/ru_${a}.webp?v=41" alt="${W[a].nazwa}"><img src="g/ru_${b}.webp?v=41" alt="${W[b].nazwa}"><span>${REAKCJE[k].nazwa}</span></p>`; }).join('') || '<em>Traf wroga dwoma żywiołami</em>'; o.innerHTML = `<b>${PDR.ksiega.length} z ${z.length}</b>`; }
  $('wez').disabled = wyb === null && co !== 'ksiega'; $('wez').textContent = { kapelusz: 'Zakładam', dar: wyb ? 'Biorę' : 'Wybierz rzecz', ksiega: 'Wróć' }[co];
}
function wezOferte() {
  const { co, wyb, potem } = of_, m = S.mag; if (co !== 'ksiega' && wyb === null) return; const b = m.max;
  if (co === 'kapelusz') { PDR.kap = wyb; dzw('karta'); bujnij(m, 9); } if (co === 'dar') { przedmioty.push(wyb); dzw('dar'); } m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b)));
  const id = S.ogn ? kluczM(S.ogn.p) : 0; if (co !== 'ksiega' && S.ogn?.p.oferta === co && !PDR.dary.includes(id)) PDR.dary.push(id); $('oferta').hidden = true; zapisz(); zycie(); potem();
}
function przyOgniuPdr() {
  const p = S.ogn.p, K = MIEJSCA[p.nr], id = kluczM(p), tab = () => { if (K.ob > PDR.ob) { PDR.ob = K.ob; nowe_g = 'm' + (K.ob - 1); } otworzTablice(1); };
  if (K.oferta && !PDR.dary.includes(id)) otworzOferte(K.oferta, tab); else tab();
}

/* ---------- przyciski ataku i ratunku ---------- */
const bylGuz = ['', ''];
function guziki() {
  const gra_ = tryb === 'gra' && S && !S.koniec && !S.pokaz; for (const n of [0, 1]) {
    const e = $(n ? 'ratunek' : 'atak'), k = PDR ? n < PDR.guz && PDR.p[n] : n ? 'test' : null, jest = gra_ && !!k; if (e.hidden === jest) e.hidden = !jest; if (!jest) continue;
    if (bylGuz[n] !== k) { bylGuz[n] = k; const [a, b] = e.querySelectorAll('img'); a.src = k === 'test' ? 'g/przycisk_ratunek.webp' : `g/guz${n}.webp?v=41`; b.hidden = k === 'test'; if (k !== 'test') { b.src = `g/ru_${k}.webp?v=41`; e.setAttribute('aria-label', (n ? 'Ratunek: ' : 'Atak: ') + OPISP[k][n]); } else e.setAttribute('aria-label', 'Ratunek: odepchnij i zamroź'); }
    const cd = PDR ? S.cd[n] / (S.cdm[n] || 1) : max(0, S.mag.ratunek) / czasTarczy(), il = Math.round((1 - cd) * 100); if (e.il !== il) { e.il = il; e.style.setProperty('--ile', il + '%'); }
    e.classList.toggle('podpowiedz', !!PDR && !(PDR.uzyte >> n & 1) && cd <= 0 && S.wrogowie.some(zywy));
  }
}
function rysTytul(w, h) { // nazwa krainy na początku drogi
  const q = S.tytul; if (!q || S.t > q.d) return; const al = min(1, S.t / .4) * min(1, (q.d - S.t) / .6); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 32px Palatino Linotype,Palatino,Georgia,serif'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0d0a1ee0'; g.strokeText(tl(q.txt), w / 2, h * .18); g.fillStyle = '#ffd98a'; g.fillText(tl(q.txt), w / 2, h * .18); g.restore();
}
