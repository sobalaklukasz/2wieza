// Zdjęcia jednej nowej krainy: KTORA=kopalnia NRS=1,2,3,5 T=2,4,6,9 [F='kod w każdej klatce'] [BOT=1] W=390 H=700 node robocze/boty/foto.mjs <folder repo> <początek nazw zdjęć> <ten plik>
// NRS: miejsca (0 stół, 1-3 areny, 4 stół, 5 boss), T: po ilu sekundach zdjęcie, F: np. "S.mag.x=S.mapa[S.nr].tr[0].x", BOT: mag sam walczy i chodzi (bez tego stoi). Mag nie ginie. PLIK: plik krainy spoza gry (np. próbny).
import fs from 'node:fs';
export default async ({ ev, foto, zz }) => {
  const { KTORA = 'probna', NRS = '1,2,3,5', T = '2,4,6,9', F = '', BOT, PLIK } = process.env, plik = PLIK || (KTORA === 'probna' ? new URL('nk_probna.js', import.meta.url) : '');
  await ev(fs.readFileSync(new URL('cala_podroz.js', import.meta.url), 'utf8') + `;window.requestAnimationFrame=()=>0;$('start').hidden=true;1`); if (plik) await ev(fs.readFileSync(plik, 'utf8') + ';1'); if (process.env.EN) await ev(`ustawJezyk('en');1`);
  await ev(`window.graj1=async sek=>{pauza=true;if(${BOT ? 1 : 0})await bieg(null,0,{lim:sek,niesm:1,co:12,slepy:.3,stop:'kraina'});else for(let i=0;i<sek*60&&tryb==='gra';i++){S.mag.max=S.mag.hp=99;${F};krok(1/60);if(i%3===0)rysuj();if(i%60===59)await new Promise(r=>setTimeout(r,0))}for(let i=0;i<8&&tryb==='gra';i++)rysuj()};1`);
  for (const nr of NRS.split(',').map(Number)) {
    await ev(`pauza=false;window.gotowe=0;Nk.graj('${KTORA}',${nr}).then(()=>{window.gotowe=1},e=>{window.gotowe='ŹLE '+e.stack});1`); let g = 0; for (let i = 0; i < 120 && !g; i++) { await zz(250); g = await ev('window.gotowe'); } if (g !== 1) { console.log(g || 'ŹLE nie wczytało się'); return; } await zz(500);
    let t0 = 0; for (const t of T.split(',').map(Number)) { await ev(`graj1(${t - t0}).then(()=>1)`); t0 = t; await foto(`${nr}_${t}`); }
    console.log(nr, await ev(`JSON.stringify({stan:S.mapa[S.nr].stan,wr:S.wrogowie.map(w=>w.k+' '+Math.round(w.hp)),tryb,st:S.nk&&S.nk.st,bledy})`).catch(e => e.message));
  }
};
