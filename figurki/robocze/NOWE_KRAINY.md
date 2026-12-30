# Nowe krainy: jak zrobić jedną

Siedem dodatkowych krain (autor, 2026-12-30) gra się w dwóch miejscach:

- **w Egzaminie** (od v251): kraina wypada na kości komisji. Jest `PDR.egz`, nie ma `PDR.nk`, a `PDR.kr` to numer od 100. Plansza ma pięć miejsc: 0 stół, 1 i 2 areny na czas, 3 kupiec, 4 boss. Obok potworów krainy chodzą stare, potwory bywają złote, wielkie, w pancerzach i wracają, a od czwartego egzaminu obok bossa krainy stoi drugi, stary. **Szukając bossa w pliku krainy, brać `Nk.szef()`**, nigdy pierwszego z `m.boss`. Co już padło w dymkach, pamięta `Nk.rzekl()`. Gdy czas areny się skończy, wszystkie potwory znikają naraz (`Kom.koniecCzasu`), więc `koniec(p)` musi posprzątać także w połowie ataku. Nazwa, potwory, boss oraz zaleta i wada na ekranie rzutu stoją w `KRAJE_N` w `komisja.js`, bo rzut pokazuje się, zanim przyjdzie plik krainy (zgodności pilnuje `boty/nk_egzamin.mjs`). Ścianka kości: `g/eg_krainy12.webp`;
- **w trybie testowym „Nowe krainy”**: menu, włączone Testy, szeroki guzik nad skrótami. Jest `PDR.nk`, sześć miejsc, boss na piątym.

Przygoda, wyzwanie dnia i gra we dwóch nic o nich nie wiedzą.

- **Jedna kraina = jeden plik `figurki/nk_<id>.js` + folder obrazków `figurki/g/<id>/`.** Żadnego wspólnego pliku się przy tym nie rusza. Oba wczytują się dopiero, gdy ktoś otworzy listę albo wejdzie do krainy.
- Silnik trybu to `nowekr.js` (`Nk`). Nazwy i kolejność krain: `SPIS` w pierwszej linijce modułu: `kopalnia piaski wulkan slodycze glebina biblioteka cyrk`. Kraina bez pliku po prostu się nie pokazuje. Lista otwiera się od razu z napisem „Wczytuję…”, a każda kraina pojawia się na swoim miejscu, gdy przyjdzie jej plik; bez sieci jest „Brak internetu. Spróbuj później.” Tak samo mówi „Dalej” na ekranie końca, a kto w tym czasie wróci do menu, zostaje w menu.
- Numer krainy to 100 + miejsce w `SPIS`, więc nigdy nie trafi na `KRAINY` (0-4). Trudność i siła czarów są jak w środku cmentarza (miejsca 4-9).
- Obrazki maluje i tnie `robocze/grafiki/nowa_kraina.py` (opis: `robocze/grafiki/NOWE_KRAINY_MALOWANIE.md`). Na końcu wypisuje gotowe `fig`, `spod` i szerokości rzeczy.
- **Wzór gotowej krainy: `figurki/nk_kopalnia.js`** (Stara kopalnia). Najpierw przeczytać go całego. Wszystkie haki naraz w małej postaci: `robocze/boty/nk_probna.js`.

## Kolejność pracy (tak powstała kopalnia)

1. Spisać na kartce, co jest w `g/<id>/` i jak duże są rzeczy mechaniki, i **zmierzyć** namalowane otwory, wyloty i podstawki. Rzecz mechaniki musi pasować do obrazka, nie odwrotnie (tory kopalni są łukiem, bo wylot tunelu był namalowany pod kątem, a tunel stoi szerzej, niż mówił opis, żeby wózek się w nim mieścił).
2. `uklad(p, mapa)`: miejsca mechaniki z kształtu areny. Areny są za każdym razem inne, więc próbować wielu miejsc, każdemu dać karę (za blisko bramy, zasłania cudzą drogę) i wziąć najlepsze. Potem policzyć na 150 mapach, czy zawsze coś się znalazło (kod niżej).
3. Mechanika sama, bez potworów: wejście, znak, ruch, cios, wyjście, koniec walki. Zdjęcia krok po kroku.
4. Potwory po jednym, każdy atak na zdjęciach w 4-8 chwilach. Potem boss.
5. Boty i liczby, na końcu brzegi areny, stoły, ekrany śmierci, końca, lista, trzy rozmiary ekranu, angielski, czas klatki.

```js
// po Nk.graj('<id>', 1): ile razy mechanika się nie zmieściła (z numerem miejsca)
const ile = {}; for (let i = 0; i < 150; i++) for (const p of nowaMapa(0)) if (p.fale.length) { const k = p.nr + ':' + (p.tory ? p.tory.length : 0); ile[k] = (ile[k] || 0) + 1; }
```

## Jak zbudowany jest `nk_kopalnia.js`

