import cv2,numpy as np,glob
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=lambda s,b=1:ImageFont.truetype('C:/Windows/Fonts/segoeui%s.ttf'%('b' if b else ''),s)
def klucz(p):
    a=np.array(Image.open(p).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; d=g-np.maximum(r,b); al=1-np.clip((d-40)/150,0,1); a[...,1]=np.minimum(g,np.maximum(r,b)+np.where(al<.999,0,12)); 
    a=np.where(al[...,None]>.02,np.dstack([r,a[...,1],b]),0); f=np.dstack([a,al*255]).clip(0,255).astype('uint8'); f=Image.fromarray(f,'RGBA'); m=f.getchannel('A').point(lambda v:255 if v>60 else 0); return f.crop(m.getbbox())
L=[Image.open('ekr/kl/refmag.png').convert('RGBA')]; L[0]=L[0].crop(L[0].getbbox()); L+=[klucz('k_%d.png'%n) for n in range(569,575)]
OP=['teraz','jak róża w zębach','krótka, ręce w górze','jak fajka','kij jak pionek','ręce w dół','jak cygaro']
def tlo(w,h):
    y,x=np.mgrid[0:h,0:w]; d=np.hypot((x-w/2)/w,(y-h*.55)/h); c=np.array([58,64,74])[None,None]*(1.25-d[...,None]*.8); return Image.fromarray(c.clip(0,255).astype('uint8')).convert('RGBA')
def wstaw(o,f,cx,dol,wys,szer=None):
    s=wys/f.height; 
    if szer and f.width*s>szer: s=szer/f.width
    t=f.resize((round(f.width*s),round(f.height*s)),Image.LANCZOS); c=Image.new('RGBA',o.size); ImageDraw.Draw(c).ellipse((cx-t.width*.33,dol-wys*.1,cx+t.width*.33,dol+wys*.02),fill=(0,0,0,110)); o.alpha_composite(c.filter(ImageFilter.GaussianBlur(wys*.02+1))); o.alpha_composite(t,(round(cx-t.width/2),round(dol-t.height)))
# plansza z gry: ten sam rozmiar co na telefonie, 2x
e=Image.open('zrzut_z_gry.png').convert('RGBA') if os.path.exists('zrzut_z_gry.png') else Image.new('RGBA',(440,956),(40,52,36,255)) # zrzut areny jako tlo makiety
pl=e.crop((150,310,296,384)); 
def gra(f): 
    o=e.crop((148,268,292,384)).resize((432,348),Image.LANCZOS); wstaw(o,f,216,300,95*3,410); return o
def karta(i,w=720,h=1130):
    o=tlo(w,h); d=ImageDraw.Draw(o); d.text((26,10),str(i) if i else 'Teraz',font=R(64),fill='white')
    if i: d.text((92,32),OP[i],font=R(38,0),fill='#d9d4e4')
    wstaw(o,L[i],w/2,740,630,660); m=gra(L[i]); mk=Image.new('L',m.size,0); ImageDraw.Draw(mk).rounded_rectangle((0,0,m.width-1,m.height-1),24,fill=255); o.paste(m,((w-m.width)//2,765),mk); return o.convert('RGB')
K=[karta(i) for i in range(7)]
for i in range(1,7):
    o=Image.new('RGB',(1460,1130),(20,18,26)); o.paste(K[0],(0,0)); o.paste(K[i],(740,0)); o.save('mag6/mag_%d.jpg'%i,quality=92)
o=Image.new('RGB',(3*740-20,2*1150-20),(20,18,26))
for i in range(6): o.paste(K[i+1],(i%3*740,i//3*1150))
o.save('mag6/wszystkie.jpg',quality=91)
z=Image.new('RGB',(1800,1200)); 
