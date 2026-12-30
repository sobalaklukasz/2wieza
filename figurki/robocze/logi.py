# Jak ktoś grał: czyta zapisy z gry (logi.js, opis pól w LOGI.md) i drukuje bieg po biegu, arena po arenie.
#   python logi.py KOD            prosto z bazy; KOD gracza (12 znaków) jest w Opcjach na stronie testowej
#   python logi.py KOD --v1       to samo z wydanej wersji
#   python logi.py plik.json      plik z konsoli Firebase („Export JSON”) albo z boty/logi_test.mjs, wszyscy gracze
#   python logi.py KOD KOD2 KOD3 --lejek   (albo plik.json --lejek) ilu graczy doszło do którego miejsca, na czym każdy skończył i ile razy ginął
#   ... [--dni 7] [--testy] [--tor] [--zapisz plik.json]    --testy: także miejsca z menu testów; --tor: gdzie stał mag, co pół sekundy
import argparse, collections, datetime, json, os, re, statistics as st, sys, urllib.error, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
TU = os.path.dirname(os.path.abspath(__file__))


def zapisy(x):  # wszystkie zapisy, gdziekolwiek zaczyna się plik
    if isinstance(x, dict):
        if 'e' in x and 'p' in x and 'n' in x: yield x
        else:
            for v in x.values(): yield from zapisy(v)


def z_bazy(kod, wer):
    baza = re.search(r"BAZA = '([^']+)'", open(os.path.join(TU, '..', 'logi.js'), encoding='utf-8').read()).group(1)
    try: return json.load(urllib.request.urlopen(f'{baza}/{wer}/gracz/{kod}.json', timeout=30)) or {}
    except urllib.error.HTTPError as e: sys.exit('Baza odmówiła: w Firebase nie ma jeszcze reguł z robocze/firebase/reguly.json.' if e.code == 401 else f'Baza odpowiada {e.code}')


def J(v, inne):
    try: return json.loads(v)
    except (TypeError, ValueError): return inne


ap = argparse.ArgumentParser(); ap.add_argument('skad', nargs='+'); ap.add_argument('--lejek', action='store_true'); ap.add_argument('--v1', action='store_true'); ap.add_argument('--dni', type=float); ap.add_argument('--testy', action='store_true'); ap.add_argument('--tor', action='store_true'); ap.add_argument('--zapisz'); a = ap.parse_args()
dane = {x: z_bazy(x, 'v1' if a.v1 else 't1') if re.fullmatch(r'[a-z0-9]{12}', x) else json.load(open(x, encoding='utf-8')) for x in a.skad}
if a.zapisz: json.dump(dane, open(a.zapisz, 'w', encoding='utf-8'), ensure_ascii=False)
bez = {}
for r in zapisy(dane): bez.setdefault((r['p'], r['s'], r['n']), r)  # ten sam zapis potrafi dojść dwa razy
L = sorted(bez.values(), key=lambda r: (r['p'], r['at'], r['s'], r['n']))
if a.dni: L = [r for r in L if r['at'] > datetime.datetime.now().timestamp() - a.dni * 86400]
if not a.testy: L = [r for r in L if not r.get('test')]
if not L: sys.exit('Nie ma żadnych zapisów.')

czas = lambda s: f'{int(s) // 60}:{int(s) % 60:02d}'; godz = lambda t: datetime.datetime.fromtimestamp(t).strftime('%m-%d %H:%M:%S')
KR = ['Las', 'Bagno', 'Jaskinia', 'Cmentarz', 'Świątynia']
def gdzie(r): return {'podroz': KR[min(4, r.get('kr', 0))], 'egzamin': f"egzamin {r.get('egz')}", 'wyzwanie': f"wyzwanie {r.get('egz')}", 'duo': f"we dwóch {r.get('egz')}", 'dalej': f"kraina {r.get('dal')}"}.get(r.get('tryb'), '?') + f" {r.get('nr')}"
def uk(r, z=''): return '/'.join(str(x or '-') for x in J(r.get('rozdz' + z), [])) + ' | ' + '/'.join(str(x or '-') for x in J(r.get('runy' + z), [])) + ''.join(' «' + c + '»' for c in dict.fromkeys(x for x in J(r.get('comba' + z), []) if x))

