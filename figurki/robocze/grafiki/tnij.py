import numpy as np, cv2
from PIL import Image
J3=np.ones((3,3),'uint8')
G='../../g/'
def klucz(p):
    s=np.array(Image.open(p).convert('RGB')).astype(float); b=np.median(s[:8].reshape(-1,3),0); d=np.sqrt(((s-b)**2).sum(2)); mg=b[0]>128
    spill=(12+(150-d)*2.6) if mg else (0) # magenta: po samej odleglosci, bo fiolet kamienia jest do niej podobny
    if not mg: spill=(np.minimum(s[...,0],s[...,2])-s[...,1]) if mg else (s[...,1]-np.maximum(s[...,0],s[...,2])) # ile koloru tla
    al=np.clip(1-(spill-12)/170,0,1); al[d<70]=0
    pew=cv2.erode((al>.97).astype('uint8'),J3)>0; _,lb=cv2.distanceTransformWithLabels((~pew).astype('uint8'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); tab=np.zeros((lb.max()+1,3)); tab[lb[pew]]=s[pew]; f=s.copy(); m=~pew; f[m]=tab[lb[m]]
    return np.dstack([f,al*255]).clip(0,255).astype('uint8')
def czesci(a,ile):
    n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>40).astype('uint8'),connectivity=8); sz=st[1:,4]; k=np.argsort(-sz)[:ile]+1; r=[]
    for q in k: m=cv2.dilate((l==q).astype('uint8'),J3,iterations=2)>0; b=a.copy(); b[~m]=0; ys,xs=np.where(l==q); r.append((b,xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    return r
if __name__=='__main__':
    # kosci
    KOM=150; ark=[]
    puste=sorted(czesci(klucz('k_663.png'),4),key=lambda q:(q[2]>500,q[1])); print([q[1:] for q in puste])
    for (k,p,kol,ile),pu in zip([('12','659',4,12),('8','660',4,8),('6','661',3,6),('4','662',2,4)],puste):
        c=czesci(klucz(f'k_{p}.png'),ile); W=max(q[3]-q[1] for q in c); H=max(q[4]-q[2] for q in c); S=max(W,H)+6; wh=np.median([q[4]-q[2] for q in c]); c.sort(key=lambda q:(round((q[2]+q[4])/2/wh/1.05),q[1])); print(k,len(c),W,H,[(q[1],q[2]) for q in c])
        o=Image.new('RGBA',(KOM*ile,KOM))
        def kom(q,S):
            b,x0,y0,x1,y1=q; cx,cy=(x0+x1)/2,(y0+y1)/2; i=Image.fromarray(b,'RGBA').crop((round(cx-S/2),round(cy-S/2),round(cx+S/2),round(cy+S/2))); return i.convert('RGBa').resize((KOM,KOM),Image.LANCZOS).convert('RGBA')
        for e,q in enumerate(c): o.paste(kom(q,S),(e*KOM,0))
        o.save(G+f'ek_k{k}.webp',quality=86,method=6); pS=max(pu[3]-pu[1],pu[4]-pu[2])+6; b_=kom(pu,pS); b_.save(G+f'ek_{k}.webp',quality=88,method=6); ark.append((o,b_))
    A=Image.new('RGBA',(150*13,600),(24,21,60,255))
    for r,(o,b_) in enumerate(ark): A.alpha_composite(b_,(0,r*150)); A.alpha_composite(o,(150,r*150))
    A.convert('RGB').save('por.png')
    # szop
    a=klucz('k_658.png'); c=sorted(czesci(a,3),key=lambda q:q[3]); print([q[1:] for q in c]); K=[]
    for b,x0,y0,x1,y1 in c:
        m=b[...,3]>128; w=[(np.where(m[y])[0].min(),np.where(m[y])[0].max()) for y in range(y1-45,y1-25)]; r=[np.where(m[y1-14])[0]]; xs=r[0]; g=np.split(xs,np.where(np.diff(xs)>8)[0]+1); g=max(g,key=len); cx=(g[0]+g[-1])/2; K.append((b,cx,y1,x0,y0,x1)); print(cx,y1,len(g))
    L=max(cx-x0 for b,cx,yb,x0,y0,x1 in K)+4; R=max(x1-cx for b,cx,yb,x0,y0,x1 in K)+4; T=max(yb-y0 for b,cx,yb,x0,y0,x1 in K)+4; print('L,R,T',L,R,T); sk=.62
    cel=[]; 
    for b,cx,yb,*_ in K: i=Image.fromarray(b,'RGBA').crop((round(cx-L),round(yb-T),round(cx+R),round(yb+4))); cel.append(i.convert('RGBa').resize((round(i.width*sk),round(i.height*sk)),Image.LANCZOS).convert('RGBA'))
    w,h=cel[0].size; o=Image.new('RGBA',(w*3,h)); [o.paste(q,(e*w,0)) for e,q in enumerate(cel)]; o.save(G+'szop_mlot.webp',quality=88,method=6); print('komorka',w,h,'kotwica',L*sk,T*sk); B=Image.new('RGBA',o.size,(20,70,70,255)); B.alpha_composite(o); B.convert('RGB').save('por2.png')
