import numpy as np, random, math, json
from PIL import Image, ImageFilter
from sprites import S, glyph, star, crystal, stone, EL
def light(n,out=None,moon=.5,fire=.55,sz=10):
    im=Image.open(f'art/{n}.png').convert('RGBA'); a=np.asarray(im).astype(float)/255; al=im.getchannel('A')
    b=np.asarray(al.filter(ImageFilter.GaussianBlur(sz))).astype(float)/255; gy,gx=np.gradient(b); k=sz*1.6
    lum=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(3))).astype(float)/255; ly,lx=np.gradient(lum)
    m=np.clip((gx*.6+gy*.8)*k,0,1)[...,None]; f=np.clip((-gx*.5-gy*.85)*k,0,1)[...,None]
    rgb=a[...,:3]; h=np.linspace(1.05,.78,a.shape[0])[:,None,None]
    rgb=rgb*h; rgb=rgb+m*moon*np.array([.55,.75,1.0]); rgb=rgb*(1-f*.35)+f*fire*np.array([1.0,.55,.2])*.8
    rgb+=((lx+ly)*1.6)[...,None]*np.array([1,1,1.05])
    rng=np.random.default_rng(1); nz=np.asarray(Image.fromarray((rng.random(b.shape)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float)/255-.5
    rgb+=nz[...,None]*.35*rgb
    o=np.concatenate([np.clip(rgb,0,1),a[...,3:]],2); Image.fromarray((o*255).astype('uint8')).save(f'art/L_{out or n}.png')
for n in S:
    if n[:2]=='gl': light(n,moon=0,fire=0)
    elif n in('fire',) or n[:2]=='cr': light(n,moon=.1,fire=0,sz=6)
    elif n[:2]=='tr': light(n,moon=.35,fire=.15,sz=8)
    elif n[:2]=='wd': light(n,moon=.35,fire=.15,sz=5)
    else: light(n,sz=10 if n[:4]=='mage' else 12)
def pines(y,h,c,seed,n=15,W=390):
    r=random.Random(seed); o=''
    for k in range(n):
        x=W*k/(n-1)+r.uniform(-14,14); hh=h*r.uniform(.6,1.15); w=hh*.34
        o+='<path d="M'+f'{x:.0f} {y-hh:.0f}'+''.join(f'L{x+w*(j+1)/5+3:.0f} {y-hh+hh*(j+1)/5:.0f}L{x+w*(j+1)/5-4:.0f} {y-hh+hh*(j+1)/5-2:.0f}' for j in range(5))+''.join(f'L{x-w*(5-j)/5+4:.0f} {y-hh*j/5-2:.0f}L{x-w*(5-j)/5-3:.0f} {y-hh*j/5:.0f}' for j in range(5))+f'Z" fill="{c}"/>'
    return o+f'<rect y={y-3} width={W} height=60 fill="{c}"/>'
def night(H,hz,W=390,moon=(300,70,30),fx=None):
    r=random.Random(4); o=f'''<defs><linearGradient id=sk x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#120f3d"/><stop offset=.55 stop-color="#2c2272"/><stop offset=1 stop-color="#5a3b96"/></linearGradient><linearGradient id=gd x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#27665f"/><stop offset=.3 stop-color="#1b4b5a"/><stop offset=1 stop-color="#111f45"/></linearGradient><radialGradient id=mh><stop offset=0 stop-color="#fff0c0" stop-opacity=.55 /><stop offset=1 stop-color="#fff0c0" stop-opacity=0 /></radialGradient><radialGradient id=fl><stop offset=0 stop-color="#ffb648" stop-opacity=.6 /><stop offset=1 stop-color="#ffb648" stop-opacity=0 /></radialGradient></defs><rect width={W} height={hz+4} fill=url(#sk) />'''
    for _ in range(60): o+=f'<circle cx={r.uniform(0,W):.0f} cy={r.uniform(0,hz*.8):.0f} r={r.choice([.7,.9,1.3])} fill="#fff" opacity={r.uniform(.35,.95):.2f} />'
    o+=star(70,60,5,'#fff0bd')+star(210,36,3.6,'#fff0bd')
    for y,w,x in ((hz*.42,190,40),(hz*.55,240,250),(hz*.66,200,110)): o+=f'<path d="M{x-w/2} {y}q{w*.2} -16 {w*.4} -7q{w*.2} -14 {w*.35} 2q{w*.2} -2 {w*.25} 6z" fill="#7a55b8" opacity=.4 />'
    mx,my,mr=moon; o+=f'<circle cx={mx} cy={my} r={mr*2.6} fill=url(#mh) /><circle cx={mx} cy={my} r={mr} fill="#ffe9b0"/><path d="M{mx-mr*.9} {my+mr*.4}A{mr} {mr} 0 0 0 {mx+mr} {my}A{mr*1.2} {mr*1.2} 0 0 1 {mx-mr*.9} {my+mr*.4}" fill="#e2b871" opacity=.7 /><circle cx={mx-8} cy={my-7} r=5 fill="#e2b871" opacity=.6 /><circle cx={mx+9} cy={my-2} r=3.4 fill="#e2b871" opacity=.6 /><circle cx={mx-3} cy={my+9} r=4 fill="#e2b871" opacity=.5 />'
    o+=pines(hz-6,150*hz/330,'#33297a',1,13)+f'<rect y={hz-50} width={W} height=46 fill="#7d5fc0" opacity=.16 />'+pines(hz,110*hz/330,'#20245f',2,15)+pines(hz+6,72*hz/330,'#15304f',3,19)
    o+=f'<path d="M0 {hz+2}Q{W*.25} {hz-8} {W*.5} {hz}T{W} {hz}V{H}H0Z" fill=url(#gd) />'
    if fx: o+=f'<ellipse cx={fx[0]} cy={fx[1]} rx={fx[2]} ry={fx[2]*.55} fill=url(#fl) />'
    for _ in range(int((H-hz)*.42)):
        x,y=r.uniform(0,W),r.uniform(hz+8,H); q=(y-hz)/(H-hz); s=3+5*q; c=r.choice(['#3f8f78','#2f7470','#22566a','#193f5c'])
        o+=f'<path d="M{x:.0f} {y:.0f}q{-s*.6:.1f} {-s:.1f} {-s*.9:.1f} {-s*1.5:.1f}M{x:.0f} {y:.0f}q0 {-s:.1f} {s*.2:.1f} {-s*1.8:.1f}M{x:.0f} {y:.0f}q{s*.5:.1f} {-s:.1f} {s:.1f} {-s*1.3:.1f}" stroke="{c}" stroke-width=1.5 fill=none opacity={.85-.4*q:.2f} />'
    for _ in range(12):
        x,y=r.uniform(6,W-6),r.uniform(hz+14,H); s=r.uniform(4,9); o+=f'<ellipse cx={x:.0f} cy={y:.0f} rx={s:.1f} ry={s*.6:.1f} fill="#3b4f7e"/><ellipse cx={x-s*.2:.1f} cy={y-s*.2:.1f} rx={s*.6:.1f} ry={s*.3:.1f} fill="#6579a8"/>'
    for _ in range(9):
        x=r.choice([r.uniform(4,60),r.uniform(W-60,W-4)]); y=r.uniform(hz+16,H-20); s=r.uniform(.7,1.2)
        o+=f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})"><circle cy=-9 r=15 fill="#b98cff" opacity=.16 /><path d="M-2.5 0Q-2 -6 -2.5 -9H2.5Q2 -6 3 0Z" fill="#e8d6f2"/><path d="M-9 -8Q-7 -18 0 -18Q7 -18 9 -8Q0 -5 -9 -8Z" fill="#9a63e0"/><circle cx=-3 cy=-13 r=1.7 fill="#fff0ff"/><circle cx=3 cy=-11 r=1.3 fill="#fff0ff"/></g>'
    for _ in range(16): o+=f'<circle cx={r.uniform(0,W):.0f} cy={r.uniform(hz-60,H):.0f} r=1.6 fill="#ffe9a0"/>'
    return o
