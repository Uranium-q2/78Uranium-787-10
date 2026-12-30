import numpy as np,json
def R(a):
    t=np.linalg.norm(a);
    if t<1e-9:return np.eye(3)
    k=a/t;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def rzut(p,X):
    q=(X-p[:3])@R(p[3:6]).T; return np.c_[728+p[6]*q[:,0]/q[:,2],409.5+p[6]*q[:,1]/q[:,2]]
def dopasuj(X,U,C0s,cel):
    best=None
    for C0 in C0s:
        C0=np.array(C0,float);z=np.array(cel)-C0;z/=np.linalg.norm(z)
        for odb in(1,):
            # gra: +x = lewa strona samolotu patrzac do przodu (+z)
            y=-np.array([0,1.,0]);y-=y@z*z;y/=np.linalg.norm(y);x=np.cross(y,z);M=np.array([x,y,z])
            w=np.trace(M);th=np.arccos(np.clip((w-1)/2,-1,1));a=np.array([M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1]])/(2*np.sin(th)+1e-12)*th
            p=np.r_[C0,a,1000.];l=1e-2
            f=lambda p:(rzut(p,X)-U).ravel()
            e=f(p)
            for _ in range(300):
                J=np.array([(f(p+d)-e)/1e-6 for d in np.eye(7)*1e-6]).T;H=J.T@J;s=np.linalg.solve(H+l*np.diag(np.diag(H)),-J.T@e);n=f(p+s)
                if n@n<e@e:p=p+s;e=n;l=max(l/5,1e-9)
                else:l*=4
                if l>1e12:break
            if best is None or e@e<best[0]:best=(e@e,p,e)
    return best
def promien(p,u):
    d=np.array([(u[0]-728)/p[6],(u[1]-409.5)/p[6],1])@R(p[3:6]);return p[:3],d
def plaszcz(p,u,P,n):
    c,d=promien(p,u);t=((np.array(P)-c)@n)/(d@n);return c+t*d
