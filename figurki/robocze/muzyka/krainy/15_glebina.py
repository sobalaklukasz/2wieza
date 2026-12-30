import os, sys; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
# 15 Bable: Dno morza. E-dur z lidyjskim Ais, barkarola na 6/8 (bit = osemka, 168 na minute).
from silnik import *
from instr import hz, czas, konc, konc_st, adsr, TAU, _wib

def nowy(f): I[f.__name__] = f; return f # nuta() szuka instrumentu po nazwie w I i pamieta wynik dla (nazwa, midi, dlugosc, sila)

@nowy
def szklanka(m, d, v):
    """spiewajacy kieliszek: jak szklo, ale odzywa sie szybciej, wiec udzwignie melodie w osemkach"""
    f = hz(m); D = d + .8; t = czas(D); e = adsr(len(t), .038, .5, .8, .15, d); sl = 1 - .012 * np.exp(-t / .035); q = []
    for det, h, z in ((1, 4.5, 0), (1.0014, 3.9, 9)): ph = np.cumsum(f * det * sl * _wib(t, h, .0032, .25, m + z)) / SR; q.append(np.sin(TAU * ph + z * .09) + .17 * np.sin(TAU * 2 * ph) + .08 * np.sin(TAU * 3 * ph + .5) + .025 * np.sin(TAU * 4 * ph))
    o = (.05 + .06 * v) * np.exp(-t / .11) * np.sin(TAU * f * 2.76 * t); return konc_st(np.stack([q[0] + o, q[1] + o], 1) * e[:, None] * .36 * (.75 + .25 * v), 40)

@nowy
def babel(m, d, v):
    """babel powietrza: okragly, wysokosc idzie w gore, kazdy gdzie indziej"""
    f = hz(m) * .603; t = czas(.34); ph = np.cumsum(f * (1 + .75 * (1 - np.exp(-t / .055)))) / SR; y = (np.sin(TAU * ph) + .16 * np.sin(TAU * 2 * ph)) * np.exp(-np.maximum(t - .02, 0) / .052) * np.sin(np.minimum(t / .009, 1) * np.pi / 2) ** 2
    p = (.18 + .64 * ((int(m) * .377) % 1)) * np.pi / 2; return konc_st(np.stack([y * np.cos(p), y * np.sin(p)], 1) * .55, 40)
@nowy
def muszla(m, d, v):
    """garsc piasku w muszli, bez syczenia"""
    t = czas(.2); return konc(szum_pasmo(len(t), 1100, 2700, 50 + int(m) % 5) * np.sin(np.minimum(t / .022, 1) * np.pi / 2) ** 2 * np.exp(-np.maximum(t - .022, 0) / .035) * .2)
@nowy
def fala(m, d, v):
    """fala nad glowa: niski szum, ktory przyplywa szybko i dlugo odplywa na druga strone"""
    t = czas(d); n = len(t); x = t / d; s = int(m) * 50; e = np.where(x < .38, np.sin(np.minimum(x / .38, 1) * np.pi / 2) ** 2, np.cos(np.clip((x - .38) / .62, 0, 1) * np.pi / 2) ** 2); p = np.pi / 4 + (1 if int(m) % 2 else -1) * .6 * np.cos(np.pi * x); L = np.zeros(n); R = np.zeros(n)
    for i, (lo, hi, g) in enumerate([(110, 260, .9), (220, 520, 1.0), (450, 1000, .5), (900, 1700, .16)]):
        w = g * e ** (1 + .7 * i); a, b, c = [szum_pasmo(n, lo, hi, s + i * 3 + q) for q in range(3)]; L += w * (a * .8 + b * .5); R += w * (a * .8 + c * .5)
    return konc_st(np.stack([L * np.cos(p), R * np.sin(p)], 1) * .5, 60)

