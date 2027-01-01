'use strict';
/* Tabliczka maga: runy w różdżkach, obok nich i na przyciskach. Raz zdobytą runę można włożyć w dowolne miejsce i dowolną liczbę razy.
   Ulepsza się miejsca, nie runy: raz przy każdym ognisku, za darmo. Układ run decyduje o reakcjach (reakcje.js). Ładuje się przed podroz.js. */
const GNIAZDA = [ // miejsca na okrągłej tabliczce, w procentach; r = różdżka, m = między dwiema różdżkami, więc sąsiaduje z obiema, p = przyciski ataku i ratunku
  { g: 'r0', x: 50, y: 18.8 }, { g: 'r1', x: 23, y: 67.6 }, { g: 'r2', x: 77, y: 67.6 }, { g: 'm0', x: 23, y: 34.4 }, { g: 'm1', x: 77, y: 34.4 }, { g: 'm2', x: 50, y: 81.2 }, { g: 'p0', x: 92, y: 95 }, { g: 'p1', x: 8, y: 95 }
];
let nowe_g = null, wybrana = null, miejsce = null, przyOgnisku = false, trzyma = null, przedTym = '', kuznia = false, ulepsza = 0, swieza = null; // wybrana: runa z sakwy, miejsce: dotknięte gniazdo, swieza: dopiero co odkryta reakcja
const otwarte = g => +g[1] < PDR[{ r: 'roz', m: 'ob', p: 'guz' }[g[0]]], co_w = g => PDR[g[0]][+g[1]] || null, puste = () => GNIAZDA.filter(q => otwarte(q.g) && !co_w(q.g)).map(q => q.g), pustaR = () => PDR.r.slice(0, PDR.roz).some(Boolean) ? undefined : 'r0'; // różdżkę wolno zostawić pustą, byle choć jedna miała kryształ
const poz = g => PDR.mie[g] || 0, NAJ = 2, pozP = k => [0, 1].reduce((a, n) => PDR.p[n] === k ? max(a, poz('p' + n)) : a, 0), pozObok = k => sasiedziWszyscy(k).reduce((a, n) => max(a, poz('m' + n)), 0), sasiedziWszyscy = k => [0, 1, 2].filter(n => n < PDR.ob && PDR.m[n] === k);
const doUlepszenia = () => GNIAZDA.map(q => q.g).filter(g => otwarte(g) && poz(g) < NAJ), idOgniska = () => S.ogn ? kluczM(S.ogn.p) : -1, wolnoUlepszyc = () => przyOgnisku && (PDR.okno || !PDR.ulO.includes(idOgniska())) && doUlepszenia().length > 0;
const musiUlepszyc = () => !PDR.okno && wolnoUlepszyc(); // przy ognisku trzeba coś ulepszyć, zanim ruszy się dalej
const czynne = () => [...new Set(reakcjeU(uklad()).filter(Boolean))] /* każde combo raz, choćby miały je trzy różdżki */, poWlozeniu = (k, g) => { if (g[0] === 'p') return []; const u = uklad(), b = reakcjeU(u); u[g[0]][+g[1]] = k; return reakcjeU(u).filter((R, i) => R && R !== b[i]); }; // jakie nowe reakcje da ta runa w tym miejscu
// Tabliczka otwiera się tylko przy ognisku. Nowe runy leżą właśnie przy ogniskach, a nowa różdżka sama bierze jedną ze znanych run, żeby nie była pusta.

