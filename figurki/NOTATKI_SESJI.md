# WIZZZRD / Figurki: notatki do dalszej pracy

Stan na 2027-01-01, na stronie jest **v278**. Dokument jest dla kolejnej sesji na innym komputerze: zbiera decyzje autora, stan gry i sposób pracy, których nie widać w samym kodzie.

- Gra: https://sobalaklukasz.github.io/2wieza/figurki/ (z testami: dopisz `?test`)
- Repo: `sobalaklukasz/2wieza`, gałąź **`gh-pages`**, cała gra w folderze `figurki/`
- Starsze zasady i styl: `ZASADY_PODROZY.md`, `STYL_FIGURKI.md`, `PODROZ.md` na gałęzi `claude/intelligent-tesla-ns7tvq`. Tam, gdzie się różnią od tego pliku, ważniejszy jest ten plik.

## 1. Co czeka

**Na decyzję autora**

1. **Ranking wspólny dla wszystkich.** Dziś ranking jest tylko w telefonie. Wspólny wymaga konta w zewnętrznej usłudze, więc najpierw zgoda autora.

2. **Neonidas: wersja disco czy czarny T-shirt.** W grze jest disco. Druga wersja: skrypt `robocze/grafiki/nowi4.py` robi ją jako `neonidasb` (usta `[1, -24]` w `USTA`), ale jeszcze z dawnym, węższym kształtem twarzy; w wersji disco kształt jest już nowy, a oczy są szarozielone i węższe, z wersji `k_740`, którą autor wskazał (2026-12-28).

3. **Egzamin przed komisją (v200)**: autor jeszcze w niego nie grał. Moje wybory do potwierdzenia: skala ocen, monety jako drugie kryterium rankingu, jedna poprawka na bieg, sklep bez limitu gier, wyzwanie dnia na starych zasadach.
4. **Dziesięć run: zostawić wszystkie** (dwa niezależne sprawdzenia, 2026-12-28). Bez światła i kamienia odpadłoby 8 z 20 comb i różdżki startowe 8 z 14 magów. Zamiast cięcia: w Egzaminie zaczynać z 6 runami i dokładać z czasem po jednej (najwyżej 8). Słabe jako kość: światło, kamień, woda, a wiatr nic nie daje na bossów.
5. Drobne, bez zmian: opłata za minigrę przepada po odświeżeniu na oknie z zasadami; zasięg nie powiększa pola comb; w Złotym wrogu suma monet z areny jest ta sama, więcej wypada tylko z niego.

**Decyzje autora z 2026-12-31 (plan przed wydaniem)**

- **siedem nowych krain wchodzi do Egzaminu od razu** (v258), balans później. Potem **pięć starych krain dostaje podobne mechaniki, ale tylko w Egzaminie**: pliki `me_<id>.js`, silnik w `nowekr.js` („mechaniki pięciu starych krain”); Przygoda, wyzwanie dnia i gra we dwóch ich nie mają;
- **mechaniki starych krain są w grze od v259** (las: purchawki, bagno: rosiczki, jaskinia: śnieżna kula, cmentarz: latarnie, świątynia: gwiazdozbiór), opis w `robocze/NOWE_KRAINY.md`; pomysły są moje, autor jeszcze w nie nie grał, balans później;
- trudność Przygody jest teraz w porządku, autor jeszcze ją sprawdzi;
- wyzwanie dnia: tylko jedna negatywna rzecz, innego typu niż klątwy, bez klątw („co do wyzwania to tak”). **Zrobione w v260**: 28 wyzwań, jedenaście zasad w `dzienne.js` (coraz ciaśniejsza arena, duch nie do pokonania, ciemno, ślisko, pancerze, nieumarli, wiatr, na odwrót, gorąca podłoga, wybuchy, głazy), po dwa na maga; zasady są moje, trudność niezmierzona;
- próby z ludźmi i na dwóch telefonach są zrobione;
- sprzątanie (napis „Tu będzie reklama”, ukrycie Testów) dopiero w ostatniej chwili przed wydaniem;
- zapisy z gry mogą leżeć w bazie bardzo długo, bo zajmują mało. Nie ma w nich nic o graczach, służą tylko do szukania błędów i statystyk;
- strona studia i adres są gotowe: hoshibit.com, kontakt contact@hoshibit.com (osobne repo, obok). Gra ma tam opis i obrazek.

**Reklamy i lista przed premierą: analiza z 2026-12-31 (autor: „gdzie można potem dodać reklamy, żeby zarabiać, ale nie wybijać z gry”). To propozycje, nic nie jest zbudowane ani wybrane**

- Reklama tylko z woli gracza, z nagrodą, zawsze obok zwykły guzik bez reklamy: (1) Poprawka w Egzaminie, raz na bieg, miejsce już jest; (2) po bossie krainy podwojenie monet z tej krainy; (3) zagranie zamkniętym magiem na próbę, jeden bieg Egzaminu; (4) wstanie u bossa Przygody z połową życia, raz na krainę, dopiero po drugiej porażce.
- Przy rozpoczęciu Egzaminu (autor zapytał 2026-12-31): nie sama z siebie, bo to początek poziomu (Google Play podaje to jako przykład niespodziewanej), tylko z wyboru: dodatkowa kość na start za reklamę, obok zwykłego „Zagraj”.
- Sama z siebie (na później, najwcześniej po sprawdzeniu, czy gracze wracają): tylko po zakończonym biegu Egzaminu od trzeciego biegu, najwyżej raz na 10 minut, nigdy obok reklamy z nagrodą.
- Nigdy: w walce, przy kościach i stole, u kupca (los za reklamę), przed bossem, przy każdej śmierci, na starcie, w lesie, w grze we dwoje, paski na ekranie.
- Zasady z zewnątrz (czytane 2026-12-31): CrazyGames najwyżej 1500 plików (gra ma ok. 1740 bez `robocze`) i do 20 MB na start dla strony głównej na telefonie, bez reklam z innych źródeł, nie wolno proponować reklamy przy każdej śmierci ani nagradzać, gdy reklama się nie wczytała; Poki woli wyłączność w przeglądarce, zwykle 5 lat, i bez żadnych zapytań na zewnątrz; Google Play: reklama na cały ekran tylko w naturalnej przerwie, nie na początku poziomu, a gdy wśród graczy są dzieci, tylko sieci z listy Families, bez profilowania. GitHub Pages: 100 GB na miesiąc, czyli ok. 8 tysięcy pierwszych wejść po 12,8 MB.
- Przed premierą zostało technicznie: decyzja reklama albo Poprawka za darmo, „Testy”, `noindex`, `og:url` i `og:image` na nowy adres, gra we dwoje i statystyki działają tylko na `*.github.io`, nowe reguły bazy i 6 cyfr w kodzie pokoju (rozdział 1h), `roundRect` bez zastępstwa w `nk_glebina.js`, próba na iPhonie.

**Na ocenę autora po zagraniu**

- Egzamin we dwóch (v227) na dwóch telefonach: czy się łączą, czy ruch wrogów u drugiego jest płynny;
- toczące się kości komisji (v203): wygląd, tempo (cały rzut trwa 2,5–3 s) i dźwięk, nie były oglądane na iPhonie;
- dziesięć nowych wyglądów aren (v202), nie były oglądane na iPhonie;
- czterej nowi magowie (Żarosław, Sztormir, Neonidas, Rąbisław): umiejętności, spadające drzewo, disco;
- twarze Drzemisławy, Blefomira, Pechosława, Zmarzliny i Dukaty, trzecia wersja;
- kamienne kości klątwy z ikonkami, wir wiatru tylko na podłodze;
- **siedem nowych krain** (od v251 trafiają się też w Egzaminie, patrz „Egzamin przed komisją”; najpierw były tylko w osobnym trybie testowym) (autor, 2026-12-30: „Stwórz 7 dodatkowych krain wraz z potworami. Dodaj je tylko w osobnym trybie testowym. Niech każda ma jakąś unikalną mechanikę”). W budowie. Krainy i mechaniki to mój wybór: Stara kopalnia (wózek na torach), Gorące piaski (wiatr), Ogniste pola (pola toną w lawie), Kraina słodyczy (trampoliny), Dno morza (powietrze w bąblach), Zaczarowana biblioteka (dwie księgi-przejścia), Nocny cyrk (karuzela). Autor zgodził się namalować obrazki do wszystkich (najwyżej 40 z jego limitu, 2026-12-30: „Wszystkie”). Do Przygody i Egzaminu nic z nich nie wchodzi.

**Odłożone**

- ranking i zapis gry we dwóch (celowo ich nie ma);
- dawne przyciski ataku i ratunku nie wracają: zastąpił je czar ze środka stołu (rozdział 1b);
- dalsze balansowanie różdżek (autor: „później”).
- **jak grał autor** (zapisy z 2026-12-29/30, cztery krainy na v231–v236; tylko czas z grą na ekranie, `robocze/logi.py`):

  | kraina | razem | walka | stół | kupiec | chodzenie, monety, wybór kości |
  |---|---|---|---|---|---|
  | las (v231) | 6:32 | 37% | 12% | 15% | 36% |
  | bagno (v232) | 7:39 | 15% | 25% | 27% | 33% |
  | jaskinia (v234, po wydłużeniu walk) | 7:35 | 36% | 16% | 16% | 33% |
  | cmentarz (v236) | 7:49 | 58% | 12% | 5% | 25% |

  Ani razu nie zginął; tylko Hrabia zabrał mu naprawdę dużo (z 10 do 3). Czaru ze środka nie użył w jaskini ani razu przed bossem, choć guzik był i działa (sprawdzone): podpowiedź szopa pokazała się już w lesie, zanim czar przeniesiono, a pokazuje się raz. Dla porównania, ile gry to walka: Brotato ok. 60–85% (jedyny policzony z zegara fal), Archero ok. 60–85%, Survivor.io i podobne ok. 75–90%, Hades ok. połowy, Backpack Battles ok. 15–30% (wszystkie poza Brotato i Hadesem to szacunki; nikt tego nie publikuje).
- **cel trudności całej Przygody**: Hrabia (miejsce 309) z v238 (autor, 2026-12-30: „boss na cmentarzu to poziom trudności, jaki chcemy osiągnąć w całej przygodzie”). Balans zaczął się tego samego dnia na jego słowo; wynik i sposób pracy: rozdział 1f.
- **teren lasu i bagna**: autor wybrał las L1b i bagno B3b (2026-12-30), oba w grze od v240. **Lodowa jaskinia: autor wybrał S1, ale z większą liczbą drzew i skał** („S1, ale daj więcej drzew i skał”, 2026-12-30), w v240 jeszcze jej nie ma, budowa idzie zaraz po niej; makiety `robocze/makiety/teren_zima3.jpg` i `teren_zima3_walka.jpg` (śnieg S1–S6: skały i drzewa luzem, w śnieżnych zaspach, na zamarzniętym jeziorze, nad lodową przepaścią, zamarznięty las, wielkie lodowe skały). Kod makiet nie wchodzi do gry: brzeg trzeba liczyć raz na arenę, a nie przy każdym kaflu, i nic nie może stać przy zamarzniętym smoku.
  - Las: co kawałek jedno stare drzewo z miedzianymi albo bordowymi liśćmi. Burza i obóz mają mało liści, więc na części map nie widać tam żadnej barwy. Polany zachowują swoje duże ozdoby (pień z twarzą, krąg grzybów), których na makiecie nie było.
  - Bagno: z brzegu zniknęły świecące grzybki, a kałuża pojawia się dopiero na leżącym kaflu.
- **pień na leśnej arenie** (autor, 2026-12-30: „zgasić okna, przyciemnić drzwi i zabrać miskę. Zrób tak”): zrobione w v240 (`robocze/grafiki/pien_gasnie.py`); „miska” to był okrągły kamień pod drzwiami.
- **zapisy z gry w wydaniu** (autor, 2026-12-30: „Zapiszmy to w polityce prywatności”): `prywatnosc.html` po polsku i angielsku, wejście z Opcji w menu. Przed wydaniem autor podaje adres do kontaktu i mówi, jak długo trzymać zapisy; do tego czasu strona mówi, że zapisy nie kasują się same.
- **cmentarz i świątynia, pomysły do wyboru** (autor, 2026-12-30: „od jaskini gra nie uczy już niczego nowego”, „przenieś coś tam”). **Autor wybrał C1 i T1** („C1 t1”, 2026-12-30), oba zbudowane w v241, szczegóły w rozdziale 1d; reszta to pomysły, nic z nich nie jest zbudowane:
  - C1 (wybrane): po jednej nowości na krainę. Trzecia różdżka przenosi się z bagna do jaskini, a czar ze środka stołu z jaskini na cmentarz. Trzeba potem zmierzyć trudność bagna, jaskini i cmentarza;
  - C2: znicze na arenie. Zapalają się, gdy mag przejdzie obok, i w ich świetle widać widma;
  - C3: dusze. Zabite potwory zostawiają duszę, a dziesięć zebranych to duch, który chwilę walczy po stronie maga;
  - T1 (wybrane): wskazówki zegara Kolosa chodzą już po wcześniejszych arenach świątyni i biją też potwory, więc gracz uczy się ataku bossa przed bossem;
  - T2: spadające gwiazdy z czerwonym kołem. Trafiają każdego, więc można pod nie zwabić potwory;
  - T3: dwie gwiezdne bramy. Wchodzisz jedną, wychodzisz drugą, pociski też.
- **twarz Sztormira** (autor, 2026-12-30: „ma dziwnie rysunkową twarz”): z sześciu makiet (`robocze/makiety/sztormir_twarze.jpg`) wybrał **S6** (surowy, spiczasta broda, malowany tak jak szaty). Twarze postaci mają być malowane tą samą techniką co figurka, bez płaskich plam i równego czarnego obrysu. Neonidas i Rąbisław dostają to samo (autor, 2026-12-30: „Zrób tak samo z Neonidasem i Rąbisławem”): makiety `neonidas_twarze.jpg` (N1–N6) i `rabislaw_twarze.jpg` (R1–R6), autor wybrał **N3** i **R2** (2026-12-30), są w grze od v240: `k_941.webp` i `k_951.webp` w `robocze/grafiki/twarze/`, tak jak `k_922.webp` Sztormira, a z nich `twarze7.py` i `glowy7.py`.

Nic z ostatnich wersji nie było sprawdzone na iPhonie.

**Uwaga do pomiarów sprzed v198**: spowalnianie wrogów (pierścień Zmarzliny, Nagrobki, Wrzątek, Zatruty sopel, Łyżwy) prawie nie działało (`wolny` zaczynało od NaN), szybsze czary nie przyspieszały 9 comb, a sześć wyzwań dnia nie miało efektu bez kupionej rzeczy. Stare liczby pokazują je za słabo, a Lunettę za mocno (nie miała wady). Bot `robocze/boty/egz.js` liczy też darmowy pierwszy rzut i za wcześnie widzi żywioły pod stołem.

## 1a. Nowy stół, półka i kości z aren (v218, decyzje autora z 2026-12-29)

Słowa autora: „kostki się otwierają i siedzą w nich te żywioły, ten żywioł wpada na półkę. Na półce można te same ze sobą połączyć drag dropem i jest animacja i pojawia się lepsza. To umożliwi używanie wszędzie takich samych różdżek i to jest ok. Dodatkowo z bossów wypada złota kostka, z której wypada ulepszony żywioł”. Potem: „Niech będzie 7 żywiołów od początku, a każdy bohater po prostu nie ma 3 run w ogóle. Zrób takie comba, żeby działały też wielokrotnie. Po ostatnim bossie daj możliwość grania endless. Start egzaminu: przed stołem tylko jedna kość. Nie dawaj możliwości rozłączania run”. (Start Egzaminu autor zmienił w v245: jedna różdżka i trzy kości, rozdział 3.)

