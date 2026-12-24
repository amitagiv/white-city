/* ---------- v148: street cats ----------
   One modelled cat (tools/models/cat.py -> ext/catgeo.js, 21 bones) drawn for every cat at once: the bone matrices of all cats sit in one small float
   texture, so the whole gang is one or two draw calls. Coats are painted in the shader from the rest position (tabby, ginger, black and white, calico,
   grey, black, cream); near cats on PC get 10 fur shells. Legs are planted with two-bone IK in the side plane (elbow back, knee forward, hock).
   CATS keeps ~12 (PC) / 5 (phones) alive round the player on real spots: beside bins, on garden walls, under parked cars, on bus-stop benches, by gates.
   They sit, groom, loaf, stretch, walk about, run from people, cars and the horn, and come back later. Debug __CATS */
/*@include src/ext/catgeo.js*/
const CATR=(()=>{
  const u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),NB=CATG.bones.length,ID={};CATG.bones.forEach((b,i)=>ID[b[0]]=i);const PV=CATG.bones.map(b=>b.slice(2)),PA=CATG.bones.map(b=>b[1]);
  const MAX=24,W=NB*3+1,bd=new Float32Array(W*MAX*4),bt=new THREE.DataTexture(bd,W,MAX,THREE.RGBAFormat,THREE.FloatType);bt.minFilter=bt.magFilter=THREE.NearestFilter;bt.needsUpdate=true;
  const geo=k=>{const q=CATG[k],p=new Int16Array(u8(q.p).buffer),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]/60000;const n=new Int8Array(u8(q.n).buffer),c=P.length/3,N=new Float32Array(P.length),R=new Float32Array(c),A=new Float32Array(c).fill(1);
    for(let i=0;i<c;i++){N[i*3]=n[i*4]/127;N[i*3+1]=n[i*4+1]/127;N[i*3+2]=n[i*4+2]/127;R[i]=Math.round(n[i*4+3]/127*4)}
    // hollows (ear, belly, between the legs) are a little darker
    for(let i=0;i<c;i++){const y=P[i*3+1],ny=N[i*3+1];A[i]=clamp(.80+.2*ny+(y<.17&&Math.abs(P[i*3])<.03?-.14:0),.5,1)}
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aB',new THREE.BufferAttribute(new Float32Array(u8(q.b)),4));
    const w=u8(q.w),wf=new Float32Array(w.length);for(let i=0;i<w.length;i++)wf[i]=w[i]/255;g.setAttribute('aW',new THREE.BufferAttribute(wf,4));g.setAttribute('aR',new THREE.BufferAttribute(R,1));g.setAttribute('aA',new THREE.BufferAttribute(A,1));g.setIndex(new THREE.BufferAttribute(new Uint16Array(u8(q.i).buffer),1));
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);return g};
  const VH=`attribute vec4 aB,aW;attribute float aR,aA;attribute vec2 aK;attribute vec3 aC,aD;attribute vec4 aP;uniform sampler2D uBT;varying vec3 vRs,vC1,vC2;varying vec4 vPt;varying vec3 vMs;
mat4 cB(float b){int x=int(b+.5)*3,y=int(aK.x+.5);vec4 a=texelFetch(uBT,ivec2(x,y),0),c=texelFetch(uBT,ivec2(x+1,y),0),d=texelFetch(uBT,ivec2(x+2,y),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
`,VM='mat4 cM=cB(aB.x)*aW.x+cB(aB.y)*aW.y+cB(aB.z)*aW.z+cB(aB.w)*aW.w;\n';
  const mk_=()=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.86,metalness:0});m.extensions={derivatives:true};m.onBeforeCompile=s=>{s.uniforms.uBT={value:bt};
      s.vertexShader=VH+s.vertexShader.replace('#include <beginnormal_vertex>',VM+'vec3 objectNormal=normalize(mat3(cM)*normal);')
        .replace('#include <begin_vertex>',`float hd=smoothstep(.20,.235,position.z)*step(.255,position.y),tl=smoothstep(-.17,-.23,position.z)*step(.15,position.y),lg=1.-smoothstep(.09,.16,position.y);
 float ln=mix(mix(mix(.0105,.0165,tl),.0045,lg),.0032,hd)*(aR>.5?0.:1.);if(position.y<.02)ln*=.3;vec3 fl=normalize(vec3(0.,-.55-lg*2.,hd>.5?-1.:-1.2*(1.-lg)));vec3 rp=position+(normal*(1.-aK.y*.35)+fl*aK.y*.62)*ln*aK.y;if(aR>1.5&&aK.y>0.)rp=vec3(0.);
 vec3 transformed=(cM*vec4(rp,1.)).xyz;vRs=position;vC1=aC;vC2=aD;vPt=aP;vMs=vec3(aR,aA,aK.y);`);
      s.fragmentShader=`varying vec3 vRs,vC1,vC2;varying vec4 vPt;varying vec3 vMs;
float ch(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <map_fragment>',`vec3 R=vRs;float sd=vPt.w,ax=abs(R.x);float hd=smoothstep(.195,.225,R.z)*smoothstep(.245,.262,R.y),tl=smoothstep(-.165,-.2,R.z)*step(.15,R.y),lg=1.-smoothstep(.10,.17,R.y);float shn=1.,wet=0.;vec3 col;
 float px=length(fwidth(R)),fd=1.-smoothstep(.0006,.0024,px);
 if(vMs.x>1.5)col=vec3(.85);
 else if(vMs.x>.5){vec3 c=vec3(sign(R.x)*.0182,.2995,.2425);vec2 e=(R.xy-c.xy)/.0096;e.x-=sign(R.x)*.10;float r=length(e);vec3 ir=mix(vec3(.42,.50,.10),vec3(.62,.36,.05),step(.5,fract(sd*7.3)));ir*=.65+.7*smoothstep(.2,.8,r)*.6+.25*cn(vec3(atan(e.y,e.x)*6.,r*3.,0.));
  float pu=length(vec2(e.x/.20,e.y/.62));col=mix(vec3(.004),ir,smoothstep(.85,1.1,pu));col=mix(col,vec3(.01),smoothstep(.74,.86,r));col+=vec3(1.)*(1.-smoothstep(.07,.14,length(e-vec2(-.22,.34))));wet=1.;}
 else{
  vec3 w=vec3(cn(R*38.+sd*9.),cn(R*38.+sd*9.+7.),cn(R*38.+sd*9.+13.))-.5;float st;
  float bs=sin((R.z*1.+w.x*.030+(R.y-.2)*.10)*250.)*.5+.5;                      // flank stripes
  float ls=sin((R.y+w.y*.012)*230.)*.5+.5,ts=sin((R.z+w.x*.004)*175.)*.5+.5;   // leg and tail rings
  float hs=sin((ax+w.x*.004)*620.)*.5+.5;                                        // forehead lines
  st=mix(mix(smoothstep(.52,.80,bs)*smoothstep(.150,.185,R.y+w.y*.03),smoothstep(.55,.8,ls)*.8,lg),smoothstep(.45,.7,ts),tl);
  float ck=smoothstep(.62,.85,sin((R.y*.9-ax*.25+w.y*.006)*420.)*.5+.5)*smoothstep(.018,.026,ax)*step(R.y,.300);
  st=mix(st,max(smoothstep(.55,.8,hs)*smoothstep(.306,.318,R.y)*(1.-smoothstep(.02,.028,ax)),ck),hd);st=max(st,smoothstep(-.405,-.425,R.z));st=max(st,(1.-smoothstep(.006,.014,ax+w.x*.01))*smoothstep(.235,.25,R.y+.0)*(1.-hd)*.8);
  col=mix(vC1,vC2,st*vPt.x);
  col*=mix(1.,1.28,(1.-smoothstep(.14,.18,R.y))*(1.-lg)*vPt.x);                  // paler belly
  if(vPt.z>0.){float a=cn(R*17.+sd*31.),b=cn(R*15.+sd*17.+5.);col=mix(vec3(.80,.76,.70),vC1,smoothstep(.50,.53,a+w.x*.08));col=mix(col,vC2,smoothstep(.56,.59,b+w.y*.08)*step(.12,R.y));}
  float wh=vPt.y;if(wh>0.){float m=max(smoothstep(.0,.012,(.045+.115*wh)-R.y+w.x*.02),smoothstep(.0,.01,.012+.03*wh-ax+w.y*.012)*smoothstep(.05,.09,R.z)*(1.-smoothstep(.245,.262,R.y)));
    m=max(m,hd*smoothstep(0.,.003,.004+.016*wh*clamp((.330-R.y)/.045,0.,1.4)-ax*step(.285,R.y)+w.x*.003)*step(.262,R.y));m=max(m,hd*smoothstep(.0,.004,.289-R.y)*smoothstep(.225,.24,R.z));col=mix(col,vec3(.80,.77,.72),m*step(.02,wh));}
  float mz=smoothstep(.252,.262,R.z)*step(R.y,.2865);col=mix(col,vec3(.78,.74,.68),max(mz,smoothstep(.243,.25,R.z)*step(R.y,.277))*.75*step(.01,vPt.x+vPt.z));   // white muzzle on striped cats
  float ey=length(vec2(ax-.0190,(R.y-.2995)*1.15));if(R.z>.232)col=mix(col,mix(col*1.5+.03,vec3(.02),smoothstep(.0142,.0118,ey)),smoothstep(.0185,.0150,ey));   // pale ring, black lid
  float ns=length(vec2(ax*.95,(R.y-.2915)*1.25+ax*.35));if(R.z>.2655){float nn=smoothstep(.0056,.0046,ns);col=mix(col,vPt.y>.05||vPt.x>.5?vec3(.46,.18,.15):vec3(.035,.03,.03),nn);wet=max(wet,nn*.6);col*=1.-.7*smoothstep(.0010,.0004,ax)*step(R.y,.288)*step(.278,R.y);}
  float er=smoothstep(.332,.342,R.y),ef=er*smoothstep(.2085,.2115,R.z);col=mix(col,vec3(.50,.27,.22),ef*.75);
  float bd=1.-hd*.5;vec3 q=mix(vec3(R.x*1500.,R.y*1500.,R.z*330.),vec3(R.x*1500.,R.y*330.,R.z*1500.),lg);float f1=cn(q),f2=cn(q*.43+9.);col*=mix(1.,.62+.76*mix(f1,f2,.45),fd*bd*(1.-ef*.7));
  if(vMs.z>0.){float k=ch(floor(R*mix(850.,1100.,hd)));if(k<vMs.z*.95+.05||ef>.3||wet>.1)discard;col*=.72+.5*vMs.z;}else col*=mix(.80,1.,1.-fd);}
 diffuseColor.rgb=col*vMs.y;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.08,wet);')
        .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n if(vMs.x<.5&&wet<.3){float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.5);reflectedLight.indirectDiffuse*=1.+rm*.9;reflectedLight.directDiffuse*=1.+rm*.5;}')};
    m.customProgramCacheKey=()=>'cat148';return m};
  const dep=()=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>{s.uniforms.uBT={value:bt};s.vertexShader=VH+s.vertexShader.replace('#include <begin_vertex>',VM+'vec3 transformed=(cM*vec4(position,1.)).xyz;')};m.customProgramCacheKey=()=>'cat148d';return m};
  const mat=mk_(),dm=dep(),mesh=(k,n)=>{const g=geo(k),A={aK:2,aC:3,aD:3,aP:4};for(const a in A)g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(n*A[a]),A[a]).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=dm;m.layers.set(1);m.userData.inp=1;m.name='cats';return m};
  // ---- pose -> matrices. Everything is in the cat's side plane (angles about x), plus yaw for head and tail
  const M4=THREE.Matrix4,_m=new M4,_r=new M4,_t=new M4,_e=new THREE.Euler(),BM=Array.from({length:NB},()=>new M4),AB=new Float32Array(NB),root=new M4;
  const dist=(a,b)=>Math.hypot(PV[a][1]-PV[b][1],PV[a][2]-PV[b][2]),ang=(y,z)=>Math.atan2(z,y),RA=(a,b)=>ang(PV[b][1]-PV[a][1],PV[b][2]-PV[a][2]);
  const LG=['l','r'].flatMap(s=>[['fu'+s,'fl'+s,'fp'+s,-1],['hu'+s,'hl'+s,'hp'+s,1]]).map(([a,b,c,k])=>({a:ID[a],b:ID[b],c:ID[c],k,l1:dist(ID[a],ID[b]),l2:dist(ID[b],ID[c]),r1:RA(ID[a],ID[b]),r2:RA(ID[b],ID[c]),fore:k<0}));
  // P: {y,z,pitch, sp,ch,nk,hd (relative pitches), hy (head yaw), hr (head roll), nY, t:[4], ty:[4], f:[fl,hl,fr,hr] each [z,y,paw]}
  function pose(row,x,y,z,ry,P,sc){root.makeRotationY(ry);root.elements[12]=x;root.elements[13]=y;root.elements[14]=z;_m.makeScale(sc,sc,sc);root.multiply(_m);
    const set=(i,rx,yw,ro)=>{const p=PA[i];_t.makeTranslation(p<0?0:PV[i][0]-PV[p][0],p<0?P.y:PV[i][1]-PV[p][1],p<0?P.z:PV[i][2]-PV[p][2]);_r.makeRotationFromEuler(_e.set(rx,yw||0,ro||0,'YXZ'));_t.multiply(_r);if(p<0)BM[i].copy(_t);else BM[i].multiplyMatrices(BM[p],_t);AB[i]=(p<0?0:AB[p])+rx};
    set(ID.hip,P.pitch);set(ID.spine,P.sp);set(ID.chest,P.ch);set(ID.neck,P.nk,P.nY||0);set(ID.head,P.hd-(P.lv?AB[ID.neck]*P.lv:0),P.hy||0,P.hr||0);for(let i=0;i<4;i++)set(ID['t'+i],P.t[i],P.ty[i]);
    LG.forEach((L,i)=>{const F=P.f[i],p=PA[L.a];const e=BM[p].elements,dx=PV[L.a][0]-PV[p][0],dy=PV[L.a][1]-PV[p][1],dz=PV[L.a][2]-PV[p][2];const sy=e[5]*dy+e[9]*dz+e[13],sz=e[6]*dy+e[10]*dz+e[14];
      // F = where the toes stand; the wrist / hock is behind and above by the paw angle
      const pr=PV[L.c],ty=pr[1]-.0,tz=L.fore?.020:.031,c=Math.cos(F[2]),s=Math.sin(F[2]),wy=F[1]+(ty*c+tz*s),wz=F[0]+(ty*s-tz*c);let vy=wy-sy,vz=wz-sz,d=Math.hypot(vy,vz);const mx=(L.l1+L.l2)*.995;d=Math.min(Math.max(d,Math.abs(L.l1-L.l2)+.004),mx);
      const b=ang(vy,vz),k=Math.acos(clamp((L.l1*L.l1+d*d-L.l2*L.l2)/(2*L.l1*d),-1,1)),a1=b-L.k*-1*k*-1*(-1);const A1=b+(L.fore?1:-1)*k,ey=sy+Math.cos(A1)*L.l1,ez=sz+Math.sin(A1)*L.l1,A2=ang(sy+Math.cos(b)*d-ey,sz+Math.sin(b)*d-ez);
      const w1=A1-L.r1,w2=A2-L.r2;set(L.a,w1-AB[p]);set(L.b,w2-AB[L.a]);set(L.c,F[2]-AB[L.b])});
    for(let i=0;i<NB;i++){_m.multiplyMatrices(root,BM[i]);_t.makeTranslation(-PV[i][0],-PV[i][1],-PV[i][2]);_m.multiply(_t);const e=_m.elements,o=(row*W+i*3)*4;for(let r=0;r<3;r++){bd[o+r*4]=e[r];bd[o+r*4+1]=e[4+r];bd[o+r*4+2]=e[8+r];bd[o+r*4+3]=e[12+r]}}}
  const T4=(a,b,c,d)=>[a,b,c,d];
  // fore toes stand at z .136, hind toes at z -.132 in the standing cat (the paw pivots are behind them)
  const F0=()=>[[.136,0,0],[-.132,0,0],[.136,0,0],[-.132,0,0]];
  const POSE={
    stand:()=>({y:.213,z:-.125,pitch:0,sp:0,ch:0,nk:0,hd:0,lv:0,hy:0,hr:0,t:T4(.75,-.25,-.4,-.35),ty:T4(0,0,0,0),f:F0()}),
    sit:()=>({y:.078,z:-.085,pitch:-.74,sp:.02,ch:.10,nk:.18,hd:.02,lv:1,hy:0,hr:0,t:T4(1.02,-.18,-.02,0),ty:T4(.35,.6,.7,.6),f:[[.092,0,0],[.022,0,1.18],[.094,0,0],[.020,0,1.18]]}),
    loaf:()=>({y:.088,z:-.10,pitch:.0,sp:.05,ch:-.06,nk:.12,hd:0,lv:1,hy:0,hr:0,t:T4(.55,-.05,0,0),ty:T4(.5,.7,.8,.7),f:[[.165,.004,1.0],[-.035,.0,1.2],[.165,.004,1.0],[-.035,.0,1.2]]}),
    stretch:()=>({y:.222,z:-.14,pitch:.52,sp:.10,ch:-.02,nk:-.55,hd:-.1,lv:.9,hy:0,hr:0,t:T4(-.85,-.3,.2,.3),ty:T4(0,0,0,0),f:[[.250,0,.9],[-.155,0,0],[.262,0,.9],[-.150,0,0]]})};
  const lp=(a,b,k)=>a+(b-a)*k;
  function mixP(A,B,k){for(const q of['y','z','pitch','sp','ch','nk','hd','lv','hy','hr'])A[q]=lp(A[q],B[q],k);for(let i=0;i<4;i++){A.t[i]=lp(A.t[i],B.t[i],k);A.ty[i]=lp(A.ty[i],B.ty[i],k);for(let j=0;j<3;j++)A.f[i][j]=lp(A.f[i][j],B.f[i][j],k)}return A}
  // gait: ph = cycle 0..1, v = speed. Walk = lateral sequence (LH, LF, RH, RF a quarter apart), run = bound with a flexing back
  function gait(ph,v,o){const P=POSE.stand(),run=v>1.9,du=run?.26:.64,ex=run?.24:clamp(.09+v*.12,.09,.165);const off=run?[.5,.0,.58,.08]:[.25,.0,.75,.5];
    for(let i=0;i<4;i++){const q=((ph+off[i])%1+1)%1,f=P.f[i],b=i%2?-.132:.136;if(q<du){const k=q/du;f[0]=b+ex*(.5-k)+(i%2?0:-.004);f[1]=0;f[2]=k>.72?(k-.72)/.28*-.9*-1:0}else{const k=(q-du)/(1-du),e=k*k*(3-2*k);f[0]=b+ex*(e-.5);f[1]=Math.sin(k*Math.PI)*(run?.055:.030);f[2]=(1-k)*.9*(k<.9?1:0)*(1-k)+(k>.7?-(k-.7)*.6:0)}}
    if(run){const c=Math.cos(ph*2*Math.PI);P.y=.205+.018*Math.sin(ph*2*Math.PI+.8);P.pitch=.16*c;P.sp=-.16*c;P.ch=-.12*c;P.nk=.42;P.lv=1;P.t=T4(.1,.12*c,.1,.05);const g=c*.03;P.f[1][0]+=g;P.f[3][0]+=g}
    else{P.y=.209+.004*Math.cos(ph*4*Math.PI);P.pitch=.02*Math.sin(ph*4*Math.PI);P.nk=.36+.03*Math.sin(ph*4*Math.PI+1);P.lv=.9;P.t=T4(.5,-.35,-.45,-.4);P.ty=T4(.1*Math.sin(ph*2*Math.PI),.12*Math.sin(ph*2*Math.PI-.7),.14*Math.sin(ph*2*Math.PI-1.4),.14*Math.sin(ph*2*Math.PI-2.1))}
    P.T=ex/(Math.max(v,.05)*du);return P}
  // act = still pose with life in it (breath, tail tip, ears/head turning, licking a paw)
  function still(k,t,s){const P=(POSE[k]||POSE[k==='groom'?'sit':'stand'])();const b=Math.sin(t*2.1+s);P.sp+=b*.012;P.ch-=b*.012;
    if(k==='sit'||k==='stand'||k==='loaf'){const n=Math.floor(t/3.1+s),h=Math.sin(n*91.7+s*13)*1,u=Math.min(1,(t/3.1+s-n)*4),h0=Math.sin((n-1)*91.7+s*13);P.hy=lp(h0,h,u*u*(3-2*u))*.75;P.hd+=.08*Math.sin(n*37+s)}
    P.ty[3]+=.35*Math.sin(t*1.7+s)*Math.max(0,Math.sin(t*.31+s));P.ty[2]+=.15*Math.sin(t*1.7+s-.6);
    if(k==='groom'){const l=Math.sin(t*7.5)*.5+.5,on=Math.sin(t*.55+s)>-.55;if(on){P.f[0]=[.150,.150+l*.012,2.1];P.nk=.42;P.hd=.34+l*.20;P.lv=.8;P.hy=.16;P.hr=.12}else{P.hd=0}}
    if(k==='loaf'&&Math.sin(t*.2+s)>.3)P.hd+=.12;return P}
  const COAT=[ // base, stripe, [stripe, white, calico], (linear colours)
    {n:'tabby',c:[.215,.150,.090],d:[.030,.022,.016],p:[1,0,0]},{n:'tabbyw',c:[.200,.145,.090],d:[.028,.020,.015],p:[1,.75,0]},{n:'ginger',c:[.520,.235,.072],d:[.300,.092,.018],p:[1,0,0]},{n:'gingerw',c:[.520,.235,.072],d:[.300,.092,.018],p:[1,.7,0]},
    {n:'bw',c:[.016,.014,.013],d:[.012,.011,.010],p:[0,.9,0]},{n:'calico',c:[.480,.190,.045],d:[.018,.015,.014],p:[0,.5,1]},{n:'grey',c:[.125,.130,.140],d:[.060,.063,.070],p:[.45,0,0]},{n:'black',c:[.014,.012,.011],d:[.010,.009,.008],p:[0,0,0]},{n:'cream',c:[.560,.400,.250],d:[.420,.270,.140],p:[.6,.3,0]}];
  const put=(m,i,row,sh,q)=>{const a=m.geometry.attributes,c=COAT[q.coat];a.aK.setXY(i,row,sh);a.aC.setXYZ(i,...c.c);a.aD.setXYZ(i,...c.d);a.aP.setXYZW(i,...c.p,q.s)};
  return{pose,still,gait,mixP,POSE,COAT,mesh,put,bt,MAX,mat}})();
