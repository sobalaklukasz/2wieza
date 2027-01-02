# Demo gry na stronę studia: python -X utf8 demo.py FOLDER_DOCELOWY [folder figurki]. Robi samodzielny folder (działa pod każdym adresem, np. https://hoshibit.com/wizzzrd-demo/):
# index.html z window.DEMO = 1, wszystkie js i css, czcionki, dwa utwory i tylko te obrazki, o które demo może poprosić (bez tych z listy BEZ niżej). Co robi demo, jest opisane w ../demo.js, a sprawdza je boty/demo.mjs.
# Bierze pliki tak, jak leżą, więc puszczać po wersje.py (pub.sh robi to przy publikacji). Folder docelowy musi być pusty, nie istnieć albo być dawnym demo (plik demo.txt w środku).
# --wszystko: zostawia każdy obrazek, żeby test mógł zapisać, o co gra naprawdę prosi.
import hashlib, os, re, shutil, sys
sys.stdout.reconfigure(encoding='utf-8'); arg = [a for a in sys.argv[1:] if a[:2] != '--']; WSZ = '--wszystko' in sys.argv
if not arg: sys.exit(__doc__ or 'python demo.py FOLDER_DOCELOWY')
CEL, GRA = os.path.abspath(arg[0]), os.path.abspath(arg[1] if len(arg) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
czyt = lambda f: open(os.path.join(GRA, f), encoding='utf-8', newline='').read(); skrot = lambda b: hashlib.sha256(b).hexdigest()[:8]
MUZ = ['1', '5']  # u kupca i w lesie (muzyka.js)
# Czego demo na pewno nie pokaże: innych krain i ich potworów, innych magów, Egzaminu i trzech żywiołów, których główny mag nie ma. Wszystko inne z g/ (bez podfolderów) zostaje, także to, czego boty ani razu nie zobaczyły: nowy obrazek lasu sam wejdzie do demo.
BEZ = re.compile(r'''ar_(bagno|cmentarz|gwiazdy|lod|przepasc|sala|smok|stol)_\d|be_(?!(?:las|ksiega|kartka|ramka)$)\w+|ar_(deska|klif|ksiezyc|mapa|niebo|parkiet|skala|szkielet|tafla|woda|zalew)
  |(astrolab|gargulec|kolos|komar|kroltroli|krolzab|nagrobek|nietoperz|pajak|slimak|szkielet|troll|utopiec|wampir|zbroja|kudlacz)(_\w+)?|jezyk|pas_slina|siec_z|wsk_[dk]|bagno[12]|kaluza\d|lod_kaluza|lad[1-4]|dusze|szop_mlot
  |m[bz]_\w+|k[in]_\w*|dr_\w+|klodka|final|eg_(?!klepsydra|przerzut)\w+|ek_(6|8|k\d+|glowy|kula)|ikona_m?512
  |trawa|deska|kulk[ai]|kupiec|mag|mag_cialo|mag_zeby|sk_(farby|znak|etapy)|t_(gestafarba|skrzyniafarb|zapasfarb)  # tych gra już nigdzie nie używa
  |(gl|mn_[plu]|ru|zw|zy|u|z|pr)_(kamien|smierc|swiatlo)\d?|re_(\w+_)?(kamien|smierc|swiatlo)(_\w+)?''', re.X)

JEDNAK = {'zw_kamien1', 're_piorun_swiatlo_wiatr', 're_kamien_ogien_ogien'}  # pasują do BEZ, a demo je pokazuje: kamień rzucany w grze krasnoluda oraz piorun i meteor z przedmiotów (rzeczy.js)
if os.path.isdir(CEL) and os.listdir(CEL) and not os.path.exists(os.path.join(CEL, 'demo.txt')): sys.exit(f'STOP: {CEL} nie jest pusty ani nie jest dawnym demo')
def zamien(t, a, b, ile=1):
    if t.count(a) != ile: sys.exit(f'STOP: zmieniła się strona albo kod, nie ma dokładnie {ile} razy: {a[:90]}')
    return t.replace(a, b)

html = czyt('index.html').replace('\r\n', '\n'); skrypty = re.findall(r'<script src="([\w-]+\.js)', html); css = re.findall(r'<link rel="stylesheet" href="([\w-]+\.css)', html)
pliki = {f: czyt(f).replace('\r\n', '\n') for f in skrypty + css}
bylo = dict(re.findall(r'(?:src|href)="([\w-]+\.(?:js|css))\?v=(\w+)"', html)); zle = [f for f, t in pliki.items() if bylo.get(f) != skrot(t.encode())]
if zle: sys.exit('STOP: najpierw python wersje.py NUMER, bo na stronie są stare skróty: ' + ', '.join(zle[:6]))
obrazki = [f for f in os.listdir(os.path.join(GRA, 'g')) if re.search(r'\.(webp|png)$', f) and (WSZ or f.rsplit('.', 1)[0] in JEDNAK or not BEZ.fullmatch(f.rsplit('.', 1)[0]))]
zostaje = {*('g/' + f for f in obrazki), *(f'muz/{n}.m4a' for n in MUZ), *(f'f/{f}' for f in os.listdir(os.path.join(GRA, 'f')) if 'f/' + f in pliki[css[0]])}

# adresy baz i serwerów innych trybów nie są w demo potrzebne, więc nie ma ich nawet w kodzie
pliki['logi.js'] = re.sub(r"BAZA = 'https://[^']+'", "BAZA = ''", pliki['logi.js']); pliki['siec.js'] = re.sub(r"BAZA = 'https://[^']+'", "BAZA = 'brak/'", zamien(re.sub(r"NTFY = '[^']+'", "NTFY = 'brak/'", pliki['siec.js']), 'stun:', 'brak:', len(re.findall('stun:', pliki['siec.js']))))
if re.search(r'''['"`](?:https?|wss?|stun):''', re.sub(r'https?://www\.w3\.org', '', ''.join(t for f, t in pliki.items() if f not in ('siec.js', 'logi.js') ))): sys.exit('STOP: w kodzie jest adres innego serwera')
wer = pliki['wersje.js']; pliki['wersje.js'] = re.sub(r'`([^`]*)`', lambda m: '`' + '\n'.join(l for l in m[1].split('\n') if l.split(' ')[0] in zostaje) + '`', wer, count=1)

# strona
html = re.sub(r'<link rel="manifest"[^>]*>\n', '', html); html = re.sub(r'<meta (?:property="og:|name="twitter:)[^>]*>\n', '', html); html = zamien(html, '<title>WIZZZRD</title>', '<title>WIZZZRD demo</title>')
TYLKO = "default-src 'self' 'unsafe-inline' data: blob:"  # przeglądarka sama nie wypuści żadnego zapytania poza własny adres
html = zamien(html, '<meta charset="utf-8">\n', f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="{TYLKO}">\n<script>window.DEMO = 1;</script>\n')
LOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hoshibit'); skr = lambda n: open(os.path.join(LOGO, n), encoding='utf-8').read().replace('\r\n', '\n')  # logo studia przed menu, tylko w demo
html = zamien(html, '<body>\n', '<body>\n<div id="hoshi" role="img" aria-label="Hoshibit"><canvas></canvas></div>\n<style>#hoshi{position:fixed;inset:0;z-index:50;background:#24124f;transition:opacity .4s;touch-action:none}#hoshi canvas{display:block;width:100%;height:100%}#hoshi.znika{opacity:0}</style>\n<script>\n' + skr('hoshibit-intro.js') + skr('start.js') + '</script>\n')
html = zamien(html, ' href="prywatnosc.html"', '')
html = re.sub(r'((?:src|href)=")([\w-]+\.(?:js|css))\?v=\w+', lambda m: f'{m[1]}{m[2]}?v={skrot(pliki[m[2]].encode())}', html)
brak = sorted({a for a in re.findall(r'(?:src|href)="((?:g|f)/[^"?]+)', html) if a not in zostaje})
if brak: sys.exit('STOP: strona chce obrazków, które wycina lista BEZ: ' + ', '.join(brak))

if os.path.isdir(CEL): shutil.rmtree(CEL)
for f, t in {**pliki, 'index.html': html, 'demo.txt': 'Demo WIZZZRD. Zrobione przez figurki/robocze/demo.py, nic tu nie zmieniać ręcznie.\n'}.items():
    os.makedirs(CEL, exist_ok=True); open(os.path.join(CEL, f), 'w', encoding='utf-8', newline='').write(t)
for f in sorted(zostaje): os.makedirs(os.path.join(CEL, os.path.dirname(f)), exist_ok=True); shutil.copyfile(os.path.join(GRA, f), os.path.join(CEL, f))
shutil.copyfile(os.path.join(LOGO, 'hoshibit.m4a'), os.path.join(CEL, 'hoshibit.m4a'))
mb = lambda p: sum(os.path.getsize(os.path.join(d, f)) for d, _, l in os.walk(os.path.join(CEL, p)) for f in l) / 1e6
print(f'demo gotowe: {CEL}, {mb(""):.1f} MB (obrazki {mb("g"):.1f}, muzyka {mb("muz"):.1f}), {len(obrazki)} obrazków, {len(skrypty)} skryptów')
