'use strict';
/* Ekran opcji (jedna ikona w rogu zamiast pauzy) i cztery sposoby sterowania, te same co w głównej grze. Ładuje się po gra.js. */
const STERY = { palec: 'Joystick pod palcem', stala: 'Stały joystick', strzalki: 'Strzałki', idz: 'Dotknij, by iść' };
let sterTyp = STERY[store.get('fig_ster')] ? store.get('fig_ster') : 'palec', przedOpcjami = null;

/* ---------- opcje ---------- */
let pewny = 0; // kasowanie postępu czeka na drugie dotknięcie
function rysOpcje() {
  document.querySelectorAll('#o_ster button').forEach(b => b.setAttribute('aria-checked', b.dataset.s === sterTyp)); document.querySelectorAll('#o_jezyk button').forEach(b => b.setAttribute('aria-checked', b.dataset.j === jezyk));
  $('o_opis').textContent = STERY[sterTyp]; const v = gra_dzw ? Math.round(glosnosc * 100) : 0, s = $('o_glos'); s.value = v; s.style.setProperty('--v', v + '%'); $('o_cisza').firstElementChild.src = `g/${v ? 'ik_glos' : 'ik_cisza'}.webp?v=144`; $('o_cisza').setAttribute('aria-pressed', !v);
  $('o_menu').textContent = $('start').hidden ? 'Do menu' : 'Do głównej gry'; const r = $('o_reset'); r.hidden = !store.get('fig_podroz') && !PDR; r.className = pewny ? 'pewny' : ''; r.textContent = pewny ? 'Na pewno? Dotknij jeszcze raz' : 'Skasuj postęp Podróży'; $('o_testy').hidden = !!pewny; $('o_testy').textContent = pokazTesty() ? 'Testy: tak' : 'Testy: nie';
}
function otworzOpcje() {
  if (!$('opcje').hidden || S && S.koniec && tryb === 'gra') return; przedOpcjami = tryb; if (tryb === 'gra') { tryb = 'pauza'; puscSter(); if (!PDR) $('ratunek').hidden = true; }
  pewny = 0; rysOpcje(); $('opcje').hidden = false; dzw('karta'); $('o_x').focus({ preventScroll: true });
}
function zamknijOpcje() { if ($('opcje').hidden) return; $('opcje').hidden = true; if (tryb === 'pauza') { tryb = 'gra'; $('ratunek').hidden = !!PDR; } dzw('stuk', .5); rysGalke(); }
$('opcje_ik').onclick = otworzOpcje; $('o_x').onclick = zamknijOpcje; $('opcje').onclick = e => { if (e.target === $('opcje')) zamknijOpcje(); };
$('o_menu').onclick = () => { if (!$('start').hidden) { location.href = '../'; return; } $('opcje').hidden = true; if (!$('wybor').hidden) pokazStart(); else { wybor(); pokazStart(); } rysGalke(); };
$('o_reset').onclick = () => { // do testów: Podróż zaczyna się od zera, ustawienia zostają
  if (!pewny) { pewny = 1; dzw('stuk', .6); return rysOpcje(); } pewny = 0; store.usun('fig_podroz'); store.usun('fig_test'); store.usun('fig_kosci'); store.usun('fig_ksiega'); if (PDR) { PDR = null; wybor(); } $('opcje').hidden = true; dzw('rozpad'); pokazStart(); rysGalke();
};
$('o_testy').onclick = () => { store.set('fig_miejsca', pokazTesty() ? '0' : '1'); $('miejsca').hidden = !pokazTesty(); dzw('kulka'); rysOpcje(); }; // obrazki w menu, które przenoszą w dowolne miejsce Podróży
function ustawGlos(v, wl) { glosnosc = min(1, max(0, v)); gra_dzw = wl; store.set('fig_glos', String(glosnosc)); store.set('fig_dzwiek', wl ? '1' : '0'); budzik(); if (GL) GL.gain.value = glosnosc ** 1.6; rysOpcje(); }
$('o_glos').oninput = e => { const v = e.target.value / 100; ustawGlos(v || glosnosc, v > 0); }; $('o_glos').onchange = () => dzw('dar');
$('o_cisza').onclick = () => { ustawGlos(glosnosc || .8, !gra_dzw); dzw('dar'); };
$('o_ster').onclick = e => { const b = e.target.closest('button'); if (!b) return; sterTyp = b.dataset.s; store.set('fig_ster', sterTyp); puscSter(); dzw('kulka'); rysOpcje(); };
$('o_jezyk').onclick = e => { const b = e.target.closest('button'); if (!b) return; store.set('fig_jezyk', b.dataset.j); ustawJezyk(b.dataset.j); dzw('kulka'); rysOpcje(); };

