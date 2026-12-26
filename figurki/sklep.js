'use strict';
/* Rzeczy i kupiec w Podróży. Mag ma pięć miejsc, a szop szóste; w każdym mieści się jedna rzecz, którą kupiec ulepsza za złoto do poziomu III.
   Ognisko jest od run i za darmo, kupiec od rzeczy i za monety. Ładuje się przed podroz.js, dane T są w gra.js, więc korzystamy z nich dopiero w funkcjach. */
const KOSZT = [30, 50, 80], RZYM = ['', 'I', 'II', 'III'], NAJR = 3;
const NA = { kap: 'Kapelusz', szyja: 'Szyja', pas: 'Pas', plecy: 'Ramię', buty: 'Buty', szop: 'Szop' };
const GDZIE = { pioro: 'kap', bursztyn: 'szyja', ksiezyc: 'szyja', czosnek: 'szyja', klepsydra: 'pas', papryczka: 'pas', kula: 'pas', ksiega: 'plecy', armata: 'plecy', lustro: 'plecy', buty: 'buty', kaczka: 'szop' };
const POZR = { // co daje rzecz na kolejnych poziomach
  pioro: ['zasięg +20%', 'zasięg +30%', 'zasięg +40%'], bursztyn: ['życie +2', 'życie +3', 'życie +4'], ksiezyc: ['reakcje +40%', 'reakcje +60%', 'reakcje +80%'],
  czosnek: ['co piąty cios nie boli', 'co trzeci cios nie boli', '4 z 10 ciosów nie bolą'], klepsydra: ['przyciski 30% szybsze', 'przyciski 40% szybsze', 'przyciski 50% szybsze'], papryczka: ['czary 20% szybsze', 'czary 25% szybsze', 'czary 30% szybsze'],
  kula: ['czary +25%', 'czary +40%', 'czary +55%'], ksiega: ['zasięg reakcji +30%', 'zasięg reakcji +45%', 'zasięg reakcji +60%'], armata: ['pokonani wybuchają', 'wybuch o 50% mocniejszy', 'wybuch 2 razy mocniejszy'],
  lustro: ['zatrzymuje co drugą kulę', 'zatrzymuje 2 z 3 kul', 'zatrzymuje 3 z 4 kul'], buty: ['krok +15%', 'krok +22%', 'krok +30%'], kaczka: ['czar skacze na 1 wroga', 'czar skacze na 2 wrogów', 'czar skacze na 3 wrogów']
};
const lvR = k => ma(k) ? PDR ? PDR.prp[k] || 1 : 1 : 0, wartR = (k, l, brak) => lvR(k) ? l[lvR(k) - 1] : brak; // poziom rzeczy i liczba, która z niego wynika
const wMiejscu = m => przedmioty.find(k => GDZIE[k] === m) || null, zwrot = k => KOSZT.slice(0, lvR(k)).reduce((a, b) => a + b, 0) / 2, wolnaRzecz = k => !ma(k) && (k !== 'klepsydra' || PDR.guz);
function zmienZycie(f) { const m = S.mag, b = m.max; f(); m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b))); zycie(); }
function zaloz(k) { // to, co było w tym miejscu, kupiec odkupuje za połowę ceny
  const o = wMiejscu(GDZIE[k]), z = o ? zwrot(o) : 0; zmienZycie(() => { if (o) { przedmioty.splice(przedmioty.indexOf(o), 1); delete PDR.prp[o]; } przedmioty.push(k); PDR.prp[k] = 1; }); S.ile += z; return z;
}
function znalezione() { // skrzynia: najpierw rzecz na wolne miejsce, potem lepszy poziom tej, którą mag już ma
  const l = Object.keys(T).filter(k => wolnaRzecz(k) && !T[k].minus && !wMiejscu(GDZIE[k])), u = przedmioty.filter(k => lvR(k) < NAJR), k = losZ(l.length ? l : u); if (!k) return null;
  if (l.length) zaloz(k); else zmienZycie(() => { PDR.prp[k] = lvR(k) + 1; }); return k;
}
const losZ = l => l[floor(random() * l.length)];
function na4(s) { // zapisy sprzed sklepu: zostaje jedna rzecz na miejsce, resztę kupiec odkupił
  if (s.wer > 3) return s; const l = []; s.prp = {}; s.skl = {}; for (const k of [...(s.prz || [])].reverse()) if (GDZIE[k]) { if (l.some(q => GDZIE[q] === GDZIE[k])) s.ile += 15; else { l.unshift(k); s.prp[k] = 1; } } s.prz = l; s.wer = 4; return s;
}

