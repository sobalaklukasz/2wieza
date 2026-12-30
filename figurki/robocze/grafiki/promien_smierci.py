# Promień różdżki śmierci: dwa paski, które się zapętlają w poziomie (gra powtarza je i przesuwa w stronę różdżki).
# python promien_smierci.py ../../g   ->  g/pr_smierc1.webp (poświata i jasny rdzeń), g/pr_smierc2.webp (cienkie włókna wokół niego)
import sys, os
import numpy as np
from PIL import Image
W, H, K = 512, 64, 3; TAU = 2 * np.pi; r = np.random.default_rng(11); x = np.arange(W * K) / (W * K); y = (np.arange(H * K) + .5) / K - H / 2; X, Y = np.meshgrid(x, y)
fala = lambda nn, am: sum(a * np.sin(TAU * (n * X + r.random())) for n, a in zip(nn, am))  # same pełne okresy, więc koniec pasuje do początku
def smugi(n, gr):  # ślady pędzla: długie wzdłuż promienia, cienkie w poprzek
    s = np.zeros_like(X)
    for _ in range(n): s += np.sin(TAU * (r.integers(1, 5) * X + r.random())) * np.sin(Y * r.uniform(.5, 1.6) * gr + r.random() * 9)
    return s / n ** .5
def zapisz(nazwa, kol, al):
    o = np.dstack([np.clip(kol, 0, 255), np.clip(al, 0, 1)[..., None] * 255]).astype(np.uint8); im = Image.fromarray(o, 'RGBA').resize((W, H), Image.BOX); im.save(os.path.join(sys.argv[1], nazwa + '.webp'), quality=90, method=6, alpha_quality=95)
LIL, JAS = np.array([158, 138, 208.]), np.array([246, 240, 255.])
mix = lambda t: LIL + (JAS - LIL) * np.clip(t, 0, 1)[..., None]
# 1: szeroka, miękka poświata i cienki rdzeń, raz grubszy, raz cieńszy
sr = fala((1, 2, 3), (1.6, 1.1, .7)); gr = 3.1 + fala((1, 3, 5), (.7, .5, .3)); pedzel = 1 + .16 * smugi(9, 1.1)
rdzen = np.exp(-(np.abs(Y - sr) / gr) ** 2.4); posw = np.exp(-((Y - sr * .6) / 10.5) ** 2)
zapisz('pr_smierc1', mix(rdzen * 1.15 * pedzel), np.clip(.92 * rdzen * pedzel + .3 * posw * (1 + .25 * smugi(7, .6)), 0, 1))
# 2: pięć włókien, które owijają rdzeń, pojawiają się i giną
al = np.zeros_like(X); ja = np.zeros_like(X)
for i in range(5):
    c = fala((1 + i % 3, 2 + i % 2, 4), (8.5 - i * .8, 4.2, 1.6)); g = 1.15 + .5 * fala((2, 3), (.6, .4)); wid = np.clip(.55 + fala((1, 2, 3), (.4, .35, .25)), 0, 1); a = np.exp(-(np.abs(Y - c) / np.clip(g, .6, 3)) ** 2) * wid; al = 1 - (1 - al) * (1 - a * .8); ja = np.maximum(ja, a)
zapisz('pr_smierc2', mix(.35 + .6 * ja), al * np.clip(1 - (np.abs(Y) / 29) ** 6, 0, 1))
