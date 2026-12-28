import numpy as np, re, wave, sys, os
from instr import nuta, SR, szum_pasmo, I
PC = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
JAK = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'M7': (0, 4, 7, 11), 'mM7': (0, 3, 7, 11), 'm6': (0, 3, 7, 9), '6': (0, 4, 7, 9), 'o': (0, 3, 6), 'o7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), 'add9': (0, 4, 7, 14), 'madd9': (0, 3, 7, 14), '5': (0, 7)}

def midi(n):
    m = re.fullmatch(r'([a-g])([#b]?)(\d)', n); return PC[m[1]] + (m[2] == '#') - (m[2] == 'b') + 12 * (int(m[3]) + 1)
def akord(s):
    """'Am7/E' -> (bas, [klasy])"""
    g, _, b = s.partition('/'); m = re.fullmatch(r'([A-G])([#b]?)(.*)', g); r = (PC[m[1].lower()] + (m[2] == '#') - (m[2] == 'b')) % 12
    q = re.fullmatch(r'([A-G])([#b]?)', b) if b else None; ba = (PC[q[1].lower()] + (q[2] == '#') - (q[2] == 'b')) % 12 if q else r
    return ba, [(r + i) % 12 for i in JAK[m[3]]], r

def waga(X, f): # przybliżona krzywa słyszalności na telefonie i w słuchawkach
    w = 1 / (1 + (110 / (f + 1e-6)) ** 4); return X * np.sqrt(w) * (1 + .58 / (1 + (1500 / (f + 1e-6)) ** 3))
def glosnosc(y):
    X = np.fft.rfft(y, axis=0); f = np.fft.rfftfreq(len(y), 1 / SR)[:, None]; z = np.fft.irfft(waga(X, f), len(y), axis=0); n = int(.4 * SR); k = len(z) // n; p = (z[:k * n] ** 2).reshape(k, n, -1).mean(1).sum(1); a = p > 1e-7
    if not a.any(): return -99
    a &= p > p[a].mean() * .1; return 10 * np.log10(p[a].mean()) - .7

