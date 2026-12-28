# lis: MODEL ZALOZONY: przy kazdej zamianie z udzialem dobrego kubka gracz gubi go z prawd. q (zaleznym od tempa), po zgubieniu strzela miedzy 2 kubkami
import random as R
def p(n,q):
    ok=0;N=40000
    for _ in range(N):
        zg=False
        for _ in range(n):
            if R.random()<2/3 and R.random()<q:zg=True
        ok+= R.random()<.5 if zg else 1
    return ok/N
for nm,q in {'slaby':(.03,.09,.20),'sredni':(.01,.035,.09),'dobry':(.003,.01,.035)}.items():
    P=[p(5,q[0]),p(8,q[1]),p(11,q[2])]
    for w in((3,6,12),(3,6,10),(4,7,12),(4,8,12)):
        V3=P[2]*w[2];V2=P[1]*max(w[1],V3);V1=P[0]*max(w[0],V2)
        print(nm,[round(x,2) for x in P],w,'EV %.1f'%V1,'dalej z 1' if V2>w[0] else 'stop z 1','dalej z 2' if V3>w[1] else 'stop z 2','| zawsze do konca %.1f, stop na 2. %.1f'%(P[0]*P[1]*V3,P[0]*P[1]*w[1]),'P12 %.2f'%(P[0]*P[1]*P[2]))
# szybsza trzecia runda
def czas():return [1.5+n*(d+.017)+1+1 for n,d in((5,.5),(8,.34),(11,.24))]
print('czas rund',czas())