const wypelnijR = n => Kosci.nowaRozdzka(n);
const Nowa = (() => { // okno o nowej różdżce (autor, 2026-12-29: „pokaż popup o nowej różdżce, to ważne”): walka stoi, dopóki gracz go nie zamknie, a wtedy różdżka wskakuje magowi do ręki
  let n = 0, od = 0, A = null;
  /* Wejście różdżki (autor, 2027-01-01: „pojawienie się nowej różdżki jako nagrody niech będzie poprzedzone fajną animacją”, „na mapie, a nie tak nagle”): na arenie drży jej cień, zlatują się do niego iskry,
     blask bije coraz szybciej, a potem wybucha światłem i dopiero wtedy widać różdżkę (Nowa.naMapie, woła je rysDar). Okno po podniesieniu zaczyna się od razu wybuchem światła w kolorze żywiołu. */
  const WYB = 2.1, BICIA = [.45, .9, 1.25, 1.52, 1.72, 1.88];
  const plama = (kol, r = 64) => { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = r * 2; const q = k.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, kol + 'ff'); q.addColorStop(.25, kol + '9c'); q.addColorStop(.55, kol + '30'); q.addColorStop(1, kol + '00'); k.fillStyle = q; k.fillRect(0, 0, r * 2, r * 2); return c; };
  const smuga = kol => { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 160; c.height = 320; const o = k.createImageData(160, 320), [a, b, d] = [1, 3, 5].map(i => parseInt(kol.slice(i, i + 2), 16)); for (let y = 0; y < 320; y++) for (let x = 0; x < 160; x++) { const u = y / 319, w = 8 + 62 * u, z = max(0, 1 - ((x - 79.5) / w) ** 2), i = (y * 160 + x) * 4; o.data[i] = a; o.data[i + 1] = b; o.data[i + 2] = d; o.data[i + 3] = 255 * z * z * (1 - u) ** 1.4 * min(1, u * 9); } k.putImageData(o, 0, 0); return c; }; // promień o miękkich brzegach
  const cienR = (i, kol) => { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = i.naturalWidth || 1; c.height = i.naturalHeight || 1; if (i.naturalWidth) k.drawImage(i, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = kol; k.fillRect(0, 0, c.width, c.height); return c; };
  const swiatla = (i, kol) => ({ t: 0, p: [], b: 0, zar: plama(kol), zl: plama('#ffe7ae'), pr: smuga('#ffdf9c'), pk: smuga(kol), cz: cienR(i, '#07050f'), bi: cienR(i, '#fff3cf') });
  const zbiera = (a, R) => { for (let n = 0; n < 64; n++) a.p.push({ k: random() * 2 * PI, r: R * (.63 + random() * .87), od: random() ** .8 * 1.35, d: .55 + random() * .35, z: a.rh * (.018 + random() * .03), g: random() < .4, o: 1 + random() * 1.1 }); };
  const sypie = a => { a.byl = 1; a.t = max(a.t, WYB); a.p = []; for (let n = 0; n < 54; n++) { const k = random() * 2 * PI, v = a.rh * (.45 + random() * 1.5); a.p.push({ x: 0, y: 0, vx: cos(k) * v, vy: sin(k) * v - a.rh * .3, z: a.rh * (.018 + random() * .038), g: random() < .5, l: .7 + random() * .8 }); } };
  function wejscie(kol) {
    const c = $('no_c'), i = $('no_r'), a = A = { ost: 0 }, e = $('nowa'); e.classList.add('czeka'); e.classList.remove('jest');
    const rusz = () => { if (A !== a) return; const s = min(2, devicePixelRatio || 1), r = c.getBoundingClientRect(), q = i.getBoundingClientRect(); c.width = r.width * s; c.height = r.height * s; Object.assign(a, swiatla(i, kol), { s, w: r.width, h: r.height, x: q.left + q.width / 2 - r.left, y: q.top + q.height / 2 - r.top, rw: q.width, rh: q.height }); sypie(a); e.classList.remove('czeka'); e.classList.add('jest'); dzw('swiatlo'); requestAnimationFrame(klatka_); };
    const gotowy = i.decode ? i.decode().catch(() => 0) : Promise.resolve(); Promise.race([gotowy, new Promise(r => setTimeout(r, 700))]).then(rusz);
  }
  function klatka_(teraz) {
    const a = A; if (!a || $('nowa').hidden) return; const dt = a.ost ? min(.05, (teraz - a.ost) / 1000) : 0, k = $('no_c').getContext('2d'); a.ost = teraz; a.t += dt; k.setTransform(a.s, 0, 0, a.s, 0, 0); k.clearRect(0, 0, a.w, a.h); k.translate(a.x, a.y); rys_(k, a, dt); requestAnimationFrame(klatka_);
  }
  const wMapie = o => /^r\d/.test(o.dar || ''); // tylko różdżki; guziki spadają po staremu
  function naMapie(o, i, w, lista) { // różdżka na arenie: o.t od -WYB do 0 to zbieranie światła, potem wybuch i unosi się, aż mag ją weźmie
    const h = w * i.height / i.width, T_ = o.t + WYB; if (T_ < 0) return; const a = o.wej ||= Object.assign(swiatla(i, '#a98bff'), { rw: w, rh: h }); if (!a.zb) { a.zb = 1; if (o.t < 0) { zbiera(a, 260); dzw('wdech'); } }
    const dt = max(0, min(.05, T_ - a.t)); a.t = T_; if (!a.byl && a.t >= WYB) { sypie(a); dzw('swiatlo'); dzw('dar'); trzes = max(trzes, 5); krag({ x: o.x, y: o.y }, 'blysk', 120, { d: .5 }); }
    const u = min(1, a.t / WYB), q = max(0, o.t), wz = a.byl ? 1 : u * u * (3 - 2 * u), z = 10 + 34 * (a.byl ? max(0, 1 - q / .5) ** 2 : wz) + 4 * sin(S.t * 2.6) * (a.byl ? min(1, q) : 0), sr = o.y - z - w * .8 + h / 2;
    blaskP(o.x, o.y, a.byl ? 78 + 6 * sin(S.t * 3) : 30 + 70 * u, '#ffd76a', a.byl ? .8 : .7 * u); rysCien(o.x, o.y, z, 20 * (.5 + .5 * wz));
    lista.push([o.y, () => { g.save(); g.translate(o.x, sr); rys_(g, a, dt); if (a.byl) { const f = min(1, q / .5), e = 1 + .45 * (1 - f) ** 2 * cos(f * 9); g.rotate(.5 * (1 - f) ** 2 * sin(f * 12)); g.scale(e, e); g.drawImage(i, -w / 2, -h / 2, w, h); if (q < .3) { g.globalAlpha = 1 - q / .3; g.drawImage(a.bi, -w / 2, -h / 2, w, h); } } g.restore(); }]);
  }
  function rys_(k, a, dt) { // środek różdżki leży w punkcie 0, 0
    const t = a.t, W0 = a.rh, skr = W0 / 300, blask = (o, x, y, rx, ry, al) => { if (al > .004) { k.globalAlpha = min(1, al); k.drawImage(o, x - rx, y - ry, rx * 2, ry * 2); } }; k.globalCompositeOperation = 'lighter';
    const promienie = (al, dl) => { for (let n = 0; n < 12; n++) { k.save(); k.rotate(n * PI / 6 + (n % 2 ? -.16 : .22) * t); const q = dl * (.8 + .2 * sin(t * 2.3 + n * 2.1)), w = q * (n % 2 ? .22 : .34); k.globalAlpha = al * (n % 2 ? .9 : .6); k.drawImage(n % 2 ? a.pr : a.pk, -w / 2, 0, w, q); k.restore(); } };
    if (!a.byl) {
      const u = t / WYB; while (a.b < BICIA.length && t >= BICIA[a.b]) { a.bt = t; dzw('kulka', .7 + .13 * a.b); a.b++; } const b = a.bt === undefined ? 0 : max(0, 1 - (t - a.bt) / .26), R = W0 * (.34 + .42 * u * u + .1 * b);
      promienie(.5 * max(0, u - .3) / .7 * (1 + .5 * b), W0 * (.7 + .9 * u)); blask(a.zar, 0, 0, R * 1.5, R * 1.5, .25 + .55 * u + .2 * b); blask(a.zl, 0, 0, R * .8, R * .8, .08 + .5 * u * u + .25 * b);
      for (const p of a.p) { const f = (t - p.od) / p.d; if (f <= 0 || f >= 1) continue; const poz = f => { const r = p.r * (1 - f * f), q = p.k + p.o * f * f * 2; return [cos(q) * r, sin(q) * r]; }; for (let j = 0; j < 12; j++) { const h = f - j * .009; if (h <= 0) break; const [x, y] = poz(h), z = p.z * (1 - j * .07); blask(p.g ? a.zl : a.zar, x, y, z, z, min(1, f * 5) * (.75 - j * .06)); } }
      const sz = .8 + .2 * u + .07 * b, dr = (1 + 4.5 * u * u) * max(.45, skr), x = sin(t * 47) * dr, y = cos(t * 39) * dr * .6, w = a.rw * sz, h = a.rh * sz; k.globalCompositeOperation = 'source-over'; k.save(); k.translate(x, y); k.rotate(sin(t * 31) * .045 * u); k.globalAlpha = min(1, t / .35); k.drawImage(a.cz, -w / 2, -h / 2, w, h); k.globalAlpha = min(1, max(0, (u - .6) / .3)) ** 1.5; k.drawImage(a.bi, -w / 2, -h / 2, w, h); k.restore(); k.globalCompositeOperation = 'lighter'; blask(a.zl, 0, 0, R * 1.1, R * 1.1, .8 * max(0, (u - .7) / .3) ** 2);
    } else {
      const q = t - WYB, f = min(1, q / .6); promienie(.34 + .5 * max(0, 1 - q / .7), W0 * (1.25 + .5 * max(0, 1 - q / .5))); if (f < 1) { const R = W0 * (.5 + 1.5 * (1 - (1 - f) ** 3)); blask(a.zl, 0, 0, R, R, (1 - f) * .95); blask(a.zar, 0, 0, R * 1.3, R * 1.3, (1 - f) * .8); }
      for (const p of a.p) { if (q > p.l) continue; const v = exp(-1.9 * dt); p.vx *= v; p.vy = p.vy * v + W0 * .7 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const o = 1 - q / p.l; for (let j = 0; j < 3; j++) blask(p.g ? a.zl : a.zar, p.x - p.vx * .014 * j, p.y - p.vy * .014 * j, p.z * (1 - .2 * j), p.z * (1 - .2 * j), o * (1 - j * .3)); }
      for (let n = 0; n < 12; n++) { const c = (q * .32 + n * .083 * 3.7) % 1, x = sin(n * 7.3 + c * 2.4) * W0 * .52, y = W0 * (.55 - 1.1 * c); blask(n % 3 ? a.zl : a.zar, x, y, W0 * (.014 + n % 4 * .004), W0 * (.014 + n % 4 * .004), .75 * sin(c * PI) * min(1, q / 1.2)); }
    } k.globalAlpha = 1; k.globalCompositeOperation = 'source-over';
  }
  function pokaz(i) {
    n = i; od = performance.now(); wypelnijR(n); S.mag.wsuwa = { n, t: 9 }; zapisz(); tryb = 'rozdzka'; palec = null; ster.x = ster.y = 0; for (const q in klaw) klaw[q] = 0;
    const k = PDR.r[n], e = $('nowa'); e.style.setProperty('--kol', W[k].kol); $('no_r').src = adr(`g/gl_${k}${(PDR.mie['r' + n] || 0) + 1}.webp`); $('no_t').textContent = n > 1 ? 'Masz już trzy. Strzelają razem.' : 'Masz już dwie. Strzelają razem.'; e.hidden = false; $('no_ok').onclick = zamknij; wejscie(W[k].kol);
  }
  function zamknij() { if (tryb !== 'rozdzka' || performance.now() - od < 450) return; /* palec, który przed chwilą prowadził maga, nie zamyka okna */ $('nowa').hidden = true; A = null; $('no_c').width = $('no_c').height = 1; tryb = 'gra'; S.mag.wsuwa = { n, t: .25 }; bujnij(S.mag, 9); dzw('karta'); }
  return { pokaz, zamknij, naMapie, wMapie, WYB, get A() { return A; } };
})();
function otworzTablice(ogn, k = null) {
  kuznia = false; tryb = 'tablica'; przyOgnisku = !!ogn; palec = null; ster.x = ster.y = 0; for (const q in klaw) klaw[q] = 0; wybrana = k; miejsce = swieza = null; przedTym = PDR.r.join(); for (const R of czynne()) if (!PDR.ksiega.includes(R.id)) PDR.ksiega.push(R.id);
  sprzatnijLoty(); $('tablica').hidden = false; dzw('stuk', 1.2); rysTablice(); nowe_g = null;
}
function zamknijTablice() {
  if (kuznia) return zamknijKuznie(); if (pustaR()) return; if (musiUlepszyc()) return otworzKuznie(); const przyOg = przyOgnisku; sprzatnijLoty(); $('tablica').hidden = true; clearTimeout(rysTablice.c); $('duch').hidden = true; tryb = 'gra';
  const b = przedTym.split(','); rozdzki().forEach((k, i) => { if (k && b[i] !== k) iskry(i); }); S.duszki = []; S.mag.co = {}; S.kom = {}; S.trwa = []; S.gasna = []; S.wabik = null; for (const w of S.wrogowie) w.mor = 0; if (przyOg) { postawKukle(); if (S.ogn && S.ogn.gas === null && zgaszone(S.ogn.p)) { S.ogn.gas = S.t + 1.1; kuj(S.ogn.p); const st = S; setTimeout(() => { if (S === st) dzw('gasnie'); }, 1100); } } zapisz();
}
function odkryj(cicho) { if (PDR.egz && !PDR.test) store.set('fig_ksiega', JSON.stringify(razemR(czynne().map(R => R.id)))); /* w Egzaminie cała księga jest odkryta, więc użyte comba dopisują się osobno, do pieczęci */ const n = czynne().filter(R => !PDR.ksiega.includes(R.id)); if (!n.length) return 0; for (const R of n) PDR.ksiega.push(R.id); if (cicho) { if (!PDR.test) store.set('fig_ksiega', JSON.stringify(razemR(PDR.ksiega))); return 1; } /* w trakcie rzutów zapisuje się sama księga, bez stanu stołu */ swieza = n[0].id; dzw('dar'); zapisz(); return 1; }

