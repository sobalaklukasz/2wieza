from scene import *
exec(open('osiem.py').read().split("links=svg")[0].split("def node")[0].replace("import scene\nfrom scene import *",""))
W_,V='#fff','#8d7be0'
# ---------- small pictures (all smooth, one palette)
def coin(s=26): return f'<svg width={s} height={s} viewBox="-13 -13 26 26" style="flex:none"><circle r=12 fill="#e59a2c"/><circle r=12 cy=-1.2 fill="#ffcf5e"/><circle r=8 cy=-1.2 fill="none" stroke="#e59a2c" stroke-width=1.8 /><path d="M0 -6L1.8 -2.6L5 -1.2L1.8 .4L0 4L-1.8 .4L-5 -1.2L-1.8 -2.6Z" fill="#fff3c4"/></svg>'
I={
'hp':'<path d="M0 10C-14 1 -11 -10 -4 -9.500C-1.500 -9 0 -6 0 -6C0 -6 1.500 -9 4 -9.500C11 -10 14 1 0 10Z" fill="#6fe08c"/><path d="M-7 -4Q-6 -7 -3 -7" stroke="#e8ffee" stroke-width=1.8 fill=none stroke-linecap=round />',
'dmg':'<path d="M7 -10L10 -10L10 -7L-1 4L-4 1Z" fill="#dfe6ff"/><path d="M10 -10L10 -7L-1 4L-2.500 2.500Z" fill="#9aa6e6"/><path d="M-7 0L0 7" stroke="#ffc766" stroke-width=3 stroke-linecap=round /><path d="M-4 4L-9 9" stroke="#b97b45" stroke-width=3.400 stroke-linecap=round />',
'as':'<circle r=9.500 fill="#cfe4ff"/><circle r=9.500 fill="none" stroke="#6b8fe0" stroke-width=2.200 /><path d="M0 -5V0L4 3" stroke="#2a2360" stroke-width=2.200 fill=none stroke-linecap=round />',
'spd':'<path d="M-6 -10H1V0Q8 1 10 6V9H-7Z" fill="#c98a56"/><path d="M-7 6H10V9H-7Z" fill="#7a4a2c"/><path d="M-6 -7H1" stroke="#ffc766" stroke-width=2.400 /><path d="M-13 -3H-9M-14 2H-9" stroke="#cfe4ff" stroke-width=2 stroke-linecap=round />',
'crit':'<path d="M0 -11L3 -3.500L11 -3L5 2.500L7 10L0 6L-7 10L-5 2.500L-11 -3L-3 -3.500Z" fill="#ffd15c"/><path d="M0 -6L1.500 -1.500L6 -1" stroke="#fff6d0" stroke-width=1.600 fill=none />',
'reg':'<path d="M-10 0H-5L-2 -7L2 7L5 0H10" stroke="#6fe08c" stroke-width=3 fill=none stroke-linecap=round stroke-linejoin=round />'}
def ico(k,s=26): return f'<svg width={s} height={s} viewBox="-14 -12 28 24" style="flex:none">{I[k]}</svg>'
def duck(): return '<path d="M-30 6Q-34 28 0 28Q32 28 32 4Q26 12 14 6Q-6 -2 -30 6Z" fill="#ffc93f"/><path d="M-30 6Q-34 28 0 28Q32 28 32 4Q30 20 0 21Q-24 21 -30 6Z" fill="#e8982c"/><circle cx=-12 cy=-10 r=18 fill="#ffd861"/><path d="M-26 -18Q-20 -28 -8 -26" stroke="#fff3b8" stroke-width=3.400 fill=none stroke-linecap=round /><path d="M-28 -8Q-42 -8 -42 -2Q-34 4 -26 0Z" fill="#ff9444"/><circle cx=-17 cy=-13 r=3.400 fill="#2a2350"/><circle cx=-18 cy=-14.500 r=1.200 fill="#fff"/><path d="M2 8Q14 18 26 8Q16 4 2 8Z" fill="#ffe28a"/>'
def orb(): return '<path d="M-20 24Q0 34 20 24L15 14H-15Z" fill="#c98a3a"/><path d="M-20 24Q0 34 20 24L19 20Q0 29 -19 20Z" fill="#8a5a2c"/><circle cy=-5 r=25 fill="#7a55d8"/><circle cy=-5 r=25 fill="#b98cff" opacity=.35 /><path d="M-17 -12Q-8 -28 8 -25Q-6 -16 -8 -2Q-16 -2 -17 -12Z" fill="#e6d2ff" opacity=.8 /><path d="M-6 6Q4 -4 14 2" stroke="#ff9ce0" stroke-width=3 fill=none stroke-linecap=round opacity=.8 />'+star(8,-10,5,'#fff0bd')
def pepper(): return '<path d="M-14 -16Q-24 8 -2 24Q12 32 26 28Q6 20 8 -4Q9 -16 -2 -19Q-10 -21 -14 -16Z" fill="#ff8a34"/><path d="M-10 -12Q-16 6 0 18" stroke="#ffd29a" stroke-width=3.600 fill=none stroke-linecap=round /><path d="M-15 -14Q-4 -24 9 -12Q2 -14 -2 -12Q-8 -10 -15 -14Z" fill="#4f9a6a"/><path d="M-3 -18Q-4 -28 6 -31" stroke="#4f9a6a" stroke-width=4 fill=none stroke-linecap=round />'
PIC={'duck':duck,'orb':orb,'pepper':pepper}
def pic(k,s): 
    if k[:2]=='st': return f'<img src="L_{k}.png" style="width:{s}px;height:{s}px">'
    return f'<svg width={s} height={s} viewBox="-46 -40 92 80">{PIC[k]()}</svg>'
