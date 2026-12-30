# Malowanie nowych krain (tryb testowy)

Każda kraina to **cztery obrazy i ani jednego więcej** (każdy kosztuje limit planu autora): potwory, rzeczy, ziemia, mechanika. Resztę robi skrypt `nowa_kraina.py`: pęknięcia, pokonanego bossa, bramy, cienie, rogi, ziemię bez szwu i ekran ładowania. Stara kopalnia wyszła za pierwszym razem, wszystkie cztery arkusze bez powtarzania (2026-12-30).

## Krok po kroku

Wszystko z folderu `figurki/robocze/grafiki`, w Git Bash; `P` to folder roboczy poza repo.

```bash
python wzorce_krainy.py ../obrazy $P/art "#00FF00"      # wzorce stylu; dla zielonych rzeczy "#FF00FF"
# napisać $P/wp.txt, wr.txt, wz.txt, wm.txt z szablonów niżej (zmienić tylko to, co w [[ ]], i usunąć nawiasy)
bash maluj_kraine.sh $P p                                 # potwory, około 1,5 minuty; obejrzeć $P/kp.png w powiększeniu
bash maluj_kraine.sh $P r & bash maluj_kraine.sh $P z & wait   # rzeczy i ziemia mogą iść naraz
cp $P/kr.png $P/art/refm_1.png                            # gotowe rzeczy są wzorcem mechaniki i rogów
bash maluj_kraine.sh $P m
```

Potem zapisać obrazy jako oryginały i zrobić opis krainy:

```bash
python -c "import sys;from PIL import Image
for k,n in zip('przm',('potwory','rzeczy','ziemia','mechanika')): Image.open(f'{sys.argv[1]}/k{k}.png').convert('RGB').save(f'../obrazy/nowe_krainy/{sys.argv[2]}_{n}.webp',quality=90,method=6,use_sharp_yuv=True)" $P piaski
cp nowe_krainy/kopalnia.json nowe_krainy/piaski.json      # i zmienić nazwy, szerokości, pęknięcia, bramy, ekran ładowania
python nowa_kraina.py ../obrazy/nowe_krainy ../../g nowe_krainy/piaski.json $P/arkusz.jpg
```

Skrypt pracuje około 10 sekund, wypisuje gotowe `FIG`, `SPOD` i szerokości rzeczy, a ostatni parametr to arkusz do obejrzenia: nowe figurki przy starych w skali gry, mechanika na podłodze, rzeczy na ziemi, bramy, ekran z rogami, kafle 3 x 3 i ekran ładowania. **Arkusz trzeba obejrzeć kawałkami w powiększeniu**, zanim powie się, że jest dobrze.

## Opis krainy (`nowe_krainy/<id>.json`)

