# WIZZZRD / Figurki: notatki do dalszej pracy

Stan na 2026-12-28, na stronie jest **v199**. Dokument jest dla kolejnej sesji na innym komputerze: zbiera decyzje autora, stan gry i sposób pracy, których nie widać w samym kodzie.

- Gra: https://sobalaklukasz.github.io/2wieza/figurki/ (z testami: dopisz `?test`)
- Repo: `sobalaklukasz/2wieza`, gałąź **`gh-pages`**, cała gra w folderze `figurki/`
- Starsze zasady i styl: `ZASADY_PODROZY.md`, `STYL_FIGURKI.md`, `PODROZ.md` na gałęzi `claude/intelligent-tesla-ns7tvq`. Tam, gdzie się różnią od tego pliku, ważniejszy jest ten plik.

## 1. Co czeka

**Na decyzję autora**

1. **Menu główne i ekran ładowania**, trzy makiety „menu13” (ta sama scena co dziś, z drobnymi akcentami planszówki):
   1. Rzut przy ognisku: przewrócony kubek z kośćmi, szop trzyma kość.
   2. Figurki na planszy: ziemia z sześciokątnych kafelków, potwory na podstawkach, trzy kości.
   3. Mag siedzi na kości: mag i szop na wielkich kamiennych kościach, małe kostki przy ognisku, klepsydra (polecane).

   Pokazane ponownie 2026-12-28, bez odpowiedzi. Tła są w `robocze/menu/`.
2. **Ranking wspólny dla wszystkich.** Dziś ranking jest tylko w telefonie. Wspólny wymaga konta w zewnętrznej usłudze, więc najpierw zgoda autora.

3. **Neonidas: wersja disco czy czarny T-shirt.** W grze jest disco. Druga wersja: skrypt `robocze/grafiki/nowi4.py` robi ją jako `neonidasb` (usta `[1, -24]` w `USTA`), ale jeszcze z dawnym, węższym kształtem twarzy; w wersji disco kształt jest już nowy, a oczy są szarozielone i węższe, z wersji `k_740`, którą autor wskazał (2026-12-28).

4. **Co zmienić w Egzaminie po ocenie krytyka (2026-12-28).** Oceny 1–10: decyzje 5, różne zestawy 7, tempo 4, nowe rzeczy 3, trudność 5, koniec i nagroda 4, powód do powrotu 4. Do około 10. biomu gra jest dobra, potem walki się dłużą (1. biom 61 s, 10. 124 s, 15. 279 s, 17. 502 s), a od 9. biomu nic nowego nie przychodzi. Trzy propozycje:
   1. Dalekie biomy groźniejsze, a nie dłuższe: bossowie od razu w drugiej fazie, życie wrogów rośnie wolniej.
   2. Nowe wybory od 6. biomu z tego, co już jest: dwie cechy biomu naraz, kupiec daje stały bonus w zamian za klątwę.
   3. Ranking osobno dla każdego poziomu, miejsce pokazane po śmierci i napis „Egzamin zdany!” po 5. biomie, a bieg trwa dalej.
5. **Dziesięć run: zostawić wszystkie** (dwa niezależne sprawdzenia, 2026-12-28). Bez światła i kamienia odpadłoby 8 z 20 comb i różdżki startowe 8 z 14 magów. Zamiast cięcia: w Egzaminie zaczynać z 6 runami i dokładać po jednej w 2. i 4. biomie (najwyżej 8). Słabe jako kość: światło, kamień, woda, a wiatr nic nie daje na bossów.
6. Drobne, bez zmian: opłata za minigrę przepada po odświeżeniu na oknie z zasadami; zasięg nie powiększa pola comb; w Złotym wrogu suma monet z areny jest ta sama, więcej wypada tylko z niego; `fig_egz_z` (zdany poziom) zapisuje się, ale nigdzie go nie widać; nowym Egzaminem można losować klątwy od nowa.

