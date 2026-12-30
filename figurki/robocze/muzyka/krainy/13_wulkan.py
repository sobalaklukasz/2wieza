import os, sys; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
# 13 Podłoga z lawy (Ogniste pola): f-moll, 126, trójkami 3+3+2. Melodia własna.
from silnik import *
import instr
from instr import hz, czas, adsr, konc, konc_st, _wib, TAU, SR, szum_pasmo

# ---------- nowe instrumenty ----------
def rog(m, d, v):
    """okrągły, miękki róg: trzech grajków, wyższe składowe otwierają się później i cichną pierwsze"""
    f = hz(m); D = d + .36; t = czas(D); e = adsr(len(t), .04, .3, .86, .075, d); L = np.zeros(len(t)); R = np.zeros(len(t)); jas = 1000 + 750 * v
    for q, (det, pan) in enumerate([(1.0, .5), (1.0015, .15), (.9985, .85)]):
        ph = np.cumsum(f * det * _wib(t, 4.6 + .35 * q, .0024, .3, m * 5 + q) * (1 - .006 * np.exp(-t / .03))) / SR; s = np.zeros(len(t))
        for k in range(1, 26):
            fk = f * k
            if fk > 5200: break
            a = 1 / k ** .7 / (1 + (fk / jas) ** 3.6) * (1 + .5 * np.exp(-((fk - 440) / 190) ** 2) + .55 * np.exp(-((fk - 1020) / 260) ** 2))
            if a < .0015: continue
            otw = np.sin(np.minimum(t / (.022 + .007 * k), 1) * np.pi / 2) ** 2 * (1 if k == 1 else .72 + .28 * np.exp(-t / .3)); s += a * otw * np.sin(TAU * k * ph + k * .6 + q)
        L += s * np.cos(pan * np.pi / 2); R += s * np.sin(pan * np.pi / 2)
    od = szum_pasmo(len(t), f * 1.2, f * 3, m) * np.exp(-t / .05) * .05; return konc_st(np.stack([L + od, R + od], 1) * e[:, None] * .22 * (.7 + .3 * v), 40)

def kamien(m, d, v):
    """puknięcie w kamienną płytkę"""
    f = hz(m); t = czas(.24); y = np.sin(TAU * f * t) * np.exp(-t / .03) + .55 * np.sin(TAU * f * 1.63 * t + 1) * np.exp(-t / .02) + .25 * np.sin(TAU * f * 2.41 * t + 2) * np.exp(-t / .012)
    y += szum_pasmo(len(t), 400, 1700, int(m)) * np.exp(-t / .012) * .5 * v; return konc(y * np.minimum(t / .002, 1) * .4, 30)

def bulgot(m, d, v):
    """bąbel w gęstej lawie: krótki ton, który podjeżdża do góry"""
    f = hz(m); t = czas(.36); ph = np.cumsum(f * (1 + .6 * (1 - np.exp(-t / .05)))) / SR
    return konc((np.sin(TAU * ph) + .22 * np.sin(TAU * 2 * ph + .5)) * np.minimum(t / .008, 1) * np.exp(-t / .06) * .45, 60)

instr.I.update(rog=rog, kamien=kamien, bulgot=bulgot)
NOWE = ['rog', 'kamien', 'bulgot']; PERK = ('kamien', 'bulgot'); KROTKIE = ()

