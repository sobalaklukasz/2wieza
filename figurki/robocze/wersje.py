# Adresy plików przed publikacją: python wersje.py NUMER [folder figurki]. Uruchamia to pub.sh; można puszczać wiele razy.
# 1. każdy plik z g/, muz/ i f/ oraz każdy js i css dostaje w adresie skrót swojej treści (8 znaków sha256; ten sam skrót sprawdza sw.js), 2. tabela dla js: wersje.js, 3. numer wydania w <meta name="wydanie">.
# Pliki nowych krain (nk_<id>.js) nie są w index.html, tylko wczytuje je nowekr.js, więc też są w tabeli wersje.js; obrazki w podfolderach g/ są tam od zawsze.
# W js adres idzie przez adr(); zapisany po staremu ("g/x.webp?v=1", `g/${n}.webp?v=1`) skrypt sam zamienia. Kończy się błędem, gdy adres prowadzi do pliku, którego nie ma, albo gdy nie umie go zamienić.
import hashlib, os, re, sys
sys.stdout.reconfigure(encoding='utf-8'); NR = int(sys.argv[1]); os.chdir(sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ZLE, ROZ, DZ = [], r'\.(?:webp|png|jpg|svg|gif|m4a|mp3|woff2)', '\ue000'  # DZ: miejsce po ${...}
AJS = re.compile(r'(?<![\w/.-])(?:g|muz|f)/[\w/.\-' + DZ + r']+?' + ROZ + r'(?![\w.])(?:\?v=\w+)?'); AST = re.compile(r'(?<![\w/.-])((?:g|muz|f)/[\w/.-]+?' + ROZ + r')(?![\w.])(?:\?v=\w+)?')

def napis(t, q):  # wnętrze '...' albo "..."
    w, p = [], 0
    for m in AJS.finditer(t):
        if m.start() > p: w.append(q + t[p:m.start()] + q)
        w.append(f"adr({q}{m[0].split('?')[0]}{q})"); p = m.end()
    if not w: return q + t + q
    if p < len(t): w.append(q + t[p:] + q)
    return ' + '.join(w)

def wzor(cz):  # `...`: cz to na zmianę tekst i (wyrażenie,)
    plaski = ''.join(DZ if isinstance(c, tuple) else c for c in cz); wyr = [c[0] for c in cz if isinstance(c, tuple)]; w, p, n = [], 0, 0
    def odtworz(s):
        nonlocal n; o = ''
        for z in s:
            if z == DZ: o += '${' + wyr[n] + '}'; n += 1
            else: o += z
        return o
    for m in AJS.finditer(plaski):
        w.append(odtworz(plaski[p:m.start()])); a = odtworz(m[0].split('?')[0]); a = f'adr(`{a}`)' if DZ in m[0] else f"adr('{a}')"
        if m.start() == 0 and m.end() == len(plaski): return a
        w.append('${' + a + '}'); p = m.end()
    return '`' + ''.join(w) + odtworz(plaski[p:]) + '`'

goly = lambda a: re.sub(r'\?v=\w+', '', a)  # adres, który już jest w adr()

def js(s, i=0, w_srodku=False):  # czyta kod, zostawia go bez zmian i podmienia tylko adresy w napisach; oddaje (kod, gdzie skończył)
    w, ost, gl, N = [], '', 0, len(s)
    while i < N:
        c = s[i]
        if c in '\'"':
            j = i + 1
            while s[j] != c: j += 2 if s[j] == '\\' else 1
            n = goly(s[i:j + 1]) if s[max(0, i - 4):i] == 'adr(' else napis(s[i + 1:j], c); w.append('(' + n + ')' if ' + ' in n and s[j + 1:j + 2] in ('.', '[') and n != s[i:j + 1] else n); i, ost = j + 1, 'x'
        elif c == '`':
            cz, j, t = [], i + 1, ''
            while s[j] != '`':
                if s[j] == '\\': t += s[j:j + 2]; j += 2
                elif s.startswith('${', j): e, j = js(s, j + 2, True); cz += [t, (e,)]; t = ''
                else: t += s[j]; j += 1
            w.append(goly(s[i:j + 1]) if s[max(0, i - 4):i] == 'adr(' else wzor(cz + [t])); i, ost = j + 1, 'x'
        elif s.startswith('//', i): j = s.find('\n', i); j = N if j < 0 else j; w.append(s[i:j]); i = j
        elif s.startswith('/*', i): j = s.index('*/', i) + 2; w.append(s[i:j]); i = j
        elif c == '/' and (not ost or ost in '(,=:[!&|?{};+-*%<>~^}' or re.search(r'(?:^|\W)(?:return|typeof|case|of|in)\s*$', s[max(0, i - 12):i])):  # wyrażenie regularne
            j, kl = i + 1, False
            while s[j] != '/' or kl: kl = True if s[j] == '[' else False if s[j] == ']' else kl; j += 2 if s[j] == '\\' else 1
            w.append(s[i:j + 1]); i, ost = j + 1, 'x'
        else:
            if c == '{': gl += 1
            elif c == '}':
                if w_srodku and not gl: return ''.join(w), i + 1
                gl -= 1
            w.append(c); i += 1; ost = ost if c.isspace() else c
    if w_srodku: raise ValueError('niezamknięte ${')
    return ''.join(w), i

czyt = lambda f: open(f, encoding='utf-8', newline='').read().replace('\r\n', '\n')
def pisz(f, t):
    if not os.path.exists(f) or open(f, 'rb').read() != t.encode(): open(f, 'w', encoding='utf-8', newline='').write(t)
skrot = lambda b: hashlib.sha256(b).hexdigest()[:8]
def kod(f, t):
    try: t = js(t)[0]
    except (IndexError, ValueError) as e: ZLE.append(f'{f}: nie umiem przeczytać kodu ({e})'); return t
    for m in re.finditer(r'''adr\((['"])([^'"]+)\1\)''', t):
        if m[2] not in TAB: ZLE.append(f'{f}: nie ma pliku {m[2]}')
    for m in re.finditer(r'.{0,60}' + ROZ + r'\?v=.{0,20}', t): ZLE.append(f'{f}: adres nie do zamiany, użyj adr(): {m[0]}')
    for m in re.finditer(r'adr\([^()]*\)[\s}+\'"`]*\?v=.{0,20}', t): ZLE.append(f'{f}: adr() samo dopisuje ?v=, a tu jest drugie: {m[0]}')
    return t
def staly(f, t):  # css i html
    def z(m):
        if m[1] not in TAB: ZLE.append(f'{f}: nie ma pliku {m[1]}'); return m[0]
        return f'{m[1]}?v={TAB[m[1]]}'
    return AST.sub(z, t)

html = {f: czyt(f) for f in ('index.html', 'muzyka.html', 'prywatnosc.html')}; stary = re.search(r'gra\.js\?v=(\d+)', html['index.html'])
if stary and int(stary[1]) > NR: sys.exit(f'STOP: na stronie jest już wydanie {stary[1]}, a to ma być {NR}')
TAB = {}
for g in ('g', 'muz', 'f'):
    for d, _, l in sorted(os.walk(g)):
        for f in sorted(l):
            if re.search(ROZ + '$', f): p = os.path.join(d, f).replace('\\', '/'); TAB[p] = skrot(open(p, 'rb').read())
pliki = {f: czyt(f) for f in sorted(os.listdir('.')) if f.endswith(('.js', '.css')) and f != 'wersje.js'}
for f, t in pliki.items(): pliki[f] = staly(f, t) if f.endswith('.css') else t if f in ('sw.js', 'adres.js') else kod(f, t)
pliki['wersje.js'] = '// Skrót treści każdego pliku. Robi to robocze/wersje.py przy publikacji, ręcznie nic tu nie zmieniać.\nconst WERSJE = Object.fromEntries(`' + '\n'.join(f'{p} {v}' for p, v in [*((p, v) for p, v in TAB.items() if p[0] != 'f'), *((f, skrot(t.encode())) for f, t in pliki.items() if f.startswith(('nk_', 'me_')))]) + '`.split(\'\\n\').map(l => l.split(\' \')));\n'
for f, t in html.items():
    t = re.sub(r'(<script>)(.*?)(</script>)', lambda m: m[1] + kod(f, m[2]) + m[3], t, flags=re.S)
    cz = re.split(r'(<script>.*?</script>)', t, flags=re.S); t = ''.join(c if c.startswith('<script>') else staly(f, c) for c in cz)
    def skrypt(m):
        if m[2] not in pliki: ZLE.append(f'{f}: nie ma pliku {m[2]}'); return m[0]
        return f'{m[1]}{m[2]}?v={skrot(pliki[m[2]].encode())}'
    t = re.sub(r'''((?:src|href)=["'])([\w-]+\.(?:js|css))(?:\?v=\w+)?''', skrypt, t); t, n = re.subn(r'(<meta name="wydanie" content="gra\.js\?v=)\w+', rf'\g<1>{NR}', t)
    if n != 1 and f != 'prywatnosc.html': ZLE.append(f'{f}: brak <meta name="wydanie" content="gra.js?v=...">')
    html[f] = t
if ZLE: print('ADRESY ŹLE, nic nie zapisane:', *ZLE[:12], sep='\n  '); sys.exit(1)
for f, t in {**pliki, **html}.items(): pisz(f, t)
print(f'adresy dobrze: wydanie {NR}, {len(TAB)} plików w tabeli')
