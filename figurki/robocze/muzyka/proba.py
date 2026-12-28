import numpy as np, time
from instr import *
for n in I:
    t=time.time(); y=nuta(n,60,25,8); print(n, y.shape, 'szczyt %.2f'%abs(y).max(), 'NaN' if np.isnan(y).any() else '', '%.0fms'%((time.time()-t)*1000))
