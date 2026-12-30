import os, sys; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
# 14 Galaretkowa polka: Kraina Słodyczy, F-dur, 126 na minutę. Wszystko liczone od zera, bez próbek.
from silnik import *
from instr import hz, czas, adsr, konc, konc_st, TAU
import instr

# ---------- własne instrumenty (nazwy z końcówką _sl, żeby nie pomyliły się z cudzymi) ----------
def tuba_sl(m, d, v):
    """miękka tuba: krótkie, okrągłe "pom"; dużo 2.-5. składowej, żeby było ją słychać z telefonu"""
    f = hz(m); D = d + .22; t = czas(D); e = adsr(len(t), .016, .16, .5, .045, d); ph = np.cumsum(f * (1 - .02 * np.exp(-t / .02))) / SR; y = np.zeros(len(t))
    for k in range(1, 20):
        F = f * k
        if F > 1500: break
        a = (.8 if k == 1 else 1.05 if k in (2, 3) else .9) / k ** .62 / (1 + (F / (400 + 160 * v)) ** 2.6) * (1 + .35 * np.exp(-((F - 240) / 90) ** 2))
        y += a * (.55 + .45 * np.exp(-t / (.32 / k ** .5))) * np.minimum(t / (.006 + .0035 * k), 1) * np.sin(TAU * k * ph + k * .6)
    k = int(.035 * SR); y[:k] += szum_pasmo(k, 180, 620, m) * np.sin(np.linspace(0, np.pi, k)) * .16 * v; return konc(y * e * .42, 40)

def skoczek_sl(m, d, v):
    """marimba z galaretki: długie nuty wjeżdżają od dołu (boing) i lekko się kołyszą, krótkie są proste"""
    f = hz(m); t = czas(1.5); tl = .5 * (440 / f) ** .5; g = -2.6 * np.exp(-t / .021) + .16 * np.exp(-t / .16) * np.sin(TAU * 8.5 * t) * np.minimum(t / .06, 1) if d > .35 else -.35 * np.exp(-t / .008)
    ph = np.cumsum(f * 2 ** (g / 12)) / SR; y = np.exp(-t / tl) * np.sin(TAU * ph) + .1 * np.exp(-t / (tl * .55)) * np.sin(TAU * 2 * ph + .5) + (.09 + .07 * v) * np.exp(-t / (tl * .18)) * np.sin(TAU * 3.98 * ph)
    y += .22 * v * np.exp(-t / .018) * np.sin(TAU * 260 * t); k = int(.01 * SR); y[:k] += szum_pasmo(k, 500, 1700, m) * np.sin(np.linspace(0, np.pi, k)) * .2 * v; a = int(.0025 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y * .6, 60)

def glok_sl(m, d, v):
    """cukrowe dzwonki: miękka pałeczka, prawie bez ostrych składowych, dwa lekko rozstrojone głosy"""
    f = hz(m); t = czas(2.4); tl = .85 * (700 / f) ** .5; a = int(.004 * SR); s = []
    for q, det in enumerate((1.0009, .9991)):
        y = np.exp(-t / tl) * np.sin(TAU * f * det * t + q * .4) + .16 * np.exp(-t / (tl * .5)) * np.sin(TAU * 2 * f * det * t + 1) + (.05 + .06 * v) * np.exp(-t / .07) * np.sin(TAU * min(2.756 * f, 9000) * det * t) + .02 * v * np.exp(-t / .03) * np.sin(TAU * min(5.4 * f, 9500) * t); s.append(y)
    L, R = s; y = np.stack([L + .35 * R, R + .35 * L], 1); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None] ** 2; g = np.where(t > d, np.exp(-(t - d) / .16), 1); return konc_st(y * g[:, None] * .38, 80)

