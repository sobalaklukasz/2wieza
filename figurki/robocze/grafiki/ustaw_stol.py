import sys,os,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
G='../../'; import ustaw_menu as U
f=U.arkusz(G+'robocze/menu/figurki_plastik.webp'); K=Image.open(G+'g/sk_kosci.webp').convert('RGBA'); sc=lambda n:K.crop((n*200,0,n*200+200,200))
OG,PI,NA,ZI,WO,TR,SW,SM,ZE,WI=range(10)
S=4
def kosc(o,cx,cy,a,yaw,gora,lewa,prawa,sw): # cx,cy: środek kostki na stole; a: krawędź; sw: jasność lewej i prawej ścianki. Prawdziwy sześcian w perspektywie
    y=np.radians(yaw); p=np.radians(34); D=9.
    def rz(v):
        X=v[0]*np.cos(y)-v[1]*np.sin(y); Y=v[0]*np.sin(y)+v[1]*np.cos(y); Z=v[2]-.5
        u=Z*np.cos(p)+Y*np.sin(p); g=D+Y*np.cos(p)-Z*np.sin(p); return np.array([X*D/g,-u*D/g])
    r=int(a*1.6); w=Image.new('RGBA',(2*r*S,2*r*S)); P=lambda v:tuple((rz(v)*a+r)*S); h=.5
    sciany=[(gora,[(-h,h,1),(h,h,1),(h,-h,1),(-h,-h,1)],1.06)]
    R=[(-h,-h),(h,-h),(h,h),(-h,h)]; boki=[]
    for k in range(4): # widać te dwie ścianki, które są zwrócone do patrzącego
        a1,b1=R[k],R[(k+1)%4]; mx,my=(a1[0]+b1[0])/2,(a1[1]+b1[1])/2; ny=mx*np.sin(y)+my*np.cos(y); nx=mx*np.cos(y)-my*np.sin(y)
        if ny<-.02: boki.append((nx,[(*a1,1),(*b1,1),(*b1,0),(*a1,0)]))
    boki.sort(key=lambda q:q[0]); A,B=boki[0][1],boki[1][1]
    sciany+=[(lewa,A,sw[0]),(prawa,B,sw[1])]
    for n,q,j in sciany:
        q=[P(v) for v in q]; m=Image.new('L',w.size,0); ImageDraw.Draw(m).polygon(q,fill=255); t=sc(n); ar=np.asarray(t).astype(float)
        drew=np.array([196,142,88.]); al=ar[...,3:]/255; ar[...,:3]=ar[...,:3]*al+drew*(1-al); ar[...,:3]=(ar[...,:3]*j*np.array([1.03,.98,.9])).clip(0,255); ar[...,3]=255; t=Image.fromarray(ar.astype('uint8'),'RGBA')
        M=[];b=[]
        for (X,Y),(s,z) in zip(q,[(6,6),(194,6),(194,194),(6,194)]): M+=[[X,Y,1,0,0,0,-s*X,-s*Y],[0,0,0,X,Y,1,-z*X,-z*Y]]; b+=[s,z]
        w.paste(t.transform(w.size,Image.PERSPECTIVE,np.linalg.solve(np.array(M,float),np.array(b,float)),Image.BICUBIC),(0,0),m)
    al=w.split()[3]; al=al.filter(ImageFilter.GaussianBlur(a*S*.035)).point(lambda v:max(0,min(255,(v-128)*12+128))) # lekko starte rogi
    w=w.filter(ImageFilter.GaussianBlur(S*.35)); w.putalpha(al); w=w.resize((2*r,2*r),Image.LANCZOS)
    c=Image.new('L',o.size,0); d=ImageDraw.Draw(c); q=[rz(v)*a+(cx,cy) for v in [(-h,-h,0),(h,-h,0),(h,h,0),(-h,h,0)]]; d.polygon([tuple(v+(-a*.13,a*.03)) for v in q],fill=235); c=c.filter(ImageFilter.GaussianBlur(a*.09)); o.paste((5,5,14),(0,0),c)
    pos=(cx-r,cy-r); e=Image.new('L',o.size,0); e.paste(w.split()[3],pos); e=e.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7)).point(lambda v:int(v*.8)); o.paste((16,10,20),(0,0),e); o.paste(w,pos,w)
