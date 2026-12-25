# Zasady i ustalenia do budowy Podróży

Stan: 2026-12-25. **Kod gry czeka na znak autora.**

## Ustalone przez autora

- **Teraz tylko Podróż,** cała, ze wszystkimi krainami. Próba będzie później.
- **Interfejs** ma być bardzo czytelny i oparty na obrazkach. Tekstu mało, bo nikt go nie czyta. Wolno zmienić wszystko: czcionkę, przyciski, układ.
- **Kolorystyka** zostaje obecna, wzorem jest tło menu głównego.
- **Szop zostaje** i na razie jest jedynym zwierzakiem. Wybór innych może wrócić później.
- **Nowa wersja trafia na 2wieza,** czyli na obecną stronę testową. Wydana gra (`wizzzrd`) zostaje bez zmian.
- **Grafika:** wygląd z `makieta_magia.png` autorowi się nie podoba. Przy wdrażaniu Codex może zrobić wszystkie grafiki od nowa, w jednym stylu. Makieta pokazuje tylko układ i działanie, nie wygląd.
- **Postacie i potwory** można wymienić. Slime się podoba i zostaje. Jeśli Codex nie zrobi reszty w podobnym pikselowym stylu, wolno zmienić styl.
- **Potwór zawsze wyróżnia się kolorem na tle.**
- **Czerwony jest dla wszystkich pocisków potworów,** żeby gracz wiedział, czego unikać.
- **Wersja testowa** ma reset postępu i ustawianie konta na wybrany etap, np. po pierwszej krainie.

## Propozycje (czekają na decyzję)

### Kolory

- Podłogi wszystkich krain są ciemne i spokojne, jak tło menu. Potwory są jasne. Jaskinia lodowa też ma ciemną podłogę, a świecą tylko kryształy.
- Czerwone są też znaki na ziemi, które ostrzegają przed atakiem. Dziś w kodzie są różowe (`DANGER`), a pociski potworów są już czerwone.
- Nic, co należy do gracza, nie jest czerwone. Promień różdżki śmierci jest dziś czerwony, więc zmienia się na białoczarny. Ogień jest pomarańczowo-żółty.

### Magia na ekranie (`makieta_magia.png`)

- Kształt mówi, do czego służy miejsce: kwadrat to różdżka, gwiazda to atak, tarcza to ratunek. Te same kształty mają przyciski w walce.
- Romby pod miejscem to poziom, od 1 do 3.
- Gdy gracz przeciąga runę, każde miejsce pokazuje obrazkiem, co runa tam zrobi. Trójkąt w górę to wyższy poziom, strzałki to zamiana.
- Zamieniona runa wraca do torby, nic nie przepada.
- Linia z błyskiem między różdżkami oznacza, że ich żywioły dają reakcję.
- Życie i serca są zielone, bo czerwony jest tylko dla ataków potworów.
- Pasek u góry pokazuje drogę: ognisko, gdzie jest gracz, skrzynia, boss.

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

- [ ] Magia: pięć miejsc zamiast run obok różdżek (`STRATEGIA.md`, wariant D). Makieta: `makieta_magia.png`.
- [x] Codex: lokalnie, na komputerze autora.
- [x] Zwierzaki: na razie tylko szop.
- [x] Gdzie: 2wieza.
