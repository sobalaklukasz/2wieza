'use strict';
/* Podróż: pięć krain, ich kafle i potwory, znaleziska na polanach, goście przy ogniskach, kapelusze, księga reakcji i powrót do Wieży.
   Ładuje się przed podroz.js i gra.js, a z ich funkcji korzysta dopiero w trakcie gry. */

/* c, j: połowa szerokości i wysokości polany w polach; zapis: tu wraca się po przegranej; runa: leży przy ognisku, żeby od razu dało się ją włożyć w różdżkę; dar: leży na polanie i trzeba go podnieść przed walką;
   skrytka: skrzynia za bramą, którą otwiera podany żywioł (autor kazał je usunąć, żadna kraina ich teraz nie ma); ob: ile kości run jest od tego stołu; lekcja: co nowego pokazuje ten stół (stol.js); oferta: co czeka przy ogniu */
const KRAINY = [
  { id: '', nazwa: 'Mroczny las', koniec: 'Las za tobą', m: [
    { c: 2, j: 3, fale: [], wieza: 1, zapis: 1 },
    { c: 2, j: 4, fale: [['!slime'], ['slime', 'slime', 'slime']], zapis: 1 },
    { c: 2, j: 5, fale: [['slime', 'slime', 'slime'], ['slime', 'slime', 'slime', 'slime']] },
    { c: 2, j: 5, fale: [['!ropucha'], ['ropucha', 'slime', 'slime']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'piorun', lekcja: 1 },
    { c: 3, j: 5, fale: [['ropucha', 'slime', 'slime'], ['ropucha', 'ropucha', 'slime']] },
    { c: 3, j: 5, fale: [['!grzyb'], ['grzyb', 'grzyb', 'slime']] },
    { c: 2, j: 5, fale: [['!sowa'], ['sowa', 'sowa', 'grzyb']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'natura', lekcja: 2 },
    { c: 3, j: 6, fale: [['krolowa']], boss: 1 },
    { c: 2, j: 5, fale: [['!golem'], ['golem', 'slime']], zapis: 1 } // próba drugiej różdżki
  ] },
  { id: 'bagno', nazwa: 'Mgliste bagno', koniec: 'Bagno za tobą', m: [ // reakcje żywiołów, kałuże, trzecia różdżka
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, lekcja: 3 },
    { c: 2, j: 5, fale: [['!slimak'], ['slimak', 'slime', 'slime']] },
    { c: 3, j: 5, fale: [['slime', 'slime', 'ropucha'], ['slimak', 'slimak', 'slime']], kaluze: 2 },
    { c: 3, j: 5, fale: [['!komar'], ['komar', 'komar', 'komar'], ['komar', 'komar', 'slimak']], kaluze: 2 },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'woda', ob: 2, lekcja: 4 },
    { c: 3, j: 5, fale: [['slimak', 'slime', 'slime', 'slime'], ['ropucha', 'ropucha', 'komar']], kaluze: 2 },
    { c: 3, j: 5, fale: [['!utopiec'], ['utopiec', 'komar', 'komar']], dar: 'r2', kaluze: 2 },
    { c: 3, j: 6, fale: [['utopiec', 'utopiec', 'slimak'], ['+ropucha', 'komar', 'komar', 'slime']], kaluze: 3 },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'trucizna', ob: 3, lekcja: 5 },
    { c: 3, j: 6, fale: [['krolzab']], boss: 1, kaluze: 2 }
  ] },
  { id: 'jaskinia', nazwa: 'Lodowa jaskinia', koniec: 'Jaskinia za tobą', bez: ['l_s2'], m: [ // kulki
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, lekcja: 6 },
    { c: 2, j: 5, fale: [['!pajak'], ['pajak', 'pajak', 'pajak']] },
    { c: 3, j: 5, fale: [['pajak', 'pajak', 'pajak'], ['pajak', 'pajak', 'slimak']] },
    { c: 3, j: 5, fale: [['!nietoperz'], ['nietoperz', 'nietoperz', 'nietoperz', 'pajak']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'zimno', lekcja: 7 },
    { c: 3, j: 5, fale: [['golem', 'pajak', 'pajak'], ['pajak', 'pajak', 'pajak', 'nietoperz']] },
    { c: 3, j: 6, fale: [['!troll'], ['troll', 'nietoperz', 'nietoperz', 'pajak']] },
    { c: 3, j: 5, fale: [['troll', 'pajak', 'pajak'], ['+pajak', 'pajak', 'nietoperz', 'nietoperz']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'kamien' },
    { c: 3, j: 6, fale: [['kroltroli']], boss: 1 }
  ] },
  { id: 'cmentarz', nazwa: 'Stary cmentarz', koniec: 'Cmentarz za tobą', m: [ // przycisk ratunku, duchy widać dopiero w świetle
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 2, j: 5, fale: [['!szkielet'], ['szkielet', 'szkielet', 'szkielet']] },
    { c: 3, j: 5, fale: [['!widmo'], ['widmo', 'widmo', 'szkielet']] },
    { c: 3, j: 5, fale: [['!nagrobek'], ['nagrobek', 'szkielet', 'szkielet']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'swiatlo' },
    { c: 3, j: 6, fale: [['szkielet', 'szkielet', 'szkielet', 'szkielet'], ['nagrobek', 'widmo', 'widmo']], },
    { c: 3, j: 5, fale: [['szkielet', 'szkielet', 'szkielet', 'nietoperz'], ['nagrobek', 'widmo', 'szkielet']] },
    { c: 3, j: 6, fale: [['nagrobek', 'nagrobek', 'szkielet'], ['+widmo', 'widmo', 'szkielet', 'szkielet']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'smierc' },
    { c: 3, j: 6, fale: [['wampir']], boss: 1 }
  ] },
  { id: 'swiatynia', nazwa: 'Świątynia gwiazd', koniec: 'Podróż skończona', m: [ // wiatr i przebudzenie
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 2, j: 5, fale: [['!zbroja'], ['zbroja', 'zbroja']] },
    { c: 3, j: 5, fale: [['!astrolab'], ['astrolab', 'zbroja', 'zbroja']] },
    { c: 3, j: 5, fale: [['!gargulec'], ['gargulec', 'gargulec', 'astrolab']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1, runa: 'wiatr' }, // ostatni żywioł jest tu, a nie tuż przed bossem, żeby dało się nim pograć
    { c: 3, j: 5, fale: [['zbroja', 'zbroja', 'nietoperz', 'nietoperz'], ['gargulec', 'gargulec', 'astrolab']] },
    { c: 3, j: 6, fale: [['gargulec', 'zbroja', 'zbroja'], ['+zbroja', 'astrolab', 'astrolab']], dar: 'przeb' },
    { c: 3, j: 6, fale: [['gargulec', 'gargulec', 'astrolab'], ['+gargulec', 'zbroja', 'zbroja']] },
    { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 },
    { c: 3, j: 6, fale: [['kolos']], boss: 1 },
    { c: 2, j: 3, fale: [], wieza: 1, final: 1, zapis: 1 }
  ] }
];
const TRUD = [1, 1.7, 5.5, 10, 14.5, 18], TEMPO = [1, 1.1, 1.25, 1.45, 1.55], trud = nr => PDR.kr ? TRUD[PDR.kr] + (TRUD[PDR.kr + 1] - TRUD[PDR.kr]) * nr / 10 : 1; // o ile więcej życia mają potwory w kolejnych krainach i o ile są szybsze
const MOWA = { // co mówią goście przy ogniskach: [kraina * 100 + miejsce] = [kto, tekst]
  400: ['wampir', 'Przegrałem. Siadam.'], 404: ['wampir', 'Herbata wystygła.'], 408: ['wampir', 'Najpierw strażnicy!']
};

/* ---------- wczytywanie krainy: jej kafle wchodzą na miejsce leśnych pod tymi samymi nazwami ---------- */
const ZES = {}, LAZ = {}; let zestaw = -1, wczytuje = 0;
const NOWE_FIG = ['slimak', 'komar', 'utopiec', 'krolzab', 'pajak', 'nietoperz', 'troll', 'kroltroli', 'szkielet', 'nagrobek', 'wampir', 'gargulec', 'astrolab', 'zbroja', 'kolos', ...['goblin', 'kret', 'lis', 'niedzwiedz', 'krasnolud', 'sroka', 'ropucha'].map(k => 'ps_' + k)];
const EFEKTY = ['e_dym', 'e_fala', 'e_grom', 'e_jad', 'e_kamienie', 'e_kolce', 'e_kwiat', 'e_meteor', 'e_plusk', 'e_slup', 'e_wir', 'e_klatwa', 'e_zderzenie', 'kaluza1', 'kaluza2', 'kaluza3', 'kaluza4', 'z_woda', 'z_trucizna', 'z_swiatlo', 'z_smierc', 'sw1', 'sw2', 'sw3', 'sm1', 'sm2', 'sm3', 'z_kamien', 'z_wiatr'];
const ELEM = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 's1', 's2', 's3', 's4', 's5', 'k1', 'k2', 'k3', 'k4', 'b1', 'b2', 'b3'], PLIKI = [...Array.from({ length: 12 }, (_, i) => 'h0_' + i), 'bruk', 'r_ld', 'r_pd', 'r_lg', 'r_pg', ...ELEM.flatMap(n => ['l_' + n, 'c_' + n])];
function obrazek(n, kat = '') { return new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => zle(new Error('Brak pliku ' + kat + n)); i.src = `g/${kat}${n}.webp?v=166`; }); }
function laz(n) { if (I[n]) return I[n]; if (!LAZ[n]) { LAZ[n] = 1; obrazek(n).then(i => { I[n] = i; if (/^(kap|mr)_/.test(n) && tryb === 'tablica' && !Object.keys(leca).length) rysMagaT(); }, () => { setTimeout(() => { LAZ[n] = 0; }, 4000); }); } return null; } // obrazek, który doczytuje się dopiero, gdy jest potrzebny
function potworyKrainy(nr) { const l = new Set(nr > 3 ? ['wampir'] : []); for (const p of KRAINY[nr].m) for (const n of p.fale.flat()) { const k = goly(n); l.add(k); for (const s of M[k].slugi || []) l.add(s); } if (PDR) for (const k of Kupcy.krainy(nr)) l.add(k); return [...l].filter(k => NOWE_FIG.includes(k)); }
function zloty(i) { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); k.globalCompositeOperation = 'soft-light'; k.fillStyle = '#ffb52e'; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'source-over'; k.globalAlpha = .22; k.fillStyle = '#ffc23a'; k.fillRect(0, 0, c.width, c.height); k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.drawImage(i, 0, 0); return c; }
/* Obrazki okna z runami: muszą być w pamięci, zanim zacznie się Podróż, bo inaczej okno domalowuje się na oczach gracza. Razem z nimi kapelusz i różdżki, które mag ma teraz na sobie. */
let male_ = null; const MALE = () => male_ ||= ['blysk', 'ulepsz', 'klejnot', 'klejnot0', 'gn_d1', 'gn_d2', 'gn_d3', 'gn_m1', 'gn_m2', 'gn_m3', 'wieko', 'wieko_m', 'gl_pusta', 'ksiega_ik', 'e_dym', ...RUNY.flatMap(k => ['gl_' + k, ...new Set(U[k].map(u => 'u_' + k + u.o))])]; // dopiero przy użyciu, bo runy i kapelusze są w plikach wczytywanych później
const mrRuny = k => ['', 2, 3].flatMap(s => ['p', 'l', 'u'].map(h => `mr_${h}_${k}${s}`)), male = () => [...MALE(), ...(PDR ? [...PDR.r.filter(Boolean).flatMap(mrRuny), ...czynne().map(R => 're_' + R.id), ...(PDR.kap ? ['kap_' + PDR.kap] : []), ...(PDR.kosci ? [...SK_IM, ...Object.keys(REAKCJE).map(k => 're_' + k)] : [])] : [])];
async function grzejMale() { // w menu, po cichu: najpierw okno, potem pozostałe różdżki
  const wez = l => Promise.all(l.filter(n => !I[n]).map(n => obrazek(n).then(i => { I[n] ||= i; }, () => {}))); await wez(MALE()); await wez([...Object.keys(REAKCJE).map(k => 're_' + k), 're_pien', 'e_jad', 'e_kolce']); await wez(Object.keys(RZECZY).map(k => 't_' + k)); await wez(Object.keys(NOS).map(k => 'no_' + k)); for (const k of RUNY) await wez(mrRuny(k));
}
async function wczytajKraine(nr, post = () => {}) {
  const K = KRAINY[nr], obr = {}, pot = potworyKrainy(nr).filter(n => !V[n]), l = [...(ZES[nr] ? [] : PLIKI.map(n => [K.id + '/', n, obr])), ...pot.flatMap(n => (/^ps_/.test(n) ? [n] : [n, n + '_p1', n + '_p2', ...(n === 'krolzab' ? ['krolzab_u', 'jezyk', 'pas_slina'] : [])]).map(q => ['', q, I])), ...[...new Set([...(nr ? EFEKTY : []), ...(nr === 2 ? ['siec_z'] : nr === 4 ? ['wsk_d', 'wsk_k'] : []), ...male()])].filter(n => !I[n]).map(n => ['', n, I])];
  let jest = 0; await Promise.all(l.map(async ([kat, n, o]) => { o[n] = await obrazek(n, kat); post(++jest / l.length); })); post(1);
  if (!ZES[nr]) { const lista = (re, naj, wys) => Object.fromEntries(Object.keys(obr).filter(k => re.test(k) && !(K.bez || []).includes(k)).map(k => [k.slice(2), [min(naj, wys * obr[k].width / obr[k].height), 1]])); ZES[nr] = { obr, listy: [lista(/^l_d/, 158, 172), lista(/^l_k/, 100, 95), lista(/^l_s/, 84, 80)] }; }
  const wV = n => { V[n] = { n: I[n], b: filtr(I[n], '#fff', .5) }; }; for (const n of pot) { wV(n); if (!/^ps_/.test(n)) { wV(n + '_p1'); wV(n + '_p2'); } if (n === 'krolzab') { I.pas_slina_c = filtr(I.pas_slina, '#0e1a0a', .55); for (const s of ['', '_p1', '_p2']) { const i = I[n + s], c = I['krolzab_o' + s] = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.width; c.height = i.height; k.drawImage(i, 0, 0); k.drawImage(I.krolzab_u, 0, 0); wV('krolzab_o' + s); } } /* ta sama figurka z otwartą paszczą, na czas ataku językiem */ }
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
  const K = KRAINY[nr]; if (zestaw === nr && potworyKrainy(nr).every(n => V[n]) && male().every(n => I[n])) return; wczytuje = 1; const e = $('ladowanie'), ob = $('lad_kr'); e.classList.add('kraina'); ob.style.opacity = 0; ob.onload = () => { ob.style.opacity = 1; }; ob.src = `g/lad${nr}.webp?v=166`; e.hidden = false; e.classList.remove('znika'); $('laduje').hidden = false; $('laduje').textContent = K.nazwa; cel_lad = lad = 0; const pasek = ladowanie();
  for (let n = 0; ; n++) { try { await wczytajKraine(nr, postep); break; } catch (x) { if (n > 2) { $('laduje').textContent = 'Nie udało się wczytać krainy. Odśwież stronę.'; throw x; } await new Promise(r => setTimeout(r, 900)); } }
  ustawZestaw(nr); await pasek; wczytuje = 0; koniecLadowania(); if (nr < 4) new Image().src = `g/lad${nr + 1}.webp?v=166`;
}

