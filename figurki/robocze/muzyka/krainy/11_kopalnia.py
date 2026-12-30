import os, sys; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
from silnik import *
from instr import konc, konc_st, czas, hz, adsr, TAU

# ---------- własne instrumenty ----------
def _brzegi(y, ms_a=2.5, ms_z=20):
    """łagodny początek i koniec, bez składowej stałej"""
    n = len(y); a = int(ms_a / 1000 * SR); z = int(ms_z / 1000 * SR); y = y - np.sum(y * np.hanning(n)) / np.sum(np.hanning(n)) * np.hanning(n) * 0
    y[:a] *= .5 - .5 * np.cos(np.pi * np.arange(a) / a); y[-z:] *= .5 + .5 * np.cos(np.pi * np.arange(z) / z); return y

def kilof(m, d, v):
    """kilof o skałę z rudą: krótki, ciepły brzęk (drgania pręta 1 : 2,76 : 5,4) i stuknięcie kamienia"""
    f = hz(m); t = czas(.55); y = np.zeros(len(t))
    for r, a, tl in [(1, 1, .13), (1.004, .5, .1), (2.756, .5, .06), (5.404, .16, .025)]:
        if f * r < 9000: y += a * np.exp(-t / tl) * np.sin(TAU * f * r * t + r)
    y += .5 * np.exp(-t / .022) * np.sin(TAU * 262 * t)
    k = int(.03 * SR); y[:k] += szum_pasmo(k, 500, 2600, 77) * np.exp(-np.arange(k) / SR / .006) * .8 * (.5 + .5 * v)
    return _brzegi(y * .4, 2.2, 60)

def szyna(m, d, v):
    """stuk koła na łączeniu szyn: żelazo na drewnie"""
    f = hz(m); t = czas(.22); y = np.zeros(len(t))
    for r, a, tl in [(1, 1, .03), (2.32, .75, .022), (3.9, .4, .015), (6.1, .2, .01)]: y += a * np.exp(-t / tl) * np.sin(TAU * f * r * t + r)
    k = int(.04 * SR); y[:k] += szum_pasmo(k, 500, 2300, 78) * np.exp(-np.arange(k) / SR / .009) * .7 * (.4 + .6 * v)
    return _brzegi(y * .4, 2.2, 40)

def sapanie(m, d, v):
    """sapnięcie: miękki szum w środku pasma"""
    t = czas(.26); n = len(t); e = np.minimum(t / .016, 1) ** 2 * np.exp(-np.maximum(t - .016, 0) / .042)
    return _brzegi(szum_pasmo(n, 420, 2100, 80 + int(m) % 5) * e * .3, 2.5, 60)

I.update(kilof=kilof, szyna=szyna, sapanie=sapanie)

# ---------- melodia ----------
A0 = 'g4-1 r-.5 bb4-.5 d5-.5 bb4-.5 g4-1 | c5-1 r-.5 a4-.5 bb4-.5 a4-.5 g4-1'
A1 = 'eb5-1 r-.5 d5-.5 c5-.5 bb4-.5 g4-1 | a4-.5 bb4-.5 c5-.5 a4-.5 d5-1 r-1'
A2 = 'g4-1 r-.5 bb4-.5 d5-.5 eb5-.5 d5-1 | f5-1 r-.5 eb5-.5 d5-.5 c5-.5 bb4-1'
A3 = 'g4-1 r-.5 a4-.5 bb4-.5 d5-.5 g5-1 | f5-1 r-.5 g5-.5 f5-.5 d5-.5 bb4-1'
K1 = 'g5-1 eb5-.5 c5-.5 d5-.5 c5-.5 a4-1 | g4-1 d4-.5 d4-.5 g4-1 r-1'
K2 = 'c5-.5 eb5-.5 g5-1 a5-.5 g5-.5 f#5-1 | g5-1 d5-.5 d5-.5 g5-1 r-1'
K3 = 'c5-.5 eb5-.5 g5-1 a5-.5 bb5-.5 a5-.5 f#5-.5 | g5-1 d5-.5 d5-.5 g4-1 r-1'
B = 'f5-1.5 d5-.5 bb5-1 a5-.5 g5-.5 | a5-1.5 f5-.5 c5-1 r-1 | g5-1.5 a5-.5 bb5-1 g5-.5 d5-.5 | f#5-2 a5-1 r-1 | g5-1 bb5-1 g5-.5 f5-.5 eb5-1 | f5-1 d5-.5 bb4-.5 d5-1 r-1 | eb5-1.5 d5-.5 c5-2 | d5-1.5 c5-.5 a4-1 r-1'
D1 = 'r-4 | r-4 | r-4 | r-4 | r-4 | r-4 | g4-1 c5-1 c5-.5 bb4-.5 a4-1 | bb4-1 g4-.5 g4-.5 bb4-1 r-1'
D2 = 'd4-1 r-.5 g4-.5 bb4-.5 g4-.5 d4-1 | e4-1 r-.5 f4-.5 g4-.5 f4-.5 e4-1 | bb4-1 r-.5 bb4-.5 g4-.5 g4-.5 eb4-1 | f#4-.5 g4-.5 a4-.5 f#4-.5 a4-1 r-1 | d4-1 r-.5 f4-.5 g4-.5 bb4-.5 d5-1 | d5-1 r-.5 d5-.5 d5-.5 bb4-.5 f4-1 | eb4-1 c5-1 c5-.5 d5-.5 c5-.5 a4-.5 | bb4-1 g4-.5 g4-.5 d4-1 r-1'
P2 = 'r-4 | r-4'
PROWADZI = [('klarnet', 4, 24), ('akordeon', 4, 24), ('akordeon', 20, 8), ('klarnet', 28, 8)]
MELODIA = [(4, ' | '.join([A0, A1, A2, K1])), (12, ' | '.join([A0, A1, A2, K2])), (20, B), (28, ' | '.join([A0, A1, A3, K3]))]

