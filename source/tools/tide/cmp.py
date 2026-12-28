import numpy as np
P={'관측점':(-52,-56),'A 발전소 앞(482,-584)':(482,-584),'물목':(0,0),'이 화면':(-222,288),'B 우수영 앞':(330,1250),'C 양도':(-800,950),'D 사이':(-180,800),'벽파정':(4150,-3300)}
def at(d,x,y):
    i=int(round((x+6300)/24));j=int(round((y+5150)/24));u=d['U'][j,i];v=d['V'][j,i];return np.hypot(u,v),np.degrees(np.arctan2(u,v))%360
for t in 'fe':
    print('==',t)
    for n,(x,y) in P.items():
        print(n,' '.join('%.2f@%3.0f'%at(np.load(t+s+'.npz'),x,y) for s in ('','_n25','_n35','_o12','_o25')))
