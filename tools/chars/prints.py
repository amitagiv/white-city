"""v149: fabrics and prints placed by the position of each texel on the dressed body (metres), so stripes, pockets, zips and flowers run straight across seams and uv pieces.
fx = {1: top, 2: bottom}, each dict(kind, col, col2, ...)"""
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from mhchar import smooth,s2l,l2s,hexl
from cloth import fbm
def normal(h,bk):
    px=np.maximum(bk['px'],1);h=h[bk['ix']];gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*px;gy=(np.roll(h,1,0)-np.roll(h,-1,0))/2*px;return np.dstack([np.clip(-gx*1.3,-1.2,1.2),np.clip(-gy*1.3,-1.2,1.2),np.ones_like(h)])
_T={}
def nz(u,v,fu,fv,seed):
    """thread noise 0..1 on the cloth, u across and v along the warp (metres), fu/fv = threads per metre"""
    if seed not in _T:_T[seed]=np.random.default_rng(seed+900).random((512,512)).astype(np.float32)
    return ndimage.map_coordinates(_T[seed],[(v*fv)%512,(u*fu)%512],order=1,mode='grid-wrap')
def weft(kind,cu,y,w,s):
    """what the eye sees of a fabric from 1-3 m: thick and thin yarns, not the single thread. -> brightness factor -1..1, relief (m)"""
    if kind=='denim':a=nz(cu,y,760,95,s)-.5;b=nz(cu,y,900,560,s+1)-.5;c=nz(cu,y,330,16,s+2)-.5;return a*.62+b*.85+c*.30,(a*.8+b*.5)*.00016
    if kind=='woven':a=nz(cu,y,560,60,s)-.5;b=nz(cu,y,60,560,s+1)-.5;c=nz(cu,y,600,600,s+2)-.5;return a*.35+b*.30+c*.45,(a+b+c)*.00007
    if kind=='linen':a=nz(cu,y,420,18,s)-.5;b=nz(cu,y,18,420,s+1)-.5;c=nz(cu,y,560,560,s+2)-.5;return a*.8+b*.8+c*.5,(a+b)*.00018
    if kind=='knit':a=nz(cu,y,380,120,s)-.5;b=nz(cu,y,160,60,s+1)-.5;c=nz(cu,y,620,420,s+2)-.5;return a*.62+b*.06+c*.75,(a*.7+b*.6)*.00016
    a=nz(cu,y,600,170,s)-.5;c=nz(cu,y,520,520,s+2)-.5;return a*.4+c*.4,(a+c)*.00007
def scatter(P,w,N,r,n,gap):
    """motif centres spread evenly on the cloth itself (not on a flat sheet laid round the body): nothing stretches on shoulders or sleeves"""
    k=(np.minimum(w,np.median(w)*2)**2).astype(np.float64);i=r.choice(len(P),n*3,p=k/k.sum());G=P[i];keep=[];kt=cKDTree(G);dead=np.zeros(len(G),bool)
    for a in range(len(G)):
        if dead[a]:continue
        keep.append(a);dead[kt.query_ball_point(G[a],gap)]=True
        if len(keep)>=n:break
    return G[keep],N[i][keep]
def tube(p,J,part,arm,part_):
    """angle round the leg / arm / body (0 front, +90 deg outside) and the way round it in metres"""
    x,y,z=p[...,0],p[...,1],p[...,2];sd=np.where(x>0,1.,-1.)
    if part==2:
        a,b,c=J['tL'],J['sL'],J['oL'];Y=[c[1],b[1],a[1]];cx=np.interp(y,Y,[c[0],b[0],a[0]]);cz=np.interp(y,Y,[c[2]+.004,b[2],a[2]]);ph=np.arctan2((x*sd-cx),z-cz);
        ok=part_==2;r=np.hypot(x*sd-cx,z-cz)[ok];k=np.clip(((y[ok]-c[1]+.1)/.03).astype(int),0,40);n=np.bincount(k,minlength=41);m=np.where(n>50,np.bincount(k,r,41)/np.maximum(n,1),np.nan);i=np.arange(41);g=~np.isnan(m);m=ndimage.gaussian_filter1d(np.interp(i,i[g],m[g]),2.5)
        return ph,ph*np.interp(y,c[1]-.085+i*.03,m)*1.12
    th=np.arctan2(x,z+.01);return th,np.where(arm,z+(x*sd)*.35,th*.165)
