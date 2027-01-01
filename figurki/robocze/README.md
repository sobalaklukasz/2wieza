# Pliki robocze do Figurek

Gra z nich nie korzysta. Są tu po to, żeby dało się dalej pracować na innym komputerze. Opis całości: [`../NOTATKI_SESJI.md`](../NOTATKI_SESJI.md).

Python: `pip install pillow numpy opencv-python`. **Skrypty uruchamiać z folderu, w którym leżą**, bo ścieżki do gry są względne (`../../`).

## `menu/`

Trzy odrzucone tła menu (menu13) i dawne obrazy menu (`menu_do_v207.webp`, `menu_v208.webp`, `menu_v209.webp`, `menu_v210.webp`), 846×1832, bez logo i przycisków. Obecny obraz to `g/menu5.webp`.

1. `menu13_tlo_1.png`: Rzut przy ognisku
2. `menu13_tlo_2.png`: Figurki na planszy
3. `menu13_tlo_3.png`: Mag siedzi na kości

## `obrazy/`

Namalowane obrazy na zapas, z podglądem w każdym folderze: [`obrazy/README.md`](obrazy/README.md).

## Na wierzchu

- `pub.sh`: publikacja nowej wersji gry (numer większy niż na stronie i niż każdy dawny; każdy kłopot kończy się słowem STOP i błędem): testy naraz, wysłanie, czekanie na stronę i porównanie plików. Puszczać w tle
- `wersje.py NUMER`: adresy ze skrótem treści, tabela `../wersje.js` i numer wydania; robi to `pub.sh`
- `zywo.py`: czy strona ma te same pliki co repo
- `lat.py`: funkcje do bezpiecznego podmieniania fragmentów kodu

## `grafiki/`

- `maluj.sh`: malowanie obrazów przez Codex CLI
- `tnij.py`: wycinanie z tła, kości klątwy i szop z młotem
- `mA*.py`: mag Podróży (ciało, zęby, różdżki); `mB2.py`, `mB3.py`: postacie Egzaminu; `glowy.py`: głowy postaci
- `pom4.py`, `nowi4.py`, `broda4.py`, `drzewo4.py`: czterej nowi magowie, żarząca się broda i jej siwy dół (z namalowanego `k_791`; `k_792`–`k_796` to makiety, których autor nie wybrał), drzewo, topór i kula disco (bez cv2, zapisują do `mag4/`); `oczy4.py` wkleja Neonidasowi oczy z `k_740` (wynik `k_747`, przed `nowi4.py`); `wlosy4.py` robi trzy etapy rudych włosów Sztormira i potworka w dwóch pozach (po `nowi4.py`); `postacie4.py` dokłada ich głowy i kopiuje wszystko do `g/`. Oryginały `k_70*`–`k_77*.png` są tylko na komputerze autora: to wizerunki prawdziwych osób, zdjęć nie wrzucać do repo
- `spod.py`: mierzy podstawki figurek do cieni (tabela `SPOD` w `gra.js`)
- `otoczenie229.py ORYGINAŁY FOLDER_G`: skała pod wielką ruiną z mapy gwiazd i drzewo z cmentarza bez sznura (oryginały: `ar_gwiazdy_0.webp` i `cmentarz/l_d6.webp` z v228)
- `lodowy_las.py`: drzewa, skały i ziemia Lodowej jaskini (obrazy `ar_lod_*`, `ar_skala`, `ar_tafla`); `lod_zdjecia.mjs`: zdjęcia tej krainy do sprawdzenia
- `areny_maluj.py`: makiety dziesięciu aren; `areny_maluj2.py`–`areny_maluj4.py`: polecenia do malowania części aren (4 to stół komisji bez roślin; ścieżki do obrazów wzorcowych trzeba poprawić); `areny_tnij.py ORYGINAŁY CEL [nazwy]`: wycinanie do `g/ar_*.webp`
- `zywioly/`: żywioły rosnące z siłą (v218): trzy namalowane arkusze, opisy dla malarza i `wytnij.py`, a w `warianty/` inne wersje małego wiatru
- `las5.py`: arena lasu; `ubiera.js`: ubieranie maga; `menu10.py`, `menu13.py`, `mag6.py`: makiety