class Utwor:
    def __init__(s, nazwa, bpm, takt, takty, swing=.5, poglos=1.6, ciemny=4200, ziarno=1, jasno=0):
        s.jasno = jasno
        s.nazwa, s.bpm, s.takt, s.takty, s.sw = nazwa, bpm, takt, takty, swing; s.n = int(round(takty * takt * 60 / bpm * SR)); s.sciezki = {}; s.R = np.random.default_rng(ziarno); s.poglos, s.ciemny = poglos, ciemny; s.ak = []; s.uwagi = []
    def sek(s, b):
        c = np.floor(b); x = b - c; x = x * 2 * s.sw if x < .5 else s.sw + (x - .5) * 2 * (1 - s.sw); return (c + x) * 60 / s.bpm
    def tor(s, nazwa, instr, cel=-22, pan=0., pog=.2, luz=.006): s.sciezki[nazwa] = dict(i=instr, cel=cel, pan=pan, pog=pog, luz=luz, y=np.zeros((s.n, 2), np.float32), ile=0); return nazwa
    def graj(s, tor, b, m, dl, v=.7):
        T = s.sciezki[tor]; t0 = s.sek(b); d = max(.03, s.sek(b + dl) - t0); v = float(np.clip(v * (1 + .07 * s.R.standard_normal()), .1, 1)); y = nuta(T['i'], int(m), max(1, int(round(d * 50))), max(1, int(round(v * 10)))); p = int((t0 + T['luz'] * s.R.standard_normal()) * SR) % s.n; w = v ** 1.25; T['ile'] += 1
        kon = p + len(y)
        while len(y): k = min(len(y), s.n - p); T['y'][p:p + k] += y[:k] * w; y = y[k:]; p = 0 # ogon przechodzi na początek pętli
    def akordy(s, t):
        """takty rozdzielone |, dwa akordy w takcie rozdzielone przecinkiem"""
        for x in t.split('|'): s.ak.append([akord(q.strip()) for q in x.split(',')])
    def a(s, takt, bit=0): l = s.ak[takt % len(s.ak)]; return l[min(len(l) - 1, int(bit / s.takt * len(l)))]
    def mel(s, tor, od, t, okt=0, leg=.92, v=.75, spr=True, prz=0):
        b = od * s.takt
        for i, takt in enumerate(t.split('|')):
            suma = 0
            for tok in takt.split():
                n, d = tok.rsplit('-', 1); d = float(d)
                if n != 'r':
                    m = midi(n) + 12 * okt + prz; ba, kl, r = s.a(od + i, suma); mocno = suma == int(suma) and int(suma) % (3 if s.takt in (3, 6) else 2) == 0
                    if spr and mocno and d >= 1 and m % 12 not in kl and (m - r) % 12 not in (2, 9, 10, 11): s.uwagi.append(f'{s.nazwa} takt {od + i} bit {suma}: {n} poza akordem')
                    s.graj(tor, b + suma, m, d * leg, v * (1.08 if mocno else .95) * (1 + .06 * np.sin((i % 4) / 4 * np.pi)))
                suma += d
            assert abs(suma - s.takt) < 1e-6, f'{s.nazwa}: takt {od + i} ma {suma} zamiast {s.takt}: {takt}'
            b += s.takt
    def rytm(s, tor, od, ile, wz, krok=.5, m=60, v=1):
        """wz: jeden lub więcej taktów, x zwykle, X mocno, o cicho, . cisza"""
        w = wz.replace(' ', '');
        for t in range(ile):
            pocz = (od + t) * s.takt; k = int(round(s.takt / krok)); f = w[(t * k) % len(w):][:k]
            for i, c in enumerate(f):
                if c != '.': s.graj(tor, pocz + i * krok, m, krok, v * {'x': .7, 'X': 1, 'o': .42, '-': .25}[c])
    def uklad(s, kl, n, lo, hi, pop=None):
        """n głosów akordu między lo i hi, możliwie blisko poprzednich"""
        c = [m for m in range(lo, hi + 1) if m % 12 in kl]; cel = np.mean(pop) if pop else (lo + hi) / 2; naj = None
        for i in range(max(1, len(c) - n + 1)):
            g = c[i:i + n]; k = abs(np.mean(g) - cel) + 100 * sum(b - a == 1 for a, b in zip(g, g[1:])) # bez dwóch sąsiednich półtonów w jednym akordzie
            if naj is None or k < naj[0]: naj = (k, g)
        return naj[1]
    def tlo(s, tor, od, ile, lo, hi, n=3, v=.6, leg=.98):
        pop = None
        for t in range(od, od + ile):
            l = s.ak[t % len(s.ak)]; dl = s.takt / len(l)
            for i, (b, kl, r) in enumerate(l): pop = s.uklad(kl[:4], n, lo, hi, pop); [s.graj(tor, t * s.takt + i * dl, m, dl * leg, v) for m in pop]
    def arp(s, tor, od, ile, wz, krok=.5, lo=50, hi=76, n=5, v=.6, dl=None):
        """wz: numery głosów akordu od dołu, - to cisza; np. '0 2 1 3'"""
        pop = None; w = wz.split()
        for t in range(od, od + ile):
            for i in range(int(round(s.takt / krok))):
                x = w[(i + (t - od) * int(round(s.takt / krok))) % len(w)]
                if x == '-': continue
                b, kl, r = s.a(t, i * krok); g = s.uklad(kl, n, lo, hi, pop); pop = g; q = int(x); seg = s.takt / len(s.ak[t % len(s.ak)]); s.graj(tor, t * s.takt + i * krok, g[min(q, len(g) - 1)], dl or seg - (i * krok) % seg, v * (1.12 if i == 0 else 1))
    def basy(s, tor, od, ile, wz, lo=36, v=.8):
        """wz: 'bit:co:dl' co = r (bas akordu), 5 kwinta, 8 oktawa, 3 tercja, l prowadzenie do następnego taktu"""
        for t in range(od, od + ile):
            for x in wz.split():
                b, c, d = x.split(':'); b, d = float(b), float(d); ba, kl, r = s.a(t, b); m = lo + (ba - lo) % 12
                if c == '5': q = (r + 7) % 12 if (r + 7) % 12 in kl else kl[2]; m2 = lo + (q - lo) % 12; m = m2
                if c == '8': m += 12
                if c == '3': m = lo + (kl[1] - lo) % 12
                if c == 'l': n = lo + (s.a(t + 1)[0] - lo) % 12; m = n - 1 if (n - 1) >= lo else n + 2
                s.graj(tor, t * s.takt + b, m, d, v)
    def zmiksuj(s):
        n = s.n; f = np.fft.rfftfreq(n, 1 / SR); mix = np.zeros((n, 2)); rev = np.zeros((n, 2)); raport = []
        for nm, T in s.sciezki.items():
            if not T['ile']: continue
            g = 10 ** ((T['cel'] - glosnosc(T['y'])) / 20); p = (T['pan'] + 1) * np.pi / 4; y = T['y'] * g * np.array([np.cos(p), np.sin(p)]) * 1.414; mix += y; rev += y * T['pog']; raport.append(f"{nm} {T['ile']}n {20 * np.log10(g):+.0f}dB")
        # pogłos: gasnący szum, wyższe pasma krócej, liczony po okręgu, więc pętla nie ma szwu
        L = min(n, int(s.poglos * 1.6 * SR)); t = np.arange(L) / SR; ir = np.zeros((n, 2))
        for c in (0, 1):
            for lo, hi, k, w in [(120, 500, 1.1, .8), (500, 1800, 1.0, 1.0), (1800, s.ciemny, .62, .7), (s.ciemny, 9000, .3, .35)]: ir[:L, c] += szum_pasmo(L, lo, hi, 100 + c * 7 + int(lo)) * np.exp(-6.9 * t / (s.poglos * k)) * w
            for ms, w in [(17, .6), (29, .45), (41, .4), (59, .3)]: ir[int((ms + c * 3.7) / 1000 * SR), c] += w * 6
            ir[:, c] = np.roll(ir[:, c], int(.012 * SR)); ir[:, c] /= np.sqrt((ir[:, c] ** 2).sum())
        W = np.stack([np.fft.irfft(np.fft.rfft(rev[:, c]) * np.fft.rfft(ir[:, c]) / (1 + (140 / (f + 1e-6)) ** 4), n) for c in (0, 1)], 1); y = mix + W
        X = np.fft.rfft(y, axis=0); X *= (1 / (1 + (34 / (f + 1e-6)) ** 6) / np.sqrt(1 + (f / 15000) ** 8) * (1 + (10 ** (s.jasno / 20) - 1) / (1 + (1700 / (f + 1e-6)) ** 2)))[:, None]; y = np.fft.irfft(X, n, axis=0)
        y *= 10 ** ((-17.5 - glosnosc(y)) / 20); pk = np.abs(y).max(); y = np.tanh(y * 1.15) / 1.15 if pk > .7 else y; y *= 10 ** ((-17.5 - glosnosc(y)) / 20); pk2 = np.abs(y).max()
        if pk2 > .89: y *= .89 / pk2
        s.y = y; s.opis = f"{s.nazwa}: {n / SR:.1f}s szczyt {pk:.2f}->{np.abs(y).max():.2f} glosnosc {glosnosc(y):.1f} | " + ', '.join(raport); return y
    def zapisz(s, plik, przed=.25, po=.75):
        """w pliku pętla ma zapas z obu stron, więc gra może ją zawinąć w dowolnym miejscu bez trzasku"""
        a, b = int(przed * SR), int(po * SR); y = np.concatenate([s.y[-a:], s.y, s.y[:b]]); d = (y * 32767).round().astype('<i2')
        with wave.open(plik, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
