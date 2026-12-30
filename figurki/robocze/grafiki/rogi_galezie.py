"""Rogi ekranu nowych krain: same gałęzie, pnącza i korale, bez mebli i budowli.
   Autor, 2026-12-30: „te elementy rozmyte na interfejsie w rogach, to mają być gałęzie itp, a nie jakieś meble czy budowle, bo to źle wygląda”.
   Arkusze: ../obrazy/nowe_krainy/rogi_1..4.webp (po dwie krainy, 2 x 2: u góry gałąź lewego górnego rogu, na dole drzewko lewego dolnego).
   python rogi_galezie.py [folder g] [podgląd.jpg]"""
import os, sys
import numpy as np
from PIL import Image
from nowa_kraina import klucz, obszary, filtruj, rogi
from PIL import ImageFilter
TU = os.path.dirname(os.path.abspath(__file__)); ARK = os.path.join(TU, '..', 'obrazy', 'nowe_krainy'); G = sys.argv[1] if len(sys.argv) > 1 else os.path.join(TU, '..', '..', 'g')
# arkusz, połowa, barwa cienia, moc, jasność, przycięcie prawego górnego i prawego dolnego (liczone na lewym, przed odbiciem)
KR = {
    'kopalnia': (1, 0, '#3d3a55', .2, 58, (0, .0, .93, .72), (0, .02, 1, .9)), 'piaski': (1, 1, '#4a3f48', .24, 58, (0, .0, .92, .7), (0, .02, 1, .9)),
    'wulkan': (2, 0, '#3d3444', .12, 58, (0, .12, 1, 1), (0, .0, .92, .88)), 'slodycze': (2, 1, '#3d3450', .2, 60, (0, .1, 1, 1), (0, .0, .95, .88)),
    'glebina': (3, 0, '#2f3f5c', .24, 58, (0, .08, 1, .8), (0, .04, .95, .9)), 'biblioteka': (3, 1, '#3d3a55', .2, 58, (0, .1, 1, 1), (0, .02, .95, .9)),
    'cyrk': (4, 0, '#3d3a55', .16, 56, (0, .0, 1, 1), (0, .0, 1, .95)),
}
def kawalek(a, pr, dol):
    """Jedna gałąź z ćwiartki arkusza: największa plama i jej drobiazgi; płaskie ucięcie zostaje przy brzegu obrazka."""
    H, W = a.shape[:2]; b = a[H // 2 * dol:H // 2 * (dol + 1), W // 2 * pr:W // 2 * (pr + 1)].copy(); L, st = obszary(filtruj(b[..., 3] > 40, ImageFilter.MaxFilter(7)) > .5); q = max(range(len(st)), key=lambda i: st[i][0]); b[L != q + 1] = 0
    ys, xs = np.where(b[..., 3] > 128); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; return Image.fromarray(b[y0 + (0 if dol else 3):y1 - (3 if dol else 0), x0 + 3:x1].clip(0, 255).astype('uint8'), 'RGBA')
def main():
    wyn = {}
    for id_, (n, pol, kol, moc, jas, pg, pd) in KR.items():
        a = np.asarray(klucz(os.path.join(ARK, f'rogi_{n}.webp'), '#00FF00'), float); op = dict(kolor=kol, moc=moc, jasnosc=jas, rozmycie=1.1, pg=pg, pd=pd); r = rogi(kawalek(a, pol, 0), kawalek(a, pol, 1), op)
        if id_ == 'cyrk': d = rogi(kawalek(a, 1, 0), kawalek(a, 1, 1), op); r['r_pg'], r['r_pd'] = d['r_pg'], d['r_pd']  # cyrk ma cztery różne
        for k, i in r.items(): i.save(f'{G}/{id_}/{k}.webp', quality=84, method=6, alpha_quality=90)
        wyn[id_] = r; print(id_, {k: (i.size, os.path.getsize(f'{G}/{id_}/{k}.webp') // 1024) for k, i in r.items()})
    if len(sys.argv) > 2:
        A = Image.new('RGB', (4 * 260, len(wyn) * 230), (52, 48, 56))
        for y, r in enumerate(wyn.values()):
            for x, k in enumerate(('r_lg', 'r_pg', 'r_ld', 'r_pd')): i = r[k].copy(); i.thumbnail((250, 224)); A.paste(i, (x * 260, y * 230), i)
        A.save(sys.argv[2], quality=86)
if __name__ == '__main__': main()
