import numpy as np, cv2, os, sys, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F='../../g/'; W,H=880,1596
L=Image.open(F+'logo.webp').convert('RGBA'); LW,LH=1100,428; GR=[0,242,312,457,645,803,937,1100]
def logo(ile):
    o=Image.new('RGBA',(LW+120,LH+120)); lay=[L.crop((0,LH*n,LW,LH*(n+1))) for n in range(3)]
    def cie(a):
        r,g,b,al=a.split(); d=Image.merge('RGBA',[c.point(lambda v,k=k:int(v*.2+k*.8)) for c,k in zip((r,g,b),(10,8,32))]+[al]); return d
    x=GR[ile]; a0=cie(lay[0]); a0.paste(lay[0].crop((0,0,x,LH)),(0,0))
    ls=[a0]+([lay[1],lay[2]] if ile>3 else [cie(lay[1]),cie(lay[2])])
    for a in ls:
        s=Image.new('RGBA',o.size); m=Image.new('L',o.size); m.paste(a.getchannel('A'),(60,72)); m=m.filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*.75)); s.putalpha(m); o.alpha_composite(s); o.alpha_composite(a,(60,60))
    k=792/LW; return o.resize((round(o.width*k),round(o.height*k)),Image.LANCZOS)
def przycisk(im,plik,w,y,txt,sz,kol,cien,dy):
    p=Image.open(F+plik).convert('RGBA').resize((w,round(w/3.9)),Image.LANCZOS); x=(W-w)//2
    s=Image.new('RGBA',im.size); m=Image.new('L',im.size); m.paste(p.getchannel('A'),(x,y+14)); s.putalpha(m.filter(ImageFilter.GaussianBlur(8)).point(lambda v:int(v*.66))); im.alpha_composite(s); im.alpha_composite(p,(x,y))
    t=Image.open('ekr/kl/n%d.png'%(1 if sz>50 else 2)).convert('RGBA'); im.alpha_composite(t,((W-t.width)//2,y+p.height//2-58))
B=[(257,1290,24),(140,1200,0),(385,1310,0),(325,1370,0),(285,1290,0),(255,1395,0),(300,1245,0),(290,1320,0),(340,1295,0),(345,1430,0)]
def tlo(n,gora,dol,mn,srodek=0):
    a=cv2.imread('k_%d.png'%(550+n)); t,b,m=B[n]; a=a[m:-m or None,m:-m or None]; t-=m; b-=m; h,w=a.shape[:2]
    s=max(mn*880/w,min(1.12*880/w,(dol-gora)/(b-t))); a=cv2.resize(a,(round(w*s),round(h*s)),interpolation=cv2.INTER_AREA); h,w=a.shape[:2]
    y=round(gora-t*s+max(0,(dol-gora-(b-t)*s)/2)); x=(880-w)//2
    pg=max(6,int(t*s)-24); pd=max(6,int(h-b*s)-24); g=max(0,y); d=max(0,H-y-h)   # dokładane tło powstaje tylko z pustego paska przy krawędzi
    if g: q=cv2.copyMakeBorder(a[:pg],g,0,0,0,cv2.BORDER_REFLECT_101)[:g]; a=np.vstack([q,a])
    if d: q=cv2.copyMakeBorder(a[-pd:],0,d,0,0,cv2.BORDER_REFLECT_101)[pd:]; a=np.vstack([a,q])
    a=cv2.copyMakeBorder(a,0,0,max(0,x),max(0,880-w-x),cv2.BORDER_REFLECT_101); a=a[max(0,-y):max(0,-y)+H,max(0,-x):max(0,-x)+W]
    return Image.fromarray(a[...,::-1]).convert('RGBA')
os.makedirs('menu10',exist_ok=True); LG=logo(7); LP=logo(5); prz=[]
for n in range(10):
    ek=[]
    for lad in(0,1):
        im=tlo(n,360,1150,.97) if not lad else tlo(n,390,1500,1.0); lg=LP if lad else LG
        im.alpha_composite(lg,((W-lg.width)//2,max(0,188-lg.height//2+16)))
        if not lad: przycisk(im,'plyta_zloto_m.webp',580,1150,'Podróż',61,'#2a1709','#ffe9ab',2); przycisk(im,'plyta_drewno_m.webp',480,1324,'Szybka walka',47,'#f3ead2','#000000',4)
        ek.append(im.convert('RGB'))
    o=Image.new('RGB',(W*2+60,H+110),(24,22,30)); d=ImageDraw.Draw(o); f=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',52); d.text((20,20),'%d. '%(n+1)+NAZ[n] if 0 else '%d'%(n+1),font=f,fill='white'); f2=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',44); d.text((120,26),'menu',font=f2,fill='#c9c4d6'); d.text((W+60,26),'ładowanie',font=f2,fill='#c9c4d6')
    o.paste(ek[0],(0,110)); o.paste(ek[1],(W+60,110)); o.save('menu10/wariant_%02d.jpg'%(n+1),quality=90); prz.append(ek)
o=Image.new('RGB',(5*450+10,2*880),(24,22,30)); d=ImageDraw.Draw(o); f=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',44)
for n,e in enumerate(prz): x,y=10+n%5*450,n//5*880; o.paste(e[0].resize((440,798),Image.LANCZOS),(x,y+68)); d.text((x+6,y+8),str(n+1),font=f,fill='white')
o.save('menu10/wszystkie.jpg',quality=90)
o=Image.new('RGB',(5*450+10,2*880),(24,22,30))
for n,e in enumerate(prz): o.paste(e[1].resize((440,798),Image.LANCZOS),(10+n%5*450,n//5*880+68))
o.save('ark.png')
