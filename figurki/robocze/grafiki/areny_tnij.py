# areny: wycina wielkie rzeczy (0) i drobiazgi (1-6) z zielonego tla i robi z obrazow powtarzalne podlogi oraz nakladki; bez cv2
import sys,os
import numpy as np
from PIL import Image,ImageFilter
Z=sys.argv[1]; CEL=sys.argv[2]; TYLKO=sys.argv[3:]
JAS={'pien':(.74,.8),'cmentarz':(.86,.86),'smok':(.62,.68),'gwiazdy':(.78,.78),'bagno':(.86,.86),'przepasc':(.78,.8),'burza':(.8,.84),'stol':(.72,.74),'sala':(.98,.84),'oboz':(.8,.8)}
def klucz(p):
    s=np.array(Image.open(p).convert('RGB')).astype(float); r,g,b=s[...,0],s[...,1],s[...,2]; m=np.maximum(r,b); al=1-np.clip((g-m-34)/120,0,1); s[...,1]=np.minimum(g,m+np.where(al<.999,0,14)); s[al<.02]=0; return np.dstack([s.clip(0,255),al*255])
def ciemniej(a,j): # przyciemnia, ale male cieple swiatla (okna, ogien, latarnie) zostawia
    r,b=a[...,0],a[...,2]; l=np.clip((r-b-70)/60,0,1)*np.clip((r-170)/50,0,1); k=j+(1-j)*l; a[...,:3]*=k[...,None]; return a
def zapisz(a,w,n):
    i=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA'); i=i.crop(i.getchannel('A').point(lambda v:255*(v>30)).getbbox()); i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) if w<i.width else i; i.save(f'{CEL}/{n}.webp',quality=84,alpha_quality=88,method=6); return i
def czesci(a): # szesc rzeczy z arkusza 3 x 2: spojne kawalki przypisane do pola, w ktorym maja srodek
    q=4; m=a[::q,::q,3]>40; H,W=m.shape; nr=np.zeros((H,W),int); n=0; out=[None]*6
    for y0,x0 in zip(*np.where(m)):
        if nr[y0,x0]: continue
        n+=1; st=[(y0,x0)]; nr[y0,x0]=n; l=[]
        while st:
            y,x=st.pop(); l.append((y,x))
            for d,e in ((1,0),(-1,0),(0,1),(0,-1)):
                u,v=y+d,x+e
                if 0<=u<H and 0<=v<W and m[u,v] and not nr[u,v]: nr[u,v]=n; st.append((u,v))
        if len(l)<25: continue
        ys=[p[0] for p in l]; xs=[p[1] for p in l]; k=min(2,int((min(xs)+max(xs))/2/W*3))+3*min(1,int((min(ys)+max(ys))/2/H*2)); o=out[k]; b=[min(ys),min(xs),max(ys),max(xs)]; out[k]=(b if o is None else [min(o[0],b[0]),min(o[1],b[1]),max(o[2],b[2]),max(o[3],b[3])])
    return [a[max(0,b[0]*q-6):b[2]*q+10,max(0,b[1]*q-6):b[3]*q+10].copy() if b else None for b in out]
def okres(p,W,H,kol=None,jas=1,kon=1): # bezszwowo: brzeg przechodzi w poczatek, a wielkie plamy jasnosci sa wyrownane
    M=W//5; a=np.array(Image.open(p).convert('RGB').resize((W+M,H+M),Image.LANCZOS)).astype(float); sr=np.array(Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(W//5))).astype(float); a=a-sr*.85+a.mean((0,1))*.85
    t=np.linspace(0,1,M)[None,:,None]; a[:,:M]=a[:,:M]*t+a[:,W:W+M]*(1-t); t=np.linspace(0,1,M)[:,None,None]; a[:M]=a[:M]*t+a[H:H+M]*(1-t); a=a[:H,:W]; m=a.mean((0,1)); return ((a-m)*kon+(np.array(kol,float) if kol else m*jas)).clip(0,255).astype('uint8')
def nakladka(p,w,kol,moc): # jasnosc obrazu na czarnym tle staje sie kryciem
    i=Image.open(p).convert('RGB'); i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS); a=np.array(i).astype(float); l=a.max(2); l=np.clip((l-22)/200,0,1)*moc; c=a*(255/np.maximum(a.max(2,keepdims=True),40)); c=c*.5+np.array(kol,float)*.5; return np.dstack([c,l*255]).clip(0,255).astype('uint8')
os.makedirs(CEL,exist_ok=True); suma=0
for n,(j0,j1) in JAS.items():
    if TYLKO and n not in TYLKO: continue
    if os.path.exists(f'{Z}/{n}_g.png'): i=zapisz(ciemniej(klucz(f'{Z}/{n}_g.png'),j0),900,f'ar_{n}_0'); print(n,0,i.size)
    if os.path.exists(f'{Z}/{n}_m.png'):
        for k,c in enumerate(czesci(klucz(f'{Z}/{n}_m.png'))):
            if c is None: print('BRAK',n,k+1); continue
            h,w=c.shape[:2]; print(n,k+1,zapisz(ciemniej(c,j1),round(min(300,300*w/h)),f'ar_{n}_{k+1}').size,end=' ')
        print()
P={'woda':(512,512,(20,50,54),1,1.0),'niebo':(640,640,(15,17,42),1,.9),'blat':(640,640,(48,33,28),1,.8),'deska':(512,512,(150,150,150),1,.9),'parkiet':(512,512,(62,48,41),1,1.05),'bloto':(640,640,(37,37,46),1,.62)}
for n,(w,h,kol,j,kon) in P.items():
    if TYLKO and n not in TYLKO or not os.path.exists(f'{Z}/{n}_t.png'): continue
    Image.fromarray(okres(f'{Z}/{n}_t.png',w,h,kol,j,kon)).save(f'{CEL}/ar_{n}.webp',quality=78,method=6); print(n)
for n,w,kol,moc in (('szkielet',900,(120,190,225),1),('mapa',900,(200,150,80),1)):
    if TYLKO and n not in TYLKO or not os.path.exists(f'{Z}/{n}_t.png'): continue
    Image.fromarray(nakladka(f'{Z}/{n}_t.png',w,kol,moc),'RGBA').save(f'{CEL}/ar_{n}.webp',quality=78,alpha_quality=80,method=6); print(n)
if os.path.exists(f'{Z}/klif_t.png') and (not TYLKO or 'klif' in TYLKO): print('klif',zapisz(ciemniej(klucz(f'{Z}/klif_t.png'),.72),900,'ar_klif').size)
print(sum(os.path.getsize(f'{CEL}/{f}') for f in os.listdir(CEL) if f.startswith('ar_'))//1024,'KB')
