# Zasady i ustalenia do budowy Podróży

Stan: 2026-12-25. **Kod gry czeka na znak autora.**

## Ustalone przez autora

- **Gra jest dla graczy 16+,** nie dla małych dzieci. Mroczne fantasy z czarnym humorem, bez krwi. Dotyczy też czcionki, przycisków i żartów.
- **Teraz tylko Podróż,** cała, ze wszystkimi krainami. Próba będzie później.
- **Interfejs** ma być bardzo czytelny i oparty na obrazkach. Tekstu mało, bo nikt go nie czyta. Wolno zmienić wszystko: czcionkę, przyciski, układ.
- **Kolorystyka** zostaje obecna, wzorem jest tło menu głównego.
- **Szop zostaje** i na razie jest jedynym zwierzakiem. Wybór innych może wrócić później.
- **Nowa wersja trafia na 2wieza,** czyli na obecną stronę testową. Wydana gra (`wizzzrd`) zostaje bez zmian.
- **Grafika:** wygląd z `makieta_magia.png` autorowi się nie podoba. Przy wdrażaniu Codex może zrobić wszystkie grafiki od nowa, w jednym stylu. Czego nie chce: bardzo widocznych pikseli, niespójnych kolorów i grubego obrysu wokół wszystkiego. Najpierw próbujemy styl gładki. Gdyby się nie sprawdził, wracamy do pixel artu z większą liczbą detali.
- **Samouczek płynie w trakcie gry.** Żadnych plansz z tekstem. `magia_komiks.png` to tylko wyjaśnienie dla autora.
- **Magia: runy w różdżkach, między różdżkami i w przyciskach** (niżej). Odrzucone: pięć miejsc oraz przyciski zależne od kapelusza.
- **Styl grafiki:** próbujemy gładki. Mag, glutek, grzyb i szop z moich prób się nie podobają. Codex zrobi nowe, w kierunku Brotato lub The Binding of Isaac.
- **Postacie i potwory** można wymienić. Slime się podoba i zostaje. Jeśli Codex nie zrobi reszty w podobnym pikselowym stylu, wolno zmienić styl.
- **Potwór zawsze wyróżnia się kolorem na tle.**
- **Czerwony jest dla wszystkich pocisków potworów,** żeby gracz wiedział, czego unikać.
- **Wersja testowa** ma reset postępu i ustawianie konta na wybrany etap, np. po pierwszej krainie.

## Propozycje (czekają na decyzję)

### Kolory

- Podłogi wszystkich krain są ciemne i spokojne, jak tło menu. Potwory są jasne. Jaskinia lodowa też ma ciemną podłogę, a świecą tylko kryształy.
- Czerwone są też znaki na ziemi, które ostrzegają przed atakiem. Dziś w kodzie są różowe (`DANGER`), a pociski potworów są już czerwone.
- Nic, co należy do gracza, nie jest czerwone. Promień różdżki śmierci jest dziś czerwony, więc zmienia się na białoczarny. Ogień jest pomarańczowo-żółty.

### Styl grafiki

Codex zrobił 6 mrocznych stylów dla 16+: `style16_1-3.jpg`, `style16_4-6.jpg`, a w wielkości z gry `style16_male.jpg`. Oryginały są w `probki/`.

