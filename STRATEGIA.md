# Strategia: jak to najlepiej zrobić

Status: propozycja z 2026-12-25. Autor zdecydował, że powstaje cała Podróż ze wszystkimi krainami, a Próba później, więc kolejność z sekcji 5 jest nieaktualna. Nowe zasady i ustalenia są w `ZASADY_PODROZY.md`. **Magia rozstrzygnięta: wariant A** (runy w różdżkach, między nimi i w przyciskach), więc wariant D, pięć miejsc i poziomy różdżek z sekcji 1, 3, 4 i 5 są nieaktualne. Różdżki nie ulepsza się drugą taką samą runą. Diagramy: `strategia_magia.png` i `strategia_krainy.png`.

**Cel:** prosta w nauce gra, w której każda nowa rzecz zmienia to, co widać na ekranie. Gracz ma 16 lat lub więcej, gra jednym kciukiem i nie czyta instrukcji.

## 1. Wniosek w skrócie

1. Runa nie powinna mieć tylu ról. Usuwamy runy wspierające obok różdżek, a ich efekty stają się poziomami różdżki.
2. Zostaje pięć miejsc na runy: trzy różdżki, atak i ratunek.
3. Różnorodność dają przedmioty, które zmieniają zachowanie pocisków.
4. Podróż ma pięć krótszych krain zamiast trzech długich. Każda uczy jednej wielkiej rzeczy.
5. Najpierw powstaje Próba z nową magią, a dopiero potem Podróż, która jej uczy.

## 2. Czego uczą podobne gry

Źródłem są wyniki wyszukiwania. Pełnych artykułów nie udało się stąd otworzyć, więc szczegóły warto traktować ostrożnie. Kolumna "Co bierzemy" to moje wnioski.

