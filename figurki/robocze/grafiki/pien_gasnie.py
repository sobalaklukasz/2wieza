# Pień na leśnej arenie bez świateł w oknach, z ciemnymi drzwiami i bez kamiennego progu (autor, 2026-12-30: wyglądał jak miejsce, do którego można wejść).
# python pien_gasnie.py ORYGINAL.webp WYNIK.webp   (oryginał: g/ar_pien_0.webp z v239)
import sys, numpy as np
from PIL import Image, ImageFilter
a = np.array(Image.open(sys.argv[1]).convert('RGBA')).astype('float32'); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype('float32'); c = a[..., :3]
gl = lambda d, r, m: np.clip((r - d) / m + .5, 0, 1)[..., None]                       # miękka maska koła
el = lambda x, y, rx, ry: np.hypot((xx - x) / rx, (yy - y) / ry)
szum = np.array(Image.fromarray((np.random.default_rng(5).random((H // 3 + 1, W // 3 + 1)) * 255).astype('uint8')).resize((W, H), 3)).astype('float32')[..., None] / 255
sz = lambda q: (q * [.3, .59, .11]).sum(2, keepdims=True)
# 1. ciepły odblask na korze wokół okien robi się taki jak reszta kory
for x, y, r in ((337, 171, 95), (544, 224, 80)):
    m = gl(np.hypot(xx - x, yy - y), r, 60); cie = np.clip((c[..., :1] - c[..., 2:3] - 12) / 40, 0, 1); c[:] = c * (1 - m * cie) + (sz(c) * [.98, .93, 1.04] * .8) * m * cie
# 2. szyby: ciemne, z ledwie widocznym zimnym odbiciem
for x, y, r in ((337, 170, 23), (544, 224, 15)):
    m = gl(np.hypot(xx - x, yy - y), r, 3); s = sz(c); szyba = np.clip((s - 60) / 120, 0, 1); c[:] = c * (1 - m) + (np.array([17, 19, 27]) * (1 - .0 * szyba) * (.75 + .4 * szum) + np.array([16, 20, 30]) * gl(np.hypot(xx - x + r * .35, yy - y + r * .4), r * .5, r * .7) + np.array([13, 9, 7]) * (1 - szyba)) * m
    m = gl(np.hypot(xx - x, yy - y), r + 11, 8); c[:] = c * (1 - .3 * m)
# 3. kamienny próg i kamyki znikają pod mchem skopiowanym spod korzeni obok
prog = np.clip(gl(el(463, 293, 54, 19), 1, .18) + gl(el(444, 311, 50, 9), 1, .3), 0, 1)
zr = np.array(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).transform((W, H), Image.AFFINE, (1, 0, -145, 0, 1, 44), 3)).astype('float32'); za = np.array(Image.fromarray(a[..., 3].astype('uint8')).transform((W, H), Image.AFFINE, (1, 0, -145, 0, 1, 44), 3))[..., None] / 255
c[:] = c * (1 - prog * za) + zr * prog * za
# 4. drzwi, okucia i daszek toną w cieniu
m = gl(el(457, 236, 50, 58), 1, .35); c[:] = c * (1 - m) + (sz(c) * [.86, .86, 1.08] * .3 + 5) * m
m = gl(el(457, 190, 78, 46), 1, .5); c[:] = c * (1 - .38 * m)
o = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); o.save(sys.argv[2], quality=88, alpha_quality=95, method=6)
