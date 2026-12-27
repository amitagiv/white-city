#!/usr/bin/env python3
"""python3 tools/chars/build.py [names...]   -> www/rb/<name>.json + _head/_body(.jpg, _n, _r) + _opacity.png  (see mhchar.py)"""
import scan
import sys,subprocess,random
from mhchar import *
from people import PEOPLE
import cloth,hair,face,gear,prints,copy
OUT=os.environ.get('OUT',ROOT+'www/rb/')
b=load();D=dense(b);HEADY=None
def tex(n):return Image.open(A+'textures/'+n)
def recolor(a,col,k=.92,gam=1.,lift=None):
    """cloth keeps its folds and weave (linear luminance relative to its median), the colour becomes `col`"""
    l=s2l(a)@LW;m=np.median(l[l>.004]) if (l>.004).any() else .2;r=np.clip((l/m),lift or 0,2.2)**gam;c=hexl(col)*r[...,None];return l2s(np.clip(s2l(a)*(1-k)+c*k,0,1))
FONT=next((f for f in('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',*glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True)) if os.path.exists(f)),None)
def decal(t,Q,N,a,d):
    """prints Hebrew text on a garment by position on the body: (text, 'f'/'b' side, x, y centre, height m, colour)"""
    from PIL import ImageDraw,ImageFont
    tx_,side,cx,cy,hh,col=d;S=a.shape[0];f=ImageFont.truetype(FONT,120);s=tx_;bx=f.getbbox(s);im=Image.new('L',(bx[2]-bx[0]+20,bx[3]-bx[1]+20),0);ImageDraw.Draw(im).text((10-bx[0],10-bx[1]),s,fill=255,font=f);T=np.asarray(im,np.float32)/255;H,W=T.shape;ww=hh*W/H
    sg=1 if side=='f' else -1;U=np.c_[t.uv[:,0]*S,(1-t.uv[:,1])*S]
    for F in t.idx:
        s3=t.src[F];n=N[s3].mean(0);p=Q[s3]
        if n[2]*sg<.25 or t.part[F[0]]!=1 or abs(p[:,0]-cx).min()>ww/2+.05 or abs(p[:,1]-cy).min()>hh/2+.05:continue
        u=U[F];x0,y0=np.floor(u.min(0)).astype(int);x1,y1=np.ceil(u.max(0)).astype(int)+1;y,x=np.mgrid[max(y0,0):min(y1,S),max(x0,0):min(x1,S)];e1,e2=u[1]-u[0],u[2]-u[0];D_=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(D_)<1e-6 or not x.size:continue
        dx,dy=x+.5-u[0,0],y+.5-u[0,1];b1=(dx*e2[1]-dy*e2[0])/D_;b2=(e1[0]*dy-e1[1]*dx)/D_;ok=(b1>=-.01)&(b2>=-.01)&(b1+b2<=1.01)
        px=p[0,0]+b1*(p[1,0]-p[0,0])+b2*(p[2,0]-p[0,0]);py=p[0,1]+b1*(p[1,1]-p[0,1])+b2*(p[2,1]-p[0,1]);tu=((px-cx)*sg/ww+.5)*W;tv=(.5-(py-cy)/hh)*H;ok&=(tu>=0)&(tu<W-1)&(tv>=0)&(tv<H-1)
        k=np.where(ok,ndimage.map_coordinates(T,[np.clip(tv,0,H-1),np.clip(tu,0,W-1)],order=1),0)[...,None]*.92
        q=a[y,x];a[y,x]=q*(1-k)+l2s(hexl(col))*k
    return a
def cloth_maps(t,sp,dec=(),Q=None,N=None,bk=None,fab=None,fx=None,seed=1):
    I=t.I;n=t.n;im=tex(I['texture']).convert('RGB');S=im.size[0];a=arr(im);loc=sorted(glob.glob(CL+n+'/*_normal.png'));ao=sorted(glob.glob(CL+n+'/*_ao.png'))
    if ao:a=a*(.45+.55*arr(Image.open(ao[0]).resize(im.size)))
    # colours per part: triangles of a part are rasterised into a mask of the source texture
    if sp:
        from PIL import ImageDraw
        for part,c in sp.items():
            F=t.idx[t.part[t.idx[:,0]]==part]
            if not len(F) or not c:continue
            m=Image.new('L',im.size,0);d=ImageDraw.Draw(m);U=np.c_[t.uv[:,0]*im.size[0],(1-t.uv[:,1])*im.size[1]]
            for f in F:d.polygon([tuple(U[i]) for i in f],fill=255)
            k=np.asarray(m.filter(ImageFilter.MaxFilter(9)),np.float32)[...,None]/255;c=c if isinstance(c,tuple) else (c,);c=c+(.92,1.,.62) if 'polo' in n and len(c)==1 else c;a=a*(1-k)+recolor(a,*c)*k
    if loc and bk is None:# folds: hollows of the fold map a little darker, ridges lighter (shape stays readable in flat light)
        q=np.asarray(Image.open(loc[0]).convert('RGB').resize(im.size),np.float32)/127.5-1;dv=ndimage.gaussian_filter(np.gradient(q[...,0],axis=1)-np.gradient(q[...,1],axis=0),2.5);dv/=np.percentile(np.abs(dv),97)+1e-6;a=a*(1-.13*np.clip(dv,-1,1))[...,None]
    a=np.minimum(a,.80+.10*np.clip(a-.8,0,1)/.2)   # the brightest white cotton / leather reflects ~65 %
    if 'casualsuit' in n and not (sp or {}).get(2):# photographed jeans: calmer bleached thighs
        l=ndimage.gaussian_filter(s2l(a)@LW,9);k=np.zeros(l.shape,np.float32);from PIL import ImageDraw as D_;m=Image.new('L',im.size,0);d_=D_.Draw(m);U=np.c_[t.uv[:,0]*im.size[0],(1-t.uv[:,1])*im.size[1]]
        for f in t.idx[t.part[t.idx[:,0]]==2]:d_.polygon([tuple(U[i]) for i in f],fill=255)
        k=np.asarray(m,np.float32)/255
        if k.any():r=np.clip(np.median(l[k>0])/np.maximum(l,1e-4),.3,2.)**.42;a=l2s(np.clip(s2l(a)*(1+(r-1)*k)[...,None],0,1))
    fh=fm_=None
    if fx and bk is not None:bk['noseam']=np.isin(bk['part'],[k_ for k_,v_ in fx.items() if v_['kind'] in ('denim',)])
    if fx and bk is not None:a,fh,fm_=prints.paint(a,bk,fx,seed)
    for d in dec:a=decal(t,Q,N,a,d)
    h=ndimage.gaussian_filter(arr(im)@LW,.8);h=h-ndimage.gaussian_filter(h,14)
    nm=Image.open(loc[0]).convert('RGB').resize(im.size,Image.LANCZOS) if loc else nfromh(h,3.2)
    if loc:# fold map + the weave seen in the photo
        q=np.asarray(nm,np.float32)/127.5-1;q=q*np.array([1.45,1.45,1],np.float32);w=np.asarray(nfromh(h,1.6),np.float32)/127.5-1;q=np.dstack([q[...,0]+w[...,0],q[...,1]+w[...,1],q[...,2]]);nm=img(q/np.linalg.norm(q,axis=2,keepdims=True)*.5+.5)
    if bk is not None:
        ro=.9-np.clip(h,-.1,.1)*.8;nq=np.asarray(nm,np.float32)/127.5-1;kp=bk['part']==2;nq=nq*np.where(kp&(fab[1]=='photo'),.75,.35 if fab[0]!='knit' else .8)[...,None];
        if fm_ is not None:w_=prints.normal(fh,bk);nq=nq*(1-fm_[...,None])+w_*fm_[...,None];ro=ro*(1-fm_)+.88*fm_
        a,N_,ro=cloth.finish(a,nq,ro,bk,fab,1.)
        # the empty background between the pattern pieces takes the nearest cloth, so no black edge can show on simplified or distant meshes
        from PIL import ImageDraw as D2;m=Image.new('L',im.size,0);d_=D2.Draw(m);U=np.c_[t.uv[:,0]*S,(1-t.uv[:,1])*im.size[1]]
        for f in t.idx:d_.polygon([tuple(U[i]) for i in f],fill=255)
        k=ndimage.binary_erosion(np.asarray(m)>0,iterations=2);iy,ix=ndimage.distance_transform_edt(~k,return_distances=False,return_indices=True);a=a[iy,ix];N_=N_[iy,ix];ro=ro[iy,ix]
        return {'w':im.size[0],'h':im.size[1],'im':{'c':img(a),'n':img(N_*.5+.5),'r':img(np.repeat(ro[...,None],3,2))}}
    r=np.full(a.shape,.88 if I['kind']!='shoes' else .55,np.float32);r=r-np.clip(h,-.1,.1)[...,None]*.8
    return {'w':im.size[0],'h':im.size[1],'im':{'c':img(a),'n':nm,'r':img(r)}}
