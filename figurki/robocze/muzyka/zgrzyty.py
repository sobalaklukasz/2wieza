import utwory, silnik, numpy as np, sys
from collections import Counter
BEZ={'beben','bebenek','taiko','obrecz','klocek','grzech','tambur','klask','pstryk','miotla','dzwonki','kropla','serce','talerz','burdon'}
KR={'pizz','marimba','kalimba','lutnia','spicc','cymbaly'}
silnik.nuta=lambda n,m,d,v: np.zeros((1,2),np.float32)
N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
for f in utwory.WSZYSTKIE:
    ev=[]
    def graj(s,tor,b,m,dl,v=.7,ev=ev):
        i=s.sciezki[tor]['i']
        if i not in BEZ: ev.append((b,b+(min(dl+.3,1) if i in KR else dl+.2 if i not in('harfa','czelesta','pozytywka','szklo','dzwon') else dl+1),int(m),tor,v))
    old=utwory.Utwor.graj; utwory.Utwor.graj=graj; u=f(); utwory.Utwor.graj=old
    ev.sort(); z=Counter()
    for i,a in enumerate(ev):
        for b in ev[i+1:]:
            if b[0]>=a[1]: break
            ov=min(a[1],b[1])-b[0]; iv=abs(a[2]-b[2])
            if a[3]==b[3] and a[3] in('pozytywka','harfa','czelesta','kalimba'): continue
            if iv%12 in(1,11) and iv<26 and ov>=.6:
                t=int(b[0]//u.takt); z[(t,round(b[0]%u.takt,2),a[3]+' '+N[a[2]%12]+str(a[2]//12-1),b[3]+' '+N[b[2]%12]+str(b[2]//12-1),iv)]+=1
    print('==',u.nazwa,len(z)); 
    for k in sorted(z)[:26]: print('  ',k)
