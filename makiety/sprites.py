import math, random, json
random.seed(3)
EL={'f':('#fff1b0','#ffb648','#f2782a','#a8431c'),'i':('#ffffff','#a9e8ff','#4fb2ee','#2c5fb8'),'s':('#fffbd0','#ffe35a','#e8a92a','#9a6420'),'n':('#ffe4f2','#ff9ccb','#d9609f','#7d3576'),'w':('#d8fbff','#5fd6e6','#2b93c9','#1f4f96')}
def star(x,y,r,c='#ffd98a',o=1): return '<path d="M'+'L'.join(f'{x+(r if k%2==0 else r*.42)*math.sin(k*math.pi/5):.1f} {y-(r if k%2==0 else r*.42)*math.cos(k*math.pi/5):.1f}' for k in range(10))+f'Z" fill="{c}" opacity={o} />'
def crystal(e,x=0,y=0,s=1,rot=0):
    a,b,c,d=EL[e]
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M0 -26L-11 -8L-8 10L0 17L8 10L11 -8Z" fill="{c}"/><path d="M0 -26L-11 -8L-3 -4Z" fill="{b}"/><path d="M0 -26L-3 -4L4 -5Z" fill="{a}"/><path d="M0 -26L4 -5L11 -8Z" fill="{b}" opacity=.8 /><path d="M-11 -8L-8 10L0 17L-3 -4Z" fill="{b}" opacity=.55 /><path d="M11 -8L8 10L0 17L4 -5Z" fill="{d}" opacity=.7 /><path d="M-7 -8L-2 -17" stroke="#fff" stroke-width=1.8 opacity=.9 stroke-linecap=round /></g>'
def wand(e,lv=1,x=0,y=0,rot=0,s=1,L=112):
    o=f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
    o+=f'<path d="M-3 30C-5 0 4 -30 -1 {-L+22}L5 {-L+22}C9 -30 1 0 5 30Q1 34 -3 30Z" fill="#7b4a2b"/><path d="M-1 28C-3 0 6 -30 1 {-L+24}" stroke="#b97b45" stroke-width=2 fill=none /><path d="M4 26C1 0 8 -30 4 {-L+24}" stroke="#4a2a26" stroke-width=1.6 fill=none />'
    for yy in (18,8,-2): o+=f'<path d="M-4 {yy}Q1 {yy+4} 6 {yy}" stroke="#d6a24a" stroke-width=3 fill=none />'
    o+=f'<path d="M-5 {-L+30}Q2 {-L+36} 9 {-L+30}L10 {-L+22}Q2 {-L+28} -6 {-L+22}Z" fill="#e9b04c"/><circle cx=1 cy=32 r=5 fill="#e9b04c"/><circle cx=0 cy=31 r=1.8 fill="#fff0bd"/>'
    if lv>=2: o+=f'<path d="M-14 {-L+14}Q-24 {-L+2} -16 {-L-12}Q-14 {-L+2} -6 {-L+18}ZM18 {-L+14}Q28 {-L+2} 20 {-L-12}Q18 {-L+2} 10 {-L+18}Z" fill="#e9b04c"/>'
    o+=f'<path d="M-9 {-L+20}Q-18 {-L+6} -10 {-L-6}Q-11 {-L+6} -2 {-L+22}ZM13 {-L+20}Q22 {-L+6} 14 {-L-6}Q15 {-L+6} 6 {-L+22}Z" fill="#a9713a"/>'
    if e: o+=crystal(e,2,-L+2,1.05 if lv<2 else 1.28)
    else: o+=f'<circle cx=2 cy={-L+4} r=14 fill="#15123c"/><circle cx=2 cy={-L+4} r=14 fill=none stroke="#ffd98a" stroke-width=2.4 stroke-dasharray="5 4"/>'
    return o+'</g>'