**Na ocenę autora po zagraniu**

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
  - Żarosław: każdy pokonany wróg rozpala brodę, czary +5%, najwyżej +100%; jeden cios gasi żar do zera; bez ataku broda co 2 s traci stopień (najpierw gaśnie, potem siwieje od dołu): czary -5%, najsłabiej -20%; gdy znowu czaruje, siwizna w tym samym tempie znika, pokonany wróg cofa ją o stopień, cios jej nie zmienia; liczy się tylko, gdy żyją wrogowie;
  - Sztormir: w walce rosną mu rude włosy (10 s, trzy etapy), a potem zeskakują z głowy i 9 s biją wrogów jako potworek (`kudlacz`, chodzi jak duszek różdżki natury); cios kasuje włosy, gdy potworek walczy, włosy nie rosną;
  - Neonidas: co 12 s walki 3 s disco: wrogowie tańczą i nie atakują, on też nie czaruje; gra wtedy jego własna muzyka (`muz/disco.m4a`, cztery części po kolei), a zwykła milknie;
  - Rąbisław: co dziesiąty czar ścina drzewo, które pada na wrogów; może przygnieść i jego (przy stole nie rani);
- poziomy 0–8; kolejne poziomy dokładają kości klątwy: 3× d12, 2× d8, 2× d6, 1× d4 (`KLATWY`, `KOSCI_KL`);
- **zapis (v198)**: odświeżenie strony wraca do początku walki z tym życiem, które mag miał (każdy cios się zapisuje), i bez monet z tej walki; śmierć i wygrane wyzwanie od razu są w rankingu; przy stole farby i rzuty są z ziarna biegu (`egz.zs`), więc odświeżenie daje ten sam stół; Łza feniksa działa raz na biom;
- **bez końca**: biomy w losowej kolejności, każdy z cechą (`CECHY`): stół, kupiec od drugiego biomu, areny, boss; bieg kończy dopiero śmierć, ranking pokazuje biom i punkty;
- co się zmienia z biomami (`mapa` w `egzamin.js`): od 4. biomu przychodzą też potwory z innej krainy, od 6. ze wszystkich; po każdych pięciu biomach („runda”) o jednego bossa więcej (najwyżej 6, naraz najwyżej trzech, każdy z innej krainy), o jedną arenę (najwyżej 6), o jedną falę (najwyżej 2 więcej) i o jednego wroga w fali;
- życie wrogów po 5. biomie rośnie o jedną czwartą na biom, tempo już tylko trochę (od 15. biomu wcale), pancerz do 7. biomu;
- 50 wyzwań dnia po 3 biomy (`WYZWANIA`), każde z 2–4 stałymi klątwami i z osobnym zapisem;
- dawny cel autora na poziomie 8 (gdy Egzamin miał 5 biomów): świadomy gracz może wygrać, losowy nigdy. Boty: 6 z 96 i 1 z 96. Po zmianie na nieskończony (v197, po 2 biegi na postać, 4 postacie): poziom 0 kończy się w 9.–18. biomie, poziom 4 w 3.–14., poziom 8 w 1.–4.;

Moje wybory, których autor jeszcze nie potwierdził: treść klątw, cech biomów i wyzwań, ceny u kupców, żetony, kolejność lekcji przy stołach.

## 4. Decyzje autora, których nie cofać

**Mechanika**

