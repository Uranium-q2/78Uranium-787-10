"""Wlasne klatki plomieni i czarnego dymu (policzone z szumu, nic z gry). Uklad 4x4: dwa gorne rzedy = 8 klatek plomienia, dwa dolne = 8 klatek dymu; dol klatki = poczatek przy silniku. python narzedzia/plomienie.py [podglad.png]"""
import sys,os,numpy as np; sys.path.insert(0,os.path.dirname(__file__)); from ktx2 import zapisz
W,H,N=256,512,8; R=np.random.default_rng(7871)
def szum(gx,gy,x,y):  # szum wartosci, okresowy w obu osiach
    g=R.random((gy,gx)); x=x%1*gx; y=y%1*gy; i,j=x.astype(int),y.astype(int); a,b=x-i,y-j; a,b=a*a*(3-2*a),b*b*(3-2*b); i%=gx; j%=gy; i1,j1=(i+1)%gx,(j+1)%gy
    return (g[j,i]*(1-a)+g[j,i1]*a)*(1-b)+(g[j1,i]*(1-a)+g[j1,i1]*a)*b
def gl(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
u,v=np.meshgrid((np.arange(W)+.5)/W*2-1,1-(np.arange(H)+.5)/H); st=R.bit_generator.state; P,D=[],[]
for k in range(N):
    t=k/N; R.bit_generator.state=st
    # plomien: jezyki rozciagniete wzdluz pradu, poszarpany koniec, ciemne przerwy w srodku
    d=(szum(3,3,u*.3+.1,v-t)-.5)*.75*v+(szum(6,8,u*.4+.5,v-t)-.5)*.35*v; x=(u+d)*.5
    x2=x+(szum(7,9,x,v-t)-.5)*.10; f=szum(8,5,x2,v-t)*.45+szum(17,11,x2,v-t)*.30+szum(35,26,x2,v-2*t)*.17+szum(70,60,x2,v-2*t)*.08
    sz=.24+.52*gl(0,.40,v)-.30*v**2; ksz=1-(np.abs(u+d)/sz)**1.6; q=ksz*(1-.25*v)-.95*v**1.7+(f-.5)*(1.5+2.6*v)+.12
    q*=np.clip((1-np.abs(u))*6,0,1); a=gl(-.05,.62,q)**1.15*gl(0,.05+.16*f,v)*np.clip((1-v)*5,0,1)*(1-.30*v)
    g=np.clip(q*.95-.10,0,1)*(1-.35*v); r=.34+.66*gl(.05,.55,q); zi=.10+.62*g**.85; ni=.015+.20*gl(.72,1.0,g)
    P.append(np.dstack([r,zi,ni,a])*255)
    # dym: kleby z jasniejszymi grzbietami, gesty przy silniku, rzednie do tylu
    d=(szum(3,4,u*.3+.7,v-t)-.5)*.5*v**.7; x=(u+d)*.5; f=szum(4,8,x,v-t)*.42+szum(9,18,x,v-t)*.28+szum(18,37,x,v-t)*.18+szum(37,75,x,v-t)*.12
    q=1-(np.abs(u+d)/(.62+.10*v))**2.2+(f-.5)*2.1; a=gl(.05,.75,q)*np.clip((1-np.abs(u))*5,0,1)*gl(0,.05,v)*np.clip((1-v)*2.2,0,1)**1.1*(.93-.35*v)
    j=26+60*np.clip(f-.38,0,.45)*(1+.5*v)+10*v; D.append(np.dstack([j*1.03,j,j*.97,np.clip(a,0,1)*255]))
A=np.vstack([np.hstack(P[:4]),np.hstack(P[4:]),np.hstack(D[:4]),np.hstack(D[4:])]); K='gra/tekstury/Mod787_Ogien'; os.makedirs(K,exist_ok=True)
zapisz(K+'/mod787_ogien_albd.png.ktx2',A,'albd'); C=np.zeros((64,64,3),np.float32); C[...,0]=255; C[...,1]=255; zapisz(K+'/mod787_ogien_comp.png.ktx2',C,'comp')
if len(sys.argv)>1: np.save(sys.argv[1][:-4]+'.npy',A.astype(np.float32))
print(os.listdir(K),A.shape)
