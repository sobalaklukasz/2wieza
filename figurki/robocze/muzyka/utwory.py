from silnik import *

# ================= SKLEP =================
def u1(): # Sakiewka: skoczny, figlarny, G-dur
    u = Utwor('1 Sakiewka', 116, 4, 32, swing=.62, poglos=.9, ciemny=5000, ziarno=1)
    A = 'G | G#o7 | Am7 | D7 | Bm7 | E7 | Am7, D7 | G'; B = 'Em | B7 | Em | A7 | C | C#o7 | G/D, E7 | A7, D7'
    u.akordy(' | '.join([A, A, B, A]))
    u.tor('okaryna', 'okaryna', -19, .08, .22); u.tor('klarnet', 'klarnet', -19.5, -.12, .2); u.tor('marimba', 'marimba', -26, -.35, .16); u.tor('marimba2', 'marimba', -24, .35, .16); u.tor('bas', 'bas', -22.5, 0, .05); u.tor('pizz', 'pizz', -27, .4, .2); u.tor('czelesta', 'czelesta', -27, .3, .3)
    u.tor('miotla', 'miotla', -33, .2, .1); u.tor('klocek', 'klocek', -32, -.3, .2); u.tor('obrecz', 'obrecz', -34, .1, .15); u.tor('beben', 'beben', -28, 0, .08); u.tor('tambur', 'tambur', -35, .4, .15)
    a = 'b4-.5 d5-.5 g5-1 r-.5 f#5-.5 g5-1 | f5-.5 d5-.5 b4-1 r-.5 a#4-.5 b4-1 | c5-.5 e5-.5 a5-1 r-.5 g#5-.5 a5-1 | f#5-.5 a5-.5 c6-1 b5-.5 a5-.5 f#5-1 | b5-1 r-.5 a5-.5 f#5-.5 d5-.5 f#5-1 | g#5-1 r-.5 f#5-.5 e5-.5 d5-.5 b4-1 | '
    k1 = 'c5-.5 e5-.5 a5-.5 g5-.5 f#5-.5 e5-.5 d5-.5 f#5-.5 | g5-1 d5-.5 b4-.5 g4-1 r-1'; k2 = 'c5-.5 e5-.5 g5-.5 a5-.5 c6-.5 b5-.5 a5-.5 f#5-.5 | g5-1 r-1 g5-.5 r-.5 r-1'
    b = 'e5-1.5 f#5-.5 g5-1 b5-1 | a5-1.5 g5-.5 f#5-1 d#5-1 | e5-1 b4-1 g5-1.5 f#5-.5 | e5-1 c#5-1 a4-2 | g5-1.5 e5-.5 c5-1 e5-1 | g5-1.5 e5-.5 c#5-1 a#4-1 | b4-1 d5-1 g#4-1 b4-1 | a4-1 c#5-1 d5-1 r-1'
    u.mel('okaryna', 0, a + k1, leg=.72); u.mel('okaryna', 8, a + k2, leg=.72); u.mel('klarnet', 16, b, leg=.95, v=.7); u.mel('okaryna', 24, a + k2, leg=.72, v=.8)
    u.mel('marimba2', 24, 'g4-.5 b4-.5 b4-1 r-.5 a4-.5 b4-1 | d5-.5 b4-.5 g#4-1 r-.5 g4-.5 g#4-1 | a4-.5 c5-.5 e5-1 r-.5 e5-.5 e5-1 | d5-.5 f#5-.5 a5-1 g5-.5 f#5-.5 d5-1 | f#5-1 r-.5 f#5-.5 d5-.5 b4-.5 d5-1 | e5-1 r-.5 d5-.5 b4-.5 b4-.5 g#4-1 | a4-.5 c5-.5 e5-.5 e5-.5 a5-.5 g5-.5 f#5-.5 d5-.5 | b4-1 r-1 b4-.5 r-.5 r-1', spr=False)
    u.mel('czelesta', 22, 'r-2 e6-.5 d6-.5 b5-.5 g#5-.5 | r-2 a5-.5 c6-.5 f#6-.5 a6-.5', spr=False); u.mel('czelesta', 14, 'r-2 r-.5 d6-.5 c6-.5 a5-.5 | r-2 r-.5 b5-.5 d6-1', spr=False)
    for t in range(32): # przygrywka na słabe miary
        kl = [u.a(t, b)[1] for b in range(4)]; w = 'marimba' if not 16 <= t < 24 else 'pizz'
        for b in (1, 3): [u.graj(w, t * 4 + b, m, .4, .6) for m in u.uklad(kl[b][:4], 3, 57, 71)]
        if t % 2 and t >= 8 and t < 16 or t >= 24: [u.graj(w, t * 4 + 2.5, m, .3, .4) for m in u.uklad(kl[2][:4], 2, 60, 72)]
    u.basy('bas', 0, 16, '0:r:.8 2:5:.8'); u.basy('bas', 16, 8, '0:r:.9 1:3:.9 2:5:.9 3:l:.9'); u.basy('bas', 24, 8, '0:r:.8 2:5:.8 3.5:l:.4')
    u.rytm('miotla', 8, 24, '.xoxo.xo' '.xoxoxxo'); u.rytm('klocek', 0, 16, 'x...o.x. ..x.x...', m=81); u.rytm('klocek', 24, 8, 'x..xo.x. ..x.x..x', m=81); u.rytm('obrecz', 16, 8, '..x...x.'); u.rytm('beben', 8, 24, 'x...o...'); u.rytm('tambur', 24, 8, '..x...x.')
    return u

