import fs from 'node:fs'; const D=JSON.parse(fs.readFileSync(new URL('./dane.json',import.meta.url))), O=new URL('./out/ataki/',import.meta.url); const rozm=JSON.parse(fs.readFileSync(new URL('./rozm.json',import.meta.url)));
const OPR={
 ogien:'Kula ognia leci w najbliższego wroga i wybucha. Wybuch rani też tych, którzy stoją obok.',
 piorun:'Prąd skacze z wroga na wroga. Z każdym skokiem bije trochę słabiej.',
 natura:'Różdżka woła leśnego duszka, który sam biega i bije wrogów. Gdy duszek walczy, różdżka strzela słabym cierniem.',
 zimno:'Lodowe sople lecą naraz, każdy w innego wroga.',
 woda:'Bańka podnosi wroga i trzyma go w środku. Gdy pęka, wróg obrywa.',
 trucizna:'Pocisk zamienia się w trującą chmurę. Przez 3 sekundy chmura płynie za najbliższym wrogiem.',
 swiatlo:'Złota gwiazda przelatuje przez wszystkich na swojej drodze. Ten sam cel obrywa za każdym razem mocniej.',
 smierc:'Cienki promień łączy różdżkę z bliskim wrogiem i rani go bez przerwy.',
 kamien:'Głaz toczy się przez kilku wrogów i odpycha ich od ciebie.',
 wiatr:'Na ziemi otwiera się wir i wciąga wrogów do środka. Po chwili wybucha.'};
