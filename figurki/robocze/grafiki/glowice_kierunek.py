"""Obraca glowice rozdzek w zebach i w prawej dloni: patrza na zewnatrz (czaszka dziobem, pak i kapelusz grzyba czubkiem), a nie do maga.
python glowice_kierunek.py <folder g/> <folder wyniku>. Uruchomione 2026-12-30; druga czesc 2026-12-30 (v256); wynik jest juz w g/mn_u_*.webp i g/mn_p_smierc*.webp."""
import sys
from PIL import Image
G, W = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
def glowa(z, l, r, lewo=0):
    e = Image.open(G + z + '.webp').convert('RGBA')
    if l: e = e.transpose(Image.FLIP_LEFT_RIGHT)
    b = Image.new('RGBA', (e.width * 2, e.height * 2)); b.paste(e, (e.width // 2, e.height // 2)); e = b.convert('RGBa').rotate(r, expand=True, resample=Image.BICUBIC).convert('RGBA')
    return e.crop(e.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox())
def skala(e, k): return e.convert('RGBa').resize((round(e.width * k), round(e.height * k)), Image.LANCZOS).convert('RGBA')
P = Image.open(G + 'mn_u_pusta.webp').convert('RGBA') # w zebach: zrodlo, lustro, obrot, dlugosc, lewa krawedz, srodek w pionie
for n, (z, l, r, d, x, y) in {'smierc': ('zw_smierc1', 1, 28, 70, 116, 37), 'smierc2': ('zy_smierc', 1, 28, 70, 116, 38), 'smierc3': ('zw_smierc3', 1, 14, 80, 114, 36), 'natura': ('zw_natura1', 0, -90, 66, 112, 37), 'trucizna': ('zw_trucizna1', 0, -90, 60, 112, 37),
  'trucizna2': ('zy_trucizna', 0, -90, 60, 112, 37), 'trucizna3': ('zw_trucizna3', 0, -90, 66, 112, 37), 'wiatr2': ('zy_wiatr', 0, -90, 66, 113, 37), 'wiatr3': ('zw_wiatr3', 0, -90, 68, 113, 37),
  # v256 (autor: zywiol ma lezec tak jak rozdzka): plomien, kropla, fala i skala obrocone razem z patykiem, piorun celuje wzdluz niego
  'ogien': ('zw_ogien1', 0, -90, 78, 108, 37), 'ogien2': ('zy_ogien', 0, -90, 64, 110, 37), 'ogien3': ('zw_ogien3', 0, -90, 68, 110, 37), 'woda': ('zw_woda1', 0, -90, 72, 108, 37), 'woda2': ('zy_woda', 0, -90, 68, 110, 37), 'woda3': ('zw_woda3', 0, -90, 62, 111, 37),
  'piorun': ('zw_piorun1', 0, -52, 76, 110, 37), 'piorun2': ('zy_piorun', 0, -62, 76, 112, 37), 'piorun3': ('zw_piorun3', 0, -55, 76, 110, 37), 'kamien2': ('zy_kamien', 0, -90, 68, 110, 37), 'kamien3': ('zw_kamien3', 0, -90, 66, 110, 37)}.items():
    e = glowa(z, l, r); e = skala(e, min(d / e.width, (P.height - 2) / e.height)); o = Image.new('RGBA', P.size)
    o.alpha_composite(e, (min(x, P.width - e.width), max(0, min(P.height - e.height, round(y - e.height / 2))))); o.alpha_composite(P); o.save(W + f'mn_u_{n}.webp', quality=92, method=6)
P = Image.open(G + 'mn_p_pusta.webp').convert('RGBA') # prawa dlon: srodek glowicy
for n, z, r, d, x, y in [('smierc', 'zw_smierc1', 8, 76, 96, 69), ('smierc2', 'zy_smierc', 8, 80, 97, 68), ('smierc3', 'zw_smierc3', 20, 94, 103, 72)]:
    e = glowa(z, 1, r); e = skala(e, d / max(e.size)); o = Image.new('RGBA', P.size); o.alpha_composite(e, (max(0, min(P.width - e.width, x - e.width // 2)), max(0, y - e.height // 2))); o.alpha_composite(P); o.save(W + f'mn_p_{n}.webp', quality=92, method=6)
