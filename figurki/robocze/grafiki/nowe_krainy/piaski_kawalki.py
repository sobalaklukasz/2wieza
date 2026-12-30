# Gorące piaski: kawałki wycięte z gotowych figurek, nic nie jest malowane od nowa. python piaski_kawalki.py [folder z piaski_potwory.webp] [folder g/piaski]
# skorpion_bez (i _p1, _p2): skorpion bez ogona, bo po ciosie ogon leży wbity w ziemię; zadlo i czlon: ogon w kawałkach, ostrzem w prawo; slup, plotno_c i plotno_w: słup bez materiału oraz sam materiał, wiszący i łopoczący, bo słup przy zmianie wiatru stoi, a materiał przelatuje na drugą stronę; lapa: łapa Sfinksa z dużego arkusza (na planszy jest trzy razy większa niż na figurce).
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
TU = os.path.dirname(os.path.abspath(__file__)); ARK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(TU, '../../obrazy/nowe_krainy'); G = sys.argv[2] if len(sys.argv) > 2 else os.path.join(TU, '../../../g/piaski')

def maska(roz, pkt, miekko=.7, Z=4):
    m = Image.new('L', (roz[0] * Z, roz[1] * Z), 0); ImageDraw.Draw(m).polygon([(x * Z, y * Z) for x, y in pkt], fill=255); return m.resize(roz, Image.LANCZOS).filter(ImageFilter.GaussianBlur(miekko))
def wytnij(i, pkt, kat=0, brzeg=3):
    o = i.copy(); o.putalpha(ImageChops.multiply(i.getchannel('A'), maska(i.size, pkt))); o = o.crop(o.getbbox())
    if kat: o = o.rotate(kat, Image.BICUBIC, expand=True); o = o.crop(o.getbbox())
    c = Image.new('RGBA', (o.width + 2 * brzeg, o.height + 2 * brzeg)); c.paste(o, (brzeg, brzeg)); return c
def zapisz(i, n): i.save(os.path.join(G, n + '.webp'), quality=86, method=6); print(n, i.size, os.path.getsize(os.path.join(G, n + '.webp')))

OGON = [(72, 75), (55, 60), (55, -2), (212, -2), (212, 101), (178, 101), (174, 95), (168, 85), (160, 76.5), (149, 70), (142, 62), (112, 66), (90, 77)]
for p in ('', '_p1', '_p2'):
    i = Image.open(os.path.join(G, f'skorpion{p}.webp')).convert('RGBA'); i.putalpha(ImageChops.multiply(i.getchannel('A'), ImageChops.invert(maska(i.size, OGON, .5)))); zapisz(i, 'skorpion_bez' + p)
s = Image.open(os.path.join(G, 'skorpion.webp')).convert('RGBA')
zapisz(wytnij(s, [(70, 76), (70, 68), (82, 55), (82, 32), (92, 18), (106, 13.5), (118, 19), (125, 28), (125.5, 38), (118, 50), (104, 59), (92, 66), (78, 75)], 114), 'zadlo')
zapisz(wytnij(s, [(151, 42), (160, 39), (170, 32), (177, 27.5), (184, 31), (190, 42), (191, 54), (188, 61), (170, 60), (152, 58)], 90), 'czlon')
a = Image.open(os.path.join(ARK, 'piaski_potwory.webp')).convert('RGB'); r, g, b = a.split(); a.putalpha(ImageChops.invert(ImageChops.subtract(ImageChops.darker(r, b), g, .35)))
lap = wytnij(a, [(661, 852), (665, 828), (677, 807), (696, 792), (721, 782), (750, 778), (785, 778), (815, 782), (840, 791), (859, 804), (873, 822), (881, 842), (883, 860), (879, 880), (867, 897), (850, 904), (838, 912), (815, 915), (790, 911), (768, 916), (745, 914), (718, 911), (700, 912), (690, 904), (673, 902), (663, 885)])
W, H, R = 233, 330, 176  # łapa z ramieniem: skóra z boku Sfinksa, z boków ciemniejsza jak walec, a u góry znika w ciemności; R: szerokość ramienia
sk = a.convert('RGB').crop((1262, 672, 1340, 742)).resize((R, 135), Image.LANCZOS).point(lambda v: min(255, int(v * 1.25))); ram = Image.new('RGB', (R, H))
for n in range(4): ram.paste(sk if n % 2 else sk.transpose(Image.FLIP_TOP_BOTTOM), (0, H - 60 - 135 * (n + 1)))
walec = Image.new('L', (R, 1)); walec.putdata([int(255 * (.42 + .6 * max(0, 1 - ((x - R * .42) / (R * .58)) ** 2) ** .6)) if x < R else 0 for x in range(R)]); ram = ImageChops.multiply(ram, Image.merge('RGB', [walec.resize((R, H))] * 3))
al = Image.new('L', (R, H), 0); al.putdata([int(255 * max(0, min(1, (y - 34) / 120)) * max(0, min(1, min(x - (H - y) * .05 + 12, R - x + 12 - (H - y) * .05) / 5)) * (1 if y < H - 62 else 0)) for y in range(H) for x in range(R)]); ram.putalpha(al)
o = Image.new('RGBA', (W, H)); o.paste(ram, ((W - R) // 2, 0), ram); o.alpha_composite(lap, (0, H - lap.height)); zapisz(o, 'lapa')
c = Image.open(os.path.join(G, 'slup_c.webp')).convert('RGBA'); w = Image.open(os.path.join(G, 'slup_w.webp')).convert('RGBA'); WISI = [(101, 52), (109, 48.5), (118, 45), (126, 60), (155, 165), (155, 290), (128, 290), (117, 243), (91, 210), (91, 180), (99.5, 120), (101.5, 80)]
p = c.copy(); p.putalpha(ImageChops.multiply(c.getchannel('A'), ImageChops.invert(maska(c.size, WISI, .5)))); zapisz(p.crop((0, 0, 122, 288)), 'slup'); m = maska(c.size, WISI); c.putalpha(ImageChops.multiply(c.getchannel('A'), m)); zapisz(c.crop((88, 40, 154, 288)), 'plotno_c')  # punkt zaczepienia: 22, 9
m = maska(w.size, [(103, 46), (113, 37), (200, 28), (415, 28), (415, 240), (330, 200), (200, 128), (165, 122), (138, 106), (117, 72), (110, 57)]); w.putalpha(ImageChops.multiply(w.getchannel('A'), m)); zapisz(w.crop((98, 32, 413, 172)), 'plotno_w')  # punkt zaczepienia: 12, 18