Potrzebują oryginalnych obrazów `k_N.png`. Najważniejsze są w `obrazy/` jako `N_nazwa.webp`: skopiować tu i zapisać jako `k_N.png`. Pozostałych w repo nie ma. `mB3.py` szuka też starych różdżek w `stare/figurki/g/`. Można je wyjąć z historii (z głównego katalogu repo):

    mkdir -p figurki/robocze/grafiki/stare
    git archive d7e3abf figurki/g | tar -x -C figurki/robocze/grafiki/stare

**Uwaga:** te skrypty zapisują prosto do `g/`, czyli podmieniają grafiki gry.

## `boty/`

- `serwer.py` (port 8161) i `run.py`: gra uruchamiana w Chrome bez okna, z botem `bot.js` (różdżki i bossowie) albo `egz.js` (cały Egzamin). `python run.py zadania.json LIMIT_SEKUND ILE_NARAZ`, przykłady zadań robią `plan1.py` i `plan2.py`.
- **`wszystko.mjs`**: wszystkie testy gry naraz, po 8, na kopii gry; sam wzór nazw puszcza część, np. `node wszystko.mjs . "kraina|duo"`
- `nowa_gra.mjs`: nowy gracz od menu przez wstęp aż za pierwszy stół, z rysowaniem w prawdziwym czasie; puszczać przed każdą publikacją
- `droga.mjs`: pierwsze kroki gracza: pomijanie wstępu, lekcja czaru i kości, zasady u kupców, kasowanie postępu, koniec Podróży
- `ciosy.mjs`: po ilu ciosach mag ginie od bossa, dużego i małego potwora (zasada autora), i przeliczenie starego zapisu
- `statystyki.mjs`: statystyki za monety u kupca (cena, za każdym razem inna, zapis) i monety z areny tylko raz
- `messenger.mjs FOLDER`: gra (folder repo) albo gotowe demo w warunkach z przeglądarki Messengera, Facebooka i Instagrama: ich skrypt na naszej stronie, `fbclid` w adresie, obce błędy, brak pamięci, brak nowszych funkcji, wolna sieć; gra ma wstać, a napis o błędzie pokazać się tylko przy prawdziwej awarii. Puszczać też na demo przed wysłaniem go na stronę. To Chrome, który tylko udaje, więc na koniec sprawdzić na telefonie
- `glosnosc.mjs`: czy strzały, monety i kości słychać przy muzyce i czy wiele dźwięków naraz nie trzeszczy (`WYPISZ=1`: cała lista)
- `dzwieki.mjs`: dźwięki wybrane przez autora (`dzwieki.js`): każdy gra i nie trzeszczy, szykują się w spokojnych chwilach, mieszczą się w pamięci, nić śmierci gra bez przerwy i milknie, kiedy trzeba, po walce nie zostają węzły; `dzwieki_duo.mjs` (przez `duo.mjs`): ta sama nić we dwóch
- `kadr.mjs`: czy przy wyborze kości po walce wszystkie, które jeszcze leżą, są całe na ekranie razem z magiem
- `wczytanie.mjs`: js albo css nie przyszedł, przyszedł stary albo stara jest strona: jedno samoczynne odświeżenie, potem guzik, nigdy pętla (strażnik w `index.html`)
- `menu.mjs`: menu i opcje bez `?test`, koniec Podróży, jeden guzik na tryb, brak nagród po Kolosie, karta schowana w czasie wczytywania
- `nowi.mjs`: magowie odblokowywani po jednym: zamknięci w wyborze, okno „Nowy mag!”, szybkie drugie stuknięcie, przeplatane egzaminy liczone raz, kasowanie postępu
- `zapisy.mjs`: zepsute i dawne zapisy, pełna pamięć telefonu oraz przerwa w różnych miejscach Podróży (`../../zapis.js`)
- `drobne_egz.mjs`: drobne rzeczy z Egzaminu i od kupców, które już raz się zepsuły: chwyt szopa, za drogie rzeczy, ocena wybranej postaci, monety z ziemi w zapisie, wyzwanie po północy, świadectwo po odświeżeniu
- `start_egz.mjs`: początek Egzaminu: jedna pełna różdżka i trzy różne kości, karta postaci mówi prawdę, odświeżenie w każdym miejscu przed pierwszą areną niczego nie zmienia, „Ułóż” z księgi rusza samo combo, Bulgot, klątwa trzeciej różdżki, poprawka, dawny zapis i wyzwanie dnia po staremu
- `kupcy.mjs`, `comba.mjs`, `smierc.mjs`, `dotyk.mjs`, `ekrany.mjs`: siedem gier kupców palcem do końca, 20 comb z rysowaniem, śmierć i powrót, dwa palce i przeciąganie, okna po polsku i angielsku. Palce daje `palec.mjs`, `OBRAZY=1` zapisuje zdjęcia
- `moce.mjs`: czy moce robią to, co obiecują (szybkość ataku, Kołczan, Kaczka, Trzecie oko i Korona przy combach, dolewka śmierci, Pożar lasu na bossie, Łza feniksa po odświeżeniu)
- **`porownaj.mjs PRZED [PO] [wzór nazw]`**: zdjęcia 22 stałych stanów (`obrazy.mjs`) dwóch wersji i arkusz „przed | po” tych, które się różnią; tylko pokazuje. Obie wersje fotografować na tym samym komputerze
- `logi_test.mjs`, `reguly.mjs`: zapisy z gry na udawanej bazie z prawdziwymi regułami (`../LOGI.md`)
- `balans.mjs` (z `balans.js`): miernik trudności całej Przygody; cztery rodzaje graczy, którzy naprawdę giną, strata życia na każdym miejscu, porównanie dwóch pomiarów i próby liczb bez ruszania plików; dźwignie są w `TRUDNE` w `krainy.js`
- `duo.mjs`, `dwa_boty.mjs` (z `dwa_boty.js`): dwie połączone gry naraz, do Egzaminu we dwóch, opis w `KOOPERACJA.md`
- `an.py`, `kom.py`, `tab.py`, `poddps.py`: zestawienia wyników. `wyr.py` przelicza `WYR` i **zapisuje je w `reakcje.js`**.
- `gry.js`, `kamp.js`, `kk.js`, `kociol.js`: boty do minigier i kampanii, wklejane w konsolę gry z `?test`
- `cala_podroz.mjs` (z `cala_podroz.js`), `caly_egzamin.mjs`: bot przechodzi całą Podróż albo Egzamin z nowym stołem (v218); `comba_razy.mjs`: ile bije to samo combo w jednej, dwóch i trzech różdżkach, daje tabelę `SILA_C`; `takie_same.mjs`: to samo dla zwykłych różdżek. Uruchamia je `foto.mjs` (przeglądarka bez okna, ścieżki w środku trzeba poprawić)
- `wyzwania.mjs`: wyzwanie dnia z jedną z 11 zasad (`dzienne.js`): lista 28 wyzwań, każda zasada zmierzona na arenie, a z `KTORA=wiatr` bot gra całe wyzwanie. `OBRAZY=2` robi zdjęcia wszystkich 28 ekranów i każdej zasady w walce.
- `sim_k6.py`, `sim_k12.py`: stół z kośćmi, `kupcy/`: minigry kupców (liczone bez uruchamiania gry)

Boty pisane były dla wcześniejszych wersji. Po zmianie zasad trzeba je sprawdzić, zanim uwierzy się w wyniki.

## `muzyka/`

Utwory liczone od zera w Pythonie: `instr.py` instrumenty, `silnik.py` składanie i pogłos, `utwory.py` nuty, `koduj.ps1` zapis do formatu gry (Windows), `disco.py` muzyka na umiejętność Neonidasa (własne instrumenty, 120 uderzeń na minutę jak taniec, cztery części po 3 s co 4 s w jednym pliku; zapis przez ffmpeg), `barwa.py`, `zgrzyty.py`, `proba.py` pomiary. `krainy/11_kopalnia.py` do `krainy/17_cyrk.py`: nuty i własne instrumenty siedmiu nowych krain (każdy plik uruchamia się sam i zapisuje `wav/<numer>.wav`; `ocena.py` mierzy, czy melodię słychać).
