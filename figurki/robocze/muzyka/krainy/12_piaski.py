import os, sys; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
# 12 Karawana: Gorace piaski. D hidzaz (D Es Fis G A B C), 4/4, 96 na minute, kolysanie karawany.
from silnik import *
from instr import hz, czas, konc, konc_st, struna, tlum, TAU

def nowy(f): I[f.__name__] = f; return f # nuta() szuka instrumentu po nazwie w I i pamieta wynik dla (nazwa, midi, dlugosc, sila)

@nowy
def ud(m, d, v):
    """arabska lutnia bez progow: pary strun, krotkie, cieple"""
    f = hz(m); D = 1.9; t = czas(D); j = 1.2 + .45 * (1 - v)
    y = struna(f, D, .72, j, .17, gasnie=.4, maxf=5200, rozs=.0006) + struna(f, D, .66, j, .15, gasnie=.42, maxf=5200, rozs=-.0006)
    y += .3 * np.exp(-t / .045) * np.sin(TAU * 118 * t) + .16 * np.exp(-t / .03) * np.sin(TAU * 236 * t)
    k = int(.016 * SR); y[:k] += szum_pasmo(k, 500, 2000, m) * np.linspace(1, 0, k) ** 2 * .3 * v; a = int(.0025 * SR); y[:a] *= np.linspace(0, 1, a); return konc(tlum(y, d, .16) * .3, 60)

@nowy
def kanun(m, d, v):
    """arabska cytra: po trzy cienkie struny na dzwiek, jasna, ale bez kucia w uszy"""
    f = hz(m); D = 2.0; t = czas(D); j = 1.12 + .4 * (1 - v); y = struna(f, D, .8, j, .12, inh=.00008, gasnie=.32, maxf=3800) + .8 * struna(f, D, .74, j, .13, inh=.00008, gasnie=.34, maxf=3800, rozs=.0009) + .8 * struna(f, D, .7, j, .11, inh=.00008, gasnie=.34, maxf=3800, rozs=-.0009)
    k = int(.012 * SR); y[:k] += szum_pasmo(k, 1200, 3000, m + 5) * np.linspace(1, 0, k) ** 2 * .3 * v; a = int(.002 * SR); y[:a] *= np.linspace(0, 1, a); return konc(tlum(y, d, .3) * .22, 80)

@nowy
def dum(m, d, v):
    """darbuka, srodek skory: niski, okragly"""
    t = czas(.75); ph = np.cumsum(94 * (1 + .28 * np.exp(-t / .028))) / SR
    y = np.exp(-t / .2) * np.sin(TAU * ph) + .4 * np.exp(-t / .1) * np.sin(TAU * 1.62 * ph) + .2 * np.exp(-t / .055) * np.sin(TAU * 2.2 * ph + 1) + .18 * np.exp(-t / .04) * np.sin(TAU * 3.1 * ph) + .1 * np.exp(-t / .025) * np.sin(TAU * 4.2 * ph)
    k = int(.03 * SR); y[:k] += szum_pasmo(k, 250, 1400, 81) * np.exp(-np.arange(k) / SR / .008) * .5 * v; a = int(.003 * SR); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; return konc(y * .6, 50)
def _brzeg(f0, tl, szu, lo, hi, v, ziarno):
    t = czas(.3); y = np.zeros(len(t))
    for r, a in ((1, 1), (1.5, .55), (2.02, .6), (2.63, .35), (3.3, .22), (4.1, .1)): y += a * np.exp(-t / (tl / r ** .7)) * np.sin(TAU * f0 * r * t + r)
    y += szum_pasmo(len(t), lo, hi, ziarno) * np.exp(-t / .009) * szu * (.5 + .5 * v); a = int(.002 * SR); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; return konc(y * .3, 40)