_mask={}
def skin_maps(sp):
    B=sp['body'];yr=25+(B['age']-.5)*130;bk='young' if yr<38 else 'middleage' if yr<60 else 'old';g='male' if B['gender']>.5 else 'female'
    a=np.zeros((2048,2048,3),np.float32);R=B.get('race',{'caucasian':1});s=sum(R.values())
    for r,w in R.items():a+=s2l(arr(tex(f'skin_{bk}_{r}_{g}.jpg').convert('RGB').resize((2048,2048))))*(w/s)
    m=lambda n:np.asarray(Image.open(A+'masks/'+n).convert('LA').getchannel(1 if Image.open(A+'masks/'+n).mode in('LA','RGBA') else 0).resize((2048,2048)),np.float32)[...,None]/255
    # skin tone: multiply towards the wanted mean of the face
    if sp.get('skin'):
        f=a[700:1250,1700:1900].reshape(-1,3).mean(0);k=hexl(sp['skin'])/f;a=a*(k*.92+.08*k.mean())
    a=np.clip(a,0,1);lum=a@LW
    rng=np.random.default_rng(sp.get('seed',1))
    s0_=l2s(a)@LW
    if sp.get('stubble'):
        nz=ndimage.gaussian_filter(rng.random((2048,2048)),.7);nz=(nz-nz.mean())/nz.std();k=m('mask_beard.png')[...,0]*sp['stubble']*np.clip(.72+.5*nz,0,1);a=a*(1-k[...,None])+hexl(sp['hairc'])*.9*k[...,None]
    if sp.get('lips'):k=m('mask_lips.png')*sp.get('lipk',.45);a=a*(1-k)+hexl(sp['lips'])*(lum[...,None]/np.median(lum[(m('mask_lips.png')[...,0]>.5)]))*k
    # scalp under the hair: darkened so no bald skin shows between the strands
    s8=l2s(a);h=ndimage.gaussian_filter(s0_,.9);h=h-ndimage.gaussian_filter(h,9);ro=.60-np.clip(h,-.08,.08)*1.6;ro=ro-m('mask_lips.png')[...,0]*.2
    pore=ndimage.gaussian_filter(rng.random((2048,2048)),1.1);pore=(pore-pore.mean())/pore.std()
    return {'w':2048,'h':2048,'im':{'c':img(s8),'n':nfromh(h*1.0+pore*.0035,4.2),'r':img(np.repeat(ro[...,None],3,2))}}
def eye(im,k):
    # the source irises are oversaturated (brown = red): natural iris colours, cleaner sclera
    a=arr(im);sat=(a.max(2)-a.min(2))/(a.max(2)+1e-3);y,x=np.mgrid[0:512,0:512];ir=np.zeros((512,512),np.float32)
    for cx,cy in((362,153),(152,362)):ir=np.maximum(ir,1-np.clip((np.hypot(x-cx,y-cy)-58)/5,0,1))
    C={'brown':'#5a3a22','brownlight':'#7d5630','hazel':'#75663a','green':'#6b7d55','blue':'#6f8ea6','grey':'#8a9399','dark':'#38241a'}[k];l=a@LW;m=np.median(l[(ir>.9)&(l>.05)]);c=l2s(np.clip(hexl(C)*(np.clip(l/m,0,2.4)**1.1)[...,None],0,1))
    s=l[...,None]*np.array([1,.975,.95])*.7+a*.3;return img((s*.7)*(1-ir[...,None])+c*ir[...,None])
def mixh(a,b,k):
    f=lambda h:[int(h[i:i+2],16) for i in(1,3,5)];return '#'+''.join('%02x'%round(x*(1-k)+y*k) for x,y in zip(f(a),f(b)))
def flat(im,ro):
    im=im.convert('RGB');return {'w':im.size[0],'h':im.size[1],'im':{'c':im,'n':Image.new('RGB',im.size,(128,128,255)),'r':Image.new('RGB',im.size,(int(ro*255),)*3)}}
def hair_maps(t,col,k=.95):
    im=tex(t.I['texture']).convert('RGBA');a=np.asarray(im,np.float32)/255;al=a[...,3];l=s2l(a[...,:3])@LW;m=(l*al).sum()/max(al.sum(),1);r=np.clip(l/max(m,1e-4),.16,2.6)**1.05
    c=l2s(np.clip(hexl(col)*r[...,None],0,1)) if col else a[...,:3];o=np.dstack([c,al]);
    # colour bled into the transparent pixels, so mip levels don't get dark/white fringes
    w=ndimage.gaussian_filter(al,6)[...,None];bl=np.dstack([ndimage.gaussian_filter(c[...,q]*al,6) for q in range(3)])/np.maximum(w,1e-3);o[...,:3]=np.where(al[...,None]>.35,c,np.where(w>1e-3,bl,c.mean((0,1))));al=np.clip(al*1.25,0,1);o[...,3]=al
    return {'w':im.size[0],'h':im.size[1],'im':{'c':Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8),'RGBA')}}
def parts_of(t,Q):
    """0 shoes, 1 top, 2 bottom: per connected shell of a garment"""
    k=t.I['kind'];n=len(t.r)
    if k=='shoes':return np.zeros(n,int)
    if k=='top':return np.ones(n,int)
    if k=='bottom':return np.full(n,2)
    L=comp_labels(t.idx_src,n);p=np.ones(n,int)
    for l in np.unique(L):
        q=Q[L==l];y0,y1=q[:,1].min(),q[:,1].max();p[L==l]=2 if y0<.62 and y1<1.16 or y1<1.0 else 1
    return p
LAYERED=('male_elegantsuit','male_worksuit','male_casualsuit05','male_casualsuit01')
def layered(n):return any(k in n and not n.startswith('fe') for k in LAYERED)
FABK=dict(solid='jersey',breton='jersey',tiedye='jersey',football='jersey',track='jersey',hoodie='knit',sweat='knit',zip='knit',linen='linen',shirt='woven',check='woven',dots='woven',floral='woven',denim='denim',chino='woven',cargo='woven',shorts='woven',camo='woven')
FABI=dict(jersey=1,knit=2,denim=3,woven=4,linen=5,pique=6)
def spec_of(wear,sp,sex,tuck):
    """how each garment is cut: ease = how much bigger than the body, fabrics (top, bottom) for hems and stitches"""
    n=' '.join(t.n for t in wear);f=['jersey','photo'];s=dict(ease=1.06,ease2=1.05,skirt=1.05,bend=.5,bend2=.35,tuck=tuck)
    if 'polo' in n:f[0]='pique';s['collar']=.07
    if 'sweater' in n:f[0]='knit';s.update(ease=1.06,bend=.4)
    if 'wool_pants' in n:f[1]='woven'
    if 'jeans' in n:f[1]='photo'
    if 'elegantsuit' in n or 'worksuit' in n:f=['photo','photo'];s.update(ease=1.025,bend=.5,bend2=.3)
    if 'dress' in n:f[0]='woven';s.update(ease=1.035,skirt=1.06,straps=1.36)
    if 'camisole' in n or 'tank' in n:s.update(ease=1.04,straps=1.36)
    if 'sportsuit' in n:s.update(ease=1.01,ease2=1.02)
    if 'casualsuit01' in n and sex=='m' or 'casualsuit02' in n or 'casualsuit03' in n or 'casualsuit05' in n:f[0]='photo'
    if any(layered(t.n) for t in wear):s['stiff']=s['tailored']=1   # several layers cut on each other: they keep their tailored shape, only hems, seams and movement are added
    s['fab']=f;s.update(sp.get('cut',{}));s.update(stiff=1) if os.environ.get('FAST') else 0;return s