def boing_sl(m, d, v):
    """galaretka wyrzuca w górę: ślizg o oktawę i gasnące sprężynowanie"""
    f = hz(m); t = czas(.95); g = -12 * np.exp(-t / .04) + .9 * np.exp(-t / .1) * np.sin(TAU * 9.5 * t) * np.minimum(t / .08, 1); ph = np.cumsum(f * 2 ** (g / 12)) / SR; y = np.zeros(len(t))
    for k, a in ((1, 1), (2, .42), (3, .24), (4, .1), (5, .05)): y += a * np.exp(-t / (.24 / k ** .6)) * np.sin(TAU * k * ph + k * .8)
    return konc(y * np.minimum(t / .008, 1) * .46, 80)

def zelka_sl(m, d, v):
    """gumowa struna: jasność najpierw rośnie, potem opada (łau), wysokość lekko od dołu"""
    f = hz(m); D = d + .4; t = czas(D); g = -1.4 * np.exp(-t / .018); ph = np.cumsum(f * 2 ** (g / 12)) / SR; C = 500 + 1250 * v * (t / .05) * np.exp(1 - t / .05); y = np.zeros(len(t))
    for k in range(1, 14):
        F = f * k
        if F > 5000: break
        y += (1 if k % 2 else .6) / k ** 1.0 / (1 + (F / C) ** 2.4) * np.exp(-t / (.42 / k ** .35)) * np.sin(TAU * k * ph + k * 1.1)
    e = np.minimum(t / .006, 1) * np.where(t > d, np.exp(-(t - d) / .08), 1); y = y - np.mean(y); return konc(y * e * .62, 50)

def butelka_sl(m, d, v):
    """dmuchanie w szyjkę butelki po oranżadzie: prawie czysty ton i ciepły oddech"""
    f = hz(m); D = d + .3; t = czas(D); wib = 1 + .0035 * np.clip((t - .25) / .3, 0, 1) * np.sin(TAU * 4.6 * t + m); ph = np.cumsum(f * wib * (1 - .012 * np.exp(-t / .04))) / SR; e = adsr(len(t), .06, .25, .85, .07, d)
    y = np.sin(TAU * ph) + .2 * np.sin(TAU * 2 * ph + .7) + .07 * np.sin(TAU * 3 * ph + .2) + szum_pasmo(len(t), f * .8, f * 1.7, m) * (.1 + .16 * np.exp(-t / .06)); return konc(y * e * .4 * (.7 + .3 * v), 30)

def palce_sl(m, d, v):
    """pstryknięcie palcami: stłumione, dwa rezonanse dłoni, m wybiera jedną z dłoni"""
    t = czas(.16); q = int(m) % 3; e = np.exp(-t / .011) + .28 * np.exp(-t / .038); a, b = ((1240, 1820), (1330, 1960), (1170, 1720))[q]
    y = szum_pasmo(len(t), 900, 2200, 50 + q) * e * .8 + .5 * np.sin(TAU * a * t) * np.exp(-t / .012) + .35 * np.sin(TAU * b * t + 1) * np.exp(-t / .009); return konc(y * np.minimum(t / .002, 1) * .34, 30)

NOWE = dict(tuba_sl=tuba_sl, skoczek_sl=skoczek_sl, glok_sl=glok_sl, boing_sl=boing_sl, zelka_sl=zelka_sl, butelka_sl=butelka_sl, palce_sl=palce_sl)
instr.I.update(NOWE) # nuta() szuka nazwy w słowniku instr.I dopiero przy graniu, więc wystarczy dopisać

