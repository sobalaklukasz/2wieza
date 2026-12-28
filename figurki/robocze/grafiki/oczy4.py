# oczy Neonidasa z wersji 740 (szarozielone, węższe) wklejone w obecną twarz 746 -> k_747.png
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
R=lambda n:np.array(Image.open('k_%d.png'%n).convert('RGB').resize((1254,1254))).astype('float32')
def zrenica(a,x,y,r=11): # środek ciemnej tęczówki przy podanym miejscu
    yy,xx=np.mgrid[y-r:y+r+1,x-r:x+r+1]; w=np.clip(105-a[y-r:y+r+1,x-r:x+r+1].mean(2),0,None)*(np.hypot(xx-x,yy-y)<r); return (w*xx).sum()/w.sum(),(w*yy).sum()/w.sum()
def prob(a,X,Y):
    x0=np.floor(X).astype(int); y0=np.floor(Y).astype(int); fx=(X-x0)[...,None]; fy=(Y-y0)[...,None]; return (a[y0,x0]*(1-fx)+a[y0,x0+1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x0+1]*fx)*fy
def B(a,s=12): # rozmycie liczb z ułamkami, tylko w oknie z okiem
    k=np.exp(-np.arange(-36,37)**2/(2*s*s)); k/=k.sum(); o=np.zeros_like(a); w=a[300:540,400:840]; w=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),0,w); o[300:540,400:840]=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),1,w); return o
def przenies(cel,skala=.95,zr=740):
    z=R(zr); c=R(cel); o=c.copy(); yy,xx=np.mgrid[0:1254,0:1254].astype('float32')
    for s,(sx,sy),(dx,dy) in (('L',(551,414),(561,415)),('P',(677,414),(677,415))):
        for _ in range(3): sx,sy=zrenica(z,round(sx),round(sy)); dx,dy=zrenica(c,round(dx),round(dy))
        print(cel,s,'z %.1f %.1f do %.1f %.1f'%(sx,sy,dx,dy)); zew=-1 if s=='L' else 1; cx,cy=dx+zew*3,dy+3 # maska: oko, powieki i worek pod okiem, bez brwi
        q=prob(z,((xx-dx)/skala+sx).clip(0,1252),((yy-dy)/skala+sy).clip(0,1252)); e=np.sqrt(((xx-cx)/40)**2+((yy-cy)/np.where(yy<cy,15.5,19))**2); m=np.clip((1-e)/.28,0,1); m=m*m*(3-2*m)
        # różnica koloru skóry na brzegu maski rozchodzi się łagodnie do środka
        ring=((e>.80)&(e<1.02)).astype('float32'); d=(c-q)*ring[...,None]; wr=B(ring[...,None]); kor=B(d)/np.maximum(wr,1e-4)*np.clip(wr*30,0,1)
        o=o*(1-m[...,None])+(q+kor)*m[...,None]
    return Image.fromarray(o.clip(0,255).astype('uint8'))
if __name__=='__main__':
    przenies(746).save('k_747.png'); przenies(742).save('k_748.png')



