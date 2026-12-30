// Boty, które naprawdę giną, w jednej nowej krainie, od stołu do bossa (gracze: balans.js). Najwyżej trzy przeglądarki naraz, każdy gracz w swojej:
//   KTORA=kopalnia KTO=autor ILE=8 OD=1 [LICZ='kod'] [ZM='kod'] node foto.mjs <folder repo> <cokolwiek> <ten plik>      KTO: dziecko, sredni, autor, mistrz; OD: pierwsze ziarno (po zmianie liczb brać nowe)
//   KTORA=cmentarz: stary cmentarz od czwartego miejsca, z tymi samymi różdżkami, do porównania (301 tutaj = 305 tam, 305 tutaj = 309 tam)
//   LICZ: kod przed biegami; ile('nazwa') dolicza coś na bieżącym miejscu, np. LICZ='const m0=Nk.mow;Nk.mow=(a,b,...r)=>{if(b.startsWith("Wózek"))ile("wózek w potwory");return m0(a,b,...r)}'.   ZM: zmiana liczb na próbę bez ruszania pliku
// strata: ile całych żyć kosztuje walka (przegrana w połowie liczy się jako pół); ciosy: średnio na jedną grę; boss: w którym ataku (cyfra: jego część a.f) i ile życia
import fs from 'node:fs'; const T = n => fs.readFileSync(new URL(n, import.meta.url), 'utf8');
export default async ({ ev }) => {
  const { KTORA = 'kopalnia', KTO = 'autor', ILE = '8', OD = '1', ZM = '', LICZ = '' } = process.env, st = KTORA === 'cmentarz', N = +ILE, M = {}, boss = {}; let czas = 0;
  await ev(T('cala_podroz.js') + ';1'); await ev(T('balans.js') + ';1');
  await ev(`(async()=>{${st ? '' : `await Nk.wczytaj('${KTORA}');`}store.cien=new Map();window.nkIle={};window.nkBoss={};window.ile=(n,k=1)=>{const i=PDR.kr*100+S.od+S.nr+' '+n;nkIle[i]=(nkIle[i]||0)+k};${ZM};${LICZ};
    const krokGry=krok;window.krok=dt=>{if(PDR.kr===4)throw new Error('KONIEC');if(!Logi.cios.nk){const c0=Logi.cios;(Logi.cios=(a,b,c)=>{const w=S.wrogowie.find(w=>w.m.boss);if(w){const q=(w.at?w.at.n0.replace('${KTORA}_','')+(w.at.f??''):'chodzi')+(b?'/pocisk':c?'/pole':'/dotyk')+(S.bije&&S.bije.k!==w.k?' '+S.bije.k:'');nkBoss[q]=(nkBoss[q]||0)+a}c0(a,b,c)}).nk=1}return krokGry(dt)};return 1})()`);
  for (let z = +OD; z < +OD + N; z++) {
    const r = JSON.parse(await ev(`(async()=>{window.nkIle={};window.nkBoss={};const r=await graBalans({ziarno:${z},reka:'${KTO}',glowa:'${KTO}',stan:${st ? 'stanNa(3,4)' : `Nk.stan('${KTORA}',0)`}});return JSON.stringify({...r,ile:nkIle,boss:nkBoss})})()`));
    if (r.blad && !/KONIEC/.test(r.blad)) console.log('ŹLE', z, r.blad, r.gdzie); czas += r.t || 0; for (const k in r.boss) boss[k] = (boss[k] || 0) + r.boss[k];
    for (const p of r.proby) { const q = M[p.id] ??= { s: 0, post: 0, sm: 0, t: [], c: {}, i: {} }; q.post += p.post; if (p.wyn === 's') q.sm++; else q.t.push(p.t); for (const c of p.c) { const k = c[1].replace(KTORA + '_', '') + '/' + c[3]; q.s += c[2] / p.max; q.c[k] = (q.c[k] || 0) + 1; } }
    for (const k in r.ile) { const [i, ...n] = k.split(' '), q = M[i]; if (q) q.i[n.join(' ')] = (q.i[n.join(' ')] || 0) + r.ile[k]; }
  }
  const lista = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / N).toFixed(1)).join(', '); console.log(`\n${KTORA}, ${KTO}, gier: ${N}, średnio ${Math.round(czas / N)} s`);
  for (const i in M) { const q = M[i]; console.log(`${i}  strata ${(100 * q.s / q.post).toFixed(0).padStart(3)}%  śmierci ${q.sm}  czas ${(q.t.reduce((a, b) => a + b, 0) / q.t.length).toFixed(0)} s (${Math.min(...q.t).toFixed(0)}-${Math.max(...q.t).toFixed(0)})  ciosy: ${lista(q.c)}${Object.keys(q.i).length ? ' | ' + lista(q.i) : ''}`); } console.log('boss: ' + lista(boss));
};