dummy=lambda f='':f'<g><path d="M0 14V30M-10 30H10" stroke="#8a5a3c" stroke-width=5 stroke-linecap=round /><circle r=17 fill="#e8d3b0"/><circle r=11.500 fill="#8d7be0"/><circle r=5.500 fill="#e8d3b0"/>{f}</g>'
vine=dummy('<path d="M-20 18C-8 10 20 14 16 2C10 -8 -18 0 -15 -10C-10 -20 12 -12 18 -20" stroke="#5fc77a" stroke-width=5 fill=none stroke-linecap=round /><path d="M16 2Q26 -4 27 5Q20 9 16 2ZM-15 -10Q-26 -12 -25 -3Q-18 0 -15 -10Z" fill="#7de093"/>')
def demo(k,w=96,h=60):
    b={'st_n':vine,'st_f':dummy('<g transform="translate(0 -14) scale(.95)">'+glyph('f')+'</g><g transform="translate(13 -6) scale(.6)">'+glyph('f')+'</g>'),
       'st_i':'<g><path d="M-22 -18L0 -27L22 -18V16L0 26L-22 16Z" fill="#a6e8ff" opacity=.55 /></g>'+dummy()+'<path d="M-22 -18L0 -27L22 -18V16L0 26L-22 16Z" fill="#dff6ff" opacity=.35 stroke="#dff6ff" stroke-width=2 />',
       'duck':'<g transform="translate(-26 4) scale(.7)">'+dummy()+'</g><g transform="translate(26 4) scale(.7)">'+dummy()+'</g><path d="M-52 -22L-30 -8Q0 -34 22 -8" stroke="#ffe08a" stroke-width=3.400 fill=none stroke-dasharray="1 7" stroke-linecap=round /><circle cx=22 cy=-9 r=5 fill="#ffe08a"/>',
       'orb':'<g transform="translate(26 -4) scale(.75)">'+dummy()+'</g><path d="M-50 20Q0 26 14 4" stroke="#e6b8ff" stroke-width=3.400 fill=none stroke-dasharray="1 7" stroke-linecap=round /><circle cx=13 cy=5 r=5 fill="#e6b8ff"/>',
       'pepper':'<circle r=26 fill="#ffb347" opacity=.4 /><circle r=16 fill="#fff0b0" opacity=.8 /><path d="M-30 -14L-20 -9M30 -14L20 -9M-28 16L-18 11M28 16L18 11M0 -30V-21" stroke="#ffb347" stroke-width=4 stroke-linecap=round />'}[k]
    return f'<svg width={w} height={h} viewBox="-55 -32 110 66">{b}</svg>'
