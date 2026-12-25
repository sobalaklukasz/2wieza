# Plan dużej zmiany rozgrywki

Notatki projektowe do późniejszych zmian w grze. Spisane 2026-12-25 na podstawie wypowiedzi autora.

## 1. Tryby gry (menu główne)

Dwa główne sposoby gry:

1. **Kampania** (nazwa robocza, "kampania" to nie jest najlepsze słowo): wstęp, który uczy grać.
2. **Gra solo / multiplayer**: główna, rankingowa rozgrywka.
   - Najpierw skupiamy się na grze solo.
   - Multiplayer powstanie w przyszłości i zajmie więcej czasu.

### Wybór postaci w menu głównym

- Nie ma pewności, czy wybór postaci męskiej/damskiej w menu głównym ma zostać.
  - Za: miło móc wybrać, jaką się chce postać.
  - Przeciw: ten wybór powtarza się później w menu wyboru postaci i kapeluszy.
- Na razie: spróbować trochę zmienić UI tego wyboru. Irytuje strzałka, która cały czas wskazuje na drugą, niewybraną postać.

## 2. Kampania

- Podróż po krainach, na razie przyjmujemy **3**.
- Obecną podróż trochę zmienimy, ale plus minus jest OK.
- W trakcie podróży gracz ulepsza postać i odblokowuje wszystko.
- Po przejściu całości gracz ma **wymaksowane statystyki** i **odblokowane wszystko, co funkcjonalne**.
- Rzeczy stricte wizualne prawdopodobnie będą odblokowywane w inny sposób (nie jest to kluczowe).
- **Przedmioty**: zdobywane w trakcie i wkładane na stałe, jak ekwipunek w RPG, żeby postać była silniejsza.

## 3. Gra solo

- Dostępna w pełni po przejściu kampanii: wszystkie postacie do wyboru, wszystko odblokowane.
- Wyniki są wliczane do **rankingów**, które mają motywować ludzi do grania.
- **Przedmioty**: kupowane w sklepie podczas każdej kolejnej fali. To duża różnica względem kampanii.
- **Fale**: na zasadzie Brotato, określona liczba, może 15.
- **Skalowanie potworów** jak w Brotato: potwory rosną w siłę wraz z falami w odpowiedniej proporcji.
  - Nawet prosty slime z każdą falą jest silniejszy.
  - Jeśli gracz ulepsza się wolniej, niż rosną potwory, koniec końców przegrywa.

### Porównanie trybów

| | Kampania | Gra solo |
|---|---|---|
| Cel | nauka gry, odblokowanie wszystkiego | wynik w rankingu |
| Struktura | podróż po 3 krainach | fale (może 15) |
| Przedmioty | zdobywane, zakładane na stałe | kupowane w sklepie podczas każdej fali |
| Postać | rozwijana po drodze | wszystko odblokowane |

## 4. Co na pewno zostaje

- **Mechanika trzech różdżek**, motyw przewodni gry: mag ma 2 różdżki w rękach i 1 w zębach.
- Rodzaj różdżki determinuje typ pocisku.
- **Runy wspierające**, które dodają efekt różdżce.

### Decyzje autora (2026-12-25)

- **Akademia wylatuje całkiem**, razem ze stałym trenowaniem statystyk.
- **Różne kapelusze mają różne statystyki bazowe.**
- **"Wymaksowana postać" = wszystko odblokowane** (kapelusze, różdżki, runy), a nie najwyższe statystyki.
- **Przedmioty z kampanii nie działają w solo.** Siłę buduje się tam od zera w sklepie.
- **Reakcje żywiołów** zastępują łączenie różdżek (szczegóły: 7.7).
- **Przebudzenie** dotyczy różdżki, z którą gracz zaczyna (szczegóły: 7.7).
- **Start w solo z 3 różdżkami:** jedna główna, od razu z żywiołem, i dwie puste. Puste służą do walki wręcz: mało obrażeń i odepchnięcie. Główna jest w zębach, puste w rękach.
- **Kampania** zaczyna się z jedną różdżką, druga po pierwszej krainie, trzecia w trakcie drugiej.
- **Czysta magia:** własny bonus za trzy różdżki tego samego żywiołu.
- **Księga reakcji:** reakcje zapisują się przy pierwszym odkryciu.
- **Dwa przyciski umiejętności:** jeden na atak, drugi na ratunek. O żywiole decyduje runa w osobnym slocie (szczegóły: sekcja 12).
- **Umiejętności są też w kampanii.** Po kampanii gracz musi umieć wszystko, co jest potrzebne w solo (szczegóły: sekcja 13).
- **Szybka pierwsza reakcja, podsumowanie po grze i wyzwanie dnia** (szczegóły: 7.7).

