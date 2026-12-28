# żarząca się i siwa broda Żarosława: warstwy na figurkę, i topór Rąbisława
import numpy as np
from PIL import Image,ImageFilter
from pom4 import klucz
a=np.array(Image.open('mag4/mb_zaroslaw.webp').convert('RGBA')).astype('float32'); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; r,g,b=a[...,0],a[...,1],a[...,2]
mx=a[...,:3].max(2); mn=a[...,:3].min(2); sat=(mx-mn)/np.maximum(mx,1); m=np.clip((sat-.52)/.16,0,1)*np.clip((mx-70)/60,0,1)*(r>g)*(g>b*1.05)
el=np.clip((1-np.sqrt(((xx-297)/62)**2+((yy-291)/46)**2))*6,0,1)*np.clip((yy-257)/9,0,1)*np.clip((57-np.maximum(0,yy-296)*1.3-np.abs(xx-297))/4,0,1); m=np.array(Image.fromarray((m*el*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.1))).astype('float32')/255
m=np.clip(m*1.5,0,1)*a[...,3]/255; lu=.45*r+.45*g+.1*b; ml=np.array(Image.fromarray(lu.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(7))).astype('float32'); l=np.clip(.5+(lu-ml)/62,0,1); t=np.clip((yy-262)/62,0,1) # hotter at the bottom
q=np.clip(l*.92+.16*t-.04,0,1)[...,None]; P=np.array([(96,6,2),(206,36,4),(255,98,8),(255,184,48),(255,246,190)],'float32'); k=np.linspace(0,1,5); c=np.stack([np.interp(q[...,0],k,P[:,i]) for i in range(3)],2)
o=np.dstack([c,m*255]).clip(0,255).astype('uint8'); Image.fromarray(o,'RGBA').save('mag4/mb_zaroslaw_b.webp',quality=88,alpha_quality=95,method=6)
import os
if os.path.exists('k_722.png'):
    s=klucz('k_722.png'); ys,xs=np.where(s[...,3]>90); im=Image.fromarray(s,'RGBA').crop((xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3)); im.convert('RGBa').resize((round(im.width*200/im.height),200),Image.LANCZOS).convert('RGBA').save('mag4/dr_topor.webp',quality=88,alpha_quality=92,method=6)
B=Image.fromarray(a.astype('uint8'),'RGBA'); z=Image.open('mag4/mz_zaroslaw.webp').convert('RGBA'); ark=Image.new('RGB',(1500,560),(34,48,56))
for i,n in enumerate((0,1,3,5)):
    f=B.copy(); L=Image.fromarray(o,'RGBA'); L.putalpha(Image.fromarray((o[...,3]*(0 if n==0 else .25+.15*n)).astype('uint8'))); f.alpha_composite(L); f.alpha_composite(z,(267,249)); f=f.crop((170,100,430,470)).resize((364,518),Image.LANCZOS); ark.paste(f,(i*370,20),f)
if os.path.exists('mag4/dr_topor.webp'): t=Image.open('mag4/dr_topor.webp').convert('RGBA'); ark.paste(t,(1360,10),t)
ark.save('broda.png')
# broda siwieje od dołu (wybór autora, makieta A): dół brody z obrazka 791 (ta sama figurka co 731, zmieniona tylko broda), w czterech stopniach coraz wyżej
from nowi4 import pm as _pm,upm,prob,bez_zieleni,A,SY,TX,TY,D
K1=_pm(klucz('k_791.png')); DY=D['zaroslaw'][1]; hh,ww=K1.shape[:2]; Y2,X2=np.mgrid[0:hh,0:ww].astype('float32')
F=lambda m,f:np.array(Image.fromarray((m*255).clip(0,255).astype('uint8')).filter(f)).astype('float32')/255
mx_=K1[...,:3].max(2); sa=(mx_-K1[...,:3].min(2))/np.maximum(mx_,1); okno=(np.abs(X2-612)<185)*(Y2>560)*(Y2<745)*(K1[...,3]>120)
sr=F(F(F((sa<.42)*(mx_>96)*okno*1.,ImageFilter.MedianFilter(5)),ImageFilter.MaxFilter(11)),ImageFilter.MinFilter(11))>.5
from collections import deque
def najw(m): # największa plama: srebrny dół brody, bez guzików i kołnierza
    m=m.copy(); naj=[]
    while m.any():
        y,x=np.argwhere(m)[0]; m[y,x]=False; q=deque([(y,x)]); l=[]
        while q:
            y,x=q.popleft(); l.append((y,x))
            for p in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if m[p]: m[p]=False; q.append(p)
        if len(l)>len(naj): naj=l
    o=np.zeros(m.shape,bool); l=np.array(naj); o[l[:,0],l[:,1]]=True; return o