/* ---------- rzeczy na figurce: domalowane na tym samym magu, więc pasek, sznurek i klamry leżą na szacie ---------- */
const NOS = { // lewy górny róg obrazka no_* na magu 609 × 487; szop ma własny
  buty_t: [218, 371], buty: [229, 371], pioro: [243, 130], ksiezyc: [267, 282], bursztyn: [272, 286], czosnek: [263, 282], ksiega: [301, 275], lustro: [303, 275], armata: [301, 276], klepsydra: [251, 336], papryczka: [252, 336], kula: [247, 333]
}; // buty_t = nogi i podstawka pod nowymi butami, bez nich spod butów wystawałyby stare trzewiki
const naSobie = () => Object.keys(NOS).filter(q => ma(q === 'buty_t' ? 'buty' : q));
function dolozRzeczy(k) { // rysuje na płótnie maga wszystko, co ma na sobie; najwyższy poziom lekko świeci
  for (const q of naSobie()) { const i = I['no_' + q]; if (!i) continue; k.save(); if (lvR(q) === NAJR) { k.shadowColor = '#ffc94a'; k.shadowBlur = 11; } k.drawImage(i, ...NOS[q]); k.restore(); }
}
const rzeczyGotowe = () => naSobie().map(q => laz('no_' + q)).every(Boolean); // bez tego figurka zapamiętałaby się bez rzeczy
const znakRzeczy = () => przedmioty.filter(q => NOS[q]).map(q => q + lvR(q)).join();
function szopObraz() { // szop trzyma kaczkę
  if (!ma('kaczka') || !I.t_kaczka) return V.szop; const id = 'szop_k' + (lvR('kaczka') === NAJR); if (V[id]) return V[id]; const b = I.szop, c = document.createElement('canvas'), k = c.getContext('2d'), i = I.t_kaczka, w = 58, zl = lvR('kaczka') === NAJR; c.width = b.width; c.height = b.height; k.drawImage(b, 0, 0);
  k.shadowColor = zl ? '#ffc94a' : '#12091ccc'; k.shadowBlur = zl ? 12 : 6; k.shadowOffsetY = zl ? 0 : 3; k.drawImage(i, 40, 101, w, w * i.height / i.width); return V[id] = { n: c, b: filtr(c, '#fff', .5) };
}