- `klucz`: kolor tła; może być inny dla każdego arkusza: `{"potwory": "#FF00FF", "rzeczy": "#00FF00", "mechanika": "#00FF00"}`.
- `rzedy`: nazwy rzeczy rzędami od góry, w rzędzie od lewej, **dokładnie tyle, ile jest na arkuszu**. Skrypt sam znajduje rzeczy, a okruchy (kamyki, węgiel) dołącza do najbliższej. Gdy liczba się nie zgadza, wypisuje, co znalazł.
- `potwory`: `boss` to nazwa bossa; `skala` 0,565 daje małym figurkom wielkość starych (podstawka 330 px na arkuszu to ok. 30 jednostek w grze), `skale` poprawia jedną z nich, `br_boss` to promień podstawki bossa w pikselach (195 jak Król żab).
- `pekniecia`: dla każdego potwora `spod` (czyja stara podstawka: troll, zbroja, nagrobek, utopiec, gargulec, krolzab, kroltroli) i `cialo`: lista `[pęknięcie, x, y, szerokość, obrót]`, liczby w ułamkach figurki. Pęknięcia: troll, troll_l, troll_p, zbroja, tarcza, nagrobek, nagrobek_b, utopiec, utopiec_l, gargulec, gargulec_b, slimak. Nie kłaść ich na oczach. `_p1` i `_p2` biorą to samo miejsce, więc pęknięcie rośnie.
- `pokonany`: boss, który się poddał, bez malowania: `oczy` (prostokąty samego oka pod powieką: powieka zjeżdża, światło gaśnie), `przechyl` w stopniach, `osiad`, `dodatki`: `plaster` i biała `szmatka` ze starego obrazka Króla trolli. Miejsca są w ułamkach obrazka `_z`, który jest o 16% szerszy niż boss.
- `rzeczy.szer` i `mechanika.szer`: szerokość w jednostkach gry (mag ma podstawkę szeroką na 54 i ok. 124 wysokości). `ciemniej` przyciemnia, `zgas` przygasza światełko jednej rzeczy.
- `mechanika.tor`: odcinek, który ma się powtarzać (`powt`: ile razy wzór jest na arkuszu, `bierz`: ile wyciąć).
- `ziemia`: `jasnosc` to średnia jasność (podłoga 50-60, ziemia za areną 32-40; stare krainy: podłoga 40-80 przed przyciemnieniem), `kontrast`, `bok` kafla w pikselach, `na_jednostke` 1,5.
- `brama`: trzy zapory przejść (`b1`, `b2` po skosie, `b3` w poziomie) ułożone z gotowych rzeczy: `[nazwa, x, dół, szerokość, odbicie]`.
- `bruk`: kamyki ścieżki ze starej krainy w nowej barwie (układ kamyków musi zostać, gra zna go z `bruk_nr`).
- **Rogi to same gałęzie, korzenie, pnącza albo korale, nigdy meble ani budowle** (autor, 2026-12-30). Siedem pierwszych krain ma je z osobnych arkuszy `obrazy/nowe_krainy/rogi_1..4.webp` (`rogi_galezie.py`); skrypt krainy zapisuje rogi z arkusza mechaniki tylko z opcją `z_arkusza: 1`, a wtedy malować tam gałęzie.
- `rogi`: `kolor` i `moc` zafarbu, `jasnosc` ok. 50, `rozmycie`; `pg` i `pd` to przycięcie prawych rogów (lewo, góra, prawo, dół), żeby nie były równym odbiciem lewych.
- `ladowanie`: `droga` (początek i kafle sześciokątne `[kolumna, wiersz]`), `tlo` `[rzecz, x, dół, szerokość, odbicie, przyciemnienie]`, `postacie` `[potwór, x, dół, szerokość, odbicie]`, `tory`, `swiatlo`. Wysoki telefon widzi z obrazka 900 x 1350 tylko środek, **x od 140 do 760**: każdy potwór musi się w nim zmieścić cały (x plus i minus pół szerokości); na boki idą tylko rzeczy z `tlo` i `wozek_s`.

### Pola dodatkowe (nie podasz: nic się nie zmienia)

Jeden skrypt robi wszystkie siedem krain; to, czym się różnią, stoi w ich plikach json. **Nie robić kopii skryptu dla jednej krainy**, tylko dodać pole.

