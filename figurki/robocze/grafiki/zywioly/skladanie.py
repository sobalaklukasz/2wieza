from PIL import Image
G='../../../g/'
def rzad(naz,plik,bg=(255,0,255),kol=None,s=360):
    kol=kol or len(naz); w=(len(naz)+kol-1)//kol
    a=Image.new('RGB',(kol*(s+60)+60,w*(s+60)+60),bg)
    for i,n in enumerate(naz):
        z=Image.open(G+n+'.webp').convert('RGBA').resize((s,s),Image.LANCZOS)
        a.paste(z,(60+i%kol*(s+60),60+i//kol*(s+60)),z)
    a.save(plik)
rzad(['zy_'+n for n in 'piorun zimno trucizna swiatlo smierc kamien wiatr ogien woda natura'.split()]+['gn_m1','gn_m2','gn_m3'],'obecne_ciemne.png',(11,10,28),5,240)
rzad(['zy_piorun','zy_zimno','zy_trucizna'],'ref1.png',kol=1)
rzad(['zy_swiatlo','zy_smierc','zy_kamien','zy_wiatr'],'ref2.png',kol=1)
Image.open('../../makiety/zywiol_dorasta.webp').convert('RGB').save('ref_przyjety.png')
rzad(['zy_piorun','zy_zimno','zy_trucizna','zy_wiatr'],'ref3.png',kol=1)
