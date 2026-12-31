// Czy moce robią to, co obiecują: szybkość ataku, Trzecie oko, Kołczan, Kaczka i Korona przy combach, dolewka śmierci, Pożar lasu na bossie, Łza feniksa po odświeżeniu
import fs from 'node:fs'; import { sedzia } from './palec.mjs';
export default async ({ ev, zz }) => {
  const ok = sedzia(), j = async x => JSON.parse(await ev(`JSON.stringify(${x})`)); await ev(fs.readFileSync(new URL('./scena.js', import.meta.url), 'utf8') + ';1');
  const start = async kod => { await ev(kod); for (let i = 0; i < 150 && !await ev(`!wczytuje&&tryb==='gra'&&S?.mag?.t>.2`); i++) await zz(100); };
  await start(`$('start').hidden=true;start_(3,3)`); await ev(`pauza=true;window.requestAnimationFrame=()=>0;PDR.roz=PDR.ob=3;PDR.mie={};1`);
  await ev(`(()=>{const m=S.mag;window.sr=[m.x,m.y];RZECZY.__t=['próba','kap','',{},''];
    window.scena_=(r,mm,moc,P,o={})=>{__ziarno(7);czysc();S.trwa=[];S.gasna=[];S.kom={};S.kaczR={};S.rzT={};S.zacm=0;S.kolej=0;m.co={};m.x=sr[0];m.y=sr[1];m.idzie=0;PDR.kr=2;(PDR.kosci.nau||={}).srod=1;/* czar w jaskini zna tylko dawny zapis */PDR.r=[r[0]||null,r[1]||null,r[2]||null];PDR.m=[mm[0]||null,mm[1]||null,mm[2]||null];RZECZY.__t[3]=moc;przedmioty=PDR.prz=['__t'];ustawW(P,o.boss||0,o.hp||1e7);return S.wrogowie.map(w=>[w,w.x,w.y])};
    window.licz_=(X,sek,co)=>{for(let i=0;i<sek*60;i++){m.max=99;if(!co)m.hp=99;m.nietyk=1;m.pada=0;S.mapa[S.nr].przerwa=9;ster.x=ster.y=0;for(const[w,x,y]of X)if(!w.wKuli&&!w.lata&&!w.pada){w.x=x;w.y=y;w.czeka=99}krok(1/60);S.kulki=[];S.monety=[];if(co)co(i)}return X.reduce((a,[w])=>a+w.max-w.hp,0)};
    window.PIEC_=[[0,-110],[95,-60],[-95,-60],[70,60],[-70,60]];window.DALEKO_=[[0,-190],[170,-60],[-170,-60],[70,130]]})();1`);
  const razy = async (r, m, P) => { const [a, b] = await j(`[0,60].map(t=>licz_(scena_(${r},${m},{tempo:t},${P}),20))`); return b / a; };
  let x = await razy(`['piorun','piorun','piorun']`, '[]', 'PIEC_'); ok(x > 2.1, `szybkość ataku +60%, trzy różdżki: x${x.toFixed(2)}`);
  x = await razy(`['natura']`, '[]', 'PIEC_'); ok(x > 1.9, `szybkość ataku +60%, duszek: x${x.toFixed(2)}`);
  x = await razy(`['woda']`, `['piorun','piorun']`, 'DALEKO_'); ok(x > 1.7, `szybkość ataku +60%, Bańka pod prądem: x${x.toFixed(2)}`);
  x = await j(`[0,60].map(t=>{const X=scena_([],[],{tempo:t,totem:1},PIEC_);return licz_(X,15)})`); ok(x[0] > 0 && x[0] === x[1], `duszek z latarni bije zawsze tak samo (${x})`);
  const S8 = await j(`Object.values(REAKCJE).filter(R=>R.strzal).map(R=>[R.id,R.nazwa])`); ok(S8.length === 8, 'osiem comb strzela');
  for (const [id, n] of S8) {
    const q = await j(`(()=>{const R=REAKCJE['${id}'],st=R.strzal;let l=[];R.strzal=function(q,w,c,n){l.push([S.wrogowie.indexOf(w),c,q.dw||0,S.t]);const t=st.call(this,q,w,c,n);l.at(-1)[4]=S.wrogowie.indexOf(q.cel);return t};try{return [{},{drugi:100},{skok:1},{kryt:100}].map(moc=>{l=[];licz_(scena_([R.k],[R.a,R.b],moc,PIEC_),30);return l})}finally{R.strzal=st}})()`), [zw, ko, ka, tr] = q, gl = l => l.filter(s => !s[2]), dr = l => l.filter(s => s[2]);
    const inny = l => l.every((s, i) => !s[2] || s[0] !== l.slice(0, i).filter(o => !o[2]).at(-1)[4]);
    ok(!dr(zw).length && dr(ko).length >= gl(ko).length - 1 && inny(ko), `${n}: Kołczan strzela drugi raz, w innego wroga (${gl(ko).length}+${dr(ko).length})`);
    ok(dr(ka).length >= 2 && Math.abs(dr(ka).length - gl(ka).length / 4) <= 1 && inny(ka), `${n}: Kaczka co czwarty strzał (${gl(ka).length}+${dr(ka).length})`); ok(Math.abs(tr[0][1] / zw[0][1] - 3) < .01, `${n}: Trzecie oko bije potrójnie`);
  }
  for (const [id, n] of await j(`Object.values(REAKCJE).map(R=>[R.id,R.nazwa])`)) { const q = await j(`(()=>{const R=REAKCJE['${id}'];return [0,30].map(z=>{let n=0;licz_(scena_([R.k],[R.a,R.b],{reakZ:z},PIEC_),7,()=>{S.mag.hp=99;S.mag.idzie=S.t%2<1?1:0;for(const o of S.trwa)n=max(n,o.w)});return n})})()`); ok(q[0] > 0 && q[1] / q[0] > 1.22, `${n}: z Koroną większy obrazek (${q.map(Math.round)})`); }
  x = await j(`(()=>{RZECZY.__t[3]={reakZ:30};rS=1;const o=zjawa('re_smierc_kamien_kamien',0,0,60,.7,{nr:0,rs:1});S.trwa=[];return o.w})()`); ok(x === 60, 'nagrobek potwora nie rośnie od Korony');
  x = await j(`(()=>{const l=[];licz_(scena_(['ogien'],['natura','natura'],{},[[0,-110]],{boss:1}),16,i=>{S.mag.hp=99;if(i%240===239)l.push(Math.round(S.kom[0].o.w))});return l})()`); ok(x[0] < x[1] && x[1] < x[2] && x[2] < x[3], `Pożar lasu rośnie na bossie (${x})`);
  for (const k of ['ogien', 'piorun', 'natura', 'zimno', 'woda', 'trucizna', 'swiatlo', 'kamien', 'wiatr']) {
    x = await j(`[[1,1e6],[0,1e6],[0,1]].map(([boss,hp])=>{const X=scena_([],['smierc','smierc','smierc'],{},[[0,-120],[50,-110]],{boss,hp});PDR.lad=1;PDR.s=['${k}'];S.mag.max=99;S.mag.hp=5;S.mag.lek=0;pauza=false;const r=Srodek.rzuc();pauza=true;licz_(X,10,()=>0);return r?S.mag.hp-5:9})`); ok(x.every(q => q === 0), `czar ${k} ze środka: runy śmierci nic do niego nie dokładają (${x})`);
  }
  // Łza feniksa: zapis taki jak w prawdziwej Podróży
  const umrzyj = `(()=>{const m=S.mag;S.wrogowie=[];S.bije=null;S.pokaz=0;S.stopDo=0;m.t=9;m.pada=0;m.hp=1;m.nietyk=0;boli(1,1);return m.pada?0:m.hp})()`, wejdz = s => start(`pauza=false;delete RZECZY.__t;podroz(${s}).then(()=>{pauza=true});1`);
  await wejdz(`(()=>{const s=stanNa(1,1);delete s.test;s.prz=['feniks'];return s})()`); const a = await j(`[${umrzyj},JSON.parse(store.get('fig_podroz')).wskrz]`); ok(a[0] === 6 && a[1] === 2, `Łza feniksa ratuje i od razu się to zapisuje (${a})`);
  await wejdz(`czytaj()`); x = await j(umrzyj); ok(x === 0, `po odświeżeniu strony nie ratuje drugi raz (${x})`); ok(await ev(`!('wskrz' in JSON.parse(store.get('fig_podroz')))`), 'po porażce Łza wraca do zapisu'); await wejdz(`czytaj()`); x = await j(umrzyj); ok(x === 6, `po porażce znowu ratuje (${x})`);
  await wejdz(`(()=>{const s=czytaj();s.kr=2;s.nr=0;delete s.tu;return s})()`); x = await j(umrzyj); ok(x === 6, `w nowej krainie znowu ratuje (${x})`);
  ok.koniec('moce');
};
