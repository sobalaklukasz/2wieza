# Pliki robocze do Figurek

Gra z nich nie korzysta. Są tu po to, żeby dało się dalej pracować na innym komputerze. Opis całości: [`../NOTATKI_SESJI.md`](../NOTATKI_SESJI.md).

Python: `pip install pillow numpy opencv-python`. **Skrypty uruchamiać z folderu, w którym leżą**, bo ścieżki do gry są względne (`../../`).

## `menu/`

Tła trzech wersji menu do wyboru, 846×1832, bez logo i przycisków. Wybrane trzeba zapisać jako WebP i podmienić `g/menu.webp`.

1. `menu13_tlo_1.png`: Rzut przy ognisku
2. `menu13_tlo_2.png`: Figurki na planszy
3. `menu13_tlo_3.png`: Mag siedzi na kości

## `obrazy/`

Namalowane obrazy na zapas, z podglądem w każdym folderze: [`obrazy/README.md`](obrazy/README.md).

## Na wierzchu

- `pub.sh`: publikacja nowej wersji gry
- `lat.py`: funkcje do bezpiecznego podmieniania fragmentów kodu

## `grafiki/`

- `maluj.sh`: malowanie obrazów przez Codex CLI
- `tnij.py`: wycinanie z tła, kości klątwy i szop z młotem
- `mA*.py`: mag Podróży (ciało, zęby, różdżki); `mB2.py`, `mB3.py`: postacie Egzaminu; `glowy.py`: głowy postaci
- `spod.py`: mierzy podstawki figurek do cieni (tabela `SPOD` w `gra.js`)
- `las5.py`: arena lasu; `ubiera.js`: ubieranie maga; `menu10.py`, `menu13.py`, `mag6.py`: makiety

Potrzebują oryginalnych obrazów `k_N.png`. Najważniejsze są w `obrazy/` jako `N_nazwa.webp`: skopiować tu i zapisać jako `k_N.png`. Pozostałych w repo nie ma. `mB3.py` szuka też starych różdżek w `stare/figurki/g/`. Można je wyjąć z historii (z głównego katalogu repo):

    mkdir -p figurki/robocze/grafiki/stare
    git archive d7e3abf figurki/g | tar -x -C figurki/robocze/grafiki/stare

**Uwaga:** te skrypty zapisują prosto do `g/`, czyli podmieniają grafiki gry.

## `boty/`

- `serwer.py` (port 8161) i `run.py`: gra uruchamiana w Chrome bez okna, z botem `bot.js` (różdżki i bossowie) albo `egz.js` (cały Egzamin). `python run.py zadania.json LIMIT_SEKUND ILE_NARAZ`, przykłady zadań robią `plan1.py` i `plan2.py`.
- `an.py`, `kom.py`, `tab.py`, `poddps.py`: zestawienia wyników. `wyr.py` przelicza `WYR` i **zapisuje je w `reakcje.js`**.
- `gry.js`, `kamp.js`, `kk.js`, `kociol.js`: boty do minigier i kampanii, wklejane w konsolę gry z `?test`
- `sim_k6.py`, `sim_k12.py`: stół z kośćmi, `kupcy/`: minigry kupców (liczone bez uruchamiania gry)

Boty pisane były dla wcześniejszych wersji. Po zmianie zasad trzeba je sprawdzić, zanim uwierzy się w wyniki.

## `muzyka/`

Utwory liczone od zera w Pythonie: `instr.py` instrumenty, `silnik.py` składanie i pogłos, `utwory.py` nuty, `koduj.ps1` zapis do formatu gry (Windows), `barwa.py`, `zgrzyty.py`, `proba.py` pomiary.