def patch(t,n):
    """pin holes in the source mesh are closed"""
    F=t.src[t.idx];L=[l for l in cloth.loops(cloth.bedges(F),n) if len(l)<8]
    if not L:return t
    u={};[u.setdefault(int(t.src[i]),int(i)) for i in np.unique(t.idx)];be={(int(a),int(c)) for f in F for a,c in((f[0],f[1]),(f[1],f[2]),(f[2],f[0]))};T=[]
    for l in L:
        nx={c:a for a,c in be if (c,a) not in be and a in set(l.tolist())};o_=[int(l[0])]
        while nx.get(o_[-1],o_[0])!=o_[0] and len(o_)<9:o_.append(nx[o_[-1]])
        l=o_
        if len(l)<3:continue
        T+=[[u[l[0]],u[l[k]],u[l[k+1]]] for k in range(1,len(l)-1)]
    o=type('C',(),{})();o.__dict__.update(t.__dict__);o.idx=np.r_[t.idx,np.array(T)] if T else t.idx;return o
def clean(t,q,pq,Q,Nn,Fs):
    """the source garments carry folded-in linings and loose hem bands: only the outer cloth is simulated, the game's own hems replace them"""
    from scipy.spatial import cKDTree;F=t.src[t.idx];u=np.unique(Fs);c=q[F].mean(1);n=np.cross(q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    T=cKDTree(Q[u]);i=T.query(c,6)[1];bn=Nn[u][i].mean(1);dt=(n*bn).sum(1);suit=layered(t.n)
    V=len(q);be=np.unique(cloth.bedges(F));gd=cloth.geo(q,F,be)[0] if len(be) else np.full(V,9.);nearb=gd[F].min(1)<.09;inn=np.zeros(len(F),bool);LB=comp_labels(F,V)[F[:,0]];bu=bn/(np.linalg.norm(bn,axis=1,keepdims=True)+1e-9)
    for l in np.unique(LB):# hidden by another layer of the SAME piece (not trousers under a shirt)
        m=LB==l;inn[m]=covered(c[m],bu[m],q,F[m],-.0012,.03)
    # a lining is a band that starts at an open edge: peel whole rings of faces while most of the ring faces inwards, so the edge stays clean
    raw=(dt<.05)|inn;gone=np.zeros(len(F),bool);bad=np.zeros(len(F),bool)
    if not suit:
        for l in cloth.loops(cloth.bedges(F),V):
            if len(l)<9 or 'polo' in t.n and q[l][:,1].mean()>q[F][...,1].max()-.13:continue
            cur=np.zeros(V,bool);cur[l]=True
            for kk in range(9):
                ring=cur[F].any(1)&~gone
                if ring.sum()<8 or raw[ring].mean()<(.12 if kk==0 else .55):break
                gone|=ring;nv=np.unique(F[ring]);cur[:]=False;live=np.zeros(V,bool);live[np.unique(F[~gone])]=True;cur[nv[live[nv]]]=True
        bad=gone;print('  ',t.n,'lining',int(bad.sum()),'of',len(F))
    lab=comp_labels(F,V)[F[:,0]]
    if 'polo' in t.n:
        for l in np.unique(lab):
            m=lab==l
            if m.sum()<1500 and c[m][:,1].max()<.2:bad|=m
    o=type('C',(),{})();o.__dict__.update(t.__dict__);o.idx=t.idx[~bad]
    # drop crumbs left over
    F2=o.src[o.idx];lab=comp_labels(F2,V)[F2[:,0]];ct=np.bincount(lab);sm=(ct[lab]<60)&(np.bincount(comp_labels(F,V)[F[:,0]],minlength=V)[comp_labels(F,V)[F2[:,0]]]>=200);o.idx=o.idx[~sm];return o
def part_layers(t,q,Q,Nn,Fs):
    """tailored garments: the lining sits a few mm behind the outer cloth, so mesh reduction can never swap them"""
    from scipy.spatial import cKDTree;F=t.src[t.idx];u=np.unique(Fs);bn=Nn[u][cKDTree(Q[u]).query(q,6)[1]].mean(1);bn/=np.linalg.norm(bn,axis=1,keepdims=True)+1e-9
    n=normals(q,F);k=((n*bn).sum(1)<-.1)|covered(q,bn,q,F,.0004,.02);v=np.unique(F);k=k.astype(float);a=np.zeros(len(q));c=np.zeros(len(q));e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]
    np.add.at(a,e[:,0],k[e[:,1]]);np.add.at(c,e[:,0],1);k=np.where(k>0,.5+.5*a/np.maximum(c,1),0);return q-bn*(k*.0045)[:,None]
def hems_cut(g,idx,**k_):
    """hems only on the garment's own edges, not where hidden faces were cut away"""
    keep=set(map(tuple,cloth.bedges(g.src[g.idx]).tolist()));k=cloth.hems;b0=cloth.bedges
    cloth.bedges=lambda F:np.array([e for e in map(tuple,b0(F).tolist()) if e in keep]).reshape(-1,2)
    try:return k(g,idx,**k_)
    finally:cloth.bedges=b0
def scalp(sm,sp,Q,Fs,Nn,ed,eyeY):
    st=next((n for n in sp.get('hair',[]) if n in hair.STY),None);bz=not st and sp['sex']=='m'
    hd=hair.Head(Q,Fs,Nn,eyeY,ed[:,3]);a,h=hd.coords(Q);sb_=np.exp(-((a-78)/16)**2);f=smooth(h-hd.line(a),-.05,.045+.20*sb_)*(ed[:,3]>.5)*(1-hd.ear(Q));s_=hair.STY.get(st,{})
    if s_.get('bald'):f=f*(1-.93*smooth(h,.50,.72)*(1-smooth(a,140,165)))
    S=2048;out=np.zeros((S,S,1));cov=np.zeros((S,S),np.int8);m=ed[Fs][...,3].min(1)>.5;cloth.raster(np.c_[b.uv[:,0]*S,(1-b.uv[:,1])*S],b.idx[m].astype(np.int64),f[b.src][:,None],S,out,cov);k=out[...,0]*(.95 if st else .62)
    r=np.random.default_rng(3);nz_=ndimage.gaussian_filter(r.random((S,S)),.8);nz_=(nz_-nz_.mean())/nz_.std();k=np.clip(k*(1+.05*nz_*(1.6-k)),0,.95)[...,None]
    c=np.asarray(sm['im']['c'],np.float32)/255;sm['im']['c']=img(l2s(s2l(c)*(1-k)+hexl(sp['hairc'])*(.20+.36*float(smooth(np.array(hexl(sp['hairc'])@LW),.04,.28))+(0 if st and max(hair.STY[st]['len'])<.12 else .1))*k))
    if 'r' in sm['im']:q=np.asarray(sm['im']['r'].convert('L').resize((S,S)),np.float32);sm['im']['r']=Image.fromarray(np.clip(q*(1-k[...,0])+246*k[...,0],0,255).astype(np.uint8)).convert('RGB')
def hairmesh(hd,R,po,ed,st):
    y=R['P'][:,1];J=po.J;n=len(y);W=np.zeros((n,18));t=smooth(y,J['head'][1]-.13,J['head'][1]+.0);W[:,3]=t;W[:,2]=1-t;long=max(st['len'])>.12
    tip=1-R['U'][:,1];sw=smooth(tip,.15,1.)*((1-smooth(y,hd.eye-.16,hd.eye+.05))*.9 if long else .10);R['W']=W;R['L']=sw;return R
def face_hair(gr,hd,sp,bp,r,dn,Q,Fs,Nn,b):
    if bp is not None and 0:p=bp[r.permutation(len(bp))[:int((110 if dn>.5 else 40)*sp.get('browd',1.))]];g=face.brows(hd,p,sp,r);gr.append(g if dn>.5 else (g[0],g[1]*1.7)+g[2:])
    if 0:   # (3D beard hairs looked like beetles; the beard is painted hair by hair)
        m=np.asarray(Image.open(A+'masks/mask_beard.png').convert('LA').getchannel(1 if Image.open(A+'masks/mask_beard.png').mode in('LA','RGBA') else 0),np.float32)/255;h,w=m.shape;U=b.uv[b.idx];c=U.mean(1);v=m[np.clip(((1-c[:,1])*h).astype(int),0,h-1),np.clip((c[:,0]*w).astype(int),0,w-1)]
        q=Q[Fs];ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)*np.where(v>.25,v,0);n=int(1500*min(1,dn*1.2) if dn>.5 else 420);f=r.choice(len(Fs),n,p=ar/ar.sum());u=r.random((n,2));k=u.sum(1)>1;u[k]=1-u[k];B=np.c_[1-u.sum(1),u];g=face.beard(hd,((q[f]*B[...,None]).sum(1),face.nz((Nn[Fs[f]]*B[...,None]).sum(1)),v[f]),sp,r);gr.append(g if dn>.5 else (g[0],g[1]*1.9)+g[2:])
