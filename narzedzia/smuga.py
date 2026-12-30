"""Wlasne klatki smugi zrzucanego paliwa (policzone z szumu, nic z gry): 8 klatek w petli, uklad 4x2, dol klatki = przy dyszy. python narzedzia/smuga.py [podglad.png]"""
import sys,os,numpy as np; sys.path.insert(0,os.path.dirname(__file__)); from ktx2 import zapisz
W,H,N=256,512,8; R=np.random.default_rng(78710)
def szum(gx,gy,x,y):  # szum wartosci, okresowy w obu osiach
    g=R.random((gy,gx)); x=x%1*gx; y=y%1*gy; i,j=x.astype(int),y.astype(int); a,b=x-i,y-j; a,b=a*a*(3-2*a),b*b*(3-2*b); i1,j1=(i+1)%gx,(j+1)%gy; i%=gx; j%=gy
    return (g[j,i]*(1-a)+g[j,i1]*a)*(1-b)+(g[j1,i]*(1-a)+g[j1,i1]*a)*b
u,v=np.meshgrid((np.arange(W)+.5)/W*2-1,1-(np.arange(H)+.5)/H); K=[]; st=R.bit_generator.state
for k in range(N):
    R.bit_generator.state=st; t=k/N; d=(szum(3,9,u*.3+.2,v-t)-.5)*.35*v
    f=szum(5,14,(u+d)*.5,v-t)*.5+szum(9,30,(u+d)*.5,v-t)*.3+szum(19,64,(u+d)*.5,v-t)*.2
    q=np.exp(-((u+d)/.62)**2*(1.2+.6*(1-v)))*(.55+.9*f)*np.clip((1-np.abs(u))*4,0,1)
    a=q*np.clip(v*25,0,1)*(1.15*(1-v)**.8+.02)*np.clip((1-v)*5,0,1)
    b=np.full_like(a,236.); K.append(np.dstack([b,b+3,b+6,np.clip(a,0,1)*255]))
A=np.vstack([np.hstack(K[:4]),np.hstack(K[4:])]); D='gra/tekstury/Mod787_Zrzut'; os.makedirs(D,exist_ok=True)
zapisz(D+'/mod787_zrzut_albd.png.ktx2',A,'albd'); C=np.zeros((64,64,3),np.float32); C[...,0]=255; C[...,1]=255; zapisz(D+'/mod787_zrzut_comp.png.ktx2',C,'comp')
if len(sys.argv)>1:
    from PIL import Image; al=A[...,3:]/255; Image.fromarray((A[...,:3]*al+np.array([70,95,125])*(1-al)).astype(np.uint8)).save(sys.argv[1])
print(os.listdir(D))
