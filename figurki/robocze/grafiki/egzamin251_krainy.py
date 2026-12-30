# Ścianki kości krainy dla siedmiu nowych krain: składa g/eg_krainy12.webp z pięciu starych (g/eg_krainy.webp) i siedmiu nowych (kolejność jak Nk.SPIS).
#   python egzamin251_krainy.py <namalowany arkusz.png>        stary plik zostaje, bo ktoś może mieć otwartą starszą grę
# Arkusz namalował Codex (jeden obrazek, wzór: pięć starych ścianek powiększonych dwa razy na białym tle). Opis:
#   A sheet of exactly seven square dice faces: 4 in the top row and 3 in the bottom row, wide gaps between them, all exactly the same size, all seen straight from the front. They continue the attached set of five dice faces: copy its frame exactly (a rounded cube face carved of old worn golden-brown bone with a thin dark edge), its painting style, its thick dark outlines, its brightness and its amount of detail. Each face is filled with one bold simple picture, readable at 40 pixels, no living creatures, no letters: 1) an old mine: a wooden mine cart full of glowing blue ore on rails in front of a dark timbered tunnel; 2) hot desert sands: a half-buried sandstone arch and a tall cactus on golden dunes, a dark orange evening sky; 3) fields of fire: a black volcano with bright red-orange lava running down, dark red sky; 4) a land of sweets: a big striped red and white candy cane and a pink jelly on chocolate hills, dark plum background; 5) the bottom of the sea: an old anchor and coral with big air bubbles in deep blue-green water; 6) an enchanted library: an open big book glowing violet in front of dark shelves full of books; 7) a night circus: a red and cream striped circus tent under a string of warm light bulbs, dark navy sky. Background: plain pure white, no shadow, no text.
import sys, os
import numpy as np
from PIL import Image, ImageDraw
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'g'); B = 150
im = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(im).astype(int); fg = (255 - a.min(axis=2)) > 60
def pasma(v, mini=80): # od-do kolejnych odcinków, w których coś jest
    o, l = None, []
    for i, q in enumerate(list(v) + [False]):
        if q and o is None: o = i
        if not q and o is not None: l += [(o, i)] if i - o > mini else []; o = None
    return l
sc = [(x0, y0, x1, y1) for y0, y1 in pasma(fg.any(axis=1)) for x0, x1 in pasma(fg[y0:y1].any(axis=0))]; assert len(sc) == 7, sc
stare = Image.open(os.path.join(G, 'eg_krainy.webp')).convert('RGBA'); out = Image.new('RGBA', (B * 12, B)); out.paste(stare.crop((0, 0, B * 5, B)), (0, 0))
for i, (x0, y0, x1, y1) in enumerate(sc):
    q = im.crop((x0 + 2, y0 + 2, x1 - 2, y1 - 2)).resize((B * 4, B * 4), Image.LANCZOS); m = Image.new('L', q.size, 0); ImageDraw.Draw(m).rounded_rectangle((8, 8, B * 4 - 9, B * 4 - 9), 118, fill=255) # rogi zaokrąglone jak na obrazku, bez białej obwódki
    q.putalpha(m); q = q.resize((B - 4, B - 4), Image.LANCZOS); out.alpha_composite(q, (B * (5 + i) + 2, 2))
N = os.path.join(G, 'eg_krainy12.webp'); out.save(N, quality=88, method=6); print(out.size, os.path.getsize(N), [(x1 - x0, y1 - y0) for x0, y0, x1, y1 in sc])
