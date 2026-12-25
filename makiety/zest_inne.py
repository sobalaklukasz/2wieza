from PIL import Image, ImageDraw, ImageFont
import glob
N={'20':'Mieszanka','21':'Witraż','22':'Gobelin','23':'Teatr cieni','24':'Olej','25':'Kreda','26':'Okładka z lat 80.','27':'Figurki'}
f=ImageFont.truetype('mk/Baloo.ttf',50); f.set_variation_by_axes([700])
P=sorted(glob.glob('/home/user/2wieza/probki/inne/*.png')); w=760; g=24; h=1140
for k,(a,b) in enumerate(((0,4),(4,8))):
    I=P[a:b]; W=Image.new('RGB',(2*w+3*g,(len(I)//2)*(h+84)+g),(16,13,46)); d=ImageDraw.Draw(W)
    for j,p in enumerate(I):
        n=p.split('/')[-1][:2]; x=g+(j%2)*(w+g); y=(j//2)*(h+84); d.text((x+8,y+46),f'{n}. {N[n]}',font=f,fill=(255,217,138),anchor='lm'); W.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),(x,y+80))
    W.save(f'../inne_style_{k+1}.jpg',quality=90); W.resize((W.width*6//10,W.height*6//10),Image.LANCZOS).save(f'chki{k+1}.jpg')