def u2(): # Herbata u kupca: ciepły, spokojny walc C-dur
    u = Utwor('2 Herbata', 92, 3, 32, poglos=1.5, ciemny=4200, ziarno=2)
    A1 = 'C | Em | F | C/E | Dm | Am | F | G'; A2 = 'C | Em | F | Fm6 | C/G | Am | G7 | C'; B = 'Am | E7/G# | Am/G | D7/F# | F | C/E | D7 | G'
    u.akordy(' | '.join([A1, A2, B, A2]))
    u.tor('pozytywka', 'pozytywka', -20, .12, .34); u.tor('okaryna', 'okaryna', -21, -.15, .3); u.tor('harfa', 'harfa', -24, -.3, .26); u.tor('akordeon', 'akordeon', -29, .15, .22); u.tor('bas', 'bas', -25, 0, .07); u.tor('smyki', 'smyki', -29, 0, .35); u.tor('dzwonki', 'dzwonki', -40, .4, .4); u.tor('miotla', 'miotla', -38, -.2, .15); u.tor('czelesta', 'czelesta', -28, .35, .35)
    m1 = 'e5-1.5 f5-.5 g5-1 | b5-2 g5-1 | a5-1.5 g5-.5 f5-1 | e5-2 c5-1 | d5-1.5 e5-.5 f5-1 | e5-1 c5-1 a4-1 | a4-1 c5-1 f5-1 | d5-2 r-1'
    m2 = 'e5-1.5 f5-.5 g5-1 | b5-1.5 c6-.5 b5-1 | a5-1 c6-1 a5-1 | g#5-1.5 g5-.5 f5-1 | g5-1 e5-1 c5-1 | e5-1.5 d5-.5 c5-1 | b4-1 d5-1 f5-1 | e5-1 c5-1 r-1'
    b = 'c6-2 b5-.5 a5-.5 | g#5-1.5 a5-.5 b5-1 | a5-1 e5-1 c5-1 | f#5-2 a5-1 | a5-1.5 g5-.5 f5-1 | g5-1 e5-1 c5-1 | d5-1 e5-1 f#5-1 | g5-2 r-1'
    u.mel('pozytywka', 0, m1, okt=1, v=.7); u.mel('pozytywka', 8, m2, okt=1, v=.72); u.mel('okaryna', 16, b, v=.75, leg=.97); u.mel('pozytywka', 24, m2, okt=1, v=.72)
    u.mel('okaryna', 24, 'c5-2 e5-1 | g5-2 e5-1 | f5-2 f5-1 | f5-2 d5-1 | e5-2 g5-1 | c5-2 a4-1 | g4-1 b4-1 d5-1 | c5-2 r-1', v=.5, leg=.97, spr=False)
    u.mel('czelesta', 16, 'r-1 r-.5 c6-.5 e6-1 | r-1 r-.5 e6-.5 d6-1 | r-1 r-.5 c6-.5 e6-1 | r-1 r-.5 c6-.5 a5-1 | r-1 r-.5 c6-.5 a5-1 | r-1 r-.5 g5-.5 c6-1 | r-1 r-.5 c6-.5 a5-1 | r-1 b5-.5 d6-.5 g6-1', v=.5, spr=False)
    u.arp('harfa', 0, 8, '- 1 2 3 2 1', .5, 52, 74, 4, .55); u.arp('harfa', 8, 8, '0 1 2 3 2 1', .5, 50, 74, 4, .6); u.arp('harfa', 16, 8, '0 2 3 4 3 2', .5, 48, 76, 5, .6); u.arp('harfa', 24, 8, '0 1 2 3 2 1', .5, 50, 74, 4, .62)
    u.basy('bas', 0, 32, '0:r:2.2', v=.7); u.tlo('akordeon', 8, 8, 55, 70, 3, .5); u.tlo('smyki', 16, 16, 55, 72, 3, .5); u.rytm('dzwonki', 0, 32, 'x.....' '......'); u.rytm('miotla', 8, 24, '..x.o.')
    return u

