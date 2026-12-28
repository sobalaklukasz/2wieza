from PIL import Image, ImageDraw
G='../../g/'
ids='kichot drzemislawa blefomir mogilka pechoslaw zmarzlina glazimir lunetta bulgot dukata'.split()
X0,Y0,S=202,112,206
W=Image.new('RGBA',(10*150,150),(0,0,0,0))
for i,p in enumerate(ids):
    b=Image.open(G+('ma_cialo' if p=='kichot' else 'mb_'+p)+'.webp').convert('RGBA')
    z=Image.open(G+('ma_zeby' if p=='kichot' else 'mz_'+p)+'.webp').convert('RGBA')
    b.alpha_composite(z,(0,0) if p=='kichot' else (270,250))
    h=b.crop((X0,Y0,X0+S,Y0+S)).resize((150*3,150*3),Image.LANCZOS)
    m=Image.new('L',(450,450),0); ImageDraw.Draw(m).ellipse((6,6,444,444),fill=255)
    t=Image.new('RGBA',(450,450),(0,0,0,0)); t.paste(h,(0,0),m)
    # zachowaj alfa figurki
    import numpy as np
    a=np.array(h.split()[3]).astype(int)*np.array(m)//255; h.putalpha(Image.fromarray(a.astype('uint8')))
    W.alpha_composite(h.resize((150,150),Image.LANCZOS),(i*150,0))
W.save(G+'ek_glowy.webp',quality=88,method=6)
B=Image.new('RGBA',W.size,(30,24,60,255)); B.alpha_composite(W); B.convert('RGB').save('glowy.png')
