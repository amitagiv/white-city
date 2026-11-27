import numpy as np,json,base64,sys
B='/home/claude/ext/cmu/data/'
def parse(path):
    toks=open(path).read().split();i=0;joints=[];stack=[];ch_total=0
    while True:
        t=toks[i]
        if t in('ROOT','JOINT'):
            j={'name':toks[i+1],'parent':stack[-1] if stack else -1,'off':None,'ch':[],'end':None};joints.append(j);i+=2
        elif t=='End':
            # End Site { OFFSET x y z }
            joints[stack[-1]]['end']=[float(toks[i+4]),float(toks[i+5]),float(toks[i+6])];i+=8;continue
        elif t=='{':stack.append(len(joints)-1);i+=1
        elif t=='}':stack.pop();i+=1
        elif t=='OFFSET':joints[stack[-1]]['off']=np.array([float(x) for x in toks[i+1:i+4]]);i+=4
        elif t=='CHANNELS':n=int(toks[i+1]);joints[stack[-1]]['ch']=toks[i+2:i+2+n];joints[stack[-1]]['c0']=ch_total;ch_total+=n;i+=2+n
        elif t=='MOTION':break
        else:i+=1
    nf=int(toks[i+2]);ft=float(toks[i+5]);vals=np.array([float(x) for x in toks[i+6:i+6+nf*ch_total]]).reshape(nf,ch_total)
    return joints,vals,ft
def R(axis,a):
    c,s=np.cos(a),np.sin(a)
    if axis=='X':return np.array([[1,0,0],[0,c,-s],[0,s,c]])
    if axis=='Y':return np.array([[c,0,s],[0,1,0],[-s,0,c]])
    return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def fk(joints,vals):
    nf=len(vals);nj=len(joints);G=np.zeros((nf,nj,3,3));P=np.zeros((nf,nj,3))
    for f in range(nf):
        for k,j in enumerate(joints):
            L=np.eye(3);pos=j['off'].copy()
            for ci,c in enumerate(j['ch']):
                v=vals[f,j['c0']+ci]
                if c.endswith('rotation'):L=L@R(c[0],np.radians(v))
                elif c=='Xposition':pos[0]=v
                elif c=='Yposition':pos[1]=v
                elif c=='Zposition':pos[2]=v
            p=j['parent']
            if p<0:G[f,k]=L;P[f,k]=pos
            else:G[f,k]=G[f,p]@L;P[f,k]=P[f,p]+G[f,p]@j['off']
    return G,P
BONES=json.load(open('/home/claude/ext/bones.json'))
def bp(k):return np.array(BONES[k])
MAP={ # my bone: (source joint, source child for direction, my child for direction)
 'hips':('Hips',None,None),'spine':('LowerBack','Spine','chest'),'chest':('Spine1','Neck1','head'),'head':('Head',None,None),
 'uL':('LeftArm','LeftForeArm','fL'),'fL':('LeftForeArm','LeftHand','hL'),'hL':('LeftHand','LeftHandIndex1','fingerL'),
 'uR':('RightArm','RightForeArm','fR'),'fR':('RightForeArm','RightHand','hR'),'hR':('RightHand','RightHandIndex1','fingerR'),
 'tL':('LeftUpLeg','LeftLeg','sL'),'sL':('LeftLeg','LeftFoot','oL'),'oL':('LeftFoot','LeftToeBase','toeL'),
 'tR':('RightUpLeg','RightLeg','sR'),'sR':('RightLeg','RightFoot','oR'),'oR':('RightFoot','RightToeBase','toeR')}
PAR={'hips':None,'spine':'hips','chest':'spine','head':'chest','uL':'chest','fL':'uL','hL':'fL','uR':'chest','fR':'uR','hR':'fR','tL':'hips','sL':'tL','oL':'sL','tR':'hips','sR':'tR','oR':'sR'}
ORDER=['hips','spine','chest','head','uL','fL','hL','uR','fR','hR','tL','sL','oL','tR','sR','oR']
def minrot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=np.dot(a,b)
    if np.linalg.norm(v)<1e-8:return np.eye(3)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K*(1/(1+c))
def m2q(M):
    t=np.trace(M)
    if t>0:s=np.sqrt(t+1)*2;return np.array([(M[2,1]-M[1,2])/s,(M[0,2]-M[2,0])/s,(M[1,0]-M[0,1])/s,.25*s])
    i=np.argmax([M[0,0],M[1,1],M[2,2]])
    if i==0:s=np.sqrt(1+M[0,0]-M[1,1]-M[2,2])*2;return np.array([.25*s,(M[0,1]+M[1,0])/s,(M[0,2]+M[2,0])/s,(M[2,1]-M[1,2])/s])
    if i==1:s=np.sqrt(1+M[1,1]-M[0,0]-M[2,2])*2;return np.array([(M[0,1]+M[1,0])/s,.25*s,(M[1,2]+M[2,1])/s,(M[0,2]-M[2,0])/s])
    s=np.sqrt(1+M[2,2]-M[0,0]-M[1,1])*2;return np.array([(M[0,2]+M[2,0])/s,(M[1,2]+M[2,1])/s,.25*s,(M[1,0]-M[0,1])/s])
