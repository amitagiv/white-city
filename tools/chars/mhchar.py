"""v140 characters: builds the game's people from the MakeHuman base mesh (CC0).

Source data: a clone of github.com/ffunch/vrm-avatar-maker (web/assets = CC0 MakeHuman community body, skins, hair, clothes; see its ASSETS.md)
plus the MakeHuman face targets and garment normal maps in data/raw (mpfb targets, mhclothes).  python3 tools/chars/build.py
Every person = body sliders + face targets + fitted clothes, posed onto the skeleton the game already animates (the joints are exactly those of the
old avatars, so mocap, boxing, driving and first person need no change). Output: www/rb/<name>.json in the RBX format of src/rbload.js + 3 atlases:
  head = visible skin + eyes + teeth, body = clothes + shoes (uv.x is offset by the part: 0 shoes, 1 top, 2 bottom), opacity = hair, brows, lashes, beard."""
import gzip,json,os,sys,math,base64,glob
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
A=os.environ.get('VAM','/home/user/ffunch/vrm-avatar-maker')+'/web/assets/'
ROOT=os.path.abspath(os.path.dirname(__file__)+'/../..')+'/'
TG=ROOT+'data/raw/mpfb/mpfb2/src/mpfb/data/targets/'
CL=ROOT+'data/raw/mhclothes/clothes/'
TY={'f':'<f4','I':'<u4','h':'<i2','H':'<u2'}
def js(p):return json.load(open(A+p))
def rbin(p,L):
    raw=gzip.open(A+p+'.gz').read();out={}
    for k,v in L.items():
        o,n,t=v[:3];fl=v[3] if len(v)>3 else None;d=np.dtype(TY[t]);b=raw[o:o+n*d.itemsize]
        if fl:
            u=np.frombuffer(b,np.uint8).reshape(2,n);a=(u[0].astype(np.uint16)|(u[1].astype(np.uint16)<<8)).view(np.uint16).astype(d) if t=='H' else (u[0].astype(np.uint16)|(u[1].astype(np.uint16)<<8)).view(np.int16)
            if fl=='xyz':a=a.reshape(3,-1).T.reshape(-1)
        else:a=np.frombuffer(b,d)
        out[k]=a
    return out
def sparse(B,n):return np.cumsum(B[n+':g'].astype(np.int64))-1,B[n+':d'].reshape(-1,3).astype(np.float64)
class Base:pass
def load():
    b=Base();I=js('base.json');B=rbin('base.bin',I['layout']);b.N=I['vertexCount'];b.rest=B['positions'].reshape(-1,3).astype(np.float64)
    b.src=B['source'].astype(int);b.uv=B['uv'].reshape(-1,2);b.idx=B['indices'].reshape(-1,3).astype(int)
    M=js('macros.json');b.macro=M['macro'];b.q=M['quant'];T={}
    X=rbin('macros.bin',M['layout']);Y=rbin('macros-more.bin',M['more']['layout'])
    for S in(X,Y):
        for k in S:
            if k.endswith(':g'):T[k[:-2]]=sparse(S,k[:-2])
    b.T=T;m=js('modifiers.json');Z=rbin('modifiers.bin',m['layout'])
    for k in Z:
        if k.endswith(':g'):T[k[:-2]]=sparse(Z,k[:-2])
    F=js('faces.json');W=rbin('faces.bin',F['layout']);b.face={}
    for k in F['targets']:
        i,d=sparse(W,k);D=np.zeros((b.N,3));D[i]=d*F['quant'];b.face[k]=D
    R=js('rig.json');S=rbin('skin.bin',R['layout']);b.rig=R;b.J=S['joints'].reshape(-1,4).astype(int);b.W=S['weights'].reshape(-1,4).astype(np.float64)
    b.bn={x['name']:i for i,x in enumerate(R['bones'])};b.ext={};return b