- **Polecany: 6, Komiks.** W małym rozmiarze jest najczytelniejszy: jasne potwory, mocne czarne cienie, mało szczegółów. Najłatwiej też utrzymać go tak samo w wielu obrazkach.
- **Sceny na mapie:** `mapa_style_1.jpg` i `mapa_style_2.jpg`, 8 stylów (Komiks oraz 7 nowych, numery 7-13). Oryginały są w `probki/mapa/`. Najczytelniejsze są 6 (Komiks) i 11 (Proste kształty), najbardziej efektowny jest 10 (Lalki).
- **Próba ruchu i kolorów** dla stylów 6, 7, 10 i 11: `ruch_komiks`, `ruch_drzeworyt`, `ruch_lalki`, `ruch_ksztalty` (pliki `.gif` i `.mp4`), `kolory_proba.jpg`, `kolory_proba_2.jpg`. Codex rysuje 2 klatki na jaskraworóżowym tle, skrypt `makiety/ruch.py` je wycina. Resztę ruchu (skok, zgniecenie, kołysanie) robi kod.
- Kolor zmienia się tylko na wybranej części: szata maga, ciało glutka, kapelusz grzyba. Kości, oczy i cienie zostają. Jeden rysunek wystarcza więc na wiele odmian, kolory kapeluszy oraz stany (trafiony biały, zamrożony niebieski).
- W Lalkach zmiana koloru zostawia plamy starego koloru (grzyb, góra glutka). Jeśli ten styl wygra, Codex narysuje te części w szarości, a kolor nada kod.
- Proste kształty są najczytelniejsze, ale wyglądają najbardziej dziecinnie, a gra jest 16+.
- Potwory nie dostają czerwieni ani mocnego różu, żeby nie myliły się z pociskami.
- Glutek w klatce lotu ma być mniej rozciągnięty, żeby zachował swój kształt.
- **Warianty drzeworytu** (autor o nie poprosił): `drzeworyt_1.jpg`, `drzeworyt_2.jpg`, numery 14-19, oryginały w `probki/drzeworyt/`. Polecane: 19 (Jeden kolor) jako podstawa, z wzorami z 18 (Słowiański) na szacie maga i bossach. Tło zostaje granatowe jak w menu, nie czarne.
- **Kolejne style:** `inne_style_1.jpg`, `inne_style_2.jpg`, numery 20-27, oryginały w `probki/inne/`. Krótka lista do wyboru: 23 (Teatr cieni), 20 (Mieszanka drzeworytów), 10 (Lalki), 6 (Komiks). Polecany: 23, bo ma kolory menu, postacie świecą na ciemnym tle, a skromna animacja pasuje do teatru z papieru.
- Do poprawy: w 20 las jest za jasny, w 23 czerwone pociski dostały wzór płatka śniegu (mają być gładkie).
- **Test stylu 27 (Figurki), autor o niego poprosił:** `ruch_figurki.gif` / `.mp4`, osobne grafiki w `probki/figurki/osobno/` (podgląd: `figurki_osobno.jpg`), pusta plansza `probki/figurki/3_plansza.png`.
  - Jeden rysunek na postać, żadnych klatek. Ruch robi kod: figurka jest przestawiana skokami, stuka o planszę i chwieje się; przy strzale przechyla się w stronę celu; pokonana przewraca się i jest zabierana z planszy; ciężki boss spada, a inne figurki podskakują.
  - Magia to plastikowe żetony, pocisk potwora to czerwona kulka, która się toczy, miejsce lądowania bossa pokazuje czerwony pierścień.
  - Do sprawdzenia: tłum potworów naraz (podstawki zajmują miejsce) i zmiana kolorów figurek.
  - Pomysły, jeszcze bez decyzji: kraina to nowa plansza rozkładana na stole, sklep jako pudełko z przegródkami, losowanie nowych towarów rzutem kością.
- Te sceny to obrazki poglądowe. W grze mapa i każda postać będą osobnymi grafikami.
- Grzyby wyszły w kilku scenach z nogami. W grze mają być bez nóg, bo skaczą.
- 4 (Malowany) i 5 (Cienie) są najładniejsze w dużym rozmiarze, więc mogą służyć do teł i ekranu tytułowego.
- Mag jest fioletowy i na granatowej ścieżce trochę ginie. Dostanie jaśniejszą krawędź albo jaśniejszy akcent.
- Paleta z tła menu, każdy żywioł ma jeden odcień, czerwony jest tylko dla ataków potworów.
- Oczy glutka wyszły kanciaste, bo wzór jest z pikseli. W ostatecznej wersji będą gładkie.

### Magia (`ekran_run_8.png`, decyzja autora)

Osiem miejsc na runy, układ trójkąta jak w obecnej grze:

- **3 w różdżkach:** runa decyduje, czym różdżka strzela. **Bez ulepszania drugą taką samą runą** (decyzja autora).
- **3 między różdżkami:** runa daje efekt obu sąsiednim różdżkom naraz. Każda różdżka ma więc dwa efekty.
- **2 w przyciskach:** jedna na atak, jedna na ratunek.

Kapelusz daje statystyki i cechę, jak w tabeli z sekcji 11 planu. Reakcje, przebudzenie i czysta magia zostają.

**Druga taka sama runa** nie przepada: można ją włożyć do innej różdżki, między różdżki albo w przycisk. Dwie takie same runy po obu stronach jednej różdżki dają jej mocniejszy efekt, jak w obecnej grze (potwierdzone przez autora).

**Przebudzenie (decyzja autora):** dzisiejsze ulepszone strzały (np. większy wybuch ognia, piorun skaczący na 4 wrogów) stają się przebudzeniem głównej różdżki.

**Na ekranie:** linia łączy runę z dwiema różdżkami, na które działa. Małe znaczki przy różdżce pokazują jej efekty. Gdy gracz przeciąga runę, świeci miejsce docelowe i obie różdżki, które na tym zyskają. Zamieniona runa wraca do torby.

**Kolejność nauki w Podróży (propozycja):** miejsca pojawiają się po kolei, więc gracz nigdy nie widzi ośmiu pustych naraz.

