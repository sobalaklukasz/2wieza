"""Wycina klatki z arkusza Codexa (tło magenta), zmienia kolory i składa animację na pustej mapie."""
import numpy as np, math, os, subprocess, shutil, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
R='/home/user/2wieza/probki/'
def key(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); m=np.minimum(a[...,0],a[...,2])-a[...,1]
    al=1-np.clip((m-80)/140,0,1); K=np.array([255,0,255.]); s=np.maximum(al,.02)[...,None]
    c=np.clip((a-(1-al[...,None])*K)/s,0,255); return np.dstack([c,al*255])
def runs(v,gap):
    i=np.flatnonzero(v); o=[]
    if len(i)==0: return o
    s=p=i[0]
    for x in i[1:]:
        if x-p>gap: o.append((s,p+1)); s=x
        p=x
    o.append((s,p+1)); return [r for r in o if r[1]-r[0]>40]
def cells(a):
    al=a[...,3]>90; out=[]
    for y0,y1 in runs(al.sum(1)>2,12):
        out.append([a[y0:y1,x0:x1] for x0,x1 in runs(al[y0:y1].sum(0)>1,10)])
    return out
def hsv(c):
    r,g,b=c[...,0]/255,c[...,1]/255,c[...,2]/255; mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); d=mx-mn+1e-9
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60; return h,np.where(mx>0,(mx-mn)/(mx+1e-9),0),mx
def rgb(h,s,v):
    h=(h%360)/60; i=np.floor(h).astype(int)%6; f=h-np.floor(h); p=v*(1-s); q=v*(1-s*f); t=v*(1-s*(1-f))
    return np.stack([np.choose(i,[v,q,p,p,t,v]),np.choose(i,[t,v,v,q,p,p]),np.choose(i,[p,p,t,v,v,q])],-1)*255
# which colours of a figure may change: hue from, to, lowest saturation
PART={'mag':(235,330,.16),'slime':(62,150,.28),'grzyb':(22,50,.52),'duch':(50,190,.05)}
def paint(a,who,hue,sat=1,val=1):
    if hue is None: return a
    lo,hi,smin=PART[who]; h,s,v=hsv(a[...,:3]); w=np.clip((h-lo)/6,0,1)*np.clip((hi-h)/6,0,1)*np.clip((s-smin)/.08,0,1)
    n=rgb(hue+(h-(lo+hi)/2)*.25,np.clip(s*sat+(.28 if who=='duch' else 0),0,1),np.clip(v*val,0,1)); o=a.copy(); w=w[...,None]; o[...,:3]=a[...,:3]*(1-w)+n*w; return o
def tint(a,c,k): o=a.copy(); L=(a[...,:3]*[.3,.59,.11]).sum(-1,keepdims=True)/255; o[...,:3]=a[...,:3]*(1-k)+np.array(c,float)*(.25+.95*L)*k; return np.clip(o,0,255)
im=lambda a:Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGBA')
COL={'mag':[(None,),(28,1.15,1.45),(200,1.05,1.5),(140,.9,1.25),(48,1.1,1.7),(320,.8,1.35)],
 'slime':[(None,),(196,.95,1.15),(276,.85,1.2),(46,1.15,1.35),(165,.9,1.15),(215,.2,1.35)],
 'grzyb':[(None,),(172,.75,.85),(268,.7,.95),(205,.75,.95),(95,.75,.85),(320,.6,1.0)],
 'duch':[(None,),(205,1,1),(268,1,1.02),(46,1,1.05),(100,1,1),(320,.8,1.02)]}
WHO=('mag','slime','grzyb','duch')
def trim(a): i=np.flatnonzero((a[...,3]>90).sum(1)>1); return a[i[0]:i[-1]+1]
def load(st):
    PART['slime']=(55,150,.5) if st[:2]=='10' else (62,150,.28); PART['grzyb']=(8,50,.55) if st[:2]=='10' else (22,50,.52)
    c=cells(key(R+f'ruch/{st}.png')); assert [len(r) for r in c]==[4,4],[len(r) for r in c]
    return {w:(trim(c[0][k]),trim(c[1][k])) for k,w in enumerate(WHO)}
def font(n):
    f=ImageFont.truetype('mk/Baloo.ttf',n); f.set_variation_by_axes([700]); return f
