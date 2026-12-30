# nowa_kraina.py ORYGINALY FOLDER_G OPIS.json [ARKUSZ.jpg]
# Z czterech namalowanych arkuszy krainy (<id>_potwory, _rzeczy, _ziemia, _mechanika) i krótkiego opisu robi wszystko, czego gra potrzebuje, w FOLDER_G/<id>/:
#   potwory z pęknięciami (_p1, _p2) i pokonanego bossa (_z), rzeczy i cienie, podłogę i ziemię bez szwu, rogi ekranu, rzeczy mechaniki i ekran ładowania (lad).
# Na końcu wypisuje gotowe linijki FIG i SPOD oraz szerokości rzeczy. Wystarczy Pillow i numpy, cv2 nie jest potrzebne. Polecenia dla malarza i sposób pracy: NOWE_KRAINY_MALOWANIE.md.
# Pęknięcia nie są malowane: skrypt zdejmuje namalowane pęknięcia ze starych figurek (<stara>_p1, _p2 w FOLDER_G) i kładzie je na nowe.
import sys, os, json, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
LUM = np.array([.3, .59, .11]); L_ = Image.LANCZOS
hexk = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
gl_ = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))

# ---------- plamy, tło i wycinanie ----------
def obszary(m):
    """Spójne plamy maski (ośmiu sąsiadów). Oddaje obraz numerów i listę [pole, x0, y0, x1, y1]; plama i ma na obrazie numer i + 1."""
    H, W = m.shape; oj = [0]; od = []; pop = []
    def kor(i):
        while oj[i] != i: oj[i] = oj[oj[i]]; i = oj[i]
        return i
    d = np.diff(np.pad(m.astype('int8'), ((0, 0), (1, 1))), axis=1)
    for y in range(H):
        ter = []; j = 0
        for x0, x1 in zip(np.flatnonzero(d[y] == 1).tolist(), np.flatnonzero(d[y] == -1).tolist()):
            n = 0
            while j < len(pop) and pop[j][1] < x0: j += 1
            k = j
            while k < len(pop) and pop[k][0] <= x1:
                r = kor(pop[k][2])
                if n and r != n: oj[max(n, r)] = min(n, r); n = min(n, r)
                else: n = r
                k += 1
            if not n: n = len(oj); oj.append(n)
            ter.append((x0, x1, n))
        od += [(y,) + t for t in ter]; pop = ter
    nr = {}; L = np.zeros((H, W), 'int32'); st = []
    for y, x0, x1, n in od:
        r = kor(n)
        if r not in nr: nr[r] = len(st) + 1; st.append([0, x0, y, x1, y + 1])
        i = nr[r]; L[y, x0:x1] = i; s = st[i - 1]; s[0] += x1 - x0; s[1] = min(s[1], x0); s[3] = max(s[3], x1); s[4] = y + 1
    return L, st
filtruj = lambda m, f: np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(f), float) / 255
def rozlej(f, wie, ile):
    """Kolory z pewnych punktów rozchodzą się na sąsiednie (ile kroków)."""
    f = f * wie[..., None]; w = wie.astype(float)
    for _ in range(ile):
        p = np.pad(f, ((1, 1), (1, 1), (0, 0))); q = np.pad(w, 1); s = 0; n = 0
        for a in (0, 1, 2):
            for b in (0, 1, 2):
                if a != 1 or b != 1: s = s + p[a:a + f.shape[0], b:b + f.shape[1]]; n = n + q[a:a + f.shape[0], b:b + f.shape[1]]
        now = (w == 0) & (n > 0); f[now] = s[now] / n[now][..., None]; w[now] = 1
    return f, w > 0
def klucz(p, kol, bez='', czerwone=0):
    """Zdejmuje jednolite tło (zielone albo różowe). Brzegi biorą kolor ze środka rzeczy, więc nie zostaje kolorowa obwódka.
    bez: zielonkawy nalot w krainie bez zieleni ('brzeg': z cienkich włosów i lin, 'cale': z całych rzeczy); czerwone: cienkie rzeczy bywają czerwone i mają takie zostać."""
    s = np.asarray(Image.open(p).convert('RGB'), float); k = hexk(kol); ziel = k[1] > 128 > k[0]
    d = np.sqrt(((s - k) ** 2).sum(2)); t = np.median(s[d < 90], 0); d = np.sqrt(((s - t) ** 2).sum(2)); r, g, b = s[..., 0], s[..., 1], s[..., 2]
    ile = g - np.maximum(r, b) if ziel else 12 + (150 - d) * 2.6; al = np.clip(1 - (ile - 12) / 185, 0, 1); al[d < 70] = 0
    if ziel: s[..., 1] = np.where(al < 1, np.minimum(g, np.maximum(r, b) + 3), np.minimum(g, np.maximum(r, b) + 9))
    pew = filtruj(al > .97, ImageFilter.MinFilter(3)) > .5; f, w = rozlej(s, pew, 3)
    x = np.clip((s - t * (1 - al[..., None])) / np.maximum(al[..., None], .3), 0, 255); sr = (x[..., 0] + x[..., 2]) / 2; x[..., 1] = np.clip(x[..., 1], sr, np.maximum(x[..., 0], x[..., 2]) + 3) if ziel else np.maximum(x[..., 1], np.minimum(x[..., 0], x[..., 2]) - 12)  # cienkie korzonki nie mają pewnego środka: tło odejmuje się od nich wprost
    c = ~w & (al > .45); f[c] = x[c]; f, w = rozlej(f, w | c, 6); f[pew] = s[pew]
    if ziel and bez == 'brzeg':
        e = 1 - filtruj(filtruj(al > .5, ImageFilter.MinFilter(9)) > .5, ImageFilter.GaussianBlur(3)); lim = (f[..., 0] + f[..., 2]) / 2 + .3 * np.abs(f[..., 0] - f[..., 2]); f[..., 1] -= np.maximum(0, f[..., 1] - lim) * np.clip(e * 1.2, .35, 1)
    if ziel and czerwone: br = 1 - filtruj(filtruj(al > .5, ImageFilter.MinFilter(5)) > .5, ImageFilter.GaussianBlur(.8)); f[..., 1] = np.minimum(f[..., 1], np.maximum(f[..., 0], f[..., 2]) * (1 - .06 * br) + 9 * (1 - br))
    if ziel:  # malarz daje cienkim gałązkom na zielonym tle fioletowy nalot: tylko w cienkich miejscach robi się z niego zwykły szarobrąz
        gr = filtruj(filtruj(al > .5, ImageFilter.MinFilter(9)) > .5, ImageFilter.MaxFilter(15)); fio = gl_(-1, 11, np.minimum(f[..., 0], f[..., 2]) - f[..., 1]) if czerwone else gl_(0, 14, (f[..., 0] + f[..., 2]) / 2 - f[..., 1]); m = (fio * (1 - filtruj(gr > .5, ImageFilter.GaussianBlur(2))))[..., None]; l = (f @ LUM)[..., None]; f = f * (1 - m) + l * np.array([1.12, .99, .86]) * m
    else:  # na różowym tle nalot jest różowy i siedzi na samym brzegu oraz na cienkich listkach
        m = 1 - filtruj(filtruj(al > .5, ImageFilter.MinFilter(5)) > .5, ImageFilter.GaussianBlur(.8)); e = np.maximum(0, np.minimum(f[..., 0], f[..., 2]) - f[..., 1] - 4) * m; f[..., 0] -= e; f[..., 2] -= e
    o = np.dstack([f, al * 255]).clip(0, 255).astype('uint8')
    if bez == 'cale': c = o[..., :3].astype(float); c[..., 1] = np.minimum(c[..., 1], .68 * np.maximum(c[..., 0], c[..., 2]) + .32 * np.minimum(c[..., 0], c[..., 2]) + 2); o = np.dstack([c.clip(0, 255).astype('uint8'), o[..., 3]])
    return o
def podziel(a, rzedy, rogi=0, lista='', luz=3):
    """Dzieli arkusz na rzeczy z opisu (rzędami od góry, w rzędzie od lewej). Drobne okruchy zostają przy najbliższej rzeczy. luz: o ile pikseli namalowany róg może nie dochodzić do brzegu arkusza."""
    ile = sum(map(len, rzedy)) + rogi; m = a[..., 3] > 40; L, st = obszary(filtruj(m, ImageFilter.MaxFilter(5)) > .5); kol = sorted(range(len(st)), key=lambda i: -st[i][0])
    if len(kol) < ile: sys.exit(f'{lista}: na arkuszu jest {len(kol)} rzeczy, a w opisie {ile}: {[st[i] for i in kol]}')
    gl = kol[:ile]; nal = {i: i for i in gl}
    for i in kol[ile:]:
        s = st[i]; odl = lambda q: max(st[q][1] - s[3], s[1] - st[q][3], 0) + max(st[q][2] - s[4], s[2] - st[q][4], 0); q = min(gl, key=odl)
        if st[i][0] > 24 and odl(q) < 40: nal[i] = q
        elif st[i][0] > 60: print(f'{lista}: pominięty okruch {s}')
    if ile < len(kol) and st[kol[ile]][0] > .3 * st[kol[ile - 1]][0]: print(f'UWAGA {lista}: następna plama jest prawie tak duża jak najmniejsza rzecz: {st[kol[ile]]}')
    H, W = m.shape; wyn = {}; reszta = []
    for q in gl:
        s = st[q]
        if rogi and s[1] <= luz and (s[2] <= luz or s[4] >= H - luz): wyn['rog_g' if s[2] <= luz else 'rog_d'] = q
        else: reszta.append(q)
    reszta.sort(key=lambda q: (st[q][2] + st[q][4]) / 2); n = 0
    for rz in rzedy:
        for na, q in zip(rz, sorted(reszta[n:n + len(rz)], key=lambda q: st[q][1])): wyn[na] = q
        n += len(rz)
    o = {}
    for na, q in wyn.items():
        ja = np.isin(L, [i + 1 for i, w in nal.items() if w == q]); b = a.copy(); b[~ja] = 0; ys, xs = np.where(b[..., 3] > 40); g = 2; x0, y0, x1, y1 = max(0, xs.min() - g), max(0, ys.min() - g), min(W, xs.max() + 1 + g), min(H, ys.max() + 1 + g)
        if na == 'rog_g' and luz <= 3: x0 = y0 = 0
        if na == 'rog_d' and luz <= 3: x0 = 0; y1 = H
        o[na] = Image.fromarray(b[y0:y1, x0:x1], 'RGBA'); o[na].info['skad'] = (int(x0), int(y0)); print(f'  {na}: {x0},{y0} - {x1},{y1}')
    return o
