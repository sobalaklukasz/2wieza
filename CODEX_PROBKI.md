# Zlecenie: próbki stylu z Codexa

> **Nieaktualne:** styl jest już wybrany (Figurki). Obecny sposób pracy opisuje `STYL_FIGURKI.md`, sekcja 5.

Dla Claude Code albo Codexa uruchomionego **na komputerze autora**. Autorowi odpowiadaj po polsku, krótko i prosto. **Nie pisz kodu gry.**

1. Repo `sobalaklukasz/2wieza`, gałąź `claude/intelligent-tesla-ns7tvq`.
2. Zrób 6 obrazków, po jednym na styl (ok. minuty na obrazek, zużywa limit konta ChatGPT autora). Każdy pokazuje te same 6 rzeczy: maga, glutka, grzyba, ducha, szopa oraz przycisk z runą.
   - Jesteś w Claude Code: uruchom `python probki/zrob.py opisy`. Zwykłe `python` może nie działać. Wtedy użyj pełnej ścieżki, jest w skillu `codex-image`. Sam skill nie jest tu potrzebny, bo jest ustawiony pod pixel art.
   - Jesteś w Codexie: dla każdego pliku `probki/opisy/1_*.txt` do `6_*.txt` połącz `wspolny.txt` z tym plikiem, dołącz oba obrazki z `probki/wzory/` i zrób obrazek wbudowanym generatorem. Zapisz go jako `probki/<nazwa pliku>.png`.
3. Jeśli Codex nie jest zalogowany, poproś autora, żeby się zalogował. Nie proś o klucze ani hasła na czacie.
4. Obejrzyj każdy obrazek. Popraw, jeśli coś z listy się nie zgadza (usuń plik i uruchom np. `python probki/zrob.py opisy 3`).
5. Zrób commit i wypchnij na tę samą gałąź. Pokaż autorowi wszystkie obrazki i zapytaj, który wybiera.

## Bez komputera

To samo da się zrobić w aplikacji ChatGPT na telefonie: dołącz `probki/wzory/slime.png` i wklej tekst z `probki/do_chatgpt.txt`.

## Style

Gra jest dla graczy 16+: mroczne fantasy z czarnym humorem. Pierwsza próba (styl dziecięcy) odpadła.

| Nr | Nazwa | Opis |
|---|---|---|
| 1 | Mroczna baśń | ładne kształty, ale coś w nich niepokoi |
| 2 | Groteska | krzywe, zmęczone postacie, czarny humor, w stronę Isaaca |
| 3 | Brudna kreska | szybki, szorstki pędzel, cyniczne miny, w stronę Brotato |
| 4 | Malowany | mroczne fantasy, światło księżyca, wyraźny pędzel |
| 5 | Cienie | prawie czarne sylwetki, świecą krawędzie, oczy i magia |
| 6 | Komiks | ostre cienie, mało kolorów, komiks dla dorosłych |

## Lista kontrolna

- [ ] Glutek przypomina wzór.
- [ ] Mag ma trzy różdżki, w tym jedną w zębach.
- [ ] Potwory wyraźnie odcinają się od ciemnego tła.
- [ ] Czerwony jest tylko pocisk ducha.
- [ ] Nie ma pikseli, napisów ani grubego obrysu.
- [ ] Postacie nie przypominają konkretnych postaci z innych gier.
