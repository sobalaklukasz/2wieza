# Zasady i ustalenia do budowy Podróży

Stan: 2026-12-25. **Kod gry czeka na znak autora.**

## Ustalone przez autora

- **Teraz tylko Podróż,** cała, ze wszystkimi krainami. Próba będzie później.
- **Interfejs** ma być bardzo czytelny i oparty na obrazkach. Tekstu mało, bo nikt go nie czyta. Wolno zmienić wszystko: czcionkę, przyciski, układ.
- **Kolorystyka** zostaje obecna, wzorem jest tło menu głównego.
- **Szop zostaje,** a gracz może wybierać zwierzaka.
- **Brakujące grafiki** generuje Codex.
- **Postacie i potwory** można wymienić. Slime się podoba i zostaje. Jeśli Codex nie zrobi reszty w podobnym pikselowym stylu, wolno zmienić styl.
- **Potwór zawsze wyróżnia się kolorem na tle.**
- **Czerwony jest dla wszystkich pocisków potworów,** żeby gracz wiedział, czego unikać.
- **Wersja testowa** ma reset postępu i ustawianie konta na wybrany etap, np. po pierwszej krainie.

## Propozycje (czekają na decyzję)

### Kolory

- Podłogi wszystkich krain są ciemne i spokojne, jak tło menu. Potwory są jasne. Jaskinia lodowa też ma ciemną podłogę, a świecą tylko kryształy.
- Czerwone są też znaki na ziemi, które ostrzegają przed atakiem. Dziś w kodzie są różowe (`DANGER`), a pociski potworów są już czerwone.
- Nic, co należy do gracza, nie jest czerwone. Promień różdżki śmierci jest dziś czerwony, więc zmienia się na białoczarny. Ogień jest pomarańczowo-żółty.

### Potwory

- Generator obrazków słabo radzi sobie z klatkami chodzenia. Wybieramy więc potwory, które ruszają się jak slime: skaczą, lewitują albo się toczą. Wystarcza im jeden obrazek, a ruch robi kod.

### Zwierzaki

Jeden naraz, każdy robi jedną rzecz. Siedzą przy ognisku, a wybiera się je dotknięciem.

| Zwierzak | Kiedy | Co robi |
|---|---|---|
| Szop | od początku | przynosi rzeczy z ziemi |
| Mały glutek | po lesie | skacze na wrogów i ich spowalnia |
| Żółw | po bagnie | co jakiś czas przyjmuje trafienie za gracza |
| Pingwin | po jaskini | ślizga się i przewraca wrogów |
| Duszek | po cmentarzu | przynosi serce, gdy jest źle |
| Smoczek | po świątyni | strzela razem z graczem |

### Wersja testowa

Panel "Testy" już jest w grze i ma reset postępu oraz ułatwienia. Dochodzi lista obrazków etapów: początek, każda kraina, każdy boss i koniec. Dotknięcie ustawia runy, różdżki, kapelusze, przedmioty i zwierzaki tak, jak miałby je gracz w tym miejscu.

### Koniec Podróży

Egzamin działa na zasadach Próby, więc powstanie razem z nią. Na razie Podróż kończy się Kolosem i powrotem do Wieży.

## Codex: czego brakuje

W tej sesji nie ma programu, logowania ani dostępu do serwerów OpenAI. Możliwości:

1. Klucz API OpenAI zapisany w ustawieniach środowiska. Obrazki są płatne osobno.
2. Logowanie kontem ChatGPT. Trzeba dopuścić serwery OpenAI, a generowanie obrazków tą drogą trzeba najpierw sprawdzić.

## Do decyzji

- [ ] Magia: pięć miejsc zamiast run obok różdżek (`STRATEGIA.md`, wariant D).
- [ ] Codex: klucz API czy konto ChatGPT.
- [ ] Zwierzaki z tabeli.
- [ ] Osobny link testowy, żeby obecna gra działała bez zmian.
