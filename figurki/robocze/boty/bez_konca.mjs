import fs from 'node:fs';
export default async ({ev,foto,zz})=>{
 await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url),'utf8')+';1');
 await ev(`(async()=>{const s=stanNa(4,8);s.roz=3;s.koniec=1;s.kr=4;s.nr=0;delete s.test;PDR=s;przedmioty=[...s.prz];store.set('fig_podroz',JSON.stringify(s));$('start').hidden=true;await Dalej.graj();})()`); await zz(2500);
 console.log(await ev(`JSON.stringify([PDR.dal.n,PDR.kr,tryb,S.mapa.length,PDR.kosci.kub.length])`)); await foto('0start');
 await ev(`window.__wyn=null;window.requestAnimationFrame=()=>0;bieg(null,0,{lim:${process.env.LIM||1500},niesm:1,slabi:.02,co:12,slepy:.5,zet:7,limWalki:200}).then(r=>window.__wyn=r,e=>window.__wyn={wyj:String(e.stack||e).slice(0,800)});1`);
 let r=null,n0=0; for(let i=0;i<900&&!r;i++){ await zz(500); r=await ev(`window.__wyn&&JSON.stringify(__wyn)`); const n=await ev(`PDR&&PDR.dal?PDR.dal.n:0`); if(n!==n0){n0=n;console.log(i/2+'s kraina',n,await ev(`JSON.stringify([krW(),S.mapa.map(p=>p.boss?'B'+p.fale[0].length:p.kupiec?'K':p.ognisko?'S':'A').join('')])`))} if(n>=(+process.env.DO||10)) break; }
 const w=JSON.parse(r||'{}'); console.log(JSON.stringify({...w,log:0,sila:0,czasy:0},null,0).slice(0,900)); console.log((w.log||[]).join('\n'));
 console.log(await ev(`JSON.stringify([PDR.dal,PDR.kosci.pol.length,PDR.ulO,S.nr,tryb,PDR.r,PDR.mie]).slice(0,900)`)); await foto('kon');
}