def compose(M,R):
    """body mesh + hair ribbons as the last group"""
    if R is None:return M
    n=len(M['P']);k=len(R['P']);Z=np.zeros((k,3));o=dict(M);o['P']=np.r_[M['P'],R['P']];o['N']=np.r_[M['N'],R['N']];o['U']=np.r_[M['U'],R['U']];o['W']=np.r_[M['W'],R['W']];o['B']=np.r_[M['B'],Z];o['F']=np.r_[M['F'],Z];o['L']=np.r_[M['L'],R['L']];o['T']=np.r_[np.zeros((n,3)),R['T']]
    o['G']=M['G']+[[len(M['I']),R['F'].size,len(M['mats'])]];o['mats']=M['mats']+['hair'];o['I']=np.r_[M['I'],R['F'].reshape(-1)+n];return o
def pick_item(n):
    n,_,k=n.partition('#');t=copy.copy(item(b,n));t.keep=int(k) if k else 0;return t
MOOD=dict(smile=(('mouthSmileLeft',.26),('mouthSmileRight',.30),('cheekSquintLeft',.22),('cheekSquintRight',.22),('eyeSquintLeft',.16),('eyeSquintRight',.16)),calm=(('mouthSmileLeft',.12),('mouthSmileRight',.09),('browInnerUp',.05)),warm=(('mouthSmileLeft',.19),('mouthSmileRight',.17),('browInnerUp',.10),('cheekSquintLeft',.12),('cheekSquintRight',.12)),cool=(('mouthSmileRight',.24),('mouthSmileLeft',.05),('eyeSquintLeft',.22),('eyeSquintRight',.22)))
def bleed(sm,uv,idx):
    """what no triangle uses takes the nearest painted skin: simplified triangles (phones, distance) reach a little over the border"""
    S=sm['im']['c'].size[0];_,k=face.raster(uv,idx,np.ones((len(uv),1)),S);k=ndimage.binary_erosion(k,iterations=1);iy,ix=ndimage.distance_transform_edt(~k,return_distances=False,return_indices=True)
    for q in sm['im']:sm['im'][q]=Image.fromarray(np.asarray(sm['im'][q].resize((S,S)) if sm['im'][q].size[0]!=S else sm['im'][q])[iy,ix])
def even_edge(T,fm,it=6):
    """no single triangles sticking in or out along the border of the face window (they showed as dark dashes on the jaw)"""
    e=np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1);t=np.tile(np.arange(len(T)),3);o=np.lexsort((e[:,1],e[:,0]));e,t=e[o],t[o];q=np.where((e[1:]==e[:-1]).all(1))[0];a=np.r_[t[q],t[q+1]];c=np.r_[t[q+1],t[q]];n=np.maximum(np.bincount(a,minlength=len(T)),1)
    for _ in range(it):r=np.bincount(a,fm[c].astype(float),minlength=len(T))/n;fm=np.where(r>.6,True,np.where(r<.4,False,fm))
    return fm
def tailor(t,A3,q,w,pq,cut):
    """scissors: 'leg' / 'sleeve' / 'hem' = height (m, in the game's rest pose) where that part of the garment ends. A true cut: triangles that cross the line are divided along it"""
    A3,q=A3.copy(),q.copy();t.src=np.asarray(t.src).copy();t.uv=np.asarray(t.uv).copy();t.idx=t.idx.copy()
    for k,y in cut.items():
        if k not in('leg','sleeve','hem'):continue
        arm=w[:,4:10].sum(1)>.5;F=t.src[t.idx];fa=arm[F].mean(1)>.5;fp=pq[F[:,0]];m=(fp==2) if k=='leg' else (fp==1)&(fa if k=='sleeve' else ~fa)
        if k=='hem':# the hem hangs beside the hand and may carry its weight: whatever is joined to the middle below the line is shirt, not sleeve
            lo=(fp==1)&(q[F].min(1)[:,1]<y+.03);l=cloth.comp_labels(F[lo],len(q))[F[lo][:,0]];c=q[F[lo]].mean(1)[:,0];ok=[u for u in np.unique(l) if abs(c[l==u].mean())<.10];lo[np.where(lo)[0]]=np.isin(l,ok);m=m|lo
        # points almost on the line slide onto it along their own edge (no slivers)
        e=np.unique(np.sort(np.r_[F[m][:,[0,1]],F[m][:,[1,2]],F[m][:,[2,0]]],1),axis=0);done=set()
        for a,b_ in e:
            sa,sb=q[a,1]-y,q[b_,1]-y
            if sa*sb>=0:continue
            u=sa/(sa-sb)
            for v,o,z in((a,b_,u),(b_,a,1-u)):
                if z<.2 and v not in done:done.add(v);q[v]=q[v]+(q[o]-q[v])*z;A3[v]=A3[v]+(A3[o]-A3[v])*z;q[v,1]=y
        s=q[:,1]-y;s[np.abs(s)<1e-6]=0;T=[t.idx[~m]];pm={};um={};nq=[];nA=[];nw=[];np_=[];ns=[];nu=[];n0=len(q);u0=len(t.src)
        def mid(a,b_):
            if (a,b_) in um:return um[(a,b_)]
            if (b_,a) in um:return um[(b_,a)]
            pa,pb=int(t.src[a]),int(t.src[b_]);key=(min(pa,pb),max(pa,pb));z=s[key[0]]/(s[key[0]]-s[key[1]])
            if key not in pm:pm[key]=n0+len(nq);g=lambda A:A[key[0]]*(1-z)+A[key[1]]*z;nq.append(g(q));nA.append(g(A3));nw.append(g(w));np_.append(pq[key[0]])
            za=z if pa==key[0] else 1-z;um[(a,b_)]=u0+len(ns);ns.append(pm[key]);nu.append(t.uv[a]*(1-za)+t.uv[b_]*za);return um[(a,b_)]
        out=[]
        for f in t.idx[m]:
            z=s[t.src[f]]
            if z.min()>=0:out.append(f);continue
            if z.max()<=0:continue
            P=[]
            for i in range(3):
                a,b_=int(f[i]),int(f[(i+1)%3]);za,zb=z[i],z[(i+1)%3]
                if za>=0:P.append(a)
                if za*zb<0:P.append(mid(a,b_))
            for i in range(1,len(P)-1):out.append([P[0],P[i],P[i+1]])
        if out:T.append(np.array(out,int))
        t.idx=np.concatenate(T)
        if nq:q=np.r_[q,nq];A3=np.r_[A3,nA];w=np.r_[w,nw];pq=np.r_[pq,np_];t.src=np.r_[t.src,ns].astype(int);t.uv=np.r_[t.uv,nu]
    t.idx_src=t.src[t.idx];return A3,q,w,pq
def slope(Q,sex):
    """arms hanging: the shoulder line falls from the neck to the arm and the deltoid lies closer to the body (the A-pose mesh stays square)"""
    x=np.abs(Q[:,0]);k=smooth(x,.085,.215)*smooth(Q[:,1],1.20,1.41);kk=1. if sex=='m' else .8;Q=Q.copy();Q[:,1]-=.030*kk*k;Q[:,0]-=np.sign(Q[:,0])*.013*kk*smooth(x,.17,.25)*smooth(Q[:,1],1.10,1.30);return Q