def glyph(k):
    a,b,c,d=EL[k]
    if k=='f': return f'<path d="M0 15C-11 15 -14 5 -9 -2C-7 2 -5 2 -5 0C-6 -8 0 -13 3 -17C3 -10 12 -5 11 4C11 11 7 15 0 15Z" fill="{b}"/><path d="M0 12C-6 12 -7 5 -3 1C-2 4 1 3 1 -4C6 0 7 4 6 7C5 10 3 12 0 12Z" fill="{a}"/>'
    if k=='i': return ''.join(f'<path d="M0 0V-15M0 -9L-4.5 -13M0 -9L4.5 -13" transform="rotate({q})" stroke="{b}" stroke-width=3 stroke-linecap=round fill=none />' for q in range(0,360,60))+f'<circle r=3 fill="{a}"/>'
    if k=='s': return f'<path d="M5 -17L-10 3H-1L-6 17L11 -4H2Z" fill="{b}"/><path d="M4 -13L-5 1H1L-2 10L7 -3H0Z" fill="{a}"/>'
    if k=='n': return ''.join(f'<ellipse cy=-8.5 rx=5 ry=7.5 fill="{b}" transform="rotate({q})"/>' for q in range(0,360,72))+f'<circle r=4.6 fill="#ffe08a"/>'
    return f'<path d="M0 -16C6 -6 11 -1 11 6A11 11 0 0 1 -11 6C-11 -1 -6 -6 0 -16Z" fill="{b}"/><path d="M-5 5A6 6 0 0 0 1 11" stroke="{a}" stroke-width=2.6 fill=none stroke-linecap=round />'
def stone(k):
    return f'<path d="M-24 -9L-13 -25L6 -28L22 -17L28 3L19 21L0 28L-19 22L-28 6Z" fill="#6f6a9c"/><path d="M-24 -9L-13 -25L6 -28L2 -18L-14 -14Z" fill="#aaa5d2"/><path d="M6 -28L22 -17L16 -12L2 -18Z" fill="#918cbd"/><path d="M28 3L19 21L0 28L2 20L15 14L20 2Z" fill="#453f72"/><path d="M-24 -9L-14 -14L-19 6L-13 17L-19 22L-28 6Z" fill="#837eb0"/><path d="M-22 12L-15 8M17 -20L14 -13M21 8L15 9" stroke="#37315f" stroke-width=1.6 /><path d="M-26 8Q-22 14 -17 23L-10 25Q-14 15 -26 8Z" fill="#4f9a6a" opacity=.8 /><g>'+glyph(k)+'</g>'