## 5. Endgame i łączenie różdżek

- Trzeba wymyślić mechaniki endgame'owe.
- Prawdopodobnie punktem wyjścia będzie obecne łączenie różdżek (np. ulepszona ognista + piorun = coś w rodzaju pioruna kulistego).
- Nie wiadomo, czy z łączenia całkowicie zrezygnujemy, ale trzeba je trochę zmienić, żeby to była mechanika...

> **DO UZUPEŁNIENIA:** wypowiedź autora urywa się w tym miejscu.

## 6. Otwarte pytania

- [ ] Jak zmusić gracza do maksymalnego ulepszenia postaci i odblokowania wszystkiego w trakcie kampanii?
- [x] Co zrobić z Akademią? **Usuwamy.** Statystyki bazowe zależą od kapelusza.
- [ ] Jak dokładnie mają działać przedmioty w kampanii?
- [ ] Ile fal ma mieć gra solo? (wstępnie 15)
- [ ] Czy dodać tryb nieskończony po ostatniej fali, jak w Brotato?
- [ ] Jakie proporcje skalowania potworów względem fal?
- [x] Co z łączeniem różdżek? **Zastępują je reakcje żywiołów, a endgame'em jest przebudzenie różdżki startowej.**
- [x] Które dodatki z 7.7 bierzemy? **Start z 3 różdżkami, czysta magia, księga reakcji.**
- [x] Puste różdżki: walka wręcz czy słaby efekt? **Walka wręcz.**
- [x] Z iloma różdżkami zaczyna się kampania? **Z jedną.**
- [x] Czy główna różdżka jest zawsze w zębach? **W solo tak.**
- [ ] Tabela żywiołów, umiejętności i kapeluszy (sekcja 11): przyjęta wstępnie, **do przemyślenia**.
- [x] Kampania ciągła zamiast fal? **Tak, wędrówka (sekcja 14).**
- [x] Co z miastem? **Usuwamy, zamiast niego ognisko, które zmienia się w obóz (sekcja 15).**
- [ ] Przeklęte różdżki: bez decyzji, do powrotu później.
- [x] Ryzykowne fale? **Skreślone.**
- [x] Co oznacza "wymaksowana postać" bez Akademii? **Wszystko odblokowane.**
- [ ] Czy wybór postaci zostaje w menu głównym i jak ma wyglądać?
- [ ] Jaka nazwa zamiast "kampania"?

## 7. Propozycje do otwartych pytań (pomysły Claude, NIEZATWIERDZONE)

Pomysły inspirowane podobnymi grami. Liczby to punkty startowe do testów.

### 7.1 Maksymalne ulepszenie postaci w kampanii

- **Rekomendacja: nie zmuszać, tylko tak ułożyć kampanię, żeby max wychodził sam.**
  - Każda kraina odblokowuje konkretną porcję: kapelusze, różdżki, runy i przedmioty.
  - Bez Akademii "wymaksowana postać" oznacza: wszystkie kapelusze, różdżki i runy odblokowane oraz komplet ekwipunku kampanii.
  - Suma nagród z jednego normalnego przejścia wystarcza na ok. 90-100% ulepszeń.
  - Ostatni boss jest zbalansowany pod prawie pełną postać, a jego pokonanie odblokowuje resztę.
- Gra rankingowa otwiera się po finałowym bossie. Wcześniej można dać solo treningowe, bez rankingu, żeby doświadczony gracz się nie nudził.
- Unikać: powtarzania tych samych etapów tylko po to, by uzbierać walutę.

### 7.2 Kapelusze zamiast Akademii

Usunięcie Akademii i statystyki w kapeluszach to decyzja autora. Szczegóły niżej to propozycja.

- Kapelusz = klasa postaci: statystyki bazowe + obecna cecha specjalna. Żaden nie jest po prostu lepszy, każdy ma plus i minus.
- W solo statystyki startowe wynikają tylko z kapelusza, więc ranking jest uczciwy. Osobna tabela dla każdego kapelusza.
- Kapelusze wpływają na grę, więc odblokowuje je kampania. Wygląd (kolory, warianty) można odblokowywać osobno.
- Do sprawdzenia w kodzie: co poza statystykami zależy od Akademii (np. limity poziomów) i na co gracz wyda surowce, które tam szły.

