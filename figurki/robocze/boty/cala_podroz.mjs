import fs from 'node:fs';
export default async ({ev,foto,zz})=>{
 const [kr,nr,sl]=(process.env.OD||'-1,0,.25').split(',').map(Number);
 await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url),'utf8')+';1');
 await ev(`window.__wyn=null;window.requestAnimationFrame=()=>0;$('start').hidden=true;bieg(${kr},${nr},{lim:${process.env.LIM||4000},niesm:1,slabi:${sl},co:12,slepy:.5,zet:7,limWalki:200}).then(r=>window.__wyn=r,e=>window.__wyn={wyj:String(e.stack||e).slice(0,800)});1`);
 let r=null; for(let i=0;i<2400&&!r;i++){ await zz(500); r=await ev(`window.__wyn&&JSON.stringify(__wyn)`); if(i%60===59) console.log(i/2+'s', await ev(`JSON.stringify([PDR&&PDR.kr,S&&S.nr,tryb,S&&S.mapa[S.nr]&&S.mapa[S.nr].stan])`)); }
 const w=JSON.parse(r||'{}'); console.log(JSON.stringify({...w,log:0,sila:0},null,0).slice(0,2500)); console.log((w.log||[]).join('\n')); console.log('czary ze środka', await ev(`JSON.stringify(window.czarow||{})`));
 await foto('kon');
}
