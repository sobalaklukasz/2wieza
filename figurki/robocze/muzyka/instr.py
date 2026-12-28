# instrumenty liczone od zera (numpy): suma składowych, obwiednie, szum. Bez próbek i bez cudzych nagrań.
import numpy as np, re, functools
SR = 44100
TAU = 2 * np.pi
RNG = np.random.default_rng(7)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def czas(d): return np.arange(int(d * SR)) / SR

def szum_pasmo(n, lo, hi, seed=0, nach=0.0):
    """szum w paśmie lo..hi z miękkimi brzegami"""
    r = np.random.default_rng(seed); N = int(2 ** np.ceil(np.log2(max(n, 64)))); X = np.fft.rfft(r.standard_normal(N)); f = np.fft.rfftfreq(N, 1 / SR) + 1e-6
    w = 1 / (1 + (lo / f) ** 6) / (1 + (f / hi) ** 6)
    if nach: w *= (f / lo) ** nach
    y = np.fft.irfft(X * w, N)[:n]; return y / (np.abs(y).max() + 1e-9)

def adsr(n, a, d, s, r, dl):
    """dl: długość nuty bez wybrzmienia (s)"""
    t = np.arange(n) / SR; e = np.where(t < a, np.sin(np.minimum(t / max(a, 1e-4), 1) * np.pi / 2) ** 2, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    k = t > dl; e = np.where(k, e * np.exp(-(t - dl) / r), e); return e

def konc(y, ms=12):
    n = min(len(y), int(ms / 1000 * SR)); y[-n:] *= np.linspace(1, 0, n); return y

def tlum(y, d, r):
    """dłoń kładzie się na strunach, gdy zmienia się akord"""
    t = np.arange(len(y)) / SR; return y * np.where(t > d, np.exp(-(t - d) / r), 1)

def struna(f, dur, tau, jas, miejsce, inh=0.00006, maxf=11000, rozs=0.0, gasnie=.35):
    """szarpana struna: jas = jak szybko cichną wyższe składowe, miejsce = gdzie szarpnięta"""
    t = czas(dur); y = np.zeros(len(t)); K = int(min(40, maxf / f))
    for k in range(1, max(2, K + 1)):
        fk = f * k * np.sqrt(1 + inh * k * k) * (1 + rozs)
        if fk > maxf * 1.3: break
        a = abs(np.sin(np.pi * k * miejsce)) / k ** jas
        tk = tau / (1 + gasnie * (k - 1)) * (220 / f) ** .32
        y += a * np.exp(-t / tk) * np.sin(TAU * fk * t + (k * 1.7) % TAU)
    return y

# ---------- nuty: każda funkcja (midi, dlugosc_s, sila 0..1) -> mono albo (n,2) ----------
def harfa(m, d, v):
    f = hz(m); y = struna(f, min(3.6, 1.2 + d + 1.2), 1.35, 1.35 + .35 * (1 - v), .27, gasnie=.42); n = len(y); y[:int(.02 * SR)] += szum_pasmo(int(.02 * SR), 1200, 3800, m) * np.linspace(1, 0, int(.02 * SR)) * .12 * v
    a = int(.0025 * SR); y[:a] *= np.linspace(0, 1, a); return konc(tlum(y, d, .28) * .5, 60)

def cymbaly(m, d, v):
    f = hz(m); y = struna(f, 2.6, .95, .95 + .4 * (1 - v), .13, inh=.00012, rozs=.0011, gasnie=.22) + struna(f, 2.6, .85, .95 + .4 * (1 - v), .13, inh=.00012, rozs=-.0013, gasnie=.22)
    k = int(.012 * SR); y[:k] += szum_pasmo(k, 1800, 5200, m + 3) * np.linspace(1, 0, k) ** 2 * .5 * v; a = int(.001 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y * .3, 80)

def lutnia(m, d, v):
    f = hz(m); y = struna(f, 1.8, .62, 1.05 + .4 * (1 - v), .19, gasnie=.3); t = czas(1.8); y += .25 * np.exp(-t / .05) * np.sin(TAU * 190 * t); a = int(.0015 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y * .5, 60)

def pizz(m, d, v):
    f = hz(m); t = czas(.9); y = np.zeros(len(t))
    for k in range(1, 14):
        fk = f * k
        if fk > 6500: break
        rez = 1 + .9 * np.exp(-((fk - 290) / 90) ** 2) + .7 * np.exp(-((fk - 480) / 130) ** 2)
        y += rez / k ** (1.35 + .3 * (1 - v)) * np.exp(-t / (.24 / (1 + .5 * (k - 1)) * (260 / f) ** .3)) * np.sin(TAU * fk * t + k)
    k = int(.014 * SR); y[:k] += szum_pasmo(k, 350, 1900, m) * np.linspace(1, 0, k) * .35 * v; a = int(.002 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y * .55, 40)

def bas(m, d, v):
    """kontrabas szarpany: dużo środka, żeby było go słychać też z telefonu"""
    f = hz(m); D = min(2.2, max(.7, d + .5)); t = czas(D); y = np.zeros(len(t)); sl = 1 + .012 * np.exp(-t / .02); ph = np.cumsum(sl) / SR
    for k in range(1, 22):
        fk = f * k
        if fk > 2600: break
        y += (1.1 if k in (2, 3) else 1) / k ** .95 * np.exp(-t / (.75 / (1 + .3 * (k - 1)))) * np.sin(TAU * fk * ph + k * .9)
    k = int(.02 * SR); y[:k] += szum_pasmo(k, 500, 2200, m) * np.linspace(1, 0, k) * .3 * v; a = int(.004 * SR); y[:a] *= np.linspace(0, 1, a); g = np.where(t > d, np.exp(-(t - d) / .09), 1); return konc(y * g * .6, 40)

def marimba(m, d, v):
    f = hz(m); t = czas(1.3); tl = .42 * (330 / f) ** .5; y = np.exp(-t / tl) * np.sin(TAU * f * t) + (.24 + .2 * v) * np.exp(-t / (tl * .28)) * np.sin(TAU * f * 3.99 * t) + .12 * v * np.exp(-t / (tl * .1)) * np.sin(TAU * f * 9.6 * t)
    k = int(.008 * SR); y[:k] += szum_pasmo(k, 700, 2600, m) * np.linspace(1, 0, k) * .3 * v; a = int(.0015 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y * .62, 40)

def kalimba(m, d, v):
    f = hz(m); t = czas(1.9); tl = .7 * (330 / f) ** .4; y = np.exp(-t / tl) * np.sin(TAU * f * t) + .22 * np.exp(-t / (tl * .6)) * np.sin(TAU * f * 2.003 * t) + (.16 + .1 * v) * np.exp(-t / .07) * np.sin(TAU * min(f * 6.27, 9000) * t) + .06 * np.exp(-t / .22) * np.sin(TAU * f * 3.01 * t)
    y += .3 * v * np.exp(-t / .02) * np.sin(TAU * 170 * t); a = int(.0015 * SR); y[:a] *= np.linspace(0, 1, a); return konc(tlum(y, d, .3) * .6, 60)

def pozytywka(m, d, v):
    f = hz(m); t = czas(2.4); tl = .95 * (880 / f) ** .5; y = np.exp(-t / tl) * np.sin(TAU * f * t) + .3 * np.exp(-t / (tl * .5)) * np.sin(TAU * f * 2.0 * t + 1) + .2 * np.exp(-t / .1) * np.sin(TAU * min(f * 5.4, 11000) * t) + .1 * np.exp(-t / .3) * np.sin(TAU * f * 3.0 * t)
    k = int(.005 * SR); y[:k] += szum_pasmo(k, 2500, 7000, m) * np.linspace(1, 0, k) * .25 * v; a = int(.0008 * SR); y[:a] *= np.linspace(0, 1, a); return konc(tlum(y, d, .55) * .5, 80)

def czelesta(m, d, v):
    f = hz(m); t = czas(2.8); tl = 1.1 * (523 / f) ** .4; y = np.exp(-t / tl) * np.sin(TAU * f * t) + .28 * np.exp(-t / (tl * .7)) * np.sin(TAU * f * 2 * t) + .1 * v * np.exp(-t / .16) * np.sin(TAU * min(f * 4.1, 10000) * t) + .05 * np.exp(-t / .06) * np.sin(TAU * min(f * 7.2, 12000) * t); a = int(.003 * SR); y[:a] *= np.linspace(0, 1, a); return konc(tlum(y, d, .4) * .5, 80)

def dzwon(m, d, v):
    f = hz(m); t = czas(5.0); y = np.zeros(len(t))
    for r, a, tl in [(.5, .35, 3.0), (1, 1, 2.2), (1.19, .5, 1.6), (1.5, .3, 1.2), (2, .6, 1.3), (2.52, .22, .8), (3.01, .2, .6), (4.1, .13, .35), (5.4, .08, .2)]: y += a * np.exp(-t / tl) * np.sin(TAU * f * r * t + r)
    a = int(.002 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y * .28, 200)

def _wib(t, hzv, gl, op, seed=0):
    r = np.random.default_rng(seed); return 1 + gl * np.clip((t - op) / .35, 0, 1) * np.sin(TAU * hzv * (1 + .04 * r.standard_normal()) * t + r.random() * TAU)

def okaryna(m, d, v):
    f = hz(m); D = d + .16; t = czas(D); sl = 1 - .018 * np.exp(-t / .028); ph = np.cumsum(f * sl * _wib(t, 5.1, .0055, .22, m)) / SR; e = adsr(len(t), .035, .12, .82, .045, d)
    y = np.sin(TAU * ph) + .16 * np.sin(TAU * 2 * ph + .4) + .11 * np.sin(TAU * 3 * ph) + .03 * np.sin(TAU * 4 * ph); od = szum_pasmo(len(t), f * .9, f * 2.6, m); y = y * (1 + .05 * np.sin(TAU * 5.1 * t)) + od * (.05 + .16 * np.exp(-t / .04)); return konc(y * e * .42 * (.75 + .25 * v))

def klarnet(m, d, v):
    f = hz(m); D = d + .14; t = czas(D); ph = np.cumsum(f * _wib(t, 4.8, .003, .3, m)) / SR; e = adsr(len(t), .03, .2, .85, .04, d); y = np.zeros(len(t))
    for k in range(1, 20):
        if f * k > 6000: break
        a = (1 if k % 2 else .1 + .05 * min(k, 8)) / k ** 1.12 / (1 + (f * k / 2300) ** 2); y += a * np.sin(TAU * k * ph + k * .5)
    y += szum_pasmo(len(t), 1200, 4000, m) * .02; return konc(y * e * .42 * (.75 + .25 * v))

def akordeon(m, d, v):
    f = hz(m); D = d + .12; t = czas(D); e = adsr(len(t), .05, .3, .88, .04, d); L = np.zeros(len(t)); R = np.zeros(len(t))
    for det, gl, gr in [(1, .8, .8), (1.0036, 1, .3), (.9967, .3, 1)]:
        for k in range(1, 26):
            if f * k > 5200: break
            a = (1 + .5 * (k == 2) + .3 * (k == 4)) / k ** 1.12 / (1 + (f * k / 2600) ** 2); s = a * np.sin(TAU * f * det * k * t + k * k * .7 * det); L += s * gl; R += s * gr
    return konc_st(np.stack([L, R], 1) * e[:, None] * .15 * (.7 + .3 * v))

def konc_st(y, ms=12):
    n = min(len(y), int(ms / 1000 * SR)); y[-n:] *= np.linspace(1, 0, n)[:, None]; return y

def _zespol(m, d, v, a, r, gl, widmo, sus=1.0, dek=.4, ile=5, roz=.0045, wib=.0042):
    """kilka głosów naraz, lekko rozstrojonych, każdy z własnym drżeniem"""
    f = hz(m); D = d + r * 4; t = czas(D); e = adsr(len(t), a, dek, sus, r, d); L = np.zeros(len(t)); R = np.zeros(len(t))
    for q in range(ile):
        g = np.random.default_rng(m * 31 + q); det = 1 + roz * (q - (ile - 1) / 2) / ((ile - 1) / 2) + .0006 * g.standard_normal(); ph = np.cumsum(f * det * _wib(t, 4.6 + g.random() * 1.3, wib, .15 + .2 * g.random(), m * 7 + q)) / SR + g.random(); pan = q / (ile - 1); s = np.zeros(len(t))
        for k in range(1, 40):
            if f * k > 7500: break
            w = widmo(f * k, k)
            if w < .002: continue
            s += w * np.sin(TAU * k * ph + g.random() * TAU)
        L += s * np.cos(pan * np.pi / 2); R += s * np.sin(pan * np.pi / 2)
    return konc_st(np.stack([L, R], 1) * e[:, None] * gl, 30)

def smyki(m, d, v):
    return _zespol(m, d, v, .14, .16, .085 * (.65 + .35 * v), lambda F, k: 1 / k ** 1.05 / (1 + (F / (1500 + 1700 * v)) ** 2.4) * (1 + .5 * np.exp(-((F - 480) / 180) ** 2)))
def spicc(m, d, v):
    return _zespol(m, min(d, .09), v, .006, .055, .15 * (.6 + .4 * v), lambda F, k: 1 / k ** .95 / (1 + (F / (1800 + 2200 * v)) ** 2.2) * (1 + .6 * np.exp(-((F - 520) / 200) ** 2)), sus=.75, dek=.08, wib=0)
def chor(m, d, v):
    def w(F, k): return (np.exp(-((F - 420) / 190) ** 2) + .5 * np.exp(-((F - 860) / 230) ** 2) + .13 * np.exp(-((F - 2500) / 420) ** 2) + .05) / k ** .55
    return _zespol(m, d, v, .26, .3, .13 * (.7 + .3 * v), w, ile=6, roz=.006, wib=.006)
def chora(m, d, v):
    def w(F, k): return (np.exp(-((F - 720) / 240) ** 2) + .7 * np.exp(-((F - 1150) / 260) ** 2) + .25 * np.exp(-((F - 2700) / 450) ** 2) + .06) / k ** .45
    return _zespol(m, d, v, .09, .2, .13 * (.7 + .3 * v), w, ile=6, roz=.006, wib=.006)

def szklo(m, d, v):
    f = hz(m); D = d + 1.4; t = czas(D); e = adsr(len(t), .22, .6, .85, .38, d); L = np.sin(TAU * np.cumsum(f * _wib(t, 4.2, .0022, .3, m)) / SR); R = np.sin(TAU * np.cumsum(f * 1.0016 * _wib(t, 3.7, .0022, .3, m + 9)) / SR + .8); o = .12 * np.sin(TAU * f * 2.002 * t) + .05 * np.sin(TAU * f * 3 * t); return konc_st(np.stack([L + o, R + o], 1) * e[:, None] * .3, 60)

def organki(m, d, v):
    """małe organy z piszczałkami"""
    f = hz(m); D = d + .1; t = czas(D); e = adsr(len(t), .018, .1, .92, .03, d); tr = 1 + .12 * np.sin(TAU * 5.6 * t); y = np.sin(TAU * f * t) + .5 * np.sin(TAU * f * 2 * t + 1) + .22 * np.sin(TAU * f * 3 * t + 2) + .2 * np.sin(TAU * f * 4 * t) + .07 * np.sin(TAU * f * 6 * t); k = int(.03 * SR); y[:k] += szum_pasmo(k, f * 1.5, f * 5, m) * np.linspace(1, 0, k) * .4; return konc(y * e * tr * .26)

def burdon(m, d, v):
    """niski, ciemny podkład"""
    f = hz(m); D = d + 1.2; t = czas(D); e = adsr(len(t), .9, 1, .95, .5, d); L = np.zeros(len(t)); R = np.zeros(len(t))
    for q, det in enumerate([.9985, 1.0012, 1.0031]):
        for k in range(1, 14):
            a = 1 / k ** 1.15 / (1 + (f * k / 420) ** 2.2) * (1 + .35 * np.sin(TAU * (.07 + .013 * k) * t + k + q)); s = a * np.sin(TAU * f * det * k * t + k * q); L += s * (1 - .3 * q); R += s * (.4 + .3 * q)
    return konc_st(np.stack([L, R], 1) * e[:, None] * .2, 80)

# ---------- perkusja (midi pomijane) ----------
def _bak(f0, spad, tl, szu, lo, hi, D, v, tony=((1, 1), (1.59, .45), (2.14, .28), (2.65, .16))):
    t = czas(D); y = np.zeros(len(t)); ph = np.cumsum(f0 * (1 + spad * np.exp(-t / .035))) / SR
    for r, a in tony: y += a * np.exp(-t / (tl / r ** .8)) * np.sin(TAU * r * ph)
    k = int(.05 * SR); y[:k] += szum_pasmo(k, lo, hi, 5) * np.exp(-np.arange(k) / SR / .012) * szu * v; a = int(.0012 * SR); y[:a] *= np.linspace(0, 1, a); return konc(y, 40)
def beben(m, d, v): return _bak(98, .35, .26, .5, 300, 1600, .9, v) * .6
def bebenek(m, d, v): return _bak(178, .2, .13, .6, 700, 3000, .5, v) * .42
def taiko(m, d, v): return _bak(66, .7, .5, .75, 160, 900, 1.6, v, ((1, 1), (1.5, .55), (2.1, .4), (2.9, .22), (3.8, .12))) * .8
def obrecz(m, d, v):
    t = czas(.12); return konc((np.sin(TAU * 1720 * t) * np.exp(-t / .012) + .6 * np.sin(TAU * 820 * t) * np.exp(-t / .02) + szum_pasmo(len(t), 1500, 5000, 3) * np.exp(-t / .006) * .5) * .3)
def klocek(m, d, v):
    t = czas(.2); f = hz(m) if m > 30 else 880; return konc((np.sin(TAU * f * t) * np.exp(-t / .035) + .5 * np.sin(TAU * f * 1.52 * t) * np.exp(-t / .02)) * .36)
def grzech(m, d, v):
    t = czas(.13); return konc(szum_pasmo(len(t), 4200, 9500, int(m) % 7) * np.minimum(t / .012, 1) * np.exp(-t / .03) * .2)
def tambur(m, d, v):
    t = czas(.32); y = sum(np.sin(TAU * f * t + i) for i, f in enumerate([5210, 6130, 7040, 8350, 9120])) / 5; return konc((y * .6 + szum_pasmo(len(t), 5000, 11000, 11)) * np.exp(-t / .06) * .13)
def klask(m, d, v):
    t = czas(.25); e = sum(np.where(t > o, np.exp(-(t - o) / .007), 0) for o in (0, .011, .021)) + np.where(t > .028, np.exp(-(t - .028) / .045), 0); return konc(szum_pasmo(len(t), 800, 2900, 21) * e * .28)
def pstryk(m, d, v):
    t = czas(.12); return konc((np.sin(TAU * 1950 * t) * np.exp(-t / .009) + szum_pasmo(len(t), 1500, 3600, 23) * np.exp(-t / .014)) * .3)
def miotla(m, d, v):
    t = czas(.22); return konc(szum_pasmo(len(t), 2500, 7500, 31) * np.minimum(t / .03, 1) * np.exp(-t / .06) * .12)
def dzwonki(m, d, v):
    t = czas(.5); y = sum(np.sin(TAU * f * t + i * 2) * np.exp(-t / (.12 + .02 * i)) for i, f in enumerate([4150, 4890, 5630, 6770, 7900])); return konc(y * .035)
def kropla(m, d, v):
    f = hz(m); t = czas(.3); ph = np.cumsum(f * (1 + .9 * (1 - np.exp(-t / .03)))) / SR; return konc(np.sin(TAU * ph) * np.exp(-t / .045) * np.minimum(t / .003, 1) * .4)
def serce(m, d, v): return _bak(58, .5, .2, .15, 90, 300, .8, v, ((1, 1), (2, .5), (3, .2))) * .8
def talerz(m, d, v):
    D = 2.6; t = czas(D); return konc(szum_pasmo(len(t), 3200, 10000, 41) * np.minimum(t / .9, 1) ** 2 * np.where(t > .9, np.exp(-(t - .9) / .5), 1) * .12, 200)

I = {k: v for k, v in globals().items() if callable(v) and k in 'harfa cymbaly lutnia pizz bas marimba kalimba pozytywka czelesta dzwon okaryna klarnet akordeon smyki spicc chor chora szklo organki burdon beben bebenek taiko obrecz klocek grzech tambur klask pstryk miotla dzwonki kropla serce talerz'.split()}

@functools.lru_cache(maxsize=4000)
def nuta(nazwa, m, d10, v10): # siła w dziesięciu stopniach, długość co 1/50 s
    y = np.asarray(I[nazwa](m, d10 / 50, v10 / 10), dtype=np.float32)
    return y if y.ndim == 2 else np.stack([y, y], 1)