CSS='''<meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;background:#0d0b2a}.p{position:relative;width:390px;overflow:hidden}.p>*{position:absolute}img{display:block}
.gem{display:flex;gap:7px}.gem i{width:12px;height:12px;border-radius:2px;transform:rotate(45deg);background:#1a1646;box-shadow:inset 0 0 0 1.5px #6b5fb0}.gem i.f{background:linear-gradient(135deg,#fff0bd,#ffb93f 60%);box-shadow:0 0 9px #ffb93f}
.pan{border-radius:20px;background:linear-gradient(#2b2470e0,#17144ae6);box-shadow:inset 0 0 0 1.5px #8d7be055,0 8px 20px #0006}.go{border-radius:20px;background:linear-gradient(#56d6a2,#1f8f7c);box-shadow:inset 0 2px 0 #c6ffe6aa,0 6px 14px #0007;display:flex;align-items:center;justify-content:center}
.touch{width:92px;height:92px;border-radius:50%;background:#ffffff26;box-shadow:inset 0 0 0 3px #ffffffa0}</style>'''
def im(n,x,y,w,st=''): return f'<img src="L_{n}.png" style="left:{x}px;top:{y}px;width:{w}px;{st}">'
def gems(x,y,n,st=''): return f'<div class=gem style="left:{x}px;top:{y}px;{st}">'+''.join(f'<i class={"f" if k<n else ""}></i>' for k in range(3))+'</div>'
def glow(x,y,r,c,o=.8): return f'<div style="left:{x-r}px;top:{y-r}px;width:{2*r}px;height:{2*r}px;border-radius:50%;background:radial-gradient({c} 0,transparent 70%);opacity:{o}"></div>'
def arrow(s=44): return f'<svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 12H19M12 5L19 12L12 19" stroke="#fff" stroke-width=4 fill=none stroke-linecap=round stroke-linejoin=round /></svg>'
def svg(i,H=844): return f'<svg style="left:0;top:0" width=390 height={H} viewBox="0 0 390 {H}">{i}</svg>'
def badge(x,y,k,e,s=1):
    if k=='a': b='<path d="'+'M'+'L'.join(f'{(33 if q%2==0 else 27)*math.sin(q*math.pi/12):.1f} {-(33 if q%2==0 else 27)*math.cos(q*math.pi/12):.1f}' for q in range(24))+'Z" fill="#ffc45c"/><circle r=24 fill="#2a1f66"/><circle r=24 fill="#ff9a3a" opacity=.22 />'
    else: b='<path d="M0 -34Q14 -27 29 -26Q32 14 0 35Q-32 14 -29 -26Q-14 -27 0 -34Z" fill="#ffc45c"/><path d="M0 -27Q12 -21 23 -20.5Q25 11 0 28Q-25 11 -23 -20.5Q-12 -21 0 -27Z" fill="#2a1f66"/><path d="M0 -27Q12 -21 23 -20.5Q25 11 0 28Z" fill="#fff" opacity=.08 />'
    return f'<g transform="translate({x} {y}) scale({s})">{b}{glyph(e)}</g>'
