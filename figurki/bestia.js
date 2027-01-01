'use strict';
/* Bestiariusz w pauzie (autor, 2027-01-01): „z info o obrażeniach i życiu przeciwników i krótkim, 1, max 2 zdania, opisem śmiesznym w stylu lore”.
   Potwór odkrywa się, gdy pierwszy raz stanie na arenie (Bestia.widzi z wrog w gra.js); przedtem jest cieniem. Kto miał zapis sprzed v275, ma odkryte to, co już przeszedł. „Testy” pokazują wszystkich.
   Życie: w Przygodzie takie, jakie potwór ma na arenie, na której pojawia się pierwszy raz; w Egzaminie takie, jakie ma na tym egzaminie. Wielkie, złote i przeklęte sztuki mają więcej.
   Obrażenia: silaCiosu (gra.js) i to, co dodają klątwy Egzaminu. */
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
  for (const z of Object.values(ZNACZY)) ANG[z[1]] = z[2]; for (const p of WSZ) { ANG[p.pl] = p.en; ANG[p.n] ||= tl(p.n); } Object.assign(ANG, { 'Bestiariusz': 'Bestiary', 'Jeszcze go nie znasz.': 'You have not met it yet.', 'pocisk': 'shot' });
  let zna = null, wyb = null;
  function znane() { // kto grał przed v275, dostaje to, co już przeszedł
    if (zna) return zna; let l = null; try { l = JSON.parse(store.get(KLUCZ)); } catch (e) {} if (Array.isArray(l)) return zna = new Set(l.filter(k => PO[k]));
    zna = new Set(); let s = null; try { s = JSON.parse(store.get('fig_podroz')); } catch (e) {} const caly = ['fig_egzamin', 'fig_egz2'].some(n => store.get(n) !== null);
    KRAINY.forEach((K, kr) => K.m.forEach((p, nr) => { if (caly || s && (kr < s.kr || kr === s.kr && nr < s.nr)) for (const n of p.fale.flat()) if (PO[goly(n)]) zna.add(goly(n)); })); pisz(); return zna;
  }
  const pisz = () => store.set(KLUCZ, JSON.stringify([...zna]));
  function widzi(k) { if (PO[k] && !S.pokaz && !znane().has(k)) { zna.add(k); pisz(); } }
  const jest = k => pokazTesty() || znane().has(k);
  function zycie(p) {
    if (PDR && PDR.egz) { if (!p.boss) { const a = S.mapa.find(q => q.fale.length && !q.boss); return p.hp * (a && a.hpM || 1); } const b = S.mapa.find(q => q.boss), h = b && b.hpB, z = h && Object.entries(h)[0]; return z && PO[z[0]] ? PO[z[0]].hp * z[1] * (TRUDNE_E[p.k]?.zycie || 1) : p.hp; } // na egzaminie każdy boss zaczyna od tego samego życia
    if (p.id) return p.hp; const m = KRAINY[p.kr].m, nr = max(1, m.findIndex(q => q.fale.flat().some(n => goly(n) === p.k))), a = TRUDNE.arena[p.kr], f = min(1, max(0, nr - 1) / 6), od = p.kr > 2 ? 1.2 : 1;
    if (p.boss) return p.hp * (TRUDNE.boss[p.k]?.zycie || 1) * DLUZEJ * od; return p.hp * (a[0] + (a[1] - a[0]) * f) * (TRUDNE.miejsce[p.kr * 100 + nr]?.zycie ?? 1) * (p.kr ? TRUD[p.kr] + (TRUD[p.kr + 1] - TRUD[p.kr]) * nr / 10 : 1) * od;
  }
  const cios = n => PDR && PDR.egz ? (n + 2 * egz('cios')) * (PDR.egz.p === 'mogilka' ? 2 : 1) : n, obrazenia = p => p.boss ? [cios(4), p.boss > 1 ? cios(3) : 0] : [cios(2), 0]; // mały potwór 2, boss 4, jego pocisk 3 (silaCiosu)
  const obraz = p => adr(`g/${p.id ? p.id + '/' : ''}${IMG[p.k] || p.k}.webp`), ladnie = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  function karta() {
    const p = PO[wyb], z = jest(wyb), [a, b] = obrazenia(p), ik = n => `<img src="${adr(`g/${n}.webp`)}" alt="">`;
    $('be_karta').innerHTML = `<img class="${z ? '' : 'ukr'}" src="${obraz(p)}" alt="">` + (z ? `<div><b>${p.n}</b><p class="st">${ik(STATY.zycie.ik)}<span>${ladnie(zycie(p))}</span></p><p class="st">${ik(STATY.sila.ik)}<span>${a}${b ? ',' : ''}</span>${b ? `<span>pocisk ${b}</span>` : ''}</p><em>${p.pl}</em>${ZNACZY[p.k] ? `<p class="zn"><i style="background-position:${ZNACZY[p.k][0] * 50}% 0;background-image:url(${adr('g/znaki_b.webp')})"></i><span>${ZNACZY[p.k][1]}</span></p>` : ''}</div>` : '<div><b>???</b><em>Jeszcze go nie znasz.</em></div>');
    for (const q of $('be_lista').querySelectorAll('button')) q.setAttribute('aria-pressed', q.dataset.k === wyb);
  }
  const krainy = () => window.DEMO ? SPIS.slice(0, 1) : SPIS;
  function otworz() {
    const tu = S && S.wrogowie.find(w => PO[w.k] && !w.pada); wyb = tu ? tu.k : wyb && jest(wyb) ? wyb : (WSZ.find(p => jest(p.k)) || WSZ[0]).k; // najpierw ten, z którym właśnie walczysz
    $('be_lista').innerHTML = krainy().map(([n, , l]) => `<h3>${n}</h3><div>${l.map(([k, nazwa]) => `<button data-k="${k}" aria-label="${jest(k) ? nazwa : '???'}"><img loading="lazy" class="${jest(k) ? '' : 'ukr'}" src="${obraz(PO[k])}" alt=""></button>`).join('')}</div>`).join('');
    karta(); $('bestia').hidden = false; dzw('karta'); const e = $('be_lista').querySelector(`[data-k=${wyb}]`), L = $('be_lista'); L.scrollTop += e.getBoundingClientRect().top - L.getBoundingClientRect().top - L.clientHeight / 2 + e.offsetHeight / 2;
  }
  function zamknij() { if ($('bestia').hidden) return false; $('bestia').hidden = true; dzw('stuk', .5); return true; }
  function obok(o) { const l = krainy().flatMap(q => q[2].map(w => w[0])); wyb = l[(l.indexOf(wyb) + o + l.length) % l.length]; dzw('kulka'); karta(); $('be_lista').querySelector(`[data-k=${wyb}]`).scrollIntoView({ block: 'nearest' }); }
  $('pa_be').onclick = otworz; $('be_wr').onclick = zamknij; $('be_lista').onclick = e => { const b = e.target.closest('button'); if (b) { wyb = b.dataset.k; dzw('kulka'); karta(); } };
  addEventListener('keydown', e => { if (e.code === 'Escape' && !$('bestia').hidden) { e.stopImmediatePropagation(); e.preventDefault(); zamknij(); } }, true); // Esc zamyka najpierw bestiariusz
  let x0 = null; $('be_karta').addEventListener('pointerdown', e => { x0 = e.clientX; $('be_karta').setPointerCapture(e.pointerId); }); $('be_karta').addEventListener('pointerup', e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (abs(d) > 30) obok(d < 0 ? 1 : -1); }); $('be_karta').addEventListener('pointercancel', () => { x0 = null; }); // kartę przewija się palcem w bok
  return { SPIS, PO, widzi, znane, jest, zycie, obrazenia, otworz, zamknij, obok, wybrany: k => { if (k) { wyb = k; karta(); } return wyb; }, zapomnij: () => { zna = null; } };
})();
