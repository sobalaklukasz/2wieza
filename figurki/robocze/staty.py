# Statystyki do balansu: gdzie gracze giną, ile trwają walki, co zabiera życie, które comba, rzeczy i kości wygrywają. Zapisy nie mówią, kto grał (logi.js, LOGI.md).
#   python staty.py                 ostatnie 14 dni ze strony testowej, wszystkie wersje gry
#   python staty.py --dni 30 --od-wersji 262 --tryb podroz|egzamin|wyzwanie|duo
#   python staty.py --v1            wydana gra
#   python staty.py plik.json       plik z --zapisz, z boty/logi_test.mjs albo „Export JSON”
# Jedna „gra” to jedno włączenie strony. Dwie gry tego samego gracza są tu dwiema osobnymi grami i nie da się tego odróżnić (tak chciał autor).
import argparse, collections as co, datetime as dt, json, os, re, statistics as st, sys, urllib.request
sys.stdout.reconfigure(encoding='utf-8'); TU = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('plik', nargs='?'); ap.add_argument('--dni', type=int, default=14); ap.add_argument('--od-wersji', type=int, default=0); ap.add_argument('--tryb'); ap.add_argument('--v1', action='store_true'); ap.add_argument('--zapisz'); ap.add_argument('--min', type=int, default=3, help='od ilu walk pokazywać wiersz'); a = ap.parse_args()


def zapisy(x):
    if isinstance(x, dict):
        if 'e' in x and 's' in x and 'n' in x: yield x
        else:
            for v in x.values(): yield from zapisy(v)


def J(v, inne=()):
    try: return json.loads(v)
    except (TypeError, ValueError): return inne


if a.plik: dane = json.load(open(a.plik, encoding='utf-8'))
else:
    baza = re.search(r"BAZA = '([^']+)'", open(os.path.join(TU, '..', 'logi.js'), encoding='utf-8').read()).group(1); dzis = dt.datetime.now(dt.timezone.utc).date(); dane = {}
    for i in range(a.dni):
        k = 'stat' + (dzis - dt.timedelta(i)).strftime('%Y%m%d'); dane[k] = json.load(urllib.request.urlopen(f"{baza}/{'v1' if a.v1 else 't1'}/gracz/{k}.json", timeout=30)) or {}
if a.zapisz: json.dump(dane, open(a.zapisz, 'w', encoding='utf-8'), ensure_ascii=False)
bez = {}
for r in zapisy(dane): bez.setdefault((r['s'], r['n']), r)  # ten sam zapis potrafi dojść dwa razy
nrw = lambda r: int(re.sub(r'\D', '', str(r.get('v', 0))) or 0)
L = [r for r in sorted(bez.values(), key=lambda r: (r['s'], r['n'])) if nrw(r) >= a.od_wersji and not r.get('test') and (not a.tryb or r.get('tryb') in (None, a.tryb))]
if not L: sys.exit('Nie ma jeszcze żadnych zapisów z tego czasu.')
KR = ['Las', 'Bagno', 'Jaskinia', 'Cmentarz', 'Świątynia', 'Kopalnia', 'Piaski', 'Wulkan', 'Słodycze', 'Głębina', 'Biblioteka', 'Cyrk']
kr = lambda k: KR[k] if isinstance(k, int) and 0 <= k < len(KR) else str(k)
med = lambda l: round(st.median(l), 1) if l else '-'; pr = lambda n, z: f'{round(100 * n / z):3}%' if z else '  - '
A = [r for r in L if r['e'] == 'arena' and r.get('wynik') in ('wygrana', 'smierc')]; W = lambda l: [r for r in l if r['wynik'] == 'wygrana']
strata = lambda r: sum(c[2] for c in J(r.get('ciosy')))
ile_gier = len({r['s'] for r in L}); print(f"Gier: {ile_gier}, walk: {len(A)}, wersje: {', '.join(map(str, sorted({nrw(r) for r in L})))}")
if len(A) < 100: print('Uwaga: mało walk, więc to dopiero wskazówki, nie wyniki.')


def tab(tytul, grupy, dod=None):
    w = [(k, l) for k, l in grupy if len(l) >= a.min]; mniej = len(grupy) - len(w)
    if not grupy: return
    print(f"\n{tytul}\n  {'':30} walk wygr. za1. czas  życia"); 
    for k, l in w:
        g = W(l); pierw = {}
        for r in l: pierw.setdefault((r['s'], r.get('tryb'), r.get('kr'), r.get('egz'), r.get('nr')), r)
        print(f"  {str(k)[:30]:30} {len(l):4} {pr(len(g), len(l))} {pr(len(W(list(pierw.values()))), len(pierw))} {med([r['czas'] for r in g]):>5} {sum(map(strata, l)) / len(l):5.1f}  {dod(l) if dod else ''}")
    if mniej: print(f'  (pominięte wiersze, w których było mniej niż {a.min} walk: {mniej})')


