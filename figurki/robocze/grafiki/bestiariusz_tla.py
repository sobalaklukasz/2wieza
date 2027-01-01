# Tła obrazów w bestiariuszu: python bestiariusz_tla.py [FOLDER_G] [PODGLAD.jpg]. Z rzeczy, które gra już ma (drzewa, skały, podłogi krain), składa g/be_<kraina>.webp, po jednym na krainę.
# Nic nie jest tu nowo malowane. W środku stoi pusty kafel, a potwora kładzie na nim bestia.js: środek podstawki w połowie szerokości, dół podstawki na wysokości DOL obrazu.
# Księga (be_ksiega: okładka i kartki pod spodem, prawa połowa; be_kartka: strona; be_ramka: ramka obrazu) złożona raz z deska, ui_pergamin i ui_karta, bez skryptu.
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
G = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../g'); W, H, L_ = 680, 444, Image.LANCZOS
DOL = .825  # tyle samo ma bestia.js
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
ob = lambda n: Image.open(os.path.join(G, n + '.webp')).convert('RGBA')
gl = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
HZ = 196  # horyzont
# nazwa: (niebo u góry, niebo nad ziemią, kolor ziemi, światło za potworem, podłoga kafla, jasność kafla, rzeczy). Rzecz: (plik, x, dół y, szerokość, odbicie, jasność)
KR = {
 'las': ('#0a0c2c', '#274a6e', '#14303a', '#7fd0c0', 'la_14', 2.0, [('m_d10', 330, 214, 210, 0, .62), ('m_d3', 196, 232, 200, 0, .85), ('m_d3', 500, 234, 210, 1, .85), ('m_d1', 52, 330, 260, 1, 1.25), ('m_d2', 640, 330, 250, 0, 1.25), ('m_gr', 84, 424, 128, 0, 1.15), ('m_k1', 622, 440, 170, 0, 1.2)]),
 'bagno': ('#07182a', '#1d6460', '#0c3236', '#8fe0b0', 'bagno/h0_0', 2.3, [('bagno/l_d2', 340, 222, 180, 0, .7), ('bagno/l_d6', 190, 236, 200, 1, .9), ('bagno/l_d5', 502, 240, 150, 0, .95), ('bagno/l_d1', 62, 336, 250, 0, 1.25), ('bagno/l_d6', 628, 330, 270, 1, 1.25), ('bagno/l_d8', 96, 430, 112, 0, 1.4), ('bagno/l_k1', 604, 432, 170, 0, 1.3)]),
 'jaskinia': ('#071034', '#1f5aa0', '#102a58', '#9fdcff', 'jaskinia/h0_0', 1.25, [('jaskinia/l_d5', 338, 232, 220, 0, .55), ('jaskinia/l_d1', 190, 238, 130, 0, .75), ('jaskinia/l_d4', 498, 240, 150, 0, .75), ('jaskinia/l_d7', 60, 330, 220, 0, .95), ('jaskinia/l_d2', 634, 330, 170, 0, .95), ('jaskinia/l_s1', 92, 430, 110, 0, 1.05), ('jaskinia/l_d3', 612, 436, 120, 0, 1)]),
 'cmentarz': ('#140e38', '#5a3f86', '#272343', '#ffd27a', 'cmentarz/h0_0', 1.7, [('cmentarz/l_b3', 204, 226, 190, 0, .6), ('cmentarz/l_b3', 478, 226, 190, 0, .6), ('cmentarz/l_d5', 170, 250, 66, 0, .85), ('cmentarz/l_s3', 514, 250, 92, 0, .9), ('cmentarz/l_d1', 50, 330, 260, 0, 1), ('cmentarz/l_d6', 640, 330, 270, 1, 1), ('cmentarz/l_k1', 96, 432, 160, 0, 1.2), ('cmentarz/l_s5', 606, 430, 120, 0, 1.2)]),
 'swiatynia': ('#0e0a34', '#5b2f8e', '#2a2050', '#ffc46a', 'swiatynia/h0_0', 1.7, [('swiatynia/l_d7', 338, 236, 190, 0, .6), ('swiatynia/l_d1', 186, 240, 100, 0, .8), ('swiatynia/l_d4', 498, 244, 90, 0, .8), ('swiatynia/l_d2', 58, 334, 210, 0, 1.05), ('swiatynia/l_d6', 630, 334, 190, 1, 1.05), ('swiatynia/l_s5', 92, 430, 110, 0, 1.2), ('swiatynia/l_k2', 604, 434, 140, 0, 1.1)]),
 'kopalnia': ('#120d1e', '#6e4a2c', '#2c2520', '#ffb44d', 'kopalnia/podloga', 2.5, [('kopalnia/tunel', 336, 240, 190, 0, .85), ('kopalnia/l_skala', 196, 246, 110, 0, 1), ('kopalnia/l_stemple', 500, 246, 150, 0, 1), ('kopalnia/l_wyciag', 62, 334, 220, 0, 1.35), ('kopalnia/l_korzen', 634, 330, 230, 1, 1.2), ('kopalnia/l_beczki', 88, 432, 130, 0, 1.45), ('kopalnia/l_krysztaly', 602, 432, 140, 0, 1.8)]),
 'piaski': ('#241337', '#b5622c', '#50351c', '#ffc46a', 'piaski/podloga', 2.0, [('piaski/l_kolumny', 340, 240, 180, 0, .75), ('piaski/l_iglica', 196, 246, 96, 0, .95), ('piaski/l_obelisk', 500, 248, 110, 0, .95), ('piaski/l_drzewo', 50, 332, 260, 0, 1.2), ('piaski/l_kot', 622, 336, 210, 0, 1.25), ('piaski/l_dzbany', 82, 434, 130, 0, 1.45), ('piaski/l_zebra', 604, 430, 160, 0, 1.4)]),
 'wulkan': ('#1a0a1c', '#a83418', '#3c1716', '#ff8a3c', 'wulkan/podloga', 2.1, [('wulkan/l_luk', 338, 236, 220, 0, .7), ('wulkan/l_komin', 192, 246, 106, 0, .95), ('wulkan/l_kolumny', 502, 246, 120, 0, .95), ('wulkan/l_drzewo', 52, 334, 220, 0, 1.3), ('wulkan/l_komin', 632, 336, 160, 1, 1.4), ('wulkan/l_zuzel', 92, 430, 160, 0, 1.7), ('wulkan/l_skorupa', 606, 436, 150, 0, 1.5)]),
 'slodycze': ('#200d30', '#a04272', '#3c2030', '#ffc0a0', 'slodycze/podloga', 2.4, [('slodycze/l_sciana', 338, 244, 150, 0, .75), ('slodycze/l_laska', 196, 246, 100, 0, 1.05), ('slodycze/l_wafle', 502, 248, 120, 0, 1), ('slodycze/l_laska', 54, 336, 180, 1, 1.5), ('slodycze/l_wata', 630, 336, 250, 0, 1.45), ('slodycze/l_landrynki', 92, 430, 170, 0, 1.8), ('slodycze/l_cukierki', 600, 430, 150, 0, 1.9)]),
 'glebina': ('#041a30', '#17788c', '#0c3a48', '#7fe6e6', 'glebina/podloga', 2.2, [('glebina/l_wrak', 342, 240, 190, 0, .75), ('glebina/l_listownica', 196, 246, 100, 0, .95), ('glebina/l_maszt', 500, 248, 130, 0, .95), ('glebina/l_koral', 52, 336, 240, 0, 1.45), ('glebina/l_listownica', 634, 336, 190, 1, 1.35), ('glebina/l_kufer', 92, 430, 150, 0, 1.45), ('glebina/l_koralik', 602, 434, 150, 0, 1.6)]),
 'biblioteka': ('#120c30', '#54368c', '#281f48', '#d6a8ff', 'biblioteka/podloga', 2.2, [('biblioteka/l_regal', 338, 246, 130, 0, .85), ('biblioteka/l_wieza', 200, 246, 86, 0, 1), ('biblioteka/l_regal', 500, 250, 120, 1, .95), ('biblioteka/l_regal', 52, 336, 190, 0, 1.4), ('biblioteka/l_drabina', 632, 336, 180, 0, 1.3), ('biblioteka/l_stos', 92, 430, 170, 0, 1.6), ('biblioteka/l_globus', 606, 436, 120, 0, 1.5)]),
 'cyrk': ('#170c2c', '#8a2f4c', '#3a1c30', '#ffc46a', 'cyrk/podloga', 2.3, [('cyrk/l_maszt', 338, 246, 210, 0, .9), ('cyrk/l_budka', 194, 248, 84, 0, 1), ('cyrk/l_obrecz_st', 502, 250, 110, 0, 1.05), ('cyrk/l_klatka', 56, 336, 210, 0, 1.35), ('cyrk/l_konik', 626, 336, 190, 1, 1.4), ('cyrk/l_beben', 88, 434, 130, 0, 1.5), ('cyrk/l_maczugi', 604, 430, 150, 0, 1.6)]),
}
yy, xx = np.mgrid[0:H, 0:W].astype(float)
def szum(los, kom, w=W, h=H): return np.asarray(Image.fromarray((los.random((h // kom + 2, w // kom + 2)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC), float) / 255 - .5
def podloga(n):  # kwadrat bez przezroczystości: z kafla wycinamy środek
    i = ob(n); i = i.crop((110, 40, 332, 262)) if i.size == (442, 302) else i.resize((420, 420), L_); q = Image.new('RGBA', (i.width * 2, i.height * 2))
    for a in (0, 1):
        for b in (0, 1): q.paste((i.transpose(Image.FLIP_LEFT_RIGHT) if a else i).transpose(Image.FLIP_TOP_BOTTOM) if b else i.transpose(Image.FLIP_LEFT_RIGHT) if a else i, (a * i.width, b * i.height))
    return q.convert('RGB')
def scena(id_, los):
    g1, g2, zi, sw, pod, jk, rz = KR[id_]; g1, g2, zi, sw = map(hx, (g1, g2, zi, sw)); P = podloga(pod)
    t = gl(-20, HZ + 20, yy)[..., None]; a = g1 * (1 - t) + g2 * t; a *= (1 + .5 * (szum(los, 90) + .5 * szum(los, 34)) * gl(0, 90, yy))[..., None]
    if id_ == 'swiatynia':
        n = np.asarray(ob('ar_niebo').convert('RGB').resize((W, W), L_), float)[:H]; a = a * .8 + n * 1.3
        for _ in range(60): x, y, r = los.integers(0, W), los.integers(0, HZ), los.random() * .8 + .7; a += np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / r ** 2)[..., None] * np.array([255, 236, 190]) * los.random()
    zt = np.asarray(P.resize((W, 260), L_), float).mean(2); zt = np.resize(zt, (H, W)); zt = zt / zt.mean(); g = zi * (1.5 - .7 * gl(HZ, H, yy))[..., None] * (1 + (zt - 1) * 1.1)[..., None]; m = gl(HZ - 6, HZ + 26, yy + 10 * szum(los, 40))[..., None]; a = a * (1 - m) + g * m
    if id_ == 'cmentarz':  # księżyc: pergamin z gry w kole
        R, mx, my = 128, W / 2, 142; q = np.asarray(ob('sk_pergamin').convert('RGB').crop((120, 30, 740, 190)).resize((2 * R + 4, 2 * R + 4), L_), float); q = (q / q.mean((0, 1)) - 1) * 2.2 + 1; d = np.hypot(xx - mx, yy - my); a += (np.exp(-np.clip(d - R, 0, 999) / 46) * .45)[..., None] * sw * (1 - m); tl = np.zeros((H, W, 3)) + 1; x0, y0 = int(mx - R - 2), int(my - R - 2); tl[y0:y0 + 2 * R + 4, x0:x0 + 2 * R + 4] = q; k = gl(R + 1, R - 1, d)[..., None]; a = a * (1 - k * (1 - m)) + np.array([246, 208, 124]) * tl * (1 - .28 * (d / R) ** 2)[..., None] * k * (1 - m)
    a += (np.exp(-(((xx - W / 2) / 230) ** 2 + ((yy - 200) / 130) ** 2)) * .34)[..., None] * sw; o = Image.fromarray(a.clip(0, 255).astype('uint8')).convert('RGBA')
    def plama(x, y, rx, ry, moc):
        m = np.exp(-(((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2)) * moc * 255; c = Image.new('RGBA', (W, H), (4, 3, 14, 255)); c.putalpha(Image.fromarray(m.astype('uint8'))); o.alpha_composite(c)
    def rzecz(n, x, y, w, odb, jas):
        i = ob(n); i = i.transpose(Image.FLIP_LEFT_RIGHT) if odb else i; i = i.resize((w, round(w * i.height / i.width)), L_); b = np.asarray(i, float).copy(); dal = gl(300, 205, y) * .5; c = b[..., :3]; l = c.mean(2, keepdims=True); c = (l + (c - l) * 1.35) * jas; b[..., :3] = c * (1 - dal) + (g2 * .75) * dal; i = Image.fromarray(b.clip(0, 255).astype('uint8'), 'RGBA'); plama(x, y - w * .05, w * .46, w * .1, .8); c = Image.new('RGBA', (W, H)); c.paste(i, (round(x - w / 2), y - i.height)); o.alpha_composite(c)
    for q in [q for q in rz if q[2] < 300]: rzecz(*q)
    # mgła nad ziemią oddziela dal od kafla
    m = (np.exp(-((yy - 244) / 26) ** 2) * (.5 + szum(los, 60)) * .5).clip(0, 1) * 255; c = Image.new('RGBA', (W, H), tuple(int(v) for v in (g2 * .9 + sw * .1)) + (255,)); c.putalpha(Image.fromarray(m.astype('uint8'))); o.alpha_composite(c)
    # kafel; dół podstawki potwora wypada na DOL * H = 366
    s, tw, th, gr, cy = 3, 424, 162, 44, 312; pk = [(W / 2 + tw * .5 * dx, cy + th * .5 * dy) for dx, dy in ((-1, 0), (-.5, -1), (.5, -1), (1, 0), (.5, 1), (-.5, 1))]
    def wiel(p): i = Image.new('L', (W * s, H * s)); ImageDraw.Draw(i).polygon([(x * s, y * s) for x, y in p], fill=255); return np.asarray(i.resize((W, H), L_), float) / 255
    fx, fy = 3.2 * szum(los, 26) + 1.6 * szum(los, 11), 5 * szum(los, 26) + 2.4 * szum(los, 11)
    def pofal(m): X, Y = np.clip(xx + fx, 0, W - 1.01), np.clip(yy + fy, 0, H - 1.01); x0, y0 = X.astype(int), Y.astype(int); u, w = X - x0, Y - y0; return (m[y0, x0] * (1 - u) + m[y0, x0 + 1] * u) * (1 - w) + (m[y0 + 1, x0] * (1 - u) + m[y0 + 1, x0 + 1] * u) * w
    gora = pofal(wiel(pk)); bok = pofal(wiel([pk[0], pk[3], (pk[3][0], pk[3][1] + gr), (pk[4][0], pk[4][1] + gr), (pk[5][0], pk[5][1] + gr), (pk[0][0], pk[0][1] + gr)])); plama(W / 2, cy + gr + 18, tw * .58, th * .62, .85)
    T = np.asarray(P.resize((620, 300), L_), float); T = np.roll(np.tile(T, (2, 2, 1)), (70, 130), (0, 1))[:H, :W]; T = (T - T.mean((0, 1))) * 1.5 + T.mean((0, 1)); b = np.asarray(o.convert('RGB'), float)
    sc = T * .5 * jk * (1.0 - .5 * gl(cy, cy + th / 2 + gr, yy))[..., None] * np.where(xx < W * .5 - tw * .25, .72, np.where(xx > W * .5 + tw * .25, .58, 1))[..., None]; b = b * (1 - bok[..., None]) + sc * bok[..., None]
    br = np.asarray(Image.fromarray((gora * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)), float) / 255; rant = gl(.97, .55, br) * gora; lic = T * .56 * jk * (1.12 - .3 * gl(cy - th / 2, cy + th / 2, yy))[..., None] + sw * (.17 * np.exp(-(((xx - W / 2) / 130) ** 2 + ((yy - cy) / 62) ** 2)))[..., None]; lic += rant[..., None] * (sw * .16 + 10); b = b * (1 - gora[..., None]) + lic * gora[..., None]; o = Image.fromarray(b.clip(0, 255).astype('uint8')).convert('RGBA')
    for q in [q for q in rz if q[2] >= 300]: rzecz(*q)
    b = np.asarray(o.convert('RGB'), float); v = gl(.72, 1.3, np.hypot((xx - W / 2) / (W * .5), (yy - H * .52) / (H * .56)))[..., None]; b = b * (1 - .62 * v) + g1 * .5 * .62 * v; return Image.fromarray(b.clip(0, 255).astype('uint8'))
if __name__ == '__main__':
    l = []
    for nr, id_ in enumerate(KR): i = scena(id_, np.random.default_rng(40 + nr)); i.save(os.path.join(G, f'be_{id_}.webp'), quality=74, method=6); l.append(i)
    print('razem', sum(os.path.getsize(os.path.join(G, f'be_{k}.webp')) for k in KR), 'B')
    if len(sys.argv) > 2:
        S = Image.new('RGB', (W * 3, H * 4)); [S.paste(i, (j % 3 * W, j // 3 * H)) for j, i in enumerate(l)]; S.save(sys.argv[2], quality=88)