- Trzy żywioły, których bohater nie ma: tablica `BRAK` w `kosci.js` (mój wybór, dobrany tak, żeby każdemu zostało co najmniej 9 comb i żeby każda startowa różdżka miała swoje).
- Kości (dwie, a od jaskini trzy; w Egzaminie jedna, `zdobycz.js`) są tylko po ostatniej arenie przed stołem (`Kosci.daje`), a w Egzaminie po każdej; autor 2026-12-30: „nie po każdej arenie, to za często”. Kości do wyboru lewitują i obracają się w każdej płaszczyźnie, a pod każdą widać jej sześć ścianek (`ROZPISKA`, v236). Z bossa wypada też złota. Przy stole lecą wszystkie, raz za darmo można przerzucić dowolne, kości się otwierają, a żywioły wskakują na półkę (`stol.js`, `kostka.js`, zasady w `kosci.js`).
- Dwa takie same żywioły tej samej siły łączy się palcem w jeden mocniejszy (siły I, II, III), na półce albo w gnieździe. Nic nie łączy się samo i **niczego się nie rozłącza** (autor odrzucił rozłączanie). Układ w gniazdach zostaje na zawsze, mag nie kicha już przy stole. Nie ma malowania ścianek ani młota.
- Obrazek żywiołu rośnie z siłą (wersja U6 z makiet): `zw_<żywioł>1` zalążek, `zy_<żywioł>` zwykły, `zw_<żywioł>3` wielki. Autor odrzucił fioletową torbę, dlatego jest półka. **Na różdżce żywioł ma zawsze ten sam rozmiar, a z siłą zmienia się tylko jego model** (autor, 2026-12-29, v223): tak jest na magu, na stole, w pauzie i na ekranach końcowych. Obrazki `mn_<p|l|u>_<żywioł><nic|2|3>` i `gl_<żywioł><1|2|3>` składa `robocze/grafiki/rozdzki.py` (uruchomiony jako `rozdzki.py g 1.05 .7`), a samo `gl_<żywioł>` to ogólny znak różdżki, na przykład w księdze.
- **Kubek po rzucie wyjeżdża za lewy brzeg ekranu** (autor, 2026-12-29: „kubek chamsko znika, niech wychodzi animacją z ekranu”, v226): `kubekRuch` w `stol.js`. Wcześniej nowy stan liczył czas poprzedniego, więc całe wysypywanie i odjazd mijały w jednej klatce. Rzeczy z ekranu mają schodzić ruchem, a nie znikać; kubek na arenie (`zdobycz.js`) też zjeżdża do końca, choć stoi nad guzikiem czaru.
- To samo combo może działać w kilku różdżkach naraz. Każda czaruje osobno: dwa takie same dają razem 1,7–2 razy tyle co jedno, trzy 2,6–3 razy (pomiar `robocze/boty/comba_razy.mjs`), więc żadnego z 20 comb nie trzeba było usuwać. `SILA_C` w `reakcje.js` to zmierzona siła comb, księga wybiera po niej różdżkę dla „Ułóż”.
- Połączenie dotyczy też tego, co już leży w gnieździe: mocniejszy żywioł zawsze wraca do gniazda, więc łączenie nie zostawia dziury. Ruch palca krótszy niż 26 punktów to stuknięcie, a nie łączenie.
- Rzuty w Podróży idą z ziarna biegu (`PDR.kosci.z`), tak jak w Egzaminie, więc odświeżenie strony nie daje nowego rzutu.
- **Przygoda ma koniec (autor, 2026-12-30, v241):** po Kolosie nie ma kości, monet ani „Gram dalej”, na ekranie końca zostaje „Do menu” (i „Egzamin otwarty!”). W menu Przygoda ma jeden guzik: „Przygoda” albo „Wróć do przygody”, a Egzamin przy zaczętym ma dwa: „Wróć do egzaminu” i „Egzamin” (autor: gracz może chcieć przerwać i zacząć nowy; gra pyta „Na pewno?”); „Wyzwanie dnia” zostaje. W tekstach dla gracza tryb nazywa się Przygoda, w kodzie i notatkach nadal Podróż.
- **Magowie za zadania (autor, 2026-12-30, v247, `nowi.js`):** „Niech do odblokowania postaci wymagane jest przejście innymi postaciami, albo zrobienie konkretnych combo itp”. Każdy oprócz Kichota ma jedno zadanie, liczone od pierwszej gry, więc magowie przychodzą w dowolnej kolejności:

  | mag | zadanie (tak widzi je gracz) |
  |---|---|
  | Kichot | od początku |
  | Drzemisława | Pokonaj bossa lasu w Przygodzie |
  | Blefomir | Zdaj egzamin Kichotem |
  | Mogiłka | Zrób combo Trujący tuman |
  | Pechosław | Pokonaj bossa, mając 1 życie |
  | Zmarzlina | Pokonaj bossa Lodowej jaskini w Przygodzie |
  | Głazimir | Zdaj egzamin Drzemisławą |
  | Lunetta | Zdaj egzamin Zmarzliną |
  | Bulgot | Zrób 8 różnych comb (widać 3/8) |
  | Dukata | Uzbieraj 300 monet naraz (widać najlepszy wynik) |
  | Żarosław | Zrób combo Pożar lasu |
  | Sztormir | Zrób combo Oko cyklonu |
  | Neonidas | Zdaj egzamin 5 magami (widać 2/5) |
  | Rąbisław | Zrób combo Wściekłe pieńki |

  - Wszystkie comba z zadań ułoży sam Kichot (umie ich dziesięć), więc nikt nie utknie; `robocze/boty/nowi.mjs` sprawdza to z prawdziwych danych gry. Po zmianie żywiołów Kichota (`BRAK`) albo comb trzeba puścić ten test.
  - „Zrobić combo” znaczy: różdżka z tym combem była w rękach maga w walce, którą wygrał. Losowe combo Bulgota i areny z klątwą bez comb się nie liczą. „Mając 1 życie”: boss pada, gdy mag ma jedno życie; przy kilku bossach decyduje ostatni.
  - Drzemisława i Zmarzlina mają w zdaniu „w Przygodzie”, bo te same krainy i bossowie wypadają też w Egzaminie, a tam się nie liczą. Zwykły gracz ich zamkniętych nie zobaczy, bo Egzamin otwiera się dopiero po całej Przygodzie; widać je po „Skasuj postęp Przygody”.
  - Liczą się Przygoda, Egzamin i wyzwanie dnia (z wyzwania comba, ostatnie życie i monety, ale nie zdany egzamin), także we dwóch, każdemu za jego maga. Miejsca z „Testów” i „Nowe krainy” nie liczą się wcale.
  - 300 monet: bot, który nie wydaje, ma tyle pod koniec jaskini (cała Przygoda daje ok. 690), a w Egzaminie pod koniec pierwszego albo w drugim. Kto wydaje wszystko u kupców Przygody, tam ich nie uzbiera (policzone z cen, nie zmierzone). Liczą się też monety z ostatniej chwili, po ostatnim bossie i przy śmierci: od ostatniego ciosu do ekranu końca pilnuje ich `krok` w `gra.js`, bo wyzwanie dnia i poprawka kończą się bez zapisu gry.
  - Okno „Nowy mag!” czeka na spokojną chwilę (`spokojnie` w `nowi.js`): menu, ekrany końca, a w grze droga między miejscami, po stole i po wzięciu nagrody; gra wtedy stoi. Nigdy w walce, nigdy nad innym oknem, nigdy we dwóch.
  - Zapis `fig_magowie2`. Stary `fig_magowie` zostaje nietknięty i jest czytany raz: kto miał maga, ten go ma (`d`), a znane comba z księgi i zdane egzaminy z rankingu liczą się od razu. „Skasuj postęp Przygody” zabiera tylko Drzemisławę i Zmarzlinę.
- **Zastąpione przez zadania z v247 (poprzednia zasada).** Magowie odblokowywani po jednym (autor, 2026-12-30, v241-v246): na start był Kichot, pięciu następnych (w kolejności z `POSTACIE`) daje pięciu bossów Przygody, a ośmiu ostatnich zdane egzaminy: co trzeci zdany egzamin nowy mag, licząc wszystkie razem. Zamknięty to ciemna figurka z kłódką i jedno zdanie, co zrobić. Po odblokowaniu okno „Nowy mag!”. Przełącznik „Testy” otwiera wszystkich. Kto grał w Egzamin wcześniej, ma wszystkich, ale kto miał odsłonięte „Testy”, zaczyna z szóstką. Wyzwanie dnia można zagrać zamkniętym magiem. „Skasuj postęp Przygody” zabiera magów z Przygody. Zapis `fig_magowie`.
- Po zamknięciu okna „Nowy mag!” dotyk jest głuchy przez 400 ms (`glucho` w `nowi.js`), bo drugie stuknięcie zaczynało egzamin pod spodem. (W starym zapisie `fig_magowie` pole `r` pamiętało ostatnie egzaminy; od v245 niepotrzebne.)
- Opis Kichota to tylko „Żadnych sztuczek”; zdanie o kichaniu autor kazał usunąć (2026-12-30).
- **Granie bez końca (od v241 wyłączone, kod `dalej.js` zostaje):** po ostatnim bossie Podróży główny guzik to był „Gram dalej” (`dalej.js`, `PDR.dal`). Krainy idą w kółko od szóstej, każda ma 7 miejsc: stół, trzy areny, kupiec, stół, boss; co trzecia (8, 11, 14…) ma dwóch bossów. Śmierć kończy bieg, zostaje rekord, a skończona Podróż leży dalej w zapisie. **Egzamin** po dziesiątym daje świadectwo z „Gram dalej”: ocena 6+ jest już w rankingu, a bieg trwa (`egz.bk`), i poprawia swój wpis zamiast dodawać drugi.
- Rzeczy na stół: od v221 są trzy, zobacz rozdział 1b.
- **v219, po krytyku:** gdy na ziemi leżą kości, wygrana arena i boss są już w zapisie (`PDR.zd`), więc odświeżenie strony nie każe walczyć drugi raz; stuknięcie w kubek też rzuca; małe kostki przy guziku to zostające przerzuty, a cyfra przy kowadle to łączenia różnych; najsłabszy ogień to mały płomień (wcześniej mylił się z kamieniem); dymek szopa jest nad liśćmi i nie zasłania maga, gdy da się tego uniknąć.
- **Guzika „Najmocniejsze” nie ma i nie ma go być** (autor, 2026-12-29: „Usuń guzik najmocniejsze, nie implementuj go”). Gracz sam układa żywioły, na stole został tylko guzik „Comba”.
- **Od krytyka, do decyzji autora:** środek polany w Mrocznym lesie jest jaśniejszy niż ziemia w innych krainach.
- **Przed każdą publikacją puścić `robocze/boty/nowa_gra.mjs`** (nowy gracz od dotknięcia „Podróż”, z prawdziwym rysowaniem). Od v222 do v229 nowa Podróż stawała na kichnięciu, bo otwierana kość nie dostawała koloru żywiołu, a pozostałe boty zaczynają po wstępie. Od v230 błąd w jednej klatce nie zatrzymuje już obrazu (`rysuje` w `gra.js`).
- **Same statystyki** (autor, 2026-12-31: „chcę same statystyki, żeby użyć je do balansowania”): od v262 zapisy bez kodu gracza i bez czegokolwiek o telefonie, wspólna teczka na dzień, czytanie `robocze/staty.py`. Nie dodawać z powrotem niczego, co odróżnia graczy. Nie da się więc obejrzeć gry jednej osoby, także autora.
- **Zlecenie autora na noc 2026-12-31**: „zbalansuj całą grę po dodaniu krain. Niech bardzo dobry gracz będzie w stanie co najmniej 10 egzaminów zrobić”; „sprawdź sensowność polskiego tłumaczenia każdego słowa”; „odpal krytyka holistycznie, niech sprawdzi każdy aspekt, bugi popraw”; strona gry na hoshibit.com „żeby wyglądała jak gotowa”.
- **Co z tej nocy weszło (v263)**: dwóch krytyków (cała gra i Egzamin), słowa sprawdzone jedno po drugim (1316 tekstów), balans Egzaminu (sekcja 1g). Najważniejsze poprawki:
  - ta sama kraina dwa razy z rzędu: `Bryly.zwin()` kasowało też obrazki z planszy (`nk_/…`) i w piaskach znikały figurki;
  - gra we dwóch: gdy drugi gracz stał na pauzie, jego wir rósł bez końca (`Duo.plynie` zatrzymuje teraz krąg na końcu jego życia);
  - „2 razy więcej wrogów” dawało tylu samo wrogów, tylko słabszych; przerzut komisji mógł dać to samo; kraina powtarzała się w co drugim biegu;
  - **koło opcji jest też przy stole i u kupców** (prawy dolny róg), a wyjście do menu zamyka stół (`Stolik.schowaj`); Esc przy stole już niczego nie zatwierdza; „Kończę” bez wygranej w minigrze pyta drugi raz;
  - dymek szopa z imieniem bossa schodzi pod szopa i nie zasłania maga; znaki dużego wroga, które wypadają na magu, bledną;
  - galaretki w Krainie słodyczy są malinowe jak na kości; zamknięty mag z zadaniem „zrób combo” pokazuje przepis (trzy żywioły); kości komisji przy czterech wierszach są mniejsze.
- **Słowa w grze, których się trzymamy** (2026-12-31): „monety” (nie złoto), „kraina” (nie biom), „guzik” (nie przycisk), „pociski” (nie kule; kula jest tylko śnieżna), „czar” (nie strzał różdżki); szop w dymkach mówi „potwór”, a opisy „wróg”; po śmierci „Monety i rzeczy zostają”, bo kości zdobyte po ostatnim stole przepadają.
- (do v261) **Zapisy gier w Firebase** (autor, 2026-12-29: „żebyś mógł widzieć, jak gracz gra”; w grze od v231, opis w `robocze/LOGI.md`, czytanie `robocze/logi.py KOD`): autor podał bazę `wizzzrd-307f0`, z której korzysta też Wieża Maga (ranking, zapisy w chmurze). Dlatego `robocze/firebase/reguly.json` to reguły Wieży bez zmian i osobny folder `fig` dla Figurek. Wklejać tylko cały plik, inaczej Wieża traci ranking i chmurę.
- **Boty, które grają całą grę bez okna** (`robocze/boty/`): `cala_podroz.mjs`, `caly_egzamin.mjs`, `bez_konca.mjs`. Po większej zmianie puścić wszystkie trzy.

## 1b. Cztery statystyki, 27 rzeczy i czar na środku stołu (v221, 2026-12-29)

Zasady autora: „Nie łącz przedmiotów u kupca, niech się zastępują”, „każdy przedmiot ma osobno statystykę, jak obrażenia, szybkość chodzenia, szybkość ataku i życie, żeby można było zrobić build tylko pod jedno”, „przerzuty: znaczona kostka powoduje, że nie wylosuje się żywioł, który rolujemy, chyba że to jedyny, kowadło przy łączeniu run daje 1 losową runę z innego typu”, „pokażemy statystyki jak w makiecie S4, ale nie pokazuj paska siły różdżki”, „zaimplementuj wszystko w podróży i egzaminie”.

- **Statystyki są cztery**: życie, obrażenia, szybkość ataku, szybkość chodzenia (`STATY` w `rzeczy.js`). Jedna rzecz to jeden klejnot, a klejnotów jest sześć, bo tyle jest miejsc na magu i szopie. Klejnot daje 2 życia, 20% obrażeń, 10% szybkości ataku albo 10% szybkości chodzenia (to moje liczby na początek, autor ich nie podał).
- **24 rzeczy do noszenia**: w każdym z sześciu miejsc po jednej z każdej statystyki, więc da się ubrać maga pod jedną. Każda ma do tego jedną moc, którą widać w walce. Bez rzadkości i poziomów. Dawne 41 rzeczy wypadło z kodu, ich obrazki `t_*` i `no_*` zostały w `g/` (sześć z nich ma jeszcze szybka walka, `SZYBKA`).
- **3 rzeczy na stół**, bez statystyki: Szkatułka (5 kości do wyboru po arenie), Złote kowadło (`dorzut`: po połączeniu losowy inny żywioł, od v275 od razu drugiej siły, autor: „nie tych najsłabszych”), Znaczona kostka (`inny`).
- **Kupiec**: na półce po jednej rzeczy z każdej statystyki i jedna na stół (w lesie jeszcze bez niej), każda za 10 żetonów. Nowa zastępuje starą, a za starą kupiec oddaje 5. Pergamin pokazuje klejnotami, co urośnie (zielone) i co spadnie (czerwone).
- **Skrzynia** daje rzecz na wolne miejsce, a gdy wszystkie są zajęte, wysypuje 30 monet.
- **Pauza**: pas z czterema statystykami pod magiem (makieta S4 bez pasków siły różdżek). Stuknięcie w rzecz albo statystykę pokazuje dymek, drugie stuknięcie go chowa. Gdy klątwa albo wada bohatera zejdzie poniżej zera, klejnoty są czerwone. Na gnieździe rzeczy jest mały znak jej statystyki.
- Stare zapisy: `na4` w `sklep.js` (wersja 5) zostawia rzeczy, które są w nowej liście, a za resztę daje po 5 żetonów.

**Czar na środku stołu** (`srodek.js`; od v252 **jeden żywioł, bez run**):

- Autor, 2026-12-30: „Zróbmy, żeby ta moc aktywna to było po prostu jeden żywioł, który się tam wkłada, i niech nie będzie to połączone z runami, to zbyt skomplikowane”. Środek to zwykłe miejsce jak różdżka (`s0`, `PDR.s = [żywioł]`, `PDR.mie.s0` = siła): wkłada się tam żywioł z półki, łączy z takim samym, zamienia i zdejmuje. **Runy działają tylko na różdżki.** Rynny do środka, prowadzący żywioł, dolewki i wybór przy remisie wypadły (tak było w v221-v251) i nie wracają.
- Siła I rzuca czar raz, II dwa razy, III trzy razy (`POZIOM`: każdy z nich bije przy tym o 10 i 20% mocniej; liczby są moje). Puste miejsce: w walce nie ma guzika. Stuknięcie w środek pokazuje opis.
- Zapis sprzed v252 dostaje na środek żywioł, który tam prowadził (`Srodek.stary`), więc nikt nie traci czaru. Księga comb zabiera żywioł ze środka dopiero wtedy, gdy nie ma innego takiego.
- **Miejsca na runy są wyraźnie mniejsze od różdżek** (autor, 2026-12-30: „sloty na różdżki i na runy są zbyt podobne do siebie, te na runy powinny być mniejsze”): 66 zamiast 100 punktów przy różdżkach po 104 i środku po 92 (`SM` w `stol.js`), tak samo na obrazku po krainie (`ukladHtml`). Palec trafia w nie z tej samej odległości co dawniej.
- W walce jeden guzik w lewym dolnym rogu z tym samym obrazkiem. Ładuje się sam 12 s, tylko w walce, i zostaje naładowany na następną arenę (`PDR.lad`). Szybkość ataku skraca ładowanie, obrażenia wzmacniają czar. Na komputerze spacja.
- Każdy z kilku czarów wybiera innego wroga albo inne miejsce; gdy wróg jest jeden, lecą jeden po drugim. Siła żywiołów wyrównana pomiarem (`MOC`, próba `robocze/boty/czary_srodka.mjs`). Klątwa na bossie bije mało celowo, bo podwaja wszystkie inne obrażenia.
- Opis na stole stoi teraz w pasku między kręgiem a półką, a „Comba” to księga w lewym dolnym rogu. **Nigdy na środku kręgu** (autor, 2026-12-29).
- **Żywioły wolno swobodnie przekładać** (autor, 2026-12-29, v222): z różdżki na runę, z runy do różdżki i z każdego gniazda na półkę. Różdżka może więc zostać pusta. Od stołu nie da się odejść dopiero wtedy, gdy puste są wszystkie („Włóż żywioł do różdżki”, `goly` w `stol.js`), a po odświeżeniu strony w takiej chwili pierwszą napełnia `Kosci.uzbroj`. Księga pokazuje też comba, przy których druga różdżka zostaje pusta.
- **Kość otwiera się jak szkatułka** (v222; autor o poprzednim, płasko rozkładanym pudełku: „wnętrze kostki jest bardzo brzydkie”): wieko na tylnym zawiasie, drewniany albo złoty brzeg, aksamit w środku i światło w kolorze żywiołu. `Kostka.otworz`, obrazek `g/sk_srodek.webp` (skrypt `robocze/grafiki/wnetrze.py`, robi też ramkę `g/pyt_ramka.webp`).
- Czego nie sprawdzono: na iPhonie (dotyk, płynność, dźwięk) i o ile łatwiejsza jest z czarem cała gra.

