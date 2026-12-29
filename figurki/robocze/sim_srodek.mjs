// Środek kręgu karmiony trzema runami (wielki czar): ile jest różnych czarów i czy wybór run pod środek kłóci się z combami.
// node sim_srodek.mjs [ile losowań]. Nic nie zmienia w grze. Lista comb przepisana z reakcje.js.
const EL = 'ogien piorun natura woda trucizna zimno kamien swiatlo smierc wiatr'.split(' '); // kolejność poznawania w Podróży
const COMBA = 'ogien kamien woda;ogien natura natura;piorun woda woda;piorun swiatlo wiatr;natura trucizna woda;natura ogien ogien;zimno trucizna woda;zimno swiatlo swiatlo;woda ogien ogien;woda piorun piorun;trucizna ogien wiatr;trucizna natura smierc;swiatlo zimno zimno;swiatlo smierc smierc;smierc natura piorun;smierc kamien kamien;kamien ogien ogien;kamien wiatr zimno;wiatr piorun woda;wiatr trucizna trucizna'
  .split(';').map(s => { const [k, ...r] = s.split(' '); return { k, r: r.sort().join('+') }; });
const para = (a, b) => [a, b].sort().join('+'), N = +process.argv[2] || 20000;
const trojki = l => { const o = []; for (let a = 0; a < l.length; a++) for (let b = a; b < l.length; b++) for (let c = b; c < l.length; c++) o.push([l[a], l[b], l[c]]); return o; };
const rodzaj = t => new Set(t).size; // 3: trzy różne, 2: para, 1: trzy takie same
// Trzy runy w kręgu to zawsze trzy pary (każda para karmi jedną różdżkę), więc kolejność run nie ma znaczenia. To samo combo liczy się raz.
function comba(t, znane = EL) {
  const p = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => COMBA.filter(c => c.r === para(t[a], t[b]) && znane.includes(c.k)).map(c => c.k + ':' + c.r)); let naj = 0;
  for (const a of [null, ...p[0]]) for (const b of [null, ...p[1]]) for (const c of [null, ...p[2]]) { const l = [a, b, c].filter(Boolean); if (new Set(l).size === l.length) naj = Math.max(naj, l.length); } return naj;
}
const T = trojki(EL), pr = (a, b) => Math.round(100 * a / b) + '%';
console.log('1. ILE JEST CZARÓW'); console.log('   zestawów trzech run:', T.length, '| trzy różne:', T.filter(t => rodzaj(t) === 3).length, '| para i jedna:', T.filter(t => rodzaj(t) === 2).length, '| trzy takie same:', T.filter(t => rodzaj(t) === 1).length);
{ const s = trojki(EL.flatMap(k => [1, 2, 3].map(l => k + l))).length; console.log('   z siłami I-III:', s, '| do zrobienia w kodzie: 10 czarów w 3 wielkościach, reszta to składanie'); }
console.log('   ile zestawów zna gracz po kolei:', EL.map((_, i) => i + 1).filter(n => n > 3).map(n => `${n} żywiołów: ${trojki(EL.slice(0, n)).length}`).join(', '));

console.log('2. ILE COMB DA SIĘ UŁOŻYĆ Z KAŻDYM ŚRODKIEM (różdżki dowolne)'); const wyn = T.map(t => ({ t, c: comba(t), r: rodzaj(t) }));
for (const [r, n] of [[3, 'trzy różne'], [2, 'para i jedna'], [1, 'trzy takie same']]) { const l = wyn.filter(w => w.r === r); console.log('   ' + n.padEnd(16), [3, 2, 1, 0].map(c => `${c} comb: ${String(l.filter(w => w.c === c).length).padStart(2)}`).join('  '), '(z', l.length + ')'); }
const t3 = wyn.filter(w => w.c === 3), t2 = wyn.filter(w => w.c >= 2); console.log('   środki z trzema combami:', t3.length, '=', t3.map(w => w.t.join('+')).join(' | ')); console.log('   środki z co najmniej dwoma:', t2.length, `(${pr(t2.length, T.length)})`);
console.log('   żywioł: najwięcej comb, gdy w środku jest go jeden / dwa / trzy'); for (const k of EL) console.log('    ', k.padEnd(9), [1, 2, 3].map(n => Math.max(...wyn.filter(w => w.t.filter(q => q === k).length === n).map(w => w.c))).join(' / '));

