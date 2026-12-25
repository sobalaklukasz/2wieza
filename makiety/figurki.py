"""Animacja w stylu gry planszowej: sztywne figurki, jeden rysunek na postać, cały ruch w kodzie."""
import numpy as np, math, os, shutil, subprocess, sys
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter
from ruch import key, tint, hsv, rgb, im
R='/home/user/2wieza/probki/figurki/'; S=2; W,H=390*S,585*S; FPS=25; T=8.4
def pieces(p,n):
    a=key(p); m=Image.fromarray(((a[...,3]>110)*255).astype('uint8')).resize((768,512),Image.BOX).point(lambda v:255 if v>90 else 0); out=[]
    b=np.asarray(m).copy()
    while True:
        i=np.argwhere(b==255)
        if len(i)==0: break
        q=Image.fromarray(b).copy(); ImageDraw.floodfill(q,(int(i[0][1]),int(i[0][0])),128); c=np.asarray(q); mk=c==128; assert mk.any(); b=c.copy(); b[mk]=0
        if mk.sum()<250: continue
        y,x=np.where(mk); g=np.asarray(Image.fromarray((mk*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).resize((1536,1024))).astype(float)/255
        y0,y1,x0,x1=max(0,y.min()*2-6),y.max()*2+8,max(0,x.min()*2-6),x.max()*2+8; z=a[y0:y1,x0:x1].copy(); z[...,3]*=g[y0:y1,x0:x1]; out.append(((y0+y1)/2,(x0+x1)/2,z))
    out.sort(key=lambda o:o[0]); r=sorted(out[:4],key=lambda o:o[1])+sorted(out[4:],key=lambda o:o[1]); assert len(r)==n,len(r); return [o[2] for o in r]
K=.24*S
def ready(z,k): i=im(z); return i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS)
def load():
    P=dict(zip(('mag','szop','slime','grzyb','duch','boss','golem','ogien'),pieces(R+'1_postacie.png',8))); Z=dict(zip(('f','i','s','kula','b1','b2','moneta','ring'),pieces(R+'2_zetony.png',8)))
    q=P['boss']; h,s,v=hsv(q[...,:3]); w=(((h<14)|(h>340))&(s>.45)&(v>.18))[...,None]; q[...,:3]=np.where(w,rgb(np.full(h.shape,42.),s,np.clip(v*1.2,0,1)),q[...,:3]) # red gems: red is for enemy shots only
    
    for z in P.values(): z[...,:3]=np.clip(z[...,:3]*1.14+4,0,255)
    g=P['golem']; g[...,:3]=np.clip(g[...,:3]*1.14+3,0,255) # he was too dark for a dark board
    D={}
    for n,z in P.items():
        a=z[...,3]>110; ys=np.flatnonzero(a.sum(1)>1); bot=ys[-1]; row=max(range(bot-int(.16*len(ys)),bot),key=lambda y:a[y].sum()); xs=np.flatnonzero(a[row])
        D[n]=dict(img={k:ready(v,K) for k,v in dict(n=z,w=tint(z,(255,255,255),.8),z=tint(z,(150,215,255),.72)).items()},bx=(xs[0]+xs[-1])/2*K,by=row*K,r=(xs[-1]-xs[0])/2*K)
    return D,{n:ready(z,{'f':.2,'i':.2,'s':.24,'kula':.17,'b1':.2,'b2':.2,'moneta':.125,'ring':.36}[n]*S) for n,z in Z.items()}
