// Nić śmierci we dwóch: gospodarz ma różdżkę śmierci, gość nie. U gospodarza gra pełnym głosem, u gościa ciszej, w pauzie i po rozłączeniu milknie: node duo.mjs <folder> <zdjęcia> dzwieki_duo.mjs (dźwięk w tej próbie stoi, więc sprawdza się to, czego gra chce)
import { polacz, boty } from './dwa_boty.mjs'; import { sedzia } from './palec.mjs';
export default async q => {
  const { evA, evB, zz } = q, ok = sedzia(); await polacz(q); await boty(q, { n: 3, on: 1, niesm: 1 });
  const ROZ = r => `window.roz_=setInterval(()=>{if(PDR&&S&&S.mag){for(let i=0;i<PDR.r.length;i++)if(PDR.r[i])PDR.r[i]='${r}'}},60);window.chc_={};setInterval(()=>{if(!S||!S.egz&&!S.mapa)return;const c=Dzwieki.chce();chc_[c]=(chc_[c]||0)+1;const zly=tryb!=='gra'&&c;if(zly)chc_.zle=(chc_.zle||0)+1;window.raz_=window.raz_||0;if(c)raz_++},30);1`;
  await evA(ROZ('smierc')); await evB(ROZ('ogien')); let a = {}, b = {}; for (let i = 0; i < 200; i++) { await zz(500); a = JSON.parse(await evA('JSON.stringify(chc_)')); b = JSON.parse(await evB('JSON.stringify(chc_)')); if (a[1] > 60 && b[0.6] > 60) break; }
  ok(a[1] > 60, 'gospodarz słyszy swoją nić ' + JSON.stringify(a)); ok(b[0.6] > 60 && !b[1], 'gość słyszy cudzą, ciszej ' + JSON.stringify(b)); ok(!a.zle && !b.zle, 'na innych ekranach cisza');
  let p = 0; for (let i = 0; i < 100 && !p; i++) { p = await evB(`(()=>{if(Dzwieki.chce()!==.6)return 0;otworzPauze();const c=Dzwieki.chce(),t=tryb;zamknijPauze();return t==='pauza'&&c===0?1:2})()`); if (!p) await zz(100); } ok(p === 1, 'pauza gościa: cisza ' + p);
  await evA('Siec.koniec();1'); await zz(1500); ok(!(await evB('Dzwieki.chce()')), 'po rozłączeniu cisza'); ok.koniec('dzwieki_duo');
};