- Cała kraina: `bez_zieleni` (`"brzeg"` albo `"cale"`, także osobno dla arkusza: `{"rzeczy": "cale"}`) zdejmuje zielony nalot po kluczu; `cienkie_czerwone` nie rusza czerwieni w cienkich miejscach; `miekki_cien_bramy`.
- `potwory`: `podst` `{nazwa: [x, y, promień]}`, gdy nogi albo macki wystają poza podstawkę; `miekkie_pekniecia`; szóste miejsce w pęknięciu `[y lewe, y prawe]` prowadzi je po skosie bryły.
- `pokonany`: `czysta_szmatka` (bez fioletowych strzępów starej figurki), `naciagnij` (powieka to naciągnięta brew), `powieka_z` `[x0, y0, x1, y1]` (powieka z kawałka tej samej figurki, dla jasnych oczu bez skóry dookoła, jak u Torta), `powieka` (jak nisko schodzi).
- `rzeczy`: `barwa` `{nazwa: [kolor, moc]}`, `ciemniej_co` `{nazwa: ile}`.
- `ziemia.ziemia` i `ziemia.podloga`: `odcien` `[r, g, b]` (mnożniki barwy, jasność zostaje), `wyrownaj` (chmury), `jasne` (gasi jasne kropki).
- `rogi`: `pg_bez`, `pd_bez`: prostokąty do wycięcia, liczone na **lewym rogu przed odbiciem**.
- `mechanika`:
  - `stany` `{nazwa: {z, spod, cialo}}`: drugi obrazek potwora (`<potwór>_<stan>`), z tą samą podstawką i pęknięciami. Tylko tutaj, nawet gdy figurka jest na arkuszu potworów.
  - `obwodka` `[nazwy]`: czerwona obwódka pocisku wroga. Obrazek i jego szerokość rosną o obwódkę, więc do gry brać liczby, które skrypt wypisze.
  - `przemaluj` `{nazwa: [{barwa: [od, do] w stopniach, nasyc: [od, do], na: kolor, moc, jasniej, luk: [x, y, rx, ry], cale_do, x0, x1, gora, dol}]}`: zmienia kolor samej części rzeczy (żelka bez ciastka).
  - `barwa` `{nazwa: [kolor, moc]}`: zafarb całej rzeczy; `figury` `{nazwa: skala}`: figurka z arkusza mechaniki; `jednakowe`: rzeczy równej wielkości (księga otwarta i pusta).
  - `lacha` (duża łata z małej), `tarcza` (koło z góry, równe i przygaszone), `wir` (wir zdjęty z księgi, żeby gra mogła nim kręcić), `kotwica` (gdzie stoi słupek), `rogi_luz` (szerszy odstęp przy rogach).
  - Tylko dla arkusza do obejrzenia: `plasko` (leży na ziemi), `katy` (kilka obrotów).
- `ladowanie.plaskie` `[[rzecz, x, y, szerokość, obrót, jasność]]`: coś leżącego na ziemi, na przykład karuzela.

W nowej krainie od razu włączyć `czysta_szmatka`, `miekkie_pekniecia` i `miekki_cien_bramy`. Kopalnia ma tylko `czysta_szmatka`, bo reszta jej obrazków ma zostać co do bajtu taka sama.

## Co wychodzi w `g/<id>/`

`<potwór>`, `_p1`, `_p2`, `<boss>_z` (figurki; `_z` ma tę samą skalę i dół co boss, jest szersza o 8% z każdej strony), `l_<rzecz>` i `c_<rzecz>` (cień kładziony jak stare: 1,5 szerokości, od -0,3 wysokości), `l_b1`-`l_b3` i `c_b1`-`c_b3`, `podloga`, `ziemia` (kwadraty bez szwu), `bruk`, `r_lg r_pg r_ld r_pd`, rzeczy mechaniki pod swoimi nazwami, `lad` (900 x 1350). Kopalnia: 59 plików, 1,1 MB.

**Tory (i wszystko, co leży płasko na ziemi) maluje się dokładnie z góry, a gra spłaszcza je sama**, więc jeden obrazek pasuje do każdego kierunku:

```js
const fx = x1 - x0, fy = (y1 - y0) / .68, dl = Math.hypot(fx, fy); // punkty na ekranie -> długość na ziemi
g.save(); g.translate(x0, y0); g.scale(1, .68); g.rotate(Math.atan2(fy, fx));
for (let s = 0; s < dl; s += 198.6) g.drawImage(I.tor, s, -39.1, 198.6, 78.3); // ostatni odcinek przyciąć przez clip
g.restore();
```

## Szablony poleceń

W `[[ ]]` jest to, co się zmienia; w środku stoi treść dla Starej kopalni jako przykład. Reszty nie ruszać: rozkład, wielkości i zdania o tle są sprawdzone. Zdanie z `num_last_images_to_include` musi zostać, bez niego Codex potrafi opisać wzorce słowami i styl odpływa.

### 1. Potwory (`wp.txt`, wzorce refp_1 i refp_2)

