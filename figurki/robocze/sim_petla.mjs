// A: sila zostaje w miejscu (taki sam = +1, inny = zamiana, stary wraca na tacke). B: jak Brotato, poziom nosi zywiol, torba na 3.
const ALL=['ogien','piorun','natura','zimno','woda','trucizna','swiatlo','smierc','kamien','wiatr'];
const C=`ogien kamien woda;ogien natura natura;piorun woda woda;piorun swiatlo wiatr;natura trucizna woda;natura ogien ogien;zimno trucizna woda;zimno swiatlo swiatlo;woda ogien ogien;woda piorun piorun;trucizna ogien wiatr;trucizna natura smierc;swiatlo zimno zimno;swiatlo smierc smierc;smierc natura piorun;smierc kamien kamien;kamien ogien ogien;kamien wiatr zimno;wiatr piorun woda;wiatr trucizna trucizna`.split(';').map(s=>{const [a,b,c]=s.split(' ');return a+':'+[b,c].sort()});
const CS=new Set(C), PO={};for(const s of C){const [a,b]=s.split(':');(PO[a]??=[]).push(b.split(','))}
const Z={ogien:[1,1.55,2.25],piorun:[1,1.55,2.1],natura:[1,1.75,2.6],zimno:[1,1.5,1.95],woda:[1,1.55,2.75],trucizna:[1,1.35,1.75],swiatlo:[1,1.5,2.15],smierc:[1,1.5,2.9],kamien:[1,1.7,2.6],wiatr:[1,1.5,2.05]};
const NB=[[3,4],[3,5],[4,5]]; // miejsca: 0-2 rozdzki, 3-5 runy
const com=(e,w)=>e[w]&&CS.has(e[w]+':'+[e[NB[w][0]],e[NB[w][1]]].sort());
const blisko=(e,w)=>{if(!e[w])return 0;let n=0;for(const p of PO[e[w]]){const q=[e[NB[w][0]],e[NB[w][1]]];let k=0;const l=[...p];for(const x of q){const i=l.indexOf(x);if(i>=0){l.splice(i,1);k++}}n=Math.max(n,k)}return n/2};
const val=(e,l,cz)=>{let s=0;for(let w=0;w<3;w++)if(e[w])s+=Z[e[w]][l[w]]*(com(e,w)?1.5:1+.12*blisko(e,w))*(1+.2*(l[NB[w][0]]+l[NB[w][1]]));for(let i=0;i<6;i++)s+=.12*cz[i]+(e[i]?.1:0);return s};
const LV=u=>u>=3?2:u>=1?1:0, CZ=u=>u===2?.5:0;
function vA(s){return val(s.e,s.u.map(LV),s.u.map(CZ))+.02*s.t.length+.05*para(s.t)}
const para=t=>{const c={};for(const x of t)c[x]=(c[x]||0)+1;return Object.values(c).filter(n=>n>1).length};
function ruchyA(s){const o=[],w=new Set();s.t.forEach((x,i)=>{if(w.has(x))return;w.add(x);for(let p=0;p<6;p++){const t=s.t.filter((_,j)=>j!==i);if(s.e[p]===x){if(s.u[p]<3){const u=[...s.u];u[p]++;o.push({e:s.e,u,t})}}else{const e=[...s.e];if(e[p])t.push(e[p]);e[p]=x;o.push({e,u:s.u,t})}}});
  for(let a=3;a<6;a++)for(let b=a+1;b<6;b++)if(s.e[a]!==s.e[b]){const e=[...s.e],u=[...s.u];[e[a],e[b]]=[e[b],e[a]];o.push({e,u,t:s.t})}return o}
const vB=s=>val(s.p.slice(0,6).map(x=>x&&x[0]),s.p.slice(0,6).map(x=>x?x[1]:0),[0,0,0,0,0,0])+.06*s.t.reduce((a,x)=>a+1+x[1],0)-(s.t.length>3?.8*(s.t.length-3):0);
function ruchyB(s){const o=[];s.t.forEach((x,i)=>{for(let p=0;p<6;p++){const t=s.t.filter((_,j)=>j!==i),q=s.p[p],pp=[...s.p];if(q&&q[0]===x[0]&&q[1]===x[1]&&x[1]<2)pp[p]=[x[0],x[1]+1];else{if(q)t.push(q);pp[p]=x}o.push({p:pp,t})}for(let j=i+1;j<s.t.length;j++)if(s.t[j][0]===x[0]&&s.t[j][1]===x[1]&&x[1]<2){const t=s.t.filter((_,k)=>k!==i&&k!==j);t.push([x[0],x[1]+1]);o.push({p:s.p,t})}});
  for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)if(s.p[a]&&s.p[b]){const pp=[...s.p];[pp[a],pp[b]]=[pp[b],pp[a]];o.push({p:pp,t:s.t})}return o}
