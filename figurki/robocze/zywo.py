# Czy strona ma dokładnie te pliki, które są w repo: python zywo.py (wersję bierze z index.html)
import concurrent.futures, os, re, sys, urllib.request
sys.stdout.reconfigure(encoding='utf-8'); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
B = 'https://sobalaklukasz.github.io/2wieza/figurki/'; h = open('index.html', encoding='utf-8').read(); v = re.search(r'gra\.js\?v=(\d+)', h)[1]
l = ['index.html', 'styl.css'] + re.findall(r'src="([^"?]+\.js)\?v=' + v + '"', h) + ['g/' + f for f in sorted(os.listdir('g')) if os.path.isfile('g/' + f)]
def jeden(f):
    for i in range(3):
        try: d = urllib.request.urlopen(f'{B}{f}?v={v}', timeout=30).read(); break
        except Exception as e: d = None
    return f if d is None or d.replace(b'\r', b'') != open(f, 'rb').read().replace(b'\r', b'') else None
with concurrent.futures.ThreadPoolExecutor(16) as p: z = [f for f in p.map(jeden, l) if f]
print(f'STRONA ŹLE v{v}: {z[:10]}' if z else f'STRONA DOBRZE v{v}: {len(l)} plików takich samych'); sys.exit(bool(z))