if a.lejek:  # droga nowego gracza: do którego kroku doszedł każdy z graczy
    pod = lambda r, e: r['e'] == e and r.get('tryb') == 'podroz'; boss = lambda k: lambda r: pod(r, 'arena') and r.get('boss') and r.get('kr') == k and r['wynik'] == 'wygrana'
    KROKI = [('włączył grę', lambda r: True), ('wszedł do Podróży', lambda r: pod(r, 'bieg')), ('wziął pierwszy ogień', lambda r: r['e'] == 'wstep'), ('wygrał pierwszą walkę', lambda r: pod(r, 'arena') and r['wynik'] == 'wygrana'), ('skończył pierwszy stół', lambda r: r['e'] == 'stol'),
             ('połączył dwa żywioły', lambda r: r['e'] == 'stol' and r.get('lacz')), ('był u kupca', lambda r: r['e'] == 'kram'), ('kupił rzecz', lambda r: r['e'] == 'kram' and J(r.get('kupil'), [])), ('rzucił czar', lambda r: r['e'] == 'arena' and r.get('czary')), *[(f'pokonał bossa: {KR[k]}', boss(k)) for k in range(5)], ('grał w Egzaminie', lambda r: r['e'] == 'arena' and r.get('tryb') in ('egzamin', 'wyzwanie', 'duo'))]
    GR = {p: [r for r in L if r['p'] == p] for p in dict.fromkeys(r['p'] for r in L)}; print(f'\nGraczy {len(GR)}')
    for n, f in KROKI: q = sum(any(f(r) for r in G) for G in GR.values()); print(f"  {n:26} {q:3} {'#' * round(30 * q / len(GR))}")
    for i, (p, G) in enumerate(GR.items(), 1):
        A = [r for r in G if r['e'] == 'arena']; w = [r for r in G if r['e'] == 'wizyta']; m = [r for r in G if r.get('tryb')]; sm = collections.Counter(gdzie(r) for r in A if r['wynik'] == 'smierc')
        print(f"gracz {i}: włączał {sum(r['e'] == 'start' for r in G)} razy, na ekranie {czas(sum(r.get('sek', 0) for r in w))}, doszedł: {gdzie(m[-1]) if m else 'tylko menu'}, ostatni ekran: {w[-1].get('na') if w else '?'}, wygrane {sum(r['wynik'] == 'wygrana' for r in A)}, zginął {sum(sm.values())}" + (' (' + ', '.join(f'{k}: {n}' for k, n in sm.most_common(4)) + ')' if sm else '') + ''.join(f' !! gra zniknęła na ekranie {r["pad"]}' for r in G if r.get('pad')))
    sys.exit()