def u3(): # Szop na palcach: skradanka, e-moll
    u = Utwor('3 Szop na palcach', 104, 4, 32, swing=.64, poglos=.8, ciemny=4600, ziarno=3)
    A = 'Em | EmM7/D# | Em7/D | Em6/C# | Am | Em | C7 | B7'; B = 'Am | Am | Em | Em | F#m7b5 | B7 | Em | B7'
    u.akordy(' | '.join([A, A, B, A]))
    u.tor('klarnet', 'klarnet', -19.5, .1, .2); u.tor('kalimba', 'kalimba', -20, -.1, .22); u.tor('marimba', 'marimba', -24.5, .35, .2); u.tor('bas', 'bas', -21, 0, .05); u.tor('pizz', 'pizz', -26, -.35, .18); u.tor('pstryk', 'pstryk', -30, .2, .22); u.tor('miotla', 'miotla', -34, -.15, .1); u.tor('klocek', 'klocek', -33, .45, .25); u.tor('akordeon', 'akordeon', -30, -.2, .2); u.tor('beben', 'bebenek', -31, -.3, .15)
    a = 'r-1 b4-.5 r-.5 e5-.5 r-.5 g5-.5 f#5-.5 | r-.5 e5-.5 d#5-2 r-1 | r-1 b4-.5 r-.5 e5-.5 r-.5 g5-.5 a5-.5 | a#5-.5 a5-.5 g5-.5 e5-.5 c#5-2 | r-1 e5-.5 r-.5 a5-.5 r-.5 c6-.5 b5-.5 | a5-.5 g5-.5 e5-2 r-1 | g5-.5 r-.5 g5-.5 a#5-.5 a5-.5 g5-.5 e5-1 | '
    b = 'c5-.5 e5-.5 a5-.5 e5-.5 c6-1 b5-.5 a5-.5 | g#5-1 a5-1 e5-2 | b4-.5 e5-.5 g5-.5 e5-.5 b5-1 a5-.5 g5-.5 | f#5-1 g5-1 e5-2 | c5-.5 f#5-.5 a5-.5 f#5-.5 c6-1 b5-.5 a5-.5 | b5-1 a5-.5 f#5-.5 d#5-1 b4-1 | e5-.5 r-.5 g5-.5 r-.5 b5-.5 r-.5 e6-1 | d#6-.5 b5-.5 a5-.5 f#5-.5 d#5-1 r-1'
    k1 = 'd#5-1 f#5-1 b4-1 r-1'; k2 = 'd#5-.5 f#5-.5 a5-.5 c6-.5 b5-1 r-1'
    u.mel('klarnet', 0, a + k1, leg=.7, v=.7); u.mel('klarnet', 8, a + k2, leg=.7, v=.75); u.mel('marimba', 8, a + k2, okt=-1, v=.6, spr=False); u.mel('kalimba', 16, b, v=.75); u.mel('klarnet', 24, a + k1, leg=.7, v=.78); u.mel('kalimba', 24, a + k1, okt=1, v=.5, spr=False)
    u.basy('bas', 0, 16, '0:r:1.4 2:5:.8 3:r:.6'); u.basy('bas', 16, 8, '0:r:.9 1:5:.9 2:8:.9 3:l:.9'); u.basy('bas', 24, 8, '0:r:1.4 2:5:.8 3:r:.6 3.5:l:.4')
    for t in range(32):
        if t % 2 and not 16 <= t < 24: [u.graj('pizz', t * 4 + b, m, .3, .55) for b in (1.5, 3.5) for m in u.uklad(u.a(t)[1], 3, 58, 72)]
        if 16 <= t < 24: [u.graj('pizz', t * 4 + b, m, .3, .55) for b in (1, 3) for m in u.uklad(u.a(t)[1], 3, 56, 70)]
    u.tlo('akordeon', 16, 8, 55, 69, 2, .45); u.rytm('pstryk', 0, 32, '..x...x.'); u.rytm('miotla', 4, 28, 'x.oxx.ox'); u.rytm('klocek', 8, 8, '.......x ...x.o..', m=79); u.rytm('klocek', 24, 8, '.......x ...x.o..', m=79); u.rytm('beben', 16, 8, 'x..o..x.')
    return u

