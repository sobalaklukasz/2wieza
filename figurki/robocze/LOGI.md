# Zapisy z gry (logi)

Autor, 2026-12-29: „Zrób, żeby dane z tej wersji gry były wrzucane do logów, żebyś mógł widzieć, jak gracz gra”.

- **Co wysyła:** `logi.js`, wpięte w `gra.js` (ciosy, krok, klatka), `podroz.js` (bieg, wstęp, koniec), `stol.js`, `kupcy.js`, `opcje.js` (kod gracza).
- **Dokąd:** baza Firebase `wizzzrd-307f0`, ścieżka `/fig/<t1|v1>/gracz/<kod>/<zapis>`; `t1` to strona testowa, `v1` wydana. Tę samą bazę ma Wieża Maga, dlatego do konsoli wkleja się zawsze **cały** plik `firebase/reguly.json` (zakładka Rules, potem Publish).
- **Kto to przeczyta:** tylko ten, kto zna kod gracza (12 losowych znaków). Listy graczy nie da się pobrać, zapisów nie da się zmienić ani skasować. Kod widać w Opcjach na stronie testowej, a stuknięcie go kopiuje. Wszystkich graczy naraz ma tylko autor: konsola, „Export JSON”.
- **Czego nie ma:** imion, wpisanych tekstów, kodów pokoi, adresów. Polityka prywatności: `prywatnosc.html` (autor, 2026-12-30), wejście z Opcji w menu; mówi po polsku i po angielsku dokładnie to, co jest niżej, więc nowe pole albo nowy serwer oznacza poprawkę także tam. Przed wydaniem autor musi podać adres do kontaktu i zdecydować, jak długo trzymać zapisy.
- **Kiedy nie wysyła:** poza `*.github.io`, w testach bez okna, w przeglądarce sterowanej skryptem i z `?nolog` w adresie.
- **Bez internetu albo bez reguł** zapisy czekają w telefonie (najwyżej 400) i wychodzą, gdy baza je przyjmie.

## Czytanie

`python robocze/logi.py KOD` pokazuje bieg po biegu, arena po arenie, a na końcu podsumowanie. Więcej w nagłówku pliku. `python robocze/logi.py KOD KOD2 … --lejek`: ilu graczy doszło do którego kroku i na czym skończyli (do testu z dziećmi).

## Zapisy (pole `e`)

Każdy ma `p` (kod), `s` (uruchomienie), `n` (numer), `at` (czas telefonu), `v` (wersja), `t` (czas bazy). Listy to tekst JSON, najwyżej 3000 znaków; nazwy pól najwyżej 12 znaków. Zapis może dojść dwa razy: rozpoznaje się go po `p`+`s`+`n`.

| `e` | kiedy | co jest w środku |
|---|---|---|
| `start` | włączenie gry | które to uruchomienie, ekran, telefon, język, sterowanie, dźwięk, `wczyt`: po ilu sekundach menu, `pliki` i `mb`: ile do tej chwili poszło z sieci, `ukryta`: strona była w tym czasie schowana, `pad`: na jakim ekranie poprzednio zniknęła bez pożegnania |
| `bieg` | wejście na planszę | tryb, mag, kraina, miejsce, monety, układ, półka, rzeczy |
| `wstep` | mag podniósł pierwszy ogień | ile trwał wstęp |
| `arena` | koniec walki | wynik (`wygrana`, `smierc`, `menu`, `urwana`), czas, życie, monety, wrogowie, układ, comba, `ciosy` [czas, kto, ile, dotyk/pole/pocisk], czary ze środka, ile czar czekał gotowy, ruch, płynność, `tor`: co pół sekundy czas, miejsce, życie, ilu wrogów, jak blisko |
| `kosc` | wzięcie kości | z czego wybierał, co wziął, po ilu sekundach |
| `stol` | odejście od stołu | układ przed (pola z `0`) i po, co wypadło, przerzuty, łączenia, przestawienia, czas |
| `kram` | wyjście od kupca | oferta, gry, monety, żetony, co kupił, czas |
| `lacze` | próba gry ze znajomym | `rola` (gospodarz, gosc), `wynik` (`gra` albo powód: `serwer`, `siec`, `niema`, `zajety`, `nieudalo`, `odszedl`), `sek`, a dla każdej skrzynki (`ntfy`, `baza`): czy słuchała, ile razy padła, ostatni kod odmowy; `tel`, `pokoj` (kod) i `dziennik`: [sekunda, co się stało] po kolei, bez adresów. Dalsze wyniki: `przerwane`, `zamkniete`, `po ...` (koniec gry, która już trwała). Ten sam zapis leży też pod `lacze000` + kod pokoju; `robocze/lacze.py KOD_GRACZA` kładzie obok siebie oba telefony |
| `koniec` | ekran końca | wynik, kto zabił, monety |
| `wizyta` | odłożenie telefonu | sekundy i dotknięcia na każdym ekranie, `pliki` i `mb` z sieci od włączenia, błędy |
| `blad` | błąd gry | treść i ekran |

## Sprawdzanie

`node robocze/boty/logi_test.mjs <folder repo> <plik.json>`: bot gra, a udawana baza na tym komputerze przepuszcza tylko to, na co pozwalają prawdziwe reguły. `node robocze/boty/reguly.mjs`: same reguły. Do prawdziwej bazy testy nic nie wysyłają. Nowe pole: nazwa do 12 małych liter, cyfr i `_`, potem jeden przebieg `logi_test.mjs`.