for p in dict.fromkeys(r['p'] for r in L):
    G = [r for r in L if r['p'] == p]; print(f'\n=== GRACZ {p}: {len(G)} zapisów, {godz(G[0]["at"])} – {godz(G[-1]["at"])}')
    for r in G:
        e, t = r['e'], godz(r['at'])
        if e == 'start': print(f"\n{t} WŁĄCZA GRĘ ({r.get('ile')}. raz) v{r['v']} {r.get('tel')} {r.get('ekran')} ster {r.get('ster')} dźwięk {r.get('dzwiek')} wczytanie {r.get('wczyt')} s, z sieci {r.get('pliki', '?')} plików {r.get('mb', '?')} MB{' (schowana)' if r.get('ukryta') else ''}" + (f" !! poprzednio gra zniknęła na ekranie {r['pad']}" if r.get('pad') else ''))
        elif e == 'bieg': print(f"{t} > {gdzie(r)} mag {r.get('mag')} monety {r.get('mon')} [{uk(r)}] rzeczy {' '.join(J(r.get('rzeczy'), [])) or '-'}")
        elif e == 'wstep': print(f"{t}   wstęp {r.get('sek')} s")
        elif e == 'arena':
            c = collections.Counter(f'{k}/{s}' for _, k, _, s in J(r.get('ciosy'), [])); f = J(r.get('fale_t'), [])
            print(f"{t}   {'BOSS ' if r.get('boss') else ''}{gdzie(r)} {r['wynik'].upper()} {r.get('czas')} s życie {r['hp0']}>{r.get('hp1')}/{r['hpm']} monety +{r.get('mon1', 0) - r.get('mon0', 0)} [{uk(r)}] ruch {r.get('ruch')}% droga {r.get('droga')} czar {r.get('czary')}x (czekał gotowy {r.get('czar_got')} s) {r.get('fps', '?')} kl/s" + (f" wolnych {r['wolne']}%" if r.get('wolne') else '') + (f" ciosy: {', '.join(f'{k} {n}' for k, n in c.most_common())}" if c else ' bez ciosów') + (f" ZABIŁ {r.get('kto')} zostało {r.get('zost')}" if r['wynik'] == 'smierc' else ''))
            if a.tor: print('       ', r.get('tor'))
        elif e == 'kosc': print(f"{t}   kość {gdzie(r)}{' złota' if r.get('zlota') else ''}: z {' '.join(J(r.get('dane'), []))} bierze {r.get('wzieta')} po {r.get('sek')} s")
        elif e == 'stol': print(f"{t}   STÓŁ {gdzie(r)} {r.get('sek')} s, kości {r.get('kosci')}, wypadło {' '.join(J(r.get('padlo'), [])) or '-'}, przerzucił {r.get('przerz')}, łączył {r.get('lacz')}, przestawiał {r.get('zamian')}, księga {r.get('ksiega', 0)}\n{'':17}[{uk(r, '0')}] > [{uk(r)}] czar {r.get('srod')} półka {' '.join(J(r.get('polka'), [])) or '-'}; mógł ułożyć comb: {len(J(r.get('combo_m'), []))}")
        elif e == 'kram': print(f"{t}   KUPIEC {r.get('kto')} {gdzie(r)} {r.get('sek')} s, gier {r.get('gier')}, monety {r.get('mon0')}>{r.get('mon1')}, żetony {r.get('zet0')}>{r.get('zet1')}, z {' '.join(J(r.get('oferta'), []))} kupił {' '.join(J(r.get('kupil'), [])) or 'nic'}")
        elif e == 'koniec': print(f"{t}   KONIEC {gdzie(r)} {r.get('wynik').upper()} {r.get('kto', '')} monety {r.get('mon')} od wejścia {czas(r.get('sek', 0))}")
        elif e == 'wizyta': print(f"{t}   odkłada telefon na ekranie {r.get('na')} po {czas(r.get('sek', 0))}: " + ', '.join(f'{k} {czas(v)}' for k, v in sorted(J(r.get('ekrany'), {}).items(), key=lambda x: -x[1])) + (f" BŁĘDY {r['bledy']}: {r.get('blad')}" if r.get('bledy') else ''))
        elif e == 'blad': print(f"{t}   !! BŁĄD {r.get('gdzie', '')} {r.get('tekst')} (ekran {r.get('na')})")
    A = [r for r in G if r['e'] == 'arena']
    if not A: continue
    print('\n--- razem'); wyn = collections.Counter(r['wynik'] for r in A); med = lambda l: round(st.median(l), 1) if l else '-'
    print(f"areny {len(A)}: " + ', '.join(f'{k} {n}' for k, n in wyn.most_common()) + f"; bez straty życia {sum(not J(r.get('ciosy'), []) for r in A)}")
    for k in dict.fromkeys((r.get('tryb'), r.get('kr') if r.get('tryb') == 'podroz' else r.get('egz') or r.get('dal')) for r in A):
        l = [r for r in A if (r.get('tryb'), r.get('kr') if r.get('tryb') == 'podroz' else r.get('egz') or r.get('dal')) == k]; w = [r for r in l if r['wynik'] == 'wygrana']; cs = [c for r in l for c in J(r.get('ciosy'), [])]
        print(f"  {gdzie(l[0]).rsplit(' ', 1)[0]:14} aren {len(l):3} śmierci {sum(r['wynik'] == 'smierc' for r in l)} czas zwykłej {med([r['czas'] for r in w if not r.get('boss')])} s, bossa {med([r['czas'] for r in w if r.get('boss')])} s, straty życia na arenę {round(sum(c[2] for c in cs) / len(l), 1)}, w ruchu {med([r.get('ruch', 0) for r in l])}%")
    # ile czasu w walce, a ile poza: z tego, co było na ekranie („wizyta”), więc bez odłożonego telefonu, menu, pauzy i opcji
    print('czas w walce i poza nią (tylko gdy gra była na ekranie):'); T = collections.defaultdict(collections.Counter); odc = []
    for r in G:
        if r.get('tryb') and r['e'] != 'koniec': odc.append(r)
        if r['e'] == 'arena': T[r['tryb'], r.get('kr')]['walka'] += r['czas']
        if r['e'] != 'wizyta': continue
        E = collections.Counter(J(r.get('ekrany'), {})); kr = list(dict.fromkeys((x['tryb'], x.get('kr')) for x in odc)) or list(T)[-1:]
        for k in reversed(kr):  # odcinek przez dwie krainy: późniejsza dostaje czas od swojego początku, pierwsza resztę
            l = [x for x in odc if (x['tryb'], x.get('kr')) == k]; ile = {'stolik': E['stolik'], 'kram': E['kram'], 'gra': E['gra'] + E['oferta']}
            if k != kr[0]:
                sek = lambda e: sum(x['sek'] for x in l if x['e'] == e); cale = r['at'] - l[0]['at']; ile = {'stolik': min(E['stolik'], sek('stol')), 'kram': min(E['kram'], sek('kram'))}; ile['gra'] = min(E['gra'] + E['oferta'], max(0, cale - sum(ile.values())))
            for e, v in ile.items(): T[k][e] += v; E[e] -= v
            E['gra'] += E['oferta']; E['oferta'] = 0
        odc = []
    for k, c in T.items():
        cale = max(1, c['stolik'] + c['kram'] + c['gra'], c['walka']); pr = lambda x: f'{czas(x)} ({round(100 * x / cale)}%)'
        print(f"  {KR[k[1] or 0] if k[0] == 'podroz' else k[0]:14} razem {czas(cale)}: walka {pr(c['walka'])}, stół {pr(c['stolik'])}, kupiec {pr(c['kram'])}, chodzenie, monety i wybór kości {pr(max(0, c['gra'] - c['walka']))}")
    C = collections.Counter(); [C.update({f'{k} ({s})': n}) for r in A for _, k, n, s in J(r.get('ciosy'), [])]; print('kto zabierał życie:', ', '.join(f'{k} {n}' for k, n in C.most_common(12)) or '-')
    cz, got, wal = sum(r.get('czary', 0) for r in A), sum(r.get('czar_got', 0) for r in A), sum(r.get('czas', 0) for r in A); print(f"czar na środku: {cz} razy, gotowy i nieużyty przez {round(100 * got / max(1, wal))}% walki"); f = [r['fps'] for r in A if r.get('fps')]; print(f"walki razem {czas(wal)}, płynność {med(f)} klatek/s, najgorsza {min(f) if f else '-'}")
