# wycina żywioły z różowych arkuszy: zw_<żywioł>1.webp (siła I, 120 px) i zw_<żywioł>3.webp (siła III, 260 px)
# uruchom: python wytnij.py   (w folderze z arkuszami; wynik w g/, inne pomysły w warianty/)
import os
import numpy as np
from PIL import Image

def rozsun(M, r):  # maska poszerzona o r punktów
    for _ in range(r):
        N = M.copy(); N[1:] |= M[:-1]; N[:-1] |= M[1:]; N[:, 1:] |= M[:, :-1]; N[:, :-1] |= M[:, 1:]; M = N
    return M

def rozlej(F, pewne, ile):  # kolor pewnych punktów wchodzi krok po kroku w niepewne (brzeg nie zostaje różowy ani czarny)
    F, p = F.copy(), pewne.copy()
    for _ in range(ile):
        S = np.zeros_like(F); n = np.zeros(p.shape)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx or dy:
                    q = np.roll(p, (dy, dx), (0, 1)); S += np.roll(F, (dy, dx), (0, 1)) * q[..., None]; n += q
        N = ~p & (n > 0); F[N] = S[N] / n[N][:, None]; p |= N
    return F

def klucz(im):  # zdejmuje róż: ile różu jest w punkcie, tyle przezroczystości, a kolor liczony bez różu
    C = np.asarray(im.convert('RGB')).astype(float); T = np.median(C[:12, :12].reshape(-1, 3), 0); m0 = min(T[0], T[2]) - T[1]
    roz = np.clip((np.minimum(C[..., 0], C[..., 2]) - C[..., 1]) / m0, 0, 1)
    # tylko przy tle: fioletowy cień w środku rysunku (lód, rogi) ma zostać pełny
    A = np.where(rozsun(roz > .5, 5), 1 - roz, 1.); A = np.clip((A - .07) / .87, 0, 1)
    F = np.clip((C - (1 - A[..., None]) * T) / np.maximum(A, .05)[..., None], 0, 255)
    F = rozlej(F, A > .8, 8)
    # różowy odcień w zakamarkach (między ramionami płatka, u nasady języków ognia): zdejmij nadmiar różu, zostaje zwykły cień
    F[..., (0, 2)] -= np.maximum(0, np.minimum(F[..., 0], F[..., 2]) - F[..., 1] - 12)[..., None]
    return F, A

def kawalki(M):  # numery spójnych kawałków (po poziomych odcinkach)
    L = np.zeros(M.shape, int); oj = [0]
    def kor(a):
        while oj[a] != a: oj[a] = oj[oj[a]]; a = oj[a]
        return a
    pop = []
    for y in range(M.shape[0]):
        d = np.diff(np.concatenate(([0], M[y].astype(int), [0]))); teraz = []
        for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
            k = {kor(n) for (p, q, n) in pop if p <= b and q >= a}
            if k: n = min(k); [oj.__setitem__(i, n) for i in k]
            else: n = len(oj); oj.append(n)
            L[y, a:b] = n; teraz.append((a, b, n))
        pop = teraz
    return np.array([kor(i) for i in range(len(oj))])[L]

def arkusz(plik, kol, wier, co, zetrzyj=()):
    im = Image.open(plik); F, A = klucz(im); H, W = A.shape
    for x0, y0, x1, y1 in zetrzyj: A[y0:y1, x0:x1] = 0
    L = kawalki(A > .12); ids, ile = np.unique(L[L > 0], return_counts=True)
    Y, X = np.mgrid[:H, :W]; pole = {}
    for i, n in zip(ids, ile):
        if n < 60: continue  # paproch
        M = L == i; cx, cy = X[M].mean(), Y[M].mean()
        pole.setdefault((sum(cy > w for w in wier), sum(cx > k for k in kol)), []).append(i)
    for gdzie, (nazwa, bok) in co.items():
        M = rozsun(np.isin(L, pole[gdzie]), 2) & (np.isin(L, pole[gdzie]) | (L == 0)); a = np.where(M, A, 0)
        ys, xs = np.where(a > .12); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        R = np.dstack([F, a * 255])[y0:y1, x0:x1].round().astype('uint8'); o = Image.fromarray(R, 'RGBA'); q = bok / max(o.size)
        o = o.resize((max(1, round(o.width * q)), max(1, round(o.height * q))), Image.LANCZOS)
        r = np.asarray(o).astype(float); al = r[..., 3]; al[al < 6] = 0  # pod przezroczystym też kolor brzegu, żeby zapis webp nie zrobił obwódki
        r[..., :3] = rozlej(r[..., :3], al > 40, 10); o = Image.fromarray(r.round().astype('uint8'), 'RGBA')
        o.save(nazwa + '.webp', quality=92, method=6, exact=True)
        print(f'{nazwa:28} wycinek {x1-x0}x{y1-y0} -> {o.size}  kawałków {len(pole[gdzie])}  {os.path.getsize(nazwa + ".webp")} B')

if __name__ == '__main__':
    os.makedirs('g', exist_ok=True); os.makedirs('warianty', exist_ok=True)
    para = lambda w, n, k=1: {(w, 0): (f'g/zw_{n}1', 120), (w, k): (f'g/zw_{n}3', 260)}
    arkusz('arkusz0_przyjety.png', (350, 760), (405, 790), {**para(0, 'ogien', 2), **para(1, 'woda', 2), **para(2, 'natura', 2)})
    arkusz('arkusz2.png', (330,), (385, 735, 1085), {**para(0, 'swiatlo'), **para(1, 'smierc'), **para(2, 'kamien'), (3, 0): ('warianty/wiatr1_litera_s', 120), (3, 1): ('g/zw_wiatr3', 260)})
    arkusz('arkusz3.png', (330,), (395, 785, 1180), {**para(0, 'piorun'), **para(1, 'zimno'), **para(2, 'trucizna'), (3, 0): ('g/zw_wiatr1', 120), (3, 1): ('warianty/wiatr1_piorko', 120)})
