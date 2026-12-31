# Zapisy z gry (logi)

Autor, 2026-12-31: „chcę same statystyki, żeby użyć je do balansowania”. Od v262 zapisy **nie mówią, kto grał ani na czym**: nie ma kodu gracza, telefonu, wielkości ekranu, języka, drogi maga ani kodu pokoju. Nie dodawać niczego, co odróżnia graczy. (Do v261 zapis miał kod gracza; stare zapisy dalej leżą w bazie pod starymi kodami.)

- **Co wysyła:** `logi.js`, wpięte w `gra.js` (ciosy, krok, klatka), `podroz.js` (bieg, wstęp, koniec), `stol.js`, `kupcy.js`.
- **Dokąd:** baza Firebase `wizzzrd-307f0`, ścieżka `/fig/<t1|v1>/gracz/stat<RRRRMMDD>/<zapis>` (wspólna teczka dnia, czas UTC; reguły bazy bez zmian, bo nazwa ma 12 znaków); `t1` to strona testowa, `v1` wydana. Tę samą bazę ma Wieża Maga, dlatego do konsoli wkleja się zawsze **cały** plik `firebase/reguly.json` (zakładka Rules, potem Publish).
- **Kto to przeczyta:** każdy, kto zajrzy w kod gry, bo teczki dnia mają zgadywalne nazwy. Dlatego nie może w nich być nic o ludziach. Zapisów nie da się zmienić ani skasować z gry.
- **Czego nie ma:** imion, wpisanych tekstów, kodów pokoi, adresów. Polityka prywatności: `prywatnosc.html` (autor, 2026-12-30), wejście z Opcji w menu; mówi po polsku i po angielsku dokładnie to, co jest niżej, więc nowe pole albo nowy serwer oznacza poprawkę także tam.
- **Kiedy nie wysyła:** poza `*.github.io`, w testach bez okna, w przeglądarce sterowanej skryptem i z `?nolog` w adresie.
- **Bez internetu albo bez reguł** zapisy czekają w telefonie (najwyżej 400) i wychodzą, gdy baza je przyjmie.

## Czytanie

`python robocze/staty.py --dni 30`: gdzie giną, czasy, co zabiera życie, które comba, rzeczy, kości i magowie wygrywają, płynność i błędy. Więcej w nagłówku pliku. `python robocze/logi.py stat20261231`: po kolei wszystko z jednego dnia. `python robocze/lacze.py`: ostatnie próby gry we dwóch.

## Zapisy (pole `e`)

Każdy ma `p` (teczka dnia), `s` (losowe przy każdym włączeniu), `n` (numer), `at` (pełna godzina), `v` (wersja), `t` (czas bazy). Listy to tekst JSON, najwyżej 3000 znaków; nazwy pól najwyżej 12 znaków. Zapis może dojść dwa razy: rozpoznaje się go po `s`+`n`.

| `e` | kiedy | co jest w środku |
|---|---|---|
| `start` | włączenie gry | `wczyt`: po ilu sekundach menu, `kr` i `nr`: gdzie jest Przygoda, `pad`: na jakim ekranie poprzednio zniknęła bez pożegnania |
| `bieg` | wejście na planszę | tryb, mag, kraina, miejsce, monety, układ, półka, rzeczy |
| `wstep` | mag podniósł pierwszy ogień | ile trwał wstęp |
| `arena` | koniec walki | wynik (`wygrana`, `smierc`, `menu`, `urwana`), czas, życie, monety, wrogowie, układ, comba, `ciosy` [czas, kto, ile, dotyk/pole/pocisk], czary ze środka, ile czar czekał gotowy, ruch, płynność, `blisko`: jak daleko średnio był najbliższy wróg; w Egzaminie też `rodz` (rodzaje potworów), `klat` (klątwy), `zas` (zasada wyzwania dnia) |
| `kosc` | wzięcie kości | z czego wybierał, co wziął, po ilu sekundach |
| `stol` | odejście od stołu | układ przed (pola z `0`) i po, co wypadło, przerzuty, łączenia, przestawienia, czas |
| `kram` | wyjście od kupca | oferta, gry, monety, żetony, co kupił, czas |
| `lacze` | próba gry ze znajomym | `rola`, `wynik` (`gra` albo powód), `sek`, `ntfy` i `baza` (czy słuchała, ile razy padła, kod odmowy), `dziennik`: [sekunda, co się stało], bez adresów i bez kodu pokoju |
| `koniec` | ekran końca | wynik, kto zabił, monety |
| `wizyta` | odłożenie telefonu | sekundy na każdym ekranie, błędy |
| `blad` | błąd gry | treść i ekran |

## Sprawdzanie

`node robocze/boty/logi_test.mjs <folder repo> <plik.json>`: bot gra, a udawana baza na tym komputerze przepuszcza tylko to, na co pozwalają prawdziwe reguły. `node robocze/boty/reguly.mjs`: same reguły. Do prawdziwej bazy testy nic nie wysyłają. Nowe pole: nazwa do 12 małych liter, cyfr i `_`, potem jeden przebieg `logi_test.mjs`.