## 1c. Czytelność walki (v232, autor 2026-12-29: „zrób wszystkie wizualne zmiany, które polecasz”)

- Wybrane wersje makiet: A3, B3, C2, D3, E2, F3. Kod: `wyglad.js`, pasek drogi i ciemniejszy stół na końcu `styl.css`; makiety z przełącznikami: `robocze/makiety/wyglad_makiety.js`.
- Wybuch leży pod figurkami, trwa krócej i je oświetla. Jasno jest przy magu, dalej ciemniej. Znaki stanów małe, chowają się za tym, kto stoi bliżej. Długa droga pokazuje cztery najbliższe miejsca i koniec. Monety złote. Kości leżą na tacy bez przegródek.
- Różdżka śmierci (autor: „nie pasuje i jest zbyt mocna”): zamiast kościstej ręki małe blade dusze płyną z wroga do różdżki (`g/dusze.webp`); cios 4 → 3,4. Zmierzone przed zmianą: w pierwszej krainie biła najmocniej z dziesięciu, ok. 24% ponad średnią. Liczba 3,4 to mój wybór.
- **Różdżka śmierci ma delikatny, ciągły promień zamiast pocisków** (autor, 2026-12-30: „zmień pociski różdżki śmierci na ciągły promień delikatny”, v248): `rysPromien` w `czary.js`, paski `g/pr_smierc1.webp` i `g/pr_smierc2.webp` z `robocze/grafiki/promien_smierci.py`. Dusze (`g/dusze.webp`) już nie płyną. Zmienił się sam wygląd: promień wyrasta z różdżki, przechodzi z wroga na wroga bez skoku, a po ostatnim ciosie zwija się z powrotem; ulepszone miejsce daje grubszy. Siła, zasięg i tempo są te same.

## 1d. Początek Przygody (v233, autor 2026-12-30)

- Mroczny las kończy się na bossie: druga różdżka, złota kość, „Las za tobą”. Golem stoi na arenie przed ostatnim stołem, a arena z samymi ropuchami odpadła. Stare zapisy z miejsca za bossem trafiają na początek bagna.
- O nowej różdżce (drugiej i trzeciej) mówi okno `Nowa` (`tablica.js`, `#nowa`), walka wtedy stoi.
- **Jedna nowa rzecz na krainę** (v241, autor wybrał C1): las – druga różdżka po bossie, bagno – kałuże i reakcje, jaskinia – trzecia różdżka, cmentarz – czar na środku, świątynia – zegar. Trzecia różdżka leży na drodze do pierwszego stołu jaskini (`dar: 'r2'` przy miejscu 0), a stół otwiera się dopiero po jej podniesieniu (`czekaNaRune`), więc od razu można ją napełnić. Czar i jego guzik są od pierwszego stołu Starego cmentarza (`Srodek.jest`), przy pierwszej walce mówi o nim szop; kto poznał czar w jaskini przed v241 (`kosci.nau.srod`), ten go tam zachowuje. W Egzaminie wszystko jest od razu.
- **Zegar w posadzce świątyni** (v241, autor wybrał T1): na arenach 2, 5 i 7 (`zegar:` w `krainy.js`, `zegarAreny` w `czary.js`) kamienne wskazówki obchodzą środek areny tak samo jak u Kolosa: najpierw krótka, potem długa, na końcu obie. Biją maga i potwory (zwykły traci ćwierć życia, wielki jedną dziesiątą). Po obejściu znikają na 6 s. Zatrzymany czas i dyskoteka zatrzymują też zegar. Miejsca i liczby są mój wybór. Kolos i zegar mają wspólny kod (`nowyZegar`, `chodzZegar`).
- Przy przerzucie kubek jest nad kośćmi, które leżą.
- v234: walki w Przygodzie trwają ok. 2 razy dłużej (autor: „są 2x za krótkie”): `DLUZEJ` w `gra.js` dokłada fale, boss ma 2 razy więcej życia, monet z areny jest tyle co przedtem. Zmierzone botem: areny średnio x2,1, bossy x1,4–1,6 (bagno x3,4). Egzamin i granie dalej bez zmian.
- `robocze/logi.py KOD` pokazuje też, ile czasu gracz walczył, a ile chodził, stał przy stole i u kupca.

- v235: przyciemnienie z v232 jest o połowę słabsze, w Lodowej jaskini jeszcze słabsze (autor: „jest lepiej niż było, ale za mocno to poszło, szczególnie w zimowej krainie”): `ZIEMIA`, `SCIANY`, `CIEN` w `wyglad.js`. Oko cyklonu kręci się, leżąc na ziemi.
- v238 (autor, 2026-12-30): „potwór nagrobek jest albo zbugowany, bo prawie się nie rusza, albo taki słaby”. Do 7 sekund stał i udawał zwykły kamień (pomiar: pierwszy krok po 8,3 s). Teraz idzie od razu po wylądowaniu, a co 3–4 s spod nóg maga wyrastają kolejno trzy nagrobki, każdy z czerwonym kołem 0,8 s wcześniej (`zachowaj.nagrobek` i rzut `grob` w `czary.js`; pomysł na atak jest mój). Życie i skok bez zmian.
- **Teren za krawędzią w lesie, na bagnie i w jaskini** (wybór autora 2026-12-30: L1b, B3b; jaskinia jeszcze nie), makiety (autor: „to wyczyszczenie trochę terenu, co zrobiłeś na cmentarzu i gwiezdnej krainie, zrób makiety też na pozostałe krainy”): `robocze/makiety/teren_las.jpg` (L1–L3), `teren_bagno.jpg` (B1–B3), `teren_zima.jpg` (Z1–Z3). Robi się to wpisem w `OTO` (`areny.js`) i listą `rz` krainy (`krainy.js`); w lesie listy to `DRZ`, `NIZ`, `KRZ` w `gra.js`. B3 (woda) to wygląd `bagno` na wszystkich kaflach krainy, jak `przepasc` w świątyni, i ciemny `RANT` zamiast fioletu. Ustawienia makiet:
  - L1 `odst .82, cien .4`; L2 `odst 1.05, cien .5`, drzewa d1 d2 d6 d7 większe; L3 `odst 1, cien .62`, drzewa d3 d5 d8 d10, ziemia `[0,.45,.75,.88,.94]`;
  - B1 `odst .86, cien .42`; B2 `odst 1.05, cien .5`, d1 d3 d6 d5, niskie k2 k1 s1; B3 `odst .9, cien .35`, d1 d2 d5, niskie k3 k2 s1;
  - Z1 `odst .86, cien .4`; Z2 `odst 1.05, cien .45`, d8 d7 d2, niskie k2 s3; Z3 `odst 1.1, cien .6`, d1 d3 d6, niskie s1 s5, ziemia `[0,.5,.8,.92,.96]`.
- v237 (autor, 2026-12-30): „nie lubię, jak szczególnie duże grafiki, typu oko cyklonu, pojawiają się jako jedna grafika, nawet bez animacji wejścia, i potem znikają”. **Każdy duży efekt ma wejście, ruch i zejście**: tabela `RUCHY` w `klatki.js` (skąd się bierze, co robi, dopóki trwa, i jak odchodzi). Klatki powstają z malowanego obrazka: poziome pasy ruszają się osobno (ogień, para, woda, chmury), a lód i skała pękają na krzywe odłamki. Skończona reakcja trafia do `S.gasna`: tylko się dorysowuje, nic już nie robi, więc walka się nie zmieniła. Nowy duży obrazek bez wpisu w `RUCHY` dostaje zwykłe wejście i zejście, ale lepiej mu coś dobrać. Do obejrzenia klatka po klatce: `zjawa(...)`, potem `krokReakcji(dt)` i `rysuj()` przy `pauza=true`.
- **v265 (autor, 2026-12-31).** „Jak gracz podchodzi do stołu, niech będzie pierw animacja, że rzuca kości, które zebrał, na stół”: mag staje, zebrane kości lecą z jego ręki na blat, odbijają się i wskakują do kubka, potem otwiera się stół (`Stolik.rzucNa`, `rzutKrok`, `rzutRys`; 1,5 s przy dwóch kościach). Dopóki ma kości, na blacie na polanie stoi sam kubek.
  „Jak dostajesz 3 kości i 2 wybierasz, to nie jest jasne”: odkąd kości leżą, na ekranie stoi kubek, a na nim tabliczka **0/2, 1/2, 2/2** (do v276 były to szare kostki w kubku; autor: „czemu mam jakieś szare kości w kubku”). Pierwszy raz szop mówi też „Jeszcze jedna!” (albo „Jeszcze dwie!”). Sprawdzone i odrzucone przeze mnie: miejsca nad magiem (zasłaniały ścianki kości) i pasek u góry (kość byłaby w dwóch miejscach naraz).
- **Demo od v265 (autor, 2026-12-31):** od początku trzy różdżki i **trzy otwarte miejsca obok nich**; początek zrobiony pod trzy różdżki (więcej potworów naraz, dłużej żyją i są szybsze, `demo.js`); **po golemie nie ma kości ani stołu**, golem oddaje całe życie (`pelne`) i od razu jest boss, a po śmierci u bossa golema nie bije się drugi raz.
- **v266 (autor, 2026-12-31): „różdżki znikają i się pojawiają” na początku dema.** Ogień wskakujący do pierwszej różdżki chował też drugą i trzecią (`wsuwa.sam`, `wsuwana`), a na wolnym internecie ich obrazki dochodziły w trakcie wstępu (`las` w `gra.js`). Pilnuje tego `demo.mjs poczatek`.
- **v268, po czterech krytykach całej gry (2026-12-31)**: `Zdobycz.kadr` trzyma w kadrze wszystkie kości, które jeszcze można wziąć (wcześniej ucinało je w 18 z 30 prób; pilnuje tego `robocze/boty/kadr.mjs`), `stronaDymka` przerzuca dymek szopa na drugą stronę, gdy mag pod niego wejdzie, a bez miejsca robi go przezroczystym, dymki znikają przy śmierci i na ekranach końca, `--k` 47 na 9. i 10. egzaminie, pasek powietrza przy zerze pulsuje na czerwono, ekran błędu wczytywania przeładowuje się dotknięciem. Oceny i uwagi do decyzji autora: raport w czacie, 31.12.
- **v269, głośniejsze dźwięki (autor, 2026-12-31: „Z propozycji poprawek zrób dźwięki”)**: strzały, monety i kości wyrównane do muzyki (`WZM` w `gra.js`, pomiar `glosnosc.mjs`), muzyka bez zmian. Dźwięki idą przez miękki sufit (`wyjscie`), muzyka obok. Polityka prywatności mówi teraz, kto odpowiada za grę, że zapis ma dokładny czas i że adres po zerwanym połączeniu może zostać w bazie; to samo na hoshibit.com (`wizzzrd.py`).
- **Zasada ciosów (autor, 2026-12-31; najpierw zapisana, balans później)**: „gracz powinien przetrwać max 2 ciosy od bossa 3 powinien zabić. Wyjątkiem mogą być strzały niech będzie 1 więcej pocisk. , od dużych potworów od ataków które mają indykatory tak samo. Od tych mniejszy co potworów 6 ciosów. Ogólnie sprawdź jak to jest w brotato, tam mi się to podoba.” Stan w v269: dotyk i pocisk 1 życie, czerwone pole 2 (dopiero od jaskini, w Egzaminie od trzeciego), mag ma 8 żyć, w Egzaminie 6. **Brotato (wiki, Danger 0)**: zwykły wróg zadaje 1 i rośnie o 0,6–1,2 na falę (fala 20: około 12), elita +1,5 na falę, boss fali 20: dotyk 30, pocisk 23; mag zaczyna z 10 życia i dostaje +1 na poziom. Przy 70 życia wychodzi dokładnie zasada autora: 6 ciosów, 3 od bossa, 4 pociski. **Propozycja (jeszcze nie w grze)**: 12 życia na start, mały wróg 2, pocisk bossa i dużego 3, cios bossa i czerwone pole dużego 4; rzeczy z życiem dają ponad to dodatkowe ciosy.
- **Kolejność (autor, 2026-12-31)**: „Przygoda i egzamin na raz, ale zapisz żeby tak zrobić, pierw zdecydujmy co zrobić z nadwyżką monet, bo to może być istotne przy balansie”. Czyli: najpierw decyzja o monetach, potem ciosy w obu trybach naraz i jeden wspólny pomiar.
- **Monety w Przygodzie (pomiar v269, bot „autor”, 12 biegów; w nawiasie prawdziwa gra autora z v231–236)**: na koniec krainy zostaje Las 102 (104), Bagno 206 (148), Jaskinia 257 (211), Cmentarz 419 (368), Świątynia 438. Zarabia się 125–199 na krainę, wydaje 23–119.
- **Na co nadwyżka monet: propozycje, czekają na wybór autora (2026-12-31)**: 1. serca u kupca za monety, każde następne droższe; 2. dodatkowe przerzuty kości przy stole za monety, każdy następny droższy; 3. gwiazdka dla różdżki za monety; 4. mniej monet od cmentarza. Polecane 1 i 2 razem. W zapisie gry autora (v231–236) kupował u każdego kupca, ale tylko raz zagrał trzy razy, więc sam większy limit gier nic by nie dał.
- **Serce u kupca: makiety S1 (na półce) i S2 (osobny guzik)** w `robocze/makiety/kupiec_serce.jpg`, czekają na wybór. Autor pyta, czy da się na nie zbierać, umierając. W Przygodzie dziś tak: po śmierci monety zostają, a areny od ostatniego stołu dają je znowu. W Egzaminie nie: poprawka cofa monety do stanu sprzed egzaminu. Polecane: monety z areny tylko raz (przy powtórce tylko to, czego jeszcze nie zebrano).
- **v270, demo w Messengerze („Na przeglądarce Messengerowej wizard demo nie działa, jest błąd ładowania”)**: Messenger, Facebook i Instagram wkładają na stronę swój skrypt (`connect.facebook.net/en_US/pcm.js`), zasady demo go blokują, a strażnik w `index.html` brał to za brak pliku gry. Teraz liczy tylko nasze pliki, a pod guzikiem „Jeszcze raz” jest drobna linijka z przyczyną. Test: `messenger.mjs`. Wgrane na hoshibit.com 2026-12-31; na prawdziwym telefonie jeszcze nie potwierdzone.
- **v271, siła ciosów w Przygodzie i w Egzaminie** (zasada autora z 2026-12-31): mag ma 12 życia (`ZYC` w `rzeczy.js`), a cios zabiera 4 (boss, czerwone pole dużego potwora), 3 (ich pocisk, dotyk dużego, czerwone pole samej krainy) albo 2 (mały potwór i reszta): `silaCiosu` w `gra.js`, test `ciosy.mjs`. Dotyk dużego i pułapki krain dobrałem sam, autor o nich nie mówił. Leczenie, klątwy, zalety i wady magów przeliczone na 12 życia; klejnot życia daje teraz +3 zamiast +2 (z rzeczy i za monety), żeby był wart tyle co dawniej. Jedna rysa na sercu to dwa życia. Trudność Przygody wróciła do poziomu sprzed zmiany przez `TRUDNE` (wolniejsze potwory w lesie i na bagnie, bossowie wolniejsi, ale z większym życiem, bo kupione statystyki skracały walki). Pomiar (boty, 2026-12-31, wobec v263): walki trwają tyle co dawniej, średni gracz, autor i mistrz tracą w Przygodzie podobnie albo trochę mniej, dziecku bossowie zabierają około jednej trzeciej więcej, bo trzeci cios zabija. Egzamin: mistrz zdaje środkowo 11 (z poprawką 13), autor 4 (6), średni 1 (2). W Egzaminie potwory i bossowie są wolniejsi (`LZEJ_A`, `LZEJ_B` w `krainy.js`). Demo z nowymi ciosami i statystykami za monety stoi na hoshibit.com od 2026-12-31 (autor: „Tak”); królowa w demo jest wolniejsza i zabiera średniemu graczowi około połowy życia. Test Pechosława: boss przy najwyżej 4 życiach.
- **v270, statystyki za monety (autor, 2026-12-31: „S1 ale daj różne statystyki i daj je od początku gry już, w każdym sklepie, po kupnie jednego takiego niech się pojawia drugi inny, ale już droższy”)**: pierwsze miejsce na półce każdego kupca, od lasu i także w Egzaminie. Jedna sztuka to jeden klejnot (życie +2, obrażenia +20%, ataki i chodzenie +10%), zostaje do końca Przygody albo Egzaminu (`PDR.dok`). Cena: Przygoda 40 i +20 za każdą kupioną, Egzamin 100 i +50, od v271 +80 (`MO_P`, `MO_E` w `kupcy.js`; liczby moje). Ponad sześć klejnotów rysuje się ciaśniej.
- **Monety z areny tylko raz** (moja propozycja po pytaniu autora o zbieranie przez umieranie; sam wybrał „S1” i nie mówił o tym osobno): `PDR.zeb` pamięta, ile zebrano z każdej areny Przygody; przy powtórce pierwsi pokonani nie dają tylu monet. W Egzaminie bez zmian, bo poprawka i tak cofa monety.
- v236 (autor, 2026-12-30): w Podróży przed stołem bierze się **dwie kości, a od jaskini trzy** (`Kosci.ile`; boss: od v289 złota sama wpada do kubka i 2 z 3 szarych), w Egzaminie dalej jedną. **Możliwe żywioły kości znowu widać** (sześć ścianek pod kością: `ROZPISKA`), także na stole, gdy decyduje się o przerzucie. Głowice różdżek w zębach i w prawej dłoni patrzą **na zewnątrz**, nie do maga (`robocze/grafiki/glowice_kierunek.py`). Od v256 (autor, 2026-12-30): **żywioł w różdżce w zębach leży tak jak różdżka**, płomień, kropla, fala, skała i piorun celują wzdłuż patyka. Od v257 patyk w zębach jest dłuższy o 34 punkty, żeby żywioł był **w wolnym miejscu między głową a różdżką w prawej dłoni**, a nie na twarzy (autor, 2026-12-30; `robocze/grafiki/dluzsza_rozdzka.py`; obrazki `mn_u_*` mają teraz 240 px szerokości, więc nową głowicę robi się na krótkim patyku 206 px i dopiero wydłuża; `CZUB[0]` przesunięty razem z nią).