@nowy
def tek(m, d, v): return _brzeg(392, .06, .9, 900, 3000, v, 82 + int(m) % 5) # brzeg skory, prawa reka
@nowy
def ka(m, d, v): return _brzeg(349, .038, .7, 800, 2400, v, 90 + int(m) % 5) * .8 # lewa reka, ciszej
@nowy
def rik(m, d, v):
    """maly bebenek z blaszkami, przyciemniony"""
    t = czas(.26); y = sum(np.sin(TAU * f * t + i * 1.7) * np.exp(-t / (.05 + .008 * i)) for i, f in enumerate([2930, 3480, 4170, 4890, 5630])) / 5 + szum_pasmo(len(t), 2600, 5600, 95) * np.exp(-t / .035) * .6
    return konc(y * np.minimum(t / .004, 1) * .16)
@nowy
def dzwonek(m, d, v):
    """matowy dzwonek na szyi wielblada"""
    f = hz(m); t = czas(.9); y = np.zeros(len(t))
    for r, a, tl in ((1, 1, .2), (1.504, .4, .13), (2.01, .35, .1), (2.74, .16, .06), (3.6, .07, .035)): y += a * np.exp(-t / tl) * np.sin(TAU * f * r * t + r)
    k = int(.008 * SR); y[:k] += szum_pasmo(k, 700, 2200, 97) * np.linspace(1, 0, k) * .25 * v; a = int(.0025 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y * .4, 60)
@nowy
def wiatr(m, d, v):
    """powiew: pasma szumu, srodek idzie w gore i wraca, dzwiek powoli plynie na druga strone"""
    t = czas(d); n = len(t); x = t / d; r = np.random.default_rng(int(m)); c0 = 300 * 2 ** (r.random() * .5); c = np.log2(c0) + (1.0 + .5 * r.random()) * np.sin(np.pi * x) + .16 * np.sin(TAU * (.31 + .2 * r.random()) * t + r.random() * TAU)
    p = np.pi / 4 + (1 if int(m) % 2 else -1) * .62 * np.cos(np.pi * x); L = np.zeros(n); R = np.zeros(n)
    for i in range(9):
        fi = 190 * 2 ** (i * .36); w = np.exp(-((np.log2(fi) - c) / .42) ** 2) / (1 + (fi / 900) ** 1.2)
        s, a, b = [szum_pasmo(n, fi / 1.15, fi * 1.15, int(m) * 40 + i * 3 + q) for q in range(3)]; L += w * (s * .8 + a * .45); R += w * (s * .8 + b * .45)
    e = np.sin(np.pi * x) ** 2 * (1 + .22 * np.sin(TAU * (.5 + .25 * r.random()) * t + r.random() * TAU)); return konc_st(np.stack([L * np.cos(p), R * np.sin(p)], 1) * e[:, None] * .5, 60)

# ---------- nuty ----------
A1 = 'd5-1.5 d#5-.25 d5-.25 a4-1 d5-1 | f#5-1.5 g5-.25 f#5-.25 d#5-.5 d5-1 r-.5 | d#5-.5 g5-.5 a#5-1.5 a5-.5 g5-1 | a5-2.5 r-1.5 | g5-1.5 a5-.25 g5-.25 d5-1 g5-1 | a#5-1.5 c6-.25 a#5-.25 a5-.5 g5-1 r-.5 | '
K1 = 'c6-1 a#5-.5 a5-.5 g5-1 a#5-.5 g5-.5 | f#5-1 d#5-.5 d5-1.5 r-1'; K2 = 'c6-1 a#5-.5 g5-.5 a#5-.5 g5-.5 d#5-1 | f#5-1 g5-.25 f#5-.25 d#5-.5 d5-1 r-1'
B = 'd5-2 g5-1.5 a5-.5 | a5-1.5 g5-.5 f5-1 c5-1 | a#5-2 g5-1 d#5-1 | f5-1 d5-2 r-1 | d#5-1 g5-1 c6-1.5 a#5-.5 | a#5-.5 a5-.5 g5-1 d5-2 | d#5-1.5 c5-.5 d#5-1 g5-1 | f#5-2.5 r-1.5'
RIFF = {'D': 'd3-.5 a3-.5 d4-.75 d#4-.25 d4-.5 a3-.5 f#3-.5 a3-.5', 'D0': 'd3-.5 a3-.5 d4-.75 a3-.25 d4-.5 a3-.5 f#3-.5 a3-.5', 'Eb': 'd#3-.5 a#3-.5 d#4-.75 a#3-.25 d#4-.5 a#3-.5 g3-.5 a#3-.5', 'Gm': 'g3-.5 d4-.5 g4-.75 d4-.25 g4-.5 d4-.5 a#3-.5 d4-.5', 'Cm': 'c3-.5 g3-.5 c4-.75 g3-.25 c4-.5 g3-.5 d#3-.5 g3-.5',
        'F': 'f3-.5 c4-.5 f4-.75 g4-.25 f4-.5 c4-.5 a3-.5 c4-.5', 'Bb': 'a#2-.5 f3-.5 a#3-.75 c4-.25 a#3-.5 f3-.5 d3-.5 f3-.5', 'Cm, Eb': 'c3-.5 g3-.5 c4-.75 g3-.25 d#3-.5 a#3-.5 d#4-.5 a#3-.5'}
