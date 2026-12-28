import json
j=[]
for l in (0,4,8):
    for pol in ('sw','los'):
        for p in ('kichot','glazimir'):
            j.append(dict(egz=1,n=f'b1_{l}_{pol}_{p}',p=p,l=l,pol=pol,ile=4,bot='czlek'))
json.dump(j,open('j_b1.json','w'))
