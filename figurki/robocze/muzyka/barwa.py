import numpy as np
from silnik import SR, glosnosc
P=[(35,80),(80,160),(160,320),(320,640),(640,1250),(1250,2500),(2500,5000),(5000,10000)]
print('pasma', P)
for i in range(1,11):
    y=np.load(f'wav/{i}.npy'); X=np.abs(np.fft.rfft(y.mean(1)))**2; f=np.fft.rfftfreq(len(y),1/SR); e=[10*np.log10(X[(f>=a)&(f<b)].sum()) for a,b in P]; m=max(e)
    k=len(y)//12; g=[glosnosc(y[j*k:(j+1)*k]) for j in range(12)]; st=20*np.log10((np.std(y[:,0]-y[:,1])+1e-9)/(np.std(y[:,0]+y[:,1])))
    print(i,' '.join('%4.0f'%(q-m) for q in e),'| czas',' '.join('%.0f'%q for q in g),'| bok %.0f'%st)