# ---- what happens: (action, time, ...) for every piece
A={
'mag':('mag',[('drop',0,(200,335)),('hop',1.5,(190,315)),('bump',1.95,-1),('hop',2.5,(205,338)),('bump',2.9,-1),('hop',3.4,(228,312)),('hop',3.92,(172,338)),('bump',4.4,1),('hop',4.95,(180,404)),('jolt',5.78,9),('hop',6.75,(160,446)),('lift',7.55)]),
'szop':('szop',[('drop',.15,(266,366)),('hop',1.7,(254,352)),('hop',2.75,(272,380)),('hop',4.2,(264,394)),('hop',5.1,(244,444)),('jolt',5.78,11),('hop',6.95,(222,480)),('lift',7.6)]),
's1':('slime',[('drop',.25,(66,206)),('hop',1.1,(78,218)),('hop',1.66,(90,230)),('hit',2.2,-1),('topple',2.2,-1),('lift',3.05)]),
's2':('slime',[('drop',.38,(340,300)),('hop',1.25,(328,310)),('hop',2.1,(316,318)),('hop',3.0,(306,328)),('hop',4.1,(298,342)),('jolt',5.78,14),('hop',6.4,(284,358)),('lift',7.65)]),
's3':('slime',[('drop',.7,(322,470)),('hop',1.9,(312,458)),('hop',3.3,(306,444)),('hop',4.7,(304,432)),('jolt',5.78,12),('hop',6.6,(314,420)),('lift',7.68)]),
'g1':('grzyb',[('drop',.5,(92,456)),('hop',1.38,(108,442)),('hop',2.3,(122,430)),('freeze',3.16,0),('hit',3.16,-1),('topple',5.8,-1),('lift',6.75)]),
'd1':('duch',[('drop',.62,(318,190)),('hop',1.5,(308,198)),('hop',2.6,(300,206)),('bump',3.5,-1),('hit',4.66,1),('jolt',5.78,12),('hop',6.5,(305,226)),('lift',7.7)]),
'gm':('golem',[('drop',.78,(128,118)),('hop',2.4,(122,132)),('hop',4.0,(112,150)),('jolt',5.78,8),('hop',6.6,(104,176)),('lift',7.72)]),
'q':('boss',[('drop',5.42,(205,240)),('hop',6.38,(203,276)),('lift',7.8)])}
HEAVY={'boss':3,'golem':1.3}
def state(who,acts,t):
    x=y=None; z=0; a=0; mode='n'; al=1; dust=[]
    for c in acts:
        k,t0=c[0],c[1]
        if t<t0: break
        u=t-t0; hv=HEAVY.get(who,1)
        def rock(tt,A): return A*math.exp(-6.5*tt)*math.cos(25*tt/(hv**.35))
        if k=='drop':
            x,y=c[2]; d=.34; f=min(1,u/d); z=(1-f*f)*330; al=min(1,u/.12); a=rock(u-d,7/hv**.5) if u>d else 5*(1-f)
            if u>d: dust.append((x,y,u-d,hv)); z=max(0,9*math.sin((u-d)/.13*math.pi)) if u-d<.13 else 0
        elif k=='hop':
            x0,y0=x,y; d=.36; f=min(1,u/d); e=f*f*(3-2*f); x=x0+(c[2][0]-x0)*e; y=y0+(c[2][1]-y0)*e; z=30/hv**.3*math.sin(f*math.pi)**.75; s=1 if c[2][0]>=x0 else -1
            a=-s*9*math.sin(f*math.pi) if u<d else rock(u-d,-s*6/hv**.5)
            if u>d: dust.append((x,y,u-d,hv*.7))
        elif k=='bump': # the hand tips the piece towards its target
            d=.3; a=(-c[2]*17*math.sin(min(1,u/d)*math.pi)) if u<d else rock(u-d,c[2]*4)
        elif k=='hit':
            if u<.1: mode='w'
            a=rock(u,-c[2]*15)
        elif k=='freeze': mode='z'
        elif k=='jolt': d=.24; z=c[2]*math.sin(min(1,u/d)*math.pi); a=rock(max(0,u-d),6) if u>d else 6*math.sin(u*30)
        elif k=='topple':
            d=.3; f=min(1,u/d); b=88*f**2.2; b-=9*math.sin(min(1,(u-d)/.16)*math.pi) if u>d else 0; a=-c[2]*b; x+=c[2]*10*min(1,u/.5)
            if u>d: dust.append((x+c[2]*22,y,u-d,1.2))
        elif k=='lift': d=.45; f=min(1,u/d); z=f*f*360; al=1-max(0,(f-.7)/.3); a=a+(6*f if abs(a)<30 else 0); mode=mode
    return None if x is None or al<=0 else dict(who=who,x=x,y=y,z=z,a=a,mode=mode,al=al,dust=dust)
SHOT=[('f',2.0,.22,(144,258),(98,212)),('i',2.95,.22,(160,284),(126,408)),('s',4.45,.21,(218,288),(298,160))]
def fade(i,al):
    if al>=1: return i
    i=i.copy(); i.putalpha(i.getchannel('A').point(lambda v:int(v*al))); return i
