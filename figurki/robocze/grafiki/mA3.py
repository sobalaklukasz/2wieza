exec(open('mA2.py').read().split("if __name__")[0])
def pm(a): a=a.astype('float32').copy(); a[...,:3]*=a[...,3:]/255; return a
def upm(a): b=a.copy(); al=np.maximum(b[...,3:],1e-3); b[...,:3]=b[...,:3]*255/al; b[a[...,3]<1]=0; return Image.fromarray(b.clip(0,255).astype('uint8'),'RGBA')
def nad(d,s): return s+d*(1-s[...,3:]/255)
NP=pm(n)
X0,Y0=0,0
# nowe cialo bez rozdzek
KE=poly([(0,487),(0,322),(176,323),(183,326),(187,319),(193,315),(200,315),(208,318),(240,284),(252,277.5),(349,277.5),(352,284),(372,290),(394,312),(400,314.5),(406,315),(410,318),(412.5,323.5),(420,327),(426,322),(609,322),(609,487)],.4)
NB=NP*KE[...,None]
SPOD=poly([(262,240),(338,240),(338,292),(300,310),(262,292)],.4)
GL=poly([(0,0),(609,0),(609,266),(400,268),(366,268),(364,273),(341,273),(334,268),(329,274),(315,283),(299,287),(283,283),(268,274),(262,268),(258,273),(232,273),(228,266),(0,266)],.4)
UST=poly([(281,262),(285,259.5),(300,258.5),(316,259.5),(320.5,263),(320,277),(314,281),(300,282.5),(287,281),(281,277)],1.0)
PAS=poly([(270,265.8),(330,267.6),(330,273.2),(270,272.2)],.5)   # patyk namalowany w ustach
def zloz(stary):
    o=pm(np.array(stary)); d=o*SPOD[...,None]; d=nad(d,NB); g=o*GL[...,None]; g[262:,:205]=0; g[262:,392:]=0; d=nad(d,g); return d*(1-UST[...,None])+NP*UST[...,None]
def zeby(): return NP*(UST*(1-PAS))[...,None]
def war2(im,cx,cy,kat,nx,ny,sk=1,klip=None): # obrot wokol dloni
    a=pm(np.array(im.convert('RGBA'))); 
    if klip is not None: a*=klip[...,None]
    r=np.deg2rad(kat); c,s=np.cos(r)*sk,np.sin(r)*sk; M=np.float32([[c,-s,nx-c*cx+s*cy],[s,c,ny-s*cx-c*cy]]); return cv2.warpAffine(a,M,C,flags=cv2.INTER_LINEAR)
P=dict(l=dict(old=(189,287),kat=-13,new=(191.5,333),wsun=20,os=(-.496,-.868)),p=dict(old=(405,287),kat=13,new=(408,331),wsun=20,os=(.50,-.866)))
def reka(h,k):
    p=P[h]; im=Image.open(G+f'mr_{h}_{k}.webp'); ox,oy=p['os']; cx,cy=p['old'][0]+ox*p['wsun'],p['old'][1]+oy*p['wsun']; Y,X=np.mgrid[0:487,0:609]; kl=np.clip((X-cx)*ox+(Y-cy)*oy+9,0,1).astype('float32'); return war2(im,cx,cy,p['kat'],*p['new'],klip=kl)
# os patyka w mr_u: srodek z alfy pustej rozdzki
_pu=np.array(Image.open(G+'mr_u_pusta.webp').convert('RGBA'))[...,3]; _xs=np.arange(205,345,5); _ys=[np.average(np.arange(487),weights=_pu[:,x].astype(float)+1e-6) for x in _xs]; NACH,WYR=np.polyfit(_xs,_ys,1)
SKU,TNL,TNP,YU=.74,18,18,269.7
def ustna(k):
    a=pm(np.array(Image.open(G+f'mr_u_{k}.webp').convert('RGBA'))); y0=NACH*300+WYR; M=cv2.getRotationMatrix2D((300,y0),np.degrees(np.arctan(NACH)),SKU).astype('float32'); M[1,2]+=YU-y0; a=cv2.warpAffine(a,M,C,flags=cv2.INTER_AREA)
    o=np.zeros_like(a); o[:,TNL:300]=a[:,:300-TNL]; o[:,300:609-TNP]=a[:,300+TNP:]; return o
def mag(st,l,p_,u): d=np.zeros((487,609,4),'float32'); d=nad(d,reka('p',p_)); d=nad(d,reka('l',l)); d=nad(d,zloz(st)); d=nad(d,ustna(u)); return nad(d,zeby())
def tl(a,kol=(74,88,70)): return (a[...,:3]+np.array(kol)*(1-a[...,3:]/255)).clip(0,255).astype('uint8')
if __name__=='__main__':
    a=tl(mag(cialo,'ogien','piorun','zimno')); b=tl(zloz(cialo)); v=np.hstack([a[90:475,60:550],b[90:475,60:550]]); v=cv2.resize(v,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); z=cv2.resize(a[225:300,215:415],None,fx=9.8,fy=9.8,interpolation=cv2.INTER_CUBIC); Image.fromarray(np.vstack([v,z[:, :v.shape[1]]])).save('ark.png')