num=lambda t,s=24,c='#fff':f'<span style="font:700 {s}px/1 B;color:{c};padding-top:.18em">{t}</span>'
def price(p,ok=1,st=''): return f'<div class=pr style="{"" if ok else "opacity:.45;"}{st}">{coin(24)}{num(p,25,"#ffe6a8")}</div>'
reroll=lambda s=34:f'<svg width={s} height={s} viewBox="0 0 24 24" fill=none stroke="#fff" stroke-width=2.800 stroke-linecap=round stroke-linejoin=round><path d="M20 5V10H15M4 19V14H9"/><path d="M19 10A8 8 0 0 0 5 8.500M5 14A8 8 0 0 0 19 15.500"/></svg>'
crown='<path d="M-10 6L-12 -6L-5 -1L0 -9L5 -1L12 -6L10 6Z" fill="#ffd15c"/><path d="M-10 6H10V9H-10Z" fill="#e59a2c"/>'
def track(n=7,x=16,y=18,w=232):
    o=f'<path d="M0 0H{w-36}" stroke="#3c3388" stroke-width=5 stroke-linecap=round /><path d="M0 0H{(w-36)*(n-1)/14:.0f}" stroke="#ffc766" stroke-width=5 stroke-linecap=round />'
    for k in range(15):
        X=(w-36)*k/14
        if k in(4,9): o+=f'<circle cx={X:.0f} r=9 fill="{"#ffc766" if k<n-1 else "#3c3388"}"/><g transform="translate({X:.0f} 0) scale(.55)">{crown if k>=n-1 else crown.replace("#ffd15c","#5a3a10").replace("#e59a2c","#5a3a10")}</g>'
        elif k==14: o+=f'<circle cx={X:.0f} r=14 fill="#3c3388"/><g transform="translate({X:.0f} 0) scale(.85)">{crown}</g>'
        elif k==n-1: o+=f'<circle cx={X:.0f} r=12.5 fill="#fff"/><text x={X:.0f} y=6.5 text-anchor=middle font-family=B font-weight=800 font-size=18 fill="#2a1f66">{n}</text>'
        else: o+=f'<circle cx={X:.0f} r=3.600 fill="{"#ffc766" if k<n-1 else "#5a4fb0"}"/>'
    return f'<div class=pan style="left:{x-4}px;top:{y-4}px;width:{w+8}px;height:48px;border-radius:24px"></div><svg style="left:{x}px;top:{y}px" width={w} height=40 viewBox="-14 -20 {w} 40">{o}</svg>'
gold=lambda v=48,x=272,y=14:f'<div class="pan fl" style="left:{x}px;top:{y}px;width:104px;height:48px;border-radius:24px">{coin(30)}{num(v,30,"#ffe6a8")}</div>'
# ---------- the ring with 8 places (a 390 x 320 block)
Tn,Ln,Rn=(195,82),(92,252),(298,252); q1,q2,q3=(124,150),(195,276),(266,150)
def nd(p,n,e,fx,dim=0,hot=0):
    x,y=p;a,b,c,d=EL[e]; r=50
    o=glow(x,y,76,b,.45)+svg(f'<circle cx={x} cy={y} r={r} fill="#201a5c"/><circle cx={x} cy={y} r={r} fill="{c}" opacity=.14 /><circle cx={x} cy={y} r={r} fill=none stroke="{"#ffe9a0" if hot else b}" stroke-width={3.4 if hot else 2} opacity={1 if hot else .75} />',330)+im(n,x-23,y-62,46,'height:124px;transform:rotate(38deg)')
    q=''
    for k,g in enumerate(fx):
        gx=x+(-17 if k==0 else 17)*(len(fx)>1); nw=g[0]=='+'; g=g[-1]
        q+=f'<g transform="translate({gx} {y+r})"><circle r=15 fill="#15114a"/><circle r=15 fill=none stroke="{"#ffe9a0" if nw else EL[g][1]}" stroke-width={3 if nw else 1.6} /><g transform="scale(.6)" opacity={.8 if nw else 1}>{glyph(g)}</g></g>'
    return o+svg(q,330)
