import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont
B8=np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]])/64-.5
def pal(ims,n):
    W=Image.new('RGB',(400,300*len(ims)))
    for k,i in enumerate(ims): W.paste(i.convert('RGB').resize((400,300),Image.LANCZOS),(0,300*k))
    q=W.quantize(n,method=Image.MEDIANCUT,kmeans=3); p=np.array(q.getpalette()[:n*3]).reshape(-1,3).astype(float)
    extra=np.array([[255,51,72],[255,217,210],[255,255,255],[255,196,92],[242,120,42],[79,178,238],[147,223,98],[242,155,228],[255,227,90],[232,189,60],[150,146,170],[112,106,136],[196,191,212],[255,182,72]],float)
    return np.concatenate([p,extra])
def pixel(im,f,P,dith=0,sharp=0):
    """f = how many screen pixels (at 2x) one art pixel takes"""
    im=im.convert('RGB'); w,h=round(im.width/f),round(im.height/f); s=im.resize((w,h),Image.LANCZOS)
    if sharp: s=s.filter(ImageFilter.UnsharpMask(1,sharp,0))
    a=np.asarray(s).astype(float)
    if dith: a=a+np.tile(B8,(h//8+1,w//8+1))[:h,:w,None]*dith
    wt=np.array([.55,.77,.5]); out=np.empty((h,w),int)
    for y in range(h): out[y]=(((a[y][:,None]-P[None])*wt)**2).sum(2).argmin(1)
    return Image.fromarray(P[out].astype('uint8')).resize((round(w*f),round(h*f)),Image.NEAREST) if f==int(f) else Image.fromarray(P[out].astype('uint8')).resize((w*3,h*3),Image.NEAREST).resize(im.size,Image.BOX)
def grade(im,mul,add=(0,0,0),sat=1,con=1):
    im=ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(con); a=np.asarray(im).astype(float)*np.array(mul)+np.array(add); return Image.fromarray(np.clip(a,0,255).astype('uint8'))
F=lambda s:ImageFont.truetype('mk/Baloo.ttf',s)
def font(s):
    f=F(s)
    try: f.set_variation_by_axes([700])
    except Exception: pass
    return f
