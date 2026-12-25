# Styl gry: Figurki

**Decyzja autora (2026-12-25):** cała gra ma wyglądać jak nocna gra planszowa z malowanymi figurkami. Grę przerabiamy tak, żeby pasowała do tego stylu, i przy okazji ją upraszczamy.

Wzór: `ruch_figurki.gif` (ruch), `figurki_osobno.jpg` (elementy), `probki/inne/27_figurki.png` (cała scena).

Części oznaczone **[ustalone]** wybrał autor. Części **[propozycja]** czekają na jego decyzję albo na testy.

## 1. Zasada główna [ustalone]

Wszystko na ekranie jest przedmiotem, który mógłby leżeć na stole: figurka, żeton, karta, moneta, kulka, plansza. Gdy dochodzi coś nowego, pytamy: "czym to jest w pudełku z grą?". Jeśli nie ma odpowiedzi, upraszczamy to albo wyrzucamy.

Gra zostaje w czasie rzeczywistym. Wygląda i rusza się jak planszówka, ale nie ma tur. **[ustalone]**

## 2. Wygląd [ustalone]

- Malowane figurki z metalu i żywicy: ostre detale, jasne przetarte krawędzie, lekko zużyta farba.
- Każda postać stoi na **własnej okrągłej, ciemnej podstawce** z cienką metalową obręczą. Duch wisi na pręcie.
- Widok z góry pod kątem, zawsze ten sam. Zimne światło księżyca z lewej, trochę ciepłego od ogniska.
- Plansza jest ciemna i spokojna, w granacie i fiolecie z tła menu. Środek jest pusty, a drzewa tylko na brzegach.
- Klimat 16+: zmęczone, znudzone lub złośliwe miny, czarny humor, bez krwi.
- Bez pikseli, bez grubych obrysów, bez poświaty i dymu wokół pocisków.

### Kolory

- **Czerwony jest tylko dla ataków potworów:** czerwona kulka i czerwony pierścień na planszy. Nawet klejnoty w koronie Królowej glutków są złote.
- Potwór zawsze jest jaśniejszy od planszy i ma inny kolor niż ona.
- Potwory nie są czerwone ani mocno różowe.

### Wielkości z testu

Przy ekranie szerokim na 390 punktów: mag ma ok. 100 wysokości, mały potwór ok. 60 szerokości, boss ok. 110, podstawka maga ok. 55. Większe figurki robiły tłok.

## 3. Ruch [ustalone: jak w grze planszowej]

Jedna grafika na postać, **bez klatek animacji**. Cały ruch robi kod. Liczby pochodzą z testu (`makiety/figurki.py`), do dostrojenia w grze.

| Co się dzieje | Jak to wygląda |
|---|---|
| pojawienie się | figurka spada z góry (0,34 s), stuka, odrobina kurzu, chwieje się |
| ruch | skok z miejsca na miejsce (0,36 s, wysokość ok. 30), przechył do 9 stopni, potem krótkie kołysanie |
| strzał maga | figurka przechyla się w stronę celu (0,3 s), magia wylatuje z różdżki |
| trafienie | biały błysk (0,1 s) i zachwianie |
| zamrożenie | cała figurka robi się bladoniebieska i stoi |
| śmierć | przewraca się razem z podstawką (0,3 s), po chwili znika z planszy |
| ciężki boss | czerwony pierścień pokazuje miejsce, boss spada, plansza drży, a figurki podskakują |
| pocisk potwora | czerwona kulka leci, odbija się i toczy |
| magia, która trafiła | żeton odbija się od celu i spada na planszę |
| przycisk umiejętności | żeton wciska się przy użyciu |

**Mag gracza [propozycja]:** palec steruje nim od razu i płynnie, a małe podskoki są tylko ozdobą. Skokami z przystankami ruszają się potwory. Dzięki temu łatwiej przewidzieć, gdzie będą.

## 4. Uproszczenia gry [ustalone, liczby do testów]

| Teraz | W stylu figurek | Co to daje |
|---|---|---|
| do 48 potworów naraz | ok. 15-20, każdy silniejszy | widać każdego, podstawki się mieszczą |
| obszar trafienia niewidoczny | **podstawka to obszar trafienia** | gracz widzi, kiedy oberwie |
| elity i odmiany | ta sama figurka na **złotej podstawce** | bez nowych grafik |
| płomienie i dym na wrogu | podpalony: pomarańczowy filtr na całej figurce, z żetonem płomyka albo bez (autor: "zobaczymy", porównanie w `figurki_podpalenie.jpg`) | jeden rzut oka |
| ogłuszenie | figurka leży na boku i po chwili wstaje | bez dodatkowej ikony |
| paski życia | obręcz podstawki, której ubywa (kremowa, nie czerwona) | mniej elementów na ekranie |
| 11 osobnych wyglądów maga | jedna figurka maga i 11 osobnych kapeluszy | jeden rysunek zamiast wielu |
| klatki chodzenia i mrugania | nie ma ich | nowy potwór to jeden obrazek |

