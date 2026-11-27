/* --- MakeHuman (CC0) anatomy, decoded once --- */
const MH=(()=>{const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},D=MHD;
  const r={n:D.n,idx:dec(D.idx,Uint16Array),lash:dec(D.lash,Uint16Array),uv:dec(D.uv,Uint16Array),wi:dec(D.wi,Uint8Array),ww:dec(D.ww,Uint8Array),lid:dec(D.lid,Uint8Array),nid:dec(D.nid,Uint16Array),
    cl:dec(D.cl,Uint16Array),nc:D.nc,lo:dec(D.lo,Uint16Array),ao:dec(D.ao,Uint8Array),reg:dec(D.reg,Uint8Array),eidx:dec(D.eye.idx,Uint16Array),euv:dec(D.eye.uv,Uint16Array),ne:D.ne,bones:D.bones,fist:D.fist.map(f=>({i:dec(f.i,Uint16Array),d:dec(f.d,Int16Array)}))};
  const f=a=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i+=3){o[i]=a[i]/16000;o[i+1]=a[i+1]/16000+1;o[i+2]=a[i+2]/16000}return o};
  let nk=0;for(const k of r.nid)nk=Math.max(nk,k+1);
  const isLash=new Uint8Array(r.n);for(const i of r.lash)isLash[i]=1;r.isLash=isLash;
  {const nbs=[...Array(nk)].map(()=>new Set()),I=r.idx;for(let t=0;t<I.length;t+=3){const a=r.nid[I[t]],b=r.nid[I[t+1]],c=r.nid[I[t+2]];nbs[a].add(b).add(c);nbs[b].add(a).add(c);nbs[c].add(a).add(b)}r.adj=nbs.map(s=>Int32Array.from(s));r.nk=nk}
  r.v=D.v.map(v=>{const P=f(dec(v.P,Int16Array)),E=f(dec(v.E,Int16Array)),acc=new Float32Array(nk*3),I=r.idx;
    for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      for(const q of[I[t],I[t+1],I[t+2]]){const k=r.nid[q]*3;acc[k]+=nx;acc[k+1]+=ny;acc[k+2]+=nz}}
    const N=new Float32Array(r.n*3);for(let i=0;i<r.n;i++){const k=r.nid[i]*3,l=Math.hypot(acc[k],acc[k+1],acc[k+2])||1;N[i*3]=acc[k]/l;N[i*3+1]=acc[k+1]/l;N[i*3+2]=acc[k+2]/l}
    // eye centres
    const ec=[[0,0,0,0],[0,0,0,0]];for(let i=0;i<E.length;i+=3){const s=E[i]>0?0:1;ec[s][0]+=E[i];ec[s][1]+=E[i+1];ec[s][2]+=E[i+2];ec[s][3]++}
    return{sex:v.sex,eth:v.eth,k:v.k,P,E,N,eye:ec.map(c=>[c[0]/c[3],c[1]/c[3],c[2]/c[3]])}});
  return r})();
// the shared skeleton comes from the MakeHuman joints
{const B=MH.bones,par={hips:-1,spine:0,chest:1,head:2,uL:2,fL:4,hL:5,uR:2,fR:7,hR:8,tL:0,sL:10,oL:11,tR:0,sR:13,oR:14,eL:3,eR:3};for(const k in par)BP[k]=[par[k],B[k][0],B[k][1],B[k][2]]}
const EYETEX=(()=>{const img=new Image();img.src=EYEJPG;const t=new THREE.Texture(img);img.onload=()=>{t.needsUpdate=true};t.encoding=THREE.sRGBEncoding;return t})();

