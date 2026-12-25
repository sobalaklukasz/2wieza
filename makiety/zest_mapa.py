from PIL import Image, ImageDraw, ImageFont
import glob
N={'06':'Komiks','07':'Drzeworyt','08':'Tusz','09':'Plakat','10':'Lalki','11':'Proste kształty','12':'Stara kreskówka','13':'Manuskrypt'}
f=ImageFont.truetype('mk/Baloo.ttf',50); f.set_variation_by_axes([700])
P=sorted(glob.glob('/home/user/2wieza/probki/mapa/*.png')); w=760; g=24
for k in range(0,8,4):
    I=[(p.split('/')[-1][:2],Image.open(p).convert('RGB')) for p in P[k:k+4]]; print([i.size for _,i in I]); h=round(w*1.5)
    W=Image.new('RGB',(2*w+3*g,2*(h+84)+g),(16,13,46)); d=ImageDraw.Draw(W)
    for j,(n,i) in enumerate(I):
        x=g+(j%2)*(w+g); y=(j//2)*(h+84); d.text((x+8,y+46),f'{int(n)}. {N[n]}',font=f,fill=(255,217,138),anchor='lm'); W.paste(i.resize((w,h),Image.LANCZOS),(x,y+80))
    W.save(f'../mapa_style_{k//4+1}.jpg',quality=90); W.resize((W.width*6//10,W.height*6//10),Image.LANCZOS).save(f'chkm{k//4+1}.jpg')
