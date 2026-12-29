# WIZZZRD / Figurki: notatki do dalszej pracy

Stan na 2026-12-29, na stronie jest **v217**. Dokument jest dla kolejnej sesji na innym komputerze: zbiera decyzje autora, stan gry i sposób pracy, których nie widać w samym kodzie.

- Gra: https://sobalaklukasz.github.io/2wieza/figurki/ (z testami: dopisz `?test`)
- Repo: `sobalaklukasz/2wieza`, gałąź **`gh-pages`**, cała gra w folderze `figurki/`
- Starsze zasady i styl: `ZASADY_PODROZY.md`, `STYL_FIGURKI.md`, `PODROZ.md` na gałęzi `claude/intelligent-tesla-ns7tvq`. Tam, gdzie się różnią od tego pliku, ważniejszy jest ten plik.

## 1. Co czeka

**Na decyzję autora**

1. **Stół zabiera build** (autor, 2026-12-29: „postać podchodzi do stołu i traci robiony build bo postać zrzuca runy. I na nowo trzeba się budować i ta część jest problematyczna i powtarzalna. Nie zmieniaj core czyli różdżek i run wspierających”). Prosił o analizę i pomysły, nic nie jest wdrożone. Pomiar (symulacja `robocze/sim_build.mjs`, 250 biegów po 10 stołów): przy najlepszym układzie z rzutu zostaje 55% dawnych comb, a co trzeci stół kasuje wszystkie; kto trzyma się swojego builda, zachowuje 83%, ale kończy z 2,1 comba zamiast 2,5. Szkic trzech pomysłów: `robocze/makiety/stol_pomysly.png` (1 dobre kichnięcie: runy zostają, mag wykichuje trzy nowe i bierze się jedną, taka sama na taką samą daje mocniejszą; 2 podwójne runy; 3 ogród run). Potem autor poprosił o makiety i więcej pomysłów (2026-12-29); dwanaście makiet jest w `robocze/makiety/stol_makiety_1-4.jpg`, `_5-8.jpg`, `_9-12.jpg`: 1 dobre kichnięcie, 2 podwójne runy, 3 ogród run, 4 stary czy nowy, 5 zaraźliwe runy, 6 bez stołu (runy z potworów), 7 każdy stół inny, 8 dwa buildy naraz (zmieniane guzikiem w walce), 9 naszywki na szacie (stare combo działa co jakiś czas samo), 10 szop bierze stary build, 11 łap runy (po kichnięciu latają po polanie), 12 wybierz cel (brakujące runy wypadają z potworów). Sprawdzony i odrzucony kręcący się krąg run: przy trzech różnych runach żaden zestaw nie daje comba w każdym ustawieniu. Polecony był 1. Autor poprosił potem (2026-12-29) o rozwiązanie całościowe: „bardziej holistyczne rozwiązanie, które też będzie zawierało mechanikę zmian różdżek. I chciałbym, żeby było jasne dla gracza, jak ulepszyć broń, tak jak w Brotato się merguje, tak chcę mieć analogiczny system ulepszeń. Ale może być inny”. Makiety: `robocze/makiety/stol_system_A.jpg` i `stol_system_B-E.jpg`. **A (polecony), siła zostaje w różdżce**: po każdej walce mag bierze jeden z trzech żywiołów, które leżą na arenie; przy stole kładzie zebrane na krąg; taki sam żywioł wzmacnia miejsce (żelazna rama, złota, złota z klejnotami; na drugi poziom jeden taki sam, na trzeci dwa), inny zamienia różdżkę albo runę, rama zostaje, a stary żywioł wraca na tackę; stuknięcie różdżki pokazuje jej trzy siły i ile brakuje. Znikają malowanie, rzuty i osobny młot. B: torba jak w Brotato (siłę nosi żywioł). C: ewolucja (najmocniejsza różdżka z combo zostaje combem na zawsze i oddaje runy). D: stragan z różdżkami za monety. E: dwie różdżki w jedną. Symulacja `robocze/sim_laczenie.mjs` (60 biegów po 30 walk, ostrożny gracz, nie prawdziwa gra): przy 10 żywiołach A kończy z 2,9 comba na 3 i około 7 zmianami różdżek, B z 1,7 comba. Autor poszedł w stronę B i poprosił o makietę (2026-12-29): „gracz ma trochę jak torbę, w której przechowuje wszystkie żywioły i można je mergować i wtedy gracz wybiera, czy chce najmocniejsze losowe układy czy combo, ale mała szansa, że (…) ulepszone. Tylko jak można by pokazać, że żywioł jest ulepszony”. Makiety: `robocze/makiety/stol_torba.jpg` (T1 torba i łączenie, T2 guzik „Najmocniejsze”, T3 księga z combami, które da się złożyć z torby, T4 trzy comba ze słabszych żywiołów) i `stol_ulepszony_zywiol.jpg` (U1 lepsza rama, U2 klejnoty, U3 żywioł dorasta, U4 więcej sztuk, U5 kolor tła, U6 rama i wzrost, polecony). Obrazek próbny do U3 i U6: `zywiol_dorasta.webp` (ogień, woda, natura w trzech postaciach); brakuje siedmiu pozostałych żywiołów w postaci pierwszej i trzeciej. Symulacja `robocze/sim_torba.mjs` (40 biegów po 30 walk): najmocniejszy układ i trzy comba wychodzą prawie tak samo silne, najlepiej idzie temu, kto miesza. W torbie zostaje wtedy zwykle do 7 żywiołów, a miejsc jest 15. Odpowiedź autora (2026-12-29): „U1 albo u6, ale ta [torba] do mergowania źle wygląda, spróbuj innych makiet na to”. Czyli ulepszenie pokazuje rama (U1) albo rama i wzrost (U6), a fioletowa torba odpada. Nowe makiety samego miejsca na żywioły i łączenia: `robocze/makiety/stol_laczenie.jpg` (M1 półka na trzy siły: im wyżej, tym mocniejszy, polecona; M2 piec na kurzych nogach; M3 kociołek szopa; M4 pień z żarem; M5 każdy żywioł ma swoje miejsce i strzałkę do łączenia; M6 żywioły luzem na suknie). Obrazki pieca, kociołka i pnia są z zapasów (`robocze/obrazy/pomysly_na_oboz`), półka to `pudlo.webp`. Brakujące obrazki do U6 (14) da się namalować na około trzech arkuszach. Potem autor poprosił (2026-12-29): „Opisz teraz holistycznie sposób i pokaż na makietach, jak by działało to zbieranie nowych run, mergowanie ich i wkładanie do gniazd. Czy można połączyć to z rzutami kośćmi?”. Odpowiedź: tak. Cała pętla krok po kroku jest w `robocze/makiety/stol_petla_1-4.jpg` i `stol_petla_5-8.jpg` (na półce M1): po każdej arenie bierze się jedną z trzech kości (połowa ścianek to jej główny żywioł), kości czekają w kubku, przy stole rzuca się wszystkimi i raz za darmo przerzuca wybrane, dwie takie same ścianki od razu łączą się w mocniejszy żywioł, reszta trafia na półkę, tam łączy się dalej i wkłada do gniazd, a wyjęty żywioł wraca na półkę. Jedna zasada wszędzie: dwa takie same robią mocniejszy. Rzut daje nowe żywioły, a nie zmienia tych w gniazdach, więc stół nie zabiera już builda. Odpadają wtedy: malowanie ścianek, młot szopa, zrzucanie run; 8 rzeczy na stół z kośćmi potrzebuje nowych działań. Inne wersje i dodatki: `stol_petla_inne.jpg` (A bez kości, B własne kości i farby, C klejnot przy łączeniu, D złota kość od bossa). Symulacja `robocze/sim_petla.mjs` (60 biegów po 10 stołów, 3 areny na stół): bez kości, z kośćmi z aren i z farbami siła wychodzi taka sama, w 43% rzutów trafia się para, a 95% stołów coś poprawia. **Autor wybrał drogę z kośćmi** (2026-12-29): „Po kroku 3 kostki się otwierają i siedzą w nich te żywioły, ten żywioł wpada na półkę. Na półce można te same ze sobą połączyć drag dropem i jest animacja i pojawia się lepsza. To umożliwi używanie wszędzie takich samych różdżek, jak się chce, i to jest ok. Dodatkowo z bossów wypada złota kostka, z której wypada ulepszony żywioł. Czy widzisz jakieś problemy z tym?”. Czyli: nic nie łączy się samo w rzucie, łączy gracz na półce (M1). Sprawdzone: (a) trzy takie same różdżki działają w walce bez błędów i biją 2,8–3,8 raza mocniej niż jedna (`robocze/boty/takie_same.mjs`); (b) to samo combo działa tylko w pierwszej z różdżek (`reakcjeU` w `reakcje.js`), a nowy stół nic o tym nie mówi, trzeba to pokazać; (c) przy kości z każdej areny pierwsza różdżka ma trzecią siłę już około drugiego stołu, a od połowy Podróży prawie wszystko jest na najwyższej (`robocze/sim_podroz.mjs`, 30 dróg według prawdziwej kolejności żywiołów); przy jednej kości na stół w lesie i dwóch później siła rośnie równo do końca; (d) po ostatnim bossie Podróży i ostatniego egzaminu nie ma już stołu, więc złota kość na nic się nie przyda; (e) prawie wszystkie rzeczy na stół (farby, kowadła) stracą sens; (f) pierwszy stół Egzaminu potrzebuje kości na start. Czekamy na zgodę autora na wdrożenie z tymi poprawkami.
2. **Ranking wspólny dla wszystkich.** Dziś ranking jest tylko w telefonie. Wspólny wymaga konta w zewnętrznej usłudze, więc najpierw zgoda autora.