## 1e. Wielki przegląd (v239, autor 2026-12-30: „zacznij implementować plan zmian, rób według tego, co polecane; pamiętaj o balansie”)

- **Szop prowadzi** (`przewodnik` w `gra.js`): po walce, gdy na polanie nic już nie leży, szop siada przed magiem po stronie wyjścia i podskakuje. Powód: dwóch „nowych graczy” (agent `nowy-gracz`) gubiło się po każdej wygranej, jeden chciał zamknąć grę. Test `prowadzi.mjs`: mag idzie tylko za szopem i trafia z każdej areny. Pierwsze trzy razy w życiu mówi też „Tędy!” (`fig_tedy`), bo następny nowy gracz same podskoki zrozumiał dopiero za drugim razem. Gdy blisko stoi kupiec, u którego mag jeszcze nie był, szop prowadzi najpierw do niego.
- **Kość na arenie** bierze się w biegu z 54 jednostek, a gdy mag podszedł i stanął, już z 96 (`STANAL` w `zdobycz.js`): nowy gracz trzy razy stał tuż przy kości i nic się nie działo.
- **Kości nagrody nie spadają na maga** (autor, 2026-12-30: „niech kostki nagrody nie padają na maga, bo wtedy nie ma jak wybrać, niech padają dalej”, v245): miejsca są dalej, kość w locie zmienia miejsce, gdy mag pod nią wbiegnie, a gdy stoi tuż obok leżącej, ta odskakuje (najwyżej dwa razy). Żadnej nie da się wziąć, zanim wszystkie leżą. Pomiar na 24 arenach z biegającym magiem: wzięte przed obejrzeniem 3 → 0, najbliższa kość 55 → 99 jednostek.
- **Szop zapowiada potwora** („Galareta!”) dopiero, gdy mag skończy mówić, bo jego dymek zasłaniał pierwszą radę.
- **Zapis się nie gubi** (`zapis.js`, wczytuje się przed `podroz.js`): kopia o jedno miejsce starsza (`<klucz>_kopia`), zepsuty zapis idzie na bok (`<klucz>_zly`), popsute pola są naprawiane. Bez zapisu i kopii gra pyta „Zapis się zepsuł. Zacząć od nowa?”, nigdy nie zaczyna po cichu.
- **Dwa miejsca powrotu w Podróży**: `PDR.nr` po porażce i `PDR.tu = {nr, hp, ile, lad}` po przerwie, czyli początek tego samego miejsca z tym samym życiem i monetami. Wyjście do menu to też przerwa (mój wybór), więc nie daje pełnego życia ani drugiej wypłaty.
- **Lekcje**: czar najwyżej raz na arenę aż do pierwszego rzutu (`fig_czar1`), kości dopiero, gdy wszystkie są w kubku, zasady kupca przed pierwszą grą u niego (`fig_gry`), potem pod małym „?” (gra wtedy stoi). „Skasuj postęp” kasuje też lekcje; zostaje `fig_wstep`.
- **Wstęp**: dotknięcie pomija tylko opowieść (nowy gracz: jedno zdanie, kto ją zna: całą). **Kichnięcia nie da się przyspieszyć ani pominąć** (autor, v267, 2026-12-31: „nie pozwalaj na przyspieszanie tego kichnięcia”).
- **Język**: pierwsze uruchomienie bierze język telefonu; kto grał wcześniej bez wyboru, zostaje przy polskim. Testy ustawiają polski.
- **Strona**: tytuł WIZZZRD, opis i obraz pod linkiem (`g/og_wizzzrd.jpg`, pełny adres strony testowej: przy wydaniu zmienić w `index.html`), ikona na ekran początkowy (`manifest.webmanifest`), telefon bokiem zatrzymuje grę (`bokiem.js`, przed `logo.js`). Obrazki robi `robocze/grafiki/strona_g.py`.
- **Pliki w telefonie**: każdy plik ma w adresie skrót swojej treści (`wersje.js`, robi go `robocze/wersje.py` z `pub.sh`); w js adres obrazka zawsze przez `adr('g/nazwa.webp')`. GitHub Pages przy każdym wydaniu daje nową datę wszystkim plikom, więc trzyma je w telefonie `sw.js`. Wydanie ze zmianą jednego pliku: 0,07 MB zamiast 10,8 MB. Numer wydania: `<meta name="wydanie">`, w kodzie `WYDANIE`.
- **Menu nie czeka na resztę**: `MENU` w `gra.js`, dalej `las`, `dociagnij`, `grzejMale`. Przy 300 kB/s menu po 5 s zamiast 16 s.
- **Menu**: mały guzik „Wyzwanie dnia” z głową maga, pieczęć po wygranej, bez serii i kar. Egzamin: przy głowie maga jego najlepsza ocena.
- **Naprawione po drodze**: Grom, Zaraza i Zaćmienie nigdy nie pokazywały nazwy; postać zasłaniała guziki „Sam” i „Ze znajomym”; lista drzew i skał zależała od kolejności plików z sieci.
- **Testy**: `wszystko.mjs` ma też `prowadzi`, `droga`, `zapisy`, `kupcy`, `comba`, `smierc`, `dotyk`, `ekrany` (pl i en). `porownaj.mjs PRZED PO` robi zdjęcia 22 stanów obok siebie. `logi.py --lejek` liczy, dokąd dochodzą gracze. `TEST_Z_LUDZMI.md`: lista dla autora i jak patrzeć na grające dzieci. Każdy test kasuje po sobie profil przeglądarki (ok. 30 MB); nowy test też musi, bo 2026-12-30 takie resztki zapełniły autorowi dysk.

**Trzy paczki zmian naraz w osobnych kopiach**: scalać przez gałęzie gita od wspólnej wersji, a potem puścić wszystkie testy, bo dwie paczki mogą wybrać tę samą nazwę globalną.

**Poprawki po krytykach (cztery paczki)**

- Stół: użyty stół otwiera się znowu dopiero, gdy mag postoi przy nim pół sekundy i ma tam coś do zrobienia (`S.ogn.stoi`); powrót nie wkłada nowego żywiołu do pustej różdżki. Dwie takie same różdżki łączą się, mocniejszy zostaje w tej, na którą spadł. „Na pewno?” pyta dalej tylko o puste miejsce, gdy na półce coś leży. Lekcje: `fig_zamr` (zamiana żywiołu w różdżce), `#sr_lapa` (łapa przy pierwszym czarze).
- Kość na ziemi po stuknięciu podskakuje; mag idzie do niej tylko przy „Dotknij, by iść”.
- Moce (`moce.mjs` pilnuje, że robią to, co obiecują): wspólna przerwa trzech różdżek (`S.kolej`) skraca się z szybkością ataku (`skrotT`), duszek natury też (`szybDuszka`); Kołczan, Kaczka i Trzecie oko przy ośmiu combach ze `strzal` dają prawdziwy drugi strzał (`krytR`, `dolozR`, `drugiR`; gdy `q.dw`, nie wolno przesuwać liczników combo); szerokość obrazka comba ustawia `zR(...)`, bo Korona go powiększa; Łzę feniksa pamięta zapis (`PDR.wskrz` = numer krainy + 1).
- Egzamin i kupcy: monety leżące na ziemi liczy `Zapis.lezy` w `zapisz()`, więc nikt inny nie może ich dodawać; wyzwanie z wczoraj można dokończyć (`ktoreD()`); `egz.sw` = świadectwo jeszcze czeka; szop u kreta trzyma rzeczy do 26 od liny (`SRODEK`), po przemalowaniu `ps_szoplina` zmierzyć łapy od nowa; licznik żetonów jest jeden, bez „/12”.
- Trzy zapisy Podróży: `fig_podroz`, `fig_podroz_final` (ostatnia skończona), `fig_dalej_bieg` („Gram dalej”). Nie kasują się nawzajem. „Gram dalej” jest od v241 wyłączone, dawny bieg leży w zapisie nietknięty; gdyby wróciło, to przez `Dalej.zMenu()`, które wraca do trwającego biegu; `Dalej.graj()` zaczyna nowy i kasuje stary.
- Wczytywanie: strażnik `figStraz` w `index.html` pobiera od nowa plik, który nie przyszedł albo jest stary, i raz odświeża grę; potem napis i „Jeszcze raz”. Nie dodawać `integrity`. Pierwsza linia `jezyk.js` ratuje strony z v238 i musi zostać pierwsza; nie zmieniać nazwy `poLadowaniu`. Test `wczytanie.mjs`.
- „Testy” w opcjach widać zawsze w pełnej wersji, nigdy w demo (autor, 2027-01-01). Przed wydaniem trzeba je schować.
- Pytanie „Wyjść do menu?” to słowa autora, nic nie dopisywać. Potworów nie przemalowywać.

**Lodowa jaskinia S1 (v243, autor: „S1, ale daj więcej drzew i skał”)**: przepis na „luzem stojące” otoczenie jest teraz wspólny dla bagna i jaskini (`Woda.silnik`). Sprawdzać trzy rzeczy, które wyszły dopiero u recenzenta: zamknięte dziury ziemi w środku podłogi, rzeczy dotykające bram i pusta ziemia tam, gdzie spadnie następna arena.

**Płynny rzut kośćmi (v244, autor: „sprawdź performance, bo czasem podczas rolowania kostek laguje”)**: zacinało się głównie przy **pierwszym** rzucie po włączeniu gry, bo obrazek rozpakowuje się dopiero przy pierwszym rysowaniu, a wypadało to w połowie rzutu. Teraz stół, kości nagrody i Egzamin szykują obrazki chwilę wcześniej (`rozgrzej` w krainy.js, `grzej_` w stol.js, `Bryly.grzej` na ekranie wyboru maga), a pierwszy dźwięk każdego rodzaju szykuje się po cichu po pierwszym dotknięciu. Płyn w rynnach stołu rysuje się o połowę mniejszą liczbą kawałków. Pomiar drugiego agenta (Chrome na PC, procesor zwolniony 4 razy, najdłuższa klatka): pierwszy rzut w Egzaminie 196 → 54 ms, stół z trzema runami 36 → 19 ms, kości nagrody 53 → 36 ms. Bez zmian: pierwszy rzut na stole z dwiema runami (89 ms, najpewniej karta graficzna). iPhone nie był mierzony. Pierwszy agent podał dwa razy większą poprawę, bo mierzył na zajętym komputerze: **pomiary szybkości powtarzać osobno i na zmianę ze starą wersją**. Zostało: jedna długa klatka przy otwieraniu stołu i przy odsłanianiu mapy po ostatniej kości nagrody.

## 1f. Balans Przygody (zaczęty 2026-12-30)

- **Cel**: każdy boss tak trudny jak Hrabia, zwykłe areny jak areny cmentarza (to drugie to mój wybór). Skill `figurki-balance` na komputerze autora opisuje całą pracę, narzędzie to `robocze/boty/balans.mjs`: cztery rodzaje graczy (dziecko, średni, autor, mistrz) grają całe Przygody i naprawdę giną.
- **Gdzie liczby**: `TRUDNE` w `krainy.js` (`miejsce` i `boss`: `zycie`, `tempo`, `co`) oraz `druga` przy miejscu w `KRAINY`, czyli własna druga połowa areny zamiast powtórki tych samych potworów. Szybkość potwora (kraina razy miejsce) trzymać poniżej 1,8.
- **Wynik v239** (nowe losowania, średnia graczy „średni” i „autor”, Hrabia = 100%, błąd około 15): Królowa galaret 139 → 98, Król żab 120 → 97, Król trolli 74 → 88, Kolos 105 → 102. Całe krainy dla „autora” (ile żyć zabierają): las 1,3, bagno 1,3, jaskinia 1,6, cmentarz 2,1, świątynia 1,6.
- **Pomiar v241** (po trzeciej różdżce, czarze na cmentarzu i zegarach; ile życia zabiera miejsce graczowi „średni” / „autor”): 106 44/20%, 107 36/14%, Król żab 77/50%, Hrabia 63/40%, 402 45/27%, 405 40/26%, 407 49/32%. Nic pod to nie strojono.
- **Czego nie domknięto**: Król trolli dla „autora” jest dalej lżejszy (62%), dla dziecka cięższy; jaskinia 203 i świątynia 403 i 407 są dalej lekkie; golem w lesie (7) dla dziecka ciężki.
- Mierzyć zawsze na nowych losowaniach (`--od`), bo na tych samych liczby wychodzą za ładne. 24 przejścia na gracza dają błąd około 15 punktów przy bossach.
- Dziecko, średni i mistrz są wymyśleni, tylko „autor” jest dopasowany do zapisów autora. Hrabia zabrał autorowi 70% życia w 70 s, a botowi „autor” około 60% w 50 s.

## 1g. Balans Egzaminu i wyzwań dnia (v263 i ostatnie liczby w v264, noc 2026-12-31)

- **Zlecenie autora**: „zbalansuj całą grę po dodaniu krain. Niech bardzo dobry gracz będzie w stanie co najmniej 10 egzaminów zrobić”. Cele szczegółowe (mediana 10–12, poniżej 20% biegów kończy się przed 7., krainy i bossowie w granicach ±20%, mag 0,75–1,3 Kichota) to wybór Claude'a, nie autora.
- **Miernik**: `robocze/boty/balans_egz.mjs` (`mierz`, `krainy`, `bossowie`, `dzienne`, `pokaz`, `porownaj`), gracze w `balans.js`, zachowanie w Egzaminie w `balans_egz.js`. Mistrza trafiają ok. 4 razy rzadziej niż gracza dopasowanego do autora, więc mało kto tak gra; dlatego doszedł `dobry`, w połowie drogi między nimi (gra tylko, gdy się go poda w `--kto`).
- **Wynik** (60 nowych biegów, Kichot, mediana zdanych bez poprawki / z poprawką): dziecko 0/1, średni 1/2, autor 4/6, dobry 8/9, mistrz 9/11 (6% biegów poniżej 7, 71% co najmniej 10, najdłuższy 18). Dziesięć egzaminów mistrz robi więc z poprawką; bez niej mediana to 9. Pierwszy egzamin za pierwszym razem zdaje 42 / 67 / 94 / 99 / 100% (przed: 20 / 30 / 60 / - / 100%): inaczej średnio 2 egzaminy dla zwykłego gracza były niemożliwe.
- **Przed** (v262, 40 biegów): dziecko 0/0, średni 0/0, autor 1/2, mistrz 8/10; ściana na 9.–10. egzaminie. Walki są tak samo długie jak przedtem (od −7% do +6%).
- **Gdzie liczby**: `komisja.js`: `ROSNIE_K` (życie potworów), `ROSNIE_KB` (życie bossów, teraz osobno), `TEMPO_K` (szybkość, wcześniej wspólna z wyzwaniem dnia), (`LECZY`, życie po arenie, usunięte w v274), `KRAJE_T` (kraina), `RODZ` (rodzaj walki). `krainy.js`: `TRUDNE_E` (każdy boss w Egzaminie i w wyzwaniu dnia; Przygoda ma dalej swoje `TRUDNE`). `egzamin.js`: `TRUD_W` (jedna liczba na każde wyzwanie dnia).
- **Krainy i bossowie**: strata tego samego gracza wobec średniej: krainy 0,83 (Jaskinia) – 1,20 (Cmentarz), było 0,62–1,28; bossowie 0,82–1,22, było 0,32–2,06. Hrabia w Egzaminie leczy się słabiej (0,018 zamiast 0,03 życia za cios, `czary.js`), bo późne walki z nim trwały po 10 minut. Powietrza na Dnie morza jest na 16 s (było 14).
- **Magowie** (zdane wobec Kichota, autor / mistrz): dla mistrza wszyscy od 1,00 do 1,36. Dla autora dalej za mocni są Żarosław (1,70, było 2,90) i Neonidas (1,57), a najsłabsi Blefomir (0,72) i Drzemisława (0,73); błąd ok. 0,1–0,2. Dźwignie: `ZAR_MAX` 15 → 8 i `DISCO_D` 3 → 2,3 s (`magowie.js`), mróz Zmarzliny 135 → 105 (`egzamin.js`), „z bliska” Lunetty 120 → 150 (`czary.js`). Zmieniony tekst: Żarosław „do +75%” → „do +40%”.
- **Wyzwania dnia** (jedna próba): średni wygrywa 10–75% prób, razem 35%, mistrz 95–100%; przed strojeniem średni 0–100%. Najtrudniejsze: 0, 7 i 23 (po 10%), najłatwiejsze 20 (75%). Błąd jednego wyzwania ok. 10 punktów.
- **Przygoda**: liczby bez zmian, 24 przejścia na gracza dały to samo co v262 (te same losowania). Nic wyraźnie nie odstawało.
- **Po dziesiątym egzaminie** rośnie głównie szybkość wrogów (`KROK_T`), nie życie: przy samym życiu mag, który umie się leczyć, dochodził do 48. egzaminu.
- **Rzeczy, comba, czary, żywioły**: nic nie odstaje 2 razy (rzeczy 0,63–1,04, comba 0,56–1,12, czary 0,94–1,05 straty wobec przeciętnej), więc bez zmian.
- **Zasady rzutu komisji** (błędy z krytyki, pilnuje ich `rzut_komisji.mjs`): fala ma naprawdę do 13 wrogów (Horda i „2 razy więcej wrogów” dawały od 7. egzaminu 7), klątwy dokładające wrogów nie wypadają z Hordą ani z Pojedynkiem, przerzut nigdy nie daje tego samego, kraina się nie powtarza, także w poprawce. Hrabia leczy się tylko swoimi ciosami, a szał nie dokłada życia do dużego ciosu.

