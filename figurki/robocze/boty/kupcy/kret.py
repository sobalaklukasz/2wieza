# port kret: spada/zderz/skrzynka, wozek, wahadlo, lapanie, wyslizg
import random as R,math,sys
from math import hypot,sin,cos
from multiprocessing import Pool
def los(a,b):return a+R.random()*(b-a)
class B:
    __slots__=('v','x','y','px','py','r')
def zderz(l,it,sc):
    n=len(l)
    # pary bliskie (skora 10 px), kolejnosc jak w kodzie
    par=[(l[i],l[j]) for i in range(n) for j in range(i+1,n) if abs(l[i].x-l[j].x)<l[i].r+l[j].r+10 and abs(l[i].y-l[j].y)<l[i].r+l[j].r+10]
    for _ in range(it):
        for a,b in par:
            dx=b.x-a.x;dy=b.y-a.y;s=a.r+b.r
            if abs(dx)>s or abs(dy)>s:continue
            d=hypot(dx,dy) or .01
            if d<s:
                e=(s-d)/d;m=b.r*b.r/(a.r*a.r+b.r*b.r)
                a.x-=dx*e*m;a.y-=dy*e*m;b.x+=dx*e*(1-m);b.y+=dy*e*(1-m)
        for b in l:sc(b)
def spada(l,dt,sc):
    for b in l:
        vx=(b.x-b.px)*.985;vy=(b.y-b.py)*.985;b.px=b.x;b.py=b.y
        b.x+=max(-14,min(14,vx));b.y+=max(-14,min(14,vy))+1500*dt*dt
    zderz(l,9,sc)
    for b in l:
        if hypot(b.x-b.px,b.y-b.py)<.22:b.px=b.x;b.py=b.y
def skrz(l,r,d):
    def f(b):
        if b.x<l+b.r:b.x=l+b.r
        if b.x>r-b.r:b.x=r-b.r
        if b.y>d-b.r:b.y=d-b.r
    return f
SC=skrz(45,394,580)
def start(sklad,cz3d=2):
    t=[8,3,3]+sklad[:];z=t[3:];R.shuffle(z);t=t[:3]+z
    l=[]
    for i,v in enumerate(t):
        b=B();b.v=v;b.x=b.px=los(80,360);b.y=b.py=540-i*17;b.r=31 if v==8 else 28 if v==3 else 25 if v else 30;l.append(b)
    for _ in range(260):spada(l,1/60,SC)
    return l
def trafi(l,x):
    # co zlapie szop spuszczony prosto w x (bez wahania): pierwszy krazek z odl<r+9 od (x,y+46)
    L=110
    while L<=408:
        L+=5.5;y=140+L;n=None;d=1e9
        for b in l:
            q=hypot(b.x-x,b.y-y-46)
            if q<b.r+9 and q<d:d=q;n=b
        if n:return n,n.x-x,L
    return None,0,L
def zsuw(of):return 1e9 if abs(of)<14 else 90+(30-min(30,abs(of)))*9
SKL=[3,3]+[1]*8+[0]*8
def gra(sk,sklad=SKL,prob=6,prog=14):
    l=start(sklad);zysk=0;T=0;wys=0
    for pr in range(prob):
        # ocena mozliwych punktow
        op=[]
        for xi in range(76,365,4):
            n,of,L=trafi(l,xi)
            if not n:continue
            zs=1e9 if abs(of)<prog else 90+(30-min(30,abs(of)))*9
            dojdzie=(L-110)<=zs
            w=n.v if dojdzie else 0
            # premia za odkopanie czerwonego
            if sk['kopie'] and n.v<8:
                c8=[b for b in l if b.v==8]
                if c8 and abs(n.x-c8[0].x)<50 and n.y<c8[0].y and dojdzie:w+=sk['kopie']*(pr<prob-1)
            op.append((w,-abs(of),xi))
        if not op:continue
        op.sort(reverse=True)
        best=op[0][2] if R.random()>sk['zle'] else R.choice(op)[2]
        x=best+R.gauss(0,sk['cel'])
        x=max(76,min(364,x))
        n,of,L=trafi(l,x+0)
        T+=sk['mysl']+(L-110)/330
        if n:
            l.remove(n);zs=1e9 if abs(of)<prog else 90+(30-min(30,abs(of)))*9
            fr=int(60*(L-110)/190)
            if L-110>zs:
                wys+=1;b=n;b.x=b.px=x+of*.8;b.y=b.py=140+(L-zs)+52;l.append(b)
                for _ in range(min(150,fr)):spada(l,1/60,SC)
            else:
                zysk+=n.v
                for _ in range(min(120,fr)):spada(l,1/60,SC)
            T+=(L-110)/190
        else:T+=1
        if zysk>=12:break
    return min(12,zysk),wys,T+1.5,any(b.v==8 for b in l)
G={'slaby':dict(cel=13,zle=.3,kopie=0,mysl=3),'sredni':dict(cel=8,zle=.08,kopie=1.5,mysl=4),'dobry':dict(cel=5,zle=0,kopie=2.6,mysl=5)}
def praca(a):
    n,k,seed=a;R.seed(seed);return [gra(G[n],**k) for _ in range(25)]
def zest(t,**k):
    print(t,flush=True)
    for n in G:
        with Pool(12) as P:r=sum(P.map(praca,[(n,k,i) for i in range(12)]),[])
        m=len(r);z=[q[0] for q in r];print('  %-7s EV %.1f sd %.1f zero %.2f max12 %.2f czerwony wziety %.2f wyslizgi %.2f czas %.0f'%(n,sum(z)/m,(sum(q*q for q in z)/m-(sum(z)/m)**2)**.5,z.count(0)/m,sum(q>=12 for q in z)/m,1-sum(q[3] for q in r)/m,sum(q[1] for q in r)/m,sum(q[2] for q in r)/m),flush=True)
if __name__=='__main__':
    zest('obecnie')
    zest('prob 5',prob=5)
    zest('10 rupieci 6 jedynek',sklad=[3,3]+[1]*6+[0]*10)
