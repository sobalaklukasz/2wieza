exec(open('mA.py').read())
import os
T=np.load('mA_T.npy'); C=(609,487); SS=4
Tb=T*1.0; Tb[:,:]=T*SS; Tb[:,2]=T[:,2]*SS+(SS-1)/2
def war(a): # nadprobkowanie z mnozeniem przez alfe
    f=a.astype('float32'); f[...,:3]*=f[...,3:]/255; b=cv2.warpAffine(f,Tb.astype('float32'),(609*SS,487*SS),flags=cv2.INTER_CUBIC); b=cv2.resize(b.clip(0,255),C,interpolation=cv2.INTER_AREA); al=np.maximum(b[...,3:],1e-3); b[...,:3]=b[...,:3]*255/al; return b.clip(0,255)
n=war(N)
def poly(p,bl=.7): m=np.zeros((487*4,609*4),'uint8'); cv2.fillPoly(m,[np.int32(np.array(p)*4)],255); m=cv2.resize(m,C,interpolation=cv2.INTER_AREA).astype('float32')/255; return cv2.GaussianBlur(m,(0,0),bl) if bl else m
if __name__=='__main__':
    def fl(a): al=a[...,3:]/255.; return (a[...,:3]*al+np.array([90,130,90])*(1-al)).astype('uint8')
    o=np.array(cialo).astype(float); b=np.hstack([cv2.resize(fl(x)[230:350,160:450],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC) for x in (o,)]+[]); b2=cv2.resize(fl(n)[230:350,160:450],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)
    v=np.vstack([b,b2]).copy()
    for y in (0,480):
        for i in range(0,290,20): cv2.line(v,(i*4,y),(i*4,y+(12 if i%100 else 30)),(255,255,0),1); 
        for j in range(0,120,10): cv2.line(v,(0,y+j*4),(12,y+j*4),(255,255,0),1); cv2.putText(v,str(230+j),(14,y+j*4+4),0,.35,(255,255,0),1)
        for i in range(0,290,20): cv2.putText(v,str(160+i),(i*4,y+24),0,.35,(255,255,0),1)
    Image.fromarray(v).save('ark.png')
