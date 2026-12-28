# 독립 확인: UTide 의 천문 인수로 같은 조화상수를 돌려 본다 + 해와 달
import numpy as np, h, utide
from utide._ut_constants import ut_constants, constit_index_dict as ix
from utide.harmonics import FUV
from utide.astronomy import ut_astron
names=list(h.CUR); lind=np.array([ix[n] for n in names])
fr=ut_constants.const.freq[lind]
def y(jd,tab,off):
    t=np.atleast_1d(jd)-1721424.5   # python datenum(1=0001-01-01)
    F,U,V=FUV(t,np.array([t[0]]),lind,34.57,[0,0,0,0])
    A=np.array([tab[n][0] for n in names]);g=np.array([tab[n][1] for n in names])
    return (F*A*np.cos(2*np.pi*(U+V)-np.radians(g))).sum(1)+off
m=np.arange(0,1440)
for d in (25,26):
    j=h.J(1597,10,d)+m/1440
    a=y(j,h.CUR,.21); b=h.run(h.CUR,j,.21)
    z=[f'{i//60:02d}:{i%60:02d}' for i in range(1,1440) if a[i-1]*a[i]<=0]
    e=[f'{i//60:02d}:{i%60:02d}={a[i]:+.2f}' for i in range(1,1439) if (a[i]-a[i-1])*(a[i+1]-a[i])<0]
    print('UTide 10/',d,z,e,'차이 RMS',np.sqrt(((a-b)**2).mean()).round(3))
import astronomy as A
from datetime import datetime,timedelta
ob=A.Observer(34.57,126.31,0)
t0=A.Time.Make(1597,10,25,15,0,0) # KST 26일 0시
k=lambda t: '-' if t is None else str(t.AddDays(9/24))[:16]
for n,b in (('해',A.Body.Sun),('달',A.Body.Moon)):
    print(n,'뜸',k(A.SearchRiseSet(b,ob,A.Direction.Rise,t0,1)),'짐',k(A.SearchRiseSet(b,ob,A.Direction.Set,t0,1.2)),'남중',k(A.SearchHourAngle(b,ob,0,t0).time))
il=A.Illumination(A.Body.Moon,A.Time.Make(1597,10,26,11,0,0)); print('달 밝은 부분',round(il.phase_fraction,3))
q=A.SearchMoonPhase(180,A.Time.Make(1597,10,20,0,0,0),15);print('보름',k(q)); q=A.SearchMoonPhase(0,A.Time.Make(1597,10,1,0,0,0),20);print('합삭',k(q))
for hh in (6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21):
    t=A.Time.Make(1597,10,26,hh-9,0,0) if hh>=9 else A.Time.Make(1597,10,25,hh+15,0,0)
    r=[]
    for b in (A.Body.Sun,A.Body.Moon):
        e=A.Equator(b,t,ob,True,True);H=A.Horizon(t,ob,e.ra,e.dec,A.Refraction.Normal);r+=[round(H.altitude,1),round(H.azimuth,1)]
    print(hh,r)
