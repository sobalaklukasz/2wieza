# rude włosy Sztormira (3 etapy jako warstwy na figurkę) i włochaty potworek (dwie pozy)
import numpy as np
from PIL import Image,ImageFilter
from pom4 import klucz
import nowi4 as nowi
from nowi4 import pm,upm,prob,cialo,D,A,SY,TX,TY,W,H
DY=D['sztormir'][1]; B=pm(klucz('k_764.png')); gr=lambda a:a[...,:3].mean(2)
def dopas(S): # skala i przesunięcie obrazka z włosami względem łysej figurki, mierzone na okularach i nosie
    b=gr(B)[330:480:2,440:820:2]; yy,xx=np.mgrid[330:480:2,440:820:2].astype('float32'); best=(1e9,)
    g=np.array(Image.fromarray(gr(S).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))).astype('float32')[...,None]
    def ocen(k,u,v): X=(xx-630)*k+630+u; Y=(yy-405)*k+405+v; q=prob(g,X,Y)[...,0]; return float(np.abs((q-q.mean())-(b-b.mean())).mean())
    for k in np.arange(.80,1.06,.02):
        for v in range(-20,90,6):
            for u in range(-24,25,6): best=min(best,(ocen(k,u,v),k,u,v))
    for kr in (3,1.5,.7,.35):
        _,k0,u0,v0=best
        for k in k0+np.array((-2,-1,0,1,2))*.0025*kr:
            for v in v0+np.array((-2,-1,0,1,2))*kr*.7:
                for u in u0+np.array((-2,-1,0,1,2))*kr*.7: best=min(best,(ocen(k,u,v),k,u,v))
    return best
GR={771:(186,206),772:(186,226),773:(191,243)} # dokąd sięga warstwa: nad brwiami i po bokach głowy
def warstwa(n):
    S=pm(klucz('k_%d.png'%n)); e,k,u,v=dopas(S); print(n,'roznica %.1f skala %.4f przes %.1f %.1f'%(e,k,u,v)); s=4; yy,xx=np.mgrid[0:H*s,0:W*s].astype('float32'); yy=(yy+.5)/s; xx=(xx+.5)/s
    X=(xx-TX)/A; Y=(yy-(TY+DY))/SY; q=prob(S,(X-630)*k+630+u-.5,(Y-405)*k+405+v-.5).reshape(H,s,W,s,4).mean((1,3))
    yy,xx=np.mgrid[0:H,0:W].astype('float32'); c,z=GR[n]; t=np.clip((np.abs(xx-302)-50)/10,0,1); t=t*t*(3-2*t); m=np.clip((c+(z-c)*t-yy)/3+.5,0,1); return q*m[...,None]
def figurka(n,r=60,sr=(100,236),wym=(200,240)): # potworek: podstawka o promieniu r, jej środek i spód zawsze w tym samym miejscu
    a=klucz('k_%d.png'%n); m=a[...,3]>128; ys=np.where(m.any(1))[0]; d=ys.max(); w=max(range(d-190,d),key=lambda y:(lambda q:q[-1]-q[0])(np.where(m[y])[0]) if y>d-130 else 0); q=np.where(m[w])[0]; k=2*r/(q[-1]-q[0]); cx=(q[-1]+q[0])/2
    i=Image.fromarray(a,'RGBA').convert('RGBa'); s=4; o=i.transform((wym[0]*s,wym[1]*s),Image.AFFINE,(1/(k*s),0,cx-sr[0]/k,0,1/(k*s),d+1-sr[1]/k),Image.BICUBIC).resize(wym,Image.BOX); al=np.array(o)[...,3]; print(n,'skala %.3f'%k,'ramka',Image.fromarray(al).getbbox(),'najszerzej',sr[1]-(d+1-w)*k); return o.convert('RGBA')
if __name__=='__main__':
    B0=cialo('sztormir'); T=(70,84,96); o=Image.new('RGB',(1840,1000),T); z=Image.open('mag4/mz_sztormir.webp').convert('RGBA')
    for i,n in enumerate((None,771,772,773)):
        f=upm(B0)
        if n: w=upm(warstwa(n)); w.save('mag4/mb_sztormir_%d.webp'%i,quality=88,alpha_quality=95,method=6); f.alpha_composite(w)
        f=f.crop((180,40,420,300)).resize((460,498),Image.LANCZOS); o.paste(f,(i*460,0),f)
    for i,(n,p) in enumerate(((756,'kudlacz'),(760,'kudlacz_a'))): k=figurka(n); k.save('mag4/%s.webp'%p,quality=88,alpha_quality=95,method=6); k=k.resize((400,480),Image.LANCZOS); o.paste(k,(i*420,510),k)
    d=Image.open(nowi.P+'g/duszek2.webp').convert('RGBA'); d=d.resize((d.width*2,d.height*2)); o.paste(d,(900,520),d); o.save('wl.png')
