/* ---------- v173: cars that open, and working lamps ----------
   CPART (window.__CPART). The model files (tools/models/carparts.py) keep their triangles sorted by part, so a closed car draws
   exactly as before. When something opens, the car is split: every mesh gets one small twin per part that shares the same buffers
   (only another draw range) under a hinge, and the companion file cp_<car>.glb (tools/models/carinner.py: door edges, seals,
   engine bay, luggage tub) is loaded. Parts: FL FR RL RR doors, hood, boot, boot2, gFL.. panes.
   Lamps: mesh "lampx", channel per vertex (uv.x): 1 low 2 high 3 day light 4 left 5 tail 6 brake 7 reverse 8 right 9 fog. */
const CPART=(()=>{
  const LITE=!!window.__LITE,MAXS=LITE?2:4,CT_={},LD={},SPL=[],HIDE=31;let loader=null;
  const HE={FL:'דלת הנהג',FR:'דלת הנוסע',RL:'דלת אחורית שמאלית',RR:'דלת אחורית ימנית',hood:'מכסה המנוע',boot:'תא המטען',boot2:'דלת תא המטען השנייה',fuel:'מכסה הדלק',mFL:'מראה שמאלית',mFR:'מראה ימנית',box:'תא הכפפות'},HB={FL:'נהג',FR:'נוסע',RL:'אחורי שמאל',RR:'אחורי ימין'};
  const key=k=>k.indexOf('truck_')?k.replace('car_','cp_'):'cp_'+k,X0=new THREE.Vector3(1,1,1);
  const T_=c=>{const r=c&&c._real;return r&&!r.io&&RCAR.TPL[r.k]||null},H_=c=>{const T=T_(c);return T&&T.E.hinge||null};
  function load(k){const q=key(k);if(CT_[q]||LD[q]||!THREE.GLTFLoader)return;LD[q]=1;loader=loader||new THREE.GLTFLoader();
    loader.load((window.__MODEL_BASE||'models/')+q+(LITE?'_l':'')+'.glb',g=>{const L=[];g.scene.updateMatrixWorld(true);const drop=function(){this.array=null};
      g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,i=o.name.indexOf('_'),kind=m.name;if(kind!=='paint'){m.vertexColors=true;m.side=THREE.DoubleSide;m.roughness=kind==='met'?.34:.72;m.metalness=kind==='met'?.85:0;m.envMapIntensity=kind==='met'?1:.45;if(CENV.tex)m.envMap=CENV.tex;XENV.push(m)}
        o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox();const G=o.geometry;for(const a in G.attributes){const t=G.attributes[a];if(!t.isInterleavedBufferAttribute)t.onUpload(drop)}if(G.index)G.index.onUpload(drop);L.push([o.name.slice(0,i),o,kind])});
      CT_[q]={L,S:g.scene};for(const c of SPL)if(c._real&&c._real.k===k)fill(c)},undefined,()=>{})}
  // the companion shapes join a car that is already open
  function fill(c){const s=c._sp,Q=CT_[key(c._real.k)];if(!s||!Q||s.fil)return;s.fil=1;CDMG.reset&&CDMG.reset(c);
    for(const[p,o,kind]of Q.L){const n=o.clone();o.matrixWorld.decompose(n.position,n.quaternion,n.scale);if(kind==='paint')n.material=RCAR.paintMat(o.material,c.col||'#b0b4b8');n.castShadow=false;n.receiveShadow=true;(s.piv[p]?s.piv[p].i:s.shell).add(n);s.own.push(n)}}
  function split(c){if(c._sp)return c._sp;const T=T_(c),P=T&&T.E.parts,H=T&&T.E.hinge;if(!P||!H)return null;
    if(SPL.length>=MAXS){let b=null,bd=-1;for(const q of SPL){const d=q===player.car?-1:hyp(q.x-focus.x,q.z-focus.z);if(d>bd){bd=d;b=q}}if(b)join(b)}
    RCAR.lod(c._real,false);CDMG.reset&&CDMG.reset(c);const R=c._real.R,s=c._sp={piv:{},own:[],shell:new THREE.Group(),src:[],fil:0,t:0};R.add(s.shell);
    for(const p in H){const h=H[p],G=new THREE.Group(),i=new THREE.Group();G.position.set(h[0],h[1],h[2]);i.position.set(-h[0],-h[1],-h[2]);G.add(i);R.add(G);if(p[0]==='m'&&s.piv[p.slice(1)])s.piv[p.slice(1)].i.add(G);s.piv[p]={G,i,h,ax:new THREE.Vector3(h[3],h[4],h[5]),sl:!h[3]&&!h[4]&&!h[5],g:null}}
    const SG=T.sg=T.sg||{};
    for(const n of R.children.slice()){const L=n.isMesh&&P[n.name];if(!L)continue;const S=SG[n.name]=SG[n.name]||L.map(([p,a,k])=>{const g=new THREE.BufferGeometry(),G=n.geometry;for(const q in G.attributes)g.setAttribute(q,G.attributes[q]);g.setIndex(G.index);g.setDrawRange(a,k);g.boundingSphere=G.boundingSphere;g.boundingBox=G.boundingBox;return[p,g]});
      for(const[p,g]of S){const m=new THREE.Mesh(g,n.material);m.name=n.name;m.userData=n.userData;m.position.copy(n.position);m.quaternion.copy(n.quaternion);m.scale.copy(n.scale);m.castShadow=n.castShadow;m.receiveShadow=n.receiveShadow;m.renderOrder=n.renderOrder;m.visible=n.visible;
        const pane=p[0]==='g',q=pane?p.slice(1):p,V=s.piv[q];if(pane&&V){if(!V.g){V.g=new THREE.Group();V.i.add(V.g)}V.g.add(m)}else(V?V.i:s.shell).add(m);s.own.push(m);if(c._rbrake&&c._rbrake.includes(n))c._rbrake.push(m)}
      s.src.push([n,n.layers.mask]);n.layers.set(HIDE)}
    SPL.push(c);load(c._real.k);fill(c);pose(c);return s}
  function join(c){const s=c._sp;if(!s)return;CDMG.reset&&CDMG.reset(c);const i=SPL.indexOf(c);if(i>=0)SPL.splice(i,1);const R=c._real&&c._real.R;if(R){R.remove(s.shell);for(const p in s.piv)R.remove(s.piv[p].G)}for(const[n,m]of s.src)n.layers.mask=m;if(c._rbrake)c._rbrake=c._rbrake.filter(b=>!s.own.includes(b));c._sp=null}
  const ez=v=>v*v*(3-2*v);
  // k=0: everything at its closed place (the dent shader measures the car that way)
  function pose(c,k=1){const s=c._sp;if(!s)return;const o=c.op||{};
    for(const p in s.piv){const V=s.piv[p],q=o[p],v0=q?q.v:0,v=ez(Math.max(v0,p==='FL'?c.door:0))*k,h=V.h;if(V.sl){V.G.position.set(h[0]+(h[0]>0?1:-1)*.13*Math.min(1,v*5),h[1],h[2]-h[6]*Math.max(0,v*1.15-.15)/1.0)}else V.G.quaternion.setFromAxisAngle(V.ax,h[6]*(v+(q&&q.b||0)*k));
      if(V.g){const w=o['g'+p];V.g.position.y=-.44*(w?w.v:0)*k;V.g.visible=!(w&&w.v>.97)}}}
  function set(c,p,on,quiet){if(!H_(c)||c.ai||c.dead||c.remote)return false;const pane=p[0]==='g';if(!H_(c)[pane?p.slice(1):p])return false;split(c);c.op=c.op||{};const q=c.op[p]=c.op[p]||{t:0,v:0,b:0};if(on===undefined)on=!q.t;if(q.t===+on)return true;q.t=+on;
    if(!quiet)sfx(pane||p[0]==='m'?'cwin':on?'copen':'door',c.x,c.z);return true}
  const RATE={hood:1.25,boot:1.0,boot2:1.3,fuel:2.4,mFL:1.1,mFR:1.1,box:1.7};
  function step(dt){if(!SPL.length)return;for(const c of SPL.slice()){const s=c._sp;if(c.gone||c.dead||!c._real){drop(c);continue}
      if(!c._realOn){s.t+=dt;if(s.t>1.5)join(c);continue}
      if(!T_(c)){join(c);continue}
      let any=c.door>0||c.doorT>0;const o=c.op||{},fast=Math.abs(c.vf)>4.5;
      for(const p in o){const q=o[p],pane=p[0]==='g';if(fast&&q.t&&!pane&&p!=='hood'&&p!=='boot'&&p!=='boot2'&&p!=='box'&&p[0]!=='m'){q.t=0;sfx('door',c.x,c.z)}
        const a=q.v,r=pane?.42:RATE[p]||1.7;q.v+=clamp(q.t-q.v,-dt*(pane?.42:r*1.25),dt*r);
        /* the lid nods when it stops, and with every bump of the road */if(!pane){if(a<1&&q.v>=1||a>0&&q.v<=0)q.bv=q.v>=1?.5:0;q.bv=(q.bv||0)+(-(q.b||0)*170-(q.bv||0)*9)*dt;q.b=q.v<=0?0:clamp((q.b||0)+q.bv*dt,-.05,.05);if(!isFinite(q.b))q.b=q.bv=0}
        if(q.t||q.v>0)any=true}
      pose(c);if(any)s.t=0;else{s.t+=dt;if(s.t>(c===player.car?3:6)&&(c===player.car||hyp(c.x-focus.x,c.z-focus.z)>9)||s.t>40)join(c)}}}
  function drop(c){if(c._sp)join(c);if(c._lx){for(const[src,m]of c._lx.M){const L=POOL.get(src)||[];L.push(m);POOL.set(src,L)}c._lx=null}if(c._rg){c.g.remove(c._rg);c._rg=null}}

  /* ---------- lamps ---------- */
  const POOL=new Map(),N=10,TX=/^(int|body)?_?lamp[FR]$|^lamp[FR]$/;
  function lampMat(src){const L=POOL.get(src);if(L&&L.length)return L.pop();const nm=src.name,x=nm==='lampx',m=src.clone();m.name=nm;const U=m.userData={lx:{value:new Float32Array(N)}};if(CENV.tex)m.envMap=CENV.tex;
    if(x){m.vertexColors=true;m.envMapIntensity=1;m.side=THREE.DoubleSide}
    m.onBeforeCompile=sh=>{sh.uniforms.uLx=U.lx;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uLx[10];varying float vLE;varying float vLF;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+(x?'{int wi=int(clamp(floor(uv.x*16.),0.,9.));vLE=uLx[wi];vLF=floor(uv.y*4.);}':nm==='lampF'?'vLE=max(uLx[1],uLx[3]*.45)*.55;vLF=0.;':'vLE=max(uLx[5],uLx[6])*.8;vLF=0.;'));
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLE;varying float vLF;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vLE;');
      if(x)sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vLF<.5?.42:vLF<1.5?.1:vLF<2.5?.05:.8;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vLF>.5&&vLF<1.5?1.:0.;')};
    m.customProgramCacheKey=()=>'lx173'+nm;return m}
  // attach() in realcars.js calls this for every new real car
  function lampsOf(c,T,R){const M=[];const by=new Map();for(const n of R.children){if(!n.isMesh)continue;const nm=n.material.name;if(nm!=='lampx'&&nm!=='lampF'&&nm!=='lampR')continue;let m=by.get(n.material);if(!m){m=lampMat(n.material);by.set(n.material,m);M.push([n.material,m])}n.material=m}
    c._lx={M,v:new Float32Array(N)}}
  // where the lamps are, read once per model while its arrays are still there: [channel, x, y, z, radius]
  function lampPos(S,E){const A={},v=new THREE.Vector3();S.traverse(o=>{if(!o.isMesh)return;const nm=o.material.name;if(nm!=='lampx'&&nm!=='lampF'&&nm!=='lampR'&&!/^brk/.test(nm))return;const P=o.geometry.attributes.position,U=o.geometry.attributes.uv;if(!P.array)return;const st=Math.max(1,Math.floor(P.count/6000));
      for(let i=0;i<P.count;i+=st){let ch;if(nm==='lampx'){let u=U.getX(i);if(U.array instanceof Uint16Array)u/=65535;ch=Math.floor(u*16);if(!ch)continue}else ch=nm==='lampF'?-1:-2;v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(nm==='lampF'&&v.z<.5||ch===-2&&v.z>-.5||ch<0&&Math.abs(v.x)<.3)continue;const k=ch+(v.x>0?'L':'R'),a=A[k]||(A[k]=[1e9,1e9,1e9,-1e9,-1e9,-1e9,ch]);a[0]=Math.min(a[0],v.x);a[1]=Math.min(a[1],v.y);a[2]=Math.min(a[2],v.z);a[3]=Math.max(a[3],v.x);a[4]=Math.max(a[4],v.y);a[5]=Math.max(a[5],v.z)}});
    const out=[];for(const k in A){const a=A[k],q=[(a[0]+a[3])/2,(a[1]+a[4])/2,a[6]===-1||a[6]>0&&a[6]<4||a[6]===9?a[5]:(a[2]+a[5])/2,Math.min(.16,Math.max(.05,Math.min(a[3]-a[0],a[4]-a[1])*.5))];if(a[6]===-1){out.push([1,...q],[3,...q],[a[0]+a[3]>0?4:8,q[0]*1.08,q[1],q[2],.05])}else if(a[6]===-2)out.push([5,...q],[6,...q],[a[0]+a[3]>0?4:8,q[0]*1.05,q[1]-.03,q[2],.05]);else out.push([a[6],...q])}
    return out}
  // v185: every part: its box and where a hand takes hold of it, read once per model while its arrays are still there
  function partPts(S,E){const O={};if(!E.parts)return O;const v=new THREE.Vector3(),by={};S.traverse(o=>{if(o.isMesh&&E.parts[o.name])by[o.name]=o});
    const each=(p,f)=>{for(const n in by){const o=by[n],I=o.geometry.index,a=o.geometry.attributes.position;if(!I||!I.array||!a.array)continue;for(const[q,s,k]of E.parts[n]){if(q!==p)continue;const t=k>9000?3:1;for(let i=s;i<s+k;i+=t)f(v.fromBufferAttribute(a,I.getX(i)).applyMatrix4(o.matrixWorld))}}};
    for(const p in E.hinge){const lo=[9,9,9],hi=[-9,-9,-9];each(p,v=>{lo[0]=Math.min(lo[0],v.x);lo[1]=Math.min(lo[1],v.y);lo[2]=Math.min(lo[2],v.z);hi[0]=Math.max(hi[0],v.x);hi[1]=Math.max(hi[1],v.y);hi[2]=Math.max(hi[2],v.z)});if(lo[0]>hi[0])continue;const m=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2],q=O[p]={lo,hi,h:m.slice()};
      if(p.length===2){const sg=p[1]==='L'?1:-1,y=lo[1]>.8?lo[1]+(hi[1]-lo[1])*.28:Math.min(lo[1]+(hi[1]-lo[1])*.52,E.bb[4]*.62),z=lo[2]+.15;let x=0;each(p,v=>{if(Math.abs(v.y-y)<.09&&Math.abs(v.z-z)<.12)x=Math.max(x,v.x*sg)});q.h=[sg*(x||Math.abs(m[0])),y,z]}
      else if(p==='hood'){let b=-9,y=m[1];each(p,v=>{if(Math.abs(v.x)<.5&&v.z>b){b=v.z;y=v.y}});q.h=[0,y-.02,b]}
      else if(p.indexOf('boot')===0){let b=9,y=m[1];each(p,v=>{const s=v.z+(v.y-lo[1])*.25;if(s<b){b=s;y=v.y;q.h[2]=v.z}});q.h[1]=y+.03}
      else if(p==='fuel')q.h[2]=lo[2]+.02}
    return O}
  const has=(c,p)=>{const H=H_(c);return!!(H&&H[p])};
  const FAR_=[[1,.62,.68,1,.1],[1,-.62,.68,1,.1],[5,.66,.82,-1,.09],[5,-.66,.82,-1,.09],[6,.66,.82,-1,.09],[6,-.66,.82,-1,.09],[4,.78,.7,1,.05],[8,-.78,.7,1,.05],[4,.8,.82,-1,.05],[8,-.8,.82,-1,.05]];
  // glow of a lit lamp: camera-facing discs, one draw call for every car in sight
  const FN=LITE?90:260,fg=new THREE.InstancedBufferGeometry();{const q=new THREE.PlaneGeometry(2,2);fg.setIndex(q.index);fg.setAttribute('position',q.attributes.position)}
  const fP=new THREE.InstancedBufferAttribute(new Float32Array(FN*4),4),fC=new THREE.InstancedBufferAttribute(new Float32Array(FN*3),3);fP.setUsage(THREE.DynamicDrawUsage);fC.setUsage(THREE.DynamicDrawUsage);fg.setAttribute('aP',fP);fg.setAttribute('aC',fC);fg.instanceCount=0;
  const fm=new THREE.Mesh(fg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor/* the picture's alpha marks shiny floors */,toneMapped:false,vertexShader:'attribute vec4 aP;attribute vec3 aC;varying vec2 q;varying vec3 vc;void main(){q=position.xy;vc=aC;vec4 v=viewMatrix*vec4(aP.xyz,1.);float d=length(v.xyz);v.xyz*=1.-min(.3,.3/d)*1.;v.xy+=position.xy*aP.w;gl_Position=projectionMatrix*v;}',
    fragmentShader:'varying vec2 q;varying vec3 vc;void main(){float r=length(q);if(r>1.)discard;float a=pow(max(0.,1.-r),3.)*.4+exp(-r*r*60.)*1.4+exp(-abs(q.y)*42.)*pow(max(0.,1.-abs(q.x)),3.)*.35;gl_FragColor=vec4(max(vc*a,vec3(0.)),0.);}'}));
  fm.frustumCulled=false;fm.renderOrder=6;fm.layers.set(1);fm.name='carflare';scene.add(fm);
  const COLS={1:[1,.95,.86],2:[.9,.95,1],3:[.86,.93,1],4:[1,.45,.05],8:[1,.45,.05],5:[1,.05,.03],6:[1,.05,.03],7:[1,.98,.95],9:[1,.93,.8]};
  let eye=null,fn=0;function flare(c,L,v,real,lF){const s=Math.sin(c.h),k=Math.cos(c.h),cx=eye.x-c.x,cy=eye.y-c.y,cz=eye.z-c.z,d=Math.hypot(cx,cy,cz),lz=cx*s+cz*k,lx=cx*k-cz*s,r=real&&c._real.R.scale;
    for(const q of L){const ch=q[0],e=v[ch];if(e<.05||fn>=FN)continue;let x,y,z,rr=q[4];if(real){x=q[1]*r.x;y=q[2]*r.y;z=q[3]*r.z}else{x=q[1]*c.t.W/1.84;y=q[2]*(c.t.wr>.4?1.25:1);z=q[3]*c.t.L*.49}
      const f=z>0?1:-1,dx=lx-x,dz=lz-z,dd=Math.hypot(dx,cy-y,dz),fc=dz*f/dd;if(fc<.08)continue;const F=ch===1||ch===2?Math.pow(fc,3.5):Math.pow(fc,1.2),dark=.03+.5*lF,b=F*Math.min(1,e*.28)*dark*(ch===3?.5:ch===5?.45:1);if(b<.015)continue;
      const sz=.8*(rr*(ch===1||ch===2?2.3:1.9)+dd*.0075)*(.6+.7*b);fP.setXYZW(fn,c.x+x*k+z*s,c.y+y+(c.pitch?-Math.sin(c.pitch)*z:0),c.z-x*s+z*k,sz);const C=COLS[ch];fC.setXYZ(fn,C[0]*b*1.9,C[1]*b*1.9,C[2]*b*1.9);fn++}}
  const rgM=new THREE.MeshBasicMaterial({map:softTex,color:new THREE.Color(1,.05,.02),transparent:true,opacity:.2,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-5000,blending:THREE.AdditiveBlending,depthWrite:false}),rgG=new THREE.PlaneGeometry(3.4,3);rgG.rotateX(-Math.PI/2);
  const Z0=new Float32Array(N);
  function lamps(dt){fn=0;eye=window.__cam?window.__cam(THREE)[0]:camera.position;const lF=WX.dim(),nite=lF>.12,far=LITE?110:230,P=player.car;
    for(const c of cars){if(!c.g.visible||c.gone)continue;const d=hyp(c.x-eye.x,c.z-eye.z);if(d>far)continue;
      const used=!!(c.driver||c.ai)&&!c.dead,LX=c._lx,v=LX?LX.v:c._lv||(c._lv=new Float32Array(N)),st=c.lsw||0,me=c===P;
      // turn signals: drivers of the street use them before and while turning; yours are on Z / X, and go off by themselves after the turn
      if(c.ai&&!c.dead){const s=c.steer;if(Math.abs(s)>.2&&Math.abs(c.vf)>.4){c.ind=s<0?1:-1;c.indT=1.3}else if(c.indT>0){c.indT-=dt;if(c.indT<=0)c.ind=0}if(c.held>0)c.haz=1;else if(c.haz===1)c.haz=0}
      else if(me&&c.ind){const w=c.steer*-c.ind;if(w>.2)c._iw=1;else if(c._iw&&w<.05){c._iw=0;c.ind=0}}
      if(c._un>0)c._un-=dt;
      const hz=(c.haz||c._un>0)&&!c.dead,bt=(game.time*(c._un>0?3.4:1.45)+(me?0:(c.x*.37%1)))%1<.52,ph=c._bp||0;c._bp=clamp(ph+(bt?dt*14:-dt*9),0,1);
      const L=(hz||used&&c.ind===1)?c._bp:0,Rr=(hz||used&&c.ind===-1)?c._bp:0,brake=used&&(c.inH||c.inT*c.vf<-.4||c.inT===0&&Math.abs(c.vf)<.6&&!!c.ai);
      const head=c.headBroken?0:st===3?0:st===1||st===2||used&&nite?1:0,run=st===3?0:used||head?1:0;v.fill(0);
      v[1]=head*(nite?3.8:2.6);v[2]=st===2&&head?5:0;v[3]=run*(head?1.2:1.7)*(c.headBroken?.25:1);v[4]=L*4.6;v[8]=Rr*4.6;v[5]=(head||used&&nite)?1.5:0;v[6]=brake?5:0;v[7]=used&&c.vf<-.4&&c.inT<=0?3.2:0;v[9]=0;
      if(c._un>0){v[3]=2.5;v[5]=1.5}
      if(LX)for(const[,m]of LX.M)m.userData.lx.value.set(v);
      const T=T_(c),real=T&&c._realOn&&T.lp&&T.lp.length;if(!INTON&&(real||(used&&!c.custom)))flare(c,real?T.lp:FAR_,v,!!real,lF);
      const g=(brake||head)&&nite&&c.onG&&d<70;if(g){if(!c._rg){c._rg=new THREE.Mesh(rgG,rgM);c._rg.renderOrder=1;c._rg.position.set(0,.09,-c.t.L/2-.75);c.g.add(c._rg)}c._rg.visible=true;c._rg.scale.setScalar(brake?1.15:.7)}else if(c._rg)c._rg.visible=false}
    fg.instanceCount=fn;fm.visible=fn>0;fP.needsUpdate=fC.needsUpdate=true}

  /* ---------- on foot: E opens what you stand at ---------- */
  function spot(c){const H=H_(c);if(!H||c.ai||c.dead||c.remote)return null;const s=Math.sin(c.h),k=Math.cos(c.h),dx=focus.x-c.x,dz=focus.z-c.z,x=dx*k-dz*s,z=dx*s+dz*k,r=c._real.R.scale,B=T_(c).E.bb;let b=null,bd=1.55;
    // v185: small things first: the filler flap and the mirrors, when you stand right at them
    for(const p of['fuel','mFL','mFR']){const h=H[p];if(!h)continue;const y=T_(c).pt&&T_(c).pt[p],q=y?y.h:h,d=Math.hypot(x-q[0]*r.x,z-q[2]*r.z);if(d<(p==='fuel'?.95:.62)&&d<bd){bd=d;b=p}}if(b)return b;
    for(const p in H){const h=H[p];let px,pz;if(p==='fuel'||p==='box'||p[0]==='m')continue;if(p==='hood'){px=0;pz=B[5]*r.z}else if(p.indexOf('boot')===0){px=p==='boot2'?.5:0;if(p==='boot'&&H.boot2&&h[0]<0)px=-.5;pz=B[2]*r.z}else{px=(p[1]==='L'?1:-1)*c.t.W/2;pz=(h[2]-(h[3]||h[4]||h[5]?.62:.5))*r.z}
      const d=p==='hood'||p.indexOf('boot')===0?Math.hypot(Math.max(0,Math.abs(x-px)-.45),z-pz):Math.hypot(x-px,Math.max(0,Math.abs(z-pz)-.3));if(d<bd){bd=d;b=p}}return b}
  function prompt(c){const p=spot(c);if(!p)return null;const on=c.op&&c.op[p]&&c.op[p].t;return{k:'E',t:(p[0]==='m'?on?'פתיחת ':'קיפול ':on?'סגירת ':'פתיחת ')+HE[p]+(isTouch()?'':' · F כניסה · I כל החלקים'),f:()=>GET.part(c,p),car:c}}
  const target=()=>player.car||(!player.veh&&!INTON&&player.hum&&player.hum.down<=0?nearestCar(2.6):null);
  /* ---------- panel: every part of the car (I, on phones the car button) ---------- */
  let el=null,btn=null,pc=null,pt=0;
  const css=document.createElement('style');css.textContent='#wcparts{position:absolute;right:16px;top:50%;transform:translateY(-50%);width:min(292px,46vw);max-height:82vh;overflow:auto;background:rgba(12,18,28,.88);color:#eef3f9;border-radius:16px;padding:12px;z-index:60;direction:rtl;font:600 14px/1.3 system-ui,sans-serif;pointer-events:auto;box-shadow:0 10px 34px rgba(0,0,0,.45)}#wcparts h4{margin:8px 2px 6px;font:600 12px system-ui;color:#93a7bd}#wcparts h3{margin:0 2px 2px;font:700 16px system-ui}#wcparts .r{display:grid;grid-template-columns:1fr 1fr;gap:6px}#wcparts button{min-height:40px;border:0;border-radius:10px;background:#223349;color:#eef3f9;font:600 13px system-ui;padding:6px;cursor:pointer}#wcparts button.on{background:#2f7de1}#wcparts .x{position:absolute;left:10px;top:8px;min-height:32px;width:32px;background:none;font-size:18px}#wcpbtn{position:absolute;right:168px;bottom:196px;display:none}#touch #wcpbtn.s{display:flex}';document.head.appendChild(css);
  function acts(c){const H=H_(c)||{},o=c.op||{},A=[['h','דלתות ומכסים']];for(const p of['FL','FR','RL','RR','hood','boot','boot2','fuel','box','mFL','mFR'])if(H[p])A.push([HE[p],()=>set(c,p),o[p]&&o[p].t]);const ks=Object.keys(H).filter(p=>p[0]!=='m');if(ks.length>1)A.push(['הכול',()=>{const all=ks.every(p=>o[p]&&o[p].t);for(const p of ks)set(c,p,!all,1);sfx('copen')},ks.every(p=>o[p]&&o[p].t)]);
    const PN=new Set();const T=T_(c);if(T&&T.E.parts)for(const n in T.E.parts)for(const q of T.E.parts[n])if(q[0][0]==='g')PN.add(q[0]);if(PN.size){A.push(['h','חלונות']);for(const g of['gFL','gFR','gRL','gRR'])if(PN.has(g))A.push([HB[g.slice(1)],()=>set(c,g),o[g]&&o[g].t])}
    A.push(['h','אורות'],[['פנסים: אוטומטי','פנסים: דולקים','פנסים: אור גבוה','פנסים: כבויים'][c.lsw||0],()=>lights(c),(c.lsw||0)>0&&c.lsw<3],['אורות חירום',()=>{c.haz=c.haz?0:2;sfx('click')},!!c.haz],['איתות שמאלה',()=>ind(c,1),c.ind===1],['איתות ימינה',()=>ind(c,-1),c.ind===-1]);return A}
  function lights(c){c.lsw=((c.lsw||0)+1)%4;sfx('click');if(!pc)toast('',['פנסים: אוטומטי','פנסים: דולקים','פנסים: אור גבוה','פנסים: כבויים'][c.lsw],1.2)}
  function ind(c,s){c.ind=c.ind===s?0:s;c._iw=0;sfx('click')}
  function draw(){const c=pc;el.innerHTML='';const h=document.createElement('h3');h.textContent=c.t.n;const x=document.createElement('button');x.className='x';x.textContent='✕';x.setAttribute('aria-label','סגירה');x.onclick=()=>panel(false);el.append(h,x);let r=null;
    for(const a of acts(c)){if(a[0]==='h'){const q=document.createElement('h4');q.textContent=a[1];r=document.createElement('div');r.className='r';el.append(q,r);continue}const b=document.createElement('button');b.textContent=a[0];if(a[2])b.className='on';b.onclick=e=>{e.stopPropagation();a[1]();draw()};r.append(b)}}
  function panel(on){const c=target();if(on===undefined)on=!pc;if(on&&(!c||c.dead||c.ai)){toast('','צריך לעמוד ליד רכב',1.2);return}
    if(!on){pc=null;if(el)el.style.display='none';if(!isTouch()&&game.mode==='play')try{renderer.domElement.requestPointerLock()}catch(e){}return}
    if(!el){el=document.createElement('div');el.id='wcparts';for(const q of['pointerdown','mousedown','touchstart','wheel','click'])el.addEventListener(q,e=>e.stopPropagation());$('hud').parentNode.appendChild(el)}
    pc=c;el.style.display='block';draw();if(document.pointerLockElement)document.exitPointerLock()}
  function key_(code){if(code==='KeyI'){panel();return true}if(code==='Escape'&&pc){panel(false);return true}const c=player.car;if(!c||c.dead)return false;
    if(code==='KeyZ'){ind(c,1);return true}if(code==='KeyX'){ind(c,-1);return true}if(code==='KeyV'){lights(c);return true}if(code==='KeyY'){c.haz=c.haz?0:2;sfx('click');return true}return false}
  function frame(dt){step(dt);lamps(dt);if((pt-=dt)<0){pt=.25;const c=target();if(pc&&(pc!==c||game.mode!=='play'))panel(false);if(isTouch()){if(!btn){btn=document.createElement('div');btn.className='tb';btn.id='wcpbtn';btn.dataset.k='cparts';btn.textContent='🚗';btn.setAttribute('aria-label','חלקי הרכב');const t=$('touch');if(t)t.appendChild(btn)}btn.classList.toggle('s',!!(c&&H_(c)&&!c.ai))}}}
  function evict(k){const q=key(k),Q=CT_[q];if(!Q)return;for(const[,o]of Q.L){o.geometry.dispose();const i=XENV.indexOf(o.material);if(i>=0)XENV.splice(i,1)}delete CT_[q];delete LD[q]}
  return{frame,set,split,join,drop,pose,prompt,panel,key:key_,lampsOf,lampPos,partPts,has,evict,SPL,CT:CT_,spot,acts}})();
window.__CPART=CPART;