/* ---------- sterowanie: ster.x i ster.y od -1 do 1 ---------- */
let bylaGalka = '';
function puscSter() { palec = null; ster.x = ster.y = 0; if (S) S.idz = null; for (const k in klaw) klaw[k] = 0; rysGalke(); }
function galkaXY() { const e = $(sterTyp === 'strzalki' ? 'strzalki' : 'galka').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2, r: e.width / 2 }; }
function rysGalke() { // gałka i strzałki to zwykłe obrazki nad planszą
  const g_ = tryb === 'gra' && S && !S.koniec && !S.pokaz && !S.stoj && $('start').hidden, gal = $('galka'), st = $('strzalki'), jest = g_ && (sterTyp === 'stala' || sterTyp === 'palec' && palec), str = g_ && sterTyp === 'strzalki';
  const op = [jest, str, sterTyp, ster.x.toFixed(2), ster.y.toFixed(2), palec && palec.x0, palec && palec.y0].join(); if (op === bylaGalka) return; bylaGalka = op;
  gal.hidden = !jest; st.hidden = !str; if (jest) { gal.className = sterTyp; gal.style.left = sterTyp === 'palec' ? palec.x0 + 'px' : ''; gal.style.top = sterTyp === 'palec' ? palec.y0 + 'px' : ''; const r = gal.offsetWidth * .3; gal.lastElementChild.style.transform = `translate(-50%,-50%) translate(${ster.x * r}px,${ster.y * r}px)`; }
  if (str) [...st.children].forEach((k, i) => k.classList.toggle('wcisk', [ster.y < -.3, ster.x > .3, ster.y > .3, ster.x < -.3][i]));
}
function ruchPalca(x, y) {
  if (sterTyp === 'idz') { naMape(x, y); return; }
  if (sterTyp === 'strzalki') { const c = galkaXY(), a = x - c.x, b = y - c.y, l = hypot(a, b); if (l < c.r * .16) { ster.x = ster.y = 0; return; } const k = round(atan2(b, a) / (PI / 4)) * PI / 4; ster.x = cos(k); ster.y = sin(k); return; }
  const R = sterTyp === 'stala' ? galkaXY().r * .62 : 46 * wid.s; let a = (x - palec.x0) / R, b = (y - palec.y0) / R; const l = hypot(a, b); if (l > 1) { if (sterTyp === 'palec') { palec.x0 += (a - a / l) * R; palec.y0 += (b - b / l) * R; } a /= l; b /= l; } ster.x = a; ster.y = b;
}
cv.addEventListener('pointerdown', e => {
  if (tryb !== 'gra' || palec) return; if (S.wst && S.wst.op) { S.wst.op.dalej = 1; return; } if (S.stoj) { if (sterTyp !== 'palec') return; }
  if (sterTyp === 'stala' || sterTyp === 'strzalki') { const c = galkaXY(); if (hypot(e.clientX - c.x, e.clientY - c.y) > c.r * 1.45) return; palec = { id: e.pointerId, x0: c.x, y0: c.y }; } else palec = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
  try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (sterTyp !== 'palec') ruchPalca(e.clientX, e.clientY); rysGalke();
});
cv.addEventListener('pointermove', e => { if (!palec || e.pointerId !== palec.id) return; ruchPalca(e.clientX, e.clientY); rysGalke(); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (palec && e.pointerId === palec.id) { palec = null; ster.x = ster.y = 0; rysGalke(); } });