def fit(i,h): return i.resize((max(1,round(i.width*h/i.height)),max(1,round(h))),Image.LANCZOS)
def colours(L,out):
    W=Image.new('RGB',(1240,2*(4*200+90)+20),(16,13,46)); d=ImageDraw.Draw(W); y=0
    for st,t in L:
        F=load(st); d.text((24,y+48),t,font=font(50),fill=(255,217,138),anchor='lm'); y+=86
        for w in WHO:
            bg=Image.open(R+f'puste/{st}.png').convert('RGB').crop((140,520,880,640)).resize((1200,194)); W.paste(bg,(20,y))
            for k,c in enumerate(COL[w]):
                s=im(paint(F[w][0],w,*c)); s=s.resize((round(s.width*1.5),s.height)) if w=='slime' and st[:2] in ('06','07') else s; s=fit(s,{'mag':176,'slime':112,'grzyb':150,'duch':140}[w]); W.paste(s,(20+100+k*200-s.width//2,y+97-s.height//2),s)
            y+=200
    W.save(f'../{out}.jpg',quality=92)
def movie(st,out):
    egg=st[:2] in ('06','07'); F=load(st); S=2; w,h=390*S,585*S; bg=Image.open(R+f'puste/{st}.png').convert('RGB').resize((w,h),Image.LANCZOS)
    sc={k:v for k,v in (('mag',84),('slime',60 if st[:2] in ('06','07') else 46),('grzyb',66),('duch',62))}
    base={k:F[k][0].shape[0] for k in WHO}
    pre={}
    def spr(who,fr,ci,sx=1,sy=1,flash=0,flip=0):
        key_=(who,fr,ci,flash)
        if key_ not in pre:
            a=paint(F[who][fr],who,*COL[who][ci]); a=tint(a,(255,255,255),.85) if flash==1 else tint(a,(120,205,255),.7) if flash==2 else a; pre[key_]=im(a)
        i=pre[key_]; k=sc[who]*S/base[who]; i=i.resize((max(1,round(i.width*k*sx)),max(1,round(i.height*k*sy))),Image.LANCZOS)
        return i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i
    fps=20; T=4.8; N=int(fps*T); D='fr_'+out; shutil.rmtree(D,1); os.makedirs(D)
    hop=[('slime',0,(66,185),(16,18)),('slime',1,(330,215),(-14,14)),('slime',2,(60,425),(18,-10)),('slime',3,(325,485),(-18,-12)),('grzyb',0,(175,115),(14,10)),('grzyb',1,(345,350),(-14,-6)),('grzyb',2,(170,520),(16,-10))]
    for n in range(N):
        t=n/fps; fr=bg.copy(); items=[]
        for j,(who,ci,p,v) in enumerate(hop):
            per=.8; u=(t+j*.13)%T; q=int(u/per); f=u/per-q; q%=6
            go=min(1,max(0,(f-.3)/.6)); m=(q+go) if q<3 else (6-q-go); x,y=p[0]+v[0]*m,p[1]+v[1]*m
            if f<.3: # on the ground: frame B, eases back up
                e=math.sin(f/.3*math.pi); g=(.86,1.25) if egg and who=='slime' else (1,1); s=spr(who,1,ci,g[0]*(1+.05*e),g[1]*(1-.08*e),flash=1 if (j==1 and q==2) else 2 if (j==3 and q in(3,4)) else 0); z=0
            else: z=math.sin(go*math.pi)*(26 if who=='slime' else 18); e=math.sin(go*math.pi); g=(1.22,.8) if egg and who=='slime' else (1.02,.98); s=spr(who,0,ci,g[0]*(1.06-.08*e),g[1]*(.94+.08*e),flash=2 if (j==3 and q in(3,4)) else 0)
            items.append((y,x,z,s))
        a=t/T*2*math.pi
        for j,(ci,p) in enumerate(((0,(300,95)),(2,(75,290)))):
            b=a+j*2.4; x=p[0]+36*math.sin(b); y=p[1]+10*math.sin(2*b); r=math.cos(b)>0; s=spr('duch',0 if r else 1,ci,1,1+.04*math.sin(b*6)); items.append((y+30,x,24+5*math.sin(b*4),s))
        mx,my=200+30*math.sin(a),345+16*math.sin(2*a); f=int(t/.17)%2; ci=(0,1,2,3)[int(t/1.2)%4]; items.append((my,mx,abs(math.sin(t/.17*math.pi))*3,spr('mag',f,ci)))
        sh=Image.new('L',(w,h),0); d=ImageDraw.Draw(sh)
        for y,x,z,s in items: k=s.width*.36*(1-z/90); d.ellipse((x*S-k,y*S-7*S*.8,x*S+k,y*S+7*S*.8),fill=150)
        fr.paste((4,6,22),(0,0),sh.filter(ImageFilter.GaussianBlur(5)))
        for y,x,z,s in sorted(items,key=lambda i:i[0]): fr.paste(s,(round(x*S-s.width/2),round((y-z)*S-s.height)),s)
        fr.save(f'{D}/{n:03d}.png',compress_level=1)
    subprocess.run(f'ffmpeg -y -loglevel error -framerate {fps} -i {D}/%03d.png -vf "scale=520:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" ../{out}.gif && ffmpeg -y -loglevel error -stream_loop 1 -framerate {fps} -i {D}/%03d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart ../{out}.mp4',shell=True,check=True)
    W=Image.new('RGB',(w*4//2,h//2))
    for q,k in enumerate((4,30,58,66)): W.paste(Image.open(f'{D}/{k:03d}.png').resize((w//2,h//2)),(q*w//2,0))
    W.save(f'chk_{out}.jpg')
if __name__=='__main__':
    a=sys.argv[1]
    if a=='kolory1': colours((('06_komiks','6. Komiks'),('07_drzeworyt','7. Drzeworyt')),'kolory_proba')
    elif a=='kolory2': colours((('10_lalki','10. Lalki'),('11_ksztalty','11. Proste kształty')),'kolory_proba_2')
    else: movie(a,'ruch_'+a[3:])
