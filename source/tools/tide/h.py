import numpy as np, datetime as D, sys
# 천문 인수: Meeus 평균 경도(세기 T), 시각은 KST(135E) 수치를 그대로 넣는 관례와 UT 관례를 견준다
def astro(jd_tt):
    T=(jd_tt-2451545)/36525
    s=218.3164477+481267.88123421*T-.0015786*T*T
    h=280.46646+36000.76983*T+.0003032*T*T
    p=83.3532465+4069.0137287*T-.01032*T*T
    N=125.04452-1934.136261*T+.0020708*T*T
    p1=282.93735+1.71946*T
    return [np.radians(x%360) for x in (s,h,p,N,p1)]
DT=120/86400 # 1597년 델타T 약 2분
def VF(name,jd):  # jd: 수치 시각(그 시각의 하루 가운데 분율로 tau)
    s,h,p,N,p1=astro(jd+DT); t=2*np.pi*((jd+.5)%1) # 자정부터의 각
    c,S=np.cos,np.sin; tau=t+h-s+np.pi  # 평균달 시각각(자정 기준 +pi)
    # t: 태양 시각(자정=0) → 평균태양 시간각 T0 = t+pi (정오 0) ; 2배 분조에서는 pi 차이가 사라짐
    fM=1-.037*c(N); uM=-np.radians(2.1)*S(N)
    d=np.radians
    tab=dict(
     M2=(2*(t+h-s),fM,uM), S2=(2*t,1,0), N2=(2*(t+h-s)-(s-p),fM,uM),
     K2=(2*(t+h),1.024+.286*c(N)+.008*c(2*N),d(-17.74*S(N)+.68*S(2*N))),
     K1=(t+h+np.pi/2,1.006+.115*c(N)-.0088*c(2*N),d(-8.86*S(N)+.68*S(2*N))),
     O1=(t+h-2*s-np.pi/2,1.0089+.1871*c(N)-.0147*c(2*N),d(10.8*S(N)-1.34*S(2*N))))
    tab['M4']=(2*tab['M2'][0],fM**2,2*uM); tab['MS4']=(tab['M2'][0]+2*t,fM,uM)
    return tab[name]
CUR=dict(M2=(2.62,253),S2=(.70,328),N2=(.42,219),K2=(.18,323),K1=(.25,147),O1=(.21,88),M4=(.34,208),MS4=(.31,267))
ELE=dict(M2=(1.12,352),S2=(.39,30),N2=(.24,335),K2=(.11,26),K1=(.28,232),O1=(.21,200),M4=(.05,150),MS4=(.04,233))
def run(tab,jd,off=0):
    r=0
    for k,(a,g) in tab.items():
        V,f,u=VF(k,jd); r=r+a*f*np.cos(V+u-np.radians(g))
    return r+off
def J(y,m,d): return D.date(y,m,d).toordinal()+1721424.5
def events(tab,day,off,label):
    m=np.arange(0,24*60); y=run(tab,day+m/1440,off); o=[]
    hm=lambda i:f'{i//60:02d}:{i%60:02d}'
    for i in range(1,1439):
        if y[i-1]*y[i]<=0 and y[i-1]!=y[i]: o.append((i,'0'))
        if (y[i]-y[i-1])*(y[i+1]-y[i])<0: o.append((i,f'{y[i]:+.2f}'))
    print(label,' '.join(f'{hm(i)}={v}' for i,v in o))
if __name__=='__main__':
    for d in (24,25,26,27):
        for off in (0,.21): events(CUR,J(1597,10,d),off,f'물살 10/{d} 평균류{off}')
        events(ELE,J(1597,10,d),0,f'수위 10/{d}')