Przykładowe wartości względem Kapelusza ucznia (do testów):

| Kapelusz | Życie | Obrażenia | Szybkość ataku | Szybkość ruchu |
|---|---|---|---|---|
| Ucznia | 100% | 100% | 100% | 100% |
| Wybuchów | 90% | 125% | 85% | 100% |
| Burzy | 85% | 90% | 125% | 105% |
| Lodu | 125% | 95% | 95% | 90% |
| Fal | 110% | 90% | 100% | 110% |
| Światła | 80% | 120% | 100% | 100% |
| Trucizny | 100% | 80% | 110% | 115% |
| Natury | 130% | 85% | 100% | 95% |

### 7.3 Przedmioty

- Kampania: mało slotów i wyraźne efekty, np. kapelusz, szata, pierścień, amulet. Lepiej 20 ciekawych przedmiotów niż 200 z "+2%".
- Przedmioty z kampanii **nie dają mocy w solo**. Zdobycie przedmiotu w kampanii może za to dodawać go do puli sklepu w solo, więc ekwipunek nadal ma znaczenie.
- Solo, sklep jak w Brotato: kilka ofert, płatne losowanie od nowa, blokowanie oferty na później, ceny rosnące z falami.
- Sklep najlepiej **między falami**, a nie w trakcie walki.
- Przedmioty z plusem i minusem (np. więcej obrażeń, mniej życia) tworzą różne buildy.

### 7.4 Liczba fal i nieskończoność

- **Rekomendacja: 15 fal po 30-60 sekund**, czyli ok. 15-20 minut ze sklepem. Elita na fali 5 i 10, boss na 15. Brotato ma 20 fal.
- Po bossie wybór: zakończ jako zwycięstwo albo graj dalej w nieskończoność. Zwycięstwo jest już zapisane, więc dalsza gra niczego nie odbiera.
- **Poziomy trudności** odblokowywane po kolei, jak Danger w Brotato, Ascension w Slay the Spire czy Heat w Hades. To tani sposób na wiele godzin gry.

### 7.5 Skalowanie potworów

- Fale 1-15, wzrost liniowy: `HP = bazowe + przyrost * (fala - 1)`. Każdy potwór ma własny przyrost, np. slime 10 HP i +4 na falę daje 66 HP na fali 15.
- Obrażenia powinny rosnąć wolniej niż HP, żeby gracz nie ginął od jednego trafienia.
- Tryb nieskończony: dodatkowy mnożnik, np. `* 1.12^(fala - 15)`, żeby każda gra w końcu się skończyła.
- Oprócz liczb zmieniać też skład fal i zachowanie: np. slime od fali 8 dzieli się po śmierci. Same większe paski życia szybko nudzą.
- Test balansu: przeciętny build ma dochodzić do ok. fali 10, dobry kończy 15.

### 7.6 Rankingi

- Osobne tabele: poziom trudności, postać, tryb nieskończony.
- **Wyzwanie dnia**: wszyscy grają z tym samym ziarnem losowości, jedna próba liczy się do tabeli.
- Tabele tygodniowe z resetem, żeby nowi gracze mieli szansę.
- Wyniki z przeglądarki łatwo sfałszować, więc serwer musi je choć podstawowo sprawdzać.

### 7.7 Reakcje żywiołów, przebudzenie i dodatki

**Reakcje żywiołów (ZATWIERDZONE, szczegóły do testów)**

- Trafienie zostawia na wrogu znak żywiołu na kilka sekund. Trafienie innym żywiołem zużywa znak i wywołuje reakcję, np. ogień + lód = Szok termiczny.
- Obecne efekty połączonych różdżek stają się reakcjami. Pary bez reakcji nie robią nic dodatkowego.
- Krótka przerwa między reakcjami na tym samym wrogu, żeby szybkie różdżki nie psuły balansu.

**Przebudzenie różdżki startowej (ZATWIERDZONE, szczegóły do testów)**

- Po elicie na fali 10 gracz wybiera jedną z trzech legendarnych wersji różdżki, z którą zaczął.
- Kapelusz wyznacza różdżkę startową, więc każdy ma własne przebudzenia i powód, żeby nim zagrać.
- Różdżki startowej nie można sprzedać ani zastąpić, bo gracz straciłby przebudzenie.
- Na start wystarczy jedna wersja na kapelusz, reszta później.

**Różdżki na start (ZATWIERDZONE)**