const C=[ // id, klip, opis, [[podpis, mnożnik albo zakres]]
['ogien_kamien_woda','gejzer','Spod wroga tryska gejzer i wyrzuca go w górę. Wróg spada i obrywa drugi raz, a razem z nim ci, którzy stoją obok.',[['gejzer',16],['upadek',38],['wrogowie obok',26]]],
['ogien_natura_natura','pozar','Płonące pnącze goni wrogów i pali ich po kolei. Z każdym pokonanym robi się większe i mocniejsze.',[['co 0,35 sekundy',[8.5,16]]]],
['piorun_woda_woda','burza','Chmura lata za wrogami i co sekundę razi jednego prądem. Prąd trafia też trzech stojących obok.',[['piorun',25],['wrogowie obok',10]]],
['piorun_swiatlo_wiatr','grom','Gdy biegniesz, zbierasz prąd. Gdy staniesz, piorun bije w najsilniejszego wroga. Im dłużej biegniesz, tym jest mocniejszy.',[['krótki bieg',53.4],['3 sekundy biegu',150]]],
['natura_trucizna_woda','duszki','Przy wrogach wyrastają bagienne duszki. Potwory idą do nich zamiast do ciebie, a duszki je trują. Po 7 sekundach wybuchają.',[['co pół sekundy',11],['wybuch',28.9]]],
['natura_ogien_ogien','pienki','Co 2 sekundy płonący pieniek biegnie do wroga i wybucha. Rani i podpala wszystkich dookoła.',[['wybuch',35.7]]],
['zimno_trucizna_woda','sopel','Sople wbijają się w jednego wroga. Trzeci wybucha: truje i spowalnia także tych, którzy stoją obok.',[['sopel',8],['wybuch',46]]],
['zimno_swiatlo_swiatlo','lustro','Lustro krąży wokół ciebie i odbija pociski w tego, kto strzelał. Samo też bije promieniem, a kogo dotknie, tego zamraża.',[['odbity pocisk',34],['promień i dotyk',26]]],
['woda_ogien_ogien','wrzatek','Basen z wrzątkiem wjeżdża pod wroga i parzy go coraz mocniej. Gdy wróg padnie, jedzie pod następnego.',[['co 0,4 sekundy',[5.5,16.5]]]],
['woda_piorun_piorun','banka','Bańka skacze od wroga do wroga i razi prądem. Iskra przeskakuje jeszcze na jednego obok.',[['bańka',21],['iskra obok',8]]],
['trucizna_ogien_wiatr','gaz','Chmura gazu rośnie przy grupie wrogów i po chwili wybucha. Im więcej wrogów w środku, tym mocniej obrywa każdy z nich.',[['jeden wróg',54],['sześciu wrogów, każdy',135]]],
['trucizna_natura_smierc','zaraza','Zaraza łapie dwóch wrogów i truje ich bez przerwy. Gdy chory padnie, przechodzi na dwóch następnych i jest silniejsza.',[['co pół sekundy',[11,33]]]],
['swiatlo_zimno_zimno','pryzmat','Między tobą a wrogiem staje kryształ. Twoje światło dzieli się w nim i leci do pięciu wrogów naraz.',[['jeden wróg',36],['pięciu wrogów, każdy',23]]],
['swiatlo_smierc_smierc','zacmienie','Co kilka sekund wschodzi czarne słońce i zatrzymuje wszystkich wrogów oprócz bossa. W ciemności każdy twój cios liczy się podwójnie.',[['w ciemności, co pół sekundy',28],['promień bez słońca',19]]],
['smierc_natura_piorun','ozywieniec','Kościotrup wyskakuje z ziemi i bije wroga. Pokonany wróg wstaje jako zielony duch i przez 11 sekund walczy za ciebie.',[['kościotrup',33],['duch',19]]],
['smierc_kamien_kamien','nagrobki','Na wrogów spadają nagrobki. Stoją przez 5 sekund, trzymają potwory przy sobie i łapią ich pociski.',[['upadek',39.1],['potem co pół sekundy',4.5]]],
['kamien_ogien_ogien','meteoryt','Z nieba lecą coraz większe meteoryty i podpalają wrogów. Co piąty jest ogromny.',[['zwykły',[11.9,28.9]],['ogromny',81.6]]],
['kamien_wiatr_zimno','kula','Śnieżna kula toczy się przez arenę, porywa wrogów i rośnie. Na końcu wybucha i zamraża.',[['porwanie',20],['wybuch z trzema w środku',73.1]]],
['wiatr_piorun_woda','oko','Wiatr porywa wrogów i kręci nimi wokół ciebie. Co chwilę każdy z nich obrywa. Bossa nie ruszy z miejsca, ale go rani.',[['co 0,4 sekundy',14]]],
['wiatr_trucizna_trucizna','tuman','Zielona trąba powietrzna dopada najbliższego wroga, truje go i rani. Gdy wróg padnie, leci do następnego.',[['co 0,3 sekundy',8]]]];
const OK=[['0','Teraz','Jeden duży obrazek chmury kręci się pod magiem. Zasłania ziemię i mocno świeci.'],
['1','O1 Cienki wiatr','Kilka cienkich smug wiatru i parę listków krąży wokół maga. Na początku rozwijają się od maga, na końcu rozlatują się na boki.','bo mało zasłania, a od razu widać, że to wiatr kręci wrogami.'],
['2','O2 Deszczowy krąg','Niska mgła i drobny deszcz idą tylko dookoła, a w środku jest spokojnie. Na końcu deszcz ustaje i mgła się rozchodzi.'],
['3','O3 Strzępki chmur','Małe kawałki dzisiejszej chmury pojawiają się, obiegają maga i topnieją. Czasem przeskoczy między nimi cienka błyskawica.']];
const klip=(n,opis,zn='')=>{const [w,h]=rozm[n];return `<div class="k" style="aspect-ratio:${w}/${h}"><video muted loop playsinline preload="none" width="${w}" height="${h}" poster="m/${n}.webp" data-s="m/${n}.mp4" aria-label="${opis}"></video>${zn?`<b>${zn}</b>`:''}<button aria-label="Odtwórz"></button></div>`}, ik=(n,a)=>`<img src="i/${n}.webp" alt="${a}" width="44" height="44">`, W=k=>D.W[k][0], ob=(c,f)=>Array.isArray(f)?`${Math.round(c*f[0])}–${Math.round(c*f[1])}`:Math.round(c*f), duza=s=>s[0].toUpperCase()+s.slice(1);
const roz=Object.keys(OPR).map(k=>`<article id="r_${k}"><h3 style="--k:${D.W[k][1]}">${ik('zy_'+k,'')}<span>${W(k)}</span></h3><p>${OPR[k]}</p>${[1,3].map(l=>klip(`r_${k}_${l}`,`${W(k)}, siła ${l===1?'I':'III'}`,l===1?'I':'III')).join('')}<ul>${['I','II','III'].map((r,i)=>`<li><b>${r}</b><span>${duza(D.roz[k][i][0])}</span></li>`).join('')}</ul></article>`).join('\n');
const com=C.map(([id,n,o,l])=>{const d=D.com[id],[c1,,c3]=d[6].map(x=>x[0]);return `<article id="c_${n}"><h3 style="--k:${d[8]}">${ik('re_'+id,'')}<span>${d[0]}</span><i>${ik('zy_'+d[1],'różdżka: '+W(d[1]))}<s>+</s>${ik('ru_'+d[2],'runa: '+W(d[2]))}${ik('ru_'+d[3],'runa: '+W(d[3]))}</i></h3><p>${o}</p>${klip(n==='oko'?'o_0_1':'c_'+n,d[0])}<table><tr><th>obr</th><th>I</th><th>III</th></tr>${l.map(([t,f])=>`<tr><td>${duza(t)}</td><td>${ob(c1,f)}</td><td>${ob(c3,f)}</td></tr>`).join('')}</table>${n==='oko'?'<p><a href="#oko">Trzy delikatniejsze wersje</a></p>':''}</article>`}).join('\n');
const oko=OK.map(([n,t,o,p])=>`<article id="o${n}"><h3 style="--k:${n==='0'?'#b9ab90':'#7fd6c4'}"><span>${t}</span>${p?'<em>polecam</em>':''}</h3><p>${o}</p>${p?`<p>Polecam ją, ${p}</p>`:''}${[1,3].map(l=>klip(`o_${n}_${l}`,`${t}, siła ${l===1?'I':'III'}`,l===1?'I':'III')).join('')}</article>`).join('\n');
fs.writeFileSync(new URL('index.html',O),`<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#0d0a1e"><title>Wszystkie ataki</title><link rel="icon" href="i/zy_ogien.webp"><style>
@font-face{font-family:Texturina;font-weight:600 800;font-display:swap;src:url(f/texturina-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+20A0-20AB}
@font-face{font-family:Texturina;font-weight:600 800;font-display:swap;src:url(f/texturina-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2212}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:#0d0a1e;color:#e9dcc0;font:600 17px/1.42 Texturina,Georgia,serif;font-variant-numeric:lining-nums;padding:0 max(16px,env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
header,main,section{max-width:1080px;margin:auto}h1{font-size:34px;font-weight:800;line-height:1.1;padding:26px 0 8px;color:#f3e4bd;text-shadow:0 2px 6px #000}header p{color:#c6b99e;max-width:60ch}
nav{position:sticky;top:0;z-index:5;display:flex;justify-content:center;gap:4px;margin:14px -16px 0;padding:calc(6px + env(safe-area-inset-top)) 8px 6px;background:linear-gradient(#0d0a1e 78%,#0d0a1e00)}nav a{padding:11px 12px;color:#f0c668;text-decoration:none;font-weight:800;white-space:nowrap}
section{scroll-margin-top:58px;padding-top:22px}h2{font-size:28px;font-weight:800;color:#f0c668;text-shadow:0 2px 6px #000;line-height:1.15}section>p{color:#c6b99e;margin-top:6px;max-width:60ch}a{color:#f0c668}
.s{display:grid;grid-template-columns:minmax(0,1fr);gap:38px 32px;margin-top:20px}article{min-width:0;scroll-margin-top:64px}
h3{display:flex;align-items:center;gap:9px;font-size:23px;font-weight:800;line-height:1.1;color:var(--k);text-shadow:0 2px 4px #000;min-height:46px}h3 span{flex:1;min-width:0;color:color-mix(in srgb,var(--k) 72%,#fff3d6)}h3 img{width:44px;height:44px;object-fit:contain;flex:none}h3 i{display:flex;align-items:center;gap:2px;flex:none}h3 i img{width:34px;height:34px}h3 s{text-decoration:none;color:#b9ab90;font-size:18px;padding:0 1px}h3 em{font-style:normal;font-size:16px;color:#f0c668}
article>p{margin:6px 0 10px}.k{position:relative;overflow:hidden;border-radius:10px;background:#1b2733;margin-top:8px}.k video{display:block;width:100%;height:100%;object-fit:cover;cursor:pointer}.k b{position:absolute;left:10px;top:5px;font-size:24px;font-weight:800;color:#f3e4bd;text-shadow:0 1px 4px #000,0 0 10px #000;pointer-events:none}
.k button{display:none;position:absolute;inset:0;margin:auto;width:76px;height:76px;border:0;border-radius:50%;background:#0d0a1ec9;cursor:pointer}.k button::after{content:"";position:absolute;left:30px;top:22px;border:solid #0000;border-width:16px 0 16px 25px;border-left-color:#f0c668}.k.stoi button{display:block}
ul{list-style:none;padding:0;margin-top:9px}li{display:flex;gap:10px;padding:2px 0}li b{flex:none;width:26px;color:#f0c668;font-weight:800}
table{width:100%;border-collapse:collapse;margin-top:9px}th{font-weight:800;color:#f0c668;text-align:right;padding:1px 0}th:first-child,td:first-child{text-align:left}td{text-align:right;padding:2px 0;vertical-align:baseline}td+td,th+th{width:82px;white-space:nowrap}
@media(min-width:760px){.s{grid-template-columns:repeat(2,minmax(0,1fr))}h1{font-size:44px;padding-top:40px}}
</style></head><body>
<header><h1>Wszystkie ataki</h1><p>Nagrania z prawdziwej gry. I, II i III to siła. Liczby są z pierwszej krainy, bez przedmiotów.</p></header>
<nav><a href="#rozdzki">Różdżki</a><a href="#comba">Comba</a><a href="#oko">Oko cyklonu</a></nav>
<main>
<section id="rozdzki"><h2>Różdżki</h2><p>Każda dwa razy: z siłą I i z siłą III.</p><div class="s">
${roz}
</div></section>
<section id="comba"><h2>Comba</h2><p>Różdżka i dwie runy obok niej. Nagrania pokazują siłę I. Liczby w kolumnie III są dla różdżki i obu run z siłą III.</p><div class="s">
${com}
</div></section>
<section id="oko"><h2>Oko cyklonu: trzy delikatniejsze wersje</h2><p>Zasady i liczby zostają te same, zmienia się tylko wygląd. Żeby wybrać, podaj nazwę: O1, O2 albo O3.</p><div class="s">
${oko}
</div></section>
</main>
<script>
const graj=v=>{const p=v.play();if(p)p.then(()=>v.parentNode.classList.remove('stoi'),()=>{if(v.paused&&v.widac)v.parentNode.classList.add('stoi')})};
const blisko=new IntersectionObserver(l=>{for(const{target:v,isIntersecting:t}of l){if(t&&!v.src){v.src=v.dataset.s}else if(!t&&v.src){v.pause();v.removeAttribute('src');v.load()}}},{rootMargin:'900px 0px'}); // dalekie filmy nie zajmują pamięci telefonu
const widac=new IntersectionObserver(l=>{for(const{target:v,isIntersecting:t}of l){v.widac=t;if(t){if(!v.src)v.src=v.dataset.s;if(!v.stop)graj(v)}else v.pause()}},{threshold:.15});
for(const v of document.querySelectorAll('video')){blisko.observe(v);widac.observe(v);const k=()=>{if(v.paused){v.stop=0;if(!v.src)v.src=v.dataset.s;graj(v)}else{v.stop=1;v.pause();v.parentNode.classList.add('stoi')}};v.onclick=k;v.parentNode.querySelector('button').onclick=k}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const v of document.querySelectorAll('video'))if(v.widac&&!v.stop)graj(v)});
</script></body></html>`);
