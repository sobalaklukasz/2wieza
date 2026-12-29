# figurki z gry (te same obrazki co na arenie) ustawione na kaflach w obrazie menu; szare = ten sam model bez farby
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
G='../../g/'; M='../menu/'
def model(k):
    p=Image.open(G+k+'.webp').convert('RGBA'); return p.crop(p.getbbox())
def zielone(f): # wycina zielone tło
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; z=g-np.maximum(r,b); al=1-np.clip((z-25)/70,0,1); g2=np.minimum(g,np.maximum(r,b)+4)
    p=Image.fromarray(np.dstack([r,g2,b,al*255]).clip(0,255).astype('uint8'),'RGBA'); al=p.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)); p.putalpha(al); return p.crop(p.getbbox())
def szara(p): # matowy podkład: zostaje sam kształt i drobne cienie, kolory farb znikają
    a=np.asarray(p).astype(float); al=a[...,3:]/255; L=(a[...,:3]@[.3,.55,.15])[...,None]; r=max(p.size)/14
    bl=lambda x,q:np.asarray(Image.fromarray(x[...,0].clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(q))).astype(float)[...,None]
    w=bl(al*255,r)/255+1e-3; sr=bl(L*al,r)/w; g=158+(L-sr)*.95+(sr-95)*.22; h=np.linspace(1.1,.84,a.shape[0])[:,None,None]; g=g*h
    return Image.fromarray(np.concatenate([(g*np.array([.98,.985,1.03])).clip(28,238),a[...,3:]],2).astype('uint8'),'RGBA')
def postaw(o,p,x,y,h,cieplo): # x: środek podstawki, y: jej dolny brzeg
    s=h/p.height; q=p.resize((round(p.width*s),h),Image.LANCZOS); al=np.asarray(q.split()[3])>100; d=al[-max(3,h//14):].any(0).nonzero()[0]; sx=(d[0]+d[-1])/2; bw=al[int(h*.8):].any(0).nonzero()[0]; bw=bw[-1]-bw[0]
    a=np.asarray(q).astype(float); t=np.linspace(0,1,q.width)[None,:,None]; m=(.84+.2*(t if cieplo>0 else 1-t))*np.array([1.05,.985,.9]); a[...,:3]=(a[...,:3]*m).clip(0,255); q=Image.fromarray(a.astype('uint8'),'RGBA')
    c=Image.new('L',o.size,0); ImageDraw.Draw(c).ellipse([x-bw*.6-(4*cieplo),y-bw*.3,x+bw*.56-(4*cieplo),y+bw*.12],fill=205); c=c.filter(ImageFilter.GaussianBlur(5)); o.paste((6,6,18),(0,0),c)
    pos=(round(x-sx),round(y-h)); e=Image.new('L',o.size,0); e.paste(q.split()[3],pos); e=e.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6)).point(lambda v:int(v*.75)); o.paste((14,10,22),(0,0),e); o.paste(q,pos,q)
def scena(we,wy,kolor=0):
    o=Image.open(we).convert('RGB'); f=(lambda p:p) if kolor else szara; em=zielone(M+'mag_komisji_figurka.webp')
    postaw(o,f(em),514,1106,104,-1)
    postaw(o,model('mag'),401,1158,114,1)
    postaw(o,f(model('krolzab')),276,1212,98,1)
    postaw(o,f(model('ps_lis')),522,1218,108,-1)
    o.save(wy); return o
if __name__=='__main__': scena(M+'menu4_pusty_stol.webp','menu.png',len(sys.argv)>1).resize((846,1832),Image.LANCZOS).save('menu4.webp',quality=86,method=6) # dowolny argument: kolorowe figurki