- Główna różdżka ma żywioł od początku, dwie pozostałe są puste. Runa zamienia pustą w różdżkę żywiołu.
- Pusta różdżka **uderza wręcz** wroga, który podejdzie blisko, zadaje mało obrażeń i go odpycha. Nie zostawia znaku, więc nie wywołuje reakcji.
- Główna różdżka siedzi w zębach, puste są w rękach (nimi mag okłada wrogów).
- Kampania: start z jedną różdżką, druga po pierwszej krainie, trzecia w trakcie drugiej. Gracz uczy się po kolei, a trzecia różdżka w zębach jest nagrodą.

**Czysta magia (ZATWIERDZONE)**

- Trzy różdżki tego samego żywiołu dają własny mocny bonus. Reakcje wymagają dwóch różnych żywiołów, więc bez tego bonusu jednolity zestaw byłby zawsze słabszy.

**Księga reakcji (ZATWIERDZONE)**

- Reakcja zapisuje się przy pierwszym odkryciu. Kampania uczy kilku, resztę gracz znajduje sam.

**Bez decyzji, na później**

- **Przeklęte różdżki:** silne, z wadą, tylko w trybie nieskończonym.

**Kolejne sugestie (ZATWIERDZONE)**

- **Szybka pierwsza reakcja:** pierwszy sklep zawsze oferuje tanią runę, która daje reakcję z główną różdżką. Gracz widzi najciekawszą mechanikę już na fali 2.
- **Podsumowanie po grze:** obrażenia każdej różdżki, liczba reakcji i co zabiło gracza. Pomaga zrozumieć przegraną i zachęca do kolejnej próby.
- **Wyzwanie dnia:** wszyscy grają tym samym kapeluszem z tymi samymi ofertami w sklepie.

**Odrzucone:** Ryzykowne fale (trudniejsza fala za lepszą nagrodę). Arcyzaklęcie (dwie różdżki w rękach ładują zaklęcie trzeciej). Przetopienie (jedna różdżka wchłania drugą) nie zostało wybrane.

### 7.8 Wybór postaci i nazwa trybu

- Usunąć osobny wybór z menu głównego. Pokazać tam ostatnio używaną postać w kapeluszu, a kliknięcie w nią otwiera pełny wybór postaci i kapeluszy.
- Jeśli wybór ma zostać: obie postacie obok siebie, wybrana podświetlona, druga przyciemniona, bez strzałki.
- Nazwy zamiast "Kampania": **Droga Maga**, Nauka Magii, Podróż, Czeladnik. Dla solo: **Próba Wieży**, Arena, Przetrwanie.

### 7.9 Proponowana kolejność prac

1. Solo: 15 fal, skalowanie i sklep. To rdzeń gry, najpierw trzeba sprawdzić, czy bawi.
2. Statystyki kapeluszy (w miejsce Akademii) oraz reakcje żywiołów i przebudzenie (7.7).
3. Przebudowa kampanii pod gotowe solo, usunięcie Akademii.
4. Rankingi, poziomy trudności, tryb nieskończony.
5. Multiplayer.

## 8. Co jest w kodzie (sprawdzone 2026-12-25)

Kod gry: prywatne repo `sobalaklukasz/wieza-src`, gałąź `2wieza`, commit `e75f3dd` (z niego zbudowano obecną wersję). Gałąź `main` jest starsza.

**Przepisy łączenia, czyli gotowa baza reakcji żywiołów**

| Żywioły | Efekt |
|---|---|
| ogień + burza | Wybuchowy piorun (Piorun kulisty jest w kodzie ukryty) |
| ogień + lód | Szok termiczny |
| ogień + woda | Para |
| lód + burza | Zamrożony piorun |
| lód + woda | Kruszący lód |
| burza + woda | Burzowa fala |
| trucizna + natura | Trujący ogród |
| światło + natura | Słoneczny rozbłysk |
| światło + trucizna | Zatruty promień |

Żywioły leśne (ogień, lód, burza, woda) i bagienne (trucizna, natura, światło) nie mają wspólnych par. Przy reakcjach trzeba je dodać albo zdecydować, że takie pary nie reagują.

**Różnice względem planu**