const im = (n, k = '') => `<img src="${adr(`g/${n}.webp`)}" alt="" decoding="sync"${k ? ` class="${k}"` : ''}>`;
function gniazdoHtml({ g: q, x, y }) {
  const o = otwarte(q), k = o ? co_w(q) : null, roz = q[0] === 'r', prz = q[0] === 'p', leci = leca[q] || trzyma && trzyma.leci && trzyma.g === q, p = poz(q), cel = o && wybrana && !kuznia && k !== wybrana, zl = cel && poWlozeniu(wybrana, q).length, re = roz && k && reR(+q[1]);
  if (prz && !o) return ''; const mozna = kuznia && o && p < NAJ;
  return `<button class="gniazdo ${roz ? 'duze st' + p : prz ? 'przyc' : ''} ${o ? '' : 'zamkniete'} ${zl ? 'cel reak' : cel ? 'cel' : ''} ${re || roz && czysta() ? 'akt' : ''} ${q === miejsce ? 'jest' : ''} ${leci ? 'czeka' : ''}" data-g="${q}" ${o ? '' : 'disabled'} aria-label="${nazwaG(q)}${k ? ': ' + W[k].nazwa : ''}" style="left:${x}%;top:${y}%;--kol:${k ? W[k].kol : wybrana ? W[wybrana].kol : '#8d7750'}">` +
    (o ? im(prz ? 'guz' + q[1] : `gn_${roz ? 'd' : 'm'}${p + 1}`, 'tlo') + (roz ? im('gl_pusta', 'glow pusta') + (k ? im('gl_' + k, 'glow') : '') : k ? im('ru_' + k, 'runa') : '') : '') + (!o || q === nowe_g ? im(roz ? 'wieko' : 'wieko_m', o ? 'korek odpada' : 'korek') : '') +
    (prz && p && !kuznia ? `<u class="klej">${im('klejnot').repeat(p)}</u>` : '') + (mozna ? im('ulepsz', 'w_gore') : '') + '</button>';
}
const nazwaG = q => q[0] === 'p' ? ['Przycisk ataku', 'Przycisk ratunku'][+q[1]] : q[0] === 'm' ? 'Obok różdżek' : 'Różdżka';
function rysMagaT() { // figurka pośrodku ma te same różdżki i kapelusz co w walce
  const c = $('mag_t'), o = magObraz().n, k = c.getContext('2d'); c.width = 460; c.height = 460; k.drawImage(o, MT[0], MT[1], MT[2], MT[2], 0, 0, 460, 460);
}
const wierszO = (i, n, t, k = '') => `<span><i class="${k}">${im(i)}</i><q>${n ? `<small>${n}</small>` : ''}${t}</q></span>`; // k: rozdz = kryształ na ciemnym krążku, guz0 i guz1 = runa w oprawie przycisku
const RUSZA = { // jak porusza się ikonka reakcji, gdy nic się nie dzieje: spokojnie, bez rozciągania płomieni
  kiwa: 'natura_ogien_ogien natura_trucizna_woda ogien_natura_natura smierc_natura_piorun trucizna_natura_smierc smierc_kamien_kamien', leci: 'kamien_ogien_ogien kamien_wiatr_zimno',
  wir: 'wiatr_trucizna_trucizna', kreci: 'swiatlo_smierc_smierc', puls: 'ogien_kamien_woda trucizna_ogien_wiatr woda_ogien_ogien wiatr_piorun_woda', iskrzy: 'piorun_woda_woda piorun_swiatlo_wiatr woda_piorun_piorun', lsni: 'zimno_trucizna_woda zimno_swiatlo_swiatlo swiatlo_zimno_zimno'
}, ruszaR = id => Object.keys(RUSZA).find(k => RUSZA[k].split(' ').includes(id)) || 'plywa';
function opisHtml() { // pod tabliczką: dotknięta runa, dotknięte miejsce albo reakcje, które teraz działają
  if (wybrana) {
    const k = wybrana, gdzie = GNIAZDA.map(q => q.g).filter(g => otwarte(g) && poWlozeniu(k, g).length);
    return ['karta_o', `<b>${W[k].nazwa}</b><div>${wierszO('gl_' + k, 'W różdżce', W[k].opis, 'rozdz')}${wierszO('ru_' + k, 'Obok', OBOK[k])}${[0, 1].filter(n => n < PDR.guz).map(n => wierszO('ru_' + k, n ? 'Ratunek' : 'Atak', OPISP[k][n], 'guz' + n)).join('')}</div>${gdzie.length ? '<em>Złote miejsce uruchomi reakcję</em>' : ''}`];
  }
  if (miejsce) {
    const g = miejsce, k = co_w(g), p = poz(g), t = g[0]; if (!k) return ['karta_o', `<b>${nazwaG(g)}</b><p>Wybierz runę z sakwy</p>`];
    const R = t === 'r' && reR(+g[1]), gesto = t === 'r' && (R ? p > 0 : 1 + !!p + new Set(obokR(+g[1])).size > 2) /* trzy i więcej: bez nazw, żeby opis zmieścił się w dwóch liniach */, l = R ? [wierszO('re_' + R.id, R.nazwa, p ? R.opisU : R.opis)] : t === 'r' ? [wierszO('gl_' + k, gesto ? '' : W[k].nazwa, W[k].opis, 'rozdz'), ...(p ? [wierszO(`u_${k}${U[k][p - 1].o}`, gesto ? '' : U[k][p - 1].nazwa, U[k][p - 1].opis)] : [])] : [wierszO('ru_' + k, W[k].nazwa, t === 'm' ? OBOK[k] : OPISP[k][+g[1]], t === 'p' ? 'guz' + g[1] : '')];
    const ob = t === 'r' && !R ? obokR(+g[1]) : [], sam = R ? ' sam combo' : !p && ob.length ? ' sam' : ''; // bez reakcji widać, co różdżce dają runy obok
    for (const q of new Set(ob)) { const x2 = licz(ob, q) > 1 ? '<u> ×2</u>' : ''; l.push(wierszO('ru_' + q, gesto ? '' : W[q].nazwa + x2, gesto ? `<span>${OBOK[q]}${x2}</span>` : OBOK[q])); }
    return ['karta_o', `<b>${nazwaG(g)}, <small>${'poziom ' + (p + 1)}</small></b><div class="opr${sam}">${l.join('')}</div>`];
  }
  const l = [1, 0, 2].map(i => reR(i)).filter(Boolean), cz = czysta(); if (cz) l.unshift({ id: null, nazwa: 'Czysta magia', k: cz });
  if (l.length) return ['reak', l.map((R, n) => `<button data-re="${R.id || ''}" class="${R.id && R.id === swieza ? 'nowa' : ''}"><i><u class="${ruszaR(R.id)}" style="--n:${n};--ob:url(${adr(`g/${R.id ? 're_' + R.id : 'gl_' + R.k}.webp`)})">${im(R.id ? 're_' + R.id : 'gl_' + R.k)}</u></i><span>${R.nazwa}</span></button>`).join('')];
  if (doUlozenia().length) return ['proba', ''];
  return ['proba', PDR.ob && !PDR.m.slice(0, PDR.ob).some(Boolean) ? '<p>Runa obok wzmacnia sąsiednie różdżki</p>' : '']; // podpowiedź znika, gdy obok leży już jakaś runa
}
function rysTablice() {
  if (PDR.okno) S.ile = 999; $('tablica').classList.toggle('kuznia', kuznia); const ul = wolnoUlepszyc(), brakR = pustaR();
  $('gniazda').innerHTML = GNIAZDA.map(gniazdoHtml).join('');
  $('linie').innerHTML = [[0, 3], [1, 3], [0, 4], [2, 4], [1, 5], [2, 5]].map(([a, b]) => { const A = GNIAZDA[a], B = GNIAZDA[b]; if (!otwarte(A.g) || !otwarte(B.g)) return ''; const k = !leca[B.g] && co_w(B.g), d = `M${B.x} ${B.y}L${A.x} ${A.y}`; return `<path d="${d}" class="rowek"/>` + (k ? `<path d="${d}" class="moc" stroke="${W[k].kol}"/>` : ''); }).join('');
  $('torba').innerHTML = RUNY.map(r => PDR.runy.includes(r) ? `<button class="wtorbie ${r === wybrana ? 'jest' : ''} ${miejsce && co_w(miejsce) !== r && poWlozeniu(r, miejsce).length ? 'do' : ''}" data-r="${r}" aria-label="${W[r].nazwa}" style="--kol:${W[r].kol}">${im('ru_' + r)}</button>` : `<i class="wtorbie">${im('wieko_m')}</i>`).join('');
  const [kl, h] = opisHtml(), o = $('opisy'); o.className = kl; if (o.stare !== h) { o.innerHTML = o.stare = h; }
  $('w_droge').disabled = !!brakR; $('w_droge').textContent = brakR ? 'Włóż runę' : 'W drogę'; $('w_droge').classList.toggle('ciemny', ul); $('do_ulepszen').hidden = !ul; $('do_ulepszen').classList.toggle('trzeba', ul && musiUlepszyc() && !brakR); $('w_droge').hidden = musiUlepszyc() && !brakR;
  $('do_kapelusza').hidden = !przyOgnisku || !PDR.kr; $('do_kapelusza').firstChild.src = adr(`g/ki_${PDR.kap}.webp`); $('do_ksiegi').hidden = PDR.ob < 2; $('kasa3').textContent = S.ile; if (!Object.keys(leca).length) rysMagaT(); plyn(); if (kuznia) return rysKuznie();
  // gdy ktoś się zastanawia, duch runy sam pokazuje drogę z sakwy do pustego miejsca
  const d = $('duch'), w = brakR || puste().find(g => g[0] !== 'r'); d.hidden = true; clearTimeout(rysTablice.c); if (w && !miejsce) rysTablice.c = setTimeout(() => { if (tryb !== 'tablica' || trzyma || kuznia) return; const k = wybrana || PDR.runy[PDR.runy.length - 1], a = document.querySelector(`#torba [data-r="${k}"]`), b = gn(w); if (!a || !b) return; const A = srEl(a), B = srEl(b); d.src = adr(`g/ru_${k}.webp`); d.style.cssText = `left:${A.x}px;top:${A.y}px;--dx:${B.x - A.x}px;--dy:${B.y - A.y}px`; d.hidden = false; }, 5200);
}