def mage(l,r,t,hat=('#8a63dd','#5b3aa8','#3c2478'),lv=(1,1,1)):
    A,B,Cc=hat; o=''
    o+='<path d="M-34 112Q-40 138 -56 140Q-60 146 -52 147H-16Q-12 130 -14 112ZM34 112Q40 138 56 140Q60 146 52 147H16Q12 130 14 112Z" fill="#6b3f2a"/><path d="M-50 142H-18M18 142H50" stroke="#3b2130" stroke-width=4 /><path d="M-32 120Q-24 124 -15 120M15 120Q24 124 32 120" stroke="#b67a45" stroke-width=3 fill=none />'
    o+=wand(l,lv[0],-92,44,-7) if l!=0 else ''
    o+=wand(r,lv[1],92,44,7) if r!=0 else ''
    o+='<path d="M-15 0H15L20 126H-20Z" fill="#352a78"/><path d="M-6 40L-9 126M7 40L10 126" stroke="#241a58" stroke-width=3 />'
    o+='<path d="M-32 -22C-50 24 -60 80 -70 124C-50 136 -26 134 -12 126C-10 90 -6 50 -3 20Z" fill="#4a63d8"/><path d="M32 -22C50 24 60 80 70 124C50 136 26 134 12 126C10 90 6 50 3 20Z" fill="#3f54c4"/>'
    o+='<path d="M-40 34C-48 70 -54 100 -58 126L-46 130C-44 96 -38 60 -32 34ZM42 34C48 70 54 100 57 127L46 130C44 96 40 60 34 34Z" fill="#2f3f9e"/><path d="M-26 44C-32 80 -34 104 -36 131M26 44C31 80 32 104 34 131" stroke="#7f97f5" stroke-width=3 fill=none opacity=.8 />'
    o+='<path d="M-3 20C-6 50 -10 90 -12 126M3 20C6 50 10 90 12 126M-70 124C-50 136 -26 134 -12 126M70 124C50 136 26 134 12 126" stroke="#f0b750" stroke-width=4.5 fill=none stroke-linecap=round />'
    o+=star(-52,108,5)+star(-30,112,4)+star(52,108,5)+star(30,112,4)+star(-44,88,3)+star(44,88,3)
    o+='<path d="M-31 34Q0 46 31 34L33 46Q0 58 -33 46Z" fill="#7a4a2c"/><path d="M-8 39H9V54H-8Z" fill="#f0b750"/><path d="M-4 43H5V50H-4Z" fill="#7a4a2c"/><path d="M-32 48Q-42 52 -40 66Q-30 72 -22 66Q-20 54 -24 49Z" fill="#9b6238"/><path d="M-38 56Q-30 61 -22 56" stroke="#5a3324" stroke-width=2.5 fill=none /><circle cx=-30 cy=60 r=2 fill="#f0b750"/><path d="M24 50H32V56Q39 60 38 67Q30 74 20 67Q19 60 24 56Z" fill="#5fd6c6"/><path d="M23 63Q30 66 36 63" stroke="#c9fff4" stroke-width=2 fill=none /><rect x=24 y=47 width=8 height=5 fill="#b67a45"/>'
    for sx in (-1,1):
        o+=f'<g transform="scale({sx} 1)"><path d="M-30 -18C-58 -10 -80 8 -94 30L-72 58C-60 40 -46 28 -28 22Z" fill="{"#4f69e0" if sx<0 else "#4459cc"}"/><path d="M-40 -8C-58 0 -70 14 -80 30L-74 38C-64 22 -54 10 -36 4Z" fill="#7f97f5" opacity=.6 /><path d="M-94 30L-72 58" stroke="#f0b750" stroke-width=6 stroke-linecap=round /><ellipse cx=-85 cy=45 rx=15 ry=7 transform="rotate(52 -85 45)" fill="#241a58"/><path d="M-99 38Q-92 32 -84 38Q-80 46 -86 54Q-96 56 -101 48Z" fill="#f7c79b"/><path d="M-100 43H-89M-100 48H-89" stroke="#c98a66" stroke-width=1.8 /></g>'
    o+='<path d="M-42 -16C-34 -38 34 -38 42 -16C36 6 18 14 0 20C-18 14 -36 6 -42 -16Z" fill="#33449f"/><path d="M-42 -16C-36 6 -18 14 0 20C18 14 36 6 42 -16" stroke="#f0b750" stroke-width=3.6 fill=none /><circle cy=14 r=6 fill="#f0b750"/><circle cy=14 r=3.2 fill="#7ff0e0"/>'
    o+='<path d="M-31 -66Q-42 -44 -34 -24Q-28 -30 -27 -36Q-24 -24 -18 -22L18 -22Q24 -24 27 -36Q28 -30 34 -24Q42 -44 31 -66Z" fill="#7a4630"/><path d="M-32 -56Q-37 -42 -33 -30M32 -56Q37 -42 33 -30" stroke="#a9683f" stroke-width=3 fill=none />'
    o+='<path d="M-25 -64Q-28 -30 0 -20Q28 -30 25 -64Z" fill="#fbd0a6"/><path d="M-25 -64Q-26 -40 -14 -27Q-16 -46 -14 -64Z" fill="#e9ad84" opacity=.55 /><path d="M-26 -66H26V-57Q0 -51 -26 -57Z" fill="#c98a66" opacity=.7 />'
    o+='<ellipse cx=-10 cy=-48 rx=5.6 ry=6.4 fill="#fff"/><ellipse cx=11 cy=-48 rx=5.6 ry=6.4 fill="#fff"/><circle cx=-8.6 cy=-47 r=3.5 fill="#2b7f8f"/><circle cx=9.6 cy=-47 r=3.5 fill="#2b7f8f"/><circle cx=-8.6 cy=-47 r=1.7 fill="#1a1538"/><circle cx=9.6 cy=-47 r=1.7 fill="#1a1538"/><circle cx=-10 cy=-49 r=1.2 fill="#fff"/><circle cx=8.2 cy=-49 r=1.2 fill="#fff"/><path d="M-17 -56L-5 -54M18 -57L6 -54" stroke="#5e3324" stroke-width=3.4 stroke-linecap=round /><path d="M-1 -46Q3 -41 -1 -40" stroke="#c98a66" stroke-width=2 fill=none /><ellipse cx=-18 cy=-39 rx=4.5 ry=2.8 fill="#f59a86" opacity=.7 /><ellipse cx=19 cy=-39 rx=4.5 ry=2.8 fill="#f59a86" opacity=.7 />'
    if t!=0: o+='<path d="M-13 -37Q0 -40 14 -37Q13 -26 0 -24Q-12 -26 -13 -37Z" fill="#5a2238"/>'+wand(t,lv[2],-48,-32,90,.86,128)+'<path d="M-11 -37H12V-33H-11ZM-9 -30H10L8 -27H-7Z" fill="#fffaf0"/><path d="M-5 -37V-33M1 -37V-33M7 -37V-33M-3 -30V-27M4 -30V-27" stroke="#cfc3c0" stroke-width=1 />'
    else: o+='<path d="M-9 -33Q0 -26 10 -33" stroke="#8c4a46" stroke-width=2.6 fill=none stroke-linecap=round />'
    o+=f'<path d="M-62 -66C-44 -86 44 -86 62 -68C46 -54 -42 -52 -62 -66Z" fill="{B}"/><path d="M-60 -67C-42 -82 42 -82 60 -69C40 -74 -40 -74 -60 -67Z" fill="{A}"/><path d="M-36 -72C-33 -104 -20 -134 8 -148C26 -156 46 -148 49 -132C40 -138 30 -134 27 -126C34 -106 37 -88 37 -72C20 -64 -20 -64 -36 -72Z" fill="{B}"/><path d="M-32 -74C-28 -104 -16 -130 8 -144C2 -124 -10 -98 -10 -70C-20 -69 -28 -71 -32 -74Z" fill="{A}"/><path d="M27 -126C20 -122 12 -124 8 -130M30 -108C22 -102 12 -102 6 -108M14 -72C20 -84 24 -96 23 -110" stroke="{Cc}" stroke-width=3 fill=none />'
    o+='<path d="M-36 -78Q0 -66 37 -78L37 -88Q0 -76 -34 -88Z" fill="#f0b750"/><path d="M-34 -87Q0 -75 36 -87" stroke="#fff0bd" stroke-width=1.8 fill=none />'+star(-14,-104,7)+star(12,-94,4.5)+star(6,-128,4)+star(47,-128,5,'#fff0bd')
    return o
