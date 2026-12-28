# główka Żarosława z siwą brodą: podmienia jego komórkę (11.) w ek_glowy; test: ta sama komórka z rudą brodą musi wyjść jak dotychczasowa
from PIL import Image, ImageDraw
import numpy as np
G='../../g/'; W=Image.open(G+'ek_glowy.webp').convert('RGBA'); X0,Y0,S=202,100,206
def kom(siwa):
    b=Image.open(G+'mb_zaroslaw.webp').convert('RGBA')
    if siwa: b.alpha_composite(Image.open(G+'mb_zaroslaw_s0.webp').convert('RGBA'))
    b.alpha_composite(Image.open(G+'mz_zaroslaw.webp').convert('RGBA'),(267,249)); h=b.crop((X0,Y0,X0+S,Y0+S)).resize((450,450),Image.LANCZOS)
    m=Image.new('L',(450,450),0); ImageDraw.Draw(m).ellipse((6,6,444,444),fill=255); h.putalpha(Image.fromarray((np.array(h.split()[3]).astype(int)*np.array(m)//255).astype('uint8'))); return h.resize((150,150),Image.LANCZOS)
st=W.crop((1500,0,1650,150)); r=kom(0); a=np.array(st).astype(int); b=np.array(r).astype(int); print('roznica z dotychczasowa', np.abs(a-b)[a[...,3]>200].mean().round(1))
n=kom(1); t=Image.new('RGB',(620,200),(30,24,60)); [t.paste(x,(i*205+10,20),x) for i,x in enumerate((st,r,n))]; t.save('glowa_siwa.png')
W.paste(n,(1500,0)); W.save(G+'ek_glowy.webp',quality=90,method=6)