/* ---------- ruch run: lot łukiem, zamiana miejscami i rozbłysk ---------- */
const MT = [46, -31, 518], gn = g => document.querySelector(`.gniazdo[data-g="${g}"]`), srEl = (e, k = 1) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * k }; };
let leca = {}, lotNr = 0; // miejsca, do których runa jeszcze leci: do lądowania są puste
function lec(src, A, B, ms, luk, potem) {
  const i = new Image(), k = [], N = 14, dx = B.x - A.x, dy = B.y - A.y, l = hypot(dx, dy) || 1, bx = -dy / l * luk, by = dx / l * luk; /* łuk idzie w bok od kierunku lotu, więc dwie zamieniające się runy mijają się i nie zasłaniają */
  i.decoding = 'sync'; i.src = src; i.alt = ''; i.className = 'leci_runa'; i.style.cssText = `left:${A.x}px;top:${A.y}px;width:${A.w}px`; document.body.append(i);
  for (let n = 0; n <= N; n++) { const f = n / N, e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2, g = sin(f * PI); k.push({ transform: `translate(-50%,-50%) translate(${dx * e + bx * g}px,${dy * e + by * g}px) rotate(${g * (luk < 0 ? -14 : 14)}deg) scale(${1 + (B.w / A.w - 1) * e + (luk ? .3 * g : 0)})` }); }
  let raz = 0; const kon = () => { if (raz++) return; i.remove(); potem && potem(); }; i.animate(k, { duration: ms, fill: 'forwards' }).onfinish = kon; setTimeout(kon, ms + 150);
}
function rozblysk(e, kol, sila = 1) { // błysk, krąg i iskry w kolorze żywiołu
  const c = srEl(e), d = document.createElement('div'); d.className = 'rozblysk'; d.style.cssText = `left:${c.x}px;top:${c.y}px;--kol:${kol};--r:${c.w * 1.5 * sila}px`; d.innerHTML = '<img src="' + adr('g/blysk.webp') + '" alt="" decoding="sync"><i></i>'; document.body.append(d);
  for (let n = 0; n < 12; n++) { const s = document.createElement('s'), a = n / 12 * 2 * PI + random() * .5, r = c.w * (.6 + random() * .55) * sila; d.append(s); s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${cos(a) * r}px),calc(-50% + ${sin(a) * r}px)) scale(.9)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${cos(a) * r * 1.15}px),calc(-50% + ${sin(a) * r * 1.15 + 16}px)) scale(.1)`, opacity: 0 }], { duration: 420 + random() * 260, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }); }
  setTimeout(() => d.remove(), 750);
}
function wylot(r, A, g, ms, luk) { // runa r leci do gniazda g albo (g = null) do torby
  const k = g || 'b' + r, nr = leca[k] = ++lotNr; return () => {
    const cel = () => g ? gn(g) : [...document.querySelectorAll(`#torba [data-r="${r}"]`)].pop(), e = cel(); if (!e) { delete leca[k]; return; }
    lec(adr(`g/ru_${r}.webp`), A, srEl(e, g ? g[0] === 'r' ? .5 : g[0] === 'p' ? .48 : .72 : 1), ms, luk, () => {
      if (tryb !== 'tablica' || leca[k] !== nr) return; delete leca[k]; rysTablice(); const c = cel(); if (!c) return; c.classList.add('wpada'); if (!g) { dzw('stuk', .6); return; }
      rozblysk(c, W[r].kol, g[0] === 'r' ? 1 : .85); dzw(r === 'natura' ? 'pnacza' : r); dzw('stuk', 1.1); if (g[0] === 'r') $('mag_t').animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-58%) rotate(-5deg)' }, { transform: 'translate(-50%,-50%) rotate(4deg)' }, { transform: 'translate(-50%,-50%)' }], 420);
      if (!Object.keys(leca).length && odkryj()) rysTablice(); $('deska').animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(.992)' }, { transform: 'none' }], 170);
    }); };
}
function sprzatnijLoty() { leca = {}; if (trzyma) { trzyma = null; $('trzymana').hidden = true; } document.querySelectorAll('.leci_runa,.rozblysk').forEach(e => e.remove()); }
function nieE(g) { const q = gn(g); if (!q) return; q.classList.remove('nie'); void q.offsetWidth; q.classList.add('nie'); dzw('stuk', .6); }
function wloz(r, g, z = null, P = null) { // z: gniazdo, z którego runa wychodzi (wtedy zamiana), null = z sakwy, gdzie zawsze zostaje; P: skąd leci, gdy była trzymana palcem
  const o = co_w(g); if (!otwarte(g) || z === g || o === r && !z) { nieE(g); rysTablice(); return; } 
  const zr = z ? gn(z) : document.querySelector(`#torba [data-r="${r}"]`), A = P || srEl(zr || gn(g), z ? .6 : 1), B = srEl(gn(g), .6), loty = []; PDR[g[0]][+g[1]] = r; if (z) PDR[z[0]][+z[1]] = o; zapisz(); wybrana = null; miejsce = null; swieza = null;
  loty.push(wylot(r, A, g, P ? 150 : 360, P ? 0 : 62)); if (o && z) loty.push(wylot(o, B, z, 430, 62)); dzw('kulka'); rysTablice(); for (const f of loty) f();
}
function zdejmij(g, P = null) { // runa albo kryształ wraca do sakwy, a miejsce zostaje puste
  const r = co_w(g); if (!r) return; const lot = wylot(r, P || srEl(gn(g), .6), null, P ? 180 : 340, P ? 0 : 50); PDR[g[0]][+g[1]] = null; wybrana = miejsce = swieza = null; zapisz(); dzw('kulka'); rysTablice(); lot();
}