def build(name,sp):
    if os.environ.get('QUICK'):sp={**sp,'hair':['crop' if n in hair.STY else n for n in sp.get('hair',[])]};face.paint=lambda *a,**k:None   # clothes only: no painted skin, short hair
    if os.environ.get('HEADONLY'):sp={k:v for k,v in sp.items() if k not in('feet','tailor','fx')};sp.update(wear=[],acc=[])   # quick look at a face
    hair.EARS=scan.EAR if sp.get('scan') else None
    sex=sp['sex'];B=sp['body'];P=morph(b,B,sp.get('face',{}));P=scan.apply(b,P,sp) if sp.get('scan') else P;P=P+sum(b.face[k]*v for k,v in MOOD[sp.get('mood','calm')])+(b.face['eyeBlinkLeft']+b.face['eyeBlinkRight'])*sp.get('lid',0)+(b.face['eyeSquintLeft']+b.face['eyeSquintRight'])*sp.get('squint',0)-b.face['jawOpen']*sp.get('shut',.05 if sp.get('scan') else 0);wear=[pick_item(n) for n in sp['wear']];hide=np.zeros(b.N,bool)
    for t in wear:hide[t.hide]=True
    ft_=sp.get('feet');sole=min([fit(t,P)[:,1].min() for t in wear if t.I['kind']=='shoes'] or [P[b.src][:,1].min()-(dict(court=.112,runner=.135,high=.108,sandals=.184,slide=.184)[ft_[0]] if ft_ else 0)]);po=Pose(b,P,sex,sole)
    relax=po.fingers((14,18,12),(4,6,8));fist=po.fingers((72,92,58),(26,30,42))
    ms=[];bl={k:(b.face['eyeBlinkLeft']+b.face['eyeBlinkRight'])*.1*po.u*(1-sp.get('lid',0)) for k in[0]}[0]
    def add(src,uv,F,Q3,W,mat,maps,scale,part=None,blink=None,flip=False,fistd=None,nrm=None,loose=None):ms.append(dict(L=loose,src=src,uv=uv,F=F,P=Q3,W=W,mat=mat,maps=maps,scale=scale,part=part,blink=blink,fist=fistd,N=nrm))
    # skin
    Q=slope(po.apply(P,D,relax),sex);Qf=slope(po.apply(P,D,fist),sex);Fs=b.src[b.idx];Nn=normals(Q,Fs)
    G=[];ed0=po.weights(D,Q);col=cloth.Collider();uF=np.unique(Fs);col.add(Q,Nn,Fs,ed0);tuck=any('tucked' in t.n for t in wear) or sp.get('tuck');SP=spec_of(wear,sp,sex,tuck);SP['J']=po.J;SP['seed']=sp.get('seed',1);SP['cloth']={k_:FABK.get(v_['kind'],'jersey') for k_,v_ in (sp.get('fx') or {}).items()};SP['cloth'].setdefault(2,'denim' if SP['fab'][1]=='photo' and not SP.get('stiff') else 'woven');SP['cloth'].setdefault(1,SP['fab'][0] if SP['fab'][0]!='photo' else 'woven');ord_={'shoes':0,'bottom':3 if tuck else 1,'outfit':2,'top':2}
    if ft_ and ft_[0] in gear.SHOE:   # v152: trousers fall on the modelled shoes, not through them
        XS_=gear.sneakers({k:Q[uF][ed0[uF][:,i_]>.5] for k,i_ in(('L',12),('R',15))},ft_[0],*ft_[1:]);SP['shoe']=[np.concatenate([x_['P'][x_['P'][:,0]*sd_>0] for x_ in XS_]) for sd_ in(1,-1)]
        for x_ in XS_:f_=x_['F'].reshape(-1,3);col.add(x_['P'],normals(x_['P'],f_),f_,x_['W'])
    for t in sorted(wear,key=lambda t:ord_[t.I['kind'] if not t.keep else ('','top','bottom')[t.keep]]):
        W=itemw(D,t);A3=fit(t,P);q=slope(po.apply(A3,W,relax),sex);t.idx_src=t.src[t.idx];w=po.weights(W,q);Nq=normals(q,t.idx_src)
        if t.I['kind']=='shoes':col.add(q,Nq,t.idx_src,w);G.append((t,w,q,Nq,None));continue
        q=part_layers(t,q,P/10,normals(P,Fs),Fs) if layered(t.n) else q;pq=parts_of(t,q)
        if t.keep:m_=pq[t.idx_src[:,0]]==t.keep;t.idx,t.idx_src=t.idx[m_],t.idx_src[m_]
        if sp.get('tailor'):A3,q,w,pq=tailor(t,A3,q,w,pq,sp['tailor'])
        t_=clean(t if layered(t.n) else patch(t,len(q)),A3/10,pq,P/10,normals(P,Fs),Fs);g=cloth.garment(t_,A3/10*po.u,q,w,pq,col,SP);g.idx_src=g.src[g.idx];g.t=t;g.I=t.I;g.n=t.n;t.part=pq[t.src];G.append((g,g.W,g.q,g.N,g))
    # skin is removed only where cloth really covers it (the garments' own lists leave holes at necklines); the rest is pulled 4 mm under the hem
    h=np.where(hide)[0];cv=np.zeros(len(h),bool)
    edge=np.concatenate([[[0,9,0]]]+[q[np.unique(cloth.bedges(t.idx_src))] for t,W,q,_,g in G if g is not None]);from scipy.spatial import cKDTree;near=cKDTree(edge).query(Q[h])[0]<.055
    # an arm is covered by a sleeve only, never by the shirt body it hangs beside
    ah=ed0[h][:,4:10].sum(1)>.5
    for t,W,q,_,g in G:
        fa_=W[t.idx_src][:,:,4:10].sum(2).mean(1)
        for hm,fm_ in((~ah,fa_<.8),(ah,fa_>.2)):
            if hm.any() and fm_.sum()>9:cv[hm]|=covered(Q[h][hm],Nn[h][hm],q,t.idx_src[fm_],.02,.13)
    if any(layered(t.n) for t in wear):# a suit has inner edges (collar tips, lapels) right over covered skin: only the neck opening and the cuffs keep skin
        tp=max(q[np.unique(t.idx_src)][:,1].max() for t,W,q,_,g in G if layered(t.n));near&=ah|(Q[h][:,1]>tp-np.where(Q[h][:,2]<Q[h][:,2].mean(),.03,.075))
    cv&=~near;un0=near
    for t,W,q,_,g in G:
        if g is None:cv|=covered(Q[h],Nn[h],q,t.idx_src,.02,.05)|(t.n.startswith('shoes')&(Q[h,1]<.08))   # a foot never shows through its shoe
    Qft=Q.copy();hc=np.zeros(b.N,bool);hc[h[cv]]=True
    if ft_ and ft_[0] in gear.SHOE:
        top_=.135 if ft_[0]=='high' else .105
        for kk in(12,15):
            m_=ed0[:,[kk-1,kk]].sum(1)>.5;a_=Q[m_&(np.abs(Q[:,1]-top_-.02)<.02)][:,[0,2]].mean(0);f_=(.80+.20*smooth(Q[:,1],top_-.045,top_+.03))[:,None];Q[:,[0,2]]=np.where(m_[:,None],a_+(Q[:,[0,2]]-a_)*f_,Q[:,[0,2]])
    if ft_ and ft_[0] in gear.SHOE:hc|=(ed0[:,[12,15]].sum(1)>.5)&(Q[:,1]<(.095 if ft_[0]=='high' else .072))
    Q0=Q;Q=Q.copy();un=h[~cv];Q[un]-=Nn[un]*.003;Qf=Qf-(Q0-Q)
    for _ in range(1):hc[Fs[hc[Fs].all(1)]]=True
    F=b.idx[~hc[Fs].all(1)]
    c=Q[b.src[F]].mean(1);ed=po.weights(D,Q);sm=skin_maps(sp);scalp(sm,sp,Q0,Fs,Nn,ed,(po.J['eL'][1]+po.J['eR'][1])/2);HI=ed[:,3]
    # the mouth cavity etc stay; clothes that leave gaps keep the skin
    sc=lambda v:1.0 if HI[b.src[v]].mean()>.5 else .62
    add(b.src,b.uv,F,Q,ed,'head',sm,sc,blink=bl,fistd=Qf-Q,nrm=Nn)
    for n,ro in(('low-poly',.12),('teeth_front',.35),('tongue01',.5)):
        t=item(b,n);W=itemw(D,t);q=po.apply(fit(t,P),W,relax);im=tex('eye_brown.jpg' if n=='low-poly' else t.I['texture'])
        im=im.convert('RGB').resize((512,512))
        if n=='low-poly':
            for k,s_ in(('eL',q[:,0]>0),('eR',q[:,0]<0)):# the eyeball turns round its own centre (sphere fit), not the rig's joint
                X=q[s_];c=np.linalg.lstsq(np.c_[2*X,np.ones(len(X))],(X**2).sum(1),rcond=None)[0][:3];print('eye',k,np.round((c-po.J[k])*1000,1),'mm');po.J[k]=c
            im=face.iris(sp['eyes'],t.uv,t.idx,q[t.src],np.where(q[t.src][:,:1]>0,po.J['eL'],po.J['eR']),sp.get('seed',1))
        add(t.src,t.uv,t.idx,q,po.weights(W,q,n=='low-poly'),'head',flat(im,ro),.17 if n=='low-poly' else .16)
    col_=sp.get('col',{})
    kd=lambda k:next((x for x in G if x[0].I['kind']==k),None);long=min([q[:,1].min() for t,_,q,_,_ in G if t.I['kind'] in('bottom','outfit')] or [1])<.2
    tops=[(g.q,g.idx_src[g.part[g.idx[:,0]]==1]) for *_,g in G if g is not None and (g.part==1).any()];bots=[(g.q,g.idx_src[g.part[g.idx[:,0]]==2]) for *_,g in G if g is not None and (g.part==2).any()]
    for t,W,q,Nq,g in G:
        idx=t.idx
        if g is None:
            y=q[t.idx_src][:,:,1].min(1);idx=idx[y<(.115 if long else .15)];t.part=np.zeros(len(t.src),int)
            add(t.src,t.uv,idx,q,W,'body',cloth_maps(t,{0:col_.get('shoes')},(),q,Nq),.8,part=t.part);continue
        # one layer where a shirt and trousers overlap
        for pt,ot in((1,bots),(2,tops)):
            if (pt==1)!=bool(tuck) or not ot:continue
            m=g.part[idx[:,0]]==pt;oq,of=ot[0]
            if not m.any() or not len(of):continue
            c=covered(q,Nq,oq,of,.03,.07);oy=oq[np.unique(of)][:,1];c&=(q[:,1]>oy.min()+.09) if pt==2 else (q[:,1]<oy.max()-.03);idx=idx[~(c[t.src[idx]].all(1)&m)]
        hk=dict(deep=.001,th=.0006) if 'suit05' in t.n else dict(deep=.004) if layered(t.n) else {}
        g.J=po.J;bk=cloth.bake(g,tex(t.I['texture']).size[0]);uv,src,ix,Q3,W3,L3,N3,dup=cloth.hems(g,idx,**hk) if idx is t.idx else hems_cut(g,idx,**hk)
        add(src,uv,ix,Q3,W3,'body',cloth_maps(g.t,{1:col_.get('top'),2:col_.get('bottom')},sp.get('text',()),g.fine['x'],g.fine['N'],bk,SP['fab'],sp.get('fx'),sp.get('seed',1)),1.15,part=g.part[dup],nrm=N3,loose=L3)
    # v149: modelled shoes and accessories
    X=[];oL_,oR_=[np.unique(Fs[(c3_<0) if k else (c3_>0)]) for k in(0,1)] if 0 else (None,None);sv=np.unique(Fs);fv={'L':Qft[sv][ed0[sv][:,12]>.5],'R':Qft[sv][ed0[sv][:,15]>.5]};HD=hair.Head(Q0,Fs,Nn,(po.J['eL'][1]+po.J['eR'][1])/2,ed0[:,3]);LM=face.Land(Q0,Fs,ed0,po.J);under=None
    if ft_:X+=gear.sandals(fv,*ft_[1:]) if ft_[0]=='sandals' else gear.sandals(fv,*ft_[1:],slide=True) if ft_[0]=='slide' else gear.sneakers(fv,ft_[0],*ft_[1:])
    gt=[(g if g is not None else t,W,q,Nq) for t,W,q,Nq,g in G if t.I['kind']!='shoes'];cp=[(q[np.unique(t.idx_src)],Nq[np.unique(t.idx_src)],W[np.unique(t.idx_src)]) for t,W,q,Nq in gt];arm_=ed0[sv][:,4:10].sum(1);bs=sv[(arm_<.35)&(ed0[sv][:,3]<.6)];TP=np.concatenate([Q0[bs]]+[c[0][c[2][:,4:10].sum(1)<.35] for c in cp]);TW=np.concatenate([ed0[bs]]+[c[2][c[2][:,4:10].sum(1)<.35] for c in cp]);SP_=np.concatenate([Q0[sv]]+[c[0] for c in cp]);SN_=np.concatenate([Nn[sv]]+[c[1] for c in cp]);SW_=np.concatenate([ed0[sv]]+[c[2] for c in cp]);KT=cKDTree(TP);KS=cKDTree(SP_)
    for k,*ar in sp.get('acc',[]):
        kw=ar[0] if ar else {}
        if k=='cap':r_,under=gear.cap(HD,None,**kw);X+=r_
        elif k=='shades':X+=gear.shades(po.J,HD,LM,**kw)
        elif k=='watch':X+=gear.watch(Q0,ed0,po.J,**kw)
        elif k=='chain':X+=gear.chain((SP_,SN_),po.J,SW_,KS,**kw)
        elif k=='bag':X+=gear.crossbody(TP,KT,TW,**kw)
        elif k=='pack':X+=gear.backpack(TP,KT,TW,**kw)
        elif k=='tote':X+=gear.tote(po.J,ed0,**kw)
        elif k=='hood':
            nk=np.concatenate([q[v_][(W[v_][:,4:10].sum(1)<.3)&(q[v_][:,1]>po.J['head'][1]-.16)&(np.hypot(q[v_][:,0],q[v_][:,2])<.15)] for t,W,q,_ in gt for v_ in [np.unique(t.idx_src)]]);X+=gear.hood((SP_,SN_),po.J,SW_,KS,neck=nk,**kw)
    for x in X:add(np.arange(len(x['P'])),x['U'],x['F'],x['P'],x['W'],'body',x['maps'],x['scale'],part=np.full(len(x['P']),x['part']));ms[-1]['gear']=1
    for n in sp.get('hair',[]):
        if n in hair.STY or n.startswith('eyebrow'):continue
        t=item(b,n);W=itemw(D,t);q=po.apply(fit(t,P),W,relax);k=t.I['kind'];bd=(bl[t.r]*t.w[...,None]).sum(1) if k in('eyelashes','eyebrows') else None
        if k=='glasses':add(t.src,t.uv,t.idx,q,po.weights(W,q),'glasses',None,1);continue
        idx=t.idx
        if k=='eyelashes':# only the upper lashes: the lower cards turn into dots a few metres away
            c=q[t.idx_src if hasattr(t,'idx_src') else t.src[t.idx]].mean(1);L_=c[:,0]>0;up=np.zeros(len(c),bool)
            for s_ in(L_,~L_):my=(c[s_][:,1].max()+c[s_][:,1].min())/2;up[s_]=c[s_][:,1]>my
            idx=idx[up]
        add(t.src,t.uv,idx,q,po.weights(W,q),'opacity',hair_maps(t,'#0c0908' if k=='eyelashes' else sp['hairc'] if k!='eyebrows' else sp.get('browc') or mixh(sp['hairc'],sp['skin'],.22)),1.3 if k in('eyebrows','eyelashes') else 1,blink=bd)
    HR=None;st=next((n for n in sp.get('hair',[]) if n in hair.STY),None);rr=np.random.default_rng(sp.get('seed',1)+77)
    # v149: living skin (ambient occlusion by the body itself and the clothes, blood, moles, pores) and hair-by-hair brows
    lm=face.Land(Q0,Fs,ed,po.J);bn_=next((n for n in sp.get('hair',[]) if n.startswith('eyebrow')),None);bp=None
    if bn_:t=item(b,bn_);bp=face.cards(t,po.apply(fit(t,P),itemw(D,t),relax),tex(t.I['texture']),2600,rr)
    oP,oF=[Q],[Fs[~hc[Fs].all(1)]];k_=len(Q)
    for t,W,q,Nq,g in G:oP.append(q);oF.append(t.idx_src+k_);k_+=len(q)
    oP,oF=np.concatenate(oP),np.concatenate(oF);vis=np.unique(Fs);ao=np.ones(b.N);ao[vis]=face.occlusion(Q[vis],Nn[vis],oP,oF,bias=.007);hv=vis[ed[vis,3]>.5];ao[hv]=face.occlusion(Q[hv],Nn[hv],oP,oF,bias=.0022);ao=face.spread(ao,Fs,b.N,1)
    hd0=hair.Head(Q0,Fs,Nn,(po.J['eL'][1]+po.J['eR'][1])/2,ed[:,3]);c3=Q0[b.src[F]].mean(1);an,hh=hd0.coords(c3);lb=comp_labels(b.idx,len(b.uv))[F[:,0]];we=ed[b.src[F]].mean(1)
    fm=(we[:,3]>.55)&(an<84)&(hh<.66)&(c3[:,1]>lm.chin[1]-(.024 if sp.get('scan') else .018));fm&=lb==np.bincount(lb[fm]).argmax();fm=even_edge(b.src[F],fm);fsm,fuv=face.window(sm,b.uv,F[fm])
    L_=face.paint(sm,sp,b.uv,F[~fm],b.src,Q0,Nn,ed,po.J,ao,lm,None,sp.get('seed',1));face.paint(fsm,sp,fuv,F[fm],b.src,Q0,Nn,ed,po.J,ao,lm,bp,sp.get('seed',1),lum=L_,close=True);bleed(sm,b.uv,F[~fm]);bleed(fsm,fuv,F[fm])
    if st and st not in('buzz','crop','side','quiff','thin','back'):# longer hair stands off the head: the scalp under it rises a little, so no daylight shows between the locks
        a_,h_=hd0.coords(Q0);sc=(.0075*smooth(h_,.74,.92)*(ed[:,3]>.9))[:,None];Q=Q+Nn*sc
    if os.environ.get('DBG'):print('SK top',Q0[np.unique(Fs)][:,1].max(),'F',Q0[b.src[F]][:,:,1].max(),'fm',Q0[b.src[F[fm]]][:,:,1].max(),'rest',[Q0[b.src[F[(we[:,3]>.6)&~fm]]][:,:,1].max()],len(F),fm.sum())
    # the skin atlas: a big face, then what shows of neck, hands, arms and legs, each cropped to what is left of it
    base=ms.pop(0);grp=np.where(we[:,3]>.6,0,np.where(we[:,4:10].sum(1)>.5,np.where(c3[:,0]>0,1,2),np.where(we[:,10:16].sum(1)>.5,np.where(c3[:,0]>0,3,4),5)));add(b.src,fuv,F[fm],Q,ed,'head',fsm,.62,blink=bl,fistd=Qf-Q,nrm=Nn)
    for k,sc_ in enumerate((.42,.62,.62,.5,.5,.6)):
        q=(grp==k)&~fm
        if q.any():add(b.src,b.uv,F[q],Q,ed,'head',sm,sc_,blink=bl,fistd=Qf-Q,nrm=Nn)
    if st:
        eyeY=(po.J['eL'][1]+po.J['eR'][1])/2;hd=hair.Head(Q0,Fs,Nn,eyeY,ed[:,3]);st_={**hair.STY[st],**sp.get('hst',{})};HR=[]
        for *_,g in G:# the hair lies on the clothes too
            if g is not None and (g.part==1).any():
                v=np.unique(g.idx_src[g.part[g.idx[:,0]]==1]);v=v[g.q[v,1]>eyeY-.6];hd.T=cKDTree(np.r_[hd.T.data,g.q[v]]);hd.TN=np.r_[hd.TN,g.N[v]]
        for dn,seg,wm in((1.2 if sp.get('hd') else .72,5 if st=='fade' else None,1.),(.42 if st!='fade' else .32,5,1.75 if st!='fade' else 1.95)):gr,_=hair.grow(hd,st_,sp.get('seed',1),dn);nh=len(gr);face_hair(gr,hd,sp,bp,rr,dn,Q0,Fs,Nn,b);gr=[(under(g_[0]),)+tuple(g_[1:]) for g_ in gr] if under else gr;R_=hairmesh(hd,hair.ribbons(hd,gr,seg,seed=sp.get('seed',1),wmul=wm),po,ed,st_);nf_=sum(a*k*2 for a,k in R_['runs'][nh:]);R_['L'][len(R_['L'])-nf_:]=0;HR.append(R_)
    # ---- atlases
    TX={}
    for mat,N,bg in(('head',2048,(200,150,125)),('body',2048,(90,90,90)),('opacity',1024,None)):
        L=[m for m in ms if m['mat']==mat]
        if not L:continue
        at=Atlas(N,bg);os_=[at.add(m['uv'],m['F'],m['maps'],m['scale']) for m in L];im=at.pack();TX[mat]=im
        for m,o in zip(L,os_):m['uv2']=o.uv+(np.c_[m['part'],np.zeros(len(o.uv))] if m['part'] is not None else 0)
    # mean linear luminance of the shirt / trousers / hair, so the game can re-colour them per person and keep the folds
    lum=[]
    for mat,pt in(('body',1),('body',2),('opacity',None)):
        q=[]
        for m in ms:
            if m['mat']!=mat or m['maps'] is None:continue
            v=np.unique(m['F']);v=v if pt is None else v[m['part'][v]==pt]
            if len(v):a=np.asarray(TX[mat]['c'],np.float32)/255;u=m['uv2'][v]%1;px=a[np.clip(((1-u[:,1])*len(a)).astype(int),0,len(a)-1),np.clip((u[:,0]*len(a)).astype(int),0,len(a)-1)];q.append(s2l(px[px[:,3]>.5][:,:3] if px.shape[1]==4 else px)@LW)
        lum.append(round(float(hexl(sp['hairc'])@LW),4) if mat=='opacity' else round(float(np.median(np.concatenate(q))),4) if q else .1)
    mats=[m for m in('body','head','opacity','glasses') if any(x['mat']==m for x in ms)]
    V=[];G=[];I=[];of=0
    for mi,mat in enumerate(mats):
        s0=sum(len(i) for i in I);gs=None
        for m in sorted(ms,key=lambda m:m.get('gear',0)):
            if m['mat']!=mat:continue
            if m.get('gear') and gs is None:gs=sum(len(i) for i in I)
            u=np.unique(m['F']);rm=np.zeros(m['F'].max()+1,int);rm[u]=np.arange(len(u))+of;src=m['src'][u];N=m['N'] if m['N'] is not None else normals(m['P'],m['src'][m['F']])
            Z=np.zeros((len(u),3));V.append((m['P'][src],N[src],m['uv2'][u] if 'uv2' in m else m['uv'][u]*0,m['W'][src],m['blink'][src] if m['blink'] is not None else Z,m['fist'][src] if m['fist'] is not None else Z,m['L'][src] if m['L'] is not None else np.zeros(len(u))));I.append(rm[m['F']].reshape(-1));of+=len(u)
        e_=sum(len(i) for i in I);G+=[[s0,e_-s0,mi]] if gs is None else [[s0,gs-s0,mi],[gs,e_-gs,100+mi]]
    P_,N_,U_,W_,BL,FI,LO=[np.concatenate([v[k] for v in V]) for k in range(7)];I=np.concatenate(I)
    if os.environ.get('DBG'):print('SOLE',ft_,P_[:,1].min())
    dy=max(0,P_[:,1].min());P_[:,1]-=dy
    for R_ in HR or []:R_['P'][:,1]-=dy
    return dict(fab=FABI.get(SP['cloth'].get(1),0)|FABI.get(SP['cloth'].get(2),0)<<3,HR=HR,hc=[round(float(x),4) for x in hexl(sp['hairc'])] if HR else None,T=np.zeros((len(P_),3)),lum=lum,P=P_,N=N_,U=U_,W=W_,B=BL,F=FI,L=LO,I=I,G=G,mats=mats,J={k:[round(float(x),4) for x in v] for k,v in po.J.items()},tex=TX)
