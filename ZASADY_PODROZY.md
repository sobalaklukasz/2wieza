# Zasady i ustalenia do budowy Podróży

Stan: 2026-12-25. **Kod gry czeka na znak autora.**

## Ustalone przez autora

- **Teraz tylko Podróż,** cała, ze wszystkimi krainami. Próba będzie później.
- **Interfejs** ma być bardzo czytelny i oparty na obrazkach. Tekstu mało, bo nikt go nie czyta. Wolno zmienić wszystko: czcionkę, przyciski, układ.
- **Kolorystyka** zostaje obecna, wzorem jest tło menu głównego.
- **Szop zostaje** i na razie jest jedynym zwierzakiem. Wybór innych może wrócić później.
- **Nowa wersja trafia na 2wieza,** czyli na obecną stronę testową. Wydana gra (`wizzzrd`) zostaje bez zmian.
- **Grafika:** wygląd z `makieta_magia.png` autorowi się nie podoba. Przy wdrażaniu Codex może zrobić wszystkie grafiki od nowa, w jednym stylu. Czego nie chce: bardzo widocznych pikseli, niespójnych kolorów i grubego obrysu wokół wszystkiego. Pixel art może być, ale z większą liczbą detali. Obrazki z Codexa przerabiamy potem na czysty pixel art.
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

### Styl grafiki do próbek w Codexie

- Gładki, jak próba 1 w `style_proby.png`, ale z zupełnie nowymi postaciami.
- Kierunek Brotato lub Isaac: proste, śmieszne kształty, duża głowa, małe nogi, wyraźna mina. Własne projekty, bez kopiowania ich postaci.
- Obie te gry mają gruby ciemny obrys, a autorowi gruby obrys się nie podoba. W próbkach będą więc dwie wersje: bez obrysu i z cienkim obrysem.
- Jedna paleta z tła menu: granat, fiolet, morska zieleń, złoto. Każdy żywioł ma jeden odcień.
- Slime ma zachować kształt modelu z obecnej gry, który autor lubi.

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

**Rozdzielenie run i przedmiotów (autor to rozważa).** Runa wymaga wybrania miejsca, przedmiot nie. Każdy ekran może więc pokazywać tylko to, co potrzebne: przy runach krąg, przy przedmiotach statystyki.

1. **Dwa kroki** (`sklep_dwa_kroki.png`, polecane): po fali wybierasz 1 z 3 run bez monet i wkładasz ją. Potem kupujesz przedmioty za monety.
   - Na start jest 1 runa, a miejsc 8, więc trzeba jeszcze 7 run. Propozycja: po falach 1, 2, 3, 4, 6, 7 i 9. Krąg jest pełny przed przebudzeniem na fali 10. Do sprawdzenia w testach.
   - Po pozostałych falach są tylko przedmioty.
   - Run się nie sprzedaje, można je przekładać. Nowa runa na zajętym miejscu zastępuje starą.
   - Znika problem z obecnej gry, w której runy trafiają się losowo, a po zapełnieniu miejsc trzeba było czymś zastąpić ich kartę.
   - Uwaga: darmowa runa była już w grze (`GIFT_ON`) i autor ją wyłączył. Wtedy była dodatkiem do run ze sklepu, tu je zastępuje.
2. **Dwa stoiska** (`sklep_dwa_stoiska.png`): przełącznik między runami a przedmiotami, wspólne monety.

W Podróży przy ognisku jest ten sam krok z runami, tylko ze znalezionymi runami (propozycja).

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

**Kolejność (propozycja):** najpierw 3 próbki stylu, każda z tym samym zestawem: mag, slime, inny potwór, przycisk i kawałek krainy. Autor wybiera jedną, a dopiero potem powstaje reszta. We wszystkich próbkach zostają kolory tła menu, slime o podobnym kształcie, jasne potwory i czerwone ataki potworów.

Decyzja autora: używamy Codexa z komputera autora. W sesji w chmurze nie ma programu, a serwery OpenAI są zablokowane, więc grafiki powstaną dopiero po połączeniu z komputerem.

## Do decyzji

- [x] Sklep: C, krok po kroku.
- [ ] Runy i przedmioty osobno: dwa kroki czy dwa stoiska?
- [x] Magia: 3 runy w różdżkach, 3 między nimi, 2 w przyciskach. Bez ulepszania różdżki drugą taką samą runą.
- [x] Codex: lokalnie, na komputerze autora.
- [x] Zwierzaki: na razie tylko szop, w nowym wyglądzie.
- [x] Gdzie: 2wieza.
- [ ] Wygląd postaci i potworów: po próbkach z Codexa.
- [ ] Znak autora, żeby zacząć pisać kod gry.
