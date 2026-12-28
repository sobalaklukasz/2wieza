from PIL import Image as _I
import os,re
_o=_I.open
def _open(f,*a,**k):
    if isinstance(f,str) and f.startswith('../../g/'):
        n=f.split('../../g/')[1]
        if re.match('m[rn]_',n) or not os.path.exists(f): f='stare/figurki/g/'+n
    return _o(f,*a,**k)
_I.open=_open
exec(open('mB2.py',encoding='utf-8').read())
