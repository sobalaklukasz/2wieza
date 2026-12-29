# Wnętrze otwieranej kości (g/sk_srodek.webp) i ramka pytania (g/pyt_ramka.webp), złożone z malowanej półki ze stołu (g/sk_polka.webp) i złotej kości (g/sk_kosci_zl.webp).
# Uruchamiać z folderu figurki: python robocze/grafiki/wnetrze.py
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
import numpy as np
P = Image.open('g/sk_polka.webp').convert('RGBA')
_a = P.crop((80, 84, 676, 182)).convert('RGB'); _r = np.asarray(_a.filter(ImageFilter.GaussianBlur(14))).astype(float)
AKS = Image.fromarray(np.clip(np.asarray(_a) / np.maximum(_r, 1) * _r.mean((0, 1)), 0, 255).astype('uint8')) # czysty aksamit z pierwszej przegrody, bez cieni przy deskach

def aksamit(w, h, kol=None, jas=1.0): # aksamit z ciemniejszymi brzegami
    a = Image.new('RGB', (w, h)); t = AKS
    for y in range(0, h, 98):
        q = t if (y // 98) % 2 == 0 else t.transpose(Image.FLIP_TOP_BOTTOM)
        for x in range(0, w, 596): a.paste(q if (x // 596) % 2 == 0 else q.transpose(Image.FLIP_LEFT_RIGHT), (x, y))
    d = np.asarray(a).astype(float)
    if kol: l = d.mean(2, keepdims=True) / max(1, d.mean()); d = l * np.array(kol, float)
    yy, xx = np.mgrid[0:h, 0:w]; r = np.maximum(abs(xx / w - .5), abs(yy / h - .5)) * 2; d *= ((1.35 - .75 * r ** 3) * jas)[..., None]
    return Image.fromarray(np.clip(d, 0, 255).astype('uint8')).convert('RGBA')

def ramka(w, h, sk): # drewniana rama z mosiężnymi rogami, środek pusty; sk: skala malunku
    W, H = round(w / sk), round(h / sk); o = Image.new('RGBA', (W, H)); R = 104; L = 66
    gora, dol = P.crop((R + 16, 0, 744 - R, L)), P.crop((R + 16, 550 - 64, 744 - R, 550)); lewo, prawo = P.crop((0, 112, L, 180)), P.crop((760 - L, 112, 760, 180))
    def pas(im, dl, pion): # powtarza kawałek deski na zmianę z odbiciem
        q = Image.new('RGBA', (im.width, dl) if pion else (dl, im.height)); s = im.height if pion else im.width
        for n in range(dl // s + 1): z = im if n % 2 == 0 else im.transpose(Image.FLIP_TOP_BOTTOM if pion else Image.FLIP_LEFT_RIGHT); q.paste(z, (0, n * s) if pion else (n * s, 0))
        return q
    o.paste(pas(lewo, H, 1), (0, 0)); o.paste(pas(prawo, H, 1), (W - L, 0)); o.paste(pas(gora, W, 0), (0, 0)); o.paste(pas(dol, W, 0), (0, H - 64))
    ImageDraw.Draw(o).rectangle((L - 6, 58, W - L + 5, H - 58), fill=(0, 0, 0, 0))
    for x, y in ((0, 0), (1, 0), (0, 1), (1, 1)): # rogi razem z kawałkiem deski
        c = P.crop((x * (760 - R), y * (550 - R), x * (760 - R) + R, y * (550 - R) + R)); m = Image.new('L', (R, R), 255); dm = ImageDraw.Draw(m); a, b = (R, 0) if x == 0 else (0, R); e, f = (R, 0) if y == 0 else (0, R)
        for i in range(R): # w środku ramy róg kończy się łukiem mosiądzu, dalej jest już aksamit
            for j in range(R):
                X, Y = (i if x == 0 else R - 1 - i), (j if y == 0 else R - 1 - j)
                if X > 60 and Y > 58 and not (X < 100 and Y < 78 and (X - 100) ** 2 + (Y - 100) ** 2 > 40 ** 2) and not (Y < 100 and X < 74 and (X - 100) ** 2 + (Y - 100) ** 2 > 40 ** 2): m.putpixel((i, j), 0)
        o.paste(c, (x * (W - R), y * (H - R)), m)
    return o.resize((w, h), Image.LANCZOS)

def cien_w(im, r, sila): # ramka rzuca cień do środka
    a = im.split()[3]; c = Image.new('RGBA', im.size, (4, 2, 10, 255)); c.putalpha(a.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * sila))); return c

def panel(rama, tlo): o = tlo.copy(); o.alpha_composite(cien_w(rama, 9, .85)); o.alpha_composite(rama); return o

N = 200; drew = ramka(N, N, .46); drew = ImageEnhance.Brightness(drew).enhance(1.25)
_z = np.asarray(Image.open('g/sk_kosci_zl.webp').convert('RGBA')); _s = np.stack([_z[:, n * 200:n * 200 + 200] for n in range(10)]); _i = np.abs(_s[..., :3].astype(int) - (196, 128, 24)).sum(-1).argmin(0); Z = Image.fromarray(np.take_along_axis(_s, _i[None, ..., None], 0)[0]); # w każdym punkcie ta z dziesięciu ścianek, na której widać gołe złoto, więc zostaje sama oprawa bez żywiołu
m = Image.new('L', (N, N), 0); ImageDraw.Draw(m).rounded_rectangle((33, 33, 166, 166), 12, fill=255); zlo = Z.copy(); zlo.putalpha(ImageChops.subtract(Z.split()[3], m))
a1, a2 = aksamit(N, N, (62, 40, 112)), aksamit(N, N, (112, 26, 58)); o = Image.new('RGBA', (N * 6, N))
for n, q in enumerate((panel(drew, a1), drew, a1, panel(zlo, a2), zlo, a2)): o.paste(q, (n * N, 0))
o.save('g/sk_srodek.webp', quality=92, method=6)
w, h = 760, 400; r = ramka(w, h, 1); t = Image.new('RGBA', (w, h)); t.paste(aksamit(w - 40, h - 40, (40, 24, 74)), (20, 20)); panel(r, t).save('g/pyt_ramka.webp', quality=90, method=6)
