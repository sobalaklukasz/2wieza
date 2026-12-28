# głowy 14 postaci (10 dawnych bez zmian) i zapis do g/
from PIL import Image,ImageDraw
import numpy as np,shutil,sys
G='../../g/'
for n in 'mb_zaroslaw mz_zaroslaw mb_zaroslaw_b mb_zaroslaw_s1 mb_zaroslaw_s2 mb_zaroslaw_s3 mb_zaroslaw_s4 mb_sztormir mz_sztormir mb_sztormir_1 mb_sztormir_2 mb_sztormir_3 kudlacz kudlacz_a mb_neonidas mz_neonidas mb_rabislaw mz_rabislaw dr_1 dr_2 dr_3 dr_topor ek_kula'.split(): shutil.copy('mag4/'+n+'.webp',G+n+'.webp')
U={'zaroslaw':(-3,-1),'sztormir':(2,-17),'neonidas':(1,-11),'rabislaw':(11,-8)}; X={'zaroslaw':(202,100,206),'sztormir':(206,112,186),'neonidas':(196,84,212),'rabislaw':(200,92,206)}
st=Image.open(G+'ek_glowy.webp').convert('RGBA'); st=st.crop((0,0,1500,150)); W=Image.new('RGBA',(14*150,150),(0,0,0,0)); W.paste(st,(0,0))
for i,p in enumerate(U,10):
    b=Image.open('mag4/mb_'+p+'.webp').convert('RGBA'); z=Image.open('mag4/mz_'+p+'.webp').convert('RGBA'); b.alpha_composite(z,(270+U[p][0],250+U[p][1])); x,y,s=X[p]
    h=b.convert('RGBa').crop((x,y,x+s,y+s)).resize((450,450),Image.LANCZOS).convert('RGBA'); m=Image.new('L',(450,450),0); ImageDraw.Draw(m).ellipse((6,6,444,444),fill=255); a=np.array(h.split()[3]).astype(int)*np.array(m)//255; h.putalpha(Image.fromarray(a.astype('uint8'))); W.alpha_composite(h.convert('RGBa').resize((150,150),Image.LANCZOS).convert('RGBA'),(i*150,0))
W.save(G+'ek_glowy.webp',quality=90,method=6); B=Image.new('RGBA',W.size,(30,24,60,255)); B.alpha_composite(W); B.convert('RGB').save('glowy.png')