```text
Use your built-in image generation tool to paint ONE picture, landscape 1536x1024. Call the image tool with num_last_images_to_include: 2, so that it really sees both attached pictures. Make only this one picture, no variants, then stop. Do not write any files or code.

The two attached pictures are finished sheets of hand-painted tabletop miniatures from our game. Paint a NEW sheet with four NEW miniatures of the same series. They must look as if the same sculptor and the same painter made them for the same box: sculpted resin figures painted with a brush, matte, fine worn edges and small speckles, realistic volume with soft light from the upper left, muted slightly dirty colours, dry grumpy humour, tired faces with heavy half-closed eyelids. Every figure stands on the same base as in the attached sheets: a round, fairly thin, dark violet-black speckled disc with rusty orange-brown chips along its rim, seen from the front and slightly from above, the whole disc visible.

Same layout as the first attached sheet: three small figures (upper left, upper right, lower left) and one BIG wide figure in the lower right that fills about 640 x 540 pixels. The small figures are about 330-400 pixels wide or high. Their bases are about 330 pixels wide, the boss base about 620 pixels wide. Wide empty gaps between all figures; nothing touches or crosses the edge of the picture and nothing touches another figure.

Theme: [[an old abandoned mine]].

1. Upper left - [["Lump": a squat, stubborn lump of black coal, wider than tall, with rough broken facets of blue-black coal that catch a little grey light. Two tired cream-coloured eyes under a heavy brow of coal, a drooping sulky mouth, two short thick stone legs and two tiny coal fists hanging at its sides. Only two or three thin cracks in the coal glow dull ember orange.]]

2. Upper right - [["Pickaxe": a living old pickaxe standing upright on two feet. Its body is one very thick, short, worn wooden handle; the big two-pointed rusty steel head sits on top like a wide hat with both points bent slightly down. The face is carved in the wood of the thick handle right under the steel: big tired half-closed eyes, a long wooden nose, a sour mouth. Two short legs in heavy old miner's boots. A strip of dirty cloth is tied around the handle. No arms.]]

3. Lower left - [["Dynamite": one single fat stick of dynamite walking on two short legs in small worn boots. Dusty brick-red paper with worn torn edges, two dirty twine bands, no letters and no signs on it. A worried face: raised crooked eyebrows, wide open cream eyes looking up at its own fuse, small clenched teeth. Two thin short arms with the hands pressed together. From the top grows a long thick curly fuse of grey-brown rope, not lit, no spark, no flame.]]

4. Lower right, BIG - the boss [["Old Drill": a grumpy ancient steam drilling machine, very wide and heavy like the fat frog king. A fat riveted boiler body of dark rusty iron and dull brass, two round lamp eyes with warm dim light behind heavy half-closed iron eyelids, and under a small brass valve nose a big drooping moustache made of rows of long rusty bolts and nuts. On the left side of the picture its arm is one huge conical spiral steel drill, thick and worn, standing with its point down on the base. On the other side a short iron arm with a clumsy three-fingered claw resting on the belly. A short crooked chimney on top like a small hat, a cracked pressure gauge, short thick iron feet. No smoke, no steam.]]

Background: one completely flat pure [[green #00FF00]] everywhere, no shadows on it, no gradient, no glow around the figures. [[No green, no moss and no plants]] anywhere on the figures. No text, no letters, no numbers, no frame.
```

### 2. Rzeczy za areną (`wr.txt`, wzorce refr_1 i refr_2)

