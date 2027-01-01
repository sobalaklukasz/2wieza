// Lis, sroka i krasnolud bez niczego, co przypomina hazard (autor, 2027-01-01): zawsze co najmniej 1 żeton (także gdy gracz nic nie robi, wychodzi w środku albo zamyka grę),
// żeton lisa leży zawsze tam, gdzie gracz go widział, nie ma grania o więcej, a na ekranie nie ma starych słów. Czas idzie ręcznie.
import fs from 'node:fs'; import { sedzia } from './palec.mjs';
export default async ({ ev, zz, c }) => {
  const ok = sedzia(), J = async x => JSON.parse(await ev(`JSON.stringify(${x})`)), tu = n => fs.readFileSync(new URL(n, import.meta.url), 'utf8');
  const pomoc = async nowa => { await ev(tu('./cala_podroz.js') + ';1'); await ev(tu('./gry.js') + ';1');
    await ev(nowa ? `(async()=>{ Kupcy.stoj=1; const s=stanU(1,3,['ogien','woda','zimno'],['wiatr']); s.ile=5000; s.zet=0; $('start').hidden=true; await podroz(s); PDR.test=0; /* prawdziwy zapis, nie ten z testów */ pauza=true; })()` : `(async()=>{Kupcy.stoj=1;pauza=false;await Zapis.podroz();pauza=true})()`); await zz(300);
    await ev(`window.krokK=n=>{for(let i=0;i<n;i++)Kupcy._.klatka(1/60)};window.tapK=(x,y)=>{const P=Kupcy._.P;P.x=x;P.y=y;P.d=0;P.dn=1;krokK(1);P.dn=0};
    window.ID=['lis','sroka','krasnolud'];window.gram=id=>{S.ile=5000;if(Kupcy._.s.K!==id||!Kupcy._.s.st.gry||Kupcy.odsl()>4||Kupcy._.s.st.zet>=24)Kupcy.nast(id);Kupcy._.s.st.zet=0;krokK(40);const c=S.ile;tapK(...Kupcy.GRAM);krokK(25);if(Kupcy._.s.ek==='wstep'){tapK(220,551);krokK(25)}return [Kupcy._.s.ek,c-S.ile,Kupcy._.s.st.gry]};
    window.doK=(f,n=9000)=>{let i=0;while(!f(Kupcy._.s,Kupcy._.G)&&i++<n)krokK(1);return i<=n};1`); };
  await pomoc(1);

  for (const id of ['lis', 'sroka', 'krasnolud']) {
    const a = await J(`(gram('${id}'))`); ok(a[0] === 'gra' && a[1] === 0 && a[2] === 2, `${id}: gra jest za darmo i są 3 ${JSON.stringify(a)}`);
    const zap = await J(`Object.values(localStorage).some(v=>{try{return Object.values(JSON.parse(v).skl||{}).some(k=>k.id==='${id}'&&k.bank===1)}catch(e){return 0}})`); ok(zap, `${id}: pewny żeton jest w zapisie zaraz po zapłaceniu`);
    const b = await J(`(()=>{krokK(4);tapK(259,33);const q=doK(s=>s.ek==='wynik');return [q,Kupcy._.s.zysk,Kupcy._.s.st.zet,Kupcy._.s.st.bank]})()`); ok(b[0] && b[1] === 1 && b[2] === 1 && !b[3], `${id}: kto wychodzi od razu, ma 1 żeton ${JSON.stringify(b)}`);
    await ev('krokK(25);tapK(220,551);krokK(30);1');
    const d = await J(`(()=>{gram('${id}');krokK(20);Kupcy.schowaj();tryb='gra';PDR.skl=JSON.parse(JSON.stringify(PDR.skl));PDR.skl={7777:Object.values(PDR.skl).find(q=>q.bank)};const z0=PDR.skl[7777].zet;Kupcy.nast('goblin');const z1=PDR.skl[7777].zet;krokK(5);return [z0,z1,Object.values(PDR.skl).some(q=>q.bank)||Kupcy._.s.st.zet>0]})()`);
    ok(d[0] === 0 && d[1] === 1 && !d[2], `${id}: gra przerwana, żeton zostaje u tego kupca, a u następnego liczy się od zera ${JSON.stringify(d)}`);
    const e = await J(`(()=>{gram('${id}');krokK(20);const p=S.mapa.find(p=>Kupcy.jest(p))||S.mapa[S.nr];Kupcy.schowaj();tryb='gra';PDR.skl=JSON.parse(JSON.stringify(PDR.skl));const z0=PDR.skl[kluczM(p)].zet;Kupcy.otworz(p);const z1=Kupcy._.s.st.zet;Kupcy.schowaj();tryb='gra';Kupcy.otworz(p);return [z0,z1,Kupcy._.s.st.zet]})()`);
    ok(e[0] === 0 && e[1] === 1 && e[2] === 1, `${id}: gra zamknięta w środku, po powrocie jest 1 żeton, i to tylko raz ${JSON.stringify(e)}`);
    const n = await J(`(()=>{gram('${id}');const P=Kupcy._.P;let i=0;while(Kupcy._.s.ek==='gra'&&i++<60*200){P.d=P.dn=0;const G=Kupcy._.G;if('${id}'==='lis'&&G.k==='wybor'){P.x=84+G.m[(G.pod+1)%3]*136;P.y=505;P.dn=1}if('${id}'==='sroka'&&G.k==='leci'&&G.y<.1){P.x=220;P.y=700;P.dn=1}if('${id}'==='krasnolud'&&G.py>250){P.x=220;P.y=400;P.dn=1}krokK(1)}return [Kupcy._.s.ek,Kupcy._.s.zysk,Kupcy._.s.st.zet]})()`);
    ok(n[0] === 'wynik' && n[1] >= 1 && n[2] >= 1 && (id === 'krasnolud' || n[1] === 1), `${id}: same pudła i tak dają żeton ${JSON.stringify(n)}`); await ev('krokK(25);tapK(220,551);krokK(30);1');
  }

  // lis: widz patrzy tylko na miejsca na stole i tylko na to, co widać
  const l = await J(`(()=>{const L=Kupcy.KUPCY.find(k=>k.id==='lis'),w=[];if(Kupcy._.s.K!=='lis')Kupcy.nast('lis');for(let kr=0;kr<5;kr++){const byl=PDR.kr;PDR.kr=kr;let zle=0,rund=0,zam=0,naj=9,skok=0,sr=0;for(let g=0;g<60;g++){L.start();const P=Kupcy._.P,G=Kupcy._.G;let widz=-1,za=null,runda=-1,pod=-1;for(let i=0;i<60*90&&G.k!=='koniec';i++){P.dn=P.d=0;
      if(G.k==='pokaz'){widz=G.m[G.pod];pod=G.pod;za=null}if(G.pod!==pod)skok++;if(G.za&&G.za!==za){za=G.za;zam++;naj=Math.min(naj,G.d);const a=G.m[za.a],b=G.m[za.b];widz=widz===a?b:widz===b?a:widz}
      if(G.k==='wybor'){P.x=84+widz*136;P.y=505;P.dn=1}const k0=G.k;L.krok(1/60);if(k0==='wybor'){rund++;if(G.m[G.wyb]!==widz||G.wyb!==G.pod)zle++}}}w.push([kr,rund,zle,skok,+(zam/rund).toFixed(1),+naj.toFixed(2)]);PDR.kr=byl}return w})()`);
  ok(l.every(q => q[1] === 180 && !q[2] && !q[3]), 'lis: żeton zawsze tam, gdzie widać [kraina, rund, źle, przeskoków, zamian na rundę, najszybsza zamiana s] ' + JSON.stringify(l));
  ok(l.every((q, i) => !i || q[4] > l[i - 1][4] && q[5] < l[i - 1][5]) && l[4][5] >= .27, 'lis: w dalszych krainach zamian jest więcej i są szybsze, ale zawsze do prześledzenia');

  // prawdziwe odświeżenie strony w środku gry
  await ev(`Kupcy.nast('sroka');gram('sroka');krokK(3);1`); const gry = await ev(`Kupcy._.s.st.gry`); await c('Page.reload'); await zz(800); for (let i = 0; i < 300 && !await ev(`typeof dociagniete!=='undefined'&&!!dociagniete&&!$('start').hidden`).catch(() => 0); i++) await zz(100);
  await pomoc(0); const r = await J(`(()=>{const q=Object.values(PDR.skl).find(q=>q.id==='sroka'),z0=q.zet,p=S.mapa.find(p=>Kupcy.jest(p))||S.mapa[S.nr];PDR.skl={[kluczM(p)]:q};Kupcy.otworz(p);return [z0,Kupcy._.s.st.zet,Kupcy._.s.st.gry]})()`); ok(r[0] === 0 && r[1] === 1 && r[2] === gry, 'strona odświeżona w środku gry: żeton czeka u kupca, a zagrana gra się liczy ' + JSON.stringify(r));

  // boty: nigdy mniej niż 1 i nigdy więcej niż 12
  await ev(`Kupcy.KUPCY.find(k=>k.id==='krasnolud').rys=()=>{};1`);
  for (const id of ['lis', 'sroka', 'krasnolud']) { await ev(`(async()=>{gryW={};for(const p of ['slaby','sredni'])await seria('${id}',p,${id === 'krasnolud' ? 4 : 30})})()`); const w = await J('gryW'); ok(Object.values(w).length === 2 && Object.values(w).every(q => q.zero === 0 && q.sr >= 1 && q.sr <= 12), `${id}: żadna gra bez żetonu ` + JSON.stringify(w)); }

  // słowa: wszystko, co te gry napiszą na ekranie, po polsku i po angielsku
  const STARE = /hazard|jackpot|stawk|zakład|podw[óo]j|wygran|zabiera|gram o|grasz dalej|kub(ek|k)|monet|casino|bet\b|double|coin|cups?\b|takes everything|play for/i;
  for (const j of ['pl', 'en']) { await ev(`ustawJezyk('${j}');1`); for (const id of ['lis', 'sroka', 'krasnolud']) {
    const t = await J(`(()=>{const w=new Set(),C=CanvasRenderingContext2D.prototype,f=C.fillText;const K=Kupcy.KUPCY.find(k=>k.id==='${id}');store.set('fig_gry','');S.ile=5000;Kupcy.nast('${id}');krokK(40);tapK(...Kupcy.GRAM);krokK(25);C.fillText=function(t,...a){w.add(String(t));return f.call(this,t,...a)};try{krokK(3);tapK(220,551);krokK(25);const P=Kupcy._.P;let i=0;while(Kupcy._.s.ek==='gra'&&i++<60*200){P.d=P.dn=0;const G=Kupcy._.G;if(G.k==='wybor'){P.x=84+(G.lv%2?G.m[G.pod]:G.m[(G.pod+1)%3])*136;P.y=505;P.dn=1}if(G.k==='leci'&&(G.lv%2?Math.abs(G.y-.5)<.03:G.y<.1)){P.x=220;P.y=700;P.dn=1}if('${id}'==='krasnolud'&&i%50===0){P.x=60+i%320;P.y=400;P.dn=1}krokK(1)}krokK(30)}finally{C.fillText=f}w.add(tl(K.m));return [...w]})()`);
    const zle = t.filter(q => STARE.test(q)), pl = j === 'en' ? t.filter(q => /[ąćęłńóśźż]/i.test(q)) : []; ok(t.length > 12 && !zle.length && !pl.length, `${id} ${j}: ${t.length} napisów, bez starych słów${j === 'en' ? ' i bez polskich' : ''} ${JSON.stringify([...zle, ...pl])}`); if (process.env.NAPISY) console.log(JSON.stringify(t));
  } }
  await ev(`ustawJezyk('pl');1`); ok.koniec('gry bez hazardu');
};
