# port krok() niedzwiedzia; gracz: reakcja RT (s)+opoznienie, plan = ile zetonow bierze naraz
import random as R,sys
def los(a,b):return a+R.random()*(b-a)
POL=[[136,1],[202,1],[268,1],[334,3],[404,8]]
def gra(rt,sd,lapse,plan,cz=30,budzi=.7,lask=.16,sl=.1,v0=100,wznow=.35,dt=1/60,spi=(1.2,2.8),fals=.22,pocz=(1.6,2.6),odwaga=0,pol=POL,pat=(.9,1.6),deadline=True):
    x=46;k='spi';t=los(*pocz);c=cz;zl=0;ma=[];bylo=False;od=0;zysk=0;zlap=0;T=0
    mk=lambda:[[a,b,0] for a,b in pol if b<8 or not bylo]
    P=mk();rusza=False;stopAt=None;goAt=.3;w_tyl=False;kon=None
    pi=0
    while True:
        T+=dt
        if kon is not None:
            kon-=dt
            if kon<=0:break
        c=max(0,c-dt)
        if c==0:break
        t-=dt
        if t<=0:
            if k=='spi':
                k='budzi';t=budzi
                r=max(.15,R.gauss(rt,sd))+(R.random()<lapse)*los(.2,.6); stopAt=T+r+odwaga; goAt=None
            elif k=='budzi':
                if R.random()<fals: k='spi';t=los(.7,1.6);goAt=T+max(.15,R.gauss(wznow,.08));
                else:k='patrzy';t=los(*pat);od=0
            else:k='spi';t=los(*spi);goAt=T+max(.15,R.gauss(wznow,.08))
        if k=='patrzy':od+=dt
        if stopAt is not None and T>=stopAt: rusza=False;stopAt=None
        if goAt is not None and T>=goAt: rusza=True;goAt=None
        if zl>0:
            zl-=dt;x+=(46-x)*min(1,dt*5)
            if zl<=0:P=mk()
            continue
        # decyzja kierunku
        cel=plan[min(pi,len(plan)-1)]
        dojsc=[p for p in P if not p[2]]
        # powrot, gdy mam tyle ile chce albo czas goni
        powr=(x-46)/(v0*(1-sl*len(ma)))*1.75+.8 if ma else 0
        if len(ma)>=cel or not dojsc or (deadline and ma and c<powr): w_tyl=True
        if rusza:
            v=-1 if w_tyl else 1
            x=max(46,min(416,x+v*dt*v0*(1-sl*len(ma))))
            for p in P:
                if not p[2] and abs(p[0]-x)<9:p[2]=1;ma.append(p)
            if k=='patrzy' and od>lask:
                zl=1.6;ma=[];t=1.6;zlap+=1;w_tyl=False;rusza=False;stopAt=None;goAt=T+1.6+wznow;continue
        if x<=47 and ma:
            for p in ma:
                if p[1]==8:bylo=True
                zysk+=p[1]
            ma=[];P=mk();w_tyl=False;pi+=1
            if zysk>=12 and kon is None:kon=1.0
        elif x<=47 and w_tyl: w_tyl=False
    return min(12,zysk),zlap,T
G={'slaby':(.42,.10,.08),'sredni':(.33,.07,.03),'dobry':(.28,.05,.01)}
PLANY={'1':[1],'3':[3],'4 potem 3':[4,3],'5(wszystko)':[5,3]}
def zest(t,**k):
    print(t)
    for n,(a,b,l) in G.items():
        o=[]
        for pn,pl in PLANY.items():
            r=[gra(a,b,l,pl,**k) for _ in range(1500)]
            o.append('%s: EV %.1f zero %.2f wpadki %.2f czas %.0f'%(pn,sum(q[0] for q in r)/1500,sum(q[0]==0 for q in r)/1500,sum(q[1] for q in r)/1500,sum(q[2] for q in r)/1500))
        print('  ',n,' | '.join(o))
if __name__=='__main__':
    zest('obecnie')
    zest('czas 20',cz=20)
    zest('sl .14',sl=.14)
    zest('budzi .45 lask .1',budzi=.45,lask=.1)
    zest('budzi .45 lask .1 sl .13',budzi=.45,lask=.1,sl=.13)
    zest('budzi .4 lask .1 sl .14 v 95',budzi=.4,lask=.1,sl=.14,v0=95)
