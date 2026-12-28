# Muzyka na czas umiejętności Neonidasa: jeden kawałek disco w czterech częściach po 3 s (6 uderzeń po 120 na minutę). Każde następne disco gra kolejną część.
# Wynik: disco.wav, cztery części co 4 s (3 s muzyki i wybrzmienie). Potem: ffmpeg -i disco.wav -c:a aac -b:a 160k ../../muz/disco.m4a
import numpy as np, wave
import instr, silnik
from instr import SR, TAU, hz, czas, adsr, konc, konc_st, szum_pasmo, struna, _zespol, _bak
from silnik import Utwor, midi, akord
def nowy(f): instr.I[f.__name__] = f; return f
@nowy
def stopa(m, d, v):
    t = czas(.34); ph = np.cumsum(50 + 120 * np.exp(-t / .022)) / SR; y = np.sin(TAU * ph) * np.exp(-t / .13) + .45 * np.sin(TAU * 2 * ph) * np.exp(-t / .05); k = int(.006 * SR); y[:k] += szum_pasmo(k, 1500, 5000, 1) * np.linspace(1, 0, k) * .6; return konc(np.tanh(y * 1.5) * .7)
@nowy
def hat_o(m, d, v): t = czas(.24); return konc(szum_pasmo(len(t), 6500, 13000, 61, .4) * np.minimum(t / .002, 1) * np.exp(-t / .085) * .3)
@nowy
def hat_z(m, d, v): t = czas(.07); return konc(szum_pasmo(len(t), 7000, 14000, 62, .4) * np.exp(-t / .016) * .25)
@nowy
def crash(m, d, v): t = czas(1.5); return konc(szum_pasmo(len(t), 3500, 12500, 63) * np.minimum(t / .003, 1) * np.exp(-t / .42) * .25, 200)
@nowy
def piu(m, d, v): # elektroniczny bębenek, który zjeżdża w dół: znak rozpoznawczy disco
    t = czas(.5); f = hz(m); ph = np.cumsum(f * (.28 + .72 * np.exp(-t / .1))) / SR; return konc((np.sin(TAU * ph) + .25 * np.sin(TAU * 2 * ph)) * np.minimum(t / .002, 1) * np.exp(-t / .15) * .5, 60)
@nowy
def basdisco(m, d, v): # piła przez filtr, który zamyka się po każdym uderzeniu
    f = hz(m); t = czas(d + .09); y = np.zeros(len(t)); od = 380 + 1500 * v * np.exp(-t / .07)
    for k in range(1, 28):
        F = f * k
        if F > 5200: break
        y += np.sin(TAU * F * t + k * .3) / k ** .92 / np.sqrt(1 + (F / od) ** 5)
    return konc(np.tanh(y * 1.1) * adsr(len(t), .003, .3, .75, .022, d) * .5)
@nowy
def gitara(m, d, v): # krótkie szarpnięcia z kaczką
    f = hz(m); y = struna(f, .32, .3, .75, .17, gasnie=.22, maxf=7000); t = czas(.32); wah = 700 + 1500 * np.exp(-t / .05); y = y[:len(t)]; X = np.sin(TAU * np.cumsum(wah) / SR); y = y * (.7 + .5 * X); k = int(.006 * SR); y[:k] += szum_pasmo(k, 1800, 6000, m) * .4; return konc(y * np.where(t > d, np.exp(-(t - d) / .012), 1) * .5)
@nowy
def dete(m, d, v): return _zespol(m, d, v, .018, .045, .16 * (.6 + .4 * v), lambda F, k: 1 / k ** .72 / (1 + (F / (1900 + 2300 * v)) ** 2.6) * (1 + .7 * np.exp(-((F - 1250) / 420) ** 2)), sus=.72, dek=.12, ile=4, roz=.0035, wib=.002)
@nowy
def smykd(m, d, v): return _zespol(m, d, v, .028, .1, .1 * (.65 + .35 * v), lambda F, k: 1 / k ** .92 / (1 + (F / (2600 + 2200 * v)) ** 2.4) * (1 + .5 * np.exp(-((F - 520) / 200) ** 2)), sus=.9, dek=.3, ile=6, roz=.006, wib=.0055)

