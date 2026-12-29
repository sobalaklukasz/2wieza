# Różdżki z żywiołem na czubku: ten sam rozmiar przy każdej sile, a zmienia się model (siła I: zw_<żywioł>1, II: zy_<żywioł>, III: zw_<żywioł>3).
# Robi obrazki maga mn_<p|l|u>_<żywioł><nic|2|3> i ikony gl_<żywioł><1|2|3> (samo gl_<żywioł> zostaje ogólnym znakiem różdżki). Uruchamiać z folderu figurki: python robocze/grafiki/rozdzki.py [folder wynikowy] [rozmiar] [pion]
import sys, os
from PIL import Image, ImageFilter
import numpy as np
WY = sys.argv[1] if len(sys.argv) > 1 else 'g'; SK = float(sys.argv[2]) if len(sys.argv) > 2 else 1; PION = float(sys.argv[3]) if len(sys.argv) > 3 else 0
R = 'ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split()
# patyk: [nasada żywiołu x, y, kąt różdżki od pionu, rozmiar żywiołu, jak głęboko siedzi w uchwycie]
PAT = {'p': (76, 92, 42, 60, 7), 'l': (92, 104, -34, 60, 7), 'u': (122, 35.5, 90, 50, 4), 'gl': (115, 207, 0, 146, 10)}

CHW = {'p': 26, 'l': 26, 'u': 18, 'gl': 54} # wysokość uchwytu

def model(k, s):
    i = Image.open('g/' + ('zy_%s' % k if s == 2 else 'zw_%s%d' % (k, s)) + '.webp').convert('RGBA'); a = np.asarray(i)[..., 3]; ys, xs = np.where(a > 40); return i.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)), len(xs) ** .5 # bok kwadratu o takim polu jak malunek

def zloz(h, k, s):
    pat = Image.open('g/gl_pusta.webp' if h == 'gl' else f'g/mn_{h}_pusta.webp').convert('RGBA'); x, y, kat, T, wsu = PAT[h]; T *= SK if h != 'gl' else 1; m, bok = model(k, s); w, hh = m.size
    q = min(T * .84 / bok, T * 1.3 / max(w, hh)); # równe pole malunku, bo szeroka fala i wąska błyskawica mają wyglądać na tak samo duże
    wsu = max(wsu - max(0, CHW[h] - hh * q * .4), -CHW[h] * .3); # niski model siedzi wyżej, na końcach uchwytu, żeby uchwyt go nie zasłonił
    Z = 4; m = m.resize((round(w * q * Z), round(hh * q * Z)), Image.LANCZOS)
    ob = kat * (1 - PION); m = m.rotate(-ob, Image.BICUBIC, expand=True); a = np.asarray(m)[..., 3] > 40
    # żywioł siada w uchwycie: jego brzeg od strony różdżki dotyka nasady
    r = np.radians(kat); ux, uy = np.sin(r), -np.cos(r); ys, xs = np.where(a); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; d = (xs - cx) * ux + (ys - cy) * uy; b = -d.min(); X, Y = x * Z + ux * (b - wsu * Z) - cx, y * Z + uy * (b - wsu * Z) - cy
    o = Image.new('RGBA', (pat.width * Z, pat.height * Z)); o.alpha_composite(m, (max(0, round(X)), max(0, round(Y))), (max(0, -round(X)), max(0, -round(Y)))); o = o.resize(pat.size, Image.LANCZOS)
    c = np.asarray(o)[..., 3]; brzeg = max(c[0].max(), c[-1].max(), c[:, 0].max(), c[:, -1].max())
    if brzeg > 40: print('UCIETE', h, k, s, brzeg)
    cien = Image.new('RGBA', pat.size, (10, 6, 4, 255)); cien.putalpha(Image.fromarray(np.minimum(np.asarray(pat.split()[3].filter(ImageFilter.GaussianBlur(1.6 if h != 'gl' else 3))).astype(int) * 6 // 10, c).astype('uint8'))); o.alpha_composite(cien); o.alpha_composite(pat); return o

if __name__ == '__main__':
    os.makedirs(WY, exist_ok=True)
    for k in R:
        for s in (1, 2, 3):
            for h in 'plu': zloz(h, k, s).save(f'{WY}/mn_{h}_{k}{["", 2, 3][s - 1]}.webp', quality=90, method=6)
            zloz('gl', k, s).save(f'{WY}/gl_{k}{s}.webp', quality=90, method=6)
