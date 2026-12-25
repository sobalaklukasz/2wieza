from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import glob
from zest import N,P
f=ImageFont.truetype('mk/Baloo.ttf',46); f.set_variation_by_axes([700])
def cut(c):
    c=c.convert('RGB'); m=c.copy(); K=(255,0,255)
    for x in range(0,c.width,32):
        for q in ((x,0),(x,c.height-1),(0,min(x,c.height-1)),(c.width-1,min(x,c.height-1))):
            if m.getpixel(q)!=K: ImageDraw.floodfill(m,q,K,thresh=26)
    a=ImageChops.difference(m,Image.new('RGB',m.size,K)).convert('L').point(lambda v:255 if v else 0).filter(ImageFilter.GaussianBlur(1.2))
    o=c.convert('RGBA'); o.putalpha(a); return o.crop(a.point(lambda v:255 if v>60 else 0).getbbox())
S=3; rw,rh=390*S,104*S; W=Image.new('RGB',(rw+40,6*(rh+76)+20),(16,13,46)); d=ImageDraw.Draw(W); y=0
for p in P:
    n=p.split('/')[-1][0]; im=Image.open(p); d.text((30,y+42),f'{n}. {N[n]}',font=f,fill=(255,217,138),anchor='lm')
    g=Image.new('RGB',(rw,rh),(26,62,72)); q=ImageDraw.Draw(g); q.polygon([(rw*.36,0),(rw*.70,0),(rw*.62,rh),(rw*.28,rh)],fill=(46,78,112))
    for k,(cx,cy,h) in enumerate(((190,54,84),(118,60,54),(276,56,62),(52,52,66),(338,60,50))):
        cell=im.crop(((k%3)*512,(k//3)*512,(k%3)*512+512,(k//3)*512+512)); s=cut(cell)
        if k==3:
            # the ghost without its projectile, the projectile is part of the same cell
            pass
        t=h*S; s=s.resize((max(1,round(s.width*t/s.height)),t),Image.LANCZOS)
        sh=Image.new('RGBA',g.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((cx*S-s.width*.4,(cy+h/2)*S-12,cx*S+s.width*.4,(cy+h/2)*S+12),fill=(8,10,30,120)); g.paste(sh,(0,0),sh)
        g.paste(s,(round(cx*S-s.width/2),round((cy-h/2)*S)),s)
    W.paste(g,(20,y+74)); y+=rh+76
W.save('../style16_male.jpg',quality=93); print(W.size)