3. **Neonidas: wersja disco czy czarny T-shirt.** W grze jest disco. Druga wersja: skrypt `robocze/grafiki/nowi4.py` robi ją jako `neonidasb` (usta `[1, -24]` w `USTA`), ale jeszcze z dawnym, węższym kształtem twarzy; w wersji disco kształt jest już nowy, a oczy są szarozielone i węższe, z wersji `k_740`, którą autor wskazał (2026-12-28).

4. **Egzamin przed komisją (v200)**: autor jeszcze w niego nie grał. Moje wybory do potwierdzenia: skala ocen, monety jako drugie kryterium rankingu, jedna poprawka na bieg, sklep bez limitu gier, wyzwanie dnia na starych zasadach.
5. **Dziesięć run: zostawić wszystkie** (dwa niezależne sprawdzenia, 2026-12-28). Bez światła i kamienia odpadłoby 8 z 20 comb i różdżki startowe 8 z 14 magów. Zamiast cięcia: w Egzaminie zaczynać z 6 runami i dokładać z czasem po jednej (najwyżej 8). Słabe jako kość: światło, kamień, woda, a wiatr nic nie daje na bossów.
6. Drobne, bez zmian: opłata za minigrę przepada po odświeżeniu na oknie z zasadami; zasięg nie powiększa pola comb; w Złotym wrogu suma monet z areny jest ta sama, więcej wypada tylko z niego.

**Na ocenę autora po zagraniu**

- toczące się kości komisji (v203): wygląd, tempo (cały rzut trwa 2,5–3 s) i dźwięk, nie były oglądane na iPhonie;
- dziesięć nowych wyglądów aren (v202), nie były oglądane na iPhonie;
- czterej nowi magowie (Żarosław, Sztormir, Neonidas, Rąbisław): umiejętności, spadające drzewo, disco;
- twarze Drzemisławy, Blefomira, Pechosława, Zmarzliny i Dukaty, trzecia wersja;
- szop z młotem w łapach, kamienne kości klątwy z ikonkami, wir wiatru tylko na podłodze;
- stałe klątwy w 50 wyzwaniach: dobrane na oko, trudność niezmierzona.

**Odłożone**

- „Ze znajomym” w Egzaminie (przycisk jest, z napisem „wkrótce”);
- przyciski ataku i ratunku: usunięte ze stołu, mają wrócić w innym miejscu;
- dalsze balansowanie różdżek (autor: „później”).