```text
Use your built-in image generation tool to paint ONE picture, landscape 1536x1024. Call the image tool with num_last_images_to_include: 2, so that it really sees both attached pictures. Make only this one picture, no variants, then stop. Do not write any files or code.

The two attached pictures are finished sheets of hand-painted scenery for our dark fairy-tale tabletop game (things that stand on the dark ground around the arena). Paint a NEW sheet of NEW things in exactly the same painting style: the same brushwork, the same dark muted low-saturation colours, the same amount of detail, the same camera (from the front and slightly from above), the same soft cool light from the upper left, deep shadows, no black outline. Theme: [[an old abandoned mine]] at night. Everything looks old, heavy, dusty and quiet. Nothing cute, nothing bright, nothing glowing strongly.

Layout, twelve separate things in three rows, wide empty gaps between all of them, nothing touches another thing or the edge of the picture:

Row 1 (top, four BIG upright things, each about 340 pixels wide and 380 pixels high, four clearly different silhouettes):
1. [[a leaning timber frame of an old broken mine hoist with one big rusty spoked wheel on top, some boards missing, a chain wound tightly around its drum (no hanging rope, no noose)]];
2. [[two thick crooked mine props with a cracked beam across them, wedged with stones at the feet, one side sunk into the ground]];
3. [[a huge bare dead root coming out of the ground like a twisted leafless tree, dark brown-grey]];
4. [[a tall narrow dark rock pinnacle with a cluster of dull smoky violet crystals growing from its side]].

Row 2 (middle, two BIG and two medium things):
5. BIG: [[a pile of three old wooden barrels with rusty hoops, two below and one on top, one barrel broken]];
6. BIG: [[a crooked wooden pole with an old iron miner's lamp hanging from a short arm, only a very small dim amber light behind dirty glass]];
7. medium, wide and low: [[a heap of dark ore stones with a few dull copper-brown specks]];
8. medium: [[a broken wooden crate with a rusty shovel leaning inside it]].

Row 3 (bottom, four SMALL low things, each about 230 pixels wide and 140 pixels high):
9. [[a small cluster of dull smoky violet crystals on dark stones]];
10. [[dead dry roots creeping low over the ground]];
11. [[a small untidy stack of old railway sleepers and planks]];
12. [[an old iron cart wheel lying against two stones with a piece of rusty chain]].

Things stand on nothing: no ground, no patches of earth wider than the thing itself, no bases, no discs. Background: one completely flat pure [[green #00FF00]] everywhere, no shadows on it, no gradient, no glow. [[No green, no moss, no leaves and no grass]] anywhere on the things. No people, no creatures, no faces, no skulls, no text, no letters, no frame.
```

### 3. Ziemia i podłoga (`wz.txt`, wzorzec refz_1)

```text
Use your built-in image generation tool to paint ONE picture, landscape 1536x1024. Call the image tool with num_last_images_to_include: 1, so that it really sees the attached picture. Make only this one picture, no variants, then stop. Do not write any files or code.

The attached picture is the finished forest ground of our dark tabletop game: a calm, dark, evenly lit ground texture painted with a brush, seen exactly from above, on which small figures walk. Paint TWO NEW ground textures of [[an old abandoned mine]] in exactly the same painting style, the same darkness, the same low contrast and the same softness, side by side in one picture:

LEFT HALF (exactly the left half, 768x1024): the wild ground OUTSIDE the arena. [[Very dark blue-grey and brown-black rocky mine ground covered with coal dust, soft shallow layers of slate, a few hairline cracks, here and there a few tiny pebbles.]] Darker than the right half.

RIGHT HALF (exactly the right half, 768x1024): the FLOOR of the arena. [[Trodden, packed, dusty earth mixed with worn flat stone, dark warm grey-brown]], a little lighter than the left half, very even and calm, only soft cloudy patches, a few faint scratches and hairline cracks.

The two halves meet at one straight vertical line exactly in the middle, with no border, no gap and no shadow between them.

Both textures: seen straight from above, completely flat, no perspective, no horizon, no light source, no vignette, no bright spots, no dark corners, the same brightness from edge to edge, so that each half can be repeated as a tile. Small details spread evenly, no big stones, no objects, [[no rails, no planks, no plants, no crystals, no puddles,]] no footprints, no text, no frame, no paving pattern, no tiles, no bricks.
```

### 4. Mechanika i rogi (`wm.txt`, wzorce refm_1 = gotowy arkusz rzeczy, refm_2)

