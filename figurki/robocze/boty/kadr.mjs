// Wybór kości po walce: po wzięciu pierwszej wszystkie, które jeszcze leżą, mają być całe na ekranie, razem z magiem. ILE=ile prób na miejsce.
import fs from 'node:fs'; import { sedzia } from './palec.mjs';
export default async ({ ev, foto, zz }) => {
  const ok = sedzia(), ILE = +(process.env.ILE || 2);
  await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url), 'utf8') + `;store.set('fig_czas','1');Kosci.naStole=()=>false;window.requestAnimationFrame=()=>0;$('start').hidden=true;window.kk=(n,x=0,y=0)=>{for(let i=0;i<n;i++){S.mag.hp=S.mag.max=14;ster.x=x;ster.y=y;krok(1/60)}};
    window.poza=()=>{const {w,h,s}=wid,gora=($('zycie').getBoundingClientRect().bottom||69)/s,z=(x0,x1,y0,y1)=>x0-kam.x+w/2<0||x1-kam.x+w/2>w||y0+h/2+26-kam.y<gora||y1+h/2+26-kam.y>h,m=S.mag;return[S.zdob.l.filter(o=>o.zn===undefined&&z(o.G.x-42,o.G.x+42,o.G.y-76,o.G.y+86)).length,+z(m.x-22,m.x+22,m.y-88,m.y+8)]};1`);
  let proby = 0, uciete = 0, mag = 0, bez = 0;
  const gdzie = JSON.parse(await ev(`JSON.stringify(KRAINY.flatMap((K,kr)=>K.m.map((q,nr)=>[kr,nr]).filter(([a,nr])=>K.m[nr].fale.length&&!K.m[nr].boss&&Kosci.daje(nr,K.m))))`));
  for (const [kr, nr] of gdzie) for (let i = 0; i < ILE; i++) {
    const r = JSON.parse(await ev(`(async()=>{pauza=false;await podroz(stanU(${kr},${nr},['natura','woda'],['trucizna'],{okno:0}));pauza=true;for(let i=0;i<9000&&!S.zdob;i++){S.mag.hp=S.mag.max=14;if(i%30===0)for(const w of [...S.wrogowie])if(!w.pada&&w.t>1){w.tar=0;w.hp=1;traf(w,99999,1)}krok(1/60);if(S.nr>${nr}+1)break}if(!S.zdob)return JSON.stringify('bez kości, wrogów '+S.wrogowie.length+' stan '+S.mapa[S.nr].stan);kk(260);
      const Z=S.zdob;for(let k=0;k<400&&Z.wz<1;k++){const m=S.mag,q=Z.l.filter(o=>o.zn===undefined).sort((a,b)=>odl(a.G,m)-odl(b.G,m))[0];if(!q)break;const dx=q.G.x-m.x,dy=q.G.y-m.y,h=Math.hypot(dx,dy)||1;kk(3,dx/h,dy/h)}if(Z.wz<1||!Z.l.some(o=>o.zn===undefined))return JSON.stringify('wzięte '+Z.wz+' z '+Z.ile);kk(50);rysuj();return JSON.stringify(poza())})()`));
    if (typeof r === 'string') { bez++; console.log('bez drugiej kości: kraina', kr, 'miejsce', nr, r); continue; } proby++; if (r[0]) { uciete++; await foto(`uciete_${kr}_${nr}_${i}`); } mag += r[1]; if (proby === 3) await foto('wybor');
  }
  ok(proby >= gdzie.length * ILE * .7, `prób ${proby}, bez drugiej kości ${bez}`); ok(!uciete, `ucięta kość do wyboru: ${uciete} z ${proby}`); ok(!mag, `mag poza ekranem: ${mag} z ${proby}`); const b = await ev('JSON.stringify(bledy)'); ok(b === '[]', 'błędy: ' + b); ok.koniec('kadr przy wyborze kości');
};
