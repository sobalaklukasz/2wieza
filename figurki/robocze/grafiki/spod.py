# Gdzie kończy się podstawka każdej figurki z FIG (gra.js): wypisuje wpisy do tabeli SPOD i rysuje spod.png do sprawdzenia okiem.
# Hrabia (wampir) ma wpis zmierzony ręcznie: [207, 436, 133], bo peleryna jest szersza niż podstawka.
import re,os,sys
from PIL import Image, ImageDraw
import numpy as np
S=os.path.dirname(os.path.abspath(__file__)); G=S+'/../../'
s=open(G+'gra.js',encoding='utf8').read(); t=s[s.index('const FIG = {'):]; t=t[:t.index('};')]
F={m[0]:[float(q) for q in m[1].split(',')] for m in re.findall(r"(\w+): \[([^\]]+)\]",t)}
def spod(p,br):
    a=np.array(Image.open(p).convert('RGBA'))[...,3]>140; H,W=a.shape
    bot=max(y for y in range(H) if a[y].sum()>br*.25)
    L=[];
    for y in range(bot,max(0,bot-int(br*.9)),-1):
        xs=np.where(a[y])[0]; L.append((y,xs.min(),xs.max()+1))
    best=None
    for b in np.arange(br*.22,br*.62,br*.01):
        cy=bot+1-b
        for A in np.arange(br*.92,br*1.12,br*.02):
            e=[];c=[]
            for y,x0,x1 in L:
                q=(y+.5-cy)/b
                if q<.25 or q>.97: continue
                w=A*np.sqrt(1-q*q); e.append(abs((x1-x0)/2-w)); c.append((x0+x1)/2)
            if len(e)<4: continue
            m=np.mean(e)
            if best is None or m<best[0]: best=(m,b,A,cy,np.median(c))
    return best,(W,H,bot)
out={}; ims=[]
for k,(bx,by,br,sk) in F.items():
    p=G+'g/%s.webp'%('ma_cialo' if k=='mag' else k)
    if not os.path.exists(p) or k in('wieza','ognisko','kowadlo'): continue
    (m,b,A,cy,cx),(W,H,bot)=spod(p,br); out[k]=[round(cx),bot+1]
    print('%-11s blad %.1f  b/a %.2f a/br %.2f | cx %.0f (bx %.0f) cy %.0f (by %.0f) | w grze dx %+.1f dy %+.1f'%(k,m,b/A,A/br,cx,bx,cy,by,(cx-bx)*sk,(cy-by)*sk))
    im=Image.new('RGB',(W,H),(110,130,140)); f=Image.open(p).convert('RGBA'); im.paste(f,(0,0),f); d=ImageDraw.Draw(im); d.ellipse((cx-A,cy-b,cx+A,cy+b),outline=(255,40,40),width=3); d.line((bx-8,by,bx+8,by),fill=(0,255,255),width=3); d.line((bx,by-8,bx,by+8),fill=(0,255,255),width=3)
    q=170/max(W,H); im=im.resize((int(W*q),int(H*q)),Image.LANCZOS); ims.append((k,im))
o=Image.new('RGB',(9*180,((len(ims)+8)//9)*195),(30,30,40)); d=ImageDraw.Draw(o)
for i,(k,im) in enumerate(ims): x,y=i%9*180,i//9*195; o.paste(im,(x+(180-im.width)//2,y+18)); d.text((x+6,y+3),k,fill='white')
o.save(S+'/spod.png'); print('const SPOD = { '+', '.join('%s: %s'%q for q in out.items())+' };')