/* ---------- kupiec na trasie ---------- */
const nrSklepu = () => PDR.kr === 4 ? 8 : 4; // raz w każdej krainie, przy ognisku; w Świątyni przy ostatnim, żeby złoto się nie zmarnowało
function postawKupca(p, na) { // staje obok ogniska, ale nie na drodze; miejsce musi się znaleźć zawsze
  const pas = (x, y, d) => [[0, 0], [34, 0], [-34, 0], [0, -20], [0, 20]].every(q => na(x + q[0], y + q[1])) && [p.we, p.wy].every(q => hypot(q.x - x, q.y - y) > d) && !S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 70);
  let naj = null; for (const d of [84, 60, 0]) { for (const [a, b] of [[150, -36], [150, 24], [-150, -36], [-150, 24], [128, -30], [130, 30], [-128, -30], [-130, 30], [104, -72], [-104, -72], [112, 62], [-112, 62]]) if (pas(p.sr.x + a, p.sr.y + b, d)) { naj = [p.sr.x + a, p.sr.y + b]; break; } if (naj) break; }
  if (!naj) naj = [p.sr.x + 105, p.sr.y - 40]; S.rzeczy.push(fig('kupiec', naj[0], naj[1], { p, gosc: 1, sklep: 1, t: -1.1 })); S.glazy.push({ x: naj[0], y: naj[1], r: 24 });
}
function krokKupca() { // podejście otwiera sklep; drugi raz dopiero, gdy mag odejdzie i wróci
  const m = S.mag; for (const o of S.rzeczy) if (o.sklep && o.t > .5 && o.p.stan !== 'czeka') { const d = odl(o, m); if (d > 112) o.byl = 0; else if (d < 84 && !(S.ogn && odl(S.ogn, m) < d) && !o.byl && tryb === 'gra' && !S.potem && !S.stoj && !m.pada && !S.pokaz) { o.byl = o.znany = 1; bujnij(o, 8); otworzKram(o.p); } }
}
function rysSzyld(lista) { // moneta nad kupcem mówi, że tu się kupuje
  for (const o of S.rzeczy) if (o.sklep && o.t > .6 && o.p.stan !== 'czeka' && tryb === 'gra') { const by = FIG.kupiec[1] * skala(o), i = I.moneta3; if (i && odl(o, S.mag) > 84) lista.push([o.y + 200, () => zeton(i, o.x, o.y - by - 16 + 3 * sin(S.t * 3), 21, .95)]); }
}