/* ---------- "dotknij, by iść": mag sam szuka drogi do dotkniętego miejsca ---------- */
function naMape(px, py) {
  const { w, h, s } = wid; let x = px / s - w / 2 + kam.x, y = py / s - h / 2 - 26 + kam.y; const t = performance.now(), i = S.idz; if (i && t - i.kiedy < 110 && palec) return; if (S.stoj) return;
  if (!wolno(x, y, 22)) { let c = null; for (let r = 14; r < 210 && !c; r += 14) for (let q = 0; q < 16; q++) { const X = x + cos(q * PI / 8) * r, Y = y + sin(q * PI / 8) * r; if (wolno(X, Y, 22)) { c = [X, Y]; break; } } if (!c) return; [x, y] = c; }
  S.idz = { x, y, tr: sciezka(S.mag, { x, y }), t: 0, kiedy: t, stoi: 0 };
}
function prosto(a, b) { const d = hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 14); for (let i = 1; i <= n; i++) if (!wolno(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, 21)) return false; return true; }
function sciezka(a, b) {
  if (prosto(a, b)) return [b]; const K = 26, sz = 46, id = (i, j) => (i + sz) * (2 * sz + 1) + j + sz, P = new Map([[id(0, 0), null]]), bi = round((b.x - a.x) / K), bj = round((b.y - a.y) / K); let fr = [[0, 0]], naj = [0, 0], nd = 1e9;
  while (fr.length) { const n = []; for (const [i, j] of fr) { const d = hypot(i - bi, j - bj); if (d < nd) { nd = d; naj = [i, j]; } if (d < 1.1) { n.length = 0; break; } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = i + u, Y = j + v, k = id(X, Y); if (abs(X) > sz || abs(Y) > sz || P.has(k) || !wolno(a.x + X * K, a.y + Y * K, 21)) continue; P.set(k, [i, j]); n.push([X, Y]); } } if (nd < 1.1) break; fr = n; }
  const l = []; for (let q = naj; q; q = P.get(id(...q))) l.unshift({ x: a.x + q[0] * K, y: a.y + q[1] * K }); if (nd < 2) l.push(b); const w = []; let o = a; for (let i = 0; i < l.length; ) { let j = l.length - 1; while (j > i && !prosto(o, l[j])) j--; w.push(o = l[j]); i = j + 1; } return w;
}
function krokIdz(dt) {
  const i = S.idz, m = S.mag; if (sterTyp !== 'idz' || !i) return; i.t += dt; if (S.stoj || m.pada || !i.tr.length) { S.idz = null; ster.x = ster.y = 0; return; }
  let c = i.tr[0], x = c.x - m.x, y = (c.y - m.y) / .85, l = hypot(x, y); if (l < (i.tr.length > 1 ? 16 : 7)) { i.tr.shift(); if (!i.tr.length) { S.idz = null; ster.x = ster.y = 0; return; } c = i.tr[0]; x = c.x - m.x; y = (c.y - m.y) / .85; l = hypot(x, y) || 1; }
  i.stoi = hypot(m.x - (i.mx ?? 1e9), m.y - (i.my ?? 0)) < 20 * dt ? i.stoi + dt : 0; i.mx = m.x; i.my = m.y; if (i.stoi > .5) { S.idz = null; ster.x = ster.y = 0; return; } ster.x = x / l; ster.y = y / l;
}
function rysCelIdz(lista) { // złoty krąg tam, dokąd idzie mag
  const i = S.idz; if (!i || sterTyp !== 'idz') return; lista.push([-1e9, () => { const f = i.t * 1.6 % 1; g.save(); g.translate(i.x, i.y); g.scale(1, .6); g.lineWidth = 4; g.strokeStyle = '#ffd36a'; g.globalAlpha = .9; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.stroke(); g.globalAlpha = 1 - f; g.beginPath(); g.arc(0, 0, 15 + 18 * f, 0, 7); g.stroke(); g.restore(); }]);
}