Nic z ostatnich wersji nie było sprawdzone na iPhonie.

**Uwaga do pomiarów sprzed v198**: spowalnianie wrogów (pierścień Zmarzliny, Nagrobki, Wrzątek, Zatruty sopel, Łyżwy) prawie nie działało (`wolny` zaczynało od NaN), szybsze czary nie przyspieszały 9 comb, a sześć wyzwań dnia nie miało efektu bez kupionej rzeczy. Stare liczby pokazują je za słabo, a Lunettę za mocno (nie miała wady). Bot `robocze/boty/egz.js` liczy też darmowy pierwszy rzut i za wcześnie widzi żywioły pod stołem.

## 2. Jak pracować z autorem

- **Publikować od razu, autor testuje sam.** Jego słowa: „Ja będę testował ty jak najszybciej wrzucaj na strone. Nie testuj, daj mi jak najszybciej do sprawdzenia”. Mimo to po każdej zmianie w JS otworzyć grę raz przed wypchnięciem (v56 poszła z błędem skryptu) i uczciwie napisać, czego nie sprawdzono.
- Autor gra na iPhonie w Safari, w pionie, około 440×798 punktów.
- Odpowiedzi po polsku, krótko i prosto, bez zakładania płci.
- Większe zmiany wyglądu albo zasad najpierw jako makiety do wyboru z numerami, najlepiej z polecaną wersją. Szkic mechaniki może być brzydki, ale ważnych rzeczy nie rysować wektorem.
- Zmian balansu, o których autor nie zdecydował, nie wprowadzać po cichu.

## 3. Gra w skrócie

**Podróż** (kampania): 5 krain w kolejności Mroczny las, Mgliste bagno, Lodowa jaskinia, Stary cmentarz, Świątynia gwiazd, potem powrót do Wieży. Dziesięć żywiołów: ogień, piorun, natura, zimno, woda, trucizna, światło, śmierć, kamień, wiatr.

- **Trzy różdżki i trzy kości run między nimi.** Różdżka daje tylko rodzaj pocisku, efekty (podpalanie, mróz, leczenie, odpychanie) daje wyłącznie runa obok.
- **Combo** = żywioł w różdżce i dwie konkretne runy obok. Każda różdżka ma 2 comba (razem 20), każde z własną mechaniką, około 1,5 raza mocniejsze od zwykłej różdżki.
- **Stół z kośćmi** zastąpił ognisko, kowadło i tabliczkę run. Etapy: malowanie ścianek, rzuty kubkiem, młot szopa, układanie różdżek. Pierwsze stoły uczą po jednej rzeczy (`lekcja` w `krainy.js`).
- **Młot szopa** („chwytaj chwilę”): zawsze jedno darmowe uderzenie na stół. Runa potrzebuje 1 uderzenia na 1. poziom i 2 na 2., różdżka 2 i 3.
- **Siedmiu kupców** w losowej kolejności, każdy ze swoją minigrą. Złoto płaci za grę, w grze zbiera się żetony, za żetony bierze się rzeczy z półki. Druga i trzecia sztuka podnosi poziom rzeczy.
- **Rzeczy**: 60 do noszenia (6 rzadkości) i 8 na stół z kośćmi.
- **Bossowie** od połowy życia wchodzą w drugą fazę: chodzą o 30% szybciej i mają dodatkowy atak.

**Egzamin** (szybka gra, otwiera się po Podróży albo przy włączonych testach):

- 14 postaci, każda z zaletą i silną wadą (`POSTACIE`); cztery ostatnie mają własne mechaniki w `magowie.js`:
  - Żarosław: na początku siwa broda i zero stopni żaru; każdy atak głównej różdżki (tej w ustach, combo też się liczy) daje 1 stopień, najwyżej 15, każdy to +5% obrażeń (razem +75%); gdy przez 3 s nie atakuje żadną różdżką, traci 1 stopień i tak co 3 s, także w drodze między arenami; zabici wrogowie i ciosy nic nie zmieniają; kolor brody zależy od stopni (siwa, ruda schodzi od góry, potem coraz mocniej się żarzy);
  - Sztormir: w walce rosną mu rude włosy (10 s, trzy etapy), a potem zeskakują z głowy i 9 s biją wrogów jako potworek (`kudlacz`, chodzi jak duszek różdżki natury); cios kasuje włosy, gdy potworek walczy, włosy nie rosną;
  - Neonidas: co 12 s walki 3 s disco: wrogowie tańczą i nie atakują, on też nie czaruje; gra wtedy jego własna muzyka (`muz/disco.m4a`, cztery części po kolei), a zwykła milknie;
  - Rąbisław: co dziesiąty czar ścina drzewo, które pada na wrogów; może przygnieść i jego (przy stole nie rani);
