# nowe zasady: kosci leza miedzy stolami, J losowych farb na stol (kazda 1 scianka, nie ta na wierzchu), R rzutow po jednej kosci
import random,itertools,numpy as np,functools
src=open('sim_k.py',encoding='utf-8').read(); exec(src[:src.index('EF=np.zeros')])
KR={(a,b):[k for k in range(10) if T[k,a,b]] for a in range(10) for b in range(10)}
@functools.lru_cache(None)
def tabK(K,nk):
    V=np.zeros((10,)*3)
    for a,b,c in itertools.product(range(10),repeat=3):
        P=[(a,b),(a,c),(b,c)] if nk==3 else [(a,b)] if nk==2 else []
        P=[[k for k in KR[p] if k in K] for p in P]; P=[p for p in P if p]; best=0
        for n in range(len(P),0,-1):
            if any(len(set(z))==n for q in itertools.combinations(P,n) for z in itertools.product(*q)): best=n; break
        V[a,b,c]=best
    return V
def W(d,K,nk,R): # wartosc po R rzutach pojedyncza koscia, z mozliwoscia zatrzymania
    V=tabK(frozenset(K),nk)[np.ix_(*d)]; L=[V]
    for _ in range(R): L.append(np.maximum(V,np.maximum.reduce([L[-1].mean(axis=s,keepdims=True)+0*V for s in range(nk)])))
    return L
def farba(d,top,J,K,nk,R): # kazda farba na najlepsza scianke (albo wcale), wierzchu sie nie maluje
    for e in J:
        naj=(W(d,K,nk,R)[-1][tuple(top)],None)
        for i in range(nk):
            for z in set(d[i][j] for j in range(6) if j!=top[i]):
                if z==e: continue
                j=next(j for j in range(6) if j!=top[i] and d[i][j]==z); q=[x[:] for x in d]; q[i][j]=e; v=W(q,K,nk,R)[-1]
                v=v[tuple(top)]+.02*v.mean()
                if v>naj[0]+1e-9 and v>W(d,K,nk,R)[-1][tuple(top)]+.02*W(d,K,nk,R)[-1].mean()+1e-9: naj=(v,q)
        if naj[1]: d=naj[1]
    return d
def rzucaj(d,top,K,nk,R,rng):
    L=W(d,K,nk,R); r=R; uzyte=0
    while r>0:
        v=L[0][tuple(top)]; op=[(L[r-1].mean(axis=s,keepdims=True)+0*L[0])[tuple(top)] for s in range(nk)]
        if max(op)<=v+1e-9: break
        s=int(np.argmax(op)); top=top[:]; top[s]=rng.randrange(6); r-=1; uzyte+=1
    return top,uzyte,L[0][tuple(top)]
def gra(tryb,J,R,rng):
    if tryb=='P': O=[(1,1),(2,1),(None,2),(4,2),(5,3),(None,3),(3,3),(8,3),(None,3),(6,3),(7,3),(None,3),(None,3),(9,3)]; K=[0]; d=[]
    else: O=[(None,3)]*15; K=rng.sample(range(10),3); d=[[rng.randrange(10) for _ in range(6)] for _ in range(3)]
    top=[0,0,0]; o=[]; u=[]
    for n,(e,nk) in enumerate(O):
        if e is not None: K.append(e)
        while len(d)<nk: l=rng.sample(K,len(K)); d.append([l[i%len(l)] for i in range(6)])
        if tryb=='P': f=([e] if e is not None else [])+[rng.choice(K) for _ in range(J)]; f=f[:J]
        else:
            f=rng.sample(range(10),J)
            if n: K=sorted({*K,rng.choice(f)}) if n<8 else K
        D=d+[[0]*6]*(3-len(d)); D=farba(D,top,f,K,nk,R); d=D[:nk]; top,uz,v=rzucaj(D,top,K,nk,R,rng); o.append(v); u.append(uz)
    return o,u
if __name__=='__main__':
    for J,R in ((2,4),(3,3),(3,5),(3,7),(4,6)):
        for t in 'PR':
            rng=random.Random(5); X=[gra(t,J,R,rng) for _ in range(30)]; o=np.array([x[0] for x in X]); u=np.array([x[1] for x in X])
            print(f'farb {J} rzutow {R} {t}: combo',[round(float(v),1) for v in o.mean(0)],'| uzyte rzuty',[round(float(v),1) for v in u.mean(0)],'| stoly bez rzutu %d%%'%(100*(u==0).mean()),flush=True)