def u4(): # Jarmark: taniec na sześć, D-dur
    u = Utwor('4 Jarmark', 336, 6, 64, poglos=.9, ciemny=5200, ziarno=4) # bit = ósemka
    A = 'D | D | C | C | D | G | A | D'; B = 'D | Bm | G | A | D | C | G, A | D'
    u.akordy(' | '.join([A, A, B, B, A, A, B, B]))
    u.tor('cymbaly', 'cymbaly', -20, .1, .18); u.tor('okaryna', 'okaryna', -19.5, -.15, .2); u.tor('akordeon', 'akordeon', -20.5, .2, .16); u.tor('lutnia', 'lutnia', -26, -.4, .15); u.tor('bas', 'bas', -22.5, 0, .05); u.tor('burdon', 'akordeon', -32, .3, .2); u.tor('beben', 'beben', -23, 0, .1); u.tor('bebenek', 'bebenek', -29, -.25, .14); u.tor('tambur', 'tambur', -33, .35, .14); u.tor('klask', 'klask', -30, -.1, .3); u.tor('grzech', 'grzech', -36, .5, .1)
    a = 'd5-1 f#5-1 a5-1 a5-1 g5-1 f#5-1 | g5-1 f#5-1 e5-1 f#5-1 d5-1 a4-1 | c5-1 e5-1 g5-1 g5-1 f#5-1 e5-1 | e5-1 g5-1 e5-1 d5-1 c5-1 e5-1 | d5-1 f#5-1 a5-1 a5-1 g5-1 f#5-1 | b5-2 g5-1 a5-2 g5-1 | f#5-1 e5-1 c#5-1 a4-1 c#5-1 e5-1 | '
    b = 'a5-2 d6-1 d6-1 c#6-1 d6-1 | b5-1 a5-1 f#5-1 d5-2 f#5-1 | g5-2 b5-1 b5-1 a5-1 g5-1 | a5-1 g5-1 e5-1 c#5-2 e5-1 | f#5-2 a5-1 d6-1 c#6-1 d6-1 | c6-1 b5-1 a5-1 g5-2 e5-1 | g5-1 a5-1 b5-1 a5-1 g5-1 e5-1 | '
    k1 = 'd5-1 e5-1 f#5-1 d5-2 r-1'; k2 = 'd5-3 d5-2 r-1'
    u.mel('cymbaly', 0, a + k1, v=.7); u.mel('cymbaly', 8, a + k2, v=.72); u.mel('okaryna', 8, a + k2, leg=.75, v=.65); u.mel('akordeon', 16, b + k1, leg=.8, v=.75); u.mel('akordeon', 24, b + k2, leg=.8, v=.75); u.mel('cymbaly', 24, b + k2, v=.6, spr=False)
    u.mel('lutnia', 32, a + k1, v=.85); u.mel('cymbaly', 40, a + k2, v=.72); u.mel('akordeon', 40, a + k2, leg=.8, v=.6, spr=False); u.mel('okaryna', 48, b + k1, leg=.75, v=.78); u.mel('okaryna', 56, b + k2, leg=.75, v=.8); u.mel('akordeon', 56, b + k2, okt=-1, leg=.8, v=.6, spr=False); u.mel('cymbaly', 56, b + k2, v=.6, spr=False)
    for t in range(64):
        if 32 <= t < 40: continue
        for b in (2, 5): [u.graj('lutnia', t * 6 + b, m, .8, .55) for m in u.uklad(u.a(t, b)[1], 3, 55, 69)]
    u.basy('bas', 0, 32, '0:r:2 3:5:2'); u.basy('bas', 40, 24, '0:r:2 3:5:2'); u.rytm('beben', 4, 28, 'X..x.o', krok=1); u.rytm('beben', 32, 8, 'x.....', krok=1); u.rytm('beben', 40, 24, 'X..x.o X..x.x', krok=1); u.rytm('bebenek', 8, 24, '..o..x .ox.ox', krok=1); u.rytm('bebenek', 44, 20, '..o..x .ox.ox', krok=1)
    u.rytm('tambur', 16, 16, 'x.ox.o', krok=1); u.rytm('tambur', 48, 16, 'x.ox.o', krok=1); u.rytm('klask', 24, 8, '...x..', krok=1); u.rytm('klask', 48, 16, '...x..', krok=1); u.rytm('grzech', 0, 64, 'oxoxox', krok=1)
    for t in list(range(0, 8)) + list(range(32, 40)): [u.graj('burdon', t * 6, m, 5.9, .5) for m in ((45, 57) if t % 8 == 6 else (50, 57))]
    return u

# ================= ARENY =================
def u5(): # Leśny szlak: marsz przez las, d-moll dorycki
    u = Utwor('5 Leśny szlak', 100, 4, 36, poglos=1.7, ciemny=5200, ziarno=5, jasno=6)
    A = 'Dm | C | G/B | Dm | Dm | C | Am | Dm'; B = 'Bb | F/A | C | Dm | Bb | F | Gm | A'
    u.akordy(' | '.join(['Dm | Dm | C | Dm', A, A, B, A]))
    u.tor('okaryna', 'okaryna', -19.5, .1, .32); u.tor('harfa', 'harfa', -23, -.3, .25); u.tor('smyki', 'smyki', -26.5, .1, .35); u.tor('kontra', 'smyki', -24.5, .25, .35); u.tor('cymbaly', 'cymbaly', -24, .35, .25); u.tor('bas', 'bas', -24, 0, .08); u.tor('beben', 'beben', -23.5, 0, .16); u.tor('bebenek', 'bebenek', -28.5, .25, .2); u.tor('grzech', 'grzech', -35, -.4, .15); u.tor('taiko', 'taiko', -26, 0, .3)
    a = 'a4-1 d5-1 e5-.5 f5-.5 d5-1 | e5-.5 c5-.5 g4-2 r-1 | b4-1 d5-1 g5-1 f5-.5 e5-.5 | f5-1 d5-2 r-1 | a5-1.5 g5-.5 f5-1 e5-1 | g5-1.5 f5-.5 e5-1 c5-1 | e5-1 d5-.5 c5-.5 a4-1 c5-1 | d5-3 r-1'
    b = 'd5-1 f5-1 a#5-1.5 a5-.5 | a5-2 f5-1 c5-1 | e5-1 g5-1 c6-1.5 b5-.5 | a5-3 r-1 | a#5-1.5 a5-.5 g5-.5 f5-.5 d5-1 | c5-1 f5-1 a5-2 | a#5-1 a5-.5 g5-.5 d5-1 g5-1 | a5-2 e5-1 c#5-1'
    u.mel('okaryna', 4, a, v=.7, leg=.96); u.mel('okaryna', 12, a, v=.75, leg=.96); u.mel('okaryna', 20, b, v=.82, leg=.97); u.mel('okaryna', 28, a, v=.78, leg=.96); u.mel('cymbaly', 28, a, v=.55, spr=False)
    u.mel('kontra', 12, 'f4-2 a4-2 | g4-3 e4-1 | d4-2 g4-2 | a4-3 r-1 | f4-2 a4-2 | e4-2 g4-2 | c5-2 e4-2 | f4-3 r-1', v=.6, leg=1); u.mel('kontra', 28, 'd4-2 f4-1 a4-1 | g4-2 e4-2 | g4-2 b4-2 | a4-3 r-1 | d5-2 c5-1 a4-1 | c5-2 g4-2 | a4-2 e4-2 | f4-3 r-1', v=.7, leg=1)
    u.arp('harfa', 0, 20, '0 2 3 2 4 2 3 2', .5, 50, 77, 5, .55); u.arp('harfa', 20, 8, '0 1 2 3 4 3 2 1', .5, 48, 77, 5, .62); u.arp('harfa', 28, 8, '0 2 3 2 4 2 3 2', .5, 50, 77, 5, .6)
    u.tlo('smyki', 20, 8, 53, 70, 3, .6); u.basy('bas', 4, 16, '0:r:1.8 2:5:1.5'); u.basy('bas', 20, 8, '0:r:1.4 1.5:r:.4 2:5:1 3:8:.8'); u.basy('bas', 28, 8, '0:r:1.8 2:5:1 3.5:l:.4')
    u.rytm('beben', 2, 18, 'X..o x... X..o x.o.'); u.rytm('beben', 20, 16, 'X..xx.o. X..xx.xo'); u.rytm('bebenek', 12, 24, '..x...x. ..x..ox.'); u.rytm('grzech', 4, 32, 'xoxoxoxo'); u.rytm('taiko', 20, 16, 'X....... ........')
    return u

