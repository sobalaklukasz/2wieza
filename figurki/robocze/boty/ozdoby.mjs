// Autor, 2027-01-01: rzeczy postawione ręką (kozioł z kłodą, pieniek, skrzynie, anioł…) najwyżej jedna na arenę i nigdy blisko siebie.
import fs from 'node:fs';
export default async ({ ev }) => {
  await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url), 'utf8') + ';1'); let zle = 0;
  for (const kr of [0, 1, 2, 3, 4]) { const [n, odl, razem, puste] = JSON.parse(await ev(`(async()=>{let n=0,d=1e9,r=0,pu=0;for(let s=1;s<=4;s++){__ziarno(s*77);await podroz(stanU(${kr},0,['ogien'],[]));const w=[];for(const p of S.mapa){const o=p.las.flatMap(k=>k.oz),l=o.filter(q=>Areny.JEDNA.test(q.n));n=Math.max(n,l.length);r+=l.length;if(!o.length&&!p.final)pu++;w.push(...l)}for(const a of w)for(const b of w)if(a!==b)d=Math.min(d,Math.hypot(a.x-b.x,a.y-b.y))}return JSON.stringify([n,d,r,pu])})()`));
    const ok = n <= 1 && odl > 690 && !puste && (kr === 2 || razem > 0); if (!ok) zle++; console.log(ok ? 'ok ' : 'ZLE', 'kraina', kr, 'najwięcej na arenie', n, 'najbliżej siebie', Math.round(odl), 'razem', razem, 'aren bez niczego dookoła', puste); }
  console.log(zle ? 'OZDOBY ŹLE' : 'WSZYSTKO DOBRZE ozdoby');
};
