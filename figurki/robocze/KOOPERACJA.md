# Egzamin we dwóch (kooperacja): zasady i budowa

Zamówienie autora z 2026-12-29: „Zaimplementuj grę w kooperacji egzamin. Zaplanuj a potem zaimplementuj”.

## Co widzi gracz
1. Ekran Egzaminu, zakładka **Ze znajomym**: ten sam wybór postaci, a pod nim **Stwórz pokój** i **Mam kod**.
2. Pierwszy telefon pokazuje kod (dziś 4 cyfry, po nowych regułach bazy 6, `CYFR` w `siec.js`), drugi je wpisuje. Potem obaj stoją obok siebie, można jeszcze zmienić postać, każdy stuka **Gotowe**.
3. Komisja rzuca raz dla obu (te same kości na obu telefonach). Darmowy przerzut ma raz jeden, raz drugi (egzamin 1 ten, kto stworzył pokój). Gdy obaj stukną **Do stołu**, zaczyna się wspólna mapa.
4. Każdy ma własny stół, własne kości, runy, rzeczy, monety i kupca. Kto skończył, idzie dalej i czeka na arenie.
5. Walka na arenie i z bossem zaczyna się dopiero, gdy obaj są w środku.
6. Zdany egzamin prowadzi obu na następny rzut. Oblany: jedna wspólna poprawka. **Poprawka** albo **Kończę** stuknięte przez jednego działa dla obu. Na końcu świadectwo (bez rankingu), a **Zagraj jeszcze raz** wraca do pokoju bez nowego kodu.

## Zasady (te od autora są z poprzedniej gry we dwóch)
- Dwa razy więcej wrogów, każdy ma o 20% więcej życia, bossowie mają 250% życia (autor).
- Mag bez życia leży. Drugi staje obok na 2 sekundy i leżący wstaje z połową życia (autor). Wstaje też sam po wygranej walce.
- Leżą obaj: egzamin oblany.
- Każdy telefon ma swoje monety z każdego wroga (żaden nie zabiera drugiemu). Wrogów jest 2 razy więcej, więc każdy płaci na jednym telefonie połowę: razem tyle, ile w grze samemu.
- Wrogowie idą do najbliższego stojącego maga.
- Walka nie staje, gdy ktoś otworzy pauzę.
- Kto wyjdzie, wraca do menu. Drugi gra dalej sam, obojętnie który to był. Od następnej fali wrogów jest znowu tylu, co w grze samemu, a boss, który już stoi, słabnie do zwykłego życia.
- Gdy drugi telefon milczy ponad 1,6 s (zgasł ekran, słaby zasięg), walka staje u obu z napisem „Czekam na drugiego gracza”. Po około 20 s ciszy ten, kto został, gra dalej sam. Nie dotyczy to stołu i kupca: tam każdy robi swoje.
- Oba telefony muszą mieć tę samą wersję gry (`v=`), inaczej pokój prosi o odświeżenie strony.
- Gra we dwóch nie rusza zapisu ani rankingu gry samemu i nie zapisuje się: po zamknięciu strony zaczyna się od nowa.

