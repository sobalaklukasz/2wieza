"""Test tłumu: 20 potworów naraz, w kilku kolorach, skaczą w stronę maga. Wynik: ruch_tlum.gif/.mp4"""
import numpy as np, math, os, random, shutil, subprocess, sys
from multiprocessing import Pool
from PIL import Image
import figurki as F
from ruch import paint, im, PART
PART.update(slime=(36,170,.22),grzyb=(12,60,.5),duch=(40,230,.02)) # wider than for the flat styles: real paint has many shades
T=6.0; FPS=25
KOL={'slime':[None,(196,.95,1.1),(276,.8,1.15),(46,1.1,1.25)],'grzyb':[None,(172,.75,.9),(268,.65,1)],'duch':[None,(268,1,1.02)],'golem':[None]}
def plan():
    """Every monster: start on the edge, hops of .36 s with a rest; they keep apart by the size of their bases."""
    R=random.Random(5); M=[]; who=['slime']*9+['grzyb']*5+['duch']*4+['golem']*2
    for k,w in enumerate(who):
        for _ in range(4000):
            x,y=R.uniform(38,352),R.uniform(95,520)
            if math.hypot(x-195,(y-320)*1.5)>125 and all(math.hypot(x-m['p'][0][1],(y-m['p'][0][2])*1.7)>60 for m in M): break
        else: raise SystemExit('brak miejsca')
        M.append(dict(w=w,c=k%len(KOL[w]),t=1.1+R.uniform(0,.75),p=[(0,x,y)]))
    ev=sorted((m['t']+.85*(1+.25*(m['w']=='golem'))*i,j) for j,m in enumerate(M) for i in range(6))
    for t,j in ev:
        if t>T-.9: continue
        m=M[j]; _,x,y=m['p'][-1]; g=mage(t); a=math.atan2(g[1]-y,g[0]-x)
        for turn in (0,.5,-.5,1,-1,1.5,-1.5):
            nx,ny=x+24*math.cos(a+turn),y+18*math.sin(a+turn)
            if math.hypot(nx-g[0],(ny-g[1])*1.7)>62 and all(o is m or math.hypot(nx-o['p'][-1][1],(ny-o['p'][-1][2])*1.7)>54 for o in M): m['p'].append((t,nx,ny)); break
    return M
def mage(t): # smooth, as led by the thumb
    u=t/T*2*math.pi; return 195+26*math.sin(u),322+22*math.sin(2*u)
def setup():
    F.setup(); global M,V; M=plan(); V={}
    for w,L in KOL.items():
        a=np.asarray(F.G[0][w]['img']['n']).astype(float)
        for c,k in enumerate(L): V[w,c]=im(paint(a,w,*k)) if k else im(a)
def frame(n):
    t=n/FPS; D,Z,bg=F.G; from PIL import ImageDraw, ImageFilter
    fr=bg.copy(); sh=Image.new('L',fr.size,0); d=ImageDraw.Draw(sh); S=F.S; it=[]
    def put(img,who,x,y,z,a,al):
        q=D[who]; i,px,py=F.turn(img,q['bx'],q['by'],a); r=q['r']; e=(3+z*.4)*S; d.ellipse((x*S+e-r,y*S+e*.5-r*.42,x*S+e+r,y*S+e*.5+r*.42),fill=int(190/(1+z/60))); it.append((y,F.fade(i,al),round(x*S-px),round((y-z)*S-py)))
    out=max(0,(t-(T-.4))/.4)
    for j,m in enumerate(M):
        s=j*.045
        if t<s: continue
        i=max(k for k,p in enumerate(m['p']) if p[0]<=t) if t>0 else 0; _,x,y=m['p'][i]; z=a=0; u=t-m['p'][i][0]
        if i and u<.36: f=u/.36; e=f*f*(3-2*f); _,x0,y0=m['p'][i-1]; s1=1 if x>=x0 else -1; x,y=x0+(x-x0)*e,y0+(y-y0)*e; z=20*math.sin(f*math.pi); a=-7*s1*math.sin(f*math.pi)
        elif i: a=5*math.exp(-7*(u-.36))*math.sin(25*(u-.36))
        f=min(1,(t-s)/.3); z+=(1-f*f)*300+out*out*330; put(V[m['w'],m['c']],m['w'],x,y,z,a,1-out*(out>.7))
    x,y=mage(t); f=min(1,t/.3); put(D['mag']['img']['n'],'mag',x,y,abs(math.sin(t*9))*5+(1-f*f)*300+out*out*330,4*math.sin(t*9),1-out*(out>.7))
    fr.paste(Image.new('RGB',fr.size,(3,4,14)),(0,0),sh.filter(ImageFilter.GaussianBlur(5)))
    for _,i,X,Y in sorted(it,key=lambda q:q[0]): fr.paste(i,(X,Y),i)
    fr.save(f'fr_tlum/{n:03d}.png',compress_level=1)
if __name__=='__main__':
    shutil.rmtree('fr_tlum',1); os.makedirs('fr_tlum')
    with Pool(4,initializer=setup) as p: p.map(frame,range(round(T*FPS)),chunksize=6)
    q=subprocess.Popen(f'ffmpeg -y -loglevel error -framerate {FPS} -i fr_tlum/%03d.png -vf "fps=12.5,scale=440:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" ../ruch_tlum.gif',shell=True)
    r=subprocess.Popen(f'ffmpeg -y -loglevel error -stream_loop 1 -framerate {FPS} -i fr_tlum/%03d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart ../ruch_tlum.mp4',shell=True); assert q.wait()==0 and r.wait()==0
    W=Image.new('RGB',(1560,585))
    for k,n in enumerate((30,60,90,122)): W.paste(Image.open(f'fr_tlum/{n:03d}.png').resize((390,585),Image.LANCZOS),(390*k,0))
    W.save('chkt.jpg',quality=92)