def pack4(W):
    k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w=w/w.sum(1,keepdims=True);q=np.floor(w*255).astype(int);q[:,0]+=255-q.sum(1);return k.astype(np.uint8),q.astype(np.uint8)
def encode(M):
    P,N,U,I=M['P'],M['N'],M['U'],M['I'];V=len(P);pm,pM=P.min(0),P.max(0);um,uM=U.min(0),U.max(0);s,w=pack4(M['W']);ms=max(np.abs(M['B']).max(),np.abs(M['F']).max(),1e-6)/32767
    i32=V>65535;ch=[np.round((P-pm)/(pM-pm)*65535).astype('<u2').tobytes(),np.c_[np.round(N*127),np.zeros(V)].astype(np.int8).tobytes(),np.round((U-um)/(uM-um)*65535).astype('<u2').tobytes(),s.tobytes(),w.tobytes()]
    n={}
    for k,q in(('f',M['F']),('b',M['B'])):
        ix=np.where(np.abs(q).max(1)>2e-5)[0];n[k]=len(ix);ch+=[ix.astype('<u4' if i32 else '<u2').tobytes(),np.round(q[ix]/ms).astype('<i2').tobytes()]
    ch.append(I.astype('<u4' if i32 else '<u2').tobytes());ch.append(np.c_[np.round(M['T']*127),np.round(np.clip(M['L'],0,1)*127)].astype(np.int8).tobytes());o=[];B=b''
    for c in ch:B+=b'\0'*(-len(B)%4);o.append(len(B));B+=c
    return dict(V=V,I=len(I),i32=i32,pmin=pm.tolist(),pmax=pM.tolist(),umin=um.tolist(),umax=uM.tolist(),groups=join(M['G']),mats=M['mats'],J=M['J'],nf=n['f'],nb=n['b'],ms=ms,offs=o,mh=2,hc=M.get('hc'),lum=[max(x,.004) for x in M['lum']]),B
