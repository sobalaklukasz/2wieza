src=open('menu10.py',encoding='utf-8').read(); exec(src.split("B=[(257")[0])
os.makedirs('menu13',exist_ok=True); LG=logo(7); LP=logo(5); prz=[]
f=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',44); f2=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',30)
NA=['1. Rzut przy ognisku','2. Figurki na planszy','3. Mag siedzi na kości']
for i,n in enumerate((614,615,616)):
    a=Image.open('k_%d.png'%n).convert('RGB').resize((880,1907),Image.LANCZOS); a.resize((846,1832),Image.LANCZOS).save('menu13/tlo_%d.png'%(i+1)); ek=[]
    for lad in (0,1):
        im=a.crop((0,184,880,184+H)).convert('RGBA'); lg=LP if lad else LG
        im.alpha_composite(lg,((W-lg.width)//2,max(0,188-lg.height//2+4)))
        if not lad: przycisk(im,'plyta_zloto_m.webp',580,1150,'Podróż',61,'#2a1709','#ffe9ab',2); przycisk(im,'plyta_drewno_m.webp',480,1323,'Szybka walka',47,'#f3ead2','#000000',4)
        ek.append(im.convert('RGB'))
    ek[0].save('menu13/menu_%d.jpg'%(i+1),quality=93); prz.append(ek)
    o=Image.new('RGB',(W*2+60,H+90),(24,22,30)); d=ImageDraw.Draw(o); d.text((20,16),NA[i]+': menu',font=f,fill='white'); d.text((W+70,16),'ładowanie',font=f,fill='white'); o.paste(ek[0],(0,90)); o.paste(ek[1],(W+60,90)); o.save('menu13/wariant_%d.jpg'%(i+1),quality=92)
o=Image.new('RGB',(3*600+20,1160),(24,22,30)); d=ImageDraw.Draw(o)
for i,e in enumerate(prz): o.paste(e[0].resize((590,1070),Image.LANCZOS),(10+i*600,74)); d.text((20+i*600,10),NA[i],font=f,fill='white')
o.save('menu13/wszystkie.jpg',quality=92)
