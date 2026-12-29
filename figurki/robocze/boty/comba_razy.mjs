// Ile naprawdę dokładają dwie i trzy takie same różdżki z tym samym combem. Uruchomienie: node foto.mjs <kopia> <prefiks> comba_razy.mjs
// Zmienne: TYLKO=id,id (wybrane comba), WOLNI=1 (wrogowie chodzą sami zamiast wracać na miejsca), ILU=5, SEK=20, ZWYKLE=1 (mierzy też zwykłe różdżki i liczy SILA_C), ZGON=1 (co 5 s ginie słaby wróg, żeby Ożywieniec miał kogo podnieść), MAKS=1 (tylko jedna różdżka), WYNIK=plik.json
import fs from 'node:fs';
export default async ({ ev, zz }) => {
 const E = process.env, TYLKO = E.TYLKO ? E.TYLKO.split(',') : null, WOLNI = E.WOLNI ? 1 : 0, ILU = +(E.ILU || 5), SEK = +(E.SEK || 20), ZIARNA = E.ZIARNA ? E.ZIARNA.split(',').map(Number) : [7, 99, 1234];
 await ev(`(async()=>{store.set('fig_egzamin','1');const s=Egz.nowy({p:'kichot',l:0,w:null,z:'t1'});s.egz.nast=1;Egz.nastepny(s);s.nr=2;$('start').hidden=true;$('egz').hidden=true;await podroz(s)})()`);
 for (let i = 0; i < 80; i++) { await zz(150); if (await ev(`!wczytuje&&tryb==='gra'&&!!S&&S.egz===PDR.egz`)) break; } await ev(`window.requestAnimationFrame=()=>0`);
 await ev(`(()=>{const m=S.mag,p=S.mapa[S.nr];window.P_=p;m.x=p.we.x+p.kr.x*24;m.y=p.we.y+p.kr.y*24;for(let n=0;n<900&&p.stan!=='walka';n++){if(!wPolanie(p,m)){m.x=p.we.x+p.kr.x*40;m.y=p.we.y+p.kr.y*40}krok(1/60)}for(let i=0;i<120;i++){m.nietyk=1;krok(1/60)}
  const RN=Math.random;window.bl='';window.mierz=(R,M,ILU,SEK,ZI,WOLNI)=>{let suma=0,ms=0,naj=0,kl=0;for(const zi of ZI){let a=zi;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   PDR.r=[...R];PDR.m=[...M];PDR.roz=3;PDR.ob=3;PDR.mie={};p.czasA=0;S.trwa=[];S.duszki=[];S.kom={};S.chmury=[];S.zetony=[];S.kregi=[];S.smugi=[];S.wiry=[];S.kulki=[];S.zacm=0;S.wabik=null;S.kolej=0;S.mag.co={};
   while(S.wrogowie.length<ILU){wrog('slime',p.sr.x,p.sr.y,0);S.wrogowie[S.wrogowie.length-1].t=1}S.wrogowie=S.wrogowie.slice(0,ILU);Egz.przelicz();
   S.wrogowie.forEach((q,i)=>{const k=ILU>5?i/ILU*2*PI:i*1.25,z=ILU>5&&i%2?.6:1;q.x=p.sr.x+cos(k)*95*z*(ILU>5?1.5:1);q.y=p.sr.y+sin(k)*70*z*(ILU>5?1.5:1);q.hp=q.max=1e7;q.trut=q.trutT=q.pali=q.klat=q.lod=q.pnacza=q.banka=q.porazenie=0;q.wolny=0;q.mor=0;q.reS={};q.wKuli=q.lata=q.skacze=q.cel=null;q.wirM=0;q.z=q.a=0;q.px=q.py=0;q.pada=0});
   m.x=p.sr.x;m.y=p.sr.y;const x0=S.wrogowie.map(q=>[q.x,q.y]);const wr=[...S.wrogowie];
   for(let i=0;i<60*SEK;i++){m.nietyk=1;m.hp=m.max;m.x=p.sr.x+cos(i/50)*30;m.y=p.sr.y+sin(i/50)*20;m.idzie=i%70<45?.1:0;ster.x=m.idzie?.2*cos(i/9):0;
    if(window.ZGON&&i%300===120){wrog('slime',x0[0][0]+30,x0[0][1],0);const z=S.wrogowie[S.wrogowie.length-1];z.t=1;z.hp=1;traf(z,9,1);S.monety=[]}if(!WOLNI)wr.forEach((q,j)=>{if(!q.wKuli&&!(q.wirM>S.t)){q.x+=(x0[j][0]-q.x)*.05;q.y+=(x0[j][1]-q.y)*.05}});const t0=performance.now();try{krok(1/60)}catch(e){bl=R+' '+M+' '+e.message+' '+(e.stack||'').split('\\n')[1]}const t1=performance.now()-t0;ms+=t1;naj=Math.max(naj,t1);kl++}
   suma+=wr.reduce((s,q)=>s+1e7-q.hp,0)}Math.random=RN;ster.x=0;return{d:suma/ZI.length,ms:ms/kl,naj}};})()`);
 if (E.ZGON) await ev('window.ZGON=1;0');
 const lista = JSON.parse(await ev(`JSON.stringify(Object.values(REAKCJE).map(R=>[R.id,R.nazwa,R.k,R.a,R.b]))`)).filter(R => !TYLKO || TYLKO.includes(R[0])), wyn = {};
 const mierz = async (R, M) => JSON.parse(await ev(`JSON.stringify(mierz(${JSON.stringify(R)},${JSON.stringify(M)},${ILU},${SEK},${JSON.stringify(ZIARNA)},${WOLNI}))`));
 let jed = null; if (E.ZWYKLE) { const l = {}; for (const k of JSON.parse(await ev('JSON.stringify(RUNY)'))) l[k] = (await mierz([k, null, null], [null, null, null])).d; jed = Object.values(l).reduce((a, b) => a + b, 0) / 10; console.log('zwykle (srednia ' + Math.round(jed) + '):', Object.entries(l).map(([k, d]) => k + ' ' + (d / jed).toFixed(2)).join(', ')); wyn._zwykle = l; wyn._jed = jed; }
 for (const [id, nazwa, k, a, b] of lista) { const M = [a, b, b], ile = Math.min(+(E.MAKS || 3), a === b ? 3 : 2); await ev(`PDR.r=['${k}','${k}','${k}'];PDR.m=${JSON.stringify(M)};PDR.roz=PDR.ob=3;0`); const kt = await ev(`[0,1,2].map(i=>reR(i)?1:0).join('')`), w = [];
  for (let n = 1; n <= ile; n++) w.push(await mierz([k, n > 1 ? k : null, n > 2 ? k : null], M));
  wyn[id] = w; console.log(nazwa.padEnd(18), kt, String(Math.round(w[0].d)).padStart(7), ile > 1 ? 'dwie x' + (w[1].d / w[0].d).toFixed(2) : '         ', ile > 2 ? 'trzy x' + (w[2].d / w[0].d).toFixed(2) : 'trzy -    ', 'ms', w.map(q => q.ms.toFixed(3)).join(' '), 'naj', w.map(q => q.naj.toFixed(1)).join(' '), jed ? 'sila ' + (w[0].d / jed).toFixed(2) : ''); }
 console.log('blad:', await ev('bl') || 'brak'); if (E.WYNIK) fs.writeFileSync(E.WYNIK, JSON.stringify(wyn));
};