FK=dict(solid='jersey',breton='jersey',tiedye='jersey',football='jersey',track='jersey',hoodie='knit',sweat='knit',zip='knit',linen='linen',shirt='woven',check='woven',dots='woven',floral='woven',denim='denim',chino='woven',cargo='woven',shorts='woven',camo='woven')
NOSEAM=('denim','chino','cargo','shorts')
def paint(a,bk,fx,seed=1):
    r=np.random.default_rng(seed*13+5);S=a.shape[0];p,N,pt,d,k,px,arm=bk['p'],bk['N'],bk['part'],bk['d'],bk['k'],np.maximum(bk['px'],1),bk['arm']>.5;w=1/px;h=np.zeros((S,S));M=np.zeros((S,S));L=s2l(a);x,y,z=p[...,0],p[...,1],p[...,2];sx=np.sign(x);out=N[...,0]*sx;ss=lambda v,s=1.:np.clip(v/(w*1.2)+.5,0,1);ln=lambda v,wd:np.exp(-(v/(wd+w*.5))**2)
    mix=lambda c,col,m:c*(1-m[...,None])+hexl(col)*m[...,None]
    for part,f in fx.items():
        m=pt==part
        if not m.any():continue
        K=f['kind'];col=f.get('col','#888888');c2=f.get('col2','#f2efe8');c=np.ones((S,S,3))*hexl(col);H=np.zeros((S,S));n2=fbm(p,150,seed+2)-.5;J=bk['J'];ph,U_=tube(p,J,part,arm,bk['part']);fk=FK.get(K,'jersey');g_,hg=weft(fk,U_,y,w,seed*3+part);he=f.get('heather',0);lum_=float(hexl(col)@np.array([.2126,.7152,.0722]))
        c=c*(1+g_*({'denim':0.,'knit':.10,'linen':.15,'woven':.13,'jersey':.09}[fk]+he*1.1))[...,None];H+=hg
        # a dark cloth is never black: fibre ends catch light; pale cloth is a little deeper at seams and hems (wear and washing)
        c=c+(.012+.010*g_)[...,None]*np.clip(1-lum_/.08,0,1)
        th=np.arctan2(x,z-.0);cu=np.where(arm,(z+x*.5),th*.155);front=(N[...,2]>.05)&~arm;yb=y[m].min()
        if K in('hoodie','sweat'):
            H+=n2*.0001
            if K=='hoodie':
                y0=yb+.055;y1=y0+.185;u=np.abs(x);wd=.165-.055*smooth(y,y0+.06,y1);ins=np.minimum(np.minimum(wd-u,y-y0),y1-y);q=front*ss(ins);H+=q*.0022;c=c*(1-.38*front*ln(ins+.0015,.0018))[...,None];st=front*ln(ins-.006,.0007)*(np.sin((x+y)*1250)>-.3);H+=st*.0004;c=c*(1+.12*st)[...,None]
        if K in('zip','track') and part==1:
            q=front*ss(.0065-np.abs(x));tz=np.sign(np.sin(y*1450))*np.sign(x+1e-6);c=mix(c,f.get('zip','#b8bbbf') if K=='zip' else '#8d9096',q*(.75+.25*tz));H+=q*(.0012+.0004*tz);c=c*(1-.30*front*ln(np.abs(x)-.0085,.0016))[...,None]
        if K=='track':
            if part==1:
                q=arm*(ss(.0065-np.abs(z+.012-.0-.014))+ss(.0065-np.abs(z+.012+.014)))*(out>.0);c=mix(c,c2,np.clip(q,0,1));
            else:q=(ss(.0065-np.abs(z+.004-.014))+ss(.0065-np.abs(z+.004+.014)))*(out>.15);c=mix(c,c2,np.clip(q,0,1))
        if K=='football':
            s_=f.get('style','v')
            if s_=='v':q=ss(np.cos(x*np.pi*2/.092)*.0146)*(~arm)+arm*0.
            elif s_=='h':q=ss(np.cos((y)*np.pi*2/.115)*.0183)
            elif s_=='half':q=ss(x)*1.
            elif s_=='sash':q=ss(.042-np.abs((x*.80+(y-1.20)*.60)))*(~arm)*(N[...,2]>-.15)
            else:q=arm*1.
            c=mix(c,c2,q*1.);tr=((k==2)|(k==1))*ss(.014-d);c=mix(c,f.get('trim',c2),tr);mes=np.sin(x*1900)*np.sin(y*1900);H+=mes*.00005;sh=ss(.022-np.hypot((x-.085)*1.05,(y-1.335)+.35*np.abs(x-.085)*0))*front;c=mix(c,f.get('trim','#f3d34a'),sh);c=mix(c,col if s_!='v' else '#1b1d22',ss(.0165-np.hypot(x-.085,y-1.335))*front);c=mix(c,'#f4f1e8',(ss(.0085-np.hypot(x-.085,y-1.338))-ss(.0045-np.hypot(x-.085,y-1.338)))*front)
        if K=='breton':q=ss(np.cos((y-.02*0)*np.pi*2/f.get('pitch',.036))*.004-.0006)*(y<1.36);c=mix(c,c2,q)
        if K=='linen':
            pass
        if K in('linen','shirt','check') and part==1:
            q=front*ss(.0165-np.abs(x-.004));H+=q*.0011;c=c*(1-.26*front*ln(np.abs(x-.004)-.0172,.0011))[...,None];st=front*ln(np.abs(x-.004)-.0135,.0006)*(np.sin(y*1500)>-.2);c=c*(1+.10*st)[...,None]
            yy=np.mod(y-1.40+.0425,.085)-.0425;b=front*(y<1.42)*ss(.0052-np.hypot(x-.004,yy));c=mix(c,f.get('button','#efe9dc'),b);H+=b*.0014;ho=front*(y<1.42)*ss(.0010-np.hypot(np.abs(x-.004)-.0014,yy));c=c*(1-.7*ho)[...,None];c=c*(1-.35*front*(y<1.42)*ln(np.hypot(x-.004,yy)-.0058,.0008))[...,None]
            if f.get('pocket',1):ins=np.minimum(np.minimum(.052-np.abs(x-.095),y-1.215),1.335-y);H+=front*ss(ins)*.0009;c=c*(1-.24*front*ln(ins+.0008,.0009))[...,None]
        if K=='check':
            P_=f.get('pitch',.062);u=np.where(arm,z,x);q=.5*(ss(np.cos(u*2*np.pi/P_)*.01-.002)+ss(np.cos(y*2*np.pi/P_)*.01-.002));c=mix(c,c2,q*.85);q=ln(np.mod(u+P_*.25,P_)-P_/2,.0011)+ln(np.mod(y+P_*.25,P_)-P_/2,.0011);c=mix(c,f.get('col3','#e9d9b0'),np.clip(q,0,1)*.6)
        if K=='dots':G,GN=scatter(p[m],w[m],N[m],r,3000,.0285);dd,ix=cKDTree(G).query(p[m],2);c[m]=c[m]*(1-np.clip((.0052-dd[:,0])/(w[m]*1.2)+.5,0,1)[:,None])+hexl(f['c2'] if 'c2' in f else '#e9e4d8')*np.clip((.0052-dd[:,0])/(w[m]*1.2)+.5,0,1)[:,None]
        if K=='floral':
            G,GN=scatter(p[m],w[m],N[m],r,int(f.get('n',520)*.78),.012);n=len(G);kt=cKDTree(G);q=p[m];T1=np.cross([0,1.,.02],GN);T1/=np.linalg.norm(T1,axis=1,keepdims=True)+1e-9;T2=np.cross(GN,T1);R=r.uniform(.011,.022,n);A=r.uniform(0,6.28,n);dd,ix=kt.query(q,3);cm=c[m]
            pal=f.get('pal',['#e9b9b4','#f4ead6','#d98a5b'])
            for j in(2,1,0):
                e3=q-G[ix[:,j]];e=np.stack([(e3*T1[ix[:,j]]).sum(1),(e3*T2[ix[:,j]]).sum(1)],1);rr=dd[:,j];an=np.arctan2(e[:,1],e[:,0])+A[ix[:,j]];Rk=R[ix[:,j]];pe=Rk*(.62+.38*np.abs(np.cos(an*2.5)));ww=w[m];lf=np.abs(e[:,0]*np.cos(A[ix[:,j]])+e[:,1]*np.sin(A[ix[:,j]]));l2=e[:,0]*-np.sin(A[ix[:,j]])+e[:,1]*np.cos(A[ix[:,j]]);le=np.clip((Rk*.30*(1-(l2/(Rk*1.7))**2)-lf)/(ww*1.2)+.5,0,1)[:,None];cm=cm*(1-le)+hexl(f.get('leaf','#5f7a52'))*le;P_=np.array([hexl(v) for v in pal])[ix[:,j]%len(pal)];kk=np.clip((pe-rr)/(ww*1.2)+.5,0,1)[:,None];cm=cm*(1-kk)+P_*(1-.30*np.clip(1-rr/Rk,0,1)[:,None])*kk;cc=np.clip((Rk*.22-rr)/(ww*1.2)+.5,0,1)[:,None];cm=cm*(1-cc)+hexl('#c9912e')*cc
            c[m]=cm
        if K=='tiedye':q=fbm(p,14,seed+6)+.35*np.sin(np.hypot(x,y-1.2)*60+fbm(p,20,seed+7)*6);c=mix(c,c2,smooth(q,.35,.75))
        if K=='camo':
            for i,cc in enumerate((c2,f.get('col3','#3a3a2c'))):c=mix(c,cc,ss((fbm(p,13,seed+8+i)-.545)*.08))
        if K=='cargo':
            yt=f.get('py',.70);ins=np.minimum(np.minimum(.072-np.abs(z+.008),y-(yt-.17)),yt-y);q=(out>.12)*ss(ins);H+=q*.0045;e=(out>.12)*ln(ins+.002,.0022);c=c*(1-.45*e)[...,None];fl=(out>.12)*(ins>0)*ln(y-(yt-.055),.0016);c=c*(1-.45*fl)[...,None];H+=(out>.12)*(ins>0)*(y>yt-.055)*.0016;b=(out>.12)*ss(.006-np.hypot(np.abs(z+.008)-.045,y-(yt-.042)));c=c*(1-.4*b)[...,None];H+=b*.001
        if K in('chino','cargo','shorts'):
            q=(N[...,2]>.1)*ln(np.abs(x)-(.105+.35*(y-1.0)*-1.0),.0012)*(y>.86)*(y<.99);c=c*(1-.38*q)[...,None];q=(N[...,2]>.2)*ln(x-.004,.0014)*(y>.84);c=c*(1-.35*q)[...,None];q=(out>.75)*ln(z+.004,.0009);c=c*(1-.28*q)[...,None];H-=q*.0005
        if K=='denim':
            wa=f.get('wash',.5);V=bk['V'];hs=np.clip(bk['H']/.0028,0,1);hy=J['hips'][1];kn=J['sL'][1];fr=N[...,2]>.12;bkw=N[...,2]<-.12;ax=np.abs(x);pf=np.abs(ph)
            # indigo warp over white weft: rubbed places show more white. Light: front of thigh and knee, ridges of the folds, edges of seams; dark: sides, seams, behind the fly
            thg=np.exp(-((ph-.10)/.75)**2)*smooth(y,kn+.03,kn+.17)*smooth(y,hy-.02,hy-.14);kne=np.exp(-((ph)/.70)**2)*np.exp(-((y-kn+.01)/.085)**2);seat=np.exp(-((pf-2.7)/.7)**2)*np.exp(-((y-(hy-.10))/.085)**2);clf=np.exp(-((pf-3.0)/.7)**2)*np.exp(-((y-kn+.17)/.12)**2)
            wear=.62*thg+.45*kne+.40*seat+.16*clf+.42*hs*(fr*smooth(y,kn-.1,kn+.1)+.55)-.22*V-.20*np.exp(-((pf-np.pi/2)/.32)**2)+.30*(fbm(p,16,seed+9)-.5);yb_=J['oL'][1]
            t_=np.clip(.16+wa*(.30+.75*wear)+g_*(.20+.22*wa),0,1);ind=hexl(col)*.62;pale=ind*.25+np.array([.50,.62,.74])*.75;c=ind*(1-t_[...,None])+pale*t_[...,None]*np.clip(.40+lum_*3.2,.35,1.)
            thr_='#b07a3a' if lum_>.03 else '#8b8f96'
            seam=np.zeros((S,S));st=np.zeros((S,S));along=y
            def line(d_,wd,dep,mask):# a seam: groove, dark shadow, worn white edge beside it, puckers across it
                nonlocal c,H
                q=mask*ln(d_,wd);c=c*(1-dep*q)[...,None];H-=q*.0007;e=mask*np.exp(-((d_-.0045)/(.0020+w*.4))**2);pk=.5+.5*np.sin(along*2*np.pi/.0125+2.5*fbm(p,60,seed+12));c=c+(e*pk*.075*(.4+wa))[...,None];H+=mask*np.exp(-(d_/.0085)**2)*(pk-.5)*.00055
            def sew(d_,mask,pitch=.0048):
                nonlocal st
                st=np.maximum(st,mask*ln(d_,.00055)*np.clip(.62+.9*np.sin((x+z+y)*2*np.pi/pitch)*np.clip(1.6-w/.0016,0,1),0,1))
            rO=(ph-np.pi/2)*.075;rI=(ph+np.pi/2+.22)*.060;low=y<hy-.05
            line(rO,.0013,.45,np.where(low,1.,.6));sew(rO-.0045,(y>kn+.10)*1.)
            line(rI,.0013,.45,low*1.);sew(rI+.0030,low*1.);sew(rI+.0092,low*1.)
            # fly: centre seam, raised placket and the J of the double stitch; centre back seam and yoke
            cy=hy-.085;pl=fr*(y>cy-.012);line(x,.0014,.50,pl*1.);wj=.034;yj=cy+.030;ej=np.where(y>yj,x-wj,np.hypot(np.maximum(x,0),y-yj)-wj);H+=pl*(x>0)*ss(-ej)*.0011;sew(ej+.0008,pl*(x>.001)*(y>yj-wj));sew(ej+.0066,pl*(x>.001)*(y>yj-wj));H+=pl*np.exp(-((x+.004)/.006)**2)*.0008*(.6+.4*np.sin(y*2*np.pi/.021))
            line(x,.0013,.45,bkw*(y>cy-.02));sew(x-.0040,bkw*(y>cy-.02));yk=hy+.052-.16*ax;line(y-yk,.0013,.42,bkw*1.);sew(y-yk+.0040,bkw*1.);sew(y-yk+.0100,bkw*1.)
            # front pockets: the curved opening with its inner facing, back pockets: patches
            pc=np.hypot((ax-.172)/1.12,(y-(hy+.085)))-.088;of=fr*(ax>.05)*(y<hy+.10);H+=of*ss(pc)*np.exp(-np.maximum(pc,0)/.010)*.0011;c=c*(1-.50*of*ln(pc+.0012,.0017))[...,None];sew(pc-.0028,of);sew(pc-.0090,of)
            bx=ax-.082;by=y-(hy-.045);ins=np.minimum(.071-.10*(.07-by)*.5-np.abs(bx),np.minimum(.075-by,by+.078-.024*(np.abs(bx)/.066)));H+=bkw*ss(ins)*.0014;c=c*(1-.46*bkw*ln(ins+.0012,.0016))[...,None];sew(ins-.0026,bkw*(ins>0));sew(ins-.0088,bkw*(ins>0)*(by<.060));sew(by-.062,bkw*(ins>0));c=c+(bkw*np.exp(-((ins-.001)/.0022)**2)*.05*(.5+wa))[...,None]
            # hem: turned up twice, one heavy stitch, the twisted 'roping' fade
            hd=(k==4)*(d<.05);rp=.5+.5*np.sin(U_*2*np.pi/.017+d*420+3*fbm(p,40,seed+13));c=c*(1+hd*ss(.014-d)*(-.10+.42*wa*(rp-.35)))[...,None];sew(d-.0125,hd*1.,.0052)
            c=mix(c,thr_,np.clip(st,0,1)*.80);H+=st*.0005
        L=np.where(m[...,None],np.minimum(c,.70),L);h=np.where(m,H,h);M=np.where(m,1.,M)
    M=ndimage.maximum_filter(M,5);return l2s(np.clip(L,0,1)),h,M
