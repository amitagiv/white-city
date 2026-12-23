"""v149: fabrics and prints placed by the position of each texel on the dressed body (metres), so stripes, pockets, zips and flowers run straight across seams and uv pieces.
fx = {1: top, 2: bottom}, each dict(kind, col, col2, ...)"""
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from mhchar import smooth,s2l,l2s,hexl
from cloth import fbm
def normal(h,bk):
    px=np.maximum(bk['px'],1);gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*px;gy=(np.roll(h,1,0)-np.roll(h,-1,0))/2*px;return np.dstack([np.clip(-gx*1.3,-1.2,1.2),np.clip(-gy*1.3,-1.2,1.2),np.ones_like(h)])
def paint(a,bk,fx,seed=1):
    r=np.random.default_rng(seed*13+5);S=a.shape[0];p,N,pt,d,k,px,arm=bk['p'],bk['N'],bk['part'],bk['d'],bk['k'],np.maximum(bk['px'],1),bk['arm']>.5;w=1/px;h=np.zeros((S,S));M=np.zeros((S,S));L=s2l(a);x,y,z=p[...,0],p[...,1],p[...,2];sx=np.sign(x);out=N[...,0]*sx;ss=lambda v,s=1.:np.clip(v/(w*1.2)+.5,0,1);ln=lambda v,wd:np.exp(-(v/(wd+w*.5))**2)
    mix=lambda c,col,m:c*(1-m[...,None])+hexl(col)*m[...,None]
    for part,f in fx.items():
        m=pt==part
        if not m.any():continue
        K=f['kind'];col=f.get('col','#888888');c2=f.get('col2','#f2efe8');c=np.ones((S,S,3))*hexl(col);H=np.zeros((S,S));n1=fbm(p,420,seed+1)-.5;n2=fbm(p,150,seed+2)-.5;c=c*(1+n1*f.get('heather',.10)+n2*.05)[...,None];H+=n1*.00010
        th=np.arctan2(x,z-.0);cu=np.where(arm,(z+x*.5),th*.155);front=(N[...,2]>.05)&~arm;yb=y[m].min()
        if K in('hoodie','sweat'):
            H+=n2*.0001
            if K=='hoodie':
                y0=yb+.055;y1=y0+.185;u=np.abs(x);wd=.165-.055*smooth(y,y0+.06,y1);ins=np.minimum(np.minimum(wd-u,y-y0),y1-y);q=front*ss(ins);H+=q*.0022;c=c*(1-.38*front*ln(ins+.0015,.0018))[...,None];st=front*ln(ins-.006,.0007)*(np.sin((x+y)*1250)>-.3);H+=st*.0004;c=c*(1+.12*st)[...,None]
        if K in('zip','track'):
            q=front*ss(.0065-np.abs(x));tz=np.sign(np.sin(y*1450))*np.sign(x+1e-6);c=mix(c,f.get('zip','#b8bbbf') if K=='zip' else c2,q*(.75+.25*tz));H+=q*(.0012+.0004*tz);c=c*(1-.30*front*ln(np.abs(x)-.0085,.0016))[...,None]
        if K=='track':
            if part==1:
                q=arm*(ss(.0065-np.abs(z+.012-.0-.014))+ss(.0065-np.abs(z+.012+.014)))*(out>.0);c=mix(c,c2,np.clip(q,0,1));yo=(~arm)*ln(y-(1.335+.10*np.abs(x)),.004);c=mix(c,c2,np.clip(yo,0,1))
            else:q=(ss(.0065-np.abs(z+.004-.014))+ss(.0065-np.abs(z+.004+.014)))*(out>.15);c=mix(c,c2,np.clip(q,0,1))
        if K=='football':
            s_=f.get('style','v')
            if s_=='v':q=ss(np.cos(x*np.pi*2/.092)*.0146)*(~arm)+arm*0.
            elif s_=='h':q=ss(np.cos((y)*np.pi*2/.115)*.0183)
            elif s_=='half':q=ss(x)*1.
            elif s_=='sash':q=ss(.042-np.abs((x*.80+(y-1.20)*.60)))*(~arm)*(N[...,2]>-.15)
            else:q=arm*1.
            c=mix(c,c2,q*1.);tr=((k==2)|(k==1))*ss(.014-d);c=mix(c,f.get('trim',c2),tr);mes=np.sin(x*1900)*np.sin(y*1900);H+=mes*.00005;sh=ss(.022-np.hypot((x-.085)*1.05,(y-1.335)+.35*np.abs(x-.085)*0))*front;c=mix(c,f.get('trim','#f3d34a'),sh);c=mix(c,col if s_!='v' else '#1b1d22',ss(.0165-np.hypot(x-.085,y-1.335))*front);c=mix(c,'#f4f1e8',(ss(.0085-np.hypot(x-.085,y-1.338))-ss(.0045-np.hypot(x-.085,y-1.338)))*front)
        if K=='breton':q=ss(np.cos((y-.02*0)*np.pi*2/f.get('pitch',.036))*.004-.0006)*(~((y>1.36)&~arm));c=mix(c,c2,q)
        if K=='linen':
            sl=fbm(p*np.array([30,900,30]),1,seed+3)-.5;sv=fbm(p*np.array([900,30,900]),1,seed+4)-.5;c=c*(1+.16*sl+.14*sv)[...,None];H+=(sl+sv)*.00016
        if K in('linen','shirt','check') and part==1:
            q=front*ss(.0165-np.abs(x-.004));H+=q*.0011;c=c*(1-.26*front*ln(np.abs(x-.004)-.0172,.0011))[...,None];st=front*ln(np.abs(x-.004)-.0135,.0006)*(np.sin(y*1500)>-.2);c=c*(1+.10*st)[...,None]
            yy=np.mod(y-1.40+.0425,.085)-.0425;b=front*(y<1.42)*ss(.0052-np.hypot(x-.004,yy));c=mix(c,f.get('button','#efe9dc'),b);H+=b*.0014;ho=front*(y<1.42)*ss(.0010-np.hypot(np.abs(x-.004)-.0014,yy));c=c*(1-.7*ho)[...,None];c=c*(1-.35*front*(y<1.42)*ln(np.hypot(x-.004,yy)-.0058,.0008))[...,None]
            if f.get('pocket',1):ins=np.minimum(np.minimum(.052-np.abs(x-.095),y-1.215),1.335-y);H+=front*ss(ins)*.0009;c=c*(1-.24*front*ln(ins+.0008,.0009))[...,None]
        if K=='check':
            P_=f.get('pitch',.062);u=np.where(arm,z,x);q=.5*(ss(np.cos(u*2*np.pi/P_)*.01-.002)+ss(np.cos(y*2*np.pi/P_)*.01-.002));c=mix(c,c2,q*.85);q=ln(np.mod(u+P_*.25,P_)-P_/2,.0011)+ln(np.mod(y+P_*.25,P_)-P_/2,.0011);c=mix(c,f.get('col3','#e9d9b0'),np.clip(q,0,1)*.6)
        if K=='dots':yy=np.mod(y,.034)-.017;xx=np.mod(cu+.017*(np.floor(y/.034)%2),.034)-.017;c=mix(c,c2,ss(.0052-np.hypot(xx,yy)))
        if K=='floral':
            n=f.get('n',520);G=np.c_[r.uniform(-.56,.56,n),r.uniform(yb-.02,1.5,n)];kt=cKDTree(G);q=np.stack([cu,y],-1)[m];R=r.uniform(.011,.022,n);A=r.uniform(0,6.28,n);dd,ix=kt.query(q,3);cm=c[m]
            pal=f.get('pal',['#e9b9b4','#f4ead6','#d98a5b'])
            for j in(2,1,0):
                e=q-G[ix[:,j]];rr=dd[:,j];an=np.arctan2(e[:,1],e[:,0])+A[ix[:,j]];Rk=R[ix[:,j]];pe=Rk*(.62+.38*np.abs(np.cos(an*2.5)));ww=w[m];lf=np.abs(e[:,0]*np.cos(A[ix[:,j]])+e[:,1]*np.sin(A[ix[:,j]]));l2=e[:,0]*-np.sin(A[ix[:,j]])+e[:,1]*np.cos(A[ix[:,j]]);le=np.clip((Rk*.30*(1-(l2/(Rk*1.7))**2)-lf)/(ww*1.2)+.5,0,1)[:,None];cm=cm*(1-le)+hexl(f.get('leaf','#5f7a52'))*le;P_=np.array([hexl(v) for v in pal])[ix[:,j]%len(pal)];kk=np.clip((pe-rr)/(ww*1.2)+.5,0,1)[:,None];cm=cm*(1-kk)+P_*(1-.30*np.clip(1-rr/Rk,0,1)[:,None])*kk;cc=np.clip((Rk*.22-rr)/(ww*1.2)+.5,0,1)[:,None];cm=cm*(1-cc)+hexl('#c9912e')*cc
            c[m]=cm
        if K=='tiedye':q=fbm(p,14,seed+6)+.35*np.sin(np.hypot(x,y-1.2)*60+fbm(p,20,seed+7)*6);c=mix(c,c2,smooth(q,.35,.75))
        if K=='camo':
            for i,cc in enumerate((c2,f.get('col3','#3a3a2c'))):c=mix(c,cc,ss((fbm(p,13,seed+8+i)-.545)*.08))
        if K=='cargo':
            yt=f.get('py',.70);ins=np.minimum(np.minimum(.072-np.abs(z+.008),y-(yt-.17)),yt-y);q=(out>.12)*ss(ins);H+=q*.0045;e=(out>.12)*ln(ins+.002,.0022);c=c*(1-.45*e)[...,None];fl=(out>.12)*(ins>0)*ln(y-(yt-.055),.0016);c=c*(1-.45*fl)[...,None];H+=(out>.12)*(ins>0)*(y>yt-.055)*.0016;b=(out>.12)*ss(.006-np.hypot(np.abs(z+.008)-.045,y-(yt-.042)));c=c*(1-.4*b)[...,None];H+=b*.001
        if K in('chino','cargo','shorts'):
            q=(N[...,2]>.1)*ln(np.abs(x)-(.105+.35*(y-1.0)*-1.0),.0012)*(y>.86)*(y<.99);c=c*(1-.38*q)[...,None];q=(N[...,2]>.2)*ln(x-.004,.0014)*(y>.84);c=c*(1-.35*q)[...,None];q=(out>.75)*ln(z+.004,.0009);c=c*(1-.28*q)[...,None];H-=q*.0005
        if K=='denim':
            tw=np.sin((x+z+y*1.0)*2600)*np.clip(1.5-w/.0009,0,1);wa=np.exp(-((np.abs(x)-.10)/.05)**2)*(N[...,2]>0)*smooth(y,.40,.60)*smooth(y,.90,.75);c=c*(1+.10*tw+.55*f.get('wash',.5)*wa+.35*(fbm(p,26,seed+9)-.5))[...,None];H+=tw*.00006;q=(out>.8)*ln(z+.004,.0010);c=c*(1-.35*q)[...,None]
            st=np.zeros((S,S))
            for o in(-.0035,.0035):st+=(out>.8)*ln(z+.004+o,.0006)*(np.sin(y*1400)>-.2)
            q=np.abs(np.hypot(np.abs(x)-.16,(y-1.0)*1.0)-.075);st+=(N[...,2]>.1)*(ln(q,.0007)+ln(q-.005,.0007))*(y<.99)*(y>.90);c=mix(c,'#b9803f',np.clip(st,0,1)*.7)
        L=np.where(m[...,None],np.minimum(c,.70),L);h=np.where(m,H,h);M=np.where(m,1.,M)
    M=ndimage.maximum_filter(M,5);return l2s(np.clip(L,0,1)),h,M
