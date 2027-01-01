'use strict';
/* Bestiariusz w pauzie (autor, 2027-01-01): „z info o obrażeniach i życiu przeciwników i krótkim, 1, max 2 zdania, opisem śmiesznym w stylu lore”.
   Potwór odkrywa się, gdy pierwszy raz stanie na arenie (Bestia.widzi z wrog w gra.js); przedtem jest cieniem. Kto miał zapis sprzed v275, ma odkryte to, co już przeszedł. „Testy” pokazują wszystkich.
   Życie: w Przygodzie takie, jakie potwór ma na arenie, na której pojawia się pierwszy raz; w Egzaminie takie, jakie ma na tym egzaminie. Wielkie, złote i przeklęte sztuki mają więcej.
   Obrażenia: silaCiosu (gra.js) i to, co dodają klątwy Egzaminu.
   Wygląd (autor, 2027-01-01, makieta B): stara księga, strona na krainę, zakładki krain z prawej. Otwiera się na krainie, w której jest mag. Strona pokazuje się dopiero, gdy ma wszystkie obrazki. */
const Bestia = (() => {
  // [klucz, nazwa, życie z M, opis po polsku, opis po angielsku, 1: boss, 2: boss, który strzela]
  const SPIS = [
    ['Mroczny las', '', [
      ['slime', 'Galareta', 34, 'Uciekła z czyjegoś deseru. Od tamtej pory nikomu nie ufa.', 'It ran away from a dessert. It has trusted nobody since.'],
      ['ropucha', 'Ropucha', 84, 'Od stu lat czeka na księcia. Ty się nie nadajesz.', 'It has waited a hundred years for a prince. You will not do.'],
      ['grzyb', 'Grzyb', 54, 'Nie lubi grzybiarzy. Ma już cały koszyk ich kapeluszy.', 'It hates mushroom pickers. It has a basket full of their hats.'],
      ['sowa', 'Sowa', 36, 'Uczyła w szkole magii. Dalej nie znosi gadania na lekcji.', 'It used to teach at the school of magic. It still hates talking in class.'],
      ['golem', 'Golem', 190, 'Ma kamienne serce i kamienną głowę. Gdy pęka, kłóci się sam ze sobą.', 'A heart of stone and a head of stone. When it breaks, it argues with itself.'],
      ['krolowa', 'Królowa galaret', 620, 'Koronę zrobiła z foremki do ciasta. Nikt nie śmiał się dwa razy.', 'Her crown is a cake tin. Nobody has laughed twice.', 2]]],
    ['Mgliste bagno', '', [
      ['slimak', 'Ślimak', 74, 'Nosi dom na plecach, żeby nie płacić za hotel.', 'It carries its house around to save on hotels.'],
      ['komar', 'Komar', 34, 'Mówi, że to tylko jeden łyk. Kłamie.', 'It says it is just one sip. It lies.'],
      ['utopiec', 'Topielec', 66, 'Wszedł do bagna tylko na chwilę. To było trzysta lat temu.', 'He stepped into the swamp for a moment. That was three hundred years ago.'],
      ['krolzab', 'Król żab', 3400, 'Poprzedniego króla połknął na śniadanie. Tak dostał tron.', 'He had the old king for breakfast. That is how he got the throne.', 2]]],
    ['Lodowa jaskinia', '', [
      ['pajak', 'Pająk', 48, 'Robi gościom szaliki na drutach. Bardzo długie i bardzo lepkie.', 'It knits scarves for its guests. Very long and very sticky ones.'],
      ['nietoperz', 'Nietoperz', 26, 'Śpi głową w dół i wstaje lewym skrzydłem. Dlatego ciągle jest zły.', 'It sleeps upside down and always gets up on the wrong wing.'],
      ['troll', 'Troll', 150, 'Rzuca głazami, bo śnieżki topią mu się w łapach.', 'It throws boulders, because snowballs melt in its paws.'],
      ['kroltroli', 'Król trolli', 8000, 'Ma tron z lodu, więc ciągle stoi. Dlatego jest taki zły.', 'His throne is made of ice, so he always stands. That is why he is cross.', 2]]],
    ['Stary cmentarz', '', [
      ['szkielet', 'Szkielet', 46, 'Wstaje, nawet gdy go rozsypiesz. Zawsze brakuje mu jednej kości.', 'It gets up even when it falls apart. One bone is always missing.'],
      ['widmo', 'Widmo', 46, 'Straszy od lat, a wciąż ma tremę. Dlatego prawie go nie widać.', 'It has haunted for years and still gets stage fright. So you hardly see it.'],
      ['nagrobek', 'Nagrobek', 125, 'Znudziło mu się stanie w miejscu. Teraz skacze.', 'It got bored of standing still. Now it jumps.'],
      ['wampir', 'Hrabia', 13000, 'Nie znosi czosnku i sprzątania grobowca. Na kolację woli maga.', 'He hates garlic and tidying his tomb. For supper he prefers a mage.', 2]]],
    ['Świątynia gwiazd', '', [
      ['zbroja', 'Zbroja', 105, 'Rycerz wyszedł z niej na obiad i nie wrócił. Zbroja dalej pilnuje.', 'The knight left it to have lunch and never came back. It is still on guard.'],
      ['astrolab', 'Astrolab', 78, 'Zna przyszłość każdej gwiazdy. Twoją też, ale woli nie mówić.', 'It knows the future of every star. Yours too, but it would rather not say.'],
      ['gargulec', 'Gargulec', 110, 'Sto lat siedział na dachu i robił za rynnę. Teraz się mści.', 'It spent a hundred years on a roof as a drainpipe. Now it wants revenge.'],
      ['kolos', 'Kolos', 16500, 'Jest tak wielki, że jedna myśl zajmuje mu cały dzień. Pięść ma szybszą.', 'He is so big that one thought takes him all day. His fist is faster.', 2]]],
    ['Stara kopalnia', 'kopalnia', [
      ['brylka', 'Bryłka', 48, 'Zwykła grudka węgla z wielkimi planami. Chce zostać diamentem.', 'A plain lump of coal with big plans. It wants to be a diamond.'],
      ['kilof', 'Kilof', 60, 'Górnicy dawno poszli do domu, a on dalej kopie. Głównie po kostkach.', 'The miners went home long ago, but it keeps swinging. Mostly at ankles.'],
      ['dynamit', 'Dynamit', 46, 'Ma wybuchowy charakter. Na urodziny dostaje tort bez świeczek.', 'It has an explosive temper. Its birthday cake comes without candles.'],
      ['wiertlo', 'Stare Wiertło', 19000, 'Sto lat szukało złota i znalazło tylko kurz. Nie jest w humorze.', 'It dug for gold for a hundred years and found dust. Now it is grumpy.', 2]]],
    ['Gorące piaski', 'piaski', [
      ['kaktus', 'Kaktus', 52, 'Uwielbia się przytulać. Nie rozumie, czemu wszyscy uciekają.', 'It loves hugs. It has no idea why everyone runs away.'],
      ['skorpion', 'Skorpion', 50, 'Ogon trzyma w górze, jakby zgłaszał się do odpowiedzi. Lepiej go nie pytać.', 'It keeps its tail up as if it knew the answer. Better not ask.'],
      ['mumia', 'Mumia', 62, 'Owinęła się całym papierem toaletowym z pałacu. Faraon był wściekły.', 'It wrapped itself in all the palace toilet paper. The pharaoh was furious.'],
      ['sfinks', 'Sfinks', 25700, 'Zadaje zagadki, ale sam zapomniał odpowiedzi. Nie przypominaj mu o tym.', 'It asks riddles but forgot the answers. Do not remind it.', 2]]],
    ['Ogniste pola', 'wulkan', [
      ['ognik', 'Ognik', 50, 'Uciekł z kominka, bo było mu tam za zimno.', 'It ran away from the fireplace, because it was too cold there.'],
      ['zolw', 'Żółw Krater', 74, 'Nosi na plecach mały wulkan. Zupę ma zawsze ciepłą.', 'It carries a small volcano on its back. Its soup is always warm.'],
      ['salamandra', 'Salamandra', 50, 'Kąpie się w lawie i narzeka, że letnia.', 'It bathes in lava and complains that it is lukewarm.'],
      ['piecuch', 'Smok Piecuch', 23500, 'Od tysiąca lat nie wstał z łóżka. Ziewa ogniem.', 'He has not left his bed for a thousand years. He yawns fire.', 2]]],
    ['Kraina słodyczy', 'slodycze', [
      ['piernik', 'Piernik', 54, 'Uciekł z piekarnika tuż przed lukrem. Przełamany walczy za dwóch.', 'It fled the oven just before the icing. Broken, it fights for two.'],
      ['zelek', 'Żelek', 52, 'Skacze, bo nie ma kości. Planu też nie ma.', 'It bounces, because it has no bones. It has no plan either.'],
      ['lizak', 'Lizak', 56, 'Kręci się w kółko, bo w głowie ma tylko cukier.', 'It spins in circles. There is nothing but sugar in its head.'],
      ['tort', 'Król Tort', 13000, 'Miał być na czyjeś urodziny. Zjadł gości i świeczki.', 'He was made for a birthday. He ate the guests and the candles.', 2]]],
    ['Dno morza', 'glebina', [
      ['krab', 'Krab', 32, 'Chodzi bokiem, bo przodem się wstydzi.', 'It walks sideways, because it is too shy to face you.'],
      ['najezka', 'Najeżka', 52, 'Nadyma się o byle co. A potem kłuje.', 'It puffs up over nothing. Then it pricks.'],
      ['meduza', 'Meduza', 46, 'Nie ma mózgu i dobrze jej z tym. Za to ma prąd.', 'It has no brain and is fine with that. It has electricity instead.'],
      ['osmiornica', 'Kapitan Ośmiornica', 19500, 'Jego statek dawno zatonął. On dalej wydaje rozkazy, ośmioma ramionami naraz.', 'His ship sank long ago. He still gives orders with all eight arms.', 1]]],
    ['Zaczarowana biblioteka', 'biblioteka', [
      ['ksiega', 'Gryząca księga', 52, 'Nie lubi, gdy ktoś zagina jej rogi. Odgryza się, i to dosłownie.', 'It hates folded corners. It bites back. Literally.'],
      ['kalamarz', 'Kałamarz', 54, 'Pisze pamiętnik samymi kleksami. Dziś będzie w nim o tobie.', 'It keeps a diary made of blots. Today it will be about you.'],
      ['ptak', 'Papierowy ptak', 48, 'Ktoś złożył go z klasówki z jedynką. Do dziś jest zły.', 'Someone folded it from a failed test. It is still angry.'],
      ['mol', 'Mól książkowy', 19000, 'Zjadł pół biblioteki i nic nie zapamiętał. Poza smakiem.', 'He ate half the library and remembers nothing. Only the taste.', 2]]],
    ['Nocny cyrk', 'cyrk', [
      ['pudelko', 'Pudełko', 54, 'Mówi, że w środku jest prezent. Nie ma prezentu.', 'It says there is a present inside. There is no present.'],
      ['foka', 'Foka', 62, 'Ćwiczy karne od małego. Ty stoisz na bramce.', 'It has practised penalties since it was a pup. You are the goalkeeper.'],
      ['balonik', 'Balonik', 56, 'Nadęty od samego rana. Boi się tylko igły.', 'Full of itself since morning. It fears only the needle.'],
      ['dyrektor', 'Dyrektor cyrku', 22000, 'Wejście do jego cyrku jest za darmo. Płaci się za wyjście.', 'His circus is free to enter. You pay to get out.', 2]]]
  ];
  /* Znak nad głową (tarcza, złość, kieł) i co on znaczy w walce (autor, 2027-01-01: „jak boss używa efektu, który daje mu tarczę, to napisz w bestiariuszu, co ta tarcza znaczy”). Zasady: FAZA2 i oslona w czary.js. [znak w znaki_b, po polsku, po angielsku] */
  const ZNACZY = {
    krolowa: [0, 'Tarcza: w połowie życia chronią ją dwie galarety. Pokonaj je, a pęknie.', 'Shield: at half life two slimes protect her. Beat them and it breaks.'],
    krolzab: [1, 'Złość: od połowy życia jest szybszy i częściej atakuje.', 'Anger: from half life he is faster and attacks more often.'],
    kroltroli: [0, 'Tarcza z lodu: w połowie życia zatrzymuje ciosy. Bij, aż pęknie.', 'Ice shield: at half life it stops your hits. Keep hitting until it breaks.'],
    wampir: [2, 'Kieł: od połowy życia leczy się, gdy cię trafi.', 'Fang: from half life he heals when he hits you.'],
    kolos: [0, 'Tarcza: dwa razy chronią go dwa astrolaby. Pokonaj je, a pęknie.', 'Shield: twice, two astrolabes protect him. Beat them and it breaks.'],
    zbroja: [0, 'Tarcza zatrzymuje pierwsze ciosy, a potem się rozpada.', 'The shield stops the first hits, then falls apart.'],
    tort: [0, 'Świeczki osłaniają go przed ciosami. Gdy go bijesz, gasną.', 'The candles protect him from hits. They go out as you hit him.']
  };
  const WSZ = SPIS.flatMap(([kraina, id, l], kr) => l.map(([k, n, hp, pl, en, boss]) => ({ k, n, hp, pl, boss, kraina, id, kr, en }))), PO = Object.fromEntries(WSZ.map(p => [p.k, p])), KLUCZ = 'fig_bestie';
  for (const z of Object.values(ZNACZY)) ANG[z[1]] = z[2]; for (const p of WSZ) { ANG[p.pl] = p.en; ANG[p.n] ||= tl(p.n); } Object.assign(ANG, { 'Bestiariusz': 'Bestiary', 'Jeszcze go nie znasz.': 'You have not met it yet.', 'pocisk': 'shot', 'Krainy': 'Lands' });
  let zna = null, wyb = null;
  function znane() { // kto grał przed v275, dostaje to, co już przeszedł
    if (zna) return zna; let l = null; try { l = JSON.parse(store.get(KLUCZ)); } catch (e) {} if (Array.isArray(l)) return zna = new Set(l.filter(k => PO[k]));
    zna = new Set(); let s = null; try { s = JSON.parse(store.get('fig_podroz')); } catch (e) {} const caly = ['fig_egzamin', 'fig_egz2'].some(n => store.get(n) !== null);
    KRAINY.forEach((K, kr) => K.m.forEach((p, nr) => { if (caly || s && (kr < s.kr || kr === s.kr && nr < s.nr)) for (const n of p.fale.flat()) if (PO[goly(n)]) zna.add(goly(n)); })); pisz(); return zna;
  }
  const pisz = () => store.set(KLUCZ, JSON.stringify([...zna]));
  function widzi(k) { if (PO[k] && !S.pokaz && !znane().has(k)) { zna.add(k); pisz(); } wczesniej(); }
  const jest = k => pokazTesty() || znane().has(k);
  const hp = p => (M[p.k] || p).hp; // kraina już wczytana: liczba prosto z gry; jeszcze nie: z listy wyżej
  function zycie(p) {
    if (PDR && PDR.egz) { if (!p.boss) { const a = S.mapa.find(q => q.fale.length && !q.boss); return hp(p) * (a && a.hpM || 1); } const b = S.mapa.find(q => q.boss), h = b && b.hpB, z = h && Object.entries(h)[0]; return z && PO[z[0]] ? hp(PO[z[0]]) * z[1] * (TRUDNE_E[p.k]?.zycie || 1) : hp(p); } // na egzaminie każdy boss zaczyna od tego samego życia
    if (p.id) return hp(p); const m = KRAINY[p.kr].m, nr = max(1, m.findIndex(q => q.fale.flat().some(n => goly(n) === p.k))), a = TRUDNE.arena[p.kr], f = min(1, max(0, nr - 1) / 6), od = p.kr > 2 ? 1.2 : 1;
    if (p.boss) return hp(p) * (TRUDNE.boss[p.k]?.zycie || 1) * DLUZEJ * od; return hp(p) * (a[0] + (a[1] - a[0]) * f) * (TRUDNE.miejsce[p.kr * 100 + nr]?.zycie ?? 1) * (p.kr ? TRUD[p.kr] + (TRUD[p.kr + 1] - TRUD[p.kr]) * nr / 10 : 1) * od;
  }
  const cios = n => PDR && PDR.egz ? (n + 2 * egz('cios')) * (PDR.egz.p === 'mogilka' ? 2 : 1) : n, obrazenia = p => p.boss ? [cios(4), p.boss > 1 ? cios(3) : 0] : [cios(2), 0]; // mały potwór 2, boss 4, jego pocisk 3 (silaCiosu)
  const obraz = p => adr(`g/${p.id ? p.id + '/' : ''}${IMG[p.k] || p.k}.webp`), ladnie = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  /* ---------- księga ---------- */
  const PLIK = ['las', 'bagno', 'jaskinia', 'cmentarz', 'swiatynia'], tlo = kr => adr(`g/be_${SPIS[kr][1] || PLIK[kr]}.webp`), ile = () => window.DEMO ? 1 : SPIS.length, potwory = kr => SPIS[kr][2].map(w => w[0]);
  const POD = { /* podstawka figurki w procentach szerokości obrazka: środek, szerokość; potem szerokość obrazka przez wysokość. Dół podstawki to dół obrazka */
    slime: [50, 83, 0.984], ropucha: [50, 94, 0.833], grzyb: [51, 78, 0.823], sowa: [51, 44, 1.109], golem: [50, 87, 0.804], krolowa: [51, 84, 0.901], slimak: [43, 80, 0.945], komar: [45, 45, 0.946], utopiec: [51, 93, 0.813], krolzab: [50, 90, 1.161], pajak: [51, 57, 1.17], nietoperz: [50, 32, 1.505], troll: [49, 96, 0.562], kroltroli: [50, 95, 1.166], szkielet: [50, 99, 0.664], widmo: [38, 64, 0.657], nagrobek: [50, 86, 0.754], wampir: [48, 62, 0.982], zbroja: [55, 73, 0.848], astrolab: [50, 62, 0.802], gargulec: [51, 68, 1.075], kolos: [50, 97, 0.96], brylka: [50, 80, 1.068], kilof: [49, 56, 0.996], dynamit: [50, 95, 0.492], wiertlo: [50, 98, 1.27], kaktus: [49, 81, 0.948], skorpion: [50, 88, 0.942], mumia: [45, 87, 0.782], sfinks: [49, 93, 1.424], ognik: [50, 94, 0.829], zolw: [52, 82, 1.119], salamandra: [50, 97, 0.73], piecuch: [50, 94, 1.315], piernik: [50, 94, 0.772], zelek: [50, 84, 1.139], lizak: [50, 96, 0.583], tort: [50, 93, 1.385], krab: [50, 70, 1.571], najezka: [46, 81, 1.124], meduza: [50, 94, 0.876], osmiornica: [50, 95, 1.272], ksiega: [50, 93, 0.736], kalamarz: [34, 64, 0.945], ptak: [56, 72, 0.938], mol: [49, 87, 1.283], pudelko: [40, 75, 1.098], foka: [43, 82, 1.068], balonik: [49, 94, 0.625], dyrektor: [51, 91, 0.995] };
  const MAM = new Map(), WSP = () => ['ar_blat', 'be_ksiega', 'be_kartka', 'be_ramka', ...(window.DEMO ? [] : ['eg_krainy12']), 'znaki_b', STATY.zycie.ik, STATY.sila.ik].map(n => adr(`g/${n}.webp`)), stron = kr => [tlo(kr), ...potwory(kr).map(k => obraz(PO[k]))]; // MAM: adres -> [obietnica, czy już jest]
  const wez = u => { let m = MAM.get(u); if (!m) { const i = new Image(); MAM.set(u, m = [null, 0, i]); m[0] = new Promise(ok => { i.onload = () => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => { m[1] = 1; ok(); }); i.onerror = () => { MAM.delete(u); ok(); }; }); i.src = u; } return m[0]; };
  const pliki = kr => [...WSP(), ...stron(kr)], gotowa = kr => pliki(kr).every(u => (MAM.get(u) || [])[1]), czekaj = kr => Promise.race([Promise.all(pliki(kr).map(wez)), new Promise(ok => setTimeout(ok, 8e3))]); // bez sieci strona i tak się otworzy
  const obok_ = (kr, o) => (kr + o + ile()) % ile();
  function sasiedzi() { const z = new Set([-1, 0, 1].flatMap(o => pliki(obok_(kr, o)))); for (const u of MAM.keys()) if (!z.has(u)) MAM.delete(u); z.forEach(wez); } // w pamięci zostaje ta strona i dwie obok
  const tuKraina = () => { const n = S && PDR ? krW() : -1, k = n < 0 ? null : n < 5 ? SPIS[n] : SPIS.find(q => q[1] && Nk.nr(q[1]) === n), i = SPIS.indexOf(k); return i >= 0 && i < ile() ? i : -1; }, pierwszy = kr => potwory(kr).find(jest) || potwory(kr)[0];
  let kr = 0, cel = -1, obrot = null; // cel: dokąd kartka ma się przewrócić, gdy obrazki dojdą
  const figura = (k, w, h, szer) => { const [b, bw, a] = POD[k], W = min(w, h * a); return `<i class="ci" style="left:${50 - W * bw * .0067 * szer}%;width:${W * bw * .0134 * szer}%"></i><img class="${jest(k) ? '' : 'ukr'}" src="${obraz(PO[k])}" alt="" draggable="false" decoding="sync" style="left:${50 - W * b * .01 * szer}%;width:${W * szer}%">`; }; // w, h: największa szerokość i wysokość; szer: ile procent szerokości miejsca ma jednostka
  const naKaflu = k => `<div class="fi">${figura(k, 96, PO[k].boss ? 76 : 62, 1 / 1.534)}</div>`; // w procentach wysokości obrazu
  const sklej = s => jezyk === 'pl' ? s.replace(/(^|[ \u00a0])([aiouwz]) /gi, '$1$2\u00a0') : s; // jednoliterowe słowo nie zostaje na końcu linii
  function opis() {
    const p = PO[wyb], [a, b] = obrazenia(p), ik = n => `<img src="${adr(`g/${n}.webp`)}" alt="" decoding="sync">`; if (!jest(wyb)) return '<b>???</b><em>Jeszcze go nie znasz.</em>';
    return `<b>${p.n}</b><p class="st">${ik(STATY.zycie.ik)}<span>${ladnie(zycie(p))}</span>${ik(STATY.sila.ik)}<span>${a}${b ? ',' : ''}</span>${b ? `<span>pocisk ${b}</span>` : ''}</p><em>${sklej(p.pl)}</em>${ZNACZY[p.k] ? `<p class="zn"><i style="background-position:${ZNACZY[p.k][0] * 50}% 0;background-image:url(${adr('g/znaki_b.webp')})"></i><span>${sklej(ZNACZY[p.k][1])}</span></p>` : ''}`;
  }
  function strona() { // nowa strona krainy kr z wybranym potworem
    const l = potwory(kr), c = 100 / l.length, e = document.createElement('div'); e.className = 'be_str'; e.style.setProperty('--n', l.length);
    e.innerHTML = `<h2>${SPIS[kr][0]}</h2><div class="ob"><div class="tl" style="background-image:url(${tlo(kr)})"></div>${naKaflu(wyb)}</div><div class="op" aria-live="polite">${opis()}</div><div class="rz">${l.map(k => `<button data-k="${k}" aria-label="${jest(k) ? PO[k].n : '???'}" aria-pressed="${k === wyb}"><span class="fi">${figura(k, 100, PO[k].boss ? 105 : 96, 1)}</span>${jest(k) ? '' : '<s>???</s>'}</button>`).join('')}</div>`; return e;
  }
  function wstaw(e) { const s = $('be_karta'); e.id = 'be_karta'; if (s) { s.removeAttribute('id'); s.inert = true; } $('be_ksiega').append(e); e.classList.toggle('dl', e.querySelector('h2').scrollWidth > e.querySelector('h2').clientWidth + 1); return s; }
  function zakladki() { for (const b of $('be_zak').children) { const t = +b.dataset.kr === (cel < 0 ? kr : cel); if (t) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } const t = $('be_zak').querySelector('[aria-current]'), z = $('be_zak'); if (t && z.scrollHeight > z.clientHeight) z.scrollTop = t.offsetTop - z.clientHeight / 2 + t.offsetHeight / 2; }
  function pokaz(k) { // potwór z tej strony wchodzi na kafel
    const ten = k === wyb; wyb = k; const e = $('be_karta'); e.querySelector('.ob .fi').outerHTML = naKaflu(k); e.querySelector('.op').innerHTML = opis(); for (const q of e.querySelectorAll('.rz button')) q.setAttribute('aria-pressed', q.dataset.k === k);
    const f = e.querySelector('.ob .fi'); if (!ten && f.animate) f.animate([{ transform: 'translateY(-7%) scale(.72)', opacity: 0 }, { transform: 'translateY(1%) scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
  }
  const koniecObrotu = () => { const f = obrot; obrot = null; if (f) f(); };
  function przewroc(n, o) { // kartka obraca się wokół grzbietu: w przód odchodzi stara, w tył wraca nowa
    koniecObrotu(); kr = n; cel = -1; wyb = pierwszy(n); const e = strona(), st = wstaw(e), l = o > 0 ? st : e, a = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-90deg)' }]; zakladki(); dzw('karta'); sasiedzi(); if (!st) return; if (!l.animate) return st.remove();
    if (o > 0) $('be_ksiega').append(st); st.style.pointerEvents = 'none'; l.classList.add('obr'); const op = { duration: 300, easing: o > 0 ? 'ease-in' : 'ease-out', fill: 'both' }, r = l.animate(o > 0 ? a : a.reverse(), op); obrot = () => { r.onfinish = null; r.cancel(); st.remove(); e.classList.remove('obr'); }; r.onfinish = koniecObrotu;
  }
  function idz(n, o = n < kr ? -1 : 1) { if (n === kr && cel < 0 || n === cel) return; if (n === kr) { cel = -1; return zakladki(); } cel = n; zakladki(); if (gotowa(n)) return przewroc(n, o); czekaj(n).then(() => { if (cel === n && !$('bestia').hidden) przewroc(n, o); }); }
  const obok = o => { if (ile() > 1) idz(obok_(cel < 0 ? kr : cel, o), o); };
  function rysuj() { koniecObrotu(); const s = wstaw(strona()); if (s) s.remove(); cel = -1; zakladki(); }
  let raz = -1; function wczesniej() { const n = tuKraina(); if (n < 0 || n === raz) return; raz = n; setTimeout(() => { for (const u of pliki(n)) if (!MAM.has(u)) { const i = new Image(); i.fetchPriority = 'low'; i.src = u; } }, 6e3); } // walka już trwa: pliki księgi spokojnie schodzą do telefonu (same pliki, pamięci nie zajmują)
  const szykuj = () => { const n = tuKraina(); czekaj(n < 0 ? kr : n); }; // pauza już wtedy zbiera obrazki
  function otworz() {
    const n = tuKraina(), w = S && S.wrogowie.find(w => PO[w.k] && !w.pada); if (n >= 0 && (n !== kr || !wyb)) { kr = n; wyb = pierwszy(kr); } else if (!wyb) { const p = WSZ.find(p => p.kr < ile() && jest(p.k)) || WSZ[0]; kr = p.kr; wyb = p.k; } if (w && PO[w.k].kr === kr) wyb = w.k; // kraina, w której jest mag, a w niej najpierw ten, z którym właśnie walczy
    $('be_zak').innerHTML = ile() > 1 ? SPIS.map(([n], i) => `<button data-kr="${i}" aria-label="${n}"${potwory(i).some(jest) ? '' : ' class="ob_"'}><i style="background-image:url(${adr('g/eg_krainy12.webp')});background-position:${i * 100 / (SPIS.length - 1)}% 0"></i></button>`).join('') : '';
    const e = $('be_ek'), g = gotowa(kr); e.classList.toggle('czeka', !g); $('bestia').hidden = false; rysuj(); dzw('karta'); if (!g) czekaj(kr).then(() => e.classList.remove('czeka')); sasiedzi();
  }
  function zamknij() { if ($('bestia').hidden) return false; koniecObrotu(); cel = -1; $('bestia').hidden = true; dzw('stuk', .5); return true; }
  $('pa_be').onclick = otworz; $('be_wr').onclick = zamknij; $('be_zak').onclick = e => { const b = e.target.closest('button'); if (b) idz(+b.dataset.kr); };
  addEventListener('keydown', e => { if ($('bestia').hidden) return; const o = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (e.code !== 'Escape' && !o) return; e.stopImmediatePropagation(); e.preventDefault(); if (o) obok(o); else zamknij(); }, true); // Esc zamyka najpierw bestiariusz, strzałki przewracają kartki
  let p0 = null, bylo = 0; const ks = $('be_ksiega'); $('bestia').addEventListener('pointerdown', () => { bylo = 0; koniecObrotu(); }, true); // następne dotknięcie kończy obrót od razu
  ks.addEventListener('pointerdown', e => { p0 = e.target.closest('#be_zak') ? null : [e.clientX, e.clientY]; }); addEventListener('pointerup', e => { const p = p0; p0 = null; if (!p || $('bestia').hidden) return; const x = e.clientX - p[0], y = e.clientY - p[1]; if (abs(x) > 30 && abs(x) > abs(y)) { bylo = 1; obok(x < 0 ? 1 : -1); } }); addEventListener('pointercancel', () => { p0 = null; });
  ks.addEventListener('click', e => { if (bylo) return; const b = e.target.closest('.rz button'); if (b) { if (b.dataset.k !== wyb) { dzw('kulka'); pokaz(b.dataset.k); } } else if (e.target === ks && e.clientX < ks.getBoundingClientRect().left + ks.clientWidth * .07) obok(-1); }); // brzeg poprzedniej strony też przewraca
  new MutationObserver(() => { if (!$('pauza').hidden) szykuj(); }).observe($('pauza'), { attributes: true, attributeFilter: ['hidden'] });
  return { SPIS, PO, widzi, znane, jest, zycie, obrazenia, otworz, zamknij, obok, idz, gotowa, kraina: () => kr, wybrany: k => { if (k) { kr = PO[k].kr; wyb = k; rysuj(); } return wyb; }, zapomnij: () => { zna = null; } };
})();