## 1h. Przed premierą, część „bardzo warto” (v273, autor 2026-12-31: „Zrób to co bardzo warto”)

- **Przeniesienie zapisu** (Opcje w menu, „Przenieś zapis”): `zapis.js` robi z postępu jeden tekst `WIZZZRD1.<spakowane>.<suma>`, na drugim telefonie wkleja się go i potwierdza. Przenosi tylko postęp (Przygoda, Egzamin, magowie, ranking), bez ustawień i statystyk. Ucięty albo zmieniony tekst nic nie zmienia, a gdy brakuje miejsca, wraca stary zapis. Gra prosi też telefon, żeby sam nie kasował zapisu.
- **Start bez internetu**: `sw.js` bierze stronę z sieci, a bez sieci, przy błędzie serwera albo po 5 s ciszy ostatnią dobrą. Nowe wydanie dalej przychodzi od razu. Działa od drugiego wejścia, nie w demo.
- **Kod pokoju**: gra umie już 6 cyfr, ale pokazuje 4, dopóki autor nie wklei w konsoli Firebase nowych reguł z `robocze/firebase/reguly.json` (przyjmują 4 i 6). Potem w `siec.js` zmienić `CYFR` na 6 i wydać. Test z sześcioma: `KOD6=1` w `duo.mjs`.
- **Comba**: łapa szopa przy stole prowadzi do Księgi, a w niej do pierwszego złotego „Ułóż”; najwyżej trzy razy i tylko do pierwszego ułożonego comba, bez nowych słów (`Stolik.uczyComba`).
- **Pierwszy egzamin** (`LATWE` w `komisja.js`): tylko najpierwszy egzamin w życiu (`fig_egz1` pamięta jego ziarno) wypada w świątyni, piaskach, na dnie morza, w bibliotece albo w cyrku, bez Hordy, Pośpiechu i Pojedynku. Do v277 trwało to aż do pierwszego zdanego i autor uznał, że kość „nie losuje wszystkich krain” (2027-01-01). Od drugiego egzaminu wypada 12 krain po równo. Wyzwanie dnia i gra we dwóch bez zmian.
- **Śmierć bossa**: 1,2 s, świat zwalnia, boss drży i od dołu robi się złoty, błysk, monety lecą łukiem, a potem do maga; własne dźwięki. We dwóch bez zwolnienia. Ostatni boss Przygody dalej nie daje monet.
- **Koniec Przygody** pokazuje trzy różdżki gracza z nazwami comb i „Znasz comba: 4 z 10”.

## 1i. Życie wraca za ukończoną krainę, a od v286 po 2 za każdą arenę Przygody (v274, autor 2027-01-01: „Gracz powinien odzyskiwać hp tylko po ukończeniu krainy, a nie etapu w krainie”)

- **v286 (autor, 2027-01-01): „Dodaj, żeby po każdej arenie w przygodzie zwrócić 2hp”**: `PO_ARENIE` w `gra.js`, nigdy ponad pełne życie, tylko w Przygodzie. Stół dalej nie leczy. Trudności po tej zmianie nie mierzono.
- Przed v286: arena i stół nie leczą, ani w Przygodzie, ani w Egzaminie, ani w wyzwaniu dnia. Całe życie wraca po pokonaniu bossa krainy; w Egzaminie krainą jest jeden egzamin. Odświeżenie strony i wyjście do menu nie leczą. Pilnuje tego `robocze/boty/leczenie.mjs`.
- Moje wybory: **po śmierci w Przygodzie wraca się do ostatniego stołu z całym życiem** (bez tego można by utknąć z jednym punktem), poprawka w Egzaminie też zaczyna z całym; czary, postacie i rzeczy, które leczą w walce (śmierć, Mogiłka, Czerwona kropla, Łza feniksa), zostają; klejnot życia dokłada życie od razu.
- Opisy, które mówiły o leczeniu po arenie, zmienione: Słońce daje „czary są mocniejsze, gdy masz mało życia” (`ranny: 40`), wada Mogiłki to samo „Każdy cios boli 2 razy mocniej”, a we dwóch las daje szybszy chód, a cmentarz szybszych wrogów.
- Pomiar Przygody (boty, 12 biegów, wobec v271), porażki na krainę: autor 0,3 → 0,9, średni 2,2 → 5,6, dziecko 10 → 13, mistrz 0. Do bossa dochodzi się teraz średnio z połową życia (autor) albo z jedną trzecią (średni).

**Reszta v274 (życzenia autora z 2027-01-01):**
- Statystyki w pauzie i u kupca to liczby (życie 12, reszta od 0%), bez klejnotów: `ileStat` w `rzeczy.js`, `wierszS` w `kupcy.js`.
- Liczby zadanych obrażeń w kolorze żywiołu, znikają po 0,6 s (`liczby.js`); wyłącznik w opcjach, zapis `fig_liczby`.
- Na malowanym stole nie ma kości z obrazka, kiedy gracz jeszcze swoich nie rzucił (`naPlanszy` w `stol.js`).
- Po powrocie do gry (i po śmierci) droga od użytego stołu jest otwarta od razu, a do stołu można podejść jeszcze raz.
- Szop zbiera wszystkie monety, także w czasie walki, i omija czerwone pola (`ruszSzopa`).
- Rzecz u kupca zawsze kosztuje 10 żetonów, a za zdjętą oddaje **monety**, nie żetony: tyle, ile kosztuje u niego jedna gra (`cenaGry`).
- Trudność po zmianie leczenia: potwory na arenach Przygody o 16% wolniejsze (`TRUDNE.arena`), w zwykłym Egzaminie tempo .8, .82, potem .86 (`LZEJ_A`). Bossów i siły ciosów nie ruszano.
- Pomiar Egzaminu z tym tempem (40 biegów): mistrz zdaje zwykle 10 egzaminów, z poprawką 12; gracz dopasowany do autora 2, z poprawką 4.

**v275 (życzenia autora z 2027-01-01):**
- **Liczby przy różdżkach i runach** (`ile.js`), w kolorze żywiołu, takim jak liczby w walce: stół i pauza. Biorą się z tych samych wzorów co walka (`moc` z `podglad`), rosną z poziomem miejsca, krainą i rzeczami. Comba i czar ze środka jeszcze liczb nie mają. Zmiana wzoru w `dodatki`/`dodatkiNowe` wymaga zmiany w `ileRuny`; pilnuje `boty/v275.mjs`.
- Ogień, trucizna i śmierć: jedna liczba rośnie przez sekundę i kończy na tym, co mówi opis („6 obrażeń na sekundę”). Dlatego rany od nich wypadają równo co pół sekundy.
- **Bestiariusz** (`bestia.js`) w pauzie: 50 potworów z 12 krain, życie, obrażenia i najwyżej dwa zdania żartu. Nieznany jest cieniem i odkrywa się przy spotkaniu (`fig_bestie`), „Testy” pokazują wszystkich. Nowy potwór albo nowa liczba życia w `M` musi trafić też do `SPIS`. Od v279 to stara księga (makieta B autora): strona na krainę, zakładki krain z prawej, przesunięcie palcem to następna kraina, otwiera się tam, gdzie jest mag. Strona i obrót czekają, aż wszystkie jej obrazki są gotowe (`gotowa`, `czekaj`), w pamięci zostają ta strona i dwie obok. Tła `g/be_<kraina>.webp` robi `robocze/grafiki/bestiariusz_tla.py` z rekwizytów gry; nowy potwór potrzebuje też wpisu w `POD` (podstawka: środek, szerokość, proporcja obrazka), nowa kraina tła i ikonki w `eg_krainy12`. Sprawdza `bestiariusz.mjs`.
- **v276:** książka bestiariusza stoi w dolnym rzędzie pauzy (`ik_bestia`), bo po lewej u góry zasłaniała rzecz na stół; `v275.mjs` sprawdza, że w pauzie żaden guzik nie wchodzi na inny. **Pergamin nigdy nie ma ćwieków po bokach** (autor 2027-01-01).
- **v277 (autor, 2027-01-01).** Rzecz na stół (`#sk_rzecz`) jest guzikiem między „W drogę” a kółkiem; stuknięta mówi, co robi. Wyłącznik liczb obrażeń to ikonka `ik_liczby` obok języka. Liczby w walce i w opisach są mniejsze, obrys cienki, na pergaminie ciemniejszy odcień koloru żywiołu i bez obrysu.
  Dźwięk po powrocie do Safari: na telefonach Apple pierwsze puszczenie palca po powrocie stawia dźwięk od nowa (`wrociDzwiek`, `odNowaDzwiek`, `Muzyka.zapomnij`), gdzie indziej tylko wtedy, gdy zegar dźwięku stoi. Nie sprawdzone na prawdziwym iPhonie. Logo: telefon w tle czyści płótna, więc warstwy logo powstają po powrocie od nowa, a zgubiony plik pobiera się jeszcze raz (`logo.js`).
  Bestiariusz mówi, co znaczy znak nad głową bossa (`ZNACZY` w `bestia.js`); nowy boss z tarczą musi tam mieć wpis. Sprawdza to `v277.mjs`.
- **v278 (autor, 2027-01-01).**
  **W każdej Przygodzie jest inne 6 żywiołów z 10** („żeby było jakieś urozmaicenie, jakby ktoś chciał zagrać kilka”): `zywiolyG` w `kosci.js` losuje szóstkę, z której da się złożyć co najmniej 6 comb na 5 różdżkach, najwyżej 4 wspólne z poprzednią i inna różdżka na start (`PDR.zst`). Pierwsza Przygoda w życiu ma stałą, najbogatszą szóstkę i ogień. Egzamin, demo i miejsca testowe bez zmian (7 żywiołów maga).
  **Po Kolosie na jego arenie wyrasta portal** (`portal.js`) i przenosi do mrocznego lasu, pod Wieżę: „nie ma sensu, że ona jest tu powtórzona”. Portal ma być animowany (autor): łuk wyrasta z ziemi, znaki zapalają się po kolei, wir się kręci i wciąga iskry, mag wskakuje, wir zakrywa ekran, a w lesie portal się zapada. `PDR.las` mówi, że ostatnie miejsce stoi na kaflach lasu (`krW`). Kto zamknie grę po Kolosie, wraca od razu do lasu.
- **Dźwięki wybrane przez autora (2027-01-01, `dzwieki.js`).** Ze strony do odsłuchu wybrał 70 z 70: 21 zostało po staremu (`DZW` w `gra.js` i pliki krain), 39 jest nowych, 10 zrobionych od nowa według jego uwag (prąd, lód, sam plusk, ciągła nić śmierci, prawdziwy wybuch, łamanie patyka, ludzki wdech, cichszy pomruk, gryzienie). Nowe są nagraniami liczonymi raz w przeglądarce, z głośnością już wyrównaną do starych, więc nie ma ich w `WZM`. `Dzwieki.tabela` wygrywa z `dzwieki` z plików krain. Nić śmierci to jedno kółko, które włącza i wycisza `Dzwieki.promien()` w `petla`; `dzw('smierc')` zostało tylko dla kości, kryształów i czarów. Te dziesięć autor wybrał w drugiej rundzie tego samego dnia i od v280 są w grze: piorun 3 (buczy), sople 1, woda 1, nić śmierci 1, wybuch ognia 3 (grzmot), figurka pęka 2 (gałąź), rozpada się 2 (trzy trzaski), zaraz kichnie 2 („a… a…”), warczenie 1, mlaskanie 1. Wybór dźwięków jest zamknięty.
- **v279, bossowie (autor, 2027-01-01):** „Bossowie mają atakować co maksymalnie 4 sekundy, najlepiej 3. Ich szybkość ma być około 70-90% prędkości maga. Wszędzie.”
  Liczby stoją w `SZEFY` w `krainy.js`: szybkość `v`, krok, postój, co ile sekund zaczyna atak `co`. Krainy, Egzamin ani dźwignie już ich nie zmieniają; `tempo` u bossa to tylko szybkość pocisków. Golem w lesie też jest bossem.
  Żeby gra nie zrobiła się przez to 2–5 razy trudniejsza: boss staje krok przed magiem i nie wpada na niego (`bl`), czerwone pole widać dłużej (`ost`), w wachlarzu kul są przerwy (`gub`), dotyk bossa liczy się z bliższa, golem ma .68 życia, królowa .82.
  Wyjątki: atak, który sam trwa długo i cały czas bije (zegar Kolosa 9 s, rzędy Smoka, przelot Mola), nie jest przerywany, następny zaczyna się najdalej 2,3 s po jego końcu.
  Pilnuje tego `robocze/boty/bossowie.mjs` (każdy boss Przygody i Egzaminu, obie połowy życia).
- **v282: Mroczny las bez fioletu** (autor wybrał makietę J2 „mix jesienny”, `robocze/makiety/las_kolory1.jpg`): brązowe pnie, liście miedziane, bordowe, musztardowe i oliwkowe, tak samo ciemno. Wszystkie barwy stoją w `LASK` w `barwy.js`; `LASK = null` przywraca fioletowy las (L1b). Obrazki malowane (menu, tablica krainy, bestiariusz) bez zmian.
  Ikonka liczb dmg w opcjach (`ik_liczby`) to miecz w dół z iskrami: autor wybrał D1 z `robocze/makiety/ikona_dmg.jpg`.
- **v281 (autor, 2027-01-01).**
  **Skróty: po polsku „obr” i „obr/s”, po angielsku „dmg” i „dps”.** Tylko w opcjach, przy wyłączniku liczb, jest całe słowo „Obrażenia” (autor: „w ustawieniach nie ma być dmg, w polskim języku w pozostałych miejscach używaj OBR itp.”). Różdżka ognia podaje też dmg wybuchu (`Ile.robi`).
  **Nad arenami nie stoi żadna wielka rzecz** („usuń te grafiki z góry aren, gracze myślą, że mogą w nie wejść”): `WIELKIE = 0` w `areny.js` wyłącza `ar_*_0` i ozdoby polan `l_x1`–`l_x6`. Podłogi i drobne rzeczy wyglądów zostają. Nie dodawać nad areną niczego, co wygląda na wejście.
  **Golem pęka na dwa** („niech nie daje złota, jak się rozbija na 2 małe, niech będzie animacja”): `krokPodzialu`, `rysPodzial` w `gra.js`. Duży nie złocieje i nie daje monet, jego monety są w małych golemach, więc suma się nie zmieniła.
  Różdżka maga w pauzie jest wczytana wcześniej (`rozdzkiP` w `zaraz.js`); z pauzy zniknął napis o kupcach.
  Sprawdzona, niezmieniona szybkość ropuch i grzybów: patrz raport w rozmowie; w lesie chodzą mniej więcej 2–3 razy wolniej niż przed v239 (`TRUDNE` w `krainy.js`).
- **v292 (autor, 2027-01-01):** przełącznik „Testy” widać od razu w ustawieniach pełnej wersji („do wersji nie demo pokaż przełącznik testy w ustawienia”); odsłanianie pięcioma dotknięciami usunięte. Strona z animacjami ataków: `robocze/ataki/`.
- **v291 (autor, 2027-01-01):**
  **Rynna od ulepszonej runy też jest ulepszona**: „niech rura, która idzie, animacja od niej do różdżki, też będzie ulepszona”. Ten sam metal co oprawa runy: siła II mosiądz (`sk_rynna2`), III złoto z bursztynami (`sk_rynna3`, robi je `robocze/grafiki/rynny.py`), szersza, płyn szybszy, a do różdżki biegnie światło (`drogi` w `stol.js`).
  **Gra niedźwiedzia o 15% łatwiejsza**: niedźwiedź 15% dłużej śpi i się budzi, a krócej patrzy (`LZEJ` w `kupcy.js`). Pomiar botem (`gry.js`, po 150 gier): średni gracz wynosił ok. 7 żetonów, teraz ok. 11, słaby bez zmian (ok. 8), dobry 12 z 12.
  **Liście po stworkach z różdżki natury** znikają 2 sekundy po upadku (`LISC_LEZY` w `podroz.js`).
