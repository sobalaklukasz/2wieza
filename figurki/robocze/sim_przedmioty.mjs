// dzis i nowy pomysl: 7 kupcow po 3 gry, zeton/gra jak w sklepsim.py (4 slaby, 6,5 sredni, 10 dobry)
import fs from 'node:fs'; const F=new URL('../',import.meta.url);
const R=eval('('+fs.readFileSync(new URL('rzeczy.js',F),'utf8').match(/const RZECZY = (\{[\s\S]*?\n\});/)[1]+')'), CENA=[0,3,4,6,8,10,12], M=['kap','szyja','pas','plecy','buty','szop','stol'];
const r=()=>Math.random(), los=l=>l[Math.floor(r()*l.length)], tas=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}, ga=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283*r());
const zet=s=>{let n=0;for(let i=0;i<3;i++)n+=Math.max(0,Math.min(12,Math.round(ga(s,3))));return n};
const kl=Object.keys(R).filter(k=>!R[k][3].guz);
function dzis(sr){ const lv={}; let z=0,kup=0,wid=new Set,strata=0,ofert=0; const w=m=>Object.keys(lv).find(k=>R[k][1]===m);
  for(let s=0;s<7;s++){ const b=[],q=(a,c)=>{const n=los(kl.filter(k=>R[k][2]>=a&&R[k][2]<=c&&!b.includes(k)&&(lv[k]||0)<3));b.push(n);return n}; const p=[q(1,2),q(2,3),q(3,4),s<2?q(4,5):q(5,6)], g=tas([0,1,2]); tas(Object.keys(lv).filter(k=>lv[k]<3&&!p.includes(k))).slice(0,2).forEach((k,i)=>p[g[i]]=k); p.forEach(k=>wid.add(k)); z+=zet(sr);
    for(const k of p){const o=w(R[k][1]); ofert++; if(o&&o!==k&&CENA[R[k][2]]<=CENA[R[o][2]]*(1+.4*(lv[o]-1)))strata++;}
    for(;;){ let naj=null; for(const k of p){const c=CENA[R[k][2]],o=w(R[k][1]); let zy,zw=0; if(o===k)zy=c*.4; else if(o){zw=Math.max(1,Math.floor(CENA[R[o][2]]*lv[o]/2));zy=c-CENA[R[o][2]]*(1+.4*(lv[o]-1));}else zy=c; if(c-zw>z||zy<=0)continue; const v=zy/(c-zw+.1); if(!naj||v>naj[0])naj=[v,k,o,c-zw];} if(!naj)break; const [,k,o,c]=naj; z-=c;kup++;p.splice(p.indexOf(k),1); if(o&&o!==k)delete lv[o]; lv[k]=(lv[k]||0)+1; } }
  return {kup,miejsc:Object.keys(lv).length,poz:Object.values(lv).reduce((a,b)=>a+b,0),wid:wid.size,strata:strata/ofert,z}; }
function nowy(sr,C=[6,8,10],ILE=[4,4,4,4,4,4,3]){ const lv=M.map(()=>0); let z=0,kup=0,wid=new Set,strata=0,ofert=0; const ma=M.map(()=>-1);
  for(let s=0;s<7;s++){ const wol=tas(M.map((_,i)=>i).filter(i=>lv[i]<3)).slice(0,4), p=wol.map(i=>[i,los([...Array(ILE[i]).keys()].filter(q=>q!==ma[i]))]); p.forEach(q=>wid.add(q.join())); z+=zet(sr); ofert+=p.length;
    for(;;){ const l=p.filter(q=>C[lv[q[0]]]<=z); if(!l.length)break; const q=los(l); z-=C[lv[q[0]]]; lv[q[0]]++; ma[q[0]]=q[1]; kup++; p.splice(p.indexOf(q),1); } }
  return {kup,miejsc:lv.filter(Boolean).length,poz:lv.reduce((a,b)=>a+b,0),wid:wid.size,strata:0,z}; }
const sr=(f,N=6000)=>{const s={};for(let i=0;i<N;i++){const o=f();for(const k in o)s[k]=(s[k]||0)+o[k]/N}return Object.entries(s).map(([k,v])=>k+' '+v.toFixed(2)).join('  ')};
for(const [n,t] of [['slaby',4],['sredni',6.5],['dobry',10]]){console.log('dzis',n,sr(()=>dzis(t)));console.log('nowy',n,sr(()=>nowy(t)))}
