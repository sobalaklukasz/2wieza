# port kotla ropuchy
import random as R,math
from math import hypot
from multiprocessing import Pool
def los(a,b):return a+R.random()*(b-a)
NS=20
KW=[(-9,.34),(.12,.342),(.19,.36),(.29,.375),(.45,.382),(.55,.374),(.616,.358),(.648,.343),(.681,.32),(.711,.272),(9,.272)]
RR={1:28,3:35,8:45}
class B:
    __slots__=('v','j','x','y','px','py','r','w','x_')
def sc(b):
    y=(b.y+b.r*.45-308)/410;i=0
    while not KW[i][0]>y:i+=1
    y0,p0=KW[i-1];y1,p1=KW[i];pol=410*(p0+(p1-p0)*(y-y0)/(y1-y0))
    if b.x<220-pol+b.r:b.x=220-pol+b.r
    if b.x>220+pol-b.r:b.x=220+pol-b.r
    if b.y>599-b.r:b.y=599-b.r
def spada(l,dt):
    for b in l:
        vx=(b.x-b.px)*.985;vy=(b.y-b.py)*.985;b.px=b.x;b.py=b.y
        b.x+=max(-14,min(14,vx));b.y+=max(-14,min(14,vy))+1500*dt*dt
    n=len(l)
    for _ in range(9):
        for i in range(n):
            a=l[i]
            for j in range(i+1,n):
                b=l[j];dx=b.x-a.x;dy=b.y-a.y;s=a.r+b.r
                if abs(dx)>s or abs(dy)>s:continue
                d=hypot(dx,dy) or .01
                if d<s:
                    e=(s-d)/d;m=b.r*b.r/(a.r*a.r+b.r*b.r)
                    a.x-=dx*e*m;a.y-=dy*e*m;b.x+=dx*e*(1-m);b.y+=dy*e*(1-m)
        for b in l:sc(b)
    for b in l:
        if hypot(b.x-b.px,b.y-b.py)<.22:b.px=b.x;b.py=b.y
def gra(pl,ile=13,rodz=4,r0=46,fps=60,odst=1.6,cisl=1.6):
    dt=1/fps;l=[];n=int(R.random()*rodz);n2=int(R.random()*rodz);st=ile;cis=0;prz=0;T=0;nast=.8;kip=False;mxprz=0;pary=0
    while True:
        T+=dt
        if st>0 and T>=nast:
            same=[b for b in l if b.v==0 and b.j==n]
            if pl=='losowo':x=los(106,334)
            elif same:
                # ten sam: najwyzej lezacy, trafienie z bledem
                b=min(same,key=lambda q:q.y);x=b.x+R.gauss(0,16 if pl=='slaby' else 8 if pl=='sredni' else 5)
            else:
                if pl=='slaby':x=los(106,334)
                else:
                    # kazdy rodzaj ma swoja kolumne; nieznany kladzie tam, gdzie najnizej i z dala od reszty zakrywanych par
                    naj=None;bs=1e9
                    for xx in range(110,335,16):
                        top=min([b.y-b.r for b in l if abs(b.x-xx)<b.r+r0-6] or [599])
                        kara=599-top
                        if pl=='dobry':
                            for b in l:
                                if b.v==0 and abs(b.x-xx)<r0 and b.j==n2:kara+=120
                                elif b.v and abs(b.x-xx)<40:kara+=25
                        kara+=R.random()*(30 if pl=='sredni' else 8)
                        if kara<bs:bs=kara;naj=xx
                    x=naj
            x=max(106,min(334,x))
            b=B();b.v=0;b.j=n;b.x=b.px=x;b.y=215;b.py=209;b.r=r0;b.w=0;b.x_=False;l.append(b)
            n=n2;n2=int(R.random()*rodz);st-=1;cis=0;nast=T+max(.6,R.gauss(odst if pl!='dobry' else odst+.4,.3))
        spada(l,1/60)
        for b in l:
            b.w+=dt;RQ=RR[b.v] if b.v else r0
            if b.r<RQ:b.r=min(RQ,b.r+70*dt)
        for a in l:
            for b in l:
                if a is not b and not a.x_ and not b.x_ and a.v==b.v and (a.v<8 if a.v else a.j==b.j) and hypot(a.x-b.x,a.y-b.y)<a.r+b.r+2.5:
                    b.x_=True
                    if a.v==0:pary+=1
                    a.v=1 if a.v==0 else 3 if a.v==1 else 8
                    a.x=(a.x+b.x)/2;a.y=(a.y+b.y)/2;a.px=a.x;a.py=a.y;a.w=.3;a.r=18;cis=0
        l=[b for b in l if not b.x_]
        if any(b.w>1.3 and b.y-b.r<326 for b in l):prz+=dt
        else:prz=max(0,prz-dt*2)
        mxprz=max(mxprz,prz)
        if prz>2.5:kip=True;break
        if not st:
            cis+=dt
            if cis>cisl:break
    s=0 if kip else sum(b.v for b in l)
    # maksimum z tych rupieci
    return min(12,s),kip,T+1.5,mxprz,pary
def praca(a):
    n,k,s=a;R.seed(s);return [gra(n,**k) for _ in range(15)]
def zest(t,pls=('losowo','slaby','sredni','dobry'),**k):
    print(t,flush=True)
    for n in pls:
        with Pool(14) as P:r=sum(P.map(praca,[(n,k,i) for i in range(NS)]),[])
        m=len(r);z=[q[0] for q in r];print('  %-7s EV %.1f sd %.1f zero %.2f max12 %.2f wykipialo %.3f ostrzezenie %.2f par %.1f czas %.0f'%(n,sum(z)/m,(sum(q*q for q in z)/m-(sum(z)/m)**2)**.5,z.count(0)/m,sum(q>=12 for q in z)/m,sum(q[1] for q in r)/m,sum(q[3]>.2 for q in r)/m,sum(q[4] for q in r)/m,sum(q[2] for q in r)/m),flush=True)
if __name__=='__main__':
    zest('obecnie')
    zest('30Hz (fizyka 2x wolniejsza)',('sredni','dobry'),fps=30)
    zest('16 rupieci',ile=16)
    zest('18 rupieci',ile=18)
    zest('16 rupieci, 5 rodzajow',ile=16,rodz=5)