def turn(i,px,py,a,k=1):
    """Rotates a picture around (px,py); returns it with the place of that point."""
    if k!=1: i=i.resize((round(i.width*k),round(i.height*k)),Image.BICUBIC); px*=k; py*=k
    if abs(a)<.05: return i,px,py
    r=int(math.hypot(max(px,i.width-px),max(py,i.height-py)))+3; c=Image.new('RGBA',(2*r,2*r)); c.paste(i,(round(r-px),round(r-py))); return c.rotate(a,Image.BICUBIC),r,r
def frame(n):
    t=n/FPS; D,Z,bg=G; fr=bg.copy(); sh=[Image.new('L',(W,H),0) for _ in(0,1)]; ds=[ImageDraw.Draw(s) for s in sh]; items=[]; dust=[]
    fl=.8+.12*math.sin(t*2*math.pi*5/T*4)+.08*math.sin(t*2*math.pi*17/T); fr=Image.composite(Image.blend(fr,WARM,.0),fr,Image.new('L',(W,H),0)); fr=Image.fromarray(np.clip(np.asarray(fr).astype(float)+GLOW*fl,0,255).astype('uint8'))
    def shadow(x,y,z,r):
        q=0 if z<14 else 1; k=r*(1+z/500); dx,dy=(3+z*.45)*S,(2+z*.2)*S; ds[q].ellipse((x*S+dx-k,y*S+dy-k*.42,x*S+dx+k,y*S+dy+k*.42),fill=int(190/(1+z/60)))
    def piece(s,order=0):
        d=D[s['who']]; k=1+s['z']/900; a=s['a']; sd=0 if abs(a)<.05 else (-1 if a>0 else 1); lean=min(1,abs(a)/6)
        i,px,py=turn(d['img'][s['mode']],d['bx']+sd*d['r']*lean,d['by'],a,k); X=s['x']*S+sd*d['r']*lean; Y=(s['y']-s['z'])*S
        # a fallen piece has its shadow under the body
        q=min(1,abs(a)/88); shadow(s['x']+sd*q*(d['r']+d['img']['n'].height*.45)/S,s['y'],s['z'],d['r']*(1+.35*q)); items.append((s['y']+order,fade(i,s['al']),round(X-px),round(Y-py)))
    piece(dict(who='ogien',x=315,y=78,z=0,a=0,mode='n',al=1))
    for w,(who,acts) in A.items():
        s=state(who,acts,t)
        if s: piece(s); dust+=s['dust']
    def token(n,x,y,z,a,o=0,al=1,k=1): i,px,py=turn(Z[n],Z[n].width/2,Z[n].height/2,a,k); shadow(x,y,z,Z[n].width*.3); items.append((y+o,fade(i,al),round(x*S-px),round((y-z)*S-py)))
    for n_,t0,d,p,q in SHOT:
        u=(t-t0)/d
        if 0<=u<=1:
            x,y=p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u; token(n_,x,y+26,26,-math.degrees(math.atan2(q[1]-p[1],q[0]-p[0])),30)
        elif 1<u<2.6: # the plastic piece bounces off and falls on the board
            v=(u-1)/1.6; token(n_,q[0]+(-1 if q[0]<200 else 1)*18*v,q[1]+26,26+34*math.sin(v*math.pi)-26*v,-math.degrees(math.atan2(q[1]-p[1],q[0]-p[0]))+300*v,30,1-max(0,(v-.6)/.4))
    u=t-3.6 # the red orb is a marble: it flies, misses, bounces and rolls away
    if 0<=u<2.2:
        if u<.55: f=u/.55; token('kula',290+(228-290)*f,186+(318-186)*f,34*(1-f)+16*math.sin(f*math.pi),0,20)
        else: f=(u-.55)/1.65; b=(u-.55)/.3; z=abs(math.sin(b*math.pi))*22*.45**int(b) if b<4 else 0; token('kula',228-36*f*(1.5-.5*f),318+185*f*(1.5-.5*f),z,0,0,1-max(0,(f-.85)/.15))
    u=t-4.55 # the danger marker is laid on the board before the boss lands
    ring=None
    if 0<=u<1.2: f=min(1,u/.25); ring=((1-f*f)*70,min(1,u/.1)); 
    if ring: i=fade(Z['ring'],ring[1]); shadow(205,240,ring[0]+1,Z['ring'].width*.42) if ring[0]>1 else None; items.append((-1,i,round(205*S-i.width/2),round((240-ring[0])*S-i.height/2)))
    u=t-3.15
    if u>=0 and t<7.95: f=min(1,u/.3); g=max(0,(t-7.5)/.45); j=8*math.sin(min(1,max(0,(t-5.78)/.22))*math.pi); token('moneta',92,234,(1-f*f)*200+g*g*330+j,8*math.exp(-6*max(0,u-.3))*math.cos(24*u) if u>.3 else 0,0,1-max(0,(g-.7)/.3))
    col=Image.new('RGB',(W,H),(3,4,14)); fr.paste(col,(0,0),sh[0].filter(ImageFilter.GaussianBlur(5))); fr.paste(col,(0,0),sh[1].filter(ImageFilter.GaussianBlur(12)))
    if dust:
        o=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(o)
        for x,y,u,k in dust:
            if u<.4:
                for j in range(9): an=j/9*2*math.pi+j; q=(16+34*(u/.4)**.5)*k**.45; X,Y=(x+q*math.cos(an))*S,(y+q*.42*math.sin(an)-5*u/.4)*S; e=(3+4*u/.4)*S*k**.3; d.ellipse((X-e,Y-e*.7,X+e,Y+e*.7),fill=(150,146,170,int(95*(1-u/.4))))
        o=o.filter(ImageFilter.GaussianBlur(4)); fr.paste(o,(0,0),o)
    for y,i,X,Y in sorted(items,key=lambda q:q[0]): fr.paste(i,(X,Y),i)
    shake=0
    for t0,k in ((5.76,6),(6.74,4),(1.12,1.5)):
        if t>=t0: shake+=k*math.exp(-9*(t-t0))*math.sin((t-t0)*70)
    if abs(shake)>.3: c=Image.new('RGB',(W,H)); c.paste(fr.resize((W+16,H+24),Image.BICUBIC),(-8,round(-12+shake*S))); fr=c
    for n_,x,ts in (('b1',342,(1.95,2.9)),('b2',276,(4.4,))):
        k=1-.12*max([math.sin(min(1,(t-a)/.22)*math.pi) for a in ts if 0<=t-a<.22] or [0]); i=Z[n_].resize((round(Z[n_].width*k),)*2,Image.LANCZOS); fr.paste(i,(round(x*S-i.width/2),round(545*S-i.height/2)),i)
    fr.save(f'fr_fig/{n:03d}.png',compress_level=1)