const kl=s=>JSON.stringify([s.e||s.p,s.u||0,[...s.t].sort()]);
function best(s,ru,v,gl=5,sz=14){let naj=s,nv=v(s),l=[s];const by=new Set([kl(s)]);for(let g=0;g<gl;g++){const o=[];for(const q of l)for(const r of ru(q)){const k=kl(r);if(by.has(k))continue;by.add(k);r.v=v(r);o.push(r)}o.sort((a,b)=>b.v-a.v);l=o.slice(0,sz);if(l[0]&&l[0].v>nv+1e-9){nv=l[0].v;naj=l[0]}}return [naj,nv]}
const rnd=(l,n)=>{const q=[...l],o=[];while(o.length<n&&q.length)o.push(q.splice(Math.random()*q.length|0,1)[0]);return o};
function bieg(mod,ile,N){const A=rnd(ALL,ile),pocz=rnd(A,6),st=[];let s=mod==='A'?{e:pocz.slice(),u:[0,0,0,0,0,0],t:[]}:{p:pocz.map(x=>[x,0]),t:[]};const ru=mod==='A'?ruchyA:ruchyB,v=mod==='A'?vA:vB;s=best(s,ru,v)[0];let zm=0,uz=0,of=0,str=0;
  const E=s=>mod==='A'?s.e:s.p.map(x=>x[0]),L=s=>mod==='A'?s.u.map(LV):s.p.map(x=>x[1]);
  for(let n=1;n<=N;n++){const v0=best(s,ru,v,3,8)[1];let naj=null,nv=-1;const e0=E(s);let traf=0;for(const x of rnd(A,3)){if(e0.some((q,i)=>q===x&&L(s)[i]<2))traf=1;const [q,w]=best({...s,t:[...s.t,mod==='A'?x:[x,0]]},ru,v,3,8);if(w>nv){nv=w;naj=x}}of++;uz+=traf;s={...s,t:[...s.t,mod==='A'?naj:[naj,0]]};
    if(n%3===0){const p=E(s).slice(0,3);s=best(s,ru,v)[0];const k=E(s).slice(0,3);for(let i=0;i<3;i++)if(k[i]!==p[i])zm++;if(s.t.length>3){str+=s.t.length-3;s={...s,t:s.t.sort((a,b)=>(b[1]||0)-(a[1]||0)).slice(0,3)}}}
    if(n%3===0)st.push([[0,1,2].filter(w=>com(E(s),w)).length,L(s).slice(0,3).reduce((a,b)=>a+b+1,0)/3,L(s).slice(3).reduce((a,b)=>a+b+1,0)/3,zm]);}
  return {st,uz:uz/of,str}}

// duza torba: poziom nosi zywiol, wszystko sie miesci. Trzej gracze: sila (nie patrzy na comba), combo (najpierw comba), madry (liczy moc z comb i poziomow)
const E6=s=>s.p.slice(0,6).map(x=>x&&x[0]),L6=s=>s.p.slice(0,6).map(x=>x?x[1]:0),ilec=s=>[0,1,2].filter(w=>com(E6(s),w)).length;
const reszta=s=>.03*s.t.reduce((a,x)=>a+[0,1.2,3][x[1]],0);
const vs={sila:s=>{const e=E6(s),l=L6(s);let q=0;for(let w=0;w<3;w++)if(e[w])q+=Z[e[w]][l[w]]*(1+.2*(l[NB[w][0]]+l[NB[w][1]]));return q+reszta(s)},combo:s=>{const e=E6(s),l=L6(s);let q=0;for(let w=0;w<3;w++)if(e[w])q+=(com(e,w)?3:0)+.8*blisko(e,w);return q+.25*l.reduce((a,b)=>a+b,0)+reszta(s)},madry:s=>val(E6(s),L6(s),[0,0,0,0,0,0])+reszta(s)};
const moc=s=>{const e=E6(s),l=L6(s);let q=0;for(let w=0;w<3;w++)if(e[w])q+=Z[e[w]][l[w]]*(com(e,w)?1.5:1)*(1+.2*(l[NB[w][0]]+l[NB[w][1]]));return q};
function gra(v,N){const pocz=rnd(ALL,6);let s={p:pocz.map(x=>[x,0]),t:[]};s=best(s,ruchyB,v,4,10)[0];const st=[];for(let n=1;n<=N;n++){let naj=null,nv=-1;for(const x of rnd(ALL,3)){const q=best({...s,t:[...s.t,[x,0]]},ruchyB,v,3,6);if(q[1]>nv){nv=q[1];naj=q[0]}}s=naj;if(n%3===0){s=best(s,ruchyB,v,5,12)[0];st.push([ilec(s),L6(s).reduce((a,b)=>a+b+1,0)/6,moc(s),s.t.length])}}return st}

