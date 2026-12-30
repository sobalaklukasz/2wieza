# lodowy_las.py ORYGINALY FOLDER_G: otoczenie Lodowej jaskini z makiety S1 „skały i drzewa luzem” (2026-12-30): sześć zamarzniętych drzew, skalna ziemia dookoła aren i gładki lód, którym arena dochodzi do nierównej krawędzi.
# ORYGINALY: zd_0-zd_5, jz_skala, jz_lod (webp). Wychodzą: ar_lod_0-ar_lod_5, ar_skala, ar_tafla. Barwa jest już w pliku, więc telefon niczego nie przelicza. Brzeg, cienie i ustawienie: lod.js.
import sys, numpy as np
from PIL import Image
O, G = sys.argv[1], sys.argv[2]
hexk = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def barwa(a, kol, moc, ciem):  # to samo co odcien() i filtr() w grze: sam kolor, światło i cień zostają, potem przyciemnienie
    W = np.array([.3, .59, .11]); k = hexk(kol); c = k + ((a @ W) - k @ W)[..., None]; l = (c @ W)[..., None]; mn, mx = c.min(-1, keepdims=True), c.max(-1, keepdims=True)
    c = np.where(mn < 0, l + (c - l) * l / np.maximum(l - mn, 1e-6), c); c = np.where(mx > 255, l + (c - l) * (255 - l) / np.maximum(mx - l, 1e-6), c)
    c = a * (1 - moc) + c * moc; return c * (1 - ciem) + hexk('#04060f') * ciem
def zapisz(a, n, alfa=None, q=84):
    a = np.clip(a, 0, 255).round().astype(np.uint8); i = Image.fromarray(a); 
    if alfa is not None: i.putalpha(alfa)
    i.save(f'{G}/{n}.webp', quality=q, method=6); print(n, i.size)
for i in range(6):
    t = Image.open(f'{O}/zd_{i}.webp').convert('RGBA'); s = min(1, 440 / t.width); t = t.resize((round(t.width * s), round(t.height * s)), Image.LANCZOS); zapisz(barwa(np.asarray(t.convert('RGB'), float), '#5f7f9a', .35, .18), f'ar_lod_{i}', t.getchannel('A'))
s = Image.open(O + '/jz_skala.webp').convert('RGB').resize((930, 780), Image.LANCZOS); zapisz(barwa(np.asarray(s, float), '#3d5970', 1, .2), 'ar_skala', q=90)  # 1,5 punktu na jednostkę planszy
s = Image.open(O + '/jz_lod.webp').convert('RGB').resize((450, 450), Image.LANCZOS); zapisz(barwa(np.asarray(s, float), '#456a7c', .8, .26) * hexk('#bfd8f6') / 255, 'ar_tafla', q=96)
