# polka i zakupy: ile poziomow II/III, co widac na polce
import re,random as R,sys
RZ=open(sys.argv[1]+'/rzeczy.js',encoding='utf8').read()
it={k:(m,int(r),e) for k,_,m,r,e in re.findall(r"(\w+): \['([^']+)', '(\w+)', (\d), \{ ([^}]*) \}\]",RZ)}
CENA=[0,3,4,6,8,10,12]
uz=lambda k:not re.search(r'\bguz\b',it[k][2])
def polka(lv,naprawa=False):
    byl=[]
    def z(a,b):
        l=[k for k in it if a<=it[k][1]<=b and uz(k) and k not in byl and lv.get(k,0)<3];n=R.choice(l);byl.append(n);return n
    p=[z(1,2),z(2,3),z(3,4),z(5,6)]
    m=[k for k in lv if lv[k]<3 and uz(k) and k not in p];R.shuffle(m)
    g=[1,2]
    if naprawa:g=[0,1,2];R.shuffle(g)
    for i,k in enumerate(m[:2]):p[g[i]]=k
    return p
def wartosc(k,l): # umowna sila rzeczy na poziomie l: cena I, a poziom II i III dodaja po ok. 40% (z tabeli efektow)
    return CENA[it[k][1]]*(1+.4*(l-1)) if l else 0
def bieg(srednio,sd,pol,naprawa):
    lv={};zet=0;wid=[[0]*7 for _ in range(7)];kup=0;wyd=0
    for s in range(7):
        P=polka(lv,naprawa)
        for k in P:
            if not lv.get(k):wid[s][it[k][1]]+=1
        zet+=sum(max(0,min(12,round(R.gauss(srednio,sd)))) for _ in range(3))
        while True:
            op=[]
            for k in P:
                c=CENA[it[k][1]];o=[q for q in lv if it[q][0]==it[k][0]];o=o[0] if o else None
                if c>zet:continue
                if o==k:zysk=wartosc(k,lv[k]+1)-wartosc(k,lv[k]);r=0
                elif o:zysk=wartosc(k,1)-wartosc(o,lv[o]);r=max(1,CENA[it[o][1]]*lv[o]//2)
                else:zysk=wartosc(k,1);r=0
                if pol=='ulepsz' and k in lv:zysk*=4
                if pol=='drogie' and k in lv:zysk*=1
                if zysk>0:op.append((zysk/(c-r+.1) if pol!='moc' else zysk,k,o,r,c))
            if not op:break
            q=max(op);_,k,o,r,c=q;zet-=c-r;wyd+=c-r;kup+=1;P.remove(k)
            if o and o!=k:del lv[o]
            lv[k]=lv.get(k,0)+1
    return lv,zet,kup,wid
if __name__=='__main__':
    for nap in(False,True):
        for sr,nm in((4,'slaby 4'),(6.5,'sredni 6,5'),(10,'dobry 10')):
            for pol in('moc','ulepsz'):
                N=4000;m=[0]*4;miej=kup=zo=0;W=[[0]*7 for _ in range(7)];j3=0
                for _ in range(N):
                    lv,z,k,w=bieg(sr,3,pol,nap);kup+=k;zo+=z;miej+=len(lv);j3+=any(v==3 for v in lv.values())
                    for v in lv.values():m[v]+=1
                    for a in range(7):
                        for b in range(7):W[a][b]+=w[a][b]
                print('naprawa' if nap else 'obecnie',nm,pol,'miejsc %.1f I %.1f II %.1f III %.1f ma cos III %.2f zakupow %.1f zostaje %.1f'%(miej/N,m[1]/N,m[2]/N,m[3]/N,j3/N,kup/N,zo/N))
        print('nowe rzeczy na polce wg rzadkosci 1..6 u kupca 1..7:',[[round(W[a][b]/N,2) for b in range(1,7)] for a in range(7)])