def ext(b,n):# MakeHuman .target files (vertex dx dy dz), "l-" mirrored names are applied to both sides by the caller
    if n not in b.ext:
        L=[l.split() for l in gzip.open(TG+n+'.target.gz','rt') if l.strip() and l[0]!='#'];a=np.array(L,float);b.ext[n]=(a[:,0].astype(int),a[:,1:4])
    return b.ext[n]
def comps(b,name,v):
    o=[]
    for p in b.macro['macrotargets'][name]['parts']:
        if p['lowest']<v<p['highest']:
            t=(v-p['lowest'])/(p['highest']-p['lowest'])
            if p.get('low'):o.append((p['low'],1-t))
            if p.get('high'):o.append((p['high'],t))
    return o
def morph(b,B,face):
    P=b.rest.copy();c={k:comps(b,k,B[k]) for k in('gender','age','muscle','weight')};st=[];race=B.get('race',{'caucasian':1});s=sum(race.values())
    for r,rw in race.items():
        for a,aw in c['age']:
            for g,gw in c['gender']:st.append((f'{r}-{g}-{a}',rw/s*gw*aw))
    for g,gw in c['gender']:
        for a,aw in c['age']:
            for m,mw in c['muscle']:
                for w,ww in c['weight']:st.append((f'universal-{g}-{a}-{m}-{w}',gw*aw*mw*ww))
    for n,w in st:
        if w>.01 and n in b.T:i,d=b.T[n];P[i]+=d*w*b.q
    for n,w in face.items():
        for f in([n.replace('*','l'),n.replace('*','r')] if '*' in n else [n]):
            i,d=ext(b,f);P[i]+=d*w
    return P
class Item:pass
_it={}
def item(b,n):
    if n in _it:return _it[n]
    I=js(f'items/{n}.json');B=rbin(f'items/{n}.bin',I['layout']);t=Item();t.n=n;t.I=I;t.src=B['source'].astype(int);t.uv=B['uv'].reshape(-1,2);t.idx=B['indices'].reshape(-1,3).astype(int)
    t.r=B['refs'].reshape(-1,3).astype(int);t.w=B['weights'].reshape(-1,3).astype(np.float64);t.o=B['offsets'].reshape(-1,3).astype(np.float64);t.hide=B['delete'].astype(int);_it[n]=t;return t
def fit(t,P):
    s=np.ones(3);sc=t.I['scale']
    for k,a in enumerate('xyz'):
        if sc.get(a):s[k]=abs(P[sc[a][0],k]-P[sc[a][1],k])/sc[a][2]
    return (P[t.r]*t.w[...,None]).sum(1)+t.o*s
def dense(b):
    D=np.zeros((b.N,len(b.rig['bones'])));
    for k in range(4):np.add.at(D,(np.arange(b.N),b.J[:,k]),b.W[:,k])
    return D/np.maximum(D.sum(1,keepdims=True),1e-9)
def itemw(D,t):
    w=np.maximum((D[t.r]*t.w[...,None]).sum(1),0);s=w.sum(1,keepdims=True);return np.where(s>1e-6,w/np.maximum(s,1e-9),D[t.r[:,0]])
def normals(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,F[:,k],n)
    l=np.linalg.norm(N,axis=1,keepdims=True);return np.where(l>1e-12,N/np.maximum(l,1e-12),[0,1,0])
