'use strict';
/* Rzeczy maga i kupiec na trasie. Mag ma pięć miejsc, a szop szóste; w każdym mieści się jedna rzecz, a nowa zastępuje starą. Same rzeczy i to, co robią, są w rzeczy.js, a okno kupca z mini grami w kupcy.js.
   Stół z kośćmi jest od run i za darmo, kupiec od rzeczy i za monety. Ładuje się przed podroz.js, dane T są w gra.js, więc korzystamy z nich dopiero w funkcjach. */
const NA = { kap: 'Kapelusz', szyja: 'Szyja', pas: 'Pas', plecy: 'Ramię', buty: 'Buty', szop: 'Szop', stol: 'Stół' };
const wMiejscu = m => przedmioty.find(k => GDZIE[k] === m) || null;
function zmienZycie(f) { const m = S.mag, b = m.max; f(); m.max = pelnia(); m.hp = max(1, min(m.max, m.hp + max(0, m.max - b))); zycie(); }
function zaloz(k) { const o = wMiejscu(GDZIE[k]); zmienZycie(() => { if (o) przedmioty.splice(przedmioty.indexOf(o), 1); przedmioty.push(k); }); return o; }
function znalezione() { // skrzynia: rzecz na wolne miejsce; gdy wszystkie są zajęte, nie ma czego dać
  const k = losZ(Object.keys(RZECZY).filter(q => !wMiejscu(GDZIE[q]) && uzyteczna(q))) || null; if (k) zaloz(k); return k;
}
const losZ = l => l[floor(random() * l.length)];
function na4(s) { // starsze zapisy: zostaje jedna rzecz na miejsce, a za te, których już nie ma, kupiec oddaje żetony
  if (s.wer > 4 && s.prz) return s; const l = []; for (const k of [...(s.prz || [])].reverse()) if (RZECZY[k] && k !== 'kostka' /* dawna kostka była na pas i robiła co innego */ && !l.some(q => GDZIE[q] === GDZIE[k])) l.unshift(k); else s.ile = (s.ile || 0) + 20;
  s.prz = l; s.skl = {}; delete s.prp; s.wer = 5; return s;
}

/* ---------- rzeczy na figurce: domalowane na tym samym magu, więc pasek, sznurek i klamry leżą na szacie ---------- */
const NOS = { // lewy górny róg obrazka no_* na magu 609 × 487; szop ma własny
  buty_t: [225, 390], buty: [227, 372], pioro: [205, 89], ksiezyc: [250, 276], bursztyn: [256, 276], czosnek: [257, 276], ksiega: [278, 276], lustro: [278, 273],
  kapcie: [229, 393], kalosze: [229, 393], trampki: [229, 393], ciezkie: [229, 393], cienia: [220, 384], ogniste: [222, 386], lyzwy: [227, 393], raki: [228, 393], wiatrowe: [227, 372], lisc: [207, 118], guzik: [266, 148], dzwonek: [336, 154], szpilka: [244, 108], swieczka: [203, 109], gwiazdka: [275, 118], oko: [268, 122], korona: [236, 109], rogi: [224, 89], koralik: [244, 276], muszelka: [258, 276], kiel: [241, 276], kropla: [256, 276], medalion: [252, 276], slonce: [236, 276], feniks: [258, 276], tarcza: [278, 276], kocyk: [278, 276], wachlarz: [278, 276], kolczan: [278, 270], jajo: [278, 274], armata: [278, 270], totem: [278, 272], peleryna: [170, 226]
}; // buty_t = nogi i podstawka pod nowymi butami, bez nich spod butów wystawałyby stare trzewiki
const PODEST = 'sakiewka marchewka kostka papryczka klepsydra kula mlotek fiolka zegar butelka'.split(' '), MIEJSCE_P = [367, 437]; // rzecz z pasa leży na podeście przy prawym bucie: środek i dół
const naSobie = () => Object.keys(NOS).filter(q => q === 'buty_t' ? ma('buty') || ma('wiatrowe') : ma(q));
function dolozRzeczy(k, za = false) { /* za: peleryna wisi za plecami, więc rysuje się przed ciałem */ // rysuje na płótnie maga wszystko, co ma na sobie
  for (const q of naSobie()) if ((q === 'peleryna') === za) { const i = I['no_' + q]; if (!i) continue; k.drawImage(i, ...nosP(q)); }
  const q = !za && wMiejscu('pas'), i = q && I['no_' + q]; if (i) k.drawImage(i, MIEJSCE_P[0] - i.width / 2, MIEJSCE_P[1] - i.height + 8);
}
const rzeczyGotowe = () => [...naSobie(), ...przedmioty.filter(q => PODEST.includes(q))].map(q => laz('no_' + q)).every(Boolean); // bez tego figurka zapamiętałaby się bez rzeczy
const znakRzeczy = () => przedmioty.filter(q => NOS[q] || PODEST.includes(q)).join();
const SZN = { trabka: [34, 104, 70], rozga: [36, 92, 64] };
function szopObraz() { // szop trzyma swoją rzecz w łapkach
  const r = wMiejscu('szop'), i = r && laz('t_' + r); if (!i) return V.szop; const id = 'szop_' + r; if (V[id]) return V[id]; const b = I.szop, c = document.createElement('canvas'), k = c.getContext('2d'), [sx, sy, w] = SZN[r] || [32, 101 - 16 * i.height / i.width, 74]; /* na tyle duże, żeby w grze było je widać */ c.width = b.width; c.height = b.height; k.drawImage(b, 0, 0);
  k.shadowColor = '#12091ccc'; k.shadowBlur = 6; k.shadowOffsetY = 3; k.drawImage(i, sx, sy, w, w * i.height / i.width); return V[id] = { n: c, b: filtr(c, '#fff', .5) };
}

