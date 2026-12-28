import numpy as np,gzip,base64
from scipy.ndimage import distance_transform_edt as edt
def enc(t,tgt):
    d=np.load(t+'.npz');U,V=d['U'].copy(),d['V'].copy();w=d['H']>0
    ix=edt(~w,return_distances=False,return_indices=True); s=edt(~w)*24
    fade=np.clip(1-s/90,0,1)  # 땅 안쪽 90 m 까지만 이어 그림이 매끈하게
    U=U[ix[0],ix[1]]*fade/tgt;V=V[ix[0],ix[1]]*fade/tgt
    X=(-6390+(np.arange(331)+.5)*36+6300)/24;Y=(-5221+(np.arange(308)+.5)*36+5150)/24
    from scipy.ndimage import map_coordinates as mc
    Xg,Yg=np.meshgrid(X,Y);o=np.stack([mc(a,[Yg,Xg],order=1,mode='nearest') for a in (U,V)],-1)
    print(t,np.hypot(*o.transpose(2,0,1)).max());return np.clip(np.round(o*80),-127,127).astype('i1')
b=[base64.b64encode(gzip.compress(enc(t,v).tobytes(),9)).decode() for t,v in (('f',4.05),('e',-2.83))]
open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../src/flow.data.js','w').write('// 2차원 천수 방정식으로 계산한 흐름(관측 자리의 유속 = 1). F: 북서쪽으로 흐를 때, E: 남동쪽으로 흐를 때\nexport default '+__import__('json').dumps({'F':b[0],'E':b[1]})+';\n');print(len(b[0]),len(b[1]))
