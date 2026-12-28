from PIL import Image, ImageFilter
import numpy as np
import nd
G='C:/Users/sobal/IdeaProjects/2wieza/figurki/g/'
def zielone(n):
    a=np.asarray(Image.open(f'raw/{n}.png').convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.maximum(r,b); al=np.clip(1-(g-m-18)/70,0,1); 
    lab,k=nd.label(al<.5); ok=np.zeros_like(al,bool)
    sz=nd.sizes(lab,k)
    for i,s in enumerate(sz):
        if s>120: ok|=lab==i+1
    ok=nd.binary_dilation(ok,iterations=3); al=np.where(ok,al,1); g2=np.where(ok,np.minimum(g,m),g)
    o=np.dstack([r,g2,b,al*255]).clip(0,255).astype('uint8'); im=Image.fromarray(o); bb=Image.fromarray((al*255).astype('uint8')).point(lambda v:255 if v>30 else 0).getbbox(); return im.crop(bb)
def biale(n,prog=26,mini=3000):
    im=Image.open(f'raw/{n}.png').convert('RGB'); a=np.asarray(im).astype(float); d=255-a.min(axis=2); lab,k=nd.label(d<prog); br=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}; tlo=np.isin(lab,list(br)); fg=~tlo; fg=nd.binary_opening(fg,iterations=2); l2,k2=nd.label(fg); obj=nd.find_objects(l2); out=[]
    for i,s in enumerate(obj):
        q=l2[s]==i+1
        if q.sum()<mini: continue
        q=nd.binary_fill_holes(q); q=nd.binary_erosion(q,iterations=2); al=nd.gaussian_filter(q.astype(float),1.0); out.append((s,Image.fromarray(np.dstack([a[s],al*255]).clip(0,255).astype('uint8'))))
    return out
def kolej(l): # rzędami, od lewej
    l=sorted(l,key=lambda q:q[0][0].start); rz=[]
    for q in l:
        if rz and q[0][0].start<rz[-1][0][0][0].stop-40: rz[-1].append(q)
        else: rz.append([q])
    return [q for r in rz for q in sorted(r,key=lambda z:z[0][1].start)]
def zap(im,n,q=88): im.save(G+n+'.webp',quality=q,method=6); print(n,im.size)
def rozm(im,w): return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
def pasek(l,n,b=150):
    a=Image.new('RGBA',(b*len(l),b))
    for i,(s,im) in enumerate(l):
        k=(b-4)/max(im.size); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); a.alpha_composite(im,(i*b+(b-im.width)//2,(b-im.height)//2))
    zap(a,n)
zap(rozm(zielone('komisja'),1180),'eg_komisja'); zap(rozm(zielone('swiadectwo'),900),'eg_swiadectwo',84); zap(rozm(zielone('reklama'),820),'eg_reklama',84)
r=kolej(biale('rodzaje')); k=kolej(biale('krainy')); p=kolej(biale('puste')); print(len(r),len(k),len(p)); pasek(r,'eg_rodzaje'); pasek(k,'eg_krainy'); pasek(p,'eg_puste')
ik=kolej(biale('ikony')); print('ikony',len(ik))
for (s,im),n in zip(ik,['eg_klaps','eg_przerzut','eg_klepsydra']): zap(im.resize((round(im.width*150/im.height),150),Image.LANCZOS) if im.height>=im.width else rozm(im,170),n)
# oceny: sam czerwony tusz, przezroczystość z jasności
a=np.asarray(Image.open('raw/oceny.png').convert('RGB')).astype(float); al=np.clip((255-a[...,1])/215,0,1); al[al<.08]=0; l,k_=nd.label(al>.2); ob=[(s,i) for i,s in enumerate(nd.find_objects(l)) if (l[s]==i+1).sum()>2500]; print('oceny',len(ob),[ (s[0].start,s[1].start,s[0].stop-s[0].start,s[1].stop-s[1].start) for s,_ in ob])
out=[]
for s,i in ob:
    q=nd.binary_dilation(l[s]==i+1,iterations=3); A=al[s]*q; c=np.zeros(A.shape+(4,)); c[...,0]=np.clip(a[s][...,0]-255*(1-A)*1,95,190); c[...,1]=8; c[...,2]=16; c[...,3]=A*255; out.append((s,Image.fromarray(c.clip(0,255).astype('uint8'))))
out=kolej(out); H=300; W=[]
A=Image.new('RGBA',(7*230,230)); hs=max(im.height for _,im in out[:3]); 
cy=[q for q in out if q[1].height>280]; pl=[q for q in out if q[1].height<=280]; print('cyfry',len(cy),'plus',len(pl))
for i,(s,im) in enumerate(cy+pl):
    f=(222/max(q.height for _,q in cy)); im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS); A.alpha_composite(im,(i*230+(230-im.width)//2,(230-im.height)//2))
zap(A,'eg_oceny',90)