def stones(x,y,l,w=62,gap=12):
    o=''
    for k,e in enumerate(l): o+=glow(x+k*(w+gap)+w/2,y+w/2,w*.75,EL[e][1],.4)+im('st_'+e,x+k*(w+gap),y,w) if e else f'<div style="left:{x+k*(w+gap)+8}px;top:{y+8}px;width:{w-16}px;height:{w-16}px;border-radius:50%;box-shadow:inset 0 0 0 2px #7a6cc055"></div>'
    return o
def drag(x,y,tx,ty,cx,cy): return svg(f'<path d="M{x} {y}Q{cx} {cy} {tx} {ty}" stroke="#ffe9a0" stroke-width=4 stroke-dasharray="1 11" stroke-linecap=round fill=none />')+f'<div class=touch style="left:{x-46}px;top:{y-46}px"></div>'+glow(x,y,56,'#ffe35a',.6)+im('st_s',x-38,y-38,76)
def hatbox(x,y): return f'<div class=pan style="left:{x}px;top:{y}px;width:196px;height:78px"></div>'+im('hat_v',x+8,y+6,76)+svg(badge(x+114,y+39,'a','f',.74)+badge(x+164,y+39,'r','f',.74))
MK='-webkit-mask-image:linear-gradient(#000 86%,transparent 99%);'
trees=lambda y,w=250:im('tree',-130,y,w,MK)+im('tree2',390-w+135,y-14,w,'transform:scaleX(-1);'+MK)
def ph(i): return f'<div class=p style="height:844px">{i}</div>'
A=ph(svg(night(844,330,moon=(300,58,28),fx=(195,560,210)))+trees(40)+glow(52,540,90,'#ff9a3a',.55)+im('fire',6,480,92)+im('coon',306,500,82)
  +f'<div style="left:80px;top:548px;width:230px;height:30px;border-radius:50%;background:#0a0b2c88"></div>'+glow(195+105*1.28,300-65*1.28+66,54,'#ff9a3a',.75)+glow(195-105*1.28,300-65*1.28+66,50,'#7fd4ff',.65)
  +im('mage_a',195-130*1.28-4,366-165*1.28,275*1.28)+glow(191+61*1.28,366-32*1.28,46,'#ffe9a0',.9)+svg(f'<circle cx={191+60*1.28} cy={366-31*1.28} r=25 fill=none stroke="#ffe9a0" stroke-width=3.4 /><circle cx={191+60*1.28} cy={366-31*1.28} r=33 fill=none stroke="#ffe9a0" stroke-width=1.6 opacity=.6 />')
  +gems(28,196,1)+gems(300,196,2)+hatbox(14,18)
  +'<div class=pan style="left:14px;top:716px;width:264px;height:108px"></div>'+stones(26,738,['n','w','']) +f'<div class=go style="left:290px;top:716px;width:86px;height:108px">{arrow()}</div>'+drag(206,650,191+60*1.28,366-6,300,520))
