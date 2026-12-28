exec(open('mA3.py',encoding='utf-8').read().split("if __name__=='__main__'")[0])
import os
# ciala i zeby dziewieciu postaci: to samo dopasowanie co u Kichota
L=[('drzemislawa',653,671),('blefomir',654,672),('mogilka',600,643),('pechoslaw',655,673),('zmarzlina',656,674),('glazimir',604,646),('lunetta',605,647),('bulgot',607,648),('dukata',657,675)]
def kl(p,limonka):
    if not limonka: return klucz3(p)
    s=np.array(Image.open(p).convert('RGB')).astype(float); d=np.sqrt(((s-s[5,5])**2).sum(2)); al=np.clip((d-60)/70,0,1); f=s.copy(); m=al<.98; f[m,1]=np.minimum(f[m,1],np.maximum(f[m,0],f[m,2])+20); a=np.dstack([f,al*255]).clip(0,255).astype('uint8'); a[al<.02]=0; return a
def dop(a,wz): # drobne przesuniecie wzgledem obrazka z rozdzkami, po podstawce i kapeluszu
    ga=cv2.cvtColor(flat(a),cv2.COLOR_RGB2GRAY).astype('float32'); gb=cv2.cvtColor(flat(wz),cv2.COLOR_RGB2GRAY).astype('float32'); m=np.zeros_like(ga); m[int(.62*1254):]=1; m[:int(.3*1254)]=1
    (dx,dy),r=cv2.phaseCorrelate(ga*m,gb*m); return dx,dy,r
def flat(a): al=a[...,3:]/255.; return (a[...,:3]*al+128*(1-al)).astype('uint8')
T=np.load('mA_T.npy'); ark=[]
UB=poly([(277,259),(286,256.5),(316,256.5),(325,260),(325,279),(318,284),(286,284),(277,280)],1.0)
for n,z,b in L:
    a=kl(f'k_{b}.png',n=='bulgot'); w=kl(f'k_{z}.png',n=='bulgot'); d=dop(a,w); T2=T.copy(); T2[:,2]+=T[:,:2]@np.array(d[:2]) if d[2]>.05 and abs(d[0])+abs(d[1])<14 else 0
    A=cv2.warpAffine(pm(a),T2,(609,487),flags=cv2.INTER_AREA); Z_=cv2.warpAffine(pm(w),T,(609,487),flags=cv2.INTER_AREA)
    upm(A).save(G+f'mb_{n}.webp',quality=88,alpha_quality=95,method=6); upm(Z_*(UB*(1-PAS))[...,None]).crop((270,250,332,290)).save(G+f'mz_{n}.webp',quality=90,method=6)
    t=np.zeros((487,609,4),'float32'); R=lambda f:pm(np.array(Image.open(G+f+'.webp').convert('RGBA')))
    t=nad(t,R('mn_p_piorun')); t=nad(t,R('mn_l_ogien')); t=nad(t,A); t=nad(t,R('mn_u_zimno')); zz=np.zeros_like(t); zz[250:290,270:332]=R(f'mz_{n}'); t=nad(t,zz); ark.append(tl(t)); print(n,[round(float(v),2) for v in d],os.path.getsize(G+f'mb_{n}.webp')//1024)
o=np.vstack([np.hstack([x[60:480,60:550] for x in ark[i:i+3]]) for i in (0,3,6)]); Image.fromarray(o).save('tw4.png')