def u6(): # Mokradła: na pięć, bulgoczące
    u = Utwor('6 Mokradła', 112, 5, 28, poglos=1.3, ciemny=4800, ziarno=6, jasno=5)
    A = 'Am | Am | Bb | Am | Am | F | E7 | Am'; B = 'Dm | Am | Dm | Am | F | C | Bb | E7'
    u.akordy(' | '.join(['Am | Am | Bb | Am', A, B, A]))
    u.tor('kalimba', 'kalimba', -22.5, -.25, .24); u.tor('klarnet', 'klarnet', -19.5, .1, .28); u.tor('marimba', 'marimba', -19.5, .25, .2); u.tor('bas', 'bas', -22, 0, .07); u.tor('nisko', 'marimba', -24, -.1, .12); u.tor('kropla', 'kropla', -30, .4, .45); u.tor('kropla2', 'kropla', -31, -.5, .45); u.tor('grzech', 'grzech', -33, .3, .14); u.tor('bebenek', 'bebenek', -27, -.2, .2); u.tor('beben', 'beben', -25, 0, .12); u.tor('klocek', 'klocek', -31, -.45, .3); u.tor('chor', 'chor', -30, 0, .4)
    a = 'a4-1.5 c5-.5 e5-1 d5-1 c5-1 | d5-1 c5-1 a4-2 r-1 | d5-1.5 f5-.5 a#5-1 g5-1 f5-1 | e5-3 r-2 | c5-1.5 e5-.5 a5-1 g5-1 e5-1 | a5-1 f5-1 c5-2 a4-1 | b4-1 d5-1 g#4-1 b4-1 e5-1 | a4-3 r-2'
    b = 'd5-.5 r-.5 f5-.5 r-.5 a5-1 g5-.5 f5-.5 d5-1 | e5-.5 r-.5 c5-.5 r-.5 a4-1 r-2 | d5-.5 r-.5 f5-.5 r-.5 a5-1 b5-.5 a5-.5 f5-1 | e5-1 a5-1 e5-1 r-2 | f5-.5 a5-.5 c6-1 a5-1 f5-1 c5-1 | e5-.5 g5-.5 c6-1 g5-1 e5-1 c5-1 | d5-.5 f5-.5 a#5-1 f5-1 d5-1 a#4-1 | b4-1 d5-1 e5-1 g#5-1 r-1'
    u.mel('klarnet', 4, a, okt=-1, v=.72, leg=.95); u.mel('marimba', 12, b, v=.78); u.mel('klarnet', 20, a, okt=-1, v=.78, leg=.95); u.mel('marimba', 20, a, v=.5, spr=False)
    u.arp('kalimba', 0, 28, '0 2 3 2 1 3 4 2 3 1', .5, 57, 79, 5, .6); u.basy('bas', 2, 26, '0:r:1.3 1.5:r:.4 3:5:1 4:r:.6'); u.basy('nisko', 12, 16, '0:8:.5 1.5:8:.5 3:5:.5')
    u.rytm('bebenek', 4, 24, 'x..o..x.o.'); u.rytm('beben', 2, 26, 'X.....x...'); u.rytm('grzech', 4, 24, 'xoxoxoxoxo'); u.rytm('klocek', 12, 16, '...x....x.', m=74)
    for i, (b, m) in enumerate([(3.5, 72), (11, 79), (18.5, 76), (24, 69), (33.5, 81), (41, 74), (47.5, 72), (56, 79), (63.5, 76), (71, 72), (78.5, 81), (86, 74), (93.5, 69), (101, 77), (108.5, 72), (116, 79), (123.5, 76), (131, 72), (138, 81)]): u.graj('kropla' if i % 2 else 'kropla2', b, m, .3, .6); u.graj('kropla' if i % 2 else 'kropla2', b + .33, m + 5, .3, .35)
    u.tlo('chor', 12, 16, 53, 69, 3, .5)
    return u

