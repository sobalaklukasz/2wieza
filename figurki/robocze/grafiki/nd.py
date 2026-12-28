# the few scipy.ndimage calls that tnij.py needs, in numpy (4-connected labels by run merging)
import numpy as np
from PIL import Image, ImageFilter
def label(m):
    m=np.asarray(m,bool); h,w=m.shape; par=[0]
    def f(i):
        while par[i]!=i: par[i]=par[par[i]]; i=par[i]
        return i
    out=np.zeros((h,w),np.int32); prev=[]
    for y in range(h):
        d=np.diff(np.r_[0,m[y].astype(np.int8),0]); st=np.flatnonzero(d==1); en=np.flatnonzero(d==-1); cur=[]; j=0
        for a,b in zip(st,en):
            n=0
            while j<len(prev) and prev[j][1]<=a: j+=1
            q=j
            while q<len(prev) and prev[q][0]<b:
                r=f(prev[q][2]); 
                if not n: n=r
                elif r!=n: par[max(n,r)]=min(n,r); n=min(n,r)
                q+=1
            if not n: par.append(len(par)); n=len(par)-1
            cur.append((a,b,n)); out[y,a:b]=n
        prev=cur
    ro=np.array([f(i) for i in range(len(par))]); u,inv=np.unique(ro,return_inverse=True); inv=inv.reshape(-1); return inv[out],len(u)-1
def sizes(l,k): return np.bincount(l.ravel(),minlength=k+1)[1:]
def find_objects(l):
    k=l.max(); ys,xs=np.nonzero(l); v=l[ys,xs]; a=np.full(k+1,10**9); b=np.zeros(k+1,int); c=a.copy(); d=b.copy(); np.minimum.at(a,v,ys); np.maximum.at(b,v,ys); np.minimum.at(c,v,xs); np.maximum.at(d,v,xs); return [(slice(a[i],b[i]+1),slice(c[i],d[i]+1)) for i in range(1,k+1)]
def _sh(m,f,fill):
    p=np.pad(m,1,constant_values=fill); return f(f(f(f(p[1:-1,1:-1],p[:-2,1:-1]),p[2:,1:-1]),p[1:-1,:-2]),p[1:-1,2:])
def binary_dilation(m,iterations=1):
    for _ in range(iterations): m=_sh(m,np.logical_or,False)
    return m
def binary_erosion(m,iterations=1):
    for _ in range(iterations): m=_sh(m,np.logical_and,False)
    return m
def binary_opening(m,iterations=1): return binary_dilation(binary_erosion(m,iterations),iterations)
def binary_fill_holes(m):
    p=np.pad(~m,1,constant_values=True); l,_=label(p); return ~(l==l[0,0])[1:-1,1:-1]
def gaussian_filter(a,s): return np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.GaussianBlur(s))).astype(float)/255
