# wspolne dla magow ze zdjec: wycinanie z zielonego i rozowego tla, bez cv2
import numpy as np
from PIL import Image
P='../../'
def klucz(p,prog=45): # alpha + colour without the background's spill, for green and magenta
    s=np.array(Image.open(p).convert('RGB')).astype(float); b=np.median(s[:8].reshape(-1,3),0); mg=b[0]>128
    if mg: sp=np.minimum(s[...,0],s[...,2])-s[...,1]; al=1-np.clip((sp-60)/130,0,1); f=s.copy(); n=np.maximum(0,sp-20)*(al<.999); f[...,0]-=n; f[...,2]-=n
    else: r,g,bl=s[...,0],s[...,1],s[...,2]; al=1-np.clip((g-np.maximum(r,bl)-40)/150,0,1); f=s.copy(); f[...,1]=np.minimum(g,np.maximum(r,bl)+np.where(al<.999,0,12))
    f[al<.02]=0; return np.dstack([f.clip(0,255),al*255]).astype('uint8')
def bok(a): # measures: base, fists
    m=a[...,3]>128; ys,xs=np.where(m); o={}; o['bbox']=(xs.min(),ys.min(),xs.max(),ys.max())
    d=ys.max(); r=np.where(m[d-60 if a.shape[0]>800 else d-23])[0]; o['pod']=(r[0],r[-1],(r[0]+r[-1])/2,d)
    H=a.shape[0]; q=m[:int(H*.75)] ; ys,xs=np.where(q); l=xs.min(); rr=xs.max(); o['L']=(l,round(ys[xs<l+8*H/1254].mean(),1)); o['P']=(rr,round(ys[xs>rr-8*H/1254].mean(),1)); return o
