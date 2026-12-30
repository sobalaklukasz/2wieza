// Muzyka: każda nowa kraina gra swój utwór (autor, 2026-12-30: „zrób siedem i wstaw”), dawne krainy grają po staremu, a plik każdego utworu starcza na całą pętlę. Nic nie słychać.
//   node foto.mjs <folder repo> <początek nazw zdjęć> <pełna ścieżka>/muzyka.mjs
import { sedzia } from './palec.mjs';
export default async ({ ev, zz }) => {
  const s = sedzia(), J = async x => JSON.parse(await ev(`(async()=>JSON.stringify(await (${x})))()`));
  for (let i = 0; i < 300 && !await ev(`typeof dociagniete!=='undefined'&&!!dociagniete&&$('ladowanie').hidden`).catch(() => 0); i++) await zz(80);
  await ev(`store.usun('fig_muz_areny');gra_dzw=true;1`);
  const nk = await J(`(async()=>{const w=[];for(const u of UTWORY.filter(u=>u.kraina)){pauza=false;await Nk.graj(u.kraina,1);for(let i=0;i<200&&wczytuje;i++)await new Promise(r=>setTimeout(r,60));pauza=true;$('start').hidden=true;tryb='gra';store.usun('fig_muz_areny');const a=Muzyka.ktory();store.set('fig_muz_areny','6');const b=Muzyka.ktory();store.set('fig_muz_areny','');const c=Muzyka.ktory();store.usun('fig_muz_areny');w.push([u.kraina,u.n,a,b,c])}return w})()`);
  s(nk.length === 7 && nk.every(([, n, a, b, c]) => a === n && b === n && c === 0), 'każda z siedmiu krain gra swój utwór, także gdy gracz wybrał inne, a cicho jest tylko po wyłączeniu muzyki plansz ' + JSON.stringify(nk));
  const st = await J(`(async()=>{const w=[];for(let k=0;k<5;k++){pauza=false;await podroz(stanNa(k,1));for(let i=0;i<200&&wczytuje;i++)await new Promise(r=>setTimeout(r,60));pauza=true;$('start').hidden=true;tryb='gra';w.push(Muzyka.ktory())}return w})()`);
  s(st.every(n => n >= 5 && n <= 9) && new Set(st).size === 5, 'dawne krainy grają po staremu ' + JSON.stringify(st));
  const pl = await J(`Promise.all(UTWORY.map(async u=>{const b=await new OfflineAudioContext(2,1,44100).decodeAudioData(await(await fetch(adr('muz/'+u.n+'.m4a'))).arrayBuffer()),x=b.getChannelData(0),o=Math.round(.3*b.sampleRate),e=o+Math.round(u.dl*b.sampleRate);let r=0,g=0;for(let i=-4000;i<4000;i++){r+=(x[o+i]-x[e+i])**2;g+=x[o+i]**2}return [u.n,+(b.duration-u.dl).toFixed(3),+Math.sqrt(r/g).toFixed(3)]}))`);
  s(pl.every(([, z, r]) => z > .7 && r < .2), 'plik starcza na pętlę, a koniec pętli brzmi tak samo jak jej początek ' + JSON.stringify(pl));
  s.koniec('muzyka');
};
