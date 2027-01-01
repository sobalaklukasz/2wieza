/* nagrywanie prawdziwej gry: krok po kroku, bez zegara */
window.requestAnimationFrame=()=>0;
window.Nag=(()=>{
  let c=null,X=[],t=0,plot=null,pg=null,pier=[];
  const KL=30,ZAK=9;
  async function obrazy(cfg){ for(const n of ['banka','wir1','wir2','e_jad','pr_smierc1','pr_smierc2','pi1','pi2','pi3','e_zderzenie','e_plusk','re_pien','e_liscie','e_kolce','e_kropla','wyb_lod',...(cfg.obr||[])]) laz(n); const R=przepis(cfg.r[0],cfg.m.slice(0,2)); if(R) laz('re_'+R.id); }
  async function start(cfg){
    c=cfg; window.srB??=[...srN]; window.srN=[srB[0]+(cfg.mx||0),srB[1]]; __ziarno(cfg.z||7); const m=S.mag; czysc(); S.trwa=[];S.gasna=[];S.kom={};S.kaczR={};S.zacm=0;S.reB={};S.liczby=[];S.napisy=[];S.okruchy=[];S.kurz=[];S.liscie=[];S.kolej=0;S.sieci=[];S.kaluze=[]; m.co={};m.sw={};m.x=srN[0];m.y=srN[1];m.idzie=0;m.rozbl=null;ster.x=ster.y=0;
    PDR.kr=0;PDR.roz=PDR.ob=3;PDR.mie={r0:cfg.l,m0:cfg.l,m1:cfg.l};PDR.prz=przedmioty=[];PDR.s=[null];PDR.r=[cfg.r[0],null,null];PDR.m=[cfg.m[0]||null,cfg.m[1]||null,null];
    X=[];for(const p of cfg.P)dodaj(p); t=0; await obrazy(cfg); for(let i=0;i<4;i++)rysuj(); return X.length;
  }
  function dodaj([k,x,y,o={}]){ wrog(k,srN[0]+x,srN[1]+y,0); const w=S.wrogowie.at(-1); w.t=9;w.czeka=99;w.hp=w.max=o.hp||1e5;w.nowy=0; if(c.zywi)w.czeka=0; X.push({w,k,x:srN[0]+x,y:srN[1]+y,o,f:X.length*1.9}); return w; }
  const B=x=>x; 
  function krok1(){ const m=S.mag,dt=1/60; t+=dt; m.max=m.hp=99;m.nietyk=9;m.pada=0;S.mapa[S.nr].przerwa=9;S.cd&&(S.cd[0]=S.cd[1]=9);
    if(c.ster)[ster.x,ster.y]=c.ster(t,c);else ster.x=ster.y=0;
    for(const q of X){const w=q.w; if(!w.pada&&w.wyn!==undefined&&w.wyn<1)w.wyn=Math.min(1,w.wyn+dt*3.5); if(w.pada){ if(c.wroc&&!q.pad)q.pad=t; if(q.pad&&t-q.pad>c.wroc&&!S.wrogowie.includes(w)){const i=X.indexOf(q);const n=dodaj([q.k,q.x-srN[0],q.y-srN[1],q.o]);n.t=.35;n.wyn=0;X[i]=X.pop();} continue;} if(c.zywi){continue;} w.czeka=99;w.cel=null;w.at=null;w.strzal=99;w.mierzy=0;
      if(!c.wolni&&!w.wKuli&&!w.lata&&!(w.wirM>S.t)&&!(w.banka>0)){ const k=2*Math.PI*t/c.T+q.f,a=q.o.a??11,X0=q.x+Math.cos(k)*a,Y0=q.y+Math.sin(k)*a*.55; const e=c.ciag?Math.min(1,dt*c.ciag):1; w.x+=(X0-w.x)*e;w.y+=(Y0-w.y)*e; } }
    if(c.co)c.co(t,X,c); krok(dt); S.kregi=S.kregi.filter(k=>k.typ!=='uwaga');if(c.zywi)for(const w of S.wrogowie){w.strzal=9;w.mierzy=0} S.kulki=c.kule?S.kulki:[];S.monety=[];S.napisy=[];S.rzeczy=[]; if(S.szop){S.szop.x=srN[0]-1500;S.szop.y=srN[1]-1500;} }
  function rys(){ S.mag.nietyk=0;for(const w of S.wrogowie)if(!c.zywi)w.mierzy=0; kam.x=srN[0]+(c.cx||0);kam.y=srN[1]+(c.cy||0);rysuj(); const px=wid.s*wid.d,W_=c.wid*px,sx=cv.width/2-W_/2,sy=cv.height/2+(26-(c.gora||0))*px-W_*(c.prop||1)/2-0; if(!plot){plot=document.createElement('canvas');} const R=540,H=Math.round(R*(c.prop||1)/2)*2; if(plot.height!==H||plot.width!==R){plot.width=R;plot.height=H;} pg=plot.getContext('2d'); pg.globalAlpha=1; pg.imageSmoothingQuality='high'; pg.drawImage(cv,sx,sy,W_,W_*(c.prop||1),0,0,R,H); }
  function nagraj(od,ile){ // klatki od..od+ile-1 ; cała pętla ma N klatek, ZAK klatek przenika się z początkiem
    const N=Math.round(c.T*KL),w=[]; for(let i=od;i<od+ile&&i<N+ZAK;i++){ krok1();krok1();rys(); if(i<ZAK){const k=document.createElement('canvas');k.width=plot.width;k.height=plot.height;k.getContext('2d').drawImage(plot,0,0);pier[i]=k;continue;} if(i>=N){const j=i-N;pg.globalAlpha=(j+1)/(ZAK+1);pg.drawImage(pier[j],0,0);pg.globalAlpha=1;w.push([j,plot.toDataURL('image/jpeg',.95)]);}else w.push([i,plot.toDataURL('image/jpeg',.95)]); } return w; }
  return {start,nagraj,rozgrzej:n=>{for(let i=0;i<n*60;i++){krok1();if(i%4===0)rys();}},N:()=>Math.round(c.T*KL)+ZAK,rys,krok1,get X(){return X}};
})();