| Co | Gdzie i jak |
|---|---|
| stałe rzeczy areny | hak `uklad` zapisuje `p.tory` (punkty łuku, długość) i `p.torT = 0`; oddaje koła, w których za krawędzią nic nie rośnie |
| wejście rzeczy areny | hak `krok`: gdy wszystkie kafle leżą (`k.stan === 'lezy'`), `p.torT` rośnie od 0 do 1; `rys` rysuje wtedy wyrastające tunele i tory biegnące do środka. Gdy skończy, tory maluje `podloga`, a `znak` każe ją odmalować |
| zegar mechaniki | hak `start` ustawia pierwszą przerwę (3 s na pierwszej arenie, potem 2,4 s), `walka` odlicza i woła `wozek(...)` co 4,4 / 4 / 3,8 s. Wózek czeka do 2,5 s, aż zdrowy potwór stanie na torach albo będzie miał przez nie przejść do maga, i wybiera te tory. Na arenie bossa zegar milczy: wózki puszcza boss |
| gracz używa mechaniki | hak `wrog`: potwór, który stoi na drżących torach (`trzyma`), trzęsie się i nie zejdzie, dopóki wózek go nie minie. Bez tego wózek prawie nigdy w nic nie trafiał, bo potwory szły dalej za magiem |
| jedna sztuka | obiekt w `Nk.st.w` z własnym czasem `c`: do `za` drży i ma znak, potem jedzie. Kto już dostał, jest w `byl`, więc jeden wózek nie bije dwa razy |
| znak na krętej drodze | `rysKrede(o)`: jeden pas kredy po punktach toru, z tych samych obrazków co zwykły znak (`I.kreda_l`, `I.kreda_g`), a za wózkiem kreda znika. Kilka krótkich `Nk.znakPasa(...)` jeden za drugim leży tam dalej, ale z `.sam = 1`, więc gra ich nie rysuje (widać by było każde łączenie), a boty wiedzą, gdzie jest groźnie |
| cios | mag: `Nk.rani('wozek', { duzy: 1 })`, potem `Nk.skok` na bok; potwory: `traf(f, f.max * .5)` (złote i wielkie .2, boss .03) i `Nk.skok` z `prz: 26` (mocny przechył w locie); szop tylko odlatuje. W maga trafia na szerokości 32 od środka torów, w potwory 50 |
| po wygranej | `Nk.trwa` jest fałszywe: zapowiedziana sztuka znika razem ze znakami, jadąca dojeżdża i nikogo nie rusza |
| potwór z własnym atakiem | cały stan w `w.wl = { t, ... }` (patrz niżej), zegar do następnego ataku w `w.co` |
| boss | trzy ataki w `m.ataki`, czwarty (`grad`) z `faza2`; stan ataku w `a`, części ataku `a.f`; `druga(w)` skraca przerwy i znaki |

## Najmniejsza działająca kraina

```js
Nk.dodaj((() => { // cały plik jest w funkcji, bo wszystkie pliki gry mają wspólne nazwy
  const CO = 3; // stałe i funkcje tej krainy
  return {
    id: 'wulkan', nazwa: 'Ogniste pola', opis: 'Pola toną w lawie i wracają.', koniec: 'Wulkan zasnął', dol: '#a83208',
    teren: { ziemia: '/ar_skala', podloga: '/ar_tafla', skad: 'cmentarz', rogi: 'cmentarz', bruk: '#5a4038', brama: ['k1', 's3'], duze: { d1: 160, d2: 170 }, srednie: { d4: 150, k1: 112 }, male: { k2: 60, s3: 62 } }, // pożyczone na próbę
    miejsca: ['stol', { c: 3, j: 5, fale: [['ognik', 'ognik']] }, { c: 3, j: 6, fale: [['!ognik'], ['+ognik', 'ognik']] }, { c: 3, j: 6, fale: [['ognik', 'ognik', 'ognik']] }, 'stol', { c: 3, j: 6, fale: [['piecuch']], boss: 1 }],
    potwory: {
      ognik: { nazwa: 'Ognik', img: 'duch', kol: '#ff7a1a', dobil: 'Ognik chciał się tylko ogrzać.', m: { ruch: 'skok', mon: 2, hp: 50, krok: 45, h: 20, waga: .9 } },
      piecuch: { nazwa: 'Smok Piecuch', img: 'krolzab', z: 'krolzab_z', kol: '#8a2a10', dobil: 'Smok nawet nie wstał z łóżka.', m: { ruch: 'skok', mon: 55, hp: 12000, krok: 28, czeka: 1, h: 16, waga: 3.4, promien: 90, boss: 1, co: 1.4, ataki: ['rzad', 'tup'] }, faza2: { zly: 1, atak: 'grad', mow: 'Smok się obudził!' } }
    },
    ataki: { rzad(w, a) { if (!a.k) { a.k = 1; bujnij(w, 12); const l = Nk.wewn(S.mapa[S.nr]), j = l.sort((p, q) => abs(hy(p.j) - S.mag.y) - abs(hy(q.j) - S.mag.y))[0].j; for (const k of l) if (k.j === j) Nk.zapadnij(k, { za: 1, na: 3, zrodlo: 'lawa' }); } return a.t > 1.4; } },
    zrodla: { lawa: { img: '/z_kamien', dobil: 'Podłoga była z lawy.' } },
    mowa: [[1, 'mag', ['Podłoga parzy!']]],
    ang: { 'Ogniste pola': 'Fiery fields', 'Pola toną w lawie i wracają.': 'Tiles sink in lava and come back.', 'Wulkan zasnął': 'The volcano fell asleep', 'Ognik': 'Ember', 'Smok Piecuch': 'Sleepy Dragon', 'Ognik chciał się tylko ogrzać.': 'The ember only wanted to warm up.', 'Smok nawet nie wstał z łóżka.': 'The dragon did not even get up.', 'Smok się obudził!': 'The dragon woke up!', 'Podłoga była z lawy.': 'The floor was lava.', 'Podłoga parzy!': 'The floor is hot!' },
    haki: {
      plansza() { Nk.st.co = 2; },
      walka(dt, p) { if ((Nk.st.co -= dt) > 0) return; Nk.st.co = CO; const l = Nk.wewn(p).filter(k => !Nk.zajety(k)); if (l.length > 5) Nk.zapadnij(l[floor(random() * l.length)], { za: 1, na: 2.5, zrodlo: 'lawa' }); }
    }
  };
})());
```