# ---------- melodie ----------
A5 = 'f5-.5 c5-.5 a5-1 g5-.5 c5-.5 a#5-1 | a5-.5 g5-.5 f5-.5 d5-.5 c5-1 r-1 | g5-.5 d5-.5 a#5-1 a5-.5 d5-.5 c6-1 | a#5-.5 a5-.5 g5-.5 e5-.5 c5-1 r-1 | f5-.5 c5-.5 a5-1 g5-.5 c5-.5 a#5-1 | '
K1 = 'a5-.5 f#5-.5 a5-.5 c6-.5 a5-1 r-1 | a#5-.5 g5-.5 d5-.5 g5-.5 e5-.5 g5-.5 c5-.5 e5-.5 | f5-.5 r-.5 c5-.5 r-.5 f5-1 r-1'
K2 = 'a5-.5 f5-.5 a5-.5 c6-.5 d#6-1 r-1 | d6-.5 a#5-.5 f5-.5 a#5-.5 c#6-.5 a#5-.5 f5-.5 a#5-.5 | c6-.5 a5-.5 g5-.5 e5-.5 f5-1 r-1'
B8 = 'a#5-1.5 a5-.25 a#5-.25 f5-2 | c5-1 f5-1 a5-1 r-1 | g5-1.5 f#5-.25 g5-.25 d5-2 | a5-1 f5-1 d5-1 r-1 | d#5-1.5 d5-.25 d#5-.25 g5-1 a#5-1 | d6-1.5 c6-.5 a#5-1 r-1 | a#5-1 g5-.5 a#5-.5 e5-1 g5-1 | a5-1.5 g5-.5 f5-1 r-1'
C8 = 'r-.5 d5-1 c#5-.5 d5-.5 f5-.5 a4-1 | g5-.5 e5-.5 c#5-.5 e5-.5 a4-1 r-1 | r-.5 c5-1 b4-.5 c5-.5 e5-.5 g4-1 | f5-.5 d5-.5 b4-.5 d5-.5 g4-1 r-1 | r-.5 c#5-1 c5-.5 c#5-.5 f5-.5 g#5-1 | f#5-.5 d#5-.5 c5-.5 d#5-.5 g#4-1 r-1 | r-.5 g5-1 f#5-.5 g5-.5 a#5-.5 d5-1 | c5-.5 e5-.5 g5-.5 a#5-.5 c6-1 r-1'
K3 = 'f5-.5 c5-.5 a5-.5 f5-.5 g5-.5 c5-.5 a#5-.5 g5-.5 | ' + K2; A4 = A5[:A5.rindex('f5-.5 c5-.5')] # ostatni raz piąty takt jest gęstszy
PROWADZI = [('skoczek', 4, A5 + K1), ('skoczek', 12, A5 + K2), ('glok', 20, B8), ('zelka', 28, C8), ('skoczek', 36, A4 + K3)] # która ścieżka niesie melodię; takty 0-3 to oddech bez melodii

