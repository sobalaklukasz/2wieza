# Ostatnie próby gry we dwóch: czy wyszły i co działo się po kolei (bez kodu gracza i pokoju; dwie strony jednej próby mają tę samą godzinę).
#   python lacze.py [ile dni wstecz, zwykle 2]
import datetime as dt, json, os, re, sys, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
BAZA = re.search(r"BAZA = '([^']+)'", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'logi.js'), encoding='utf-8').read()).group(1); n = 0
for i in range(int(sys.argv[1]) if len(sys.argv) > 1 else 2):
    k = 'stat' + (dt.datetime.now(dt.timezone.utc).date() - dt.timedelta(i)).strftime('%Y%m%d')
    for o in sorted((o for o in (json.load(urllib.request.urlopen(f'{BAZA}/t1/gracz/{k}.json', timeout=30)) or {}).values() if o.get('e') == 'lacze'), key=lambda o: o['t']):
        n += 1; print(f"{dt.datetime.fromtimestamp(o['at']):%m-%d %H}h v{o['v']} {o.get('rola')}: {o.get('wynik')} po {o.get('sek')} s | ntfy {o.get('ntfy')} | baza {o.get('baza')}")
        for s, co in json.loads(o.get('dziennik') or '[]'): print(f'   {s:7.1f}  {co}')
print(n, 'prób')
