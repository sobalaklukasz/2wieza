# woda_bagna.py FOLDER_G: ciemna woda dookoła aren na bagnie, z makiety B3b „zalany las” (2026-12-30). Liczy raz to, co makieta liczyła w telefonie punkt po punkcie.
# ar_zalew.webp: kwadrat 1024 punktów (1,5 punktu na jednostkę planszy), powtarza się bez szwu; ar_ksiezyc.webp: pas porwanego odbicia księżyca do dodania światłem, powtarza się w pionie.
# Głębię, brzeg, błoto i odbicia drzew dokłada woda.js.
import sys, numpy as np
from PIL import Image
G = sys.argv[1]; T, N = 1.5, 1024
def los1(a, b, k):  # ten sam skrót miejsca co w grze
    M = 0xffffffff; h = ((a + 511) * 73856093 & M) ^ ((b + 977) * 19349663 & M) ^ ((k + 31) * 83492791 & M)
    h = ((h ^ h >> 13) * 1274126177) & M; return ((h ^ h >> 16) & M) / 4294967296
SZ = los1(*np.meshgrid(np.arange(256, dtype=np.int64), np.arange(256, dtype=np.int64)), 77)
gl = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def sz(x, y):
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); a, b = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - a, y - b; p, q = u * u * (3 - 2 * u), v * v * (3 - 2 * v); i, j, i2, j2 = a & 255, b & 255, a + 1 & 255, b + 1 & 255
    return (SZ[j, i] * (1 - p) + SZ[j, i2] * p) * (1 - q) + (SZ[j2, i] * (1 - p) + SZ[j2, i2] * p) * q
ch = lambda x, y: .55 * sz(x * .8 + y * .6, y * .8 - x * .6) + .3 * sz(x * 1.1 - y * 1.6 + 31, x * 1.6 + y * 1.1) + .15 * sz(x * 3.9 + 7, y * 3.7 + x)
def bez_szwu(A, n, osie):  # nadmiar z końca przechodzi łagodnie w początek; wagi trzymają siłę wzoru także w środku przejścia
    for o in osie:
        A = np.moveaxis(A, o, 0); m = A.shape[0] - n; t = gl(0, 1, (np.arange(m) + .5) / m).reshape(-1, *[1] * (A.ndim - 1)); sr = A.mean(axis=(0, 1), keepdims=True)
        w1, w2 = np.sqrt(t), np.sqrt(1 - t); B = A[:n].copy(); B[:m] = sr + (A[:m] - sr) * w1 + (A[n:] - sr) * w2; A = np.moveaxis(B, 0, o)
    return A

tw = np.asarray(Image.open(G + '/ar_woda.webp').convert('RGB').resize((512, 512), Image.LANCZOS), float) @ [.3, .59, .11]; tw /= tw.mean()
D = 200; x, y = np.meshgrid(np.arange(N + D) / T, np.arange(N + D) / T)
wx, wy = x + (ch(x / 120, y / 95 + 7) - .5) * 50, y + (ch(x / 110 + 30, y / 90) - .5) * 36
fa = tw[(wy * 1.9).astype(int) & 511, (wx * 1.5).astype(int) & 511] - 1; plama = gl(.4, .66, ch(x / 85 + 60, y / 42)); l = 1 + fa * .9 + (ch(x / 120, y / 60 + 22) - .5) * .5
fala = gl(.62, 1, np.sin(y / 1.9 + 9 * sz(x / 46 + 3, y / 30) + 2.2 * sz(x / 13, y / 9))) * gl(.52, .8, sz(x / 19 + y / 60, y / 4.6 + 33)) * plama * .55
A = np.stack([a * l + b * fala * .5 for a, b in zip((20, 55, 60), (74, 104, 118))], -1); A = bez_szwu(A, N, (0, 1))
A = np.clip(A + (los1(*np.meshgrid(np.arange(N), np.arange(N)), 3)[..., None] - .5) * 1.2, 0, 255).round().astype(np.uint8); Image.fromarray(A).save(G + '/ar_zalew.webp', quality=82, method=6)

n, m, D = 512, 224, 90; x, y = np.meshgrid(np.arange(m, dtype=float), np.arange(n + D, dtype=float))  # tu punkt to jedna jednostka
px = 112 + 20 * np.sin(y / 61) + (sz(3, y / 26) - .5) * 40; sze = 15 + 24 * (.5 + sz(8, y / 15)); kol = np.exp(-(((x - px) / sze) ** 2)) * gl(0, 14, x) * gl(m - 1, m - 15, x)
smuga = gl(.56, .8, sz(x / (13 + 9 * sz(5, y / 21)) + y / 37, y / 2.7 + 6 * sz(x / 60, 4))) * gl(.3, .62, sz(x / 34 + 40, y / 11)) + .06
B = np.stack([c * smuga * kol * .4 * .95 for c in (74, 104, 118)], -1); t = gl(0, 1, (np.arange(D) + .5) / D)[:, None, None]; B[:D] = B[:D] * t + B[n:] * (1 - t)
Image.fromarray(np.clip(B[:n], 0, 255).round().astype(np.uint8)).save(G + '/ar_ksiezyc.webp', quality=80, method=6)
