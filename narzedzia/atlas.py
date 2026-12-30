"""mapa trojkatow, polozen i wysp UV dla jednej tekstury gry (pomiar geometrii)"""
import pickle,numpy as np
from PIL import Image,ImageDraw
def wczyt(zr,maty):  # zr: lista pkl
    V=[];N=[];U=[];nm=[];n0=0;T=[]
    for z in zr:
        for n,m,P,UV,I in pickle.load(open(f'zew/{z}.pkl','rb')):
            if m not in maty or '_Blur' in n: continue
            T.append(P[I]);U.append(UV[I]);nm+= [n]*len(I)
    return np.concatenate(T).astype('f4'),np.concatenate(U).astype('f4'),np.array(nm)
def wyspy(T,U):  # skladowe po wspolnych wierzcholkach UV i polozenia
    k=np.concatenate([np.round(U.reshape(-1,2)*8192),np.round(T.reshape(-1,3)*2000)],1).astype('i4');_,i=np.unique(k,axis=0,return_inverse=True);i=i.reshape(-1,3);l=np.arange(i.max()+1)
    while 1:
        m=l[i].min(1);l2=l.copy();np.minimum.at(l2,i.ravel(),np.repeat(m,3));l2=l2[l2]
        if (l2==l).all():break
        l=l2
    return np.unique(l[i[:,0]],return_inverse=True)[1]
def raster(U,R):
    f=np.floor(U.mean(1)+1e-6);u=(U-f[:,None])*R;im=Image.new('I',(R,R),0);d=ImageDraw.Draw(im);ar=np.abs((u[:,1,0]-u[:,0,0])*(u[:,2,1]-u[:,0,1])-(u[:,1,1]-u[:,0,1])*(u[:,2,0]-u[:,0,0]))
    for t in np.argsort(-ar): d.polygon([tuple(p) for p in (u[t]-.5).tolist()],fill=int(t)+1,outline=int(t)+1)
    return np.asarray(im)-1,u
def punkty(ID,u,T):  # polozenie i normalna w kazdym pikselu
    y,x=np.nonzero(ID>=0);t=ID[y,x];a,b,c=u[t,0],u[t,1],u[t,2];p=np.stack([x+.5,y+.5],1).astype('f4');D=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]);D=np.where(np.abs(D)<1e-9,1e-9,D)
    w1=((p[:,0]-a[:,0])*(c[:,1]-a[:,1])-(p[:,1]-a[:,1])*(c[:,0]-a[:,0]))/D;w2=((b[:,0]-a[:,0])*(p[:,1]-a[:,1])-(b[:,1]-a[:,1])*(p[:,0]-a[:,0]))/D;w1=np.clip(w1,-.2,1.2)[:,None];w2=np.clip(w2,-.2,1.2)[:,None]
    P=T[t,0]*(1-w1-w2)+T[t,1]*w1+T[t,2]*w2;n=np.cross(T[t,1]-T[t,0],T[t,2]-T[t,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;return y,x,t,P,n