MINLAT=.115
LEGFIX=True
def retarget(path,kind,T=None,win=None):
    joints,vals,ft=parse(path);G,P=fk(joints,vals);ix={j['name']:k for k,j in enumerate(joints)}
    nf=len(vals)
    # travel direction -> face +z
    disp=P[-1,0]-P[0,0];yaw=np.arctan2(disp[0],disp[2]) if kind!='idle' else np.arctan2(*(G[0,0][:,2][[0,2]]))
    if win:fw=G[win[0]:win[1],0][:,:,2].mean(0);yaw=np.arctan2(fw[0],fw[2])
    Ry=R('Y',-yaw);G=np.einsum('ij,fkjl->fkil',Ry,G);P=np.einsum('ij,fkj->fki',Ry,P)
    if kind=='idle':
        for f in range(len(G)):
            fw=G[f,0]@np.array([0,0,1.]);yf=np.arctan2(fw[0],fw[2]);Rf=R('Y',-yf);G[f]=np.einsum('ij,kjl->kil',Rf,G[f]);P[f]=(P[f]-P[f,0])@Rf.T+P[f,0]
    # alignment of rest directions
    A={}
    for b,(sj,sc,mc) in MAP.items():
        if sc is None:A[b]=np.eye(3);continue
        ds=joints[ix[sc]]['off'];dm=(bp(mc)-bp(b)) if mc in BONES else (bp(mc.replace('R','L'))*np.array([-1,1,1])-bp(b))
        A[b]=minrot(dm,ds)
    leg=np.linalg.norm(joints[ix['LeftLeg']]['off'])+np.linalg.norm(joints[ix['LeftFoot']]['off']);sc=(bp('tL')[1]-bp('oL')[1])/leg
    restH=-(joints[ix['LeftUpLeg']]['off'][1]+joints[ix['LeftLeg']]['off'][1]+joints[ix['LeftFoot']]['off'][1])
    footH=P[:,ix['LeftFoot'],1].min()  # ground level of the ankle in the clip
    Q=np.zeros((nf,16,4));hy=np.zeros(nf)
    def frame(a,sv):
        x=a/np.linalg.norm(a);z=sv-np.dot(sv,x)*x;z/=np.linalg.norm(z);y=np.cross(z,x);return np.stack([x,y,z],1)
    LIMB={}
    for sd,S in (('L','Left'),('R','Right')):
        m=-1 if sd=='R' else 1
        rp=lambda k:bp(k) if k in BONES else bp(k.replace('R','L'))*np.array([-1,1,1])
        ru=rp('f'+sd)-rp('u'+sd);rf=rp('h'+sd)-rp('f'+sd);rh=rp('finger'+sd)-rp('h'+sd)
        rt=rp('s'+sd)-rp('t'+sd);rs=rp('o'+sd)-rp('s'+sd);ro=rp('toe'+sd)-rp('o'+sd)
        ha=np.cross(ru,[0,0,1.]);hl=np.cross(rt,[0,0,-1.])
        LIMB[sd]=dict(S=S,ru=ru,rf=rf,rh=rh,rt=rt,rs=rs,ro=ro,ha=ha/np.linalg.norm(ha),hl=hl/np.linalg.norm(hl))
    for f in range(nf):
        Tw={}
        for b in ORDER:
            sj=MAP[b][0];Tw[b]=G[f,ix[sj]]@A[b]
        # limbs: direction + hinge-plane retarget (no twist inheritance -> elbows/knees bend in the right plane)
        fw=G[f,ix['Hips']]@np.array([0,0,1.]);fwc=G[f,ix['Spine1']]@np.array([0,0,1.])
        for sd,Lm in LIMB.items():
            S=Lm['S'];pp=lambda n:P[f,ix[n]]
            du=pp(S+'ForeArm')-pp(S+'Arm');df=pp(S+'Hand')-pp(S+'ForeArm');dh=pp(S+'HandIndex1')-pp(S+'Hand')
            dt=pp(S+'Leg')-pp(S+'UpLeg');ds=pp(S+'Foot')-pp(S+'Leg');do=pp(S+'ToeBase')-pp(S+'Foot')
            un=lambda v:v/np.linalg.norm(v)
            sa=np.cross(un(du),un(df))+.25*np.cross(un(du),fwc);sa/=np.linalg.norm(sa)
            # legs swing in the sagittal plane (knees point forward, feet track straight): damp sideways components
            if LEGFIX:dt=dt*np.array([.25,1,1]);ds=ds*np.array([.25,1,1]);do=do*np.array([.4,1,1])
            # keep each foot on its own side of the body (no scissoring / crossing): rotate the leg about the pelvis forward axis
            side=1 if sd=='L' else -1;rgt=np.array([1.,0,0]);fax=np.array([0,0,1.])
            Lt=np.linalg.norm(Lm['rt']);Ls=np.linalg.norm(Lm['rs']);leg=un(dt)*Lt+un(ds)*Ls
            lat=side*(.109*side+np.dot(leg,rgt));need=MINLAT-lat
            if need>0 and LEGFIX:
                th=side*need/max(-leg[1],.3);c_,s_=np.cos(th),np.sin(th)
                rot=lambda v:v*c_+np.cross(fax,v)*s_+fax*np.dot(fax,v)*(1-c_)
                dt=rot(dt);ds=rot(ds);do=rot(do)
            sl=np.cross(un(dt),un(ds))+.25*np.cross(un(dt),-fw);sl/=np.linalg.norm(sl)
            Tw['u'+sd]=frame(du,sa)@frame(Lm['ru'],Lm['ha']).T
            Tw['f'+sd]=frame(df,sa)@frame(Lm['rf'],Lm['ha']).T
            Tw['h'+sd]=Tw['f'+sd]  # wrist kept neutral: CMU hand markers are too noisy
            Tw['t'+sd]=frame(dt,sl)@frame(Lm['rt'],Lm['hl']).T
            Tw['s'+sd]=frame(ds,sl)@frame(Lm['rs'],Lm['hl']).T
            Tw['o'+sd]=frame(do,sl)@frame(Lm['ro'],Lm['hl']).T
        for b in ORDER:
            par=PAR[b];L=Tw[b] if par is None else Tw[par].T@Tw[b]
            Q[f,ORDER.index(b)]=m2q(L)
        hy[f]=(P[f,0,1]-footH-restH)*sc
    for f in range(1,nf):
        for k in range(16):
            if np.dot(Q[f,k],Q[f-1,k])<0:Q[f,k]*=-1
    fps=1/ft;speed=np.linalg.norm((P[-1,0]-P[0,0])[[0,2]])*sc/(nf*ft)
    return Q,hy,fps,speed,P,ix,sc
