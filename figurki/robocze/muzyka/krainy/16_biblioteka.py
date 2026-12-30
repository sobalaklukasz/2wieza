import os, sys; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
# 16 Z książki do książki (Zaczarowana biblioteka): cis-moll <-> g-moll, 112, skradający się swing. Melodia własna.
# Pomysł: Gis7 i D7 mają dwa wspólne dźwięki (his=c i fis). Melodia staje na nich, bas przeskakuje, i ta sama fraza
# wychodzi z drugiej książki o tryton dalej. Potem droga powrotna krok po kroku, od półki do półki (koło kwintowe).
from silnik import *
import instr
from instr import hz, czas, adsr, konc, tlum, TAU, SR, szum_pasmo

# ---------- nowe instrumenty ----------
def klawesyn(m, d, v):
    """mały, ciepły klawesyn: dwa rzędy strun (drugi oktawę wyżej, ciszej), tłumik po puszczeniu klawisza"""
    f = hz(m); t = czas(min(2.4, 1.0 + d)); y = np.zeros(len(t))
    for okt, gl in ((1, 1), (2, .3)):
        g = f * okt
        for k in range(1, 40):
            fk = g * k * np.sqrt(1 + .00003 * k * k)
            if fk > 7000: break
            a = abs(np.sin(np.pi * k * .13)) / k ** .6 / (1 + (fk / (1600 + 450 * v)) ** 4.2) * gl * (1.7 if k == 1 else 1)
            if a < .001: continue
            y += a * np.exp(-t / (1.0 / (1 + .17 * (k - 1)) * (262 / g) ** .3)) * np.sin(TAU * fk * t + k * 1.3)
    k = int(.01 * SR); y[:k] += szum_pasmo(k, 900, 2800, m) * np.linspace(1, 0, k) ** 2 * .22 * v; a = int(.0025 * SR); y[:a] *= np.linspace(0, 1, a); return konc(tlum(y, d + .03, .075) * .5, 60)

def kartka(m, d, v):
    """przewracana kartka: szelest, który przesuwa się w górę i lekko furkocze"""
    t = czas(.34); y = np.zeros(len(t))
    for lo, hi, s, sz, w in ((450, 1100, .09, .05, .9), (800, 1900, .15, .055, 1), (1300, 2900, .21, .05, .6), (2600, 5600, .22, .045, .16)): y += szum_pasmo(len(t), lo, hi, int(m) * 3 + int(lo)) * np.exp(-((t - s) / sz) ** 2) * w
    fr = np.cumsum(52 - 70 * t) / SR; return konc(y * (1 + .45 * np.sin(TAU * fr)) * np.minimum(t / .02, 1) * .3, 50)

def olowek(m, d, v):
    """stuknięcie ołówkiem w stół"""
    t = czas(.11); s = 1 + .012 * (int(m) - 60); return konc((np.sin(TAU * 940 * s * t) * np.exp(-t / .014) + .5 * np.sin(TAU * 1530 * s * t + 1) * np.exp(-t / .009) + szum_pasmo(len(t), 700, 2300, 77) * np.exp(-t / .006) * .5) * np.minimum(t / .002, 1) * .4, 20)

def gryzmol(m, d, v):
    """trzy krótkie pociągnięcia ołówka po papierze"""
    t = czas(.27); e = sum(w * np.exp(-((t - s) / .019) ** 2) for s, w in ((.04, .8), (.115, 1), (.185, .65))); return konc(szum_pasmo(len(t), 900, 2600, int(m) + 9) * e * np.minimum(t / .01, 1) * .3, 30)

def ksiazka(m, d, v):
    """gruba książka zamknięta dłonią: miękkie bum i odrobina papieru"""
    t = czas(.45); ph = np.cumsum(82 * (1 + .5 * np.exp(-t / .03))) / SR; return konc((np.sin(TAU * ph) * np.exp(-t / .1) + .4 * np.sin(TAU * 2.1 * ph + .4) * np.exp(-t / .05) + szum_pasmo(len(t), 220, 900, 15) * np.exp(-t / .025) * .5 * v) * np.minimum(t / .003, 1) * .7, 60)

instr.I.update(klawesyn=klawesyn, kartka=kartka, olowek=olowek, gryzmol=gryzmol, ksiazka=ksiazka)
NOWE = ['klawesyn', 'kartka', 'olowek', 'gryzmol', 'ksiazka']; PERK = ('kartka', 'olowek', 'gryzmol', 'ksiazka'); KROTKIE = ('klawesyn',)

