// zasada ciosów autora (NOTATKI_SESJI.md): mag ma 12 życia; trzeci cios bossa zabija, czwarty jego pocisk, trzecie czerwone pole dużego potwora, szósty cios małego; Przygoda i Egzamin tak samo
import fs from 'node:fs'; import { sedzia } from './palec.mjs';
export default async ({ ev }) => {
  const ok = sedzia(), J = async x => JSON.parse(await ev(`JSON.stringify(${x})`)); await ev(fs.readFileSync(new URL('./cala_podroz.js', import.meta.url), 'utf8') + ';1');
  await ev(`window.ileC=(k,kula,duzy,du)=>{const m=S.mag;m.pada=0;S.koniec=0;m.max=m.hp=12;let n=0;while(m.hp>0&&n<20){m.nietyk=0;m.pada=0;S.koniec=0;S.stopDo=0;S.pokaz=0;if(PDR.zd)PDR.zd=0;S.bije={k,m:M[k],du,x:m.x+20,y:m.y,pada:0};boli(1,kula,duzy);n++;}m.pada=0;S.koniec=0;m.hp=12;return n};1`);
  const spr = async gdzie => { const w = await J(`[ileC('krolowa',0,0),ileC('krolowa',0,1),ileC('krolowa',1,0),ileC('troll',0,1,1),ileC('troll',1,0,1),ileC('troll',0,0,1),ileC('slime',0,0),ileC('slime',1,0),ileC('troll',0,1)]`), c = [3, 3, 4, 3, 4, 4, 6, 6, 6];
    ['dotyk bossa', 'pole bossa', 'pocisk bossa', 'pole dużego', 'pocisk dużego', 'dotyk dużego', 'dotyk małego', 'pocisk małego', 'pole małego'].forEach((n, i) => ok(w[i] === c[i], `${gdzie}: ${n} zabija za ${c[i]}. razem (${w[i]})`)); };
  await ev(`(async()=>{$('start').hidden=true;await podroz(stanU(2,3,['ogien'],[]));pauza=true;1})()`); ok(await ev('pelnia()') === 12, 'Przygoda: 12 życia na starcie'); await spr('Przygoda');
  await ev(`(async()=>{const s=Egz.nowy({p:'kichot',l:0,w:null,z:'t1'});Kom.poziom(s);s.egz.kl=[];await podroz(s);pauza=true;1})()`); ok(await ev('pelnia()') === 12, 'Egzamin: 12 życia na starcie'); await spr('Egzamin');
  // stary zapis w połowie walki: życie przelicza się raz
  await ev(`(async()=>{const s=stanU(2,3,['ogien'],[]);delete s.zyc12;s.tu={nr:3,hp:4,ile:5,lad:1};s.nr=3;await podroz(s);pauza=true;1})()`); ok(await ev('S.mag.hp') === 6, 'zapis sprzed zmiany: 4 z 8 to teraz 6 z 12');
  await ev(`(async()=>{PDR.tu={nr:3,hp:7,ile:5,lad:1};const s=JSON.parse(JSON.stringify(PDR));await podroz(s);pauza=true;1})()`); ok(await ev('S.mag.hp') === 7, 'nowy zapis zostaje bez zmian');
  ok.koniec('ciosy');
};
