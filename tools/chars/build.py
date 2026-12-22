#!/usr/bin/env python3
"""python3 tools/chars/build.py [names...]   -> www/rb/<name>.json + _head/_body(.jpg, _n, _r) + _opacity.png  (see mhchar.py)"""
import sys,subprocess,random
from mhchar import *
from people import PEOPLE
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
def cloth_maps(t,sp,dec=(),Q=None,N=None):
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
    if loc:# folds: hollows of the fold map a little darker, ridges lighter (shape stays readable in flat light)
        q=np.asarray(Image.open(loc[0]).convert('RGB').resize(im.size),np.float32)/127.5-1;dv=ndimage.gaussian_filter(np.gradient(q[...,0],axis=1)-np.gradient(q[...,1],axis=0),2.5);dv/=np.percentile(np.abs(dv),97)+1e-6;a=a*(1-.13*np.clip(dv,-1,1))[...,None]
    a=np.minimum(a,.80+.10*np.clip(a-.8,0,1)/.2)   # the brightest white cotton / leather reflects ~65 %
    if 'casualsuit' in n and not (sp or {}).get(2):# photographed jeans: calmer bleached thighs
        l=ndimage.gaussian_filter(s2l(a)@LW,9);k=np.zeros(l.shape,np.float32);from PIL import ImageDraw as D_;m=Image.new('L',im.size,0);d_=D_.Draw(m);U=np.c_[t.uv[:,0]*im.size[0],(1-t.uv[:,1])*im.size[1]]
        for f in t.idx[t.part[t.idx[:,0]]==2]:d_.polygon([tuple(U[i]) for i in f],fill=255)
        k=np.asarray(m,np.float32)/255
        if k.any():r=np.clip(np.median(l[k>0])/np.maximum(l,1e-4),.3,2.)**.42;a=l2s(np.clip(s2l(a)*(1+(r-1)*k)[...,None],0,1))
    for d in dec:a=decal(t,Q,N,a,d)
    h=ndimage.gaussian_filter(arr(im)@LW,.8);h=h-ndimage.gaussian_filter(h,14)
    nm=Image.open(loc[0]).convert('RGB').resize(im.size,Image.LANCZOS) if loc else nfromh(h,3.2)
    if loc:# fold map + the weave seen in the photo
        q=np.asarray(nm,np.float32)/127.5-1;q=q*np.array([1.45,1.45,1],np.float32);w=np.asarray(nfromh(h,1.6),np.float32)/127.5-1;q=np.dstack([q[...,0]+w[...,0],q[...,1]+w[...,1],q[...,2]]);nm=img(q/np.linalg.norm(q,axis=2,keepdims=True)*.5+.5)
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
    if sp.get('stubble'):
        nz=ndimage.gaussian_filter(rng.random((2048,2048)),.7);nz=(nz-nz.mean())/nz.std();k=m('mask_beard.png')[...,0]*sp['stubble']*np.clip(.72+.5*nz,0,1);a=a*(1-k[...,None])+hexl(sp['hairc'])*.9*k[...,None]
    if sp.get('lips'):k=m('mask_lips.png')*.45;a=a*(1-k)+hexl(sp['lips'])*(lum[...,None]/np.median(lum[(m('mask_lips.png')[...,0]>.5)]))*k
    # scalp under the hair: darkened so no bald skin shows between the strands
    s8=l2s(a);h=ndimage.gaussian_filter(s8@LW,.9);h=h-ndimage.gaussian_filter(h,9);ro=.60-np.clip(h,-.08,.08)*1.6;ro=ro-m('mask_lips.png')[...,0]*.2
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
def build(name,sp):
    sex=sp['sex'];B=sp['body'];P=morph(b,B,sp.get('face',{}));wear=[item(b,n) for n in sp['wear']];hide=np.zeros(b.N,bool)
    for t in wear:hide[t.hide]=True
    sole=min([fit(t,P)[:,1].min() for t in wear if t.I['kind']=='shoes'] or [P[b.src][:,1].min()]);po=Pose(b,P,sex,sole)
    relax=po.fingers((14,18,12),(4,6,8));fist=po.fingers((72,92,58),(26,30,42))
    ms=[];bl={k:(b.face['eyeBlinkLeft']+b.face['eyeBlinkRight'])*.1*po.u for k in[0]}[0]
    def add(src,uv,F,Q3,W,mat,maps,scale,part=None,blink=None,flip=False,fistd=None,nrm=None):ms.append(dict(src=src,uv=uv,F=F,P=Q3,W=W,mat=mat,maps=maps,scale=scale,part=part,blink=blink,fist=fistd,N=nrm))
    # skin
    Q=po.apply(P,D,relax);Qf=po.apply(P,D,fist);Fs=b.src[b.idx];Nn=normals(Q,Fs)
    G=[]
    for t in wear:W=itemw(D,t);q=po.apply(fit(t,P),W,relax);t.idx_src=t.src[t.idx];G.append((t,W,q,normals(q,t.idx_src)))
    # skin is removed only where cloth really covers it (the garments' own lists leave holes at necklines); the rest is pulled 4 mm under the hem
    h=np.where(hide)[0];cv=np.zeros(len(h),bool)
    for t,W,q,_ in G:cv|=covered(Q[h],Nn[h],q,t.idx_src,.02,.09)
    hc=np.zeros(b.N,bool);hc[h[cv]]=True;Q0=Q;Q=Q.copy();un=h[~cv];Q[un]-=Nn[un]*.004;Qf=Qf-(Q0-Q)
    for _ in range(1):hc[Fs[hc[Fs].all(1)]]=True
    F=b.idx[~hc[Fs].all(1)]
    c=Q[b.src[F]].mean(1);ed=po.weights(D,Q);sm=skin_maps(sp);HI=ed[:,3]
    # the mouth cavity etc stay; clothes that leave gaps keep the skin
    sc=lambda v:1.0 if HI[b.src[v]].mean()>.5 else .62
    add(b.src,b.uv,F,Q,ed,'head',sm,sc,blink=bl,fistd=Qf-Q,nrm=Nn)
    for n,ro in(('low-poly',.12),('teeth_front',.35),('tongue01',.5)):
        t=item(b,n);W=itemw(D,t);q=po.apply(fit(t,P),W,relax);im=tex('eye_brown.jpg' if n=='low-poly' else t.I['texture'])
        im=im.convert('RGB').resize((512,512))
        if n=='low-poly':
            im=eye(im,sp['eyes'])
            for k,s_ in(('eL',q[:,0]>0),('eR',q[:,0]<0)):# the eyeball turns round its own centre (sphere fit), not the rig's joint
                X=q[s_];c=np.linalg.lstsq(np.c_[2*X,np.ones(len(X))],(X**2).sum(1),rcond=None)[0][:3];print('eye',k,np.round((c-po.J[k])*1000,1),'mm');po.J[k]=c
        add(t.src,t.uv,t.idx,q,po.weights(W,q,n=='low-poly'),'head',flat(im,ro),.55 if n=='low-poly' else .3)
    col=sp.get('col',{})
    kd=lambda k:next((x for x in G if x[0].I['kind']==k),None);long=min([q[:,1].min() for t,_,q,_ in G if t.I['kind'] in('bottom','outfit')] or [1])<.2
    for t,W,q,Nq in G:
        idx=t.idx;tt=kd('top');bt=kd('bottom');tuck=tt and 'tucked' in tt[0].n
        # one layer where a shirt and trousers overlap; no socks under long trousers
        o=bt if tuck and tt and t is tt[0] else tt if not tuck and tt and bt and t is bt[0] else None
        if o:c=covered(q,Nq,o[2],o[0].idx_src,.05,.05);c|=(q[:,1]>o[2][:,1].min()+.04) if t.I['kind']=='bottom' else False;idx=idx[~c[t.idx_src].all(1)]
        if t.I['kind']=='shoes':y=q[t.idx_src][:,:,1].min(1);idx=idx[y<(.115 if long else .15)]
        p=parts_of(t,q);t.part=p[t.src];w=po.weights(W,q);qf=po.apply(fit(t,P),W,fist)
        add(t.src,t.uv,idx,q,w,'body',cloth_maps(t,{0:col.get('shoes'),1:col.get('top'),2:col.get('bottom')},sp.get('text',()) if t.I['kind']!='shoes' else (),q,normals(q,t.idx_src)),1.15 if t.I['kind']!='shoes' else .8,part=t.part)
    for n in sp.get('hair',[]):
        t=item(b,n);W=itemw(D,t);q=po.apply(fit(t,P),W,relax);k=t.I['kind'];bd=(bl[t.r]*t.w[...,None]).sum(1) if k in('eyelashes','eyebrows') else None
        if k=='glasses':add(t.src,t.uv,t.idx,q,po.weights(W,q),'glasses',None,1);continue
        idx=t.idx
        if k=='eyelashes':# only the upper lashes: the lower cards turn into dots a few metres away
            c=q[t.idx_src if hasattr(t,'idx_src') else t.src[t.idx]].mean(1);L_=c[:,0]>0;up=np.zeros(len(c),bool)
            for s_ in(L_,~L_):my=(c[s_][:,1].max()+c[s_][:,1].min())/2;up[s_]=c[s_][:,1]>my
            idx=idx[up]
        add(t.src,t.uv,idx,q,po.weights(W,q),'opacity',hair_maps(t,'#0c0908' if k=='eyelashes' else sp['hairc'] if k!='eyebrows' else sp.get('browc') or mixh(sp['hairc'],sp['skin'],.22)),1.3 if k in('eyebrows','eyelashes') else 1,blink=bd)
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
        lum.append(round(float(np.median(np.concatenate(q))),4) if q else .1)
    mats=[m for m in('body','head','opacity','glasses') if any(x['mat']==m for x in ms)]
    V=[];G=[];I=[];of=0
    for mi,mat in enumerate(mats):
        s0=sum(len(i) for i in I)
        for m in ms:
            if m['mat']!=mat:continue
            u=np.unique(m['F']);rm=np.zeros(m['F'].max()+1,int);rm[u]=np.arange(len(u))+of;src=m['src'][u];N=m['N'] if m['N'] is not None else normals(m['P'],m['src'][m['F']])
            Z=np.zeros((len(u),3));V.append((m['P'][src],N[src],m['uv2'][u] if 'uv2' in m else m['uv'][u]*0,m['W'][src],m['blink'][src] if m['blink'] is not None else Z,m['fist'][src] if m['fist'] is not None else Z));I.append(rm[m['F']].reshape(-1));of+=len(u)
        G.append([s0,sum(len(i) for i in I)-s0,mi])
    P_,N_,U_,W_,BL,FI=[np.concatenate([v[k] for v in V]) for k in range(6)];I=np.concatenate(I)
    P_[:,1]-=max(0,P_[:,1].min()) if P_[:,1].min()>0 else P_[:,1].min()*.0
    return dict(lum=lum,P=P_,N=N_,U=U_,W=W_,B=BL,F=FI,I=I,G=G,mats=mats,J={k:[round(float(x),4) for x in v] for k,v in po.J.items()},tex=TX)