- **komisja rzuca kośćmi** (`komisja.js`, ekran `rzut` w `egzamin.js`): kraina, potwory, boss, rodzaj walki. Gracz raz na egzamin, za darmo, przerzuca dowolne z nich. Potem stół z runami, dwie areny na czas (po 40 s), kupiec i boss;
- **bieg to najwyżej 10 egzaminów**. Na każdym następnym dochodzi jedna rzecz (`NOWOSCI`): 2. kość potworów, 3. łatwa klątwa (d12), 4. druga kość bossów, 5. dwie złote ścianki na kościach potworów, 6. kość potworów, 7. łatwa klątwa, 8. druga kość walki, 9. i 10. po jednej najgorszej klątwie (d4). Nową klątwę też można przerzucić, starsze zostają;
- **kości potworów** (v214): każda ma na ściankach potwory z jednej krainy, więc pięć pierwszych daje po jednym wrogu z każdej, a szósta i siódma losują z kolejnych krain. Ten sam potwór nie wypada dwa razy. Jedna kość to jeden wróg w każdej fali, a złota ścianka to złoty wróg. Dawny zapis ze wspólną szóstką ścianek dalej się wczytuje (`Kom.dawny`);
- **kraina** ma zaletę i wadę (`KRAJE`): las leczy po arenie, ale skraca zasięg; bagno spowalnia wrogów i maga; jaskinia daje 40% więcej monet, ale wrogowie mają więcej życia; cmentarz wzmacnia czary, ale nie wraca tam życie; świątynia przyspiesza czary i pociski wrogów;
- **rodzaj walki** (`RODZAJE`) działa tylko na arenach, nie na bossa: horda, olbrzymy, pośpiech, nieumarli, pancerze, pojedynek;
- **arena na czas** (`Kom.krokA`): nowi wrogowie wchodzą, gdy zostanie najwyżej jedna trzecia fali (na dwóch pierwszych egzaminach, gdy padną wszyscy). Po czasie reszta znika i nie płaci. Klepsydra stoi w miejscu paska drogi;
- **sklep** stoi osobno między arenami a bossem; gier jest tyle, na ile starczy monet, a każda kosztuje 100 (`CENA_EGZ` w `kupcy.js`, autor 2026-12-29: „gry około 100, a z dwóch aren łatwo mam 300”; wcześniej było 26 i 4 więcej z każdym egzaminem). Wyzwanie dnia ma stare ceny;
- **oceny** (`OCENY`): 1 za zero zdanych, potem 2, 2+, 3, 3+, 4, 4+, 5, 5+, 6 i 6+ za wszystkie 10. Ranking (`fig_rank2`) układa się według oceny, a przy tej samej według zarobionych monet;
- **poprawka**: raz na bieg, po reklamie. Na razie to sekunda z szopem w teatrzyku (`reklama`). Przywraca stan sprzed oblanego egzaminu (`egz.kop`), ale z nowym rzutem i nowym stołem;
- **zapis**: odświeżenie strony wraca do początku walki z tym życiem, które mag miał (każdy cios się zapisuje), i bez monet z tej walki. Rzut komisji, przerzut i stół są z ziarna biegu, więc odświeżenie niczego nie zmienia. Oblany egzamin czeka na ekranie z poprawką;
- boty (72 biegi, `robocze/boty/egz.js`): pierwszy egzamin zdaje 9 biegów na 10, połowa kończy się przed czwartym, do dziesiątego dochodzi kilka na sto;
- 50 wyzwań dnia (`WYZWANIA`) ma nadal dawne zasady: 3 biomy z cechą (`CECHY`), w każdym stół, trzy areny i boss, liczą się punkty; każde ma 2–4 stałe klątwy i osobny zapis;

Moje wybory, których autor jeszcze nie potwierdził: treść klątw, cech biomów i wyzwań, ceny u kupców, żetony, kolejność lekcji przy stołach.

## 4. Decyzje autora, których nie cofać

**Mechanika**

