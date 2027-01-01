# Obrazki delikatnego Oka cyklonu, zrobione z malowanych obrazków gry (bez niczego nowego): python oko_obrazy.py <figurki/g>
import sys, math
from PIL import Image, ImageFilter, ImageEnhance
G=sys.argv[1]; L=lambda n: Image.open(f'{G}/{n}.webp').convert('RGBA')
def pre(im): # alfa wymnożona, żeby skalowanie nie brudziło brzegów
    return im
def probka(px,w,h,x,y):
    if x<0 or y<0 or x>=w-1 or y>=h-1: return (0,0,0,0)
    x0,y0=int(x),int(y); fx,fy=x-x0,y-y0; r=[0,0,0,0]
    for dx,dy,k in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
        p=px[x0+dx,y0+dy]; a=p[3]*k; r[3]+=a
        for i in range(3): r[i]+=p[i]*a
    a=r[3]; return (r[0]/a,r[1]/a,r[2]/a,a) if a>.5 else (0,0,0,0)
gl=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def kawalki(im): # osobne wstęgi
    w,h=im.size; px=im.load(); id_=[[0]*w for _ in range(h)]; out=[]
    for y in range(h):
        for x in range(w):
            if px[x,y][3]>40 and not id_[y][x]:
                n=len(out)+1; st=[(x,y)]; id_[y][x]=n; c=[]
                while st:
                    a,b=st.pop(); c.append((a,b))
                    for dx in(-1,0,1):
                        for dy in(-1,0,1):
                            u,v=a+dx,b+dy
                            if 0<=u<w and 0<=v<h and not id_[v][u] and px[u,v][3]>40: id_[v][u]=n; st.append((u,v))
                out.append(c)
    return [c for c in out if len(c)>300]