/* ---------- co stoi na polanach ---------- */
const OLTARZ = { czysta: 1, przeb: 1 }, maDar = d => d === 'r1' ? PDR.roz > 1 : d === 'r2' ? PDR.roz > 2 : d === 'atak' ? PDR.guz > 0 : d === 'ratunek' ? PDR.guz > 1 : !!PDR[d];
const kluczSk = p => p.skrytka === 'czysta' ? PDR.r[0] : p.skrytka; // w świątyni skrzynię otwiera żywioł głównej różdżki
/* Kamienie przycisków leżą przy pierwszym ognisku jaskini i cmentarza, bo tylko przy ogniu da się włożyć w nie runę. Kto ma starszy zapis, znajdzie zaległy kamień przy najbliższym ognisku. */
const guzKr = kr => PDR && PDR.kosci ? 0 : max(0, min(2, kr - 1)), guzTu = p => p.ognisko && PDR.guz < guzKr(PDR.kr) && !S.mapa.some(q => q.ognisko && q.nr < p.nr);
const kluczM = p => PDR.kr * 100 + p.nr;
function kamienOgniska(p) {
  if (guzTu(p)) { const a = p.we.x - p.sr.x, b = p.we.y - p.sr.y, l = hypot(a, b) || 1; S.rzeczy.push({ dar: PDR.guz ? 'ratunek' : 'atak', x: p.sr.x + a / l * 74, y: p.sr.y - 4 + b / l * 66, z: 0, p, t: -.9 }); }
}
function rozstaw(p) {
  const na = (x, y) => p.zbior.has(poleNa(x, y));
  if (p.dar && (OLTARZ[p.dar] || !maDar(p.dar))) { S.rzeczy.push({ dar: p.dar, wziety: maDar(p.dar), x: p.sr.x, y: p.sr.y, z: 0, p, t: -.7 }); if (OLTARZ[p.dar]) S.glazy.push({ x: p.sr.x, y: p.sr.y, r: 40 }); }
  if (!p.proba) kamienOgniska(p);
  if (Kupcy.jest(p)) postawKupca(p, na);
  if (p.ognisko) for (const [k, s] of (PDR.kr > 3 ? [['wampir', -1]] : [])) for (const [a, b] of [[112, -34], [118, 26], [92, -70], [100, 56], [-112, -34], [-112, 30]]) { // goście stoją przy ogniu, ale nie na drodze
    const x = p.sr.x + a * s, y = p.sr.y + b, z = sign(a) * s; if (![[0, 0], [34 * z, 0], [0, -20], [0, 20]].every(q => na(x + q[0], y + q[1])) || [p.we, p.wy].some(q => hypot(q.x - x, q.y - y) < 80) || S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 70)) continue;
    S.rzeczy.push(fig(k, x, y, { p, gosc: 1, t: -1.1 - .2 * (s < 0) })); S.glazy.push({ x, y, r: 24 }); break; }
  for (let n = 0, t = 0; n < (p.kaluze || 0) && t < 90; t++) { const q = p.pola[floor(random() * p.pola.length)], x = hx(q[0]) + los(-24, 24), y = hy(q[1]) + los(-16, 16); if (![[-56, 0], [56, 0], [0, -34], [0, 34]].every(o => na(x + o[0], y + o[1])) || hypot(x - p.sr.x, (y - p.sr.y) * FL) < 120 || S.kaluze.some(o => hypot(o.x - x, (o.y - y) * FL) < 150)) continue; S.kaluze.push({ x, y, r: los(48, 60), n: (p.nr * 3 + n) % 4 + 1, l: random() < .5 ? -1 : 1, p, prad: 0 }); n++; }
}
function polozRozdzke(p) { // spada na widoku, ale nie prosto na maga: trzeba po nią podejść
  const m = S.mag; let c = p.sr, naj = 1e9; for (let i = 0; i < 200; i++) { const a = random() * 2 * PI, r = los(95, 150), q = { x: m.x + cos(a) * r, y: m.y + sin(a) * r * .8 }; if (!wolno(q.x, q.y, 26) || !wPolanie(p, q)) continue; const d = hypot(q.x - p.sr.x, q.y - p.sr.y); if (d < naj) { naj = d; c = q; } }
  S.rzeczy.push({ dar: 'r1', x: c.x, y: c.y, z: 0, p, t: -.5 });
}
function wezDar(o) {
  const m = S.mag, d = o.dar, ol = OLTARZ[d]; dzw('dar'); bujnij(m, 9); if (ol) { o.wziety = 1; o.blask = S.t; } else o.nie = 1; krag({ x: o.x, y: o.y }, 'blysk', 80, { d: .5 });
  let g_ = null; if (d === 'r1') { PDR.roz = 2; g_ = 'r1'; } if (d === 'r2') { PDR.roz = 3; PDR.ob = max(PDR.ob, 2); g_ = 'r2'; }
  if (d === 'czysta') { PDR.czysta = 1; napis(m, ['Czysta magia!', 'Trzy takie same różdżki: +50%'], 3.4); } if (d === 'przeb') { PDR.przeb = 1; iskry(0); dzw('wybuch'); S.kregi.push({ x: m.x, y: m.y, r: 130, t: 0, typ: 'rea', a: (W[PDR.r[0]] || W.ogien).kol, b: '#fff6d8', d: .7 }); napis(m, ['Różdżka się budzi!', 'Pierwsza bije mocniej o 25%'], 3); }
  zapisz(); if (g_) { nowe_g = g_; nowaRozdzka(+g_[1]); }
}
function krokRzeczy(p) { // goście odzywają się, gdy mag podejdzie
  krokKupca();
  for (const o of S.rzeczy) if (o.gosc && !o.rzekl && o.t > .5 && o.p === p && odl(o, S.mag) < 190 && tryb === 'gra') { o.rzekl = 1; const q = o.sklep ? [o.k, Kupcy.mowa(o.k)] : MOWA[kluczM(p)]; if (q && q[0] === o.k) { napis(o, q[1], 2.8); bujnij(o, 7); } }
}
function rysDar(o, lista) {
  const ol = OLTARZ[o.dar], spad = o.t < .34 ? (1 - (max(0, o.t) / .34) ** 2) * 260 : 0, kol = '#ffd76a';
  if (ol) { const i = laz('oltarz'), w = 128, sw = o.wziety ? .35 : .75 + .2 * sin(S.t * 3); blaskP(o.x, o.y, 118, o.dar === 'przeb' && PDR.r[0] ? W[PDR.r[0]].kol : kol, sw); rysCien(o.x, o.y + 4, spad, 50); if (i) lista.push([o.y + 6, () => g.drawImage(i, o.x - w / 2, o.y - w * i.height / i.width * .62 - spad, w, w * i.height / i.width)]);
    if (!o.wziety && o.t > .34 && PDR.r[0]) { const n = o.dar === 'czysta' ? 3 : 1, ru = I['zy_' + PDR.r[0]]; lista.push([o.y + 40, () => { for (let q = 0; q < n; q++) { const a = S.t * 1.3 + q / n * 2 * PI, R = n > 1 ? 34 : 0; zeton(ru, o.x + cos(a) * R, o.y - 62 + sin(a) * R * .4 + 4 * sin(S.t * 2.6), n > 1 ? 38 : 58); } }]); } return; }
  const z = spad + 10 + 4 * sin(S.t * 2.6), i = laz(o.dar[0] === 'r' && o.dar !== 'ratunek' ? 'rz_pusta' : o.dar === 'atak' ? 'guz0' : 'guz1'), w = /^r\d/.test(o.dar) ? 104 : 66; if (o.t > .34) blaskP(o.x, o.y, 78 + 6 * sin(S.t * 3), kol, .8); rysCien(o.x, o.y, z, 20); if (i) lista.push([o.y, () => g.drawImage(i, o.x - w / 2, o.y - z - w * .8, w, w * i.height / i.width)]);
}
function rysKlucz(lista) { // nad zamkniętą bramą do skrzyni wisi znak żywiołu, który ją otwiera
  for (const p of S.mapa) if (p.bSk && p.bSk.zamk && p.stan !== 'czeka' && p.bSk.f > .9) { const b = p.bSk, y = b.sy - b.h * .75 - 18 + 3 * sin(S.t * 2.4), sk = kluczSk(p), kol = W[sk].kol; lista.push([b.sy + 60, () => { blaskP(b.x, y, 40, kol, .7, 1); zeton(I['ru_' + sk], b.x, y, 36); }]); }
}

