# podgląd: wszystkie stany czterech magów z różdżkami, tak jak rysuje je gra
from PIL import Image
G='../../g/'; I=lambda n:Image.open(G+n+'.webp').convert('RGBA')
import re; USTA=eval(re.search(r"const USTA = (\{.*?\});",open('../../magowie.js',encoding='utf8').read())[1].replace('zaroslaw:','"zaroslaw":').replace('sztormir:','"sztormir":').replace('neonidas:','"neonidas":').replace('rabislaw:','"rabislaw":'))
def fig(p,st=0,w=('zimno','piorun','ogien')):
    dx,dy=USTA[p]; c=Image.new('RGBA',(609,487)); c.alpha_composite(I('mn_p_'+w[1]),(394,176)); c.alpha_composite(I('mn_l_'+w[2]),(47,162)); c.alpha_composite(I('mb_'+p))
    if p=='sztormir' and st: c.alpha_composite(I('mb_sztormir_%d'%st))
    if p=='zaroslaw':
        o=st
        if o>2: L=I('mb_zaroslaw_b'); L.putalpha(L.getchannel('A').point(lambda v:int(v*min(1,(o-2)/6)))); c.alpha_composite(L)
        if o<4: c.alpha_composite(I('mb_zaroslaw_s%d'%o))
    z=I('mz_'+p); pr=c.crop((270+dx,250+dy,332+dx,290+dy)); c.alpha_composite(I('mn_u_'+w[0]),(233+dx,235+dy))
    if p=='zaroslaw': from PIL import ImageChops; pr.putalpha(ImageChops.multiply(pr.getchannel('A'),z.getchannel('A'))); z=pr
    c.alpha_composite(z,(270+dx,250+dy)); return c
if __name__=='__main__':
    l=[('zaroslaw',i) for i in range(9)]+[('sztormir',i) for i in range(4)]+[('neonidas',0),('rabislaw',0)]
    o=Image.new('RGB',(5*420,3*540),(48,60,72))
    for i,(p,s) in enumerate(l): c=fig(p,s); q=c.crop((165,50,435,360)).resize((400,459),Image.LANCZOS); o.paste(q,(i%5*420,i//5*540),q); q=c.resize((183,146),Image.LANCZOS); q=q.crop((40,10,145,146)); o.paste(q,(i%5*420+300,i//5*540),q)
    o.save('_podglad7.png')