/*GAME*/
const CATS=(()=>{
  const OFF=window.__ULTRA||window.__MIN||!renderer.capabilities.isWebGL2||/nocats/.test(location.search);if(OFF)return window.__CATS={L:[],update(){},horn(){}};
  const LO=!!(window.__LITE||window.__MOB),NC=LO?5:12,R1=LO?55:85,SH=LO?0:9,L=[];let near=null,far=null,G=null,sT=0,seed=7;
  const h1=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)},K=(x,z)=>Math.floor(x/40)*100003+Math.floor(z/40);
  // resting places: [x,y,z,ry,kind] kind: 0 ground, 1 wall top, 2 bench, 3 under a car
  function spots(){G=new Map();const add=(x,y,z,ry,k)=>{const q=K(x,z);if(!G.has(q))G.set(q,[]);G.get(q).push([x,y,z,ry,k,0])};
    const E=window.__EYBINS,W=window.__WALK;for(const L_ of[E&&E.BN,W&&W.BIN])if(L_)for(const o of L_){const a=o[3],s=h1(o[0],o[1])<.5?1:-1;add(o[0]+Math.cos(a)*.75*s+Math.sin(a)*.1,null,o[1]-Math.sin(a)*.75*s+Math.cos(a)*.1,a+(h1(o[1],o[0])-.5)*1.6,0)}
    if(E)for(const o of E.RC)add(o[0]+Math.sin(o[3])*1.1,null,o[1]+Math.cos(o[3])*1.1,o[3],0);
    const g=window.__EYGATE||[];for(let i=0;i<g.length;i+=2)if(h1(g[i],g[i+1])<.85)add(g[i],null,g[i+1],h1(g[i+1],g[i])*6.28,0);
    for(const q of window.__EYBS||[])if(q.length>9){const c=Math.cos(q[3]),s=Math.sin(q[3]),lx=.5,lz=-.34;add(q[0]+lx*c+lz*s,q[1]+.49,q[2]-lx*s+lz*c,q[3],2)}
    // wall tops from the collision boxes: thin, long enough, 0.7-1.5 m over the ground
    const O=window.__EYOBB||[];for(let i=0;i<O.length;i+=3){const o=O[i];if(o.off||o.hw<.8||o.hd<.13||o.hd>.2||h1(o.cx,o.cz)>.32)continue;const y=groundY(o.cx,o.cz);if(!(o.h-y>.65&&o.h-y<1.45))continue;add(o.cx,o.h,o.cz,Math.atan2(o.ca,o.sa)+(h1(o.cz,o.cx)<.5?0:PI),1)}}
  const pick=(fx,fz,mn)=>{const a=Math.floor(fx/40),b=Math.floor(fz/40),r=Math.ceil(R1/40),o=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const g=G.get((a+i)*100003+b+j);if(g)for(const s of g){if(WX.rain>.05&&s[4]!==2)continue;const d=hyp(s[0]-fx,s[2]-fz);if(d<R1&&d>mn&&s[5]<game.time&&!L.some(c=>hyp(c.x-s[0],c.z-s[2])<7))o.push(s)}}
    if(!LO||WX.rain>.05||Math.random()<.5)for(const p of parked)if(p.c&&!p.c.dead){const d=hyp(p.x-fx,p.z-fz);if(d<R1&&d>mn&&h1(p.x,p.z)<(WX.rain>.05?.95:.4)&&!L.some(c=>hyp(c.x-p.x,c.z-p.z)<7))o.push([p.x+Math.sin(p.h)*.5,null,p.z+Math.cos(p.h)*.5,p.h+1.2,3,0,p])}
    return o.length?o[Math.floor(Math.random()*o.length)]:null};
  const REST={0:['sit','groom','loaf','stand','sit'],1:['loaf','sit','groom','sit'],2:['loaf','groom','sit'],3:['loaf']};
  function spawn(s){const c={x:s[0],z:s[2],y:s[1]===null?groundY(s[0],s[2]):s[1],ry:s[3],k:s[4],spot:s,coat:0,s:Math.random(),st:'rest',act:'',t:0,ph:Math.random(),v:0,vy:0,P:null,car:s[6]||null,sc:.94+Math.random()*.16,fade:0};c.coat=Math.floor(h1(s[0],s[2])*CATR.COAT.length);const R=REST[c.k];c.act=R[Math.floor(Math.random()*R.length)];c.T=rnd(6,18);s[5]=1e9;L.push(c)}
  const free=(x,z,y)=>!pushOut(x,z,.14,y+.2).hit;
  function away(c,x,z,run){let a=Math.atan2(c.x-x,c.z-z)+rnd(-.5,.5);c.st='flee';c.aim=a;c.v=run?rnd(5,6.5):2.6;c.T=run?rnd(2.6,4):1.6;c.air=c.k===1||c.k===2;c.vy=c.air?1.6:0;c.k=0;c.car=null;c.P=null}
  function step(c,dt){c.t+=dt;c.T-=dt;c.fade=Math.min(1,c.fade+dt*2);const h=player.hum,px=player.car?player.car.x:h.x,pz=player.car?player.car.z:h.z,d=hyp(c.x-px,c.z-pz),sp=player.car?Math.abs(player.car.vf||0):(h.sp||0);
    if(c.st!=='flee'){if(WX.rain>.08&&c.k<2&&Math.random()<dt*.4){away(c,c.x+rnd(-1,1),c.z+rnd(-1,1),true);c.gone=game.time+5}else if(!player.veh&&(d<(player.car?4+sp*.55:sp>3?6:c.k===1?1.6:2.3)))away(c,px,pz,player.car||sp>3||d<1.5);
      else for(const q of cars){if(q.sleep||q===player.car||c.k===1||c.k===2)continue;const dx=c.x-q.x,dz=c.z-q.z;if(dx*dx+dz*dz<36&&Math.abs(q.vf||0)>1.5&&dx*Math.sin(q.h)+dz*Math.cos(q.h)>-1){away(c,q.x,q.z,true);break}}
      if(c.car&&(!c.car.c||!c.car.c.sleep&&Math.abs(c.car.c.vf||0)>.5))away(c,c.x-1,c.z,true)}
    let P;
    if(c.st==='rest'){P=CATR.still(c.act,c.t,c.s*20);if(c.T<0){const r=Math.random();if(c.k===0&&r<.55){c.st='walk';c.aim=null;c.T=rnd(5,14);c.v=rnd(.45,.75)}else{const R=REST[c.k];c.act=c.act==='loaf'&&c.k===0&&r<.8?'stretch':R[Math.floor(Math.random()*R.length)];c.T=c.act==='stretch'?2.6:rnd(6,20)}}}
    else{const run=c.st==='flee';if(c.aim===null){for(let k=0;k<8;k++){const a=rnd(0,2*PI),r=3,X=c.x+Math.sin(a)*r,Z=c.z+Math.cos(a)*r,pv=window.__PAVE?__PAVE(X,Z):0;if((pv&1)&&k<7&&Math.random()<.85)continue;c.aim=a;break}if(c.aim===null)c.aim=c.ry}
      let da=c.aim-c.ry;da=Math.atan2(Math.sin(da),Math.cos(da));const tr=run?9:2.4;c.ry+=clamp(da,-tr*dt,tr*dt);const v=c.v*(Math.abs(da)>1.2&&!run?.35:1),nx=c.x+Math.sin(c.ry)*v*dt,nz=c.z+Math.cos(c.ry)*v*dt,ny=groundY(nx,nz);
      if(c.air||free(nx+Math.sin(c.ry)*.22,nz+Math.cos(c.ry)*.22,ny)&&ny-c.y<.5){c.x=nx;c.z=nz}else c.aim=c.ry+(c.turn=c.turn||(Math.random()<.5?1:-1))*1.3;
      if(c.air){c.vy-=9.8*dt;c.y+=c.vy*dt;if(c.y<=ny){c.y=ny;c.air=false}}else c.y+=clamp(ny-c.y,-4*dt,4*dt);
      P=CATR.gait(c.ph,v);c.ph=(c.ph+dt/P.T)%1;const g1=groundY(c.x+Math.sin(c.ry)*.13,c.z+Math.cos(c.ry)*.13),g0=groundY(c.x-Math.sin(c.ry)*.13,c.z-Math.cos(c.ry)*.13),sl=clamp(Math.atan2(g1-g0,.26),-.6,.6);P.f.forEach((f,i)=>f[1]+=Math.tan(sl)*f[0]);P.pitch-=sl;P.y-=Math.tan(sl)*.12;
      if(Math.random()<dt*.35&&!run)c.aim+=rnd(-.7,.7);
      if(c.T<0){c.turn=0;if(run&&d<11&&c.T>-4){c.aim=Math.atan2(c.x-px,c.z-pz)}else{c.st='rest';c.k=0;c.act=run?'stand':REST[0][Math.floor(Math.random()*5)];c.T=rnd(3,10);if(run)c.gone=game.time+rnd(6,14)}}}
    // blend between poses
    if(!c.P)c.P=P;else{const k=1-Math.exp(-dt*(c.st==='flee'?22:c.st==='walk'?14:c.t<.1?99:4.5));CATR.mixP(c.P,P,k)}}
  const A={L,NC,horn(){const f=focus;for(const c of L)if(hyp(c.x-f.x,c.z-f.z)<18)away(c,f.x,f.z,true)},spawn,step};
  A.update=dt=>{if(!window.__EYC)return;const inEY=focus.x>100&&focus.x<3700&&focus.z>-8800&&focus.z<-2300;
    if(!inEY||INTON||window.__INPIN&&camera.position.y<-1e5){if(near)near.visible=far.visible=false;if(!inEY&&L.length){for(const c of L)c.spot[5]=0;L.length=0}return}
    if(!G){spots();near=CATR.mesh('hi',NC+(SH+1)*4);far=CATR.mesh('lo',CATR.MAX);scene.add(near,far);A.near=near;A.far=far;let n=0;for(const v of G.values())n+=v.length;A.spots=n}
    near.visible=far.visible=true;sT-=dt;if(sT<=0&&dt>0){sT=.7;for(let i=L.length-1;i>=0;i--){const c=L[i],d=hyp(c.x-focus.x,c.z-focus.z);if(d>R1+25||c.gone&&game.time>c.gone&&d>22){c.spot[5]=game.time+25;L.splice(i,1)}}
      if(L.length<NC){const s=pick(focus.x,focus.z,A.any?4:L.length<2&&!A.did?9:24);if(s)spawn(s);if(L.length>=2)A.did=1}}
    let n=0,m=0,sh=0;const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;L.forEach((c,i)=>{if(i>=CATR.MAX)return;step(c,dt);if(!c.P)return;CATR.pose(i,c.x,c.y+(c.k===3?.0:0),c.z,c.ry,c.P,c.sc);const d=Math.hypot(c.x-cx,c.y-cy,c.z-cz);
      if(d<(LO?5:13)){const S=SH&&d<5&&sh<4?SH:0;if(S)sh++;for(let k=0;k<=S;k++)CATR.put(near,n++,i,S?k/S:0,c)}else CATR.put(far,m++,i,0,c)});
    for(const q of[near,far])for(const a of['aK','aC','aD','aP'])q.geometry.attributes[a].needsUpdate=true;near.geometry.instanceCount=n;far.geometry.instanceCount=m;near.visible=n>0;far.visible=m>0;if(L.length)CATR.bt.needsUpdate=true};
  return window.__CATS=A})();
