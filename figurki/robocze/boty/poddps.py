import json,sys,statistics as st
z,c=sys.argv[1],sys.argv[2]; SC=('las','lasB','jas','jasB','sw','cm'); co=json.load(open('comba.json')); naz={(k,a,b):n for k,a,b,n in co}
def wcz(p):
    d={}
    for s in SC:
        try: x=json.load(open(f'{p}_{s}.json'))
        except Exception as e: print('brak',p,s); continue
        if 'blad' in x: print(p,s,x['blad'][:300]); x=x['wyn']
        for k,v in x.items():
            q=k.split('|'); d.setdefault(tuple(q[1:4]),{})[s]=(st.mean(t[0] for t in v),st.mean(t[1] for t in v))
    return d
Z,C=wcz(z),wcz(c)
# punkt odniesienia: mediana zwyklych czarow z runami, w kazdej scenie osobno
ref={s:st.median(v[s][0] for k,v in Z.items() if k[1] and s in v) for s in SC}; print('mediana czasu',{s:round(x,1) for s,x in ref.items()})
geo=lambda l: st.geometric_mean(l)
def w(v): return {s:ref[s]/v[s][0] for s in SC if s in v}
print('--- rozdzki bez comb (sila wzgledem mediany; 1 = srednio)')
R={}
for k,v in Z.items():
    if k[1]: R.setdefault(k[0],[]).append(w(v))
for r,l in sorted(R.items(),key=lambda q:-geo([x for d in q[1] for x in d.values()])):
    print(f'{r:9s} {geo([x for d in l for x in d.values()]):.2f}  '+'  '.join(f'{s} {geo([d[s] for d in l]):.2f}' for s in SC)+f"   bez run {geo(w(Z[(r,'','')]).values()):.2f}   ciosy {st.mean(v[s][1] for k,v in Z.items() if k[0]==r and k[1] for s in v):.1f}")
print('--- comba (cel ok. 1.5)')
for k,v in sorted(C.items(),key=lambda q:-geo(w(q[1]).values())):
    x=w(v); print(f'{naz[k]:17s} {k[0]:9s} {geo(x.values()):.2f}  '+'  '.join(f'{s} {q:.2f}' for s,q in x.items())+f'   ciosy {st.mean(t[1] for t in v.values()):.1f}')
a=[geo(w(v).values()) for v in C.values()]; print('srednio comba',round(geo(a),2))
