import scene
from scene import *
T,Lf,R_=(195,190),(86,392),(304,392)
def ln(a,b,c,w=5,o=.9,d=''): return f'<path d="M{a[0]} {a[1]}L{b[0]} {b[1]}" stroke="{c}" stroke-width={w} opacity={o} stroke-linecap=round {d}/>'
mid=lambda a,b:((a[0]+b[0])/2,(a[1]+b[1])/2)
s1,s2,s3=mid(T,Lf),mid(Lf,R_),mid(T,R_); s1=(s1[0]-16,s1[1]-8); s3=(s3[0]+16,s3[1]-8); s2=(195,424)
def node(p,n,e,up,fx):
    x,y=p; a,b,c,d=EL[e]
    o=glow(x,y,92,b,.5)+svg(f'<circle cx={x} cy={y} r=60 fill="#201a5c"/><circle cx={x} cy={y} r=60 fill="{c}" opacity=.13 /><circle cx={x} cy={y} r=60 fill=none stroke="{b}" stroke-width=2 opacity=.75 />')
    o+=im(n,x-27,y-74,54,'height:146px;transform:rotate(38deg)')
    q=''
    for k,(g,hot) in enumerate(fx):
        gx=x+(-19 if k==0 else 19)*(len(fx)>1); q+=f'<g transform="translate({gx} {y+61})"><circle r=17 fill="#15114a"/><circle r=17 fill=none stroke="{"#ffe9a0" if hot else EL[g][1]}" stroke-width={3 if hot else 1.6} /><g transform="scale(.68)">{glyph(g)}</g></g>'
    if up: q+=''.join(star(x-43,y-43,10,'#ffd15c') for dx in (0,))
    return o+svg(q)
def sock(p,e,hot=0):
    x,y=p; o=(glow(x,y,58,'#ffe9a0',.85) if hot else glow(x,y,46,EL[e][1],.5))+svg(f'<circle cx={x} cy={y} r=31 fill="#15114a"/><circle cx={x} cy={y} r=31 fill=none stroke="{"#ffe9a0" if hot else "#8d7be0"}" stroke-width={3.4 if hot else 1.6} {"stroke-dasharray=&quot;7 5&quot;".replace("&quot;",chr(34)) if hot else ""}/>')
    return o+(im('st_'+e,x-28,y-28,56) if e else '')
def bslot(x,y,k,e):
    b=badge(0,0,k,e,1).split('<g transform="scale') [0]
    b=b.replace(glyph(e)+'</g>','</g>') if b.endswith('</g>') else b
    return glow(x,y,70,EL[e][1],.35)+svg(f'<g transform="translate({x} {y}) scale(1.6)">{b}</g>')+im('st_'+e,x-30,y-30,60)
links=svg(ln(T,s1,EL['w'][1])+ln(s1,Lf,EL['w'][1])+ln(Lf,s2,EL['n'][1])+ln(s2,R_,EL['n'][1])+ln(T,s3,'#ffe9a0',6,1)+ln(s3,R_,'#ffe9a0',6,1))
P1=ph(svg(night(844,470,moon=(336,60,24)))+svg('<rect width=390 height=844 fill="#120f3d" opacity=.42 />')+links
 +node(T,'wd_s1','s',0,[('w',0),('f',1)])+node(Lf,'wd_i1','i',0,[('w',0),('n',0)])+node(R_,'wd_f1','f',0,[('n',0),('f',1)])
 +sock(s1,'w')+sock(s2,'n')+sock(s3,None,1)
 +bslot(118,578,'a','s')+bslot(272,578,'r','i')
 +'<div class=pan style="left:14px;top:716px;width:264px;height:108px"></div>'+stones(26,738,['w','n',''])+f'<div class=go style="left:290px;top:716px;width:86px;height:108px">{arrow()}</div>'
 +svg(f'<path d="M336 640C394 560 392 330 {s3[0]+36} {s3[1]+4}" stroke="#ffe9a0" stroke-width=4 stroke-dasharray="1 11" stroke-linecap=round fill=none />')+f'<div class=touch style="left:270px;top:636px"></div>'+glow(316,682,56,'#ffb648',.6)+im('st_f',278,644,76))
ic=lambda i:f'<svg width=74 height=74 viewBox="-37 -37 74 74" style="flex:none">{i}</svg>'
leg=f'''<div class=lg><div>{ic(crystal('s',0,4,1.25,38))}<p><b>3 w różdżkach</b>czym strzela różdżka</p></div><div>{ic('<path d="M-34 0H34" stroke="#ffe9a0" stroke-width=5 /><g transform="scale(.8)">'+stone('w')+'</g>')}<p><b>3 między różdżkami</b>efekt dla obu różdżek naraz</p></div><div>{ic(badge(0,0,'a','s',1))}<p><b>2 w przyciskach</b>atak i ratunek</p></div></div>'''
open('art/pO.html','w').write(CSS+'''<style>@font-face{font-family:B;src:url(../mk/Baloo.ttf);font-weight:400 800}.w{width:430px;padding:20px;background:#100d2e;font:500 21px/1.25 B;color:#cfc8f5}.w .p{border-radius:34px}.lg{padding:14px 6px 0}.lg div{display:flex;gap:16px;align-items:center;margin-top:8px}.lg p{margin:0}.lg b{display:block;font-size:25px;color:#ffd98a;font-weight:700}</style><div class=w>'''+P1+leg+'</div>')