def slime(cols=('#dcff9c','#93df62','#4ea650','#2c6b4c'),ang=1):
    a,b,c,d=cols
    return f'<path d="M-40 26Q-44 -30 -4 -34Q42 -34 41 24Q48 32 38 34Q28 30 22 35Q10 38 2 34Q-10 40 -20 34Q-32 38 -42 33Q-48 30 -40 26Z" fill="{c}"/><path d="M-36 20Q-38 -28 -4 -30Q36 -30 36 16Q30 26 0 27Q-28 27 -36 20Z" fill="{b}"/><path d="M-30 4Q-28 -24 -4 -26Q14 -27 24 -14Q-4 -20 -14 -6Q-24 6 -30 4Z" fill="{a}" opacity=.75 /><ellipse cx=-17 cy=-17 rx=8 ry=4.6 fill="#fff" opacity=.92 transform="rotate(-30 -17 -17)"/><circle cx=-27 cy=-4 r=2.4 fill="#fff" opacity=.8 /><circle cx=24 cy=10 r=4 fill="{a}" opacity=.5 /><circle cx=16 cy=19 r=2.5 fill="{a}" opacity=.5 /><circle cx=-22 cy=17 r=3 fill="{a}" opacity=.45 /><ellipse cx=-10 cy=2 rx=7 ry=6.5 fill="#fffdf0"/><ellipse cx=13 cy=2 rx=7 ry=6.5 fill="#fffdf0"/><circle cx=-8 cy=4 r=3.4 fill="#1f2440"/><circle cx=11 cy=4 r=3.4 fill="#1f2440"/><path d="M-19 -5L-3 -1M22 -5L6 -1" stroke="{d}" stroke-width=5 stroke-linecap=round /><path d="M-8 15Q2 10 12 15" stroke="{d}" stroke-width=3 fill=none stroke-linecap=round /><path d="M7 13L9 18L11 14" fill="#fff"/>'
