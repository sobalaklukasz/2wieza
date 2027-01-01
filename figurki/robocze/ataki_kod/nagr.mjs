// node nagr.mjs <ziarno listy: nazwy po przecinku albo wszystko> ; nagrywa do kl/<nazwa>.mp4
import fs from 'node:fs'; import {spawn,execFileSync} from 'node:child_process'; import {KLIPY} from './klipy.mjs';
const IL=new RegExp('^('+process.env.NAG+')$'), OUT=process.env.KL; fs.mkdirSync(OUT,{recursive:true});
export default async ({ev,zz})=>{
  const q=fs.readFileSync(process.env.BOTY+'/cala_podroz.js','utf8')+fs.readFileSync(process.env.BOTY+'/scena.js','utf8'); await ev(q+';1');
  await ev(`for(const k of ['fig_kosc1','fig_zloty'])store.set(k,'1');1`); await ev(fs.readFileSync(new URL('./silnik.js',import.meta.url),'utf8')+';1'); const oko=new URL('./oko.js',import.meta.url); if(fs.existsSync(oko))await ev(fs.readFileSync(oko,'utf8')+';1');
  await ev(`(async()=>{__ziarno(4);const s=stanNa(0,${process.env.NR||2});delete s.test;$('start').hidden=true;pauza=false;await podroz(s);for(let i=0;i<400&&wczytuje;i++)await new Promise(r=>setTimeout(r,25));tryb='gra';for(let i=0;i<150;i++){S.mag.nietyk=9;krok(1/60)}pauza=true;const p=S.mapa[S.nr];window.srN=[p.sr.x,p.sr.y+6];window.pN=p;S.wrogowie=[];for(let i=0;i<30;i++)rysuj()})()`);
  for(const [n,c] of Object.entries(KLIPY)){ if(!IL.test(n))continue;
    const cf=`({${Object.entries(c).map(([k,v])=>k+':'+(typeof v==='function'?v.toString():JSON.stringify(v))).join(',')}})`;
    await ev(`Nag.start(${cf})`); await zz(450); await ev(`Nag.start(${cf})`); if(c.oko!==undefined)await ev(`window.OKO=${c.oko};1`); await ev(`Nag.rozgrzej(${c.roz??2});1`); await zz(150);
    const N=await ev('Nag.N()'),kl=[]; for(let i=0;i<N;i+=20)for(const [j,d] of await ev(`Nag.nagraj(${i},20)`))kl[j]=Buffer.from(d.split(',')[1],'base64');
    const br=[...kl.keys()].filter(i=>!kl[i]); if(br.length)console.log('BRAK klatek',n,br.length);
    const f=`${OUT}/${n}.mp4`; const robCrf=crf=>new Promise(r=>{const p=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-an','-c:v','libx264','-preset','veryslow','-profile:v','high','-level','4.0','-pix_fmt','yuv420p','-x264-params',process.env.X264||'aq-mode=3:aq-strength=1.1:deblock=1,1:keyint=300:bframes=6:ref=5','-crf',String(crf),'-movflags','+faststart','-map_metadata','-1',f],{stdio:['pipe','inherit','inherit'],windowsHide:true});p.on('exit',r);for(const b of kl)p.stdin.write(b);p.stdin.end()});
    let crf=+(process.env.CRF||25); for(;;){await robCrf(crf); if(fs.statSync(f).size<345e3||crf>34)break; crf+=2;} 
    const J=c.plakat??Math.floor(kl.length*.5); fs.writeFileSync(`${OUT}/${n}.jpg`,kl[J]); fs.mkdirSync(`${OUT}/k`,{recursive:true}); const IK=+process.env.IK||8; for(let i=0;i<IK;i++)fs.writeFileSync(`${OUT}/k/${n}_${i}.jpg`,kl[Math.floor(i*kl.length/IK)]);
    console.log(n,kl.length,'kl',Math.round(fs.statSync(f).size/1024)+'kB crf',crf,'rany',await ev(`JSON.stringify(Nag.X.map(q=>Math.round(q.w.max-q.w.hp)))`)); }
};
