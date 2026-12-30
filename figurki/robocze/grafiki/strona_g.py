# Obrazki strony: ikony, zdjęcie do linków, szop z leżącym telefonem i pieczęć. Wszystko wycięte z obrazów, które gra już ma: python strona_g.py [folder g]
import sys, numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
G = sys.argv[1] if len(sys.argv) > 1 else '../../g'; W = sys.argv[2] if len(sys.argv) > 2 else G; NOC = (13, 10, 30)
wez = lambda n, t='RGBA': Image.open(f'{G}/{n}.webp').convert(t)
def gladz(m, r): return np.array(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
def grubiej(m, n): return np.array(Image.fromarray((m > 0).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(n) if n > 0 else ImageFilter.MinFilter(-n))) > 0
def plama(m, *ziarna): # część maski połączona z ziarnami (x, y)
    i = Image.fromarray((m > 0).astype(np.uint8) * 255).copy()
    for z in ziarna:
        if i.getpixel(z) == 255: ImageDraw.floodfill(i, z, 128)
    return np.array(i) == 128
def zalep(m): # bez dziur: wszystko, do czego nie da się dojść z zewnątrz
    z = np.pad(~(m > 0), 1, constant_values=True); return ~plama(z, (0, 0))[1:-1, 1:-1]
def wytnij(a, m, brzeg=1.0): # maska na miękki kanał alfa
    a = a.copy(); a[..., 3] = np.minimum(a[..., 3], gladz(m, brzeg) * 255); i = Image.fromarray(a); return i.crop(i.getbbox())
def radialny(w, h, sr, r, a, b): # łagodna poświata: a w środku, b na brzegu
    y, x = np.mgrid[:h, :w]; t = np.clip(np.hypot(x - sr[0], y - sr[1]) / r, 0, 1)[..., None]; t = t * t * (3 - 2 * t); return (np.array(a) * (1 - t) + np.array(b) * t)

def pieczec():
    a = np.array(wez('eg_swiadectwo'))[990:1363, 610:885]; r, g, b = [a[..., i].astype(int) for i in range(3)]; yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; czer = (r - g > 50) & (abs(g - b) < 26) & (np.hypot(xx - 137, yy - 130) < 126) # sam lak, bez wstążek: przy 30 punktach czytelniejszy
    m = zalep(plama(grubiej(grubiej(czer, 7), -3), (137, 32), (137, 38), (137, 44))); m = grubiej(grubiej(m, -21), 21); m[a[..., 3] < 90] = 0
    i = wytnij(a, m, .8); i.thumbnail((132, 132), Image.LANCZOS); i.save(f'{W}/pieczec.webp', quality=90, method=6); return i

def mag(sr, bok, wyj, jas=1.22): # kwadrat z głową maga z obrazu menu; sr: środek na obrazie, bok: ile obrazu widać
    m = wez('menu5', 'RGB'); n = 1024; k = n / bok; i = m.transform((n, n), Image.AFFINE, (1 / k, 0, sr[0] - bok / 2, 0, 1 / k, sr[1] - bok / 2), Image.BICUBIC); a = np.array(i).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; tlo = grubiej(grubiej((b > r + 12) & (r < 34) & (g < 34), -5), 5); pod = Image.new('L', (n, n)); ImageDraw.Draw(pod).polygon([((x - sr[0]) * k + n / 2, (y + 440 - sr[1]) * k + n / 2) for x, y in [(258, 200), (262, 268), (300, 335), (500, 335), (510, 300), (535, 255), (350, 196)]], fill=1); tlo &= np.array(pod) == 0; # cień pod rondem zostaje ciemny
    duze = gladz(plama(tlo, *[(x, y) for x in (20, 150, 260, 880, 970, 1000) for y in range(20, 700, 40)]), 5)[..., None] # granatowa noc za magiem
    a = np.clip(a * jas, 0, 255); sw = radialny(n, n, (n * .5, n * .46), n * .62, (112, 84, 196), (26, 18, 62)); a = a * (1 - duze) + np.maximum(a, sw) * duze # fioletowa poświata, żeby kapelusz nie ginął w ciemności
    y, x = np.mgrid[:n, :n]; d = np.hypot((x / n - .5), (y / n - .47)) / (.32 * 440 / bok * 1.02 if bok > 400 else .52); t = np.clip((d - .98) / .3, 0, 1)[..., None] * (.96 if bok > 400 else .75); a = a * (1 - t) + np.array([26, 18, 62]) * t; ob = Image.new('L', (n, n)); [ImageDraw.Draw(ob).polygon([((x - sr[0]) * k + n / 2, (y + 440 - sr[1]) * k + n / 2) for x, y in w], fill=255) for w in ([(100, 270), (262, 300), (292, 400), (292, 520), (100, 520)], [(545, 345), (700, 200), (700, 520), (540, 520)])]
    t = gladz(np.array(ob), 14)[..., None] * .92; a = a * (1 - t) + np.array([26, 18, 62]) * t; i = Image.fromarray(a.astype(np.uint8)) # sąsiedzi maga gasną
    for nazwa, w in wyj: i.resize((w, w), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2)).save(f'{W}/{nazwa}.png', optimize=True)