/* --- body builder --- */
function makeBody(d,lo){
  const b=new Body(),f=d.sex==='f',HW=[['head',1]];
  const vi=((d.face|0)%4)+(f?4:0),VV=MH.v[vi],P=VV.P,N=VV.N,n=MH.n,WI=MH.wi,WW=MH.ww;
  const eyL=VV.eye[0],eyR=VV.eye[1],EY=(eyL[1]+eyR[1])/2,EZ=(eyL[2]+eyR[2])/2;
  const skin=d.skin,hairC=d.hair||C('#222'),T=d.top,T2=d.top2||d.top,P_=d.bottom,K=d.shoe,belt=C('#2a211b'),blush=C('#b85a50');
  const lipT=skin.clone().lerp(C(f?'#ad4a50':'#9c5550'),f?.5:.38);
  const beltY=1.0,sleeveY=d.sleeve==='long'?0:d.sleeve==='none'?9:1.24,legSkinY=d.legs==='shorts'?.56:d.legs==='skirt'||d.dress?.47:-1;
  const toOld=(x,y,z)=>[x,y-EY+.0105,z-EZ+.0765],neckY=(x,z)=>1.448-.035*sm(-.02,.07,z)+.01*sm(.03,.07,Math.abs(x));
  const col=new Float32Array(n*3),grp=new Uint8Array(n),inf=new Float32Array(n);
  const style=d.style,bald=style==='bald'||style==='hood';
  for(let i=0;i<n;i++){
    const x=P[i*3],y=P[i*3+1],z=P[i*3+2],bn=BN[WI[i*4]];
    const foot=bn[0]==='o'||(y<.1&&(bn[0]==='s'||bn[0]==='t')),leg=bn[0]==='t'||bn[0]==='s',arm=bn[0]==='u'||bn[0]==='f'||bn[0]==='h',torso=bn==='hips'||bn==='spine'||bn==='chest';
    if(MH.isLash[i]){col.set([.08,.06,.05],i*3);grp[i]=2;continue}
    // garment coverage (soft edges instead of jagged hems)
    let c=null,cov=0,o=0;
    if(foot){c=K;cov=1;o=-1}
    else if(leg||(torso&&y<beltY)){c=d.dress?T:P_;cov=leg&&legSkinY>0?sm(legSkinY-.012,legSkinY+.012,y):1;o=d.legs==='pants'?.011+.012*sm(.5,.1,y)+.003*Math.sin(y*70+x*40):.007;
      if(torso&&Math.abs(y-beltY)<.014&&!d.dress){c=belt;o=.009}else if(torso&&y>beltY-.03&&!d.dress){const t=sm(beltY-.03,beltY-.014,y);c=P_}}
    else if(torso||bn==='head'){const e=(x/.084)**2+((z+.012)/.078)**2,ny=1.405+.028*sm(.03,-.06,z);cov=y>1.49?0:1-sm(1.15,.8,e)*sm(ny-.02,ny+.012,y);if(y>1.47)cov=0;c=T;o=.006+.002*Math.sin(y*55+x*30);
      if(d.open&&z>0&&Math.abs(x)<.042&&y<1.4)c=T2;if(d.apron&&z>0&&Math.abs(x)<.15&&y<1.38)c=T2;if(d.vest&&y>beltY+.01&&y<1.42){c=d.vest;o=.017}}
    else if(arm){cov=bn[0]==='h'?0:sm(sleeveY-.012,sleeveY+.012,y);c=T;o=.008}
    if(style==='hood'&&bn==='head'&&!MH.isLash[i]){const fx=Math.abs(x)/.07,fy=(y-(EY-.03))/.095,fz=z-(EZ-.07),fc=sm(1.15,.85,Math.hypot(fx,fy))*sm(-.02,.02,fz);cov=Math.max(cov,1-fc);c=T;o=.024*(1-fc)}
    if(!lo&&c&&!foot&&!(style==='hood'&&bn==='head'))cov=0;
    if(cov>.995){grp[i]=0;col.set([c.r,c.g,c.b],i*3);inf[i]=o;continue}

    // skin: tone, lips, eye area, blush, stubble, brows, baked cavity
    const s=skin.clone(),R=i*5,lip=sm(.62,.9,MH.reg[R]/255)*(y<EY-.04?1:0),eyeA=MH.reg[R+1]/255,chk=MH.reg[R+2]/255,jaw=MH.reg[R+3]/255;
    s.lerp(blush,.07*chk*(1-lip));s.multiplyScalar(1-.08*eyeA);
    if(bn==='head'){const q=toOld(x,y,z);
      if(!f&&d.stub){const st=sm(.0,.35,jaw)*(y<EY-.045?1:0)*(1-lip)+sm(.35,.7,MH.reg[R]/255)*(1-lip)*.8;s.lerp(hairC,.3*Math.min(1,st))}
      for(const e of[eyL,eyR]){const sx=e[0]>0?1:-1,u=(x-e[0])*sx,dy=y-e[1];if(z>e[2]-.035&&u>-.026&&u<.03){const t=(u+.026)/.056,cy=.0175+.006*Math.sin(t*2.6)-.004*t,th=(f?.0032:.0045)*(1-t*.5),br=sm(th+.002,th-.0005,Math.abs(dy-cy))*sm(-.026,-.02,u)*sm(.03,.022,u);s.lerp(hairC.clone().multiplyScalar(.8),.85*br)}}
      if(!bald){const cv=hairCov(q);if(cv>0)s.lerp(hairC,cv*.85)}}
    {const lw=Math.max(MH.lid[i*2],MH.lid[i*2+1])/255;if(lw>.3&&y>(x>0?eyL:eyR)[1]+.002){const e=x>0?eyL:eyR,dd=Math.hypot(x-e[0],y-e[1],z-e[2]);s.lerp(C('#2a1d17'),.75*sm(.0152,.0128,dd)*sm(.3,.7,lw))}}
    s.lerp(lipT,lip);const a=MH.ao[i]/255*1.1;s.r*=a;s.g*=a*a*.15+a*.85;s.b*=a*a*.25+a*.75;
    if(cov>.005){s.lerp(c,sm(.25,.75,cov));inf[i]=o*cov}grp[i]=cov>.5?0:1;col.set([s.r,s.g,s.b],i*3)}
  const vids=new Uint32Array(n);
  const LR=lo?null:null;
  // positions with clothing inflation, eyelid blink morph
  const pos=new Float32Array(n*3),mor=new Float32Array(n*3);
  for(let i=0;i<n;i++){const o=inf[i];if(o===-1){const cx=P[i*3]>0?.117:-.117;pos[i*3]=cx+(P[i*3]-cx)*.72;pos[i*3+1]=.055+(P[i*3+1]-.055)*.72;pos[i*3+2]=.055+(P[i*3+2]-.055)*.72}else{pos[i*3]=P[i*3]+N[i*3]*o;pos[i*3+1]=P[i*3+1]+N[i*3+1]*o;pos[i*3+2]=P[i*3+2]+N[i*3+2]*o}
    const lw=Math.max(MH.lid[i*2],MH.lid[i*2+1])/255,lash=MH.isLash[i];if(lw>.02||lash){const e=P[i*3]>0?eyL:eyR,py=P[i*3+1]-e[1],pz=P[i*3+2]-e[2],up=py>0,ph=(up?.62:-.12)*(lash?1:lw),c=Math.cos(ph),sn=Math.sin(ph);mor[i*3+1]=py*c-pz*sn-py;mor[i*3+2]=py*sn+pz*c-pz}}
  {const nk=MH.nk,kp=new Float32Array(nk*3),fl=new Float32Array(nk);for(let i=0;i<n;i++){const k=MH.nid[i];kp.set([pos[i*3],pos[i*3+1],pos[i*3+2]],k*3);const bn=BN[WI[i*4]],y=P[i*3+1];if(grp[i]===0&&inf[i]>0&&(bn==='hips'||bn==='spine'||bn==='chest'||bn[0]==='u'||(bn[0]==='t'&&y>.55)))fl[k]=(bn==='chest'&&P[i*3+2]>-.02&&y>1.12&&y<1.42)?3:(bn==='hips'||bn==='chest'||(bn[0]==='t'&&y>.75))?2:1}
    for(let it=0;it<(lo?4:60);it++){const np=kp.slice();for(let k=0;k<nk;k++){if(!fl[k]||(fl[k]<2&&it>5)||(fl[k]<3&&it>21))continue;const A=MH.adj[k];let x=0,y=0,z=0;for(const q of A){x+=kp[q*3];y+=kp[q*3+1];z+=kp[q*3+2]}const m=1/A.length;np[k*3]=kp[k*3]*.45+x*m*.55;np[k*3+1]=kp[k*3+1]*.45+y*m*.55;np[k*3+2]=kp[k*3+2]*.45+z*m*.55}kp.set(np)}
    for(let i=0;i<n;i++){const k=MH.nid[i];if(fl[k]){pos[i*3]=kp[k*3];pos[i*3+1]=kp[k*3+1];pos[i*3+2]=kp[k*3+2]}}}
  const NR=(()=>{const nk=MH.nk,acc=new Float32Array(nk*3),I=MH.idx,Pp=pos;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b2=I[t+1]*3,c=I[t+2]*3,ux=Pp[b2]-Pp[a],uy=Pp[b2+1]-Pp[a+1],uz=Pp[b2+2]-Pp[a+2],vx=Pp[c]-Pp[a],vy=Pp[c+1]-Pp[a+1],vz=Pp[c+2]-Pp[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const q of[I[t],I[t+1],I[t+2]]){const k=MH.nid[q]*3;acc[k]+=nx;acc[k+1]+=ny;acc[k+2]+=nz}}
    const o=new Float32Array(n*3);for(let i=0;i<n;i++){const k=MH.nid[i]*3,l=Math.hypot(acc[k],acc[k+1],acc[k+2])||1;o[i*3]=acc[k]/l;o[i*3+1]=acc[k+1]/l;o[i*3+2]=acc[k+2]/l}return o})();
  const emit=(src)=>{const base=b.p.length/3;for(let i=0;i<src.n;i++){b.p.push(src.pos[i*3],src.pos[i*3+1],src.pos[i*3+2]);b.c.push(src.col[i*3],src.col[i*3+1],src.col[i*3+2]);b.u.push(src.uv[i*2],src.uv[i*2+1]);b.vg.push(src.grp[i]);b.mo.push(src.mor[i*3],src.mor[i*3+1],src.mor[i*3+2]);b.mo2.push(src.mor2[i*3],src.mor2[i*3+1],src.mor2[i*3+2]);for(let k=0;k<4;k++){b.si.push(src.wi[i*4+k]);b.sw.push(src.ww[i*4+k])}}
    for(let t=0;t<src.idx.length;t+=3)b.t(base+src.idx[t],base+src.idx[t+1],base+src.idx[t+2]);b.fixN.push([base,src.nrm]);return base};
  const uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=MH.uv[i*2]/65535*14;uv[i*2+1]=MH.uv[i*2+1]/65535*14}
  for(const i of MH.lash){const e=P[i*3]>0?eyL:eyR,dd=Math.hypot(P[i*3]-e[0],P[i*3+1]-e[1],P[i*3+2]-e[2]);uv[i*2]=P[i*3]*40;uv[i*2+1]=.48-clamp((dd-.0128)/.007,0,1)*.4}
  const wwF=new Float32Array(n*4);for(let i=0;i<n*4;i++)wwF[i]=WW[i]/255;
  const mor2=new Float32Array(n*3);{const F=MH.fist[f?1:0];for(let k=0;k<F.i.length;k++){const i=F.i[k];mor2[i*3]=F.d[k*3]/16000;mor2[i*3+1]=F.d[k*3+1]/16000;mor2[i*3+2]=F.d[k*3+2]/16000}}
  const full={n,pos,col,uv,grp,mor,mor2,wi:WI,ww:wwF,nrm:NR,idx:(()=>{const a=new Uint32Array(MH.idx.length+MH.lash.length);a.set(MH.idx);return a.subarray(0,MH.idx.length)})()};
  if(!lo){
    // real garments (separate cloth shells), skin hidden underneath
    const GB=buildGarments({b,P,d,f,EY}),T_=GB.tops.top,PA=GB.tops.pants,tt=d.topType||(d.sleeve==='none'?'tank':d.sleeve==='long'?'long':'tee'),pcol=d.pc||C('#e8e2d0');
    const under=d.dress||d.legs==='skirt';
    if(d.open){GB.make(T_({col:T2,sleeve:'short',ease:.008}));GB.make(T_({col:T,sleeve:'long',ease:.024,hem:.9,open:true,bigNeck:true,g:d.leather?GB.LEA:GB.G0,th:.007}))}
    else if(tt==='hoodie')GB.make(T_({col:T,sleeve:'long',ease:.02,hem:.9,pocket:true,th:.008,loose:.012}));
    else GB.make(T_({col:T,sleeve:tt==='tank'?'none':tt==='long'?'long':'short',ease:f?.007:.009,hem:under?.95:.925,print:d.print,pc:pcol,loose:f?.0:.008}));
    if(d.vest)GB.make(T_({col:d.vest,sleeve:'none',ease:.03,hem:.975,bigNeck:true,th:.01}));
    if(!under&&d.legs!=='skirt'){const jeans=d.jeans!==undefined?d.jeans:(P_.b>P_.r*1.15);GB.make(PA({col:P_,short:d.legs==='shorts',jeans,g:jeans?GB.DEN:GB.G0,belt:belt,ease:d.legs==='shorts'?.014:.011}))}
    if(d.apron)GB.apron(T2);
    if(tt==='hoodie'&&!d.open){const sc=tg(T.clone().multiplyScalar(.85),0);b.ball(0,1.455,-.095,.12,.05,.07,tg(T,0),[['chest',.6],['head',.4]],16,8);for(const s of[1,-1])b.path([[s*.032,1.43,.105],[s*.034,1.38,.118],[s*.036,1.32,.124]],.0028,sc,[['chest',1]],6,true)}
    const kc=GB.cover,I=full.idx,keep=[];for(let t=0;t<I.length;t+=3){const a=kc[MH.nid[I[t]]],c2=kc[MH.nid[I[t+1]]],e=kc[MH.nid[I[t+2]]];if(Math.min(a,c2,e)>.035)continue;keep.push(I[t],I[t+1],I[t+2])}
    full.idx=Uint32Array.from(keep);emit(full)}
  else{// clustered low-detail version
    const nc=MH.nc,cnt=new Float32Array(nc),o={n:nc,pos:new Float32Array(nc*3),col:new Float32Array(nc*3),uv:new Float32Array(nc*2),grp:new Uint8Array(nc),mor:new Float32Array(nc*3),mor2:new Float32Array(nc*3),wi:new Uint8Array(nc*4),ww:new Float32Array(nc*4),nrm:new Float32Array(nc*3),idx:MH.lo};const bw=new Float32Array(nc*18);
    for(let i=0;i<n;i++){if(MH.isLash[i])continue;const k=MH.cl[i];cnt[k]++;for(let a=0;a<3;a++){o.mor2[k*3+a]+=mor2[i*3+a];o.pos[k*3+a]+=pos[i*3+a];o.col[k*3+a]+=col[i*3+a];o.nrm[k*3+a]+=N[i*3+a]}o.uv[k*2]+=uv[i*2];o.uv[k*2+1]+=uv[i*2+1];if(grp[i]===1)o.grp[k]=1;for(let q=0;q<4;q++)bw[k*18+WI[i*4+q]]+=wwF[i*4+q]}
    for(let k=0;k<nc;k++){const c=cnt[k]||1;for(let a=0;a<3;a++){o.pos[k*3+a]/=c;o.col[k*3+a]/=c;o.mor2[k*3+a]/=c}const l=Math.hypot(o.nrm[k*3],o.nrm[k*3+1],o.nrm[k*3+2])||1;for(let a=0;a<3;a++)o.nrm[k*3+a]/=l;o.uv[k*2]/=c;o.uv[k*2+1]/=c;
      const ws=[...bw.slice(k*18,k*18+18)].map((w,j)=>[w,j]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=ws.reduce((a,q)=>a+q[0],0)||1;ws.forEach((q,j)=>{o.wi[k*4+j]=q[1];o.ww[k*4+j]=q[0]/s})}
    emit(o)}
  // eyeballs (textured), own bones
  {const E=VV.E,ne=MH.ne,base=b.p.length/3,ec=C('#ffffff');ec.grp=4;for(let i=0;i<ne;i++){const s=E[i*3]>0;b.v(E[i*3],E[i*3+1],E[i*3+2],ec,[[s?'eL':'eR',1]],MH.euv[i*2]/65535,MH.euv[i*2+1]/65535)}
    for(let t=0;t<MH.eidx.length;t+=3)b.t(base+MH.eidx[t],base+MH.eidx[t+1],base+MH.eidx[t+2])}
  /* hair: scalp shell lifted off the head, with a wispy hairline, plus strands for long styles */
  const H=tg(hairC,2),sh=(c,k,g)=>tg(c.clone().multiplyScalar(k),g===undefined?c.grp||0:g);
  if(!bald){const long=style==='long'||style==='pony'||style==='bun',thick=style==='curly'?.017:long?.01:.0065;
    const vol=(q)=>thick*(.45+.55*sm(.0,.09,q[1]))+(q[1]>.06?(long?.004:.007)*sm(.06,.11,q[1]):0);
    const ids=new Int32Array(n).fill(-1),Hd=b.p.length/3,cvA=new Float32Array(n);
    for(let i=0;i<n;i++){if(BN[WI[i*4]]!=='head'||MH.isLash[i])continue;const q=toOld(P[i*3],P[i*3+1],P[i*3+2]),cv=hairCov(q,f);if(q[1]<hairTh(q,f)-.022)continue;const o=.0013+vol(q)*Math.sqrt(cv)*(lo?.7:1);cvA[i]=cv;
      ids[i]=b.v(P[i*3]+N[i*3]*o,P[i*3+1]+N[i*3+1]*o,P[i*3+2]+N[i*3+2]*o,H,HW,(Math.atan2(q[0],-q[2]))*2.2,cv<.999?lerp(.0,.5,Math.pow(cv,.7)):.53+clamp(.11-q[1],0,.2)*2.1)}
    const I=MH.idx;if(!lo)for(let t=0;t<I.length;t+=3){const a=ids[I[t]],c2=ids[I[t+1]],e=ids[I[t+2]];if(a>=0&&c2>=0&&e>=0&&Math.max(cvA[I[t]],cvA[I[t+1]],cvA[I[t+2]])>.04)b.t(a,c2,e)}
    // long hair: strands falling from the back and sides of the scalp
    if(style==='long'){const sc=[];for(let i=0;i<n;i++){if(ids[i]<0)continue;const q=toOld(P[i*3],P[i*3+1],P[i*3+2]);if(q[1]>-.005&&q[1]<.06&&q[2]<.02)sc.push(i)}
      const cnt=lo?12:46;for(let k=0;k<cnt;k++){const a=-PI*.5+k/(cnt-1)*PI,dx=Math.sin(a),dz=-Math.cos(a);let best=-1,bv=-9;for(const i of sc){const v=(P[i*3]*dx+(P[i*3+2]-EZ+.09)*dz)/Math.hypot(P[i*3],P[i*3+2]-EZ+.09);if(v>bv){bv=v;best=i}}if(best<0)continue;
        const p=[P[best*3],P[best*3+1],P[best*3+2]],len=.25+.04*Math.cos(a*3),pts=[],side=[Math.cos(a),0,Math.sin(a)];
        for(let e=0;e<=7;e++){const t=e/7,out=.012+t*.02;pts.push([p[0]+dx*out,p[1]+.01-t*len,Math.max(p[2]+dz*out,p[2]-.03-t*.04)-(t>.5?(t-.5)*.03:0),side,k/cnt*3])}
        b.card(pts,t=>.065*(1-t*.3),sh(H,.85+(k%3)*.1,2),y=>y>1.5?HW:[['chest',sm(1.5,1.38,y)],['head',1-sm(1.5,1.38,y)]],.49,.01)}}
  }
  /* headwear & small accessories are placed around the eyes of this face */
  const HS=1.1;b.xf=(x,y,z)=>[x*HS,(y-1.6425)*HS+EY-.004,(z-.0805)*HS+EZ-.012];
  if(style==='bun')b.ball(0,1.735,-.105,.052,.05,.05,H,HW,lo?8:14,lo?6:9);
  if(style==='pony')b.ball(0,1.69,-.118,.032,.032,.032,H,HW,10,7),b.ball(0,1.59,-.14,.03,.095,.028,H,HW,8,7);
  if(false)for(let k=0;k<(lo?10:30);k++){const a=k*2.4,y=1-k/30*1.1,q=Math.sqrt(Math.max(0,1-y*y));if(Math.sin(a)*q>.55&&y<.6)continue;b.ball(Math.cos(a)*q*.086,1.665+y*.093,-.012+Math.sin(a)*q*.098,.03,.028,.03,sh(H,k%3?1:1.15,2),HW,lo?6:9,lo?4:6)}
  const shell=(cover,off,colr,vmap)=>{const XF=b.xf;b.xf=null;const ids=new Int32Array(n).fill(-1),cv=new Float32Array(n);
    for(let i=0;i<n;i++){if(BN[WI[i*4]]!=='head'||MH.isLash[i])continue;const c=cover(i,P[i*3],P[i*3+1],P[i*3+2]);if(c<0)continue;cv[i]=c;const o=.0012+off*Math.sqrt(c);ids[i]=b.v(P[i*3]+N[i*3]*o,P[i*3+1]+N[i*3+1]*o,P[i*3+2]+N[i*3+2]*o,colr,HW,P[i*3]*25,vmap(c,i))}
    const I=MH.idx;for(let t=0;t<I.length;t+=3){const a=ids[I[t]],c2=ids[I[t+1]],e=ids[I[t+2]];if(a>=0&&c2>=0&&e>=0&&Math.max(cv[I[t]],cv[I[t+1]],cv[I[t+2]])>.05)b.t(a,c2,e)}b.xf=XF};
  if(d.beard&&!lo)shell((i,x,y,z)=>{const jaw=MH.reg[i*5+3]/255,lip=MH.reg[i*5]/255;if(y>EY-.03||z<EZ-.11)return -1;const ch=sm(EY-.035,EY-.06,y)*sm(EZ-.11,EZ-.08,z),jw=sm(.03,.25,jaw),must=sm(.45,.75,lip)*sm(EY-.06,EY-.075,y)*(y>EY-.087?1:0),mouth=lip>.82&&y<EY-.074&&y>EY-.1?1:0;return clamp(Math.max(jw*ch,must)*(1-mouth),0,1)},.006,H,(c)=>c<.999?lerp(.0,.5,Math.pow(c,.6)):.6);
  if(d.hat==='cap'){const c=tg(d.hatC||C('#22303c'),0),X=b.xf;b.xf=(x,y,z)=>X(x*1.1,(y-1.668)*1.12+1.668,(z+.006)*1.1-.006);b.shell(0,1.668,-.006,.098,.11,.116,c,HW,1.02,1.4,22,7);b.xf=X;b.ball(0,1.694,.13,.074,.008,.078,sh(c,.8,0),HW,14,5,(X2,Y,Z)=>[X2,Y-Math.abs(X2)*.2,Z])}
  if(d.hat==='police'){const c=tg(d.hatC||C('#22303c'),0);b.shell(0,1.668,-.006,.098,.11,.116,c,HW,1.02,1.4,22,7);b.ball(0,1.694,.122,.074,.008,.074,sh(c,.8,0),HW,14,5,(X,Y,Z)=>[X,Y-Math.abs(X)*.2,Z]);{b.ball(0,1.752,-.005,.114,.022,.124,c,HW,16,5);b.ball(0,1.715,.11,.016,.02,.008,tg(C('#e8c34a'),3),HW,8,5)}}
  if(d.hat==='kippa')b.shell(0,1.664,-.016,.093,.113,.113,tg(d.hatC||C('#20313a'),0),HW,.5,.75,16,4);
  if(d.hat==='sun'){const c=tg(C('#e6cf98'),0);b.shell(0,1.664,-.006,.1,.117,.116,c,HW,1.15,1.35,20,6);b.ball(0,1.704,0,.2,.012,.2,c,HW,20,4)}
  if(d.mask)b.ball(0,1.575,.022,.074,.052,.084,tg(C('#8c1f2c'),0),HW,14,8);
  if(d.glasses){const lc=tg(d.glasses==='sun'?C('#0d1114'):C('#9fb4bd'),3),fr=tg(C('#15191c'),0);for(const s of[1,-1]){b.ball(.032*s,1.641,.104,.02,.0155,.004,lc,HW,22,6);b.ball(.032*s,1.641,.103,.0215,.017,.003,fr,HW,22,4)}b.ball(0,1.648,.104,.012,.003,.004,fr,HW,6,4);for(const s of[1,-1])b.ball(.078*s,1.648,.05,.003,.003,.058,fr,HW,6,4)}
  b.xf=null;
  const TZ=-.03;b.xf=(x,y,z)=>[x,y,z+TZ];
  if(d.legs==='skirt'||d.dress){const c=tg(d.dress?T:P_,0);b.tube([[.5,.235,.22,.5],[.6,.225,.205,.45],[.72,.215,.19,.32],[.84,.205,.175,.15],[.94,.19,.15,.02],[1.0,.168,.13,0]].map(q=>({x:0,y:q[0],rx:q[1]*(f?1:1.05),rz:q[2],w:q[3]?[['hips',1-q[3]*1.2],['tL',q[3]*.6],['tR',q[3]*.6]]:[['hips',1]],c,bump:(a,X,Z)=>Math.sin(a*7+X*90)*.006})),lo?14:26)}
  if(d.bag){const c=tg(d.bag,0);b.ball(0,1.24,-.16,.13,.17,.085,c,[['chest',1]],14,9,(X,Y,Z)=>[clamp(X*1.2,-.12,.12),clamp(Y*1.15,-.16,.16),Z]);for(const s of[1,-1])b.ball(s*.115,1.31,.1,.02,.12,.016,sh(c,.8,0),[['chest',1]],8,6)}
  if(d.holster){const c=tg(C('#15181b'),0);b.ball(-.19,.86,.0,.03,.08,.05,c,[['hips',.6],['tR',.4]],8,6);b.ball(.18,.94,.06,.03,.03,.03,c,[['hips',1]],8,5)}
  b.xf=null;
  // shoes: sole, vamp and heel over the foot
  for(const s of[1,-1]){const fw=[[s>0?'oL':'oR',1]],fx=.117*s,sole=tg(C(d.shoe&&d.shoe.r>.6?'#d9d6cf':'#2a2624'),0),KK=tg(K,0);
    b.ball(fx,.058,.058,.052,.056,.134,KK,fw,lo?10:18,lo?6:10,(X,Y,Z)=>[X*(Z>0?1.04:.95),Y<-.03?-.04:Y*(Z>.03?.7:1.05)-(Z>.07?(Z-.07)*.35:0),Z]);
    b.ball(fx,.017,.058,.056,.017,.142,sole,fw,lo?10:18,4);
    b.ball(fx,.095,-.03,.045,.048,.05,KK,fw,lo?8:12,5)}
  return b.geo();
}
