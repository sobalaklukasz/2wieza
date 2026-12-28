# przelicza WYR z pomiaru: python wyr.py <z> <c> <wykladnik>
import json,sys,re,statistics as st
z,c,ex=sys.argv[1],sys.argv[2],float(sys.argv[3]); SC=('las','lasB','jas','jasB','sw','cm'); geo=st.geometric_mean
P='../../reakcje.js'; s=open(P,encoding='utf-8',newline='').read(); m=re.search(r'const WYR = \{(.*?)\};',s); W={k:float(v) for k,v in re.findall(r'(\w+): ([\d.]+)',m.group(1))}
def wcz(p):
    d={}
    for q in SC:
        for k,v in json.load(open(f'{p}_{q}.json')).items(): a=k.split('|'); d.setdefault(tuple(a[1:4]),{})[q]=st.mean(t[0] for t in v)
    return d
Z,C=wcz(z),wcz(c); ref={q:st.median(v[q] for k,v in Z.items() if k[1]) for q in SC}
for k,v in C.items():
    i=re.search(r"\['%s', '%s', '%s'"%k,s); assert i; a,b=sorted(k[1:]); idn=None
    for cand in (f'{k[0]}_{k[1]}_{k[2]}',f'{k[0]}_{k[2]}_{k[1]}'):
        if cand in W: idn=cand
    idn=idn or f'{k[0]}_{a}_{b}'; x=geo([ref[q]/v[q] for q in SC]); W[idn]=round(W.get(idn,1)*min(1.9,max(.6,(1.5/x)**ex)),2)
s=s[:m.start()]+'const WYR = { '+', '.join(f'{k}: {v:g}' for k,v in W.items())+' };'+s[m.end():]; open(P,'w',encoding='utf-8',newline='').write(s); print(W)