## Pola pliku

Nazwa obrazka: `'x'` to `g/<id>/x.webp`, `'lod/x'` to `g/lod/x.webp`, `'/x'` to `g/x.webp` (tylko na próbę). Bez `g/` na początku i bez `.webp`.

| Pole | Co to jest |
|---|---|
| `id`, `nazwa` | nazwa pliku i folderu; nazwa na liście, przy wczytywaniu i na początku krainy |
| `opis` | jedno krótkie zdanie na listę (do ok. 45 znaków), o mechanice |
| `koniec` | tytuł ekranu po pokonaniu bossa |
| `lad: 1` | jest obrazek wczytywania `g/<id>/lad.webp`; bez tego zostaje ekran z tytułem gry |
| `dol` | kolor dna zapadniętego kafla (gdy nie wystarczy, hak `dziura`) |
| `kruki: 1` | nad arenami latają kruki |
| `teren` | patrz niżej |
| `obrazki` | rzeczy mechaniki: `'tunel'` albo `['tunel', 'inna/nazwa']`; w kodzie to `I.nk_tunel`. Wczytują się przed wejściem |
| `stare` | obrazki starej gry potrzebne w tej krainie, np. `['siec_z']` (przy ataku `zegar`: `['wsk_d', 'wsk_k']`) |
| `miejsca` | sześć miejsc: `'stol'` albo `{ c, j, fale, boss }`. `c` i `j`: szerokość i wysokość areny w kaflach (3 x 5 lub 3 x 6). Fale jak w `krainy.js`: `'+x'` złoty, `'!x'` wielki sam (pierwsze spotkanie). `*x` tu nie działa. Fale zwykłych aren gra sama wydłuża dwa razy, jak w Przygodzie; własna druga połowa to pole `druga: [[...]]` |
| `potwory` | patrz niżej; klucz musi być nowy w całej grze (sprawdza to `Nk.dodaj`). Obrazki wszystkich wczytują się same, także tych, których woła dopiero kod (połówki, pomocnicy) |
| `ataki` | `nazwa(w, a, dt)`, ataki bossa; w `m.ataki` i `faza2.atak` ta sama krótka nazwa. Stare ataki też działają: `tup grad pas wachlarz spirala zegar oblawa zamiec krzyz sluga` (`sluga` woła potwory z `m.slugi`) |
| `zrodla` | czym rani mechanika: `{ nazwa: { img, dobil } }`; `img` i `dobil` widać na ekranie śmierci |
| `mowa` | `[miejsce, 'mag' lub 'szop', ['linijka', 'druga']]`: raz na próbę, gdy zaczyna się walka na tym miejscu (0-5). W Egzaminie: linijki z miejsca 5 u bossa, pozostałe na arenie (ale nie na zupełnie pierwszej w życiu, bo tam szop tłumaczy klepsydrę), każda raz na cały egzamin |
| `dzwieki` | `{ nazwa(k) {...} }` jak w `DZW` w `gra.js`; woła się `dzw('nk_nazwa')` |
| `ang` | angielski do **każdego** napisu z tego pliku (nazwy potworów bez wykrzyknika) |
| `haki` | mechanika, patrz niżej |

**`teren`:** `duze`, `srednie`, `male`: `{ nazwa: szerokość }`, obrazki `l_<nazwa>.webp` (na zmianę stoją duże i średnie, małe wypełniają luki; `[szerokość, 'plik']` bierze obrazek o innej nazwie, np. rzecz mechaniki, która nie zagrała na arenie: `opor: [104, 'opor']`; duże ok. 150-190, średnie 100-140, małe 55-90; im więcej różnych, tym lepiej, bo taka sama rzecz nigdy nie stoi blisko drugiej). `ziemia` i `podloga`: kwadraty bez szwu, 1,5 piksela na jednostkę, już w ostatecznej jasności (domyślnie `ziemia`, `podloga`). Dwanaście kafli gra wycina z podłogi sama, w ok. 20 ms. `bruk.webp` 500 x 372 (układ kamyków jak w `g/bruk.webp`), `l_b1`, `l_b2`, `l_b3`: zapory przejść; rogi ekranu `r_ld r_lg r_pd r_pg`. Bez gotowych obrazków: `bruk: '#kolor'` barwi stary bruk, a `brama: ['ruda', 'kolo']` układa zapory z rzeczy krainy. `skad`: folder rzeczy i zapór, `rogi`: folder rogów (domyślnie własny). `barwy` (wszystko opcjonalne): `dal: [r, g, b]` jak ciemna jest najdalsza ziemia (255 to bez zmian), `rant` jasny brzeg podłogi, `szron` jasne plamy tuż za krawędzią, `cienK` cień za krawędzią, `bok: ['#ciemny', '#jasny']` boki kafli, `fuga: ['#kolor', moc, przyciemnienie]` szpary między kaflami, `ziemia: '#kolor'` przez co mnoży się podłoga, `cien: [środek, brzeg]` ciemność na ekranie.