def covered(P,N,Q,F,back,out):
    """True where a garment surface lies on the line along the normal, from `back` behind to `out` in front of the point (metres)"""
    A_,B_,C_=Q[F[:,0]],Q[F[:,1]],Q[F[:,2]];ct=(A_+B_+C_)/3;rad=np.sqrt(np.maximum.reduce([((x-ct)**2).sum(1) for x in(A_,B_,C_)]));from scipy.spatial import cKDTree
    T=cKDTree(ct);hit=np.zeros(len(P),bool);mid=P+N*((out-back)/2);L=T.query_ball_point(mid,(out+back)/2+np.percentile(rad,98));e1,e2=B_-A_,C_-A_
    ii=np.repeat(np.arange(len(P)),[len(x) for x in L]);jj=np.concatenate([np.array(x,int) for x in L]) if len(ii) else np.zeros(0,int)
    if not len(ii):return hit
    d=N[ii];h=np.cross(d,e2[jj]);a=(e1[jj]*h).sum(1);a=np.where(np.abs(a)<1e-12,1e-12,a);s=P[ii]-A_[jj];u=(s*h).sum(1)/a;q=np.cross(s,e1[jj]);v=(d*q).sum(1)/a;t=(e2[jj]*q).sum(1)/a
    ok=(u>=-.02)&(v>=-.02)&(u+v<=1.02)&(t>=-back)&(t<=out);hit[ii[ok]]=True;return hit
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def axang(a,t):
    a=a/np.linalg.norm(a);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K