def zeton(o,cx,cy,r,n,kat=0,ile=1): # żeton leżący na stole: koło z perspektywy (taki sam kąt jak kostki), złota obręcz, grubość, ikona żywiołu z kostki; ile: stosik
    k=.58; G=int(r*.24); R=r*S
    c=Image.new('L',o.size,0); ImageDraw.Draw(c).ellipse([cx-r*1.16,cy-r*k*.95,cx+r*1.02,cy+r*k*1.3],fill=225); o.paste((5,5,14),(0,0),c.filter(ImageFilter.GaussianBlur(4)))
    t=sc(n).crop((22,22,178,178)).resize((2*R,2*R),Image.LANCZOS).rotate(kat,Image.BICUBIC,expand=False); z=Image.new('RGBA',(2*R,2*R)); d=ImageDraw.Draw(z)
    bok=sc(n).resize((1,1),Image.BOX).getpixel((0,0))[:3]; d.ellipse([0,0,2*R-1,2*R-1],fill=(214,156,62,255)); d.ellipse([R*.07]*2+[R*1.93]*2,fill=(120,74,26,255)); m=Image.new('L',z.size,0); ImageDraw.Draw(m).ellipse([R*.13]*2+[R*1.87]*2,fill=255)
    tl=Image.new('RGBA',z.size,(*bok,255)); tl.alpha_composite(t); z.paste(tl,(0,0),m); gr=Image.linear_gradient('L').resize(z.size).point(lambda v:int(70*v/255)); ci=Image.new('RGBA',z.size,(8,6,20,255)); ci.putalpha(Image.fromarray((np.asarray(gr)*(np.asarray(z.split()[3])/255)).astype('uint8'))); z.alpha_composite(ci)
    z=z.resize((2*R,int(2*R*k)),Image.LANCZOS); h=z.height
    for q in range(ile):
        w=Image.new('RGBA',(2*R+8*S,h+(G+8)*S)); e=ImageDraw.Draw(w); x0=4*S; e.ellipse([x0-5,4*S-5+G*S,x0+2*R+5,4*S+h+5+G*S],fill=(14,9,18,255)); e.rectangle([x0-5,4*S+h//2,x0+2*R+5,4*S+h//2+G*S],fill=(14,9,18,255)); e.ellipse([x0-5,4*S-5,x0+2*R+5,4*S+h+5],fill=(14,9,18,255))
        for g in range(G*S,0,-1): e.ellipse([x0,4*S+g,x0+2*R,4*S+h+g],fill=(128,80,30,255) if g>G*S*.45 else (176,120,46,255))
        w.alpha_composite(z,(x0,4*S)); w=w.resize((w.width//S,w.height//S),Image.LANCZOS); dx=[0,2,-1][q%3]; o.paste(w,(int(cx-w.width/2+dx),int(cy-r*k-4-q*(G+1))),w)
o=Image.open(U.M+'menu5_kafelki.webp').convert('RGB')
for a in [(300,505,19,TR,12,1),(262,531,20,ZE,-14,2),(430,540,0,0,0,0),(425,486,18,SW,8,2),(540,484,18,SM,-10,1),(668,549,0,0,0,0),(658,527,19,NA,10,1),(667,488,17,ZI,-8,2),(436,526,20,WI,-12,1),
          (566,868,23,OG,-10,3),(624,884,23,WO,14,1),(662,856,0,0,0,0)]:
    if a[2]: zeton(o,*a)
kosc(o,366,517,64,27,OG,ZI,PI,(.66,.9)); kosc(o,598,503,64,-33,WO,NA,WI,(.66,.92))
for n,x,y,h,c in [('grzyb',387,684,130,1),('komisja',758,690,152,-1),('mag',592,752,160,1),('krolzab',419,832,106,1),('lis',770,852,158,-1)]: U.postaw(o,U.plastik(f[n]),x,y,h,c)
o.save('menu_stol.png')