/* ---------- ulepszanie miejsc: raz przy każdym ognisku, za darmo ---------- */
function otworzKuznie() { sprzatnijLoty(); clearTimeout(rysTablice.c); $('duch').hidden = true; kuznia = true; ulepsza = 0; wybrana = miejsce = null; dzw('karta'); rysTablice(); }
function zamknijKuznie() { sprzatnijLoty(); kuznia = false; ulepsza = 0; wybrana = miejsce = null; dzw('stuk', .6); rysTablice(); }
function rysKuznie() {
  const g = miejsce, e = $('k_karta'), b = $('k_kup'), t = g && g[0], p = g ? poz(g) : 0, pel = p >= NAJ; b.disabled = !g || pel || ulepsza || !wolnoUlepszyc(); b.textContent = !g ? 'Wybierz miejsce' : pel ? 'Najwyższy poziom' : 'Ulepsz za darmo';
  if (!g) { e.innerHTML = `<b>Jedno ulepszenie na ognisko</b><p><span>Różdżka</span> <em>+25%</em></p><p><span>Miejsce obok</span> <em>+40%</em></p>${PDR.guz ? '<p><span>Przycisk</span> <em>+25%</em></p>' : ''}`; return; }
  const k = co_w(g), n = min(NAJ, p + 1), ram = q => t === 'p' ? im('guz' + g[1]) : im(`gn_${t === 'r' ? 'd' : 'm'}${q + 1}`);
  e.innerHTML = `<div class="ramy">${pel ? ram(p) : ram(p) + '<s>›</s>' + ram(n)}</div><b>${nazwaG(g)}, <small>${'poziom ' + (n + 1)}</small></b>` + (t === 'r' ? `<p>każdy czar z tej różdżki <em>+25%</em></p>${k && reR(+g[1]) ? wierszO('re_' + reR(+g[1]).id, reR(+g[1]).nazwa, reR(+g[1]).opisU) : k ? wierszO(`u_${k}${U[k][n - 1].o}`, U[k][n - 1].nazwa, U[k][n - 1].opis) : ''}` : t === 'm' ? `<p>to miejsce działa mocniej o <em>+40%</em></p>${k ? wierszO('ru_' + k, W[k].nazwa, OBOK[k]) : ''}` : `<p>czar z przycisku mocniejszy o <em>+25%</em></p>${k ? wierszO('ru_' + k, W[k].nazwa, OPISP[k][+g[1]]) : ''}`);
}
function ulepszMiejsce() { // żar z ogniska leci do miejsca, a jego oprawa zmienia się w mosiądz, potem w złoto
  const g = miejsce; if (!g || ulepsza || poz(g) >= NAJ || !wolnoUlepszyc()) return; ulepsza = 1; PDR.mie[g] = poz(g) + 1; if (!PDR.ulO.includes(idOgniska())) PDR.ulO.push(idOgniska()); zapisz(); $('k_kup').disabled = true; dzw('ogien');
  lec(adr('g/gl_ogien.webp'), srEl($('k_kup'), .2), srEl(gn(g), .5), 460, 50, () => { if (tryb !== 'tablica' || !kuznia) return; rysTablice(); const q = gn(g); if (q) { q.classList.add('wpada'); rozblysk(q, '#ffc24a', 1.35); } dzw('dar'); if (g[0] === 'r') blysnijRozdzke(+g[1]); setTimeout(() => { if (tryb === 'tablica' && kuznia) { if (PDR.okno) { ulepsza = 0; rysTablice(); } else zamknijKuznie(); } }, 1100); });
}
function ulozSam() { for (const { g } of GNIAZDA) if (otwarte(g) && !co_w(g) && PDR.runy.length) { const l = PDR.runy; PDR[g[0]][+g[1]] = g[0] === 'r' ? l.find(k => !PDR.r.includes(k)) || l[0] : l[(l.length - 1 - +g[1] + l.length) % l.length]; } } // testy: wolne miejsca biorą kolejne runy
function ulepszSam() { const g = ['r0', 'r1', 'm0', 'r2', 'm1', 'm2', 'p0', 'p1'].filter(otwarte).sort((a, b) => poz(a) - poz(b))[0]; if (g && poz(g) < NAJ) PDR.mie[g] = poz(g) + 1; }