- **Fale:** jest 7 (`LAST_WAVE`), plan mówi o 15.
- **Skalowanie:** życie potworów szybko rośnie do ok. połowy gry, a potem prawie wcale. Plan chce odwrotnie: stałego nacisku do końca.
- **Kapelusze:** mają już cechy z plusem i minusem oraz pole `stats`, więc statystyki bazowe łatwo dodać. Każdy ma też własny zestaw run.
- **Kapelusz burzy** ma tylko 2 różdżki, a **Kapelusz lodu** zasila runami wszystkie 3. Trzeba je dopasować do startu z trzema różdżkami.
- **Walka wręcz:** zasady projektu mówią "tylko dystans", a stara broń wręcz jest wyłączona (`MELEE_ON`). Nowa decyzja o pustych różdżkach to zmienia.
- **Akademia:** od niej zależy też biblioteka (doświadczenie zbierane poza grą) i limity trenowania.

## 9. Obecne żywioły, różdżki i runy (stan kodu 2026-12-25)

**Zasada:** różdżka decyduje, **czym** mag strzela, a runa obok decyduje, **co dzieje się z trafionym wrogiem**.

- Krąg to trójkąt: 3 różdżki w rogach i 3 kamienie na runy na bokach. Runa w kamieniu działa na **obie** sąsiednie różdżki, więc każda różdżka może mieć efekty 2 run.
- Runa w pustej różdżce tworzy różdżkę tego żywiołu.
- Ta sama runa w gotowej różdżce ulepsza ją (jeden raz).
- Dwie takie same runy przy jednej różdżce dają mocniejszy efekt.
- Pasująca runa innego żywiołu obok ulepszonej różdżki zmienia ją w różdżkę połączoną (tabela w sekcji 8). To zastąpią reakcje.
- Runy i ulepszenia zmieniają działanie, nie podnoszą obrażeń. Obrażenia rosną z poziomów i przedmiotów.
- Każda posiadana runa danego żywiołu podnosi cenę kolejnej o 15%.

| Żywioł | Różdżka | Ulepszona | 1 runa obok | 2 runy obok |
|---|---|---|---|---|
| Ogień | wybuchający pocisk | większy wybuch | podpala | pali mocniej, ogień na ziemi |
| Lód | 2 szybkie odłamki | 3 odłamki | spowalnia | mocno spowalnia i zamraża |
| Burza | piorun skacze na 2 kolejnych wrogów | skacze na 4 | wróg dostaje +30% obrażeń przez 2 s | bonus liczy się podwójnie |
| Woda | zamyka wroga w bańce, która pęka i rani | bańka na 2 wrogów | pryska na sąsiadów | większy prysk, spowalnia |
| Trucizna | bańka pęka w trującą chmurę | większa chmura, trwa dłużej | zatruwa | trucizna przeskakuje po śmierci wroga |
| Natura | nasionko wyrasta w walczącego duszka | 3 duszki | unieruchamia wroga | unieruchamia też sąsiadów |
| Światło | promień trafia wszystko w linii | szerszy i dłuższy | +15% szansy na krytyk | +25%, a krytyki oślepiają |
| Śmierć (krew) | ciągła wiązka w 1 wroga, trochę leczy | 2 wiązki | trafienia leczą | leczą mocniej, zabójstwa też |
| Kamień | głaz toczy się przez wrogów i odpycha | na końcu pęka na kamyki | odpycha | odpycha i ogłusza |
| Pustka | czarna kula wciąga wrogów i wybucha | wciąga mocniej i z daleka | rani stłoczonych wrogów | rani i ogłusza ich |

Każda runa śmierci w kręgu sprowadza też o 20% więcej wrogów.

**Dostępność:** ogień jest od początku, las daje burzę, lód i wodę, a bagno truciznę, naturę i światło. Śmierć, kamień i pustka są w kodzie, ale nie należą do żadnej z tych krain. Mogą trafić do trzeciej.

**Do ustalenia przy reakcjach:** znak żywiołu może zostawiać tylko różdżka albo także runa. Propozycja: tylko różdżka, bo runy mają już własne efekty i na ekranie zrobiłby się chaos.

## 10. Kapelusze: 11 (uczeń + po jednym na żywioł)

Założenie autora: 1 kapelusz ucznia i 10 kapeluszy żywiołów.

| Kapelusz | Żywioł | Stan w kodzie |
|---|---|---|
| Ucznia | wszystkie | jest w grze |
| Wybuchów | ogień | jest w grze |
| Burzy | burza | jest w grze |
| Lodu | lód | jest w grze |
| Fal | woda | jest w grze |
| Trucizny | trucizna | jest w grze |
| Natury | natura | jest w grze |
| Światła | światło | jest w grze |
| Śmierci | śmierć | **brakuje**; ukryty Wampir pasuje: zabójstwa leczą, brak regeneracji |
| Kamienia | kamień | **brakuje**; ukryty Kowal run ma kamienny wygląd, ale cechę bez związku z kamieniem |
| Pustki | pustka | **brakuje**; ukryty Mag chaosu ma wygląd pustki, ale cechę bez związku z pustką |

