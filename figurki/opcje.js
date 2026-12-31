'use strict';
/* Ekran opcji (jedna ikona w rogu zamiast pauzy) i cztery sposoby sterowania, te same co w głównej grze. Ładuje się po gra.js. */
const STERY = { palec: 'Joystick pod palcem', stala: 'Stały joystick', strzalki: 'Strzałki', idz: 'Dotknij, by iść' };
let sterTyp = STERY[store.get('fig_ster')] ? store.get('fig_ster') : 'palec', przedOpcjami = null;

/* ---------- opcje ---------- */
let pewny = 0; // kasowanie postępu czeka na drugie dotknięcie
function rysOpcje() {
  document.querySelectorAll('#o_ster button').forEach(b => b.setAttribute('aria-checked', b.dataset.s === sterTyp)); document.querySelectorAll('#o_jezyk button').forEach(b => b.setAttribute('aria-checked', b.dataset.j === jezyk));
  $('o_opis').textContent = STERY[sterTyp]; const v = gra_dzw ? Math.round(glosnosc * 100) : 0, s = $('o_glos'); s.value = v; s.style.setProperty('--v', v + '%'); $('o_cisza').firstElementChild.src = adr(`g/${v ? 'ik_glos' : 'ik_cisza'}.webp`); $('o_cisza').setAttribute('aria-pressed', !v);
  $('o_menu').textContent = $('start').hidden ? 'Do menu' : 'Do głównej gry'; const r = $('o_reset'); r.hidden = !store.get('fig_podroz') && !PDR || !!(PDR && PDR.nk); r.className = pewny ? 'pewny' : ''; r.textContent = pewny ? 'Na pewno? Dotknij jeszcze raz' : 'Skasuj postęp Przygody'; $('o_testy').hidden = !!pewny; $('o_testy').textContent = pokazTesty() ? 'Testy: tak' : 'Testy: nie';
  $('o_menu').hidden = !$('start').hidden && !pokazTesty(); /* z menu ten guzik prowadzi do starej gry, więc gracz go nie widzi */ $('o_pryw').hidden = $('start').hidden; $('o_prz').hidden = $('start').hidden || !!window.DEMO; /* tylko w menu, żeby nikt nie wyszedł tym z walki */ if (!Q.has('test') && store.get('fig_miejsca') === null) $('o_testy').hidden = true;
}
function otworzOpcje() {
  if (!$('opcje').hidden || S && S.koniec && tryb === 'gra') return; przedOpcjami = tryb; if (tryb === 'gra') { tryb = 'pauza'; puscSter(); if (!PDR) $('ratunek').hidden = true; }
  pewny = 0; rysOpcje(); $('opcje').hidden = false; dzw('karta'); $('o_x').focus({ preventScroll: true });
}
function zamknijOpcje() { if ($('opcje').hidden) return; $('opcje').hidden = true; if (tryb === 'pauza' && $('pauza').hidden) { tryb = 'gra'; $('ratunek').hidden = !!PDR; } dzw('stuk', .5); rysGalke(); }
$('opcje_ik').onclick = () => rogEkranu(); $('o_x').onclick = zamknijOpcje; $('opcje').onclick = e => { if (e.target === $('opcje')) zamknijOpcje(); };
$('o_menu').onclick = () => { if (!$('start').hidden) { location.href = '../'; return; } const wyjdz = () => { $('opcje').hidden = $('pauza').hidden = true; if (!$('wybor').hidden) pokazStart(); else { wybor(); pokazStart(); } rysGalke(); }; if (S && !S.koniec && $('wybor').hidden && $('egz').hidden) pytaj(wyjdz); else wyjdz(); };
let stukT = []; $('o_deska').querySelector('h2').onclick = () => { const t = performance.now(); stukT = [...stukT.filter(q => t - q < 2500), t]; if (stukT.length < 5) return; stukT = []; if (store.get('fig_miejsca') === null) store.set('fig_miejsca', '0'); dzw('kulka'); rysOpcje(); }; // pięć szybkich dotknięć słowa „Sterowanie” odsłania przełącznik testów
let pyt = null; // w trakcie gry do menu nie wychodzi się jednym dotknięciem, na innych ekranach już tak: { co: co zrobić po Tak, t: kiedy pytanie się pokazało }
function pytaj(co, tekst = 'Wyjść do menu?') { pyt = { co, t: performance.now() }; $('py_t').textContent = tekst; $('pytanie').hidden = false; dzw('karta'); $('py_nie').focus({ preventScroll: true }); }
function odpowiedz(tak) { if (!pyt || performance.now() - pyt.t < 350) return; /* drugie z szybkich dotknięć nie odpowiada za gracza */ const { co } = pyt; pyt = null; $('pytanie').hidden = true; if (tak) co(); else dzw('stuk', .5); }
$('py_nie').onclick = () => odpowiedz(0); $('py_tak').onclick = () => odpowiedz(1); $('pytanie').onclick = e => { if (e.target === $('pytanie')) odpowiedz(0); };
/* ---------- przeniesienie zapisu: tekst do skopiowania tu i wklejenia na drugim telefonie (treść robi zapis.js) ---------- */
let pzKod = ''; const pzMow = t => { $('pz_o').textContent = t; };
async function otworzPrz() { dzw('karta'); pzMow('Skopiuj zapis, a na drugim telefonie wklej go tutaj.'); $('pz_kop').textContent = 'Kopiuj'; $('pz_kop').disabled = !Zapis.jest(); const p = $('pz_p'); p.value = ''; p.placeholder = tl('Tu wklej zapis'); $('pz_wcz').disabled = true; $('przenies').hidden = false; pzKod = await Zapis.kod(); /* gotowy przed stuknięciem: iPhone pozwala kopiować tylko od razu po nim */ }
function zamknijPrz() { $('przenies').hidden = true; $('pz_p').blur(); dzw('stuk', .5); }
$('o_prz').onclick = otworzPrz; $('pz_x').onclick = zamknijPrz; $('przenies').onclick = e => { if (e.target === $('przenies')) zamknijPrz(); };
$('pz_p').oninput = () => { $('pz_wcz').disabled = !$('pz_p').value.trim(); };
$('pz_kop').onclick = async () => { const p = $('pz_p'), bylo = p.value; let ok = false; try { await navigator.clipboard.writeText(pzKod); ok = true; } catch (e) { p.value = pzKod; p.select(); try { ok = document.execCommand('copy'); } catch (x) {} if (ok) { p.value = bylo; p.blur(); } } dzw(ok ? 'dar' : 'stuk'); $('pz_kop').textContent = ok ? 'Skopiowany' : 'Kopiuj'; }; // gdy telefon nie pozwala kopiować, tekst zostaje zaznaczony w polu
$('pz_wcz').onclick = async () => { const d = await Zapis.zKodu($('pz_p').value); if (!d) { dzw('stuk', .5); return pzMow('To nie jest cały zapis.'); } const wez = () => { if (Zapis.wstaw(d)) location.reload(); else pzMow('W telefonie brakuje miejsca.'); }; if (Zapis.jest()) pytaj(wez, 'Zastąpić obecny zapis?'); else wez(); };
Object.assign(ANG, { 'Skopiuj zapis, a na drugim telefonie wklej go tutaj.': 'Copy your save, then paste it here on the other phone.', 'Kopiuj': 'Copy', 'Skopiowany': 'Copied', 'Tu wklej zapis': 'Paste the save here', 'To nie jest cały zapis.': 'This is not a whole save.', 'W telefonie brakuje miejsca.': 'Your phone is out of space.', 'Zastąpić obecny zapis?': 'Replace your current save?' });
$('o_reset').onclick = () => { // do testów: Podróż zaczyna się od zera, ustawienia zostają
  if (!pewny) { pewny = 1; dzw('stuk', .6); return rysOpcje(); } pewny = 0; for (const q of ['', Zapis.ZLY, Zapis.ZLY + '0']) for (const n of ['fig_podroz', Dalej.FINAL, Dalej.BIEG]) store.usun(n + q); store.usun('fig_dalej'); Nowi.odNowa(); store.usun('fig_test'); store.usun('fig_kosci'); store.usun('fig_ksiega'); for (const n of ['fig_zloty', 'fig_czar1', 'fig_srodek1', 'fig_kosc1', 'fig_kosc2', 'fig_zamr', 'fig_tedy', 'fig_pola', 'fig_czas', 'fig_gry']) store.usun(n); /* lekcje też od nowa; fig_wstep zostaje, bo opowieść ten gracz już widział */ if (PDR) { PDR = null; wybor(); } $('opcje').hidden = $('pauza').hidden = true; dzw('rozpad'); pokazStart(); rysGalke();
};
$('o_testy').onclick = () => { store.set('fig_miejsca', pokazTesty() ? '0' : '1'); $('miejsca').hidden = !pokazTesty(); menuEgz(); dzw('kulka'); rysOpcje(); }; // obrazki w menu, które przenoszą w dowolne miejsce Podróży
function ustawGlos(v, wl) { glosnosc = min(1, max(0, v)); gra_dzw = wl; store.set('fig_glos', String(glosnosc)); store.set('fig_dzwiek', wl ? '1' : '0'); budzik(); if (GL) GL.gain.value = glosnosc ** 1.6; rysOpcje(); }
$('o_glos').oninput = e => { const v = e.target.value / 100; ustawGlos(v || glosnosc, v > 0); }; $('o_glos').onchange = () => dzw('dar');
$('o_cisza').onclick = () => { ustawGlos(glosnosc || .8, !gra_dzw); dzw('dar'); };
$('o_ster').onclick = e => { const b = e.target.closest('button'); if (!b) return; sterTyp = b.dataset.s; store.set('fig_ster', sterTyp); puscSter(); dzw('kulka'); rysOpcje(); };
$('o_jezyk').onclick = e => { const b = e.target.closest('button'); if (!b) return; store.set('fig_jezyk', b.dataset.j); ustawJezyk(b.dataset.j); dzw('kulka'); rysOpcje(); };