def logo(w):
    l = wez('logo'); c = Image.new('RGBA', (1100, 428)); [c.alpha_composite(l.crop((0, 428 * n, 1100, 428 * n + 428))) for n in range(3)]; return c.resize((w, round(w * 428 / 1100)), Image.LANCZOS)
def cien(c, i, x, y, r=14, dy=8, moc=.85):
    s = Image.new('L', c.size); s.paste(i.getchannel('A'), (x, y + dy)); s = s.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * moc)); c.paste(NOC, (0, 0), s); c.paste(i, (x, y), i)

def zdjecie(): # 1200 × 630, obraz pod linkiem: ekipa z menu po prawej, logo po lewej
    W_, H_ = 1200, 630; m = wez('menu5', 'RGB'); s = 735 / 846; sc = m.resize((735, round(1832 * s)), Image.LANCZOS); y0 = round((440 + 52) * s); sc = sc.crop((0, y0, 735, y0 + H_)); c = Image.fromarray(radialny(W_, H_, (330, 300), 760, (30, 26, 84), (8, 7, 26)).astype(np.uint8)); k = np.zeros((H_, 735), np.float32); k[:] = np.clip(np.arange(735) / 150, 0, 1); k = k * k * (3 - 2 * k); c.paste(sc, (W_ - 735, 0), Image.fromarray((k * 255).astype(np.uint8)))
    l = logo(560); cien(c, l, 14, 196); c.save(f'{W}/og_wizzzrd.jpg', quality=88, optimize=True, progressive=True)

def telefon(): # szop z tabliczki pauzy śpi na telefonie, który leży na boku; tabliczka jest tylko wyższa, a na ekranie leży menu gry
    p = wez('ui_pauza'); X, Y, WYZ = 629, 300, 142; c = Image.new('RGBA', (700, 361 + WYZ)); bok = p.crop((0, 250, X, 290)).resize((X, WYZ + 40), Image.BICUBIC)
    dol = p.crop((0, Y, X, 361)); [q.paste(ImageOps.mirror(q.crop((0, 0, 60, q.height))), (X - 60, 0)) for q in (bok, dol)] # prawy brzeg to odbity lewy, bo przy prawym leży ogon
    c.paste(p, (0, 0)); c.paste(bok.crop((0, 0, X, WYZ)), (0, Y)); c.paste(dol, (0, Y + WYZ))
    ek = np.array(c).astype(int); r, g, b = ek[..., 0], ek[..., 1], ek[..., 2]; m = zalep(plama((b > r + 25) & (b > g + 12) & (b < 110) & (ek[..., 3] > 200), (300, 330))); x0, y0, x1, y1 = Image.fromarray(m).getbbox(); w, h = x1 - x0, y1 - y0
    e = wez('menu5', 'RGB').resize((round(846 * h / 700), round(1832 * h / 700)), Image.LANCZOS); k = (e.width - h) // 2; gora = round(110 * h / 700); e = e.crop((k, gora, k + h, gora + w)).convert('RGBA'); l = logo(round(h * .86)); cien(e, l, round(h * .07), round(w * .04), 6, 3); e = ImageEnhance.Brightness(e.convert('RGB')).enhance(1.12).rotate(90, expand=True)
    t = Image.new('RGBA', c.size); t.paste(e, (x0, y0)); ma = gladz(grubiej(m, -3), .8); y, x = np.mgrid[:c.height, :c.width]; brz = np.minimum.reduce([x - x0, x1 - x, y - y0, y1 - y]).clip(0, 14) / 14; q = np.array(t).astype(np.float32); q[..., :3] *= (.35 + .65 * brz)[..., None]; q[..., 3] = ma * 255; c.alpha_composite(Image.fromarray(q.clip(0, 255).astype(np.uint8))) # cień ramki na ekranie
    s = wez('eg_przerzut'); K = 1.7 # dwie złote strzałki z guzika przerzutu, bez kości, każda po swojej stronie telefonu
    def strz(ziarno):
        a = np.array(s); r, g, b = [a[..., i].astype(int) for i in range(3)]; j = wytnij(a, grubiej(plama((r - b > 85) & (a[..., 3] > 120), *ziarno), 5), .7).rotate(-90, expand=True); return j.resize((round(j.width * K), round(j.height * K)), Image.LANCZOS)
    P = strz([(x, y) for x in range(100, 126, 4) for y in range(20, 50, 4)]); L = P.rotate(180)
    o = Image.new('RGBA', (980, c.height)); y = 350 - P.height // 2; o.alpha_composite(c, (140, 0)); o.alpha_composite(L, (22, y)); o.alpha_composite(P, (980 - 22 - P.width, y)); o.resize((760, round(o.height * 760 / 980)), Image.LANCZOS).save(f'{W}/obroc.webp', quality=88, method=6)
if __name__ == '__main__':
    pieczec(); mag((400, 440 + 222), 345, [('ikona_180', 180), ('ikona_192', 192), ('ikona_512', 512)]); mag((400, 440 + 226), 415, [('ikona_m512', 512)]); zdjecie()
    telefon()
