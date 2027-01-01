// siedem gier kupców od "Gram" do nagrody na magu, prawdziwymi dotknięciami; czas idzie ręcznie, więc obciążony komputer niczego nie zmienia
import fs from 'node:fs'; import palec, { sedzia } from './palec.mjs';
export default async ({ ev, foto, zz, c }) => {
  const T = palec(c), ok = sedzia(), tu = n => fs.readFileSync(new URL(n, import.meta.url), 'utf8');
  await ev(tu('./cala_podroz.js') + ';1'); await ev(tu('./gry.js') + ';1');
  await ev(`(async()=>{ Kupcy.stoj=1; const s=stanU(1,3,['ogien','woda','zimno'],['wiatr']); s.ile=500; s.zet=0; $('start').hidden=true; await podroz(s); pauza=true; })()`); await zz(300);
  await ev(`window.krokK=n=>{for(let i=0;i<n;i++)Kupcy._.klatka(1/60)};
    window.gdzieK=(x,y)=>{const e=$('kupcy').firstElementChild,r=e.getBoundingClientRect();return [r.left+x*e.s,r.top+y*e.s]};
    window.stanK=()=>{const s=Kupcy._.s;return {ek:s.ek,K:s.K,zysk:s.zysk,gry:s.st.gry,pol:s.st.pol,zlo:S.ile,zet:s.st.zet,prz:[...PDR.prz],tryb,cena:(s.st.dar||0)<rz('darmo')?0:CENAGRY[PDR.kr]}};
    window.grajK=(d,x,y)=>{ // gra, dopóki palec ma zostać tam, gdzie jest; oddaje, co ma teraz zrobić
      for(let i=0;i<9000;i++){ const s=Kupcy._.s; if(s.ek!=='gra') return {kon:1}; if(s.kon&&!d){krokK(1);continue} const p=palB(Kupcy._.G); czasK++; if(czasK>60*150) return {stoi:1,k:Kupcy._.G.k}; if(p.dn||p.d!==d||d&&(Math.abs(p.x-x)>1||Math.abs(p.y-y)>1)) return {...p}; krokK(1); } return {stoi:1}; };1`);
  const stan = () => ev('stanK()'), stukK = async (x, y, n = 25) => { const [a, b] = await ev(`gdzieK(${x},${y})`); await T.dol(a, b); await ev('krokK(1)'); await T.gora(); await ev(`krokK(${n})`); };
  const [lw, gora, sk] = await (async () => { await ev(`Kupcy.nast('goblin');1`); for (let i = 0; i < 80 && !await ev(`Przej.gotowe&&!$('kupcy').style.pointerEvents`); i++) await zz(50); await zz(150); /* na obciążonym komputerze ekran jeszcze by się przybliżał, a wtedy wszystkie dotknięcia są obok */ const [a, b] = await ev('gdzieK(0,0)'), [d] = await ev('gdzieK(1,0)'); return [a, b, d - a]; })();
  for (const id of ['goblin', 'kret', 'lis', 'niedzwiedz', 'krasnolud', 'sroka', 'ropucha']) {
    await ev(`__ziarno(${process.env.SEED || 7});if(S.ile<300)S.ile=300;PDR.skl={};Kupcy.nast('${id}');1`); for (let i = 0; i < 40 && !await ev(`!$('kupcy').style.pointerEvents`); i++) await zz(50); await ev('krokK(30)');
    let r = 0, gier = 0, ruchow = 0, sek = 0, wynik = '';
    while (!r && gier < 3) { gier++;
      const a = await stan(); await stukK(110, 289); const b = await stan(); if (!ok(b.ek === 'wstep' && b.zlo === a.zlo - a.cena && b.gry === a.gry - 1, `${id}: Gram bierze ${a.cena} złota i jedną grę`)) break;
      await stukK(220, 551, 0); if (!ok((await stan()).ek === 'gra', `${id}: Zaczynam`)) break;
      await ev(`window.palB=palecBota('${id}','dobry',{pewny:1});window.czasK=0;1`); let d = 0, x = 0, y = 0, q; const t0 = Date.now();
      while (!(q = await ev(`grajK(${d},${x},${y})`)).kon && !q.stoi && Date.now() - t0 < 90000) { ruchow++; const X = lw + q.x * sk, Y = gora + q.y * sk;
        if (q.dn) { await T.dol(X, Y); if (gier === 1 && ruchow < 40 && !await ev(`Kupcy._.P.dn&&Math.hypot(Kupcy._.P.x-${q.x},Kupcy._.P.y-${q.y})<3`)) ok(0, `${id}: dotknięcie nie trafia tam, gdzie palec`); await ev('krokK(1)'); await T.gora(); d = 0; }
        else if (q.d && !d) { await T.dol(X, Y); [d, x, y] = [1, q.x, q.y]; await ev('krokK(1)'); } else if (q.d) { await T.ruch(X, Y); [x, y] = [q.x, q.y]; await ev('krokK(1)'); } else { await T.gora(); d = 0; await ev('krokK(1)'); } }
      if (d) await T.gora(); sek = await ev('Math.round(czasK/60)'); if (process.env.OBRAZY) await foto('kupiec_' + id + '_gra');
      if (!ok(q.kon, `${id}: gra dochodzi do końca (${sek} s, ${ruchow} ruchów palca)${q.stoi ? ' STOI ' + q.k : ''}`)) break;
      const k = await stan(); r = k.zysk; wynik += k.zysk + ' '; if (!ok(k.ek === 'wynik' && k.zysk >= 0 && k.zysk <= 12 && k.zet === b.zet + k.zysk, `${id}: ${k.zysk} żetonów trafia do trzosu`)) break;
      await ev('krokK(25)'); await stukK(220, 551); if (!ok((await stan()).ek === 'sklep', `${id}: Do półki`)) break;
    }
    ok(r > 0, `${id}: dobry gracz coś wygrywa (${wynik.trim()})`); if ((await stan()).ek !== 'sklep') { await ev(`Kupcy.schowaj();tryb='gra';1`); continue; }
    await ev('S.ile=500;krokK(150)'); const a = await stan(), i = a.pol.findIndex(z => z); await stukK(await ev(`Kupcy.xP(${i})`), 400); await stukK(220, 628, 80); const b = await stan();
    ok(b.ek === 'ubiera' && b.prz.includes(a.pol[i]) && !b.pol[i] && b.zlo < a.zlo && b.zet === a.zet, `${id}: wymiana, ${a.pol[i]} jest na magu`); await stukK(220, 681); ok((await stan()).ek === 'sklep', `${id}: z powrotem przy półce`);
    await stukK(220, 736); for (let i = 0; i < 40 && !await ev(`$('kupcy').hidden`); i++) await zz(50); ok(await ev(`tryb==='gra'&&$('kupcy').hidden`), `${id}: W drogę`);
  }
  ok.koniec('siedem gier kupców');
};
