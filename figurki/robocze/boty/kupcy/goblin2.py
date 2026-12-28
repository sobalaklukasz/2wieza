# mocniejszy sterownik: hamowanie czasooptymalne, wyprzedzanie zetonu, czesciowa wiedza o wlasnym ruchu
import random as R,sys
from multiprocessing import Pool
def los(a,b): return a+R.random()*(b-a)
S_=408/468
C0=[dict(v=1,h=.36,t=2.3,k=7,tl=5,z=(1.1,1.9),d=.34),dict(v=3,h=.27,t=2.8,k=18,tl=6.2,z=(.7,1.3),d=.6),dict(v=8,h=.225,t=3.1,k=28,tl=7.4,z=(.5,1.1),d=.78)]
PL={'slaby':dict(D=.36,sn=.05,al=.4,lead=.0,dec=.12),'sredni':dict(D=.29,sn=.03,al=.8,lead=.12,dec=.08),'dobry':dict(D=.23,sn=.02,al=1,lead=.2,dec=.05),'idealny D=.1':dict(D=.1,sn=.0,al=1,lead=.1,dec=.017)}
def gra(p,C,start=.3,luz=1.1,spad=.21,dt=1/60):
    u=vu=0.;wyn=[];czas=0;hold=False;hist=[];nx=0;fr=[]
    for c in C:
        y=.3;vy=0;cel=.3;zm=.8;pp=start;lz=luz;w=False;inz=tot=0
        while True:
            czas+=dt;Y=30/468+y*S_
            hist.append((Y,vy*S_))
            if czas>=nx:
                nx=czas+p['dec']*los(.7,1.3); i=max(0,len(hist)-1-int(p['D']/dt)); yy,vv=hist[i]
                g=yy+vv*p['lead']
                a=2.2*(.62 if w else 1); e=g-(u+c['h']/2)+R.gauss(0,p['sn'])
                stop=vu*abs(vu)/(2*a)*p['al']
                hold=e-stop>0
            vu+=(2.3 if hold else -2.1)*(.62 if w else 1)*dt;u+=vu*dt
            if u<0:u=0;vu=-vu*.4 if vu<-.3 else 0
            if u>1-c['h']:u=1-c['h'];vu=min(0,vu)
            zm-=dt
            if zm<0:
                zm=los(*c['z'])
                while True:
                    n=R.random()
                    if not(abs(n-y)<.12 or abs(n-y)>c['d']):break
                cel=n
            vy+=((cel-y)*c['k']-vy*c['tl'])*dt;y=max(0,min(1,y+vy*dt))
            Y=30/468+y*S_;w=u-.01<Y<u+c['h']+.01;lz-=dt;tot+=1;inz+=w
            pp+=(1/c['t'] if w else 0 if lz>0 else -spad)*dt
            if pp>=1:wyn.append(1);czas+=1.5;break
            if pp<=0:wyn.append(0);czas+=1.1;break
        fr.append(inz/tot)
    return wyn,czas,fr
def praca(a):
    nm,C,kw,seed=a;R.seed(seed);p=PL[nm];n=400;s=[0]*3;f=[0]*3;z=T=su=0
    for _ in range(n):
        w,t,fr=gra(p,C,**kw);tk=sum(c['v']*x for c,x in zip(C,w));su+=tk;z+=tk==0;T+=t
        for i in range(3):s[i]+=w[i];f[i]+=fr[i]
    return [x/n for x in s],su/n,z/n,T/n,[x/n for x in f]
def zest(t,C,kw={}):
    print(t)
    for nm in PL:
        with Pool(8) as P:r=P.map(praca,[(nm,C,kw,i) for i in range(8)])
        m=lambda f:sum(f(q) for q in r)/len(r)
        print('  %-13s'%nm,'p',[round(m(lambda q:q[0][i]),2) for i in range(3)],'w celu',[round(m(lambda q:q[4][i]),2) for i in range(3)],'EV %.1f zero %.2f czas %.0f'%(m(lambda q:q[1]),m(lambda q:q[2]),m(lambda q:q[3])))
def C(**k):
    a=[dict(q) for q in C0];a[2].update(k);return a
if __name__=='__main__':
    zest('obecnie',C0)
    zest('h3 .27',C(h=.27))
    zest('h3 .27 z .8-1.4',C(h=.27,z=(.8,1.4)))
    zest('h3 .27 z .7-1.3 k22 t2.8',C(h=.27,z=(.7,1.3),k=22,tl=6.8,t=2.8))
    zest('h3 .26 z .8-1.4 d.6',C(h=.26,z=(.8,1.4),d=.6))
    zest('spad .15',C0,dict(spad=.15))