def grupy(l, f, wg=None):
    g = co.defaultdict(list)
    for r in l:
        for k in (f(r) if isinstance(f(r), (list, set, tuple)) else [f(r)]):
            if k not in (None, '', 0): g[k].append(r)
    return sorted(g.items(), key=(lambda x: str(wg(x)) if any(isinstance(k, str) for k in g) and any(not isinstance(k, str) for k in g) else wg(x)) if wg else (lambda x: -len(x[1])))  # klucze raz liczbą, raz tekstem: wtedy po tekście


def zabojcy(l): c = co.Counter(r.get('kto') or '?' for r in l if r['wynik'] == 'smierc'); return ', '.join(f'{k} {n}' for k, n in c.most_common(3))


P = [r for r in A if r.get('tryb') == 'podroz']; X = [r for r in A if r.get('tryb') in ('egzamin', 'wyzwanie', 'duo')]
print('\nwygr.: ile walk wygranych; za1.: ile za pierwszym razem w tej grze; czas: zwykła wygrana walka w sekundach; życia: ile życia zabiera jedna walka')
tab('PRZYGODA, miejsce po miejscu', grupy(P, lambda r: (r.get('kr', 0), r.get('nr', 0), 'BOSS' if r.get('boss') else ''), lambda x: x[0]) and [(f'{kr(k[0])} {k[1]} {k[2]}', l) for k, l in grupy(P, lambda r: (r.get('kr', 0), r.get('nr', 0), 'BOSS' if r.get('boss') else '')and [(r.get('kr', 0), r.get('nr', 0), 'BOSS' if r.get('boss') else '')], lambda x: x[0])], zabojcy)
tab('EGZAMIN: który z kolei', [(f'egzamin {k}', l) for k, l in grupy(X, lambda r: r.get('egz'), lambda x: x[0])], zabojcy)
tab('EGZAMIN: kraina', [(kr(k), l) for k, l in grupy(X, lambda r: [r.get('kr')] if r.get('kr') is not None else None)], zabojcy)
tab('EGZAMIN: mag', grupy(X, lambda r: r.get('mag')), zabojcy)
tab('WYZWANIE DNIA: zasada', grupy(X, lambda r: r.get('zas')), zabojcy)
tab('BOSSOWIE', [(k, l) for k, l in grupy([r for r in A if r.get('boss')], lambda r: list(J(r.get('wrogowie'), {})))])
tab('COMBA na różdżkach', grupy(A, lambda r: {x for x in J(r.get('comba')) if x}))
tab('ŻYWIOŁY na różdżkach', grupy(A, lambda r: {re.sub(r'\d', '', str(x)) for x in J(r.get('rozdz')) if x}))
tab('RZECZY od kupców', grupy(A, lambda r: set(J(r.get('rzeczy')))))
tab('ŚRODEK STOŁU', grupy(A, lambda r: r.get('srod')))
c, z = co.Counter(), co.Counter()
for r in A:
    for k in J(r.get('wrogowie'), {}): z[re.sub(r'^[!+*]+', '', k)] += 1
    for _, k, n, _ in J(r.get('ciosy')): c[k] += n
print('\nKTO ZABIERA ŻYCIE (na jedną walkę, w której był)'); [print(f'  {k:30} {n / max(1, z[k]):5.2f}  razem {n}, walk {z[k]}') for k, n in c.most_common(20)]
of, wz = co.Counter(), co.Counter()
for r in L:
    if r['e'] == 'kosc': of.update(J(r.get('dane'))); wz.update(x.rstrip('*') for x in (r.get('wzieta') or '').split())
if of: print('\nKOŚCI: jak często brana, gdy leży do wyboru'); [print(f'  {k:12} {pr(wz[k], n)}  z {n}') for k, n in of.most_common()]
of, wz = co.Counter(), co.Counter()
for r in L:
    if r['e'] == 'kram': of.update(J(r.get('oferta'))); wz.update(J(r.get('kupil')))
if of: print('\nRZECZY U KUPCA: jak często kupiona, gdy była w ofercie'); [print(f'  {k:16} {pr(wz[k], n)}  z {n}') for k, n in sorted(of.items(), key=lambda x: -wz[x[0]] / x[1])]
f = [r['fps'] for r in A if r.get('fps')]; b = [r for r in L if r['e'] == 'blad']; pad = co.Counter(r['pad'] for r in L if r.get('pad'))
print(f"\nDZIAŁANIE: płynność {med(f)} klatek/s, najgorsza {min(f) if f else '-'}; błędów {len(b)}; gra zniknęła bez pożegnania: {dict(pad) or 'nigdy'}"); [print(f'  {n}x {t[:150]}') for t, n in co.Counter(str(r.get('tekst')) for r in b).most_common(8)]