def u7(): # Kryształowa jaskinia: przestrzeń i szkło, h-moll
    u = Utwor('7 Kryształowa jaskinia', 76, 4, 28, poglos=3.4, ciemny=6500, ziarno=7, jasno=8)
    A = 'Bm | GM7 | D | A | Bm | GM7 | Em7 | F#sus4, F#'; B = 'G | A | F#m | Bm | G | A | D | F#'
    u.akordy(' | '.join(['Bmadd9 | Bmadd9 | GM7 | GM7', A, B, A]))
    u.tor('szklo', 'szklo', -20, .1, .45); u.tor('czelesta', 'czelesta', -23.5, -.3, .4); u.tor('harfa', 'harfa', -24, .3, .35); u.tor('burdon', 'burdon', -25, 0, .2); u.tor('chor', 'chor', -26, 0, .5); u.tor('dzwon', 'dzwon', -30, -.4, .55); u.tor('serce', 'serce', -26, 0, .2); u.tor('bas', 'bas', -26, 0, .12); u.tor('kropla', 'kropla', -33, .5, .7); u.tor('bebenek', 'bebenek', -31, .2, .5); u.tor('pozytywka', 'pozytywka', -27, .35, .45)
    a = 'f#5-2 e5-1 d5-1 | b4-3 d5-1 | a5-2 f#5-2 | e5-3 r-1 | d5-1 e5-1 f#5-2 | g5-2 f#5-1 d5-1 | e5-2 g5-2 | b4-2 a#4-2'
    b = 'd6-2 b5-2 | c#6-2 a5-2 | a5-1.5 b5-.5 c#6-2 | b5-3 r-1 | b5-1 a5-1 g5-1 d5-1 | e5-2 a5-2 | f#5-3 e5-1 | c#5-2 a#4-2'
    u.mel('szklo', 4, a, v=.7, leg=1); u.mel('pozytywka', 12, b, v=.65); u.mel('szklo', 12, b, v=.6, leg=1, spr=False); u.mel('szklo', 20, a, v=.75, leg=1); u.mel('pozytywka', 20, a, okt=1, v=.45, spr=False)
    u.arp('czelesta', 0, 12, '0 2 4 3 1 3 4 2', .5, 59, 86, 5, .5); u.arp('czelesta', 12, 8, '0 1 2 3 4 3 2 1', .5, 57, 86, 5, .5); u.arp('czelesta', 20, 8, '0 2 4 3 1 3 4 2', .5, 59, 86, 5, .55)
    u.arp('harfa', 12, 16, '0 - 1 - 2 - 3 -', .5, 45, 69, 4, .6)
    for t in range(28): u.graj('burdon', t * 4, 35 + (u.a(t)[0] - 11) % 12, 3.9, .7)
    u.tlo('chor', 12, 16, 54, 71, 3, .6); u.basy('bas', 4, 24, '0:r:3', lo=35, v=.6); u.rytm('serce', 4, 24, 'x.o..... ........' 'x.o..... ......o.'); u.rytm('bebenek', 12, 16, '....x..o ....x...')
    for t, m in [(0, 71), (4, 66), (8, 71), (12, 67), (16, 71), (20, 66), (24, 71)]: u.graj('dzwon', t * 4, m, 4, .6)
    for b, m in [(6.5, 83), (22.5, 78), (39.5, 86), (54.5, 81), (70.5, 83), (87.5, 78), (102.5, 86)]: u.graj('kropla', b, m, .3, .5)
    return u

