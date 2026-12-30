# wzorce_krainy.py FOLDER_OBRAZY FOLDER_ART [KLUCZ] : stare arkusze jako wzorce stylu dla malarza, z tłem zmienionym na kolor klucza nowej krainy (domyślnie #00FF00; przy #FF00FF tło zostaje).
# Wychodzą refp_1, refp_2 (potwory), refr_1, refr_2 (rzeczy), refz_1 (ziemia), refm_2 (rogi). refm_1 to gotowy arkusz rzeczy nowej krainy: skopiować kr.png, gdy już jest.
import sys, os, numpy as np
from PIL import Image
O, W = sys.argv[1:3]; h = sys.argv[3] if len(sys.argv) > 3 else '#00FF00'; K = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float); os.makedirs(W, exist_ok=True)
def wzor(p, n):
    i = Image.open(f'{O}/{p}.webp').convert('RGB'); s = np.asarray(i, float); b = np.median(s[:8].reshape(-1, 3), 0)
    if np.abs(b - K).sum() > 60:
        a = np.clip((np.sqrt(((s - b) ** 2).sum(2)) - 60) / 150, 0, 1)[..., None]; c = np.where(a > .02, np.clip((s - b * (1 - a)) / np.maximum(a, .05), 0, 255), 0); e = np.maximum(0, np.minimum(c[..., 0], c[..., 2]) - c[..., 1]) * (a[..., 0] < .995); c[..., 0] -= e; c[..., 2] -= e; i = Image.fromarray((c * a + K * (1 - a)).clip(0, 255).astype('uint8'))
    i.save(f'{W}/{n}.png')
for p, n in (('potwory_i_kupcy/020_bagno', 'refp_1'), ('potwory_i_kupcy/021_jaskinia', 'refp_2'), ('otoczenie/032_bagno_drzewa', 'refr_1'), ('otoczenie/033_bagno_drobiazgi', 'refr_2'), ('otoczenie/453_galezie_bagno', 'refm_2')): wzor(p, n)
Image.open(f'{O}/otoczenie/630_las_ziemia.webp').convert('RGB').save(f'{W}/refz_1.png')