def _w_chwili(czesci):
    """co śpiewa dany głos w danej chwili: (takt, bit) -> klasa dźwięku"""
    o = {}
    for od, t in czesci:
        for i, takt in enumerate(t.split('|')):
            b = 0
            for tok in takt.split():
                n, d = tok.rsplit('-', 1); d = float(d)
                if n != 'r':
                    for q in range(int(round(d * 4))): o.setdefault((od + i, b + q / 4), set()).add(midi(n) % 12)
                b += d
    return o
SPIEW = _w_chwili(MELODIA + [(12, D1), (28, D2)])
def czyste(u, t, b):
    """dźwięki akordu bez tych, które stoją pół tonu od śpiewanej właśnie nuty"""
    s = SPIEW.get((t, b), set()); kl = u.a(t, b)[1]; k = [q for q in kl if not any((q - x) % 12 in (1, 11) for x in s)]; return k if len(k) >= 2 else kl

def u_kopalnia(): # Wózek na torach: skoczna pieśń górnicza na turkocie wagonika, g-moll
    u = Utwor('11 Wózek na torach', 108, 4, 36, poglos=1.25, ciemny=4600, ziarno=11, jasno=-3.5)
    A = 'Gm | C | Eb | D7 | Gm | Bb | Cm, D7 | Gm'; Bh = 'Bb | F | Gm | D | Eb | Bb | Cm | D7'
    u.akordy(' | '.join(['Gm | C | Eb | D7', A, A, Bh, A]))
    u.tor('klarnet', 'klarnet', -19, .08, .24); u.tor('akordeon', 'akordeon', -19.5, -.14, .22); u.tor('drugi', 'akordeon', -26.5, .3, .25); u.tor('lutnia', 'lutnia', -25, -.38, .18); u.tor('brzdek', 'lutnia', -26, .34, .18); u.tor('pizz', 'pizz', -28, .4, .2)
    u.tor('bas', 'bas', -21.5, 0, .06); u.tor('smyki', 'smyki', -27.5, .05, .35)
    u.tor('kilof', 'kilof', -28, .3, .4); u.tor('szyna', 'szyna', -25.5, -.18, .16); u.tor('sapanie', 'sapanie', -34, .12, .14); u.tor('beben', 'beben', -25.5, 0, .12); u.tor('bebenek', 'bebenek', -29.5, -.3, .18); u.tor('grzech', 'grzech', -39, .45, .12); u.tor('talerz', 'talerz', -36, .1, .25)
    # pierwszy głos: klarnet woła, akordeon odpowiada
    u.mel('klarnet', 4, f'{A0} | {P2} | {A2} | {K1}', v=.74, leg=.86); u.mel('akordeon', 6, A1, v=.72, leg=.84)
    u.mel('klarnet', 12, f'{A0} | {P2} | {A2} | {K2}', v=.78, leg=.86); u.mel('akordeon', 14, A1, v=.76, leg=.84); u.mel('brzdek', 12, f'{A0} | {A1} | {A2} | {K2}', v=.7, spr=False)
    u.mel('akordeon', 20, B, v=.8, leg=.93)
    u.mel('klarnet', 28, f'{A0} | {A1} | {A3} | {K3}', v=.82, leg=.86); u.mel('brzdek', 28, f'{A0} | {A1} | {A3} | {K3}', v=.72, spr=False)
    # drugi głos i dopowiedzenia
    u.mel('drugi', 12, D1, v=.7, leg=.84, spr=False)
    u.mel('drugi', 28, D2, v=.75, leg=.84, spr=False)
    u.mel('lutnia', 0, 'r-1 r-.5 bb4-.5 d5-.5 bb4-.5 g4-1 | r-1 r-.5 a4-.5 bb4-.5 a4-.5 g4-1 | r-1 r-.5 d5-.5 c5-.5 bb4-.5 g4-1 | f#4-.5 g4-.5 a4-.5 c5-.5 a4-1 r-1', v=.85, spr=False)
    # przygrywka
    for t in list(range(4, 20)) + list(range(28, 36)):
        for b in (.5, 1.5, 2.5, 3.5): [u.graj('lutnia', t * 4 + b, m, .35, .62 if b in (1.5, 3.5) else .48) for m in u.uklad(czyste(u, t, b), 3, 55, 68)]
        if t >= 12: [u.graj('pizz', t * 4 + b, m, .3, .55) for b in (1, 3) for m in u.uklad(czyste(u, t, b), 2, 60, 72)]
    u.arp('lutnia', 20, 6, '0 - 1 3 2 - 3 2 1 - 2 4 3 - 1 2', .25, 53, 77, 5, .6, dl=.3); u.arp('lutnia', 26, 2, '0 1 2 3 4 3 2 1', .5, 53, 77, 5, .58)
    u.tlo('smyki', 20, 8, 53, 69, 3, .6); u.tlo('smyki', 32, 4, 53, 69, 3, .5)
    chod = '0:r:.8 1:5:.42 1.5:5:.35 2:r:.8 3:5:.42 3.5:r:.35'
    u.basy('bas', 0, 12, chod); [u.basy('bas', t, 1, chod if t % 4 == 2 else chod.replace('3.5:r', '3.5:l')) for t in range(12, 20)]; u.basy('bas', 20, 6, '0:r:.42 .5:8:.35 1:r:.42 1.5:5:.35 2:r:.42 2.5:8:.35 3:5:.42 3.5:r:.35', v=.74); u.basy('bas', 26, 2, '0:r:1.8 2:5:1.6'); [u.basy('bas', t, 1, chod if t % 4 == 2 else chod.replace('3.5:r', '3.5:l')) for t in range(28, 36)]
    # tor, kilofy, para
    u.rytm('szyna', 0, 20, 'Xo......xo......', .25, 55); u.rytm('szyna', 20, 6, 'Xo......xo......', .25, 55, .85); u.rytm('szyna', 26, 1, 'Xo......xo......', .25, 55, .9); u.rytm('szyna', 27, 1, 'Xo..............', .25, 55, .8); u.rytm('szyna', 28, 8, 'Xo......xo......', .25, 55)
    u.rytm('sapanie', 0, 20, 'x.o.x.oo', .5, 60); u.rytm('sapanie', 20, 6, 'x.o.x.o.x.o.x.o.', .25, 60, .9); u.rytm('sapanie', 26, 1, 'xoxoxoxo', .5, 60, .8); u.rytm('sapanie', 27, 1, 'x.x.x.x.', .5, 60, .7); u.rytm('sapanie', 28, 8, 'x.o.x.oo', .5, 60)
    def metal(t, b, v):
        kl = u.a(t, b)[1]; m = next(m for m in (79, 77, 74, 72) if m % 12 in kl); u.graj('kilof', t * 4 + b, m, .4, v)
    for t in range(36):
        if 20 <= t < 28:
            if t < 26: metal(t, 1.5, .6); metal(t, 3.5, .7)
            continue
        if t % 4 == 3: metal(t, 3, .8); metal(t, 3.5, .5)
        else: metal(t, 1, .8)
        if t >= 12 and t % 4 != 3: metal(t, 3.5, .4)
    u.rytm('beben', 0, 4, 'X...x...'); u.rytm('beben', 4, 16, 'X..ox... X..ox.o.'); u.rytm('beben', 20, 6, 'X.x.X.xo'); u.rytm('beben', 26, 1, 'X...x...'); u.rytm('beben', 27, 1, 'X.....xo'); u.rytm('beben', 28, 8, 'X..ox.o. X..oxoxo')
    u.rytm('bebenek', 8, 12, '..x...x.'); u.rytm('bebenek', 20, 6, '..x.oox...x.ooxo', .25); u.rytm('bebenek', 28, 8, '..x...x. ..x..ox.'); u.rytm('grzech', 12, 14, '.x.x.x.x'); u.rytm('grzech', 28, 8, '.x.x.x.x') # tylko między sapnięciami
    for t in (19, 27): u.graj('talerz', t * 4 + 2.4, 60, 2, .7)
    return u

UTWOR = u_kopalnia; NR = 11
if __name__ == '__main__':
    import time; t = time.time(); u = UTWOR(); u.zmiksuj(); os.makedirs('wav', exist_ok=True); u.zapisz(f'wav/{NR}.wav'); np.save(f'wav/{NR}.npy', u.y.astype(np.float32))
    print(u.opis, f'({time.time() - t:.0f}s)', u.n); [print('  ', q) for q in u.uwagi]