/* ---------- okna wyboru: kapelusz, pierścień, księga comb ---------- */
let of_ = null; const DO_CZYTANIA = /ksiega|guzik/, ksP = { o: null, y: 0 }; // ksP: przy tym samym stole księga otwiera się tam, gdzie się ją zostawiło
function otworzOferte(co, potem, k) {
  of_ = { co, potem, k, wyb: null, l: [] }; if (co === 'kapelusz') { of_.l = ['', ...RUNY.filter(r => PDR.runy.includes(r))]; of_.wyb = PDR.kap || ''; }
  tryb = 'oferta'; palec = null; ster.x = ster.y = 0; for (const q in klaw) klaw[q] = 0; $('oferta').hidden = false; dzw('karta'); rysOferte(); $('wybierz').scrollTop = co === 'ksiega' && ksP.o === S.ogn ? ksP.y : 0;
}
const okR = (n, r, k = '') => `<i class="${k}">${im(`gn_${n}1`)}${im((n === 'd' ? 'gl_' : 'zy_') + r)}</i>`; // żywioł w takiej samej oprawie jak na stole: d = różdżka, m = runa
function przepisHtml(R, moz, kl = '') { // przepis czyta się obrazkami: różdżka + runa + runa = efekt; złoty wiersz jest guzikiem, który układa combo na stole
  const t = moz ? 'button' : 'div'; return `<${t} class="wi ${kl}"${moz ? ` data-u="${R.id}"` : ''}><span class="rec">${okR('d', R.k, 'roz')}<s>+</s>${okR('m', R.a)}<s>+</s>${okR('m', R.b)}<s>=</s>${im('re_' + R.id, 'ef')}</span>${moz ? '<em>Ułóż</em>' : ''}<b>${R.nazwa}</b><q>${R.opis}</q></${t}>`;
}
function ulozZKsiegi(id) { wezOferte(); Stolik.uloz(id); } // księga się zamyka, a żywioły same wskakują na miejsca
function rysOferte() {
  const { co, wyb, l, k } = of_, e = $('wybierz'), o = $('opis2'); e.className = co; $('oferta').className = 'of_' + co; $('oferta').querySelector('h1').textContent = { kapelusz: 'Wybierz kapelusz', ksiega: 'Księga comb', guzik: 'Nowy pierścień' }[co]; o.innerHTML = '';
  if (co === 'kapelusz') { e.innerHTML = l.map(q => `<button role="radio" data-k="${q}" aria-checked="${q === wyb}" aria-label="${KAP[q].nazwa}">${im('ki_' + q)}</button>`).join(''); const K = KAP[wyb]; o.innerHTML = `<b>${K.nazwa}</b>${K.minus ? `<span class="plus">${K.plus}</span><span class="minus">${K.minus}</span>` : `<span>${K.plus}</span>`}`; }
  if (co === 'ksiega') { const byly = znaneR(), z = Kosci.mozliwe(), t = R => z.includes(R.id), m = Object.values(REAKCJE).filter(R => [R.k, R.a, R.b].every(q => PDR.runy.includes(q))); /* tylko comba z siedmiu żywiołów bohatera, a na górze złote, które da się teraz ułożyć */ e.innerHTML = [...m.filter(t), ...m.filter(R => !t(R))].map(R => przepisHtml(R, t(R), (t(R) ? 'moz' : z.length ? 'cien' : '') + (byly.includes(R.id) ? ' byla' : ''))).join(''); o.innerHTML = z.length ? '<span>Złote są teraz możliwe</span>' : ''; const em = z.length && Stolik.uczyComba() && e.querySelector('.moz em'); if (em) { PDR.kosci.nau.ks = (PDR.kosci.nau.ks || 0) + 1; em.insertAdjacentHTML('beforeend', `<img class="lapka" src="${adr('g/lapa.webp')}" alt="">`); } }
  if (co === 'guzik') e.innerHTML = `<div class="nowa_r" style="--kol:#ffd76a">${im('guz' + k)}<b>${k ? 'Pierścień ratunku' : 'Pierścień ataku'}</b></div><div class="per"><p>${k ? 'Dotknij go, gdy robi się gorąco.' : 'Dotknij go, a mag rzuci wielki czar.'}</p><p>${PDR.kosci ? 'Co dokładnie zrobi, zależy od żywiołu, który w niego włożysz.' : 'Co dokładnie zrobi, zależy od runy, którą w niego włożysz.'}</p></div>`;
  $('wez').disabled = wyb === null && !DO_CZYTANIA.test(co); $('wez').textContent = { kapelusz: 'Zakładam', ksiega: 'Wróć', guzik: PDR.kosci ? 'Do stołu' : 'Włóż runę' }[co]; $('wez').classList.toggle('ciemny', co === 'ksiega');
}
function wezOferte() {
  const { co, wyb, potem } = of_, m = S.mag; if (co === 'ksiega') { ksP.o = S.ogn; ksP.y = $('wybierz').scrollTop; } if (!DO_CZYTANIA.test(co)) { if (wyb === null) return; const b = m.max;
    if (co === 'kapelusz') { PDR.kap = wyb; dzw('karta'); bujnij(m, 9); } m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b)));
    const id = S.ogn ? kluczM(S.ogn.p) : 0; if (S.ogn?.p.oferta === co && !PDR.dary.includes(id)) PDR.dary.push(id); } $('oferta').hidden = true; if (co !== 'ksiega') { zapisz(); zycie(); } potem();
}
function przyOgniuPdr() {
  if (S.potem) return; const p = S.ogn.p, K = MIEJSCA[p.nr];
  const da = S.rzeczy.find(o => o.dar && o.p === p && !o.nie); if (da) { const n = da.dar === 'ratunek' ? 1 : 0; da.nie = 1; PDR.guz = max(PDR.guz, n + 1); nowe_g = 'p' + n; zapisz(); dzw('dar'); krag({ x: da.x, y: da.y }, 'blysk', 80, { d: .5 }); S.potem = { t: .5, f: () => otworzOferte('guzik', () => przyOgniuPdr(), n) }; return; } // kamień ataku albo ratunku leży przy ogniu
  const tab = () => { if (K.ob > PDR.ob) { PDR.ob = K.ob; nowe_g = 'm' + (K.ob - 1); } Stolik.otworz(); };
  if (K.oferta && !PDR.dary.includes(kluczM(p))) otworzOferte(K.oferta, tab); else tab();
}
function podepnijTablice() {
  for (const [b, co] of [['do_kapelusza', 'kapelusz'], ['do_ksiegi', 'ksiega']]) $(b).onclick = () => { sprzatnijLoty(); $('tablica').hidden = true; clearTimeout(rysTablice.c); $('duch').hidden = true; const p0 = przedTym, o = przyOgnisku; const wroc = () => { otworzTablice(o); przedTym = p0; }; otworzOferte(co, wroc); };
  $('w_droge').onclick = zamknijTablice; $('do_ulepszen').onclick = otworzKuznie; $('k_wroc').onclick = zamknijKuznie; $('k_kup').onclick = ulepszMiejsce;
  $('opisy').onclick = e => { const b = e.target.closest('[data-re]'), R = b && REAKCJE[b.dataset.re]; if (!R) return; miejsce = 'r' + [0, 1, 2].find(i => reR(i) === R); dzw('kulka'); rysTablice(); };
  // runę przeciąga się na miejsce albo dotyka najpierw jednego, potem drugiego, w dowolnej kolejności; przeciągnięta poza tabliczkę wraca do sakwy
  const t = $('tablica'), cien = $('trzymana'), cel = q => q && q.closest('.gniazdo:not(:disabled)')?.dataset.g;
  const dotknij = (g, r) => { swieza = null; if (kuznia) { if (g && !ulepsza) { miejsce = g; dzw('kulka'); } return rysTablice(); } if (g && g[0] === 'r' && co_w(g)) blysnijRozdzke(+g[1]);
    if (g) { if (wybrana) return wloz(wybrana, g); miejsce = miejsce === g ? null : g; } else if (r) { if (miejsce) return co_w(miejsce) === r ? (miejsce = null, wybrana = r, rysTablice()) : wloz(r, miejsce); wybrana = wybrana === r ? null : r; } dzw('kulka'); rysTablice(); };
  t.addEventListener('pointerdown', e => { const z = e.target.closest('button.wtorbie,.gniazdo'); if (!z) { if (!e.target.closest('button') && (wybrana || miejsce) && !ulepsza) { wybrana = miejsce = null; rysTablice(); } return; } if (z.disabled || trzyma) return; $('duch').hidden = true; const g = z.dataset.g, r = g ? co_w(g) : z.dataset.r; trzyma = { id: e.pointerId, r, g, x: e.clientX, y: e.clientY, leci: 0 }; try { t.setPointerCapture(e.pointerId); } catch (x) {} });
  t.addEventListener('pointermove', e => { if (!trzyma || e.pointerId !== trzyma.id || !trzyma.r || kuznia) return; if (!trzyma.leci && hypot(e.clientX - trzyma.x, e.clientY - trzyma.y) > 9) { trzyma.leci = 1; wybrana = trzyma.r; miejsce = null; swieza = null; rysTablice(); cien.src = adr(`g/ru_${trzyma.r}.webp`); cien.hidden = false; } if (trzyma.leci) { cien.style.left = e.clientX + 'px'; cien.style.top = e.clientY - 26 + 'px'; const n = cel(document.elementFromPoint(e.clientX, e.clientY - 26)) || null; if (n !== trzyma.nad) { gn(trzyma.nad)?.classList.remove('nad'); trzyma.nad = n; if (n) gn(n).classList.add('nad'); } } });
  t.addEventListener('pointerup', e => { if (!trzyma || e.pointerId !== trzyma.id) return; const { r, g, leci } = trzyma; trzyma = null; cien.hidden = true; if (!leci) return dotknij(g, r); wybrana = null; const c = cel(document.elementFromPoint(e.clientX, e.clientY - 26)) || cel(document.elementFromPoint(e.clientX, e.clientY)); if (c && c !== g) wloz(r, c, g || null, { x: e.clientX, y: e.clientY - 26, w: 70 }); else if (g && !c && r) zdejmij(g, { x: e.clientX, y: e.clientY - 26, w: 70 }); else rysTablice(); });
  t.addEventListener('click', e => { if (e.detail) return; const q = e.target.closest('button.wtorbie,.gniazdo'); if (q) dotknij(q.dataset.g, q.dataset.g ? co_w(q.dataset.g) : q.dataset.r); }); // klawiatura
  t.addEventListener('pointercancel', () => { trzyma = null; cien.hidden = true; wybrana = null; rysTablice(); });
}

