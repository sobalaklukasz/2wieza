import os, sys; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
from silnik import *
from instr import konc, konc_st, czas, hz, adsr, TAU, _wib

# ---------- własne instrumenty ----------
def _brzegi(y, ms_a=2.5, ms_z=20):
    """łagodny początek i koniec"""
    n = len(y); a = int(ms_a / 1000 * SR); z = min(n // 2, int(ms_z / 1000 * SR)); y[:a] *= .5 - .5 * np.cos(np.pi * np.arange(a) / a); y[-z:] *= .5 + .5 * np.cos(np.pi * np.arange(z) / z); return y

def tuba(m, d, v):
    """miękka tuba: okrągły dół i dość środka, żeby było ją słychać z telefonu"""
    f = hz(m); D = d + .22; t = czas(D); ph = np.cumsum(f * (1 - .012 * np.exp(-t / .02))) / SR; e = adsr(len(t), .022, .22, .62, .055, d); y = np.zeros(len(t))
    for k in range(1, 15):
        fk = f * k
        if fk > 2200: break
        a = (.85 if k == 1 else 1.05 if k in (2, 3) else 1) / k ** .75 / (1 + (fk / 430) ** 2); y += a * (1 - .8 * np.exp(-t / (.006 * k))) * np.sin(TAU * k * ph + k * .6)
    return _brzegi(y * e * .4, 3, 30)

def kornet(m, d, v):
    """ciepły, przytłumiony kornet: wyższe składowe wchodzą później"""
    f = hz(m); D = d + .16; t = czas(D); ph = np.cumsum(f * (1 - .008 * np.exp(-t / .025)) * _wib(t, 5.0, .0042, .22, m)) / SR; e = adsr(len(t), .032, .25, .84, .042, d); y = np.zeros(len(t)); jas = 1250 + 500 * v
    for k in range(1, 17):
        fk = f * k
        if fk > 6500: break
        a = 1 / k ** .8 / (1 + (fk / jas) ** 2.4); y += a * (1 - np.exp(-t / (.008 + .008 * k))) * np.sin(TAU * k * ph + k * k * .4)
    return _brzegi(y * e * .4 * (.75 + .25 * v), 3, 14)

def katarynka(m, d, v):
    """organki z karuzeli: główny rząd piszczałek, po bokach dwa ciche, odrobinę rozstrojone; lekki dech na początku"""
    f = hz(m); D = d + .11; t = czas(D); n = len(t); e = adsr(n, .016, .1, .92, .03, d); W = []
    for q, ct in enumerate((0, -4, 4)):
        g = f * 2 ** (ct / 1200); y = np.zeros(n)
        for k, a in ((1, 1), (2, .5), (3, .24), (4, .13), (5, .05), (6, .05)):
            if g * k < 9000: y += a * np.sin(TAU * g * k * t + k * .9 + q)
        W.append(y)
    tr = 1 + .09 * np.sin(TAU * 5.8 * t); k = int(.03 * SR); W[0][:k] += szum_pasmo(k, f * 1.5, min(f * 4, 4000), m) * np.linspace(1, 0, k) * .3
    return np.stack([_brzegi((W[0] + .26 * W[q]) * tr * e * .22 * (.8 + .2 * v), 2.5, 12) for q in (1, 2)], 1)

def werbel(m, d, v):
    """lekki werbel: mała błona i miękkie sprężyny"""
    t = czas(.24); n = len(t); y = .55 * np.sin(TAU * 196 * t) * np.exp(-t / .035) + .35 * np.sin(TAU * 331 * t + 1) * np.exp(-t / .025); s = szum_pasmo(n, 750, 2500, 90 + int(m) % 5)
    return _brzegi((y * .8 + s * (.45 + .55 * v) * np.exp(-t / .05)) * .4, 2.2, 60)

def _slizg(m, d, od, do):
    D = d + .1; t = czas(D); x = np.clip(t / (d * .8), 0, 1); s = x * x * (3 - 2 * x); drz = .16 * np.sin(TAU * 6 * t) * np.clip((t - d * .7) / .1, 0, 1); f = hz(m + od + (do - od) * s + drz); ph = np.cumsum(f) / SR
    y = np.sin(TAU * ph) + .1 * np.sin(TAU * 2 * ph + .5) + .06 * np.sin(TAU * 3 * ph); e = np.minimum(t / .05, 1) ** 2 * np.where(t > d, np.exp(-(t - d) / .03), 1) * (.6 + .4 * s if do > od else 1 - .35 * s)
    return _brzegi((y + szum_pasmo(len(t), 700, 2200, m) * .06) * e * .4, 5, 30)
def gwizd(m, d, v): return _slizg(m, d, -9, 0) # w górę, kończy na m
def gwizddol(m, d, v): return _slizg(m, d, 12, 0) # w dół, kończy na m

def blacha(m, d, v):
    """mały talerz uderzony miękką pałką"""
    t = czas(1.1); n = len(t); y = szum_pasmo(n, 1500, 5200, 95) * (.7 * np.exp(-t / .07) + .3 * np.exp(-t / .3)); y += .1 * sum(np.sin(TAU * q * t + i) * np.exp(-t / .22) for i, q in enumerate((1130, 1670, 2390, 3110)))
    return _brzegi(y * .25, 4, 200)

I.update(katarynka=katarynka, tuba=tuba, kornet=kornet, werbel=werbel, gwizd=gwizd, gwizddol=gwizddol, blacha=blacha)
PERKUSJA = {'werbel', 'blacha', 'gwizd', 'gwizddol'}
PROBKI = {'katarynka': (67, 75, 84), 'tuba': (36, 43, 50), 'kornet': (60, 72, 84), 'gwizd': (72, 79, 84), 'gwizddol': (60, 67, 72), 'werbel': (60, 61, 62), 'blacha': (60,)}

# ---------- melodia ----------
a1 = 'eb5-1 d5-.5 eb5-.5 g4-1 c5-1 | f5-1 e5-.5 f5-.5 g4-1 d5-1 | g5-1 f#5-.5 g5-.5 ab5-1 g5-1'
c1 = 'f5-.5 eb5-.5 d5-.5 eb5-.5 d5-1 r-1'; c2 = 'f5-.5 eb5-.5 d5-.5 eb5-.5 d5-1 b4-.25 c5-.25 c#5-.25 d5-.25'
a2 = 'eb5-1 d5-.5 eb5-.5 g4-1 c5-1 | c5-.5 eb5-.5 ab5-1 g5-.5 ab5-.5 eb5-1 | f#5-.5 a5-.5 c6-1 b5-.5 g5-.5 f5-.5 d5-.5 | c5-1 g4-1 c5-1 r-1'
a3 = 'eb5-1 d5-.5 eb5-.5 g5-1 c6-1 | c6-.5 ab5-.5 eb5-1 g5-.5 ab5-.5 eb5-1 | f#5-.5 a5-.5 c6-1 b5-.5 g5-.5 f5-.5 d5-.5 | c5-1 g4-1 c5-1 r-1' # ostatni raz inaczej: skok w górę i echo zwalniającej karuzeli
B1 = 'e5-1.5 c5-.5 g5-2 | a5-.5 g5-.5 e5-1 c5-1 r-1 | a5-1.5 f5-.5 c6-2 | b5-.5 a5-.5 g5-1 e5-1 r-1 | c6-1.5 a5-.5 e5-1 a5-1 | f#5-1 a5-1 d5-1 r-1 | g5-1 f5-.5 e5-.5 d5-1 b4-1 | d5-2 g5-1 r-1'
B2 = 'e5-1.5 c5-.5 g5-2 | a5-.5 bb5-.5 g5-1 e5-1 r-1 | a5-1.5 f5-.5 c6-2 | ab5-1.5 f5-.5 c5-1 r-1 | e5-1.5 g5-.5 c6-1 g5-1 | a5-.5 g5-.5 e5-1 c#5-1 r-1 | f5-.5 d5-.5 a5-1 g5-.5 f5-.5 d5-1 | c5-3 r-1'
K = 'c6-.5 ab5-.5 eb5-1 c5-1 eb5-1 | ab5-1 f5-1 c5-2 | f#5-2 a5-2 | g5-3 r-1'
PROWADZI = [('organki', 4, 16), ('kornet', 20, 16), ('organki', 36, 12)]
MELODIA = [(4, f'{a1} | {c1} | {a2}'), (12, f'{a1} | {c2} | {a2}'), (20, B1), (28, B2), (36, K), (40, f'{a1} | {c2} | {a3}')]
D1 = 'c4-3 r-1 | b3-3 r-1 | c4-2 eb4-2 | d4-3 r-1 | c4-3 r-1 | c4-2 eb4-2 | d4-2 f4-2 | eb4-1 d4-1 c4-1 r-1' # dół kornetu w ostatniej części
D2 = 'c5-1.5 g4-.5 e5-2 | f5-.5 g5-.5 e5-1 c5-1 r-1 | f5-1.5 c5-.5 a5-2 | f5-1.5 c5-.5 ab4-1 r-1 | c5-1.5 e5-.5 g5-1 e5-1 | e5-.5 e5-.5 c#5-1 a4-1 r-1 | d5-.5 a4-.5 f5-1 d5-.5 d5-.5 b4-1 | g4-3 r-1' # klarnet pod kornetem

def _w_chwili(czesci):
    """co śpiewają głosy w danej chwili: (takt, bit) -> klasy dźwięków"""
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
SPIEW = _w_chwili(MELODIA + [(40, D1), (28, D2)])
def czyste(u, t, b):
    """dźwięki akordu bez tych, które stoją pół tonu od śpiewanej właśnie nuty"""
    s = SPIEW.get((t, b), set()); kl = u.a(t, b)[1]; k = [q for q in kl if not any((q - x) % 12 in (1, 11) for x in s)]; return k if len(k) >= 2 else kl

def u_cyrk(): # Karuzela: cyrkowy galop, c-moll ze środkiem w C-dur
    u = Utwor('17 Karuzela', 138, 4, 48, poglos=1.3, ciemny=4600, ziarno=17, jasno=-4)
    A = 'Cm | G7 | Cm | G7 | Cm | Ab | D7, G7 | Cm'
    u.akordy(' | '.join(['Cm | G7 | Cm | G7', A, A, 'C | C | F | C | Am | D7 | G7 | G7', 'C | C7 | F | Fm | C/G | A7 | Dm7, G7 | C', 'Ab | Fm | D7 | G7', A]))
    u.tor('organki', 'katarynka', -19, .06, .2); u.tor('kornet', 'kornet', -19, -.1, .24); u.tor('dol', 'kornet', -24.5, -.3, .24); u.tor('klarnet', 'klarnet', -25, .25, .24); u.tor('drugie', 'organki', -26, .38, .24); u.tor('czelesta', 'czelesta', -27, .35, .32)
    u.tor('tuba', 'tuba', -21, 0, .08); u.tor('pizz', 'pizz', -25, -.35, .16); u.tor('akordeon', 'akordeon', -26, .3, .18); u.tor('smyki', 'smyki', -28, 0, .35)
    u.tor('beben', 'beben', -26, 0, .12); u.tor('werbel', 'werbel', -28.5, .15, .16); u.tor('tambur', 'tambur', -41.5, .4, .15); u.tor('blacha', 'blacha', -34.5, -.2, .25); u.tor('gwizd', 'gwizd', -24.5, .3, .35); u.tor('gwizddol', 'gwizddol', -25, .3, .35)
    # głosy
    u.mel('organki', 4, f'{a1} | {c1} | {a2}', v=.74, leg=.82); u.mel('organki', 12, f'{a1} | {c2} | {a2}', v=.78, leg=.82); u.mel('czelesta', 12, f'{a1} | {c1} | {a2}', okt=1, v=.55, spr=False)
    u.mel('kornet', 20, B1, v=.76, leg=.93); u.mel('kornet', 28, B2, v=.82, leg=.93); u.mel('klarnet', 28, D2, v=.7, leg=.9, spr=False)
    u.mel('organki', 36, K, v=.74, leg=.95); u.mel('czelesta', 36, K, okt=1, v=.6, spr=False); u.mel('organki', 40, f'{a1} | {c2} | {a3}', v=.84, leg=.82); u.mel('dol', 40, D1, v=.75, leg=.95, spr=False)
    # biegniki i dopowiedzenia drugich organków
    u.mel('drugie', 0, 'r-2 g4-.5 ab4-.5 a4-.5 bb4-.5 | b4-1 r-3 | r-2 g4-.5 ab4-.5 a4-.5 bb4-.5 | b4-1 r-1 d5-1 r-1', v=.8, leg=.8, spr=False)
    u.mel('drugie', 11, 'r-3 b4-.25 c5-.25 c#5-.25 d5-.25', v=.75, leg=.85, spr=False)
    u.mel('drugie', 20, 'r-4 | r-3 e5-.25 f5-.25 f#5-.25 g5-.25 | r-4 | r-3 g4-.25 g#4-.25 a4-.25 b4-.25 | r-4 | r-3 a4-.25 b4-.25 c5-.25 c#5-.25 | r-4 | r-3 b4-.25 c5-.25 c#5-.25 d5-.25', v=.75, leg=.85, spr=False)
    u.mel('drugie', 40, 'r-1 g4-.5 g4-.5 r-1 eb4-1 | r-1 g4-.5 g4-.5 r-1 f4-1 | r-1 eb5-.5 eb5-.5 r-1 eb5-1 | r-1 b4-.5 b4-.5 g4-1 r-1 | r-1 g4-.5 g4-.5 r-1 eb4-1 | r-1 c5-.5 c5-.5 r-1 c5-1 | r-1 a4-.5 a4-.5 r-1 b4-1 | r-1 g4-1 r-1 g4-.5 g4-.5', v=.75, leg=.6, spr=False)
    # umpa: tuba na raz i trzy, akordy na dwa i cztery
    for t in range(48):
        if 36 <= t < 40: continue
        kto = [('pizz', .62)] if t < 12 else [('pizz', .6), ('akordeon', .6)] if t < 20 or t >= 40 else [('pizz', .6)] if t < 28 else [('pizz', .6), ('akordeon', .5)]
        for b in (1, 3):
            for w, v in kto: [u.graj(w, t * 4 + b, m, .4, v if b == 1 else v * .88) for m in u.uklad(czyste(u, t, b), 3, 55, 70)]
        if t >= 40: [u.graj('pizz', t * 4 + b, m, .3, .42) for b in (1.5, 3.5) for m in u.uklad(czyste(u, t, b), 2, 60, 72)]
    u.basy('tuba', 0, 20, '0:r:.72 2:5:.62'); u.basy('tuba', 20, 8, '0:r:.72 2:5:.62'); u.basy('tuba', 28, 8, '0:r:.72 2:5:.62 3:3:.5'); u.basy('tuba', 40, 8, '0:r:.72 2:5:.62')
    u.basy('tuba', 36, 1, '0:r:.8 2:5:.8'); u.basy('tuba', 37, 1, '0:r:1.6 2:5:1.6'); u.basy('tuba', 38, 2, '0:r:3')
    u.tlo('smyki', 28, 8, 53, 69, 3, .55); u.tlo('smyki', 36, 4, 53, 69, 3, .75)
    # karuzela zwalnia: kółka pozytywki coraz rzadsze
    u.tor('pozytywka', 'pozytywka', -26, -.35, .32); u.arp('pozytywka', 36, 1, '0 1 2 3 4 3 2 1', .5, 60, 84, 5, .6); u.arp('pozytywka', 37, 1, '0 2 4 2', 1, 60, 84, 5, .6); u.arp('pozytywka', 38, 1, '1 3', 2, 60, 84, 5, .6); u.graj('pozytywka', 39 * 4, 74, 3, .55)
    # bębny
    u.rytm('beben', 0, 36, 'X...x...'); u.rytm('beben', 36, 1, 'X...x...'); u.rytm('beben', 37, 1, 'X.......'); u.rytm('beben', 38, 1, 'X.......'); u.rytm('beben', 40, 8, 'X...x.o.')
    u.rytm('werbel', 2, 10, '..x...x.'); u.rytm('werbel', 12, 8, '..x.o.x. ..x.o.xo'); u.rytm('werbel', 20, 8, '..x...x. ..x...xo'); u.rytm('werbel', 28, 8, '..xoo.x. ..xoo.xo'); u.rytm('werbel', 36, 1, '..x...o.'); u.rytm('werbel', 40, 8, '..xoo.xo ..xoo.xx')
    def tremolo(b, dl, v0, v1):
        n = int(dl / .125)
        for i in range(n): u.graj('werbel', b + i * .125, 60 + i % 5, .1, v0 + (v1 - v0) * i / n)
    for t in (3, 11, 19, 27, 35): tremolo(t * 4 + 3, 1, .22, .5)
    tremolo(39 * 4 + 1.5, 2.5, .15, .6)
    u.rytm('tambur', 12, 8, '..x...x.'); u.rytm('tambur', 28, 8, 'o.x.o.x.'); u.rytm('tambur', 40, 8, 'o.xoo.xo')
    for t in (4, 12, 20, 28, 36, 40): u.graj('blacha', t * 4, 60, 1, .8)
    for t in (7, 15, 23, 31, 43): u.graj('blacha', t * 4 + 2, 60, 1, .5)
    # gwizdek z suwakiem
    u.graj('gwizd', 3 * 4 + 2, 79, 1.8, .7); u.graj('gwizd', 19 * 4 + 2.2, 79, 1.6, .7); u.graj('gwizddol', 38 * 4 + 2, 69, 2.6, .8); u.graj('gwizd', 39 * 4 + 2.2, 75, 1.7, .8); u.graj('gwizd', 35 * 4 + 2.2, 80, 1.6, .7)
    return u

UTWOR = u_cyrk; NR = 17
if __name__ == '__main__':
    import time; t = time.time(); u = UTWOR(); u.zmiksuj(); os.makedirs('wav', exist_ok=True); u.zapisz(f'wav/{NR}.wav'); np.save(f'wav/{NR}.npy', u.y.astype(np.float32))
    print(u.opis, f'({time.time() - t:.0f}s)', u.n); [print('  ', q) for q in u.uwagi]
