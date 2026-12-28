# port krasnoluda
import random as R,math,sys
from math import hypot,cos
from multiprocessing import Pool
def los(a,b):return a+R.random()*(b-a)
class B:
    __slots__=('v','x','y','r','z')
def nb(v,x,y,r,z=0):
    b=B();b.v=v;b.x=x;b.y=y;b.r=r;b.z=z;return b
def pary(l,sk=12):
    idx=sorted(range(len(l)),key=lambda i:l[i].x);out=[]
    for a in range(len(idx)):
        A=l[idx[a]]
        for c in range(a+1,len(idx)):
            C=l[idx[c]]
            if C.x-A.x>A.r+C.r+sk:
                if C.x-A.x>52+sk:break
                continue
            if abs(C.y-A.y)<=A.r+C.r+sk:
                i,j=idx[a],idx[c];out.append((min(i,j),max(i,j)))
    out.sort();return [(l[i],l[j]) for i,j in out]
def zderz(l,it,dol,gora):
    akt=[b for b in l if not b.z>0]
    P=pary(akt)
    for q in range(it):
        if it>50 and q%20==0 and q:P=pary(akt)
        for a,b in P:
            dx=b.x-a.x;s=a.r+b.r
            if dx>s or dx<-s:continue
            dy=b.y-a.y
            if dy>s or dy<-s:continue
            d=hypot(dx,dy) or .01
            if d<s:
                e=(s-d)/d;m=b.r*b.r/(a.r*a.r+b.r*b.r)
                a.x-=dx*e*m;a.y-=dy*e*m;b.x+=dx*e*(1-m);b.y+=dy*e*(1-m)
        for b in akt:
            if b.x<34+b.r:b.x=34+b.r
            if b.x>406-b.r:b.x=406-b.r
            if b.y<gora+b.r:b.y=gora+b.r
            if dol and b.y>dol:b.y=dol
def start(n=102,osiem=460,rzad2=(400,440)):
    l=[nb(0,los(50,390),los(268,555),16) for _ in range(n)]
    t=[1,1,1,1,3];R.shuffle(t)
    for i,v in enumerate(t):l.append(nb(v,82+i*69,los(500,545),22 if v==3 else 19))
    t=[1,1,3,3];R.shuffle(t)
    for i,v in enumerate(t):l.append(nb(v,95+i*83,los(*rzad2),22 if v==3 else 19))
    l.append(nb(8,los(170,270),osiem,26))
    zderz(l,420,560,262);return l
def gra(pl,mon=20,fps=60,**k):
    l=start(**k);dt=1/fps;f=0;cd=0;st=mon;cis=0;T=0;zysk=0;worek=0;nast=.5;kon=None;fale=0;swoj=0
    x8=[]
    while True:
        T+=dt;f+=dt*1.9;cd-=dt;py=226-cos(f)*36
        for b in l:
            if b.z>0:b.z-=dt/.3
        zderz(l,10,0,py)
        for b in l[:]:
            if b.y>566 and not b.z>0:
                l.remove(b)
                if b.v:
                    if b.x<74 or b.x>366:worek+=b.v
                    else:zysk+=b.v
        if zysk>=12 and kon is None:kon=1.0
        if kon is not None:
            kon-=dt
            if kon<=0:break
        if st>0 and T>=nast and cd<=0 and kon is None:
            z=[b for b in l if b.v and not b.z>0]
            if pl=='losowo':x=los(60,380);nast=T+los(.25,.6)
            elif pl=='srodek':x=220+R.gauss(0,12);nast=T+los(.25,.6)
            elif pl=='sredni': # nad najblizszym krawedzi zetonem w srodkowym pasie
                c=[b for b in z if 80<b.x<360] or z
                x=max(c,key=lambda b:b.y+4*b.v).x+R.gauss(0,18) if c else 220;nast=T+los(.35,.8)
            elif pl=='dobry': # czeka, az stol jest cofniety i celuje w zeton o najlepszym stosunku wartosc/droga
                c=[b for b in z if 85<b.x<355] or z
                x=max(c,key=lambda b:(b.v+.0)/(30+max(0,566-b.y))).x+R.gauss(0,8) if c else 220
                nast=T+los(.35,.6)
                if py>205:nast=T+.05;x=None
            elif pl=='osemka':
                c=[b for b in z if b.v==8]
                x=(c[0].x if c else (max(z,key=lambda b:b.y).x if z else 220))+R.gauss(0,8);nast=T+los(.35,.6)
            if x is not None:
                cd=.2;st-=1;l.append(nb(0,max(52,min(388,x)),py+18,16,1))
        if not st:
            cis+=dt
            if cis>4.2 and kon is None:kon=.6
        if T>200:break
    r8=[b.y for b in l if b.v==8]
    return min(12,zysk),worek,T,1 if not r8 else 0,r8[0] if r8 else 600
def praca(a):
    n,k,s=a;R.seed(s);return [gra(n,**k) for _ in range(6)]
def zest(t,pls=('losowo','sredni','dobry','srodek','osemka'),**k):
    print(t,flush=True)
    for n in pls:
        with Pool(14) as P:r=sum(P.map(praca,[(n,k,i) for i in range(28)]),[])
        m=len(r);z=[q[0] for q in r];print('  %-7s EV %.1f sd %.1f zero %.2f max12 %.2f worek %.1f czas %.0f osemka spadla %.2f jej y %.0f'%(n,sum(z)/m,(sum(q*q for q in z)/m-(sum(z)/m)**2)**.5,z.count(0)/m,sum(q>=12 for q in z)/m,sum(q[1] for q in r)/m,sum(q[2] for q in r)/m,sum(q[3] for q in r)/m,sum(q[4] for q in r)/m),flush=True)
if __name__=='__main__':
    zest('obecnie')
    zest('30Hz',('sredni',),fps=30)