def col(x,n,lv,hot,g): return f'<div class=pan style="left:{x}px;top:282px;width:114px;height:330px;{"box-shadow:inset 0 0 0 3px #ffe9a0,0 0 26px #ffdc7a99" if hot else ""}"></div>'+(glow(x+57,350,62,g,.6) if g else '')+im(n,x+13,296,88,'height:237px')+gems(x+28,568,lv)
B=ph(svg(night(844,190,moon=(330,52,24),fx=(140,250,150)))+glow(128,214,70,'#ff9a3a',.6)+im('fire',84,166,80)+im('coon',14,196,64)+im('mage_1',158,44,176)+svg(f'<rect y=262 width=390 height=582 fill="#120f3d" opacity=.55 />')
  +col(14,'wd_i1',1,0,'#7fd4ff')+col(138,'wd_f2',2,0,'#ff9a3a')+col(262,'wd_0',0,1,None)+hatbox(14,16)
  +'<div class=pan style="left:14px;top:716px;width:264px;height:108px"></div>'+stones(26,738,['n','w',''])+f'<div class=go style="left:290px;top:716px;width:86px;height:108px">{arrow()}</div>'+drag(196,664,316,352,340,560))
def rowc(y,n,lv,hot,g,shot,tgt):
    o=f'<div class=pan style="left:14px;top:{y}px;width:362px;height:136px;{"box-shadow:inset 0 0 0 3px #ffe9a0,0 0 26px #ffdc7a99" if hot else ""}"></div>'
    if g: o+=glow(158,y+58,52,g,.65)
    return o+im(n,62,y-38,72,'transform:rotate(90deg);height:194px')+gems(38,y+102,lv)+shot+tgt
fb=lambda x,y,e,w=34:glow(x,y,34,EL[e][1],.7)+svg(f'<path d="M{x-46} {y}Q{x-14} {y-13} {x} {y-9}V{y+9}Q{x-14} {y+13} {x-46} {y}Z" fill="{EL[e][1]}" opacity=.5 />')+im('cr_'+e,x-14,y-22,30,'transform:rotate(90deg)')
C_=ph(svg(night(844,150,moon=(330,46,22),fx=(195,210,150)))+im('mage_1',206,16,170)+glow(168,176,60,'#ff9a3a',.6)+im('fire',132,134,72)+svg('<rect y=212 width=390 height=632 fill="#120f3d" opacity=.55 />')
  +rowc(226,'wd_i1',1,0,'#7fd4ff',fb(232,284,'i'),im('slime_i',286,250,80))
  +rowc(374,'wd_f2',2,0,'#ff9a3a',fb(232,432,'f'),glow(326,434,62,'#ffb648',.95)+im('slime',286,398,80)+im('gl_f',290,384,34)+im('gl_f',322,376,40))
  +rowc(522,'wd_0',0,1,None,'',im('slime',286,546,80,'opacity:.35;filter:saturate(0)'))+hatbox(14,16)
  +'<div class=pan style="left:14px;top:716px;width:264px;height:108px"></div>'+stones(26,738,['n','w',''])+f'<div class=go style="left:290px;top:716px;width:86px;height:108px">{arrow()}</div>'+drag(218,672,166,592,236,612))