| Kraina | Nowe miejsca | Co gracz odkrywa |
|---|---|---|
| Wieża | 1 różdżka | strzela sama |
| Mroczny las | runa obok różdżki, na koniec 2. różdżka | nowa runa to nowy strzał, runa obok daje efekt |
| Mgliste bagno | 3. różdżka i pozostałe miejsca między nimi | jedna runa działa na dwie różdżki, dwa żywioły dają reakcję |
| Lodowa jaskinia | przycisk ataku | ta sama runa w przycisku działa inaczej |
| Stary cmentarz | przycisk ratunku | jak uciec z tłoku |
| Świątynia gwiazd | | czysta magia i przebudzenie |

### Sklep: C, krok po kroku (decyzja autora)

Najpierw wybór towaru na dużych kartach, potem osobny ekran z miejscem (`sklep_B_C.png`). Wersje A i B odpadły.

**Runy i przedmioty osobno, w dwóch krokach** (`sklep_dwa_kroki.png`, decyzja autora). Wersja z dwoma stoiskami odpadła.

1. Po fali gracz wybiera 1 z 3 run, **za darmo**, i wkłada ją w miejsce. Pod kartami widać krąg.
2. Potem kupuje przedmioty za monety. Pod kartami widać statystyki.

- Na start jest 1 runa, a miejsc 8, więc trzeba jeszcze 7 run. Propozycja: po falach 1, 2, 3, 4, 6, 7 i 9. Krąg jest pełny przed przebudzeniem na fali 10. Do sprawdzenia w testach.
- Po pozostałych falach są tylko przedmioty.
- Run się nie sprzedaje, można je przekładać. W Próbie nowa runa na zajętym miejscu zastępuje starą.
- W pierwszym wyborze zawsze jest runa, która daje reakcję z główną różdżką.

**Podróż, przy ognisku** (decyzja autora): ten sam ekran run, tylko ze znalezionymi runami. Zamieniona runa wraca do torby.

Zasady wspólne:

- Zamiast opisu jest mała scenka na tarczy, która pokazuje, co robi runa lub przedmiot. W grze będzie się ruszać.
- Wybrana runa: świecą miejsca, do których pasuje, i różdżki, które na tym zyskają.
- Karta przedmiotu od razu pokazuje, które statystyki rosną, a które spadają. Po dotknięciu widać nowe wartości. Zielone w górę, pomarańczowe w dół, nie czerwone, bo czerwony jest dla pocisków potworów.
- Gdy brakuje monet, cena jest przygaszona.
- U góry droga przez 15 fal z koronami tam, gdzie elity i boss.

### Potwory

- Generator obrazków słabo radzi sobie z klatkami chodzenia. Wybieramy więc potwory, które ruszają się jak slime: skaczą, lewitują albo się toczą. Wystarcza im jeden obrazek, a ruch robi kod.

### Wersja testowa

Panel "Testy" już jest w grze i ma reset postępu oraz ułatwienia. Dochodzi lista obrazków etapów: początek, każda kraina, każdy boss i koniec. Dotknięcie ustawia runy, różdżki, kapelusze, przedmioty i zwierzaki tak, jak miałby je gracz w tym miejscu.

### Koniec Podróży

Egzamin działa na zasadach Próby, więc powstanie razem z nią. Na razie Podróż kończy się Kolosem i powrotem do Wieży.

## Codex

**Kolejność (propozycja):** najpierw 6 próbek stylu (`CODEX_PROBKI.md`), każda z tym samym zestawem: mag, slime, grzyb, duch, szop oraz przycisk z runą. Autor wybiera jedną, a dopiero potem powstaje reszta. We wszystkich próbkach zostają kolory tła menu, slime o podobnym kształcie, jasne potwory i czerwone ataki potworów.

Decyzja autora: używamy Codexa z komputera autora. W sesji w chmurze nie ma programu, a serwery OpenAI są zablokowane, więc obrazki powstają na komputerze autora. Połączenie działa od 2026-12-25: osobny folder `wieza-probki`, skrypt `probki/zrob.py`, wyniki trafiają na tę gałąź.

## Do decyzji

- [x] Sklep: C, krok po kroku.
- [x] Runy i przedmioty osobno, w dwóch krokach. Runa za darmo. Przy ognisku ten sam ekran run.
- [x] Magia: 3 runy w różdżkach, 3 między nimi, 2 w przyciskach. Bez ulepszania różdżki drugą taką samą runą.
- [x] Codex: lokalnie, na komputerze autora.
- [x] Zwierzaki: na razie tylko szop, w nowym wyglądzie.
- [x] Gdzie: 2wieza.
- [ ] Wygląd postaci i potworów: wybór stylu 1-27, najlepiej z krótkiej listy: 23, 20, 10, 6.
- [ ] Znak autora, żeby zacząć pisać kod gry.
