// Nowy gracz od dotknięcia „Podróż”: opowieść, kichnięcie i kości rysowane w prawdziwym czasie, potem bot gra dalej za pierwszy stół.
// Puszczać przed każdą publikacją: pozostałe boty zaczynają po wstępie i dlatego nie zauważyły, że od v222 do v229 gra stawała na kichnięciu.
//   node foto.mjs <folder repo> <początek nazw zdjęć> <pełna ścieżka>/nowa_gra.mjs
import fs from 'node:fs';
export default async ({ ev, foto, zz }) => {
  await ev(`window.__b=[];addEventListener('error',e=>__b.push(e.message+' '+(e.filename||'').slice(-14)+':'+e.lineno));addEventListener('unhandledrejection',e=>__b.push('P '+(e.reason?.stack||e.reason)));laz('sk_srodek');$('podroz').click();1`);
  let k = 0, s = {}; for (let i = 0; i < 300; i++) { await zz(120); s = JSON.parse(await ev(`JSON.stringify({t:S&&S.wst&&!S.wst.op?S.wst.t:-1,ob:!!laz('sk_srodek'),zle:rysuje})`)); if (s.t >= 3.5 && k < 3) await foto('kich' + k++); if (s.t > 6) break; }
  const b = JSON.parse(await ev('JSON.stringify([...new Set(__b)])')); console.log(s.t > 6 && s.ob && !b.length ? 'WSTĘP DOBRZE' : 'WSTĘP ŹLE', JSON.stringify(s), b.join(' | '));
  // błąd w połowie jednej klatki nie może zatrzymać obrazu
  console.log(await ev(`(()=>{pauza=true;const jas=()=>{const d=g.getImageData(0,0,g.canvas.width,g.canvas.height).data;let a=0;for(let i=0;i<d.length;i+=4000)a+=d[i]+d[i+1]+d[i+2];return a};rysuj();const a=jas(),f=rysCelIdz;rysCelIdz=()=>{g.beginPath();g.rect(0,0,1,1);g.clip();throw Error('proba')};try{rysuj()}catch(e){}rysCelIdz=f;g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,9999,9999);g.restore();rysuj();const c=jas();pauza=false;return (Math.abs(a-c)<a*.02?'BLAD KLATKI DOBRZE ':'BLAD KLATKI ŹLE ')+a+' '+c})()`));
  await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url), 'utf8') + ';window.requestAnimationFrame=()=>0;1');
  const w = JSON.parse(await ev(`(async()=>{const w=await bieg(null,0,{lim:${process.env.LIM || 170}});return JSON.stringify({w,bledy,kr:PDR.kr,nr:S.nr})})()`)); console.log('dalej: kraina', w.kr, 'miejsce', w.nr, w.bledy.length ? 'BŁĘDY ' + w.bledy : 'bez błędów', JSON.stringify(w.w.log || w.w).slice(0, 500)); await ev('obraz(60)'); await foto('dalej');
};