# the game skeleton (18 bones); joints per sex = the ones all clips were tuned on
BN=['hips','spine','chest','head','uL','fL','hL','uR','fR','hR','tL','sL','oL','tR','sR','oR','eL','eR']
JM=json.load(open(ROOT+'www/rb/Male_Adult_08.json'))['meta']['J'];JF=json.load(open(ROOT+'www/rb/Female_Adult_01.json'))['meta']['J']
JF={k:list(v) for k,v in JF.items()}
def smooth(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
class Pose:
    """maps the MakeHuman A-pose body onto the game's rest pose (arms down, exact joints), blends per-bone affine maps with the skin weights"""
    def __init__(s,b,P,sex,sole):
        J=JF if sex=='f' else JM;s.b=b;s.Jt={k:np.array(v,float) for k,v in J.items()};J=s.Jt;R=b.rig;P=P/10
        def pt(e):return P[R['cubes'][e['cube']] if e.get('cube') else e['mean']].mean(0)
        H=s.H=[pt(x['head']) for x in R['bones']];T=s.T=[pt(x['tail']) for x in R['bones']];ix=b.bn
        top=P[b.src][:,1].max();hip=(H[ix['thigh_l']]+H[ix['thigh_r']])/2;sh=(H[ix['upperarm_l']]+H[ix['upperarm_r']])/2
        Jsh=(J['uL']+J['uR'])/2;Jh=(J['tL']+J['tR'])/2;eye=(H[ix['eye_l']]+H[ix['eye_r']])/2
        g=s.g=(Jsh[1]-Jh[1])/(sh[1]-hip[1]);u=s.u=min(max(g,.94),1.06) # thickness scale
        n=len(R['bones']);M=[None]*n
        def aff(L,h,t):A=np.zeros((3,4));A[:,:3]=L;A[:,3]=t-L@h;return A
        # torso: heights by the hip->shoulder ratio, depth moved so the shoulder joints line up in z
        S=np.diag([u,g,u]);tor=aff(S,hip,np.array([0,Jh[1],Jh[2]+.0]));lean=(Jsh[2]-(tor@np.append(sh,1))[2])/(Jsh[1]-Jh[1]);tor[2,1]+=lean*g;tor[2,3]-=lean*g*hip[1]
        for k in('Root','pelvis','spine_01','spine_02','spine_03'):M[ix[k]]=tor
        for sd,G in(('l','L'),('r','R')):
            # clavicle: translate so that the shoulder joint lands on the game's
            sj=H[ix['upperarm_'+sd]];cl=tor.copy();cl[:,3]+=J['u'+G]-tor@np.append(sj,1);M[ix['clavicle_'+sd]]=cl
            def seg(a,bj,ta,tb):
                d=bj-a;D=tb-ta;l=np.linalg.norm(D)/np.linalg.norm(d);dn=d/np.linalg.norm(d);St=np.eye(3)*u+np.outer(dn,dn)*(l-u);return aff(rot(d,D)@St,a,ta)
            e=H[ix['lowerarm_'+sd]];w=H[ix['hand_'+sd]];M[ix['upperarm_'+sd]]=seg(sj,e,J['u'+G],J['f'+G]);M[ix['lowerarm_'+sd]]=seg(e,w,J['f'+G],J['h'+G])
            sx=1 if G=='L' else -1;hd=T[ix['hand_'+sd]]-w;Rh=rot(hd,np.array([-.05*sx,-1,.1]));hand=aff(Rh*u,w,J['h'+G])
            # turn the palm to the thigh, thumb forward
            i1,p1=H[ix['index_01_'+sd]],H[ix['pinky_01_'+sd]];lat=Rh@(i1-p1);ax=Rh@hd;ax/=np.linalg.norm(ax);lat-=ax*(lat@ax);want=np.array([.25*sx*-1,0,1.]);want-=ax*(want@ax)
            an=math.atan2(np.cross(lat,want)@ax,lat@want);Q=axang(ax,an);hand=aff(Q@Rh*u,w,J['h'+G]);s.__dict__['tw'+sd]=an
            # the forearm shares half of the wrist twist
            fa=M[ix['lowerarm_'+sd]];fx=(J['h'+G]-J['f'+G]);Qh=axang(fx,an*.5);fa2=fa.copy();fa2[:,:3]=Qh@fa[:,:3];fa2[:,3]=J['f'+G]-fa2[:,:3]@e;M[ix['lowerarm_'+sd]]=fa2
            ax2=axang(J['f'+G]-J['u'+G],an*.2);ua=M[ix['upperarm_'+sd]];u2=ua.copy();u2[:,:3]=ax2@ua[:,:3];u2[:,3]=J['u'+G]-u2[:,:3]@sj;M[ix['upperarm_'+sd]]=u2
            M[ix['hand_'+sd]]=hand
            for q in ix:
                if q.endswith('_'+sd) and q.split('_')[0] in('index','middle','ring','pinky','thumb'):M[ix[q]]=hand
            th,kn,an_=H[ix['thigh_'+sd]],H[ix['calf_'+sd]],H[ix['foot_'+sd]]
            M[ix['thigh_'+sd]]=seg(th,kn,J['t'+G],J['s'+G]);M[ix['calf_'+sd]]=seg(kn,an_,J['s'+G],J['o'+G])
            fy=J['o'+G][1]/(an_[1]-sole/10);fd=T[ix['foot_'+sd]]-an_;yaw=math.atan2(fd[0],fd[2]);Y=axang(np.array([0,1.,0]),-yaw+.12*sx)
            ft=aff(Y@np.diag([u,fy,u]),an_,J['o'+G]);M[ix['foot_'+sd]]=ft;M[ix['ball_'+sd]]=ft
        ey=tor@np.append(eye,1);head=tor.copy();head[:,:3]=np.eye(3)*u;head[1,1]=u;head[:,3]=np.array([0,J['eL'][1],ey[2]*.35+J['eL'][2]*.65-.004])-head[:,:3]@eye
        nk=(head+tor)/2;M[ix['neck_01']]=nk
        for k in('head','eye_l','eye_r'):M[ix[k]]=head
        s.head=head;s.M=np.array(M);s.J=J;J['eL']=head@np.append(H[ix['eye_l']],1);J['eR']=head@np.append(H[ix['eye_r']],1)
    def fingers(s,ang,thumb):
        """extra curl of the finger bones, returned as per-bone maps composed after the pose"""
        ix=s.b.bn;E=[np.eye(4) for _ in s.M];M4=lambda A:np.vstack([A,[0,0,0,1]])
        for sd in'lr':
            hm=s.M[ix['hand_'+sd]];p=lambda v:hm@np.append(v,1)
            I,Pk=p(s.H[ix['index_01_'+sd]]),p(s.H[ix['pinky_01_'+sd]]);lat=I-Pk;pal=p(s.T[ix['thumb_03_'+sd]])-(I+Pk)/2
            for f in('index','middle','ring','pinky','thumb'):
                acc=np.eye(4)
                for k in(1,2,3):
                    q=f'{f}_0{k}_{sd}';h=p(s.H[ix[q]]);d=p(s.T[ix[q]])-h
                    if f=='thumb':ax=np.cross(d,Pk-p(s.H[ix['thumb_01_'+sd]])+0*pal);a=thumb[k-1]
                    else:
                        ax=np.cross(np.cross(lat,d),d);ax=lat-d*(lat@d)/(d@d);a=ang[k-1]
                        inw=np.array([-1 if sd=='l' else 1,0,0.]) # palms face the thighs
                        if np.cross(ax,d)@inw<0:ax=-ax
                    R=np.eye(4);R[:3,:3]=axang(ax,math.radians(a));R[:3,3]=h-R[:3,:3]@h;acc=acc@R;E[ix[q]]=acc
        return np.array([ (E[i]@M4(s.M[i]))[:3] for i in range(len(E))])
    def apply(s,P,W,M=None):M=s.M if M is None else M;P=np.c_[P/10,np.ones(len(P))];return np.einsum('vb,bij,vj->vi',W,M,P)
    def weights(s,W,Q,eyes=False):
        ix=s.b.bn;o=np.zeros((len(W),18));J=s.J;y=Q[:,1];c=lambda *k:sum(W[:,ix[q]] for q in k)
        t=c('Root','pelvis','spine_01','spine_02','spine_03');a=smooth(y,J['spine'][1]-.055,J['spine'][1]+.055);d=smooth(y,J['chest'][1]-.065,J['chest'][1]+.065)
        o[:,0]=t*(1-a);o[:,1]=t*a*(1-d);o[:,2]=t*a*d+c('clavicle_l','clavicle_r');n=c('neck_01');h=smooth(y,J['head'][1]-.045,J['head'][1]+.06);o[:,2]+=n*(1-h);o[:,3]=n*h+c('head')+(0 if eyes else c('eye_l','eye_r'))
        if eyes:o[:,16]=c('eye_l');o[:,17]=c('eye_r')
        for sd,k in(('l',4),('r',7)):
            o[:,k]=c('upperarm_'+sd);o[:,k+1]=c('lowerarm_'+sd);o[:,k+2]=c('hand_'+sd,*[f'{f}_0{i}_{sd}' for f in('index','middle','ring','pinky','thumb') for i in(1,2,3)])
        for sd,k in(('l',10),('r',13)):o[:,k]=c('thigh_'+sd);o[:,k+1]=c('calf_'+sd);o[:,k+2]=c('foot_'+sd,'ball_'+sd)
        return o
# ---------------- atlas
def comp_labels(F,n):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    e=np.r_[F[:,[0,1]],F[:,[1,2]]];return cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False)[1]
class Atlas:
    def __init__(s,N,bg):s.N=N;s.bg=bg;s.isl=[]
    def add(s,uv,F,maps,scale,pad=.004):
        """uv islands of the used triangles -> rects; returns an object whose .uv is filled by pack()"""
        L=comp_labels(F,len(uv));used=np.unique(F);o=type('U',(),{})();o.src=uv;o.uv=np.zeros_like(uv);G=[]
        for l in np.unique(L[used]):
            v=used[L[used]==l];a=uv[v].min(0);b=uv[v].max(0);G.append([a,b,[v]])
        # merge overlapping rects (stacked / nested islands)
        ch=True
        while ch:
            ch=False
            for i in range(len(G)):
                for j in range(i+1,len(G)):
                    if (G[i][0]<G[j][1]+pad).all() and (G[j][0]<G[i][1]+pad).all():
                        ia=np.prod(G[i][1]-G[i][0]);ja=np.prod(G[j][1]-G[j][0]);n0=np.minimum(G[i][0],G[j][0]);n1=np.maximum(G[i][1],G[j][1])
                        G[i]=[n0,n1,G[i][2]+G[j][2]];G.pop(j);ch=True;break
                if ch:break
        for a,b,v in G:s.isl.append((a-pad,b+pad,np.concatenate(v),o,maps,scale(np.concatenate(v)) if callable(scale) else scale))
        return o
    def pack(s):
        N=s.N;sz=[((b-a)*np.array([m['w'],m['h']])*k) for a,b,v,o,m,k in s.isl];od=sorted(range(len(sz)),key=lambda i:-sz[i][1]);lo,hi=.05,4.
        def tryf(f):
            # skyline packing
            sky=[(0,0,N)];pos={}
            for i in od:
                w,h=[max(4,int(math.ceil(q*f)))+4 for q in sz[i]];best=None
                for k in range(len(sky)):
                    x=sky[k][0]
                    if x+w>N:continue
                    y=max(q[1] for q in sky if q[0]<x+w and q[0]+q[2]>x)
                    if y+h<=N and(best is None or (y+h,x)<best[:2]):best=(y+h,x,y)
                if not best:return None
                yh,x,y=best;pos[i]=(x+2,y+2,w-4,h-4);ns=[]
                for q in sky:
                    a,b=q[0],q[0]+q[2]
                    if b<=x or a>=x+w:ns.append(q);continue
                    if a<x:ns.append((a,q[1],x-a))
                    if b>x+w:ns.append((x+w,q[1],b-x-w))
                ns.append((x,yh,w));sky=sorted(ns)
            return pos
        for _ in range(16):
            m=(lo+hi)/2
            if tryf(m):lo=m
            else:hi=m
        s.f=lo;pos=tryf(lo);ch=s.isl[0][4]['im'].keys();out={c:Image.new('RGBA' if c=='c' and s.bg is None else 'RGB',(N,N),(0,0,0,0) if s.bg is None and c=='c' else (128,128,255) if c=='n' else (200,200,200) if c=='r' else s.bg) for c in ch}
        for i,(a,b,v,o,m,k) in enumerate(s.isl):
            x,y,w,h=pos[i];W,H=m['w'],m['h'];o.uv[v,0]=(x+(s.isl[i][3].src[v,0]-a[0])/(b[0]-a[0])*w)/N;o.uv[v,1]=1-(y+(b[1]-s.isl[i][3].src[v,1])/(b[1]-a[1])*h)/N
            box=(a[0]*W-2*W*(b[0]-a[0])/w,(1-b[1])*H-2*H*(b[1]-a[1])/h,b[0]*W+2*W*(b[0]-a[0])/w,(1-a[1])*H+2*H*(b[1]-a[1])/h)
            for c in ch:
                im=m['im'][c];P=(int(max(0,-box[0]))+4,int(max(0,-box[1]))+4,int(max(0,box[2]-W))+4,int(max(0,box[3]-H))+4)
                e=Image.fromarray(np.pad(np.asarray(im),((P[1],P[3]),(P[0],P[2]),(0,0)),'edge')) if min(box[0],box[1],W-box[2],H-box[3])<0 else im;dx,dy=(P[0],P[1]) if e is not im else (0,0)
                out[c].paste(e.resize((w+4,h+4),Image.LANCZOS if c!='n' else Image.BOX if box[2]-box[0]>2*w else Image.BICUBIC,(box[0]+dx,box[1]+dy,box[2]+dx,box[3]+dy)),(x-2,y-2))
        return out
s2l=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
l2s=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,0)**(1/2.4)-.055)
hexl=lambda h:s2l(np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.)
LW=np.array([.2126,.7152,.0722])
def arr(im):return np.asarray(im.convert('RGB'),np.float32)/255
def img(a):return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
def nfromh(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,1,0)-np.roll(h,-1,0))*k;n=np.dstack([-gx,-gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return img(n*.5+.5)
