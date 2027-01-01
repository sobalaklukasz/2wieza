// Monety w Przygodzie: ile boty zarabiają w każdej krainie, na co wydają i ile im zostaje. Czyta wynik z balans.mjs mierz --zapisz.
//   node zloto.mjs wynik.json [drugi.json]     drugi: do porównania, obok
import fs from 'node:fs'; const sr = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0, KR = ['Las', 'Bagno', 'Jaskinia', 'Cmentarz', 'Świątynia'], n0 = x => Math.round(x).toString(), L = (x, n = 6) => String(x).padStart(n);
for (const f of process.argv.slice(2)) {
  const W = JSON.parse(fs.readFileSync(f, 'utf8')); console.log(`\n# ${W.wer || ''} ${W.ile || ''} ${W.zmiany || ''}`);
  for (const [k, all] of Object.entries(W.kto)) {
    const B = all.filter(b => b.ok && b.zar); if (!B.length) continue; console.log(`\n${k}  (${B.length} Przygód; na końcu zostaje ${n0(sr(B.map(b => b.ile)))})`); console.log('kraina'.padEnd(11) + ['zarobił', 'targi', 'kości', 'rzeczy', 'sztuk', 'koło', 'kręceń', 'zostaje'].map(q => q.padStart(8)).join(''));
    for (let a = 0; a < 5; a++) {
      const w = x => Math.floor(x.id / 100) === a, z = B.map(b => Object.entries(b.zar).filter(([i]) => Math.floor(i / 100) === a).reduce((s, q) => s + q[1], 0)), ta = B.map(b => b.targi.filter(w)), ku = B.map(b => b.kramy.filter(w)), su = (l, f) => sr(l.map(q => q.reduce((s, x) => s + f(x), 0))), kol = x => x.kup.filter(q => q[0] === '+').length, koszt = x => { let c = x.cK, s = 0; for (let i = 0; i < kol(x); i++) { s += c; c += W.co ?? 10; } return s; };
      const ost = B.map(b => { const l = [...b.targi.filter(w).map(x => [x.id, x.z0 - x.kup]), ...b.kramy.filter(w).map(x => [x.id + .5, x.z1])].sort((p, q) => p[0] - q[0]); return l.length ? l.at(-1)[1] : 0; });
      console.log(KR[a].padEnd(11) + [n0(sr(z)), n0(su(ta, x => x.kup)), su(ta, x => x.b.length).toFixed(1), n0(su(ku, x => x.z0 - x.z1 - koszt(x))), su(ku, x => x.kup.length - kol(x)).toFixed(1), n0(su(ku, koszt)), su(ku, kol).toFixed(1), n0(sr(ost))].map(q => q.padStart(8)).join(''));
    }
    const id = [...new Set(B.flatMap(b => b.targi.map(x => x.id)))].sort((a, b) => a - b), ik = [...new Set(B.flatMap(b => b.kramy.map(x => x.id)))].sort((a, b) => a - b), q = (l, x) => l.map(b => b.find(y => y.id === x)).filter(Boolean);
    console.log('targ: ' + id.map(x => { const l = q(B.map(b => b.targi), x); return `${x}: ma ${n0(sr(l.map(y => y.z0)))} kupuje ${sr(l.map(y => y.b.length)).toFixed(1)} nic ${n0(100 * sr(l.map(y => y.b.length ? 0 : 1)))}%`; }).join(' | '));
    console.log('kupiec: ' + ik.map(x => { const l = q(B.map(b => b.kramy), x); return `${x}: ma ${n0(sr(l.map(y => y.z0)))} (rzecz ${n0(sr(l.map(y => y.cR)))}, koło ${n0(sr(l.map(y => y.cK)))}) rzeczy ${sr(l.map(y => y.kup.length - y.kup.filter(z => z[0] === '+').length)).toFixed(1)} kręci ${sr(l.map(y => y.kup.filter(z => z[0] === '+').length)).toFixed(1)} zostaje ${n0(sr(l.map(y => y.z1)))} nic ${n0(100 * sr(l.map(y => y.kup.length ? 0 : 1)))}% zle ${sr(l.map(y => y.zle)).toFixed(1)}`; }).join('\n        '));
    console.log(`na koniec: kości z targu ${sr(B.map(b => b.targi.reduce((s, x) => s + x.b.length, 0))).toFixed(1)}, rzeczy ${sr(B.map(b => b.kramy.length ? b.kramy.at(-1).prz : 0)).toFixed(1)}, kręceń ${sr(B.map(b => b.kramy.reduce((s, x) => s + x.kup.filter(z => z[0] === '+').length, 0))).toFixed(1)}`);
  }
}