/* ---------- powrót do Wieży ---------- */
function final(dt) {
  const w = S.wst, m = S.mag, p = w.p; if (p.stan !== 'walka' || m.t < .34) return; if (!w.idzie) { if (odl(m, w.mistrz) > 138 && odl(m, p.sr) > 70) return; w.idzie = 1; S.stoj = 1; palec = null; ster.x = ster.y = 0; }
  const q = w.t; w.t += dt; const chw = t => q < t && w.t >= t;
  if (chw(.1)) laz('final'); if (chw(.3)) { RUNY.forEach((r, i) => S.rzeczy.push({ runa: r, krag: i / 10 * 2 * PI, x: m.x, y: m.y, z: 50, t: -.1 - i * .09 })); dzw('dar'); }
  for (const o of S.rzeczy) if (o.krag !== undefined) { const a = o.krag + w.t * .8, R = 92 * min(1, max(0, (w.t - .3) * 1.4)); o.x = m.x + cos(a) * R; o.y = m.y + 6 + sin(a) * R * .5; o.z = 48 + 5 * sin(w.t * 3 + o.krag * 3); }
  if (chw(2.6)) { napis(m, 'A… a…', 1.5); dzw('wdech'); } if (w.t > 2.6 && w.t < 4) m.a = -11 * min(1, (w.t - 2.6) / .8) + sin(S.t * 55) * 1.1;
  if (chw(4)) { m.a = 0; napis(w.mistrz, 'Nawet nie próbuj.', 3); bujnij(w.mistrz, 13); w.mistrz.pod = .001; dzw('stuk', 1.4); } if (chw(7.4)) { S.wygrana = 1; S.koniec = .001; dzw('dar'); }
}

