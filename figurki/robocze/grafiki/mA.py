import cv2,numpy as np
from PIL import Image
G='../../g/'
exec(open('mag6.py',encoding='utf-8').read().split("L=[Image")[0])
cialo=Image.open(G+'mag_cialo.webp').convert('RGBA')
def klucz3(p):
    a=np.array(Image.open(p).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; al=1-np.clip((g-np.maximum(r,b)-40)/150,0,1); g2=np.minimum(g,np.maximum(r,b)+np.where(al<.999,0,12)); f=np.dstack([r,g2,b,al*255]); f[al<.02]=0; return f.clip(0,255).astype('uint8')
N=klucz3('k_578.png')
