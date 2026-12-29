// Ile trafień dostaje bot na każdej arenie krainy (nieśmiertelny, 4 przejścia). KR=0..4, SL i CO: średni .35 10, słaby .6 16. Uruchamia się przez foto.mjs jak inne scenariusze.
import fs from 'node:fs';
export default async({ev})=>{ const e=process.env; await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url),'utf8')+';window.requestAnimationFrame=()=>0;1');
 const kr=+e.KR; const r=JSON.parse(await ev(`(async()=>{const o=[];for(let i=0;i<4;i++)o.push(await bieg(${kr||-1},0,{lim:4000,niesm:1,slepy:${e.SL},co:${e.CO},stop:'kraina',kup:1,limWalki:400}));return JSON.stringify(o)})()`));
 const s={}; for(const x of r){ const c=x.czasy||x.czas||{}; for(const k of new Set([...Object.keys(c),...Object.keys(x.hits)])) (s[k]??=[]).push([x.hits[k]||0,Math.round(c[k]||0)]); }
 console.log('WYN',e.N,'kr',kr,Object.entries(s).map(([k,l])=>k+': '+(l.reduce((a,b)=>a+b[0],0)/r.length).toFixed(1)+' tr / '+(l.reduce((a,b)=>a+b[1],0)/r.length).toFixed(0)+' s').join(' | '), 'ok', r.filter(x=>x.ok).length); }