- Kości się rzuca, nigdy nie obraca na wybraną ściankę.
- Każde combo to własna mechanika, nie suma dwóch efektów run.
- Ulepszenie wzmacnia to, co jest (większy wybuch, więcej sopli), nie dodaje nowego efektu.
- Bez darmowych rzeczy na początku krain i bez darmowego kapelusza na bagnie.
- Sztormir jest łysy i nigdy nie nosi nakryć głowy, więc nie dostaje rzeczy na kapelusz (`LYSI`).
- Umiejętność Sztormira wynika z łysej głowy: rude włosy zamieniają się w pomocnika. Dawny rozpęd od chodzenia autor odrzucił (2026-12-28).
- Twarz Rąbisława ma być malowana, nie fotograficzna; głowa Sztormira ma naturalny kształt, nie „żarówkę” (2026-12-28).
- Farb przy malowaniu jest tyle, ile zdobytych run, minus 2, i nigdy więcej niż 6, także z rzeczami od kupców; w Egzaminie 5 (2026-12-28, `ILE_F` w `stol.js`). Klątwy i wyzwania odejmują albo dodają farby od tej liczby. „Zapas farb” nie jest proponowany, gdy słoików jest już 6.
- W księdze reakcji zaznaczone są wszystkie comba, które da się teraz ułożyć z kości i różdżek na stole: złoty pergamin na górze listy, reszta w cieniu (2026-12-28, `mozliwe` w `stol.js`). Przy malowaniu liczą się wszystkie ścianki kości, przy rzutach kości, które leżą, a przy układaniu także żywioły pod stołem.
- Gracz nie musi robić pierwszego możliwego comba (2026-12-28): stół z drugą kością tylko je podpowiada, a rzuty i układanie można zawsze pominąć.
- Combo na ulepszonym miejscu różdżki zyskuje tyle samo co zwykła różdżka jego żywiołu (2026-12-28, tabela `ZYSK` w `reakcje.js`, zmierzona w walce z grupą i z jednym wrogiem). Średnio 1,5 raza na 1. poziomie i 2,2 raza na 2.; wcześniej comba miały 1,3 i 1,55. Po zmianie dodatków zwykłej różdżki (`moc` w `gra.js`) trzeba zmierzyć `ZYSK` od nowa. Trudności Egzaminu po tej zmianie jeszcze nie sprawdzano botami.
- Przy pierwszym złotym potworze szop mówi, że jest silniejszy, ale da więcej złota (2026-12-28). Raz na Podróż (`PDR.zlo`); w Egzaminie tylko temu, kto złotego jeszcze nie widział (`fig_zloty`).
- Broda Żarosława daje najwyżej +100%; gdy mag nie atakuje, siwieje i osłabia czary po -5%, najwyżej do -20% (2026-12-28). Broda siwieje od dołu, co -5% wyżej, góra i wąsy zostają rude (autor wybrał makietę A z sześciu, 2026-12-28). Odrzucone: cała siwa, cienkie włoski, osobne kosmyki. Mój wybór: stopień co 2 s i jedna skala dla żaru i siwizny.
- Neonidas ma w czasie umiejętności specjalną muzykę (2026-12-28).
- Egzamin nie ma limitu biomów: ma być nieskończony i na tym polega sens rankingu; z czasem mieszają się potwory różnych krain, bossów jest kilku, a etapy są dłuższe (2026-12-28). Wyzwania dnia zostały przy trzech biomach (mój wybór).
- Do zaczętego Egzaminu wraca się z menu głównego („Wróć do egzaminu”), nie z ekranu Egzaminu (2026-12-28). Domek na karcie biomu też prowadzi do menu. Nowy Egzamin pyta „Na pewno?”, bo kasuje zaczęty.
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
- Ikony efektów to same znaki, bez kwadratu. Run nigdy nie rysować jako krążków z kropką.
- Po przejściu Podróży głównym, złotym przyciskiem menu jest Egzamin, a Podróż schodzi pod niego (autor, 2026-12-28). Zaczęty egzamin: na złotym jest „Wróć do egzaminu” (`menuEgz`).
- Okna mają stałą wysokość, nic się nie przesuwa przy dwóch liniach tekstu.
- Opisy krótkie, pełne zdania mówiące, co się dzieje, najwyżej dwie linie.
- Rogi ekranu to zawsze gałęzie drzew pasujące do krainy.
- Bez podświetlania obrysem w jednym kolorze: przedmiot się podnosi i pada na niego światło.

**Styl**

- Potworów nie przemalowywać.
- Wzorem twarzy postaci jest Kichot: malowana figurka, w połowie drogi między realizmem a kreskówką. Pierwsza wersja pięciu twarzy była zbyt realistyczna, druga zbyt kreskówkowa.
- Menu i ładowanie: spokojnie, nasycone kolory, granatowa noc, bez wyglądu „AI slop”. Wzór stylu: `g/menu.webp`. Odrzucone: wersje malowane jako zdjęcie stołu, zielony filc, szlak z kafelków do wieży.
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
| `stol.js` | stół z kośćmi i młot szopa (`szopM`, `stoiM`, `SZ_M`) |
| `egzamin.js` | cały tryb Egzamin i wyzwania dnia |
| `magowie.js` | czterej nowi magowie: `Moce` (umiejętności i ich rysowanie), `USTA` (gdzie mają usta), `KAPEL` (o ile przesunąć rzeczy na kapeluszu) |
| `kupcy.js` | kupcy i minigry |
| `rzeczy.js`, `sklep.js` | lista rzeczy i efektów; zakładanie i rysowanie na magu |
| `opcje.js` | opcje, sterowanie, ekran pauzy |
| `jezyk.js` | słownik polski → angielski |
| `tablica.js` | dawna tabliczka run, w większości martwy kod |
| `muzyka.js`, `muz_lista.js`, `muzyka.html` | muzyka i strona do jej słuchania |
| `logo.js`, `kafle.js`, `wejscie.js` | logo, kafle, przycisk „Figurki (test)” nad starą grą |

