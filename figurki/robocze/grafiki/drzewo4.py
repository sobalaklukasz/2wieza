# spadające drzewo (k_720: trzy pozy obok siebie) i kula disco (k_721) -> g/dr_1..3.webp, g/ek_kula.webp
import numpy as np
from PIL import Image,ImageDraw
from pom4 import klucz
def glowny(a): # only the biggest connected shape stays, loose chips go away
    m=(a[...,3]>90).astype('uint8')*255; b=None
    while True:
        ys,xs=np.where(m==255)
        if len(ys)<400: break
        i=Image.fromarray(m).copy(); j=len(ys)//2; ImageDraw.floodfill(i,(int(xs[j]),int(ys[j])),128); q=np.array(i)==128; m[q]=0
        if b is None or q.sum()>b.sum(): b=q
    g=np.array(Image.fromarray(b.astype('uint8')*255).filter(__import__('PIL.ImageFilter',fromlist=['x']).MaxFilter(5)))>0; a=a.copy(); a[~g]=0; return a
def pom(a): i=Image.fromarray(a,'RGBA').convert('RGBa'); return i
s=klucz('k_720.png'); H=560
for n,(x0,x1) in enumerate(((0,400),(400,790),(790,1536)),1):
    a=glowny(s[:,x0:x1]); ys,xs=np.where(a[...,3]>60); b=(xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3); im=Image.fromarray(a,'RGBA').crop(b); dol=np.where(a[ys.max()-6:ys.max()+1,:,3].max(0)>60)[0].mean()-b[0]; k=H/830 if n<3 else H/715; w,h=round(im.width*k),round(im.height*k)
    o=im.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA'); o.save('mag4/dr_%d.webp'%n,quality=86,alpha_quality=92,method=6); print(n,b,o.size,'czubek pnia x',round(dol*k,1)); 
a=klucz('k_721.png'); ys,xs=np.where(a[...,3]>60); im=Image.fromarray(a,'RGBA').crop((xs.min()-2,0,xs.max()+3,ys.max()+3)); k=230/im.width; im.convert('RGBa').resize((230,round(im.height*k)),Image.LANCZOS).convert('RGBA').save('mag4/ek_kula.webp',quality=86,alpha_quality=92,method=6)
import glob,os
o=Image.new('RGB',(1500,620),(34,48,56)); x=5
for f in ('mag4/dr_1.webp','mag4/dr_2.webp','mag4/dr_3.webp','mag4/ek_kula.webp'): i=Image.open(f).convert('RGBA'); o.paste(i,(x,20),i); x+=i.width+20; print(f,i.size,os.path.getsize(f))
o.save('dr.png')