def u_piaski():
    u = Utwor('12 Karawana', 96, 4, 36, poglos=1.9, ciemny=4600, ziarno=12, jasno=0)
    a = 'D | D | Eb | D | Gm | Gm | Cm, Eb | D'; b = 'Gm | F | Eb | Bb | Cm | Gm | Cm | D'; plan = ' | '.join(['D | D | Eb | D', a, a, b, a]); u.akordy(plan); ak = [x.strip() for x in plan.split('|')]
    u.tor('okaryna', 'okaryna', -19, .08, .3); u.tor('klarnet', 'klarnet', -19.5, -.12, .28); u.tor('ud', 'ud', -23, .3, .18); u.tor('kanun', 'kanun', -25, -.35, .28); u.tor('smyki', 'smyki', -26, .1, .35); u.tor('kontra', 'smyki', -25, -.2, .35); u.tor('bas', 'bas', -23, 0, .07); u.tor('burdon', 'burdon', -27, 0, .2); u.tor('wiatr', 'wiatr', -30, 0, .25)
    u.tor('dum', 'dum', -23, 0, .12, .004); u.tor('tek', 'tek', -26.5, .15, .16, .004); u.tor('ka', 'ka', -30, -.15, .16, .004); u.tor('rik', 'rik', -38, .4, .15, .005); u.tor('bebny', 'taiko', -29, 0, .25); u.tor('dzwonek', 'dzwonek', -31, -.45, .3)
    # melodia: fujarka, potem klarnet nisko z odpowiedziami fujarki, B spokojnie, na koniec razem
    u.mel('okaryna', 4, A1 + K1, v=.74, leg=.95); u.mel('klarnet', 12, A1 + K2, okt=-1, v=.78, leg=.96); u.mel('okaryna', 20, B, v=.8, leg=.98); u.mel('okaryna', 28, A1 + K1, v=.82, leg=.95); u.mel('klarnet', 28, A1 + K1, okt=-1, v=.6, leg=.95, spr=False)
    u.mel('okaryna', 15, 'r-2.5 f#5-.5 a5-1', v=.55, spr=False); u.mel('kanun', 28, A1 + K1, v=.5, spr=False)
    u.mel('klarnet', 20, 'a#4-3 d5-1 | c5-2 a4-2 | g4-2 a#4-2 | a#4-3 r-1 | c5-2 d#5-2 | d5-2 a#4-2 | g4-2 c5-2 | a4-2.5 r-1.5', v=.5, leg=.98, spr=False)
    for t in range(36): u.mel('ud', t, RIFF['D0' if t in (11, 19, 27, 35) else ak[t]], v=1 if t < 4 else .7, leg=1.3, spr=False)
    u.mel('kontra', 12, 'a5-4 | a5-2 f#5-2 | g5-4 | f#5-3 r-1 | d5-4 | d5-4 | d#5-2 g5-2 | f#5-3 r-1', v=.55, leg=1, spr=False); u.mel('kontra', 28, 'a4-4 | a4-2 f#4-2 | a#4-2 g4-2 | f#4-3 r-1 | d5-4 | a#4-2 d5-2 | d#5-2 a#4-2 | a4-3 r-1', v=.6, leg=1, spr=False)
    u.tlo('smyki', 20, 8, 53, 70, 3, .6)
    u.arp('kanun', 20, 8, '0 - 1 2 3 2 4 3 2 - 1 2 3 4 3 2', .25, 57, 77, 5, .5)
    u.basy('bas', 0, 4, '0:r:1.5 2:r:1'); u.basy('bas', 4, 16, '0:r:1.4 2:r:.9 3:5:.8'); u.basy('bas', 20, 8, '0:r:.8 1:r:.8 2:5:1.4 3.5:l:.4'); u.basy('bas', 28, 8, '0:r:1.4 1.5:8:.4 2:r:.9 3:5:.8')
    for t in range(36): # burdon: pusta kwinta, idzie za akordem
        r = u.a(t)[0]; r = 38 + (r - 2) % 12; r -= 12 * (r > 45); u.graj('burdon', t * 4, r, 3.9, .7); u.graj('burdon', t * 4, r + 7, 3.9, .5)
    # maqsum: dum tek . tek dum . tek . ; w czesci B baladi: dum dum . tek dum . tek .
    M = dict(dum='X.......x.......', tek='..x...x.....x...', ka='....o.....o...oo'); BL = dict(dum='X.x.....X.......', tek='......x.....x...', ka='....o...o.o...o.')
    u.rytm('dum', 0, 20, M['dum'], .25); u.rytm('tek', 0, 4, '......x.....x...', .25); u.rytm('tek', 4, 16, M['tek'] + '..x...x.....x.o.', .25); u.rytm('ka', 8, 12, M['ka'], .25)
    u.rytm('dum', 20, 8, BL['dum'], .25); u.rytm('tek', 20, 8, BL['tek'], .25); u.rytm('ka', 20, 8, BL['ka'], .25)
    u.rytm('dum', 28, 8, M['dum'] + 'X.......x.x.....', .25); u.rytm('tek', 28, 8, M['tek'] + '..x...x.....x.xo', .25); u.rytm('ka', 28, 8, '...oo..o..o..ooo', .25)
    u.rytm('rik', 12, 8, '..x...x.'); u.rytm('rik', 20, 8, 'x.o.x.o.'); u.rytm('rik', 28, 8, '..x.o.xo'); u.rytm('bebny', 20, 8, 'X....... ........'); u.rytm('bebny', 28, 8, 'X....... ....x...')
    for t in list(range(0, 12)) + list(range(28, 36)): # dzwonek karawany: raz nizej, raz wyzej, na slabych miarach
        for q, i in ((1, 2), (3, 0)): kl = u.a(t, q)[1]; u.graj('dzwonek', t * 4 + q, 67 + (kl[i] - 67) % 12 - 12 * (i == 2 and (kl[i] - 67) % 12 > 7), .5, .7 if t < 4 else .55)
    for i, (b, dl) in enumerate([(-3, 12), (13, 11), (30, 12), (46, 10), (62, 12), (76, 12), (93, 11), (110, 12), (126, 12)]): u.graj('wiatr', b % 144, 60 + i, dl, .8)
    return u
u_utwor = u_piaski
LEAD = [(4, 8, 'okaryna'), (12, 8, 'klarnet'), (20, 8, 'okaryna'), (28, 8, 'okaryna')]
WLASNE = [('ud', (45, 60, 67), .5), ('kanun', (57, 69, 84), .4), ('dum', (60,), .3), ('tek', (60,), .2), ('ka', (60,), .2), ('rik', (60,), .2), ('dzwonek', (62, 69, 74), .5), ('wiatr', (60, 61), 6)]
if __name__ == '__main__':
    import time; t = time.time(); u = u_piaski(); u.zmiksuj(); os.makedirs('wav', exist_ok=True); u.zapisz('wav/12.wav'); np.save('wav/12.npy', u.y.astype(np.float32)); print(u.opis, f'({time.time() - t:.0f}s)', u.n); [print('   ', q) for q in u.uwagi]
