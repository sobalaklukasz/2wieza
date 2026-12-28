# A: do rozdzek wchodzi dowolny zdobyty zywiol; B: na stole 3 wylosowane ze zdobytych, uzywasz ilu chcesz, reszta rozdzek zostaje; C: jak B, ale 1 staly wybor (dowolny) + 2 losowe
import random,itertools,functools,numpy as np
src=open('sim_k6.py',encoding='utf-8').read(); exec(src[:src.index("def W(d,K")])
SUB=[s for r in range(1,4) for s in itertools.combinations(range(3),r)]
def wart(d,V0,R):
    V=V0[np.ix_(*d)]; L=[V]
    for _ in range(R): L.append(np.maximum(V,np.maximum.reduce([L[-1].mean(axis=s,keepdims=True)+0*V for s in SUB])))
    return L
PRS=[(0,1),(0,2),(1,2)]
@functools.lru_cache(None)
def trojki(K,m): # wszystkie ulozenia rozdzek z najwieksza liczba roznych comb
    b=-1;o=[]
    for t in itertools.permutations(sorted(K),3):
        n=sum(bool(T[t[i],m[a],m[c]]) for i,(a,c) in enumerate(PRS))
        if n>b: b=n;o=[]
        if n==b: o.append(t)
    return b,o
def gra(tr,rng,J=3,R=3):
    O=[(4,3),(None,3),(3,3),(8,3),(None,3),(6,3),(7,3),(None,3),(None,3),(9,3)]; K=[0,1,2,5]
    d=[[rng.choice(K) for _ in range(6)] for _ in range(3)]; top=[rng.randrange(6) for _ in range(3)]; w=tuple(rng.sample(K,3)); res=[]
    for e,_ in O:
        if e is not None: K.append(e)
        los=rng.sample([q for q in K if q not in w],min(3,len(set(K)-set(w))))
        if e is not None and e not in los: los[0:1]=[e]
        dost=frozenset(K if tr=='A' else set(w)|set(los)); V0=tabK(dost,3)
        f=[rng.choice(K) for _ in range(J)]
        for z in f: # farba tam, gdzie najwiecej da
            L=wart(d,V0,R)[-1]; naj=(L[tuple(top)]+.1*L.mean(),None)
            for i in range(3):
                for q0 in range(6):
                    if d[i][q0]==z or q0==top[i]: continue
                    q=[x[:] for x in d]; q[i][q0]=z; L=wart(q,V0,R)[-1]; v=L[tuple(top)]+.1*L.mean()
                    if v>naj[0]+1e-9: naj=(v,q)
            if naj[1]: d=naj[1]
        L=wart(d,V0,R); r=R;uz=0
        while r:
            v=L[0][tuple(top)]; op=[(L[r-1].mean(axis=s,keepdims=True)+0*L[0])[tuple(top)] for s in SUB]
            if max(op)<=v+1e-9: break
            for a in SUB[int(np.argmax(op))]: top[a]=rng.randrange(6)
            r-=1;uz+=1
        m=tuple(d[i][top[i]] for i in range(3)); b,o=-1,[]
        for p in set(itertools.permutations(m)):
            n,l=trojki(dost,p)
            if n>b:b,o=n,[]
            if n==b:o+=l
        naj=max(o,key=lambda t:(len(set(t)&set(w)),rng.random())); nowe=len(set(naj)-set(w)); w=naj
        res.append((b,nowe,len({frozenset(t) for t in o}),uz,len(dost)))
    return res
for tr in 'B':
    rng=random.Random(4); X=np.array([gra(tr,rng) for _ in range(150)],float)
    print(tr,'combo %.2f'%X[:,:,0].mean(),'pierwszy/ostatni stol',X[:,0,0].mean().round(2),X[:,-1,0].mean().round(2),'| pelne 3: %d%%'%(100*(X[:,:,0]==3).mean()),'0-1: %d%%'%(100*(X[:,:,0]<=1).mean()),'| wymienione rozdzki na stol %.2f'%X[:,:,1].mean(),'| rownie dobrych zestawow',X[:,:,2].mean().round(1),'mediana',np.median(X[:,:,2]),'na koncu',np.median(X[:,-1,2]),'| rzutow %.2f'%X[:,:,3].mean(),'| bez rzutu %d%%'%(100*(X[:,:,3]==0).mean()),'| zywiolow do wyboru %.1f'%X[:,:,4].mean(),flush=True)