# 1. cienkie wstęgi wiatru: każda wstęga z wir2 i wir1 osobno, trzy razy węższa i dłuższa niż w wirze
S=256; pas=[]
for n in('wir2','wir1'):
    im=L(n); w,h=im.size; px=im.load()
    for c in kawalki(im):
        M=Image.new('RGBA',(w,h),(0,0,0,0)); mp=M.load()
        for x,y in c:
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    u,v=x+dx,y+dy
                    if 0<=u<w and 0<=v<h: mp[u,v]=px[u,v]
        sx=sum(math.cos(math.atan2(y-h/2,x-w/2)) for x,y in c); sy=sum(math.sin(math.atan2(y-h/2,x-w/2)) for x,y in c); k0=math.atan2(sy,sx)
        rr=[math.hypot(x-w/2,y-h/2) for x,y in c]; rm=sorted(rr)[len(rr)//2]
        da=[math.atan2(math.sin(math.atan2(y-h/2,x-w/2)-k0),math.cos(math.atan2(y-h/2,x-w/2)-k0)) for x,y in c]; lo,hi=min(da),max(da)
        dl=1.55 if n=='wir2' else 1.3; sc=.34 if n=='wir2' else .24; R=108; O=Image.new('RGBA',(S,S),(0,0,0,0)); op=O.load()
        for y in range(S):
            for x in range(S):
                X,Y=x-S/2+.5,y-S/2+.5; r=math.hypot(X,Y)
                if abs(r-R)>18: continue
                a=math.atan2(Y,X)/dl
                if not lo-.02<=a<=hi+.02: continue
                rs=rm+(r-R)/sc*(w/2/128)*.8; p=probka(mp,w,h,w/2+math.cos(k0+a)*rs,h/2+math.sin(k0+a)*rs)
                if p[3]<=0: continue
                u=(a-lo)/(hi-lo); t=gl(0,.3,u)*gl(0,.3,1-u); op[x,y]=(int(p[0]),int(p[1]),int(p[2]),int(p[3]*t))
        print(n,round(hi-lo,2)); hi-lo<2.1 and pas.append(O) # dwie zlepione wstęgi odpadają
A=Image.new('RGBA',(S*len(pas),S),(0,0,0,0))
for i,o in enumerate(pas): A.paste(o,(i*S,0))
A.save(f'{G}/ok_wstegi.webp',quality=86,method=6); print('wstegi',len(pas),A.size)
# 2. kłąb mgły: miękki, jaśniejszy, bez fioletowego brzegu
d=L('e_dym'); w,h=d.size; px=d.load(); m=Image.new('RGBA',(w+40,h+40),(0,0,0,0)); mp=m.load()
for y in range(h):
    for x in range(w):
        r,g_,b,a=px[x,y]
        if not a: continue
        l=.3*r+.59*g_+.11*b; f=.62; r2,g2,b2=[int(min(255,(l*(1-.0)+(c-l)*.35)*1.15+38)) for c in(r,g_,b)]; e=math.hypot((x-w/2)/(w/2),(y-h*.55)/(h*.62)); mp[x+20,y+20]=(min(255,int(r2*.94)),g2,min(255,int(b2*1.03)),int(a*gl(0,.62,1-e)))
m=m.filter(ImageFilter.GaussianBlur(1.6)).resize((220,int(220*m.height/m.width)),Image.LANCZOS); m.save(f'{G}/ok_mgla.webp',quality=84,method=6); print('mgla',m.size)
# 3. krople deszczu z obrazka Burzy
b=L('re_piorun_woda_woda'); px=b.load(); w,h=b.size; T=Image.new('RGBA',(w,h),(0,0,0,0)); tp=T.load()
for y in range(int(h*.55),h):
    for x in range(w):
        r,g_,bb,a=px[x,y]
        if a>30 and bb>=r-6 and bb>90 and y>h*.66: tp[x,y]=(r,g_,bb,a)
import itertools
def skladowe(im,mn):
    w,h=im.size; px=im.load(); byl=set(); out=[]
    for y in range(h):
        for x in range(w):
            if px[x,y][3]>30 and (x,y) not in byl:
                st=[(x,y)]; byl.add((x,y)); c=[]
                while st:
                    a,b_=st.pop(); c.append((a,b_))
                    for dx,dy in itertools.product((-1,0,1),(-1,0,1)):
                        u,v=a+dx,b_+dy
                        if 0<=u<w and 0<=v<h and (u,v) not in byl and px[u,v][3]>30: byl.add((u,v)); st.append((u,v))
                if len(c)>mn: out.append(c)
    return out
sk=sorted(skladowe(T,45),key=len,reverse=True); print('kropli',len(sk),[len(c) for c in sk][:12]); K=Image.new('RGBA',(4*32,48),(0,0,0,0)); n=0
for c in sk:
    x0,x1=min(x for x,_ in c),max(x for x,_ in c); y0,y1=min(y for _,y in c),max(y for _,y in c)
    if x1-x0>30 or y1-y0>46 or n>3: continue
    q=Image.new('RGBA',(x1-x0+1,y1-y0+1),(0,0,0,0)); qp=q.load()
    for x,y in c: qp[x-x0,y-y0]=tp[x,y]
    K.paste(q,(n*32+(32-q.width)//2,(48-q.height)//2)); n+=1
K.save(f'{G}/ok_krople.webp',quality=90,method=6); print('krople',n)
# 4. strzępki chmury wycięte miękko z samego Oka cyklonu, bez żółtych błyskawic
o=L('re_wiatr_piorun_woda'); w,h=o.size; px=o.load(); cz=[]
Z=Image.new('RGBA',(w,h)); zp=Z.load(); zolte=set()
for y in range(h):
    for x in range(w):
        r,g_,b_,a=px[x,y]; zp[x,y]=(r,g_,b_,a)
        if a and r>b_+8: zolte.add((x,y))
for _ in range(2): zolte|={(x+dx,y+dy) for x,y in zolte for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) if 0<=x+dx<w and 0<=y+dy<h}
for x,y in zolte: # w miejscu błyskawicy chmura skopiowana z boku, po tym samym okręgu
    X,Y=(x-w/2)/(w/2),(y-h*.495)/(h/2); r=math.hypot(X,Y); k=math.atan2(Y,X)
    for d in (.12,-.12,.2,-.2,.3,-.3,.42,-.42,.55,-.55,.7,-.7):
        u,v=int(w/2+math.cos(k+d)*r*w/2),int(h*.495+math.sin(k+d)*r*h/2)
        if 0<=u<w and 0<=v<h and (u,v) not in zolte and px[u,v][3]>200: zp[x,y]=(*px[u,v][:3],px[x,y][3]); break
Zs=Z.copy(); zp=Zs.load()
for k0,(ra,rb),sz in((-.4,(.60,.99),1.0),(.95,(.52,.97),1.15),(2.3,(.62,.99),.95),(3.6,(.5,.95),1.1),(4.9,(.6,.98),1.0),(1.9,(.34,.66),1.2)):
    O=Image.new('RGBA',(S,S),(0,0,0,0)); op=O.load()
    for y in range(S):
        for x in range(S):
            X,Y=(x-S/2+.5)/(S/2),(y-S/2+.5)/(S/2); r=math.hypot(X,Y)
            a=math.atan2(math.sin(math.atan2(Y,X)-k0),math.cos(math.atan2(Y,X)-k0))
            if abs(a)>sz*.62 or not ra-.06<r<rb+.03: continue
            p=probka(zp,w,h,w/2+X*w/2,h*.495+Y*h/2)
            if p[3]<=0: continue
            u=a/(sz*.62); rc=ra+(rb-ra)*(.5+.22*u); gr=(rb-ra)*.5*(1-.35*u); v=abs(r-rc)/gr # jedna strona cieńsza, jak smuga
            t=gl(0,.55,1-abs(u))*gl(0,.6,1-v); l=.3*p[0]+.59*p[1]+.11*p[2]; c=[min(255,int((l+(q-l)*.8)*1.12+22)) for q in p[:3]]
            op[x,y]=(*c,int(p[3]*t))
    cz.append(O.filter(ImageFilter.GaussianBlur(.5)))
A=Image.new('RGBA',(S*len(cz),S),(0,0,0,0))
for i,q in enumerate(cz): A.paste(q,(i*S,0))
A.save(f'{G}/ok_strzepy.webp',quality=84,method=6); print('strzepy',A.size)
import os
for n in('ok_wstegi','ok_mgla','ok_krople','ok_strzepy'): print(n,os.path.getsize(f'{G}/{n}.webp'))
