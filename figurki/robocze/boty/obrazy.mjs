// dwadzieścia stałych stanów gry do porównywania obrazków (porownaj.mjs). Dwa przebiegi tej samej wersji dają te same piksele, bo:
// zegar (klatki, czasomierze, performance.now, data) idzie tylko wtedy, gdy go tu popchniemy; każdy stan rusza dwa razy, a za pierwszym razem tylko doczytuje obrazki; animacje CSS stoją w jednym miejscu.
// BEZ=zegar, BEZ=rozgrzewka, BEZ=css albo BEZ=ziarno wyłącza jedno z nich (po przecinku kilka): tak widać, co psuje porównanie. TYLKO=wzór nazw. WOLNO=1: obrazki przychodzą w losowej kolejności, jak z prawdziwej sieci.
import fs from 'node:fs';
const walka = (kr, nr, r, m, kl = 210) => ({ s: `await podroz(stanU(${kr},${nr},${JSON.stringify(r)},${JSON.stringify(m)}));`, p: `const p=S.mapa[S.nr];S.mag.x=p.sr.x;S.mag.y=p.sr.y;`, kl });
const egz = `store.set('fig_egzamin','1');const s=Egz.nowy({p:'kichot',l:0,w:null,z:'t1'});s.egz.nast=1;Egz.nastepny(s);`;
const ZEJDZ = `for(let i=0;i<900&&tryb==='stolik';i++){if(i%60===0)Stolik.dalej();await tyk_()} for(let i=0;i<60;i++)await tyk_();`; // od stołu odchodzi się guzikiem, inaczej zostaje pod następnym obrazkiem
const BEZ_LOGO = `window.logo_=t=>{for(const c of document.querySelectorAll('#start .tytul canvas'))c.style.visibility=t?'':'hidden'};logo_(0);`; // tytuł buja się na sprężynach od samego wczytania, więc jego położenie zależy od tego, jak długo trwał start
export const STANY = {
  menu: { s: `Kupcy.schowaj();Egz.zamknij();$('start').hidden=false;` + BEZ_LOGO, kl: 5, po: `logo_(1)` },
  opcje: { s: `$('start').hidden=false;otworzOpcje();` + BEZ_LOGO, kl: 5, po: `zamknijOpcje();logo_(1)` },
  postacie: { s: `$('start').hidden=true;Egz.pokaz('wybor');`, kl: 40 },
  ranking: { s: `store.set('fig_rank2',JSON.stringify([{p:'kichot',oc:3,zar:240,t:300,dz:'2026-01-02',w:null,id:'a'},{p:'dukata',oc:1,zar:90,t:120,dz:'2026-01-03',w:null,id:'b'}]));Egz.pokaz('ranking');`, kl: 5 },
  wyzwanie: { s: `Egz.pokaz('wyzwanie');`, kl: 5 },
  komisja: { s: egz + `PDR=s;Egz.przelicz();Egz.zapisz();Egz.wroc();`, kl: 420, po: `Egz.zamknij()` },
  las: walka(0, 2, ['ogien', 'piorun'], ['zimno']), bagno: walka(1, 2, ['natura', 'woda'], ['trucizna', 'ogien']), jaskinia: walka(2, 2, ['zimno', 'swiatlo', 'ogien'], ['kamien', 'wiatr']), cmentarz: walka(3, 2, ['smierc', 'trucizna', 'piorun'], ['woda', 'natura']), swiatynia: walka(4, 2, ['kamien', 'wiatr', 'swiatlo'], ['ogien', 'smierc', 'zimno']),
  boss_lasu: walka(0, 9, ['ogien', 'piorun'], ['zimno'], 170), boss_cmentarza: walka(3, 9, ['ogien', 'natura', 'zimno'], ['wiatr', 'woda', 'ogien'], 170),
  combo: walka(3, 3, ['kamien', 'piorun', 'swiatlo'], ['ogien', 'ogien', 'woda'], 200),
  pauza: { s: `await podroz(stanU(3,2,['zimno','ogien','woda'],['wiatr','piorun','ogien'],{prz:['totem','raki','kaczka','korona']}));`, p: `otworzPauze();`, kl: 5, po: `zamknijPauze()` },
  stol_kosci: { s: `const s=stanNa(3,4);Object.assign(s,{okno:0,roz:3,ob:3,prz:[]});Kosci.dobierz(s,9,1);Kosci.nakryj=()=>{};s.kosci.kub=[0,1,2,3].map(i=>Kosci.kosc(s.runy[i],Math.random,i>2?1:0,s.runy));await podroz(s);`, p: `Stolik.otworz();`, kl: 260, w: `if(i===70)$('sk_dalej').onclick();`, po: ZEJDZ },
  stol_polka: { s: `const s=stanNa(3,4);Object.assign(s,{okno:0,roz:3,ob:3,prz:[]});Kosci.dobierz(s,9,1);Kosci.nakryj=()=>{};s.kosci.kub=[];await podroz(s);`, p: `Stolik.otworz();`, kl: 120, po: ZEJDZ },
  ksiega: { s: `const s=stanNa(3,4);Object.assign(s,{okno:0,roz:3,ob:3,prz:[]});Kosci.dobierz(s,9,1);Kosci.nakryj=()=>{};s.kosci.kub=[];await podroz(s);`, p: `Stolik.otworz();`, kl: 130, w: `if(i===120)$('sk_comba').onclick();`, po: `$('wez').onclick();` + ZEJDZ },
  kupiec: { s: `const s=stanU(1,3,['ogien','woda','zimno'],['wiatr']);s.ile=500;await podroz(s);`, p: `Kupcy.nast('goblin');`, kl: 90, po: `Kupcy.schowaj()` },
  gra_lisa: { s: `const s=stanU(1,3,['ogien','woda','zimno'],['wiatr']);s.ile=500;s.zet=0;await podroz(s);`, p: `Kupcy.nast('lis');`, kl: 140, w: `if(i===60){Kupcy._.zagraj(0);Kupcy._.ek='gra'}`, po: `Kupcy.schowaj()` },
  smierc: { ...walka(3, 2, ['ogien', 'natura', 'zimno'], ['wiatr'], 260), w: `if(i===90)S.mag.hp=.001;if(i>90&&!S.koniec&&!S.mag.pada)S.kulki.push({x:S.mag.x,y:S.mag.y,z:20,vx:0,vy:0,t:0,img:'po_skala'});`, po: `$('koniec').hidden=true` },
  egzamin: { s: egz + `$('start').hidden=true;await podroz(s);S.nr=1;`, p: `const p=S.mapa[1];S.nr=1;S.mag.x=p.sr.x;S.mag.y=p.sr.y;`, kl: 160 },
};
export default async ({ ev, zz, c }) => {
  const BEZ = (process.env.BEZ || '').split(','), WZ = new RegExp(process.env.TYLKO || '.'), KAT = process.env.KAT, W = +process.env.W || 390, H = +process.env.H || 700; for (let i = 0; i < 40 && !await ev(`$('ladowanie').hidden`); i++) await zz(100); // ekran wczytywania schodzi, zanim zegar stanie
  await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url), 'utf8') + `;store.usun('fig_podroz');store.set('fig_srodek1','1');
    window.obrazki_=[];{const I_=Image;window.Image=function(a,b){const i=new I_(a,b);obrazki_.push(i);return i}}
    window.realnie_=(f=>ms=>new Promise(r=>f(r,ms)))(setTimeout.bind(window));
    window.zeg_={t:1e7,kl:[],cz:new Map(),id:1e6};
    if(${!BEZ.includes('zegar')}){const Z=zeg_,D=Date;performance.now=()=>Z.t;window.Date=class extends D{constructor(...a){a.length?super(...a):super(2026,0,2,12)}static now(){return 1767351600000+Z.t}};
      window.requestAnimationFrame=f=>{Z.kl.push([++Z.id,f]);return Z.id};window.cancelAnimationFrame=n=>{Z.kl=Z.kl.filter(q=>q[0]!==n)};
      window.setTimeout=(f,ms=0,...a)=>{Z.cz.set(++Z.id,{f,a,t:Z.t+ms});return Z.id};window.setInterval=(f,ms=0,...a)=>{Z.cz.set(++Z.id,{f,a,t:Z.t+ms,co:Math.max(1,ms)});return Z.id};{const k=clearTimeout.bind(window);window.clearTimeout=window.clearInterval=n=>{Z.cz.delete(n);k(n)}}
      window.tyk_=(kl=1)=>{Z.t+=1000/60;for(const [n,q] of [...Z.cz])if(q.t<=Z.t&&Z.cz.has(n)){q.co?q.t=Z.t+q.co:Z.cz.delete(n);q.f(...q.a)}if(kl){const l=Z.kl;Z.kl=[];for(const q of l)q[1](Z.t)}}}
    else window.tyk_=()=>new Promise(r=>requestAnimationFrame(r));
    window.wczyt_=async()=>{for(let i=0;i<600;i++){if(!Object.keys(LAZ).some(n=>LAZ[n]===1&&!I[n])&&obrazki_.every(q=>q.complete)&&[...document.images].every(q=>q.complete||!q.getClientRects().length)&&!wczytuje)return i;await realnie_(10)}return -1};
    window.pewnie_=async f=>{let k=0;const p=f().then(()=>{k=1},e=>{k=e});for(let i=0;i<3000&&!k;i++){await realnie_(i<30?2:5);if(!k&&i>=30)await tyk_(0)}if(k!==1)throw k||new Error('stan nie rusza')};1`);
  if (process.env.WOLNO) await ev(`{const o=obrazek;obrazek=(...a)=>o(...a).then(i=>realnie_(crypto.getRandomValues(new Uint8Array(1))[0]/4).then(()=>i))}1`); await zz(300); const zle = [], licz = {};
  for (const [n, q] of Object.entries(STANY)) { if (!WZ.test(n)) continue;
    const nr = Object.keys(STANY).indexOf(n) + 1; try { for (const raz of BEZ.includes('rozgrzewka') ? [2] : [1, 2]) await ev(`(async()=>{ if(${!BEZ.includes('zegar')}){zeg_.t=${nr * 2 + raz}*1e7;tyk_();tyk_()} /* skok zegara: wszystko, co czekało, kończy się przed nowym stanem */ const ZI=()=>{${BEZ.includes('ziarno') ? '' : `__ziarno(${nr * 101})`}}; ZI(); pauza=false; await pewnie_(async()=>{${q.s}}); ${BEZ.includes('rozgrzewka') ? '' : 'await wczyt_();'} ZI(); ${q.p || ''};
      for(let i=0;i<${q.kl};i++){if(S&&S.mag&&!${n === 'smierc'}){S.mag.hp=S.mag.max=14} ${q.w || ''} await tyk_()} ${BEZ.includes('rozgrzewka') ? '' : `await wczyt_();${raz === 1 ? `for(let i=0;i<3;i++)await tyk_();await wczyt_();` : ''}`} ${raz === 1 ? (q.po || '') + ';' : ''} })()`);
      if (!BEZ.includes('css')) await ev(`for(const a of document.getAnimations()){const k=a.effect?.getComputedTiming().endTime;if(k===Infinity){a.pause();a.currentTime=1000}else a.finish()}1`);
      let b = null, i = 0; for (; i < 8; i++) { const r = await c('Page.captureScreenshot', { clip: { x: 0, y: 0, width: W, height: H, scale: 1 / 3 } }); if (r.data === b) break; b = r.data; await zz(60); } licz[n] = i; fs.writeFileSync(`${KAT}/${n}.png`, Buffer.from(b, 'base64')); await ev(`(async()=>{${q.po || ''}})()`);
    } catch (e) { zle.push(n); console.log('ŹLE obraz', n, e.message.slice(0, 300)); } }
  const b = await ev('bledy'); if (b.length) console.log('ŹLE', b.slice(0, 4).join(' | ')); console.log('OBRAZY', Object.keys(licz).length, JSON.stringify(Object.entries(licz).filter(q => q[1] > 1)));
};
