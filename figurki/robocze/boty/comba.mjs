// dwadzieścia comb po kolei, z rysowaniem: combo działa, rani, widać je na planszy, nie ma błędu, a gdy wrogowie znikną, znika też wszystko, co po nim zostało
import fs from 'node:fs'; import { sedzia } from './palec.mjs';
export default async ({ ev, foto, zz }) => {
  const ok = sedzia(); await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('./scena.js', import.meta.url), 'utf8') + ';1');
  await ev(`$('start').hidden=true;start_(3,3)`); for (let i = 0; i < 150 && !await ev(`!wczytuje&&tryb==='gra'&&S?.t>.2`); i++) await zz(100);
  await ev(`pauza=true;window.requestAnimationFrame=()=>0;PDR.kr=1;PDR.roz=PDR.ob=3;(()=>{const m=S.mag;window.srC=[m.x,m.y];window.narys={};
    for(const f of ['rys','wir']){const o=Klatki[f];Klatki[f]=(...a)=>{if(f==='rys')narys[a[0]]=1;else narys.wir=1;return o(...a)}}
    const C=CanvasRenderingContext2D.prototype,dr=C.drawImage;C.drawImage=function(...a){if(a[0]===I[window.szuk])narys[szuk]=1;return dr.apply(this,a)};
    window.krokC=(n,ry=3)=>{const m=S.mag;for(let i=0;i<n;i++){m.max=m.hp=99;m.pada=0;S.mapa[S.nr].przerwa=9; /* żadna fala nie wchodzi w środek próby */ const f=klC++; /* krótki bieg i postój, bo Grom bije po biegu */ ster.x=f%90<45?cos(f/40)*.7:0;ster.y=f%90<45?sin(f/40)*.7:0;krok(1/60);S.monety=[];if(f%ry===0)rysuj();naj=max(naj,(S.trwa||[]).length+(S.gasna||[]).length)}};
    for(let i=0;i<60;i++){m.max=m.hp=99;S.mapa[S.nr].przerwa=9;krok(1/60)}window.klC=0;window.naj=0;})();1`);
  const l = await ev(`Object.values(REAKCJE).map(R=>[R.id,R.nazwa,R.k,R.a,R.b])`); ok(l.length === 20, `jest ${l.length} comb`);
  for (const [id, nazwa, k, a, b] of l) {
    await ev(`(()=>{__ziarno(7);czysc();S.trwa=[];S.gasna=[];S.kom={};S.zacm=0;S.reB={};S.mag.co={};klC=naj=0;szuk='re_${id}';for(const n in narys)delete narys[n];S.mag.x=srC[0];S.mag.y=srC[1];PDR.r=['${k}',null,null];PDR.m=['${a}','${b}',null];im('re_${id}');im('re_pien');im('e_jad');})()`); await zz(120);
    ok(await ev(`reR(0)?.id==='${id}'`), `${nazwa}: układ daje combo`);
    let r; try { r = await ev(`(()=>{for(let i=0;i<5;i++)ustawW([[cos(i*1.25)*100,sin(i*1.25)*75]],0,1e6);for(const w of S.wrogowie)w.czeka=0;const W=[...S.wrogowie];krokC(150);
      ustawW([[60,-40]],0,1);const s=S.wrogowie.at(-1);krokC(30);if(!s.pada)traf(s,9,1); /* słaby ginie, żeby Ożywieniec miał kogo podnieść */
      for(let i=0;i<8;i++){const w=W[i%5],d=hypot(S.mag.x-w.x,S.mag.y-w.y)||1;S.kulki.push({kto:w,x:w.x,y:w.y,z:30,vx:(S.mag.x-w.x)/d*150,vy:(S.mag.y-w.y)/d*120,t:0,img:'po_skala'});krokC(35)} /* kule dla lustra, duszków i nagrobków */
      const e=$('reakcja');return{rany:Math.round(W.reduce((q,w)=>q+1e6-w.hp,0)),naj,narys:Object.keys(narys),napis:e.querySelector('b')?.textContent,obraz:e.querySelector('img')?.naturalWidth,zle:[S.mag,...S.wrogowie].filter(w=>!isFinite(w.x+w.y+w.hp)).length}})()`); } catch (e) { ok(0, `${nazwa}: błąd ${e.message.slice(0, 300)}`); continue; }
    if (process.env.OBRAZY) await foto('combo_' + id);
    ok(r.rany > 0 && !r.zle, `${nazwa}: rani (${r.rany})`); ok(r.naj > 0 && r.narys.some(n => n === 're_' + id || n === 'wir' && id === 'wiatr_piorun_woda' || n === 're_pien' && k === 'natura'), `${nazwa}: widać na planszy (naraz do ${r.naj})`);
    await zz(60); ok(await ev(`(()=>{const e=$('reakcja');return e.querySelector('b').textContent===tl('${nazwa}')&&e.querySelector('img').naturalWidth>0})()`), `${nazwa}: podpis z obrazkiem`);
    const czas = await ev(`(()=>{S.wrogowie=[];S.kulki=[];for(let i=1;i<=900;i++){krokC(1);if(!S.trwa?.length&&!S.gasna?.length&&!Object.keys(S.kom||{}).length&&!S.duszki.length&&!S.kregi.length&&!S.smugi.length&&!(S.zacm>S.t))return i/60}return 0})()`);
    ok(czas, `${nazwa}: po walce znika ${czas ? 'po ' + czas.toFixed(1) + ' s' : await ev(`'zostaje '+JSON.stringify([S.trwa.map(q=>q.n),S.gasna?.map(q=>q.n),Object.keys(S.kom),S.duszki.map(d=>d.k),S.kregi.map(q=>q.typ),S.smugi.length])`)}`);
  }
  ok(await ev(`tryb==='gra'&&!S.koniec`), 'walka trwa do końca próby'); const b = await ev('bledy'); ok(!b.length, 'bez błędów skryptu ' + b.join(' | ')); ok.koniec('dwadzieścia comb');
};
