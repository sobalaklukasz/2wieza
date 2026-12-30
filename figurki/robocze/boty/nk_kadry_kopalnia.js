// Przykład do nk_kadry.mjs: Stara kopalnia krok po kroku (KTORA=kopalnia KADRY=…/nk_kadry_kopalnia.js)
(() => {
  const stoj = 'ster.x=ster.y=0', l = [
    { n: 'wozek', nr: 1, przed: "usun();const t=p.tory[0],c=t.l[48];m.x=c[0]-40;m.y=c[1]+90;const a=daj('brylka',c[0]+70,c[1]+4),b=daj('kilof',c[0]+10,c[1]-6);a.co=b.co=99;a.czeka=b.czeka=99;st.co=.1", klatka: stoj, t: [.5, 1.1, 1.6, 1.8, 1.95, 2.15, 2.6] }, // tory drżą, potwory trzęsą się na nich i nie zejdą, wózek jedzie, potwory lecą
    { n: 'mag', nr: 1, przed: "usun();const t=p.tory[0],c=t.l[44];m.x=c[0];m.y=c[1]+4;const a=daj('brylka',c[0]-170,c[1]+120);a.co=99;a.czeka=99;st.byly=2;st.co=-3", klatka: stoj, t: [.8, 1.4, 1.55, 1.75] },
    { n: 'brylka', nr: 2, przed: "usun();m.x=p.sr.x+90;m.y=p.sr.y+30;daj('brylka',p.sr.x-90,p.sr.y-40).co=0;st.co=99", klatka: stoj, t: [.3, .6, .75, .85, 1, 1.3] },
    { n: 'kilof', nr: 2, przed: "usun();m.x=p.sr.x+90;m.y=p.sr.y+30;daj('kilof',p.sr.x-90,p.sr.y-40).co=0;st.co=99", klatka: "const u=m.x>p.sr.x-20;ster.x=u?-.6:0;ster.y=u?.5:0", t: [.25, .45, .65, .78, .86, 1.2, 2.4, 2.7] },
    { n: 'dynamit', nr: 3, przed: "usun();m.x=p.sr.x+60;m.y=p.sr.y+90;daj('dynamit',m.x-80,m.y-30);const b=daj('dynamit',m.x-150,m.y-80),d=daj('brylka',m.x-120,m.y+20);d.co=99;d.czeka=b.czeka=99;st.co=99", klatka: "ster.x=m.x<p.sr.x+170?.7:0;ster.y=0", t: [.5, 1.0, 1.25, 1.6, 1.85, 2.4] } // od pierwszego zapala się drugi
  ];
  const boss = (n, atN, my, t, hp = '') => l.push({ n, nr: 5, przed: `m.x=p.sr.x+30;m.y=p.sr.y+${my};const w=S.wrogowie[0];w.x=p.sr.x-60;w.y=p.sr.y-60;w.t=.5;w.nowy=0;w.atCd=0;w.atN=${atN};S.kregi=[];${hp}`, klatka: stoj, t }); // atN: numer poprzedniego ataku w kolejce
  boss('szarza', -1, 120, [.6, 1.2, 1.5, 2.3]); boss('wozki', 0, 10, [.8, 1.6, 2.4, 3.3]); boss('kopie', 1, 120, [.6, 1.5, 2.9, 3.35, 3.8]); boss('faza2', 0, 120, [1, 2.6, 3.2, 4.7], 'w.hp=w.max*.49');
  const brzeg = { gora: 'const k=p.kafle.reduce((a,b)=>hy(b.j)<hy(a.j)?b:a);m.x=hx(k.c);m.y=hy(k.j)', dol: 'const k=p.kafle.reduce((a,b)=>hy(b.j)>hy(a.j)?b:a);m.x=hx(k.c);m.y=hy(k.j)', lewo: 'm.x=p.tory[0].x0+90;m.y=p.tory[0].y+30', prawo: 'const t=p.tory[p.tory.length-1];m.x=t.x1-90;m.y=t.y+30' };
  for (const nr of [1, 2, 3, 5]) for (const g in brzeg) l.push({ n: `brzeg${nr}_${g}`, nr, przed: `usun();${brzeg[g]};window.stal=[m.x,m.y]`, klatka: '[m.x,m.y]=window.stal;' + stoj, t: [1.2] });
  for (const nr of [0, 4]) l.push({ n: 'stol' + nr, nr, przed: '1', klatka: stoj, t: [.5] });
  return l;
})()