def pack4(W):
    k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w=w/w.sum(1,keepdims=True);q=np.floor(w*255).astype(int);q[:,0]+=255-q.sum(1);return k.astype(np.uint8),q.astype(np.uint8)
def encode(M):
    P,N,U,I=M['P'],M['N'],M['U'],M['I'];V=len(P);pm,pM=P.min(0),P.max(0);um,uM=U.min(0),U.max(0);s,w=pack4(M['W']);ms=max(np.abs(M['B']).max(),np.abs(M['F']).max(),1e-6)/32767
    i32=V>65535;ch=[np.round((P-pm)/(pM-pm)*65535).astype('<u2').tobytes(),np.c_[np.round(N*127),np.zeros(V)].astype(np.int8).tobytes(),np.round((U-um)/(uM-um)*65535).astype('<u2').tobytes(),s.tobytes(),w.tobytes()]
    n={}
    for k,q in(('f',M['F']),('b',M['B'])):
        ix=np.where(np.abs(q).max(1)>2e-5)[0];n[k]=len(ix);ch+=[ix.astype('<u4' if i32 else '<u2').tobytes(),np.round(q[ix]/ms).astype('<i2').tobytes()]
    ch.append(I.astype('<u4' if i32 else '<u2').tobytes());o=[];B=b''
    for c in ch:B+=b'\0'*(-len(B)%4);o.append(len(B));B+=c
    return dict(V=V,I=len(I),i32=i32,pmin=pm.tolist(),pmax=pM.tolist(),umin=um.tolist(),umax=uM.tolist(),groups=M['G'],mats=M['mats'],J=M['J'],nf=n['f'],nb=n['b'],ms=ms,offs=o,mh=1,lum=[max(x,.004) for x in M['lum']]),B