def setup():
    global G,GLOW,WARM
    b=np.asarray(Image.open(R+'3_plansza.png').convert('RGB').resize((W,H),Image.LANCZOS)).astype(float)
    b=np.clip(b*[.86,.92,1.08]+[4,5,17],0,255) # towards the navy of the menu
    D,Z=load(); G=(D,Z,Image.fromarray(b.astype('uint8'))); WARM=G[2]
    y,x=np.mgrid[0:H,0:W]; r=np.hypot(x-315*S,(y-70*S)*1.25)/(120*S); GLOW=(np.clip(1-r,0,1)**2)[...,None]*np.array([95,48,12.])
def cut():
    O=R+'osobno/'; os.makedirs(O,exist_ok=True)
    for q,names in (('1_postacie.png',('mag','szop','slime','grzyb','duch','krolowa','golem','ognisko')),('2_zetony.png',('ogien','lod','piorun','pocisk_potwora','przycisk_atak','przycisk_ratunek','monety','znacznik'))):
        for n,z in zip(names,pieces(R+q,8)): i=im(z); i.crop(i.getbbox()).save(O+n+'.png',optimize=True)
if __name__=='__main__':
    if sys.argv[1:]==['osobno']: cut(); sys.exit()
    setup()
    if len(sys.argv)>1:
        os.makedirs('fr_fig',exist_ok=True)
        for n in map(int,sys.argv[1:]): frame(n)
    else:
        shutil.rmtree('fr_fig',1); os.makedirs('fr_fig')
        with Pool(4,initializer=setup) as p: p.map(frame,range(round(FPS*T)),chunksize=6)
        a=subprocess.Popen(f'ffmpeg -y -loglevel error -framerate {FPS} -i fr_fig/%03d.png -vf "fps=12.5,scale=440:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" ../ruch_figurki.gif',shell=True)
        b=subprocess.Popen(f'ffmpeg -y -loglevel error -stream_loop 1 -framerate {FPS} -i fr_fig/%03d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart ../ruch_figurki.mp4',shell=True); assert a.wait()==0 and b.wait()==0
