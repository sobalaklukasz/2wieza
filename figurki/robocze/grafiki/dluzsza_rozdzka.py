"""Wydluza patyk rozdzki w zebach o DL punktow, zeby zywiol byl w wolnym miejscu miedzy glowa a rozdzka w dloni (autor, 2026-12-30, v257).
python dluzsza_rozdzka.py <folder z krotkimi mn_u_*.webp> <folder wyniku>. Uruchomione raz; wynik jest juz w g/. Drugi raz na tych samych plikach nic nie robi (szerokosc 206 = krotka)."""
import sys, glob, os
from PIL import Image
Z, W = sys.argv[1], sys.argv[2]; A, B = 67, 101; DL = B - A # powtarza sie kawalek patyka z jednym owinieciem, od zlotej obreczy do kolnierza
for f in sorted(glob.glob(Z + '/mn_u_*.webp')):
    m = Image.open(f).convert('RGBA')
    if m.width != 206: continue
    p = Image.open(Z + '/mn_u_pusta.webp').convert('RGBA'); o = Image.new('RGBA', (m.width + DL, m.height)) # patyk z pustej, bo zywiol moze zachodzic na niego od prawej
    o.paste(p.crop((0, 0, B, m.height)), (0, 0)); k = p.crop((A - 4, 0, B, m.height)); a = Image.new('L', k.size, 255)
    for x in range(4): a.paste(51 * (x + 1), (x, 0, x + 1, k.height))
    o.paste(Image.composite(k, o.crop((B - 4, 0, B + DL, m.height)), a), (B - 4, 0)); o.paste(m.crop((B, 0, m.width, m.height)), (B + DL, 0)); o.save(os.path.join(W, os.path.basename(f)), quality=92, method=6)