def u8(): # Cmentarny walc: straszny na wesoło, e-moll
    u = Utwor('8 Cmentarny walc', 144, 3, 56, poglos=1.6, ciemny=4200, ziarno=8)
    A = 'Em | Em | Am | Em | C | Em | F#o | B7 | Em | Em | Am | Em | C | B7 | Em | Em'; B = 'G | D | Am | Em | C | G | F#o | B7 | G | D7 | Am | Em | C | Am | B7 | Em'
    u.akordy(' | '.join(['Em | Em | F#o | B7 | Em | Em | B7 | B7', A, B, A]))
    u.tor('pozytywka', 'pozytywka', -20, .15, .32); u.tor('organki', 'organki', -26, -.2, .25); u.tor('melorg', 'organki', -20.5, .1, .25); u.tor('bas', 'bas', -22, 0, .08); u.tor('pizz', 'pizz', -25, .35, .2); u.tor('chor', 'chor', -27, 0, .4); u.tor('klocek', 'klocek', -29, .45, .3); u.tor('klocek2', 'klocek', -31, -.45, .3); u.tor('dzwon', 'dzwon', -31, -.3, .5); u.tor('beben', 'beben', -26, 0, .15); u.tor('tambur', 'tambur', -36, .3, .2); u.tor('czelesta', 'czelesta', -25, .3, .3)
    a = 'e5-1 g5-1 b5-1 | b5-2 a#5-1 | a5-1 c6-1 a5-1 | g5-3 | g5-1 e5-1 c5-1 | b4-1 e5-1 g5-1 | f#5-2 a5-1 | d#5-2 f#5-1 | e5-1 g5-1 b5-1 | e6-2 d#6-1 | c6-1 b5-1 a5-1 | b5-3 | a5-1 g5-1 e5-1 | f#5-1 d#5-1 b4-1 | e5-2 r-1 | e5-1 r-2'
    b = 'd5-1 g5-1 b5-1 | a5-2 f#5-1 | c5-1 e5-1 a5-1 | g5-2 e5-1 | e5-1 g5-1 c6-1 | b5-2 g5-1 | a5-1 f#5-1 c5-1 | b4-1 d#5-1 f#5-1 | g5-1 b5-1 d6-1 | c6-2 a5-1 | a5-1 e5-1 c5-1 | b4-1 e5-1 g5-1 | e5-1 d5-1 c5-1 | c5-1 e5-1 a5-1 | f#5-1 a5-1 d#5-1 | e5-2 r-1'
    u.mel('pozytywka', 8, a, okt=1, v=.72, spr=False); u.mel('melorg', 24, b, v=.7, leg=.85, spr=False); u.mel('czelesta', 24, b, okt=1, v=.45, spr=False); u.mel('pozytywka', 40, a, okt=1, v=.75, spr=False); u.mel('melorg', 40, a, v=.55, leg=.8, spr=False)
    for t in range(56):
        w = 'pizz' if t < 24 else 'organki'
        for b in (1, 2): [u.graj(w, t * 3 + b, m, .45, .6 if b == 1 else .5) for m in u.uklad(u.a(t)[1], 3, 55, 69)]
        if t >= 40: [u.graj('pizz', t * 3 + b, m, .4, .5) for b in (1, 2) for m in u.uklad(u.a(t)[1], 2, 59, 72)]
    u.basy('bas', 0, 56, '0:r:.9'); u.tlo('chor', 24, 32, 55, 71, 3, .6); u.rytm('beben', 16, 40, 'x..', krok=1); u.rytm('tambur', 24, 32, '.xo', krok=1)
    u.rytm('klocek', 4, 52, '...... ..o.x. ...... x.xoxo', krok=.5, m=84); u.rytm('klocek2', 4, 52, '...... ...o.x ...... .x.x.x', krok=.5, m=77)
    for t in (0, 8, 16, 24, 32, 40, 48): u.graj('dzwon', t * 3, 67 if t in (24, 32) else 64, 3, .6)
    return u

def u9(): # Gwiezdna świątynia: podniosły, c-moll
    u = Utwor('9 Gwiezdna świątynia', 84, 4, 28, poglos=2.8, ciemny=5800, ziarno=9, jasno=7)
    A = 'Cm | Ab | Eb | Bb | Cm | Ab | Fm | G'; B = 'Ab | Bb | Gm | Cm | Ab | Bb | Eb | G'
    u.akordy(' | '.join(['Cm | Cm | Ab | G', A, B, A]))
    u.tor('chora', 'chora', -24, 0, .42); u.tor('chor', 'chor', -26, 0, .42); u.tor('smyki', 'smyki', -20, .12, .38); u.tor('okaryna', 'okaryna', -20.5, -.1, .4); u.tor('harfa', 'harfa', -23.5, -.35, .3); u.tor('czelesta', 'czelesta', -27, .4, .4); u.tor('bas', 'smyki', -25, 0, .2); u.tor('taiko', 'taiko', -23, 0, .28); u.tor('bebenek', 'bebenek', -30, .3, .35); u.tor('dzwon', 'dzwon', -29, -.3, .5); u.tor('talerz', 'talerz', -33, .1, .3)
    a = 'g4-2 c5-1 d5-1 | d#5-3 d5-.5 c5-.5 | a#4-2 d#5-1 g5-1 | f5-1 d5-1 a#4-2 | c5-1 d5-1 d#5-1 g5-1 | g#5-3 g5-1 | f5-1 g#5-1 g5-1 f5-1 | d5-3 r-1'
    b = 'c5-1 d#5-1 g#5-2 | f5-1 a#5-1.5 g#5-.5 f5-1 | g5-2 a#5-1 d6-1 | c6-3 a#5-1 | g#5-1.5 a#5-.5 c6-1 g#5-1 | a#5-1.5 c6-.5 d6-2 | d#6-2 a#5-1 g5-1 | g5-1 f5-1 d5-1 b4-1'
    u.mel('okaryna', 4, a, v=.72, leg=.98); u.mel('smyki', 12, b, v=.85, leg=1); u.mel('smyki', 20, a, v=.8, leg=1); u.mel('okaryna', 20, a, okt=0, v=.6, leg=.98, spr=False); u.mel('czelesta', 12, b, okt=1, v=.45, spr=False)
    u.arp('harfa', 0, 12, '0 1 2 3 4 3 2 1', .5, 48, 75, 5, .6); u.arp('harfa', 12, 16, '0 1 2 3 4 3 2 3 4 3 2 1 2 3 2 1', .25, 48, 79, 5, .5)
    u.tlo('chor', 0, 12, 55, 70, 3, .6); u.tlo('chora', 12, 16, 55, 72, 4, .7)
    for t in range(28): r = 36 + u.a(t)[0] % 12; u.graj('bas', t * 4, r, 3.9, .7); u.graj('bas', t * 4, r + 12, 3.9, .55)
    u.rytm('taiko', 4, 8, 'X....... x.....o.'); u.rytm('taiko', 12, 16, 'X..o x... X..o x.oo'); u.rytm('bebenek', 12, 16, '..o...x. ..o..ox.')
    for t in (0, 4, 8, 12, 16, 20, 24): u.graj('dzwon', t * 4, 60, 4, .6)
    for t in (11, 19, 27): u.graj('talerz', t * 4 + 2.6, 60, 2, .7)
    return u