- Kości się rzuca, nigdy nie obraca na wybraną ściankę.
- Każde combo to własna mechanika, nie suma dwóch efektów run.
- Ulepszenie wzmacnia to, co jest (większy wybuch, więcej sopli), nie dodaje nowego efektu.
- Bez darmowych rzeczy na początku krain i bez darmowego kapelusza na bagnie.
- Sztormir jest łysy i nigdy nie nosi nakryć głowy, więc nie dostaje rzeczy na kapelusz (`LYSI`).
- Umiejętność Sztormira wynika z łysej głowy: rude włosy zamieniają się w pomocnika. Dawny rozpęd od chodzenia autor odrzucił (2026-12-28).
- Twarze magów są kreskówkowe, nigdy fotograficzne (autor, 2026-12-29, od v213): Żarosław w wersji C (kapelusz naciągnięty na oczy, wielka broda, nos w kolorze skóry, nie czerwony), Sztormir w wersji A z wyraźnym nosem, Neonidas i Rąbisław podobną kreską: Neonidas w wersji B (wybór autora, od v215: ściągnięte brwi, podkręcony wąs, szeroki uśmiech), Rąbisław w wersji A. Główny mag ma w Egzaminie opis „Zaraził kichaniem innych magów” (życzenie autora).
- Twarz Rąbisława ma być malowana, nie fotograficzna; głowa Sztormira ma naturalny kształt, nie „żarówkę” (2026-12-28).
- Farb przy malowaniu jest tyle, ile zdobytych run, minus 2, i nigdy więcej niż 6, także z rzeczami od kupców; w Egzaminie 5 (2026-12-28, `ILE_F` w `stol.js`). Klątwy i wyzwania odejmują albo dodają farby od tej liczby. „Zapas farb” nie jest proponowany, gdy słoików jest już 6.
- W księdze reakcji zaznaczone są wszystkie comba, które da się teraz ułożyć z kości i różdżek na stole: złoty pergamin na górze listy, reszta w cieniu (2026-12-28, `mozliwe` w `stol.js`). Przy malowaniu liczą się wszystkie ścianki kości, przy rzutach kości, które leżą, a przy układaniu także żywioły pod stołem.
- Gracz nie musi robić pierwszego możliwego comba (2026-12-28): stół z drugą kością tylko je podpowiada, a rzuty i układanie można zawsze pominąć.
- Combo na ulepszonym miejscu różdżki zyskuje tyle samo co zwykła różdżka jego żywiołu (2026-12-28, tabela `ZYSK` w `reakcje.js`, zmierzona w walce z grupą i z jednym wrogiem). Średnio 1,5 raza na 1. poziomie i 2,2 raza na 2.; wcześniej comba miały 1,3 i 1,55. Po zmianie dodatków zwykłej różdżki (`moc` w `gra.js`) trzeba zmierzyć `ZYSK` od nowa. 
- Przy pierwszym złotym potworze szop mówi, że jest silniejszy, ale da więcej złota (2026-12-28). Raz na Podróż (`PDR.zlo`); w Egzaminie tylko temu, kto złotego jeszcze nie widział (`fig_zloty`).
- Żarosław od v201 (autor, 2026-12-28): domyślnie siwa broda, każdy atak głównej różdżki = 1 stopień (najwyżej 15), każdy +5% obrażeń, bez ataku -1 stopień co 3 s, kolor brody zależy od stopni. Zastępuje dawne zasady (premia za zabitych, cios gasi żar, siwienie do -20%). Mój wybór: główna różdżka to ta w ustach, śmierć (rani bez przerwy) daje stopień najwyżej co 0,6 s, ruda schodzi od góry, a broda gaśnie też w drodze. Odrzucone wcześniej: cienkie siwe włoski i osobne kosmyki.
- Słoiki z farbami nigdy na siebie nie nachodzą (autor, 2026-12-28): do czterech w jednym rzędzie, pięć i sześć w dwóch.
- Serce życia jest delikatnie podzielone na tyle części, ile żyć ma postać (autor, 2026-12-28); rysy biegną tam, gdzie zatrzyma się żywica.
- Neonidas ma w czasie umiejętności specjalną muzykę (2026-12-28).
- **Egzamin to egzamin przed komisją** (2026-12-28, zastąpił Egzamin bez końca i poziomy trudności 0–8). Słowa autora: komisja losuje kośćmi krainę, 5 potworów na start (ze wszystkich krain), bossa i rodzaj aren; jeden darmowy przerzut dowolnej liczby kości; runy losuje się na początku, potem 2 areny na czas (im więcej zarobisz, tym więcej masz w sklepie), sklep i boss; następne egzaminy dokładają kości potworów, drugą kość bossów, trudniejsze ścianki albo łatwą klątwę; 10 egzaminów, na końcu 2 najtrudniejsze klątwy; każda kraina ma cechę trochę dobrą i trochę złą; oceny liczą się do rankingu; poprawka za reklamę.
- **Ekran rzutu ma być prosty** (autor, 2026-12-29: „Wylosuj po prostu przeciwników z każdego biomu. Musimy uprościć ten ekran. Usuń też te pary itp”). Od v214 nie ma par, trójek ani nagród za nie, wiersza „Na każdej kości” ani osobnego guzika „Przerzuć”: jeden złoty guzik prowadzi do stołu, a gdy jakaś kość jest zaznaczona, przerzuca. Bossa nie podpisujemy. Opisy krain i walk mają się mieścić w jednej linii. Starsze klątwy leżą małe obok kości bossa.
- Odrzucone przy tym przez autora: układy jak w pokerze (były w v200–v213), stała zapłata za arenę, kara za przerzut, wybór jednego z dwóch utrudnień.
- Mag ślizga się po ścianach, a w korytarzach między arenami sam skręca do przejścia, gdy gałka wskazuje je mniej więcej (autor, 2026-12-28; `krokMaga` i `doPrzejscia` w `gra.js`). W trakcie walki, gdy przejścia są zamknięte, pomoc w korytarzach nie działa. Gdyby mag chodził za bardzo „jak po szynach”, zmniejszyć 300 na końcu `doPrzejscia`.
- Postacie na ekranie Egzaminu **przesuwa się palcem** (autor, 2026-12-29: „Te animacje przejścia między postaci do wyboru egzaminu są okropne, zrób żeby się swipeowały”), a nie mogą się wczytywać na oczach gracza. Od v216 figurka i opis jadą za palcem i same dojeżdżają, tak samo po strzałce i po stuknięciu głowy; przesuwać można na całym ekranie (`ustaw`, `dojedz`, `sluchajPalca` w `egzamin.js`). Odrzucone: podskok, obrót i stuk podstawką (v211–v215). Obrazki wszystkich postaci pobierają się już w menu, przed potworami (`Egz.grzej`, `fetchPriority`), a postać rysuje się dopiero, gdy ma wszystkie części.
- Do zaczętego Egzaminu wraca się z menu głównego („Wróć do egzaminu”), nie z ekranu Egzaminu (2026-12-28). Domek na ekranie rzutu też prowadzi do menu. Nowy Egzamin pyta „Na pewno?”, bo kasuje zaczęty.
- Gdy widać ekran Egzaminu (`#egz`), gra pod spodem stoi (`petla`). Wcześniej toczyła się tam niewidoczna walka pokazowa ze starego menu i było ją słychać (2026-12-28).
- Usunięte na stałe: przebudzenie pierwszej różdżki i ołtarz, licytacja u sroki, rzut kością o rzadkość rzeczy, kulki, latarnia i stalowe kości, linie łączące miejsca z rzeczami na magu, hrabia przy stołach (jest tylko bossem cmentarza).
- Bez zmian, nie proponować ponownie: pasek życia wrogów, obrys wroga za magiem, brak podpowiedzi o combach (poza księgą, patrz wyżej), koszt śmierci.
- „Pomiń rzuty” jest małe i pyta „Na pewno?”; duży przycisk to zawsze „Rzuć”. Pierwszego malowania nie da się pominąć.

**Ekran i efekty**