Propozycje cech (NIEZATWIERDZONE):

- **Śmierci:** zabójstwa leczą / brak regeneracji (gotowe, z Wampira).
- **Kamienia:** dużo życia i mocniejsze odpychanie / wolny ruch.
- **Pustki:** mocniejsze i szersze wciąganie / mało życia.

Ukryte postacie bez miejsca w tym układzie: Ognisty mistrz, Kupiec, Kowal run, Mag chaosu. Zostają ukryte w kodzie.

## 11. Analiza żywiołów i kapeluszy (WSTĘPNIE PRZYJĘTE, autor chce to jeszcze przemyśleć)

Zastępuje przykładowe statystyki z 7.2 i propozycje cech z sekcji 10. **Pogrubione** = proponowana zmiana lub nowość, reszta jest już w grze. Obraz: `zywioly_i_kapelusze.png`.

| Żywioł | Różdżka | Ulepszona | 1 runa | 2 runy | Atak (przycisk 1) | Ratunek (przycisk 2) | Kapelusz | Cecha | Plus | Minus |
|---|---|---|---|---|---|---|---|---|---|---|
| — | dowolna | — | — | — | zależy od runy | zależy od runy | Ucznia | brak, wszystkie żywioły | — | — |
| Ogień | wybuchający pocisk | większy wybuch | **podpala: krótko i mocno** | pali mocniej, ogień na ziemi | **meteor spada na największą grupę** | **wybuch wokół maga odpycha wrogów** | Wybuchów | większe wybuchy, zabici też wybuchają | **obrażenia** | połowa życia |
| Lód | **szybkie odłamki, co 3. trafienie w tego samego wroga wbija wielki sopel** | 3 odłamki naraz | spowalnia | zamraża | **kolce wyrastają z ziemi w linii** | **zamraża wszystkich obok** | Lodu | **wrogowie blisko maga są spowolnieni** | **życie** | wolniejszy ruch |
| Burza | piorun skacze na 2 wrogów | skacze na 4 | wróg dostaje więcej obrażeń | jeszcze więcej obrażeń | **grzmot w najsilniejszego wroga** | **przez 4 s razi każdego, kto podejdzie** | Burzy | +2 skoki, każdy mocniejszy | **tempo ataku** | **krótszy zasięg** |
| Woda | zamyka wroga w bańce, która pęka | 2 bańki | pryska na sąsiadów | **większy prysk i druga fala po chwili** | **fala zmiata wrogów przed magiem** | **bańka blokuje trafienia przez 3 s** | Fal | **pękająca bańka rani wszystkich obok** | **szybkość ruchu** | **mniejsze obrażenia** |
| Trucizna | pocisk pęka w trującą chmurę | większa chmura, dłużej | **zatruwa: słabo, ale aż do śmierci** | przeskakuje po śmierci wroga | **trujący deszcz na dużym obszarze** | **dym, w którym wrogowie gubią maga** | Trucizny | trucizny się sumują | **zasięg** | **wolniejsze tempo ataku** |
| Natura | walczący duszek | 3 duszki | unieruchamia wroga | unieruchamia też sąsiadów | **wielki duch walczy przez 6 s** | **leczący kwiat** | Natury | **jeden duszek więcej, żyją dłużej** | **regeneracja** | droższe runy |
| Światło | promień przez całą linię | szerszy i dłuższy | więcej krytyków | krytyki oślepiają | **słup światła sunie po wrogach** | **błysk oślepia wszystkich obok** | Światła | **krytyki biją dużo mocniej** | szansa na krytyk | **droższe przedmioty** |
| Śmierć | wiązka w 1 wroga, leczy maga | 2 wiązki | trafienia leczą | zabójstwa też leczą | **klątwa: najsilniejszy wróg dostaje podwójne obrażenia** | **wysysa życie z wrogów obok** | **Śmierci** | **zabójstwa leczą** | **im mniej życia, tym mocniej bije** | **brak regeneracji** |
| Kamień | głaz toczy się i odpycha | pęka na kamyki | odpycha | **odepchnięty wróg rani tych, na których wpadnie** | **trzęsienie ziemi ogłusza** | **kamienna skóra: 2 s bez obrażeń** | **Kamienia** | **tarcza blokuje 3 pierwsze trafienia w każdej fali** | **mocniejsze odpychanie** | **wolniej awansuje** |
| Pustka | kula wciąga i wybucha | wciąga mocniej i z daleka | **zabija od razu wroga, któremu zostało mało życia** | **robi to wcześniej, przy większym życiu** | **pochłania zwykłe potwory i pociski** | **teleport kawałek dalej** | **Pustki** | **wciągnięci wrogowie dostają więcej obrażeń** | **przyciąga złoto z daleka** | **mniej złota z wrogów** |