## Jak to działa
- `siec.js` (`Siec`): spotkanie po kodzie, potem bezpośrednie łącze WebRTC. Nic osobistego nie jest wysyłane.
- **Od v253 działa tylko baza Firebase.** ntfy.sh blokuje wiadomości z gry (403 „blocked”), więc jest wyłączone; w próbach zostało (`__ntfyTest`). Poniżej opis obu.
- **Spotkanie idzie dwiema skrzynkami naraz, wystarczy jedna wspólna** (v251, autor 2026-12-30: „on ma łączę, a potem brak internetu”). Pierwsza to darmowe ntfy.sh. Limity liczy na adres w internecie (30 słuchających, 250 wiadomości dziennie), a w sieci komórkowej jeden adres ma wielu ludzi, więc odmawia też komuś, kto nic nie zużył; niektóre sieci i blokady reklam odcinają je całkiem. Druga to baza gry w Firebase, `fig/<t1|v1>/pokoj/<kod>`: działa, gdy w bazie są reguły `pokoj` z `robocze/firebase/reguly.json` (wkleja je autor). Bez nich baza odmawia i gra używa samego ntfy.
- Wiadomości w bazie telefon kasuje 5 s po połączeniu albo po rezygnacji i przy zamykaniu strony, a gospodarz przy wejściu do pokoju kasuje resztki starsze niż 10 minut. Są w nich adresy sieciowe telefonów, dlatego mówi o tym `prywatnosc.html`.
- Słuchanie ntfy: na zmianę gniazdo i zwykły strumień (`/sse`), bo niektóre sieci nie przepuszczają gniazd. Wysyłanie bez własnych nagłówków (`?cache=no&firebase=no`), bo inaczej przeglądarka pyta najpierw serwer o zgodę i zużywa limit dwa razy szybciej.
- Napisy: „Brak internetu” tylko wtedy, gdy telefon nie pobierze nawet pliku ze strony gry; gdy odmawiają same skrzynki, „Serwer nie odpowiada. Zmień Wi-Fi na dane komórkowe albo odwrotnie.” Na odpowiedź serwera gra czeka 20 s.
- Każda próba zostawia w zapisach z gry wpis `lacze` (`robocze/LOGI.md`): czy wyszła i czym odmówiła która skrzynka. Bez kodu pokoju.
- `duo.js` (`Duo`): ekrany pokoju i cała wspólna gra.
- **Każdy telefon liczy swojego maga** (ruch, czary, rzeczy, stół), więc sterowanie nigdy się nie spóźnia.
- **Wrogów prowadzi telefon, który stworzył pokój** (gospodarz): dokąd idą, kiedy biją, kiedy przychodzą. Drugi telefon (gość) dostaje ich stan 16 razy na sekundę i pokazuje go z opóźnieniem 0,12 s, dzięki czemu ruch jest płynny. Raz na sekundę idzie pełny spis żywych wrogów i kto na nim nie jest, znika też u gościa.
- Czary gościa działają u niego od razu; co zmieniły we wrogach (życie, mróz, popchnięcie, śmierć), wraca do gospodarza jako różnica.
- Ciosy wrogów gospodarz wysyła jako kształt (koło albo pas), a każdy telefon sprawdza tylko swojego maga. Kule, głazy i sieci lecą na obu.
- Mapa powstaje na obu telefonach z tego samego ziarna (`Duo.sianie`), listę miejsc wysyła gospodarz, a suma kontrolna sprawdza, czy wyszło to samo (różne telefony różnie liczą sinusy).
- W jedną stronę idzie 3,5–4 KB na sekundę.
- `s.egz.duo` musi być ustawione przed `Kom.poziom`, bo inaczej poprawka (`egz.kop`) wróciłaby jako gra dla jednego.
- Drugiego maga i jego czary rysuje się tym samym kodem co własnego: `Duo.jako` na chwilę podstawia jego `S` i `PDR`.

## Test
Wszystko z głównego folderu repo, bez okna i bez dźwięku. Dwie gry stoją obok siebie w jednej przeglądarce, łączą się prawdziwym WebRTC, a ntfy.sh jest podmienione na kanał wewnątrz przeglądarki, więc nic nie wychodzi na zewnątrz.

- `node figurki/robocze/boty/duo.mjs . PRZEDROSTEK SKRYPT.mjs`: uruchamia skrypt, który dostaje `evA` (kto stworzył pokój), `evB` (kto wpisał kod), `ev`, `foto`, `zz`. Zamiast `.` można dać `live`, wtedy bierze opublikowaną stronę.
- `boty/dwa_boty.mjs` (z `dwa_boty.js`): dwa boty przechodzą razem egzaminy. Zmienne: `A`, `B` magowie, `N` przyspieszenie, `CEL` który egzamin, `NIESM=1` nieśmiertelni, `LAG=90` opóźnienie łącza w ms. Wypisuje `BLAD`, `STOI` albo `DOSZLI`.
- `boty/lacze.mjs`: łączenie, gdy coś zawodzi (jedna albo obie skrzynki, same gniazda, brak internetu, zły kod, gospodarz, który na chwilę wyszedł). Baza jest w tej próbie też udawana.

Sprawdzone tylko tak, na komputerze. **Niesprawdzone:** dwa prawdziwe telefony, Safari, sieć komórkowa, prawdziwe ntfy.sh, dźwięk. ntfy.sh sprawdzone z komputera tylko przez słuchanie, bez wysyłania; baza bez reguł nie była sprawdzana wcale. Łącze jest bezpośrednie, bez serwera pośredniczącego, więc w niektórych sieciach telefony mogą się nie znaleźć („Nie udało się połączyć”).
