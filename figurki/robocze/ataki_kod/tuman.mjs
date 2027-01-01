import fs from 'node:fs';
export default async ({ev,zz})=>{
  await ev(fs.readFileSync(process.env.BOTY+'/cala_podroz.js','utf8')+fs.readFileSync(process.env.BOTY+'/scena.js','utf8')+';1'); await ev(fs.readFileSync(new URL('./silnik.js',import.meta.url),'utf8')+';1');
  await ev(`(async()=>{__ziarno(4);const s=stanNa(0,2);delete s.test;$('start').hidden=true;pauza=false;await podroz(s);for(let i=0;i<400&&wczytuje;i++)await new Promise(r=>setTimeout(r,25));tryb='gra';for(let i=0;i<150;i++){S.mag.nietyk=9;krok(1/60)}pauza=true;const p=S.mapa[S.nr];window.srN=[p.sr.x,p.sr.y+6]})()`);
  console.log(await ev(`(async()=>{await Nag.start({r:['wiatr'],m:['trucizna','trucizna'],l:0,T:4,wid:400,P:[['slime',-120,-40],['slime',120,-40]],ster:t=>t<3?[0,0]:t<3.9?[1,0]:t<4.8?[0,0]:t<6.6?[-1,0]:[0,0]});const o=[];for(let i=0;i<60*8;i++){Nag.krok1();if(i%18===0&&i>160){const q=S.kom[0]?.o;o.push([(i/60).toFixed(1),Math.round(S.mag.x-srN[0]),q?Math.round(q.x-srN[0]):null].join(':'))}}return 'czas:mag:tuman (wrogowie -120 i 120)  '+o.join('  ')})()`));
  // ile trwa lot gwiazdy, a kiedy liczba
  console.log(await ev(`(async()=>{await Nag.start({r:['swiatlo'],m:['zimno','zimno'],l:0,T:4,wid:400,P:[['slime',-118,-58],['grzyb',-104,48],['slime',108,-64],['grzyb',128,30],['slime',18,-112]]});const o=[];for(let i=0;i<200&&!o.length;i++){Nag.krok1();const s=S.smugi.filter(s=>s.typ==='swiatlo');if(s.length)o.push(i,s.map(q=>q.d),(S.liczby||[]).map(q=>Math.round(q.n)+' wiek '+(S.t-q.od).toFixed(3)))}return JSON.stringify(o)})()`));
};
