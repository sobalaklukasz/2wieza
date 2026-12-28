import json,glob,statistics as st
from an import D,czas
print('%-30s'%'','  '.join(['troll g','kroltroli','zbroja g','gargulec g','kolos']))
def f(a): 
    return f"{st.median(x['t'] for x in a):.0f}s/{st.mean(x['h'] for x in a):.1f}"
C={}
for p in glob.glob('c_*.json'):
    d=json.load(open(p)); k='_'.join(p.split('_')[1:4])
    if p.endswith('_cz.json') or 'wyn' not in d: continue
    for q,v in d['wyn'].items(): C.setdefault(k,{})[q.split('|')[0]]=v
for k,o in sorted(C.items()):
    r=k.split('_')[0]; s='%-30s'%k
    for e,t in (('troll','g'),('kroltroli','1'),('zbroja','g'),('gargulec','g'),('kolos','1')):
        b=czas(e,r,1,'ucieka',t); s+=(f(o[e]) if e in o else '-')+(f" ({b[0]:.0f}/{b[1]:.1f})" if b else '')+'   '
    print(s)