- Cień leży dokładnie pośrodku pod podstawką, bez przesunięcia w bok; w skoku zostaje na ziemi, maleje i blednie.
- Ziemia ciemna i spokojna, bez białych plam: światło księżyca w lesie (`blaskKs`) tylko lekko jaśniejsze od ziemi.
- Mało naraz: efekty małe i nie na figurkach, bez krążących kulek, bez rozbijania runy.
- Ogień tylko z osobno malowanych klatek, spokojny, nigdy rozciągany.
- Zapowiedzi ataków: czerwona kreda zamalowywana od środka (`kreda_*`).
- Pokonany potwór złocieje i maleje do monety. Figurka nigdy nie obraca się wokół własnej osi.
- Za pociskami różdżek nie lecą kolorowe kropki run leżących obok (autor, 2026-12-29). Działanie runy widać dopiero na wrogu.
- Ikony efektów to same znaki, bez kwadratu. Run nigdy nie rysować jako krążków z kropką.
- Po przejściu Podróży głównym, złotym przyciskiem menu jest Egzamin, a Podróż schodzi pod niego (autor, 2026-12-28). Zaczęty egzamin: na złotym jest „Wróć do egzaminu” (`menuEgz`).
- Okna mają stałą wysokość, nic się nie przesuwa przy dwóch liniach tekstu.
- Opisy krótkie, pełne zdania mówiące, co się dzieje, najwyżej dwie linie.
- Rogi ekranu to zawsze gałęzie drzew pasujące do krainy. Wyjątek od v202: stół do gry i sala egzaminacyjna, bo na wybranych makietach gałęzi nie było.
- **Na polanach nie stoi nic, co wygląda na rzecz do użycia, a nią nie jest** (autor, 2026-12-29: nowi gracze wchodzili w lampy). Grzybki, latarnie i świece rosną tylko w krzakach za brzegiem polany, bez kolizji: dół zasłonięty, świecąca część wystaje (`drobiazgi` w `gra.js`). Gdzie nie ma dobrego miejsca, tam ich nie ma. „Gdzie nie ma sensu, to wywal”: usunięte z aren o własnym wyglądzie, z całej Lodowej jaskini (kryształy ginęły wśród lodu), a w Świątyni zniknęła misa z ogniem (wyglądała jak ognisko); wybór tych miejsc jest mój.
- **Żaden ekran nie wyskakuje od razu** (autor, 2026-12-29: „zrób jakąś animację przyjemną dla oka”). Stół z kośćmi i sklep otwierają się kręgiem światła z miejsca, w którym stoją, a polana się do nich przybliża; przy wyjściu krąg zamyka się na tym samym stole, a gracz może iść od razu. Kod: `przejscie.js` (`Przej.wejdz`, `Przej.wyjdz`). Półka, przymierzanie i gra kupca przechodzą w siebie łagodnie (`pr`, `zd` w `kupcy.js`).
- **Stół z kośćmi żyje** (autor, 2026-12-29): im bliżej mag, tym wyżej podskakują kości, kubek się trzęsie, świeca i ziemia świecą mocniej; z daleka co jakiś czas podskakuje jedna kość. Użyty stół gaśnie jak dotąd. Obrazki `sk_stol2` (pusty blat) i `sk_zywe` (kubek i trzy kości), kod `naPlanszy` i `cieplo` w `stol.js`, cichy dźwięk `kostki`.
- Śmierć sięga na 270 (`ZAS_NICI` w `gra.js`; autor kazał zwiększyć 2026-12-29, było 205). Liczba to mój wybór: dalej niż dotąd, ale wciąż bliżej niż inne różdżki (330).
- W Egzaminie już przy pierwszym stole leżą trzy żywioły do wyboru (2026-12-29; autor zobaczył trzy puste dołki i nie wiedział, czemu nic tam nie ma). W wyzwaniu dnia pierwszy stół nadal jest bez nich, bo tak mówią opisy wyzwań („Od drugiego biomu…”), ale puste dołki się nie rysują.
- W pauzie Egzaminu (i wyzwania dnia) jest przycisk „Klątwy” (autor, 2026-12-29): lista tego, co utrudnia grę. Mój wybór: obok klątw są na niej też cecha krainy i rodzaj walki, bo na dwóch pierwszych egzaminach klątw jeszcze nie ma (`Egz.klatwy`, `listaKl` w `opcje.js`). W Podróży przycisku nie ma.
- **Kości komisji to prawdziwe, animowane kości** (autor, 2026-12-28), moduł `bryly.js`: bryły odbijają się, przetaczają i lądują na wylosowanej ściance. **Rzuca nimi światło, nie mag z komisji i nie jego kubek** (autor, 2026-12-29: „użyj jakiegoś efektu na środku ekranu”): na środku otwiera się wir, kości w nim krążą, zbiegają się w jeden punkt i wystrzeliwują na swoje miejsca. Komisja tylko patrzy. Sześciany, a klątwa jest dwunastościanem albo czworościanem. Przy przerzucie wybrane kości wpadają do wiru, a reszta przygasa i przesuwa się na nowe miejsca. Napisu „Komisja czeka z kośćmi” ma nie być: bez oceny miejsce pod opisem postaci jest puste.
- **Dziesięć wyglądów aren** (autor, 2026-12-28: „Wszystkie 10” z makiet), moduł `areny.js`. Gdzie który stoi, to mój wybór: las 3 pień drwala, 6 obóz hordy, boss las w burzy; bagno 3, 6 i boss wyspa na bagnie; jaskinia 3, 6 i boss smok pod lodem; cmentarz 3, 6 i boss cmentarz przy pełni; świątynia 3 i 7 arena nad przepaścią, 5 i boss mapa gwiazd. Egzamin: pierwsza arena jak wylosowana kraina (w lesie na zmianę pień i burza, w świątyni gwiazdy i przepaść), druga to obóz przy Hordzie, a poza tym co drugi egzamin stół do gry; boss zawsze w sali egzaminacyjnej. Wyzwanie dnia: druga arena jak kraina, boss w sali. Zmienia się tylko wygląd: kształt areny, przejścia i zasady walki są te same.
- Bez podświetlania obrysem w jednym kolorze: przedmiot się podnosi i pada na niego światło.

**Styl**

- Potworów nie przemalowywać.
- Wzorem twarzy postaci jest Kichot: malowana figurka, w połowie drogi między realizmem a kreskówką. Pierwsza wersja pięciu twarzy była zbyt realistyczna, druga zbyt kreskówkowa.
- Menu i ładowanie: spokojnie, nasycone kolory, granatowa noc, bez wyglądu „AI slop”. Wzór stylu: `g/menu5.webp` (poprzednie obrazy: `menu_do_v207.webp` i `menu_v208.webp`–`menu_v210.webp` w `robocze/menu/`). Skład podał autor (2026-12-29): główny mag z różdżką w zębach, Król żab na jednym miejscu, mag z komisji Egzaminu, lis sklepikarz i potwór z przodu po lewej (grzyb to mój wybór). Wszyscy tacy sami jak modele w grze. Na stole stoją te same modele jako figurki z szarego, niepomalowanego plastiku, główny mag też. Układa je skrypt `robocze/grafiki/ustaw_menu.py` z obrazu z pustym stołem (`robocze/menu/menu5_pusty_stol.webp`) i arkusza figurek (`robocze/menu/figurki_plastik.webp`). Szopa na obrazie nie ma, siedzi tylko na logo. Odrzucone: „menu13”, wysypani z kubka, komisja, rzut w gracza, szop z kością (v208), Królowa galaret z grzybem i golemem (v209), figurki matowe i kolorowe, Król żab na całą lewą stronę (v210). Nazwa pliku jest w trzech miejscach `index.html` i na liście w `laduj()` w `gra.js`; światła `.blask` i `.pylek` w `styl.css` pasują tylko do jednego obrazu. Odrzucone: wersje malowane jako zdjęcie stołu, zielony filc, szlak z kafelków do wieży.
- Liczyć palce: mag ma cztery palce i kciuk, **łapa szopa cztery palce**. Mag ma zawsze trzy różdżki, pierwszą w zębach.
- Rzeczy na magu muszą być widocznie przymocowane. Na podstawce leżą tylko rzeczy z pasa.
- Logo: złote litery, szop ciągnie środkowe Z na linie.
- Czcionka Texturina z `f/` (nie z Google Fonts, bo na iPhonie się nie wczytywała).