**`potwory.<klucz>`:** `nazwa`, `dobil` (zdanie na ekranie śmierci), `kol` (kolor okruchów), `fig: [x, y, promień, skala]` i `spod: [x, dół]` podstawki w pikselach obrazka, `m`: liczby (`ruch`: skok, zryw, zawis, kolysz, zaba; `hp krok czeka h waga mon`, `strzal`: co ile sekund pluje, `dystans`: trzyma się z daleka, `skok` i `promien`: wielki skok ze znakiem, `tar`: ile ciosów bierze tarcza, `seria`; boss: `boss: 1, co, ataki, slugi`; razem z opisem w `M` w `gra.js`). `hp` w skali cmentarza (szkielet 46, widmo 46, nagrobek 125, boss Wampir 13000): gra sama mnoży zwykłe potwory 14-17 razy, a bossa 2,4 razy, więc potwory z małym `hp` padają od jednego czaru. `poc`: czym pluje i co leci z ataków bossa, bez tego leci skała (`'x'` z folderu krainy albo `'/po_kosc'`). `pek: 0`: nie ma namalowanych `_p1` i `_p2`, gra narysuje rysy sama. `img: 'golem'`: figurka pożyczona na próbę (wtedy bez `fig`), `z`: jej obrazek po pokonaniu. `stany: { otw: [x, y, promień, 1 gdy ma swoje _p1 _p2, 'inna/nazwa'] }`: drugi obrazek tej samej figurki `<klucz>_otw.webp` z własną podstawką; `Nk.obraz(w, 'otw')` go zakłada, `Nk.obraz(w)` zdejmuje, a podstawka stoi w miejscu. `laduje`: dźwięk lądowania. `poc: '/po_skala'` u bossa: czym rzucają stare ataki (`grad`, `pas`, `kulkiKolo`). `faza2` jak w `FAZA2` (`czary.js`): `{ zly, atak, mow, co, lod, pije, tarcza: 'klucz pomocnika', m }`.

**Czas potwora płynie szybciej:** `wol` to w nowych krainach 1,45 (razy lód i spowolnienia), więc zegar liczony `dt * wol` mija na ekranie 1,45 raza szybciej. Znak ma być widać **co najmniej 0,6 s na ekranie**, czyli 0,87 w liczbach takiego zegara (kopalnia: 0,95 i 1,2). Krótki lont liczyć `dt * min(1, wol)`: wtedy liczba to prawdziwe sekundy, a lód dalej go spowalnia. Zegar bossa `a.t` i haki `krok`, `walka`, `po` liczą zwykłe sekundy.

`zachowaj(w, dt, wol, d, kat)`: własne zachowanie; `wol`: szybkość potwora (przez to mnożyć zegary), `d` i `kat`: odległość i kierunek do maga. Oddać `true`, gdy zwykły ruch ma się w tej klatce nie wykonać. Boss bez własnego `zachowaj` sam idzie kolejką ataków; z własnym musi na końcu zrobić `return boss(w, dt, wol, d)`. Dobry dopisek: `zachowaj: (w, dt, wol, d) => boss(w, dt, wol, d) || d < 150`, bo wielki boss, który wjeżdża na maga, zabiera więcej życia niż wszystkie jego ataki.

**Własny atak zwykłego potwora trzymać w `w.wl = { t: 0, ... }`** (i nigdzie indziej): póki trwa, wiatr i karuzela potwora nie przesuwają (`niesie` oddaje 0), a skok, teleport, bańka i śmierć same go przerywają (`Nk.przerwij(w)`: czyści `wl`, `fik`, `a`, `zarzy`, `wyn`). Tak samo czary starej gry: Gejzer, śnieżna kula, fala i wir, a lód wtedy, gdy potwór jest w powietrzu (spada na ziemię, sam lód na ziemi tylko zatrzymuje zegar). Zwykłe pchnięcie takiego potwora nie rusza, więc trafi tam, gdzie pokazał znak. Na końcu ataku też zawołać `Nk.przerwij(w)`. Znak ataku: `const q = w.wl = {...}; Nk.znakKola(x, y, r, d, () => w.wl === q ? q.t : 99)`, wtedy gaśnie razem z atakiem. Szkielet (tak wyglądają wszystkie trzy w kopalni):

```js
zachowaj(w, dt, wol, d, kat) {
  const q = w.wl; if (!q) { w.co = (w.co ?? los(1, 2)) - dt * wol; if (w.co > 0 || d > 270) return false; const n = w.wl = { t: 0, x: w.x, y: w.y, kat }; Nk.znakPasa(w.x, w.y, kat, 200, 24, .95, () => w.wl === n ? n.t : 99); return true; }
  q.t += dt * wol; if (q.t < .95) { /* przygotowanie: przechyl w.a, żar w.zarzy */ return true; }
  /* ruch: w.x, w.y, w.z, w.a; cios trafPole({ x: w.x, y: w.y, r: 60 }, w) */ if (q.t > 1.45) { Nk.przerwij(w); w.co = los(3, 5); w.czeka = .9; /* chwila odpoczynku, wtedy gracz go bije */ } return true;
}
```