def fight(glowk=1):
    r=random.Random(9); H=390; o='<defs><linearGradient id=g2 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#1b4b5a"/><stop offset=1 stop-color="#152f56"/></linearGradient></defs><rect width=390 height=390 fill=url(#g2) /><path d="M120 0Q90 120 140 200T120 390H290Q320 290 270 200T280 0Z" fill="#35577a"/><path d="M132 0Q102 120 152 200T132 390H278Q308 290 258 200T268 0Z" fill="#40668a" opacity=.7 />'
    for _ in range(34):
        x,y=r.uniform(125,275),r.uniform(0,390); s=r.uniform(3,8); o+=f'<ellipse cx={x:.0f} cy={y:.0f} rx={s:.1f} ry={s*.6:.1f} fill="#5b80a4" opacity=.5 /><ellipse cx={x:.0f} cy={y+s*.35:.1f} rx={s:.1f} ry={s*.35:.1f} fill="#28476b" opacity=.6 />'
    for _ in range(150):
        x,y=r.choice([r.uniform(0,122),r.uniform(278,390)]),r.uniform(0,390); s=r.uniform(4,8); c=r.choice(['#3f8f78','#2f7470','#22566a']); o+=f'<path d="M{x:.0f} {y:.0f}q{-s*.6:.1f} {-s:.1f} {-s*.9:.1f} {-s*1.5:.1f}M{x:.0f} {y:.0f}q0 {-s:.1f} {s*.2:.1f} {-s*1.8:.1f}M{x:.0f} {y:.0f}q{s*.5:.1f} {-s:.1f} {s:.1f} {-s*1.3:.1f}" stroke="{c}" stroke-width=1.5 fill=none />'
    sh=lambda x,y,w:f'<ellipse cx={x} cy={y} rx={w} ry={w*.26} fill="#0a0b2c" opacity=.5 />'
    o+='<ellipse cx=318 cy=240 rx=46 ry=26 fill="#ff2f45" opacity=.32 /><ellipse cx=318 cy=240 rx=46 ry=26 fill=none stroke="#ff4d5e" stroke-width=3 /><ellipse cx=318 cy=240 rx=26 ry=14 fill="#ff2f45" opacity=.4 />'
    o+=sh(196,344,38)+sh(150,96,32)+sh(222,64,26)+sh(300,186,34)+sh(96,190,28)
    en=''.join(glow(x,y,26,'#ff2f45',.95)+svg(f'<circle cx={x} cy={y} r=11 fill="#ff3348"/><circle cx={x-2} cy={y-2} r=5.5 fill="#ffd9d2"/>',390) for x,y in ((128,232),(286,268)))
    return f'<div class=p style="height:390px">'+svg(o,390)+im('tree',-96,-34,190,MK)+im('tree2',296,-60,200,'transform:scaleX(-1);'+MK)+glow(150,74,60,'#ff9a3a',.95*glowk)+im('slime',108,40,84)+im('gl_f',108,20,34)+im('gl_f',150,14,38)+im('slime_i',188,28,66)+im('shroom',272,146,88)+im('slime',60,160,70)+en+im('coon',44,300,60)+glow(196,262,70,'#ffb648',.25*glowk)+im('mage_b',196-65*1.0-4,192,140)+fb(176,158,'f').replace('height=844 viewBox="0 0 390 844"','height=390 viewBox="0 0 390 390"').replace('<svg','<svg data-r')+fb(262,176,'s').replace('height=844 viewBox="0 0 390 844"','height=390 viewBox="0 0 390 390"')+svg(badge(338,340,'a','f',1.1)+badge(272,352,'r','f',.8),390)+'</div>'
P={'A':A,'B':B,'C':C_,'F':fight(1),'G':fight(1.5)}
for k,v in P.items(): open(f'art/p{k}.html','w').write(CSS+v)