**Co się powtarzało**

- **Bańki:** woda i trucizna strzelają bańką. Decyzja autora: trucizna zostaje przy chmurze, bez rzucania łukiem. Zatwierdzona zmiana wyglądu: lecący zielony obłoczek zamiast bańki.
- **Lód:** różdżka to zwykłe pociski bez własnej sztuczki. Dostaje sopel.
- **Pustka i woda (runy):** obie ranią wrogów obok trafionego. Pustka dobija osłabionych (nie działa na bossów).
- **Kamień i pustka (2 runy):** identyczne ogłuszenie. Oba efekty wymienione.
- **Woda i lód (runy):** oba spowalniają. Woda traci spowolnienie.
- **Ogień i trucizna (runy):** oba to obrażenia w czasie. Ogień krótko i mocno, trucizna słabo i długo.
- **Kapelusze wybuchów, fal, trucizny i światła:** wszystkie miały minus "mniej życia". Teraz każdy ma inny.
- **Kapelusz fal:** jego cecha działa dopiero z runą wody, więc na start nic nie daje.
- **Kapelusz lodu:** cecha (runy zasilają 3 różdżki) nie ma związku z lodem.
- **Kapelusz burzy:** tylko 2 różdżki, co kłóci się ze startem z trzema.

**Podobne, ale zostaje:** promień światła (cała linia) i wiązka śmierci (jeden wróg); głaz (odpycha) i kula pustki (wciąga); zamrożenie i pnącza natury.

## 12. Umiejętności z przyciskami (2 przyciski: atak i ratunek ZATWIERDZONE, lista umiejętności i liczby do testów)

Pomysł autora: 2 przyciski na 2 umiejętności, które zależą od run włożonych do osobnych slotów (amuletów).

**Co już jest w kodzie** (ukryte, `POWERS_ON = false`, opis w `docs/POWERS.md` w `wieza-src`): 2 osobne gniazda na runy w sklepie, przycisk z zegarem odnowienia, statystyka "Odnowienie". Z 10 żywiołów gotowy jest tylko ogień. Pierwszy plan miał 2 przyciski, a tego samego dnia zmieniono go na 1 przycisk i 1 moc pasywną.

**Ustalone:** każdy przycisk ma stałą rolę, żeby gracz nie musiał się zastanawiać.

- **Atak:** długie odnowienie, ok. 12 s.
- **Ratunek:** pomaga uciec lub przeżyć, ok. 15 s.
- Sloty otwierają się stopniowo: atak po fali 3, ratunek po fali 6. Na początku gry zostaje samo chodzenie.
- Umiejętności nie wywołują reakcji żywiołów, żeby nie mieszać dwóch systemów.

| Runa | Atak | Ratunek |
|---|---|---|
| Ogień | meteor spada na największą grupę (gotowe w kodzie) | wybuch wokół maga, odpycha (podobna moc jest w kodzie) |
| Lód | kolce wyrastają z ziemi w linii | zamraża wszystkich obok |
| Burza | grzmot w najsilniejszego wroga | przez 4 s razi każdego, kto podejdzie |
| Woda | fala zmiata wrogów przed magiem | bańka blokuje trafienia przez 3 s |
| Trucizna | trujący deszcz na dużym obszarze | dym, w którym wrogowie gubią maga |
| Natura | wielki duch walczy przez 6 s | leczący kwiat |
| Światło | słup światła sunie po wrogach | błysk oślepia wszystkich obok |
| Śmierć | klątwa: najsilniejszy wróg dostaje podwójne obrażenia | wysysa życie z wrogów obok |
| Kamień | trzęsienie ziemi ogłusza | kamienna skóra: 2 s bez obrażeń |
| Pustka | rozdarcie pochłania zwykłe potwory i pociski | teleport kawałek dalej |

**Kolejność:** najpierw ogień, lód, burza i woda. Reszta, jeśli przyciski się sprawdzą.

**Do pilnowania:** meteor jest zajęty przez umiejętność, więc przebudzona różdżka ognia potrzebuje innego pomysłu.

