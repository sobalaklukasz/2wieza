# Zwój kupca (v295): z rysunku na zielonym tle robi g/ps_zwoj.webp. Uruchamiać w folderze figurki/robocze/grafiki.
# Obrazek jest jeden, a gra tnie go na drążek, kartkę i rolkę (rysZwoj w kupcy.js, liczby w skali 704 x 1300).
from PIL import Image, ImageFilter
import numpy as np
m = np.asarray(Image.open('zwoj_zrodlo.webp').convert('RGB')).astype(int); r, g, b = m[..., 0], m[..., 1], m[..., 2]
zielen = g - np.maximum(r, b); a = Image.fromarray((np.clip((95 - zielen) / 60, 0, 1) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
o = Image.fromarray(np.dstack([r, np.minimum(g, np.maximum(r, b) + 4), b, np.asarray(a)]).astype('uint8'), 'RGBA'); o = o.crop(o.getbbox())
o.resize((640, 1182), Image.LANCZOS).save('../../g/ps_zwoj.webp', quality=86, method=6)