sr=najw(sr); ys,xs=np.nonzero(sr); print('srebrny dół: x %d-%d, y %d-%d, %d px'%(xs.min(),xs.max(),ys.min(),ys.max(),len(xs)))
kol=np.arange(ww); dolny=np.where(sr.any(0),hh-1-sr[::-1].argmax(0),0).astype('float32'); gorny=np.where(sr.any(0),sr.argmax(0),0).astype('float32'); ma=sr.any(0)
wyg=lambda v:np.convolve(np.pad(np.interp(kol,kol[ma],v[ma]),12,'edge'),np.ones(25)/25,'valid'); dolny,gorny=wyg(dolny),wyg(gorny) # brzegi plamy w każdej kolumnie, wygładzone
wl=K1[...,:3].mean(2); wl=wl-F(wl/255,ImageFilter.GaussianBlur(7))*255; wl=F((wl/90+.5).clip(0,1),ImageFilter.GaussianBlur(1.2))-.5 # jasne włosy sięgają wyżej niż cień między nimi
obrys=F(F(sr*1.,ImageFilter.MaxFilter(5)),ImageFilter.GaussianBlur(1.6)); warst=[]; s4=4
Yy,Xx=np.mgrid[0:H*s4,0:W*s4].astype('float32'); Yy=(Yy+.5)/s4; Xx=(Xx+.5)/s4; Xx=(Xx-TX)/A-.5; Yy=(Yy-(TY+DY))/SY-.5
pole=((sat>.5)*(r>g)*(np.abs(xx-297)<60)*(yy>246)*(yy<322)).sum(); usta_=np.clip((1.08-np.sqrt(((X2-614)/70)**2+((Y2-568)/38)**2))*7,0,1)
for st,poz in ((1,690),(2,668),(3,648),(4,0)): # od której wysokości w dół jest srebrna: najpierw sam czubek, na końcu cały dół jak na makiecie
    if st<4: m_=np.clip((Y2-poz-.0011*(X2-612)**2*.35+wl*50)/18+.5,0,1); m_=m_*m_*(3-2*m_); mm=m_*obrys
    else: m_=1; gora=np.clip((gorny[None,:]+4-Y2)/-1+58,0,58)/58; gora=gora*gora*(3-2*gora)*okno*(Y2<gorny[None,:]+30); mm=np.maximum(obrys,gora)
    mm=mm*(1-usta_); w=prob(K1*mm[...,None].astype('float32'),Xx,Yy).reshape(H,s4,W,s4,4).mean((1,3)); bez_zieleni(w); im=upm(w); im.save(f'mag4/mb_zaroslaw_s{st}.webp',quality=90,alpha_quality=100,method=6); warst.append(np.array(im)); print('stopień',st,'siwe',round(100*(sr*m_).sum()*A*SY/pole),'% brody')
ark=Image.new('RGB',(1900,1240),(34,48,56))
for i in range(5):
    f=B.copy()
    if i: f.alpha_composite(Image.fromarray(warst[i-1],'RGBA'))
    f.alpha_composite(z,(267,249)); q=f.crop((190,150,410,340)).resize((376,325),Image.LANCZOS); ark.paste(q,(i*380,10),q)
    if i in (2,4): q=f.crop((230,235,365,330)).resize((940,661),Image.LANCZOS); ark.paste(q,((i>2)*955,350),q)
    q=f.resize((W//2,H//2),Image.LANCZOS).crop((60,20,240,240)); ark.paste(q,(i*380+90,1015),q)
ark.save('siwa.png')