def cycle(Q,hy,fps,lo,hi,P,ix,sc):
    nf=len(Q);best=(1e9,0,0)
    flat=Q.reshape(nf,-1)
    for T in range(int(lo*fps),int(hi*fps)):
        for f0 in range(int(nf*.15),nf-T-1,3):
            d=np.sum((flat[f0]-flat[f0+T])**2)+np.sum((flat[f0+1]-flat[f0+T+1])**2)
            if d<best[0]:best=(d,f0,T)
    _,f0,T=best
    # start at left heel strike: left foot furthest ahead of hips
    rel=P[f0:f0+T,ix['LeftFoot'],2]-P[f0:f0+T,0,2];s=f0+int(np.argmax(rel))
    idx=[(s+k)%(nf) for k in range(T+1)]
    if s+T>=nf:s=f0;idx=list(range(f0,f0+T+1))
    q=Q[idx].copy();h=hy[idx].copy()
    # distribute loop error
    for k in range(T+1):
        a=k/T
        q[k]=q[k]+(q[0]-q[T])*a;h[k]+= (h[0]-h[T])*a
    q/=np.linalg.norm(q,axis=2,keepdims=True)
    dist=np.linalg.norm((P[idx[-1],0]-P[idx[0],0])[[0,2]])*sc
    N=32;out=np.zeros((N,16,4));oh=np.zeros(N)
    for i in range(N):
        t=i/N*T;a=int(t);u=t-a;b=min(a+1,T)
        for k in range(16):
            x=q[a,k]*(1-u)+q[b,k]*u;out[i,k]=x/np.linalg.norm(x)
        oh[i]=h[a]*(1-u)+h[b]*u
    return out,oh,T/fps,dist
res={}
for name,f,kind,lo,hi in [('walk','035/35_01.bvh','walk',.9,1.4),('walk2','016/16_15.bvh','walk',.9,1.4),('run','127/127_07.bvh','run',.45,.85),('run2','127/127_06.bvh','run',.45,.85),('sprint','143/143_01.bvh','run',.45,.8),('sprint2','127/127_08.bvh','run',.5,.8)]:
    Q,hy,fps,speed,P,ix,sc=retarget(B+f,kind)
    q,h,per,dist=cycle(Q,hy,fps,lo,hi,P,ix,sc)
    res[name]={'q':base64.b64encode(np.round(q*32767).astype(np.int16).tobytes()).decode(),'h':[round(float(x),4) for x in h],'per':round(per,4),'dist':round(dist,4)}
    print(name,'period',round(per,3),'stride',round(dist,3),'speed',round(dist/per,2),'hy',round(h.min(),3),round(h.max(),3))
