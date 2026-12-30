'use strict';
/* Wyzwanie dnia ma jedną trudną zasadę i nic poza nią (autor, 2026-12-31): żadnych klątw, żadnych dodatków. Żadna zasada nie powtarza rodzaju klątwy z KLATWY (egzamin.js).
   Numer zasady (id) leży w PDR.egz.zas i jest tylko w wyzwaniu dnia, więc w Egzaminie i w Przygodzie nic z tego pliku nie działa.
   Zasada działa od pierwszego do ostatniego wroga areny. Gdy czas stoi (combo, disco), jej zegary też stoją. Gdy nikt już nie został, nic z niej nie rani.
   Wołają stąd: krok gry (ster, krok), pokonany wróg (zabity), rysowanie (pod, nad) i dotknięcie planszy (cel). Ładuje się przed egzamin.js i gra.js. */
const ZASADY = [ // id, nazwa, zdanie, obrazek z g/, efekty liczone przez silnik (te same nazwy co w egz())
  ['ciemno', ['Ciemność', 'Darkness'], ['Dalej od maga jest ciemno', 'It is dark away from the mage'], 't_ksiezyc'],
  ['slisko', ['Ślizgawka', 'Slippery floor'], ['Mag się ślizga i nie staje od razu', 'The mage slides and does not stop at once'], 't_lyzwy'],
  ['panc', ['Pancerze', 'Armour'], ['Słabe czary prawie nie ranią zwykłych wrogów', 'Weak spells barely hurt normal enemies'], 't_tarcza', { panc: 1 }],
  ['wstaje', ['Nieumarli', 'Undead'], ['Pokonani wrogowie raz wstają, ale bossowie nie', 'Defeated enemies get up once, but bosses do not'], 'nagrobek', { wstaje: 1 }],
  ['wiatr', ['Wichura', 'Gale'], ['Wiatr spycha maga i co chwilę zmienia stronę', 'Wind pushes the mage and keeps changing direction'], 't_wachlarz'],
  ['odwrot', ['Na odwrót', 'Backwards'], ['Mag idzie w odwrotną stronę, niż mu każesz', 'The mage walks the opposite way to where you steer'], 't_lustro'],
  ['parzy', ['Gorąca podłoga', 'Hot floor'], ['Gdy mag stoi 2 sekundy, parzy go podłoga', 'Stand still for 2 seconds and the floor burns the mage'], 't_ogniste'],
  ['wybuch', ['Wybuchy', 'Explosions'], ['Pokonany wróg po chwili wybucha', 'A defeated enemy soon explodes'], 't_bomba'],
  ['glazy', ['Spadające głazy', 'Falling rocks'], ['Obok maga spadają głazy', 'Rocks fall near the mage'], 'z_kamien']
].map(([id, n, t, ob, ef = {}]) => ({ id, n, t, ob, ef }));
const ZASADA = Object.fromEntries(ZASADY.map(z => [z.id, z]));

