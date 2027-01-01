// statystyki za monety u kupca: kupno, coraz wyższa cena, za każdym razem inna, zapis; do tego arena daje swoje monety tylko raz
import fs from 'node:fs'; import { sedzia } from './palec.mjs';
export default async ({ ev, foto, zz }) => {
  const ok = sedzia(), J = async x => JSON.parse(await ev(`JSON.stringify(${x})`)); const spr = (a, b, c = '') => ok(a, b + ' ' + c);
  await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url), 'utf8') + ';1');
  const otw = async (s, id = 'lis') => { await ev(`(async()=>{Kupcy.stoj=1;$('start').hidden=true;await podroz(${s});pauza=true;window.krokK=n=>{for(let i=0;i<n;i++)Kupcy._.klatka(1/60)};window.tapK=(x,y)=>{const p=Kupcy._.P;p.x=x;p.y=y;p.dn=p.d=1;krokK(1);p.dn=p.d=0;krokK(1)};Kupcy.nast('${id}');1})()`); for (let i = 0; i < 80 && !await ev(`Przej.gotowe&&!$('kupcy').style.pointerEvents`); i++) await zz(50); await ev('krokK(30);1'); };
  const st = () => J(`{ile:S.ile,dok:{...PDR.dok},mo:Kupcy._.s.st.mo,cena:Kupcy.cenaMo(),max:S.mag.max,hp:S.mag.hp,sila:rz('sila')}`);
  await otw(`Object.assign(stanU(0,8,['ogien'],[]),{ile:700,zet:0})`); let a = await st(); spr(a.cena === 40 && a.mo, 'pierwszy kupiec w lesie ma statystykę za 40', a.mo);
  await ev(`tapK(Kupcy.xP(-1),350);krokK(16);1`); let ceny = [], byly = [];
  for (let i = 0; i < 6; i++) { a = await st(); await ev(`tapK(220,618);tapK(220,618);krokK(100);1`); const b = await st(); ceny.push(a.cena); byly.push(a.mo); spr(b.ile === a.ile - a.cena && (b.dok[a.mo] || 0) === (a.dok[a.mo] || 0) + 1, `kupno: ${a.mo} za ${a.cena}`, 'podwójne stuknięcie płaci raz'); spr(b.mo !== a.mo, 'następna jest inna', b.mo); if (a.mo === 'zycie') spr(b.max === a.max + 3 && b.hp === a.hp + 3, 'życie rośnie od razu'); }
  spr(ceny.every((c, i) => !i || c > ceny[i - 1]), 'każda następna jest droższa', ceny.join()); a = await st(); await ev(`S.ile=5;krokK(2);tapK(220,618);krokK(90);1`); const c = await st(); spr(c.ile === 5 && JSON.stringify(c.dok) === JSON.stringify(a.dok), 'bez monet nic się nie kupuje');
  await ev(`PDR.dok.sila=7;Kupcy.wroc();zapisz();1`); const z = await J(`(()=>{const s=JSON.parse(JSON.stringify(PDR));return [Zapis.ksztalt(s,null)&&s.dok,rz('sila')]})()`); spr(z[0] && z[0].sila === 7 && z[1] >= 140, 'zapis pamięta statystyki', JSON.stringify(z)); await zz(700); await ev(`pauza=false;tryb='gra';1`); await ev(`otworzPauze();1`); await zz(300); await foto('pauza');
  // Egzamin: osobne ceny, a poprawka cofa kupione
  const e = await J(`(()=>{const p=Egz.nowy({p:'kichot',l:0,w:null,z:'t1'});p.ile=900;p.dok={sila:1};Kom.poziom(p);p.dok.sila=4;p.ile=10;const k=Kom.poprawka(p);return [k.dok,k.ile]})()`); spr(e[0].sila === 1 && e[1] === 900, 'poprawka w Egzaminie cofa statystyki i monety', JSON.stringify(e));
  // ta sama arena dwa razy: za pierwszym razem daje monety, za drugim już nie
  const arena = async zeb => JSON.parse(await ev(`(async()=>{pauza=false;PDR=null;$('pauza').hidden=true;await podroz(Object.assign(stanU(1,2,['ogien','woda'],['wiatr']),{ile:0,nr:2,zeb:${zeb}}));pauza=true;for(let i=0;i<12000&&S.mapa[S.nr].stan!=='gotowe'&&!S.zdob;i++){S.mag.hp=S.mag.max;if(i%30===0)for(const w of [...S.wrogowie])if(!w.pada&&w.t>1){w.tar=0;w.hp=1;traf(w,99999,1)}for(const q of S.monety){q.x=S.mag.x;q.y=S.mag.y}krok(1/60)}for(let i=0;i<200;i++){for(const q of S.monety){q.x=S.mag.x;q.y=S.mag.y}krok(1/60)}return JSON.stringify([S.ile,PDR.zeb])})()`));
  const p1 = await arena('{}'), p2 = await arena(JSON.stringify(p1[1])); spr(p1[0] > 3 && Object.values(p1[1])[0] === p1[0], 'pierwszy raz arena daje monety', JSON.stringify(p1)); spr(p2[0] <= 7 /* monety z ułamka są losowe: ta sama arena daje od 9 do 17 */, 'drugi raz prawie nic', JSON.stringify(p2));
  ok.koniec('statystyki');
};
