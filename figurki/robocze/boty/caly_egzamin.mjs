import fs from 'node:fs';
export default async ({ev,foto,zz})=>{
 await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url),'utf8')+';store.set("fig_egzamin","1");window.requestAnimationFrame=()=>0;1');
 const L=(process.env.KTO||'').split(',').filter(Boolean), P=L.length?L:JSON.parse(await ev(`JSON.stringify(Object.keys(BRAK))`)); console.log(P.join(' '));
 for(const p of P){ await ev(`window.__wyn=null;bledy.length=0;window.zaciety=0;(async()=>{const s=Egz.nowy({p:'${p}',l:0,w:null,z:'t1'});s.egz.nast=1;Egz.nastepny(s);$('start').hidden=true;$('egz').hidden=true;pauza=false;await podroz(s);pauza=true;window.start0=JSON.stringify([PDR.runy,PDR.r,PDR.roz,PDR.ob,PDR.kosci.kub.length,PDR.kosci.pol]);return bieg(null,0,{lim:${process.env.LIM||260},niesm:1,slabi:.2,co:12,slepy:.5,zet:7,limWalki:200,stol:2})})().then(r=>window.__wyn=r,e=>window.__wyn={wyj:String(e.stack||e).slice(0,600)});1`);
  let r=null; for(let i=0;i<300&&!r;i++){ await zz(400); r=await ev(`window.__wyn&&JSON.stringify(__wyn)`); }
  const w=JSON.parse(r||'{"brak":1}'); console.log('\n##',p,await ev('window.start0'),'tryb',await ev(`tryb+' egz '+PDR.egz.f+' nr '+S.nr`),JSON.stringify({...w,log:0,sila:0,hits:0,czasy:0,czas:0}).slice(0,500)); console.log((w.log||[]).join('\n')); console.log('czary ze środka', await ev(`JSON.stringify(window.czarow||{})`)); await foto(p); }
}
