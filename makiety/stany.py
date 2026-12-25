"""Porównanie: jak pokazać podpalonego potwora (żeton, filtr, oba)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from ruch import tint, im
O='/home/user/2wieza/probki/figurki/'; S=2; K=.24*S
f=ImageFont.truetype('mk/Baloo.ttf',30); f.set_variation_by_axes([700])
b=np.asarray(Image.open(O+'3_plansza.png').convert('RGB').crop((250,520,850,1000)).resize((1240,992))).astype(float)
W=Image.fromarray(np.clip(b*[.86,.92,1.08]+[4,5,17],0,255).astype('uint8')); d=ImageDraw.Draw(W,'RGBA')
fl=Image.open(O+'osobno/ogien.png').convert('RGBA').rotate(90,expand=True); fl=fl.resize((round(fl.width*.2),round(fl.height*.2)),Image.LANCZOS)
for r,n in enumerate(('slime','grzyb','golem')):
    z=np.asarray(Image.open(O+f'osobno/{n}.png').convert('RGBA')).astype(float); z[...,:3]=np.clip(z[...,:3]*1.14+4,0,255)
    for c in range(4):
        i=im(tint(z,(255,125,20),.5) if c>1 else z); i=i.resize((round(i.width*K*1.15),round(i.height*K*1.15)),Image.LANCZOS)
        x,y=155+310*c,340+295*r; d.ellipse((x-i.width*.42,y-34,x+i.width*.55,y+12),fill=(3,4,14,170)); W.paste(i,(x-i.width//2,y-i.height),i)
        if c in(1,3): W.paste(fl,(x+i.width//2-fl.width//2-6,y-fl.height+4),fl)
for c,t in enumerate(('zwykły','płomyk','filtr','filtr + płomyk')): d.text((155+310*c,45),t,font=f,fill=(255,217,138),anchor='mm')
W.save('/home/user/2wieza/figurki_podpalenie.jpg',quality=91)
