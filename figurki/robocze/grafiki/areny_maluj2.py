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
('pien_g',['pien','las'],duzy('the stump of a gigantic ancient tree with a flat sawn top, a small crooked wooden door, two tiny warm lit round windows, an axe stuck in it, mushrooms, and thick roots spreading to the left and right.')),
('pien_m',['pien','las'],male('1 a stack of sawn logs, 2 a small tree stump with a lit lantern on it, 3 a chopping block with an axe and wood chips, 4 a sawhorse with a half sawn log, 5 a fallen mossy hollow log with mushrooms, 6 a low pile of split firewood with leaves.')),
('cmentarz_g',['cmentarz','cmentarz'],duzy('an old gothic stone mausoleum with an ajar door, faint violet light and mist inside, two stone angels beside the door, low iron fence on both sides and gravestones at the ends.')),
('cmentarz_m',['cmentarz','cmentarz'],male('1 a freshly dug open grave with a heap of earth and a spade, 2 a leaning stone cross with small burning candles, 3 a stone angel covering its face, 4 a piece of a bent iron cemetery fence, 5 a broken open stone sarcophagus, 6 a low bare thorn bush with a crow skull.')),
('smok_g',['smok','jaskinia'],duzy('a wall of blue ice blocks and icicles in which a huge dragon is frozen: the folded dark wing, the claw and a part of the horned head stick out of the ice.')),
('smok_m',['smok','jaskinia'],male('1 a dragon skull half frozen in a block of ice, 2 three giant curved rib bones sticking out of the ice, 3 a big dragon claw frozen in ice, 4 a cluster of blue ice spikes, 5 an old knight sword and a round shield frozen in a lump of ice, 6 a low cracked ice slab with small icicles.')),
('gwiazdy_g',['gwiazdy','swiatynia'],duzy('a giant broken brass armillary sphere lying tilted between grey stone blocks with gold stars, a snapped column behind it and dry vines.')),
('gwiazdy_m',['gwiazdy','swiatynia'],male('1 an old brass telescope on a stone pedestal, 2 a round stone table with an engraved star map, 3 a fallen fluted column, 4 a stone statue of an owl holding a golden star, 5 a broken stone sundial with a gold hand, 6 a heap of old brass gears and rings.')),
('bagno_g',['bagno','bagno'],duzy('a crooked old wooden pier on poles with a lit lantern on a post, and next to it a half sunken wooden boat, with hanging moss, roots and reeds behind them.')),
('bagno_m',['bagno','bagno'],male('1 a dense clump of cattail reeds, 2 a broken piece of a rotten wooden footbridge on poles, 3 a crooked pole with a small lit lantern and a rope, 4 a half sunken barrel with moss, 5 a flat group of water lilies with one pale flower, 6 a mossy old tree root rising from the water like an arch.')),
('przepasc_g',['przepasc','swiatynia'],duzy('a ruined ancient stone gate: a round arch with a gold star, broken columns on both sides, wide steps leading up to it, two small burning braziers; everything stands on a floating rock whose ragged underside breaks off into loose stones.')),
('przepasc_m',['przepasc','swiatynia'],male('1 a floating rock with a broken column on it, 2 a floating rock with a small burning brazier, 3 a chunk of a stone floor floating in the air with a ragged rocky underside, 4 a group of three small floating stones, 5 a floating rock with a dry golden-leaved little tree, 6 a floating broken piece of a round arch with a gold star.')),
('burza_g',['deszcz','las'],duzy('a huge old dark violet tree with a thick twisted trunk split in two by lightning, glowing embers inside the crack, thin smoke, broken branches hanging down, wet teal and violet leaves and big roots.')),
('burza_m',['deszcz','las'],male('1 a young dark tree bent strongly by the wind, 2 a big broken branch lying on the ground with wet leaves, 3 a clump of big wet ferns with drops, 4 a mossy boulder with a small puddle in its hollow, 5 a crooked wooden signpost blown askew without any writing, 6 three tall violet mushrooms with wet caps.')),
('stol_g',['stol','swiatynia'],duzy('real tabletop game things: a pile of three huge worn ivory dice with black pips, a dark red leather dice cup lying on its side and a lit candle in a brass holder.')),
('stol_m',['stol','swiatynia'],male('1 a fan of three old playing cards lying face down with a dark red ornament on the back, 2 a heap of dull gold coins, 3 a small tied cloth bag, 4 one big worn ivory die with black pips, 5 an hourglass in a dark wooden frame, 6 a stack of round wooden game tokens.')),
('sala_g',['sala','swiatynia'],duzy('the long heavy wooden desk of the examination board with a hanging dark blue cloth with a gold star, stacks of papers, an inkwell with a quill, a small bell and candles, three high-backed chairs behind it and dark bookshelves full of old books at the back.')),
('sala_m',['sala','swiatynia'],male('1 a tall crooked tower of old thick books with a candle on top, 2 a high narrow bookshelf full of books, 3 an overturned old school bench, 4 a brass globe on a wooden stand, 5 a blackboard on a wooden stand with a few faint chalk circles, 6 a low heap of open books and rolled parchments.')),
('oboz_g',['oboz','las'],duzy('a goblin war camp: a palisade of sharpened stakes, a crooked patched dark red tent in the middle, two torn dark red banners without signs, a small camp fire with a kettle and a barrel.')),
('oboz_m',['oboz','las'],male('1 three spears stuck in the ground with a round wooden shield, 2 a pile of broken crates, 3 a big black cauldron on stones, 4 a war drum made of hide and bones, 5 a torn dark red banner without signs on a crooked pole, 6 a short piece of a palisade of sharpened stakes.')),
('woda_t',['bagno',0],tlo('black still swamp water at night with a barely visible green shine, faint slow ripples, a few tiny floating leaves and small duckweed patches.')),
('niebo_t',['przepasc',0],tlo('a deep dark navy blue starry night sky as an abyss, faint blue violet nebula clouds, many tiny dim stars and a few slightly brighter ones.')),
('blat_t',['stol',0],tlo('the top of a big old dark brown wooden table, wide horizontal planks with fine grain, scratches and a few old wax and ring stains.')),
('deska_t',['stol',0],tlo('old painted wood in neutral middle grey without any colour: worn brush strokes, fine wood grain, small scratches where the paint is rubbed off. Only grey tones, middle brightness.')),
('parkiet_t',['sala',0],tlo('an old dark brown herringbone parquet of a school of magic, worn, with a few faint half erased white chalk circles and lines.')),
('bloto_t',['oboz',0],tlo('trampled dark brown grey night mud with many small goblin footprints, little stones and a few blades of grass.')),
('szkielet_t',['smok',0],'The complete skeleton of a huge dragon lying on its side seen straight from above, with a long curved spine, neck and horned skull, ribs, folded wing bones and a long tail, spread over the whole wide landscape picture (3:2). Pale blue bones, slightly blurred as if seen deep under dark ice, on a flat PURE BLACK background, nothing else: no floor, no ice, no text, no frame. Hand-painted.'),
('mapa_t',['gwiazdy',0],'A big round ancient astronomical floor ornament seen straight from above: thin concentric rings with small tick marks, crossing planet orbits, little circles as planets, star constellations joined by thin lines, a few eight-pointed stars, some parts worn away. Thin dull gold lines only, on a flat PURE BLACK background. Square format, the ornament fills the whole picture, no letters, no digits, no text, no zodiac figures, no frame.'),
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