**Ruch figurki** (pola, które rysowanie już zna): `w.a` przechył w stopniach, `w.z` wysokość, `w.wyn` ile figurki wystaje z ziemi (0-1), `w.ukr = 1` schowana (czary jej nie szukają), `w.zarzy` 0-1 rozżarzenie, `w.wl.lagodny = 1` dotknięcie jej nie rani (wbity kilof), u bossa `a.lagodny = 1` (pędzące Wiertło rani tylko swoim znakiem: podstawka bossa sięga 76 od środka, dużo dalej niż pas). **Figurka nigdy nie robi pełnego obrotu** (decyzja autora, `NOTATKI_SESJI.md`): żadnych fikołków, toczenia ani stania na głowie. Bryłka kołysze się na boki i sypie iskrami, Kilof bierze zamach i wbija dziób pochylony o 62°, wyrzucony potwór tylko mocno się przechyla. `w.fik` i `fik` w `skok` są w silniku, ale bez zgody autora ich nie używać.

Atak bossa: `a.t` czas od początku, `a.p` czas z poprzedniej klatki (`a.p < 1 && a.t >= 1` zdarza się raz), oddać `true` na końcu. Najpierw znak co najmniej 0,6 s, potem cios. Cios szarży nie szerszy niż znak: `trafPole` liczy odległość do środka maga, znak 40 i promień 52 to to samo miejsce.

## Haki

`p` to miejsce (`S.mapa[...]`, numer 0-5 to `p.nr`, środek `p.sr`, kafle `p.kafle`, wejście `p.we`, wyjście `p.wy`). Własny stan trzymać w `Nk.st` (nowy na każdej planszy), a stałe rzeczy areny (tory, portale) w `p.<nazwa>`.

| Hak | Kiedy |
|---|---|
| `uklad(p, mapa)` | przy budowie mapy, raz na każdą arenę: tu wybrać miejsca mechaniki. Oddać listę kół `{ x, y, r }`, w których za krawędzią nic nie urośnie (np. wylot tunelu), albo nic |
| `plansza(mapa)` | plansza gotowa: ustawić `Nk.st` |
| `start(p)` / `koniec(p)` | zaczyna się walka / padł ostatni potwór (zapadnięte kafle wracają same) |
| `wyjscie()` | gracz wyszedł do innej krainy: posprzątać duże płótna (wołane raz, gdy wchodzi inna kraina; samo wyjście do menu jeszcze nic nie kasuje) |
| `krok(dt, p)` | w każdej klatce, przed ruchem; `dt` jest 0, gdy czas stoi (zatrzymany czas, dyskoteka) |
| `walka(dt, p)` | jak `krok`, ale tylko gdy trwa walka, mag żyje i czas nie stoi: tu zegary mechaniki |
| `po(dt, p)` | po ruchu maga i potworów, gdy czas nie stoi: tu dodatkowy ruch, trampoliny, portale |
| `tempo(o)` | mnożnik szybkości maga i każdego potwora, np. `o => wAtramencie(o) ? .55 : 1` |
| `wolno(x, y, r)` | `false`: tu nie wolno wejść (mag, potwory, szop) |
| `ladowanie(x, y)` | `false`: tu nie spadnie nowy potwór, także wielki przy pierwszym spotkaniu, ani (gdy nie ma haka `kosci`) kość po wygranej |
| `kosci(x, y)` | `false`: tu nie spadnie kość po wygranej; bez tego haka liczy się `ladowanie` |
| `zakazane()` | lista `klucz(c, j)` kafli, które potwory omijają, idąc z daleka |
| `wrog(w, dt)` | przed myśleniem potwora; `true`: w tej klatce nic nie robi |
| `trafiony(w, ile, kier)` | zmienia siłę ciosu (oddać liczbę); `kier` 1: cios leci w prawo, -1: w lewo, 0: obrażenia bez kierunku (ogień, trucizna, chmura, woda, nić śmierci). Woła się przy **każdym** ubytku życia, także kilka razy na sekundę, więc dźwięk i błysk tarczy muszą mieć własną przerwę |
| `zabity(w, kier)` | potwór padł (tu np. dwie połówki: `wrog('polowka', x, y, 0)`) |
| `kula(q, moja, dt)` | każdy pocisk w locie, już przesunięty. `moja` 1: czar maga (`q.kat`, `q.v`, `q.cel`), 0: potwora (`q.vx`, `q.vy`, `q.kto`). Można zmieniać; `false` gasi pocisk |
| `rzut(r, dt)` | rzecz rzucona łukiem (`r.x`, `r.y`: cel, `r.t` z `r.d`) |
| `podloga(kaf, wi)` + `znak()` | rysunek na gotowej podłodze (tory). Maluje się raz; `znak()` oddaje napis, który się zmienia, gdy trzeba malować od nowa (`null`: co klatkę, drogo) |
| `zapadl(k)` / `wrocil(k)` | kafel właśnie spadł / właśnie wrócił |
| `dziura(k)` | dno zapadniętego kafla, początek układu na jego środku |
| `rys(lista, wi)` | co klatkę: od razu to, co płaskie na ziemi, a co stoi: `lista.push([y, () => stoiObr(...)])`, układa się między figurkami |
| `nad(wi)` | nad wszystkim na planszy (wiatr, deszcz) |
| `hud(w, h, tx, ty)` | na ekranie; punkt planszy to `x + tx, y + ty` (pasek powietrza przy magu) |

