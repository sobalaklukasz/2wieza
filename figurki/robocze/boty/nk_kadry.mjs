// Zdjęcia krok po kroku jednego ataku, mechaniki albo miejsca w nowej krainie: KTORA=kopalnia KADRY=C:/…/kadry.js [TYLKO=a,b] [EN=1] [HP=1] W=390 H=700 node foto.mjs <folder repo> <początek nazw zdjęć> <ten plik>
// kadry.js: tablica [{ n: 'nazwa', nr: 2, przed: 'kod', klatka: 'kod', t: [.3, .7, 1.1], czary: 1 }]. nr: miejsce 0-5; przed: raz, gdy walka już trwa; klatka: przed każdą klatką (i: numer klatki od „przed”); t: chwile zdjęć w sekundach od „przed”; czary: 1, gdy mag ma strzelać (zwykle przeszkadza).
// W kodzie są: m (mag), p (miejsce), st (Nk.st), usun() (żadnych potworów i fal), daj('klucz', x, y) (potwór już wylądował i jest gotowy). Mag nie ginie. HP=1: wypisuje życie potworów w procentach. Przykład: nk_kadry_kopalnia.js
import fs from 'node:fs';
export default async ({ ev, foto, zz }) => {
  const { KTORA = 'kopalnia', KADRY, TYLKO, EN, HP } = process.env, l = JSON.parse(await ev(`JSON.stringify(${fs.readFileSync(KADRY, 'utf8')})`));
  await ev(`window.requestAnimationFrame=()=>0;$('start').hidden=true;window.bezCzarow=()=>{PDR.r=[null,null,null];PDR.m=[null,null,null];S.duszki=[];S.kulki=S.kulki.filter(k=>k.kto)};${EN ? "ustawJezyk('en');" : ''}1`);
  for (const q of l) {
    if (TYLKO && !TYLKO.split(',').includes(q.n)) continue; const cz = q.czary ? '' : 'bezCzarow();';
    await ev(`pauza=false;window.gotowe=0;Nk.graj('${KTORA}',${q.nr}).then(()=>{window.gotowe=1},e=>{window.gotowe='ŹLE '+e.stack});1`); let g = 0; for (let i = 0; i < 160 && !g; i++) { await zz(200); g = await ev('window.gotowe'); } if (g !== 1) { console.log(g || 'ŹLE nie wczytało się'); return; } await zz(300);
    console.log(q.n, await ev(`pauza=true;(()=>{window.__ziarno(${q.z || 5});for(let i=0;i<900&&S.mapa[S.nr].stan!=='walka'&&S.mapa[S.nr].fale.length;i++){S.mag.max=S.mag.hp=99;${cz}krok(1/60);if(i%4===0)rysuj()}for(let i=0;i<6;i++)krok(1/60);for(let i=0;i<30;i++)rysuj();const m=S.mag,p=S.mapa[S.nr],st=Nk.st;S.napisy=[];window.usun=()=>{S.wrogowie=[];p.fala=p.fale.length;p.przerwa=99};window.daj=(k,x,y)=>{wrog(k,x,y,0);const w=S.wrogowie[S.wrogowie.length-1];w.t=.5;w.nowy=0;return w};${q.przed || ''};return p.stan+' '+S.wrogowie.map(w=>w.k)})()`));
    let t0 = 0; for (const t of q.t) { const r = await ev(`(()=>{const m=S.mag,p=S.mapa[S.nr],st=Nk.st;for(let i=${Math.round(t0 * 60)};i<${Math.round(t * 60)};i++){m.max=m.hp=99;${cz}${q.klatka || ''};krok(1/60);if(i%3===0)rysuj()}rysuj();return S.wrogowie.map(w=>w.k+' '+Math.round(100*w.hp/w.max)).join(', ')})()`); t0 = t; await foto(q.n + '_' + t); if (HP) console.log(t, r); }
  }
};