# ---------- nuty ----------
A1 = 'b4-2 e5-1 g#5-2 f#5-1 | a#5-3 f#5-2 r-1 | b4-2 e5-1 g#5-2 b5-1 | f#5-3 d#5-2 r-1 | c#5-2 e5-1 g#5-2 b5-1 | a#5-2 g#5-1 f#5-2 c#5-1 | e5-2 c#5-1 a5-2 g#5-1 | f#5-3 b4-2 r-1'
A2 = 'b4-2 e5-1 g#5-2 f#5-1 | a#5-2 c#6-1 f#5-2 r-1 | b4-2 e5-1 g#5-2 b5-1 | b5-3 f#5-2 r-1 | c#5-1 e5-1 g#5-1 c#6-2 b5-1 | b5-2 g#5-1 d#5-2 r-1 | c#5-1 e5-1 a5-1 g#5-1 f#5-1 d#5-1 | e5-3 r-3'
B = 'g#4-1 c#5-1 d#5-1 e5-2 f#5-1 | a5-2 g#5-1 e5-2 c#5-1 | b4-1 e5-1 f#5-1 g#5-2 e5-1 | f#5-3 d#5-2 r-1 | g#4-1 c#5-1 d#5-1 e5-2 g#5-1 | c#6-2 a#5-1 f#5-2 g#5-1 | a5-1 g#5-1 e5-1 f#5-1 d#5-1 b4-1 | e5-2 e5-1 e5-2 r-1'
C = 'r-3 e5-1 a5-1 c#6-1 | b5-3 f#5-2 r-1 | r-3 d#5-1 g#5-1 b5-1 | a#5-2 f#5-1 d#5-2 r-1'
SK = [64, 66, 68, 71, 73, 76, 78, 80, 83, 85, 88] # E Fis Gis H Cis: babelki zawsze pasuja
def u_glebina():
    u = Utwor('15 Bąble', 168, 6, 40, poglos=2.7, ciemny=5200, ziarno=15, jasno=1.5)
    a1 = 'E | F#/E | E | B/D# | C#m | F#/A# | A | B'; a2 = 'E | F#/E | E | B/D# | C#m | G#m | A, B | E'; b = 'C#m | A | E | B | C#m | F# | A, B | E'; c = 'A | B/A | G#m7 | F#/A#, B'
    u.akordy(' | '.join(['E | F#/E | E | F#/E', a1, a2, b, c, a2]))
    u.tor('szklanka', 'szklanka', -19, .05, .34); u.tor('czelesta', 'czelesta', -24, -.2, .36); u.tor('akordeon', 'akordeon', -19.5, .12, .24); u.tor('harfa', 'harfa', -23, -.3, .3); u.tor('chor', 'chor', -26.5, 0, .45); u.tor('szklo', 'szklo', -27, .2, .45); u.tor('smyki', 'smyki', -28, .1, .35); u.tor('pod', 'akordeon', -30, -.25, .3)
    u.tor('bas', 'bas', -23.5, 0, .08); u.tor('glebia', 'burdon', -31, 0, .15); u.tor('marimba', 'marimba', -27, .35, .2); u.tor('pizz', 'pizz', -25, .3, .2); u.tor('babel', 'babel', -28, 0, .4); u.tor('fala', 'fala', -31, 0, .2)
    u.tor('serce', 'serce', -29.5, 0, .1); u.tor('beben', 'beben', -27.5, 0, .14); u.tor('bebenek', 'bebenek', -31, -.25, .25); u.tor('muszla', 'muszla', -38, .4, .15); u.tor('klocek', 'klocek', -33, -.45, .3)
    u.mel('szklanka', 4, A1, v=.72, leg=.97); u.mel('czelesta', 4, A1, v=.5, leg=.5, spr=False); u.mel('szklanka', 12, A2, v=.78, leg=.97); u.mel('czelesta', 12, A2, v=.55, leg=.5, spr=False)
    u.mel('akordeon', 20, B, v=.78, leg=.86); u.mel('czelesta', 28, C, v=.75, leg=.7); u.mel('szklo', 28, 'c#5-6 | d#5-6 | d#5-6 | c#5-3 d#5-2.5 r-.5', v=.6, leg=.95, spr=False)
    u.mel('szklanka', 32, A2, v=.82, leg=.97); u.mel('czelesta', 32, A2, v=.65, leg=.5, spr=False); u.mel('pod', 32, 'g#4-6 | a#4-3 c#5-3 | b4-3 g#4-3 | f#4-6 | e4-3 g#4-3 | g#4-3 b4-3 | a4-3 f#4-3 | g#4-4 r-2', v=.6, leg=.97, spr=False)
    fal = {(0, 1): '0 1 2 3 4 3', (1, 1): '0 1 2 3 4 5 6 5 4 3 2 -', (0, 2): '0 1 2 3 4 3', (1, 2): '0 1 2 3 4 - 2 3 4 5 4 -'}
    for t in range(40): # harfa: kazdy takt to jedna fala, w gore i z powrotem
        gesto = t < 4 or t >= 12; ile = len(u.ak[t]); w = fal[gesto, ile].split(); kr = .5 if gesto else 1; seg = 6 / ile
        for i, q in enumerate(w): # nuty gasna razem z akordem, wiec nic nie wisi nad nastepnym
            if q == '-': continue
            kl = u.a(t, i * kr)[1]; ton = [m for m in range(47, 90) if m % 12 in kl[:3]]; u.graj('harfa', t * 6 + i * kr, ton[int(q)], seg - .5 - (i * kr) % seg, (1.3 if t < 4 else 1) * (.42 + .26 * np.sin(np.pi * i / len(w)) + .1 * (i == 0)))
    u.tlo('chor', 0, 4, 54, 69, 3, .45); u.tlo('chor', 12, 8, 54, 69, 3, .55); u.tlo('chor', 28, 12, 54, 70, 3, .65); u.tlo('smyki', 32, 8, 52, 68, 3, .55)
    u.basy('bas', 0, 4, '0:r:4.5'); u.basy('bas', 4, 8, '0:r:2.7 3:5:2.4'); u.basy('bas', 12, 8, '0:r:1.8 2:r:.8 3:5:2.4'); u.basy('bas', 20, 8, '0:r:1.7 3:5:1.6 5:5:.7'); u.basy('bas', 28, 4, '0:r:2.8 3:r:2.6'); u.basy('bas', 32, 8, '0:r:1.8 2:8:.7 3:5:1.8 5:5:.7')
    for t in range(40):
        if not 20 <= t < 28: r = u.a(t)[0]; u.graj('glebia', t * 6, 33 + (r - 33) % 12, 5.8, .7)
        w = 'marimba' if 12 <= t < 20 or t >= 32 else 'pizz' if 20 <= t < 28 else None
        if w: [u.graj(w, t * 6 + q, m, .7, .6 if q in (2, 5) else .42) for q in ((2, 5) if w == 'marimba' else (1, 2, 4, 5)) for m in u.uklad(u.a(t, q)[1], 3, 56, 70)]
    u.rytm('serce', 0, 4, 'x.....', 1); u.rytm('serce', 4, 28, 'X..x..', 1); u.rytm('serce', 32, 8, 'X..x.o', 1); u.rytm('beben', 20, 8, 'X..x.. X..x.x', 1); u.rytm('beben', 32, 8, 'X..x.. X..xo.', 1)
    u.rytm('bebenek', 12, 8, '.....x ..o..x', 1); u.rytm('bebenek', 20, 8, '..x..x .ox.ox', 1); u.rytm('bebenek', 32, 8, '..x..x .ox.ox', 1); u.rytm('muszla', 4, 8, 'x..o..', 1); u.rytm('muszla', 12, 16, 'xooxoo', 1); u.rytm('muszla', 28, 4, 'x..o..', 1); u.rytm('muszla', 32, 8, 'xoxxox', 1); u.rytm('klocek', 20, 8, 'x..x.o', 1, m=70)
    for i, (t, q, n) in enumerate([(0, 3, 4), (1, 4, 5), (3, 2, 6), (5, 4.6, 4), (7, 4.6, 5), (11, 4.3, 5), (13, 4.6, 4), (15, 4.6, 5), (17, 4.6, 4), (19, 3, 7), (23, 4.4, 5), (27, 4.4, 5), (28, 0, 4), (29, 3.5, 5), (30, 0, 5), (31, 3.6, 7), (33, 4.6, 4), (35, 4.6, 5), (37, 4.6, 4), (39, 3, 7)]):
        b = t * 6 + q; p = i % 3
        for j in range(n): u.graj('babel', b % 240, SK[min(p + j, 10)], .3, .5 + .07 * j); b += .62 * .84 ** j
    for i, (t, dl) in enumerate([(-1, 15), (3, 14), (9, 14), (15, 13), (21, 12), (27, 16), (33, 14)]): u.graj('fala', (t * 6) % 240, 60 + i, dl, .8)
    return u
u_utwor = u_glebina
LEAD = [(4, 8, 'szklanka'), (12, 8, 'szklanka'), (20, 8, 'akordeon'), (28, 4, 'czelesta'), (32, 8, 'szklanka')]
WLASNE = [('szklanka', (59, 71, 85), .7), ('babel', (64, 76, 88), .2), ('muszla', (60,), .2), ('fala', (60, 61), 5)]
if __name__ == '__main__':
    import time; t = time.time(); u = u_glebina(); u.zmiksuj(); os.makedirs('wav', exist_ok=True); u.zapisz('wav/15.wav'); np.save('wav/15.npy', u.y.astype(np.float32)); print(u.opis, f'({time.time() - t:.0f}s)', u.n); [print('   ', q) for q in u.uwagi]
