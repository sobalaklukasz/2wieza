# Kreskówkowe twarze czterech magów (autor 2026-12-29: Żarosław C z jaśniejszym nosem, Sztormir A z nosem, Neonidas i Rąbisław podobnie).
# Nowy obrazek dopasowuje się do starej figurki po szatach i podstawce, więc dłonie, kapelusz i rzeczy na nich zostają na swoich miejscach.
import sys, numpy as np
from PIL import Image, ImageFilter
from pom4 import klucz
import nowi4 as N
from nowi4 import pm,upm,prob,A,SY,TX,TY,W,H
STARE={'zaroslaw':'k_731.png','sztormir':'k_764.png','neonidas':'k_747.png','rabislaw':'k_758.png'}
sz=lambda a:a[...,:3].mean(2)
rozm=lambda a,r:np.array(Image.fromarray(a.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype('float32')
def dopasuj(nowy,stary,y0=760): # skala i przesunięcie nowego obrazka względem starego, mierzone od pasa w dół i na dłoniach
    b=rozm(sz(stary),2)[y0:1200:4,230:1010:4]; g=rozm(sz(nowy),2)[...,None]; yy,xx=np.mgrid[y0:1200:4,230:1010:4].astype('float32')
    def ocen(kx,ky,u,v): q=prob(g,(xx-620)*kx+620+u,(yy-980)*ky+980+v)[...,0]; return float(np.abs(q-b).mean())
    best=(1e9,)
    for k in np.arange(.9,1.11,.02):
        for u in range(-40,41,8):
            for v in range(-40,41,8): best=min(best,(ocen(k,k,u,v),k,k,u,v))
    for kr in (4,2,1,.5,.25):
        for _ in range(3):
            _,kx,ky,u,v=best
            for i,d in ((0,.003),(1,.003),(2,1.),(3,1.)):
                for s in (-2,-1,1,2): t=[kx,ky,u,v]; t[i]+=s*d*kr; best=min(best,(ocen(*t),*t))
    return best
def naStary(nowy,p): # nowy obrazek w układzie starego
    _,kx,ky,u,v=p; yy,xx=np.mgrid[0:1254,0:1254].astype('float32'); return np.concatenate([prob(nowy,(xx[i:i+209]-620)*kx+620+u,(yy[i:i+209]-980)*ky+980+v) for i in range(0,1254,209)])
def wczytaj(n,plik): # źródła: twarze/k_9xx.webp; bez starych obrazków (k_7xx, tylko na komputerze autora) nowy zostaje na swoim miejscu, bo i tak pasuje co do piksela
    import os
    if not os.path.exists(plik): plik='twarze/'+plik.replace('.png','.webp')
    if not os.path.exists(STARE[n]): a=pm(klucz(plik)); return a,a
    a=Image.open(plik); 
    if a.size!=(1254,1254): a=a.convert('RGB').resize((1254,1254),Image.LANCZOS); a.save('_t.png'); plik='_t.png'
    nowy=pm(klucz(plik)); stary=pm(klucz(STARE[n])); p=dopasuj(nowy,stary); print(n,plik,'roznica %.1f skala %.3f %.3f przes %.1f %.1f'%p); return naStary(nowy,p),stary
def figurka(a,n,ob=None): # jak cialo() w nowi4, tylko z gotowej tablicy
    z,dy,mx,my,_,bw,bd=N.D[n]; s=4; yy,xx=np.mgrid[0:H*s,0:W*s].astype('float32'); yy=(yy+.5)/s; xx=(xx+.5)/s
    ty=TY+dy; Y1=N.Y1; y1=(Y1-ty)/SY; f=(465.5-Y1)/((bd-y1)*SY); Y=np.where(yy<=Y1,(yy-ty)/SY,y1+(yy-Y1)/(SY*f))
    t=np.clip((yy-392)/34,0,1); t=t*t*(3-2*t); kx=1+t*(min(1,517/bw)-1); X=298+(xx-298)/kx; X=(X-TX)/A; ob=ob or (0,0); return prob(a,X-.5-ob[1],Y-.5-ob[0]).reshape(H,s,W,s,-1).mean((1,3))
def miejsce(n,x,y): return x*A+TX,y*SY+TY+N.D[n][1] # punkt z obrazka 1254 na figurce 609 x 487
def neonidasB(): # autor wybrał B (2026-12-29): lewa połowa neBC.webp. Tułów dopasowany do starej figurki, a od szyi w górę równa skala, żeby głowa nie wyszła spłaszczona; różdżki zostają w dłoniach
    a=Image.open('twarze/neBC.webp').convert('RGB').crop((0,0,887,887)).resize((1254,1254),Image.LANCZOS); a.save('_t.png'); a=pm(klucz('_t.png')); y=np.arange(-200,1254,dtype='float64')
    gl=lambda c,p,g,d:(lambda t:g+(d-g)*t*t*(3-2*t))(np.clip((y-(c-p))/(2*p),0,1)); Y=np.cumsum(gl(640,60,.97,1.093)); Y=(Y-Y[1180]+980+12.8)[200:].astype('float32'); kx=gl(930,60,.97,1.036)[200:].astype('float32')
    xx=np.arange(1254,dtype='float32')[None]; return np.concatenate([prob(a,(xx-620)*kx[i:i+209,None]+620+10.5,np.repeat(Y[i:i+209,None],1254,1)) for i in range(0,1254,209)])
def prosteUsta(a,GO=470.,DO=524.,ug=4.):
    # uśmiech Sztormira jest wygięty, a różdżka prosta: usta prostują się i są wyższe, żeby różdżka weszła między dwa rzędy zębów
    xc=624.5; X=np.arange(1254,dtype='float64'); d=np.minimum(np.abs(X-xc)/86,1); dal=np.clip((np.abs(X-xc)-86)/46,0,1); w=1-dal*dal*(3-2*dal)
    g0=470.5-15*d**2; s0=490.5-9*d**2-22*np.clip(d-.75,0,1)**1.0; d0=510.5-49*d**2.6; s0=np.clip(s0,g0+(d0-g0)*.25,g0+(d0-g0)*.8)
    h=(DO-GO)*np.sqrt(np.clip(1-d**5,0,1)); g1=GO-ug*d**2; sr=(GO+DO)/2; d1=g1+np.maximum(h,2); s1=np.clip(sr,g1+(d1-g1)*.3,g1+(d1-g1)*.7)
    kot=lambda c1,c0,x:c0+(c1-c0)*w[x] # poza kącikami wszystko wraca na swoje miejsce
    Y=np.empty((1254,1254),'float64'); yy=np.arange(1254.)
    for x in range(1254):
        if w[x]<=0: Y[:,x]=yy; continue
        wy=np.array([0,425,440,kot(g1[x],g0[x],x),kot(s1[x],s0[x],x),kot(d1[x],d0[x],x),600,620,1254.]); we=np.array([0,425,440,g0[x],s0[x],d0[x],600,620,1254.]); k=np.concatenate([[True],np.diff(wy)>.4]); Y[:,x]=np.interp(yy,wy[k],we[k])
    # lekkie wygładzenie w pionie, żeby na granicach odcinków nie było załamań
    q=np.pad(Y-yy[:,None],((3,3),(0,0)),'edge'); Y=yy[:,None]+sum(q[i:i+1254] for i in range(7))/7
    XX=np.broadcast_to(X[None],Y.shape); return prob(a,XX.astype('float32'),Y.astype('float32'))
# numer obrazka, środek ust na figurce (x, linia między rzędami zębów), połowa szerokości i wysokości zębów
NOWE={'sztormir':('k_904.png',304,252,24,10.5),'neonidas':(None,298.5,268,30,13),'rabislaw':('k_907.png',300,259.5,23,9)}
def zeby(b,x,y,hw,hh,r=0): # jak w nowi4: zęby bez środkowego paska, w którym leży patyk; r: zamiast elipsy prostokąt o takim zaokrągleniu rogów
    yy,xx=np.mgrid[0:H,0:W].astype('float32'); el=np.clip((1-np.sqrt(((xx-x)/(hw+1.5))**2+((yy-y)/hh)**2))*7+.5,0,1)
    if r: el=np.clip(r+.5-np.hypot(np.maximum(np.abs(xx-x)-(hw-r),0),np.maximum(np.abs(yy-y)-(hh-r),0)),0,1)
    pas=np.clip(3.4-np.abs(yy-y-.012*(xx-x)),0,1); return b*(el*(1-pas))[...,None]
F=lambda m,f:np.array(Image.fromarray((m*255).clip(0,255).astype('uint8')).filter(f)).astype('float32')/255
def zap(a,n,q=90): upm(a).save('../../g/%s.webp'%n,quality=q,alpha_quality=100 if n.startswith('mb_zaroslaw_') else 95,method=6)
def broda():
    ru,_=wczytaj('zaroslaw','k_901.png'); si,_=wczytaj('zaroslaw','k_902.png'); za,_=wczytaj('zaroslaw','k_903.png'); Y,X=np.mgrid[0:1254,0:1254].astype('float32')
    sat=lambda a:(a[...,:3].max(2)-a[...,:3].min(2))/np.maximum(a[...,:3].max(2),1)
    m=(((sat(ru)-sat(si))>.2)*(np.abs(X-612)<275)*(Y>350)*(Y<745)*(si[...,3]>90))*1.; m=F(F(F(m,ImageFilter.MedianFilter(5)),ImageFilter.MaxFilter(13)),ImageFilter.MinFilter(13)); obrys=F(F(m,ImageFilter.MaxFilter(5)),ImageFilter.GaussianBlur(1.8))
    nos=np.clip((1-np.sqrt(((X-612)/47)**2+((Y-442)/36)**2))*9+.5,0,1); obrys=obrys*(1-nos)
    wl=si[...,:3].mean(2); wl=wl-F(wl/255,ImageFilter.GaussianBlur(7))*255; wl=F((wl/90+.5).clip(0,1),ImageFilter.GaussianBlur(1.2))-.5 # jasne kosmyki sięgają wyżej niż cień między nimi
    zap(figurka(ru,'zaroslaw'),'mb_zaroslaw',88); zap(figurka(za*obrys[...,None],'zaroslaw'),'mb_zaroslaw_b')
    for st,poz in ((0,0),(1,520),(2,585),(3,650)): # siwa broda: cała, a potem coraz niższy dół, bo ruda schodzi od góry
        g=np.clip((Y-poz-.0004*(X-612)**2+wl*60)/34+.5,0,1) if poz else np.ones_like(obrys); g=g*g*(3-2*g); zap(figurka(si*(g*obrys)[...,None],'zaroslaw'),'mb_zaroslaw_s%d'%st)
    # wąsy na patyku: sama maska, a kolor bierze się z brody pod spodem (Moce.wasy)
    x,y=300,WY; mx,my=(x-TX)/A,(y-TY)/SY; d=np.abs(X-mx)/44+np.maximum(0,Y-my)/70; w=np.clip((1-d+wl*.9)*6+.5,0,1); w=F(w,ImageFilter.GaussianBlur(1.)); f=figurka(np.dstack([np.full((1254,1254,3),255.),np.full((1254,1254),255.)])*w[...,None],'zaroslaw'); return x,y,f
WY=254 # wysokość patyka u Żarosława
def twarz(nowy,ly): # trzecia czupryna jest namalowana mniejsza, więc dopasowuje się twarzą (okulary, nos, uśmiech)
    b=rozm(sz(ly),1.5)[290:590:3,450:800:3]; g=rozm(sz(nowy),1.5)[...,None]; yy,xx=np.mgrid[290:590:3,450:800:3].astype('float32'); best=(1e9,)
    def ocen(k,u,v): q=prob(g,(xx-620)*k+620+u,(yy-440)*k+440+v)[...,0]; return float(np.abs(q-b).mean())
    for k in np.arange(.78,1.03,.02):
        for v in range(-20,120,7):
            for u in range(-28,29,7): best=min(best,(ocen(k,u,v),k,u,v))
    for kr in (3,1.5,.7,.35,.15):
        for _ in range(2):
            _,k0,u0,v0=best
            for k in k0+np.array((-2,-1,0,1,2))*.0025*kr:
                for v in v0+np.array((-2,-1,0,1,2))*kr:
                    for u in u0+np.array((-2,-1,0,1,2))*kr: best=min(best,(ocen(k,u,v),k,u,v))
    print('twarz: roznica %.1f skala %.4f przes %.1f %.1f'%best); _,k,u,v=best; yy,xx=np.mgrid[-160:1254,-200:1454].astype('float32'); q=prob(nowy,(xx-620)*k+620+u,(yy-440)*k+440+v); return q
def wlosy(): # rude włosy Sztormira: tylko to, co na obrazku z włosami różni się od łysej głowy
    ly,_=wczytaj('sztormir','k_904.png'); r0=(-160,-200)
    for i in (1,2,3):
        if i<3: w,_=wczytaj('sztormir','k_%d.png'%(910+i)); w=np.pad(w,((160,0),(200,200),(0,0)))
        else: w=twarz(pm(klucz('twarze/k_913.webp')),ly)
        l=np.pad(ly,((160,0),(200,200),(0,0))); r=np.abs(w-l).max(2); Y,X=np.mgrid[-160:1254,-200:1454].astype('float32'); dx=np.abs(X-620)
        dol=np.where(dx<118,272,np.where(dx<150,350,470 if i==3 else 430)) # nad brwiami i po bokach głowy
        m=((rozm(r,1.2)>(26 if i==3 else 16))*(Y<dol))*1.; m=F(F(F(m,ImageFilter.MedianFilter(5)),ImageFilter.MaxFilter(9)),ImageFilter.MinFilter(9)); m=F(F(m,ImageFilter.MaxFilter(3)),ImageFilter.GaussianBlur(1.))
        zap(figurka(w*m[...,None],'sztormir',r0),'mb_sztormir_%d'%i,88)
if __name__=='__main__': # python twarze7.py [postać]: bez nazwy robi wszystkich czterech
    ta=sys.argv[1] if len(sys.argv)>1 else ''; tab={}; wsz={}
    if ta in ('','sztormir'): wlosy()
    if ta in ('','zaroslaw'): wsz['zaroslaw']=broda()
    for n,(plik,x,y,hw,hh) in NOWE.items():
        if ta not in ('',n): continue
        sz_=n=='sztormir'; a=wczytaj(n,plik)[0] if plik else neonidasB(); b=figurka(prosteUsta(a) if sz_ else a,n); zap(b,'mb_'+n,88); wsz[n]=(x,y,zeby(b,x-3.4 if sz_ else x,y,hw,hh,4 if sz_ else 0)) # różdżka Sztormira jest 3 piksele w prawo od środka ust, dalej od ucha
    for n,(x,y,z) in wsz.items(): dx,dy=round(x-300),round(y-270); tab[n]=[dx,dy]; upm(z).crop((270+dx,250+dy,332+dx,290+dy)).save('../../g/mz_%s.webp'%n,quality=90,alpha_quality=100,method=6)
    print('usta',tab)
