'use strict';
/* Cały bieg rozegrany przez bota: egzamin przed komisją (w: null) albo wyzwanie dnia. JOB: { egz: 1, n, p, pol: 'sw'|'los', ile, niesm, w, l } */
async function calyEgz(o) { // o: {p,l,pol,z,niesm}
  const E0 = Egz.nowy({ p: o.p, l: o.l, w: o.w ?? null, z: o.z }), log = []; let s = E0; if (o.kl) { s.egz.kl = o.kl; } const kom = Kom.jest(s);
  const czek = async () => { for (let i = 0; i < 400 && wczytuje; i++) await new Promise(r => setTimeout(r, 25)); };
  for (let bio = 0; bio < Egz.ileBiomow(s); bio++) {
    await podroz(s); await czek(); pauza = true; Egz.przelicz(); const rb = { kr: s.kr, a: [], rz: kom ? [s.egz.rz.ro.join(), s.egz.rz.bo.join(), s.egz.rz.wr.map((_, i) => Kom.potwor(s.egz.rz, i)).join(' '), s.egz.kl.map(q => q.join('.')).join(' ')] : 0 }; log.push(rb); let zab = 0;
    for (let i = 0; i < 400; i++) krok(DT);
    for (let nr = 0; nr < S.mapa.length; nr++) {
      const p = S.mapa[nr], m = S.mag; if (S.nr !== nr) return { log, blad: 'nr ' + S.nr + ' zamiast ' + nr };
      if (p.ognisko) { // stół
        tryb = 'gra'; m.x = p.sr.x + 60; m.y = p.sr.y + 20; if (PDR.egz.p !== 'mogilka') m.hp = m.max; S.psik = null; S.stoj = 0; dalej(p); S.ogn = S.ogn || { p, x: p.sr.x, y: p.sr.y - 20, t: 1, gas: null }; S.ogn.byl = 1; Stolik.otworz(); if (tryb !== 'stolik') return { log, blad: 'stół ' + tryb };
        rb.st = stolBot(o.pol); const v = Stolik.v; v.faza = 'uklad'; v.tz = 1; for (let j = 0; j < PDR.ob; j++) v.ko[j].stan = 'lezy'; Stolik._.teksty(); $('sk_dalej').click(); if (tryb !== 'gra') return { log, blad: 'po stole ' + tryb + Stolik.v?.faza };
        if (p.kupiec) rb.kup = kupBot(o.pol, p); rb.c = [0, 1, 2].map(i => reR(i) ? reR(i).nazwa : PDR.r[i]).join(', '); rb.mie = JSON.stringify(PDR.mie); rb.prz = przedmioty.map(k => k + lvR(k)).join(' '); rb.hp = m.max; continue;
      }
      if (p.kupiec) { m.x = p.sr.x + 60; m.y = p.sr.y + 30; for (let i = 0; i < 400 && p.stan !== 'gotowe'; i++) krok(DT); if (p.stan !== 'gotowe') return { log, blad: 'kupiec ' + p.stan }; rb.ile = S.ile; rb.kup = kupBot(o.pol, p); rb.prz = przedmioty.map(k => k + lvR(k)).join(' '); continue; }
      let n = 0; m.x = p.we.x + p.kr.x * 24; m.y = p.we.y + p.kr.y * 24; for (; n < 900 && p.stan !== 'walka'; n++) { if (!wPolanie(p, m)) { m.x = p.we.x + p.kr.x * 40; m.y = p.we.y + p.kr.y * 40; } krok(DT); } if (p.stan !== 'walka') return { log, blad: 'start ' + p.stan };
      const h0 = m.hp, H0 = HITY; let k = 0; const N = 60 * (o.cap || 240); for (; k < N && p.stan === 'walka' && !S.koniec; k++) { if (k % (o.bot === 'czlek' ? 22 : 8) === 0) { ruch('zyje', zasB()); if (o.bot === 'czlek' && random() < .22) { const a = random() * 2 * PI; ster.x = cos(a); ster.y = sin(a); } } if (o.pol === 'sw' && gromStop()) ster.x = ster.y = 0; krok(DT); if (o.niesm) m.hp = m.max; if (k % 600 === 599) await oddech_(); }
      rb.a.push([+(k / 60).toFixed(1), HITY - H0, m.hp, p.boss ? 1 : 0, PDR.egz.zab]); for (const q of S.monety) { S.ile += q.ile * (1 + rz('mon') / 100); } S.monety = []; S.ile = Math.round(S.ile); ster.x = ster.y = 0;
      if (m.pada) { zab = 1; break; } if (k >= N) { zab = 2; break; }
      if (!p.boss) S.koniec = 0; 
    }
    if (zab) return { log, wyg: 0, bio, cz: zab === 2 ? 1 : 0, zab: S.zab, pkt: Egz.punkty(PDR.egz) };
    PDR.egz.nast = 1; PDR.prz = przedmioty; PDR.ile = S.ile; PDR.egz.hp = S.mag.hp; s = PDR; Egz.nastepny(s); await oddech_();
  } return { log, wyg: 1, pkt: Egz.punkty(s.egz) };
}
const gromStop = () => { for (let i = 0; i < PDR.roz; i++) { const R = reR(i); if (R && R.nazwa === 'Grom' && (S.kom?.[i]?.l || 0) > 2) return 1; } return 0; }; // rozumny gracz staje, gdy Grom jest naładowany
const zasB = () => { let z = 330; for (let i = 0; i < PDR.roz; i++) { const k = PDR.r[i]; if (k && !reR(i)) z = min(z, W[k].wiazka ? ZAS_NICI : W[k].promien || 330); } return z * (1 + rz('zasieg') / 100); };
const KOMBI = Object.values(REAKCJE), WAGA = o => o.waga || 1;
function wynikK(f, pula) { // najlepsze przypisanie różdżek do par kości: [wartość, [r0,r1,r2], ile comb]
  const pary = [[f[0], f[1]], [f[0], f[2]], [f[1], f[2]]], n = PDR.roz; let naj = [-1]; const u = [...new Set(pula.filter(Boolean))], bez = egz('bezcomb');
  const rek = (i, r, w, c) => { if (i === n) { if (w > naj[0]) naj = [w, [...r], c]; return; } const ok = !bez && pary[i].every(Boolean) ? KOMBI.filter(R => (R.a === pary[i][0] && R.b === pary[i][1] || R.b === pary[i][0] && R.a === pary[i][1]) && u.includes(R.k) && !r.includes(R.k)) : []; for (const R of ok) rek(i + 1, [...r, R.k], w + 1, c + 1); if (!ok.length || i < n - 1) rek(i + 1, [...r, null], w, c); };
  rek(0, [], 0, 0); const r = naj[1]; const wolne = u.filter(k => !r.includes(k)).sort((a, b) => SILNE.indexOf(a) - SILNE.indexOf(b)); for (let i = 0; i < n; i++) r[i] ??= wolne.shift() || u[0]; return naj;
}
const SILNE = ['swiatlo', 'natura', 'kamien', 'ogien', 'wiatr', 'piorun', 'zimno', 'woda', 'trucizna', 'smierc'];
function planRzutow(d, pula, rz_, od) { // wartość oczekiwana przy rz_ rzutach, z trzymaniem kości
  const n = d.length, S_ = 6 ** n, V0 = new Float64Array(S_), roz_ = s => d.map((q, j) => q.f[floor(s / 6 ** j) % 6]); for (let s = 0; s < S_; s++) { const f = roz_(s); V0[s] = wynikK([f[0], f[1], f[2]], pula)[0]; }
  const V = [V0]; for (let r = 1; r <= rz_; r++) { const P = V[r - 1], sr = []; for (let m = 0; m < 1 << n; m++) { const a = new Float64Array(S_).fill(NaN); sr.push(a); } const sred = (s, m) => { let b = s; for (let j = 0; j < n; j++) if (m >> j & 1) b -= (floor(s / 6 ** j) % 6) * 6 ** j; if (!isNaN(sr[m][b])) return sr[m][b]; let su = 0, il = 0; const rek = (j, x) => { if (j === n) { su += P[x]; il++; return; } if (m >> j & 1) for (let g = 0; g < 6; g++) rek(j + 1, x + g * 6 ** j); else rek(j + 1, x); }; rek(0, b); return sr[m][b] = su / il; };
    const N = new Float64Array(S_); for (let s = 0; s < S_; s++) { let b = P[s]; for (let m = 1; m < 1 << n; m++) b = max(b, sred(s, m)); N[s] = b; } N.sred = sred; V.push(N); } return V;
}
function stolBot(pol) {
  const K = PDR.kosci, v = Stolik.v, d = K.d.slice(0, PDR.ob), pula = [...PDR.r.slice(0, PDR.roz), ...K.los], sw = pol === 'sw'; let rzuty = v.rz0; const far = v.sloje.flatMap(q => Array(1 + (q.kr || 0)).fill(q.r));
  if (sw && !egz('bezcomb')) { const w1 = () => { const V = planRzutow(d, pula, 1); let a = 0; for (const x of V[0]) a += x; return a / V[0].length; }; for (const r of far) { let naj = w1(), g_ = null; for (const q of d) for (let i = 0; i < 6; i++) { const b = q.f[i]; if (b === r) continue; q.f[i] = r; const x = w1(); if (x > naj + 1e-6) { naj = x; g_ = [q, i]; } q.f[i] = b; } if (g_) g_[0].f[g_[1]] = r; } }
  else if (!sw) for (const r of far) if (random() < .8) d[floor(random() * d.length)].f[floor(random() * 6)] = r;
  const n = d.length; for (const q of d) q.g = floor(random() * 6);
  if (sw && !egz('bezcomb')) { rzuty--; const V = planRzutow(d, pula, rzuty); for (; rzuty > 0; rzuty--) { let s = 0; d.forEach((q, j) => { s += q.g * 6 ** j; }); const P = V[rzuty - 1]; let b = P[s], bm = 0; for (let m = 1; m < 1 << n; m++) { const x = V[rzuty].sred(s, m); if (x > b + 1e-9) { b = x; bm = m; } } if (!bm) break; d.forEach((q, j) => { if (bm >> j & 1) q.g = floor(random() * 6); }); } }
  const f = d.map(q => q.f[q.g]); let c = 0; if (sw) { const w = wynikK([f[0], f[1], f[2]], pula); for (let i = 0; i < PDR.roz; i++) PDR.r[i] = w[1][i]; c = w[2]; } else { const l = tasuj([...new Set(pula.filter(Boolean))]); for (let i = 0; i < PDR.roz; i++) if (random() < .6 && l.length) { const k = l.pop(); if (!PDR.r.includes(k)) PDR.r[i] = k; } }
  PDR.m = [0, 1, 2].map(j => f[j] || null); const KO = i => i < 3 ? [2, 3] : [1, 2]; let ud = egz('bezmlota') ? 0 : 1 + rz('mlot'); const mie = i => i < 3 ? 'r' + i : 'm' + (i - 3), otw = i => i < 3 ? i < PDR.roz : i - 3 < PDR.ob; K.ud ||= {};
  for (; ud > 0; ud--) { const l = [0, 1, 2, 3, 4, 5].filter(i => otw(i) && (K.ud[mie(i)] || 0) < KO(i)[0] + KO(i)[1]); if (!l.length) break; let i = l[floor(random() * l.length)]; if (sw) { const brak = i => { const u = K.ud[mie(i)] || 0, [a, b] = KO(i); return u < a ? a - u : a + b - u; }; i = l.sort((a, b) => brak(a) - brak(b) || (reakcjeU({ r: PDR.r, m: PDR.m })[b] ? 1 : 0) - (reakcjeU({ r: PDR.r, m: PDR.m })[a] ? 1 : 0))[0]; } K.ud[mie(i)] = (K.ud[mie(i)] || 0) + 1; }
  return { c, f: f.join() };
}
const WART = { sila: 1, reak: .8, tempo: 1.1, zasieg: .5, krok: .5, zycie: 9, unik: 1.1, kule: .4, kryt: 2, reakZ: .3, boss: .4, pelny: .5, ranny: .4, bieg: .7, stoj: .3, pierw: .2, skok: 10, drugi: .9, powal: 14, ratuje: 9, blok: 13, stop: 6, niet: 9, farby: 16, krople: 22, rzuty: 16, mlot: 16, zywioly: 9, totem: 25, slad: 14, wyb: 12, trut: 2, zar: 2, mroz: .1, pchn: .6, kolce: .1 }, ODW = { proca: 20, bomba: 60, piorun: 45, meteor: 100, szCzar: 30, krew: 120, kocyk: 30 };
function kupBot(pol, p) {
  const ko = [], sw = pol === 'sw', c0 = max(5, Math.round((Kom.jest(PDR) ? 100 : 26 + 4 * PDR.egz.f) * (1 + egz('cena') / 100))); PDR.kup ||= Kupcy.losuj(); let gry = Kom.jest(PDR) ? 99 : max(1, 3 + egz('gier')), dar = rz('darmo'); while (gry-- > 0) { const c = dar-- > 0 ? 0 : c0; if (S.ile < c) break; S.ile -= c; PDR.zet += sw ? 6 + floor(random() * 5) : 3 + floor(random() * 5); }
  Kupcy.otworz(p); const st = PDR.skl[kluczM(p)]; Kupcy.schowaj(); tryb = 'gra'; const CE = [0, 3, 4, 6, 8, 10, 12], ocen = k => { const e = RZECZY[k][3], lv = lvR(k); let w = 0; for (const [n, t] of Object.entries(e)) { const a = t[lv], b = lv ? t[lv - 1] : 0; w += ODW[n] ? ODW[n] / a - (b ? ODW[n] / b : 0) : (WART[n] || 0) * (a - b); } const o = wMiejscu(GDZIE[k]); if (o && o !== k) { const l2 = lvR(o); for (const [n, t] of Object.entries(RZECZY[o][3])) w -= ODW[n] ? ODW[n] / t[l2 - 1] : (WART[n] || 0) * t[l2 - 1]; } return w; };
  for (let i = 0; i < 6; i++) { const l = st.pol.filter(k => k && CE[RZAD[k]] <= PDR.zet && (!sw || ocen(k) > 0)); if (!l.length) break; const k = sw ? l.sort((a, b) => ocen(b) / CE[RZAD[b]] - ocen(a) / CE[RZAD[a]])[0] : l[floor(random() * l.length)], lv = lvR(k); PDR.zet -= CE[RZAD[k]]; if (lv) zmienZycie(() => { PDR.prp[k] = lv + 1; }); else zaloz(k); st.pol[st.pol.indexOf(k)] = null; ko.push(k + (lv + 1)); } return ko.join(' ');
}
const SCEN = { las: [0, ['slime', 'slime', 'ropucha', 'grzyb', 'grzyb', 'slime'], 1500], lasB: [0, ['krolowa'], 3000], jas: [2, ['troll', 'pajak', 'pajak', 'nietoperz', 'troll', 'pajak'], 1500], jasB: [2, ['kroltroli'], 3000], sw: [4, ['zbroja', 'zbroja', 'astrolab', 'gargulec'], 1500], cm: [3, ['szkielet', 'szkielet', 'widmo', 'nagrobek', 'szkielet'], 1500] };
async function dps() { const wyn = {}; try { $('start').hidden = true; window.requestAnimationFrame = () => 0; pokazKoniec = () => { tryb = 'koniec'; };
  for (const sc of JOB.sc) { const [kr, gr, hp] = SCEN[sc], s = Egz.nowy({ p: 'kichot', l: 0, w: null, z: 'x' }); s.kr = kr; s.egz.ko = [kr, ...[0, 1, 2, 3, 4].filter(q => q !== kr)]; Egz.przelicz(s); await podroz(s); pauza = true; efE = {}; Egz._.ef; for (const k in Egz._.ef) delete Egz._.ef[k];
    const suma = gr.reduce((a, n) => a + M[n].hp, 0);
    for (const u of JOB.u) for (let r = 0; r < JOB.r; r++) { // u: [różdżka, kość, kość, poziom]
      const l3 = JOB.trzy; PDR.r = [u[0], null, null]; PDR.m = [u[1], u[2], null]; PDR.roz = 1; PDR.ob = 3; PDR.mie = { r0: u[3] || 0, m0: u[3] || 0, m1: u[3] || 0 }; przedmioty = []; PDR.nr = 2; graj(2); const p = S.mapa[0].nr === 2 ? S.mapa[0] : S.mapa[S.nr]; p.fale = [gr]; p.hpM = hp / suma; p.hpB = hp / suma; p.kaluze = 0; pauza = true; ster.x = ster.y = 0; let n = 0; for (; n < 1200 && !S.wrogowie.some(zywy); n++) krok(DT);
      let k = 0; HITY = 0; for (; k < 60 * 150; k++) { if (k % 8 === 0) ruch('zyje', zasB()); if (gromStop()) ster.x = ster.y = 0; krok(DT); S.mag.hp = S.mag.max; if (S.wrogowie.every(w => w.pada)) break; if (k % 1200 === 1199) await oddech_(); } (wyn[[sc, ...u].join('|')] ??= []).push([+(k / 60).toFixed(1), HITY]); await oddech_(); S.koniec = 0; }
    await post(JOB.n + '_cz.json', wyn); }
  await post(JOB.n + '.json', wyn); } catch (x) { await post(JOB.n + '.json', { blad: String(x.stack || x), wyn }); } }
(async () => {
  while (typeof S === 'undefined' || !S || $('ladowanie') && !$('ladowanie').hidden) await new Promise(r => setTimeout(r, 300)); await new Promise(r => setTimeout(r, 500));
  if (JOB.typ === 'dps') return dps();
  const wyn = [], T0 = performance.now(); try { $('start').hidden = true; window.requestAnimationFrame = () => 0; pokazKoniec = () => { tryb = 'koniec'; }; for (let i = 0; i < JOB.ile; i++) { const t = performance.now(); const w = await calyEgz({ ...JOB, z: JOB.n + '_' + i }); w.s = Math.round((performance.now() - t) / 1000); w.p = JOB.p; w.l = JOB.l; w.pol = JOB.pol; w.kl = PDR.egz.kl; wyn.push(w); await post(JOB.n + '_cz.json', wyn); } await post(JOB.n + '.json', wyn); } catch (x) { await post(JOB.n + '.json', { blad: String(x.stack || x), wyn }); }
})();
