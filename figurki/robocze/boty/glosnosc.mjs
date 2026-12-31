// glosnosc.mjs: głośność każdego dźwięku wobec muzyki, liczona bez odtwarzania i tak, jak słychać ją z głośnika telefonu (bez niskich tonów). WYPISZ=1: cała lista
export default async({ev,zz,c})=>{
 await ev(`window.requestAnimationFrame=()=>0;1`);
 const r=await ev(`(async()=>{
 const SR=44100, O={AC,GL}, wynik={};
 const wazony=async(buf)=>{ // to, co zagra głośnik telefonu: od 250 Hz w górę, wysokie tony trochę mocniej
   const c=new OfflineAudioContext(1,buf.length,SR),s=c.createBufferSource(),h=c.createBiquadFilter(),p=c.createBiquadFilter(),p2=c.createBiquadFilter();s.buffer=buf;h.type='highshelf';h.frequency.value=1500;h.gain.value=4;for(const q of[p,p2]){q.type='highpass';q.frequency.value=250;q.Q.value=.707}s.connect(h).connect(p).connect(p2).connect(c.destination);s.start();return (await c.startRendering()).getChannelData(0)};
 const db=x=>Math.round(200*Math.log10(Math.max(1e-6,x)))/10;
 const okno=(d,n)=>{let m=0;for(let i=0;i+n<=d.length;i+=n>>2){let e=0;for(let k=0;k<n;k++)e+=d[i+k]*d[i+k];m=Math.max(m,e/n)}return Math.sqrt(m)};
 const gra1=async(fn,sek)=>{const c=new OfflineAudioContext(1,SR*sek,SR);AC=c;const g=c.createGain();g.connect(c.destination);GL=g;if(typeof wyjscie==='function')wyjscie();szum=c.createBuffer(1,SR*.5,SR);const d=szum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;fn(c);return c.startRendering()};
 const zagraj=n=>typeof graj_==='function'?graj_(n,1):DZW[n](1);
 for(const n of Object.keys(DZW)){if(n==='disco'||n.startsWith('nk_'))continue;let s=0,sz=0,sr=0;const N=5;for(let i=0;i<N;i++){const b=await gra1(()=>zagraj(n),1.4),raw=b.getChannelData(0);let p=0;for(const v of raw)p=Math.max(p,Math.abs(v));sz=Math.max(sz,p);const w=await wazony(b);s+=okno(w,SR/10|0)**2/N}wynik[n]=[db(Math.sqrt(s)),db(sz)]}
 const muz={};const dek=new OfflineAudioContext(1,SR,SR);for(const n of [1,5,6,7,8,9,11,13,17]){const b=await dek.decodeAudioData(await(await fetch('muz/'+n+'.m4a')).arrayBuffer());const w=await gra1(c=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=.32;s.connect(g).connect(c.destination);s.start(0,10)},20);const d=await wazony(w);let e=0;for(const v of d)e+=v*v;muz[n]=[db(Math.sqrt(e/d.length)),db(okno(d,SR/10|0))]}
 // najgorszy przypadek: dziewięć głośnych dźwięków naraz
 const b=await gra1(()=>{for(const n of['bum','wybuch','bol','ogien','piorun','kamien','kosc','moneta','wiatr'])zagraj(n)},1.4);let p=0;for(const v of b.getChannelData(0))p=Math.max(p,Math.abs(v));
 return JSON.stringify({wynik,muz,razem:db(p)})})()`);
 const o=JSON.parse(r); if(process.env.WYPISZ){console.log(Object.entries(o.wynik).sort((a,b)=>b[1][0]-a[1][0]).map(([n,[a,b]])=>`${n} ${a} (szczyt ${b})`).join('\n')); console.log('MUZYKA',JSON.stringify(o.muz))}
 let zle=0; const spr=(n,ok,co='')=>{if(!ok)zle++;console.log(ok?'dobrze':'ŹLE',n,co)}, l=Object.values(o.muz).map(q=>q[0]), m=l.reduce((a,b)=>a+b)/l.length;
 for(const n of ['ogien','piorun','woda','zimno','swiatlo','natura','trucizna','wiatr','kosc','kostka','moneta'])spr(n+' wobec muzyki',o.wynik[n][0]-m>-5&&o.wynik[n][0]-m<4,(o.wynik[n][0]-m).toFixed(1)+' dB');
 for(const n of ['smierc','kamien','ciern','kostki'])spr(n+' wobec muzyki',o.wynik[n][0]-m>-9,(o.wynik[n][0]-m).toFixed(1)+' dB');
 spr('dziewięć naraz bez trzasku',o.razem<-1.5,o.razem+' dB');
 // prawdziwe włączenie dźwięku dotknięciem: gra ma działać i niczego nie zgubić
 await ev(`AC=null;GL=null;GD=null;1`); await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:60}]}); await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await ev(`budzik();1`); await zz(900);
 const z=await ev(`(()=>{const b=[];for(const n of Object.keys(DZW)){try{ostatni={};dzw(n);dzw(n,.7)}catch(e){b.push(n+' '+e.message)}}return JSON.stringify([AC&&AC.state,!!GD,wzm,b])})()`); spr('dźwięk po dotknięciu',z==='["running",true,1,[]]',z);
 console.log(zle?'ŹLE '+zle:'WSZYSTKO DOBRZE głośność');
};
