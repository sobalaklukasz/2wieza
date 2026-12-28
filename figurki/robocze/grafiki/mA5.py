exec(open('mA3.py',encoding='utf-8').read().split("if __name__=='__main__'")[0])
import glob,os
def zap(a,n): upm(a).save(G+n+'.webp',quality=92,alpha_quality=100,method=6)
zap(zloz(cialo),'ma_cialo'); zap(zeby(),'ma_zeby')
for f in glob.glob(G+'kap_*.webp'): k=os.path.basename(f)[4:-5]; zap(zloz(Image.open(f).convert('RGBA')),'kn_'+k)
cz={'u':[],'l':[],'p':[]}; bb=[]
for h in 'ulp':
    fn=(lambda k:ustna(k)) if h=='u' else (lambda k,h=h:reka(h,k)); e=fn('pusta')[...,3]
    for f in glob.glob(G+f'mr_{h}_*.webp'):
        k=os.path.basename(f)[5:-5]; a=fn(k); zap(a,f'mn_{h}_{k}'); al=a[...,3]; ys,xs=np.where(al>40); bb.append((xs.min(),ys.min(),xs.max(),ys.max()))
        if k!='pusta': d=np.clip(al-e,0,255)>120; y,x=np.where(d); cz[h].append((x.mean(),y.mean()))
b=np.array(bb); print('zasieg',b[:,0].min(),b[:,1].min(),b[:,2].max(),b[:,3].max())
for h in 'ulp': m=np.median(np.array(cz[h]),0); print(h,m,'CZUB',round((m[0]-302.4)*.3,1),round((413.2-m[1])*.3,1))
print(sum(os.path.getsize(f) for p in ('ma_','kn_','mn_') for f in glob.glob(G+p+'*'))//1024,'KB')