| Gra | Jak to działa | Co bierzemy |
|---|---|---|
| [Hades](https://hades.wiki.fextralife.com/Boons) | atak, cios specjalny, czar i unik mają po jednym miejscu, a ten sam bóg daje w każdym inny efekt | jedna runa, inny efekt zależnie od miejsca |
| [Brotato](https://brotato.wiki.spellsandguns.com/Weapons) | dwie takie same bronie łączą się w lepszą, są 4 poziomy | ta sama runa zawsze podnosi poziom |
| [Vampire Survivors](https://www.pcgamer.com/uk/vampire-survivors-evolve-weapons-evolutions-guide) | w pełni ulepszona broń i pasujący przedmiot dają ewolucję | przebudzenie jako wielka zmiana, a nie większa liczba |
| [Kirby 64](https://strategywiki.org/wiki/Kirby_64%3A_The_Crystal_Shards/Abilities) | dwie moce łączą się w nową, a recenzenci chwalą samo odkrywanie | reakcje i księga odkryć |
| [Magicka](https://strategywiki.org/wiki/Magicka/Elements) | gracz ręcznie składa czary z 8 żywiołów, a pod presją robi się chaos | żywioły łączą się same na wrogu |
| [Path of Exile 2](https://mobalytics.gg/poe-2/guides/skill-gem-system) | klejnoty wspierające umiejętności, a poradniki piszą, że to ich dopasowanie myli nowych graczy | argument za usunięciem run wspierających |
| [Archero](https://gamedeveloper.com/design/finding-the-fun-archero-part-2---progression) | jeden kciuk, nauka przez granie, nowi wrogowie w kolejnych rozdziałach | nowa kraina to nowi wrogowie |
| [Plants vs. Zombies](https://solitairelaboratory.com/solitairearcade/zombies/plantsvszombiesguide.html) | zwykle jedna nowa roślina na poziom, [co 10 poziomów zmienia się plansza](https://strategywiki.org/wiki/Plants_vs._Zombies/Walkthrough) | jedna nowa rzecz na odcinek, częsta zmiana miejsca |
| [Super Mario 3D World](https://www.nintendolife.com/news/2015/03/video_nintendos_four_step_stage_design_is_why_you_love_super_mario_games_so_much) | poznaj, rozwiń, zaskocz, zakończ | tak samo ułożona każda kraina |

**Wnioski z naszej gry** (`docs/BLUEPRINT.md` w `wieza-src`):

- Nazwane kombinacje żywiołów już raz wyleciały, bo nazw było za dużo. Reakcje pokazujemy więc obrazem, a nazwy zostają w księdze.
- Zasada autora: moc rośnie, bo zmienia się mechanika, a nie liczby. Dzisiejsze przedmioty dają głównie liczby.

## 3. System magii: cztery możliwości

| | A. Jak w planie | B. Tylko pięć miejsc | C. Dwie runy w różdżce tworzą nowy czar | D. Pięć miejsc i przedmioty |
|---|---|---|---|---|
| Łatwość nauki | słaba, runa ma 4 role | najlepsza | średnia | bardzo dobra |
| Różnorodność gier | duża | mała | największa | duża |
| Widać na ekranie | częściowo | tak | tak | tak |
| Praca | średnia | mała | ogromna, 45 par do narysowania | średnia |

**Polecam D.**

### Trzy zasady

- **Runa mówi CO:** ogień, lód, burza.
- **Miejsce mówi KIEDY:** różdżka strzela cały czas, atak i ratunek po wciśnięciu.
- **Przedmiot mówi JAK:** pocisk odbija się, skręca, wybucha.

### Poziomy

Ta sama runa w to samo miejsce podnosi poziom, najwyżej do 3. Wykorzystujemy to, co już jest w kodzie:

| Poziom różdżki | Skąd to bierzemy | Ogień |
|---|---|---|
| 1 | zwykła różdżka | pocisk wybucha |
| 2 | efekt jednej runy obok | dodatkowo podpala |
| 3 | ulepszona różdżka i efekt dwóch run obok | wielki wybuch, ogień zostaje na ziemi |
| Przebudzenie | tylko główna różdżka | legendarna wersja |

Atak i ratunek rosną tak samo: mocniejszy efekt i krótsze czekanie.

**Rachunek dla Próby:** 5 miejsc po 3 poziomy to 15 run. Jedna jest na start, więc zostaje 14, a przy 15 falach jest 14 sklepów. Pełny zestaw wychodzi przy jednej trafionej runie na sklep, więc gracz zwykle musi wybierać, co rozwija.

### Przedmioty ze sztuczką

Zmieniają strzały wszystkich różdżek, więc nie trzeba ich nigdzie dopasowywać. Obrazki są już w grze.

| Przedmiot | Sztuczka |
|---|---|
| Gumowa kaczka | pocisk skacze na kolejnego wroga |
| Kryształowa kula | pocisk sam skręca do celu |
| Papryczka | zabity wróg wybucha |
| Sowie pióro | pocisk przebija wrogów |
| Szklana armata | zabity wróg sypie odłamkami |
| Księga zaklęć | jeden pocisk więcej |

**Stan kodu:** takie sztuczki powstały dla dawnych broni. Do różdżek żywiołów trzeba je podłączyć. Promień światła i wiązka śmierci nie są pociskami, więc każda sztuczka potrzebuje dla nich osobnego zachowania. Zaczynamy od trzech sztuczek.

### Co zostaje bez zmian

Trzy różdżki, w tym jedna w zębach, start Próby z główną różdżką i dwiema pustymi, reakcje, przebudzenie, czysta magia, kapelusze, atak i ratunek.

### Co tracimy

Układanie run między różdżkami, czyli łamigłówkę z sąsiedztwem. Wcześniej runy wspierające były na liście "co na pewno zostaje", dlatego to musi być świadoma decyzja autora. Cechy kapeluszy, które mówią o runach obok różdżki, trzeba będzie zmienić.

## 4. Podróż: pięć krain

| Kraina | Wielka lekcja | Runy | Teren | Boss |
|---|---|---|---|---|
| Wieża | chodzenie, pierwsza różdżka | ogień | | |
| 1. Mroczny las | nowa runa to nowy strzał, ta sama to wyższy poziom; na koniec druga różdżka | burza, natura | ogień pali ciernie | Królowa glutków |
| 2. Mgliste bagno | reakcje, trzecia różdżka w zębach | woda, trucizna | piorun biegnie po kałużach | Król żab |
| 3. Lodowa jaskinia | przycisk ataku, wybór miejsca dla runy | lód, kamień | lód robi most na rzece | Król trolli |
| 4. Stary cmentarz | przycisk ratunku | śmierć, światło | światło odsłania duchy | Wampir |
| 5. Świątynia gwiazd | czysta magia i przebudzenie | pustka | każda odnoga chce innego żywiołu | Kolos |
| Wieża | egzamin: 5 fal, złoto i sklep | | | |

- **Czas:** ok. 11 minut na krainę, razem ok. godziny, czyli tyle co wcześniej.
- **Układ krainy:** poznaj, rozwiń, zaskocz, boss.
- **Żywioł działa na świat.** Tego nie ma w Próbie, więc Podróż jest osobną przygodą. Główna droga nigdy nie wymaga konkretnego żywiołu, robią to tylko boczne odnogi ze skrzyniami. Nikt się nie zablokuje.
- **Spokojne rzeczy przy ognisku:** po lesie wybór kapelusza, po bagnie Kupiec daje jeden z trzech przedmiotów, po jaskini księga reakcji. Gracz zna Kupca i wybieranie, zanim na egzaminie dojdzie złoto.
- **Wampir** przegrywa i dołącza do obozu.
- **Bez skrótu do egzaminu** (decyzja autora). Podróż musi więc bawić też kogoś, kto już umie grać: podpowiedzi pojawiają się tylko, gdy ktoś utknie, a boczne odnogi są trudniejsze.

**Co już jest:** małe obrazki aren w stylu komnaty, polany, lodowej jaskini, cmentarza i świątyni, dekoracje lasu i bagna, czterej bossowie. **Czego brakuje:** długich map, Wampira jako bossa, duchów, działania żywiołów na teren.

## 5. Kolejność prac (gdy autor powie "start")

1. **Nowa magia na obecnej arenie:** pięć miejsc, poziomy, trzy reakcje, trzy przedmioty. Sprawdzamy, czy jest fajna.
2. **Próba:** 15 fal, sklep, przyciski, przebudzenie.
3. **Tylko Mroczny las** jako wędrówka. Dajemy go komuś, kto nie zna gry, i patrzymy bez podpowiadania.
4. **Reszta krain,** już według sprawdzonego wzoru.

Najpierw magia, bo Podróż jej uczy. Gdyby magia zmieniła się później, wszystkie lekcje trzeba by robić od nowa.

**Po czym poznamy, że las działa:** nowy gracz przechodzi go bez pomocy, umie powiedzieć, co robi druga taka sama runa, i chce iść dalej.

## 6. Do decyzji

- [x] Magia: wariant A, runy wspierające zostają.
- [x] Krainy: robimy wszystkie.
- [x] Kolejność prac: najpierw cała Podróż, Próba później.