## Pomoce `Nk`

| Funkcja | Co robi |
|---|---|
| `st`, `trwa`, `czynna()`, `czasStoi()` | stan mechaniki; czy trwa walka; czy mechanika działa; czy czas stoi |
| `wewn(p, glebiej)` | kafle areny bez wejścia i wyjścia; `glebiej`: tylko te ze środka |
| `wszystko({ mag, wrogowie, szop, monety, kosci })` | wszystko, co da się przesunąć; `0` pomija |
| `naZiemi(o)`, `wLocie(o)` | stoi na podłodze; leci przez `skok`, Gejzer albo w śnieżnej kuli |
| `wszedl(o, 'nazwa', jest)` | prawda tylko w chwili wejścia; dwa portale mają wspólną nazwę, więc kto wyszedł drugim, nie wraca od razu |
| `niesie(o, dx, dy)` | przesuwa, gdy wolno, a o brzeg się ociera. Nie rusza zapowiedzianych skoków i ataku bossa |
| `obroc(o, x0, y0, kat)` | obrót wokół punktu na ziemi (radiany) |
| `teleport(o, x, y, co)` | przenosi figurkę, monetę, kość, czar albo pocisk; `co`: przerwa w sekundach. Pocisk leci dalej w tę samą stronę |
| `skok(o, { x, y, d, h, wisi, prz, po, boss })` | skok maga lub potwora; w powietrzu nic go nie rani, mag nie steruje. `po(o)` po lądowaniu, `wisi`: ile wisi w górze, `prz`: o ile stopni się przechyla (zwykle 11), `boss: 1` pozwala unieść bossa. Zajęte miejsce samo zamienia na najbliższe wolne |
| `przerwij(w)` | kończy własny atak potwora (`w.wl`) i prostuje figurkę |
| `banka(w, t, sila)` | potwór unosi się w bańce przez `t` sekund (nie boss) |
| `zapadnij(k, { za, na, zrodlo, duzy, znak, gdy })` | kafel ostrzega, spada i wraca; kto na nim stał, wyskakuje na bok i obrywa (`gdy(o, k)`: własna kara). `zajety(k)`, `wraca(k)`, `naKaflu(o, k)` |
| `latka(k)` | przemalowuje podłogę tylko wokół kafla |
| `rani(zrodlo, { x, y, duzy, kula })` | cios w maga z nazwą z `zrodla` |
| `bije(G, zrodlo, { mag, wrogowie, ile, duzy })` | cios w miejsce, w maga i w potwory; `G`: koło `{ x, y, r }` albo pas `{ x, y, kat, dl, szer }`; `ile`: część życia zwykłego potwora |
| `rzuc(w, x, y, { r, d, op, img, szer, prosto, kol, zrodlo, po })` | rzecz leci łukiem na znak; `w` `null`: spada z góry; `po(r)` po upadku (plama, ogień) |
| `odbij(q, dt)` | w haku `kula`: pocisk potwora odbija się od brzegu; 1 w chwili odbicia |
| `znakKola(x, y, r, d, za)`, `znakPasa(x, y, kat, dl, szer, d, za)` | czerwona kreda; `za()`: własny zegar, 99 kasuje znak |
| `mow(kto, txt)` | dymek, każde zdanie raz na próbę |
| `plasko(img, x, y, w, { kat, al, sp, h, odb })` | obrazek widziany z góry, położony na ziemi |
| `pasek(img, x0, y0, x1, y1, w)` | powtarzany pas na ziemi (tory) w dowolną stronę |
| `krazek(r, { ile, rant })` | okrągły kawałek podłogi do `plasko(..., { sp: 1 / FL })`, np. karuzela |
| `wolneObok(x, y, r)` | najbliższy wolny punkt |

Z gry przydają się: `S.mag`, `S.wrogowie`, `odl(a, b)`, `wZasiegu(c, r)`, `zywy(w)`, `traf(w, ile, kier)`, `trafPole(G, w, duzy)`, `pchnij(w, kat, ile)`, `kulka(w, kat, v)`, `kulkiKolo(w, ile, v)`, `skocz(w, x, y, d, h)`, `wrog(klucz, x, y, op)`, `napis(f, txt, d)`, `bujnij(f, a)`, `kurz(x, y, k)`, `iskierki(f, kolory)`, `wstrzas(k)`, `blaskP(x, y, r, kolor, al)`, `stoiObr(n, x, y, w, sy, al, k)`, `obr(n, x, y, w, al, k, kąt)`, `dzw(n)`, `los(a, b)`, `random()`, `hx(c)`, `hy(j)`, `stoi(x, y)`, `wolno(x, y, r)`, `FL` (1,7: o tyle spłaszczona jest ziemia).

## Która mechanika czym

