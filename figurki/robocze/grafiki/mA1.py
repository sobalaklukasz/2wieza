exec(open('mA.py').read())
# dopasowanie do starego ciala: podstawka i kapelusz
old=np.array(cialo); bg=np.array([0,200,0]);
def flat(a): al=a[...,3:]/255.; return (a[...,:3]*al+128*(1-al)).astype('uint8')
go=cv2.cvtColor(flat(old),cv2.COLOR_RGB2GRAY); sN=cv2.resize(N,(609*2,609*2),interpolation=cv2.INTER_AREA); gn=cv2.cvtColor(flat(sN),cv2.COLOR_RGB2GRAY)
s=cv2.SIFT_create(4000); k1,d1=s.detectAndCompute(gn,None); k2,d2=s.detectAndCompute(cv2.resize(go,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC),None)
m=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.8*b.distance]; P=np.float32([k1[a.queryIdx].pt for a in m]); Q=np.float32([k2[a.trainIdx].pt for a in m])
M,inl=cv2.estimateAffinePartial2D(P,Q,ransacReprojThreshold=8,maxIters=9000); print(len(m),inl.sum(),M)
T=M.copy(); T[:,:2]*=1218/1254; T/=2   # z pikseli k_578 na plotno 609x487
np.save('mA_T.npy',T); print(T)
w=cv2.warpAffine(N,T,(609,487),flags=cv2.INTER_AREA)
o=np.zeros((974,1827,3),'uint8'); 
for i,a in enumerate([old,w]): o[:, :0]=0; big=cv2.resize(flat(a),(913,730)); o[:730,i*913:(i+1)*913]=big
Image.fromarray(o[:730]).save('ark.png')
