import json,glob,sys,statistics as st,collections
D={}
for f in glob.glob(sys.argv[1]):
    d=json.load(open(f))
    if 'wyn' not in d: print(f,d); continue
    D.update(d['wyn'])
R='ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split()
ks=sorted({(k.split('|')[0],k.split('|')[4],k.split('|')[3],k.split('|')[2]) for k in D})
print('%-26s'%''+''.join('%-15s'%r for r in R))
for e,t,b,l in ks:
    s='%-26s'%f'{e} {t} {b} L{int(l)+1}'
    for r in R:
        a=D.get(f'{e}|{r}|{l}|{b}|{t}')
        if not a: s+='%-15s'%'-'; continue
        bad=sum('zle' in x for x in a); a=[x for x in a if 'zle' not in x]
        T=st.median(x['t'] for x in a); c=sum(x['cap'] for x in a); h=st.mean(x['h'] for x in a)
        s+='%-15s'%(f"{T:.1f}/{h:.1f}"+(f"c{c}" if c else '')+(f"!{bad}" if bad else ''))
    print(s)