def u10(): # Bitwa na planszy: szybki, na bossów, d-moll
    u = Utwor('10 Bitwa na planszy', 138, 4, 44, poglos=1.4, ciemny=4600, ziarno=10)
    A = 'Dm | Dm | Bb | C | Dm | Dm | Gm | A'; B = 'F | C | Gm | Dm | Bb | F | Gm | A'
    u.akordy(' | '.join(['Dm | Dm | Dm | Dm', A, A, B, A, 'Dm | C | Bb | A | Dm | C | Gm | A']))
    u.tor('cymbaly', 'cymbaly', -20, .2, .18); u.tor('smyki', 'smyki', -19.5, -.1, .28); u.tor('spicc', 'spicc', -22, -.25, .18); u.tor('nisko', 'spicc', -22.5, .2, .12); u.tor('bas', 'bas', -23, 0, .06); u.tor('taiko', 'taiko', -24, 0, .2); u.tor('beben', 'beben', -25.5, -.2, .14); u.tor('bebenek', 'bebenek', -27, .3, .16); u.tor('chora', 'chora', -26, 0, .35); u.tor('tambur', 'tambur', -34, .4, .14); u.tor('talerz', 'talerz', -32, .1, .2); u.tor('klask', 'klask', -31, -.1, .25)
    a = 'd5-1.5 a4-1.5 d5-1 | f5-1.5 e5-.5 d5-1 a4-1 | d5-1.5 f5-1.5 a#5-1 | a5-.5 g5-.5 e5-2 c5-1 | d5-1.5 a4-1.5 d5-1 | f5-1 g5-1 a5-2 | a#5-1.5 a5-.5 g5-1 d5-1 | a5-1 e5-1 c#5-1 a4-1'
    b = 'a5-2 c6-1 a5-1 | g5-2 e5-1 g5-1 | a#5-1.5 a5-.5 g5-1 a#5-1 | a5-3 r-1 | f5-1 a#5-1 d6-2 | c6-1 a5-1 f5-2 | g5-1 a5-1 a#5-1 d6-1 | c#6-2 a5-1 e5-1'
    u.mel('cymbaly', 4, a, v=.75); u.mel('cymbaly', 12, a, v=.78); u.mel('smyki', 12, a, okt=-1, v=.7, leg=.95, spr=False); u.mel('smyki', 20, b, v=.88, leg=1); u.mel('cymbaly', 28, a, okt=0, v=.8); u.mel('smyki', 28, a, v=.8, leg=.95)
    for t in range(44): # ostinato 3+3+2
        kl = u.a(t)[1]; g = u.uklad(kl, 3, 57, 70)
        for i, c in enumerate([0, 1, 2, 0, 1, 2, 0, 1]):
            if t >= 36 and i % 2: continue
            u.graj('spicc', t * 4 + i * .5, g[c], .3, .85 if i in (0, 3, 6) else .5)
        r = 38 + (u.a(t)[0] - 2) % 12
        for i, v in [(0, .9), (1.5, .7), (3, .8)]: u.graj('nisko', t * 4 + i, r, .3, v); u.graj('nisko', t * 4 + i, r + 12, .3, v * .8)
    u.basy('bas', 4, 32, '0:r:1.2 1.5:r:1.2 3:5:.8', lo=38); u.basy('bas', 36, 8, '0:r:3', lo=38)
    u.rytm('taiko', 0, 36, 'X..xo.x. X..xo.xo'); u.rytm('taiko', 36, 4, 'X....... x.....o.'); u.rytm('taiko', 40, 4, 'X..o..x. X.oxo.xx'); u.rytm('beben', 4, 32, '..o..o.x ..o.xo.x'); u.rytm('bebenek', 12, 24, 'oxooxoxo oxooxoxx'); u.rytm('tambur', 20, 16, '..x...x.'); u.rytm('klask', 28, 8, '..x...x.')
    u.tlo('chora', 20, 8, 55, 72, 3, .7); u.tlo('chora', 36, 8, 55, 72, 3, .6)
    for t in (3, 19, 27, 43): u.graj('talerz', t * 4 + 1.9, 60, 2, .8)
    return u

WSZYSTKIE = [u1, u2, u3, u4, u5, u6, u7, u8, u9, u10]

def zrob(i):
    import time; t = time.time(); u = WSZYSTKIE[i - 1](); u.zmiksuj(); os.makedirs('wav', exist_ok=True); u.zapisz(f'wav/{i}.wav'); np.save(f'wav/{i}.npy', u.y.astype(np.float32)); return i, u.opis + f' ({time.time() - t:.0f}s)', u.uwagi, u.n
if __name__ == '__main__':
    from multiprocessing import Pool
    import json
    ktore = [int(x) for x in sys.argv[1:]] or list(range(1, 11))
    with Pool(min(6, len(ktore))) as p:
        for i, o, w, n in p.imap_unordered(zrob, ktore): print(o); [print('   ', q) for q in w]
