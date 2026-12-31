// Łączenie dwóch telefonów, gdy coś zawodzi: node duo.mjs <folder> <zdjęcia> lacze.mjs   (KTORE="kawałek nazwy" wybiera próby, FOTO=1 robi zdjęcia napisu)
// Każda próba: co popsuć u gospodarza (A) i u gościa (B), jaki ma być koniec u gościa i w jakim czasie.
const { env } = process, NIC = `__ntfyOff=__wsOff=false;__bazaOff=true;__ntfyKod=0;__pokojTest=1;delete navigator.onLine;window.__f0&&(window.fetch=__f0);1`;
const PROBY = [ // nazwa, A, B, stan i powód u B, od ilu i do ilu sekund
  ['wszystko działa, bazy nie ma', '', '', 'gra', '', 0, 4],
  ['działają obie skrzynki', '__bazaOff=false', '__bazaOff=false', 'gra', '', 0, 4],
  ['gość bez gniazd, sam strumień', '', '__wsOff=true', 'gra', '', 0, 6],
  ['ntfy odmawia gościowi, jest baza', '__bazaOff=false', '__bazaOff=false;__ntfyOff=true', 'gra', '', 0, 5],
  ['ntfy odmawia tylko wiadomości, jest baza', '__bazaOff=false', '__bazaOff=false;__ntfyKod=429', 'gra', '', 0, 5],
  ['ntfy nie działa nikomu, jest baza', '__bazaOff=false;__ntfyOff=true', '__bazaOff=false;__ntfyOff=true', 'gra', '', 0, 5],
  ['ntfy odmawia gościowi, bazy nie ma', '', '__ntfyOff=true', 'brak', 'serwer', 15, 26],
  ['ntfy odmawia tylko wiadomości, bazy nie ma', '', '__ntfyKod=429', 'brak', 'serwer', 15, 26],
  ['telefon wie, że nie ma internetu', '', `__ntfyOff=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false})`, 'brak', 'siec', 3, 8],
  ['nie działa nic, a telefon o tym nie wie', '', `__ntfyOff=true;window.__f0=window.fetch;window.fetch=()=>Promise.reject(new TypeError('x'))`, 'brak', 'siec', 15, 28],
  ['zły kod', '', '', 'brak', 'niema', 7, 12, process.env.KOD6 ? '000000' : '0000'],
];
export default async ({ evA, evB, ev, foto, zz }) => {
  let zle = 0; const sprawdz = (ok, co) => { if (!ok) zle++; console.log((ok ? 'dobrze ' : 'ŹLE ') + co); };
  const SLEDZ = `window.__st=[];window.__pr=[];if(!Siec.__m){Siec.__m=1;const p=Siec.poStanie;Siec.poStanie=(s,q)=>{__st.push([s,q]);p(s,q)};Siec.poProbie=o=>__pr.push(o)}1`;
  const koniec = async () => { await evA('Siec.koniec();1'); await evB('Siec.koniec();1'); await zz(400); await evA(NIC); await evB(NIC); };
  const czekaj = async (js, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await js()) return true; await zz(100); } return false; };
  for (const [nazwa, a, b, stan, powod, od, ile, kod] of PROBY) {
    if (env.KTORE && !nazwa.includes(env.KTORE)) continue; await evA(NIC); await evB(NIC); if (a) await evA(a + ';1'); if (b) await evB(b + ';1'); await evA(SLEDZ); await evB(SLEDZ);
    await evA(`Siec.zaloz();1`); await zz(500); const k = kod || await evA('Siec.kod'), t = Date.now(); await evB(`Siec.dolacz('${k}');1`); await czekaj(async () => await evB('Siec.stan') !== 'laczy', 45000); const s = (Date.now() - t) / 1000;
    const kon = JSON.parse(await evB('JSON.stringify([Siec.stan,(__st.at(-1)||[])[1]||"",__pr])')), dobrze = kon[0] === stan && kon[1] === powod && s >= od && s <= ile && kon[2].length === 1; sprawdz(dobrze, `${nazwa}: ${kon[0]} ${kon[1]} po ${s.toFixed(1)} s; zapis ${JSON.stringify(kon[2])}`); const dz = kon[2][0]?.dziennik || ''; sprawdz(JSON.parse(dz || '[]').length > 0 && dz.length < 2900 && !/\d+\.\d+\.\d+\.\d+|[0-9a-f]{1,4}:[0-9a-f]{1,4}:|\.local/.test(dz), '  dziennik jest i nie ma w nim adresów');
    if (stan === 'gra') { sprawdz(await czekaj(async () => await evA('Siec.stan') === 'gra', 3000), '  gospodarz też w grze'); await zz(5600); } else sprawdz(await evA('Siec.stan') === 'czeka', '  pokój dalej czeka');
    await koniec(); if (stan !== 'gra') await zz(5600); const zost = await ev('JSON.stringify(Object.values(window.__baza||{}).flatMap(o=>Object.keys(o)))'); sprawdz(zost === '[]', '  w bazie nic nie zostało ' + (zost === '[]' ? '' : zost));
  }
  if (!env.KTORE || 'gospodarz wraca'.includes(env.KTORE)) { // gospodarz wyszedł wysłać kod: jego słuchanie padło, a pytanie gościa czeka w bazie; do tego stara wiadomość po kimś
    await evA(NIC + ';__bazaOff=false;__ntfyOff=true;1'); await evB(NIC + ';__bazaOff=false;__ntfyOff=true;1'); await evA(SLEDZ); await evB(SLEDZ); await evA('Siec.zaloz();1'); await zz(500); const k = await evA('Siec.kod');
    await evA(`__bazaOff=true;for(const s of parent.__bazaS)if(s.kod==='${k}')s.pad();1`); await evB(`Siec.dolacz('${k}');1`); await zz(1200); sprawdz(await evB('Siec.stan') === 'laczy', 'gospodarz wraca: gość czeka'); await evA('__bazaOff=false;1'); sprawdz(await czekaj(async () => await evB('Siec.stan') === 'gra', 7000), 'gospodarz wraca: połączeni'); await koniec(); await zz(5600);
    await ev(`(window.__baza['4242']={})['-Ostara']={m:'{"t":"hello","f":"g1","i":5}',t:Date.now()-7e5};window.__baza['4242']['-Oswieza']={m:'{"t":"hello","f":"g2","i":6}',t:Date.now()-1e4};1`); await evA(NIC + `;__bazaOff=false;__ntfyOff=true;window.__cu=crypto.getRandomValues;crypto.getRandomValues=function(q){if(q.length===1){q[0]=3242;return q}return __cu.call(crypto,q)};Siec.zaloz();crypto.getRandomValues=__cu;1`); await zz(700);
    sprawdz(await evA('Siec.kod+Siec.stan') === '4242czeka', 'stare wiadomości nikogo nie wołają'); sprawdz(await ev(`JSON.stringify(Object.keys(window.__baza['4242']))`) === '["-Oswieza"]', 'gospodarz kasuje tylko stare resztki'); await ev(`delete window.__baza['4242'];1`); await koniec();
  }
  console.log(zle ? zle + ' ŹLE' : 'ŁĄCZE DOBRZE'); if (zle) throw new Error('łącze');
};