def lod(M,ratio,err=.03,gear=(1.,.0012)):
    """fewer triangles: meshoptimizer keeps silhouette, uv and weights; per material. Shoes and accessories (group 100+) have their own ratio and error"""
    import tempfile
    def run(G,ratio,err):
        d=tempfile.mkdtemp();json.dump(dict(V=len(M['P']),G=G,mats=M['mats'],ratio=ratio,err=err),open(d+'/m.json','w'));M['P'].astype('<f4').tofile(d+'/p');np.c_[M['N'],M['U']].astype('<f4').tofile(d+'/a');M['I'].astype('<u4').tofile(d+'/i')
        subprocess.run(['node',os.path.dirname(os.path.abspath(__file__))+'/lod.mjs',d],check=True);return np.fromfile(d+'/o','<u4').astype(int),json.load(open(d+'/g.json'))
    A=[g for g in M['G'] if g[2]<100];B=[g for g in M['G'] if g[2]>=100];Ia,Ga=run(A,ratio,err)
    if not B:return Ia,Ga
    Ib,Gb=(np.concatenate([M['I'][g[0]:g[0]+g[1]] for g in B]),None) if gear[0]>=1 else run([[g[0],g[1],g[2]-100] for g in B],[gear[0]]*len(M['mats']),gear[1]);of=0;I=[];G=[]
    for g in Ga:
        I.append(Ia[g[0]:g[0]+g[1]]);G.append([of,g[1],g[2]]);of+=g[1]
        if g[2]==B[0][2]-100:I.append(Ib);G.append([of,len(Ib),100+g[2]]);of+=len(Ib)
    return np.concatenate(I),G