## 13. Czego i kiedy uczy kampania

Zasada autora: **po kampanii gracz musi wszystko umieć.** Kolejność niżej to propozycja (NIEZATWIERDZONA): jedna nowa rzecz naraz, od razu użyta w walce.

| Etap | Żywioły | Czego uczy |
|---|---|---|
| Początek | ogień | chodzenie, jedna różdżka, runa obok różdżki |
| 1. Las | burza, lód, woda | ulepszanie różdżki, kapelusze |
| Po lesie | | druga różdżka, pierwsza reakcja, przycisk ataku |
| 2. Bagno | trucizna, natura, światło | trzecia różdżka, dwie takie same runy, więcej reakcji |
| Po bagnie | | przycisk ratunku |
| 3. Trzecia kraina | śmierć, kamień, pustka | czysta magia, przebudzenie |
| Egzamin | wszystkie | 5 fal na zasadach solo: sklep z przedmiotami, bez ekwipunku z kampanii |

Egzamin jest potrzebny, bo w kampanii przedmioty się zdobywa, a kupowanie ich między falami jest tylko w solo. Zdany egzamin odblokowuje solo i ranking.

## 14. Kampania ciągła: wędrówka (ZATWIERDZONE, szczegóły do testów)

Pomysł autora: kampania nie na fale, tylko bardziej ciągła gra.

**Wędrówka.** Mag idzie w górę ekranu przez krainę, od początku ścieżki do bossa. Pasuje to do słowa "podróż" i do pionowego ekranu telefonu.

- Kraina = 3-4 odcinki po ok. 3-5 minut, z zapisem po każdym.
- Na ścieżce: grupy potworów, skrzynie z przedmiotami, boczne odnogi z lepszą nagrodą.
- Ognisko między odcinkami: leczenie, zmiana run i ekwipunku. Sklepu z przedmiotami nie ma, jest dopiero w solo.
- Nowa rzecz (runa, różdżka, przycisk) leży na drodze, a zaraz za nią jest walka, w której się przydaje.
- Boss na końcu krainy walczy na zamkniętej arenie.
- **Po śmierci (ZATWIERDZONE):** powrót do ostatniego ogniska, bez utraty przedmiotów.
- Egzamin zostaje na fale, żeby nauczyć zasad solo.

**Zalety:** kampania i solo są naprawdę różne, a nauka jest naturalna. **Wady:** trzeba zrobić mapy i rozmieścić potwory, a balans jest osobny od solo.

**Wariant tańszy (niewybrany):** obecna arena bez przerw. Potwory napływają stale, a cele zmieniają się w trakcie (zniszcz gniazdo, obroń kryształ, pokonaj bossa).

**Kolejność:** najpierw jeden odcinek lasu na próbę. Dopiero jeśli się spodoba, reszta.

## 15. Ognisko i obóz zamiast miasta (ZATWIERDZONE)

**Usuwamy miasto, a jego potrzebne części przenosimy do ogniska i menu.** Akademia już znika, a wędrówka daje większość rzeczy na ścieżce, więc miasto głównie odrywałoby od gry.

| Dziś w mieście | Po zmianie |
|---|---|
| Akademia z biblioteką | usunięta (decyzja autora) |
| Zbrojownia | ekwipunek przy ognisku |
| Pracownia run | runy i różdżki znajdowane na ścieżce |
| Komnata maga | wybór kapelusza przy ognisku i przed solo |
| Kopalnia, drewno, żelazo | znikają razem z budowaniem |
| Studnia życzeń | znika albo zostaje jako rzadkie miejsce na ścieżce |
| Brama wypraw | mapa podróży w menu |

**Obóz:** ognisko z czasem zamienia się w obóz. Uratowane po drodze postacie dołączają do niego, ale niczego się nie buduje ani nie zbiera. Najpierw samo ognisko, postacie później.

**Do pilnowania:** kod miasta ukryć, a nie kasować (zasada projektu). Nikt jeszcze nie ma zapisanego postępu, więc starych zapisów nie trzeba przenosić.

## 16. Tryb Próba (solo) na jednej grafice

Obraz: `tryb_proba.png`. Gwiazdka oznacza propozycje, których autor jeszcze nie zatwierdził: 15 fal, elity i boss na falach 5, 10 i 15, tryb bez końca, przyciski po falach 3 i 6, przedmioty z plusem i minusem, ranking osobny dla kapelusza oraz nazwa trybu.