/* ---------- pauza w Podróży: mag z rzeczami, różdżki z kośćmi i to, co robią, na jednym ekranie ---------- */
const PA_M = { stol: [14, 44], kap: [14, 118], szyja: [6, 194], plecy: [14, 270], pas: [358, 118], buty: [366, 194], szop: [358, 270] }; // gdzie wokół maga leżą jego rzeczy
let paW = null; // miejsce albo statystyka, której opis widać
function rogEkranu() { if (PDR && tryb === 'gra') otworzPauze(); else otworzOpcje(); }
function otworzPauze() { if (!$('pauza').hidden || S && S.koniec) return; tryb = 'pauza'; puscSter(); paW = null; listaKl(0); rysPauze(); $('pauza').hidden = false; miesciR(); dzw('karta'); $('pa_graj').focus({ preventScroll: true }); }
const nazwaKl = () => Dzienne.zasada() ? 'Zasada' : 'Klątwy'; // guzik i nagłówek listy: w wyzwaniu dnia jest tam jedna zasada
function listaKl(j) { $('pauza').classList.toggle('lista', !!j); $('pauza').querySelector('h1 span').textContent = j ? nazwaKl() : 'Pauza'; if (j) $('pa_li').innerHTML = Egz.klatwy(); } // w Egzaminie: lista klątw w miejscu maga i różdżek
function zamknijPauze() { if ($('pauza').hidden) return; if ($('pauza').classList.contains('lista')) { listaKl(0); return dzw('stuk', .5); } $('pauza').hidden = true; tryb = 'gra'; dzw('stuk', .5); rysGalke(); }
function rysRz() {
  $('pa_rz').innerHTML = Object.entries(PA_M).map(([m, [x, y]]) => { const k = wMiejscu(m), e = k && STAT[k]; return `<button data-m="${m}" ${k ? '' : 'disabled'} aria-pressed="${m === paW}" aria-label="${k ? T[k].nazwa : NA[m]}" style="left:calc(${x}*var(--u));top:calc(${y}*var(--u))">${k ? `<img src="${adr(`g/t_${k}.webp`)}" alt="">` : ''}${e ? `<img class="st" src="${adr(`g/${STATY[e].ik}.webp`)}" alt="">` : ''}</button>`; }).join('');
  $('pa_pas').innerHTML = Object.entries(STATY).map(([e, o]) => { const v = klej(e), ile = max(KLEJ, Math.ceil(v - .02)); /* ponad sześć klejnotów: te same miejsca, tylko ciaśniej */ return `<button data-m="${e}" aria-pressed="${e === paW}" aria-label="${o.n}: ${ileStat(e)}"><img src="${adr(`g/${o.ik}.webp`)}" alt=""><span${ile > KLEJ ? ` style="--kl:${(KLEJ / ile).toFixed(3)}"` : ''}>${Array.from({ length: ile }, (_, i) => { const f = max(0, min(1, abs(v) - i)); return `<i>${f > .02 ? `<i class="${v < 0 ? 'mniej' : ''}" style="clip-path:inset(${round((1 - f) * 100)}% 0 0)"></i>` : ''}</i>`; }).join('')}</span></button>`; }).join(''); // pas statystyk: jedna rzecz to jeden klejnot; poniżej zera klejnoty są czerwone
  const k = paW && wMiejscu(paW), e = STATY[paW], p = $('pa_op'); p.hidden = !k && !e && !!przedmioty.length; p.innerHTML = e ? `<span><b>${e.n}</b> <span>${ileStat(paW)}</span></span>` : k ? `<span><b>${T[k].nazwa}</b><em>${OPR[k]}</em></span>` : '<span>Rzeczy zdobędziesz u kupców</span>';
}
function rysSz() { // szop siedzi obok maga i trzyma swoją rzecz
  const r = wMiejscu('szop'), i = szopObraz().n, c = $('pa_szop'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); if (r && !I['t_' + r] && tryb === 'pauza') setTimeout(rysSz, 150); // obrazek rzeczy jeszcze się wczytuje
}
function rysPauze() {
  const c = $('pa_mag'), q = c.getContext('2d'); c.width = 609; c.height = 487; q.drawImage(magObraz().n, 0, 0); rysSz(); rysRz(); $('pa_kl').hidden = !PDR.egz; $('pa_kl').classList.toggle('zas', !!Dzienne.zasada()); { const z = Dzienne.zasada(), [a, b] = $('pa_kl').querySelectorAll('img'); a.src = adr(`g/${z ? z.ob : 'ek_4'}.webp`); b.hidden = !!z; $('pa_kl').querySelector('span').textContent = nazwaKl(); }
  $('pa_ro').innerHTML = rozdzki().map((k, i) => { if (!k) return ''; const R = reR(i), p = poz('r' + i), l = R ? [p ? R.opisU : R.opis] : [LEG[k][p]], ob = [[0, 1], [0, 2], [1, 2]][i].filter(n => n < PDR.ob && PDR.m[n]);
    if (!R) for (const e of new Set(ob.map(n => PDR.m[n]))) l.push(SKROT[e][max(...ob.map(n => PDR.m[n] === e ? poz('m' + n) : 0))]);
    return `<div><i class="gl" style="background-image:url(${adr(`g/gn_d${p + 1}.webp`)})"><img src="${adr(`g/gl_${k}${p + 1}.webp`)}" alt=""></i><i class="ks">${ob.map(n => `<s role="img" aria-label="${W[PDR.m[n]].nazwa}" style="background-position:${SCIANKA.indexOf(PDR.m[n]) * 10}% 0"></s>`).join('')}</i><p><b>${R ? R.nazwa : W[k].nazwa}</b><span>${l.join(', ')}</span></p></div>`; }).join('');
}
function miesciR() { for (const p of document.querySelectorAll('#pa_ro p')) { p.className = ''; if (p.offsetHeight > p.parentNode.offsetHeight * .86) p.className = 'dl'; } } // dłuższy opis dostaje odrobinę mniejsze litery
$('pa_ek').addEventListener('click', e => { const b = e.target.closest('#pa_rz button, #pa_pas button'); if (!b && !paW || !b && e.target.closest('button')) return; paW = b && b.dataset.m !== paW ? b.dataset.m : null; dzw(paW ? 'kulka' : 'stuk', paW ? 1 : .5); rysRz(); }); // drugie dotknięcie albo dotknięcie obok chowa opis
$('pa_graj').onclick = $('pa_wr').onclick = zamknijPauze; $('pa_kl').onclick = () => { dzw('karta'); listaKl(1); }; $('pa_opcje').onclick = otworzOpcje; $('pa_menu').onclick = () => $('o_menu').onclick();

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
  if (tryb !== 'gra' || palec) return; if (S.wst && pomin() && sterTyp !== 'palec') return; /* palec, który został na ekranie, steruje zaraz po wstępie */ if (S.stoj) { if (sterTyp !== 'palec') return; }
  if (sterTyp === 'stala' || sterTyp === 'strzalki') { const c = galkaXY(); if (hypot(e.clientX - c.x, e.clientY - c.y) > c.r * 1.45) return; palec = { id: e.pointerId, x0: c.x, y0: c.y }; } else palec = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
  try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (sterTyp !== 'palec') ruchPalca(e.clientX, e.clientY); rysGalke();
});
cv.addEventListener('pointermove', e => { if (!palec || e.pointerId !== palec.id) return; ruchPalca(e.clientX, e.clientY); rysGalke(); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (palec && e.pointerId === palec.id) { palec = null; ster.x = ster.y = 0; rysGalke(); } });

/* ---------- "dotknij, by iść": mag sam szuka drogi do dotkniętego miejsca ---------- */
function naMape(px, py) {
  const { w, h, s } = wid; let x = px / s - w / 2 + kam.x, y = py / s - h / 2 - 26 + kam.y; const t = performance.now(), i = S.idz; if (i && t - i.kiedy < 110 && palec) return; if (S.stoj) return; [x, y] = Dzienne.cel(x, y);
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
