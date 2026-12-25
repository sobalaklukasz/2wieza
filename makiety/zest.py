from PIL import Image, ImageDraw, ImageFont
import glob
N={'1':'Mroczna baśń','2':'Groteska','3':'Brudna kreska','4':'Malowany','5':'Cienie','6':'Komiks'}
f=ImageFont.truetype('mk/Baloo.ttf',54); f.set_variation_by_axes([700])
P=sorted(glob.glob('/home/user/2wieza/probki/[1-6]_*.png')); w=1000
def sheet(ps,out):
    I=[Image.open(p).convert('RGB') for p in ps]; I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I]
    H=sum(i.height+100 for i in I)+20; W=Image.new('RGB',(w+40,H),(16,13,46)); d=ImageDraw.Draw(W); y=0
    for p,i in zip(ps,I):
        n=p.split('/')[-1][0]; d.text((30,y+54),f'{n}. {N[n]}',font=f,fill=(255,217,138),anchor='lm'); W.paste(i,(20,y+92)); y+=i.height+100
    W.save(out,quality=92); return W
A=sheet(P[:3],'../style16_1-3.jpg'); B=sheet(P[3:],'../style16_4-6.jpg'); print([Image.open(p).size for p in P],A.size)