### Magia jako żetony [ustalone]

Każdy żywioł ma jeden kształt i jeden kolor. Ten sam żeton widać na runie, w locie i przy podstawce wroga.

| Żywioł | Przedmiot na planszy |
|---|---|
| Ogień | pomarańczowy płomień z plastiku |
| Lód | bladoniebieski sopel |
| Burza | żółta błyskawica |
| Woda | niebieska kropla z żywicy, bańka to szklana kopułka |
| Trucizna | jaskrawozielona chmura z waty, jak na makietach |
| Natura | pnącze, a duszek to mała zielona figurka |
| Światło | jasnożółty promień z plastiku |
| Śmierć | biało-czarna czaszka z kości |
| Kamień | prawdziwy kamyk, który się toczy |
| Pustka | duża czarna kula z fioletowym połyskiem, wyraźnie większa od czerwonych kulek |

### Świat i ekrany

Ustalone: mapa z kafli, runy jako żetony w tabliczce maga, sklep jako pudełko z kartami i rzut kością. Reszta to propozycje.

- **Kraina** to nowa plansza. Podczas wędrówki kolejne kafle dokładają się przed magiem, więc długa mapa powstaje z kilku powtarzalnych części.
- **Ekran run** to drewniana tabliczka maga z ośmioma otworami. Runy to kamienne żetony, które się w nie wkłada. Układ z `ekran_run_8.png` zostaje.
- **Sklep** (dwa kroki, wersja C) to karty i pudełko z przegródkami. Monety są metalowe.
- **Losowanie nowych towarów** to rzut kością.
- **Ognisko** to ta sama figurka ogniska, tylko z bliska.
- **Menu główne:** stół z planszą i figurkami, w kolorach obecnego tła.
- **Dźwięki:** stuk podstawki o planszę, toczenie kulki, szelest kart, brzęk monet.

## 5. Jak powstają grafiki

1. Opis dla Codexa trafia do `probki/figurki/`. Wspólną część stylu trzyma `wspolny.txt`. Codex zawsze dostaje jako wzór scenę `probki/inne/27_figurki.png`.
2. Na komputerze autora: `python probki/zrob.py figurki`. Gotowych obrazków skrypt nie robi drugi raz.
3. Do 8 figurek na jednym obrazku, na jednolitym tle #FF00FF, z dużymi odstępami. Bez cieni na tle, bez czerwieni i różu na figurkach.
4. `makiety/figurki.py osobno` wycina je do osobnych plików z przezroczystym tłem (`probki/figurki/osobno/`).
5. Cień, błysk, zamrożenie i kurz dodaje kod, więc nie ma ich na rysunku.

Każda figurka: widoczna cała podstawka, ten sam kąt patrzenia, światło z lewej, gładkie oczy.

**Gotowe (wersja testowa):** mag, szop, glutek, grzyb, duch, golem, Królowa glutków, ognisko, żetony ognia, lodu i burzy, czerwona kulka, czerwony pierścień, monety, dwa przyciski, plansza lasu.

**Do zrobienia na Mroczny las:** pozostałe potwory lasu, żeton natury, runy, tabliczka maga, karty i pudełko sklepu, kapelusze, drzewa i kamienie jako osobne elementy.

## 6. Do sprawdzenia

- [x] Tłum: 20 figurek naraz (`ruch_tlum.gif`, test poza grą). Mieszczą się, ale gdy otoczą maga, robi się ciasno i mag ginie między nimi. Wniosek: ok. 15 naraz, mag z jaśniejszą podstawką. Zostaje sprawdzenie w grze na telefonie.
- [x] Przemalowanie jednej figurki na inne kolory: działa dla glutka, grzyba i ducha (kod w `makiety/tlum.py`). Fioletowe potwory mylą się z fioletowym magiem, więc ich unikamy.
- [ ] Osobny kapelusz na figurce maga. Opis dla Codexa jest gotowy (`probki/figurki/4_kapelusze.txt`), obrazek jeszcze nie powstał.
- [ ] Czy skoki potworów nie męczą wzroku po kilku minutach.
- [ ] Korona w pliku `krolowa.png` ma jeszcze czerwone klejnoty. W animacji kod zmienia je na złote, w pliku trzeba je poprawić.

## 7. Do zmiany w kodzie gry (dopiero po znaku autora)

- Dokumentacja w repozytorium kodu gry nadal mówi o pixel arcie i graczach ok. 12 lat. Obowiązuje ten styl i 16+.
- Kolor ostrzeżeń (`DANGER`) jest dziś różowy, a ma być czerwony.
- Narzędzie `tools/style_check.py` mierzy styl pikselowy, więc przestaje być potrzebne.