def sk(p,e,mode=''):
    x,y=p; hot=mode=='hot'
    o=(glow(x,y,46,'#ffe9a0',.8) if hot else glow(x,y,38,EL[e][1],.45) if e else '')+svg(f'<circle cx={x} cy={y} r=25 fill="#15114a"/><circle cx={x} cy={y} r=25 fill=none stroke="{"#ffe9a0" if hot else V}" stroke-width={3 if hot else 1.6} {"stroke-dasharray=%s6 4%s"%(chr(34),chr(34)) if hot or not e else ""} />',330)
    return o+(im('st_'+e,x-23,y-23,46,'opacity:.6' if hot else '') if e else '')
def bs(x,y,k,e,mode=''):
    hot=mode=='hot'; b=badge(0,0,k,'f',1); b=b[:b.rindex('<path d="M0 15C')]+'</g>' if '<path d="M0 15C' in b else b
    lock='<g transform="translate(0 2)"><path d="M-6 -4V-9A6 6 0 0 1 6 -9V-4" stroke="#cfc6ff" stroke-width=3.400 fill=none /><rect x=-10 y=-4 width=20 height=15 rx=4 fill="#cfc6ff"/><circle cy=3 r=2.600 fill="#2a1f66"/></g>' if mode=='lock' else ''
    return (glow(x,y,56,'#ffe9a0',.8) if hot else '')+svg(f'<g transform="translate({x} {y}) scale(1.02)" {"opacity=.55" if mode=="lock" else ""}>{b}{lock}</g>',330)+(im('st_'+e,x-20,y-20,40,'opacity:.6' if hot else '') if e else '')
def ring(x=0,y=0,s=1,pick=None,lock=0):
    f=pick
    L1=[(Tn,q1,'w'),(q1,Ln,'w'),(Ln,q2,'n'),(q2,Rn,'n')]; l=''.join(ln(a,b,EL[c][1],4.5) for a,b,c in L1)
    l+=ln(Tn,q3,'#ffe9a0' if f else '#5a4fb0',5 if f else 3)+ln(q3,Rn,'#ffe9a0' if f else '#5a4fb0',5 if f else 3)
    hat=f'<g transform="translate(195 178) scale(.62)"><circle r=46 fill="#201a5c"/><circle r=46 fill=none stroke="{V}" stroke-width=2 opacity=.6 /></g>'
    return f'<div class=k style="left:{x}px;top:{y}px;width:390px;height:330px;transform:scale({s});transform-origin:0 0">'+svg(l+hat,330)+im('hat_v',169,152,52)+nd(Tn,'wd_s1','s',['w']+(['+'+f] if f else []))+nd(Ln,'wd_i1','i',['w','n'])+nd(Rn,'wd_f1','f',['n']+(['+'+f] if f else []))+sk(q1,'w')+sk(q2,'n')+sk(q3,f,'hot' if f else '')+bs(48,62,'a','s' if not f else 's')+bs(342,62,'r',f if (f and not lock) else None,'hot' if (f and not lock) else ('lock' if lock else ''))+'</div>'
stat=lambda k,v,to=None,up=1:f'<div class="st">{ico(k,28)}{num(v,22)}'+(f'<svg width=16 height=16 viewBox="0 0 10 10"><path d="{"M5 1L9.500 9H.500Z" if up else "M5 9L9.500 1H.500Z"}" fill="{"#7df0a0" if up else "#ffb45c"}"/></svg>{num(to,25,"#7df0a0" if up else "#ffb45c")}' if to else '')+'</div>'
STAT=[('hp',24),('dmg',12),('as',8),('spd',5),('crit',10),('reg',2)]
bg=lambda hz=420:svg(night(844,hz,moon=(334,-300,20)))+svg('<rect width=390 height=844 fill="#120f3d" opacity=.5 />')
go=lambda x,y,w,h:f'<div class=go style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">{arrow(42)}</div>'
rr=lambda x,y,w,h,p=2:f'<div class="pan fl" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;gap:9px">{reroll()}{coin(24)}{num(p,26,"#ffe6a8")}</div>'
# ---------- A: everything on one screen
def cardA(x,k,p,ok=1,mode=''):
    c=EL[k[-1]][1] if k[:2]=='st' else '#b9a6ff'
    dy=-14 if mode=='on' else 0
    return (glow(x+57,570+dy,90,c,.35) if mode!='dim' else '')+f'<div class="pan cd {mode}" style="left:{x}px;top:{484+dy}px;width:114px;height:206px;border-top:4px solid {c}"><div style="margin-top:10px">{pic(k,78)}</div><div style="margin:2px 0 4px">{demo(k,92,56)}</div>{price(p,ok)}</div>'
