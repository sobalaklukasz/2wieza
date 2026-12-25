from PIL import Image, ImageDraw, ImageFont
import glob
N={'14':'Linoryt','15':'Świecące farby','16':'Japoński','17':'Tarot','18':'Słowiański','19':'Jeden kolor'}
f=ImageFont.truetype('mk/Baloo.ttf',50); f.set_variation_by_axes([700])
P=sorted(glob.glob('/home/user/2wieza/probki/drzeworyt/*.png')); w=760; g=24; h=1140
for k,(a,b) in enumerate(((0,4),(4,6))):
    I=P[a:b]; W=Image.new('RGB',(2*w+3*g,(len(I)//2)*(h+84)+g),(16,13,46)); d=ImageDraw.Draw(W)
    for j,p in enumerate(I):
        n=p.split('/')[-1][:2]; x=g+(j%2)*(w+g); y=(j//2)*(h+84); d.text((x+8,y+46),f'{n}. {N[n]}',font=f,fill=(255,217,138),anchor='lm'); W.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),(x,y+80))
    W.save(f'../drzeworyt_{k+1}.jpg',quality=90); W.resize((W.width*6//10,W.height*6//10),Image.LANCZOS).save(f'chkd{k+1}.jpg')
