// Zasada autora z 2027-01-01: boss zaczyna atak najdalej co 4 s (najlepiej co 3) i chodzi z prędkością 70–90% maga, wszędzie. Scenariusz do foto.mjs: każdy boss Przygody i Egzaminu, obie połowy życia.
// KTO=krolowa,golem wybiera bossów, SEK długość pomiaru jednej połowy. Wypisuje WSZYSTKO DOBRZE albo ŹLE. Atak, który sam trwa dłużej niż 4 s, może odsunąć następny najwyżej o 2,3 s od swojego końca.
import fs from 'node:fs';
const T = n => fs.readFileSync(new URL('./' + n, import.meta.url), 'utf8');
export default async ({ ev, zz }) => {
  const SEK = process.env.SEK || 90, KTO = (process.env.KTO || '').split(',').filter(Boolean);
  for (let i = 0; i < 240; i++) { await zz(250); if (await ev(`typeof dociagniete!=='undefined'&&!!dociagniete&&!$('start').hidden&&$('ladowanie').hidden`).catch(() => 0)) break; }
  for (const n of ['cala_podroz.js', 'balans.js', 'balans_egz.js']) await ev(T(n) + ';1');
  await ev(`window._bal.cisza();for(const k of ['fig_kosc1','fig_kosc2','fig_zloty','fig_srodek1','fig_czas','fig_pola','fig_ster'])store.set(k,'1');store.set('fig_rank2','[{"p":"blefomir","oc":1,"zar":1,"t":1,"w":null,"id":"x"}]');1`);
  const S0 = ['krolowa', 'krolzab', 'kroltroli', 'wampir', 'kolos'], N = { wiertlo: 'kopalnia', sfinks: 'piaski', piecuch: 'wulkan', tort: 'slodycze', osmiornica: 'glebina', mol: 'biblioteka', dyrektor: 'cyrk' };
  const L = [...['golem', ...S0].map(b => ['prz', b]), ...[...S0, ...Object.keys(N)].map(b => ['egz', b])].filter(x => !KTO.length || KTO.includes(x[1])); let zle = 0;
  for (const [TR, BOSS] of L) {
    const r = JSON.parse(await ev(`(async()=>{
      const BOSS='${BOSS}',SEK=${SEK},STARE=${JSON.stringify(S0)},NOWE=${JSON.stringify(N)},golem=BOSS==='golem',h={...REKI.sredni,umie:.7},wy=[]; let s; window.__ziarno(17); _bal.siej(5);
      if('${TR}'==='prz'){const kr=golem?0:STARE.indexOf(BOSS);s=stanNa(kr,KRAINY[kr].m.findIndex(p=>golem?p.fale.flat().some(n=>goly(n)==='golem'):p.boss));delete s.test;s.prz=[];}
      else{const kr=STARE.includes(BOSS)?STARE.indexOf(BOSS):Nk.nr(NOWE[BOSS]);for(let i=0;;i++){if(i>6000)throw new Error('nie ma takiej krainy');s=Egz.nowy({p:'kichot',w:null,z:'m0_'+i,l:0});if(s.kr===kr)break}
        s.egz.rz.bo=STARE.includes(BOSS)?[kr]:s.egz.rz.bo.slice(0,1);s.egz.kl=[];s.prz=[];s.nr=Egz.mapa(s).findIndex(p=>p.boss);Egz.przelicz(s);}
      $('start').hidden=$('egz').hidden=true;pauza=false;await podroz(s);for(let i=0;i<400&&wczytuje;i++)await new Promise(r=>setTimeout(r,25));pauza=true;tryb='gra';
      const D=1/60,m=S.mag,cisza=()=>{m.nietyk=9;m.hp=m.max;m.co??={};for(let i=0;i<3;i++)m.co[i]=9;}; let w=null,nd=0; const wid=new WeakMap();
      for(let i=0;i<3000;i++){cisza();const p=S.mapa[S.nr];if(tryb==='rozdzka')tryb='gra';if(p.stan!=='walka'){m.x=p.sr.x;m.y=p.sr.y+60}krok(D);w=S.wrogowie.find(w=>w.k===BOSS&&!w.pada);if(w&&w.t>.34)break}
      if(!w)throw new Error('nie ma bossa');
      for(const faza of golem?[1]:[1,2]){ let t0=null,a0=null,c0=null,d0=0,t=0,ost=null,kon=null; const od=[];
        for(let i=0;i<60*(SEK+12);i++){
          cisza();w.wolny=w.lod=w.porazenie=w.pnacza=w.zimno=0;w.trzyma=0;S.zetony=[];S.monety=[];w.hp=golem?w.max:w.max*(faza===1?.9:.45);
          for(const o of S.wrogowie)if(o!==w&&!o.pada&&!o.kukla&&o.t>.6&&!(o.nowy>0))traf(o,1e9,1);
          if(S.t>=nd){nd=S.t+h.co*(.8+_bal.los()*.4);[ster.x,ster.y]=_bal.reka(h,wid)}
          krok(D);if(w.pada)throw new Error('boss padl');if(tryb!=='gra')tryb='gra';
          if(t0===null&&i>90&&(faza===1||w.faza>=1))t0=S.t; if(t0!==null&&S.t-t0>SEK)break;
          const nowy=w.at&&w.at!==a0||!w.m.ataki&&w.cel&&w.cel!==c0;
          if(t0!==null&&nowy){if(ost!==null)od.push([S.t-ost,kon===null?0:kon-ost]);ost=S.t;kon=null}
          if(a0&&!w.at&&kon===null)kon=S.t; a0=w.at;c0=w.cel;
        } // szybkość: mag stoi, boss idzie do niego z daleka i nie atakuje
        const pol=p=>p.kafle.filter(k=>k.stan==='lezy').map(k=>({x:hx(k.c),y:hy(k.j)})),K=pol(S.mapa[S.nr]);
        for(let q=0;q<40&&t<9;q++){ for(let i=0;i<400&&(w.at||w.cel||w.skacze||w.nkSkok||w.ukr||w.z>1);i++){cisza();w.atCd=9;krok(D);w.hp=w.max*(faza===1?.9:.45);if(tryb!=='gra')tryb='gra'}
          const a=K[floor(_bal.los()*K.length)],b=K[floor(_bal.los()*K.length)],dd=hypot(a.x-b.x,(a.y-b.y)/.85);if(dd<330||dd>560)continue; w.x=a.x;w.y=a.y;w.cel=null;ster.x=ster.y=0;let u=0;const x0=w.x,y0=w.y;
          for(let i=0;i<360;i++){cisza();m.x=b.x;m.y=b.y;w.atCd=9;w.skok=9;w.wolny=w.lod=w.porazenie=w.pnacza=w.zimno=0;w.trzyma=0;S.zetony=[];w.hp=w.max*(faza===1?.9:.45);for(const o of S.wrogowie)if(o!==w&&!o.pada&&!o.kukla&&o.t>.6&&!(o.nowy>0))traf(o,1e9,1);krok(D);if(tryb!=='gra')tryb='gra';const l=hypot(w.x-x0,(w.y-y0)/.85);u=i*D;if(w.nkSkok||w.ukr||w.cel)break;if(l>dd-200){d0+=l;t+=u;break}}
        } wy.push({faza,ile:od.length,v:t>1?d0/t/MAG_V:null,t,od});
      } return JSON.stringify(wy)})()`));
    for (const x of r) { const g = x.od.map(a => a[0]), sr = g.reduce((a, b) => a + b, 0) / g.length, pozne = x.od.filter(([o, k]) => o > Math.max(4.15, k + 2.3)).map(a => a[0].toFixed(1) + '/' + a[1].toFixed(1)), ok = x.ile >= 2 && pozne.length <= x.ile * .2 && (x.v === null || x.v > .58 && x.v < .98 /* jedno przejście myli się o kilka procent, bo boss idzie krokami */); if (!ok) zle++;
      console.log(ok ? 'dobrze' : 'ŹLE', TR, BOSS, 'połowa', x.faza, '| atak co', sr.toFixed(1), 's, najdłużej', Math.max(...g).toFixed(1), '| chodzi', x.v === null ? '-' : Math.round(x.v * 100) + '%', 'przez', x.t.toFixed(0), 's', pozne.length ? '| późne ' + pozne : ''); }
  }
  console.log(zle ? 'ŹLE: ' + zle : 'WSZYSTKO DOBRZE');
};