statbar=lambda y,dim='':f'<div class="pan fl" style="left:14px;top:{y}px;width:362px;height:46px;justify-content:space-between;padding:0 14px;{dim}">'+''.join(f'<span class=fl style="gap:4px">{ico(k,24)}{num(v,20)}</span>' for k,v in STAT)+'</div>'
A1=bg()+track()+gold()+ring(0,72)+statbar(418)+cardA(14,'st_f',12)+cardA(138,'duck',20)+cardA(262,'st_i',60,0)+rr(14,716,150,92)+go(176,716,200,92)
A2=bg()+track()+gold()+ring(0,72,1,'f')+statbar(418,'opacity:.35')+cardA(138,'duck',20,1,'dim')+cardA(262,'st_i',60,0,'dim')+cardA(14,'st_f',12,1,'on')+rr(14,716,150,92).replace('class="pan fl" style="','class="pan fl" style="opacity:.35;')+go(176,716,200,92).replace('class=go style="','class=go style="opacity:.35;')+f'<svg style="left:0;top:0" width=390 height=844 fill=none stroke="#ffe9a0" stroke-width=4 stroke-dasharray="1 11" stroke-linecap=round><path d="M100 464C120 384 176 316 246 246"/></svg>'
def bar3(ch): 
    o=''
    for k,v in STAT:
        t=ch.get(k); up=t and t>v; c='#7df0a0' if up else '#ffb45c'
        o+=f'<span class=fl style="gap:4px;{"" if t else "opacity:.35"}">{ico(k,24)}{num(t or v,24 if t else 20,c if t else "#fff")}'+(f'<svg width=13 height=13 viewBox="0 0 10 10"><path d="{"M5 1L9.500 9H.500Z" if up else "M5 9L9.500 1H.500Z"}" fill="{c}"/></svg>' if t else '')+'</span>'
    return f'<div class="pan fl on" style="left:10px;top:414px;width:370px;height:54px;justify-content:space-between;padding:0 12px">{o}</div>'
