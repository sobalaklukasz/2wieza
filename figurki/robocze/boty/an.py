import json,glob,math,statistics as st,os
D={}
for f in glob.glob('a_*[a-z0-9].json')+glob.glob('b_*[0-9].json')+glob.glob('rb_*[0-9].json')+glob.glob('w_*[0-9].json'):
    d=json.load(open(f))
    if 'wyn' in d:
        for k,v in d['wyn'].items(): D[k]=v
for f in glob.glob('k_*[a-z].json'):
    if '_cz' not in f:
        for k,v in json.load(open(f))['wyn'].items(): D[k]=D[k]+v
R='ogien piorun natura zimno woda trucizna swiatlo smierc kamien wiatr'.split()
LAND=[['slime','ropucha','grzyb','sowa','golem','krolowa'],['slimak','komar','utopiec','krolzab'],['pajak','nietoperz','troll','kroltroli'],['szkielet','widmo','nagrobek','wampir'],['zbroja','astrolab','gargulec','kolos']]
BOSS={l[-1] for l in LAND}; KR={e:i for i,l in enumerate(LAND) for e in l}
LV={0:[0],1:[0],2:[0,1],3:[0,1,2],4:[0,1,2]}
LVE={'wampir':[1,2]}
def czas(e,r,l,b,t):
    a=D.get(f'{e}|{r}|{l}|{b}|{t}'); 
    if not a: return None
    a=[x for x in a if 'zle' not in x]
    T=[x['t']/(max(.02,1-x['zost']) if x['cap'] and e in BOSS else 1) for x in a]
    return st.median(T),st.mean(x['h'] for x in a),sum(x['cap'] for x in a)
def wyniki(lvs=None):
    out={}
    for e in KR:
        sc={r:[] for r in R}
        for l in (lvs or LVE.get(e) or LV[KR[e]]):
            B=e in BOSS
            c={r:(czas(e,r,l,'ucieka','1'),None if B else czas(e,r,l,'ucieka','g')) for r in R}
            if any(c[r][0] is None or (not B and c[r][1] is None) for r in R): continue
            m1=st.median(c[r][0][0] for r in R); mg=None if B else st.median(c[r][1][0] for r in R)
            hh={r:(c[r][0][1]/c[r][0][0]*60 if B else c[r][1][1]) for r in R}; mh=st.median(hh.values())
            for r in R:
                s=math.log2(m1/c[r][0][0]) if B else .4*math.log2(m1/c[r][0][0])+.6*math.log2(mg/c[r][1][0])
                h=max(-.3,min(.3,.3*(mh-hh[r])/max(1,mh)))
                sc[r].append(max(-1.2,min(1.2,s+h*.6)))
        out[e]={r:st.mean(v) if v else None for r,v in sc.items()}
    return out
def wer(s): return 2 if s>.38 else 1 if s>.14 else -2 if s<-.5 else -1 if s<-.18 else 0
if __name__=='__main__':
    for nm,l in (('realne',None),('L1',[0]),('L2',[1]),('L3',[2])):
        O=wyniki(l); print(nm); print('%-10s'%''+''.join('%9s'%r for r in R))
        for e,o in O.items():
            if o['ogien'] is None: print(e,'brak'); continue
            print('%-10s'%e+''.join('%6.2f%3d'%(o[r],wer(o[r])) for r in R))
        ok=[o for o in O.values() if o['ogien'] is not None]
        print('%-10s'%'SR'+''.join('%6.2f   '%st.mean(o[r] for o in ok) for r in R))