Każda z siedmiu przeszła próbę samym plikiem krainy: wózek (`uklad`, `podloga`, `rys`, `rani`, `skok`), wiatr (`po` z `niesie`, `kula`, `nad`), pola w lawie (`zapadnij`, `dziura`), trampoliny (`po` z `naZiemi` i `skok`, `ladowanie`), powietrze (`walka`, `rys`, `hud`, `banka`), portale (`po` i `kula` z `teleport`, `wszedl`), karuzela (`po` z `obroc`, `krazek`).

## Zdjęcia i próba jednej krainy

```bash
cd figurki/robocze/boty; R=<folder repo>          # wszystko bez okna i bez dźwięku
KTORA=piaski NRS=1,2,3,5 T=2,4,6,9 W=390 H=700 node foto.mjs $R $P/zdj_ $R/figurki/robocze/boty/nk_zdjecia.mjs   # BOT=1: mag sam walczy; EN=1: po angielsku; F='kod w każdej klatce'
KTORA=piaski W=390 H=700 node foto.mjs $R $P/test_ $R/figurki/robocze/boty/nowe_krainy.mjs                      # od stołu do bossa z walką; ma być NOWE KRAINY DOBRZE
```

Krok po kroku, boty i czas klatki (każde przez `foto.mjs`, tak samo jak wyżej; najwyżej trzy przeglądarki naraz):

| Skrypt | Po co |
|---|---|
| `nk_kadry.mjs` | zdjęcia jednego ataku albo mechaniki w podanych chwilach: `KTORA=<id> KADRY=<plik.js>`; przykład ze wszystkim, co trzeba obejrzeć: `nk_kadry_kopalnia.js` |
| `nk_boty.mjs` | gracze, którzy naprawdę giną: `KTORA=<id> KTO=autor ILE=8 OD=1`; drukuje stratę, śmierci, czas i skąd są ciosy na każdym miejscu, a u bossa z którego ataku. `KTORA=cmentarz` daje te same liczby dla starego cmentarza |
| `nk_czas.mjs` | ile trwa klatka obok starego cmentarza |

Drugi test jest też w `wszystko.mjs` (osobno dla każdego pliku `nk_*.js`). Pilnuje błędów, brakujących obrazków i napisów bez angielskiego oraz tego, że po graniu w nową krainę stare tryby mają te same mapy, te same losy i nietknięte zapisy. W przeglądarce: `Nk.graj('piaski', 5)` od razu daje bossa.

Nowy plik widać na liście dopiero po `python robocze/wersje.py NUMER`, bo lista czyta tabelę skrótów. `pub.sh` robi to sam.

## Liczby, do których dążyć

Cel: gracz „autor” u bossa walczy 60-90 s i traci tyle życia, co u Hrabiego z tymi samymi różdżkami; areny jak cmentarz. Zmierzone tym samym narzędziem po 8 gier (błąd ok. 15 punktów, więc nie stroić pod pojedynczy pomiar i po zmianie brać nowe `OD`):

| | miejsce 1 | 2 | 3 | boss |
|---|---|---|---|---|
| cmentarz 305-309, autor | 30%, 33 s | 31%, 34 s | 26%, 36 s | 75%, 38 s |
| kopalnia, autor | 27%, 32 s | 17%, 32 s | 16%, 25 s | 36%, 68 s |
| cmentarz, średni | 61% | 50% | 34% | 76%, 37 s |
| kopalnia, średni | 54% | 45% | 45% | 86%, 67 s |
| cmentarz, dziecko | 63% | 54% | 50% | 44% |
| kopalnia, dziecko | 64% | 68% | 44% | 125%, 63 s |

Kopalnia: gotowa wersja, `OD=701`. Pierwsza wersja, zanim wózek zaczął trafiać w potwory: `OD=201` autor 23, 20, 20, 45%, średni 57, 66, 53, 106%, dziecko 61, 69, 45, 133%; `OD=101` autor 31, 22, 23, 56%, średni 53, 43, 34, 99%, dziecko 89, 71, 58, 146%. Tak duże są różnice między pomiarami. „Autor” walczy z bossem tak długo, jak trzeba, ale traci mniej niż u Hrabiego, a **dziecko dużo więcej**: to zostało do decyzji, nie brać tego za wzór.

- Pierwsza wersja bossa (12000 życia, ciosy po 2) zabierała średniemu 132%. Pomogło: ciosy po 1, wózek po 2, dłuższa przerwa `co` 1,9, znaki ok. 1,2 s (w drugiej fazie 1 s), boss staje 150 od maga, a kogo trafi, ten odlatuje (hak `po`, funkcja `odrzuc`), więc nie obrywa drugi raz stojąc pod nim. Życie 19000.
- Dziecko i średni tracą u wielkiego bossa dużo na samym dotyku (`chodzi/dotyk` w wierszu „boss”). Gdy to największa liczba, winny jest ruch bossa, nie ataki.
- Zwykły potwór: `hp` 46-60 i atak co 3,5-5 s przy czterech, pięciu naraz.
- Mechanika co ok. 4 s, która sama wybiera dobry moment, trafia 2-4 potwory na arenę (z 14). Wózek co 5-6,5 s w przypadkowej chwili trafiał ok. pół potwora, więc gracz nie widział, że może mu pomóc.

## Pułapki