/* ---------- okno kupca ---------- */
let kram = null; // { of: towar tego kupca, wyb: rzecz z półki, na: dotknięte miejsce na sobie, czeka: trwa rzut albo lot monety }
function towarNowy(stare = []) { // trzy rzeczy, których mag nie ma; przynajmniej jedna na wolne miejsce, jeśli takie jest
  const l = Object.keys(T).filter(wolnaRzecz), p = [...tasuj(l.filter(k => !stare.includes(k))), ...tasuj(l.filter(k => stare.includes(k)))], w = p.find(k => !wMiejscu(GDZIE[k])), r = p.slice(0, 3); if (w && !r.includes(w)) r[2] = w; return tasuj(r);
}
function otworzKram(p) {
  const id = p ? kluczM(p) : -1; tryb = 'kram'; palec = null; ster.x = ster.y = 0; for (const q in klaw) klaw[q] = 0; if (!PDR.skl[id]) PDR.skl[id] = { l: towarNowy(), rz: 0, dar: 0, wyn: 0 };
  kram = { of: PDR.skl[id], wyb: null, na: null, czeka: 0 }; $('kram').hidden = false; dzw('karta'); zapisz(); rysKram(1);
}
function otworzRzeczy(potem) { // ten sam widok maga, ale bez kupowania: pokazuje, gdzie jest która rzecz i co robi
  tryb = 'kram'; kram = { of: { l: [], rz: 0, dar: 0 }, wyb: null, na: KRM.find(wMiejscu) || KRM[0], czeka: 0, oglad: potem }; $('kram').hidden = false; dzw('karta'); rysKram();
}
function zamknijKram() { if (!kram || kram.czeka) return; if (kram.oglad) { const f = kram.oglad; $('kram').hidden = true; kram = null; return f(); } if (kram.wyb || kram.na) { kram.wyb = kram.na = null; dzw('stuk', .6); return rysKram(); } sprzatnijLoty(); $('kram').hidden = true; kram = null; tryb = 'gra'; dzw('stuk', .6); zapisz(); }
const cenaR = k => kram.of.dar ? 0 : KOSZT[0], cenaRz = () => 5 + 5 * kram.of.rz, cenaWyz = k => KOSZT[lvR(k)], KRM = ['kap', 'szyja', 'pas', 'plecy', 'buty', 'szop'], MON = () => im('moneta3', 'mo');
function rysFigury() { // mag i szop dokładnie tacy jak na planszy, z tym, co mają na sobie
  const c = $('kr_mag'), k = c.getContext('2d'), o = magObraz().n; c.width = 460; c.height = 440; k.drawImage(o, 75, 40, 460, 440, 0, 0, 460, 440); const s = $('kr_szop'), z = szopObraz().n; s.width = z.width; s.height = z.height; s.getContext('2d').drawImage(z, 0, 0);
}
const PKT = { pioro: [256, 168], bursztyn: [290, 324], ksiezyc: [299, 325], czosnek: [285, 322], ksiega: [346, 312], lustro: [345, 306], armata: [349, 304], klepsydra: [260, 366], papryczka: [260, 365], kula: [260, 364], buty: [341, 392] }; // środek rzeczy na obrazku maga
function rysLinie(zaz) { // od miejsca do rzeczy na figurce biegnie złota nitka z kółkiem na końcu, a przy wybranej jest jaśniejsza
  const P = $('kr_postac').getBoundingClientRect(), w = $('kr_linie'), r = e => e.getBoundingClientRect(), M = r($('kr_mag')), Z = r($('kr_szop')); w.setAttribute('viewBox', `0 0 ${P.width} ${P.height}`);
  const l = KRM.map(m => { const k = wMiejscu(m), g = document.querySelector(`.mr.${m} span`); if (!k || !g || !kram.oglad && m !== zaz) return ''; const G = r(g), q = PKT[k], x = (q ? M.left + (q[0] - 75) / 460 * M.width : Z.left + .42 * Z.width) - P.left, y = (q ? M.top + (q[1] - 40) / 440 * M.height : Z.top + .66 * Z.height) - P.top;
    const gx = G.left + G.width / 2 - P.left, gy = G.top + G.height / 2 - P.top, d = hypot(x - gx, y - gy) || 1, R = m === zaz ? 17 : 5, o = G.width / 2 + 3, f = n => [gx + (x - gx) * n / d, gy + (y - gy) * n / d], [a, b] = f(o), [c, e] = f(max(o, d - R)); return `<g class="${m === zaz ? 'jest' : ''}"><path d="M${a} ${b}L${c} ${e}"/><circle cx="${x}" cy="${y}" r="${R}"/></g>`; });
  w.innerHTML = l.join('');
}
function rysKram(nowe) {
  const { of, wyb, na, czeka } = kram, zaz = wyb ? GDZIE[wyb] : na, kar = !!(wyb || na), og = !!kram.oglad; $('kr_tytul').textContent = og ? 'Twoje rzeczy' : 'Kupiec'; if (PDR.okno) S.ile = 999; $('kram').classList.toggle('zk', kar); $('kasa4').textContent = S.ile; rysFigury();
  $('kr_miejsca').innerHTML = KRM.map(m => { const k = wMiejscu(m), p = k ? lvR(k) : 0, ul = k && p < NAJR && S.ile >= cenaWyz(k) && !wyb && !og; return `<button class="mr ${m} ${k ? '' : 'pu'} ${zaz === m ? 'jest' : ''}" data-m="${m}" aria-label="${NA[m]}${k ? ': ' + T[k].nazwa : ''}"><span>${im('gn_m' + (p || 1), 'tlo')}${k ? im('t_' + k, 'rz') + `<b>${RZYM[p]}</b>` : ''}${ul ? im('ulepsz', 'w_gore') : ''}</span><small>${NA[m]}</small></button>`; }).join(''); rysLinie(zaz);
  if (!kar) {
    $('kr_polka').innerHTML = [0, 1, 2].map(n => { const k = of.l[n]; if (!k) return '<i class="sprz">Sprzedane</i>'; const c = cenaR(k); return `<button class="tw ${nowe ? 'nowa' : ''} ${S.ile < c ? 'drogo' : ''}" data-k="${k}" style="--n:${n}">${im('t_' + k)}<b>${T[k].nazwa}</b><span>${POZR[k][0]}</span><i>${c ? MON() + c : 'Za darmo'}</i></button>`; }).join('');
    const jest = Object.keys(T).some(k => wolnaRzecz(k) && !of.l.includes(k)); $('kr_rzut').disabled = !!czeka || S.ile < cenaRz() || !jest; $('kr_cena').textContent = cenaRz(); $('kr_napis').className = of.dar ? 'dar' : ''; $('kr_napis').textContent = czeka ? 'Kość się toczy…' : of.dar ? 'Szóstka! Możesz wziąć jedną za darmo' : przedmioty.length ? 'Dotknij rzeczy na sobie, by ją ulepszyć' : 'Szóstka na kości to rzecz za darmo'; return;
  }
  const e = $('kr_karta'), b = $('kr_kup'); let c = 0, t = '';
  if (wyb) { const o = wMiejscu(GDZIE[wyb]); c = cenaR(wyb); t = o ? 'Zamień' : 'Kup'; e.innerHTML = `<div class="para">${o ? im('t_' + o, 'st') + '<s>›</s>' : ''}${im('t_' + wyb)}</div><b>${T[wyb].nazwa}</b><p>${POZR[wyb][0]}</p>${T[wyb].minus ? `<p class="minus">${T[wyb].minus}</p>` : ''}${o ? `<p class="oddaje"><small>zdejmujesz:</small> <small>${T[o].nazwa}</small> <small>${RZYM[lvR(o)]}</small><br><small>kupiec odda za nią</small> <em>${zwrot(o)}</em> ${MON()}</p>` : `<p class="oddaje"><small>miejsce:</small> <small>${NA[GDZIE[wyb]]}</small></p>`}`; }
  else { const k = wMiejscu(na), p = k ? lvR(k) : 0; if (!k) { e.innerHTML = `<b>${NA[na]}</b><p>To miejsce jest puste</p><p class="oddaje">${Object.keys(GDZIE).filter(q => GDZIE[q] === na && T[q]).map(q => im('t_' + q)).join('')}</p>`; b.hidden = true; return; }
    t = 'Ulepsz'; c = p < NAJR ? cenaWyz(k) : -1; e.innerHTML = `<div class="nag">${im('t_' + k)}<b>${T[k].nazwa}</b></div><ol>${POZR[k].map((o, n) => `<li class="${n === (og ? p - 1 : p) ? 'na' : n < p ? 'ma' : ''}"><i>${RZYM[n + 1]}</i><span>${o}</span></li>`).join('')}</ol>${T[k].minus ? `<p class="minus">${T[k].minus}</p>` : ''}`; }
  b.hidden = og; b.disabled = !!czeka || c < 0 || S.ile < c; b.innerHTML = c < 0 ? '<span class="maks">Najwyższy poziom</span>' : S.ile < c ? `<span>Brakuje</span> ${MON()}${c - S.ile}` : `<span>${t}</span> ${c ? MON() + c : ''}`;
}
function kupKram() { // moneta leci do miejsca na postaci, a rzecz od razu widać na figurce
  const { of, wyb, na } = kram, K = kram, k = wyb || wMiejscu(na); if (!k || kram.czeka) return; const c = wyb ? cenaR(k) : lvR(k) < NAJR ? cenaWyz(k) : -1; if (c < 0 || S.ile < c) return; const m = GDZIE[k];
  kram.czeka = 1; S.ile -= c; if (wyb) { zaloz(k); of.l = of.l.map(q => q === k ? null : q); of.dar = 0; } else zmienZycie(() => { PDR.prp[k] = lvR(k) + 1; }); zapisz(); dzw('moneta'); $('kr_kup').disabled = true; $('kasa4').textContent = S.ile;
  lec(wyb ? `g/t_${k}.webp?v=81` : 'g/moneta3.webp?v=81', srEl($(wyb ? 'kr_karta' : 'kr_kup'), wyb ? .22 : .16), srEl(document.querySelector(`.mr.${m} span`), .6), 420, 46, () => { if (kram !== K) return; kram.czeka = 0; if (wyb) kram.wyb = null; rysKram(); const e = document.querySelector(`.mr.${m} span`); if (e) { e.classList.add('wpada'); rozblysk(e, lvR(k) === NAJR ? '#ffc24a' : '#e9d9a8', 1.1); } dzw(lvR(k) === NAJR ? 'dar' : 'karta'); const f = $(m === 'szop' ? 'kr_szop' : 'kr_mag'); f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); });
}
/* dotknięty mag albo szop reaguje: buja się na podstawce jak pionek, kręci głową, unosi różdżki, kicha. Ruch idzie z JS, więc działa też przy ograniczonym ruchu w telefonie. */
const REA = { // [ms, klatki: [chwila, obrót, w bok, w górę, szerzej, wyżej], kierunek losowy]
  buja: [620, [[0], [.16, -6], [.38, 5], [.58, -3], [.78, 1.6], [1]], 1], nie: [560, [[0], [.14, 0, -5], [.32, 0, 5], [.5, 0, -4], [.68, 0, 3], [.84, 0, -1.5], [1]]],
  hop: [560, [[0], [.14, 0, 0, 0, 1.05, .93], [.42, 0, 0, -13, .97, 1.04], [.66, 0, 0, 0, 1.05, .94], [.84, 0, 0, 0, .99, 1.015], [1]]],
  kich: [1250, [[0], [.42, -7, 0, 0, .98, 1.04], [.56, -8, 0, 0, .98, 1.05], [.62, 9, 4, 0, 1.05, .92], [.74, -3], [.86, 1.5], [1]]],
  obrot: [640, [[0], [.18, 8, 3], [.4, 8, 3], [.62, -6, -2], [.82, 2], [1]], 1], strach: [520, [[0], [.12, 0, 0, 0, 1.08, .86], [.38, -5, 0, -18, .95, 1.07], [.62, 3, 0, 0, 1.08, .9], [.82, -1.5], [1]]]
};
let reB = {};
function reaguj(kto, co) {
  const e = $(kto === 'mag' ? 'kr_mag' : 'kr_szop'), [d, kl, los_] = REA[co], z = los_ && random() < .5 ? -1 : 1, p = kto === 'mag' ? 'translateX(-50%) ' : ''; e.style.transformOrigin = '50% 94%'; reB[kto]?.cancel();
  reB[kto] = e.animate(kl.map(([t, a = 0, x = 0, y = 0, sx = 1, sy = 1]) => ({ offset: t, transform: `${p}translate(${x * z}px,${y}px) rotate(${a * z}deg) scale(${sx},${sy})` })), { duration: d, easing: 'ease-in-out' });
  if (kram.oglad) $('kr_linie').animate([{ opacity: 1 }, { opacity: .15, offset: .15 }, { opacity: .15, offset: .85 }, { opacity: 1 }], d); // nitka nie buja się z figurką, więc na chwilę blednie
}
function napisKr(txt, ms) { const e = document.createElement('span'); e.className = 'kr_mowi'; e.textContent = tl(txt); $('kr_postac').append(e); e.animate([{ opacity: 0, transform: 'translate(-50%,6px) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1.08)', offset: .15 }, { opacity: 1, transform: 'translate(-50%,0)', offset: .7 }, { opacity: 0, transform: 'translate(-50%,-8px)' }], { duration: ms, fill: 'forwards' }).onfinish = () => e.remove(); }
const DOTYK = {
  mag: [() => { reaguj('mag', 'buja'); dzw('stuk', .8); }, () => { reaguj('mag', 'nie'); dzw('karta'); }, () => { // unosi różdżki, a kryształy błyskają
    reaguj('mag', 'hop'); dzw(PDR.r[0]); const c = $('kr_mag').getBoundingClientRect(), [bx, by, , sk] = FIG.mag; rozdzki().forEach((k, i) => { if (!k) return; const b = document.createElement('div'); b.className = 'rozblysk'; b.style.cssText = `left:${c.left + (bx + CZUB[i][0] / sk - 75) / 460 * c.width}px;top:${c.top + (by - CZUB[i][1] / sk - 40) / 440 * c.height}px;--kol:${W[k].kol};--r:${c.width * .13}px`; b.innerHTML = '<img src="g/blysk.webp?v=81" alt="" decoding="sync"><i></i>'; document.body.append(b); setTimeout(() => b.remove(), 600); });
  }, () => { const K = kram; reaguj('mag', 'kich'); dzw('wdech'); setTimeout(() => { if (kram !== K) return; dzw('kich'); napisKr('PSIK!', 900); reaguj('szop', 'strach'); }, 730); }],
  szop: [() => { reaguj('szop', 'hop'); dzw(ma('kaczka') ? 'kwak' : 'szop'); }, () => { reaguj('szop', 'obrot'); dzw('szop'); }, () => { reaguj('szop', 'nie'); dzw('stuk', .6); }]
}, dotN = { mag: -1, szop: -1 };
function dotkniety(e, x, y) { // liczy się narysowana postać z małym zapasem na palec, a nie cały prostokąt
  const r = e.getBoundingClientRect(), s = e.width / r.width, R = 9 * s, a = (x - r.left) * s - R, b = (y - r.top) * s - R; if (x < r.left - 9 || x > r.right + 9 || y < r.top - 9 || y > r.bottom + 9) return false;
  const d = e.getContext('2d').getImageData(a, b, R * 2, R * 2).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 90) return true; return false;
}
function dotknijFigury(e) {
  if (!kram || e.target.closest('.mr')) return; const kto = dotkniety($('kr_szop'), e.clientX, e.clientY) ? 'szop' : dotkniety($('kr_mag'), e.clientX, e.clientY) ? 'mag' : null; if (!kto) return;
  if (reB.mag?.playState === 'running' && kto === 'mag' && reB.mag.effect.getTiming().duration > 1000) return; // kichnięcia nie przerywamy
  const l = DOTYK[kto], n = dotN[kto] < 0 ? 0 : (dotN[kto] + 1 + floor(random() * (l.length - 1))) % l.length; dotN[kto] = n; l[n]();
}
let krX = 0, krY = 0;
function rzutKram() { // nowy towar; szóstka daje jedną rzecz za darmo, można z niej skorzystać teraz, później albo wcale
  const { of } = kram, K = kram, c = cenaRz(); if (kram.czeka || S.ile < c) return; S.ile -= c; of.rz++; const n = 1 + floor(random() * 6), [x, y] = SCIANY[n], stare = of.l.filter(Boolean); of.l = towarNowy(stare); of.dar = of.dar || n === 6 ? 1 : 0; zapisz(); kram.czeka = 1; dzw('kosc');
  krX = (floor(krX / 360) + 2) * 360 + x; krY = (floor(krY / 360) + 2) * 360 + y; $('kr_kosc').style.transform = `rotateX(${krX}deg) rotateY(${krY}deg)`; const b = $('kr_rzut'); b.classList.remove('leci'); void b.offsetWidth; b.classList.add('leci'); b.disabled = true; $('kr_polka').classList.add('zbiera'); $('kr_napis').textContent = 'Kość się toczy…'; $('kasa4').textContent = S.ile;
  setTimeout(() => { if (kram !== K) return; kram.czeka = 0; $('kr_polka').classList.remove('zbiera'); dzw(n === 6 ? 'dar' : 'karta'); rysKram(1); }, 950);
}
function podepnijKram() {
  $('kr_wroc').onclick = zamknijKram; $('kr_kup').onclick = kupKram; $('kr_rzut').onclick = rzutKram; $('kr_postac').addEventListener('pointerdown', dotknijFigury);
  $('kr_polka').onclick = e => { const k = e.target.closest('.tw'); if (!k || kram.czeka) return; kram.wyb = k.dataset.k; kram.na = null; dzw('kulka'); rysKram(); };
  $('kr_miejsca').onclick = e => { const k = e.target.closest('.mr'); if (!k || kram.czeka) return; kram.na = !kram.oglad && !kram.wyb && kram.na === k.dataset.m ? null : k.dataset.m; kram.wyb = null; dzw('kulka'); rysKram(); };
}
