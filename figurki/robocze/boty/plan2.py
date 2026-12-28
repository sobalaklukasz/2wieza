import json,sys
n,ile=sys.argv[1],int(sys.argv[2]); L=[int(x) for x in sys.argv[3].split(',')]; P=sys.argv[4].split(','); j=[]
for l in L:
    for bot in ('zyje','czlek'):
        for pol in ('sw','los'):
            j.append((l,bot,pol))
json.dump([dict(egz=1,n=f'{n}_{l}_{bot}_{pol}_{p}',p=p,l=l,pol=pol,ile=ile,bot=bot) for l,bot,pol in j for p in P],open(f'j_{n}.json','w'))
