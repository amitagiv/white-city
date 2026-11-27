import numpy as np,json,base64,sys
src=open('mocap.py').read();exec(src.split('res={}')[0])
LEGFIX=False
B='/home/claude/ext/cmu/data/'
# name, file, t0, t1 (seconds), loop
L=[('salsa','060/60_01',1.0,5.0,1),('chicken','020/20_01',.6,6.6,1),('laugh','013/13_14',5.4,9.6,0),('shadowbox','013/13_17',.6,6.2,1),
('jacks','013/13_29',.9,5.4,1),('sweep','013/13_23',1.,9.,1),('wave','013/13_26',.4,4.2,0),('drums','080/80_13',.8,7.4,1),
('phone','080/80_25',.6,8.6,0),('smoke','080/80_28',.6,9.6,0),('stretch','077/77_21',.4,8.4,0),('breakdance','085/85_10',.3,6.3,0),
('handstand','085/85_05',3.2,9.6,0),('backflip','087/87_03',.6,2.1,0),('cartwheel','049/49_06',.7,3.7,0),('soccer','010/10_01',3.4,5.6,0),
('jumpfwd','016/16_05',.3,2.4,0),('pickup','026/26_09',.5,4.6,0),('duck','077/77_09',1.4,4.6,0),('archery','079/79_86',.4,5.6,0),
('dial','079/79_37',.4,4.8,0),('kickflip','085/85_06',4.6,8.0,0),('drink','013/13_09',.5,8.6,0),('flip2','088/88_01',.1,1.7,0),
('cartwheels','087/87_05',.2,4.3,0),('warmup','042/42_01',.4,9.2,0),('cheer','013/13_10',.6,6.2,0),('squat','022/22_14',1.0,2.8,0),('taichi','012/12_04',2.,18.,1)]
res={}
for nm,f,t0,t1,loop in L:
    J,V,ft=parse(B+f+'.bvh');a=int(t0/ft);b=min(len(V)-1,int(t1/ft))
    Q,hy,fps,speed,P,ix,sc=retarget(B+f+'.bvh','action',win=(a,b))
    q=Q[a:b+1].copy();h=hy[a:b+1].copy();T=len(q)-1
    # root horizontal drift in the facing frame (so cartwheels/jumps travel)
    rp=(P[a:b+1,0]-P[a,0])*sc
    if loop:
        for k in range(T+1):u=k/T;q[k]=q[k]+(q[0]-q[T])*u;h[k]+=(h[0]-h[T])*u
        rp[:]=0
        q/=np.linalg.norm(q,axis=2,keepdims=True)
    N=max(12,int(round((T*ft)*20)))
    out=np.zeros((N,16,4));oh=np.zeros(N);ox=np.zeros(N);oz=np.zeros(N)
    for i in range(N):
        t=i/(N-(0 if loop else 1))*T;a2=min(int(t),T);u=t-a2;b2=min(a2+1,T)
        for k in range(16):
            x=q[a2,k]*(1-u)+q[b2,k]*u
            if np.dot(q[a2,k],q[b2,k])<0:x=q[a2,k]*(1-u)-q[b2,k]*u
            out[i,k]=x/np.linalg.norm(x)
        oh[i]=h[a2]*(1-u)+h[b2]*u;ox[i]=rp[a2,0]*(1-u)+rp[b2,0]*u;oz[i]=rp[a2,2]*(1-u)+rp[b2,2]*u
    res[nm]={'q':base64.b64encode(np.round(out*32767).astype(np.int16).tobytes()).decode(),'h':[round(float(x),3) for x in oh],'x':[round(float(x),3) for x in ox],'z':[round(float(x),3) for x in oz],'per':round(T*ft,3),'loop':loop}
    print(nm,N,'frames',round(T*ft,2),'s','drift',round(float(np.hypot(ox[-1],oz[-1])),2))
open('/home/claude/ext/emotes.js','w').write('const EMOTES='+json.dumps(res,separators=(',',':'))+';\n')
import os;print(os.path.getsize('/home/claude/ext/emotes.js'))
