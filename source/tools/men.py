# MakeHuman 기본 인체(CC0)를 자세 셋으로 구부리고 부위별로 줄여 src/men.data.js 를 만든다. 실행: python3 men.py <base.obj 등이 있는 폴더> <출력>
import json,sys,base64,numpy as np,fast_simplification as fs
D,OUT=sys.argv[1],sys.argv[2]
V=[];F=[];cur=''
for l in open(D+'/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): cur=l[2:].strip()
    elif l.startswith('f ') and cur=='body': q=[int(p.split('/')[0])-1 for p in l.split()[1:]]; F+=[[q[0],q[1],q[2]]]+([[q[0],q[2],q[3]]] if len(q)==4 else [])
V=np.array(V);F=np.array(F);S=json.load(open(D+'/default.mhskel'));W=json.load(open(D+'/default_weights.mhw'))['weights']
bones=S['bones'];names=list(bones);ix={b:i for i,b in enumerate(names)};par=[ix.get(bones[b]['parent'],-1) if bones[b]['parent'] else -1 for b in names]
J=lambda b,e='head':V[S['joints'][bones[b][e]]].mean(0)
M=np.zeros((len(V),len(names)))
for b,l in W.items():
    for v,w in l: M[v,ix[b]]=w
M[M.sum(1)==0,ix['root']]=1;M/=M.sum(1,keepdims=True)
order=[];seen=set()
def add(i):
    if i in seen:return
    if par[i]>=0:add(par[i])
    seen.add(i);order.append(i)
for i in range(len(names)):add(i)
def between(a,b):
    a=a/np.linalg.norm(a);b=np.array(b,float);b/=np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c+1e-9)
def ry(d):c,s=np.cos(np.radians(d)),np.sin(np.radians(d));return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rx(d):c,s=np.cos(np.radians(d)),np.sin(np.radians(d));return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rest(a,b):return J(b)-J(a)
def pose(arms,legs,head,lean):
    # 뼈마다 바라는 절대 회전. 없으면 어버이 것을 따른다
    A={'root':np.eye(3),'spine03':rx(lean),'neck02':head}
    for s,(u,f) in arms.items():
        A['upperarm01.'+s]=between(rest('upperarm01.'+s,'lowerarm01.'+s),u);A['lowerarm01.'+s]=between(rest('lowerarm01.'+s,'wrist.'+s),f)
        A['clavicle.'+s]=between(np.array([1. if s=='L' else -1.,0,0]),[1. if s=='L' else -1.,.10+.25*max(0,u[1]),.1*u[2]])
    for s,(u,f) in legs.items():
        A['upperleg01.'+s]=between(rest('upperleg01.'+s,'lowerleg01.'+s),u);A['lowerleg01.'+s]=between(rest('lowerleg01.'+s,'foot.'+s),f);A['foot.'+s]=np.eye(3)
    R=[None]*len(names);T=[None]*len(names)
    for i in order:
        b=names[i];h=J(b);p=par[i];R[i]=A.get(b,R[p] if p>=0 else np.eye(3));T[i]=(R[p]@h+T[p] if p>=0 else h)-R[i]@h
    out=np.zeros_like(V)
    for i in range(len(names)):
        k=M[:,i]
        if k.any(): out+=k[:,None]*(V@R[i].T+T[i])
    pos=lambda b:R[ix[b]]@J(b)+T[ix[b]]
    return out,pos
dom=np.array(names)[M.argmax(1)]
def region(b):
    if b.startswith(('metacarpal','finger','wrist','thumb')):return 'hand'+b[-1]
    if b.startswith(('upperarm','lowerarm')):return 'sleeve'+b[-1]
    if b.startswith(('upperleg','lowerleg')):return 'leg'+b[-1]
    if b.startswith(('foot','toe')):return 'foot'+b[-1]
    if b.startswith(('spine','root','pelvis','clavicle','shoulder','breast')):return 'torso'
    return 'head'