```text
Use your built-in image generation tool to paint ONE picture, landscape 1536x1024. Call the image tool with num_last_images_to_include: 2, so that it really sees both attached pictures. Make only this one picture, no variants, then stop. Do not write any files or code.

The first attached picture is the finished scenery sheet of [[the old abandoned mine]] in our dark fairy-tale tabletop game. The second attached picture shows the finished corner branches of another land: they frame the phone screen like something very close to the camera. Paint a NEW sheet for the same [[old mine]] in exactly the same painting style as the first picture: the same brushwork, the same dark muted colours, [[the same old grey-brown wood and rusty iron]], the same soft cool light from the upper left, no black outline.

Layout. The left third of the picture (0 to 480 pixels from the left) holds only the two corner pieces, one in the upper left corner and one in the lower left corner, with a wide empty gap between them. Everything else is in the right two thirds. Wide empty gaps between all things.

CORNER PIECES (like in the second attached picture, they grow in from outside and are cut by the edges of the picture; their inner side has a loose, broken, uneven outline):
A. in the UPPER LEFT corner of the picture, touching the top edge and the left edge, about 440 wide and 320 high: [[thick old mine beams crossing under the ceiling, a rusty iron bracket, two short pieces of heavy rusty chain hanging down, thin dead roots]].
B. in the LOWER LEFT corner of the picture, touching the bottom edge and the left edge, about 440 wide and 540 high: [[a cracked mine prop leaning out, broken planks, dark rocks and a cluster of dull smoky violet crystals, thin dead roots reaching to the right]].

THINGS, upper row, from left to right (each about 300 pixels wide):
C. [[a loaded old mine cart seen exactly from its side (it rolls to the right), camera slightly above so that the heap of black coal inside is visible, wooden and iron tub, four small iron wheels, no rails under it]];
D. [[the same loaded mine cart, the same size, turned: it rolls diagonally towards the viewer and to the right (down-right), so that its front right side and its long left side are visible, no rails under it]];
E. [[the same mine cart lying tipped over on its side, empty, the wheels visible, a small spill of coal in front of it]].

THINGS, middle row, from left to right:
F. [[a small old mine tunnel mouth: a low mound of dark rocks with a timber frame around a completely dark opening, turned diagonally so that the opening looks down-right (about 320 wide and 260 high)]];
G. [[a low wooden buffer stop for the end of a track: two short thick posts with a heavy cross beam and rusty iron plates, turned the same way (about 220 wide and 180 high)]];
H. [[a small old signal lantern on a short iron stand, dark red dirty glass, not lit (about 110 wide and 180 high)]];
I. [[a low round ring of broken earth and dark stones around a dark hole, as if something had drilled up out of the ground (about 280 wide and 150 high)]].

[[THING, bottom row, one long strip about 960 pixels wide and 150 pixels high:
J. a straight piece of railway track seen EXACTLY FROM ABOVE (a flat top view, no perspective): two thin parallel worn rusty rails running exactly horizontally from the left end of the strip to the right end, and under them eight identical old dark wooden sleepers, vertical in the picture, all the same length and the same distance apart. The rails are straight, equally thick everywhere and equally far apart everywhere. Nothing else on the track, no ground and no stones between the sleepers.]]

Background: one completely flat pure [[green #00FF00]] everywhere, [[also between the sleepers and inside the openings between beams]], no shadows on it, no gradient, no glow. [[No green, no moss, no leaves and no grass]] anywhere on the things. No people, no creatures, no faces, no text, no letters, no frame.
```

## Co było źle i co z tego wynika