- **v290 (autor, 2027-01-01):**
  **Brzeg bagna kończy się tam, gdzie da się stanąć**: „Czemu nie mogę po tej trawie na dole chodzić”, „kres areny, czyli linia brzegowa, sugeruje graczowi, że może chodzić po niej”. Błoto za kaflami miało do 54 jednostek i wyglądało jak trawa, a w przerwie między areną i jej ścieżką zlewało się w jeden ląd. Teraz linia wody leży 1–10 jednostek za kaflem (`szer` w `woda.js`), tylko kąty między kaflami są zaokrąglone. Zasada dla każdej krainy: nic, co wygląda na ląd, nie może leżeć tam, gdzie mag nie wejdzie. Lodowa jaskinia ma lód trochę szerszy niż pole chodzenia (ok. 20 jednostek), nieruszona.
  **Słabsza poświata** złotych potworów (o połowę, `gra.js`, `f.zl`) i runy leżącej na ziemi, czyli ognia na początku Przygody (`rysPodroz`).
- **Do wyboru autora (2027-01-01), nic z tego nie jest zbudowane:**
  - „Daj mi pomysły na inne systemy niż te, że dostajesz 3 gotowe kostki i wybierasz 2”: `robocze/makiety/kosci_system_A.jpg` (1 dwie drogi, 2 złóż kość, 3 łup z potworów, 4 poświęć jedną, 5 jeszcze jedna fala) i `kosci_system_B.jpg` (6 kopnij kość, 7 wybierz combo, 8 targ szopa, 9 weź rząd, 10 kość dojrzewa). Polecane 4: ta sama chwila w grze, mała zmiana, a odrzucona kość też coś daje. Małe zmiany: 4, 10; małe do średnich: 7, 9; średnie: 2, 5, 6, 8; duże: 1, 3;
  - Oko cyklonu delikatniejsze: O1 cienki wiatr (polecane), O2 deszczowy krąg, O3 strzępki chmur na stronie z animacjami wszystkich ataków i comb `robocze/ataki/` (2027-01-01); kod rysowania, obrazki i zmiany w `reakcje.js` czekają w `robocze/ataki_kod/`. Przy nagrywaniu wyszło: Trujący tuman trzyma się najbliższego wroga, a opis mówi „idzie tam, gdzie ty”; liczba przy Świetle pojawia się ok. 0,3 s przed gwiazdą; Światło III prawie nie wygląda na szersze;
  - sklep, „oddzielić kupowanie statystyk od itemów za tokeny”: makiety `robocze/makiety/sklep_podzial1.jpg`–`sklep_podzial4.jpg`: K1 dwa guziki za monety, K2 dwie strefy (polecane), K3 pasek czterech statystyk, K4 szop sprzedaje, K5 zakładki, K6 koło losuje statystykę do kupna (`sklep_kolo.jpg`, prośba autora 2027-01-01: kręcenie za darmo, raz na wizytę, cena znana, można nie kupić; za monety nigdy się nie losuje, a wygląd koła fortuny trzeba uczciwie zgłosić w ankiecie wiekowej sklepów). Zamiast koła, „żeby nie kojarzyło się z hazardem” (`sklep_bez_kola1.jpg`, `sklep_bez_kola2.jpg`): K7 szop wyciąga z worka dwie statystyki, bierzesz jedną (polecane), K8 cztery mikstury do wyboru, K9 każdy kupiec sprzedaje swoją statystykę, K10 drzewko z owocami w znanej kolejności. Autor potem: „pomyśl jeszcze coś innego”, więc poza półką sklepu (`statystyki_inaczej1.jpg`, `statystyki_inaczej2.jpg`): K11 cztery posągi na spokojnym miejscu drogi, podchodzisz i monety same wpadają do misy (polecane), K12 awans: zebrane monety napełniają pasek i wybierasz jedną z dwóch statystyk, monety zostają, K13 zupa ropuchy: przeciągasz składnik do kotła, K14 osobny ekran z magiem i czterema ulepszeniami. Obrazki posągów i drzewka: `robocze/grafiki/posagi/`. Na makietach brak napisu „Zostały 3 gry”: przy budowie musi wrócić;
  - osiągnięcia: gablota z figurkami (ok. 20 na czterech półkach), nagrody tylko w wyglądzie (polecane), ewentualnie jedna mała pamiątka na start; odradzone życie, obr i monety.
- **v289 (autor, 2027-01-01): „Z bossa wypada złota kostka, niech od razu wpada do kubka, i pozwól graczowi 2 z 3 szarych kostek wybrać”**: w każdej krainie Przygody tak samo (`BOSS_ILE`, `BOSS_Z` w `kosci.js`), złota leży 0,75 s (`SAMA` w `zdobycz.js`) i leci sama, licznik na kubku liczy tylko szare. W Egzaminie boss daje dalej samą złotą, też wpada sama. Kości nie spadają już pod kubek.
- **v288 (autor, 2027-01-01): „Zmniejsz o 30% długość dashu grzyba”**: `krocej: .7` przy grzybie w `M`, liczone w `chodz` po dolnej granicy szybkości. Żeby grzyb dalej szedł średnio z 50% szybkości maga, krócej stoi między zrywami.
- **v287 (autor, 2027-01-01): „Zmniejsz minimalną szybkość przeciwników z 60 na 50”**: `NAJWOLNIEJ = .5`. Reszta zasad z v283 (niżej) bez zmian.
- **v283, szybkość potworów (autor, 2027-01-01):** „Potwory muszą mieć conajmniej 60% prędkości podstawowej maga.” `chodz` i `NAJWOLNIEJ` w `krainy.js`: każdy zwykły potwór, we wszystkich krainach i w Egzaminie, także przy `TRUDNE.tempo` poniżej 1. Zmienia się krok i postój, nie tempo ataków. Topielec chodzi po swojemu (stoi, nurkuje i płynie 93%). Bez testów i bez balansu na życzenie autora; przy następnym balansie dolna granica zostaje.
- **v284, pociski wrogów (autor, 2027-01-01):** „Zwiększ szybkość pocisków o 15 punktów procentowych”. `KUL_PLUS` w `krainy.js`, dodawane na końcu w `kulka` i przy piłce foki, więc każdy pocisk zyskuje tyle samo, 15% szybkości maga, także u bossów i w Egzaminie.
- **v285 (autor, 2027-01-01):**
  - Lis ma w grze własne cylindry (`g/ps_kapelusz.webp`), w kolorach cylindra z jego głowy: „czerwony kapelusz na czerwonym tle źle wygląda”. Kapelusz maga (`ki_`) nie służy już do tej gry; na figurce `ps_lis` stoją te same cylindry.
  - Gra lisa jest trudniejsza („zrób tę grę trochę trudniejszą”): zamian `6 + 2 × runda + kraina`, jedna trwa od 0,5 do 0,28 s. Żeton dalej leży tam, gdzie gracz go widział.
  - Nowa różdżka nie pojawia się nagle: na arenie przez 2,1 s zbiera się światło, potem wybucha i dopiero wtedy ją widać (`Nowa.naMapie` w `tablica.js`; czeka, aż mag będzie blisko). Okno po podniesieniu zaczyna się krótkim wybuchem światła.
  - Światło stołu z kośćmi: jedna miękka, słaba poświata (`cieplo` w `stol.js`), bez blasku ogniska. Autor: „za mocne i brzydko wygląda”.
- **v279, bestiariusz to stara księga** (autor wybrał makietę B): jedna strona na krainę z obrazem w ramce (`g/be_*`), zakładki krain po prawej, kartka się obraca, przesunięcie palcem zmienia krainę. Test `bestiariusz.mjs`.
- **v279, pierwsze otwarcie gry** (autor: „jak otwieram grę na świeżym urządzeniu, to jest kilka wnerwiających bugów”): `zaraz.js` po starcie dociąga i dekoduje obrazki ekranów po kolei, ekran pokazuje się dopiero cały (najwyżej po 2 s), a guzik od razu wygląda na wciśnięty. Strony prywatności i muzyki ładują czcionki z tym samym podpisem co gra. Test `pierwsze.mjs`. **Nowy ekran z obrazkami trzeba dopisać w `zaraz.js`.**

## 2. Jak pracować z autorem

- **Szybko (autor, 2026-12-29: „zrób wszystkie punkty do przyspieszenia”):** jedno `robocze/pub.sh` w tle robi wszystko: testy naraz (ok. minuty), wysłanie i porównanie strony. Zbierać kilka zmian w jedną publikację. Wiadomości przysłane w trakcie pracy dołączać do tego, co się robi, a nie robić po kolei osobnych publikacji.

- **Publikować od razu, autor testuje sam.** Jego słowa: „Ja będę testował ty jak najszybciej wrzucaj na strone. Nie testuj, daj mi jak najszybciej do sprawdzenia”. Mimo to po każdej zmianie w JS otworzyć grę raz przed wypchnięciem (v56 poszła z błędem skryptu) i uczciwie napisać, czego nie sprawdzono.
- Autor gra na iPhonie w Safari, w pionie, około 440×798 punktów.
- Odpowiedzi po polsku, krótko i prosto, bez zakładania płci.
- Większe zmiany wyglądu albo zasad najpierw jako makiety do wyboru z numerami, najlepiej z polecaną wersją. Szkic mechaniki może być brzydki, ale ważnych rzeczy nie rysować wektorem.
- Zmian balansu, o których autor nie zdecydował, nie wprowadzać po cichu.

## 3. Gra w skrócie

**Podróż** (kampania): 5 krain w kolejności Mroczny las, Mgliste bagno, Lodowa jaskinia, Stary cmentarz, Świątynia gwiazd, potem powrót do Wieży. Dziesięć żywiołów: ogień, piorun, natura, zimno, woda, trucizna, światło, śmierć, kamień, wiatr.

- **Trzy różdżki i trzy kości run między nimi.** Różdżka daje tylko rodzaj pocisku, efekty (podpalanie, mróz, leczenie, odpychanie) daje wyłącznie runa obok.
- **Combo** = żywioł w różdżce i dwie konkretne runy obok. Każda różdżka ma 2 comba (razem 20), każde z własną mechaniką, około 1,5 raza mocniejsze od zwykłej różdżki.
- **Stół z kośćmi**: rzut wszystkimi kośćmi z kubka, jeden darmowy przerzut, kości się otwierają, żywioły wskakują na półkę, dwa takie same łączy się palcem, a potem wkłada do różdżek i run (rozdział 1a). Do v217 malowało się ścianki i biło młotem; tego już nie ma.
- **Siedmiu kupców** w losowej kolejności, każdy ze swoją minigrą. Złoto płaci za grę, w grze zbiera się żetony, za żetony bierze się rzeczy z półki. Rzeczy się nie łączą: nowa zastępuje starą (rozdział 1b).
  - **v279, lis, sroka i krasnolud nie mogą przypominać hazardu** (autor, 2027-01-01: „Wszystkie 3 zlagodzic”; chodzi o oceny PEGI, Apple i Google dla dzieci). Zasady dla tych gier, także przy następnych zmianach:
    - pole `pewny` w `KUPCY`: **1 żeton jest za samą grę**. Leży w zapisie (`st.bank`) od razu po zapłaceniu, więc nie przepada, gdy gracz wyjdzie albo zamknie grę; oddaje go najbliższy otwarty kupiec. Pozostałe cztery gry mogą dać 0, jak dotąd.
    - nie ma „zabieram albo gram o więcej”, pudło niczego nie zabiera, wynik nie zależy od losu, którego gracz nie widzi.
    - **Lis, „Trzy kapelusze”**: 3 rundy (1, 1 i 2 żetony). Żeton widać, potem chowa się pod kapeluszem (`ps_kapelusz`) i zawsze leży tam, gdzie gracz go widział. Zamian jest `6 + 2 × runda + kraina`, jedna trwa od 0,5 do 0,28 s (od v285) (w Egzaminie zamiast krainy numer egzaminu). Figurka `ps_lis` ma na stoliku kapelusze zamiast kubków (sklejona z obrazków gry), poprzednia: `robocze/obrazy/ps_lis_z_kubkami.webp`.
    - **Sroka, „Traf w zielone”**: zawsze 5 prób, za trafienie 1, 1, 1, 1 i 2 żetony.
    - **Krasnolud, „Spychacz kamieni”**: na stole drobne kamienie i żetony, monet i zielonego sukna nie ma. Gracz ma 14 dużych kamieni, prowadzi kamień palcem i puszcza. Kamień ląduje zawsze w jednej linii: gdy deska jest cofnięta, spycha to, co leży pod nim, a od wysuniętej się odbija. Nie ma worków po bokach: co spadnie, jest gracza.
    - Ile żetonów daje gra (boty słaby / średni / dobry): lis 3,0 / 4,5 / 6,0 → 4,2 / 4,6 / 4,8; sroka 3,9 / 5,0 / 6,2 → 4,5 / 5,5 / 6,3; krasnolud 6,8 / 7,0 / 6,6 → 4,0 / 6,2 / 8,9 (przedtem celowanie nic tam nie dawało). „Przed” u lisa i sroki to średnia z tego, gdzie gracz przestaje. To, jak często człowiek gubi kapelusz, jest wymyślone. Test: `gry79.mjs`.
- **Rzeczy**: 24 do noszenia i 3 na stół z kośćmi, cztery statystyki (rozdział 1b).
- **Bossowie** od połowy życia wchodzą w drugą fazę: chodzą trochę szybciej (+10 punktów, najwyżej 90% prędkości maga) i mają dodatkowy atak.

**Egzamin** (szybka gra, otwiera się po Podróży albo przy włączonych testach):

- 14 postaci, każda z zaletą i silną wadą (`POSTACIE`); cztery ostatnie mają własne mechaniki w `magowie.js`:
  - Żarosław: na początku siwa broda i zero stopni żaru; każdy atak głównej różdżki (tej w ustach, combo też się liczy) daje 1 stopień, najwyżej 15, każdy to +5% obrażeń (razem +75%); gdy przez 3 s nie atakuje żadną różdżką, traci 1 stopień i tak co 3 s, także w drodze między arenami; zabici wrogowie i ciosy nic nie zmieniają; kolor brody zależy od stopni (siwa, ruda schodzi od góry, potem coraz mocniej się żarzy);
  - Sztormir: w walce rosną mu rude włosy (10 s, trzy etapy), a potem zeskakują z głowy i 9 s biją wrogów jako potworek (`kudlacz`, chodzi jak duszek różdżki natury); cios kasuje włosy, gdy potworek walczy, włosy nie rosną;
  - Neonidas: co 12 s walki 3 s disco: wrogowie tańczą i nie atakują, on też nie czaruje; gra wtedy jego własna muzyka (`muz/disco.m4a`, cztery części po kolei), a zwykła milknie;
  - Rąbisław: co dziesiąty czar ścina drzewo, które pada na wrogów; może przygnieść i jego (przy stole nie rani);