def u_biblioteka():
    u = Utwor('16 Z książki do książki', 112, 4, 40, swing=.6, poglos=1.2, ciemny=4200, ziarno=16)
    A1 = 'C#m | F#m | A | G#7, D7 | Gm | Cm | Eb | D7, G#7'; A2 = 'C#m | F#m | A | G#7, D7 | Gm | Cm | D7 | Gm'
    B = 'Gm/Bb | F#7/A# | Bm | E7/G# | A | D#m7b5 | G#7 | C#m'; A3 = 'C#m | F#m | A | G#7, D7 | Gm | Cm | D7, G#7 | C#m'
    u.akordy(' | '.join(['C#m | C#m | A | G#7', A1, A2, B, A3, 'A | E | F#m | G#7']))
    u.tor('klawesyn', 'klawesyn', -19, -.12, .2); u.tor('klarnet', 'klarnet', -19, .12, .24); u.tor('czelesta', 'czelesta', -20, .2, .3); u.tor('dol', 'klarnet', -25, .25, .22)
    u.tor('zegar', 'klawesyn', -25.5, -.4, .22); u.tor('pizz', 'pizz', -25, .38, .2); u.tor('bas', 'bas', -21.5, 0, .06); u.tor('blysk', 'czelesta', -27.5, .45, .4); u.tor('tlo', 'smyki', -28.5, 0, .35)
    u.tor('miotla', 'miotla', -43, .2, .12); u.tor('ksiazka', 'ksiazka', -26, 0, .12); u.tor('olowek', 'olowek', -31, .3, .22); u.tor('gryzmol', 'gryzmol', -33.5, -.3, .18); u.tor('kartka', 'kartka', -29, -.5, .3); u.tor('kartka2', 'kartka', -29, .5, .3)
    # --- melodia ---
    x = 'e5-.5 r-.5 e5-.5 d#5-.5 c#5-1 r-.5 g#4-.5 | a4-.5 r-.5 a4-.5 c#5-.5 f#5-1 r-1 | e5-.5 r-.5 e5-.5 c#5-.5 a5-1 f#5-.5 e5-.5 | '
    drzwi = 'f#5-.5 d#5-.5 c5-1 c5-.5 f#5-.5 a5-1 | '; y = 'bb5-.5 r-.5 bb5-.5 a5-.5 g5-1 r-.5 d5-.5 | eb5-.5 r-.5 eb5-.5 g5-.5 c6-1 r-1 | '; zpow = 'c6-.5 a5-.5 f#5-1 f#5-.5 c5-.5 d#5-1'
    a1 = x + drzwi + y + 'bb5-.5 r-.5 bb5-.5 g5-.5 eb5-1 g5-.5 bb5-.5 | ' + zpow
    a2 = x + 'f#5-.5 d#5-.5 c5-1 c5-.5 f#4-.5 a4-1 | bb4-.5 r-.5 bb4-.5 a4-.5 g4-1 r-1 | c5-.5 r-.5 c5-.5 eb5-.5 g5-1 eb5-.5 c5-.5 | a4-.5 r-.5 a4-.5 c5-.5 f#5-1 a5-.5 f#5-.5 | g5-2 r-2'
    a3 = x + drzwi + y + zpow + ' | c#5-2 r-2'
    u.mel('klawesyn', 4, a1, v=.75, leg=.85); u.mel('klarnet', 12, a2, v=.75, leg=.9); u.mel('klawesyn', 28, a3, v=.85, leg=.85); u.mel('dol', 28, a3, okt=-1, v=.7, leg=.85, spr=False)
    u.mel('czelesta', 20, 'bb4-1.5 d5-.5 g5-1.5 r-.5 | f#5-1.5 e5-.5 c#5-1 a#4-.5 r-.5', v=.75); u.mel('klarnet', 22, 'b4-1.5 d5-.5 f#5-2 | e5-1.5 d5-.5 b4-1 g#4-.5 r-.5', v=.72, leg=.97)
    u.mel('czelesta', 24, 'a4-1.5 c#5-.5 e5-1 a5-1 | a5-1.5 f#5-.5 d#5-1 c#5-.5 r-.5', v=.78); u.mel('klarnet', 26, 'c5-1 d#5-.5 f#5-.5 g#5-1.5 f#5-.5 | e5-1.5 d#5-.5 c#5-1 r-1', v=.78, leg=.97); u.mel('czelesta', 26, 'c5-1 d#5-.5 f#5-.5 g#5-1.5 f#5-.5 | e5-1 r-1 c#5-1 r-1', v=.6)
    u.mel('czelesta', 36, 'r-1 e5-.5 c#5-.5 a5-1 r-1 | r-1 g#5-.5 e5-.5 b4-1 r-1 | r-1 a4-.5 c#5-.5 f#5-1 r-1 | r-1 f#5-.5 d#5-.5 c5-1 r-1', v=.75)
    # wspólne dźwięki obu książek świecą nad drzwiami
    for t in (7, 11, 15, 31, 34): u.graj('blysk', t * 4 + 1, 78, 2.6, .6); u.graj('blysk', t * 4 + 1.5, 84, 2.1, .55)
    u.mel('dol', 0, 'r-4 | r-2 e4-.5 d#4-.5 c#4-1 | r-4 | r-2 d#4-.5 f#4-.5 g#4-1', v=.6, leg=.8, spr=False)
    # --- przygrywka ---
    u.arp('zegar', 0, 4, '0 2 1 3 2 4 1 3', .5, 49, 73, 5, .65, dl=.45); u.arp('zegar', 12, 8, '0 2 1 3 2 4 1 3', .5, 49, 73, 5, .6, dl=.45); u.arp('zegar', 20, 8, '0 1 2 3 4 3 2 1', .5, 47, 71, 5, .6, dl=.9); u.arp('zegar', 28, 12, '- 2 1 - 3 - 1 2', .5, 47, 66, 4, .6, dl=.45)
    for t in range(40):
        l = u.ak[t]
        for b, n, v in ([(1, 3, .6), (3, 3, .6)] + ([(2.5, 2, .4)] if t % 2 and t >= 12 else [])) if not 20 <= t < 28 else [(1, 3, .5), (2, 3, .4)]: [u.graj('pizz', t * 4 + b, m, .35, v) for m in u.uklad(u.a(t, b)[1][:4], n, 55, 69)]
        if len(l) == 2: wz = '0:r:.9 1.5:r:.35 2:r:.9 3:5:.8'
        elif 20 <= t < 28: wz = '0:r:1.4 1.5:5:.4 2:8:.9 3:%s:.8' % ('l' if t == 26 else '5')
        else: wz = ['0:r:1.3 1.5:5:.4 2:r:.8 3:5:.8', '0:r:.9 1:5:.4 2:8:.8 3:5:.4 3.5:r:.4'][t % 2]
        if (u.a(t)[0] - 1) % 12 >= 8: wz = wz.replace('2:8:', '2:r:') # wysoki bas nie skacze jeszcze wyżej
        u.basy('bas', t, 1, wz, lo=37, v=.8)
    u.tlo('tlo', 20, 8, 54, 68, 3, .5); u.tlo('tlo', 28, 8, 49, 62, 3, .5)
    # --- papier i ołówek ---
    u.rytm('miotla', 12, 24, '.x.o.x.x'); 
    u.rytm('ksiazka', 0, 4, 'X....... X....o..'); u.rytm('ksiazka', 4, 16, 'X....o.. X..o.x..'); u.rytm('ksiazka', 20, 8, 'X....... x....o..'); u.rytm('ksiazka', 28, 8, 'X..o.x.. X..o.xo.'); u.rytm('ksiazka', 36, 4, 'X....... X....o..')
    u.rytm('olowek', 0, 12, '..x...x. ..x..ox.'); u.rytm('olowek', 12, 8, '..x..ox. o.x..oxo'); u.rytm('olowek', 20, 8, '......x. ....o.x.'); u.rytm('olowek', 28, 8, '..x..ox. o.x.ooxo'); u.rytm('olowek', 36, 4, '..x...x. ..x..ox.')
    u.rytm('gryzmol', 12, 8, '....x... ....x..o', m=61); u.rytm('gryzmol', 28, 8, '....x..o ....x.o.', m=63)
    for t in range(1, 40, 2): u.graj('kartka' if t % 4 == 1 else 'kartka2', t * 4 + 3.4, 60 + t % 5, .3, .7)
    for t in (7, 11, 15, 31, 34): [u.graj('kartka' if i % 2 else 'kartka2', t * 4 + 1.45 + i * .2, 60 + i, .3, .6 + .1 * i) for i in range(3)]
    return u

NR = 16; UTWOR = u_biblioteka; PROW = [(4, 12, 'klawesyn'), (12, 20, 'klarnet'), (20, 22, 'czelesta'), (22, 24, 'klarnet'), (24, 26, 'czelesta'), (26, 28, 'klarnet'), (28, 36, 'klawesyn'), (36, 40, 'czelesta')]; DUBEL = {('czelesta', 26), ('dol', 28)}
if __name__ == '__main__':
    import ocena
    u = u_biblioteka(); u._f = u_biblioteka; u.zmiksuj(); print(u.opis); [print('  ', q) for q in u.uwagi]
    os.makedirs('wav', exist_ok=True); u.zapisz(f'wav/{NR}.wav'); np.save(f'wav/{NR}.npy', u.y.astype(np.float32))
    print('== slyszalnosc (sam prowadzacy)'); ocena.slychac(u, PROW); print('== slyszalnosc (z dublem)'); ocena.slychac(u, PROW, DUBEL)
    for od, do in [(0, 4), (4, 12), (12, 20), (20, 28), (28, 36), (36, 40)]: ocena.warstwy(u, od, do, 150, 1500)
    ocena.warstwy(u, 0, 40, 2500, 10000); ocena.warstwy(u, 0, 40, 35, 160)