/* ---------- przyciski ataku i ratunku ---------- */
const bylGuz = ['', ''];
/* Runa w przycisku stygnie po użyciu: znak robi się szary jak wykuty w kamieniu, a potem jego kolor powoli wraca od dołu, aż rozżarzy się cały. Oprawa i kamień się nie zmieniają. */
const ZNAKI = {}, WZ = 150;
const SUROWE = {};
function surowy(k) { // w Podróży z kośćmi w pierścieniu siedzi surowy żywioł z tacy
  if (SUROWE[k]) return SUROWE[k]; const i = laz('sk_bryly'); if (!i) return null; const c = document.createElement('canvas'), s = i.height; c.width = c.height = s; c.getContext('2d').drawImage(i, 'ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split(' ').indexOf(k) * s, 0, s, s, 0, 0, s, s); return SUROWE[k] = c;
}
function znakRuny(k) { // z obrazka runy wycina sam znak: to, co na szarym kamieniu jest kolorowe; daje zimną runę i maskę znaku
  const ko = !!(PDR && PDR.kosci), kl = k + (ko ? '_e' : ''); if (ZNAKI[kl]) return ZNAKI[kl]; const i = ko ? surowy(k) : laz('ru_' + k); if (!i) return null; const pl = () => { const c = document.createElement('canvas'); c.width = c.height = WZ; return c; }, z = pl(), m = pl(), a = z.getContext('2d', { willReadFrequently: true }), b = m.getContext('2d'), s = WZ / max(i.width, i.height), w = i.width * s, h = i.height * s;
  a.drawImage(i, (WZ - w) / 2, (WZ - h) / 2, w, h); const d = a.getImageData(0, 0, WZ, WZ), e = b.createImageData(WZ, WZ), p = d.data, q = e.data, jasny = /smierc|kamien|wiatr/.test(k);
  for (let n = 0; n < p.length; n += 4) { const mx = max(p[n], p[n + 1], p[n + 2]), mn = min(p[n], p[n + 1], p[n + 2]), y = .3 * p[n] + .59 * p[n + 1] + .11 * p[n + 2], x = (n / 4) % WZ - WZ / 2, v = floor(n / 4 / WZ) - WZ / 2, sr = 1 - max(0, min(1, (hypot(x, v) / WZ - .37) * 14)), zn = min(1, max(0, (jasny ? (y - 105) / 50 : max((mx - mn - 70) / 60, (y - 165) / 40)))) * sr * p[n + 3] / 255; if (ko) { const g_ = 16 + y * .42; q[n + 3] = p[n + 3]; q[n] = q[n + 1] = q[n + 2] = 255; p[n] = p[n + 1] = g_; p[n + 2] = g_ * 1.16; continue; } q[n] = q[n + 1] = q[n + 2] = 255; q[n + 3] = zn * 255; const g_ = 34 + y * .3; p[n] += (g_ - p[n]) * zn; p[n + 1] += (g_ - p[n + 1]) * zn; p[n + 2] += (g_ * 1.16 - p[n + 2]) * zn; }
  a.putImageData(d, 0, 0); b.putImageData(e, 0, 0); return ZNAKI[kl] = { zimna: z, maska: m, i, w, h, rob: pl() };
}
function zarRuny(e, k, f) {
  const c = e.querySelector('canvas'), z = znakRuny(k); if (!z) return; const pelny = f >= 1, op = k + (PDR && PDR.kosci ? 'e' : '') + (pelny ? 1 : ''); if (pelny && c.op === op) return; if (pelny && c.op === op.slice(0, -1)) { e.classList.remove('gotowy'); void e.offsetWidth; e.classList.add('gotowy'); } c.op = op;
  const q = c.getContext('2d'); if (c.width !== WZ) c.width = c.height = WZ; q.clearRect(0, 0, WZ, WZ); if (pelny) { q.drawImage(z.i, (WZ - z.w) / 2, (WZ - z.h) / 2, z.w, z.h); return; }
  q.drawImage(z.zimna, 0, 0); const y = WZ * (.86 - .72 * f), t = performance.now() / 1000, fala = p => { p.beginPath(); p.moveTo(0, WZ); for (let x = 0; x <= WZ; x += 6) p.lineTo(x, y + 3 * sin(x * .07 + t * 2.4) + 2 * sin(x * .13 - t * 1.7)); p.lineTo(WZ, WZ); p.closePath(); };
  q.save(); fala(q); q.clip(); q.drawImage(z.i, (WZ - z.w) / 2, (WZ - z.h) / 2, z.w, z.h); q.restore();
  const r = z.rob.getContext('2d'); r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, WZ, WZ); r.lineWidth = 9; r.lineJoin = 'round'; r.strokeStyle = W[k].kol; fala(r); r.stroke(); r.lineWidth = 3.5; r.strokeStyle = '#fff8dc'; r.stroke(); r.globalCompositeOperation = 'destination-in'; r.drawImage(z.maska, 0, 0); q.globalCompositeOperation = 'lighter'; q.drawImage(z.rob, 0, 0); q.globalCompositeOperation = 'source-over';
}
function guziki() {
  const gra_ = tryb === 'gra' && S && !S.koniec && !S.pokaz;
  for (const n of [0, 1]) {
    const e = $(n ? 'ratunek' : 'atak'), k = PDR ? n < PDR.guz && PDR.p[n] : n ? 'test' : null, jest = gra_ && !!k; if (e.hidden === jest) e.hidden = !jest; if (!jest) continue;
    if (bylGuz[n] !== k) { bylGuz[n] = k; const a = e.querySelector('img'), b = e.querySelector('canvas'); a.src = k === 'test' ? 'g/przycisk_ratunek.webp' : `g/guz${n}.webp?v=166`; b.hidden = k === 'test'; b.op = ''; e.style.opacity = ''; if (k !== 'test') { e.setAttribute('aria-label', (n ? 'Ratunek: ' : 'Atak: ') + OPISP[k][n]); } else e.setAttribute('aria-label', 'Ratunek: odepchnij i zamroź'); }
    const cd = PDR ? S.cd[n] / (S.cdm[n] || 1) : max(0, S.mag.ratunek) / czasTarczy(); if (k === 'test') e.style.opacity = cd > 0 ? .35 + .4 * (1 - cd) : 1; else zarRuny(e, k, 1 - cd);
    e.classList.toggle('podpowiedz', !!PDR && !(PDR.uzyte >> n & 1) && cd <= 0 && S.wrogowie.some(zywy));
  }
}
function rysTytul(w, h) { // nazwa krainy na początku drogi
  const q = S.tytul; if (!q || S.t > q.d) return; const al = min(1, S.t / .4) * min(1, (q.d - S.t) / .6); g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 46px ${CZCION}`; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0d0a1ee0'; g.strokeText(tl(q.txt), w / 2, h * .18); g.fillStyle = '#ffd98a'; g.fillText(tl(q.txt), w / 2, h * .18); g.restore();
}