reg=np.array([region(b) for b in dom]);TG={'head':210,'torso':110,'hand':34,'sleeve':60,'leg':46,'foot':16}
used=np.unique(F);NV=np.zeros_like(V)
SC=.1*1.62/1.666;res={}
P={ # 자세: 왼쪽이 +x, 앞이 +z
 'bow':(dict(L=((1,.05,.02),(1,.08,.05)),R=((-1,.12,-.25),(.93,.10,.42))),dict(L=((.36,-1,.05),(.30,-1,-.05)),R=((-.34,-1,0),(-.30,-1,-.08))),ry(68),2,-82),
 'gun':(dict(L=((.25,-.42,1),(-.18,.50,1)),R=((-.75,-.55,.35),(.42,.62,.75))),dict(L=((.18,-1,.28),(.12,-1,-.12)),R=((-.24,-1,-.12),(-.20,-1,-.30))),ry(22),9,-30),
 'std':(dict(L=((.22,-1,.05),(.10,-.75,.75)),R=((-.24,-1,-.05),(-.02,-.35,1))),dict(L=((.14,-1,.05),(.10,-1,-.04)),R=((-.16,-1,-.02),(-.12,-1,-.06))),ry(12),3,-8)}
for n,(arms,legs,head,lean,yaw) in P.items():
    X,pos=pose(arms,legs,head,lean);nrm=np.zeros_like(X);a,b,c=X[F[:,0]],X[F[:,1]],X[F[:,2]];fn=np.cross(b-a,c-a)
    for k in range(3): np.add.at(nrm,F[:,k],fn)
    nrm/=np.linalg.norm(nrm,axis=1,keepdims=True)+1e-9
    infl=np.zeros(len(V))
    for r,k in dict(sleeve=.42,torso=.30,leg=.34,foot=.08).items(): infl[np.char.startswith(reg,r)]=k
    infl[np.char.startswith(dom,'breast')]=-.18
    # 소매는 손목 쪽이 넓고, 바지는 발목에서 묶인다
    for s in 'LR':
        m=reg=='sleeve'+s;w0,e0=pos('wrist.'+s),pos('lowerarm01.'+s);t=np.clip(((X[m]-e0)@(w0-e0))/((w0-e0)@(w0-e0)),0,1);infl[m]+=t*.18
        m=reg=='leg'+s;w0,e0=pos('foot.'+s),pos('lowerleg01.'+s);t=np.clip(((X[m]-e0)@(w0-e0))/((w0-e0)@(w0-e0)),0,1);infl[m]+=.12*np.sin(t*3.1)-.26*np.clip((t-.75)*4,0,1)
    X=X+nrm*infl[:,None];Y=ry(yaw);y0=X[used][:,1].min();X[:,1]-=y0;cx=np.array([0,0,0.]);X=(X-cx)@Y.T*SC
    parts={}
    for r in np.unique(reg):
        # 가장자리를 한 줄 겹쳐 틈을 막는다
        m=(reg[F]==r).any(1);f=F[m];u,inv=np.unique(f,return_inverse=True);f=inv.reshape(-1,3);k=r.rstrip('LR') if r[-1] in 'LR' else r
        p,q=X[u].astype(np.float32),f.astype(np.int32)
        for ag in (4,7,9,10,10,10):
            if len(q)>TG[k]*1.15: p,q=fs.simplify(p,q,target_count=TG[k],agg=ag,lossless=False);parts.setdefault(k,[]).append(p[q].reshape(-1,3))
    wp=lambda b:((pos(b)-np.array([0,y0,0]))@Y.T*SC).round(3).tolist()
    res[n]={'at':{k:wp(k) for k in ['wrist.L','wrist.R','head','spine03']},'p':{}}
    for k,l in parts.items(): a=np.concatenate(l);res[n]['p'][k]=base64.b64encode((a*1000).round().astype('<i2').tobytes()).decode();print(n,k,len(a)//3)
    print(res[n]['at'],X[used].min(0).round(2),X[used].max(0).round(2))
open(OUT,'w').write('// 병사의 몸: MakeHuman 기본 인체(CC0 1.0, makehumancommunity.org)를 구부리고 줄인 것. tools/men.py 로 만든다\nexport const MEN = '+json.dumps(res,separators=(',',':'))+';\n')
