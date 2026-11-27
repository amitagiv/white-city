import numpy as np,json,base64,sys
src=open('mocap.py').read()
pre=src.split('res={}')[0].replace("fw=G[win[0]:win[1],0][:,:,2].mean(0)","fw=G[win[0]:win[1],0][:,:,YAX].mean(0)*YSG")
YAX=2;YSG=1
exec(pre)
LEGFIX=False
def pack(q,h,x,z,per,loop,dist=0):
    return {'q':base64.b64encode(np.round(q*32767).astype(np.int16).tobytes()).decode(),'h':[round(float(v),3) for v in h],'x':[round(float(v),3) for v in x],'z':[round(float(v),3) for v in z],'per':round(per,3),'loop':loop,'dist':round(float(dist),3)}
def resample(q,h,rx,rz,T,N,loop):
    out=np.zeros((N,16,4));oh=np.zeros(N);ox=np.zeros(N);oz=np.zeros(N)
    for i in range(N):
        t=i/(N-(0 if loop else 1))*T;a=min(int(t),T);u=t-a;b=min(a+1,T)
        for k in range(16):
            x=q[a,k]*(1-u)+q[b,k]*u
            out[i,k]=x/np.linalg.norm(x)
        oh[i]=h[a]*(1-u)+h[b]*u;ox[i]=rx[a]*(1-u)+rx[b]*u;oz[i]=rz[a]*(1-u)+rz[b]*u
    return out,oh,ox,oz
res={}
# one-shot actions with root travel
for nm,f,t0,t1 in [('diveroll','127/127_23',.45,2.35),('vault','127/127_25',.25,1.5),('fallF','090/90_16',3.0,4.3),('getupF','077/77_16',1.8,4.5),('fallB','090/90_18',.5,2.0),('getupB','077/77_18',1.9,5.3),('qstop','127/127_20',.6,1.95)]:
    J,V,ft=parse(B+f+'.bvh');a=int(t0/ft);b=min(len(V)-1,int(t1/ft))
    Q,hy,fps,speed,P,ix,sc=retarget(B+f+'.bvh','action',win=(a,b))
    q=Q[a:b+1].copy();h=hy[a:b+1].copy();T=len(q)-1
    if nm.startswith('getup'):h=h-h[-1]
    if nm=='fallF':h=np.minimum(h,0.02)
    rp=(P[a:b+1,0]-P[a,0])*sc
    N=max(12,int(round(T*ft*24)))
    out,oh,ox,oz=resample(q,h,rp[:,0],rp[:,2],T,N,False)
    if nm in('diveroll','vault','qstop'):
        ang=np.arctan2(ox[-1],oz[-1]);c,s_=np.cos(-ang),np.sin(-ang);nx=ox*c+oz*s_;nz=-ox*s_+oz*c;ox,oz=nx,nz
        qy=np.array([0,np.sin(-ang/2),0,np.cos(-ang/2)])
        def qm(a,b):
            ax,ay,az,aw=a;bx,by,bz,bw=b
            return np.array([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz])
        for i in range(len(out)):out[i,0]=qm(qy,out[i,0])
    res[nm]=pack(out,oh,ox,oz,T*ft,0);print(nm,N,round(T*ft,2),'travel',round(ox[-1],2),round(oz[-1],2),'h',round(oh.min(),2),round(oh.max(),2))
# loops
def loopclip(nm,f,lo,hi,kind='walk',win=None,yax=2,ysg=1):
    global YAX,YSG;YAX=yax;YSG=ysg
    Q,hy,fps,speed,P,ix,sc=retarget(B+f+'.bvh',kind,win=win)
    if win:Q=Q[win[0]:win[1]];hy=hy[win[0]:win[1]];P=P[win[0]:win[1]]
    q,h,per,dist=cycle(Q,hy,fps,lo,hi,P,ix,sc)
    res[nm]=pack(q,h,np.zeros(len(h)),np.zeros(len(h)),per,1,dist);print(nm,'per',round(per,2),'dist',round(dist,2),'h',round(h.min(),2),round(h.max(),2))
loopclip('crouch','136/136_09',.8,1.6)
J,V,ft=parse(B+'126/126_10.bvh');loopclip('swim','126/126_10',.9,2.2,'action',win=(int(2/ft),int(8/ft)),yax=1,ysg=1)
J,V,ft=parse(B+'125/125_02.bvh');loopclip('tread','125/125_02',.9,2.4,'action',win=(int(2/ft),int(10/ft)),yax=1,ysg=1)
def qm(a,b):
    ax,ay,az,aw=a;bx,by,bz,bw=b
    return np.array([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz])
def q2m(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def fixorient(nm,tu,tf):
    c=res[nm];raw=np.frombuffer(base64.b64decode(c['q']),dtype=np.int16).astype(float).reshape(-1,16,4)/32767
    M=np.mean([q2m(raw[i,0]) for i in range(len(raw))],0);U,_,Vt=np.linalg.svd(M);M=U@Vt
    up=M@np.array([0,1.,0]);fw=M@np.array([0,0,1.])
    print(nm,'mean up',np.round(up,2),'fwd',np.round(fw,2))
    A=np.stack([up,fw,np.cross(up,fw)],1);Bm=np.stack([np.array(tu,float),np.array(tf,float),np.cross(tu,tf)],1);Cm=Bm@np.linalg.inv(A)
    U,_,Vt=np.linalg.svd(Cm);Cm=U@Vt;cq=m2q(Cm)
    for i in range(len(raw)):raw[i,0]=qm(cq,raw[i,0]);raw[i,0]/=np.linalg.norm(raw[i,0])
    c['q']=base64.b64encode(np.round(raw*32767).astype(np.int16).tobytes()).decode()
fixorient('swim',[0,0,1],[0,-1,0])
fixorient('tread',[0,1,0],[0,0,1])
open('/home/claude/ext/moves.js','w').write('const MOVES='+json.dumps(res,separators=(',',':'))+';\n')
import os;print(os.path.getsize('/home/claude/ext/moves.js'))