def zrob():
    CZ, RZ = 4, 8 # cztery części; odstęp w uderzeniach (4 s)
    u = Utwor('disco', 120, 4, CZ * RZ // 4, poglos=1.1, ciemny=6500, ziarno=12, jasno=2)
    for x in (('stopa', 'stopa', -21, 0, .02, 0), ('klask', 'klask', -24, .05, .3, 0), ('hat_o', 'hat_o', -29, .25, .06, .001), ('hat_z', 'hat_z', -33, .25, .03, .001), ('crash', 'crash', -30, -.2, .2, 0), ('piu', 'piu', -25, 0, .35, 0), ('bas', 'basdisco', -21.5, 0, .02, .002), ('git', 'gitara', -26, -.45, .1, .003), ('dete', 'dete', -23, .25, .22, .003), ('smyki', 'smykd', -20, -.08, .3, .003), ('smyki8', 'smykd', -25, .2, .35, .003)): u.tor(*x)
    # akordy: (od uderzenia, ile, nazwa); melodia smyczków; wejścia dętych
    A = [[(0, 4, 'Am7'), (4, 1, 'F'), (5, 1, 'G')], [(0, 4, 'Dm7'), (4, 1, 'F'), (5, 1, 'E7')], [(0, 2, 'F'), (2, 2, 'G'), (4, 2, 'Em7')], [(0, 2, 'Dm7'), (2, 2, 'E7'), (4, 2, 'Am')]]
    MEL = ['e5-1 a5-.5 g5-.5 e5-.75 d5-.25 c5-.5 d5-.5 a4-.25 c5-.25 f5-.5 g5-.25 b5-.25 d6-.5', 'f5-1 a5-.5 g5-.5 f5-.75 e5-.25 d5-.5 e5-.5 c5-.25 f5-.25 a5-.5 g#5-.25 b5-.25 e6-.5', 'a5-.75 g5-.25 f5-.5 c5-.5 b5-.75 a5-.25 g5-.5 d5-.5 g5-.5 e5-.25 g5-.25 b5-.5 d6-.5', 'd6-.5 c6-.25 a5-.25 f5-.5 a5-.5 b5-.5 g#5-.25 b5-.25 e6-.5 d6-.5 c6-.25 b5-.25 a5-.5 a5-1']
    DET = [[1.5, 1.75, 3.5, 5.5], [1.5, 1.75, 3.5, 5.5], [1.5, 1.75, 3.5, 5.5], [1.5, 1.75, 3.5, 4]]
    ost = [[], [], []]
    for c in range(CZ):
        o = c * RZ; ak = lambda b: next(akord(n) for a, d, n in A[c] if a <= b < a + d); pop = pg = None
        for b in range(6):
            u.graj('stopa', o + b, 36, .3, 1)
            if b % 2: u.graj('klask', o + b, 60, .3, .95)
            u.graj('hat_o', o + b + .5, 60, .3, .9)
            for q in (0, .25, .75): u.graj('hat_z', o + b + q, 60, .1, .8 if q == 0 else .55)
        u.graj('crash', o, 60, 1, .9); u.graj('piu', o + .5, 86, .5, .8); u.graj('piu', o + 5.25, 79, .3, .65); u.graj('piu', o + 5.5, 74, .3, .8)
        for b in np.arange(0, 6, .25): # bas skacze o oktawę; w ostatnim uderzeniu ósemki prowadzą dalej
            ba = 33 + (ak(b)[0] - 33) % 12; f = b % 1
            if c == 3 and b >= 5: continue
            if f == 0: u.graj('bas', o + b, ba, .2, .95)
            elif f == .5: u.graj('bas', o + b, ba + 12, .2, .9)
            elif f == .75: u.graj('bas', o + b, ba + (0 if int(b) % 2 else 12), .16, .6)
        for b in (.25, .5, 1.25, 1.75, 2.25, 2.5, 3.25, 3.75, 4.25, 4.5, 5.25):
            if c == 3 and b > 5: continue
            pg = u.uklad(ak(b)[1], 3, 60, 76, pg); [u.graj('git', o + b, m, .1, .85 if b % .5 else .65) for m in pg]
        for b in DET[c]: pop = u.uklad(ak(b)[1], 3, 62, 77, pop); [u.graj('dete', o + b, m, 1.6 if c == 3 and b == 4 else .17, .95) for m in pop]
        b = 0
        for tok in MEL[c].split():
            n, d = tok.split('-'); d = float(d); m = midi(n); u.graj('smyki', o + b, m, d * .94, .9 if b % 1 == 0 else .78); u.graj('smyki8', o + b, m + 12 if m < 82 else m - 12, d * .9, .75)
            if d >= .5 and m % 12 not in ak(b)[1]: print('część', c + 1, 'uderzenie', b, n, 'poza akordem')
            b += d
        assert abs(b - 6) < 1e-9, (c, b)
    y = u.zmiksuj(); n = int(4 * SR); t = np.arange(n) / SR; ok = np.tile(np.minimum(1, np.clip((3.95 - t) / .75, 0, 1)) * np.minimum(1, (t + .0005) / .001), CZ)[:, None]; y = y[:n * CZ] * ok
    y = np.concatenate([np.zeros((int(.1 * SR), 2)), y]); print(u.opis); return y # 0,1 s ciszy na początku: zapas na koder
if __name__ == '__main__':
    y = zrob(); d = (y * 32767).round().astype('<i2')
    with wave.open('disco.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