**Muzyka**: u kupca zawsze „Sakiewka” (utwór 1), na planszach zostaje tak, jak jest.

## 5. Mapa kodu

Zwykły JavaScript i canvas 2D, bez budowania i bez bibliotek; pliki dzielą globalne zmienne. Kolejność ładowania jest w `index.html`.

| Plik | Co w nim jest |
|---|---|
| `gra.js` | silnik: pętla, mapa, walka, rysowanie, wczytywanie obrazków, liczby `W` i `M` |
| `podroz.js` | przebieg Podróży, zapis, żywioły, skróty testowe |
| `krainy.js` | krainy, fale, lekcje przy stołach, trudność `TRUD` i `TEMPO`, zakończenie |
| `czary.js` | czary, ataki potworów i bossów, druga faza `FAZA2`, wir `rysWir` |
| `reakcje.js` | 20 comb, ich opisy i wyrównanie siły `WYR` |
| `przejscie.js` | krąg światła przy wejściu do stołu i sklepu oraz przy wyjściu |
| `stol.js` | stół z kośćmi i młot szopa (`szopM`, `stoiM`, `SZ_M`) |
| `egzamin.js` | cały tryb Egzamin i wyzwania dnia |
| `magowie.js` | czterej nowi magowie: `Moce` (umiejętności i ich rysowanie), `USTA` (gdzie mają usta), `KAPEL` (o ile przesunąć rzeczy na kapeluszu) |
| `komisja.js` | Egzamin przed komisją: kości, areny na czas, oceny, poprawka |
| `bryly.js` | kości komisji jako bryły 3D na jednym płótnie nad ekranem `rzut`: wir na środku ekranu (`rysWir`, fazy `krazy` i `zwija` w `krok`), tor lotu liczony od końca (`plan`), ruch (`ruch`), rysowanie ścianek (`rys`). Miejsca i dotyk to niewidoczne przyciski `.kosc` z `egzamin.js` |
| `areny.js` | dziesięć wyglądów aren: tabela `WYG` (wielka rzecz nad górnym brzegiem, drobne rzeczy między drzewami, własna podłoga i otoczenie), `NAK` (rysunki na ziemi), `SWIATLA`, deszcz i błyskawica. Miejsce dostaje wygląd polem `wyg` w `krainy.js`, `komisja.js` albo `egzamin.js` |
| `kupcy.js` | kupcy i minigry |
| `rzeczy.js`, `sklep.js` | lista rzeczy i efektów; zakładanie i rysowanie na magu |
| `opcje.js` | opcje, sterowanie, ekran pauzy |
| `jezyk.js` | słownik polski → angielski |
| `tablica.js` | dawna tabliczka run, w większości martwy kod |
| `muzyka.js`, `muz_lista.js`, `muzyka.html` | muzyka i strona do jej słuchania |
| `logo.js`, `kafle.js`, `wejscie.js` | logo, kafle, przycisk „Figurki (test)” nad starą grą |

Zapisy w przeglądarce: `fig_podroz` (Podróż), `fig_ksiega` (księga comb), `fig_egz2` (Egzamin), `fig_egzd` (wyzwanie dnia), `fig_rank2` i `fig_rankd` (rankingi), dawne i nieużywane: `fig_egz` (kasowany), `fig_rank`, `fig_egz_z`, `fig_test` (osobny zapis Podróży z menu testów).

**Pułapki**

- Safari: nie używać `ctx.filter`, nie zagnieżdżać `filter` w CSS.
- Położenia elementu nie trzymać w `@keyframes`: przy systemowym „Ogranicz ruch” animacja znika i element się przesuwa. Animacje będące odpowiedzią na dotyk zostają włączone także wtedy.
- Każdy nowy napis wymaga angielskiego: w `jezyk.js`, a w Egzaminie w parze `['polski', 'English']`.
- Numer `v=217` przy plikach to wersja pamięci podręcznej, przy publikacji zmienia się wszędzie naraz.
- Nowym grafikom dawać nowe nazwy, a stare usuwać dopiero wersję później: ktoś może mieć otwartą starszą grę.
- Cienie figurek biorą środek i dół podstawki z tabeli `SPOD` w `gra.js`. Po przemalowaniu figurki zmierzyć ją od nowa: `robocze/grafiki/spod.py`.
- Podłoga jest malowana raz na osobnym płótnie (`malujPodloge`, `podlogaGotowa`); po zmianie wyglądu ziemi trzeba ją odświeżyć.
- Obrazki wczytują się w dwóch etapach: najpierw menu (`laduj`), potem reszta (`dociagnij`).
- Główny katalog gałęzi to zbudowana stara gra (Godot) wrzucana automatem z innego repo. Nowy build może nadpisać całą gałąź razem z `figurki/`. Wtedy przywrócić `figurki/` z historii gita.

## 6. Publikacja

Gotowy skrypt: `bash figurki/robocze/pub.sh 217 218 "krótki opis"` (Git Bash, z głównego katalogu repo). Robi to samo co poniższy wzór:

```bash
#!/bin/bash
# pub.sh STARA NOWA "opis"
cd figurki || exit 1
sed -i 's/\r$//' *.js index.html muzyka.html styl.css
sed -i "s/v=$1/v=$2/g" *.js index.html muzyka.html styl.css
cd .. && git add figurki
git commit -q -m "Figurki: $3" && git push -q origin gh-pages
for i in $(seq 1 60); do
  sleep 6
  curl -s "https://sobalaklukasz.github.io/2wieza/figurki/?x=$RANDOM" | grep -q "v=$2" && { echo "na żywo v$2"; break; }
done
```

- Przed zmianami zrobić `git pull`, bo praca będzie szła z dwóch komputerów.
- Podgląd lokalny: `python -m http.server 8151 --bind 127.0.0.1` w głównym katalogu, potem `http://127.0.0.1:8151/figurki/index.html?test`.
- Na bardzo długich liniach w plikach JS najbezpieczniej podmieniać tekst małym skryptem, który sprawdza, że szukany fragment występuje dokładnie raz (`robocze/lat.py`).

**Szybkie dojście do młota w konsoli przeglądarki** (z `?test`):

```js
$('start').hidden = true;
const s = Egz.nowy({ p: 'kichot', l: 0, w: null, z: 'q7' });
await podroz(s); pauza = true;
for (let i = 0; i < 300; i++) krok(1 / 60);
Stolik.otworz();
// powtarzać, aż Stolik.v.faza === 'mlot':
Stolik.dalej(); for (let i = 0; i < 120; i++) Stolik._.ruch(1 / 60);
```

`krok()` i `Stolik._.ruch()` przesuwają czas ręcznie, gdy karta jest w tle i animacja stoi.

## 7. Grafiki

Obrazy maluje Codex (wbudowane generowanie obrazów), potem skrypt w Pythonie (Pillow, numpy, cv2) wycina tło i zapisuje WebP w `g/`.

- Zawsze dołączać obraz wzorcowy z gry i kazać zmienić tylko jedną rzecz, a resztę zostawić bez zmian.
- Tło jednolite: zielone `#00FF00`, a dla zielonych przedmiotów magenta.
- Figurki malowane w kwadracie 1254×1254, ta sama poza i wielkość.
- Każdy obraz obejrzeć w powiększeniu: palce, liczba różdżek, nic podwójnego.

Dla twarzy zadziałało: trzy obrazy (postać, twarz Kichota jako wzór, za realistyczna wersja) i polecenie malowania „dokładnie w połowie drogi”: miękkie światło, widoczny pędzel, mały modelowany nos, oczy wąskie i na wpół zamknięte, cienkie nierówne kontury.

| Pliki w `g/` | Co to |
|---|---|
| `mb_*`, `mz_*` | trzynaście postaci Egzaminu bez Kichota: ciało i zęby na wierzchu; `mb_zaroslaw_b` to żarząca się broda, `mb_zaroslaw_s0` cała siwa broda, `s1`–`s3` jej coraz niższy siwy dół; `mz_zaroslaw` to sama maska wąsów, które leżą na patyku i biorą kolor z brody (`Moce.wargi`). Czterej ostatni magowie od v213: `robocze/grafiki/twarze7.py` (ciała, zęby, broda, włosy; źródła w `robocze/grafiki/twarze/`), `podglad7.py` (wszystkie stany na jednym arkuszu), `glowy7.py` (główki) |
| `dr_1`–`dr_3`, `dr_topor`, `ek_kula` | drzewo Rąbisława (stoi, krzyczy, leży), jego topór, kula disco Neonidasa |
| `ma_*`, `mn_*`, `kn_*` | mag Podróży, czyli Kichot: ciało i zęby, różdżki, nakrycia głowy |
| `ek_glowy` | głowy czternastu postaci |
| `ek_12/8/6/4` | puste kości klątwy (nieużywane od v200) |
| `eg_*` | Egzamin przed komisją: komisja, kości krain, walk i puste (kość, złoto, fiolet, obsydian), oceny czerwonym atramentem (1–6 i plus), świadectwo, teatrzyk z reklamą, klaps, przerzut, klepsydra; skrypty `robocze/grafiki/egzamin200_*.py` |
| `ek_k12/k8/k6/k4` | kości z ikonkami, komórki 150×150 w kolejności z `KLATWY` |
| `szop_mlot` | trzy pozy szopa: czeka, zamach, uderzenie |
| `zy_*` | żywioły leżące na planszy |
| `t_*`, `no_*` | rzeczy: ikona i wersja na postaci |
| `ar_*` | wyglądy aren: `_0` wielka rzecz (900 px), `_1`–`_6` drobne rzeczy, `ar_woda/niebo/blat/parkiet` otoczenie, `ar_bloto/deska/parkiet` podłoga, `ar_szkielet/mapa` rysunki na ziemi, `ar_klif` skała pod kaflami; wczytują się tylko te z bieżącej mapy. Skrypty `robocze/grafiki/areny_*.py`, oryginały w `robocze/grafiki/areny/` (poza gitem) |
| `ps_*` | kupcy i ich minigry |
| `lad0`–`lad4`, `menu`, `final` | ekrany ładowania krain, menu, zakończenie |

## 8. Pliki robocze

W `robocze/` (opis w `robocze/README.md`) są: tła trzech wersji menu, 268 namalowanych obrazów na zapas (`robocze/obrazy/`, z podglądami; większość nieużyta w grze), skrypty do malowania i wycinania grafik, boty do mierzenia balansu oraz nuty i instrumenty, z których powstała muzyka. Gra z tego folderu nie korzysta.

Nie ma w repo, zostało tylko na pierwszym komputerze w folderze tymczasowym: pozostałe obrazy z malowania (około 190, głównie powtórki i poprawki), polecenia do nich oraz jednorazowe skrypty poprawek, które są już wprowadzone w kodzie. Przeróbka starej grafiki bez oryginału oznacza pracę na gotowym pliku z `g/` albo malowanie od nowa.

Raporty i makiety w formie stron są na koncie autora w claude.ai, w artefaktach.
