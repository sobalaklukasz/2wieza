# Zlecenie: próbki stylu z Codexa

Dla Claude Code albo Codexa uruchomionego **na komputerze autora**. Autorowi odpowiadaj po polsku, krótko i prosto. **Nie pisz kodu gry.**

1. Repo `sobalaklukasz/2wieza`, gałąź `claude/intelligent-tesla-ns7tvq`.
2. Zrób 6 obrazków, po jednym na styl (ok. minuty na obrazek, zużywa limit konta ChatGPT autora). Każdy pokazuje te same 6 rzeczy: maga, glutka, grzyba, ducha, szopa oraz przycisk z runą.
   - Jesteś w Claude Code: uruchom `python probki/zrob.py`. Zwykłe `python` może nie działać. Wtedy użyj pełnej ścieżki, jest w skillu `codex-image`. Sam skill nie jest tu potrzebny, bo jest ustawiony pod pixel art.
   - Jesteś w Codexie: dla każdego pliku `probki/opisy/1_*.txt` do `6_*.txt` połącz `wspolny.txt` z tym plikiem, dołącz oba obrazki z `probki/wzory/` i zrób obrazek wbudowanym generatorem. Zapisz go jako `probki/<nazwa pliku>.png`.
3. Jeśli Codex nie jest zalogowany, poproś autora, żeby się zalogował. Nie proś o klucze ani hasła na czacie.
4. Obejrzyj każdy obrazek. Popraw, jeśli coś z listy się nie zgadza (usuń plik i uruchom np. `python probki/zrob.py 3`).
5. Zrób commit i wypchnij na tę samą gałąź. Pokaż autorowi wszystkie obrazki i zapytaj, który wybiera.

## Bez komputera

To samo da się zrobić w aplikacji ChatGPT na telefonie: dołącz `probki/wzory/slime.png` i wklej tekst z `probki/do_chatgpt.txt`.

## Style

| Nr | Nazwa | Opis |
|---|---|---|
| 1 | Czysty | gładki, płaski, bez obrysu |
| 2 | Kluski | okrągłe, grube postacie, cienki kolorowy obrys, w stronę Brotato |
| 3 | Dziwaki | wielkie głowy, małe ciała, śmieszne miny, w stronę Isaaca |
| 4 | Plastelina | miękkie figurki jak z modeliny |
| 5 | Bajka | malowane pędzlem, ciepłe światło |
| 6 | Wycinanka | warstwy kolorowego papieru |

## Lista kontrolna

- [ ] Glutek przypomina wzór.
- [ ] Mag ma trzy różdżki, w tym jedną w zębach.
- [ ] Potwory wyraźnie odcinają się od ciemnego tła.
- [ ] Czerwony jest tylko pocisk ducha.
- [ ] Nie ma pikseli, napisów ani grubego obrysu.
- [ ] Postacie nie przypominają konkretnych postaci z innych gier.