/* ---------- kupiec na trasie ---------- */
function postawKupca(p, na) { // staje obok ogniska, ale nie na drodze; miejsce musi się znaleźć zawsze
  const pas = (x, y, d) => [[0, 0], [82, 0], [-82, 0], [60, -20], [-60, -20], [0, 30]].every(q => na(x + q[0], y + q[1])) && [p.we, p.wy].every(q => hypot(q.x - x, q.y - y) > d) && !S.rzeczy.some(o => o.gosc && hypot(o.x - x, o.y - y) < 70);
  // stoi w straganie z szyldem (autor, 2027-01-02: „sklepikarz z szyldem”), szerokim na 165
  let naj = null; for (const d of [84, 60, 0]) { for (const [a, b] of [[154, -46], [-154, -46], [154, 10], [-154, 10], [146, -90], [-146, -90], [142, 50], [-142, 50], [140, -20], [-140, -20], [110, 110], [-110, 110], [0, 140], [0, -150]]) if (pas(p.sr.x + a, p.sr.y + b, d)) { naj = [p.sr.x + a, p.sr.y + b]; break; } if (naj) break; }
  if (!naj) naj = [p.sr.x + 105, p.sr.y - 40]; if (p.ognisko && abs(naj[0] - p.sr.x) > 60) { p.stx = naj[0] > p.sr.x ? -28 : 28; if (S.ogn && S.ogn.p === p) S.ogn.x = p.sr.x + p.stx; } /* stół odsuwa się w drugą stronę (autor, 2027-01-02: „stół i sklepikarz ciut bardziej oddalony od siebie”); dalszy stragan ucinałby brzeg ekranu */ S.rzeczy.push(fig('ps_stragan', naj[0], naj[1] - 1, { p, t: -.7, waga: 5 }), fig('ps_' + Kupcy.kto(p), naj[0], naj[1], { p, gosc: 1, sklep: 1, t: -1.1 })); for (const a of [-58, 0, 58]) S.glazy.push({ x: naj[0] + a, y: naj[1] - 2, r: 24 }); // spada najpierw stragan, a zaraz za nim kupiec
}
function krokKupca() { // podejście otwiera sklep; drugi raz dopiero, gdy mag odejdzie i wróci
  const m = S.mag; for (const o of S.rzeczy) if (o.sklep && o.t > .5 && o.p.stan !== 'czeka') { const d = odl(o, m); if (d < 640 && !o.grzany) { o.grzany = 1; Kupcy.grzej(o.k.slice(3)); } if (d > 112) o.byl = 0; else if (d < 84 && !(S.ogn && odl(S.ogn, m) < d) && !o.byl && tryb === 'gra' && !S.potem && !S.stoj && !m.pada && !S.pokaz) { o.byl = o.znany = 1; bujnij(o, 8); Kupcy.otworz(o.p); } }
}