def zmien(i, w, h): return i.convert('RGBa').resize((max(1, round(w)), max(1, round(h))), L_).convert('RGBA')
def barwa(i, kol=None, moc=0, ciem=0, na='#04060f'):
    """To samo co odcien() i filtr() w grze: zmienia sam kolor, a światło i cień zostają; potem przyciemnia."""
    a = np.asarray(i.convert('RGBA'), float); c = a[..., :3]
    if kol and moc: k = hexk(kol); l = (c @ LUM)[..., None]; c = c * (1 - moc) + np.clip(k + l - k @ LUM, 0, 255) * moc
    return Image.fromarray(np.dstack([c * (1 - ciem) + hexk(na) * ciem, a[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA')

def zgas(i, ile):
    """Przygasza ciepłe światełko (lampa za krawędzią areny nie może wyglądać jak rzecz do użycia)."""
    a = np.asarray(i, float).copy(); c = a[..., :3]; m = gl_(35, 80, c[..., 0] - c[..., 2]) * gl_(75, 120, c @ LUM); a[..., :3] = c * (1 - ile * m[..., None]); return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')

def przemaluj(i, op):
    """Zmienia barwę tylko części rzeczy (galaretka tak, herbatnik nie), a światło i cień zostają. op: barwa [od, do] w stopniach (0 czerwony, 30 pomarańczowy, 60 żółty, 120 zielony, 240 niebieski; od > do przechodzi przez 0),
    nasyc [od, do] ile koloru mieć trzeba, zamknij: jedna zwarta plama, ile pikseli dziur i drobiazgów (kryształki cukru) dołączyć, na: nowy kolor, moc, jasniej (mnożnik), gora i dol: tylko taki pas wysokości, x0 i x1: tylko taki pas szerokości, cale_do: do tej wysokości od góry wszystko należy do plamy, luk [x, y, rx, ry]: tylko powyżej dolnej połowy tej elipsy (wszystko w ułamkach obrazka)."""
    a = np.asarray(i.convert('RGBA'), float); c = a[..., :3]; H, W = c.shape[:2]; mx, mn = c.max(2), c.min(2); d = np.maximum(mx - mn, 1e-6); r, g, b = c[..., 0], c[..., 1], c[..., 2]; h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; m = np.ones((H, W))
    if 'barwa' in op: h0, h1 = op['barwa']; sr, pol = h0 + (h1 - h0) % 360 / 2, (h1 - h0) % 360 / 2; m = 1 - gl_(pol - 4, pol + 6, np.abs((h - sr + 180) % 360 - 180))
    if 'nasyc' in op: m = m * gl_(*op['nasyc'], (mx - mn) / np.maximum(mx, 1))
    if op.get('cale_do'): m[:round(op['cale_do'] * H)] = 1
    if op.get('luk'): X, Y, rx, ry = op['luk']; yy, xx = np.mgrid[0:H, 0:W]; m = m * (yy < Y * H + ry * H * np.sqrt(np.clip(1 - ((xx - X * W) / (rx * W)) ** 2, 0, 1)))
    if op.get('zamknij'):  # jedna zwarta plama: największa, z dołączonymi drobiazgami i bez dziur
        k = op['zamknij'] * 2 + 1; q = np.pad(m * (a[..., 3] / 255), k); q = filtruj(filtruj(q > .5, ImageFilter.MaxFilter(k)) > .5, ImageFilter.MinFilter(k)) > .5; L, st = obszary(q); q = L == max(range(len(st)), key=lambda e: st[e][0]) + 1; L, st = obszary(~q); q = (L != L[0, 0]) | q; m = filtruj(q[k:-k, k:-k], ImageFilter.GaussianBlur(1)); m = np.maximum(m, filtruj(m > .5, ImageFilter.MaxFilter(3)) * (a[..., 3] < 250))
    yy, xx = np.mgrid[0:H, 0:W]; m = m * ((yy >= op.get('gora', 0) * H) & (yy <= op.get('dol', 1) * H) & (xx >= op.get('x0', 0) * W) & (xx <= op.get('x1', 1) * W)); m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(op.get('miekko', .6))), float)[..., None] / 255
    l = (c @ LUM)[..., None]; n = c
    if op.get('na'): k = hexk(op['na']); s = l / (k @ LUM); n = np.where(s <= 1, k * s, 255 - (255 - k) * np.clip((255 - l) / (255 - k @ LUM), 0, 1)); mo = op.get('moc', 1); n = c * (1 - mo) + n * mo
    n = n * op.get('jasniej', 1); return Image.fromarray(np.dstack([(c * (1 - m) + n * m), a[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA')
def obwodka(i, r, kol='#ff4828'):
    """Czerwony brzeg pocisku potwora, taki jak na starych po_*: znak, że to rani. r: grubość w pikselach; obrazek rośnie o nią z każdej strony."""
    n = int(math.ceil(r)) + 1; c = Image.new('RGBA', (i.width + 2 * n, i.height + 2 * n)); c.paste(i, (n, n)); a = np.asarray(c.getchannel('A'), float); q = np.zeros_like(a); p = np.pad(a, n)
    for y in range(-n, n + 1):
        for x in range(-n, n + 1): w = min(1, r + .5 - math.hypot(x, y)); q = np.maximum(q, p[n + y:n + y + a.shape[0], n + x:n + x + a.shape[1]] * w) if w > 0 else q
    z = Image.new('RGBA', c.size, tuple(int(v) for v in hexk(kol)) + (255,)); z.putalpha(Image.fromarray(q.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.5))); z.alpha_composite(c); return z

# ---------- figurki: podstawka, pęknięcia, pokonany boss ----------
def podstawka(i):
    """Mierzy podstawkę: środek x, środek y górnego blatu, promień, dolny brzeg (FIG i SPOD z gra.js)."""
    a = np.asarray(i)[..., 3] > 140; H = a.shape[0]; ys = np.where(a.sum(1) > 4)[0]; bot = ys.max(); L = np.full(H, 1e9); P = np.zeros(H)
    for y in ys: xs = np.where(a[y])[0]; L[y] = xs.min(); P[y] = xs.max() + 1
    y = bot - 2
    while y > bot * .5 and (P[y - 5] - L[y - 5]) - (P[y] - L[y]) > .012 * (P[y] - L[y]): y -= 1
    br = (P[y] - L[y]) / 2; cx = (P[y] + L[y]) / 2; g = []
    for E, zn in ((L, 1), (P, -1)):  # od najszerszego miejsca w górę: gdzie bok przestaje być pionowy, tam jest środek blatu
        q = y
        while q > bot - 1.1 * br and abs(E[q] - (cx - zn * br)) < .035 * br: q -= 1
        g.append(q + .26 * .37 * br)
    by = max(g); by = min(max(by, bot + 1 - .56 * br), bot + 1 - .27 * br)
    return round(float(cx), 1), round(float(by), 1), round(float(br), 1), int(bot + 1)
# namalowane pęknięcia ze starych figurek: na ciele (wycinek) i na podstawce (wycinek; środek, promień i dół podstawki z gra.js)
CIALO = dict(troll=('troll', 40, 8, 158, 100), troll_l=('troll', 5, 90, 48, 180), troll_p=('troll', 145, 92, 186, 178), zbroja=('zbroja', 88, 106, 152, 152), tarcza=('zbroja', 172, 135, 250, 226), nagrobek=('nagrobek', 28, 8, 130, 96), nagrobek_b=('nagrobek', 115, 160, 176, 216), utopiec=('utopiec', 66, 118, 130, 187), utopiec_l=('utopiec', 0, 98, 62, 146), gargulec=('gargulec', 0, 12, 96, 150), gargulec_b=('gargulec', 158, 128, 222, 212), slimak=('slimak', 90, 45, 168, 128))
SPOD_ = dict(troll=((10, 278, 182, 336), 94, 90.5, 335), zbroja=((60, 247, 218, 296), 138, 90.5, 295), nagrobek=((36, 229, 204, 289), 108, 93.5, 288), utopiec=((24, 192, 175, 236), 98, 93.5, 235), gargulec=((66, 204, 246, 266), 146, 96.5, 264), krolzab=((60, 272, 386, 336), 196, 190, 335), kroltroli=((60, 286, 393, 337), 194, 193, 336))
def stempel(G, n, s, w, prog=.12):
    """Samo pęknięcie ze starej figurki: ciemna szpara i jasny brzeg żywicy. Druga maska: miejsca, których w pękniętej wersji już nie ma."""
    a, b = [np.asarray(Image.open(f'{G}/{n}{k}.webp').convert('RGBA'), float) for k in ('', s)]; la, lb = a[..., :3] @ LUM, b[..., :3] @ LUM; x0, y0, x1, y1 = w
    m = (a[..., 3] > 200) & (b[..., 3] > 200) & (np.abs(b[..., :3] - a[..., :3]).sum(2) > 60) & ((lb < 58) & (la - lb > 22) & (b[..., 1] < b[..., 0] + 5) | (b[..., 0] > 150) & (b[..., 0] - b[..., 2] > 45) & (b[..., 1] > 95) & (b[..., 0] > b[..., 1] + 14) & (lb - la > 18))
    z = np.zeros_like(m); z[y0:y1, x0:x1] = 1; m &= z; m = filtruj(filtruj(m, ImageFilter.MaxFilter(3)) > .5, ImageFilter.MinFilter(3)) > .5; L, st = obszary(m)
    if st: naj = max(q[0] for q in st); m &= np.isin(L, [i + 1 for i, q in enumerate(st) if q[0] > naj * prog])
    return np.dstack([b[..., :3], filtruj(m, ImageFilter.GaussianBlur(.6)) * 255]).clip(0, 255).astype('uint8'), np.where(z & (a[..., 3] > 60), np.minimum(1, b[..., 3] / np.maximum(a[..., 3], 1)), 1)
def przenies(z, rozm, M):
    """Kładzie obraz w nowym układzie; M: (x, y) nowe -> stare, jak w Image.transform."""
    if z.ndim == 2: return np.asarray(Image.fromarray(((1 - z) * 255).astype('uint8')).transform(rozm, Image.AFFINE, M, Image.BICUBIC), float) / 255
    return Image.fromarray(z, 'RGBA').convert('RGBa').transform(rozm, Image.AFFINE, M, Image.BICUBIC).convert('RGBA')
def pekniety(G, i, pom, op, s):
    """Wersja _p1 albo _p2: op['spod'] to stara podstawka, op['cialo'] lista [stempel, x, y, szerokość, obrót] w ułamkach figurki."""
    cx, by, br, bot = pom; W, H = i.size; o = i.copy(); alfa = np.asarray(i.getchannel('A'), float)
    n, x, y, sz, ob = None, 0, 0, 0, 0; war = []
    for n, x, y, sz, ob, *gr in op.get('cialo', []):  # gr: [y z lewej, y z prawej], dolna krawędź rzeczy: pęknięcie kończy się na niej i nie wisi w powietrzu
        f, *w = CIALO[n]; q, _ = stempel(G, f, s, w); q2, _ = stempel(G, f, '_p2', w); ys, xs = np.where(q2[..., 3] > 90); sx, sy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; k = (xs.max() - xs.min()) / (sz * W); c, z = math.cos(math.radians(ob)) * k, math.sin(math.radians(ob)) * k
        war.append(przenies(q, (W, H), (c, z, sx - c * x * W - z * y * H, -z, c, sy + z * x * W - c * y * H)))
        if gr: q = np.asarray(war[-1]).copy(); q[np.arange(H)[:, None] > (gr[0][0] + (gr[0][1] - gr[0][0]) * np.arange(W)[None] / W) * H, 3] = 0; war[-1] = Image.fromarray(q, 'RGBA')
    w, sx, sr, sb = SPOD_[op.get('spod', 'troll')]; q, dz = stempel(G, op.get('spod', 'troll'), s, w, .03); k = sr / br; M = (k, 0, sx - k * cx, 0, k, sb - k * bot); p = np.asarray(przenies(q, (W, H), M)).copy()
    if op.get('miekko'): yy, xx = np.mgrid[0:H, 0:W]; p[..., 3] = p[..., 3] * gl_(0, 9, yy - (by + .05 * br) - 4 * np.sin(xx / 6.5) - 3 * np.sin(xx / 2.7))  # górny brzeg pęknięcia podstawki nieregularny, bez prostego cięcia
    else: p[:round(by + .05 * br), :, 3] = 0
    war.append(Image.fromarray(p, 'RGBA'))
    for q in war: o.alpha_composite(q)
    d = np.asarray(przenies(dz, (W, H), M), float); d = d * filtruj(filtruj(filtruj(d > .5, ImageFilter.MinFilter(5)) > .5, ImageFilter.MaxFilter(7)) > .5, ImageFilter.GaussianBlur(.6)); d = np.maximum.accumulate(d, axis=0)  # odprysk idzie do samego dołu: bez włoskowatej resztki brzegu pod dziurą i bez cienkich rys obok
    a = np.asarray(o, float).copy(); a[..., 3] = np.minimum(a[..., 3], alfa) * (1 - d); return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def z_obrazka(G, n, w, warunek, wielokat=None, czysto=0):
    a = np.asarray(Image.open(f'{G}/{n}.webp').convert('RGBA').crop(w), float).copy(); m = warunek(a) & (a[..., 3] > 120)
    if wielokat: q = Image.new('1', (a.shape[1], a.shape[0])); ImageDraw.Draw(q).polygon(wielokat, fill=1); m &= np.asarray(q)
    if czysto: m = filtruj(filtruj(m, ImageFilter.MinFilter(3)) > .5, ImageFilter.MaxFilter(3)) > .5  # bez strzępków starej figurki przy brzegu
    m = filtruj(filtruj(m, ImageFilter.MaxFilter(5)) > .5, ImageFilter.MinFilter(5)) > .5; L, st = obszary(m); j = max(range(len(st)), key=lambda i: st[i][0]) + 1
    a[..., 3] *= filtruj(L == j, ImageFilter.GaussianBlur(.7)); x0, y0, x1, y1 = st[j - 1][1:]; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').crop((x0 - 1, y0 - 1, x1 + 1, y1 + 1))
def pokonany(G, i, pom, op):
    """Boss, który się poddał, złożony z gotowej figurki: osiada i przechyla się, gasną mu oczy, dostaje plaster i białą szmatkę (malowane, z obrazków kroltroli_z)."""
    cx, by, br, bot = pom; a = np.asarray(i, float).copy(); H, W = a.shape[:2]; wzor = a[..., :3].copy()
    for x0, y0, x1, y1 in op.get('oczy', []):  # powieka zjeżdża niżej, a szkło gaśnie
        x0, x1, y0, y1 = [round(v) for v in (x0 * W, x1 * W, y0 * H, y1 * H)]; w, h = x1 - x0, y1 - y0; yy, xx = np.mgrid[y0:y1, x0:x1]; k = a[y0:y1, x0:x1, :3]; l = (k @ LUM)[..., None]; e = 1 - gl_(.82, 1.02, np.hypot((xx - (x0 + x1) / 2) / (w / 2), (yy - y0) / h * .9))[..., None]
        sw = gl_(35, 90, k[..., 0] - k[..., 2])[..., None]; k2 = k * (1 - sw * e) + (l * .3 * np.array([.95, 1, 1.12]) + 8) * sw * e; ng = op.get('naciagnij')
        if ng:  # cała powieka razem ze swoim cieniem rozciąga się w dół, najbardziej w środku oka
            ya = max(0, y0 - round(h * op.get('skad', 1.1))); ob = a[ya:y1, x0:x1, :3].copy(); ob[y0 - ya:] = k2; zr = ob.copy(); Y = np.arange(y1 - ya, dtype=float); g0 = y0 - ya
            for q in range(w): g1 = g0 + h * ng * (1 - abs((q + .5 - w / 2) / (w / 2)) ** 3); zr[:, q] = np.stack([np.where(Y < g1, np.interp(Y * g0 / g1, Y, ob[:, q, c]), ob[:, q, c]) for c in range(3)], 1)
            a[ya:y1, x0:x1, :3] = zr; continue
        if op.get('powieka_z'):  # jasne oko bez skóry dookoła (lukier): wypukła powieka z kawałka tej samej figurki [x0, y0, x1, y1], z jednym ciemnym łukiem zamkniętego oka
            q0, q1, q2, q3 = [round(v * n) for v, n in zip(op['powieka_z'], (W, H, W, H))]; f = wzor[q1:q3, q0:q2]; f = np.asarray(Image.fromarray(f.clip(0, 255).astype('uint8')).resize((w, h), L_), float); f = f / (np.asarray(Image.fromarray(f.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(w / 5)), float) @ LUM)[..., None] * (f @ LUM).mean()
            u, v = (xx - (x0 + x1 - 1) / 2) / (w / 2), (yy - y0) / h; f = f / f.mean((0, 1)) * np.median(wzor[y0 - round(.75 * h):y0 - round(.25 * h), x0 + w // 5:x1 - w // 5], (0, 1)) * np.array([.98, .94, .86]) * (1.02 - .3 * np.abs(v - .35) ** 1.3 - .28 * np.abs(u) ** 2.4 - .3 * (1 - gl_(0, .22, v)))[..., None]; dl = .3 + .36 * np.sqrt(np.clip(1 - u ** 2, 0, 1)); f = f * (1 - .88 * np.exp(-((v - dl) / .085) ** 2) * (1 - gl_(.84, .98, np.abs(u))))[..., None]; f = f * (1 - .12 * gl_(.0, .12, v - dl))[..., None]
            e = ((1 - gl_(.88, 1.03, np.hypot(u, np.maximum(0, v - .1) / .92))) * gl_(-.03, .1, v))[..., None]; a[y0:y1, x0:x1, :3] = k * (1 - e) + f * e; continue
        lh = round(h * op.get('powieka', .55)); pow_ = a[max(0, y0 - lh):y0, x0:x1, :3]; n = pow_.shape[0]; luk = gl_(0, 2.2, (n * (1 - .35 * ((xx[:n] - (x0 + x1) / 2) / (w / 2)) ** 2) - (yy[:n] - y0)))[..., None] * e[:n]; k2[:n] = k2[:n] * (1 - luk) + pow_ * luk; r = min(3, k2.shape[0] - n); k2[n:n + r] *= .6; a[y0:y1, x0:x1, :3] = k2
    for x0, y0, x1, y1, X, Y, k, odb in op.get('oko', []):  # zamknięte oko przeniesione na otwarte: skąd (prostokąt), środek celu, skala, odbicie
        q = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').crop([round(v) for v in (x0 * W, y0 * H, x1 * W, y1 * H)]); q = q.transpose(Image.FLIP_LEFT_RIGHT) if odb else q; q = zmien(q, q.width * k, q.height * k); yy, xx = np.mgrid[0:q.height, 0:q.width]; m = 1 - gl_(.72, 1, np.hypot((xx + .5) / q.width * 2 - 1, (yy + .5) / q.height * 2 - 1)); px, py = round(X * W - q.width / 2), round(Y * H - q.height / 2); c = a[py:py + q.height, px:px + q.width]; c[..., :3] = c[..., :3] * (1 - m[..., None]) + np.asarray(q, float)[..., :3] * m[..., None]
    i = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA'); d = op.get('margines', .08); w2 = round(W * (1 + 2 * d)); st = by - .1 * br; ns, po = op.get('osiad', .92), math.tan(math.radians(op.get('przechyl', 4)))
    s = np.asarray(i.convert('RGBa'), float); o = np.zeros((H, w2, 4)); X = np.arange(w2) - W * d
    for y in range(H):  # rzędy nad podstawką zbliżają się do niej i przesuwają w bok, podstawka zostaje
        h = max(0, st - y); y2 = y if not h else st - h / (1 - (1 - ns) * min(1, h / 30)); p = po * h * min(1, h / 60); xs = X - p + op.get('kolysz', 0) * math.sin(h / 40)
        if y2 < 0: continue
        ya = int(y2); yb = min(H - 1, ya + 1); fy = y2 - ya; r = s[ya] * (1 - fy) + s[yb] * fy
        for c in range(4): o[y, :, c] = np.interp(xs, np.arange(W), r[:, c], 0, 0)
    o = Image.fromarray(o.clip(0, 255).astype('uint8'), 'RGBa').convert('RGBA')
    czesci = dict(plaster=lambda: z_obrazka(G, 'kroltroli_z', (166, 44, 212, 80), lambda a: (a[..., 0] > 165) & (a[..., 0] - a[..., 2] > 38)), szmatka=lambda: z_obrazka(G, 'kroltroli_z', (310, 70, 420, 200), lambda a: a[..., :3] @ LUM > 110, [(13, 14), (44, 11), (62, 16), (68, 28), (110, 54), (110, 122), (88, 116), (60, 97), (54, 50), (53, 41), (41, 39), (20, 42), (13, 36)], op.get('czysta_szmatka')))
    for n, x, y, sz, ob in op.get('dodatki', []):
        q = czesci[n](); q = zmien(q, sz * W, sz * W * q.height / q.width).rotate(ob, Image.BICUBIC, expand=True); px, py = round(x * w2 - q.width / 2), round(y * H - q.height / 2); c = Image.new('RGBA', o.size); c.paste(q, (px, py)); m = np.asarray(c.getchannel('A').filter(ImageFilter.GaussianBlur(3)), float); m = np.roll(m, (3, 2), (0, 1)) * .5; b = np.asarray(o, float).copy(); b[..., :3] *= 1 - (m / 255)[..., None]; o = Image.fromarray(b.astype('uint8'), 'RGBA'); o.alpha_composite(c)
    return o.crop((0, max(0, o.getbbox()[1] - 2), w2, H))

# ---------- cienie, ziemia bez szwu, rogi ----------
def cien(i, los):
    """Ciemna plama pod rzeczą, w tym samym układzie co stare c_*: półtorej szerokości rzeczy, zaczyna się 0,3 jej wysokości nad ziemią."""
    w, h = i.size; a = np.asarray(i.getchannel('A'), float) / 255; k = .5; W, H = round(w * 1.5 * k), round(h * .72 * k); gr = a[round(h * .72):].max(0); xs = np.where(gr > .5)[0]; o = np.zeros((H, W)); yy, xx = np.mgrid[0:H, 0:W]; Y0 = h * .3 * k
    s0, s1 = [(q + .25 * w) * k for q in (xs.min(), xs.max())]; cx, rx = (s0 + s1) / 2, (s1 - s0) / 2 + 4; ry = min(rx * .3, H - Y0 - 3)
    sz = np.asarray(Image.fromarray((los.random((H // 3 + 2, W // 3 + 2)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC), float) / 255
    r = np.hypot((xx - cx) / rx, (yy - Y0) / ry) + (sz - .5) * .35; o = (1 - gl_(.55, 1.12, r)) * .82 * gl_(0, 4, xx) * gl_(0, 4, W - 1 - xx) * gl_(0, 3, H - 1 - yy); return Image.fromarray(np.dstack([np.full((H, W), 9.), np.full((H, W), 9.), np.full((H, W), 20.), o * 255]).astype('uint8'), 'RGBA')
def brama(op, obr, w, wys, Q, ciem, miekko=0):
    """Zapora zamkniętego przejścia (l_b1, l_b2 po skosie, l_b3 w poziomie) ułożona z gotowych rzeczy krainy: [nazwa, x, dół, szerokość w jednostkach, odbicie], x i dół w ułamkach obrazka."""
    W, H = round(w * Q), round(wys * Q); o = Image.new('RGBA', (W, H)); c = Image.new('RGBA', (round(W * .75), round(H * .36))); yy, xx = np.mgrid[0:H, 0:W]
    for n, x, y, sz, odb in sorted(op, key=lambda q: q[2]):
        i = obr[n]; i = i.transpose(Image.FLIP_LEFT_RIGHT) if odb else i; j = zmien(i, sz * Q, sz * Q * i.height / i.width); X, Y, R = x * W, y * H, sz * Q / 2; k = Image.new('RGBA', (W, H)); k.paste(j, (round(X - j.width / 2), round(Y - j.height)))
        a = np.asarray(o, float).copy(); m = (1 - gl_(.45, 1.15, np.hypot((xx - X) / (R * 1.05), (yy - Y + R * .1) / (R * .42)))) * .62; a[..., :3] *= (1 - m)[..., None]; o = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA'); o.alpha_composite(k)
        yc, xc = np.mgrid[0:c.height, 0:c.width]; r = np.hypot((xc / .5 - .25 * W - X) / (R * 1.1), (yc / .5 + .7 * H - Y) / (R * .36)); a = np.asarray(c, float).copy(); a[..., 3] = np.maximum(a[..., 3], (1 - gl_(.5, 1.2, r)) * 205); a[..., :3] = (9, 9, 20); c = Image.fromarray(a.astype('uint8'), 'RGBA')
    if miekko: a = np.asarray(c, float).copy(); a[..., 3] *= gl_(0, 14, np.arange(c.height))[:, None]; c = Image.fromarray(a.astype('uint8'), 'RGBA')  # cień gaśnie u góry, bez twardej linii
    return barwa(o, None, 0, ciem), c
def szew(d, okres=0):
    """Najtańsza droga z góry na dół (kolumna w każdym wierszu); okres: początek i koniec w tym samym miejscu."""
    def droga(d):
        s = d.copy()
        for y in range(1, len(s)): p = np.pad(s[y - 1], 1, constant_values=1e18); s[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
        c = [int(s[-1].argmin())]
        for y in range(len(s) - 2, -1, -1): a = max(0, c[-1] - 1); c.append(a + int(s[y, a:c[-1] + 2].argmin()))
        return np.array(c[::-1])
    c = droga(d)
    if okres: e = np.full_like(d, 0); e[0] = e[-1] = 1e12; q = int(round((c[0] + c[-1]) / 2)); e[0, q] = e[-1, q] = 0; c = droga(d + e)
    return c
def bez_szwu(a, W, H, zak=110, pior=9):
    """Wycina z namalowanej ziemi kafel W x H, który powtarza się bez szwu: zakładka cięta tam, gdzie obie strony są najbardziej podobne."""
    for os_, n in ((1, W), (0, H)):
        b = a if os_ else a.transpose(1, 0, 2); m = min(zak, b.shape[1] - n); A, B = b[:, n:n + m], b[:, :m]; d = np.asarray(Image.fromarray(np.abs(A - B).sum(2).clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)), float) ** 2; d[:, :pior] += 1e6; d[:, -pior:] += 1e6; c = szew(d, okres=not os_)
        w = gl_(-pior, pior, np.arange(m)[None] - c[:, None])[..., None]; b = b[:, :n].copy(); b[:, :m] = A * (1 - w) + B * w; a = b if os_ else b.transpose(1, 0, 2)
    return a
def rozmyj_okr(a, s):
    f = [np.fft.fftfreq(n)[:, None] if i == 0 else np.fft.fftfreq(n)[None] for i, n in enumerate(a.shape[:2])]; g = np.exp(-2 * (math.pi * s) ** 2 * (f[0] ** 2 + f[1] ** 2)); return np.dstack([np.fft.ifft2(np.fft.fft2(a[..., c]) * g).real for c in range(a.shape[2])])
def ziemia(p, strona, op):
    """Połowa arkusza ziemi jako kwadrat bez szwu. op: jasnosc (średnia), kontrast, bok, wyrownaj (0-1: ile dużych jasnych i ciemnych łat zdjąć), odcien [r, g, b] mnożnik barwy (jasność zostaje), jasne (0-1: ile zostawić z drobnych jasnych kresek)."""
    a = np.asarray(Image.open(p).convert('RGB'), float); W = a.shape[1]; a = a[6:-6, 6:W // 2 - 8] if strona == 'l' else a[6:-6, W // 2 + 8:-6]; m = a.mean((0, 1)); wyr = op.get('wyrownaj', .6)
    r = np.asarray(Image.fromarray(a.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(90)), float); a = a * (1 - wyr + wyr * m / r); n = op.get('bok_zrodla', 636)
    if 'jasne' in op: r = np.asarray(Image.fromarray(a.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(7)), float); d = a - r; a = r + np.where(d > 0, d * op['jasne'], d)
    a = bez_szwu(a, n, n); m = a.mean((0, 1)); a = m + (a - m) * op.get('kontrast', 1)
    if 'odcien' in op: a = a * np.array(op['odcien'], float); m = a.mean((0, 1))
    a *= op['jasnosc'] / (m @ LUM); i = Image.fromarray(a.clip(0, 255).astype('uint8')); b = op.get('bok', 640)
    if b != n: q = Image.new('RGB', (n * 3, n * 3)); [q.paste(i, (x * n, y * n)) for x in range(3) for y in range(3)]; i = q.resize((b * 3, b * 3), L_).crop((b, b, 2 * b, 2 * b))
    return i
def rogi(gora, dol, op):
    """Cztery rogi jak stare gałęzie: ciemniejsze, chłodniejsze i lekko nieostre, bo są tuż przed okiem. Prawe to odbicia lewych, inaczej przycięte."""
    kol, moc, jas, roz = op.get('kolor', '#3a3550'), op.get('moc', .3), op.get('jasnosc', 52), op.get('rozmycie', 1.1); o = {}
    def rob(i, w, przyt=None, odb=0, bez=()):  # bez: prostokąty do wymazania (luźne kawałki, które po przycięciu wisiałyby same)
        if bez: b = np.asarray(i).copy(); [b.__setitem__((slice(round(y0 * i.height), round(y1 * i.height)), slice(round(x0 * i.width), round(x1 * i.width)), 3), 0) for x0, y0, x1, y1 in bez]; i = Image.fromarray(b, 'RGBA')
        if przyt: i = i.crop([round(v * q) for v, q in zip(przyt, (i.width, i.height) * 2)])
        i = i.transpose(Image.FLIP_LEFT_RIGHT) if odb else i; a = np.asarray(i, float); m = a[..., 3] > 200; k = op.get('ciemniej') or max(0, 1 - jas / (a[m][:, :3] @ LUM).mean()); i = barwa(i, kol, moc, k, '#0a0816'); return zmien(i, w, w * i.height / i.width).convert('RGBa').filter(ImageFilter.GaussianBlur(roz)).convert('RGBA')
    o['r_lg'] = rob(gora, 260); o['r_pg'] = rob(gora, 294, op.get('pg', (0, .12, 1, 1)), 1, op.get('pg_bez', ())); o['r_ld'] = rob(dol, 440); o['r_pd'] = rob(dol, 356, op.get('pd', (.0, .0, .8, 1)), 1, op.get('pd_bez', ())); return o
def tor(i, op):
    """Prosty odcinek widziany z góry, który powtarza się w poziomie bez szwu. op: w = szerokość całego odcinka w jednostkach gry, powt = ile razy w nim powtarza się wzór, bierz = ile powtórzeń wyciąć."""
    a = np.asarray(i, float); al = a[..., 3]; pr = al.sum(0); n = op['powt']; W = i.width; naj = None
    for ok in np.arange(W / n * .9, W / n * 1.02, .25):  # okres: przy jakim przesunięciu obraz jest najbardziej podobny do siebie
        p = round(ok * op['bierz']); r = np.abs(pr[p:] - pr[:-p]).mean()
        if naj is None or r < naj[0]: naj = (r, ok, p)
    _, ok, p = naj; s = np.arange(4, max(5, W - p - 8)); q = [np.abs(a[:, x + p:x + p + 6] - a[:, x:x + 6]).mean() + pr[x:x + 6].mean() / al.shape[0] for x in s]; x = int(s[int(np.argmin(q))]); m = min(8, W - p - x - 1); b = a[:, x:x + p].copy(); w = (np.arange(m) / m)[None, :, None]; b[:, :m] = a[:, x + p:x + p + m] * (1 - w) + b[:, :m] * w
    print(f'  tor: okres {ok:.1f} px, wycięte {p} px od {x}'); return Image.fromarray(b.clip(0, 255).astype('uint8'), 'RGBA'), p / W

def tarcza(i, op):
    """Koło widziane z góry, które gra kręci: środek w piaście, równy brzeg, kliny przygaszone i bliższe sobie (kliny: ile zostaje z różnicy między nimi), bez światła z jednej strony."""
    a = np.asarray(i, float); H, W = a.shape[:2]; m = a[..., 3] > 128; ys, xs = np.where(m); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; R = min(np.ptp(xs), np.ptp(ys)) / 2 + .5; yy, xx = np.mgrid[0:H, 0:W]
    r = np.hypot(xx - cx, yy - cy) / R; pi = m & (a[..., :3] @ LUM < 75) & (r < .3); pi &= filtruj(filtruj(pi, ImageFilter.MinFilter(7)) > .5, ImageFilter.MaxFilter(9)) > .5; print(f'  tarcza: środek {cx:.1f},{cy:.1f}, promień {R:.1f} (szer. {np.ptp(xs) + 1}, wys. {np.ptp(ys) + 1}), piasta {np.median(xx[pi]):.1f},{np.median(yy[pi]):.1f}')
    c = a[..., :3]; kat = np.arctan2(yy - cy, xx - cx); n = 720; k = ((kat / 2 / math.pi % 1) * n).astype(int) % n; o = c.copy(); sr = c[m & (r > .22) & (r < .97)].mean(0)
    for r0, r1 in op.get('pasy', [[.21, .885], [.885, 1.05]]):  # deski i obręcz osobno: średnia barwa każdego kąta zbliża się do średniej całości
        g = (r >= r0) & (r < r1) & (a[..., 3] > 60); q = np.zeros((n, 3))
        for e in range(n): d = g & ((k - e + 2) % n < 5); q[e] = np.median(c[d], 0)
        o[g] = c[g] - (q[k[g]] - sr) * (1 - op.get('kliny', .4))
    l = (o @ LUM)[..., None]; o = l + (o - l) * op.get('nasycenie', .6); d = (r > .22) & (r < .97); s = op.get('jasnosc', 60) / (o[d] @ LUM).mean(); mm = o[d].mean(0); o = (mm + (o - mm) * op.get('kontrast', .8)) * s
    a = np.dstack([o, np.clip((1 - op.get('brzeg', .004) - r) * R + .5, 0, 1) * 255]); b = int(math.ceil(R)) + 1; x0, y0 = round(cx) - b, round(cy) - b; q = np.zeros((2 * b, 2 * b, 4)); X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W, x0 + 2 * b), min(H, y0 + 2 * b); q[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] = a[Y0:Y1, X0:X1]; return Image.fromarray(q.clip(0, 255).astype('uint8'), 'RGBA')
def wyrownaj(a, b):
    """Dwa stany tej samej rzeczy (księga z wirem i bez): najlepsze przesunięcie i wspólny rozmiar, więc gra podmienia obrazek albo przenika jeden w drugi bez drgnięcia."""
    W, H = max(a.width, b.width) + 12, max(a.height, b.height) + 12; na = lambda i, x, y: (lambda c: (c.paste(i, (6 + x, 6 + y)), c)[1])(Image.new('RGBA', (W, H))); A = na(a, 0, 0); k = np.asarray(A, float); k = k[..., :3] * k[..., 3:] / 255
    def ile(d): q = np.asarray(na(b, *d), float); return np.abs(q[..., :3] * q[..., 3:] / 255 - k)[round(H * .68):].mean()
    d = min([(x, y) for x in range(-5, 6) for y in range(-5, 6)], key=ile); B = na(b, *d); w = Image.fromarray(np.maximum(np.asarray(A)[..., 3], np.asarray(B)[..., 3])).getbbox(); print(f'  przesunięcie {d}, wspólny rozmiar {w[2] - w[0]}x{w[3] - w[1]}'); return A.crop(w), B.crop(w)
def wir(i, op):
    """Sam wir atramentu zdjęty z otwartej księgi i rozprostowany do koła widzianego z góry: gra kładzie go płasko na pustej księdze i kręci. op: srodek i r (elipsa w ułamkach obrazka), bok w pikselach, zgiecie: ile zakryć wokół grzbietu."""
    a = np.asarray(i, float)[..., :3]; W, H = i.size; n = op.get('bok', 220); yy, xx = np.mgrid[0:n, 0:n]; U, V = (xx + .5) * 2 / n - 1, (yy + .5) * 2 / n - 1; r = np.hypot(U, V)
    def bier(u, v):
        x, y = np.clip((op['srodek'][0] + u * op['r'][0]) * W, 0, W - 2), np.clip((op['srodek'][1] + v * op['r'][1]) * H, 0, H - 2); x0, y0 = x.astype(int), y.astype(int); fx, fy = (x - x0)[..., None], (y - y0)[..., None]; c = (a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy
        al = gl_(.06, .5, 1 - (c[..., 0] / 176)) * gl_(-30, 6, c[..., 2] - c[..., 0]); f = np.clip((c - np.array([190., 165, 125]) * (1 - al[..., None])) / np.maximum(al[..., None], .4), 0, 255); f = f * .5 + c * .5; return np.dstack([f * al[..., None], al])
    k = np.arctan2(np.abs(U), np.abs(V)); w = gl_(op.get('zgiecie', .35), op.get('zgiecie', .35) + .5, k)[..., None]; q = (bier(U, V) + bier(-U, -V)) / 2 * w + (bier(-V, U) + bier(V, -U)) / 2 * (1 - w) if op.get('dwa') else bier(U, V) * w + bier(-V, U) * (1 - w)
    al = q[..., 3]; f = q[..., :3] / np.maximum(al[..., None], .02); s = (1 - gl_(.1, .34, r))[..., None]; f = f * (1 - s) + np.array([9., 11, 22]) * s; al = np.maximum(al, s[..., 0]) * (1 - gl_(.82, 1, r)); return Image.fromarray(np.dstack([f, al * 255]).clip(0, 255).astype('uint8'), 'RGBA')
def lacha(n, p, op):
    """Wielka łacha (piasku) dokładnie z góry, złożona bez malowania: fale z namalowanej ziemi za areną (lewa połowa arkusza p), ziarno i kolor z namalowanej małej łachy n. op: rozmiar [szerokość, wysokość] w pikselach przed przycięciem, ziarno: skąd w n brać fakturę [x0, y0, x1, y1]."""
    (W, H), los = op['rozmiar'], np.random.default_rng(op.get('los', 11)); roz = lambda a, s: np.asarray(Image.fromarray(a.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(s)), float); n = np.asarray(n.convert('RGBA'), float); pn = n[..., 3] > 250; kol = n[pn][:, :3].mean(0); rl = (n[pn][:, :3] @ LUM).std()
    z = np.asarray(Image.open(p).convert('RGB'), float)[20:20 + round(H * .92) + 2, 20:20 + round(W * .92) + 2]; l = roz(np.asarray(Image.fromarray(z.astype('uint8')).resize((W, H), L_), float), 1.2) @ LUM; l = l - roz(np.dstack([l] * 3), 60)[..., 0]; l = np.minimum(l, np.percentile(l, 99.3)); l = l / l.std() * rl * .95  # bez kamyków i bez dużych łat
    x0, y0, x1, y1 = op['ziarno']; g = n[y0:y1, x0:x1, :3] @ LUM; g = g - roz(np.dstack([g] * 3), 2)[..., 0]; q = np.zeros((H, W))
    for y in range(0, H, y1 - y0):
        for x in range(0, W, x1 - x0): k = g[::los.choice([1, -1]), ::los.choice([1, -1])]; h, w = min(y1 - y0, H - y), min(x1 - x0, W - x); q[y:y + h, x:x + w] = k[:h, :w]
    c = kol + (l + q * .8)[..., None] * np.array([1.06, 1, .92]); yy, xx = np.mgrid[0:H, 0:W]; u, v = (xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2); k = np.arctan2(v, u); r = (np.abs(u) ** 3.2 + np.abs(v) ** 3.2) ** (1 / 3.2)
    fal = sum(a * np.sin(m * k + f) for m, a, f in ((3, .028, .4), (5, .03, 2.1), (8, .024, 4.0), (13, .015, 1.2), (21, .008, 5.1))); sz = np.asarray(Image.fromarray((los.random((H // 5, W // 5)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC), float) / 255 - .5
    d = (.9 + fal - r) * min(W, H) / 2 + sz * 3; al = np.clip(d / 4, 0, 1); c = c * (1 - .16 * np.clip(1 - np.abs(d - 7) / 9, 0, 1) * (u * .5 + v > -.1))[..., None] + 9 * np.clip(1 - np.abs(d - 8) / 10, 0, 1)[..., None] * (u * .5 + v < -.1)[..., None]
    i = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype('uint8'), 'RGBA'); return i.crop(i.getchannel('A').getbbox())

# ---------- rysowanie próbne: arkusz i ekran ładowania ----------
class Plansza:
    """Mała plansza w skali gry: podłoga, rzeczy i figurki tak, jak rysuje je gra (q punktów na jednostkę)."""
    def __init__(s, w, h, q): s.q = q; s.i = Image.new('RGBA', (round(w * q), round(h * q)), (10, 8, 20, 255))
    def tlo(s, t, pq, ox=0, oy=0, maska=None):  # pq: punktów obrazka na jednostkę
        b = max(1, round(t.width * s.q / pq)); bh = max(1, round(t.height * s.q / pq)); t = t.convert('RGB').resize((b, bh), L_); o = Image.new('RGB', s.i.size)
        for y in range(-1, s.i.height // bh + 2):
            for x in range(-1, s.i.width // b + 2): o.paste(t, (x * b + round(ox * s.q) % b, y * bh + round(oy * s.q) % bh))
        s.i.paste(o, (0, 0), maska)
    def cien(s, x, y, rx, ry, moc=.6):
        q = s.q; W, H = round(rx * 2.6 * q), round(ry * 2.6 * q); yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (rx * q), (yy - H / 2) / (ry * q)); a = (1 - gl_(.6, 1.25, r)) * moc * 255; s.i.alpha_composite(Image.fromarray(np.dstack([np.full_like(a, 3), np.full_like(a, 3), np.full_like(a, 10), a]).astype('uint8'), 'RGBA'), (max(0, round(x * q - W / 2)), max(0, round(y * q - H / 2))))
    def rzecz(s, i, x, y, w, odb=0, c=None):  # x, y: środek dolnego brzegu; c: gotowy cień c_*, kładziony tak jak w grze
        q = s.q; k = w * q / i.width; i = i.transpose(Image.FLIP_LEFT_RIGHT) if odb else i; h = w * i.height / i.width
        if c: j = zmien(c, w * 1.5 * q, h * .72 * q); s.wklej(j, round((x - w * .75) * q), round((y + 2 - h * .3) * q))
        else: s.cien(x, y - w * .05, w * .44, w * .15, .7)
        j = zmien(i, i.width * k, i.height * k); s.wklej(j, round(x * q - j.width / 2), round(y * q - j.height))
    def wklej(s, j, x, y): c = Image.new('RGBA', s.i.size); c.paste(j, (x, y)); s.i.alpha_composite(c)
    def plasko(s, i, x, y, w, kat=0, sp=.58):  # jak Nk.plasko: obrazek z góry, obrót na ziemi, potem spłaszczenie; x, y: środek
        q = s.q; j = zmien(i, w * q, w * q * i.height / i.width); j = j.convert('RGBa').rotate(-kat, Image.BICUBIC, expand=True).convert('RGBA'); j = zmien(j, j.width, j.height * sp); s.wklej(j, round(x * q - j.width / 2), round(y * q - j.height / 2))
    def figura(s, i, F, x, y, bot, odb=0):  # x, y: środek blatu podstawki
        cx, by, br, sk = F; q = s.q; s.cien(x, y + (bot - by - br * .34) * sk, br * sk * 1.12, br * sk * .5, .75); i = i.transpose(Image.FLIP_LEFT_RIGHT) if odb else i; cx = i.width - cx if odb else cx; j = zmien(i, i.width * sk * q, i.height * sk * q); s.wklej(j, round((x - cx * sk) * q), round((y - by * sk) * q))
    def tor(s, t, okr, sz, x0, y0, x1, y1):  # okr, sz: okres i szerokość toru w jednostkach; ta sama zasada co w grze: scale(1, .68), obrót o kąt na ziemi
        q = s.q; fx, fy = x1 - x0, (y1 - y0) / .68; dl = math.hypot(fx, fy); k = math.atan2(fy, fx); n = math.ceil(dl / okr); p = Image.new('RGBA', (t.width * n, t.height)); [p.paste(t, (e * t.width, 0)) for e in range(n)]; p = p.crop((0, 0, round(dl / okr * t.width), t.height)); e = t.width / okr / q; c, z = math.cos(k), math.sin(k)
        # ekran (u, v) -> ziemia (u - x0, (v - y0) / .68) -> wzdłuż i w poprzek toru
        M = (c * e, z * e / .68, -(c * x0 * q + z * y0 * q / .68) * e, -z * e, c * e / .68, (z * x0 * q - c * y0 * q / .68) * e + t.height / 2); w = p.convert('RGBa').transform(s.i.size, Image.AFFINE, M, Image.BICUBIC).convert('RGBA'); cc = Image.new('RGBA', s.i.size, (3, 3, 8, 255)); cc.putalpha(w.getchannel('A').filter(ImageFilter.GaussianBlur(2 * q)).point(lambda v: v * .5)); s.i.alpha_composite(cc); s.i.alpha_composite(w)
def perspektywa(t, W, H, dal):  # ziemia uciekająca w głąb: góra obrazu to tło daleko
    n = 5; b = t.width; q = Image.new('RGB', (b * n, b * n)); [q.paste(t.convert('RGB'), (x * b, y * b)) for x in range(n) for y in range(n)]; S = b * n; g = [(0, 0), (W, 0), (W, H), (0, H)]; z = [(0, 0), (S, 0), (S * (.5 + dal / 2), S), (S * (.5 - dal / 2), S)]; A = []; B = []
    for (x, y), (u, v) in zip(g, z): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    return q.transform((W, H), Image.PERSPECTIVE, np.linalg.solve(np.array(A, float), np.array(B, float)), Image.BICUBIC)
def szesciokat(pod, bok, w, gr, los):
    """Kamienny kafel planszy na ekran ładowania: wierzch z podłogi areny, bok ze skały."""
    h = round(w * 116 / 170); W, H = w + 4, h + gr + 4; P = [(w * .25, 0), (w * .75, 0), (w, h / 2), (w * .75, h), (w * .25, h), (0, h / 2)]; s = 3
    nier = [los.normal(0, .9, 14) for _ in range(6)]
    def wiel(pk, w2=0):  # brzeg kamienia lekko poszarpany
        g = []
        for e, (A, B) in enumerate(zip(pk, pk[1:] + pk[:1])): g += [(A[0] + (B[0] - A[0]) * k / 14 + (nier[e][k] if w2 and k else 0), A[1] + (B[1] - A[1]) * k / 14 + (nier[e][k] if w2 and k else 0)) for k in range(14)]
        i = Image.new('L', (W * s, H * s)); ImageDraw.Draw(i).polygon([((x + 2) * s, (y + 2) * s) for x, y in g], fill=255); return i.resize((W, H), L_)
    b = wiel([P[5], P[2], (P[2][0], P[2][1] + gr), (P[3][0], P[3][1] + gr), (P[4][0], P[4][1] + gr), (P[5][0], P[5][1] + gr)]); t = wiel(P, 1); o = Image.new('RGBA', (W, H)); x, y = int(los.integers(0, pod.width)), int(los.integers(0, pod.height)); kaf = lambda z, x, y: Image.fromarray(np.roll(np.asarray(z.convert('RGB')), (-y, -x), (0, 1))).resize((round(z.width * .8),) * 2, L_).crop((0, 0, W, H))
    a = np.asarray(kaf(bok, y, x), float) * 1.9; yy, xx = np.mgrid[0:H, 0:W]; a *= (1.1 - .75 * gl_(h * .5, h + gr, yy) - .22 * (xx > w * .75) - .1 * (xx < w * .25))[..., None]; o.paste(Image.fromarray(a.clip(0, 255).astype('uint8')), (0, 0), b)
    a = np.asarray(kaf(pod, x, y), float); a = (a - a.mean((0, 1))) * 1.7 + a.mean((0, 1)); a *= (1.55 - .35 * gl_(0, h, yy))[..., None]; kr = np.asarray(t.filter(ImageFilter.GaussianBlur(w / 60)), float)[..., None] / 255; a = a * (.75 + .3 * kr) + np.array([44, 40, 36]) * gl_(.95, .55, kr) * gl_(.1, .5, np.asarray(Image.fromarray((los.random((9, 16)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC), float) / 255)[..., None]; o.paste(Image.fromarray(a.clip(0, 255).astype('uint8')), (0, 0), t); return o
def ladowanie(id_, pod, zie, rz, mech, fig, op, los):
    """Ekran ładowania 900 x 1350: droga z kafli wśród rzeczy krainy, na niej potwory, a u góry boss. Bez napisu, góra ciemna na tytuł gry."""
    W, H = 900, 1350; hz = op.get('horyzont', 330); niebo = hexk(op.get('niebo', '#0b0b24')); z = perspektywa(zie, W, H - hz, .2); a = np.asarray(z, float); yy = np.arange(H - hz)[:, None, None]; a = a * op.get('jasniej', .95) * (.25 + .75 * gl_(0, 460, yy)); mg = 1 - gl_(0, 330, yy); a = a * (1 - mg) + niebo * mg; T = np.zeros((H, W, 3)) + niebo; T[:hz] *= (.55 + .45 * np.linspace(0, 1, hz))[:, None, None]; T[hz:] = a; o = Image.fromarray(T.clip(0, 255).astype('uint8')).convert('RGBA'); w, gr = 190, 46
    def plama(x, y, rx, ry, kol, moc): yy, xx = np.mgrid[0:H, 0:W]; m = np.exp(-(((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2)) * moc * 255; c = Image.new('RGBA', (W, H), tuple(int(v) for v in hexk(kol)) + (255,)); c.putalpha(Image.fromarray(m.astype('uint8'))); o.alpha_composite(c)
    def kladz(i, x, y, sz, odb=0, ciem=0, gdzie=None):
        i = i.transpose(Image.FLIP_LEFT_RIGHT) if odb else i; i = barwa(i, None, 0, ciem, op.get('niebo', '#0b0b24')); j = zmien(i, sz, sz * i.height / i.width); kt = op.get('kotwica', {}).get(gdzie); plama(x + (kt - .5) * sz * (-1 if odb else 1) if kt else x, y - sz * .04, sz * (.16 if kt else .5), sz * (.05 if kt else .13), '#02020a', .8); c = Image.new('RGBA', (W, H)); c.paste(j, (round(x - j.width / 2), round(y - j.height))); o.alpha_composite(c)
    dod = lambda n: rz.get(n) or mech.get(n)
    for x0, y0, x1, y1, okr in op.get('tory', []):  # tory leżą na ziemi, pod rzeczami i kaflami
        q = Plansza(W, H, 1); q.i = o; t = mech['tor']; q.tor(t, okr, okr * t.height / t.width, x0, y0, x1, y1); o = q.i
    for n, x, y, sz, kat, jas in op.get('plaskie', []):  # [nazwa, x, y, szerokość, obrót, jasność]: leży na ziemi, pod rzeczami i kaflami
        plama(x, y + 8, sz * .56, sz * .34, '#02020a', .8); q = Plansza(W, H, 1); q.i = o; a = np.asarray(dod(n), float).copy(); a[..., :3] *= jas; q.plasko(Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA'), x, y, sz, kat); o = q.i
    for n, x, y, sz, odb, c in sorted([q for q in op['tlo'] if q[2] < op['droga'][0][1]], key=lambda q: q[2]): kladz(dod(n), x, y, sz, odb, c)
    kaf = sorted([(x + (c * w * .765), y + (r * w * 116 / 170 / 2)) for x, y, l in op['droga'] for c, r in l], key=lambda q: q[1])
    for x, y in kaf: plama(x, y + gr + 50, 130, 62, '#02020a', .5)
    if op.get('swiatlo'): x, y, r, kol, moc = op['swiatlo']; plama(x, y, r, r * .8, kol, moc)
    lista = [(y, 0, x, y) for x, y in kaf] + [(q[2] + 1, 1, *q) for q in op['tlo'] if q[2] >= op['droga'][0][1]] + [(q[2] + 70, 2, *q) for q in op['postacie']]
    for q in sorted(lista, key=lambda q: (q[0], q[1])):
        if q[1] == 0: k = szesciokat(pod, zie, w, gr, los); c = Image.new('RGBA', (W, H)); c.paste(k, (round(q[2] - k.width / 2), round(q[3] - w * 116 / 170 / 2))); o.alpha_composite(c)
        elif q[1] == 1: _, _, n, x, y, sz, odb, c = q; kladz(dod(n), x, y, sz, odb, c, n)
        else: _, _, n, x, y, sz, odb = q; i = fig[n] if n in fig else dod(n); kladz(i, x, y, sz, odb, 0)
    a = np.asarray(o.convert('RGB'), float); yy, xx = np.mgrid[0:H, 0:W]; v = gl_(.55, 1.25, np.hypot((xx - W / 2) / (W * .62), (yy - H * .52) / (H * .56)))[..., None]; a = a * (1 - .85 * v) + niebo * .5 * .85 * v; d = gl_(H - 230, H, yy)[..., None]; a = a * (1 - .8 * d) + hexk('#0d0a1e') * .8 * d; return Image.fromarray(a.clip(0, 255).astype('uint8'))

def arkusz(p, G, wyn):
    """Nowe figurki obok starych w skali gry na nowej podłodze, rzeczy na nowej ziemi, rogi, mechanika i kafel 3 x 3."""
    from re import findall
    s = open(G + '/../gra.js', encoding='utf8').read()
    def tab(k): t = s[s.index(k):]; return {a: [float(v) for v in b.split(',')] for a, b in findall(r'(\w+): \[([^\]]+)\]', t[:t.index('};')])}
    FS, SS = tab('const FIG = {'), tab('const SPOD = {'); pq = wyn['pq']; stara = lambda n: Image.open(f'{G}/{n}.webp').convert('RGBA'); pot = list(wyn['FIG']); boss = pot[-1]; MO = wyn['opis']['mechanika']; M = dict(wyn['mech']); tr = M.pop('tor', None); pl = MO.get('plasko', {}); pl = pl if isinstance(pl, dict) else dict.fromkeys(pl, .58)
    # mechanika układa się sama rzędami; płaskie rzeczy (widziane z góry) leżą spłaszczone, wielkie dostają figurki na wierzch, `katy` pokazuje kilka obrotów, `wir` leży na swojej pustej księdze
    rz = []; x = 20; Y = 600
    for n, (i, w) in M.items():
        for kat in MO.get('katy', {}).get(n, [0]):
            ile = min(3, max(1, round(330 / w))) if n in MO.get('tor', {}) else 1; W = w * ile; h = w * i.height / i.width * (pl.get(n, .68 if ile > 1 or n in MO.get('tor', {}) else 1)); W, h = (abs(W * math.cos(math.radians(kat))) + abs(h * math.sin(math.radians(kat))), abs(h * math.cos(math.radians(kat))) + abs(W * math.sin(math.radians(kat))) * .58) if kat else (W, h); pod = MO.get('wir', {}).get(n)
            if pod: W = M[pod['bez']][1]; h = W * M[pod['bez']][0].height / M[pod['bez']][0].width
            if x + W > 745: x = 20; Y += max(q[-1] for q in rz if q[-2] == Y) + 16
            rz.append((n, kat, ile, x + W / 2, W, Y, h)); x += W + 16
    A = Plansza(760, max(1010, Y + max(q[-1] for q in rz if q[-2] == Y) + 14), 2); A.tlo(wyn['podloga'], pq); mg = stara('ma_cialo'); x = 60
    for n in ('slimak', 'troll', 'szkielet', 'zbroja'): A.figura(stara(n), FS[n], x, 120, SS[n][1]); x += 78
    A.figura(mg, FS['mag'], x + 10, 120, SS['mag'][1]); A.figura(stara('krolzab'), FS['krolzab'], 600, 120, SS['krolzab'][1]); male = pot[:-1] + list(wyn['stany']); kr = min(100, 350 / len(male))
    for r, su in enumerate(('', '_p1', '_p2')):
        for e, n in enumerate(male):
            if n + su not in wyn['obr']: continue
            z = wyn['stany'].get(n); A.figura(wyn['obr'][n + su], [*z[:3], wyn['FIG'][wyn['stany_z'][n][0]][3]] if z else wyn['FIG'][n], 60 + e * kr, 260 + r * 125, wyn['stany_z'][n][1] if z else wyn['SPOD'][n][1])
    for r, su in enumerate(('', '_p1', '_p2', '_z')):
        if boss + su not in wyn['obr']: continue
        i = wyn['obr'][boss + su]; F = list(wyn['FIG'][boss]); d = 0
        if su == '_z': F = [F[0] + (i.width - wyn['obr'][boss].width) / 2, F[1] - wyn['obr'][boss].height + i.height, F[2], F[3]]; d = wyn['obr'][boss].height - i.height
        A.figura(i, F, 460 + r % 2 * 175, 265 + r // 2 * 150, wyn['SPOD'][boss][1] - d)
    if tr: wt = tr[1] * tr[0].height / tr[0].width; A.tor(tr[0], tr[1], wt, 20, 640, 740, 640); A.tor(tr[0], tr[1], wt, 40, 700, 430, 700 + 390 * 58 / 127.5); A.tor(tr[0], tr[1], wt, 690, 600, 690, 990)
    for n, kat, ile, x, W, y, h in rz:
        i, w = M[n]; dol = y + max(q[-1] for q in rz if q[-2] == y); pod = MO.get('wir', {}).get(n); kt = MO.get('kotwica', {}).get(n)
        if pod: j, wj = M[pod['bez']]; A.rzecz(j, x, dol, wj); A.plasko(i, x + (pod['srodek'][0] - .5) * wj, dol - (1 - pod['srodek'][1]) * wj * j.height / j.width, w, kat)
        elif n in MO.get('tor', {}): A.tor(i, w, w * i.height / i.width, x - W / 2, dol - h / 2, x + W / 2, dol - h / 2)
        elif n in pl:
            A.plasko(i, x, dol - h / 2, w, kat, pl[n])
            if w >= 250 and h > 100: A.figura(wyn['obr'][pot[0]], wyn['FIG'][pot[0]], x - W * .2, dol - h * .5, wyn['SPOD'][pot[0]][1]); A.figura(mg, FS['mag'], x + W * .12, dol - h * .3, SS['mag'][1])
        elif kt: A.cien(x + (kt - .5) * w, dol - 5, 30, 10, .7); j = zmien(i, w * A.q, w * A.q * i.height / i.width); A.wklej(j, round((x - w / 2) * A.q), round(dol * A.q - j.height))
        else: A.rzecz(i, x, dol, w)
    B = Plansza(760, 760, 2); B.tlo(wyn['ziemia'], pq); x, y, h = 20, 190, 0
    for n, (i, w) in wyn['rz'].items():
        if x + w > 745: x = 20; y += h + 26; h = 0
        B.rzecz(i, x + w / 2, y, w, 0, wyn['cienie'][n]); x += w + 22; h = max(h, w * i.height / i.width)
    x = 90
    for n, i in wyn.get('brama', {}).items(): w = 150 if n == 'b3' else 132; B.rzecz(i, x, 720, w, 0, wyn['cienie'][n]); x += w + 40
    C = Plansza(390, 700, 2); C.tlo(wyn['podloga'], pq); r = wyn['rogi']; a = np.asarray(C.i, float).copy(); C.i = Image.fromarray((a * [.75, .75, .75, 1]).astype('uint8'), 'RGBA')
    for n, w, pr, dl in (('r_lg', 120, 0, 0), ('r_pg', 132, 1, 0), ('r_ld', 158, 0, 1), ('r_pd', 128, 1, 1)): j = zmien(r[n], w * 2, w * 2 * r[n].height / r[n].width); C.wklej(j, C.i.width - j.width + 20 if pr else -20, C.i.height - j.height + 24 if dl else -24)
    for e, n in enumerate(pot): C.figura(wyn['obr'][n], wyn['FIG'][n], (95, 215, 320, 195, 85, 310)[e % 6], (250, 220, 265, 400, 370, 380)[e % 6], wyn['SPOD'][n][1])
    C.figura(mg, FS['mag'], 195, 545, SS['mag'][1]); lad = wyn['lad'].resize((933, 1400)) if wyn.get('lad') else Image.new('RGB', (933, 1400)); t3 = Image.new('RGB', (1500, 750))
    for e, k in enumerate(('podloga', 'ziemia')): q = wyn[k].resize((250, 250)); [t3.paste(q, (e * 750 + x * 250, y * 250)) for x in range(3) for y in range(3)]
    K = Image.new('RGB', (1520 + 933 + 780, A.i.height + 10 + B.i.height + 10), (16, 14, 24)); K.paste(A.i.convert('RGB'), (0, 0)); K.paste(B.i.convert('RGB'), (0, A.i.height + 10)); K.paste(lad, (1530, 0)); K.paste(C.i.convert('RGB'), (2470, 0)); K.paste(t3, (1530, 1420))
    K.save(p, quality=86); print('arkusz', p, K.size)

# ---------- całość ----------
def main():
    O, G, op = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3], encoding='utf8')); id_ = op['id']; D = f'{G}/{id_}'; os.makedirs(D, exist_ok=True); los = np.random.default_rng(op.get('los', 7)); Q = op.get('gestosc', 2.2); suma = 0; spis = {}
    def zapisz(i, n, q=86):
        nonlocal suma; i.save(f'{D}/{n}.webp', quality=q, method=6, **({'alpha_quality': 90} if i.mode == 'RGBA' else {})); b = os.path.getsize(f'{D}/{n}.webp'); suma += b; spis[n] = (i.size, b)
    ark = lambda n: next(p for p in (f'{O}/{id_}_{n}.{r}' for r in ('png', 'webp')) if os.path.exists(p)); wyn = dict(obr={}, FIG={}, SPOD={}, stany={}, stany_z={}, opis=op, rz={}, cienie={}, mech={}, pq=op['ziemia'].get('na_jednostke', 1.5))
    na_ark = lambda v: v if isinstance(v, dict) else dict(potwory=v, rzeczy=v, mechanika=v); kl = na_ark(op.get('klucz', '#00FF00')); bz = na_ark(op.get('bez_zieleni', '')); wytnij = lambda n: klucz(ark(n), kl[n], bz.get(n, ''), op.get('cienkie_czerwone', 0))
    def ramka(i, k): i = zmien(i, i.width * k, i.height * k); bb = i.getbbox(); i = i.crop(bb); q = Image.new('RGBA', (i.width + 4, i.height + 2)); q.paste(i, (2, 1)); return q, bb
    P = op['potwory']; R = op['rzeczy']; M = op['mechanika']; dr = {n: k for n, k in M.get('figury', {}).items()}
    print('mechanika'); czm = podziel(wytnij('mechanika'), M['rzedy'], 2, 'mechanika', M.get('rogi_luz', 3))
    print('potwory'); cz = podziel(wytnij('potwory'), P['rzedy'], lista='potwory'); cz.update({n: czm[n] for n in dr})  # figury: osobne potwory namalowane na arkuszu mechaniki (połówki piernika)
    for n in [n for r in P['rzedy'] for n in r if n != P['boss']] + list(dr) + [P['boss']]:
        b = n == P['boss']; reka = P.get('podst', {}).get(n); k = P.get('br_boss', 195) / (reka or podstawka(cz[n]))[2] if b else dr[n] if n in dr else P.get('skala', .565) * P.get('skale', {}).get(n, 1); i, bb = ramka(cz[n], k); pom = podstawka(i)
        if reka: pom = (round(reka[0] * k - bb[0] + 2, 1), round(reka[1] * k - bb[1] + 1, 1), round(reka[2] * k, 1), pom[3])  # podstawka podana ręcznie [x, y, promień] w pikselach wyciętego kawałka: gdy nogi albo macki wystają poza nią
        wyn['obr'][n] = i; wyn['FIG'][n] = [*pom[:3], .3 if b else .32]; wyn['SPOD'][n] = [round(pom[0]), pom[3]]; zapisz(i, n, 91); pe = {'miekko': P.get('miekkie_pekniecia'), **P.get('pekniecia', {}).get(n, {})}
        for s in ('_p1', '_p2'): wyn['obr'][n + s] = pekniety(G, i, pom, {'spod': 'kroltroli' if b else ('troll', 'zbroja', 'utopiec', 'nagrobek')[len(wyn['FIG']) % 4], **pe}, s); zapisz(wyn['obr'][n + s], n + s, 90)
        if b and P.get('pokonany'): wyn['obr'][n + '_z'] = pokonany(G, i, pom, P['pokonany']); zapisz(wyn['obr'][n + '_z'], n + '_z', 90)
    print('rzeczy'); cz = podziel(wytnij('rzeczy'), R['rzedy'], lista='rzeczy'); jas = []
    for n in [n for r in R['rzedy'] for n in r]:
        w = R['szer'][n]; i = cz[n]; k = min(1, w * Q / i.width); i = barwa(zmien(i, i.width * k, i.height * k), *R.get('barwa', {}).get(n, (R.get('kolor'), R.get('moc', 0))), R.get('ciemniej_co', {}).get(n, R.get('ciemniej', .12))); i = zgas(i, R['zgas'][n]) if n in R.get('zgas', {}) else i; a = np.asarray(i, float); jas.append((a[a[..., 3] > 200][:, :3] @ LUM).mean()); wyn['rz'][n] = (i, w); zapisz(i, 'l_' + n, 84); wyn['cienie'][n] = cien(i, los); zapisz(wyn['cienie'][n], 'c_' + n, 70)
    print('  jasność rzeczy', [round(float(j)) for j in jas], '(stare: 68-100)')
    zap = {}
    for n, q in op.get('brama', {}).items(): i, c = brama(q, {**wyn['obr'], **{k: v[0] for k, v in wyn['rz'].items()}}, *((150, 62) if n == 'b3' else (132, 117)), Q, 0, op.get('miekki_cien_bramy')); zap[n] = i; wyn['cienie'][n] = c; zapisz(i, 'l_' + n, 84); zapisz(c, 'c_' + n, 70)
    wyn['brama'] = zap
    if op.get('bruk'): b = op['bruk']; a = np.asarray(barwa(Image.open(f"{G}/{b['z']}/bruk.webp"), b['kolor'], b.get('moc', .9)).convert('RGB'), float); a = a * b['jasnosc'] / (a @ LUM).mean(); zapisz(Image.fromarray(a.clip(0, 255).astype('uint8')), 'bruk', 84)  # te same kamyki co w starej krainie, bo ich układ gra zna z bruk_nr; inna tylko barwa
    print('ziemia'); Z = op['ziemia']
    for n, s in (('ziemia', 'l'), ('podloga', 'p')): wyn[n] = ziemia(ark('ziemia'), s, Z[n]); zapisz(wyn[n], n, 90); a = np.asarray(wyn[n], float); print(f'  {n}: {wyn[n].size}, średnia {a.mean((0, 1)).round(1).tolist()}, rozrzut {(a @ LUM).std():.1f}')
    cz = czm
    for x, y in M.get('jednakowe', []): cz[x], cz[y] = wyrownaj(cz[x], cz[y])
    for n in [n for r in M['rzedy'] for n in r if n not in dr]:
        if n in M.get('stany', {}):  # drugi obrazek potwora (<potwór>_<stan>): ta sama szerokość podstawki, własne pęknięcia
            e = M['stany'][n]; i, _ = ramka(cz[n], wyn['FIG'][e['z']][2] / podstawka(cz[n])[2] * e.get('skala', 1)); pom = podstawka(i); ma = 1 if e.get('cialo') or e.get('spod') else 0; wyn['stany'][n] = [*pom[:3], ma]; wyn['stany_z'][n] = (e['z'], pom[3]); wyn['obr'][n] = i; zapisz(i, n, 91)
            for s in ('_p1', '_p2') if ma else (): wyn['obr'][n + s] = pekniety(G, i, pom, {'miekko': P.get('miekkie_pekniecia'), **e}, s); zapisz(wyn['obr'][n + s], n + s, 90)
            continue
        w = M['szer'][n]; i = cz[n]; T = M.get('tor', {}).get(n)
        if T: i, u = tor(i, T); w = w * u
        if n in M.get('tarcza', {}): i = tarcza(i, M['tarcza'][n])
        k = min(1, w * M.get('gestosc', 2.4) / i.width); W_ = round(i.width * k); i = barwa(zmien(i, W_, i.height * k), *M.get('barwa', {}).get(n, (None, 0)), M.get('ciemniej', {}).get(n, 0))
        for e in M.get('przemaluj', {}).get(n, []): i = przemaluj(i, e)
        if n in M.get('obwodka', []): W_ = i.width; i = obwodka(i, M.get('obwodka_gr', max(2.4, .034 * W_))); w *= i.width / W_
        wyn['mech'][n] = (i, round(w, 1)); zapisz(i, n, 86)
    for n, e in M.get('wir', {}).items(): i = wir(cz[e['z']], e); wyn['mech'][n] = (i, e['szer']); zapisz(i, n, 86)
    for n, e in M.get('lacha', {}).items(): i = lacha(wyn['mech'][e['z']][0], ark('ziemia'), e); wyn['mech'][n] = (i, i.width / wyn['pq']); zapisz(i, n, 78)
    wyn['rogi'] = rogi(cz['rog_g'], cz['rog_d'], op.get('rogi', {}))
    if op.get('rogi', {}).get('z_arkusza'):  # rogi z arkusza mechaniki; siedem pierwszych krain ma same gałęzie z rogi_galezie.py (autor: w rogach nie ma być mebli ani budowli)
        for n, i in wyn['rogi'].items(): zapisz(i, n, 84)
    if op.get('ladowanie'): wyn['lad'] = ladowanie(id_, wyn['podloga'], wyn['ziemia'], {n: i for n, (i, w) in wyn['rz'].items()}, {n: i for n, (i, w) in wyn['mech'].items()}, wyn['obr'], {'kotwica': M.get('kotwica', {}), **op['ladowanie']}, los); zapisz(wyn['lad'], 'lad', 82)
    f = lambda d: ', '.join(f"{k}: [{', '.join(f'{v:g}' for v in q)}]" for k, q in d.items()); js = f"FIG: {{ {f(wyn['FIG'])} }}\nSPOD: {{ {f(wyn['SPOD'])} }}\nstany [x, y, promień, 1 = ma _p1 i _p2]: {{ {f(wyn['stany'])} }}\nrzeczy (szerokość w jednostkach gry): {{ {', '.join(f'{n}: {w:g}' for n, (i, w) in wyn['rz'].items())} }}\nmechanika [szerokość, wysokość w jednostkach gry]: {{ {', '.join(f'{n}: [{w:g}, {w * i.height / i.width:.1f}]' for n, (i, w) in wyn['mech'].items())} }}\nziemia i podłoga: {wyn['pq']} punktu obrazka na jednostkę"
    print('\n' + js + f'\n\nrazem {suma / 1024:.0f} KB w {len(spis)} plikach'); print(', '.join(f'{n} {s[0]}x{s[1]} {b // 1024}K' for n, (s, b) in spis.items()))
    if len(sys.argv) > 4: arkusz(sys.argv[4], G, wyn)
if __name__ == '__main__': main()