# idle: a calm stretch of the 'waiting' clip, looped
Q,hy,fps,speed,P,ix,sc=retarget(B+'141/141_20.bvh','idle')
nf=len(Q);w=int(4*fps);best=(1e9,0)
for f0 in range(0,nf-w,20):
    m=np.sum(np.abs(np.diff(Q[f0:f0+w],axis=0)))
    if m<best[0]:best=(m,f0)
f0=best[1];q=Q[f0:f0+w].copy();h=hy[f0:f0+w].copy();T=w-1
for k in range(T+1):a=k/T;q[k]+=(q[0]-q[T])*a;h[k]+=(h[0]-h[T])*a
q/=np.linalg.norm(q,axis=2,keepdims=True);N=48;out=np.zeros((N,16,4));oh=np.zeros(N)
for i in range(N):
    t=i/N*T;a=int(t);u=t-a;b=min(a+1,T)
    for k in range(16):x=q[a,k]*(1-u)+q[b,k]*u;out[i,k]=x/np.linalg.norm(x)
    oh[i]=h[a]*(1-u)+h[b]*u
res['idle']={'q':base64.b64encode(np.round(out*32767).astype(np.int16).tobytes()).decode(),'h':[round(float(x),4) for x in oh],'per':round(T/fps,3),'dist':0}
print('idle',res['idle']['per'],'hy',round(oh.min(),3),round(oh.max(),3))
def action(f,w0,w1,N):
    Q,hy,fps,speed,P,ix,sc=retarget(B+f,'action',win=(w0,w1));q=Q[w0:w1+1];h=hy[w0:w1+1];T=len(q)-1;out=np.zeros((N,16,4));oh=np.zeros(N)
    for i in range(N):
        t=i/(N-1)*T;a=int(t);u=t-a;b=min(a+1,T)
        for k in range(16):x=q[a,k]*(1-u)+q[b,k]*u;out[i,k]=x/np.linalg.norm(x)
        oh[i]=h[a]*(1-u)+h[b]*u
    return {'q':base64.b64encode(np.round(out*32767).astype(np.int16).tobytes()).decode(),'h':[round(float(x),4) for x in oh],'per':round(T/fps,3),'dist':0,'one':1}
for nm,f,a,b_,N in [('cross','143/143_23.bvh',272,352,28),('jab','143/143_23.bvh',560,632,26),('hook','143/143_23.bvh',100,172,26),('kick','135/135_04.bvh',305,430,36),('bat','124/124_07.bvh',262,400,36)]:
    res[nm]=action(f,a,b_,N);print(nm,res[nm]['per'])
# fighting stance: calmest stretch of the punching clip with both hands raised
Q,hy,fps,speed,P,ix,sc=retarget(B+'143/143_23.bvh','action',win=(250,450))
lh=P[:,ix['LeftHand'],1]-P[:,0,1];rh=P[:,ix['RightHand'],1]-P[:,0,1];best=(1e9,0);w=90
for f0 in range(0,len(Q)-w,5):
    if min(lh[f0:f0+w].min(),rh[f0:f0+w].min())<2.5:continue
    m=np.sum(np.abs(np.diff(Q[f0:f0+w],axis=0)))
    if m<best[0]:best=(m,f0)
f0=best[1];print('guard window',f0,best[0])
q=Q[f0:f0+w].copy();h=hy[f0:f0+w].copy();T=w-1
for k in range(T+1):a=k/T;q[k]+=(q[0]-q[T])*a;h[k]+=(h[0]-h[T])*a
q/=np.linalg.norm(q,axis=2,keepdims=True);N=24;out=np.zeros((N,16,4));oh=np.zeros(N)
for i in range(N):
    t=i/N*T;a=int(t);u=t-a;b=min(a+1,T)
    for k in range(16):x=q[a,k]*(1-u)+q[b,k]*u;out[i,k]=x/np.linalg.norm(x)
    oh[i]=h[a]*(1-u)+h[b]*u
res['guard']={'q':base64.b64encode(np.round(out*32767).astype(np.int16).tobytes()).decode(),'h':[round(float(x),4) for x in oh],'per':round(T/fps,3),'dist':0}
open('/home/claude/ext/mocap.js','w').write('const MOCAP='+json.dumps(res,separators=(',',':'))+';\n')
