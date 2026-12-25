from sklep import *
import sklep
sm=lambda up,s=15:f'<svg width={s} height={s} viewBox="0 0 10 10"><path d="{"M5 1L9.500 9H.500Z" if up else "M5 9L9.500 1H.500Z"}" fill="{"#7df0a0" if up else "#ffb45c"}"/></svg>'
ch=lambda k,v:f'<span class=fl style="gap:5px;justify-content:flex-start;width:84px">{ico(k,28)}{sm(v>0)}{num(abs(v),24,"#7df0a0" if v>0 else "#ffb45c")}</span>'
IT={'duck':(20,[('crit',4),('spd',-1)]),'orb':(26,[('dmg',3),('hp',-4)]),'pepper':(60,[('as',2),('reg',1)])}
def row(y,k,h,mode='',pr=None,ok=1,big=96):
    rune=k[:2]=='st'; c=EL[k[-1]][1] if rune else '#b9a6ff'
    mid_=demo(k,130 if rune else 92,84 if rune else 60)
    st='' if rune else '<div style="display:flex;flex-direction:column;gap:8px">'+''.join(ch(*z) for z in IT[k][1])+'</div>'
    p='' if pr is None else price(pr,ok,"flex-direction:column;width:58px;height:80px;gap:3px;border-radius:18px;padding:5px 4px")
    pad='0 34px 0 26px' if (rune and pr is None) else '0 12px 0 10px'
    return ('' if mode=='dim' else glow(66,y+h/2,72,c,.35))+f'<div class="pan fl {mode}" style="left:14px;top:{y}px;width:362px;height:{h}px;justify-content:space-between;padding:{pad};border-left:5px solid {c}">{pic(k,big)}{mid_}{st}{p}</div>'
def stats(y,chg={},h=112):
    o=''
    for k,v in STAT:
        t=chg.get(k); up=bool(t and t>v); c='#7df0a0' if up else '#ffb45c'
        o+=f'<span class=fl style="gap:6px;justify-content:flex-start;{"opacity:.4" if chg and not t else ""}">{ico(k,30)}{num(t or v,26,c if t else "#fff")}{sm(up) if t else ""}</span>'
    return f'<div class="pan {"on" if chg else ""}" style="left:14px;top:{y}px;width:362px;height:{h}px;display:grid;grid-template-columns:repeat(3,1fr);align-items:center;padding:8px 8px 8px 24px">{o}</div>'
# ---- way 1: two steps, runes are a gift, coins buy items only
steps=lambda n:''.join(f'<div class="fl" style="left:{x}px;top:14px;width:48px;height:48px;border-radius:50%;background:{"#ffe9a0" if on else "#201a5c"};box-shadow:{"0 0 22px #ffdc7a88" if on else "inset 0 0 0 1.5px #8d7be0"};{"" if on else "opacity:.6"}">{q}</div>' for x,on,q in ((272,n==1,'<img src="L_st_n.png" style="width:36px">'),(328,n==2,f'<svg width=38 height=34 viewBox="-46 -40 92 80">{duck()}</svg>')))
P1=bg(300)+track()+steps(1)+row(78,'st_f',134)+row(222,'st_i',134)+row(366,'st_n',134)+'<div class=pan style="left:14px;top:516px;width:362px;height:310px"></div>'+ring(25,526,.87)
P2=bg(420)+track()+steps(1)+ring(0,96,1,'f')+'<div class=touch style="left:130px;top:542px;width:130px;height:130px"></div>'+glow(195,607,80,'#ffb648',.6)+im('st_f',143,555,104)+'<svg style="left:0;top:0" width=390 height=844 fill=none stroke="#ffe9a0" stroke-width=4 stroke-dasharray="1 11" stroke-linecap=round><path d="M206 536C214 466 226 370 258 276"/></svg>'+no(120,150)
items=lambda sel=None:''.join(row(y,k,146,('on' if sel==k else 'dim') if sel else '',IT[k][0],IT[k][0]<=48,92) for y,k in ((82,'duck'),(240,'orb'),(398,'pepper')))
P3=bg(300)+track(7,16,18)+gold()+items()+stats(562)+rr(14,716,150,92)+go(176,716,200,92)
P4=bg(300)+track()+gold()+items('duck')+stats(562,{'crit':14,'spd':4})+no(14,150)+buy(176,200,20)
# ---- way 2: two stalls, one purse
def tabs(n):
    o=''
    for i,(x,q) in enumerate(((14,'<img src="L_st_n.png" style="width:52px">'),(200,f'<svg width=60 height=52 viewBox="-46 -40 92 80">{duck()}</svg>'))):
        on=i==n; o+=f'<div class="pan fl" style="left:{x}px;top:76px;width:176px;height:66px;{"box-shadow:inset 0 0 0 3px #ffe9a0,0 0 24px #ffdc7a66;" if on else "opacity:.5;"}">{q}</div>'
    return o
S1=bg(300)+track()+gold()+tabs(0)+row(154,'st_f',116,'',12,1,86)+row(280,'st_i',116,'',12,1,86)+row(406,'st_n',116,'',14,1,86)+'<div class=pan style="left:14px;top:534px;width:362px;height:170px"></div>'+ring(98,540,.48)+rr(14,716,150,92)+go(176,716,200,92)
S2=bg(300)+track()+gold()+tabs(1)+''.join(row(y,k,116,'',IT[k][0],IT[k][0]<=48,84) for y,k in ((154,'duck'),(280,'orb'),(406,'pepper')))+stats(534,h=170)+rr(14,716,150,92)+go(176,716,200,92)
open('art/pT1.html','w').write(page('<h2>1. Dwa kroki</h2>'+two([('Wybierasz jedną runę',P1),('Wkładasz ją w miejsce',P2)])+two([('Potem przedmioty za monety',P3),('Dotykasz przedmiotu',P4)])))
open('art/pT2.html','w').write(page('<h2>2. Dwa stoiska</h2>'+two([('Stoisko z runami',S1),('Stoisko z przedmiotami',S2)])))