console.log('3. CZY TO DECYZJA (losowa półka i to, co leży w kręgu)'); let z = 1; const los = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// gracz ma w sumie n żywiołów z z znanych: trzy idą do run, trzy do różdżek (różdżka też zużywa żywioł)
function ocen(mam, zn) { const ile = {}; for (const k of mam) ile[k] = (ile[k] || 0) + 1; const o = [];
  for (const t of trojki(Object.keys(ile))) { const il = { ...ile }; let ok = 1; for (const k of t) if (--il[k] < 0) ok = 0; if (!ok) continue;
    const p = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => COMBA.filter(c => c.r === para(t[a], t[b]) && il[c.k] > 0)); let naj = 0;
    for (const a of [null, ...p[0]]) for (const b of [null, ...p[1]]) for (const c of [null, ...p[2]]) { const l = [a, b, c].filter(Boolean), zu = {}; if (new Set(l).size !== l.length) continue; if (l.some(q => (zu[q.k] = (zu[q.k] || 0) + 1) > il[q.k])) continue; naj = Math.max(naj, l.length); }
    o.push({ t, c: naj, r: rodzaj(t) }); } return o; }
for (const [n, zn, op] of [[7, 5, 'stół 5-6'], [9, 6, 'stół 7-8'], [12, 8, 'stół 10'], [15, 10, 'koniec']]) { let nc = 0, rown = 0, jeden = 0, wol = 0, str = 0, bez = 0, tr = 0, ile = 0;
  for (let i = 0; i < N / 10; i++) { const mam = Array.from({ length: n }, () => EL[Math.floor(los() * zn)]), o = ocen(mam, zn), m = Math.max(...o.map(q => q.c)), l = o.filter(q => q.c === m); nc += m; rown += l.length; if (l.length === 1) jeden++;
    const ul = EL[Math.floor(los() * zn)], zUl = o.filter(q => q.t.filter(k => k === ul).length >= 2); if (zUl.length) { ile++; const mu = Math.max(...zUl.map(q => q.c)); str += m - mu; if (mu === m) bez++; } const tt = o.filter(q => q.r === 1); if (tt.length) { tr++; wol += m - Math.max(...tt.map(q => q.c)); } }
  const M = Math.floor(N / 10); console.log(`   ${op} (${n} żywiołów, ${zn} znanych): najwięcej comb ${(nc / M).toFixed(2)}; różnych środków przy tej samej liczbie comb ${(rown / M).toFixed(1)}; tylko jeden możliwy ${pr(jeden, M)}`); console.log(`      chcę dwa takie same ulubione w środku: udaje się bez straty comba ${pr(bez, ile)}, średnio tracę ${(str / ile).toFixed(2)} comba; trzy takie same kosztują ${(wol / Math.max(1, tr)).toFixed(2)} comba`); }

console.log('4. SIŁA (pomiar w prawdziwej grze, 5 wrogów, moc bez ulepszeń; dawne czary ATAK z czary.js:93)'); const AT = { ogien: 601, piorun: 353, natura: 601, zimno: 139, woda: 164, trucizna: 742, swiatlo: 586, smierc: 59, kamien: 252, wiatr: 462 }, ROZ = 6202; // 11 sekund trzech różdżek z dwoma combami
const suma = t => t.reduce((a, k) => a + AT[k], 0), sr = T.reduce((a, t) => a + suma(t), 0) / T.length; console.log(`   trzy dawne czary naraz: średnio ${Math.round(sr)} = ${pr(sr, ROZ)} tego, co trzy różdżki robią w 11 s (od ${pr(Math.min(...T.map(suma)), ROZ)} do ${pr(Math.max(...T.map(suma)), ROZ)})`);
console.log(`   żeby wielki czar dawał 30% obrażeń z 11 s, dawne czary trzeba wzmocnić średnio ${(ROZ * .3 / sr).toFixed(1)} raza i wyrównać (dziś najsłabszy ${AT.smierc}, najmocniejszy ${AT.trucizna})`);