def shroom():
    return '<path d="M-14 6Q-18 30 -22 34H22Q18 30 14 6Z" fill="#f3e2c6"/><path d="M4 6Q8 30 6 34H22Q18 30 14 6Z" fill="#cfae9c"/><path d="M-20 34Q-28 40 -14 40H-4V34ZM20 34Q28 40 14 40H4V34Z" fill="#a37a86"/><path d="M-44 6Q-40 -36 0 -40Q40 -36 44 6Q24 16 0 15Q-24 16 -44 6Z" fill="#c65fc4"/><path d="M-40 2Q-34 -32 0 -36Q16 -36 26 -28Q-8 -26 -20 4Q-32 6 -40 2Z" fill="#f29be4"/><path d="M-44 6Q-24 16 0 15Q24 16 44 6Q42 -4 40 -8Q24 6 0 6Q-24 6 -40 -6Q-43 0 -44 6Z" fill="#7a3a8e" opacity=.6 /><ellipse cx=-20 cy=-14 rx=7 ry=8 fill="#fff3da"/><ellipse cx=6 cy=-24 rx=8 ry=6.5 fill="#fff3da"/><ellipse cx=27 cy=-8 rx=5.5 ry=7 fill="#fff3da"/><circle cx=4 cy=-4 r=4 fill="#fff3da"/><circle cx=-7 cy=19 r=3.6 fill="#2a1c46"/><circle cx=8 cy=19 r=3.6 fill="#2a1c46"/><path d="M-14 13L-3 16M15 13L4 16" stroke="#6d3f55" stroke-width=3.4 stroke-linecap=round /><path d="M-4 28Q0 24 5 28" stroke="#6d3f55" stroke-width=2.4 fill=none />'
def coon():
    return '<path d="M26 34Q58 34 54 4Q50 -12 40 -6Q44 14 22 18Z" fill="#8f8aa8"/><path d="M52 -4L41 2M55 10L44 11M49 24L40 19" stroke="#37304f" stroke-width=6 /><path d="M-24 36Q-30 4 0 -2Q30 4 26 36Q0 42 -24 36Z" fill="#8f8aa8"/><path d="M-14 36Q-16 12 0 8Q16 12 15 36Z" fill="#d9d3e2"/><path d="M-20 36Q-22 30 -12 30Q-4 32 -6 38H-20ZM20 36Q22 30 12 30Q4 32 6 38H20Z" fill="#37304f"/><path d="M-30 -36L-24 -14L-10 -26ZM30 -36L24 -14L10 -26Z" fill="#6d6787"/><path d="M-26 -30L-22 -18L-14 -25ZM26 -30L22 -18L14 -25Z" fill="#e7a9b4"/><path d="M-30 -10Q-26 -30 0 -30Q26 -30 30 -10Q20 8 0 9Q-20 8 -30 -10Z" fill="#a7a2bd"/><path d="M-27 -10Q-16 -20 -5 -10Q-8 0 -20 0ZM27 -10Q16 -20 5 -10Q8 0 20 0Z" fill="#37304f"/><path d="M-11 0Q0 -8 11 0Q8 9 0 9Q-8 9 -11 0Z" fill="#fff8f2"/><path d="M-4 -30Q0 -14 4 -30Z" fill="#6d6787"/><circle cx=-13 cy=-9 r=3.6 fill="#fff"/><circle cx=13 cy=-9 r=3.6 fill="#fff"/><circle cx=-12 cy=-8 r=2.2 fill="#1a1538"/><circle cx=12 cy=-8 r=2.2 fill="#1a1538"/><path d="M-3 0H3L0 3Z" fill="#1a1538"/>'
def fire():
    return '<path d="M-40 26L34 14L38 24L-36 36Z" fill="#6b3f2a"/><path d="M40 26L-34 14L-38 24L36 36Z" fill="#8a5434"/><circle cx=-38 cy=31 r=5 fill="#d59a5a"/><circle cx=38 cy=31 r=5 fill="#d59a5a"/><path d="M0 24C-26 24 -30 2 -18 -14C-15 -6 -10 -6 -10 -12C-12 -30 0 -42 8 -52C8 -34 28 -22 26 2C25 16 16 24 0 24Z" fill="#f2782a"/><path d="M1 22C-16 22 -19 6 -10 -4C-8 2 -4 1 -4 -4C-5 -16 2 -26 6 -32C7 -18 19 -12 17 5C16 16 10 22 1 22Z" fill="#ffb648"/><path d="M2 21C-8 21 -9 10 -3 4C-1 8 2 6 2 -6C8 2 11 6 10 12C9 18 6 21 2 21Z" fill="#fff1b0"/><circle cx=-22 cy=-30 r=2 fill="#ffb648"/><circle cx=24 cy=-38 r=2.4 fill="#ffb648"/><circle cx=14 cy=-62 r=1.8 fill="#fff1b0"/>'