def lod(M,ratio):
    """fewer triangles for phones: meshoptimizer keeps silhouette, uv and weights; per material, hair kept"""
    import tempfile
    d=tempfile.mkdtemp();json.dump(dict(V=len(M['P']),G=M['G'],mats=M['mats'],ratio=ratio),open(d+'/m.json','w'));M['P'].astype('<f4').tofile(d+'/p');np.c_[M['N'],M['U']].astype('<f4').tofile(d+'/a');M['I'].astype('<u4').tofile(d+'/i')
    subprocess.run(['node',os.path.dirname(os.path.abspath(__file__))+'/lod.mjs',d],check=True);I=np.fromfile(d+'/o','<u4').astype(int);G=json.load(open(d+'/g.json'))
    u=np.unique(I);r=np.zeros(len(M['P']),int);r[u]=np.arange(len(u));return {**M,**{k:M[k][u] for k in 'PNUWBF'},'I':r[I],'G':G,'raw':I}
def save(name,M,big):
    js_={'tex':{}};meta,B=encode(M);js_['meta']=meta;js_['bin']=base64.b64encode(B).decode();T={}
    L=lod(M,.38);m2,B2=encode(L);js_['far']={'g':L['G'],'i':base64.b64encode(L['raw'].astype('<u2').tobytes()).decode()}
    for mat,im in M['tex'].items():
        if mat=='opacity':im['c'].resize((512,512),Image.LANCZOS).save(OUT+name+'_opacity.webp',quality=82,alpha_quality=90,method=6);js_['tex']['opacity']='.webp';big and im['c'].save(OUT+'hd/'+name+'_opacity.webp',quality=86,alpha_quality=92,method=6);continue
        for c,sf in(('c',''),('n','_n'),('r','_r')):
            q=im[c];z=1024 if c!='r' else 512;qq=q.resize((z,z),Image.LANCZOS)
            if c=='r':qq=qq.convert('L')
            qq.save(OUT+f'{name}_{mat}{sf}.jpg',quality=78,subsampling=0 if c=='n' else 2);js_['tex'][mat+sf]='.jpg'
            if big:
                q2=q if c!='r' else q.resize((1024,1024)).convert('L');q2.save(OUT+f'hd/{name}_{mat}{sf}.jpg',quality=83,subsampling=0 if c=='n' else 2)
    json.dump(js_,open(OUT+name+'.json','w'),separators=(',',':'));json.dump({'tex':js_['tex'],'meta':m2,'bin':base64.b64encode(B2).decode()},open(OUT+name+'_l.json','w'),separators=(',',':'));print(name,'V',meta['V'],'tris',meta['I']//3,'lod',m2['I']//3,'json',os.path.getsize(OUT+name+'.json')//1024,'KB',flush=True)
if __name__=='__main__':
    os.makedirs(OUT+'hd',exist_ok=True);w=sys.argv[1:]
    for n,s in PEOPLE.items():
        if not w or n in w:save(n,build(n,s),s.get('hd'))
