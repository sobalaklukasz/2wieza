# plastikowe figurki (te same modele co w grze, prosto z pudełka, bez farby) ustawione na kaflach w obrazie menu
# uruchamiać w robocze/grafiki: python ustaw_menu.py -> menu5.webp
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
M='../menu/'
KTO=['mag','krolzab','grzyb','komisja','lis'] # kolejność na arkuszu figurki_plastik.webp, od lewej
GDZIE=[('grzyb',262,1111,82,1),('komisja',514,1106,104,-1),('mag',401,1158,112,1),('krolzab',276,1212,88,1),('lis',522,1218,108,-1)] # od najdalszej: kto, środek podstawki, jej dolny brzeg, wysokość, z której strony świeci świeca
def arkusz(f): # wycina zielone tło i dzieli arkusz na figurki
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; z=g-np.maximum(r,b); al=1-np.clip((z-25)/70,0,1); L=(r+b)/2
    p=Image.fromarray(np.dstack([L*.985,L*.99,L*1.02,al*255]).clip(0,255).astype('uint8'),'RGBA'); al=p.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)); p.putalpha(al)
    k=(np.asarray(al)>120).any(0); br=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0])); ks=[(x,y) for x,y in zip(br[::2],br[1::2]) if y-x>60]; assert len(ks)==len(KTO),ks
    return {n:(lambda q:q.crop(q.getbbox()))(p.crop((x-3,0,y+3,p.height))) for n,(x,y) in zip(KTO,ks)}
def plastik(p): # mocniejszy połysk i głębszy cień w załamaniach, żeby plastik było widać także w małym rozmiarze
    a=np.asarray(p).astype(float); L=a[...,:3]/255; ro=np.asarray(Image.fromarray((L[...,0]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(max(p.size)/22))).astype(float)[...,None]/255; bl=(L-np.maximum(ro,.68)-.03).clip(0,1); L=.52+(L-.66)*1.12+bl*3.4; a[...,:3]=(L*255).clip(26,255); return Image.fromarray(a.astype('uint8'),'RGBA')
def postaw(o,p,x,y,h,cieplo): # x: środek podstawki, y: jej dolny brzeg
    s=h/p.height; q=p.resize((round(p.width*s),h),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,2)); al=np.asarray(q.split()[3])>100; bw=al[int(h*.86):].any(0).nonzero()[0]; sx=(bw[0]+bw[-1])/2; bw=bw[-1]-bw[0]
    a=np.asarray(q).astype(float); t=np.linspace(0,1,q.width)[None,:,None]; m=(.84+.18*(t if cieplo>0 else 1-t))*np.array([1.03,.99,.95]); a[...,:3]=(a[...,:3]*m).clip(0,255); q=Image.fromarray(a.astype('uint8'),'RGBA')
    c=Image.new('L',o.size,0); ImageDraw.Draw(c).ellipse([x-bw*.6-(4*cieplo),y-bw*.3,x+bw*.56-(4*cieplo),y+bw*.12],fill=205); c=c.filter(ImageFilter.GaussianBlur(5)); o.paste((6,6,18),(0,0),c)
    pos=(round(x-sx),round(y-h)); e=Image.new('L',o.size,0); e.paste(q.split()[3],pos); e=e.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6)).point(lambda v:int(v*.75)); o.paste((14,10,22),(0,0),e); o.paste(q,pos,q)
def scena(we):
    o=Image.open(we).convert('RGB'); f=arkusz(M+'figurki_plastik.webp')
    for n,x,y,h,c in GDZIE: postaw(o,plastik(f[n]),x,y,h,c)
    return o
if __name__=='__main__': scena(M+'menu5_pusty_stol.webp').resize((846,1832),Image.LANCZOS).save('menu5.webp',quality=86,method=6)
