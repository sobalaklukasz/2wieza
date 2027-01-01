'use strict';
/* NOWE KRAINY. Wypadają na kości krainy w Egzaminie (komisja.js; wtedy PDR.kr to numer od 100, a zapisy, logi, końce i zadania są zwykłe, egzaminowe), a po kolei gra się je w trybie testowym (menu, „Nowe krainy”, tylko przy włączonych Testach; wtedy jest PDR.nk). Każda kraina to jeden plik nk_<id>.js i obrazki w g/<id>/; wczytują się dopiero, gdy ktoś otworzy listę albo wejdzie do krainy.
   Cały opis pliku krainy, haków i pułapek: robocze/NOWE_KRAINY.md. Ten plik tylko je zbiera: numery krain (od 100, żeby nigdy nie trafiły na pięć krain Przygody), potwory, podłogę, haki mechaniki i ekran listy.
   Nic z trybu testowego nie zostaje w grze: zapisy idą do store.cien (gra.js), logi milczą (logi.js), a postęp jednej próby leży osobno pod fig_nk.
   S.nk jest tylko na planszy nowej krainy, więc w starych trybach żaden hak się nie woła i losy gry są takie same jak bez tego pliku. */
const Nk = (() => {
  const SPIS = 'kopalnia piaski wulkan slodycze glebina biblioteka cyrk'.split(' '); // krainy w kolejności listy; ta bez pliku nk_<id>.js po prostu jeszcze się nie pokazuje
  const OD = 4, PIERWSZA = 100, WSPOLNE = /^(fig_(ster|jezyk|glos|dzwiek|miejsca|muz_areny|nk)|wizSound)$/; // OD: miejsca 0-5 nowej krainy są tak trudne jak miejsca 4-9 cmentarza; WSPOLNE: ustawienia, które zapisują się naprawdę
  const DANE = {}, CZYJ = {}, TOKU = {}, PUSTE = {}; let teraz = null; // teraz: kraina, której obrazki są w pamięci; DANE[id]: dodana kraina; CZYJ[potwór]: jego kraina
  const nr = id => PIERWSZA + SPIS.indexOf(id), kraina = n => DANE[SPIS[n - PIERWSZA]], plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, o1 = t => max(0, min(1, t)), wsp = t => { t = o1(t); return t * t * (3 - 2 * t); };
  const plik = (K, n) => n[0] === '/' ? ['', n.slice(1)] : n.includes('/') ? [n.slice(0, n.lastIndexOf('/') + 1), n.slice(n.lastIndexOf('/') + 1)] : [K.id + '/', n]; // 'x': g/<id>/x.webp, 'lod/x': g/lod/x.webp, '/x': g/x.webp
  const adrO = (K, n) => { const [a, b] = plik(K, n); return adr(`g/${a}${b}.webp`); };

  /* ---------- dodanie krainy: woła to jej plik ---------- */
  function dodaj(o) {
    const { id } = o; if (DANE[id]) throw new Error('Kraina ' + id + ' już jest'); for (const k in o.potwory) if (M[k] || FIG[k]) throw new Error(`Potwór ${k} już jest w grze, trzeba go nazwać inaczej`); if (!SPIS.includes(id)) SPIS.push(id);
    const brak = [...['nazwa', 'opis', 'koniec', 'teren', 'potwory', 'miejsca'].filter(q => !o[q]), ...Object.entries(o.potwory).flatMap(([k, q]) => [typeof q.dobil !== 'string' && k + '.dobil', !q.nazwa && k + '.nazwa', !q.m && k + '.m', !(q.img || q.fig && q.spod) && k + '.fig albo spod'].filter(Boolean)), ...Object.entries(o.zrodla || {}).filter(([, q]) => typeof q.dobil !== 'string' || !q.img).map(([z]) => 'zrodla.' + z)]; if (brak.length) throw new Error(`Kraina ${id}: brakuje ${brak.join(', ')}`);
    const K = { haki: {}, zrodla: {}, obrazki: [], stare: [], mowa: [], ...o, nr: nr(id), rz: [{}, {}, {}] }, wl = n => o.ataki && o.ataki[n] ? id + '_' + n : n; Object.assign(ANG, o.ang);
    for (const n in o.ataki || {}) ATAKI[id + '_' + n] = o.ataki[n]; for (const n in o.dzwieki || {}) DZW['nk_' + n] = Dzwieki.tabela['nk_' + n] || o.dzwieki[n]; // dźwięk wybrany przez autora (dzwieki.js) ma pierwszeństwo przed tym z pliku krainy
    for (const [z, q] of Object.entries(K.zrodla)) DOBIL[id + '_' + z] = q.dobil;
    for (const [k, q] of Object.entries(o.potwory)) {
      const m = M[k] = { mon: 3, waga: 1, h: 6, czeka: .4, ...q.m }; if (m.ataki) m.ataki = m.ataki.map(wl); if (q.poc) m.poc = /^po_/.test(q.poc) ? q.poc : 'nk_' + q.poc; if (q.laduje) m.laduje = q.laduje; if (m.boss) K.boss = k;
      FIG[k] = q.fig || FIG[q.img]; const s = q.spod || SPOD[q.img]; if (s) SPOD[k] = s; NOWE_FIG.push(k); CZYJ[k] = { K, q }; POT[k] = q.nazwa; DOBIL[k] = q.dobil; if (q.kol) KOL[k] = q.kol; const mysl = q.zachowaj || m.boss && boss; if (mysl) zachowaj[k] = mysl; if (q.faza2) FAZA2[k] = { ...q.faza2, ...(q.faza2.atak ? { atak: wl(q.faza2.atak) } : {}) };
    }
    K.m = o.miejsca.map(p => p === 'stol' ? { c: 2, j: 4, fale: [], ognisko: 1, zapis: 1 } : { c: 3, j: 5, ...p }); K.m[K.m.length - 1].ost = 1; K.m.forEach(dluzsza); return DANE[id] = K;
  }
  const jest = id => !!(DANE[id] || WERSJE['nk_' + id + '.js']), nast = id => SPIS.slice(SPIS.indexOf(id) + 1).find(jest);
  function wczytaj(id, od = 'nk_') { // plik krainy; zgubiony pobiera się jeszcze raz. Oddaje krainę albo null
    if (DANE[id]) return Promise.resolve(DANE[id]); return TOKU[od + id] ||= (async () => {
      let t = null; for (let i = 0; i < 4 && t === null; i++) try { const r = await fetch(adr(`${od}${id}.js`)); if (!r.ok) throw new Error(od + id + ': ' + r.status); t = await r.text(); } catch (e) { if (i > 2) { console.warn(e); return null; } await new Promise(q => setTimeout(q, 500 * (i + 1))); }
      const s = document.createElement('script'); s.textContent = t + '\n//# sourceURL=' + od + id + '.js'; document.head.append(s); return DANE[id] || null;
    })().finally(() => { delete TOKU[od + id]; });
  }

  /* ---------- mechaniki pięciu starych krain, tylko w Egzaminie dla jednego gracza (autor, 2026-12-31): plik me_<id>.js i obrazki g/me_<id>/. Te same haki i pomoce co w nowych krainach, ale bez terenu i potworów. Przygoda, wyzwanie dnia i gra we dwóch nic o nich nie wiedzą. ---------- */
  const SPIS_M = ['las', 'bagno', 'jaskinia', 'cmentarz', 'swiatynia'], MECH = {}; let obrM = [];
  function mechanika(o) {
    const id = 'me_' + o.id, brak = Object.entries(o.zrodla || {}).filter(([, q]) => typeof q.dobil !== 'string' || !q.img).map(([z]) => z); if (brak.length || !o.haki) throw new Error(`Mechanika ${id}: brakuje ${brak.join(', ') || 'haków'}`);
    const K = { zrodla: {}, obrazki: [], mowa: [], kruki: 1, ...o, id, mech: 1 }; Object.assign(ANG, o.ang); for (const n in o.dzwieki || {}) DZW['nk_' + n] = Dzwieki.tabela['nk_' + n] || o.dzwieki[n]; for (const [z, q] of Object.entries(K.zrodla)) DOBIL[id + '_' + z] = q.dobil; return MECH[id] = K;
  }
  const zMech = s => !!(s && s.egz && s.kr < 5 && Kom.jest(s) && !s.egz.duo), mech = (s = PDR) => zMech(s) ? MECH['me_' + SPIS_M[s.kr]] : null, tu = () => kraina(krW()) || mech(); // tu: czyja mechanika działa na tej planszy
  async function przyniesM(s) { // plik mechaniki i jej obrazki; gdy nie przyjdą, gra się bez niej
    const id = 'me_' + SPIS_M[s.kr]; if (!WERSJE[id + '.js'] && !MECH[id]) return; if (!MECH[id]) await wczytaj(id.slice(3), 'me_'); const K = MECH[id]; if (!K) return; const l = K.obrazki.map(n => Array.isArray(n) ? n : [n, n]); for (const n of obrM) if (!l.some(q => 'nk_' + q[0] === n)) delete I[n]; obrM = l.map(q => 'nk_' + q[0]);
    try { await Promise.all(l.map(async ([jako, n]) => { const [a, b] = plik(K, n); I['nk_' + jako] = await obrazek(b, a); })); } catch (e) { console.warn(e); delete MECH[id]; }
  }

  async function przynies(n, cicho) { // plik krainy o tym numerze, zanim ktokolwiek zapyta o jej potwory; cicho: tylko zawczasu, bez ekranu
    const id = SPIS[n - PIERWSZA]; if (!id) return null; if (DANE[id] || cicho) return wczytaj(id); const e = $('ladowanie'); wczytuje = 1; e.classList.remove('kraina', 'znika'); e.hidden = false; $('laduje').hidden = false; $('laduje').textContent = 'Wczytuję…'; const K = await wczytaj(id); if (!K) { $('laduje').textContent = 'Nie udało się wczytać krainy. Odśwież stronę.'; e.onclick = () => location.reload(); /* gra z ikony na ekranie telefonu nie ma guzika odświeżania */ } return K;
  }

  /* ---------- obrazki krainy ---------- */
  const RZ = t => [...Object.entries(t.duze || {}), ...Object.entries(t.srednie || {}), ...Object.entries(t.male || {})], pary = o => Object.entries(o || {}).map(([n, w]) => [n, Array.isArray(w) ? w[0] : w]);
  function pliki(K, obr) { // lista dla wczytajKraine: [folder, plik, dokąd, pod jaką nazwą]
    const t = K.teren, l = [], daj = (n, jako, o = obr) => l.push([...plik(K, n), o, jako]), sk = (t.skad ?? K.id) + '/'; daj(t.ziemia || 'ziemia', 'nk_ziemia'); daj(t.podloga || 'podloga', 'nk_podloga');
    for (const [n, w] of RZ(t)) daj(Array.isArray(w) ? w[1] : sk + 'l_' + n, 'l_' + n); if (!t.brama) for (const n of ['l_b1', 'l_b2', 'l_b3']) daj(sk + n, n); if (typeof t.bruk !== 'string') daj(sk + 'bruk', 'bruk'); for (const n of ['r_ld', 'r_lg', 'r_pd', 'r_pg']) daj((t.rogi ?? K.id) + '/' + n, n);
    for (const n of K.obrazki) Array.isArray(n) ? daj(n[1], 'nk_' + n[0]) : daj(n, 'nk_' + n); for (const k in K.potwory) { const p = K.potwory[k].poc; if (p && !/^po_/.test(p) && !l.some(q => q[3] === 'nk_' + p)) daj(p, 'nk_' + p); }
    for (const n of K.stare) if (!I[n]) l.push(['', n, I, n]); return l;
  }
  function figPliki(k) { const c = CZYJ[k]; if (!c) return null; const [a, b] = c.q.img ? ['', c.q.img] : [c.K.id + '/', k]; const pek = p => ['', ...(p ? ['_p1', '_p2'] : [])]; return [...pek(c.q.pek !== 0).map(s => [a, b + s, I, k + s]), ...Object.entries(c.q.stany || {}).flatMap(([n, f]) => { const [x, y] = plik(c.K, f[4] || k + '_' + n); return pek(f[3]).map(s => [x, y + s, I, k + '_' + n + s]); })]; } // img: figurka pożyczona ze starej gry
  function popekaj(k) { rysy(k); for (const n of stanyF(k)) rysy(n); ustawStany(k); }
  function rysy(k) { // figurka bez namalowanych pęknięć (pek: 0): gra rysuje na niej proste rysy
    if (I[k + '_p1']) return; const i = I[k], R = q => { const h = Math.sin(q * 127.1 + k.length * 311.7) * 43758.5453; return h - floor(h); }, cx = i.width / 2, H = i.height;
    for (const s of [1, 2]) { const c = I[k + '_p' + s] = plotno(i.width, H), q = c.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-atop'; q.lineCap = 'round';
      for (let n = 0; n < s * 2; n++) { let x = cx + (R(n) - .5) * cx * 1.1, y = H * (.12 + .5 * R(n + 9)); const l = [[x, y]]; for (let j = 0; j < 6; j++) l.push([x += (R(n * 7 + j) - .5) * H * .13, y += H * (.03 + .05 * R(n * 5 + j + 40))]); for (const [w, kol, d] of [[H * .02, '#e8dcc0', 1.6], [H * .015, '#17100e', 0]]) { q.strokeStyle = kol; q.globalAlpha = d ? .5 : .9; q.lineWidth = w; q.beginPath(); for (const [a, b] of l) q.lineTo(a + d, b + d); q.stroke(); } } }
  }
  const stanyF = k => Object.keys(CZYJ[k].q.stany || {}).map(s => k + '_' + s), nazwyF = k => [k, ...stanyF(k)].flatMap(n => ['', '_zloty'].flatMap(z => ['', '_p1', '_p2'].map(s => n + z + s)));
  function ustawStany(k) { // drugi obrazek tej samej figurki (otwarta paszcza, zamknięta skorupa): podstawka trafia dokładnie w to samo miejsce co w pierwszym, więc przy zmianie nic nie skacze
    const { q, K } = CZYJ[k]; if (!q.stany) return; const F0 = q.fig || FIG[q.img], S0 = q.spod || SPOD[q.img] || [F0[0], F0[1]], st = Object.entries(q.stany).map(([s, f]) => { const [bx, by, br] = f; return [k + '_' + s, bx, by, F0[2] / br]; }), L = Math.ceil(max(0, ...st.map(([, bx, , m]) => bx * m - F0[0]))), T = Math.ceil(max(0, ...st.map(([, , by, m]) => by * m - F0[1])));
    const na = (n, x, y, m) => { const i = I[n], c = plotno(Math.ceil(x + i.width * m), Math.ceil(y + i.height * m)); c.getContext('2d').drawImage(i, x, y, i.width * m, i.height * m); I[n] = c; }; for (const s of ['', '_p1', '_p2']) { na(k + s, L, T, 1); for (const [n, bx, by, m] of st) if (I[n + s]) na(n + s, L + F0[0] - bx * m, T + F0[1] - by * m, m); } FIG[k] = [F0[0] + L, F0[1] + T, ...F0.slice(2)]; SPOD[k] = [S0[0] + L, S0[1] + T, ...S0.slice(2)];
    const zl = [...K.m, ...(PDR && PDR.egz && wlasnaMapa(PDR) || [])].some(p => p.fale.flat().some(n => /^[+*]/.test(n) && goly(n) === k)); for (const [n] of st) for (const s of ['', '_p1', '_p2']) { V[n + s] = wersja(I[n + s]); if (zl) V[n + '_zloty' + s] = wersja(I[n + '_zloty' + s] = zloty(I[n + s])); }
  }
  const obraz = (w, s) => { w.img = w.k + (s ? '_' + s : '') + (w.zl && I[w.k + (s ? '_' + s : '') + '_zloty'] ? '_zloty' : ''); }; // Nk.obraz(w, 'otw') zmienia obrazek figurki, Nk.obraz(w) wraca do zwykłego
  const srKol = i => { const c = plotno(8, 8), k = c.getContext('2d', { willReadFrequently: true }), s = [0, 0, 0]; k.drawImage(i, 0, 0, 8, 8); k.getImageData(0, 0, 8, 8).data.forEach((v, n) => { if (n % 4 < 3) s[n % 4] += v / 64; }); return s; }, razy = (c, m) => c.map(v => Math.round(min(255, v * m))), hex = c => '#' + razy(c, 1).map(v => v.toString(16).padStart(2, '0')).join('');
  function robKafle(K, sr) { // dwanaście kafli z jednej podłogi bez szwu: każdy wycięty w innym miejscu, z ledwo ciemniejszym brzegiem
    const p = I.nk_podloga, w = 442, h = 302, sk = SKALA / 1.5; for (let i = 0; i < 12; i++) { const c = I['h0_' + i] = plotno(w, h), k = c.getContext('2d'), kaf = (m = 1.012) => { k.translate(w / 2, h / 2); k.scale(SKALA * m, h / (HH + 2) * m); }; k.save(); kaf(); k.fill(HEKS); k.restore(); k.globalCompositeOperation = 'source-in';
      k.save(); k.scale(sk, sk); k.translate(-(i * 237 % p.width), -(i * 151 % p.height)); k.fillStyle = k.createPattern(p, 'repeat'); k.fillRect(0, 0, w / sk + p.width, h / sk + p.height); k.restore(); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = [0, .05, .09][i % 3]; k.fillStyle = i % 2 ? '#fff' : '#000'; if (i % 2) k.globalAlpha *= .4; k.fillRect(0, 0, w, h);
      k.save(); kaf(1); k.lineJoin = 'round'; for (const [g_, a] of [[9, .1], [4, .22]]) { k.globalAlpha = a; k.lineWidth = g_; k.strokeStyle = '#000'; k.stroke(HEKS); } k.restore(); }
    for (let i = 12; i < 24; i++) delete I['h0_' + i]; if (typeof K.teren.bruk === 'string') I.bruk = filtr(odcien(ZES[0].obr.bruk, K.teren.bruk, .85), '#04060f', .3);
    if (K.teren.brama) { const l = K.teren.brama, daj = (n, w, h, ile, gdzie) => { const c = I['l_' + n] = plotno(w * 2, h * 2), k = c.getContext('2d'); k.scale(2, 2); for (let i = 0; i < ile; i++) { const [x, y] = gdzie(i / (ile - 1) * 2 - 1), o = I['l_' + l[(i + +n[1]) % l.length]], s = min(1, 52 / o.width, 62 / o.height); k.drawImage(o, w / 2 + x - o.width * s / 2, h + y - o.height * s, o.width * s, o.height * s); } }; daj('b1', 132, 146, 4, t => [34 * t, -48 + 40 * t]); daj('b2', 132, 146, 4, t => [32 * t, -46 + 38 * t]); daj('b3', 150, 74, 4, t => [50 * t, -9 + 3 * (t * t)]); } // brama z rzeczy tej krainy; t: od -1 do 1 wzdłuż boku kafla
  }
  function zestawN(n) { // po podmianie obrazków w ustawZestaw: sprząta poprzednią nową krainę i kładzie podłogę tej
    const K = kraina(n), obr = K ? ZES[n].obr : PUSTE; if (teraz && teraz !== K && teraz.haki.wyjscie) teraz.haki.wyjscie(); teraz = K; for (const k of Object.keys(I)) if (/^nk_/.test(k) && !obr[k] && !obrM.includes(k)) delete I[k]; for (const k in CZYJ) if (CZYJ[k].K !== K) for (const n of nazwyF(k)) { delete I[n]; delete V[n]; }
    if (Lod.nk) { const l = Lod.nk; Lod.nk = null; l.przygotuj(-1); l.kafle(-1); } if (!K) return; const t = K.teren, b = t.barwy || {}, F = srKol(I.nk_podloga), G = srKol(I.nk_ziemia); robKafle(K, F);
    Areny.OTO[n] = { odst: 1, rzeczy: [0, 0, .14, .34, .52], ziemia: [0, 0, 0, 0, 0], cien: 0 }; Wyglad.kraj(n, b); const l = (t.brama || []).length;
    Lod.nk = zrobLod({ nr: n, ziemia: 'nk_ziemia', podl: 'nk_podloga', pliki: [], wlasne: 1, kontrast: 1, mnoz: [1, 0, 1, 0, 0], szron: b.szron || razy(G, 2.2), rant: b.rant || razy(F, 2), cien: b.cienK || [4, 4, 8], dal: b.dal || [112, 114, 130], rzecz: '#040308', bok: b.bok || ['#08060a', hex(razy(F, .55))], kolF: b.fuga || [hex(F), .9, .12], DRZEWA: pary(t.duze), SKALY: pary(t.srednie), MALE: pary(t.male) });
  }
  const lad = K => K.lad ? adr(`g/${K.id}/lad.webp`) : ''; // obraz na czas wczytywania; bez niego zostaje zwykły ekran z tytułem gry
  const zabojca = k => { for (const id in MECH) { const z = MECH[id] && MECH[id].zrodla[k.slice(id.length + 1)]; if (z && k.startsWith(id + '_')) return adrO(MECH[id], z.img); } for (const id in DANE) { const z = DANE[id].zrodla[k.slice(id.length + 1)]; if (z && k.startsWith(id + '_')) return adrO(DANE[id], z.img); } const c = CZYJ[k]; return c ? c.q.img ? adr(`g/${c.q.img}.webp`) : adr(`g/${c.K.id}/${k}.webp`) : ''; };

  /* ---------- bieg: zawsze z tą samą, rozsądną tabliczką, i nic nie trafia do zapisów gracza ---------- */
  let proba = 0, czeka = -1; // proba: numer ostatniego wejścia do gry albo do menu. Plik krainy bywa w drodze długo, a gracz mógł w tym czasie pójść gdzie indziej: wtedy numer jest już inny i spóźnione wejście przepada
  function cien(s) { proba++; store.cien = s && s.nk ? store.cien || new Map() : null; } // woła to podroz() i wybor()
  function stan(id, n = 0) { const s = stanNa(3, OD + n); s.nk = { id, rzekl: [] }; s.nr = n; return s; }
  async function wejdz(id, daj) { // oddaje null, gdy plik krainy nie przyszedł
    const ja = ++proba, K = await wczytaj(id); if (ja !== proba) return; if (!K) return null; const e = $('nowe_kr'); store.cien = store.cien || new Map(); /* stanNa już losuje kości */ const b = podroz(daj()); setTimeout(() => { if (e) e.remove(); }, 160); return b;
  }
  const graj_ = (id, n = 0) => wejdz(id, () => stan(id, n)), wroc = s => wejdz(s.nk.id, () => s);
  function zapisz_(wchodzi) { PDR.ile = S.ile; PDR.prz = przedmioty; Zapis.miejsce(wchodzi); if (PDR.koniec) store.usun('fig_nk'); else store.set('fig_nk', JSON.stringify({ w: WYDANIE, s: PDR })); }
  function zapis() { try { const z = JSON.parse(store.get('fig_nk')); return z && z.w === WYDANIE && z.s && !z.s.koniec && jest(z.s.nk.id) ? z.s : null; } catch (e) { return null; } } // po nowym wydaniu próba zaczyna się od nowa
  const mapa = s => { const K = DANE[s.nk.id]; return K ? K.m : null; };
  function koniec() { // zwykły ekran końca (podroz.js), tylko z własnymi napisami
    const K = kraina(krW()), w = S.wygrana, n = w && nast(K.id), e = $('koniec'); if (w) PDR.koniec = 1; else PDR.por++; zapisz(); $('pokonany').hidden = !w; if (w) { const o = $('pokonany'); o.onerror = () => { o.onerror = null; o.src = zabojca(K.boss); }; o.src = K.potwory[K.boss].img ? adr(`g/${K.potwory[K.boss].z || K.potwory[K.boss].img}.webp`) : adr(`g/${K.id}/${K.boss}_z.webp`); }
    e.querySelector('h2').textContent = w ? K.koniec : 'Mag leży'; $('jeszcze').textContent = w ? n ? 'Dalej' : 'Do menu' : KRAINA[PDR.nr].ognisko ? 'Do stołu' : 'Jeszcze raz'; $('inna').textContent = 'Do menu'; $('inna').hidden = w && !n; $('wynik').hidden = true; $('zebrane').hidden = !w; $('zebrane').innerHTML = w ? ukladHtml() : '';
    $('cdn').hidden = w ? !n : !S.ile; $('cdn').textContent = w ? '' : 'Monety i rzeczy zostają'; if (n) wczytaj(n).then(q => { if (q && !e.hidden) $('cdn').textContent = 'Dalej: ' + q.nazwa; });
  }
  async function dalej_() { // złoty guzik na ekranie końca
    const n = nast(PDR.nk.id), e = $('cdn'); if (!S.wygrana) return graj(PDR.nr); if (!n) return wybor(); if (czeka === proba) return; /* już wczytuje */ if (!DANE[n]) e.textContent = 'Wczytuję…';
    const w = graj_(n), ja = czeka = proba, b = await w; if (b !== null || ja !== proba) return; czeka = -1; e.textContent = 'Brak internetu. Spróbuj później.';
  }

  /* ---------- plansza ---------- */
  const DO = .35; // ile sekund kafel spada albo wraca
  function uklad(mapa) { // mapa już stoi, a rzeczy za krawędzią jeszcze nie: kraina mówi, gdzie ma zostać puste miejsce
    const K = tu(), h = K.haki; mapa.wolne = []; if (h.uklad) for (const p of mapa) if (p.fale.length) mapa.wolne.push(...(h.uklad(p, mapa) || []));
  }
  function plansza() { const K = tu(); S.nk = { kr: K, h: K.haki, tempo: 1, st: {}, t: 0, p: null, trwa: 0, kafle: new Set(), pad: 0 }; if (K.haki.plansza) K.haki.plansza(S.mapa); const n = PDR.nk && nast(K.id); if (n && S.mapa.some(p => p.boss)) wczytaj(n); }
  const czasStoi = () => S.stopDo > S.t || !!S.disco, wygrana = p => p.stan !== 'walka' || p.fala >= p.fale.length && !S.wrogowie.some(w => !w.pada);
  const czynna = p => S.nk.trwa && p === S.nk.p && !S.mag.pada && !czasStoi();
  function krok(dt, p) {
    const n = S.nk, h = n.h; n.tempo = tempo(S.mag);
    if (n.p !== p && p.fale.length && p.stan === 'walka' && !wygrana(p)) { n.p = p; n.trwa = 1; n.t = 0; if (h.start) h.start(p); for (const [m, kto, txt] of n.kr.mowa) if (PDR.nk ? m === p.nr : m > 4 ? p.boss : !p.boss && store.get('fig_czas') && (PDR.egz.f < 2 || store.get('fig_pola'))) mow(kto, txt); } // w Egzaminie boss stoi na czwartym miejscu, a na zupełnie pierwszej arenie szop tłumaczy klepsydrę, więc o krainie mag mówi na drugiej
    if (n.trwa && wygrana(n.p)) { n.trwa = 0; for (const k of n.kafle) if (k.nkz.f === 'drzy') wolny(k); else if (k.nkz.f === 'dol') wraca(k); if (h.koniec) h.koniec(n.p); }
    for (const w of S.wrogowie) if (w.wl || w.nkSpada) czaryAtak(w, dt); for (const w of S.wrogowie) if (w.nkSkok && !w.pada) leci(w, dt); /* kto już leci, ląduje także wtedy, gdy czas stoi, tak jak skoki starych potworów (czary.js) */ if (!czasStoi()) krokKafli(dt);
    if (h.krok) h.krok(czasStoi() ? 0 : dt, p); /* gdy czas stoi, mechanika też stoi: dt = 0 */ if (czynna(p)) { n.t += dt; if (h.walka) h.walka(dt, p); }
  }
  function po(dt, p) { const n = S.nk; if (n.pad) for (const o of [S.mag, S.szop, ...S.wrogowie]) wyrzuc(o); if (n.h.po && !czasStoi()) n.h.po(dt, p); }

  /* ---------- haki, które pytają w środku gry ---------- */
  const wolno_ = (x, y, r) => { const f = S.nk.h.wolno; return !f || f(x, y, r) !== false; }, laduje_ = (x, y) => { const f = S.nk.h.ladowanie; return !f || f(x, y) !== false; }, kosci_ = (x, y) => { const f = S.nk.h.kosci || S.nk.h.ladowanie; return !f || f(x, y) !== false; };
  const kula = (q, moja, dt) => { const f = S.nk.h.kula; return !f || f(q, moja, czasStoi() ? 0 : dt) !== false; }, rzut = (r, dt) => { const f = S.nk.h.rzut; if (f) f(r, dt); };
  const wrog_ = (w, dt) => { if (w.nkSkok) return true; const f = S.nk.h.wrog; return !!(f && f(w, dt)); }, zabity = (w, k) => { przerwij(w); const f = S.nk.h.zabity; if (f) f(w, k); }, trafiony = (w, ile, kier) => { const f = S.nk.h.trafiony, v = f ? f(w, ile, kier) : ile; return v === undefined ? ile : v; }, tempo = o => { const f = S.nk.h.tempo; return f ? f(o) ?? 1 : 1; };
  function zakazane() { const s = new Set(); for (const k of S.nk.kafle) if (k.dol) s.add(klucz(k.c, k.j)); const f = S.nk.h.zakazane; if (f) for (const k of f() || []) s.add(k); return s; } // kafle, które potwory omijają, idąc z daleka

  /* ---------- poruszanie tym, co jest na planszy ---------- */
  const lezacy = o => (o.m || o === S.mag || o === S.szop) && (o.t < .34 || o.pada || o.ukr), wLocie = o => !!(o.nkSkok || o.lata || o.wKuli) /* skok krainy, Gejzer, śnieżna kula */, naZiemi = o => !lezacy(o) && !wLocie(o) && !(o.skacze && o !== S.mag && o.z > 4) && !(o.banka > 0); // lezacy: jeszcze spada, już pokonany albo schowany; naZiemi: stoi na podłodze, więc może wejść na trampolinę, w portal albo w bąbel
  function* wszystko({ mag = 1, wrogowie = 1, szop = 1, monety = 1, kosci = 1 } = {}) { if (mag && !lezacy(S.mag)) yield S.mag; if (wrogowie) for (const w of S.wrogowie) if (!lezacy(w) && !w.kukla) yield w; if (szop && !lezacy(S.szop)) yield S.szop; if (monety) for (const q of S.monety) if (q.t > .5) yield q; if (kosci && S.zdob) for (const o of S.zdob.l) if (o.kon && o.zn === undefined) yield o; }
  /* w.wl: własny atak zwykłego potwora ({ t, ... } z jego zachowaj). Dopóki trwa, wiatr i karuzela go nie ruszają, a skok, portal, bańka i śmierć go przerywają, więc znak ataku robi się z za: () => w.wl === q ? q.t : 99 */
  function przerwij(o) { if (!o.wl) return; o.wl = null; o.fik = o.a = o.zarzy = 0; o.wyn = 1; }
  function czaryAtak(w, dt) { // czary starej gry przerywają własny atak potwora: kto był akurat w powietrzu, spada na ziemię, zamiast tam zawisnąć albo wrócić na swój tor
    if (w.m.boss) return; if (w.wl) { const f = w.lod > 0 && w.z > 4 || S.fale.some(f => f.byl.includes(w) && odl(w, f) < 110) || S.wiry.some(v => odl(w, v) < v.r); if (f || w.banka > 0 || w.lata || w.wKuli) { if (f && w.z > 4) w.nkSpada = { t: 0, z: w.z, x: w.x, y: w.y, c: wolno(w.x, w.y, 20) ? null : wolneObok(w.x, w.y) }; przerwij(w); } else if (!w.wl.lagodny) w.px = w.py = 0; /* zapowiedzianego ataku nic nie przesunie: trafi tam, gdzie pokazał go znak */ }
    const s = w.nkSpada; if (!s) return; if (w.pada || w.skacze || w.wl || w.banka > 0 || wLocie(w)) { w.nkSpada = null; return; } s.t += dt; const u = min(1, s.t / .22); w.z = s.z * (1 - u * u); if (s.c) { w.x = s.x + (s.c.x - s.x) * u; w.y = s.y + (s.c.y - s.y) * u; } if (u >= 1) { w.nkSpada = null; bujnij(w, 9); kurz(w.x, w.y, 1); dzw('stuk', .8); }
  }
  const gdzie = o => o.G || o; // kość leży w punkcie G
  function niesie(o, dx, dy, r) { // przesuwa rzecz, jeśli tam wolno; o ścianę ociera się bokiem. Oddaje 1, gdy coś się ruszyło
    if (wLocie(o) || lezacy(o)) return 0; if (o.m) { if (o.m.stoi || o.cel || o.wl || o.m.boss && o.at || o.skacze && o.skacze.duzy) return 0; } /* zapowiedziany skok i atak bossa trafiają tam, gdzie pokazał je znak */
    const f = o.m || o === S.mag || o === S.szop, ok = f ? (x, y) => wolno(x, y, r ?? 20) : o.G ? (x, y) => wolno(x, y, r ?? 26) : (x, y) => { const k = stoi(x, y); return !!k && !k.dol; }, q = gdzie(o), s = o.skacze;
    for (const [a, b] of [[dx, dy], [dx, 0], [0, dy]]) { if (!a && !b || !ok(q.x + a, q.y + b) || s && !ok(s.x + a, s.y + b)) continue; if (o.G) { o.G.x += a; o.G.y += b; o.cel[0] += a; o.cel[1] += b; } o.x += a; o.y += b; if (s) { s.x0 += a; s.y0 += b; s.x += a; s.y += b; } return 1; } return 0;
  }
  function obroc(o, x0, y0, kat) { const q = gdzie(o), X = q.x - x0, Y = (q.y - y0) * FL, c = cos(kat), s = sin(kat); return niesie(o, X * c - Y * s - X, (X * s + Y * c) / FL - (q.y - y0)); } // obrót wokół punktu na ziemi (kat w radianach)
  function wolneObok(x, y, r = 20, bez = null) { for (let R = 0; R < 420; R += 14) for (let i = 0; i < (R ? 16 : 1); i++) { const a = i / 16 * 2 * PI + R, X = x + cos(a) * R, Y = y + sin(a) * R * .7; if ((!bez || poleNa(X, Y) !== bez) && wolno(X, Y, r)) return { x: X, y: Y }; } return { ...S.mapa[S.nr].sr }; } // najbliższy wolny punkt
  function teleport(o, x, y, co = .8) { // co: przez tyle sekund nie przeniesie jej drugi raz. Czary i kule: zmienia się tylko miejsce, lecą dalej tak samo
    if (o.nkTp > S.t || wLocie(o) || lezacy(o)) return 0; o.nkTp = S.t + co; if (o.b && o.byl) { o.x = x; o.y = y; o.cel = null; o.t = min(o.t, .1); return 1; } if (o.kto && o.vx !== undefined) { o.x = x; o.y = y; o.t = min(o.t, 1); return 1; }
    const p = wolneObok(x, y, o.m || o === S.mag ? 20 : 8), dx = p.x - gdzie(o).x, dy = p.y - gdzie(o).y; if (o.G) { o.G.x += dx; o.G.y += dy; o.cel[0] += dx; o.cel[1] += dy; } o.x += dx; o.y += dy; przerwij(o); if (o.skacze || o.cel && o.m) { o.skacze = o.cel = null; o.z = o.a = 0; } if (o === S.mag) S.idz = null; return 1;
  }
  function wszedl(o, co, jest) { const z = o.nkW ||= {}, b = z[co]; z[co] = !!jest; return !!jest && !b; } // prawda tylko w chwili, gdy ktoś wchodzi w miejsce (jest: czy teraz w nim stoi). Dwa portale mają wspólną nazwę: kto wyszedł drugim, nie wraca, dopóki z niego nie zejdzie
  /* skok maga albo potwora: { x, y, d: ile trwa, h: jak wysoko, wisi: ile sekund zostaje w górze, prz: o ile stopni przechyla się w locie, po: co się stanie po lądowaniu }. W powietrzu nikt go nie rani, a mag nie steruje */
  function skok(o, { x = o.x, y = o.y, d = .6, h = 90, wisi = 0, prz = 11, fik = 0, po: kon = null, boss: b = 0 } = {}) { // fik: pełne obroty w locie; nie używać bez zgody autora („figurka nigdy nie obraca się wokół własnej osi”)
    if (wLocie(o) || lezacy(o) || o.pada || o.m && (o.m.stoi || o.m.boss && !b)) return false; const c = wolno(x, y, 20) ? { x, y } : wolneObok(x, y); o.nkSkok = { x0: o.x, y0: o.y, x: c.x, y: c.y, z0: o.z || 0, d, h, wisi, prz, fik: fik * (sign(c.x - o.x) || 1), t: 0, kon }; przerwij(o); o.skacze = o.cel = null; if (o === S.mag) { S.idz = null; if (S.monety.length) o.idzie = 0; } if (o.napiecie) o.napiecie = 0; return true;
  }
  function leci(o, dt) {
    const s = o.nkSkok; s.t += dt; const T = s.d + s.wisi, f = min(1, s.t / T), g_ = s.d / 2; o.x = s.x0 + (s.x - s.x0) * f; o.y = s.y0 + (s.y - s.y0) * f; o.z = s.wisi ? s.h * min(wsp(s.t / g_), wsp((T - s.t) / g_)) + 3 * sin(s.t * 6) * wsp(s.t / g_) * wsp((T - s.t) / g_) : max(s.z0 * (1 - f), 0) + s.h * 4 * f * (1 - f); o.a = s.wisi ? 5 * sin(s.t * 5) : s.prz * (sign(s.x - s.x0) || 1) * sin(f * PI); if (s.fik) o.fik = f < 1 ? s.fik * 2 * PI * f : 0; if (f < 1) return;
    o.nkSkok = null; o.z = o.a = 0; if (!wolno(o.x, o.y, 20)) { const c = wolneObok(o.x, o.y); o.x = c.x; o.y = c.y; } bujnij(o, 9); kurz(o.x, o.y, o.waga || 1); dzw(o.m ? laduje(o) : 'stuk', .8); if (o === S.mag) o.nietyk = max(o.nietyk, .3); if (s.kon) s.kon(o);
  }
  const lotMaga = dt => leci(S.mag, dt);
  function banka_(w, t, sila = 0) { if (w.m.boss || w.pada || w.t < .34 || w.banka > 0 || wLocie(w)) return false; w.banka = t; w.wolny = 0; w.bankaP = sila; w.bankaB = null; w.skacze = w.cel = null; przerwij(w); w.a = 0; return true; } // zamyka potwora w wodnej bańce (tej samej co różdżka wody): unosi się i nic nie robi, a po t sekundach bańka pęka

  /* ---------- kafle, które się zapadają i wracają ---------- */
  const zajety = k => !!k.nkz; function wolny(k) { k.nkz = null; k.dol = 0; S.nk.kafle.delete(k); S.nk.pad = 0; for (const q of S.nk.kafle) if (q.dol) S.nk.pad = 1; }
  function zapadnij(k, { za = .9, na = 2.6, zrodlo = '', duzy = 0, znak = 1, gdy = null } = {}) { // za: jak długo ostrzega (nie krócej niż .6), na: ile sekund jest dziura, zrodlo: czym rani tego, kto na nim stał (nazwa z zrodla), gdy(o, k): własna kara zamiast zwykłej
    if (!k || k.nkz || k.stan !== 'lezy' || k.mur || k.kor || k.brama) return false; const z = k.nkz = { f: 'drzy', t: 0, za: max(.6, za), na, zrodlo, duzy, gdy }; S.nk.kafle.add(k); if (znak) S.kregi.push({ typ: 'uwaga', x: hx(k.c), y: hy(k.j), r: 42, t: 0, d: z.za, za: () => k.nkz === z && z.f === 'drzy' ? z.t : 99 }); return true;
  }
  function wraca(k) { const z = k.nkz; if (z && z.f === 'dol') { z.f = 'wraca'; z.t = 0; } }
  function krokKafli(dt) {
    for (const k of [...S.nk.kafle]) { const z = k.nkz, X = hx(k.c), Y = hy(k.j); z.t += dt;
      if (z.f === 'drzy' && z.t >= z.za) { z.f = 'leci'; z.t = 0; k.dol = S.nk.pad = 1; latka(k); dzw('kamien'); kurz(X, Y, 1.6); trzes = max(trzes, 2); spadl(k); if (S.nk.h.zapadl) S.nk.h.zapadl(k); }
      else if (z.f === 'leci' && z.t >= DO) { z.f = 'dol'; z.t = 0; } else if (z.f === 'dol' && z.t >= z.na) wraca(k); else if (z.f === 'wraca' && z.t >= DO) { wolny(k); latka(k); dzw('kafel'); kurz(X, Y + 40, 1.1); if (S.nk.h.wrocil) S.nk.h.wrocil(k); } }
  }
  const naKaflu = (o, k) => poleNa(o.x, o.y) === klucz(k.c, k.j);
  function spadl(k) { // kto stał na tym kaflu, wyskakuje na sąsiedni
    const p = S.mapa[S.nr]; for (const w of S.wrogowie) if (w.t < .34 && !w.pada && !w.zGruzu && naKaflu(w, k)) { const n = gdzieSpadnie(p, S.mag, w.m.boss, w); w.slad0 = { x: w.x, y: w.y, od: S.t, al: silaSladu(w) }; w.x = n.x; w.y = n.y; w.t = min(w.t, -ZNAK); }
    for (const q of S.monety) if (naKaflu(q, k)) { const c = wolneObok(q.x, q.y, 8, klucz(k.c, k.j)); q.t = 0; q.vx = (c.x - q.x) / .7; q.vy = (c.y - q.y) / .7; q.vz = 170; } for (const o of [S.mag, S.szop, ...S.wrogowie]) wyrzuc(o, 1);
  }
  function wyrzuc(o, kara = 0) { // nikt nie stoi nad dziurą
    if (o.pada || o.ukr || wLocie(o) || o.t < .34) return; const k = S.kafle.get(poleNa(o.x, o.y)); if (!k || !k.dol) return; const c = wolneObok(o.x, o.y, 20, klucz(k.c, k.j)), z = k.nkz || PUSTE;
    if (kara && z.gdy) z.gdy(o, k); else if (kara && z.zrodlo) { if (o === S.mag) rani_(z.zrodlo, { x: hx(k.c), y: hy(k.j), duzy: z.duzy }); else if (o.m) traf(o, o.max * (o.m.boss ? .02 : .3), 1); } if (o.pada) return;
    if (o === S.szop) { if (!(o.skacze && o.skacze.nk)) o.skacze = { x0: o.x, y0: o.y, x: c.x, y: c.y, t: 0, d: .34, h: 40, nk: 1 }; return; } /* nk: już ucieka z dziury */ if (o.m && o.m.boss) { o.x += (c.x - o.x) * .2; o.y += (c.y - o.y) * .2; return; } skok(o, { x: c.x, y: c.y, d: .38, h: 46 });
  }
  function latka(k) { // na gotowej podłodze (POD) przemalowuje się tylko okolica tego kafla, więc telefon nie maluje całej
    if (!POD.c || POD.S !== S || !POD.zn || !teren()) return; const q = POD.px, x = floor((hx(k.c) - 98) * q) / q, y = floor((hy(k.j) - 76) * q) / q, w = Math.ceil(196 * q) / q, h = Math.ceil(170 * q) / q; if (x > POD.x + POD.w || x + w < POD.x || y > POD.y + POD.h || y + h < POD.y) return;
    const wt = (a, b, r) => a > x - r && a < x + w + r && b > y - r && b < y + h + r, kaf = [...S.kafle.values()].filter(o => o.stan === 'lezy' && wt(hx(o.c), hy(o.j), o.zas || 100)).sort((a, b) => a.j - b.j), G = g; g = POD.k; g.save();
    try { g.setTransform(q, 0, 0, q, -POD.x * q, -POD.y * q); g.globalAlpha = 1; g.beginPath(); g.rect(x, y, w, h); g.clip(); teren().tlo(x, y, w, h); malujPodloge(kaf, wt); } finally { g.restore(); g = G; }
  }
  function dziura(k) { // dno pod kaflem: ciemność albo to, co namaluje kraina (hak dziura: układ na środku kafla, przycięte do jego kształtu), a u góry ścianki sąsiednich kafli
    const K = S.nk.kr, [b1, b2] = Lod.t.bok; g.save(); g.translate(hx(k.c), hy(k.j)); g.fillStyle = K.dol || '#050409'; g.fill(HEKS); g.clip(HEKS); if (K.haki.dziura) K.haki.dziura(k);
    for (const [i, kol, s] of [[5, b1, 20], [1, b1, 20], [0, b2, 24]]) { const o = S.kafle.get(klucz(...obok(k.c, k.j, i))); if (o && o.dol) continue; const [x1, y1, x2, y2] = ROGI[i], c = g.createLinearGradient(0, min(y1, y2), 0, min(y1, y2) + s + (i ? 58 : 0)); c.addColorStop(0, kol); c.addColorStop(1, b1); g.fillStyle = c; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x2, y2 + s); g.lineTo(x1, y1 + s); g.fill(); } g.restore();
  }
  function podloga(kaf, wi) { for (const k of kaf) if (k.dol) dziura(k); if (S.nk.h.podloga) S.nk.h.podloga(kaf, wi); }
  const znak = () => S.nk.h.znak ? S.nk.h.znak() : 0; // co jest teraz na gotowej podłodze: inny napis = maluje się od nowa, null = rusza się, więc maluje się co klatkę
  function rysKafle() { for (const k of S.nk.kafle) { const z = k.nkz, f = z.f === 'leci' ? z.t / DO : z.f === 'wraca' ? 1 - z.t / DO : -1; if (f < 0) continue; const s = 1 - .22 * f; g.save(); g.translate(hx(k.c), hy(k.j)); g.clip(HEKS); g.translate(0, 58 * f * f); g.scale(s, s); g.globalAlpha = 1 - f * f; g.drawImage(obrazKafla(k), -HW / 2 - 1.2, -HH / 2 - 1, HW + 2.4, HH + 2); g.restore(); } g.globalAlpha = 1; }
  const wewn = (p, glebiej = 0) => p.kafle.filter(k => !k.brama && poleNa(p.we.x, p.we.y) !== klucz(k.c, k.j) && poleNa(p.wy.x, p.wy.y) !== klucz(k.c, k.j) && (!glebiej || [0, 1, 2, 3, 4, 5].every(i => p.zbior.has(klucz(...obok(k.c, k.j, i)))))); // kafle areny bez wejścia i wyjścia; glebiej: tylko te, które ze wszystkich stron mają inne

  /* ---------- rany, słowa, znaki ---------- */
  const zr = z => S.nk.kr.zrodla[z] ? S.nk.kr.id + '_' + z : z;
  function rani_(zrodlo, { x = S.mag.x, y = S.mag.y, duzy = 0, kula: k = 0 } = {}) { S.bije = { k: zr(zrodlo), x, y, pada: 1 }; boli(sign(x - S.mag.x) || 1, k, duzy); } // ostatnie słowo ma wtedy zrodla[zrodlo]
  function bije(G, zrodlo, { mag = 1, wrogowie = 1, ile = .25, duzy = 1 } = {}) { // cios w miejsce na ziemi (koło { x, y, r } albo pas { x, y, kat, dl, szer }) dla maga i dla potworów; ile: jaką część życia zabiera zwykłemu potworowi
    if (mag) trafPole(G, { k: zr(zrodlo), x: G.x, y: G.y, pada: 1 }, duzy); if (wrogowie) for (const w of [...S.wrogowie]) if (zywy(w) && !w.kukla && !wLocie(w) && wPolu(G, w)) traf(w, w.max * (w.m.boss ? ile * .1 : w.du ? ile * .4 : ile), sign(w.x - G.x) || 1);
  }
  function rzuc_(w, x, y, { r = 44, d = 1.1, op = 0, img, szer, prosto, kol, zrodlo, po: kon } = {}) { // rzecz leci łukiem od potwora w (null: spada z góry) na znak w punkcie x, y; img: obrazek z I, zrodlo: czyje ostatnie słowo, po(r): co się stanie po upadku. Potworów sama nie rani
    const b = S.bije; if (w) S.bije = w; rzuc(w, x, y, r, d, op); S.bije = b; const q = S.rzuty[S.rzuty.length - 1]; Object.assign(q, { img: img && (I['nk_' + img] ? 'nk_' + img : img), szer, prosto, kol, po: kon }); if (zrodlo) q.kto = { k: zr(zrodlo), x, y, pada: 1 }; return q;
  }
  function odbij(k, dt = 1 / 60, r = 0) { // pocisk potwora odbija się od brzegu areny i od dziur; woła się w haku kula, oddaje 1 w chwili odbicia
    const ok = (x, y) => { const q = stoi(x, y); return !!q && !q.dol; }, X = k.x + k.vx * dt + sign(k.vx) * r, Y = k.y + k.vy * dt + sign(k.vy) * r; if (ok(X, Y)) return 0; const a = ok(X, k.y), b = ok(k.x, Y); if (a === b || b) k.vx *= -1; if (a === b || a) k.vy *= -1; return 1;
  }
  const rzekl = () => (PDR.nk || PDR.egz).rzekl ||= []; // co już padło w tej grze
  function mow(kto, txt, d = 3.4) { const l = rzekl(), z = [].concat(txt).join(' '); if (l.includes(z)) return; l.push(z); napis(kto === 'szop' ? S.szop : kto === 'mag' || !kto ? S.mag : kto, txt, d); } // każde zdanie najwyżej raz na próbę
  const znakKola = (x, y, r, d, za) => { const k = { typ: 'uwaga', x, y, r, t: 0, d }; if (za) k.za = za; S.kregi.push(k); return k; }, znakPasa = (x, y, kat, dl, szer, d, za) => { const k = { typ: 'pas', x, y, kat, dl, szer, t: 0, d }; if (za) k.za = za; S.kregi.push(k); return k; }; // znaki czerwoną kredą; za(): własny zegar (99 = zniknij)
  function plasko(i, x, y, w, { kat = 0, al = 1, sp = .58, h = 0, odb = 1 } = {}) { i = typeof i === 'string' ? I[i] : i; if (!i) return; h ||= w * i.height / i.width; g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(1, sp); if (kat) g.rotate(kat); g.scale(odb, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); } // obrazek widziany z góry, położony na ziemi
  function pasek(i, x0, y0, x1, y1, w, { al = 1, sp = .68 } = {}) { // powtarzany obrazek (tory, lina) położony na ziemi od punktu do punktu, w dowolną stronę; w: szerokość jednego odcinka
    i = typeof i === 'string' ? I[i] : i; if (!i) return; const fx = x1 - x0, fy = (y1 - y0) / sp, dl = hypot(fx, fy), h = w * i.height / i.width; g.save(); g.globalAlpha = al; g.translate(x0, y0); g.scale(1, sp); g.rotate(atan2(fy, fx)); g.beginPath(); g.rect(0, -h, dl, 2 * h); g.clip(); for (let s = 0; s < dl; s += w) g.drawImage(i, s, -h / 2, w + .5, h); g.restore();
  }
  function krazek(r, { rant = '#0008', ile = 0 } = {}) { const s = 2, R = r * s, c = plotno(2 * R, 2 * R), k = c.getContext('2d'); k.translate(R, R); k.beginPath(); k.arc(0, 0, R - 1, 0, 7); k.clip(); k.save(); k.scale(s / 1.5, s / 1.5 * FL); k.fillStyle = k.createPattern(I.nk_podloga, 'repeat'); k.fillRect(-R, -R, 2 * R, 2 * R); k.restore(); k.strokeStyle = rant; k.lineWidth = 8; k.beginPath(); k.arc(0, 0, R - 4, 0, 7); k.stroke(); k.lineWidth = 3; for (let i = 0; i < ile; i++) { const a = i / ile * 2 * PI; k.beginPath(); k.moveTo(cos(a) * R * .12, sin(a) * R * .12); k.lineTo(cos(a) * R, sin(a) * R); k.stroke(); } return c; } // okrągły kawałek podłogi widziany z góry (do plasko), np. obrotowa tarcza

  /* ---------- lista krain ---------- */
  Object.assign(ANG, { 'Nowe krainy': 'New lands', 'Wczytuję…': 'Loading…', 'Brak internetu. Spróbuj później.': 'No internet. Try later.' });
  async function lista() {
    if ($('nowe_kr')) return; const e = document.createElement('div'); e.id = 'nowe_kr'; e.innerHTML = '<h2>Nowe krainy</h2><div class="nk_l"><p>Wczytuję…</p></div><div class="nk_d"><button class="plyta drewno mal" data-a="wroc">Wróć</button><button class="plyta zloto mal" data-a="graj" hidden>Graj dalej</button></div>'; document.body.append(e); dzw('karta'); let zajeta = 0;
    e.onclick = async b => { const q = b.target.closest('button'); if (!q || zajeta) return; if (q.dataset.a === 'wroc') { zajeta = 1; dzw('stuk'); e.classList.add('znika'); setTimeout(() => e.remove(), 190); return; } zajeta = 1; dzw('kulka'); await (q.dataset.a === 'graj' ? wroc(zapis()) : graj_(q.dataset.k)); zajeta = 0; };
    const l = SPIS.filter(jest), L = e.querySelector('.nk_l'), z = zapis(); let ile = 0; e.style.setProperty('--n', max(5, l.length)); // każda kraina pokazuje się od razu, gdy przyjdzie jej plik, i zawsze na swoim miejscu
    await Promise.all(l.map(async (id, i) => { const K = await wczytaj(id); if (!K || !e.isConnected) return; if (!ile++) L.innerHTML = ''; const b = document.createElement('button'); b.dataset.k = id; b.style.cssText = `--i:${i};grid-row:${i + 1}`; b.innerHTML = `<img src="${zabojca(K.boss)}" alt=""><span><b>${K.nazwa}</b><small>${K.opis}</small></span>`; L.append(b); if (z && z.nk.id === id) e.querySelector('[data-a=graj]').hidden = false; }));
    if (!ile) L.firstChild.textContent = 'Brak internetu. Spróbuj później.';
  }
  return { SPIS, SPIS_M, mechanika, zMech, mech, przyniesM, jestTu: () => !!tu(), OD, WSPOLNE, DANE, nr, kraina, dodaj, jest, nast, wczytaj, przynies, rzekl, swoj: k => !!CZYJ[k], szef: () => S.wrogowie.find(w => w.k === S.nk.kr.boss && zywy(w)) /* boss tej krainy; w Egzaminie obok niego może stać drugi, ze starej */, pliki, figPliki, stany: k => CZYJ[k] ? stanyF(k) : [], popekaj, zestaw: zestawN, lad, zabojca, cien, stan, graj: graj_, zapisz: zapisz_, zapis, mapa, koniec, dalej: dalej_, uklad, plansza, krok, po, wolno: wolno_, laduje: laduje_, kosci: kosci_, kula, rzut, tempo, wrog: wrog_, zabity, trafiony, zakazane, lotMaga, podloga, znak, rys(l, wi) { rysKafle(); const f = S.nk.h.rys; if (f) f(l, wi); }, nad(wi) { const f = S.nk.h.nad; if (f) f(wi); }, hud(w, h, tx, ty) { const f = S.nk.h.hud; if (f && tryb !== 'wybor') f(w, h, tx, ty); },
    /* do użycia w pliku krainy: */ get st() { return S.nk && S.nk.st; }, get trwa() { return !!(S.nk && S.nk.trwa); }, czynna: () => czynna(S.mapa[S.nr]), czasStoi, wszystko, naZiemi, wszedl, niesie, obroc, teleport, skok, przerwij, wLocie, wolneObok, banka: banka_, zapadnij, wraca, zajety, naKaflu, wewn, latka, rani: rani_, bije, rzuc: rzuc_, odbij, obraz, mow, znakKola, znakPasa, plasko, pasek, krazek, lista };
})();