const Dzienne = (() => {
  const WIDAC = 165, MROK = 255; // ciemno: dotąd widać wszystko, a stąd już prawie nic
  const POSLIZG = .4; // slisko: po tylu sekundach zostaje trzecia część prędkości
  const WIEJE = 5, CISZA = 1.1, PCHA = 62; // wiatr: co ile sekund zmienia stronę, ile trwa zapowiedź i jak szybko spycha (najwolniejszy mag idzie dwa razy szybciej)
  const STOI = 2, DYMI = .7, KREDA = 1.2; // parzy: po ilu sekundach, od kiedy dymią stopy i od kiedy widać czerwone pole
  const LONT = .85, R_WYB = 50; // wybuch: ile trwa czerwone pole i jego promień
  const GLAZ_CO = 1.9, GLAZ_D = 1.05, R_GLAZ = 36; // glazy: co ile sekund, ile leci (tyle widać czerwone pole) i promień pola
  const SLOWA = { dz_parzy: 'Podłoga była gorąca. Stopy też.', dz_wybuch: 'Wróg wybuchł ze złości. Obok stał mag.', dz_glaz: 'Głaz spadł z góry. Akurat tutaj.' }; // do DOBIL (gra.js), które powstaje dopiero po tym pliku
  Object.assign(ANG, { [SLOWA.dz_parzy]: 'The floor was hot. So were the feet.', [SLOWA.dz_wybuch]: 'The enemy exploded with anger. The mage stood close.', [SLOWA.dz_glaz]: 'A rock fell from above. Right here.', 'Zasada': 'Rule', 'Zasada dnia': 'Rule of the day', 'Zmiana wiatru!': 'The wind turns!' });
  for (const z of ZASADY) { ANG[z.n[0]] = z.n[1]; ANG[z.t[0]] = z.t[1]; }

  const zasada = (s = PDR) => s && s.egz && s.egz.w !== null && ZASADA[s.egz.zas] || null, ma = n => { const z = zasada(); return !!z && z.id === n && !!S && !S.pokaz; };
  const zostali = p => p.fala < p.fale.length || S.wrogowie.some(w => !w.pada && !w.kukla), walczy = () => { const p = S.mapa[S.nr]; return !!p && p.stan === 'walka' && !p.ognisko && p.fale.length > 0 && !S.koniec && !S.mag.pada && zostali(p); };
  const stan = () => S.dz ||= Object.assign(DOBIL, SLOWA) && { f: 0, vx: 0, vy: 0, st: 0, bum: [], lis: [], slad: [], g: 1.6 }, czasStoi = () => S.stopDo > S.t || !!S.stoj || Moce.poDisco();
  const kto = (k, x, y) => ({ k, x, y, pada: 1 }), usta = m => 178 * (m.tempo || 1) * (S.lepi || 1) * (1 + rz('krok') / 100) * (kap().krok || 1); // usta: z jaką prędkością mag idzie teraz przy całym wychyleniu

  /* ---------- sterowanie ---------- */
  function ster(x, y, dt) { // x, y z drążka albo z klawiszy; oddaje to, dokąd mag naprawdę idzie
    if (!zasada() || S.pokaz) return [x, y]; const q = stan();
    if (ma('odwrot') && !S.idz) { const o = 1 - 2 * q.f; return [x * o, y * o]; } // na początku i na końcu walki kierunek odwraca się przez chwilę, a nie nagle
    if (ma('slisko')) { if (S.stoj || !q.f) { q.vx = x; q.vy = y; return [x, y]; } const l = max(1, hypot(x, y)), a = 1 - exp(-dt / (POSLIZG * q.f)); q.vx += (x / l - q.vx) * a; q.vy += (y / l - q.vy) * a; q.sam = hypot(x, y) < .12; return [q.vx, q.vy]; }
    return [x, y];
  }
  function cel(x, y) { // „dotknij, by iść”: mag idzie w miejsce po drugiej stronie
    return S && ma('odwrot') && walczy() ? [2 * S.mag.x - x, 2 * S.mag.y - y] : [x, y];
  }

  /* ---------- krok; woła go Egz.krok, już po ruchu maga ---------- */
  function krok(dt, p) {
    const z = zasada(); if (!z || S.pokaz) return; const q = stan(), m = S.mag, w = walczy(), stoi_ = czasStoi(), dx = m.x - (q.x ?? m.x), dy = m.y - (q.y ?? m.y); q.x = m.x; q.y = m.y;
    q.f = w ? min(1, q.f + dt / .7) : max(0, q.f - dt / .5); // wejście i zejście całej zasady
    if (w && !q.rzekl) { q.rzekl = 1; napis(S.szop, z.n[0], 2.2); }
    if (z.id === 'slisko') krokSlisko(q, m, dx, dy, dt); if (z.id === 'wiatr') krokWiatru(q, m, w, stoi_ ? 0 : dt, dt); if (z.id === 'parzy') krokParzy(q, m, w && !stoi_, dx, dy, dt);
    if (z.id === 'wybuch') krokWybuchow(q, stoi_ ? 0 : dt); if (z.id === 'glazy') krokGlazow(q, m, w, stoi_ ? 0 : dt, dt);
  }
  function krokSlisko(q, m, dx, dy, dt) {
    const v = usta(m), l = hypot(q.vx, q.vy); if (dt > 0 && l > .12 && !m.pada) { const x = dx / (v * dt), y = dy / (v * .85 * dt); if (hypot(x, y) < l * .6) { q.vx = x; q.vy = y; } } // ściana zabiera rozpęd
    if (q.f && q.sam && l > .12) { m.z = 0; m.a = -7 * q.vx; } // sam poślizg: figurka sunie po podłodze przechylona do tyłu, nie podskakuje
    if (q.f && l > .35 && S.t - (q.sl || 0) > .045) { q.sl = S.t; q.slad.push({ x: m.x, y: m.y + 3, kat: atan2(q.vy * .85, q.vx), l, t: 0 }); } for (const s of q.slad) s.t += dt; q.slad = q.slad.filter(s => s.t < 1.3);
  }
  function krokWiatru(q, m, w, dt, dtL) {
    if (w && q.kat === undefined) { q.kat = random() < .5 ? 0 : PI; q.wt = 0; dzw('wiatr'); }
    if (w && dt) { q.wt += dt; if (q.wt >= WIEJE) { q.wt = 0; q.kat += PI + los(-1, 1); dzw('wiatr'); napis(S.szop, 'Zmiana wiatru!', 1.1); } }
    const t = q.wt || 0; q.sila = w ? min(1, max(0, (t - CISZA) / .5), (WIEJE - t) / .4) : max(0, (q.sila || 0) - dtL * 3); // najpierw lecą liście w nową stronę, a dopiero potem wiatr pcha
    if (w && dt && q.sila > 0 && !m.nkSkok && m.t >= .34) { const v = PCHA * q.sila * dt, x = cos(q.kat) * v, y = sin(q.kat) * v * .85; if (wolno(m.x + x, m.y + y)) { m.x += x; m.y += y; } else if (wolno(m.x + x, m.y)) m.x += x; else if (wolno(m.x, m.y + y)) m.y += y; q.x = m.x; q.y = m.y; } // ta sama miara co przy zwykłym kroku, więc nigdy przez ścianę ani w dziurę
    if (q.kat === undefined) return; const L = wid.w / 2 + 50, H = wid.h / 2 + 50; while (q.lis.length < 34) q.lis.push({ x: kam.x + los(-L, L), y: kam.y + los(-H, H), v: los(.75, 1.25), o: los(0, 6), n: q.lis.length % 4, pyl: q.lis.length > 15, f: 0 });
    const c = cos(q.kat), s = sin(q.kat), sz = 90 + 210 * max(q.sila, min(1, t / CISZA) * .5); for (const l of q.lis) { l.x += c * sz * l.v * dtL; l.y += (s * sz * l.v + 16 * sin(S.t * 3 + l.o)) * dtL; l.o += dtL * 3 * l.v; l.f = min(1, l.f + dtL * 2); const X = l.x - kam.x, Y = l.y - kam.y; if (abs(X) > L + 5) { l.x = kam.x - sign(X) * L; l.f = 0; } if (abs(Y) > H + 5) { l.y = kam.y - sign(Y) * H; l.f = 0; } }
  }
  function krokParzy(q, m, w, dx, dy, dt) {
    if (!dt) return; const stoi = hypot(dx, dy) < 30 * dt; if (!w || m.pada) { q.st = max(0, q.st - dt * 5); return; } if (!stoi) { q.st = max(0, q.st - dt * 8); if (q.st < KREDA) q.kr = 0; return; } q.st += dt; // kto się ruszy, temu stopy stygną w ćwierć sekundy
    if (q.st > KREDA && !q.kr) { q.kr = 1; dzw('ogien', .5); S.kregi.push({ typ: 'uwaga', x: m.x, y: m.y, r: 36, t: 0, d: STOI - KREDA, za: () => q.kr && walczy() ? max(0, q.st - KREDA) : 99 }); }
    if (q.st >= STOI) { q.st = 0; q.kr = 0; S.kregi.push({ x: m.x, y: m.y, r: 34, t: 0, typ: 'ogien' }); dzw('ogien'); S.bije = kto('dz_parzy', m.x, m.y); boli(random() < .5 ? 1 : -1, 0); }
  }
  function zabity(w) { // z Egz.zabity: wróg właśnie padł
    if (!ma('wybuch') || w.kukla) return; const b = { x: w.x, y: w.y, t: 0 }; stan().bum.push(b); S.kregi.push({ typ: 'uwaga', x: b.x, y: b.y, r: R_WYB, t: 0, d: LONT, za: () => walczy() ? b.t : 99 }); // ostatni wróg też wybucha, ale już tylko na pokaz
  }
  function krokWybuchow(q, dt) {
    for (const b of q.bum) { b.t += dt; if (b.t < LONT) continue; b.nie = 1; S.kregi.push({ x: b.x, y: b.y, r: R_WYB + 14, t: 0, typ: 'ogien' }, { x: b.x, y: b.y, r: R_WYB * .8, t: 0, typ: 'slad', d: 1.2 }); dzw('wybuch'); trzes = max(trzes, 3); if (walczy()) trafPole({ x: b.x, y: b.y, r: R_WYB + 14 }, kto('dz_wybuch', b.x, b.y)); }
    q.bum = q.bum.filter(b => !b.nie);
  }
  function krokGlazow(q, m, w, dt, dtL) {
    if (w && dt && m.t >= .34 && S.wrogowie.some(zywy) && (q.g -= dt) <= 0) { q.g = GLAZ_CO; const na = random() < .35; for (let i = 0; i < 20; i++) { const a = random() * 2 * PI, d = na ? los(0, 14) : los(48, 105), x = m.x + cos(a) * d, y = m.y + sin(a) * d * .7; if (!stoi(x, y)) continue; const b = S.bije; S.bije = kto('dz_glaz', x, y); rzuc(null, x, y, R_GLAZ, GLAZ_D); S.bije = b; const r = S.rzuty[S.rzuty.length - 1], k = S.kregi[S.kregi.length - 1]; r.dz = 1; k.za = () => walczy() ? r.t : 99; break; } }
    if (!w) for (const r of S.rzuty) if (r.dz && r.t + dtL * 1.5 >= r.d) { r.nie = 1; dzw('stuk', .7); kurz(r.x, r.y, 1.6); for (let i = 0; i < 8; i++) S.okruchy.push({ x: r.x, y: r.y, z: 8, vx: los(-90, 90), vy: los(-30, 40), vz: los(40, 150), o: 0, vo: los(-9, 9), r: los(3, 6), kol: '#8d8a92', t: 0 }); } S.rzuty = S.rzuty.filter(r => !(r.dz && r.nie)); // po walce głaz, który jeszcze leci, spada, ale nie rani
  }

  /* ---------- rysunek ---------- */
  function pod(lista) { // na podłodze, pod figurkami
    if (!zasada() || !S.dz) return; const q = S.dz, m = S.mag;
    if (q.slad.length) { g.save(); g.lineCap = 'round'; g.strokeStyle = '#d6f1ff'; for (const s of q.slad) { const a = cos(s.kat), b = sin(s.kat); g.globalAlpha = .8 * (1 - s.t / 1.3) * min(1, s.l * 1.3); g.lineWidth = 3.4; for (const o of [-9, 9]) { g.beginPath(); g.moveTo(s.x - b * o - a * 6, s.y + a * o * .6 - b * 6); g.lineTo(s.x - b * o + a * 6, s.y + a * o * .6 + b * 6); g.stroke(); } } g.restore(); g.globalAlpha = 1; }
    if (ma('parzy') && q.st > .25 && !m.pada) { const f = min(1, q.st / STOI), d = max(0, min(1, (q.st - DYMI) / .5)); blaskP(m.x, m.y + 2, 34 + 34 * f, '#ff6a1a', min(1, 1.3 * f)); g.globalAlpha = 1; const i = jasnyDym(); if (i && d) for (let n = 0; n < 6; n++) { const e = (S.t * .9 + n / 6) % 1, W_ = (26 + 34 * e) * (.7 + .5 * f), x = m.x + (n - 2.5) * 15 + 5 * sin(S.t * 3 + n * 2), y = m.y + 4 - 58 * e; lista.push([m.y + (n % 2 ? 3 : -3), () => { g.globalAlpha = d * sin(e * PI); g.drawImage(i, x - W_ / 2, y - W_ * .3, W_, W_ * i.height / i.width); g.globalAlpha = 1; }]); } }
  }
  let dym = null; function jasnyDym() { const i = laz('e_dym'); if (dym || !i) return dym; dym = document.createElement('canvas'); dym.width = i.width; dym.height = i.height; const k = dym.getContext('2d'); k.drawImage(i, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = '#efe3d2b0'; k.fillRect(0, 0, dym.width, dym.height); return dym; } // ten sam dym, ale jasny: na ciemnej podłodze szarego nie widać
  let plama = null, noc = null; // miękka dziura w ciemności i sama ciemność (jedno małe płótno na cały czas gry)
  function dziura() { if (plama) return plama; plama = document.createElement('canvas'); plama.width = plama.height = 128; const k = plama.getContext('2d'), c = k.createRadialGradient(64, 64, 0, 64, 64, 64); c.addColorStop(0, '#000'); c.addColorStop(WIDAC / MROK, '#000'); c.addColorStop(1, '#0000'); k.fillStyle = c; k.fillRect(0, 0, 128, 128); return plama; }
  function nad(w, h, tx, ty) { // nad planszą, pod napisami
    if (!zasada() || !S.dz || !(S.dz.f > 0)) return; const q = S.dz; if (ma('ciemno')) ciemnosc(w, h, tx, ty, q.f); if (ma('wiatr')) liscie(tx, ty, q);
  }
  function ciemnosc(w, h, tx, ty, f) {
    const Z = 4, W_ = Math.ceil(w / Z), H = Math.ceil(h / Z); noc ||= document.createElement('canvas'); if (noc.width !== W_ || noc.height !== H) { noc.width = W_; noc.height = H; } const k = noc.getContext('2d'), p = dziura(), e = f * f * (3 - 2 * f);
    k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'copy'; k.fillStyle = `rgba(4,3,14,${.95 * e})`; k.fillRect(0, 0, W_, H); k.globalCompositeOperation = 'destination-out'; k.setTransform(1 / Z, 0, 0, 1 / Z, tx / Z, ty / Z);
    const swiec = (x, y, r, sp = 1) => k.drawImage(p, x - r, y - r * sp, 2 * r, 2 * r * sp), m = S.mag; swiec(m.x, m.y - 26, MROK + 260 * (1 - e) + 4 * sin(S.t * 5), .9);
    for (const o of S.kregi) if (o.typ === 'uwaga' && o.t >= 0) swiec(o.x, o.y, (o.r + 14) * 1.7, .66); else if (o.typ === 'pas' && o.t >= 0) for (let d = 0; d <= o.dl; d += max(12, o.szer)) swiec(o.x + cos(o.kat) * d, o.y + sin(o.kat) * d, o.szer * 2 + 12, .8); // czerwone pola i pociski widać zawsze
    for (const o of S.kulki) swiec(o.x, o.y - o.z - 5, 46); g.save(); g.imageSmoothingEnabled = true; g.drawImage(noc, 0, 0, W_ * Z, H * Z); g.restore();
  }
  function liscie(tx, ty, q) {
    const i = laz('e_liscie'), sw = i ? i.width / 4 : 0, si = q.f * (.45 + .55 * max(q.sila || 0, .4)); g.save(); g.translate(tx, ty); g.lineCap = 'round';
    for (const l of q.lis) { const a = si * l.f; if (l.pyl) { const d = 16 + 34 * (q.sila || 0) * l.v; g.globalAlpha = a * .4; g.strokeStyle = '#e6e2d2'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(l.x - cos(q.kat) * d, l.y - sin(q.kat) * d); g.stroke(); } else if (i) { g.save(); g.globalAlpha = a; g.translate(l.x, l.y); g.rotate(l.o); g.scale(1, .55 + .45 * sin(l.o * 1.7)); g.drawImage(i, l.n * sw, 0, sw, i.height, -13, -9, 26, 26 * i.height / sw); g.restore(); } }
    g.restore(); g.globalAlpha = 1;
  }

  return { zasada, ster, cel, krok, zabity, pod, nad, walczy, _: { stan, LONT, STOI, GLAZ_D, KREDA, WIEJE } };
})();