def hatpic(cols,e):
    a,b,c=cols
    return f'<path d="M-46 22C-32 4 32 4 46 20C32 34 -30 36 -46 22Z" fill="{b}"/><path d="M-44 21C-30 8 30 8 44 19C28 14 -28 14 -44 21Z" fill="{a}"/><path d="M-27 16C-25 -10 -14 -34 8 -44C22 -50 38 -42 38 -30C31 -35 24 -32 22 -26C27 -10 28 4 28 16C16 23 -14 23 -27 16Z" fill="{b}"/><path d="M-24 14C-21 -8 -12 -29 8 -40C2 -22 -8 -4 -8 18C-14 18 -20 17 -24 14Z" fill="{a}"/><path d="M-27 10Q0 20 28 10V2Q0 12 -25 2Z" fill="#f0b750"/><g transform="translate(6 -10) scale(.62)">{glyph(e)}</g>'
S={}
def add(n,vb,svg): S[n]=(vb,svg)
add('mage_a',(-130,-165,275,320),mage('i','f',None,lv=(1,2,1)))
add('mage_b',(-130,-165,275,320),mage('i','f','s',lv=(1,2,1)))
add('mage_1',(-130,-165,275,320),mage(0,'f',0))
for k in 'fisnw': add('st_'+k,(-34,-34,68,68),stone(k)); add('cr_'+k,(-20,-34,40,58),crystal(k)); add('gl_'+k,(-20,-20,40,40),glyph(k))
add('wd_f2',(-34,-150,72,194),wand('f',2)); add('wd_f1',(-34,-150,72,194),wand('f',1)); add('wd_i1',(-34,-150,72,194),wand('i',1)); add('wd_0',(-34,-150,72,194),wand(None,1)); add('wd_s1',(-34,-150,72,194),wand('s',1))
add('slime',(-54,-44,108,92),slime()); add('slime_i',(-54,-44,108,92),slime(('#ffffff','#b4ecff','#5ab4ee','#2c5fb8')))
add('shroom',(-54,-48,108,96),shroom()); add('coon',(-44,-44,108,92),coon()); add('fire',(-52,-70,104,114),fire())
add('hat_v',(-54,-56,108,96),hatpic(('#a07cf0','#6a48c0','#3c2478'),'f')); 
def tree(seed):
    r=random.Random(seed); o='<path d="M-26 420C-16 300 -20 200 -8 60L14 60C16 200 26 300 44 420Z" fill="#2a2354"/><path d="M-14 420C-6 300 -10 200 -2 60" stroke="#4a3c7c" stroke-width=5 fill=none /><path d="M22 420C14 300 12 200 8 60M4 420C6 320 0 240 4 160" stroke="#1a1640" stroke-width=5 fill=none /><path d="M0 200Q-30 180 -52 184M8 150Q40 130 60 136" stroke="#2a2354" stroke-width=10 fill=none /><ellipse cx=6 cy=262 rx=7 ry=11 fill="#17133a"/>'
    for layer,(c,n) in enumerate((('#14303f',26),('#1b4a55',22),('#2a6a68',16),('#4b9a80',9))):
        for _ in range(n):
            a=r.uniform(0,6.28); d=r.uniform(0,1)**.6; x=d*92*math.cos(a)-layer*5; y=70+d*74*math.sin(a)-layer*11; s=r.uniform(13,25)-layer*3
            o+=f'<path d="M{x-s:.0f} {y:.0f}q{s*.4:.0f} {-s:.0f} {s:.0f} {-s*.9:.0f}q{s*.8:.0f} 0 {s:.0f} {s*.9:.0f}q{-s*.3:.0f} {s*.6:.0f} {-s*.8:.0f} {s*.3:.0f}q{-s*.7:.0f} {s*.5:.0f} {-s*1.2:.0f} {-s*.3:.0f}z" fill="{c}"/>'
    return o
add('tree',(-130,-60,260,490),tree(5)); add('tree2',(-130,-60,260,490),tree(11))
html='<meta charset=utf-8><style>body{margin:0;background:none}svg{display:block}</style>'+''.join(f'<svg id="{n}" width={v[2]} height={v[3]} viewBox="{v[0]} {v[1]} {v[2]} {v[3]}">{s}</svg>' for n,(v,s) in S.items())
open('art/s.html','w').write(html); json.dump({n:v[0] for n,v in S.items()},open('art/s.json','w'))