Zapisy w przeglądarce: `fig_podroz` (Podróż), `fig_ksiega` (księga comb), `fig_egz` (Egzamin), `fig_egzd` (wyzwanie dnia), `fig_rank` i `fig_rankd` (rankingi), `fig_egz_z` (najwyższy ukończony poziom Egzaminu), `fig_test` (osobny zapis Podróży z menu testów).

**Pułapki**

- Safari: nie używać `ctx.filter`, nie zagnieżdżać `filter` w CSS.
- Położenia elementu nie trzymać w `@keyframes`: przy systemowym „Ogranicz ruch” animacja znika i element się przesuwa. Animacje będące odpowiedzią na dotyk zostają włączone także wtedy.
- Każdy nowy napis wymaga angielskiego: w `jezyk.js`, a w Egzaminie w parze `['polski', 'English']`.
- Numer `v=199` przy plikach to wersja pamięci podręcznej, przy publikacji zmienia się wszędzie naraz.
- Nowym grafikom dawać nowe nazwy, a stare usuwać dopiero wersję później: ktoś może mieć otwartą starszą grę.
- Cienie figurek biorą środek i dół podstawki z tabeli `SPOD` w `gra.js`. Po przemalowaniu figurki zmierzyć ją od nowa: `robocze/grafiki/spod.py`.
- Podłoga jest malowana raz na osobnym płótnie (`malujPodloge`, `podlogaGotowa`); po zmianie wyglądu ziemi trzeba ją odświeżyć.
- Obrazki wczytują się w dwóch etapach: najpierw menu (`laduj`), potem reszta (`dociagnij`).
- Główny katalog gałęzi to zbudowana stara gra (Godot) wrzucana automatem z innego repo. Nowy build może nadpisać całą gałąź razem z `figurki/`. Wtedy przywrócić `figurki/` z historii gita.

## 6. Publikacja

Gotowy skrypt: `bash figurki/robocze/pub.sh 199 200 "krótki opis"` (Git Bash, z głównego katalogu repo). Robi to samo co poniższy wzór:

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
| `mb_*`, `mz_*` | trzynaście postaci Egzaminu bez Kichota: ciało i zęby na wierzchu; `mb_zaroslaw_b` to żarząca się broda, `mb_zaroslaw_s1`–`s4` jej siwy dół w czterech stopniach |
| `dr_1`–`dr_3`, `dr_topor`, `ek_kula` | drzewo Rąbisława (stoi, krzyczy, leży), jego topór, kula disco Neonidasa |
| `ma_*`, `mn_*`, `kn_*` | mag Podróży, czyli Kichot: ciało i zęby, różdżki, nakrycia głowy |
| `ek_glowy` | głowy czternastu postaci |
| `ek_12/8/6/4` | puste kości klątwy, wybór poziomu |
| `ek_k12/k8/k6/k4` | kości z ikonkami, komórki 150×150 w kolejności z `KLATWY` |
| `szop_mlot` | trzy pozy szopa: czeka, zamach, uderzenie |
| `zy_*` | żywioły leżące na planszy |
| `t_*`, `no_*` | rzeczy: ikona i wersja na postaci |
| `ps_*` | kupcy i ich minigry |
| `lad0`–`lad4`, `menu`, `final` | ekrany ładowania krain, menu, zakończenie |

## 8. Pliki robocze

W `robocze/` (opis w `robocze/README.md`) są: tła trzech wersji menu, 268 namalowanych obrazów na zapas (`robocze/obrazy/`, z podglądami; większość nieużyta w grze), skrypty do malowania i wycinania grafik, boty do mierzenia balansu oraz nuty i instrumenty, z których powstała muzyka. Gra z tego folderu nie korzysta.

Nie ma w repo, zostało tylko na pierwszym komputerze w folderze tymczasowym: pozostałe obrazy z malowania (około 190, głównie powtórki i poprawki), polecenia do nich oraz jednorazowe skrypty poprawek, które są już wprowadzone w kodzie. Przeróbka starej grafiki bez oryginału oznacza pracę na gotowym pliku z `g/` albo malowanie od nowa.

Raporty i makiety w formie stron są na koncie autora w claude.ai, w artefaktach.
