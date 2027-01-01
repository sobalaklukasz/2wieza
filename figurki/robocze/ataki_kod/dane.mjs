import fs from 'node:fs';
export default async ({ev,zz})=>{
  await ev(fs.readFileSync(process.env.BOTY+'/cala_podroz.js','utf8')+fs.readFileSync(process.env.BOTY+'/scena.js','utf8')+';1');
  await ev(`(async()=>{window.requestAnimationFrame=()=>0;const s=stanNa(0,2);delete s.test;$('start').hidden=true;pauza=false;await podroz(s);for(let i=0;i<400&&wczytuje;i++)await new Promise(r=>setTimeout(r,25));tryb='gra';for(let i=0;i<60;i++)krok(1/60);pauza=true})()`);
  const d=await ev(`(()=>{PDR.kr=0;PDR.roz=PDR.ob=3;PDR.prz=przedmioty=[];PDR.s=[null];const o={roz:{},com:{},W:{},kap:JSON.stringify(kap()),hat:PDR.kap};
   for(const k in W){PDR.r=[k,null,null];PDR.m=[null,null,null];o.W[k]=[W[k].nazwa,W[k].kol,W[k].co,W[k].opis];o.roz[k]=[0,1,2].map(l=>{PDR.mie={r0:l,m0:l,m1:l};podglad={l};const b=moc(k,0);podglad=null;const n={};for(const q in b)if(typeof b[q]==='number')n[q]=Math.round(b[q]*100)/100;return [Ile.roz(k,l,0).replace(/<[^>]+>/g,''),LEG[k][l],n]})}
   for(const R of Object.values(REAKCJE)){PDR.r=[R.k,null,null];PDR.m=[R.a,R.b,null];o.com[R.id]=[R.nazwa,R.k,R.a,R.b,R.opis,R.opisU,[0,1,2].map(l=>{PDR.mie={r0:l,m0:l,m1:l};const c=silaR(R,0);const s=rS;rS=1;return [Math.round(c*1000)/1000,s]}),!!R.strzal,KOL_COMBO[R.nazwa]]}
   return o})()`);
  fs.writeFileSync(process.env.BOTY+'/../../../../dane.json',JSON.stringify(d,null,1));
  for(const k in d.roz)console.log(k,d.W[k].join(' | '),'\n   ',d.roz[k].map(x=>x[0]).join('\n    '),'\n   ',JSON.stringify(d.roz[k][0][2]),'\n   ',JSON.stringify(d.roz[k][2][2])); for(const k in d.com)console.log(k,JSON.stringify(d.com[k])); console.log(d.kap,d.hat);
};
