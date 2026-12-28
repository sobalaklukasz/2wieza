import subprocess,sys,re,shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
GEN=Path.home()/'.codex'/'generated_images'; CX=shutil.which('codex') or shutil.which('codex.cmd')
Z=' The background is one flat pure green #00FF00 everywhere, also in the gaps and holes. No cast shadow on the ground, no floor, no hexagons, no text, no letters, no people, no monsters, no frame. Muted night colours, hand-painted detail with dark contours, light from the upper left, only tiny warm lights.'
def duzy(d): return ('The FIRST attached picture is the approved mock-up of a battle arena of my own mobile game. The SECOND one shows scenery pieces that are already in the game: match their painting style, contours, scale of detail and camera angle (seen from the front, slightly from above).'
 ' Paint ONLY the big landmark from the top of the first picture as one separate scenery piece in a wide landscape format: '+d+' It is one single complete piece, about twice as wide as high, nothing cut off by the edges, with free green space around it. Its lower edge is an irregular low base that ends on the ground, no straight cut line.'+Z)
def male(d): return ('The FIRST attached picture is the approved mock-up of a battle arena of my own mobile game. The SECOND one shows scenery pieces that are already in the game: match their painting style, contours, scale of detail and camera angle (seen from the front, slightly from above).'
 ' Paint a sheet of exactly SIX separate small scenery pieces for this arena, in a grid of 3 columns and 2 rows, landscape format, wide empty gaps between them, every piece whole and about the same size on the sheet, none touching another: '+d+Z)
def tlo(d): return 'A game floor texture seen straight from above, square format, evenly lit without any vignette, no perspective, no objects standing on it, no hexagons, no text, no frame, the same density of detail everywhere so that it can be repeated. Hand-painted, detailed but calm, DARK and of low contrast, night colours, in the same painting style as the floor in the attached picture. The texture: '+d
M=lambda n:f'mg/../ar/raw/{n}.png'
J=[
('sala2_g',['sala',0],duzy('the long heavy wooden desk of the examination board with a hanging dark blue cloth with a gold star, stacks of papers, an inkwell with a quill, a small bell and candles, three high-backed empty chairs behind it, and behind them a wide row of dark wooden bookshelves full of old books with a gothic window in the middle and a stone column at each end. It stands indoors on a flat wooden floor: the desk, the shelves and the columns end at the bottom with clean plain wooden or stone feet in one line. ABSOLUTELY NO plants, no ivy, no leaves, no grass, no stones, no rubble, no earth.').replace(' The SECOND one shows scenery pieces that are already in the game: match their painting style, contours, scale of detail and camera angle (seen from the front, slightly from above).',' Match its painting style and camera angle (seen from the front, slightly from above).').replace('The FIRST attached picture','The attached picture').replace(' Its lower edge is an irregular low base that ends on the ground, no straight cut line.','')),
]
def zrob(j):
    n,ref,p=j; out=Path(f'areny/{n}.png')
    if out.exists(): return n+' jest'
    cmd=[CX,'exec','--skip-git-repo-check','-s','read-only','-i',f'ar/raw/{ref[0]}.png']
    if ref[1]: cmd+=['-i',f'ar2/ref_{ref[1]}.png']
    for proba in range(2):
        try: q=subprocess.run(cmd+['--','Generate one image with the image generation tool (do not write code). '+p],capture_output=True,text=True,encoding='utf8',errors='replace',timeout=420,stdin=subprocess.DEVNULL,creationflags=0x08000000)
        except subprocess.TimeoutExpired: continue
        t=q.stdout+q.stderr; m=re.search(r'session id:\s*([0-9a-f-]+)',t); f=sorted((GEN/m[1]).glob('*'),key=lambda x:x.stat().st_mtime) if m and (GEN/m[1]).exists() else []
        if f: shutil.copy(f[-1],out); return n+' ok'
    return n+' BRAK '+(t[-300:] if 't' in dir() else 'za dlugo')
w=sys.argv[1:]
with ThreadPoolExecutor(5) as e:
    for r in e.map(zrob,[j for j in J if not w or j[0] in w]): print(r,flush=True)
