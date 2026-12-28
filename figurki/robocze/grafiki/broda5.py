# siwa broda Żarosława (autor 2026-12-28: domyślnie siwa, kolor zależy od żaru): cztery warstwy na figurkę, cała siwa (s0) i coraz niższe (s1-s3), bo ruda schodzi od góry
import numpy as np
from PIL import Image,ImageFilter
from pom4 import klucz
from nowi4 import pm,upm,prob,bez_zieleni,A,SY,TX,TY,D
K0=klucz('k_731.png').astype('float32'); K1=pm(klucz('k_801.png')); DY=D['zaroslaw'][1]; hh,ww=K1.shape[:2]; Y2,X2=np.mgrid[0:hh,0:ww].astype('float32')
F=lambda m,f:np.array(Image.fromarray((m*255).clip(0,255).astype('uint8')).filter(f)).astype('float32')/255
sat=lambda a:(a[...,:3].max(2)-a[...,:3].min(2))/np.maximum(a[...,:3].max(2),1)
okno=(np.abs(X2-612)<205)*(Y2>505)*(Y2<745)*(K1[...,3]>90); m=((sat(K0)-sat(K1)>.2)*okno)*1.
m=F(F(F(m,ImageFilter.MedianFilter(5)),ImageFilter.MaxFilter(13)),ImageFilter.MinFilter(13)); obrys=F(F(m,ImageFilter.MaxFilter(5)),ImageFilter.GaussianBlur(1.8))
# usta są na obu obrazkach takie same, więc mogą być pod warstwą
wl=K1[...,:3].mean(2); wl=wl-F(wl/255,ImageFilter.GaussianBlur(7))*255; wl=F((wl/90+.5).clip(0,1),ImageFilter.GaussianBlur(1.2))-.5 # jasne kosmyki sięgają wyżej niż cień między nimi
B=Image.open('../../g/mb_zaroslaw.webp').convert('RGBA'); W,H=B.size; s4=4; Yy,Xx=np.mgrid[0:H*s4,0:W*s4].astype('float32'); Yy=(Yy+.5)/s4; Xx=(Xx+.5)/s4; Xx=(Xx-TX)/A-.5; Yy=(Yy-(TY+DY))/SY-.5
z=Image.open('../../g/mz_zaroslaw.webp').convert('RGBA'); zar=Image.open('../../g/mb_zaroslaw_b.webp').convert('RGBA'); w_=[]
for st,poz in ((0,0),(1,596),(2,640),(3,682)):
    g=np.clip((Y2-poz-.0011*(X2-612)**2*.35+wl*50)/26+.5,0,1) if poz else np.ones_like(obrys); g=g*g*(3-2*g); q=prob(K1*(g*obrys)[...,None].astype('float32'),Xx,Yy).reshape(H,s4,W,s4,4).mean((1,3)); bez_zieleni(q)
    im=upm(q); im.save(f'../../g/mb_zaroslaw_s{st}.webp',quality=90,alpha_quality=100,method=6); w_.append(im)
ark=Image.new('RGB',(9*280,560),(34,48,56))
for o in range(9): # dziewięć odcieni jak w grze (naMagu)
    f=B.copy()
    if o>2: L=zar.copy(); L.putalpha(L.getchannel('A').point(lambda v:int(v*min(1,(o-2)/6)))); f.alpha_composite(L)
    if o<4: f.alpha_composite(w_[o])
    f.alpha_composite(z,(267,249)); q=f.crop((200,170,400,360)).resize((276,262),Image.LANCZOS); ark.paste(q,(o*280,4),q); q=f.resize((round(W*.36),round(H*.36)),Image.LANCZOS).crop((40,20,180,175)); ark.paste(q,(o*280+70,340),q)
ark.save('broda5.png')
