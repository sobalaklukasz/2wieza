# czterolistna koniczyna na złotym polu koła u kupca (v294): wycina środkowy znak z koniczyna_zrodlo.webp; uruchamiać w tym folderze
from PIL import Image, ImageFilter
m=Image.open('koniczyna_zrodlo.webp').convert('RGB').crop((760,60,1390,680)); w,h=m.size; px=m.load(); tlo=bytearray(w*h); st=[(0,0),(w-1,0),(0,h-1),(w-1,h-1)]
def z(c): return c[1]>110 and c[0]<70 and c[2]<70 and c[1]-max(c[0],c[2])>70
while st:
    x,y=st.pop()
    if x<0 or y<0 or x>=w or y>=h or tlo[y*w+x] or not z(px[x,y]): continue
    tlo[y*w+x]=1; st+=[(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
a=Image.frombytes('L',(w,h),bytes(0 if t else 255 for t in tlo)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1))
o=m.convert('RGBA'); o.putalpha(a); q=o.load()
# zielona obwódka przy brzegu: blisko tła zieleń nie może być mocniejsza niż reszta
bl=Image.frombytes('L',(w,h),bytes(255 if t else 0 for t in tlo)).filter(ImageFilter.MaxFilter(13)).load()
for y in range(h):
    for x in range(w):
        if bl[x,y]:
            r,g,b,al=q[x,y]; q[x,y]=(r,min(g,max(r,b)),b,al)
o=o.crop(o.getbbox()); s=200/max(o.size); o=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS)
o.save('../../g/sy_koniczyna.webp',quality=92,method=6)
