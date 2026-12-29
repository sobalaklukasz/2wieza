# otoczenie229.py ORYGINALY FOLDER_G: skala pod wielka ruina z mapy gwiazd (unosi sie teraz na niebie) i drzewo z cmentarza bez zwisajacego sznura
from PIL import Image
import math,sys
O,G=sys.argv[1],sys.argv[2]
w=Image.open(O+'/ar_gwiazdy_0.webp').convert('RGBA'); k=Image.open(G+'/ar_klif.webp').convert('RGBA'); W,H=w.size; D=135
o=Image.new('RGBA',(W,H+D)); base=H-26; K=k.height
for x in range(W):
    u=(x-14)/(W-28)
    if not 0<u<1: continue
    d=26+D*(math.sin(math.pi*u)**.62)*(.86+.1*math.sin(u*9.4+1)+.05*math.sin(u*23))
    d=min(d,D+24); c=k.crop(((x*1)%k.width,max(0,int(K-d)),(x*1)%k.width+1,K)); o.paste(c,(x,int(base+d)-c.height))
o.alpha_composite(w,(0,0)); b=o.getbbox(); o=o.crop((0,0,W,b[3])); o.save(G+'/ar_gwiazdy_0.webp',quality=88,method=6); print(o.size)
t=Image.open(O+'/l_d6.webp').convert('RGBA'); p=t.load()
for y in range(146,t.height):
    for x in range(301,336):
        if y<330: r,g,b_,a=p[x,y]; p[x,y]=(r,g,b_,int(a*max(0,1-(y-145)/3)))
for y in range(106,150): # owiniety sznur dostaje kolor kory
    for x in range(302,335):
        r,g,b_,a=p[x,y]; l=(r+g+b_)/3
        if g>b_+14 or l>120: l=l*.5+12; p[x,y]=(int(l*1.06),int(l*.98),int(l*.98),a)
t.save(G+'/cmentarz/l_d6.webp',quality=90,method=6)
