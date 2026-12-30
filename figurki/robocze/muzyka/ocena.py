# pomiary utworu: python ocena.py [zgrzyty|barwa|slychac|szew|nuty|instr|wszystko]
import sys, os, re, numpy as np
from collections import Counter
import silnik, instr
from silnik import SR, glosnosc, midi
import utwor as U
WZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wzor')
N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
nm = lambda m: N[m % 12] + str(m // 12 - 1)
BEZ = {'beben', 'bebenek', 'taiko', 'obrecz', 'klocek', 'grzech', 'tambur', 'klask', 'pstryk', 'miotla', 'dzwonki', 'kropla', 'serce', 'talerz', 'burdon'} | set(getattr(U, 'PERK', ()))
KR = {'pizz', 'marimba', 'kalimba', 'lutnia', 'spicc', 'cymbaly'} | set(getattr(U, 'KROTKIE', ()))
P = [(35, 80), (80, 160), (160, 320), (320, 640), (640, 1250), (1250, 2500), (2500, 5000), (5000, 10000)]

def zdarzenia(f, utw=silnik.Utwor):
    """same nuty, bez liczenia dźwięku"""
    ev = []
    def graj(s, tor, b, m, dl, v=.7): ev.append((b, dl, int(m), tor, v, s.sciezki[tor]['i']))
    old = silnik.Utwor.graj; silnik.Utwor.graj = graj
    try: u = f()
    finally: silnik.Utwor.graj = old
    return u, ev

def zgrzyty(f, pisz=True):
    u, E = zdarzenia(f); ev = []
    for b, dl, m, tor, v, i in E:
        if i not in BEZ: ev.append((b, b + (min(dl + .3, 1) if i in KR else dl + .2 if i not in ('harfa', 'czelesta', 'pozytywka', 'szklo', 'dzwon') else dl + 1), m, tor, v))
    ev.sort(); z = Counter()
    for i, a in enumerate(ev):
        for b in ev[i + 1:]:
            if b[0] >= a[1]: break
            ov = min(a[1], b[1]) - b[0]; iv = abs(a[2] - b[2])
            if a[3] == b[3] and a[3] in ('pozytywka', 'harfa', 'czelesta', 'kalimba'): continue
            if iv % 12 in (1, 11) and iv < 26 and ov >= .6: z[(int(b[0] // u.takt), round(b[0] % u.takt, 2), a[3] + ' ' + nm(a[2]), b[3] + ' ' + nm(b[2]), iv)] += 1
    print('== zgrzyty', u.nazwa, len(z)); [print('  ', k, 'ak', u.ak[k[0] % len(u.ak)]) for k in sorted(z)] if pisz else 0
    for q in u.uwagi: print('  uwaga', q)

def pas(y):
    X = np.abs(np.fft.rfft(y.mean(1))) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR); e = [10 * np.log10(X[(f >= a) & (f < b)].sum() + 1e-20) for a, b in P]; m = max(e)
    k = len(y) // 12; g = [glosnosc(y[j * k:(j + 1) * k]) for j in range(12)]; st = 20 * np.log10((np.std(y[:, 0] - y[:, 1]) + 1e-9) / (np.std(y[:, 0] + y[:, 1])))
    return [q - m for q in e], g, st, 10 * np.log10(X[f >= 2500].sum() / X.sum())
def barwa(n):
    print('== pasma', P)
    for i in [5, 6, 7, 8, 9, 10, n]:
        y = np.load(f'wav/{n}.npy' if i == n else os.path.join(WZ, f'wav/{i}.npy')); e, g, st, w = pas(y)
        print('%3d' % i, ' '.join('%5.1f' % q for q in e), '| >2.5k %.1f' % w, '| czas', ' '.join('%.1f' % q for q in g), 'rozstep %.1f' % (max(g) - min(g)), '| bok %.0f' % st)

def pasmo(y, lo, hi):
    X = np.fft.rfft(y, axis=0); f = np.fft.rfftfreq(len(y), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(y), axis=0)
def slychac(u, prow, dubel=(), pisz=True):
    """prow: [(od, do, tor)] - poziom prowadzącego głosu wobec sumy reszty w jego paśmie, takt po takcie"""
    st = {}
    for k, T in u.sciezki.items():
        if T['ile']:
            g = 10 ** ((T['cel'] - glosnosc(T['y'])) / 20); p = (T['pan'] + 1) * np.pi / 4; st[k] = T['y'] * g * np.array([np.cos(p), np.sin(p)]) * 1.414
    w = []
    for od, do, tor in prow:
        _, E = zdarzenia(u._f); mm = [m for b, dl, m, t, v, i in E if t == tor and od * u.takt <= b < do * u.takt]; lo = instr.hz(min(mm)) * .92; hi = instr.hz(max(mm)) * 2.6
        a, b = int(u.sek(od * u.takt) * SR), int(u.sek(do * u.takt) * SR); L = pasmo(st[tor][a:b], lo, hi); R = pasmo(sum(st[k][a:b] for k in st if k != tor and (k, od) not in dubel), lo, hi); n = (b - a) // (do - od)
        r = []
        for t in range(do - od):
            gr = [(bb, bb + dl) for bb, dl, m, tt, v, i in E if tt == tor and (od + t) * u.takt <= bb < (od + t + 1) * u.takt]
            if not gr: r.append(None); continue
            mask = np.zeros(b - a, bool)
            for x0, x1 in gr: mask[int(u.sek(x0) * SR) - a:int(u.sek(min(x1, do * u.takt)) * SR) - a] = True
            r.append(10 * np.log10((L[mask] ** 2).sum() / (R[mask] ** 2).sum()))
        q = [x for x in r if x is not None]; w += q
        if pisz: print(f'  {tor} takty {od}-{do - 1} pasmo {lo:.0f}-{hi:.0f} Hz srednio {np.mean(q):+.1f} dB, najslabiej {min(q):+.1f}:', ' '.join('--' if x is None else '%+.0f' % x for x in r))
    return w
def warstwy(u, od, do, lo, hi):
    w = []
    for k, T in u.sciezki.items():
        if T['ile']:
            g = 10 ** ((T['cel'] - glosnosc(T['y'])) / 20); a, b = int(u.sek(od * u.takt) * SR), int(u.sek(do * u.takt) * SR); y = pasmo(T['y'][a:b] * g, lo, hi); w.append((10 * np.log10((y ** 2).mean() + 1e-12), k))
    print(f'  takty {od}-{do - 1} {lo}-{hi} Hz:', ', '.join(f'{k} {x:.0f}' for x, k in sorted(w, reverse=True)[:12]))

def szew(n):
    y = np.load(f'wav/{n}.npy'); d = np.abs(np.diff(y, axis=0)).max(1); s = np.abs(y[0] - y[-1]).max(); k = int(.05 * SR); z = np.concatenate([y[-SR:], y[:SR]])
    g = [20 * np.log10(np.sqrt((z[i * k:(i + 1) * k] ** 2).mean()) + 1e-9) for i in range(40)]
    d2 = np.abs(np.diff(z, 2, axis=0)).max(1); D2 = np.abs(np.diff(y, 2, axis=0)).max(1)
    print(f'== szew: skok probki {s:.4f}; zwykle skoki: mediana {np.median(d):.4f}, 99% {np.quantile(d, .99):.4f}, max {d.max():.4f}; zagiecie {d2[SR - 3:SR + 2].max():.4f} wobec 99% {np.quantile(D2, .99):.4f}; glosnosc sekundy przed {glosnosc(y[-SR:]):.1f}, po {glosnosc(y[:SR]):.1f}; 50 ms wokol: ' + ' '.join('%.0f' % q for q in g[14:26]) + f' | stala skladowa {np.abs(y.mean(0)).max():.5f}')

def linia(f, prow):
    u, E = zdarzenia(f); L = []
    for od, do, tor in prow: L += [(b, m, dl) for b, dl, m, t, v, i in E if t == tor and od * u.takt <= b < do * u.takt]
    return u, sorted(L)
def nuty(f, prow):
    u, L = linia(f, prow); print('== glos prowadzacy', u.nazwa, 'zakres', nm(min(m for _, m, _ in L)), nm(max(m for _, m, _ in L)), max(m for _, m, _ in L) - min(m for _, m, _ in L), 'poltonow')
    T = {}
    for b, m, d in L: T.setdefault(int(b // u.takt), []).append((round(b % u.takt, 2), m, d))
    for t in range(u.takty):
        ak = ','.join(N[b] + ':' + '/'.join(N[x] for x in kl) for b, kl, r in u.ak[t % len(u.ak)])
        print('  %2d [%s] ' % (t, ak), ' '.join(f'{x:g}:{nm(m)}({d:.2f})' for x, m, d in T.get(t, [])) or '--')
    sk = [(int(L[i][0] // u.takt), nm(L[i][1]), nm(L[i + 1][1])) for i in range(len(L) - 1) if abs(L[i + 1][1] - L[i][1]) > 12]; print('  skoki ponad oktawe:', sk)
    pow_, naj = 1, 1
    for a, b in zip(L, L[1:]): pow_ = pow_ + 1 if a[1] == b[1] else 1; naj = max(naj, pow_)
    print('  najdluzszy ciag tej samej nuty:', naj)
    brak, najb = 0, 0
    for t in range(u.takty):
        x = T.get(t, []); zaj = sum(min(d / .7, 1e9) for _, _, d in x); ps = u.takt - sum(np.ceil(d * 2 - .01) / 2 for _, _, d in x); brak = 0 if ps > .3 else brak + 1; najb = max(najb, brak)
    print('  najwiecej taktow z rzedu bez pauzy:', najb); return L
def ksztalt(f, prow, tylko=None):
    """porównanie konturu z dziesięcioma utworami: najdłuższy wspólny ciąg interwałów i rytm+interwał"""
    _, L = linia(f, prow); sys.path.insert(0, WZ); import importlib.util
    sp = importlib.util.spec_from_file_location('utwory', os.path.join(WZ, 'utwory.py')); W = importlib.util.module_from_spec(sp); sp.loader.exec_module(W)
    PR = {1: ['okaryna', 'klarnet'], 2: ['pozytywka', 'okaryna'], 3: ['klarnet', 'kalimba'], 4: ['cymbaly', 'akordeon', 'lutnia', 'okaryna'], 5: ['okaryna'], 6: ['klarnet', 'marimba'], 7: ['szklo'], 8: ['pozytywka', 'melorg'], 9: ['okaryna', 'smyki'], 10: ['cymbaly', 'smyki']}
    def ciag(L): return [(b2[1] - a[1], round(b2[0] - a[0], 2)) for a, b2 in zip(L, L[1:])]
    def wsp(a, b, k):
        n = 0; w = None; D = [0] * (len(b) + 1)
        for i, x in enumerate(a):
            E = [0] * (len(b) + 1)
            for j, y in enumerate(b):
                if k(x) == k(y): E[j + 1] = D[j] + 1
                if E[j + 1] > n: n, w = E[j + 1], i
            D = E
        return n, w
    a = ciag(L); print('== podobienstwo do dziesieciu (najdluzszy wspolny ciag interwalow / interwalow z rytmem)')
    for i, g in enumerate(W.WSZYSTKIE, 1):
        _, E = zdarzenia(g); o = []
        for t in PR[i]:
            b = ciag(sorted((b, m, d) for b, d, m, tt, v, ii in E if tt == t)); n1, w1 = wsp(a, b, lambda x: x[0]); n2, _ = wsp(a, b, lambda x: x); o.append(f'{t} {n1}/{n2}')
        print('  ', i, ', '.join(o))
    znane = {'Star Wars (glowny)': '7 -2 -1 -2 10 -5', 'Hedwig': '5 3 -1 -2 7 -2 -5', 'Gra o tron': '-7 3 2 2 -7 3 2', 'Bella ciao': '5 2 1 -3 5', 'Moskiewskie noce': '3 4 -4 2 -2 -1', 'He is a Pirate': '3 2 0 2 1 0 2 -3', 'Krol gor': '2 1 2 2 -3 3', 'Manha de Carnaval': '8 -1 -2 2 1', 'Greensleeves': '3 2 2 2 -2 -3 -4', 'Dla Elizy': '-1 1 -1 1 -5 3 -2 -3', 'Korobiejniki': '-5 1 2 -2 -1 -2 0 3 4', 'Seven Nation Army': '0 3 -3 -2 -2 -1', 'Bardzo grozna': '0 0 -4 7 -4 -4 7', 'Zelda': '-5 5 0 2 2 1 2', 'Piraci 2': '2 1 0 2 -3', 'Mission': '0 3 2 0 -5', 'Final Fantasy': '-4 5 -1 -2', 'Greig poranek': '-3 -2 -2 2 2', 'Szosta Brahms': '5 -1 -2 -2', 'Addams': '5 -5 4 -4', 'Karaluch': '0 0 5 4', 'Danse macabre': '-1 -2 5 -5', 'Requiem dies irae': '-1 1 -3', 'Uczen czarnoksieznika': '4 3 -3 3', 'Pink panther': '1 3 1', 'Hej sokoly': '2 1 4 -2 -2 -1', 'Wlazl kotek': '-3 -1 -2 7 0'}
    iv = [x[0] for x in a]
    for k, s in znane.items():
        z = [int(q) for q in s.split()]; n, w = wsp([(q, 0) for q in iv], [(q, 0) for q in z], lambda x: x[0])
        if n >= min(4, len(z)): print('   znane:', k, 'wspolne', n, 'z', len(z), 'od interwalu', w)

def probne(nazwy, nuty_=(48, 60, 72, 84)):
    print('== instrumenty')
    for q in nazwy:
        perk = q in BEZ
        for m in ((60,) if perk else nuty_):
            y = instr.nuta(q, m, 40, 8).astype(float); mo = y.mean(1); n = len(mo); f0 = instr.hz(m); X = np.abs(np.fft.rfft(mo * np.hanning(n), 4 * n)); f = np.fft.rfftfreq(4 * n, 1 / SR); E = X ** 2
            k = int(.001 * SR); szczyt = np.abs(y).max(); s = f'  {q} {nm(m)} {n / SR:.2f}s szczyt {szczyt:.2f} NaN {np.isnan(y).any()} pierwsza probka {np.abs(y[0]).max() / szczyt:.4f} pierwsza 1 ms {np.abs(y[:k]).max() / szczyt:.3f} ostatnia 1 ms {np.abs(y[-k:]).max() / szczyt:.5f} DC {abs(mo.mean()) / szczyt:.5f} >16k {10 * np.log10(E[f > 16000].sum() / E.sum() + 1e-15):.0f} dB >5k {10 * np.log10(E[f > 5000].sum() / E.sum() + 1e-15):.0f} dB'
            if not perk:
                a, b = int(.35 * n), int(.35 * n) + int(.35 * SR); a = min(int(.25 * SR), n // 3); b = min(n, a + int(.4 * SR)); z = mo[a:b]; F = np.fft.rfft(z * np.hanning(len(z)), 1 << 20); ff = np.fft.rfftfreq(1 << 20, 1 / SR); o = (ff > f0 * .94) & (ff < f0 * 1.06); pk = ff[o][np.abs(F[o]).argmax()]; s += f' strojenie {1200 * np.log2(pk / f0):+.1f} ct'
                h = [20 * np.log10(X[(f > f0 * k - f0 * .1) & (f < f0 * k + f0 * .1)].max() + 1e-12) for k in range(1, 13) if f0 * k < 18000]; s += ' skladowe ' + ' '.join('%.0f' % (x - max(h)) for x in h)
            print(s)

if __name__ == '__main__':
    co = sys.argv[1:] or ['wszystko']; w = 'wszystko' in co
    if w or 'instr' in co: probne(U.NOWE)
    if w or 'nuty' in co: nuty(U.UTWOR, U.PROW); ksztalt(U.UTWOR, U.PROW)
    if w or 'zgrzyty' in co: zgrzyty(U.UTWOR)
    if w or 'barwa' in co: barwa(U.NR)
    if w or 'szew' in co: szew(U.NR)