def u_slodycze():
    u = Utwor('14 Galaretkowa polka', 126, 4, 44, poglos=1.1, ciemny=4200, ziarno=14, jasno=2)
    o = 'F | F | Gm7 | C7'; a1 = 'F, C7 | F | Gm, D7 | Gm, C7 | F, C7 | D7 | Gm, C7 | F'; a2 = 'F, C7 | F | Gm, D7 | Gm, C7 | F, C7 | F7 | Bb, Bbm | F, C7, F, F'
    b = 'Bb | F/A | Gm | Dm | Eb | Bb/D | C7 | F7'; c = 'Dm | A7 | C | G7 | Db | Ab7 | Gm7 | C7' # c: krok w dół, krok w dół, a potem niespodzianka: Des-dur
    u.akordy(' | '.join([o, a1, a2, b, c, a2]))
    u.tor('skoczek', 'skoczek_sl', -20.5, .06, .2); u.tor('glok', 'glok_sl', -20, -.1, .3); u.tor('zelka', 'zelka_sl', -19, .1, .18); u.tor('czelesta', 'czelesta', -26, .3, .32); u.tor('marimba', 'marimba', -25, -.32, .18); u.tor('iskry', 'glok_sl', -28, .42, .4); u.tor('blask', 'glok_sl', -28.5, .25, .3)
    u.tor('tuba', 'tuba_sl', -21.5, 0, .07); u.tor('pizz', 'pizz', -23.5, .34, .18); u.tor('akordeon', 'akordeon', -26.5, -.25, .18); u.tor('butelka', 'butelka_sl', -25, -.22, .3); u.tor('harfa', 'harfa', -24.5, .3, .28); u.tor('boing', 'boing_sl', -25.5, -.38, .22)
    u.tor('palce', 'palce_sl', -29, .22, .22); u.tor('miotla', 'miotla', -42, -.2, .12); u.tor('klocek', 'klocek', -33, .45, .22); u.tor('beben', 'beben', -28, 0, .1); u.tor('tambur', 'tambur', -42, .4, .15)
    # melodia
    u.mel('skoczek', 4, A5 + K1, leg=.92, v=.72); u.mel('skoczek', 12, A5 + K2, leg=.92, v=.75); u.mel('glok', 20, B8, leg=.98, v=.7); u.mel('zelka', 28, C8, leg=.8, v=.75); u.mel('skoczek', 36, A4 + K3, leg=.92, v=.8)
    u.mel('marimba', 12, A5 + K2, okt=-1, v=.6, spr=False); u.mel('marimba', 20, B8, okt=-1, v=.5, spr=False); u.mel('marimba', 28, C8, v=.6, spr=False); u.mel('czelesta', 20, 'a#5-1 r-1 f5-2 | c5-1 f5-1 a5-1 r-1 | g5-1 r-1 d5-2 | a5-1 f5-1 d5-1 r-1 | d#5-1 r-1 g5-1 a#5-1 | d6-2 a#5-1 r-1 | a#5-2 e5-1 g5-1 | a5-2 f5-1 r-1', v=.55, leg=.85, spr=False); u.mel('blask', 36, A4 + K3, v=.55, leg=.5, spr=False)
    u.mel('marimba', 36, 'a4-.5 a4-.5 f5-1 e5-.5 a#4-.5 g5-1 | f5-.5 e5-.5 d5-.5 a4-.5 a4-1 r-1 | a#4-.5 a#4-.5 g5-1 f#5-.5 c5-.5 a5-1 | g5-.5 f5-.5 d5-.5 c5-.5 a#4-1 r-1 | a4-.5 a4-.5 f5-.5 c5-.5 e5-.5 a#4-.5 g5-.5 e5-.5 | f5-.5 c5-.5 f5-.5 a5-.5 a5-1 r-1 | a#5-.5 f5-.5 d5-.5 f5-.5 a#5-.5 f5-.5 c#5-.5 f5-.5 | a5-.5 f5-.5 e5-.5 a#4-.5 a4-1 r-1', v=.55, spr=False)
    # odpowiedzi w pauzach i drugi głos
    u.mel('iskry', 0, 'r-4 | r-3 a5-.5 c6-.5 | r-4 | r-2 e5-.5 g5-.5 a#5-1', v=.6, spr=False) # oddech: tylko um-pa, boing i ciche dzwonki
    u.mel('iskry', 13, 'r-3 c6-.5 f6-.5 | r-4 | r-3 e6-.5 g6-.5 | r-4 | r-3 a5-.5 c6-.5 | r-4 | r-3 a5-.25 c6-.25 f6-.5', v=.6, spr=False); u.mel('iskry', 29, 'r-3 c#6-.5 e6-.5 | r-4 | r-3 d6-.25 b5-.25 r-.5 | r-4 | r-3 c6-.5 d#6-.5 | r-4 | r-3 e6-.5 g6-.5', v=.6, spr=False); u.mel('iskry', 37, 'r-3 c6-.5 f6-.5 | r-4 | r-3 e6-.5 g6-.5 | r-4 | r-3 a5-.5 c6-.5 | r-4 | r-3 a5-.25 c6-.25 f6-.5', v=.6, spr=False)
    u.mel('butelka', 20, 'd4-2 f4-2 | f4-2 c4-1 r-1 | d4-2 g4-2 | f4-3 r-1 | g4-2 d#4-2 | f4-3 r-1 | g4-2 a#4-2 | a4-2 c5-1 r-1', v=.6, leg=.98); u.mel('butelka', 36, 'f4-2 g4-2 | a4-2 f4-1 r-1 | a#4-2 f#4-2 | g4-2 e4-1 r-1 | a4-2 g4-2 | f4-2 a4-1 r-1 | d5-2 c#5-2 | c5-1 a#4-1 a4-1 r-1', v=.7, leg=.98)
    for t, bit, m in [(1, 3, 65), (3, 3, 67), (5, 3, 69), (7, 3, 70), (11, 3, 65), (17, 3, 69), (19, 3, 65), (28, 0, 62), (30, 0, 60), (32, 0, 61), (34, 0, 67), (37, 3, 69), (41, 3, 69), (43, 3, 65)]: u.graj('boing', t * 4 + bit, m, .8, .7)
    # tuba: um-pa, um-pa
    u.basy('tuba', 0, 20, '0:r:.62 1:5:.5 2:r:.62 3:5:.5', v=.75); u.basy('tuba', 20, 8, '0:r:1.5 2:5:1.2 3.5:l:.4', v=.7); u.basy('tuba', 28, 8, '0:r:.7 1.5:5:.5 3:r:.6', v=.75); u.basy('tuba', 36, 8, '0:r:.62 1:5:.5 2:r:.62 3:5:.5', v=.78)
    for t, m in [(3, 40), (7, 40), (11, 36), (15, 40), (19, 45), (39, 40)]: u.graj('tuba', t * 4 + 3.5, m, .4, .6)
    pop = None
    for t in range(44):
        for q in range(4):
            if 28 <= t < 36: bit = (1, 2.5)[q] if q < 2 else None
            elif 20 <= t < 28: bit = (1, 3)[q] if q < 2 else None
            else: bit = q + .5
            if bit is None: continue
            g = u.uklad(u.a(t, bit)[1], 3, 57, 70, pop); pop = g
            for m in g: u.graj('pizz', t * 4 + bit, m, .35, .6 if q % 2 else .5)
            if (12 <= t < 20 and q % 2) or t >= 36: [u.graj('akordeon', t * 4 + bit, m, .3, .55 if q % 2 else .42) for m in g[:2]]
    u.arp('harfa', 20, 7, '0 2 3 2 1 2 4 -', .5, 53, 77, 5, .58, dl=.7); u.arp('harfa', 27, 1, '0 2 3 2 1 - - -', .5, 53, 77, 5, .5, dl=.7)
    # perkusja
    for t in range(44):
        if 20 <= t < 28:
            if t % 2: u.graj('palce', t * 4 + 3, t, .3, .55)
            continue
        for bit in ((1, 3) if not 28 <= t < 36 else (1, 3, 3.5) if t % 2 else (1, 3)): u.graj('palce', t * 4 + bit, t + int(bit), .3, .7 if bit != 3.5 else .45)
    u.rytm('miotla', 12, 8, 'o.x.o.xo'); u.rytm('miotla', 20, 8, 'x..ox...'); u.rytm('miotla', 36, 8, 'oxoxoxox'); u.rytm('beben', 12, 8, 'x...o...'); u.rytm('beben', 20, 8, 'x.......'); u.rytm('beben', 28, 8, 'x..o..x.'); u.rytm('beben', 36, 8, 'X...x...'); u.rytm('klocek', 28, 8, '..x..x.. ..x.x.x.', m=76); u.rytm('klocek', 8, 4, '.......x ...x....', m=79); u.rytm('tambur', 36, 8, '..x...x.')
    return u

def main():
    import time; t = time.time(); os.makedirs('wav', exist_ok=True); u = u_slodycze(); u.zmiksuj(); u.zapisz('wav/14.wav'); np.save('wav/14.npy', u.y.astype(np.float32)); print(u.opis + f' ({time.time() - t:.0f}s)', u.n); [print('  ', q) for q in u.uwagi]
if __name__ == '__main__': main()
