from pix import *
A,B,C,Fi,G=[Image.open(f'art/o{n}.png').convert('RGB') for n in 'ABCFG']
P64=pal([A,B,Fi],88); P40=pal([A,Fi],40)
def rounded(i,r):
    m=Image.new('L',i.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,i.width-1,i.height-1),r,fill=255); return m
def sheet(items,cols,name,title,cw,ch,cap=70,gap=36,r=40):
    rows=(len(items)+cols-1)//cols; W=Image.new('RGB',(gap+cols*(cw+gap),150+rows*(ch+cap+gap)),(16,13,46)); d=ImageDraw.Draw(W)
    d.text((W.width/2,78),title,font=font(64),fill=(255,217,138),anchor='mm')
    for k,(t,i) in enumerate(items):
        x=gap+(k%cols)*(cw+gap); y=150+(k//cols)*(ch+cap+gap); d.text((x+cw/2,y+cap/2-4),t,font=font(40),fill=(241,237,255),anchor='mm')
        i=i.crop((0,0,min(cw,i.width),min(ch,i.height)));i=i if i.size==(cw,ch) else i.resize((cw,ch)); W.paste(i,(x,y+cap),rounded(i,r))
    W.save(name); print(name,W.size)
fine=lambda i:pixel(i,2,P64,6,60)
sheet([('A. Mag',fine(A)),('B. Różdżki',fine(B)),('C. Podgląd strzału',fine(C))],3,'../ekran_run.png','Gdzie wkładasz runy: 3 pomysły',780,1688)

def nightly(i):
    a=np.asarray(i).astype(float)/255; v=a.max(2)-a.min(2)*.3; m=np.clip((v-.42)/.2,0,1)[...,None]
    d=a*np.array([.42,.46,.72])+np.array([.01,.0,.05]); return Image.fromarray(np.clip((d*(1-m)+np.clip(a*1.12,0,1)*m)*255,0,255).astype('uint8'))
night=nightly(G); rich=grade(Fi,(1.04,1.04,1.06),(-6,-6,-2),1.35,1.22); warm=grade(Fi,(1.16,.92,.86),(26,4,10),1.1,1.02); past=grade(Fi,(.8,.8,.82),(62,58,66),.92,.95)
N=pal([night],72); Wm=pal([warm],72); Pa=pal([past],72)
sheet([('1. Gładki',Fi),('2. Drobny piksel',pixel(Fi,2,P64,6,60)),('3. Średni piksel',pixel(Fi,3,P64,8,90)),('4. Większy piksel',pixel(Fi,4,P40,12,110)),('5. Nocny, świecący',pixel(night,2,N,8,80)),('6. Ciepły zachód',pixel(warm,2,Wm,6,60)),('7. Pastelowy',pixel(past,2,Pa,6,60)),('8. Mocne kolory',pixel(rich,2,pal([rich],80),6,130))],2,'../style_proby.png','Ten sam obrazek, 8 stylów',780,780)
for n in ('ekran_run','style_proby'):
    i=Image.open(f'../{n}.png'); i.resize((i.width*45//100,i.height*45//100),Image.LANCZOS).save(f'chk_{n}.png')