- **start: jedna różdżka i trzy kości** (autor, 2026-12-30: „Zrób tak żeby mag zaczynał z 1 różdżka i 3 kosciami”, v249). Mag zaczyna z jedną pełną różdżką, tą w ustach, a dwie w rękach są puste, choć ich miejsca na stole są od razu otwarte. Na pierwszy stół czekają trzy zwykłe kości, każda z innym głównym żywiołem, z ziarna biegu, więc odświeżenie ich nie zmienia; lecą razem, z jednym darmowym przerzutem, jak w Przygodzie. Puste różdżki zapełnia tylko gracz: stół nic do nich sam nie wkłada, także po odświeżeniu strony w chwili, gdy wszystko jest zdjęte (`Kosci.uzbroj` działa w Egzaminie dopiero za użytym stołem). „Ułóż” z księgi też rusza tu samo combo, a reszta żywiołów zostaje na półce; w Przygodzie i w wyzwaniu dnia dalej wkłada ją do pustych różdżek (`Kosci.uloz`). Znacznik nowego startu to `egz.r1`; zapis sprzed v245 go nie ma i gra dalej po staremu. To, co mag dostaje, jest w `nowy` w `egzamin.js` (`P.r1`, `KOSCI_E`). Moje wybory: żywioł tej jednej różdżki to pierwszy z trzech żywiołów postaci w `POSTACIE` (Mogiłka: śmierć, bo o niej mówi jej zaleta; Blefomir losowy), a losowe combo Bulgota dostaje zawsze różdżka, w której jest żywioł. Karta postaci pokazuje jedną różdżkę i resztę jej żywiołów, **bez znaczków trzech kości** (autor, 2026-12-30: „Usuń z egzaminu przy opisie postaci znaczki 3 kości”). Poprawka pierwszego egzaminu oddaje ten sam start. We dwóch jest tak samo. **Wyzwanie dnia zaczyna się po staremu** (pełne różdżki i jedna kość), bo jego zasady mają być przerobione osobno. Test: `robocze/boty/start_egz.mjs`. Zmierzone, ale nic nie wyrównywane (całe egzaminy botem, który ginie i sam kładzie żywioły po jednym; 14 postaci po 15 biegów na tych samych ziarnach, przed > po): gracz jak autor zdaje pierwszy egzamin w 69% > 64% biegów i zdaje w biegu średnio 2,3 > 2,1 egzaminu, średni gracz 36% > 27% i 0,6 > 0,4. Pierwsza arena trwa tyle samo (zawsze do 40 s) i pada na niej tylu samo wrogów (32 > 32 i 29 > 29).
- **komisja rzuca kośćmi** (`komisja.js`, ekran `rzut` w `egzamin.js`): kraina, potwory, boss, rodzaj walki. Gracz raz na egzamin, za darmo, przerzuca dowolne z nich. Potem stół z runami, dwie areny na czas (po 40 s), kupiec i boss;
- **bieg to najwyżej 10 egzaminów**. Na każdym następnym dochodzi jedna rzecz (`NOWOSCI`): 2. kość potworów, 3. łatwa klątwa (d12), 4. druga kość bossów, 5. dwie złote ścianki na kościach potworów, 6. kość potworów, 7. łatwa klątwa, 8. druga kość walki, 9. i 10. po jednej najgorszej klątwie (d4). Nową klątwę też można przerzucić, starsze zostają;
- **kości potworów** (v214): każda ma na ściankach potwory z jednej krainy, więc pięć pierwszych daje po jednym wrogu z każdej, a szósta i siódma losują z kolejnych krain. Ten sam potwór nie wypada dwa razy. Jedna kość to jeden wróg w każdej fali, a złota ścianka to złoty wróg. Dawny zapis ze wspólną szóstką ścianek dalej się wczytuje (`Kom.dawny`);
- **kraina** wypada jedna z dwunastu, każda tak samo często: pięć z Przygody i siedem nowych (v251, `KRAJE_N`). Nowa przychodzi ze swoją mechaniką, muzyką, trzema potworami (wypadają od razu na trzech pierwszych kościach; pozostałe kości są ze starych krain) i bossem (na pierwszej kości bossa). Potwory i boss nowej krainy żyją tylko u siebie: przerzucona kość daje gościa ze starej krainy, a przerzucona kraina zabiera ze sobą te trzy kości i bossa. Zaletą i wadą nowej krainy jest jej mechanika, bez żadnych innych efektów. **We dwóch wypada tylko pięć starych**, bo mechaniki nowych losuje i liczy każdy telefon sam; żeby je tam dać, gospodarz musiałby wysyłać ich stan;
- stara **kraina** ma zaletę i wadę (`KRAJE`): las leczy po arenie, ale skraca zasięg; bagno spowalnia wrogów i maga; jaskinia daje 40% więcej monet, ale wrogowie mają więcej życia; cmentarz wzmacnia czary, ale nie wraca tam życie (obie cechy o leczeniu zmienione w v274, patrz 1i); świątynia przyspiesza czary i pociski wrogów;
- **rodzaj walki** (`RODZAJE`) działa tylko na arenach, nie na bossa: horda, olbrzymy, pośpiech, nieumarli, pancerze, pojedynek;
- **arena na czas** (`Kom.krokA`): nowi wrogowie wchodzą, gdy zostanie najwyżej jedna trzecia fali (na dwóch pierwszych egzaminach, gdy padną wszyscy). Po czasie reszta znika i nie płaci. Klepsydra stoi w miejscu paska drogi;
- **sklep** stoi osobno między arenami a bossem; gier jest tyle, na ile starczy monet, a każda kosztuje 100 (`CENA_EGZ` w `kupcy.js`, autor 2026-12-29: „gry około 100, a z dwóch aren łatwo mam 300”; wcześniej było 26 i 4 więcej z każdym egzaminem). Wyzwanie dnia ma stare ceny;
- **oceny** (`OCENY`): 1 za zero zdanych, potem 2, 2+, 3, 3+, 4, 4+, 5, 5+, 6 i 6+ za wszystkie 10. Ranking (`fig_rank2`) układa się według oceny, a przy tej samej według zarobionych monet;
- **poprawka**: raz na bieg, po reklamie. Na razie to sekunda z szopem w teatrzyku (`reklama`). Przywraca stan sprzed oblanego egzaminu (`egz.kop`), ale z nowym rzutem i nowym stołem;
- **zapis**: odświeżenie strony wraca do początku walki z tym życiem, które mag miał (każdy cios się zapisuje), i bez monet z tej walki. Rzut komisji, przerzut i stół są z ziarna biegu, więc odświeżenie niczego nie zmienia. Oblany egzamin czeka na ekranie z poprawką;
- boty (72 biegi, `robocze/boty/egz.js`): pierwszy egzamin zdaje 9 biegów na 10, połowa kończy się przed czwartym, do dziesiątego dochodzi kilka na sto;
- **Ze znajomym** (v227): ten sam Egzamin we dwóch na dwóch telefonach, zasady i budowa w `robocze/KOOPERACJA.md`. Wrogów jest 2 razy więcej, każdy ma o 20% więcej życia, bossowie mają 250% życia; leżącego maga drugi podnosi, stojąc obok 2 sekundy; leżą obaj: oblany. Moje wybory do potwierdzenia: przerzut na zmianę, jedna poprawka dla obu, każdy ma swoje monety, stół i kupca, bez zapisu i rankingu;
- 50 wyzwań dnia (`WYZWANIA`) ma nadal dawne zasady: 3 biomy z cechą (`CECHY`), w każdym stół, trzy areny i boss, liczą się punkty; każde ma 2–4 stałe klątwy i osobny zapis;

Moje wybory, których autor jeszcze nie potwierdził: treść klątw, cech biomów i wyzwań, ceny u kupców, żetony, kolejność lekcji przy stołach.

## 4. Decyzje autora, których nie cofać

**Mechanika**

- Kości się rzuca, nigdy nie obraca na wybraną ściankę.
- Potwory zawsze spadają daleko od maga, a miejsce pokazuje **czerwony krąg z krzyżykiem**, 0,6 s przed spadnięciem (autor, 2026-12-30: „resp przeciwnika powinien mieć czerwony indykator”; przedtem blada kreda). Krzyżyk jest mój: odróżnia lądowanie od czerwonego znaku ciosu, który zamalowuje się od środka. Robią to `gdzieSpadnie` i `pilnujSladu` w `gra.js`: gdy mag podejdzie do kręgu, krąg przenosi się gdzie indziej. Nikt nie ląduje też tuż pod magiem, bo w locie zasłaniałby go sobą.
- Potwór nie ginie zaraz po pojawieniu się (autor, 2026-12-29): przez 0,55 s po wylądowaniu (`NOWY`, pole `w.nowy`) nic go nie trafia i on nikogo nie rusza.
- Każde combo to własna mechanika, nie suma dwóch efektów run.
- Ulepszenie wzmacnia to, co jest (większy wybuch, więcej sopli), nie dodaje nowego efektu.
- Bez darmowych rzeczy na początku krain i bez darmowego kapelusza na bagnie.
- Sztormir jest łysy i nigdy nie nosi nakryć głowy, więc nie dostaje rzeczy na kapelusz (`LYSI`).
- Umiejętność Sztormira wynika z łysej głowy: rude włosy zamieniają się w pomocnika. Dawny rozpęd od chodzenia autor odrzucił (2026-12-28).
- Twarze magów są kreskówkowe, nigdy fotograficzne (autor, 2026-12-29, od v213): Żarosław w wersji C (kapelusz naciągnięty na oczy, wielka broda, nos w kolorze skóry, nie czerwony), Sztormir w wersji S6 (od v240; przedtem A z wyraźnym nosem), Neonidas w wersji N3 i Rąbisław w wersji R2 (od v240). Główny mag ma w Egzaminie opis „Zaraził kichaniem innych magów” (życzenie autora).
- Twarz Rąbisława ma być malowana, nie fotograficzna; głowa Sztormira ma naturalny kształt, nie „żarówkę” (2026-12-28).
- (Do v217 były farby: tyle, ile run, minus 2, najwyżej 6. Od v218 nie ma malowania.)
- W księdze comb zaznaczone są wszystkie comba, które da się teraz ułożyć z żywiołów w gniazdach i na półce: złoty pergamin na górze listy, reszta w cieniu (2026-12-28, od v218 `Kosci.mozliwe`). Dotknięcie złotego układa je samo (`Kosci.uloz`).
- Gracz nie musi robić pierwszego możliwego comba (2026-12-28).
- Combo na ulepszonym miejscu różdżki zyskuje tyle samo co zwykła różdżka jego żywiołu (2026-12-28, tabela `ZYSK` w `reakcje.js`, zmierzona w walce z grupą i z jednym wrogiem). Średnio 1,5 raza na 1. poziomie i 2,2 raza na 2.; wcześniej comba miały 1,3 i 1,55. Po zmianie dodatków zwykłej różdżki (`moc` w `gra.js`) trzeba zmierzyć `ZYSK` od nowa. 
- Przy pierwszym złotym potworze szop mówi, że jest silniejszy, ale da więcej złota (2026-12-28). Raz na Podróż (`PDR.zlo`); w Egzaminie tylko temu, kto złotego jeszcze nie widział (`fig_zloty`).
- Żarosław od v201 (autor, 2026-12-28): domyślnie siwa broda, każdy atak głównej różdżki = 1 stopień (najwyżej 15), każdy +5% obrażeń, bez ataku -1 stopień co 3 s, kolor brody zależy od stopni. Zastępuje dawne zasady (premia za zabitych, cios gasi żar, siwienie do -20%). Mój wybór: główna różdżka to ta w ustach, śmierć (rani bez przerwy) daje stopień najwyżej co 0,6 s, ruda schodzi od góry, a broda gaśnie też w drodze. Odrzucone wcześniej: cienkie siwe włoski i osobne kosmyki.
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
- Przy stole jest zawsze jeden duży złoty guzik; „Na pewno?” pyta tylko wtedy, gdy zostało puste gniazdo, a na półce leżą żywioły.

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
- W Egzaminie już przy pierwszym stole jest z czego układać: od v249 to trzy kości w kubku (dawniej trzy żywioły pod stołem, 2026-12-29; autor zobaczył trzy puste dołki i nie wiedział, czemu nic tam nie ma). W wyzwaniu dnia pierwszy stół nadal jest bez nich, bo tak mówią opisy wyzwań („Od drugiego biomu…”), ale puste dołki się nie rysują.
- W pauzie Egzaminu (i wyzwania dnia) jest przycisk „Klątwy” (autor, 2026-12-29): lista tego, co utrudnia grę. Mój wybór: obok klątw są na niej też cecha krainy i rodzaj walki, bo na dwóch pierwszych egzaminach klątw jeszcze nie ma (`Egz.klatwy`, `listaKl` w `opcje.js`). W Podróży przycisku nie ma.
- **Kości komisji to prawdziwe, animowane kości** (autor, 2026-12-28), moduł `bryly.js`: bryły odbijają się, przetaczają i lądują na wylosowanej ściance. **Rzuca nimi światło, nie mag z komisji i nie jego kubek** (autor, 2026-12-29: „użyj jakiegoś efektu na środku ekranu”): na środku otwiera się wir, kości w nim krążą, zbiegają się w jeden punkt i wystrzeliwują na swoje miejsca. Komisja tylko patrzy. Sześciany, a klątwa jest dwunastościanem albo czworościanem. Przy przerzucie wybrane kości wpadają do wiru, a reszta przygasa i przesuwa się na nowe miejsca. Napisu „Komisja czeka z kośćmi” ma nie być: bez oceny miejsce pod opisem postaci jest puste.
- **Dziesięć wyglądów aren** (autor, 2026-12-28: „Wszystkie 10” z makiet), moduł `areny.js`. Gdzie który stoi, to mój wybór: las 3 pień drwala, 6 obóz hordy, boss las w burzy; bagno 3, 6 i boss wyspa na bagnie; jaskinia 3, 6 i boss smok pod lodem; cmentarz 3, 6 i boss cmentarz przy pełni; świątynia 3 i 7 arena nad przepaścią, 5 i boss mapa gwiazd (od v229 cała świątynia unosi się na niebie, a te areny mają oprócz tego wielką rzecz u góry i mapę na ziemi). Egzamin: pierwsza arena jak wylosowana kraina (w lesie na zmianę pień i burza, w świątyni gwiazdy i przepaść), druga to obóz przy Hordzie, a poza tym co drugi egzamin stół do gry; boss zawsze w sali egzaminacyjnej. Wyzwanie dnia: druga arena jak kraina, boss w sali. Zmienia się tylko wygląd: kształt areny, przejścia i zasady walki są te same.
- **Za krawędzią mapy ma być luźno** (autor, 2026-12-29: „czy na mapach świątyni i cmentarza nie jest za dużo ruin za krawędzią mapy?”; z makiet wybrał: „cmentarz stare drzewo, a świątynia niebo, ale daj trochę więcej i dalej od końca mapy te latające elementy”). Cmentarz: drzewa, cyprysy, trawa i mało nagrobków, każda rzecz stoi osobno, a dalej robi się ciemno (`rz` w `krainy.js`, `OTO` w `areny.js`, `przerzedz` w `gra.js`). Świątynia: cała unosi się na nocnym niebie; skały, drzewka, kolumny i łuki wiszą osobno, najbliżej 30 od krawędzi, a pod skałą jeszcze dalej (`NIEBO` w `areny.js`, `WYSP` i `ODSUN` w `gra.js`). Mój wybór: w obu krainach nie ma już świec ani mis z ogniem za krawędzią (bez gęstych krzaków stałyby na widoku i wyglądały jak rzecz do użycia), z drzewa na cmentarzu zniknął zwisający sznur (przypominał szubienicę, a gracze mają po 12 lat), a wielka ruina z globusem dostała skałę od spodu. Obóz hordy, stół do gry i sala egzaminacyjna mają swoje otoczenie jak dotąd.
- **Dalej od krawędzi coraz gęściej i ciemniej** (autor, 2026-12-30: „na mapach poza krawędzią zrób, żeby elementy były gęściej, im dalej są od krawędzi mapy, i niech będą ciemniejsze, im dalej, może gradient wyciemniający”, v245): `skraj.js`, wszystkie krainy, także nowe. Tuż przy krawędzi zostaje luźno i jasno (reguła wyżej), a od około 120 jednostek `sadz` dokłada rzeczy coraz bliżej siebie. Jeden gradient (`gradient`) ściemnia razem ziemię i rzeczy do koloru `CIEMNE` danej krainy; nie do czerni, bo wtedy gęstości nie widać. Dalekie rzeczy (`q.da`) są namalowane na gotowej podłodze pod gradientem, więc w walce nic nie kosztują, a bliskie ściemnia `obraz`. Nowa kraina nic nie musi robić: rzeczy bierze z `Areny.lista` albo z `teren().gaszcz`. Arenom z własną podłogą (stół, sala komisji) nic się nie dokłada; każdy rząd rzeczy ma tam swoją ciemność (`areny.js`).
- **Rzeczy za krawędzią stoją w równej ścianie, nie luzem** (autor, 2026-12-30, ze zdjęciami piasków i kopalni: „same w sobie są fajne, ale są tak losowo porozrzucane, że odbiera to grze estetyki”; podał trzy pomysły: większe areny, kamera, układanie „bardziej systematycznie”). Wybrałem dwa ostatnie naraz (v246). W jaskini i w siedmiu nowych krainach, gdzie za krawędzią jest pusta ziemia, przy arenie zostaje czysty pas (`CZYSTO`), a za nim stoi rzecz przy rzeczy, wzdłuż linii równoległej do krawędzi (`sciana` w `skraj.js`, `WZOR`: kolejność dużych, średnich i małych). To samo robi bagno: czysta woda, a dalej drzewa. Las, cmentarz i świątynia zostały jak były, bo tam nic nie stoi pojedynczo na pustej ziemi. Dawny luźny układ jest dalej w `lod.js`, wyłączony.
- **Kamera staje przy krawędzi areny** (autor, 2026-12-30: „żeby jak mag jest przy krawędzi, to żeby kamera przestała trzymać maga po środku”, v246): `kamera` w `skraj.js`, wszystkie krainy i Egzamin. Kadr wyjeżdża za arenę najwyżej o `BOK`, `GORA` i `DOL`, a mag nie chowa się pod paskami ani w rogu. Po walce kadr obejmuje też drogę i następną arenę. Granice przesuwają się łagodnie (`tik`), więc przy wejściu na arenę nic nie szarpie. Napis z nazwą comba schodzi niżej, gdy mag jest u góry ekranu.
- **W rogach ekranu są tylko gałęzie** (autor, 2026-12-30: „te elementy rozmyte na interfejsie w rogach, to mają być gałęzie itp, a nie jakieś meble czy budowle, bo to źle wygląda”, v246). Siedem nowych krain dostało swoje: korzenie z kryształkami, akacja, zwęglone konary, drzewo z watą cukrową, koralowce, drzewo z liśćmi z pergaminu, bordowe pnącza. Robi je `robocze/grafiki/rogi_galezie.py`.
- Bez podświetlania obrysem w jednym kolorze: przedmiot się podnosi i pada na niego światło.

**Styl**

