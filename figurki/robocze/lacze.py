# Dlaczego dwa telefony się nie połączyły: próby gracza i to, co w tym samym pokoju zapisał drugi telefon.
#   python lacze.py KOD_GRACZA [ile ostatnich prób, zwykle 5]      albo: python lacze.py --pokoj 4821
import datetime, json, os, re, sys, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
BAZA = re.search(r"BAZA = '([^']+)'", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'logi.js'), encoding='utf-8').read()).group(1)


def czytaj(p): return [o for o in (json.load(urllib.request.urlopen(f'{BAZA}/t1/gracz/{p}.json', timeout=30)) or {}).values() if o.get('e') == 'lacze']


def pokaz(o):
    print(f"{datetime.datetime.fromtimestamp(o['at']):%m-%d %H:%M:%S} v{o['v']} pokój {o.get('pokoj')} {o.get('rola')} {o.get('tel')}: {o.get('wynik')} po {o.get('sek')} s | ntfy {o.get('ntfy')} | baza {o.get('baza')}")
    for s, co in json.loads(o.get('dziennik') or '[]'): print(f'   {s:7.1f}  {co}')


a = sys.argv[1:]
if a[0] == '--pokoj': l = czytaj('lacze000' + a[1])
else:
    l = sorted(czytaj(a[0]), key=lambda o: o['at'])[-int(a[1] if len(a) > 1 else 5):]
    for k in {o['pokoj'] for o in l if o.get('pokoj')}: l += [o for o in czytaj('lacze000' + k) if not any(o['s'] == w['s'] for w in l)]
for o in sorted(l, key=lambda o: o['at']): pokaz(o)
print(len(l), 'prób')
