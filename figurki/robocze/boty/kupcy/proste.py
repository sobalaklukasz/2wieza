# sroka, lis, goblin, niedzwiedz: port logiki z kupcy.js
import math,random,sys
from multiprocessing import Pool
R=random
def los(a,b): return a+R.random()*(b-a)
# --- SROKA: analitycznie/MC. blad dotkniecia: bias+N(0,sd), okno liczone jak w kodzie (s.y i s.byl, polowka h/2+.012)
POZ=[(1,.3,1.5),(3,.23,1.2),(5,.17,1.0),(8,.125,.85),(12,.09,.72)]
def sroka_p(h,t,sd,bias,fps=60,n=40000):
    ok=0
    for _ in range(n):
        e=R.gauss(bias,sd)/1000
        dt=1/fps; ph=R.random()*dt      # klatka po dotknieciu
        tr=-1
        # czas od srodka: ostatnia narysowana klatka jest ph przed dotknieciem
        a=(e-ph)/t; b=(e-ph-dt)/t
        if abs(a)<h/2+.012 or abs(b)<h/2+.012: ok+=1
    return ok/n
def sroka(sd,bias,poz=POZ,fps=60,lapse=0.0):
    p=[sroka_p(h,t,sd,bias,fps)*(1-lapse) for _,h,t in poz]; w=[q[0] for q in poz]
    # optymalny stop
    V=[0]*6
    for i in range(4,-1,-1): V[i]=p[i]*max(w[i],V[i+1] if i<4 else 0)
    dec=['dalej' if i<4 and V[i+1]>w[i] else 'stop' for i in range(5)]
    allin=1
    for q in p: allin*=q
    pol=[]
    for s in range(5):
        q=1
        for i in range(s+1): q*=p[i]
        pol.append(round(q*w[s],2))
    return [round(q,3) for q in p],round(V[0],2),dec,'P12=%.2f'%allin,pol
if __name__=='__main__':
    print('SROKA (sd, bias)')
    for n,sd,b,l in [('slaby',60,25,.01),('sredni',40,10,.005),('dobry',28,5,0)]:
        print(n,sroka(sd,b,lapse=l)); 
    print('30Hz sredni',sroka(40,10,fps=30,lapse=.005))
    for nm,z in {'A':[(1,.28,1.4),(3,.2,1.1),(5,.14,.9),(8,.1,.75),(12,.075,.62)],'B':[(2,.26,1.3),(4,.18,1.05),(6,.13,.88),(9,.1,.76),(12,.08,.66)],'C':[(2,.24,1.3),(4,.17,1.05),(6,.125,.88),(9,.1,.78),(12,.082,.68)],'D':[(2,.24,1.3),(4,.16,1.05),(6,.115,.88),(9,.09,.78),(12,.075,.68)]}.items():
        for n,sd,b,l in [('slaby',60,25,.01),('sredni',40,10,.005),('dobry',28,5,0)]: print(nm,n,sroka(sd,b,poz=z,lapse=l))
