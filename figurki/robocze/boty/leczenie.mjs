// Całe życie wraca za ukończoną krainę, a w Przygodzie każda arena oddaje 2 (autor, 2027-01-01). Stół nie leczy, w Egzaminie i w wyzwaniu dnia arena też nie, także po odświeżeniu strony.
import { sedzia } from './palec.mjs';
export default async ({ ev, zz, c }) => {
  const ok = sedzia(), J = async w => JSON.parse(await ev(`(async()=>JSON.stringify(await (${w})))()`));
  const POMOC = `window.requestAnimationFrame=()=>0;
    window.start_=async(s,hp)=>{$('start').hidden=$('egz').hidden=true;pauza=false;await podroz(s);pauza=true;for(let i=0;i<50;i++)krok(1/60);if(hp)S.mag.hp=hp;zapisz()};
    window.arena_=()=>{const n=S.nr,p=S.mapa[n];for(let i=0;i<9000&&p.stan!=='gotowe'&&!S.koniec;i++){const m=S.mag;m.nietyk=9;if(p.stan!=='walka'&&p.stan!=='zdobycz'){m.x=p.sr.x;m.y=p.sr.y}if(p.czasA&&p.stan==='walka'&&p.fala)p.zost=.01;const d=S.rzeczy.find(o=>o.dar&&!o.nie&&o.t>.34&&o.p===p);if(d){m.x=d.x;m.y=d.y}for(const w of S.wrogowie)if(!w.kukla&&zywy(w))traf(w,1e9,1);if(Zdobycz.trwa()&&S.zdob.l.every(o=>o.kon&&o.po>.2)){const o=Zdobycz.cele()[0];if(S.zdob.targ)S.zdob.targ.szedl=1;if(!o&&S.zdob.targ&&S.zdob.targ.na&&S.zdob.leza&&!S.kubek)Zdobycz.koniecT();if(o){m.x=o.G.x;m.y=o.G.y+4}}if(tryb==='rozdzka'){tryb='gra';S.pokaz=null}krok(1/60)}return [p.stan==='gotowe'||!!S.koniec,S.mag.hp,S.mag.max]};
    window.stol_=async()=>{const p=S.mapa[S.nr];for(let i=0;i<900&&tryb==='gra'&&!(S.ogn&&S.ogn.p===p&&S.ogn.byl);i++){S.mag.nietyk=9;if(S.ogn&&S.ogn.p===p&&S.ogn.t>.4){S.mag.x=S.ogn.x+50;S.mag.y=S.ogn.y+50}else{S.mag.x=p.sr.x;S.mag.y=p.sr.y+150}krok(1/60)}return [tryb,S.mag.hp,S.mag.max]};1`;
  const gotowa = async () => { for (let i = 0; i < 240; i++) { await zz(250); if (await ev(`typeof dociagniete!=='undefined'&&!!dociagniete&&!$('start').hidden&&$('ladowanie').hidden`).catch(() => 0)) break; } await ev(POMOC); };
  const odsw = async () => { await c('Page.reload'); await zz(800); await gotowa(); };
  await gotowa(); await ev(`for(const k of ['fig_kosc1','fig_kosc2','fig_zloty','fig_srodek1','fig_egzamin','fig_czas'])store.set(k,'1');1`);
  // ---------- Przygoda ----------
  const pr = (kr, nr, hp) => J(`(async()=>{const s=stanNa(${kr},${nr});delete s.test;await start_(s,${hp});return S.mag.hp})()`);
  for (const [kr, nr, n] of [[0, 2, 'las'], [1, 2, 'bagno'], [3, 1, 'cmentarz']]) { await pr(kr, nr, 5); const a = await J('arena_()'); ok(a[0] && a[1] === 7, `${n}: po arenie z 5 życia robi się 7 ${a}`); }
  await pr(0, 2, 11); const pe = await J('arena_()'); ok(pe[0] && pe[1] === pe[2], `arena nie daje więcej niż pełne życie ${pe}`);
  const st = await J(`KRAINY[1].m.findIndex((p,i)=>i&&p.ognisko)`); await pr(1, st, 5); const s1 = await J('stol_()'); ok(s1[0] === 'stolik' && s1[1] === 5, `stół nie leczy ${s1}`);
  await odsw(); await ev(`(async()=>{pauza=false;await Zapis.podroz();pauza=true})()`); ok(await J('S.mag.hp') === 5, 'odświeżenie przy stole też nie ' + await J('S.mag.hp'));
  for (const [kr, n] of [[0, 'Królowa grzybów'], [1, 'Król żab']]) { await pr(kr, await J(`KRAINY[${kr}].m.findIndex(p=>p.boss)`), 3); const a = await J('arena_()'); ok(a[0] && a[1] === a[2], `${n} pokonany: całe życie ${a}`); }
  await J(`(async()=>{const s=stanNa(2,0);delete s.test;await start_(s);return 1})()`); ok(await J('S.mag.hp===S.mag.max'), 'nową krainę zaczyna się z całym życiem');
  // ---------- Egzamin ----------
  const eg = (nr, hp, w = null, p = 'kichot') => J(`(async()=>{const s=Egz.nowy({p:'${p}',l:0,w:${w},z:'l7'});s.nr=${nr}<0?Egz.mapa(s).findIndex(p=>p.boss):${nr}<1?Egz.mapa(s).findIndex(p=>p.fale.length):${nr};await start_(s,${hp});return S.mag.hp})()`);
  for (const [n, w, p] of [['Egzamin', null, 'kichot'], ['wyzwanie dnia', 3, 'kichot'], ['Egzamin, Mogiłka', null, 'mogilka']]) {
    await eg(0, 5, w, p); const a = await J('arena_()'); ok(a[0] && a[1] >= 5 && a[1] <= (p === 'mogilka' ? a[2] : 5), `${n}: po arenie dalej 5 życia ${a}`);
    await eg(-1, 3, w, p); const b = await J('arena_()'), h = await J('[PDR.egz.hp,Egz.pelnia()]'); ok(b[0] && b[1] === b[2] && (h[0] === null || h[0] === h[1]), `${n}: po bossie całe życie ${b} ${h}`);
  }
  ok(await J(`(()=>{const s=Egz.nowy({p:'kichot',l:0,w:null,z:'n'});s.egz.hp=2;s.egz.nast=1;Egz.nastepny(s);return s.egz.hp===null&&s.egz.f===1})()`), 'następny egzamin zaczyna się z całym życiem');
  ok(await J(`(()=>{const s=Egz.nowy({p:'kichot',l:0,w:null,z:'n'});s.egz.hp=1;return Kom.poprawka(s).egz.hp===null})()`), 'poprawka też');
  await J(`(async()=>{const s=Egz.nowy({p:'kichot',l:0,w:null,z:'l8'});const n=Egz.mapa(s).findIndex(p=>p.ognisko);s.nr=n;await start_(s,5);return 1})()`); const e1 = await J('stol_()'); ok(e1[0] === 'stolik' && e1[1] === 5, `stół w Egzaminie nie leczy ${e1}`);
  // ---------- teksty nie obiecują dawnego leczenia ----------
  ok(await J(`(()=>{const t=JSON.stringify([RZECZY,POSTACIE,KRAJE,KRAJE_M,KRAJE_N,RODZAJE,ZASADY,KLATWY[12],KLATWY[4]]);return !/(^|[^e])wraca|stół nie leczy|po walce|Po arenie nie/.test(t.replace(/raz wraca|Odbita wraca/g,''))})()`), 'żaden opis nie mówi o leczeniu po arenie');
  ok.koniec('leczenie');
};
