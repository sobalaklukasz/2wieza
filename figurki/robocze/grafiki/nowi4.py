# Ciała, zęby i głowy czterech nowych magów: ta sama skala i te same dłonie co u postaci z mB2.py, bez cv2.
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from pom4 import klucz,P
A=.34128; W,H=609,487   # 1254 -> 609 x 487, z pary 673_pechoslaw / mb_pechoslaw
# id: (z różdżkami, bez różdżek, usta w obrazku bez różdżek: środek x, y w pikselach 1254)
L={'zaroslaw':(701,731),'sztormir':(757,764),'neonidas':(748,747),'neonidasb':(717,737),'rabislaw':(752,758)}
def pm(a): a=a.astype('float32').copy(); a[...,:3]*=a[...,3:]/255; return a
def upm(a): b=a.copy(); al=np.maximum(b[...,3:],1e-3); b[...,:3]=b[...,:3]*255/al; b[a[...,3]<1]=0; return Image.fromarray(b.clip(0,255).astype('uint8'),'RGBA')
def war(a,sx,sy,tx,ty): # x' = sx*x+tx ; premultiplied, supersampled down
    i=Image.fromarray(a,'RGBA').convert('RGBa'); s=4; o=i.transform((W*s,H*s),Image.AFFINE,(1/(sx*s),0,-tx/sx,0,1/(sy*s),-ty/sy),Image.BICUBIC); return np.array(o.resize((W,H),Image.BOX)).astype('float32')
def nad(d,s): return s+d*(1-s[...,3:]/255)
if __name__=='__main__':
    print('skala wzoru',(421-178)/(975-263),(386-210)/(869-362),(465-112)/(1138-105))
import math
SY=.34172; TX,TY=88.24,76.1; Y1=352.
# per figure: extra shift down so the fists meet the wands, mouth in the 1254 picture (x, y between the rows of teeth), half width of the teeth, base width, base bottom
D={'zaroslaw':(731,0,612,565,18,536,1185),'sztormir':(764,6,627,501,22,553,1182),'neonidas':(747,0,622,535,21,555,1182),'neonidasb':(737,0,622,496,22,573,1228),'rabislaw':(758,0,652,545,17,520,1172)}
def prob(a,X,Y): # bilinear
    x0=np.floor(X).astype(int); y0=np.floor(Y).astype(int); fx=(X-x0)[...,None]; fy=(Y-y0)[...,None]; h,w=a.shape[:2]
    g=lambda x,y:np.where(((x>=0)&(x<w)&(y>=0)&(y<h))[...,None],a[y.clip(0,h-1),x.clip(0,w-1)],0)
    return (g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy
def bez_zieleni(b): # zielonkawe od tła włoski na bokach brody Żarosława dostają kolor brody
    r,g=b[210:320,215:380,0],b[210:320,215:380,1]; q=np.clip((g-.68*r)/(.12*r+1),0,1)*(b[210:320,215:380,2]<.55*g)*(b[210:320,215:380,3]>8)*(np.abs(np.arange(215,380)-297)>44); g+=(np.minimum(g,.56*r)-g)*q; r+=q*r*.12
def cialo(n):
    z,dy,mx,my,_,bw,bd=D[n]; a=pm(klucz('k_%d.png'%z)); s=4; yy,xx=np.mgrid[0:H*s,0:W*s].astype('float32'); yy=(yy+.5)/s; xx=(xx+.5)/s
    ty=TY+dy; y1=(Y1-ty)/SY; f=(465.5-Y1)/((bd-y1)*SY); Y=np.where(yy<=Y1,(yy-ty)/SY,y1+(yy-Y1)/(SY*f))
    t=np.clip((yy-392)/34,0,1); t=t*t*(3-2*t); kx=1+t*(min(1,517/bw)-1); X=298+(xx-298)/kx; X=(X-TX)/A; b=prob(a,X-.5,Y-.5); b=b.reshape(H,s,W,s,4).mean((1,3)); print(n,'nogi x',round(f,3))
    if n=='zaroslaw': bez_zieleni(b)
    return b
def usta(n):
    z,dy,mx,my,hw,_,_=D[n]; return mx*A+TX,my*SY+TY+dy,hw
def zeby(b,n): # the mouth without a thin band: the stick lies between the rows of teeth
    x,y,hw=usta(n); yy,xx=np.mgrid[0:H,0:W].astype('float32'); el=np.clip((1-np.sqrt(((xx-x)/(hw+1.5))**2+((yy-y)/9.5)**2))*7+.5,0,1); pas=np.clip(3.4-np.abs(yy-y-.012*(xx-x)),0,1); return b*(el*(1-pas))[...,None]
def R(f): return pm(np.array(Image.open(P+'g/'+f+'.webp').convert('RGBA')))
def na(d,f,x,y): z=np.zeros_like(d); i=R(f); x,y=round(x),round(y); z[y:y+i.shape[0],x:x+i.shape[1]]=i; return nad(d,z)
if __name__=='__main__':
    import os; os.makedirs('mag4',exist_ok=True); ark=[]; tab={}
    for n in D:
        b=cialo(n); x,y,hw=usta(n); dx,dy=round(x-300),round(y-270); tab[n]=[dx,dy]; z=zeby(b,n)
        upm(b).save('mag4/mb_%s.webp'%n,quality=88,alpha_quality=95,method=6); upm(z).crop((270+dx,250+dy,332+dx,290+dy)).save('mag4/mz_%s.webp'%n,quality=90,method=6)
        t=np.zeros((H,W,4),'float32'); t=na(t,'mn_p_piorun',394,176); t=na(t,'mn_l_ogien',47,162); t=nad(t,b); t=na(t,'mn_u_zimno',233+dx,235+dy); t=nad(t,z); ark.append(t)
    print('usta',tab)
    k=np.zeros((H,W,4),'float32'); k=na(k,'mn_p_piorun',394,176); k=na(k,'mn_l_ogien',47,162); k=nad(k,R('mb_pechoslaw')); k=na(k,'mn_u_zimno',233,235); k=na(k,'mz_pechoslaw',270,250); ark.append(k)
    c=[Image.fromarray((q[...,:3]+np.array((70,84,96))*(1-q[...,3:]/255)).clip(0,255).astype('uint8')) for q in ark]
    o=Image.new('RGB',(1827,1700)); 
    for i,q in enumerate(c): o.paste(q,(i%3*609,i//3*487)); o.paste(q.crop((215,205,415,315)).resize((609//2,167),Image.LANCZOS),(i%6*304,990)); o.paste(q.crop((160,280,300,360)).resize((304,174),Image.LANCZOS),(i%6*304,1170)); o.paste(q.crop((300,280,440,360)).resize((304,174),Image.LANCZOS),(i%6*304,1350))
    o.save('ark.png')