buy=lambda x,w,p:f'<div class="go" style="left:{x}px;top:716px;width:{w}px;height:92px;gap:12px;background:linear-gradient(#ffd97a,#e59a2c)"><svg width=44 height=40 viewBox="0 0 20 17" fill=none stroke="#4a2a26" stroke-width=3.600 stroke-linecap=round stroke-linejoin=round><path d="M2 9L8 14L18 3"/></svg>{coin(30)}{num(p,34,"#4a2a26")}</div>'
no=lambda x,w:f'<div class="pan fl" style="left:{x}px;top:716px;width:{w}px;height:92px"><svg width=36 height=36 viewBox="0 0 24 24" stroke="#fff" stroke-width=3.600 stroke-linecap=round><path d="M5 5L19 19M19 5L5 19"/></svg></div>'
A3=bg()+track()+gold()+ring(0,72).replace('transform-origin:0 0"','transform-origin:0 0;opacity:.45"')+bar3({'crit':14,'spd':4})+cardA(14,'st_f',12,1,'dim')+cardA(262,'st_i',60,0,'dim')+cardA(138,'duck',20,1,'on')+no(14,150)+buy(176,200,20)
halg=glow(195,348,74,'#ffe9a0',.9)
hal=svg('<circle cx=195 cy=348 r=30 fill=none stroke="#ffe9a0" stroke-width=3.500 />')
wnd=lambda n,c:f'<div class=fl style="width:84px;height:84px;border-radius:50%;background:#201a5c;box-shadow:inset 0 0 0 2px {c}"><img src="L_{n}.png" style="height:92px;transform:rotate(38deg);position:static"></div>'
A4=bg()+track()+gold()+halg+ring(0,72)+hal+statbar(418,'opacity:.35')+f'<div class="pan fl on" style="left:14px;top:484px;width:362px;height:206px;justify-content:space-between;padding:0 14px"><img src="L_st_n.png" style="width:104px">{f'<svg width=118 height=92 viewBox="-32 -32 64 66">{vine}</svg>'}<div class=fl style="gap:0;flex-direction:column;gap:10px;width:96px">{wnd("wd_i1",EL["i"][1])}{wnd("wd_f1",EL["f"][1])}</div></div>'+no(14,150)+f'<div class="pan fl" style="left:176px;top:716px;width:200px;height:92px;gap:8px"><img src="L_st_n.png" style="width:54px"><svg width=30 height=26 viewBox="0 0 30 26" fill=none stroke="#ffe6a8" stroke-width=4 stroke-linecap=round stroke-linejoin=round><path d="M3 13H25M16 4L26 13L16 22"/></svg>{coin(32)}{num("6",34,"#ffe6a8")}</div>'
# ---------- B: a market stall
awn=''.join(f'<path d="M{k*48.75:.1f} 0H{(k+1)*48.75:.1f}V34Q{(k+.5)*48.75:.1f} 58 {k*48.75:.1f} 34Z" fill="{"#7a55d8" if k%2==0 else "#ffd98a"}"/><path d="M{k*48.75:.1f} 28V34Q{(k+.5)*48.75:.1f} 58 {(k+1)*48.75:.1f} 34V28Q{(k+.5)*48.75:.1f} 50 {k*48.75:.1f} 28Z" fill="#120f3d" opacity=.28 />' for k in range(8))
stall=svg(f'<rect y=424 width=390 height=420 fill="#2a1c46"/><rect y=440 width=390 height=196 fill="#1a1238"/>'+''.join(f'<path d="M{x} 440V636" stroke="#2f2152" stroke-width=3 />' for x in range(30,390,46))+'<rect y=628 width=390 height=26 fill="#a9713a"/><rect y=628 width=390 height=7 fill="#d59a5a"/><rect y=654 width=390 height=190 fill="#5e3a34"/>'+''.join(f'<path d="M{x} 654V844" stroke="#472a2c" stroke-width=3 />' for x in range(48,390,58))+f'<g transform="translate(0 416)">{awn}</g>')
def good(cx,k,p,ok=1,mode=''):
    o=('' if mode=='dim' else glow(cx,566,82,'#ffc766',.32))+f'<div style="left:{cx-56}px;top:{516 if mode!="on" else 488}px;width:112px;{"opacity:.3" if mode=="dim" else ""}">{pic(k,112)}</div>'
    return o+f'<div class=tag style="left:{cx-44}px;top:640px;{"opacity:.45" if not ok or mode=="dim" else ""}">{coin(24)}{num(p,25,"#4a2a26")}</div>'
B1=bg(380)+track()+gold()+ring(0,72)+stall+good(70,'st_f',12)+good(195,'duck',20)+good(320,'st_i',60,0)+rr(14,722,150,92)+go(176,722,200,92)
bub=f'<div class="pan" style="left:22px;top:384px;width:346px;height:118px;border-radius:26px;box-shadow:inset 0 0 0 2.5px #ffe9a0,0 0 30px #ffdc7a66;background:#2b2470"></div><div style="left:36px;top:398px">{demo("duck",150,96)}</div><div style="left:196px;top:398px;display:flex;flex-direction:column;gap:6px">{stat("crit",10,14)}{stat("spd",5,4,0)}</div><svg style="left:180px;top:500px" width=30 height=20 viewBox="0 0 30 20"><path d="M0 0H30L15 19Z" fill="#2b2470"/></svg>'
B2=bg(380)+track()+gold()+ring(0,72).replace('transform-origin:0 0"','transform-origin:0 0;opacity:.5"')+stall+good(70,'st_f',12,1,'dim')+good(320,'st_i',60,0,'dim')+good(195,'duck',20)+bub+f'<div class="go" style="left:94px;top:722px;width:202px;height:92px;gap:12px;background:linear-gradient(#ffd97a,#e59a2c)"><svg width=44 height=40 viewBox="0 0 20 17" fill=none stroke="#4a2a26" stroke-width=3.600 stroke-linecap=round stroke-linejoin=round><path d="M2 9L8 14L18 3"/></svg>{coin(30)}{num(20,34,"#4a2a26")}</div>'
# ---------- C: one step at a time
def wide(y,k,p,ok=1):
    c=EL[k[-1]][1] if k[:2]=='st' else '#b9a6ff'
    return glow(76,y+72,80,c,.35)+f'<div class="pan fl" style="left:14px;top:{y}px;width:362px;height:146px;justify-content:space-between;padding:0 16px 0 14px;border-left:5px solid {c}">{pic(k,100)}{demo(k,128,82)}{price(p,ok,"flex-direction:column;width:70px;height:84px;gap:2px;border-radius:18px")}</div>'