def u_wulkan():
    u = Utwor('13 Podłoga z lawy', 126, 4, 44, poglos=1.3, ciemny=4200, ziarno=13)
    A1 = 'Fm | Eb | Db | Ab/C | Bbm | Fm | Db, Eb | C'; A2 = 'Fm | Eb | Db | Ab/C | Bbm | Fm/C | Db, C7 | Fm'
    B = 'Ab | Db | Ab | Eb | Fm | Db | Bb7 | Eb7'; M = 'Db | Eb | Gb | C7'
    u.akordy(' | '.join(['Fm | Fm | Bbm | C', A1, A2, B, M, A2, 'Db | Eb | Db | C7']))
    u.tor('rog', 'rog', -18.5, .05, .26); u.tor('skok', 'pizz', -19, -.12, .22); u.tor('skok2', 'marimba', -23, .15, .22)
    u.tor('babel', 'marimba', -25, .4, .22); u.tor('babel2', 'cymbaly', -28, -.4, .22); u.tor('smyki', 'smyki', -23, -.15, .32); u.tor('kontra', 'smyki', -25.5, .2, .34); u.tor('tlo', 'smyki', -29, 0, .35)
    u.tor('nisko', 'spicc', -24.5, -.12, .12); u.tor('siekane', 'spicc', -28, .3, .2); u.tor('bas', 'bas', -23.5, 0, .06)
    u.tor('taiko', 'taiko', -25.5, 0, .2); u.tor('beben', 'beben', -28, -.2, .14); u.tor('bebenek', 'bebenek', -29, .28, .18); u.tor('kamien', 'kamien', -29, -.35, .25); u.tor('kamien2', 'kamien', -30, .38, .25); u.tor('bulgot', 'bulgot', -29, .45, .35); u.tor('bulgot2', 'bulgot', -29, -.5, .35); u.tor('klask', 'klask', -33, .1, .25); u.tor('grzech', 'grzech', -42, -.3, .1)
    # --- melodia ---
    p = 'f4-1 ab4-.5 c5-1.5 r-.5 c5-.5 | eb5-1.5 db5-.5 bb4-1 g4-1 | '
    a1 = p + 'ab4-1 db5-.5 f5-1.5 eb5-.5 db5-.5 | c5-3 r-1 | f4-1 bb4-.5 db5-1.5 r-.5 db5-.5 | c5-1.5 bb4-.5 ab4-1 f4-1 | ab4-1 f4-.5 ab4-.5 bb4-1 g4-.5 bb4-.5 | c5-2 g4-1 r-1'
    a2 = p + 'ab4-1 db5-.5 f5-1.5 ab5-.5 f5-.5 | eb5-3 r-1 | f5-1.5 eb5-.5 db5-1 bb4-1 | ab4-1 c5-.5 f5-1.5 r-1 | f5-1 db5-.5 ab4-.5 g4-1 e4-1 | f4-3 r-1'
    b = 'ab4-.5 r-.5 c5-.5 r-.5 eb5-.5 c5-.5 r-.5 eb5-.5 | f5-1 r-.5 db5-.5 ab4-.5 r-.5 db5-1 | c5-.5 r-.5 eb5-.5 r-.5 ab5-.5 eb5-.5 r-.5 ab5-.5 | g5-1 r-.5 eb5-.5 bb4-1 r-1 | c5-.5 r-.5 f5-.5 r-.5 ab5-.5 f5-.5 r-.5 ab5-.5 | ab5-1 f5-.5 db5-.5 f5-1 r-1 | d5-.5 r-.5 f5-.5 r-.5 ab5-.5 f5-.5 d5-.5 f5-.5 | g5-1 eb5-.5 db5-.5 bb4-1 r-1'
    c = 'ab4-1 db5-.5 f5-1.5 r-1 | bb4-1 eb5-.5 g5-1.5 r-1 | db5-1 gb5-.5 bb5-1.5 ab5-.5 gb5-.5 | g5-1.5 e5-.5 c5-1 r-1'
    u.mel('rog', 4, a1, v=.72, leg=.94); u.mel('rog', 12, a2, v=.76, leg=.94); u.mel('skok', 20, b, v=.85, leg=.8); u.mel('skok2', 20, b, v=.7, spr=False); u.mel('rog', 28, c, v=.82, leg=.94); u.mel('rog', 32, a2, v=.9, leg=.94); u.mel('smyki', 32, a2, v=.75, leg=.98, spr=False)
    # drugi głos pod tematem, potem długie nuty pod skakaniem
    k = 'ab3-2 c4-2 | bb3-3 g3-1 | f3-2 ab3-2 | c4-2 ab3-2 | bb3-2 db4-2 | c4-2 ab3-2 | ab3-2 g3-2 | ab3-3 r-1'
    u.mel('kontra', 12, k, v=.65, leg=1); u.mel('kontra', 20, 'c4-3 eb4-1 | db4-3 r-1 | c4-3 eb4-1 | bb3-3 r-1 | c4-3 ab3-1 | db4-3 r-1 | d4-2 bb3-2 | db4-2 bb3-1 r-1', v=.55, leg=1); u.mel('kontra', 32, k, v=.72, leg=1)
    # echo skoku w pauzach rogu
    u.mel('skok', 28, 'r-3 ab5-.5 f5-.5 | r-3 bb5-.5 g5-.5 | r-4 | r-3 bb4-.5 g4-.5 | r-4 | r-4 | r-4 | r-3 eb5-.5 c5-.5 | r-4 | r-3 ab5-.5 f5-.5 | r-4 | r-3 c5-.5 ab4-.5', v=.7, leg=.8, spr=False); u.mel('skok', 40, 'ab4-.5 r-.5 db5-.5 r-.5 f5-.5 db5-.5 r-1 | bb4-.5 r-.5 eb5-.5 r-.5 g5-.5 eb5-.5 r-1 | ab4-.5 r-.5 db5-.5 r-.5 f5-.5 db5-.5 r-.5 f5-.5 | e5-.5 r-.5 c5-.5 r-.5 g4-.5 r-1.5', v=.75, leg=.8); u.mel('skok', 0, 'r-4 | r-2 c5-.5 ab4-.5 r-1 | r-4 | r-2 c5-.5 g4-.5 r-1', v=.75, leg=.8, spr=False)
    # --- bąbelki: szybkie szesnastki z przerwami, co osiem taktów inny wzór ---
    [u.arp('babel', o, i, '0 1 2 - - - 1 2 3 - - - 3 2 - - - - 1 2 3 - - - 2 3 4 - - - 4 3', .25, 56, 80, 5, w) for o, i, w in ((0, 4, .68), (4, 8, .55))]; u.arp('babel', 12, 8, '0 2 1 - 3 - 1 3 2 - 4 - 3 2 - -', .25, 56, 80, 5, .5)
    u.arp('babel2', 20, 8, '- - - - - - 4 3 - - - - - - 3 4', .25, 60, 84, 5, .5); u.arp('babel', 28, 4, '0 1 2 - 1 2 3 - 2 3 4 - 3 4 - -', .25, 56, 80, 5, .55)
    u.arp('babel2', 32, 8, '0 1 2 - - - 1 2 3 - - - 4 3 2 -', .25, 60, 84, 5, .5); u.arp('babel', 40, 4, '0 1 2 - - - 1 2 3 - - - 3 2 - -', .25, 56, 80, 5, .5)
    # --- niski napęd 3+3+2 ---
    for t in range(44):
        r = 36 + u.a(t)[0] % 12; r = r if r < 47 else r - 12
        for i, dt, v in [(0, 0, .9), (1.5, 0, .7), (3, 7 if t % 2 == 0 else 12, .75)] + ([(3.5, 0, .5)] if t % 2 else []):
            ba, kl, q = u.a(t, i); r = 36 + ba; r = r if r < 47 else r - 12
            if dt == 7: r = 36 + (q + 7) % 12
            elif dt == 12: r += 12 if r + 12 <= 53 else 0
            u.graj('nisko', t * 4 + i, r, .3, v)
        if t >= 12 and not 28 <= t < 30: # krótkie akordy między krokami
            for i in ((1, 2.5)): [u.graj('siekane', t * 4 + i, m, .3, .6) for m in u.uklad(u.a(t, i)[1][:4], 3, 56, 69)]
    [u.basy('bas', t, 1, '0:r:1.3 1.5:r:1.2 3:5:.8' if len(u.ak[t]) == 1 else '0:r:1.3 1.5:r:.4 2:r:.9 3:5:.8') for t in list(range(2, 20)) + list(range(28, 40))]; u.basy('bas', 20, 8, '0:r:.7 1:8:.4 2:5:.7 3:8:.4'); u.basy('bas', 40, 4, '0:r:2.8')
    u.tlo('tlo', 20, 20, 55, 69, 3, .5)
    # --- bębny ---
    u.rytm('taiko', 0, 4, 'X..x..x. X..x..o.'); u.rytm('taiko', 4, 16, 'X..x..x. X..x..xo'); u.rytm('taiko', 20, 8, 'X....... x.....o.'); u.rytm('taiko', 28, 4, 'X..x..x. X..x..x. X..x..x. X.x.xxxx'); u.rytm('taiko', 32, 8, 'X..x..xo X.ox..x. X..x..xo X..x.oxx'); u.rytm('taiko', 40, 4, 'X..x..o. X.....o.')
    u.rytm('beben', 12, 8, '..o...x. ..o..ox.'); u.rytm('beben', 20, 8, '..x...x. ..x..ox.'); u.rytm('beben', 32, 8, '..x...x. ..x..ox.')
    u.rytm('bebenek', 4, 8, '......o.o....... ......o.o...o.o.', krok=.25); u.rytm('bebenek', 12, 8, '..o...o.x...o.o. ..o...o.x...x.oo', krok=.25); u.rytm('bebenek', 28, 12, '..o...o.x...o.o. ..o...o.x...x.oo', krok=.25)
    u.rytm('kamien', 0, 44, '.......x.o...... ..........x.....', m=69); u.rytm('kamien2', 20, 12, '..x...x...x...x. ..x...x...o.x...', krok=.25, m=74); u.rytm('klask', 32, 8, '..x...x.'); u.rytm('grzech', 12, 28, '.x.x.x.x')
    for i, (b, m) in enumerate([(2.5, 55), (6.5, 50), (13.5, 57), (31.25, 52), (47.25, 56), (63.5, 51), (79.25, 57), (92.5, 53), (103.25, 58), (111.25, 55), (123.5, 50), (143.25, 56), (159.25, 52), (163.5, 57), (167.25, 51), (170.5, 55), (174.5, 58)]): q = 'bulgot' if i % 2 else 'bulgot2'; u.graj(q, b, m, .3, .7); u.graj(q, b + .25, m + 4, .3, .45)
    return u

NR = 13; UTWOR = u_wulkan; PROW = [(4, 20, 'rog'), (20, 28, 'skok'), (28, 40, 'rog')]; DUBEL = {('skok2', 20), ('smyki', 28)}
if __name__ == '__main__':
    import ocena
    u = u_wulkan(); u._f = u_wulkan; u.zmiksuj(); print(u.opis); [print('  ', q) for q in u.uwagi]
    os.makedirs('wav', exist_ok=True); u.zapisz(f'wav/{NR}.wav'); np.save(f'wav/{NR}.npy', u.y.astype(np.float32))
    print('== slyszalnosc (sam prowadzacy)'); ocena.slychac(u, PROW); print('== slyszalnosc (z dublem)'); ocena.slychac(u, PROW, DUBEL)
    for od, do in [(0, 4), (4, 12), (12, 20), (20, 28), (28, 32), (32, 40), (40, 44)]: ocena.warstwy(u, od, do, 150, 1500)
    ocena.warstwy(u, 0, 44, 2500, 10000); ocena.warstwy(u, 0, 44, 35, 160)
