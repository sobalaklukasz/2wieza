// Szop pokazuje drogę: mag idzie tylko za szopem i musi trafić z każdej wygranej areny do następnego miejsca. KRAJ=0..4 jedna kraina.
//   node foto.mjs <folder repo> <początek nazw zdjęć> <pełna ścieżka>/prowadzi.mjs
export default async ({ ev, foto, zz }) => {
  const zle = [];
  for (const kr of process.env.KRAJ ? [+process.env.KRAJ] : [0, 1, 2, 3, 4]) {
    const w = JSON.parse(await ev(`(async()=>{const w=[];let naj=0;const sc=sciezka;window.sciezka=sciezka=(a,b)=>{const t=performance.now(),o=sc(a,b);naj=Math.max(naj,performance.now()-t);return o};
      try{for(let nr=0;nr<KRAINY[${kr}].m.length-1;nr++){const q=KRAINY[${kr}].m[nr];if(!q.fale.length||q.boss&&KRAINY[${kr}].m[nr+1]?.final)continue;store.set('fig_wstep','1');const s=stanNa(${kr},nr);await podroz(s);const p=S.mapa.find(o=>o.stan!=='czeka')||S.mapa[0];
        for(let t=0;t<4;t+=1/30)krok(1/30);S.wrogowie=[];if(S.wst&&S.stoj){w.push([nr,'wst'+tryb]);continue}p.fala=99;p.czasA=0;if(!${`p.fale.length`})continue;let t=0;const nr0=S.nr;
        for(;t<6&&S.nr===nr0;t+=1/30){S.wrogowie=[];krok(1/30)}if(S.nr===nr0&&p.stan==='walka')dalej(p);for(let i=0;i<300&&Zdobycz.trwa();i++){for(const o of Zdobycz.cele()){if(S.zdob.targ)S.zdob.targ.szedl=1;S.mag.x=o.G.x;S.mag.y=o.G.y;for(let j=0;j<20;j++)krok(1/30)}krok(1/30);if(Zdobycz.trwa()&&S.zdob.targ&&S.zdob.targ.na&&S.zdob.leza&&!S.kubek&&!S.monety.length&&!Zdobycz.cele().length)Zdobycz.koniecT()}
        if(S.nr===nr0){w.push([nr,'nie skonczona',p.stan]);continue}const c=S.mapa[S.nr];let u=0,stoi=0;for(;u<40&&/czeka|lezy/.test(c.stan)&&tryb==='gra';u+=1/30){S.mag.hp=S.mag.max;const d=odl(S.szop,S.mag),x=S.szop.x-S.mag.x,y=S.szop.y-S.mag.y,l=hypot(x,y)||1,id=S.prow&&S.prow.p&&d>52;ster.x=id?x/l:0;ster.y=id?y/l:0;krok(1/30)}ster.x=ster.y=0;
        w.push([nr,!/czeka|lezy/.test(c.stan)?'ok':'NIE '+c.stan+tryb,+u.toFixed(1),+odl(S.mag,c.sr).toFixed()])}}finally{window.sciezka=sciezka=sc}return JSON.stringify({w,naj:+naj.toFixed(1)})})()`));
    console.log(kr, JSON.stringify(w)); if (!w.w.length || w.w.some(o => o[1] !== 'ok' && o[1] !== 'wst')) zle.push(kr);
  }
  console.log(zle.length ? 'PROWADZI ŹLE ' + zle : 'PROWADZI DOBRZE');
};
