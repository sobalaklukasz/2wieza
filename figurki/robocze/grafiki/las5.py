exec(open('mA.py',encoding='utf-8').read().split("cialo=")[0]) if 0 else None
import cv2,numpy as np,glob,os
from PIL import Image
G='../../g/'
def klucz3(p):
    a=np.array(Image.open(p).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; al=1-np.clip((g-np.maximum(r,b)-40)/150,0,1); g2=np.minimum(g,np.maximum(r,b)+np.where(al<.999,0,12)); f=np.dstack([r,g2,b,al*255]); f[al<.02]=0; return f.clip(0,255).astype('uint8')
def okresowa(n,W,H,M,jas,nas,kol):
    s=max((W+M)/1254,(H+M)/1254); a=cv2.resize(np.array(Image.open(f'k_{n}.png').convert('RGB')),None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC).astype('float32'); a=a[:H+M,:W+M]
    # wyrownanie duzych plam jasnosci, zeby powtorka nie rzucala sie w oczy
    sr=cv2.GaussianBlur(a,(0,0),170); a=a-sr*.8+a.mean((0,1))*.8
    t=np.linspace(0,1,M)[None,:,None]; a[:,:M]=a[:,:M]*t+a[:,W:W+M]*(1-t); t=np.linspace(0,1,M)[:,None,None]; a[:M]=a[:M]*t+a[H:H+M]*(1-t); a=a[:H,:W]
    l=a.mean(2,keepdims=True); a=l+(a-l)*nas; m=a.mean((0,1)); return (a-m)*jas[1]+np.array(kol,'float32')
KW,KH=127.5,116; SX,SY=442/172.4,302/118; W,H=round(4*KW*SX),round(3*KH*SY)
maska=np.array(Image.open(G+'h0_0.webp').convert('RGBA'))[...,3]
v=np.array(Image.open('k_624.png').convert('RGB')).astype(float); print('v5 srodek',v[640:760,400:540].mean((0,1)),'bok',v[330:420,90:200].mean((0,1)))
A=okresowa(631,W,H,140,(1,1.0),.92,(58,72,80)); B=okresowa(630,W,H,140,(1,1.0),.85,(38,56,64)); B2=okresowa(632,W,H,140,(1,1.0),.85,(38,56,64))
rng=np.random.default_rng(5); sz=cv2.resize(rng.random((3,4)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC); sz=np.clip((sz-.35)*3,0,1)[...,None]; B=B*(1-sz)+B2*sz
def wytnij(T,a,b):
    cx,cy=a*KW*SX,((a&1)+2*b)*KH/2*SY; X=(np.arange(442)-221+round(cx))%W; Y=(np.arange(302)-151+round(cy))%H; return T[np.ix_(Y,X)]
for i in range(24):
    T=A if i<12 else B; q=wytnij(T,i%12//3,i%12%3); Image.fromarray(np.dstack([q.clip(0,255),maska]).astype('uint8'),'RGBA').save(G+f'la_{i}.webp',quality=76,alpha_quality=60,method=6)
# lisc: niebieski -> morska zielen; rama ekranu -> fiolet
def przemaluj(n,cel,cel_h,nas,jas):
    a=np.array(Image.open(G+n+'.webp').convert('RGBA')); h=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV_FULL).astype('float32'); H_,S_,V_=h[...,0]*360/255,h[...,1],h[...,2]
    m=np.clip((236-H_)/10,0,1)*np.clip((H_-175)/10,0,1)*np.clip((S_-50)/30,0,1); m=cv2.GaussianBlur(m,(0,0),.8)
    f=np.dstack([np.full_like(H_,cel_h*255/360)+(H_-215)*.15,np.clip(S_*nas,0,255),np.clip(V_*jas+4,0,255)]).clip(0,255).astype('uint8'); r=cv2.cvtColor(f,cv2.COLOR_HSV2RGB_FULL).astype('float32'); o=a.astype('float32'); o[...,:3]=o[...,:3]*(1-m[...,None])+r*m[...,None]; Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA').save(G+cel+'.webp',quality=86,method=6)
if __name__=='__main__':
    for f in glob.glob(G+'l_[dsb][0-9]*.webp')+glob.glob(G+'l_k[0-9].webp')+glob.glob(G+'l_g[0-9l].webp'):
        n=os.path.basename(f)[:-5]; przemaluj(n,'m'+n[1:],170,.78,.98)
    for n in ('r_ld','r_pd','r_lg','r_pg'): przemaluj(n,'v'+n[1:],258,.55,.72)
    for n,(k,w) in {'x1':(635,440),'x2':(636,440),'x3':(637,440),'x4':(638,440),'x5':(639,460),'x6':(640,420),'gr':(633,190),'la':(634,230)}.items():
        i=Image.fromarray(klucz3(f'k_{k}.png'),'RGBA'); i=i.crop(i.getchannel('A').point(lambda v:255*(v>30)).getbbox()); i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS); i.save(G+f'm_{n}.webp',quality=86,method=6); print(n,i.size)
    print(sum(os.path.getsize(f) for p in ('la_','m_','v_') for f in glob.glob(G+p+'*'))//1024,'KB')
    o=Image.new('RGB',(1600,1100),(20,16,40)); SK=.5
    for i in range(24):
        pass
    for c in range(-1,7):
        for r in range(-1,8):
            a=c%4; b=r%3; i=a*3+b+(0 if 1<=c<=3 else 12); t=Image.open(G+f'la_{i}.webp'); o.paste(t,(round(c*KW*SX),round(((c%2)+2*r)*KH/2*SY)),t)
    x=20
    for n in ('m_d1','m_d3','m_s1','m_s6','m_k1','m_x1','m_gr','m_la'): t=Image.open(G+n+'.webp').convert('RGBA'); o.paste(t,(x,640),t); x+=195
    o.save('las3.png')