C1=bg(300)+track()+gold()+wide(82,'st_f',12)+wide(242,'duck',20)+wide(402,'st_i',60,0)+f'<div class="pan fl" style="left:14px;top:568px;width:362px;height:122px;justify-content:space-between;padding:0 16px"><div style="position:relative;width:108px;height:112px" class=k>{ring(-8,8,.31)}</div><div style="display:grid;grid-template-columns:repeat(3,auto);gap:10px 18px">'+''.join(f'<span class=fl style="gap:4px;justify-content:flex-start">{ico(k,26)}{num(v,22)}</span>' for k,v in STAT)+'</div></div>'+rr(14,716,150,92)+go(176,716,200,92)
C2=bg(420)+track()+gold()+ring(0,110,1,'f')+f'<div class=touch style="left:130px;top:542px;width:130px;height:130px"></div>'+glow(195,607,80,'#ffb648',.6)+im('st_f',143,555,104)+f'<svg style="left:0;top:0" width=390 height=844 fill=none stroke="#ffe9a0" stroke-width=4 stroke-dasharray="1 11" stroke-linecap=round><path d="M206 536C214 470 226 380 258 290"/></svg>'+f'<div class="pan fl" style="left:145px;top:730px;width:100px;height:78px"><svg width=34 height=34 viewBox="0 0 24 24" stroke="#fff" stroke-width=3.600 stroke-linecap=round><path d="M5 5L19 19M19 5L5 19"/></svg></div>'
X='''<style>@font-face{font-family:B;src:url(../mk/Baloo.ttf);font-weight:400 800}.k>*{position:absolute}.fl{display:flex;align-items:center;justify-content:center;gap:8px}.fl svg,.cd svg,.cd img{position:static}.pr{display:flex;align-items:center;justify-content:center;gap:6px;background:#120f3d;border-radius:14px;padding:5px 12px;box-shadow:inset 0 0 0 1.5px #ffc76655}.cd{display:flex;flex-direction:column;align-items:center}.dim{opacity:.35}.on{box-shadow:inset 0 0 0 3px #ffe9a0,0 0 30px #ffdc7a88}
.k svg,.k img{position:absolute!important}.tag{width:88px;height:40px;background:#ffe9c4;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:5px;box-shadow:0 3px 6px #0006}.st{display:flex;align-items:center;gap:6px;height:44px}
.w{width:866px;padding:22px 24px 30px;background:#100d2e;display:grid;grid-template-columns:390px 390px;gap:14px 38px;font:700 30px/1.15 B;color:#ffd98a}.w .p{border-radius:34px;height:844px}.w h2{grid-column:1/3;margin:14px 0 0;font:700 34px/1.15 B}.w h2 small{display:block;font:500 23px/1.25 B;color:#cfc8f5}</style>'''
two=lambda a:''.join(f'<h3>{t}</h3>' for t,_ in a)+''.join(f'<div class=p>{h}</div>' for _,h in a)
X+='<style>.w h3{margin:8px 0 -6px;font:500 25px/1.2 B;color:#cfc8f5}</style>'
page=lambda b:CSS+X+'<div class=w>'+b+'</div>'
open('art/pS1.html','w').write(page('<h2>A. Wszystko na jednym ekranie</h2>'+two([('1. Wchodzisz do sklepu',A1),('2. Dotykasz runy',A2)])+two([('3. Dotykasz przedmiotu',A3),('4. Dotykasz swojej runy',A4)])))
open('art/pS2.html','w').write(page('<h2>B. Stragan</h2>'+two([('1. Wchodzisz do sklepu',B1),('2. Dotykasz przedmiotu',B2)])+'<h2>C. Krok po kroku</h2>'+two([('1. Wybierasz towar',C1),('2. Wybierasz miejsce',C2)])))