/* między runą a różdżką płynie jej własny żywioł: strumień ognia z ośmiu malowanych klatek (nigdy jeden kołysany płomyk), błyskawica, liście, płatki lodu, krople */
const PLYN = { natura: 'natura', zimno: 'lod', woda: 'z_woda', trucizna: 'z_trucizna', swiatlo: 'z_swiatlo', smierc: 'z_smierc', kamien: 'z_kamien', wiatr: 'z_wiatr' }; let plynie = 0;
function plyn() {
  if (plynie) return; const c = $('plyn'), k = c.getContext('2d'); c.width = c.height = 640; const kl = () => {
    if (tryb !== 'tablica') { plynie = 0; return; } plynie = requestAnimationFrame(kl); k.clearRect(0, 0, 640, 640); const t = performance.now() / 1000;
    for (const [a, b] of [[0, 3], [1, 3], [0, 4], [2, 4], [1, 5], [2, 5]]) {
      const A = GNIAZDA[a], B = GNIAZDA[b], r = otwarte(A.g) && otwarte(B.g) && !leca[A.g] && !leca[B.g] && co_w(B.g); if (!r || !co_w(A.g)) continue;
      const x0 = B.x * 6.4, y0 = B.y * 6.4, dx = A.x * 6.4 - x0, dy = A.y * 6.4 - y0, kat = atan2(dy, dx), L = hypot(dx, dy), od = 48, dl = L - od - 74; k.save(); k.translate(x0, y0); k.rotate(kat); k.translate(od, 0);
      if (r === 'piorun') { const n = floor(t * 11 + a), i = laz('pi' + (n % 3 + 1)); if (i) { k.globalAlpha = .75 + .25 * sin(t * 31 + b); k.scale(1, n % 2 ? -1 : 1); k.drawImage(i, 0, -17, dl, 34); } }
      else if (r === 'ogien') { const i = laz('ogien_p'), n = (floor(t * 11) + a * 3) % 8, w = dl + 52; if (i) k.drawImage(i, n % 2 * 300, floor(n / 2) * 86, 300, 86, -26, -w * .214, w, w * .359); }
      else for (let q = 0; q < 3; q++) { const i = laz(PLYN[r]); if (!i) break; const f = (t * .55 + q / 3 + a * .17) % 1, h = 30, s = h / max(i.width, i.height); k.save(); k.globalAlpha = min(1, f * 5) * min(1, (1 - f) * 5); k.translate(f * dl, 5 * sin(t * 5 + q * 2)); if (r === 'natura' || r === 'wiatr' || r === 'kamien') k.rotate(t * 2.4 + q); else if (r === 'smierc' || r === 'woda' || r === 'swiatlo' || r === 'trucizna') k.rotate(-kat); k.drawImage(i, -i.width * s / 2, -i.height * s / 2, i.width * s, i.height * s); k.restore(); }
      k.restore();
    }
  }; plynie = requestAnimationFrame(kl);
}
function blysnijRozdzke(i) { // ta sama różdżka błyska na figurce pośrodku, żeby było wiadomo, która to ręka
  const c = $('mag_t').getBoundingClientRect(), [bx, by, , sk] = FIG.mag, k = PDR.r[i], d = document.createElement('div'); d.className = 'rozblysk'; d.style.cssText = `left:${c.left + (bx + CZUB[i][0] / sk - MT[0]) / MT[2] * c.width}px;top:${c.top + (by - CZUB[i][1] / sk - MT[1]) / MT[2] * c.height}px;--kol:${k ? W[k].kol : '#ffd36a'};--r:${c.width * .42}px`; d.innerHTML = '<img src="' + adr('g/blysk.webp') + '" alt="" decoding="sync"><i></i>'; document.body.append(d); setTimeout(() => d.remove(), 600);
}
function postawKukle() { // przy ogniu staje kukła: na niej od razu widać, co dało wzmocnienie
  const p = S.ogn && S.ogn.p, m = S.mag; if (!p || S.wrogowie.some(w => w.kukla)) return; let naj = null, ile = 1e9; for (let q = 0; q < 240; q++) { const k = random() * 2 * PI, r = los(105, 215), x = p.sr.x + cos(k) * r, y = p.sr.y + sin(k) * r * .72; if (![[0, 0], [30, 0], [-30, 0], [0, 22]].every(([a, b]) => wolno(x + a, y + b, 24)) || !wPolanie(p, { x, y }) || hypot(x - m.x, y - m.y) < 105 || y > m.y + 40 || y < p.sr.y - 100 || [p.we, p.wy].some(o => hypot(o.x - x, o.y - y) < 95) || S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 105)) continue; const c = abs(hypot(x - m.x, y - m.y) - 170); if (c < ile) { ile = c; naj = [x, y]; } } // możliwie blisko maga, ale nie pod nogami
  if (!naj) return; const [x, y] = naj; wrog('kukla', x, y, .5); const w = S.wrogowie[S.wrogowie.length - 1]; w.kukla = 1; w.x0 = x; w.y0 = y; S.glazy.push({ x, y, r: 16 });
}
