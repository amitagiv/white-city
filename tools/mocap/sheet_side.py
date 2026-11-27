import sys,numpy as np
exec(open('stick.py').read().split('clips=sys.argv')[0])
def draw(ax,Pp,E,view):
    def L(p,q,col):
        A=Pp[p];Bb=Pp[q] if q in Pp else E[p]
        i=0 if view=='f' else 2
        ax.plot([A[i],Bb[i]],[A[1],Bb[1]],col,lw=1.5)
    for p,q in [('hips','spine'),('spine','chest'),('chest','head'),('head','x')]:L(p,q,'k')
    for s,col in [('L','b'),('R','r')]:
        L('chest','u'+s,'g');L('u'+s,'f'+s,col);L('f'+s,'h'+s,col);L('hips','t'+s,'g');L('t'+s,'s'+s,col);L('s'+s,'o'+s,col)
clips=sys.argv[1:]
import os;cols=int(os.environ.get('COLS','16'))
fig,axs=plt.subplots(len(clips),cols,figsize=(cols*1.1,1.6*len(clips)))
for r,c in enumerate(clips):
    f,t0,t1=(c.split(':')+[None,None])[:3]
    J,V,ft=parse(B+f+'.bvh');nf=len(V)
    a=0 if t0 is None else int(float(t0)/ft);b=nf-1 if t1 is None else min(nf-1,int(float(t1)/ft))
    Qa,hy,fps,speed,P,ix,sc=retarget(B+f+'.bvh','action',win=(a,b))
    for i in range(cols):
        fr=a+int(i*(b-a)/(cols-1));Pp,E=fkq(Qa[fr],hy[fr]);ax=axs[r,i];draw(ax,Pp,E,'s')
        ax.set_xlim(-1.,1.);ax.set_ylim(-.1,2.3);ax.set_aspect('equal');ax.axis('off');ax.set_title(f'{fr*ft:.1f}',fontsize=6)
    axs[r,0].text(-1,2.3,f,fontsize=7)
plt.tight_layout();plt.savefig('/home/claude/clips_s.png',dpi=55)
