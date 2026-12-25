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

## 5. Endgame i łączenie różdżek

- Trzeba wymyślić mechaniki endgame'owe.
- Prawdopodobnie punktem wyjścia będzie obecne łączenie różdżek (np. ulepszona ognista + piorun = coś w rodzaju pioruna kulistego).
- Nie wiadomo, czy z łączenia całkowicie zrezygnujemy, ale trzeba je trochę zmienić, żeby to była mechanika...

> **DO UZUPEŁNIENIA:** wypowiedź autora urywa się w tym miejscu.

## 6. Otwarte pytania

- [ ] Jak zmusić gracza do maksymalnego ulepszenia postaci i odblokowania wszystkiego w trakcie kampanii?
- [ ] Co zrobić z obecnym levelowaniem, czyli stałym zwiększaniem statystyk w Akademii?
- [ ] Jak dokładnie mają działać przedmioty w kampanii?
- [ ] Ile fal ma mieć gra solo? (wstępnie 15)
- [ ] Czy dodać tryb nieskończony po ostatniej fali, jak w Brotato?
- [ ] Jakie proporcje skalowania potworów względem fal?
- [ ] Jakie mechaniki endgame'owe i co z łączeniem różdżek?
- [ ] Czy wybór postaci zostaje w menu głównym i jak ma wyglądać?
- [ ] Jaka nazwa zamiast "kampania"?

## 7. Propozycje do otwartych pytań (pomysły Claude, NIEZATWIERDZONE)

Pomysły inspirowane podobnymi grami. Liczby to punkty startowe do testów.

### 7.1 Maksymalne ulepszenie postaci w kampanii

- **Rekomendacja: nie zmuszać, tylko tak ułożyć kampanię, żeby max wychodził sam.**
  - Każda kraina odblokowuje konkretną porcję: postacie, różdżki, runy i kolejny próg statystyk.
  - Suma nagród z jednego normalnego przejścia wystarcza na ok. 90-100% ulepszeń.
  - Ostatni boss jest zbalansowany pod prawie pełną postać, a jego pokonanie odblokowuje resztę.
- Gra rankingowa otwiera się po finałowym bossie. Wcześniej można dać solo treningowe, bez rankingu, żeby doświadczony gracz się nie nudził.
- Unikać: powtarzania tych samych etapów tylko po to, by uzbierać walutę.

### 7.2 Akademia i levelowanie

- **Rekomendacja: Akademia zostaje, ale tylko jako część kampanii**, z limitem poziomu podnoszonym po każdej krainie.
- W solo każdy startuje z identycznymi, pełnymi statystykami, więc ranking mierzy umiejętności, a nie czas grania. Fala 1 musi być zbalansowana pod pełną postać.
- Po kampanii Akademia może sprzedawać rzeczy wizualne albo **warianty zamiast mocy**, jak Lustro Nocy w Hades (wybór jednej z dwóch wersji ulepszenia).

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

### 7.7 Endgame i łączenie różdżek

- **Rekomendacja: zostawić łączenie, ale zrobić z niego nagrodę za plan na całą grę**, jak ewolucje broni w Vampire Survivors.
  - Warunek: dwie różdżki na maksymalnym poziomie + konkretna runa. Dostępne od ok. fali 8-10.
  - Połączona różdżka zajmuje jeden slot, a zwolnione miejsce można zapełnić nową. Fuzja nie niszczy więc motywu trzech różdżek.
- **Rola slotu**: różdżka w zębach działa inaczej niż te w rękach, np. strzela wolniej, ale nakłada swój żywioł na pociski z rąk. To najmocniej wykorzystuje wyjątkowy motyw gry.
- **Reakcje żywiołów** bez łączenia: np. mokry + piorun = porażenie grupy. Daje głębię już od początku gry.
- **Trójca**: bonus za zestaw trzech różdżek, np. trzy takie same albo trzy różne żywioły.
- Ukryta księga przepisów, którą gracz sam odkrywa.
- Na początek wystarczą 1-2 z tych systemów. Proponowane: nowe łączenie + rola slotu w zębach.

### 7.8 Wybór postaci i nazwa trybu

- Usunąć osobny wybór z menu głównego. Pokazać tam ostatnio używaną postać w kapeluszu, a kliknięcie w nią otwiera pełny wybór postaci i kapeluszy.
- Jeśli wybór ma zostać: obie postacie obok siebie, wybrana podświetlona, druga przyciemniona, bez strzałki.
- Nazwy zamiast "Kampania": **Droga Maga**, Nauka Magii, Podróż, Czeladnik. Dla solo: **Próba Wieży**, Arena, Przetrwanie.

### 7.9 Proponowana kolejność prac

1. Solo: 15 fal, skalowanie i sklep. To rdzeń gry, najpierw trzeba sprawdzić, czy bawi.
2. Łączenie różdżek i rola slotu w zębach.
3. Przebudowa kampanii i Akademii pod gotowe solo.
4. Rankingi, poziomy trudności, tryb nieskończony.
5. Multiplayer.
