# główki czterech magów (komórki 11-14 w ek_glowy) z nowych figurek; Żarosław z siwą brodą, bo z taką zaczyna
import sys
from PIL import Image, ImageDraw, ImageChops # python glowy7.py [postać]: bez nazwy robi wszystkie cztery
G='../../g/'; W=Image.open(G+'ek_glowy.webp').convert('RGBA')
KADR={'zaroslaw':(10,199,103,206),'sztormir':(11,199,113,206),'neonidas':(12,189,88,220),'rabislaw':(13,196,86,212)}
for p,(i,x,y,s) in KADR.items():
    if sys.argv[1:] and p not in sys.argv[1:]: continue
    b=Image.open(G+'mb_%s.webp'%p).convert('RGBA')
    if p=='zaroslaw': b.alpha_composite(Image.open(G+'mb_zaroslaw_s0.webp').convert('RGBA'))
    h=b.crop((x,y,x+s,y+s)).convert('RGBa').resize((450,450),Image.LANCZOS).convert('RGBA'); m=Image.new('L',(450,450),0); ImageDraw.Draw(m).ellipse((6,6,444,444),fill=255); h.putalpha(ImageChops.multiply(h.getchannel('A'),m)); W.paste(h.resize((150,150),Image.LANCZOS),(i*150,0))
W.save(G+'ek_glowy.webp',quality=90,method=6); t=Image.new('RGB',W.size,(30,24,60)); t.paste(W,(0,0),W); t.save('_glowy7.png')