- Potworów nie przemalowywać.
- Wzorem twarzy postaci jest Kichot: malowana figurka, w połowie drogi między realizmem a kreskówką. Pierwsza wersja pięciu twarzy była zbyt realistyczna, druga zbyt kreskówkowa.
- **W trakcie gry do menu wychodzi się dopiero po pytaniu** „Wyjść do menu?” z Nie po lewej i Tak po prawej (autor, 2026-12-29: gracz może kliknąć niechcący). `pytaj(co)` w `opcje.js`: wieża w pauzie i „Do menu” w opcjach. Na innych ekranach, także na ekranie rzutu przed Egzaminem, gra nie pyta (autor: „pytaj tylko jak jest to klikane podczas aktywnej gry”). Przez pierwsze 0,35 s nie przyjmuje odpowiedzi, żeby podwójne dotknięcie samo nie wyszło.
- **Logo zachodzi na czubek kapelusza w menu** (autor, 2026-12-29), na każdym telefonie: wzór w `styl.css` liczy górę obrazu od logo (`--lt`, `--lw`), a dół obrazu rozpływa się w tło.
- Menu i ładowanie: spokojnie, nasycone kolory, granatowa noc, bez wyglądu „AI slop”. Wzór stylu: `g/menu5.webp` (poprzednie obrazy: `menu_do_v207.webp` i `menu_v208.webp`–`menu_v210.webp` w `robocze/menu/`). Skład podał autor (2026-12-29): główny mag z różdżką w zębach, Król żab na jednym miejscu, mag z komisji Egzaminu, lis sklepikarz i potwór z przodu po lewej (grzyb to mój wybór). Wszyscy tacy sami jak modele w grze. Na stole stoją te same modele jako figurki z szarego, niepomalowanego plastiku, główny mag też. Układa je skrypt `robocze/grafiki/ustaw_menu.py` z obrazu z pustym stołem (`robocze/menu/menu5_pusty_stol.webp`) i arkusza figurek (`robocze/menu/figurki_plastik.webp`). Szopa na obrazie nie ma, siedzi tylko na logo. Odrzucone: „menu13”, wysypani z kubka, komisja, rzut w gracza, szop z kością (v208), Królowa galaret z grzybem i golemem (v209), figurki matowe i kolorowe, Król żab na całą lewą stronę (v210). Nazwa pliku jest w trzech miejscach `index.html` i na liście w `laduj()` w `gra.js`; światła `.blask` i `.pylek` w `styl.css` pasują tylko do jednego obrazu. Odrzucone: wersje malowane jako zdjęcie stołu, zielony filc, szlak z kafelków do wieży.
- Liczyć palce: mag ma cztery palce i kciuk, **łapa szopa cztery palce**. Mag ma zawsze trzy różdżki, pierwszą w zębach.
- Rzeczy na magu muszą być widocznie przymocowane. Na podstawce leżą tylko rzeczy z pasa.
- **Karta postaci w Egzaminie** (autor, 2026-12-30, v255): żywioły maga w trzech rzędach po dwa i duże; Blefomir ma ich siedem, więc po trzy. Poświata wybranej głowy to gradient, bez `filter`, bo Safari ucinało ją na brzegu guzika.
- **Guziki menu jak w makiecie C1** (autor, 2026-12-30, v254: „Przyciski w menu jak w c1 makiecie”, „na początku będzie tylko przygoda, a potem egzamin ma być głównym guzikiem”, „nie zasłaniać obrazka z tła”, „wyzwanie dnia jest opcjonalny”): jedna duża złota tabliczka z ikonką, pod nią dwie małe drewniane, wszystko pod obrazkiem. Przy zaczętym egzaminie „Wyzwania dnia” w menu nie ma, jest na ekranie Egzaminu. Zasłaniać wolno tylko przy włączonych Testach.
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
| `barwy.js` | barwy Mrocznego lasu: które stare drzewo jest miedziane albo bordowe, z najbliższymi krzakami, i obrazki z samymi liśćmi w innym kolorze (`rozdaj`, wołane na końcu `zalesienie`); decyduje miejsce na mapie, nie `random()`, więc obaj gracze we dwoje mają to samo |
| `woda.js` | zalany las na Mglistym bagnie: woda zamiast stołu i kafli za krawędzią, błotnisty brzeg liczony kawałkami po 128 jednostek z budżetem 1,5 ms na klatkę, wierzby i korzenie w wodzie z odbiciem (`Woda.sadz`, bez losów gry). Zaczepy w `gra.js`, `areny.js` i `krainy.js` to `Woda.jest()` i `Woda.tu(k)`; obrazki robi `robocze/grafiki/woda_bagna.py` |
| `lod.js` | (silnik ziemi i krawędzi robi `zrobLod`, używają go też nowe krainy) zamarznięty las wśród lodowych skał w Lodowej jaskini (makieta S1, dwa razy gęściej): ciemna skalna ziemia zamiast stołu i kafli za krawędzią, nierówna krawędź lodu liczona tym samym silnikiem co brzeg bagna (`Woda.silnik`), drzewa i skały osobno (`Lod.sadz`, bez losów gry, miejsca zależą tylko od kształtu mapy; rzecz z `gas` stoi tam, gdzie dopiero spadnie następna arena, i wtedy znika), ciemniejsza podłoga, szkielet smoka gasnący przed brzegiem. Zaczepy w `gra.js` i `areny.js` to `teren()`: bagno albo jaskinia, a w innych krainach `null`; obrazki `ar_lod_*`, `ar_skala` i `ar_tafla` robi `robocze/grafiki/lodowy_las.py`, a zdjęcia do sprawdzenia `robocze/grafiki/lod_zdjecia.mjs` |
| `czary.js` | czary, ataki potworów i bossów, druga faza `FAZA2`, wir `rysWir` |
| `zapis.js` | kopie i naprawa zapisów, powrót po przerwie, guziki „Podróż” i „Egzamin” |
| `adres.js`, `wersje.js`, `sw.js` | adresy plików ze skrótem treści, tabela skrótów (nie ruszać ręcznie), pliki trzymane w telefonie |
| `srodek.js` | czar na środku stołu i jego guzik |
| `bokiem.js` | ekran „Obróć telefon” |
| `logi.js` | zapisy z gry do bazy autora (opis: `robocze/LOGI.md`) |
| `klatki.js` | wejście, ruch i zejście dużych efektów (combo, czary z run, czar na środku) |
| `reakcje.js` | 20 comb, ich opisy i wyrównanie siły `WYR` |
| `przejscie.js` | krąg światła przy wejściu do stołu i sklepu oraz przy wyjściu |
| `stol.js` | stół: etapy (`faza`: kubek, leca, wybor, otwiera, polka), półka, łączenie palcem, gniazda, łapa szopa, stół na planszy |
| `kosci.js` | zasady kości i półki bez rysowania: `BRAK`, `zywiolyP`, kości do wyboru, złota kość, układ najmocniejszy tylko do testów (`najmocniej`), układanie comba (`uloz`), przeróbka starych zapisów (`stary`) |
| `kostka.js` | rysowanie kości z żywiołami, ich toczenie i otwieranie oraz żywioł w oprawie według siły (`zywiol`) |
| `zdobycz.js` | kości leżące na arenie po walce i złota kość od bossa |
| `nowi.js` | zadania, za które przychodzą magowie (`ZADANIA`), i okno „Nowy mag!” |
| `nowekr.js` | tryb testowy „Nowe krainy” (`Nk`): lista krain, wczytywanie krainy dopiero przy wejściu, podłoga i ziemia z jej obrazków, haki mechaniki i pomoce dla plików krain. Zapisy tego trybu idą do cienia (`store.cien`), logi milczą |
| `nk_<id>.js`, `g/<id>/` | jedna nowa kraina: potwory, fale, mechanika i napisy w jednym pliku, obrazki w jednym folderze. Opis: `robocze/NOWE_KRAINY.md`, malowanie: `robocze/grafiki/NOWE_KRAINY_MALOWANIE.md` |
| `dalej.js` | granie bez końca po ostatnim bossie Podróży (wyłączone od v241) |
| `egzamin.js` | cały tryb Egzamin i wyzwania dnia |
| `magowie.js` | czterej nowi magowie: `Moce` (umiejętności i ich rysowanie), `USTA` (gdzie mają usta), `KAPEL` (o ile przesunąć rzeczy na kapeluszu) |
| `komisja.js` | Egzamin przed komisją: kości, areny na czas, oceny, poprawka |
| `siec.js` | łącze dwóch telefonów po kodzie (`Siec`), o grze nic nie wie |
| `duo.js` | wspólna gra (`Duo`): pokój, wysyłanie wrogów i czarów, drugi mag, podnoszenie, gra dalej w pojedynkę |
| `bryly.js` | kości komisji jako bryły 3D na jednym płótnie nad ekranem `rzut`: wir na środku ekranu (`rysWir`, fazy `krazy` i `zwija` w `krok`), tor lotu liczony od końca (`plan`), ruch (`ruch`), rysowanie ścianek (`rys`). Miejsca i dotyk to niewidoczne przyciski `.kosc` z `egzamin.js` |
| `areny.js` | dziesięć wyglądów aren: tabela `WYG` (wielka rzecz nad górnym brzegiem (od v281 wyłączona: `WIELKIE`), drobne rzeczy między drzewami, własna podłoga i otoczenie), `NAK` (rysunki na ziemi), `SWIATLA`, deszcz i błyskawica; `OTO`: jak luźno i jak ciemno jest za krawędzią całej krainy. Miejsce dostaje wygląd polem `wyg` w `krainy.js`, `komisja.js` albo `egzamin.js` |
| `skraj.js` | co stoi za krawędzią mapy: czysty pas, równa ściana, dalej gęściej i ciemniej, jeden wspólny gradient; kamera, która staje przy krawędzi areny; ładuje się po `lod.js`, a przed `areny.js` |
| `kupcy.js` | kupcy i minigry |
| `rzeczy.js`, `sklep.js` | lista rzeczy i efektów; zakładanie i rysowanie na magu |
| `opcje.js` | opcje, sterowanie, ekran pauzy |
| `jezyk.js` | słownik polski → angielski |
| `tablica.js` | dawna tabliczka run, w większości martwy kod |
| `muzyka.js`, `muz_lista.js`, `muzyka.html` | muzyka i strona do jej słuchania |
| `logo.js`, `kafle.js`, `wejscie.js` | logo, kafle, przycisk „Figurki (test)” nad starą grą |

Zapisy w przeglądarce: `fig_podroz` (Podróż), `fig_podroz_final` (ostatnia skończona), `fig_dalej_bieg` („Gram dalej”), `fig_ksiega` (księga comb), `fig_egz2` (Egzamin), `fig_egzd` (wyzwanie dnia), `fig_rank2` i `fig_rankd` (rankingi), dawne i nieużywane: `fig_egz` (kasowany), `fig_rank`, `fig_egz_z`, `fig_test` (osobny zapis Podróży z menu testów).

**Pułapki**

- Gra we dwóch: każda nowa mechanika, która rusza wrogów, rzuca czar albo losuje mapę, musi działać też u gościa. Los mapy tylko przez `random()` z `gra.js`, nie `Math.random()`. Cios wroga w ziemię przez `trafPole`, nie prosto w `S.mag`. Po zmianie walki puścić `robocze/boty/dwa_boty.mjs`.
- Safari: nie używać `ctx.filter`, nie zagnieżdżać `filter` w CSS.
- Położenia elementu nie trzymać w `@keyframes`: przy systemowym „Ogranicz ruch” animacja znika i element się przesuwa. Animacje będące odpowiedzią na dotyk zostają włączone także wtedy.
- Każdy nowy napis wymaga angielskiego: w `jezyk.js`, a w Egzaminie w parze `['polski', 'English']`.
- **Nowe krainy (autor, 2026-12-30: siedem dodatkowych krain, każda z własną mechaniką):** od v251 wypadają w Egzaminie (autor, 2026-12-30: „Dodaj te krainy trafiały się w egzaminie”), a po kolei gra się je w trybie testowym: guzik „Nowe krainy” w menu widać tylko przy włączonych Testach. Przygoda, wyzwanie dnia i gra we dwóch nic o nich nie wiedzą. W Egzaminie `PDR.kr` to numer od 100, a `PDR.nk` zostaje puste: `PDR.nk` znaczy „tryb testowy” (zapis do cienia, własny ekran końca), a „nowa kraina na planszy” to `S.nk` albo `krW() > 99`. Plik krainy trzeba wczytać, zanim ktoś zapyta o jej potwory (`Nk.przynies`). Próby w Egzaminie: `robocze/boty/nk_egzamin.mjs`. Próby: `robocze/boty/nowe_krainy.mjs` (gra każdą od stołu do bossa i pilnuje, że stare tryby są bez zmian; jest w `wszystko.mjs`), `nk_zdjecia.mjs` i `nk_kadry.mjs` (zdjęcia jednej, całej i krok po kroku), `nk_boty.mjs` (gracze, którzy naprawdę giną: czas i straty na każdym miejscu), `nk_czas.mjs` (czas klatki). Wzór gotowej krainy: `nk_kopalnia.js`, wszystkie haki naraz: `robocze/boty/nk_probna.js`. Zaczepy w starych plikach mają `S.nk &&` albo `PDR.nk`, więc bez nowej krainy nic nie robią.
- **Każda nowa kraina ma swój utwór** (autor, 2026-12-30: „Czy nowe krainy mają swoją muzykę?”, „Zrób siedem i wstaw”, v250): utwory 11 do 17 w `muz_lista.js` mają pole `kraina` i grają tylko w niej, od pierwszej planszy do bossa, bez względu na wybór na stronie z muzyką (cisza tylko wtedy, gdy ktoś wyłączył muzykę plansz). U kupca zostaje Sakiewka. Na `muzyka.html` można ich posłuchać, ale się ich nie wybiera. Nuty: `robocze/muzyka/krainy/`. Nikt ich jeszcze nie słyszał, sprawdzone tylko pomiarami i czytaniem nut; ocenia autor. Kopalnia miała na początku motyw jak z Harry'ego Pottera, więc go zmieniono: przy nowych utworach porównać początek melodii ze znanymi.
- `?v=` przy plikach to skrót ich treści; pisze go `robocze/wersje.py`, nigdy ręcznie. Po zmianie js w kopii do testów można go puścić samemu.
- Wszystkie pliki js mają jedną wspólną przestrzeń nazw: przed dodaniem nazwy na górze pliku poszukać jej w `*.js`.
- Nowym grafikom dawać nowe nazwy, a stare usuwać dopiero wersję później: ktoś może mieć otwartą starszą grę.
- Cienie figurek biorą środek i dół podstawki z tabeli `SPOD` w `gra.js`. Po przemalowaniu figurki zmierzyć ją od nowa: `robocze/grafiki/spod.py`.
- Podłoga jest malowana raz na osobnym płótnie (`malujPodloge`, `podlogaGotowa`); po zmianie wyglądu ziemi trzeba ją odświeżyć.
- Obrazki wczytują się w dwóch etapach: najpierw menu (`laduj`), potem reszta (`dociagnij`).
- Główny katalog gałęzi to zbudowana stara gra (Godot) wrzucana automatem z innego repo. Nowy build może nadpisać całą gałąź razem z `figurki/`. Wtedy przywrócić `figurki/` z historii gita.

## 6. Publikacja

`bash figurki/robocze/pub.sh 238 239 "krótki opis"` (Git Bash, z głównego katalogu repo). Skrypt nadaje plikom adresy ze skrótem treści (`wersje.py`), puszcza wszystkie testy, wysyła i czeka, aż strona pokaże nowy numer. `BEZ_TESTOW=1` tylko zaraz po dobrych testach.

- Numer musi być większy niż na stronie i niż każdy wcześniejszy. **Cofnięcie zmian** to dawna treść pod nowym, większym numerem.
- Słowo STOP znaczy, że coś się nie udało. Po nieudanym wysłaniu zmiany są już zapisane w gicie: naprawić i zrobić `git push origin gh-pages`.
- Wyłączenie magazynu plików w telefonie: gotowe dwie linie są w komentarzu `sw.js`.
- Przed zmianami zrobić `git pull`, bo praca będzie szła z dwóch komputerów.
- Podgląd lokalny: `python -m http.server 8151 --bind 127.0.0.1` w głównym katalogu, potem `http://127.0.0.1:8151/figurki/index.html?test`.
- Na bardzo długich liniach w plikach JS najbezpieczniej podmieniać tekst małym skryptem, który sprawdza, że szukany fragment występuje dokładnie raz (`robocze/lat.py`).

**Stół do prób**: w menu z `?test` przycisk „Stół” (`Stolik.sam()`), a potem `Stolik.v.faza`, `Stolik.dalej()`, `Stolik._.stuknij({ k: Stolik.v.ko[0] })`. Przeciąganie w teście to prawdziwe zdarzenia `PointerEvent` na `#sk_c`.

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
| `mb_*`, `mz_*` | trzynaście postaci Egzaminu bez Kichota: ciało i zęby na wierzchu; `mb_zaroslaw_b` to żarząca się broda, `mb_zaroslaw_s0` cała siwa broda, `s1`–`s3` jej coraz niższy siwy dół; `mz_zaroslaw` to sama maska wąsów, które leżą na patyku i biorą kolor z brody (`Moce.wargi`). Czterej ostatni magowie od v213: `robocze/grafiki/twarze7.py` (ciała, zęby, broda, włosy; `twarze7.py sztormir` robi jedną postać; usta pod prostą różdżkę muszą być proste i wyższe od patyka, więc od v240 Sztormirowi podnosi je `wyzszeUsta`, a Neonidasowi prostuje uśmiech `prostszyUsmiech`; źródła w `robocze/grafiki/twarze/`), `podglad7.py` (wszystkie stany na jednym arkuszu), `glowy7.py` (główki) |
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
- **Łączenie dwóch telefonów (v251)** (autor, 2026-12-30: „Jak daje gram ze znajomym to on ma łącze a potem brak internetu”, „Multiplayer nie działa, może dodaj logi żeby to sprawdzić”): telefony szukają się przez dwie skrzynki naraz (ntfy.sh i baza Firebase, ta druga działa dopiero po wklejeniu reguł), a „Brak internetu” pokazuje się tylko, gdy naprawdę go nie ma. Każda próba zostawia dziennik krok po kroku, bez adresów, z obu telefonów; czyta go `robocze/lacze.py KOD_GRACZA`. Przyczyna: ntfy.sh zablokował wiadomości z gry (403 „blocked”), choć pozwalał słuchać. Od v253 telefony szukają się tylko przez bazę Firebase, reguły autor wkleił 2026-12-30. Opis: `robocze/KOOPERACJA.md`.
