import sys,numpy as np,json
src=open('mocap.py').read();exec(src.split('res={}')[0])
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
def q2m(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
CH={'chest':'head','uL':'fL','fL':'hL','uR':'fR','fR':'hR','tL':'sL','sL':'oL','tR':'sR','sR':'oR','hips':'spine','spine':'chest'}
def fkq(Q,h):
    W={};Pp={}
    for k,b in enumerate(ORDER):
        par=PAR[b];M=q2m(Q[k])
        if par is None:W[b]=M;Pp[b]=bp(b)+np.array([0,h,0])
        else:W[b]=W[par]@M;Pp[b]=Pp[par]+W[par]@(bp(b)-bp(par))
    ends={'hL':np.array([.0,-.09,.0]),'hR':np.array([.0,-.09,.0]),'oL':np.array([0,-.05,.14]),'oR':np.array([0,-.05,.14]),'head':np.array([0,.2,0])}
    E={b:Pp[b]+W[b]@v for b,v in ends.items()}
    return Pp,E
clips=sys.argv[2:];view=sys.argv[1]
fig,axs=plt.subplots(len(clips),8,figsize=(16,2.3*len(clips)))
for r,c in enumerate(clips):
    f,lo,hi=c.split(':');Qa,hy,fps,speed,P,ix,sc=retarget(B+f+'.bvh','run' if float(hi)<1 else 'walk')
    q,h,per,dist=cycle(Qa,hy,fps,float(lo),float(hi),P,ix,sc)
    for i in range(8):
        ax=axs[r,i];Pp,E=fkq(q[i*4],h[i*4]);
        def L(a,b,col):
            A=Pp[a];Bb=Pp[b] if b in Pp else E[a];
            if view=='side':ax.plot([A[2],Bb[2]],[A[1],Bb[1]],col,lw=2)
            else:ax.plot([A[0],Bb[0]],[A[1],Bb[1]],col,lw=2)
        for a,b in [('hips','spine'),('spine','chest'),('chest','head'),('head','x')]:L(a,b if b!='x' else 'x','k')
        for s,col in [('L','b'),('R','r')]:
            L('chest','u'+s,'g');L('u'+s,'f'+s,col);L('f'+s,'h'+s,col);L('h'+s,'x',col);L('hips','t'+s,'g');L('t'+s,'s'+s,col);L('s'+s,'o'+s,col);L('o'+s,'x',col)
        ax.set_xlim(-.9,.9);ax.set_ylim(-.05,1.95);ax.set_aspect('equal');ax.axis('off')
    axs[r,0].set_title(f'{f} {speed:.1f}m/s per{per:.2f}',fontsize=8,loc='left')
plt.tight_layout();plt.savefig('/home/claude/stick_'+view+'.png',dpi=60)
