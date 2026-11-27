/* ---------- people: anatomical skinned bodies ---------- */
const v3sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v3x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],v3n=a=>{const l=hyp(a[0],a[1],a[2]);return l<1e-9?null:[a[0]/l,a[1]/l,a[2]/l]};
const BN=['hips','spine','chest','head','uL','fL','hL','uR','fR','hR','tL','sL','oL','tR','sR','oR','eL','eR'];
const BP={hips:[-1,0,.93,0],spine:[0,0,1.04,0],chest:[1,0,1.2,0],head:[2,0,1.47,0],uL:[2,.19,1.41,0],fL:[4,.205,1.13,0],hL:[5,.212,.87,0],uR:[2,-.19,1.41,0],fR:[7,-.205,1.13,0],hR:[8,-.212,.87,0],tL:[0,.09,.9,0],sL:[10,.092,.49,0],oL:[11,.094,.08,-.01],tR:[0,-.09,.9,0],sR:[13,-.092,.49,0],oR:[14,-.094,.08,-.01],eL:[3,.032,1.643,.08],eR:[3,-.032,1.643,.08]};
const BI={};BN.forEach((n,k)=>BI[n]=k);
const PTILE=.045;
// colour tags decide which material a triangle uses: 0 cloth, 1 skin, 2 hair, 3 eye/gloss
const tg=(c,g)=>{c=c.clone();c.grp=g;return c};
class Body{
  constructor(){this.p=[];this.c=[];this.u=[];this.si=[];this.sw=[];this.vg=[];this.mo=[];this.I=[[],[],[],[]]}
  v(x,y,z,c,w,u,v,m){this.p.push(x,y,z);this.c.push(c.r,c.g,c.b);this.u.push(u||0,v||0);this.vg.push(c.grp||0);this.mo.push(m?m[0]:0,m?m[1]:0,m?m[2]:0);for(let k=0;k<4;k++){const q=w[k];this.si.push(q?BI[q[0]]:0);this.sw.push(q?q[1]:0)}return this.p.length/3-1}
  t(a,b,c){const g=this.vg[b]===this.vg[c]?this.vg[b]:this.vg[a];this.I[g].push(a,b,c)}
  q(a,b,c,d){this.t(a,b,d);this.t(b,c,d)}
  tube(rings,seg,capT,capB){const st=[],r0=rings[0],circ=PI*((r0.rx||.05)+(r0.rz||r0.rf||.05));
    for(const r of rings){const row=[],e=2/(r.n||2);for(let k=0;k<seg;k++){const a=k/seg*2*PI,ca=Math.cos(a),sa=Math.sin(a),cx=Math.sign(ca)*Math.pow(Math.abs(ca),e),sz=Math.sign(sa)*Math.pow(Math.abs(sa),e);
      let X=cx*r.rx,Z=sz*(sa>0?(r.rf||r.rz)*(r.f||1):(r.rb||r.rz));if(r.bump){const b=r.bump(a,X,Z),l=Math.hypot(X,Z)||1;X+=X/l*b;Z+=Z/l*b}
      row.push(this.v(r.x+X,r.y,(r.z||0)+Z,typeof r.c==='function'?r.c(a,X,Z):r.c,r.w,k/seg*circ/PTILE,r.y/PTILE))}st.push(row)}
    for(let q=0;q<st.length-1;q++){if(rings[q+1].skip)continue;for(let k=0;k<seg;k++){const n=(k+1)%seg;this.t(st[q][k],st[q+1][k],st[q][n]);this.t(st[q+1][k],st[q+1][n],st[q][n])}}
    const cap=(row,r,up)=>{const c=this.v(r.x,r.y+(up?.006:-.006),r.z||0,typeof r.c==='function'?r.c(0,0,0):r.c,r.w);for(let k=0;k<seg;k++){const n=(k+1)%seg;if(up)this.t(c,row[n],row[k]);else this.t(c,row[k],row[n])}};
    if(capT)cap(st[st.length-1],rings[rings.length-1],true);if(capB)cap(st[0],rings[0],false)}
  // tube along a 3D path (fingers, thumbs, strands)
  path(pts,rad,col,w,seg,cap){seg=seg||7;const n=pts.length,st=[];let N=null;
    for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let T=v3n(v3sub(b,a))||[0,-1,0];let ref=Math.abs(T[0])<.9?[1,0,0]:[0,0,1];if(!N)N=v3n(v3x(T,ref));else{N=v3n(v3x(v3x(T,N),T))||N}const B=v3x(T,N),r=typeof rad==='function'?rad(i/(n-1)):rad,row=[];
      for(let k=0;k<seg;k++){const an=k/seg*2*PI,ca=Math.cos(an)*r,sa=Math.sin(an)*r;row.push(this.v(pts[i][0]+N[0]*ca+B[0]*sa,pts[i][1]+N[1]*ca+B[1]*sa,pts[i][2]+N[2]*ca+B[2]*sa,col,typeof w==='function'?w(i/(n-1)):w,k/seg*.2/PTILE,i*.02/PTILE))}st.push(row)}
    for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const m=(k+1)%seg;this.t(st[i][k],st[i+1][k],st[i][m]);this.t(st[i+1][k],st[i+1][m],st[i][m])}
    if(cap){const p=pts[n-1],q=pts[n-2],d=v3n(v3sub(p,q))||[0,-1,0],r=typeof rad==='function'?rad(1):rad,c=this.v(p[0]+d[0]*r*.8,p[1]+d[1]*r*.8,p[2]+d[2]*r*.8,col,typeof w==='function'?w(1):w);for(let k=0;k<seg;k++){const m=(k+1)%seg;this.t(st[n-1][k],c,st[n-1][m])}}}
  ball(x,y,z,rx,ry,rz,col,w,seg,rows,def){seg=seg||10;rows=rows||7;const st=[];for(let q=0;q<=rows;q++){const t=q/rows*PI,row=[];for(let k=0;k<seg;k++){const a=k/seg*2*PI;let X=Math.cos(a)*Math.sin(t)*rx,Y=-Math.cos(t)*ry,Z=Math.sin(a)*Math.sin(t)*rz;if(def){const d=def(X,Y,Z);X=d[0];Y=d[1];Z=d[2]}row.push(this.v(x+X,y+Y,z+Z,typeof col==='function'?col(X,Y,Z):col,w,k/seg*2,.55+q/rows*.4))}st.push(row)}
    for(let q=0;q<rows;q++)for(let k=0;k<seg;k++){const n=(k+1)%seg;this.t(st[q][k],st[q+1][k],st[q][n]);this.t(st[q+1][k],st[q+1][n],st[q][n])}}
  shell(x,y,z,rx,ry,rz,col,w,front,back,seg,rows){seg=seg||18;rows=rows||7;const st=[];for(let q=0;q<=rows;q++){const row=[];for(let k=0;k<seg;k++){const a=k/seg*2*PI,fr=(Math.sin(a)+1)/2,side=Math.abs(Math.cos(a)),pm=lerp(back,front,Math.pow(fr,1.6))+side*.12*(1-fr),t=(1-q/rows)*pm;row.push(this.v(x+Math.cos(a)*Math.sin(t)*rx,y+Math.cos(t)*ry,z+Math.sin(a)*Math.sin(t)*rz,col,w,k/seg*3,.55+q/rows*.4))}st.push(row)}
    for(let q=0;q<rows;q++)for(let k=0;k<seg;k++){const n=(k+1)%seg;this.t(st[q][k],st[q+1][k],st[q][n]);this.t(st[q+1][k],st[q+1][n],st[q][n])}}
  card(pts,wid,col,w,v0,v1,m){// a ribbon (hair strand card); pts with per-point side vectors
    const n=pts.length,ids=[];for(let i=0;i<n;i++){const p=pts[i],s=p[3],hw=(typeof wid==='function'?wid(i/(n-1)):wid)/2,v=lerp(v0,v1,i/(n-1)),ww=typeof w==='function'?w(p[1]):w,mm=m?m(i/(n-1)):null;
      ids.push(this.v(p[0]-s[0]*hw,p[1]-s[1]*hw,p[2]-s[2]*hw,col,ww,p[4]||0,v,mm),this.v(p[0]+s[0]*hw,p[1]+s[1]*hw,p[2]+s[2]*hw,col,ww,(p[4]||0)+.18,v,mm))}
    for(let i=0;i<n-1;i++){const a=ids[2*i],b=ids[2*i+1],c=ids[2*i+2],d=ids[2*i+3];this.t(a,c,b);this.t(b,c,d)}}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(this.sw,4));
    const I=[];for(let k=0;k<4;k++){if(this.I[k].length)g.addGroup(I.length,this.I[k].length,k);for(const v of this.I[k])I.push(v)}g.setIndex(I);g.computeVertexNormals();
    g.morphAttributes.position=[new THREE.Float32BufferAttribute(this.mo,3)];g.morphTargetsRelative=true;g.computeBoundingSphere();return g}
}

