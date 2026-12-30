// Zdjęcia Lodowej jaskini do sprawdzenia: W=390 H=700 CO=m NRS=0,1,2 node robocze/boty/foto.mjs <folder z figurki> <początek nazw zdjęć> <ten plik>
// CO: m = miejsca z NRS (_1_ środek, _2_ górny brzeg, _9_ dolny brzeg), d = brama i droga do następnej areny (_3_), s = spadające kafle (_5_), k = zmiany krain (_6_), e = Egzamin, wyzwanie dnia i „Gram dalej” w jaskini (_4_)
import fs from 'node:fs';
const CO = process.env.CO || 'm', NRS = (process.env.NRS || '0,1,2,3,4,5,6,7,8,9').split(',').map(Number), BOT = new URL('../boty/cala_podroz.js', import.meta.url);
export default async ({ ev, foto }) => {
  await ev(fs.readFileSync(BOT, 'utf8') + `;store.set('fig_egzamin','1');window.CZ=async()=>{pauza=true;for(let i=0;i<150&&wczytuje;i++)await new Promise(r=>setTimeout(r,200));await new Promise(r=>setTimeout(r,2600))};
    window.gr=(n,x,y)=>{for(let i=0;i<n;i++){S.mag.hp=S.mag.max=14;if(x!==undefined){S.mag.x=x;S.mag.y=y}krok(1/60);if(i%4==0)rysuj()}for(let i=0;i<12;i++)rysuj()};
    window.skraj=z=>{const p=S.mapa[S.nr],k=p.kafle.reduce((a,b)=>(b.j-a.j)*z>0?b:a);gr(80,hx(k.c),hy(k.j)+(z<0?20:0))};
    window.koniecWalki=()=>{const p=S.mapa[S.nr];p.fala=99;p.fale=p.fale.slice(0,1);for(let i=0;i<900&&p.stan!=='gotowe';i++){S.wrogowie=[];if(S.zdob&&i%60===30){const o=S.zdob.l.find(q=>q.zn===undefined);if(o){S.mag.x=o.G.x;S.mag.y=o.G.y}}const d=S.rzeczy.find(o=>(o.runa||o.dar)&&!o.wziety&&o.p===p);if(d&&i%60===0){S.mag.x=d.x;S.mag.y=d.y}if(tryb!=='gra')break;S.mag.hp=14;krok(1/60);if(i%3==0)rysuj()}};1`);
  const st = (kr, nr, z) => ev(`(async()=>{pauza=false;__ziarno(${z});await podroz(stanU(${kr},${nr},['ogien','wiatr'],['natura'],{}));await CZ();return 1})()`);
  if (CO === 'm') for (const nr of NRS) { await st(2, nr, 4400 + nr); await ev('gr(210);1'); await foto(`_1_${nr}`); await ev('skraj(-1);1'); await foto(`_2_${nr}`); await ev('skraj(1);1'); await foto(`_9_${nr}`); }
  if (CO === 'k') for (const [i, k] of [0, 2, 1, 2, 3].entries()) { await st(k, 3, 4403); await ev('gr(120);skraj(-1);1'); await foto(`_6_${i}_${k}`); }
  if (CO === 'd') for (const nr of NRS) {
    await st(2, nr, 4400 + nr); await ev(`gr(200);koniecWalki();window.ii=0;window.isc=u=>{const p=S.mapa[0],T=[p.wy,...S.mapa[1].tr];for(let i=0;i<900&&ii<u*T.length;i++){const q=T[ii],m=S.mag,x=q.x-m.x,y=q.y-m.y,h=Math.hypot(x,y);if(h<9){ii++;continue}m.x+=x/h*Math.min(h,2.9);m.y+=y/h*Math.min(h,2.9);if(tryb!=='gra')break;m.hp=14;krok(1/60);if(i%2==0)rysuj()}for(let i=0;i<10;i++)rysuj()};1`);
    for (const [i, u] of [.02, .35, .98].entries()) { await ev(`isc(${u});1`); await foto(`_3_${nr}_${i}`); }
  }
  if (CO === 's') { await st(2, NRS[0] || 3, 4403); for (let i = 0; i < 7; i++) { await ev(`for(let i=0;i<14;i++){S.mag.hp=14;krok(1/60);rysuj()}1`); await foto('_5_' + i); } }
  if (CO === 'e') {
    const egz = (o, nr) => ev(`(async()=>{for(let L=0;L<900;L++){const s=Egz.nowy(${o});s.egz.nast=1;Egz.nastepny(s);if(krW(s)!==2)continue;const nr=${nr};if(nr<0)continue;s.nr=nr;Egz.zamknij();$('start').hidden=true;pauza=false;__ziarno(L+5);await podroz(s);await CZ();gr(210);return L}return 'brak'})()`);
    for (const w of ['', 'smok', 'oboz', 'stol', 'sala']) { console.log(w, await egz(`{p:'kichot',l:0,w:null,z:'q'+L}`, `Egz.mapa(s).findIndex((p,i)=>i&&(p.wyg||'')==='${w}'&&('${w}'||p.kupiec))`)); await foto(`_4_${w || 'zwykla'}`); await ev('skraj(-1);1'); await foto(`_4_${w || 'zwykla'}_g`); }
    console.log('dzien', await egz(`{p:'kichot',l:1,w:L%12,z:'dzien'+L,dz:'2026-01-01'}`, '1')); await foto('_4_dzien');
    await ev(`(async()=>{const s=stanNa(4,9);s.roz=3;s.koniec=1;s.kr=4;s.nr=0;delete s.test;PDR=s;przedmioty=[...s.prz];store.set('fig_podroz',JSON.stringify(s));$('start').hidden=true;await Dalej.graj();await CZ();const q=PDR;q.dal.n=8;q.nr=6;q.nast=0;pauza=false;__ziarno(9);await podroz(q);await CZ();gr(210);return 1})()`); await foto('_4_dalej');
  }
  console.log('bledy', await ev('JSON.stringify(bledy)'));
};
