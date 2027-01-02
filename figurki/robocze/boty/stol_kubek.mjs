// Na stole na polanie nigdy nie leżą namalowane kości (autor, 2027-01-01: „przez chwilę na stole z kośćmi są widoczne stare kości”): ani gdy spada, ani bez zebranych kości, ani po odejściu.
import { sedzia } from './palec.mjs';
export default async ({ ev, foto, zz }) => {
  const ok = sedzia(), J = async w => JSON.parse(await ev(`(async()=>JSON.stringify(await (${w})))()`));
  for (let i = 0; i < 200 && !await ev(`typeof dociagniete!=='undefined'&&!!dociagniete&&$('ladowanie').hidden`).catch(() => 0); i++) await zz(250);
  await ev(`window.raf_=window.requestAnimationFrame;window.__n={};const d0=g.drawImage;g.drawImage=function(i,...a){for(const k of ['sk_stol0','sk_zywe','sk_stol2','sk_stol1','sk_kubek'])if(I[k]&&i===I[k])__n[k]=(__n[k]||0)+1;return d0.call(this,i,...a)};window.licz_=f=>{__n={};f();rysuj();const r=__n;__n={};return r};1`);
  const wejdz = async (co, n) => { await J(`(async()=>{pauza=false;$('start').hidden=$('egz').hidden=true;const s=${co};s.kosci.kub=s.kosci.kub.slice(0,${n});await podroz(s);pauza=true;window.requestAnimationFrame=()=>0;for(const k of ['sk_stol0','sk_stol1','sk_stol2','sk_zywe','sk_kubek'])for(let i=0;i<200&&!laz(k);i++)await new Promise(r=>setTimeout(r,25));return 1})()`); };
  for (const [n, co, ile] of [['nowa kraina', `(()=>{const s=stanNa(1,0);delete s.test;return s})()`, 2], ['bez kości', `(()=>{const s=stanNa(3,0);delete s.test;return s})()`, 0], ['Egzamin', `Egz.nowy({p:'kichot',l:0,w:null,z:'k1'})`, 9]]) {
    await wejdz(co, ile); const r = await J(`(()=>{const w={a:0,b:0,k:0,n:0};for(let i=0;i<200&&!(S.ogn&&S.ogn.t>1.2);i++){const r=licz_(()=>krok(1/60));if(!S.ogn||S.ogn.t<0)continue;w.n++;w.a+=r.sk_stol0||0;w.b+=r.sk_zywe||0;w.k+=r.sk_kubek?1:0}return w})()`);
    ok(r.n > 30 && !r.a && !r.b && r.k >= r.n - 1, `${n}: stół spada z samym kubkiem ${JSON.stringify(r)}`);
  }
  await wejdz(`(()=>{const s=stanNa(1,0);delete s.test;return s})()`, 2); const z = await J(`(()=>{const w={a:0,b:0,max:0};for(let i=0;i<900&&tryb==='gra';i++){const o=S.ogn;if(o&&o.t>.4){S.mag.x=o.x+50;S.mag.y=o.y+50}const r=licz_(()=>krok(1/60));w.a+=r.sk_stol0||0;w.b+=r.sk_zywe||0;if(o&&o.rz)w.max=Math.max(w.max,o.rz.l.filter(q=>q.st===2).length)}return[w,tryb]})()`);
  ok(z[1] === 'stolik' && !z[0].a && !z[0].b && z[0].max === 2, 'rzut: jego dwie kości wpadają do kubka ' + JSON.stringify(z));
  await ev(`window.requestAnimationFrame=raf_;1`); await zz(900); await ev(`(()=>{const v=Stolik.v;PDR.kosci.kub=[];PDR.kosci.pol=[];v.faza='polka';v.ko=[];v.odP=-9;Kosci.nowaRozdzka(0);return 1})()`); await zz(200);
  const przed = await ev('tryb'); await ev(`Stolik.dalej()`); await zz(900); await ev(`window.requestAnimationFrame=()=>0;pauza=true;1`);
  const wy = await J(`(()=>{const w={a:0,b:0,kub:0,st1:0};for(let i=0;i<120;i++){const r=licz_(()=>krok(1/60));w.a+=r.sk_stol0||0;w.b+=r.sk_zywe||0;w.kub+=r.sk_kubek?1:0;w.st1+=r.sk_stol1?1:0}return[w,tryb]})()`);
  ok(przed === 'stolik' && wy[1] === 'gra' && !wy[0].a && !wy[0].b && !wy[0].st1 && wy[0].kub === 120, 'po odejściu stół wygląda tak samo, z kubkiem i bez namalowanych kości ' + JSON.stringify(wy)); await foto('po');
  ok.koniec('stół z kubkiem');
};
