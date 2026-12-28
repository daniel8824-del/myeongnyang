# 울돌목 2차원 천수 방정식(수심 평균). 24 m 격자, 지금의 해안선, 수심은 가정(물목 단면적 8,225 m2 에 맞춤)
import numpy as np, numba as nb, sys, time
NX,NY,DX,X0,Y0=490,455,24.,-6300.,-5150.
L=np.fromfile('land.f32','f4').reshape(NY,NX).astype('f8')
x=X0+np.arange(NX)*DX; y=Y0+np.arange(NY)*DX; X,Y=np.meshgrid(x,y)
def depth(dm,out=18.):
    r=np.hypot(X,Y); w=np.exp(-(r/1500)**2); D=out+(dm-out)*w
    return np.where(L<0,2+D*(1-np.exp(L/45)),0.)
# 물목 단면적: 진도(-108,-115)에서 해남(108,115)으로
def area(dm):
    s=np.linspace(0,1,200); px=-108.2+216.4*s; py=-114.9+229.8*s
    i=((px-X0)/DX).round().astype(int); j=((py-Y0)/DX).round().astype(int); return depth(dm)[j,i].mean()*315.7
@nb.njit(parallel=True,fastmath=True)
def run(H,wet,tgt,steps,dt,n_man,nu,si,sj,ex,ey):
    ny,nx=H.shape; g=9.81
    e=np.zeros((ny,nx)); u=np.zeros((ny,nx+1)); v=np.zeros((ny+1,nx)); u2=u.copy(); v2=v.copy(); head=0.0
    log=np.zeros(steps//200)
    for t in range(steps):
        # 경계: 남동쪽은 +head/2, 북서쪽은 -head/2
        for j in nb.prange(ny):
            for i in range(nx):
                if not wet[j,i]: continue
                hu=lambda a,b:0
                fe=0.;fw=0.;fn=0.;fs=0.
                if i<nx-1 and wet[j,i+1]:
                    q=u[j,i+1]; fe=q*(H[j,i]+e[j,i] if q>0 else H[j,i+1]+e[j,i+1])
                if i>0 and wet[j,i-1]:
                    q=u[j,i]; fw=q*(H[j,i-1]+e[j,i-1] if q>0 else H[j,i]+e[j,i])
                if j<ny-1 and wet[j+1,i]:
                    q=v[j+1,i]; fn=q*(H[j,i]+e[j,i] if q>0 else H[j+1,i]+e[j+1,i])
                if j>0 and wet[j-1,i]:
                    q=v[j,i]; fs=q*(H[j-1,i]+e[j-1,i] if q>0 else H[j,i]+e[j,i])
                u2[j,i]=e[j,i]-dt/24.*(fe-fw+fn-fs)
        for j in nb.prange(ny):
            for i in range(nx):
                if wet[j,i]:
                    e[j,i]=u2[j,i]
                    if i>=nx-2 or j<=1: e[j,i]=head/2
                    elif i<=1 or j>=ny-2: e[j,i]=-head/2
        for j in nb.prange(1,ny-1):
            for i in range(1,nx):
                if not(wet[j,i] and wet[j,i-1]): u2[j,i]=0.; continue
                U=u[j,i]; V=.25*(v[j,i]+v[j+1,i]+v[j,i-1]+v[j+1,i-1])
                l=u[j,i-1]; r=u[j,i+1] if i<nx else U
                a=u[j-1,i] if (wet[j-1,i] and wet[j-1,i-1]) else 0.
                b=u[j+1,i] if (wet[j+1,i] and wet[j+1,i-1]) else 0.
                ad=(U*(U-l) if U>0 else U*(r-U))/24.+(V*(U-a) if V>0 else V*(b-U))/24.
                d=max(.5,.5*(H[j,i]+e[j,i]+H[j,i-1]+e[j,i-1])); cf=g*n_man*n_man/d**(4/3)
                lap=(l+r+a+b-4*U)/576.
                u2[j,i]=(U+dt*(-g*(e[j,i]-e[j,i-1])/24.-ad+nu*lap))/(1+dt*cf*np.sqrt(U*U+V*V))
        for j in nb.prange(1,ny):
            for i in range(1,nx-1):
                if not(wet[j,i] and wet[j-1,i]): v2[j,i]=0.; continue
                V=v[j,i]; U=.25*(u[j,i]+u[j,i+1]+u[j-1,i]+u[j-1,i+1])
                s=v[j-1,i]; n=v[j+1,i] if j<ny else V
                a=v[j,i-1] if (wet[j,i-1] and wet[j-1,i-1]) else 0.
                b=v[j,i+1] if (wet[j,i+1] and wet[j-1,i+1]) else 0.
                ad=(V*(V-s) if V>0 else V*(n-V))/24.+(U*(V-a) if U>0 else U*(b-V))/24.
                d=max(.5,.5*(H[j,i]+e[j,i]+H[j-1,i]+e[j-1,i])); cf=g*n_man*n_man/d**(4/3)
                lap=(s+n+a+b-4*V)/576.
                v2[j,i]=(V+dt*(-g*(e[j,i]-e[j-1,i])/24.-ad+nu*lap))/(1+dt*cf*np.sqrt(U*U+V*V))
        u,u2=u2,u; v,v2=v2,v
        # 관측 자리의 북서쪽 유속이 목표가 되도록 수위 차를 천천히 맞춘다
        q=-.6875*.5*(u[sj,si]+u[sj,si+1])+.7262*.5*(v[sj,si]+v[sj+1,si])
        head+=dt*(tgt-q)*4e-4
        if head>4: head=4.
        if head<-4: head=-4.
        if t%200==199: log[t//200]=q
    return e,u,v,head,log
if __name__=='__main__':
    tgt=float(sys.argv[1]); n_man=float(sys.argv[2]); out=float(sys.argv[3]); hrs=float(sys.argv[4]); tag=sys.argv[5]
    dm=[d for d in np.arange(20,70,.5) if area(d)>=8225][0]; H=depth(dm,out); wet=(L<-2)
    si=int(round((-52-X0)/DX)); sj=int(round((-56-Y0)/DX)); dt=float(sys.argv[6]) if len(sys.argv)>6 else .6; t0=time.time()
    e,u,v,hd,log=run(H,wet,tgt,int(hrs*3600/dt),dt,n_man,4.,si,sj,0,0)
    U=.5*(u[:,1:]+u[:,:-1])*wet; V=.5*(v[1:]+v[:-1])*wet
    print(tag,'dm',dm,'면적',round(area(dm)),'수위차',round(hd,2),'관측점',log[-6:].round(2),'최대',np.hypot(U,V).max().round(2),'초',round(time.time()-t0))
    # 2015년 관측점 A: 34.5656N 126.3106E 의 방향은 바깥에서 견준다
    np.savez(tag,U=U,V=V,e=e,H=H)