- Skrypty prób wkłada się do tej samej przestrzeni nazw co gra. `window.k0 = krok` nie działa, bo gra ma już własne `k0`; dawać długie nazwy (`window.krokGry`).
- Po wejściu na arenę walka zaczyna się po ok. 1,3 s, a potwór rusza się i liczy dopiero ok. 1,4 s później; hak `start` ustawia wtedy zegar mechaniki od nowa. W próbie zmieniać `Nk.st.co` dopiero po tym.
- `wid.w` i `wid.h` są już w jednostkach planszy: żeby zobaczyć całą arenę, `wid.s *= .42; wid.w /= .42; wid.h /= .42` i potem to cofnąć. Zdjęcie po mniej niż 30 `rysuj()` ma niedomalowaną krawędź.
- Wyjścia `foto.mjs` nie puszczać przez `| head`: node pada, a przeglądarka i jej folder zostają.
- Pole ciosu `trafPole(..., 1)` i `rani(..., { duzy: 1 })` zabierają 2 życia. Dawać je mechanice, której znak widać długo, a nie wszystkim atakom bossa.
- Iskry i okruchy: po 1-3 na klatkę ruchu i gasnące w pół sekundy. `iskierki` lecą daleko i leżą długo, więc w kopalni jest własna, mniejsza `iskry`.
- Nowe pliki pisać z końcami linii LF, a stare zostawiać takie, jakie są (kilka jest CRLF).
- Mag po wylądowaniu ma `t` zawsze równe ok. .35, więc nie sprawdzać `o.t > .5`; od tego jest `Nk.naZiemi(o)`.
- Nic z `random()` ani `los()` w `rys`, `nad`, `hud`, `podloga`: rysuje się różną liczbę razy.
- `Nk.st` w pliku krainy brać na świeżo, nie zapamiętywać: po śmierci i po wejściu na nową planszę to nowy obiekt.
- Pocisk o nazwie z `duch`, `galareta`, `nietoperz` albo `pioro` kołysze się, każdy inny się kręci.
- Płomień, piorun i nić śmierci trafiają od razu i nie są pociskami: haku `kula` nie wołają, więc przez portal nie przejdą.
- **Boty widzą tylko znaki z `S.kregi`** (`Nk.znakKola`, `Nk.znakPasa`). Kto rysuje znak sam, niech i tak je doda, z `.sam = 1` na oddanym obiekcie: bez tego boty wchodzą prosto pod cios, a pomiar trudności jest zawyżony nawet dwa razy.
- Zatrzymany czas zatrzymuje potwory i mechanikę, ale pociski lecą dalej; tak jest w całej grze.
- `dobil` to jeden napis, a `mowa` i `napis` biorą listę linijek (pierwsza jest większa).
- Kto stoi w bańce, w locie albo spada, nie wchodzi w `niesie`, `skok` ani `teleport`; te funkcje oddają wtedy 0 albo `false`.
- Cios mechaniki w potwory przez `Nk.bije` albo `traf`, w maga przez `Nk.rani`, nigdy prosto w `hp`.
- Wielkiego skoku bossa nie robić bez `Nk.znakKola` w miejscu lądowania.
- `wersje.py` sam zamienia napisy `'g/...webp'` na `adr(...)`; w pliku krainy podawać same nazwy.

## Mechaniki pięciu starych krain (v259, tylko Egzamin w pojedynkę)

Autor, 2026-12-31: „dodamy podobne unikalne mechaniki do poprzednich krain, ale będą działać tylko w egzaminach”. Pliki `me_<id>.js` i obrazki `g/me_<id>/`, zgłaszane przez `Nk.mechanika({...})`; haki i pomoce te same co w nowych krainach, bez terenu i potworów (`Nk.krazek` tu nie działa). `Nk.zMech(s)` mówi, czy grają: nie ma ich w Przygodzie, w wyzwaniu dnia i we dwóch. Zaleta i wada na kościach komisji: `KRAJE_M` w `komisja.js`; we dwóch zostają liczby z `KRAJE`. Gdy plik się nie wczyta, gra idzie bez mechaniki.

- **las, purchawki**: nadepnięta puchnie, pęka i usypia wrogów na 3 s (wielcy krócej, boss 0,8 s); pierwszy cios w śpiącego jest podwójny; mag w chmurze chodzi o połowę wolniej.
- **bagno, rosiczki**: dwie po bokach; kto podejdzie, tego łapią po 0,86 s czerwonego koła; zwykły wróg znika cały, wielki traci 30%, boss 3%, mag jedno życie; potem 5 s żucia.
- **jaskinia, śnieżna kula**: toczy się tam, gdzie mag ją pchnie, zabiera do pięciu wrogów, raz odbija się od krawędzi i wraca (wtedy boli maga), na drugiej pęka.
- **cmentarz, latarnie**: mag zapala, podchodząc; 8 s światła parzy wrogów; po 5 s ciemności przylatuje duch i nurkuje w czerwone koło.
- **świątynia, gwiazdozbiór**: trzy płyty; zapalenie trzeciej rysuje czerwone pasy między nimi, a po 0,85 s bije światło.

Sprawdza je `nk_egzamin.mjs` z `KTORA=las|bagno|jaskinia|cmentarz|swiatynia`. Bot nie umie używać ich celowo, więc nie mierzy, ile dają.