- **Cienkie gałązki na zielonym tle malarz robi fioletowe** (sam „odejmuje” zieleń). Skrypt zamienia ten nalot na szarobrąz, ale tylko w cienkich miejscach, więc fioletowe kryształy zostają. Na różowym tle jest odwrotnie: różowy nalot na brzegu, też zdejmowany.
- **Kolor klucza**: zielony, gdy w krainie nie ma zieleni; różowy, gdy jest (kaktus, wodorosty, zielony żelek). Nie prosić o rzeczy przezroczyste (skrzydła, bańki, żelatyna): tło zostaje w środku. Pisać „solid, opaque, painted resin”.
- **Pęknięcia**: stare wersje `_p1` i `_p2` były malowane drugi raz na całym arkuszu (dwa obrazy na krainę więcej). Tu pęknięcia zdjęte ze starych figurek kładą się na nowe i wyglądają tak samo.
- **Lina przy wyciągu** mogłaby wyglądać jak szubienica (autor już raz taką usunął), dlatego w poleceniu jest „no hanging rope, no noose”.
- **Lampa za areną** kusi nowych graczy, więc jej światło jest przygaszone o połowę (`zgas`), a stać powinna najwcześniej w drugim rzędzie za krawędzią.
- **Podstawki**: kazać podać ich szerokość w pikselach, bo po niej wychodzi skala. Boss wyszedł szerszy, niż prosiliśmy (755 zamiast 620), skrypt sam to wyrównuje.
- **WebP z podpróbkowaną barwą** brudzi brzegi przy kluczu: oryginały zapisywać z `use_sharp_yuv=True`.
- **Podłogi krain wychodzą do siebie podobne**: malarz trzyma się szarobrązu wzorca. Położyć wszystkie obok siebie i porównać; odróżnia je `odcien` (piasek ochra, wulkan ciemna czerwień), bez malowania od nowa. Ma zostać ciemno i spokojnie.
- **Każdy pocisk wroga ma czerwoną obwódkę** (`obwodka`), inaczej ginie na podłodze. Rzeczy do zebrania jej nie mają.
- **Rzecz, z której się korzysta, nie może mieć koloru potwora ani zagrożenia**: czerwona trampolina wyglądała jak Żelek, teraz jest granatowa jak jagoda.
- **Pokonany boss musi wyglądać, jakby spał**: obejrzeć `_z` w powiększeniu. Jasna gładka powieka wygląda jak otwarte oko, dlatego ma fakturę ciała i jeden ciemny łuk na dole.
- **Bryzg lawy na lawie** nie był widoczny. Musi być wyraźnie jaśniejszy, a gra ma go ruszać (szybko rośnie, iskry, gaśnie).
- Po każdej zmianie skryptu wyciąć **wszystkie** krainy do folderu próbnego i porównać z `g/` bajt w bajt: różnić się może tylko to, co miało się zmienić.
- Stary `maluj.sh` powtarza nieudane malowanie do trzech razy. `maluj_kraine.sh` próbuje raz, bo powtórka też kosztuje.

## Podpowiedzi do następnych krain

| id | klucz | na co uważać na arkuszu | mechanika: co namalować |
|---|---|---|---|
| piaski | różowy (Kaktus) | kaktus bez kwiatków w kolorze różu; bandaż Mumii gruby, nie nitki | kopczyk zasypujący, drogowskaz z wstążką pokazujący wiatr, smuga piasku, zasypana połowa areny |
| wulkan | zielony | żadnych płomieni poza figurką (ogień jest z osobnych klatek), lawa ciemna | sześciokąt gorący i zapadnięty **z góry** (gra spłaszczy), rozżarzony brzeg, kratery |
| slodycze | zielony | żelek pomarańczowy albo czerwony, nieprzezroczysty; trampolina w innym kolorze niż on; kolory przygaszone, „old dusty sweets” | trampolina z żelka w widoku skośnym (cała i ugięta), świeczki Króla Torta osobno: zapalona i zdmuchnięta |
| glebina | zielony | meduza nieprzezroczysta; wodorosty brązowe, nie zielone | bąbel (malować na czarnym jako osobny efekt albo użyć `g/banka.webp`), otwór w dnie, macka w trzech pozach |
| biblioteka | zielony | na książkach żadnych liter ani znaków | dwie otwarte księgi w widoku skośnym (otwarta i zamknięta), kałuża atramentu **z góry** |
| cyrk | zielony | bez klaunów i bez jaskrawych pasów; stare, wyblakłe płótno | koło karuzeli **dokładnie z góry**, jako pełny okrąg (gra spłaszczy i kręci), obręcz, piłka, bicz |