// skad biora sie zywioly: Z = 1 z 3 zywiolow po kazdej arenie; K = 1 z 3 kosci po arenie (3 scianki glownego zywiolu), rzut przy stole i jeden przerzut; F = trzy wlasne kosci, farba 1 z 3 po arenie, rzut i przerzut
const R1=a=>a[Math.random()*a.length|0],sr=a=>a.reduce((x,y)=>x+y,0)/a.length;
const kosc=()=>{const g=R1(ALL);return {g,f:[g,g,g,...rnd(ALL.filter(x=>x!==g),3)]}};
function petla(tryb,v,N,ar=3){const pocz=rnd(ALL,6);let s={p:pocz.map(x=>[x,0]),t:[]};s=best(s,ruchyB,v,4,10)[0];const st=[],wl=[0,1,2].map(()=>rnd(ALL,6));
 for(let n=1;n<=N;n++){const v0=v(s),mem={},g=x=>mem[x]??=best({...s,t:[...s.t,[x,0]]},ruchyB,v,3,6)[1];let l=[],pary=0,prz=0;
  if(tryb==='Z')for(let a=0;a<ar;a++){const o=rnd(ALL,3).filter(x=>!l.includes(x));l.push((o.length?o:rnd(ALL,1)).sort((a,b)=>g(b)-g(a))[0])}
  else{let D;if(tryb==='K')D=Array.from({length:ar},()=>{const o=[];while(o.length<3){const k=kosc();if(!o.some(q=>q.g===k.g))o.push(k)}return o.sort((a,b)=>sr(b.f.map(g))-sr(a.f.map(g)))[0].f});
   else{for(let a=0;a<ar;a++){const c=rnd(ALL,3).sort((a,b)=>g(b)-g(a))[0];let m=null;wl.forEach((f,j)=>f.forEach((x,i)=>{if(!m||g(x)<m.q)m={q:g(x),j,i}}));if(m.q<g(c))wl[m.j][m.i]=c}D=wl}
   l=D.map(R1);D.forEach((f,j)=>{if(g(l[j])<sr(f.map(g))-1e-9){l[j]=R1(f);prz++}});}
  pary=l.length-new Set(l).size;const e0=E6(s),L0=L6(s),u0=s.t.length+6;const przed=s;s=best({...s,t:[...s.t,...l.map(x=>[x,0])]},ruchyB,v,8,16)[0];
  const e1=E6(s),L1=L6(s),lacz=u0+l.length-(s.t.length+6),lep=lacz>0||moc(s)>moc(przed)+1e-9;
  st.push({c:ilec(s),l:sr(L1)+1,m:moc(s),t:s.t.length,lacz,lep:+lep,pary:+(pary>0),prz:+(prz>0),wym:[0,1,2].filter(i=>e0[i]!==e1[i]).length,ub:+(ilec(s)<ilec(przed)),t1:s.t.filter(x=>x[1]===0).length,t2:s.t.filter(x=>x[1]===1).length})}
 return st}
const NR=+process.argv[2]||40;for(const tr of ['Z','K','F'])for(const k of ['sila','madry']){const R=[];for(let i=0;i<NR;i++)R.push(petla(tr,vs[k],10));const S=(q,l)=>l.map(j=>sr(R.map(r=>r[j][q])).toFixed(1)).join('/'),W=q=>(100*sr(R.map(r=>sr(r.map(z=>z[q]))))).toFixed(0)+'%';
 console.log(tr,k,'| po stole 2,4,7,10: comba',S('c',[1,3,6,9]),'poziom',S('l',[1,3,6,9]),'moc',S('m',[1,3,6,9]),'na polce',S('t',[1,3,6,9]),'(I',S('t1',[1,3,6,9]),'II',S('t2',[1,3,6,9])+')','| laczen na stol',sr(R.map(r=>sr(r.map(z=>z.lacz)))).toFixed(2),'stolow z postepem',W('lep'),'para w rzucie',W('pary'),'przerzut',W('prz'),'ubylo combo',W('ub'),'zmian rozdzek na stol',sr(R.map(r=>sr(r.map(z=>z.wym)))).toFixed(2))}