def join(G):
    """groups of the same material become one draw call"""
    o=[]
    for s,c,m in G:
        m%=100
        if o and o[-1][2]==m:o[-1][1]+=c
        else:o.append([s,c,m])
    return o
def pick(M,I,G):
    u=np.unique(I);r=np.zeros(len(M['P']),int);r[u]=np.arange(len(u));return {**M,**{k:M[k][u] for k in 'PNUWBFLT'},'I':r[I],'G':G}
def ratios(M,skin,cloth_):
    c={M['mats'][g[2]]:g[1]//3 for g in M['G'] if g[2]<100};return [min(1,skin/max(c.get('head',1),1)),min(1,cloth_/max(c.get('body',1),1)),.6]
def farhair(R,n0,mat,If,Gf,rows_):
    """distant hair: half of the locks, fewer rows; appended to a far index"""
    of=0;fx=[]
    for n_,K in R['runs']:
        s_=np.arange(0,n_,2);rows=np.unique(np.linspace(0,K-1,max(rows_,(K+1)//2)).round().astype(int))
        for p_,q_ in zip(rows[:-1],rows[1:]):a_=of+s_*K*2+p_*2;c_=of+s_*K*2+q_*2;fx+=[np.c_[a_,a_+1,c_+1],np.c_[a_,c_+1,c_]]
        of+=n_*K*2
    fx=np.concatenate(fx).reshape(-1)+n0;return np.r_[If,fx],Gf+[[len(If),len(fx),mat]]
def save(name,M,big):
    js_={'tex':{}}
    # near mesh (the player keeps every fold), phone mesh, and an index of the near mesh for people further than 14 m
    I0,G0=lod(M,ratios(M,12000,30000 if big else 15000),.006,(1.,0) if big else (.62,.004));A0=pick(M,I0,G0);If,Gf=lod(A0,ratios(A0,3000,5500),.03,(.16,.012));Il,Gl=lod(M,ratios(M,4600,6300),.03,(.24,.008));AL=compose(pick(M,Il,Gl),M['HR'] and M['HR'][1])
    n0=len(A0['P']);HR=M['HR'];A=compose(A0,HR and HR[0])
    AP=pick(M,Il,Gl);Ip,Gp=lod(AP,ratios(AP,1800,2900),.03,(.30,.02));fe=lambda I,G,i32:{'g':join(G),'i':base64.b64encode(I.astype('<u4' if i32 else '<u2').tobytes()).decode()}
    if HR:If,Gf=farhair(HR[0],n0,len(M['mats']),If,Gf,3);Ip,Gp=farhair(HR[1],len(AP['P']),len(M['mats']),Ip,Gp,2)
    meta,B=encode(A);NODYE={'football','breton','floral','track','tiedye','check','camo','dots','denim'};nd=sum(k for k,v in PEOPLE[name].get('fx',{}).items() if v['kind'] in NODYE);nd|=M.get('fab',0)<<2;meta['nd']=nd;js_['meta']=meta;js_['bin']=base64.b64encode(B).decode();m2,B2=encode(AL);m2['nd']=nd;js_['far']=fe(If,Gf,meta['i32'])
    for mat,im in M['tex'].items():
        if mat=='opacity':im['c'].resize((512,512),Image.LANCZOS).save(OUT+name+'_opacity.webp',quality=82,alpha_quality=90,method=6);js_['tex']['opacity']='.webp';big and im['c'].save(OUT+'hd/'+name+'_opacity.webp',quality=86,alpha_quality=92,method=6);continue
        for c,sf in(('c',''),('n','_n'),('r','_r')):
            q=im[c];z=1024 if c!='r' else 512;qq=q.resize((z,z),Image.LANCZOS)
            if c=='r':qq=qq.convert('L')
            qq.save(OUT+f'{name}_{mat}{sf}.jpg',quality=78,subsampling=0 if c=='n' else 2);js_['tex'][mat+sf]='.jpg'
            if big:
                q2=q if c!='r' else q.resize((1024,1024)).convert('L');q2.save(OUT+f'hd/{name}_{mat}{sf}.jpg',quality=83,subsampling=0 if c=='n' else 2)
    json.dump(js_,open(OUT+name+'.json','w'),separators=(',',':'));json.dump({'tex':js_['tex'],'meta':m2,'bin':base64.b64encode(B2).decode(),'far':fe(Ip,Gp,m2['i32'])},open(OUT+name+'_l.json','w'),separators=(',',':'));print(name,'V',meta['V'],'tris',meta['I']//3,'phone',m2['I']//3,'far',len(If)//3,'phone far',len(Ip)//3,'json',os.path.getsize(OUT+name+'.json')//1024,'KB',flush=True)
if __name__=='__main__':
    import warnings;warnings.filterwarnings('ignore')
    os.makedirs(OUT+'hd',exist_ok=True);w=sys.argv[1:]
    if not w or 'hair' in w or not os.path.exists(OUT+'strands.webp'):
        a_,b_=hair.strands();g=np.dstack([b_]*3+[a_]);Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8),'RGBA').save(OUT+'strands.webp',quality=88,alpha_quality=95,method=6,exact=True);print('strand mean (linear)',float((s2l(b_)*a_).sum()/a_.sum()))
    for n,s in PEOPLE.items():
        if not w or n in w:save(n,build(n,s),s.get('hd'))
