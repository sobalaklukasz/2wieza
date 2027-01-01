"""Ulepszona rynna na stole z kośćmi: sk_rynna2 (mosiądz, siła II) i sk_rynna3 (złoto z bursztynami, siła III).
Kształt jest ten sam co w sk_rynna, kolory biorą się z opraw runy tej samej siły (gn_m2, gn_m3). Uruchom w folderze, w którym jest figurki/."""
from PIL import Image, ImageDraw, ImageFilter
import math
G = 'figurki/g/'
def rampa(nazwa):  # kolory obręczy oprawy, od ciemnych do jasnych
    i = Image.open(G + nazwa + '.webp').convert('RGBA'); w = i.width; l = []
    for y in range(w):
        for x in range(w):
            r, g, b, a = i.getpixel((x, y)); d = math.hypot(x - w / 2, y - w / 2) / w
            if a > 250 and .425 < d < .475 and r > b + 12: l.append((r, g, b))
    l.sort(key=lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]); n = len(l)
    return [tuple(sum(c[q] for c in l[int(n * k / 64):max(int(n * k / 64) + 1, int(n * (k + 1) / 64))]) // max(1, int(n * (k + 1) / 64) - int(n * k / 64)) for q in range(3)) for k in range(64)]
def rynna(nr):
    i = Image.open(G + 'sk_rynna.webp').convert('RGBA'); w, h = i.size; p = i.load(); ra = rampa('gn_m' + str(nr))
    met = [y for y in range(h) if sum(sum(p[x, y][:3]) for x in range(0, w, 3)) / len(range(0, w, 3)) > 75]; ja = sorted((.3 * p[x, y][0] + .59 * p[x, y][1] + .11 * p[x, y][2]) for y in met for x in range(w)); a, b = ja[int(len(ja) * .02)], ja[int(len(ja) * .985)]
    for y in range(h):
        for x in range(w):
            r, g, b_, al = p[x, y]; j = .3 * r + .59 * g + .11 * b_
            if y not in met and j < 14: continue
            k = max(0, min(1, (j - a) / (b - a))) ** (.62 if nr == 2 else .5); c = ra[int(k * 63)]; m = 1.06 if nr == 2 else 1.2; p[x, y] = (min(255, int(c[0] * m)), min(255, int(c[1] * (m + .03 * (nr == 3)))), min(255, int(c[2] * m)), al)
    if nr == 3:  # bursztyny w miejscu nitów
        S = 6; o = Image.new('RGBA', (w * S, h * S)); d = ImageDraw.Draw(o); gora = [y for y in met if y < h / 2]; dol = [y for y in met if y > h / 2]
        for cy in [(gora[0] + gora[-1]) / 2, (dol[0] + dol[-1]) / 2]:
            for cx in [29.5 + 61 * q for q in range(4)]:
                for r, kol in [(7.6, (44, 24, 10, 255)), (6.8, (222, 164, 70, 255)), (5.2, (70, 26, 6, 255)), (4.5, (214, 84, 12, 255)), (3.3, (255, 142, 26, 255))]: d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=kol)
                d.ellipse([(cx - 2.6) * S, (cy - 2.9) * S, (cx - .2) * S, (cy - .7) * S], fill=(255, 236, 170, 255))
        i.alpha_composite(o.resize((w, h), Image.LANCZOS))
    i.save(G + f'sk_rynna{nr}.webp', quality=92, method=6)
for nr in (2, 3): rynna(nr)
