export const KLIPY={}; const K=KLIPY;
const P4=[['slime',-122,-34],['grzyb',-92,44],['slime',112,-44],['grzyb',128,36]], R_={prop:.64,wid:388,gora:32}, C_={prop:.86,wid:384,gora:30};
const PR=[['slime',104,-34],['grzyb',156,-6],['slime',-150,-10]];
// ---- różdżki: siła I, II, III
const roz={ ogien:{P:PR,T:3.6}, piorun:{P:[['slime',-128,-46],['grzyb',-118,42],['slime',70,-78],['grzyb',118,42],['slime',152,-34]],T:3.4}, natura:{P:P4,T:3.3,roz:3}, zimno:{P:P4,T:3.8}, woda:{P:[['slime',112,-38],['grzyb',140,36],['slime',-122,-6]],T:3.75}, trucizna:{P:[['slime',112,-34],['grzyb',150,26],['slime',-125,10]],T:3.9}, swiatlo:{P:[['slime',86,-26],['grzyb',150,-40],['slime',-130,20]],T:3.45,roz:.15}, smierc:{P:[['slime',96,-18],['grzyb',120,46],['slime',-140,10]],T:3}, kamien:{P:[['slime',84,-14],['grzyb',138,-22],['slime',-128,14]],T:2.8,ciag:2}, wiatr:{P:[['slime',84,-50],['grzyb',150,-6],['slime',100,46],['grzyb',-130,10]],T:4,ciag:1.5} };
for(const k in roz)for(const l of [0,1,2])K[`r_${k}_${l+1}`]={r:[k],m:[],l,...R_,...roz[k]};
// ---- comba: siła I
const c=(n,r,a,b,o)=>{K['c_'+n]={r:[r],m:[a,b],l:0,...C_,...o};};
const P5=[['slime',-118,-58],['grzyb',-104,48],['slime',108,-64],['grzyb',128,30],['slime',18,-112]], hp=(P,h)=>P.map(([k,x,y])=>[k,x,y,{hp:h}]);
c('gejzer','ogien','kamien','woda',{P:[['slime',104,-6],['grzyb',146,44],['slime',-124,4]],T:4.6,prop:.98,gora:66});
c('pozar','ogien','natura','natura',{P:hp([['slime',-96,-52],['grzyb',-104,44],['slime',96,-56],['grzyb',118,36],['slime',8,-108]],46),T:4.6,wroc:1.2,roz:.9});
c('burza','piorun','woda','woda',{P:hp([['slime',-110,-24],['grzyb',-76,62],['slime',112,-28],['grzyb',104,58]],115),T:4.4,wroc:1.1,roz:2,prop:.98,gora:62});
c('grom','piorun','swiatlo','wiatr',{P:[['slime',-60,-104],['grzyb',66,-96],['slime',128,-8]],T:4,roz:4,prop:.92,gora:46,ster:(t)=>{const f=t%4;return f<1.2?[-.42,0]:f<2?[0,0]:f<3.2?[.42,0]:[0,0]}});
c('duszki','natura','trucizna','woda',{P:[['slime',168,-78],['grzyb',176,54],['slime',60,-122],['slime',186,0]],T:5,roz:.35,zywi:1,cx:52,wid:400});
c('pienki','natura','ogien','ogien',{P:[['slime',176,-34],['grzyb',196,34],['slime',150,40]],T:4.2,cx:70,wid:390,prop:.78});
c('sopel','zimno','trucizna','woda',{P:[['slime',92,-36],['grzyb',138,24],['slime',-116,-14]],T:2.8});
c('lustro','zimno','swiatlo','swiatlo',{P:[['slime',-124,-60],['grzyb',-92,66],['slime',126,-56],['grzyb',118,58]],T:2.732*1.5,kule:1,obr:['po_skala','po_galareta'],roz:3,co:(t,X)=>{const q=S.kom[0];if(!q||!q.o)return;const m=S.mag;for(const e of X){const w=e.w,a=Math.atan2(w.y-m.y,w.x-m.x),d=Math.hypot(w.x-m.x,w.y-m.y),tl=Math.max(.1,(d-70)/150),r=Math.atan2(Math.sin(a-q.k-2.3*tl),Math.cos(a-q.k-2.3*tl));if(e.pr!==undefined&&e.pr>0&&r<=0&&e.pr<1)S.kulki.push({kto:w,x:w.x,y:w.y,z:30,vx:(m.x-w.x)/d*150,vy:(m.y-w.y)/d*150,t:0,img:'po_skala'});e.pr=r;}}});
c('wrzatek','woda','ogien','ogien',{P:hp([['slime',-102,-30],['grzyb',-84,58],['slime',104,-34],['grzyb',118,48]],190),T:4.8,wroc:1.2,roz:1.5,gora:22});
c('banka','woda','piorun','piorun',{P:hp([['slime',-106,-46],['grzyb',-92,50],['slime',98,-52],['grzyb',116,36],['slime',6,-104]],95),T:4.2,wroc:1.2,roz:1});
c('gaz','trucizna','ogien','wiatr',{P:[['slime',86,-54],['grzyb',132,-20],['slime',96,24],['grzyb',-126,20]],T:2.9*1.5});
c('zaraza','trucizna','natura','smierc',{P:hp([['slime',-112,-54],['grzyb',-98,46],['slime',108,-60],['grzyb',126,34],['slime',16,-112]],110),T:4.4,wroc:1.3,roz:1});
c('pryzmat','swiatlo','zimno','zimno',{P:P5,T:3.75});
c('zacmienie','swiatlo','smierc','smierc',{P:[['slime',-118,-44],['grzyb',-96,54],['slime',112,-50],['grzyb',126,36]],T:4.6,roz:6.6+.9,prop:1.02,gora:82});
c('ozywieniec','smierc','natura','piorun',{P:[['slime',92,-16,{hp:60}],['grzyb',140,40],['slime',-116,-36],['grzyb',-104,48]],T:4.6,roz:.1});
c('nagrobki','smierc','kamien','kamien',{P:[['slime',92,-8],['grzyb',176,-34],['slime',180,30]],T:2.8*1.5,roz:6,cx:50,kule:1,obr:['po_skala'],ciag:3,co:(t,X)=>{const n=Math.floor(t/.9);if(n===S.nKul)return;S.nKul=n;const w=X[1+n%2].w,m=S.mag,d=Math.hypot(w.x-m.x,w.y-m.y);S.kulki.push({kto:w,x:w.x,y:w.y,z:30,vx:(m.x-w.x)/d*140,vy:(m.y-w.y)/d*140,t:0,img:'po_skala'})}});
c('meteoryt','kamien','ogien','ogien',{P:[['slime',98,-24],['grzyb',142,34],['slime',-118,-16]],T:4.35,roz:4.0,prop:.92,gora:46});
c('kula','kamien','wiatr','zimno',{P:[['slime',72,-4],['grzyb',122,-10],['slime',172,-2],['grzyb',150,58]],T:5,ciag:2.2,mx:96,cx:72,wid:400,prop:.78});
c('tuman','wiatr','trucizna','trucizna',{P:[['slime',-126,-62],['grzyb',-116,56],['slime',122,-60],['grzyb',132,48]],T:4.2,ster:(t)=>{const k=2*Math.PI*t/4.2;return [Math.cos(k)*.34,Math.sin(k)*.34]}});
// ---- Oko cyklonu: teraz i trzy nowe wersje, siła I i III
const PO=[['slime',-112,-62],['grzyb',-70,70],['slime',124,20],['grzyb',70,-96]];
for(const o of [0,1,2,3,9])for(const l of [0,2])K[`o_${o}_${l+1}`]={r:['wiatr'],m:['piorun','woda'],l,...C_,wid:l?440:384,P:PO,T:3.9,roz:4.2,oko:o,zywi:0,wolni:1};