/* --- skin, cloth and hair micro-detail textures --- */
const PTX=(()=>{
  const mk=(S,draw)=>{const c=document.createElement('canvas');c.width=c.height=S;draw(c.getContext('2d'),S);return c};
  const rn=n=>{let s=n;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
  // skin pores + fine creases (height) -> normal
  const r1=rn(7);const skinH=mk(256,(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);for(let i=0;i<5200;i++){const x=r1()*S,y=r1()*S,r=.6+r1()*1.3;g.fillStyle=`rgba(40,40,40,${.25+r1()*.35})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
    g.strokeStyle='rgba(60,60,60,.25)';g.lineWidth=.7;for(let i=0;i<260;i++){const x=r1()*S,y=r1()*S,a=r1()*PI;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*(6+r1()*10),y+Math.sin(a)*(6+r1()*10));g.stroke()}});
  // woven fabric
  const clothH=mk(128,(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);for(let y=0;y<S;y+=4)for(let x=0;x<S;x+=4){const o=((x+y)/4)%2;g.fillStyle=o?'#a0a0a0':'#606060';g.fillRect(x,y,4,2);g.fillStyle=o?'#606060':'#a0a0a0';g.fillRect(x,y+2,4,2)}const r2=rn(3);for(let i=0;i<300;i++){g.fillStyle=`rgba(${r2()<.5?0:255},0,0,.06)`;g.fillRect(r2()*S,r2()*S,1+r2()*10,1)}});
  // hair: top half opaque combed streaks, bottom half alpha strands
  const r3=rn(11);const hair=mk(256,(g,S)=>{g.clearRect(0,0,S,S);for(let x=0;x<S;x++){const l=150+r3()*105|0;g.fillStyle=`rgb(${l},${l},${l})`;g.fillRect(x,0,1,S/2)}
    for(let i=0;i<220;i++){const x=r3()*S,l=170+r3()*85|0,len=S/2*(.55+r3()*.45);const gr=g.createLinearGradient(0,S/2,0,S/2+len);gr.addColorStop(0,`rgba(${l},${l},${l},1)`);gr.addColorStop(.8,`rgba(${l},${l},${l},.9)`);gr.addColorStop(1,`rgba(${l},${l},${l},0)`);g.strokeStyle=gr;g.lineWidth=.8+r3()*1.6;g.beginPath();g.moveTo(x,S/2);g.quadraticCurveTo(x+(r3()-.5)*10,S/2+len*.5,x+(r3()-.5)*16,S/2+len);g.stroke()}});
  const T=(c,srgb)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
  const ht=T(hair,true);ht.wrapT=THREE.ClampToEdgeWrapping;
  return{skinN:T(normalFrom(skinH,1.4)),clothN:T(normalFrom(clothH,1.1)),hair:ht};
})();

/* --- sculpted head: signed-distance face, ray-sampled into a mesh --- */
const sdE=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const X=(x-cx)/rx,Y=(y-cy)/ry,Z=(z-cz)/rz,k0=Math.sqrt(X*X+Y*Y+Z*Z),k1=Math.sqrt(X*X/(rx*rx)+Y*Y/(ry*ry)+Z*Z/(rz*rz));return k0*(k0-1)/(k1||1e-9)};
const sdC=(x,y,z,ax,ay,az,bx,by,bz,r)=>{const px=x-ax,py=y-ay,pz=z-az,ux=bx-ax,uy=by-ay,uz=bz-az,h=clamp((px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz),0,1);return Math.hypot(px-ux*h,py-uy*h,pz-uz*h)-r};
const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)},smax=(a,b,k)=>-smin(-a,-b,k);
function hSDF(P,x,y,z){const ax=Math.abs(x);
  let d=sdE(x,y,z,0,.02,-.014,.0745*P.cr,.1,.098);
  d=smin(d,sdE(x,y,z,0,-.025,.026,.061*P.jw,.074,.07),.03);
  d=smin(d,sdC(ax,y,z,.057*P.jw,-.028,-.024,.026*P.cw,-.093,.053,.0145*P.jt),.022);
  d=smin(d,sdE(x,y,z,0,-.095,.063,.02*P.cw,.018*P.ch,.019),.018);
  d=smin(d,sdE(ax,y,z,.045*P.jw,-.007,.054,.021,.015,.02*P.ck),.02);
  d=smin(d,sdC(ax,y,z,0,.03,.08,.036,.029,.074,.0098*P.bs),.016);
  d=smax(d,-sdE(ax,y,z,.071,.028,.03,.011,.03,.03),.02);
  d=smax(d,-sdE(ax,y,z,.032,.0115,.0905,.0162,.0082,.0118),.005);
  d=smin(d,sdC(x,y,z,0,.016,.088,0,-.02,.103*P.nl,.0058*P.nw),.012);
  d=smin(d,sdE(x,y,z,0,-.026,.0985*P.nl,.0088*P.nw,.0088,.01),.008);
  d=smin(d,sdE(ax,y,z,.0122*P.nw,-.0315,.093,.0074,.007,.0082),.006);
  d=smax(d,-sdE(ax,y,z,.0064*P.nw,-.0375,.0965,.0036,.0024,.005),.003);
  const zl=z+x*x*11;d=smin(d,sdE(x,y,zl,0,-.0562,.0868,.0218*P.lw,.0058*P.lf,.0098),.006);
  d=smin(d,sdE(x,y,zl,0,-.0682,.0838,.0196*P.lw,.0066*P.lf,.0094),.006);
  d=smax(d,-sdE(x,y,zl,0,-.0622,.093,.0228*P.lw,.00095,.012),.0014);
  d=smax(d,-sdE(x,y,z,0,-.0475,.099,.0034,.0075,.004),.003);
  return d}
const HC=[0,1.632,.004],HO=[0,-.012,0];// head centre in body space, ray origin in head space
function hRay(P,dx,dy,dz){let r=.19;while(r>.01){const nr=r-.0028;if(hSDF(P,HO[0]+dx*nr,HO[1]+dy*nr,HO[2]+dz*nr)<0){let a=nr,b=r;for(let k=0;k<11;k++){const m=(a+b)/2;if(hSDF(P,HO[0]+dx*m,HO[1]+dy*m,HO[2]+dz*m)<0)a=m;else b=m}r=(a+b)/2;break}r=nr}return[HO[0]+dx*r,HO[1]+dy*r,HO[2]+dz*r]}
const hPt=(P,x,y,z)=>{const d=v3n(v3sub([x,y,z],HO));return hRay(P,d[0],d[1],d[2])};
const HEADS={};
function headMesh(P,key,NU,NV){const k=key+':'+NU;if(HEADS[k])return HEADS[k];
  const G=[];for(let j=1;j<=NV;j++){const ph=j/NV*2.5,row=[];for(let i=0;i<NU;i++){const t=i/NU,th=PI+2*PI*(t+.4*Math.sin(2*PI*t)/(2*PI));row.push(hRay(P,Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)))}G.push(row)}
  const top=hRay(P,0,1,0);const N=G.map((row,j)=>row.map((p,i)=>{const a=row[(i+1)%NU],b=row[(i+NU-1)%NU],c=G[Math.min(NV-1,j+1)][i],d=j?G[j-1][i]:top;return v3n(v3x(v3sub(c,d),v3sub(a,b)))||[0,1,0]}));
  return HEADS[k]={G,N,top,NU,NV}}
const FACES=[];
for(let k=0;k<12;k++){const f=k%2===1,r=()=>srr(-1,1);FACES.push({f,cr:1+r()*.03,jw:(f?.93:1.03)+r()*.04,cw:(f?.85:1.05)+r()*.08,jt:(f?.85:1.08)+r()*.06,ch:1+r()*.1,ck:1+r()*.15,bs:(f?.65:1.05)+r()*.15,nl:(f?.97:1)+r()*.03,nw:(f?.88:1.02)+r()*.08,lw:1+r()*.07,lf:(f?1.08:.95)+r()*.1})}

/* --- body builder --- */
const SKIN=['#eccbb8','#dfb39a','#c99b7f','#a97b5e','#7f5843','#573a2b'].map(C);
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const gau=(x,y,z,cx,cy,cz,r)=>Math.exp(-((x-cx)**2+(y-cy)**2+(z-cz)**2)/(r*r));
function wy(y,keys){if(y<=keys[0][0])return[[keys[0][1],1]];for(let k=0;k<keys.length-1;k++){const a=keys[k],b=keys[k+1];if(y<=b[0]){const t=sm(a[0],b[0],y);return a[1]===b[1]?[[a[1],1]]:[[a[1],1-t],[b[1],t]]}}return[[keys[keys.length-1][1],1]]}
function makeBody(d,lo){
  const b=new Body(),f=d.sex==='f',fat=d.fat||1,HW=[['head',1]];
  const S=tg(d.skin,1),T=tg(d.top,0),T2=tg(d.top2||d.top,0),P_=tg(d.bottom,0),K=tg(d.shoe,0),H=tg(d.hair||C('#222'),2);
  const sh=(c,k,g)=>tg(c.clone().multiplyScalar(k),g===undefined?c.grp||0:g);
  const dk=sh(T,.8),belt=tg(C('#2a211b'),0);
  const front=d.open||d.apron,tc=(y)=>front?(a=>{const q=Math.abs(wrap(a-PI/2));return q<(d.apron?.95:.34)&&y<1.4?T2:T}):T;
  const fold=(amp,fr)=>(a,X,Z)=>Math.sin(a*fr+X*90)*amp;
  /* torso: anatomical cross-sections (y, half width, front depth, back depth) */
  const TM=[[.8,.15,.1,.115],[.86,.168,.104,.126],[.92,.17,.1,.12],[.98,.161,.098,.106],[1.04,.152,.1,.1],[1.1,.15,.102,.1],[1.16,.158,.108,.104],[1.22,.169,.115,.108],[1.28,.177,.12,.11],[1.33,.181,.118,.112],[1.37,.179,.11,.11],[1.4,.17,.095,.1],[1.43,.132,.07,.085],[1.455,.08,.056,.066],[1.48,.06,.05,.052]];
  const TF=[[.8,.158,.1,.12],[.86,.179,.1,.136],[.92,.176,.096,.126],[.98,.16,.09,.106],[1.04,.139,.088,.092],[1.1,.131,.09,.09],[1.16,.137,.095,.095],[1.22,.147,.104,.1],[1.28,.154,.108,.1],[1.33,.157,.104,.1],[1.37,.155,.098,.098],[1.4,.147,.086,.09],[1.43,.116,.066,.078],[1.455,.074,.05,.06],[1.48,.055,.046,.048]];
  const TK=[[.95,'hips'],[1.07,'spine'],[1.22,'chest'],[1.44,'chest'],[1.54,'head']];
  const tbump=(y,cl)=>(a,X,Z)=>{let v=0;const fz=Z>0,ax=Math.abs(X);
    if(fz){if(f)v+=Math.max(gau(ax,y,0,.083,1.275,0,.05),gau(ax,y,0,.072,1.245,0,.045)*.9)*.042*(cl?.9:1);else v+=gau(ax,y,0,.072,1.305,0,.06)*.012;v+=gau(X,y,0,0,1.0,0,.09)*.012*(fat-.9)*3}
    else{v+=gau(ax,y,0,.08,1.33,0,.06)*.008;v+=gau(ax,y,0,.072,.865,0,.07)*(f?.03:.022);v-=gau(X,y,0,0,1.15,0,.02)*.005*(cl?.3:1)}
    if(cl)v+=Math.sin(a*9+y*60)*.0012;return v};
  const seg=lo?12:26,rings=[];const tbl=f?TF:TM;
  tbl.forEach((q,k)=>{const y=q[0],neck=k>=13,w=wy(y,TK),cloth=!neck;let col=y<.965?(d.dress?T:P_):neck?(k===13?T:S):tc(y);
    const R=(yy,m,c,o)=>Object.assign({x:0,y:yy,rx:q[1]*fat*m,rf:q[2]*fat*m*(yy<1.12&&yy>.94?Math.sqrt(fat):1),rb:q[3]*fat*m,n:neck?2:2.35,w,c,bump:tbump(yy,cloth)},o||{});
    if(k===3&&!d.dress){rings.push(R(y-.012,1.01,P_));rings.push(R(y-.012,1.035,belt,{skip:true}));rings.push(R(y+.014,1.035,belt));rings.push(R(y+.012,1.07,tc(y),{skip:true}));return}
    if(k===14)rings.push(R(1.468,.86,S,{skip:true}));
    rings.push(R(y,neck?1:1.035,col))});
  b.tube(rings,seg);
  // neck
  b.tube([{x:0,y:1.45,rx:.058,rz:.056,z:.0,w:[['chest',.5],['head',.5]],c:S},{x:0,y:1.5,rx:.053,rz:.054,z:.006,w:[['chest',.15],['head',.85]],c:S,bump:(a,X,Z)=>!f&&Z>0?gau(X,0,0,0,0,0,.012)*.006:0},{x:0,y:1.56,rx:.052,rz:.056,z:.012,w:HW,c:S},{x:0,y:1.6,rx:.05,rz:.055,z:.012,w:HW,c:S}],lo?10:16);
  b.tube([{x:0,y:1.452,rx:.085,rz:.075,w:[['chest',.8],['head',.2]],c:dk},{x:0,y:1.482,rx:.066,rz:.064,w:[['chest',.6],['head',.4]],c:dk}],lo?10:16);
  /* legs */
  const LM=[[.06,.036,.04,.04],[.1,.034,.035,.036],[.16,.039,.038,.044],[.24,.049,.044,.058],[.31,.056,.047,.066],[.37,.054,.046,.06],[.43,.05,.047,.05],[.47,.048,.05,.046],[.51,.052,.054,.05],[.56,.06,.062,.056],[.64,.07,.07,.068],[.72,.078,.078,.077],[.8,.086,.084,.088],[.86,.09,.085,.097],[.92,.088,.08,.1]];
  for(const s of[1,-1]){const L=s>0?'L':'R',th='t'+L,shn='s'+L,ft='o'+L,sc=f?.96:1,lg=d.legs==='shorts'?.56:d.legs==='skirt'||d.dress?2:-1,loose=d.legs==='pants'?1.1:1;
    const KW=[[.07,ft],[.12,shn],[.45,shn],[.53,th],[.8,th],[.92,'hips']];const rg=[];
    LM.forEach((r,k)=>{const y=r[0],cl=y>lg,m=cl?loose*(k<3&&d.legs==='pants'?1.2:1.03):1,top=f&&y>.6?1.05:1,x=s*(y>.47?lerp(.084,.09,(y-.47)/.45):lerp(.092,.084,y/.47));
      const o={x,y,rx:r[1]*sc*m*top*Math.sqrt(fat),rf:r[2]*sc*m*Math.sqrt(fat),rb:r[3]*sc*m*top*Math.sqrt(fat),w:wy(y,KW),c:cl?P_:S,bump:cl?fold(y<.2?.004:.0015,6):(a,X,Z)=>Z<0&&y>.2&&y<.42?-X*s*.06:0};
      if(k&&rg[rg.length-1].c===S&&cl){rg.push(Object.assign({},o,{y:y-.03,c:S,rx:r[1]*sc,rf:r[2]*sc,rb:r[3]*sc,bump:null}));rg.push(Object.assign({},o,{y:y-.035,skip:true,rx:o.rx*1.08,rf:o.rf*1.08,rb:o.rb*1.08}))}rg.push(o)});
    b.tube(rg,lo?9:16,false,true);
    // shoe: heel, vamp, toe box, sole
    const fw=[[ft,1]],fx=.094*s;b.ball(fx,.055,.042,.046,.052,.13,K,fw,lo?10:16,lo?6:9,(X,Y,Z)=>[X*(Z>0?1.06:.96),Y<-.024?-.036:Y*(Z>.05?.62:1.1)-(Z>.08?(Z-.08)*.35:0),Z]);
    b.ball(fx,.017,.042,.051,.017,.138,tg(C(d.shoe&&d.shoe.r>.7?'#d9d6cf':'#2a2624'),0),fw,lo?10:16,4);
    b.ball(fx,.088,-.012,.043,.045,.052,K,fw,lo?8:12,5);
  }
  if(d.legs==='skirt'||d.dress){const c=d.dress?T:P_;b.tube([[.5,.215,.2,.5],[.6,.2,.185,.45],[.72,.186,.164,.32],[.84,.176,.14,.15],[.97,.158,.12,0]].map(q=>({x:0,y:q[0],rx:q[1],rz:q[2],w:q[3]?[['hips',1-q[3]*1.2],['tL',q[3]*.6],['tR',q[3]*.6]]:[['hips',1]],c,bump:fold(.006,7)})),lo?14:26)}
  /* arms: deltoid, biceps, forearm mass, tapered wrist */
  const AM=[[.87,.024,.03,.027],[.9,.027,.033,.03],[.95,.033,.036,.034],[1,.039,.04,.038],[1.05,.043,.042,.041],[1.09,.042,.04,.04],[1.12,.039,.037,.038],[1.15,.04,.04,.042],[1.2,.044,.048,.046],[1.26,.047,.05,.048],[1.31,.051,.05,.052],[1.35,.057,.054,.056],[1.385,.058,.056,.058],[1.412,.048,.05,.052],[1.43,.028,.034,.034]];
  for(const s of[1,-1]){const L=s>0?'L':'R',u='u'+L,fo='f'+L,h='h'+L,m=f?.85:1,slv=d.sleeve==='long'?0:d.sleeve==='none'?9:1.2;
    const KW=[[.86,h],[.9,fo],[1.1,fo],[1.17,u],[1.38,u],[1.45,'chest']];const rg=[];
    AM.forEach((r,k)=>{const y=r[0],cl=y>slv,mm=m*(cl?1.12:1),o={x:s*(y>1.35?lerp(.189,.166,(y-1.35)/.08):lerp(.212,.189,(y-.85)/.5)),y,rx:r[1]*mm,rf:r[2]*mm,rb:r[3]*mm,w:wy(y,KW),c:cl?T:S,bump:cl?fold(y>1.08&&y<1.18?.003:.0012,5):null};
      if(k&&rg[rg.length-1].c===S&&cl){rg.push(Object.assign({},o,{y:y-.02,c:S,rx:r[1]*m,rf:r[2]*m,rb:r[3]*m,bump:null}));rg.push(Object.assign({},o,{y:y-.025,skip:true,rx:o.rx*1.1,rf:o.rf*1.1,rb:o.rb*1.1}))}rg.push(o)});
    b.tube(rg,lo?9:16,true,true);
    // hand: palm + jointed fingers curled toward the palm + thumb
    const hw=[[h,1]],hx=.214*s,hs=f?.9:1;
    b.ball(hx,.818,.004,.017*hs,.042*hs,.039*hs,S,hw,lo?8:14,lo?6:9,(X,Y,Z)=>[X*(Y<0?.9:1),Y,Z*(Y>.02?.82:1)]);
    if(lo){b.ball(hx-.004*s,.76,.0,.016*hs,.04*hs,.034*hs,S,hw,8,6);b.ball(hx-.012*s,.8,.036,.011,.03,.011,S,hw,6,5)}
    else{const FL=[.056,.068,.074,.069],FR=[.0072,.0078,.0082,.008];
      for(let k=0;k<4;k++){const z0=(-.025+k*.0165)*hs,len=FL[k]*hs,pts=[];let p=[hx-.002*s,.778*hs+.818*(1-hs),z0],dir=[0,-1,0];const segs=[.45,.3,.25],cu=[.25,.4,.35];pts.push(p.slice());
        for(let q=0;q<3;q++){const a=cu[q];dir=v3n([dir[0]*Math.cos(a)-s*Math.sin(a)*Math.abs(dir[1]),dir[1]*Math.cos(a),dir[2]])||dir;for(let e=1;e<=2;e++){p=[p[0]+dir[0]*len*segs[q]/2,p[1]+dir[1]*len*segs[q]/2,p[2]+dir[2]*len*segs[q]/2];pts.push(p.slice())}}
        b.path(pts,t=>FR[k]*hs*(1-t*.25),S,hw,7,true)}
      const tp=[[hx-.006*s,.812,.026*hs]];let p=tp[0].slice();const td=v3n([-s*.45,-.75,.45]);for(let e=1;e<=4;e++){const a=e*.12;p=[p[0]+td[0]*.014-s*a*.006,p[1]+td[1]*.014,p[2]+td[2]*.014];tp.push(p.slice())}b.path(tp,t=>.0098*hs*(1-t*.25),S,hw,7,true)}
  }
  /* head */
  const fi=((d.face|0)%6)*2+(f?1:0),P=FACES[fi],NU=lo?30:84,NV=lo?22:60,HM=headMesh(P,fi,NU,NV);
  const lipT=d.skin.clone().lerp(C(f?'#b44a50':'#a25450'),f?.55:.42),blush=C('#c4574d'),hairC=d.hair||C('#222'),stub=!f&&d.stub;
  const skinAt=(x,y,z)=>{const ax=Math.abs(x);let c=d.skin.clone();
    const zl=z+x*x*11,lip=Math.max(sm(.0035,-.0005,sdE(x,y,zl,0,-.0562,.0868,.0226,.0066,.0106)),sm(.0035,-.0005,sdE(x,y,zl,0,-.0682,.0838,.0204,.0074,.0102)));
    c.lerp(blush,.06*gau(ax,y,z,.046,-.03,.07,.026)+.05*gau(x,y,z,0,-.03,.11,.014)+.04*gau(ax,y,0,.072,-.01,0,.03));
    c.multiplyScalar(1-.12*gau(ax,y,z,.032,.004,.088,.016));
    if(stub)c.lerp(hairC,.32*sm(-.03,-.045,y)*sm(-.03,.0,z)*(1-lip)*(1-gau(x,y,z,0,-.045,.1,.012)));
    if(stub)c.lerp(hairC,.25*gau(x,y,z,0,-.049,.098,.012));
    c.lerp(lipT,lip);return tg(c,1)};
  const hb=(p)=>[p[0]+HC[0],p[1]+HC[1],p[2]+HC[2]];
  const aoAt=(p,n)=>{let o=0,w=1;for(const t of[.004,.009,.016,.026]){o+=w*Math.max(0,t-hSDF(P,p[0]+n[0]*t,p[1]+n[1]*t,p[2]+n[2]*t))/t;w*=.6}return clamp(1-o*.42,.35,1)};
  const skinAO=(p,n)=>{const c=skinAt(...p),a=aoAt(p,n);c.r*=a;c.g*=a*a*.15+a*.85;c.b*=a*a*.25+a*.75;c.grp=1;return c};
  {const{G,N,top,NU:nu,NV:nv}=HM,ids=[];const tid=b.v(...hb(top),skinAt(...top),HW,.5,0);const{N:NN}=HM;
    for(let j=0;j<nv;j++){ids.push([]);for(let i=0;i<nu;i++){const p=G[j][i];ids[j].push(b.v(...hb(p),lo?skinAt(...p):skinAO(p,NN[j][i]),HW,i/nu*12,j/nv*8))}}
    for(let i=0;i<nu;i++)b.t(tid,ids[0][i],ids[0][(i+1)%nu]);
    for(let j=0;j<nv-1;j++)for(let i=0;i<nu;i++){const n=(i+1)%nu;b.t(ids[j][i],ids[j+1][i],ids[j][n]);b.t(ids[j][n],ids[j+1][i],ids[j+1][n])}}
  // ears
  for(const s of[1,-1]){const ex=s*.0735,ey=-.008+HC[1],ez=-.012+HC[2];b.ball(ex+s*.006,ey,ez,.008,.029,.018,S,HW,lo?8:12,lo?6:9,(X,Y,Z)=>[X+s*Math.max(0,-Z)*.25,Y,Z*(Y<-.012?.75:1)-Y*.18]);
    if(!lo){const rim=[];for(let k=0;k<=10;k++){const a=-.6+k/10*3.6;rim.push([ex+s*(.012+.002*Math.sin(a)),ey+Math.cos(a)*.027,ez-Math.sin(a)*.017-Math.cos(a)*.004])}b.path(rim,t=>.0042*(1-t*.3),S,HW,6,true);
      b.ball(ex+s*.012,ey-.002,ez+.001,.004,.011,.008,sh(S,.72,1),HW,8,5)}}
  // eyes (own bones) + lids that blink (morph)
  const eyeC=C(d.eye||'#3a2a18');
  for(const s of[1,-1]){const L=s>0?'eL':'eR',cx=s*.032,cy=.0105,cz=.0765,R=.0121,ew=[[L,1]];
    if(!lo){const NR=18,NM=20,ids=[];for(let q=0;q<=NR;q++){const al=q/NR*PI;ids.push([]);for(let k=0;k<NM;k++){const be=k/NM*2*PI,x=Math.sin(al)*Math.cos(be),y=Math.sin(al)*Math.sin(be),z=Math.cos(al);
        let c;if(al<.2)c=C('#050403');else if(al<.5){const v=.75+.35*Math.sin(be*7+q)*(al-.2)/.3;c=eyeC.clone().multiplyScalar(al<.26?.7:al>.45?.55:v)}else{c=C('#ece6de').lerp(C('#d9a19a'),sm(1.2,1.9,al)*.35*(Math.abs(Math.cos(be))))}
        ids[q].push(b.v(HC[0]+cx+x*R,HC[1]+cy+y*R,HC[2]+cz+z*R*(al<.5?1.02:1),tg(c,3),ew))}}
      for(let q=0;q<NR;q++)for(let k=0;k<NM;k++){const n=(k+1)%NM;b.t(ids[q][k],ids[q+1][k],ids[q][n]);b.t(ids[q][n],ids[q+1][k],ids[q+1][n])}}
    // lids: spherical caps just outside the eyeball, edge elevation shapes an almond opening
    const LR=R+.0011,eU=az=>.37*(1-(az/1.12)**2)-.02,eD=az=>-.33*(1-(az/1.12)**2)-.03,lidC=sh(S,.94,1),NA=lo?6:14;
    const lid=(upper)=>{const ids=[];for(let a=0;a<=NA;a++){const az=-1.45+a/NA*2.9;ids.push([]);for(let r=0;r<=4;r++){const t=r/4,eo=upper?lerp(1.05,eU(az),t):lerp(-1.0,eD(az),t),ec=upper?lerp(1.05,eD(az)+.012,t):lerp(-1.0,eD(az),t),
        P0=[Math.sin(az)*Math.cos(eo),Math.sin(eo),Math.cos(az)*Math.cos(eo)],P1=[Math.sin(az)*Math.cos(ec),Math.sin(ec),Math.cos(az)*Math.cos(ec)],rr=LR+(r===4?.0004:0);
        ids[a].push(b.v(HC[0]+cx+s*0+P0[0]*rr,HC[1]+cy+P0[1]*rr,HC[2]+cz+P0[2]*rr,r===4?sh(lidC,.85,1):lidC,HW,0,0,[(P1[0]-P0[0])*rr,(P1[1]-P0[1])*rr,(P1[2]-P0[2])*rr]))}}
      for(let a=0;a<NA;a++)for(let r=0;r<4;r++){const A=ids[a][r],B_=ids[a+1][r],C_=ids[a+1][r+1],D=ids[a][r+1];upper?(b.t(A,C_,B_),b.t(A,D,C_)):(b.t(A,B_,C_),b.t(A,C_,D))}
      if(upper&&!lo){// lashes
        const pts=[];for(let a=0;a<=10;a++){const az=-1.08+a/10*2.16,e=eU(az),ec=eD(az)+.012,o=[Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e)],oc=[Math.sin(az)*Math.cos(ec),Math.sin(ec),Math.cos(az)*Math.cos(ec)];pts.push([HC[0]+cx+o[0]*(LR+.0016),HC[1]+cy+o[1]*(LR+.0016),HC[2]+cz+o[2]*(LR+.0016),[0,1,.6],.0,oc])}
        const lc=tg(C('#120d0a'),2),n=pts.length,idx=[];for(let i=0;i<n;i++){const p=pts[i],oc=p[5],mo=[HC[0]+cx+oc[0]*(LR+.0016)-p[0],HC[1]+cy+oc[1]*(LR+.0016)-p[1],HC[2]+cz+oc[2]*(LR+.0016)-p[2]];
          idx.push(b.v(p[0],p[1],p[2],lc,HW,i/n*.6,.46,mo),b.v(p[0]+0,p[1]+.0016,p[2]+.0022,lc,HW,i/n*.6+.02,.2,[mo[0],mo[1]-.004,mo[2]]))}
        for(let i=0;i<n-1;i++){const a=idx[2*i],bb=idx[2*i+1],c=idx[2*i+2],dd=idx[2*i+3];b.t(a,c,bb);b.t(bb,c,dd)}}};
    lid(true);lid(false);
    // eyebrow: hair card following the brow ridge
    if(!lo&&d.style!=='hood'){const pts=[];for(let k=0;k<=8;k++){const t=k/8,x=s*(.017+.034*t),y=.026+.009*Math.sin(t*2.7)-.004*t,p=hPt(P,x,y,.09),n=v3n(v3sub(p,HO));pts.push([HC[0]+p[0]+n[0]*.0012,HC[1]+p[1]+n[1]*.0012,HC[2]+p[2]+n[2]*.0012,[0,1,0],t*.4])}
      b.card(pts,t=>(f?.0055:.0075)*(1-t*.55),tg(hairC.clone().multiplyScalar(.85),2),HW,.48,.28)}
  }
  /* hair */
  const hairTh=(p)=>{const back=sm(.03,-.075,p[2]);let th=lerp(f?.078:.086,-.072,back)-(f?0:.012*sm(.03,.06,Math.abs(p[0]))*sm(.0,.06,p[2]));if(Math.abs(p[0])>.05)th=Math.max(th,lerp(th,.018,sm(.05,.064,Math.abs(p[0]))*sm(-.06,-.035,p[2])*sm(.06,.035,p[2])));return th},hairCov=p=>sm(-.006,.004,p[1]-hairTh(p)),hairTop=p=>hairCov(p)>.5;
  if(d.style!=='bald'&&d.style!=='hood'){const{G,N,top,NU:nu,NV:nv}=HM,long=d.style==='long'||d.style==='pony'||d.style==='bun',thick=d.style==='curly'?.016:long?.009:.006,vol=(y,p)=>thick*(.45+.55*sm(.0,.09,y))+(y>.06?(long?.004:.007)*sm(.06,.11,y):0);
    const ids=[];const tn=v3n(v3sub(top,HO));const tid=b.v(...hb([top[0]+tn[0]*vol(top[1]),top[1]+tn[1]*vol(top[1]),top[2]+tn[2]*vol(top[1])]),H,HW,.5,.53);
    for(let j=0;j<nv;j++){ids.push([]);for(let i=0;i<nu;i++){const p=G[j][i],n=N[j][i],cv=hairCov(p),o=.0012+vol(p[1])*Math.sqrt(cv);ids[j].push(cv>.002?b.v(...hb([p[0]+n[0]*o,p[1]+n[1]*o,p[2]+n[2]*o]),H,HW,i/nu*5,cv<.999?lerp(.06,.5,cv):.53+j/nv*.42):-1)}}
    for(let i=0;i<nu;i++){const a=ids[0][i],c=ids[0][(i+1)%nu];if(a>=0&&c>=0)b.t(tid,a,c)}
    for(let j=0;j<nv-1;j++)for(let i=0;i<nu;i++){const n=(i+1)%nu,A=ids[j][i],B_=ids[j][n],C_=ids[j+1][i],D=ids[j+1][n];if(A>=0&&B_>=0&&C_>=0)b.t(A,C_,B_);if(B_>=0&&D>=0&&C_>=0)b.t(B_,C_,D)}
    // fringe cards along the hairline and tufts for volume
    if(!lo&&(long||d.style==='curly')){const rnd2=(()=>{let s=(d.face|0)*31+7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();const tuft=long?90:70;
      for(let k=0;k<tuft;k++){const th=rnd2()*2*PI,ph=rnd2()*1.75,dir=[Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)],p=hRay(P,...dir);if(!hairTop(p))continue;const n=v3n(v3sub(p,HO)),root=[p[0]+n[0]*vol(p[1])*.6,p[1]+n[1]*vol(p[1])*.6,p[2]+n[2]*vol(p[1])*.6];
        let comb=v3n([n[0]*.3,-1+(p[2]>.03?.4:0),n[2]*.3+(p[2]>.04?.6:-.2)])||[0,-1,0];comb=v3n(v3sub(comb,[n[0]*(comb[0]*n[0]+comb[1]*n[1]+comb[2]*n[2]),n[1]*(comb[0]*n[0]+comb[1]*n[1]+comb[2]*n[2]),n[2]*(comb[0]*n[0]+comb[1]*n[1]+comb[2]*n[2])]))||[0,-1,0];
        const len=(d.style==='curly'?.03:long?.05:.028)*(.7+rnd2()*.5),side=v3n(v3x(n,comb))||[1,0,0],pts=[];for(let e=0;e<=3;e++){const t=e/3,o=vol(p[1])*(.6+t*.9);pts.push([HC[0]+root[0]+comb[0]*len*t+n[0]*o*t,HC[1]+root[1]+comb[1]*len*t+n[1]*o*t,HC[2]+root[2]+comb[2]*len*t+n[2]*o*t,side,rnd2()*.8])}
        b.card(pts,t=>.026*(1-t*.4),sh(H,.9+rnd2()*.25,2),HW,.49,.02)}}
    if(d.style==='long'){// hanging hair: cards that follow the skull then fall with gravity
      const n=lo?14:44;for(let k=0;k<n;k++){const a=-PI*.5+k/(n-1)*PI,ox=Math.sin(a),oz=-Math.cos(a),p=hRay(P,ox*.95,.3,oz*.95),len=.24+.04*Math.cos(a*3),pts=[];const side=[Math.cos(a),0,Math.sin(a)];
        for(let e=0;e<=7;e++){const t=e/7,yy=p[1]-t*len,out=.01+t*.02+Math.max(0,.07-Math.abs(oz)*.07)*t,x=p[0]+ox*out,z=Math.min(p[2]+oz*out,yy<-.1?-.02+oz*.08:9);pts.push([HC[0]+x,HC[1]+yy,HC[2]+z,side,k/n*3])}
        b.card(pts,t=>.06*(1-t*.3),sh(H,.85+(k%3)*.1,2),y=>y>1.5?HW:[['chest',sm(1.5,1.38,y)],['head',1-sm(1.5,1.38,y)]],.49,.01)}}
    if(d.style==='bun')b.ball(0,1.735,-.105,.052,.05,.05,H,HW,lo?8:14,lo?6:9);
    if(d.style==='pony'){b.ball(0,1.69,-.118,.032,.032,.032,H,HW,10,7);if(!lo)for(let k=0;k<10;k++){const a=k/10*2*PI,pts=[];for(let e=0;e<=6;e++){const t=e/6;pts.push([Math.cos(a)*.012*(1-t*.5),1.69-t*.2,-.13-t*.03+Math.sin(a)*.012,[Math.sin(a),0,-Math.cos(a)],k*.3])}b.card(pts,t=>.035*(1-t*.5),sh(H,.9+(k%2)*.15,2),y=>y>1.52?HW:[['chest',.4],['head',.6]],.49,.01)}else b.ball(0,1.59,-.14,.03,.095,.028,H,HW,8,7)}
    if(d.style==='curly')for(let k=0;k<(lo?10:30);k++){const a=k*2.4,y=1-k/30*1.1,q=Math.sqrt(Math.max(0,1-y*y));if(Math.sin(a)*q>.55&&y<.6)continue;b.ball(Math.cos(a)*q*.086,1.665+y*.093,-.012+Math.sin(a)*q*.098,.03,.028,.03,sh(H,k%3?1:1.15,2),HW,lo?6:9,lo?4:6)}
  }
  if(d.beard){const{G,N,NU:nu,NV:nv}=HM,ids=[];for(let j=0;j<nv;j++){ids.push([]);for(let i=0;i<nu;i++){const p=G[j][i],n=N[j][i],inn=p[1]<-.028&&p[2]>-.035&&!(Math.abs(p[0])<.024&&p[1]>-.078&&p[1]<-.05&&p[2]>.07);ids[j].push(inn?b.v(...hb([p[0]+n[0]*.0045,p[1]+n[1]*.0045,p[2]+n[2]*.0045]),H,HW,i/nu*3,j/nv*.45):-1)}}
    for(let j=0;j<nv-1;j++)for(let i=0;i<nu;i++){const n=(i+1)%nu,A=ids[j][i],B_=ids[j][n],C_=ids[j+1][i],D=ids[j+1][n];if(A>=0&&B_>=0&&C_>=0)b.t(A,C_,B_);if(B_>=0&&D>=0&&C_>=0)b.t(B_,C_,D)}}
  /* headwear & accessories */
  if(d.hat==='cap'||d.hat==='police'){const c=tg(d.hatC||C('#22303c'),0);b.shell(0,1.668,-.006,.098,.11,.116,c,HW,1.02,1.4,22,7);b.ball(0,1.694,.122,.074,.008,.074,sh(c,.8,0),HW,14,5,(X,Y,Z)=>[X,Y-Math.abs(X)*.2,Z]);if(d.hat==='police'){b.ball(0,1.752,-.005,.114,.022,.124,c,HW,16,5);b.ball(0,1.715,.11,.016,.02,.008,tg(C('#e8c34a'),3),HW,8,5)}}
  if(d.hat==='kippa')b.shell(0,1.664,-.016,.093,.113,.113,tg(d.hatC||C('#20313a'),0),HW,.5,.75,16,4);
  if(d.hat==='sun'){const c=tg(C('#e6cf98'),0);b.shell(0,1.664,-.006,.1,.117,.116,c,HW,1.15,1.35,20,6);b.ball(0,1.704,0,.2,.012,.2,c,HW,20,4)}
  if(d.style==='hood'){b.shell(0,1.645,-.014,.106,.124,.124,T,HW,1.0,2.2,22,8);b.tube([{x:0,y:1.46,rx:.1,rz:.1,w:[['chest',.7],['head',.3]],c:T},{x:0,y:1.55,rx:.095,rz:.1,z:-.02,w:HW,c:T}],16)}
  if(d.mask)b.ball(0,1.575,.022,.074,.052,.084,tg(C('#8c1f2c'),0),HW,14,8);
  if(d.glasses){const lc=tg(d.glasses==='sun'?C('#0d1114'):C('#9fb4bd'),3),fr=tg(C('#15191c'),0);for(const s of[1,-1]){b.ball(.033*s,1.643,.101,.022,.017,.004,lc,HW,12,5);b.ball(.033*s,1.643,.1,.024,.019,.003,fr,HW,12,4)}b.ball(0,1.648,.101,.012,.003,.004,fr,HW,6,4);for(const s of[1,-1])b.ball(.074*s,1.648,.048,.003,.003,.055,fr,HW,6,4)}
  if(d.bag){const c=tg(d.bag,0);b.ball(0,1.24,-.172,.13,.17,.085,c,[['chest',1]],14,9,(X,Y,Z)=>[clamp(X*1.2,-.12,.12),clamp(Y*1.15,-.16,.16),Z]);for(const s of[1,-1])b.ball(s*.11,1.31,.1,.02,.12,.016,sh(c,.8,0),[['chest',1]],8,6)}
  if(d.vest){const c=tg(d.vest,0);b.tube([[1.0,.176,.13],[1.1,.177,.132],[1.22,.192,.142],[1.34,.2,.138],[1.4,.166,.114]].map((q,k)=>({x:0,y:q[0],rx:q[1],rz:q[2],w:wy(q[0],TK),c,n:2.4})),22);b.ball(.085,1.31,.138,.022,.026,.008,tg(C('#e8c34a'),3),[['chest',1]],8,5)}
  if(d.holster){const c=tg(C('#15181b'),0);b.ball(-.185,.86,.0,.03,.08,.05,c,[['hips',.6],['tR',.4]],8,6);b.ball(.175,.94,.06,.03,.03,.03,c,[['hips',1]],8,5)}
  if(d.apron)b.tube([[.6,.17,.15],[.8,.178,.14],[.97,.176,.13]].map((q,k)=>({x:0,y:q[0],rx:q[1]*.9,rz:q[2]*1.04,z:.012,w:k?[['hips',1]]:[['hips',.6],['tL',.2],['tR',.2]],c:T2})),18);
  return b.geo();
}
