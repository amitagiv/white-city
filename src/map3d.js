// v134: 3D big map (M). While the map is open the game is paused, so the main renderer draws a light map scene instead of the world:
// the GovMap-style 2D map (WM + Even Yehuda + Tel Aviv core) as the ground, every Even Yehuda building extruded from its real footprint and
// height (wall colour + the roof colour measured on the GovMap photo), the other cities' buildings as blocks, the trees as round crowns, you as
// a blue arrow. Drag = pan, pinch/wheel = zoom, two fingers twist = rotate / move up-down = tilt, right-drag (or Shift) = rotate+tilt, tap = teleport.
// Built once, on the first open. Off on ULTRA/MIN (the flat map stays). window.__M3D.
const M3D=(function(){
  const OK=!window.__ULTRA&&!window.__MIN,LOWD=!!(window.__LITE||window.__MOB),X0=-2700,X1=5600,Z0=-9800,Z1=1300,GMC_=window.__GMC;
  const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  let on=OK&&LSg('wc-map3d')!=='0',S=null,cam=null,gTex=null,gCv=null,gReady=false,me=null,pin=null,lab=null,inl=null,bar=null,tog=null;
  const T={x:1900,z:-5600,d:1400,yaw:0,pit:.95};
  const lin=h=>new THREE.Color(h).convertSRGBToLinear();
  function groundCanvas(){const W=LOWD?1536:2560,H=Math.round(W*(Z1-Z0)/(X1-X0));if(!gCv){gCv=document.createElement('canvas');gCv.width=W;gCv.height=H}
    const g=gCv.getContext('2d'),s=W/(X1-X0);g.setTransform(1,0,0,1,0,0);g.fillStyle=GMC_.sea;g.fillRect(0,0,W,H);g.setTransform(s,0,0,s,-X0*s,-Z0*s);g.imageSmoothingEnabled=true;
    try{WM.mini(g)}catch(e){}try{g.drawImage(mapBase,-MR,-MR,MR*2,MR*2)}catch(e){}g.setTransform(1,0,0,1,0,0);return gCv}
  function plane(x0,z0,x1,z1,y,mat){const G=new THREE.PlaneGeometry(x1-x0,z1-z0);G.rotateX(-Math.PI/2);G.translate((x0+x1)/2,y,(z0+z1)/2);const m=new THREE.Mesh(G,mat);m.matrixAutoUpdate=false;m.updateMatrix();return m}
  function build(){S=new THREE.Scene();S.background=lin(GMC_.sea);S.fog=new THREE.Fog(S.background.getHex(),6000,16000);
    cam=new THREE.PerspectiveCamera(45,1,2,40000);
    S.add(new THREE.HemisphereLight(0xffffff,0xb8b0a2,.72));const L=new THREE.DirectionalLight(0xfff6ea,.62);L.position.set(-.45,1,.35);S.add(L);
    S.add(plane(-30000,-40000,30000,30000,-1.2,new THREE.MeshBasicMaterial({toneMapped:false,color:S.background})));
    gTex=new THREE.CanvasTexture(groundCanvas());gTex.encoding=THREE.sRGBEncoding;gTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());gTex.__wcNoRel=1;
    S.add(plane(X0,Z0,X1,Z1,0,new THREE.MeshBasicMaterial({toneMapped:false,color:0xffffff,map:gTex})));
    // Even Yehuda's own map image is sharper (3 m per pixel) -> a second ground plane over the town
    try{const E=__EYC.mapImg();if(E){const t=new THREE.CanvasTexture(E.c);t.encoding=THREE.sRGBEncoding;t.anisotropy=gTex.anisotropy;t.__wcNoRel=1;
      const m=plane(E.x,E.z,E.x+E.w,E.z+E.h,.06,new THREE.MeshBasicMaterial({toneMapped:false,color:0xffffff,map:t,transparent:true}));m.renderOrder=1;S.add(m)}}catch(e){}
    // buildings: one merged mesh (flat-shaded walls + roofs, vertex colours)
    const P=[],N=[],C=[],I=[];let nv=0;const v2=new THREE.Vector2();
    const push=(x,y,z,nx,ny,nz,c)=>{P.push(x,y,z);N.push(nx,ny,nz);C.push(c.r,c.g,c.b);return nv++};
    const cream=lin('#efe9df'),tc=new THREE.Color(),rc=new THREE.Color();
    function prism(F,h,wall,roof,peak){const n=F.length;if(n<3||!(h>0))return;
      for(let k=0;k<n;k++){const a=F[k],b=F[(k+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)continue;const nx=dz/l,nz=-dx/l;
        const sh=.86+.14*Math.max(0,nx*-.45+nz*.35);tc.copy(wall).multiplyScalar(sh);
        const i0=push(a[0],0,a[1],nx,0,nz,tc),i1=push(b[0],0,b[1],nx,0,nz,tc),i2=push(b[0],h,b[1],nx,0,nz,tc),i3=push(a[0],h,a[1],nx,0,nz,tc);I.push(i0,i1,i2,i0,i2,i3)}
      if(peak>0&&n<=8){let cx=0,cz=0;for(const q of F){cx+=q[0];cz+=q[1]}cx/=n;cz/=n;
        for(let k=0;k<n;k++){const a=F[k],b=F[(k+1)%n];const ux=b[0]-a[0],uy=0,uz=b[1]-a[1],vx=cx-a[0],vy=peak,vz=cz-a[1];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
          const nl=Math.hypot(nx,ny,nz)||1;if(ny<0){nx=-nx;ny=-ny;nz=-nz}const i0=push(a[0],h,a[1],nx/nl,ny/nl,nz/nl,roof),i1=push(b[0],h,b[1],nx/nl,ny/nl,nz/nl,roof),i2=push(cx,h+peak,cz,nx/nl,ny/nl,nz/nl,roof);I.push(i0,i2,i1)}}
      else{const ct=F.map(q=>new THREE.Vector2(q[0],q[1]));let tr;try{tr=THREE.ShapeUtils.triangulateShape(ct,[])}catch(e){tr=[]}const b0=nv;for(const q of F)push(q[0],h,q[1],0,1,0,roof);for(const t of tr)I.push(b0+t[0],b0+t[2],b0+t[1])}}
    function hip(r,h,c){const lu=r.w>=r.d,W=(lu?r.w:r.d)/2+.4,D=(lu?r.d:r.w)/2+.4,rh=Math.min(4.6,D*.56),k=Math.min(D,rh/.56),a=r.a+(lu?0:Math.PI/2),ca=Math.cos(a),sa=Math.sin(a),x0=r.e&1?-W:-W+k,x1=r.e&2?W:W-k,s=.489,q=.873;
      const V=(u,y,v,n)=>push(r.x+u*ca-v*sa,h+y,r.z+u*sa+v*ca,n[0]*ca-n[2]*sa,n[1],n[0]*sa+n[2]*ca,c);const F4=(A,n)=>{const i=A.map(p=>V(p[0],p[1],p[2],n));I.push(i[0],i[2],i[1]);if(i[3]!==undefined)I.push(i[0],i[3],i[2])},m=D-k;
      F4([[-W,0,-D],[W,0,-D],[x1,rh,-m],[x0,rh,-m]].reverse(),[0,q,-s]);F4([[W,0,D],[-W,0,D],[x0,rh,m],[x1,rh,m]].reverse(),[0,q,s]);F4([[-W,0,D],[-W,0,-D],[x0,rh,-m],[x0,rh,m]].reverse(),[-s,q,0]);F4([[W,0,-D],[W,0,D],[x1,rh,m],[x1,rh,-m]].reverse(),[s,q,0]);
      if(m>.05)F4([[x0,rh,-m],[x1,rh,-m],[x1,rh,m],[x0,rh,m]].reverse(),[0,1,0])}
    let nb=0;
    try{for(const b of __EYC.BL){if(!b.P||b.fk==='cust'&&b.i!==1115&&b.i!==1267&&b.i!==1104)continue;let h=b.top!=null&&b.base!=null?b.top-b.base:b.h;if(!(h>.5))h=b.h||4;h=Math.min(h,80);
        const RC=typeof EYRC!=='undefined'?EYRC[b.i]:0,RF=typeof EYRF!=='undefined'?EYRF[b.i]:0,tile=RF&&(RF[0]===1)||b.roof===1;
        const col=RC?(tile&&RC[1]?RC[1]:RC[0]):0;if(col)rc.setHex(col).convertSRGBToLinear();else rc.copy(tile?lin('#b5745a'):lin('#d9d3c9'));
        const wall=b.wc?tc.copy(b.wc).lerp(cream,.55).clone():cream;let F=b.P;if(F.length>2&&F[0][0]===F[F.length-1][0]&&F[0][1]===F[F.length-1][1])F=F.slice(0,-1);
        const SR=b.roof===5&&__EYC.shapeOf?__EYC.shapeOf(b.i):null;if(SR){const rt=RC?lin('#'+(SR.grey?RC[0]:RC[1]||RC[0]||0x9a7e6c).toString(16).padStart(6,'0')):lin('#b5745a');for(const r of SR.T)hip(r,h,rt);rc.copy(lin('#c9c2b6'))}prism(F,h,wall,rc.clone(),!SR&&tile&&F.length<=8?Math.min(3,Math.sqrt(b.A||60)*.22):0);nb++}}catch(e){console.warn('M3D EY',e)}
    // the other towns / Tel Aviv core: collision boxes of real buildings
    try{const bw=lin(GMC_.bld),br=lin('#cfc7bb'),bt=lin('#c9d3db');for(const b of boxes){if(b.h<3||b.y0>40)continue;const w=b.x1-b.x0,d=b.z1-b.z0;if(w*d<16||w<2||d<2)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;
        if(cx<X0||cx>X1||cz<Z0||cz>Z1)continue;try{if(__EYC.inBox(cx,cz))continue}catch(e){}prism([[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]],Math.min(b.h,160),b.h>30?bt:bw,br,0);nb++}}catch(e){}
    {const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
      G.setIndex(nv>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));G.computeBoundingSphere();const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial({toneMapped:false,vertexColors:true}));m.matrixAutoUpdate=false;m.renderOrder=2;S.add(m)}
    // trees: round crowns
    try{const TR=window.__TRS||[],cap=LOWD?14000:40000,st=Math.max(1,Math.ceil(TR.length/cap)),n=Math.ceil(TR.length/st);if(n){const G=new THREE.IcosahedronGeometry(1,1),M=new THREE.MeshLambertMaterial({toneMapped:false,color:0xffffff}),
        im=new THREE.InstancedMesh(G,M,n),o=new THREE.Object3D(),c=new THREE.Color();let k=0;
        for(let i=0;i<TR.length&&k<n;i+=st){const t=TR[i],r=Math.max(1.4,Math.min(6,(t.s||1)*2.4));o.position.set(t.x,r*.9+1.2,t.z);o.scale.set(r,r*.85,r);o.updateMatrix();im.setMatrixAt(k,o.matrix);
          c.setHSL(.27+((i*7919)%100)/1000,.38,.33+((i*104729)%100)/900);im.setColorAt(k,c);k++}im.count=k;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;S.add(im)}}catch(e){}
    // you: a blue arrow lying on the map + a pin; mission target: a red pin
    {const sh=new THREE.Shape();sh.moveTo(0,-1.3);sh.lineTo(.95,1);sh.lineTo(0,.5);sh.lineTo(-.95,1);sh.closePath();const G=new THREE.ShapeGeometry(sh);G.rotateX(-Math.PI/2);
      me=new THREE.Group();const a=new THREE.Mesh(G,new THREE.MeshBasicMaterial({toneMapped:false,color:0x1a73e8,depthTest:false}));a.renderOrder=9;const r=new THREE.Mesh(new THREE.CircleGeometry(1.9,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({toneMapped:false,color:0x1a73e8,transparent:true,opacity:.22,depthTest:false}));r.renderOrder=8;
      const st_=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3,6).translate(0,1.5,0),new THREE.MeshBasicMaterial({toneMapped:false,color:0x1a73e8}));const hd=new THREE.Mesh(new THREE.SphereGeometry(.45,16,12).translate(0,3.2,0),new THREE.MeshBasicMaterial({toneMapped:false,color:0x1a73e8}));
      me.add(r,a,st_,hd);me.userData.a=a;S.add(me);
      pin=new THREE.Group();pin.add(new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3,6).translate(0,1.5,0),new THREE.MeshBasicMaterial({toneMapped:false,color:0xd23b3b})),new THREE.Mesh(new THREE.SphereGeometry(.5,16,12).translate(0,3.2,0),new THREE.MeshBasicMaterial({toneMapped:false,color:0xd23b3b})));pin.visible=false;S.add(pin)}
    window.__M3DN={nb,nv,tris:I.length/3}}
  function ui(){if(lab)return;const W_=$('mapwrap');
    inl=document.createElement('div');inl.style.cssText='position:absolute;inset:0;touch-action:none;cursor:grab;display:none';W_.insertBefore(inl,W_.firstChild);
    lab=document.createElement('canvas');lab.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';W_.insertBefore(lab,inl.nextSibling);
    const css='font:700 15px system-ui,sans-serif;min-width:42px;padding:7px 11px;border-radius:10px;border:0;background:rgba(255,255,255,.93);color:#2f2b26;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25)';
    bar=document.createElement('div');bar.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:max(70px,calc(env(safe-area-inset-bottom) + 70px));display:none;gap:7px;flex-wrap:wrap;justify-content:center;z-index:3;width:max-content;max-width:96vw';
    for(const[l,f]of[['+',()=>zoom(.6)],['−',()=>zoom(1/.6)],['⟲',()=>{T.yaw+=.5}],['⟳',()=>{T.yaw-=.5}],['🧭',()=>{T.yaw=0}],['⬆ מבט מלמעלה',()=>{T.pit=T.pit>1.3?.95:1.5}],['כל העולם',()=>{T.x=1450;T.z=-4250;T.d=9500;T.pit=1.1}],['אבן יהודה',()=>{T.x=1900;T.z=-5550;T.d=1700;T.pit=.95}],['📍 איפה אני',()=>{T.x=focus.x;T.z=focus.z;T.d=Math.min(T.d,180)}]]){
      const b=document.createElement('button');b.textContent=l;b.style.cssText=css;b.onclick=e=>{e.stopPropagation();f()};bar.appendChild(b)}
    W_.appendChild(bar);
    tog=document.createElement('button');tog.style.cssText=css+';position:absolute;top:max(12px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));z-index:3;background:#ffd34d';
    tog.onclick=e=>{e.stopPropagation();on=!on;if(!on)realOff();LSs('wc-map3d',on?'1':'0');sync();if(!on)try{WM.open()}catch(_){}};W_.appendChild(tog);
    // input
    const pts=new Map();let tap=null,pd=0,pa=0,py=0;
    const el=inl;el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
    el.addEventListener('contextmenu',e=>e.preventDefault());
    el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button,s:e.shiftKey});
      tap=pts.size===1?{x:e.clientX,y:e.clientY,t:performance.now(),m:0}:null;if(pts.size===2){const a=[...pts.values()];pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);pa=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x);py=(a[0].y+a[1].y)/2}});
    el.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;
      if(pts.size===1){if(o.b===2||o.s||e.shiftKey){T.yaw-=dx*.006;T.pit=Math.max(.42,Math.min(1.55,T.pit+dy*.005))}else pan(dx,dy);if(tap)tap.m=Math.max(tap.m,Math.hypot(e.clientX-tap.x,e.clientY-tap.y))}
      o.x=e.clientX;o.y=e.clientY;
      if(pts.size===2){const a=[...pts.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),an=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x),my=(a[0].y+a[1].y)/2;
        if(pd>0)zoom(pd/d);let da=an-pa;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;T.yaw+=da;T.pit=Math.max(.42,Math.min(1.55,T.pit+(my-py)*.006));pd=d;pa=an;py=my}});
    const up=e=>{const t=tap;if(e.type==='pointerup'&&t&&pts.size===1&&t.m<9&&performance.now()-t.t<600)tp(e.clientX,e.clientY);tap=null;pts.delete(e.pointerId);pd=0};
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
  function zoom(f){T.d=Math.max(25,Math.min(14000,T.d*f))}
  function pan(dx,dy){const H=renderer.domElement.clientHeight||600,k=2*T.d*Math.tan(cam?cam.fov*Math.PI/360:.39)/H*(1/Math.max(.35,Math.sin(T.pit))*.6+.4);
    const rx=Math.cos(T.yaw),rz=-Math.sin(T.yaw),fx=-Math.sin(T.yaw),fz=-Math.cos(T.yaw);T.x-=rx*dx*k;T.z-=rz*dx*k;T.x+=fx*dy*k;T.z+=fz*dy*k;
    T.x=Math.max(X0,Math.min(X1,T.x));T.z=Math.max(Z0,Math.min(Z1,T.z))}
  const rc_=new THREE.Raycaster(),v2_=new THREE.Vector2(),hit=new THREE.Vector3(),gp=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  function tp(cx,cy){const C_=real?camera:cam;if(!C_)return;if(real)gp.constant=-(groundY(T.x,T.z)||0);else gp.constant=0;const r=renderer.domElement.getBoundingClientRect();v2_.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);rc_.setFromCamera(v2_,C_);
    if(rc_.ray.intersectPlane(gp,hit)){if(hit.x>=X0&&hit.x<=X1&&hit.z>=Z0&&hit.z<=Z1)setPin(hit.x,hit.z);else try{toast('המקום הזה מחוץ לעולם','',1.5)}catch(e){}}}
  // v136: a tap drops a pin with a launch button (a stray tap while panning no longer throws you across town)
  let pinW=null,pop=null;
  function setPin(x,z){pinW={x,z};if(!pop){pop=document.createElement('div');pop.style.cssText='position:absolute;z-index:4;transform:translate(-50%,-100%);display:none;flex-direction:column;align-items:center;gap:4px;pointer-events:none';
      const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;pointer-events:auto';
      const go=document.createElement('button');go.textContent='🚀 שיגור לכאן';go.style.cssText='font:800 15px system-ui,sans-serif;padding:9px 14px;border-radius:12px;border:0;background:#1a73e8;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer';
      const no=document.createElement('button');no.textContent='✕';no.style.cssText='font:800 15px system-ui,sans-serif;padding:9px 12px;border-radius:12px;border:0;background:#fff;color:#333;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer';
      for(const b of[go,no])b.addEventListener('pointerdown',e=>e.stopPropagation());
      go.onclick=e=>{e.stopPropagation();const w=pinW;pinW=null;pop.style.display='none';if(w)WM.teleport(w.x,w.z)};no.onclick=e=>{e.stopPropagation();pinW=null;pop.style.display='none'};
      const dot=document.createElement('div');dot.textContent='📍';dot.style.cssText='font-size:30px;line-height:30px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))';
      row.appendChild(go);row.appendChild(no);pop.appendChild(row);pop.appendChild(dot);$('mapwrap').appendChild(pop)}
    pop.style.display='flex'}
  function placePin(C_){if(!pop)return;if(!pinW||game.mode!=='map'){pop.style.display='none';return}const r=lab.getBoundingClientRect();pv.set(pinW.x,real?(groundY(pinW.x,pinW.z)||0):0,pinW.z).project(C_);
    if(pv.z>1||pv.z<-1){pop.style.display='none';return}pop.style.display='flex';pop.style.left=((pv.x*.5+.5)*r.width)+'px';pop.style.top=((-pv.y*.5+.5)*r.height+4)+'px'}
  function sync(){ui();const W_=$('mapwrap'),c=$('bigmap');const a=on&&game.mode==='map';
    if(!document.getElementById('m3css')){const st=document.createElement('style');st.id='m3css';st.textContent='.m3h{display:none!important}';document.head.appendChild(st)}
    for(const el of W_.children){if(el===inl||el===lab||el===bar||el===tog)continue;if(el.id==='bmapx'){el.style.position=a?'absolute':'';el.style.bottom=a?'max(14px,env(safe-area-inset-bottom))':'';el.style.zIndex=a?'3':'';continue}el.classList.toggle('m3h',a)}
    W_.style.background=a?'transparent':'';inl.style.display=lab.style.display=a?'block':'none';bar.style.display=a?'flex':'none';tog.style.display=OK?'block':'none';
    tog.textContent=on?'🗺️ מפה שטוחה':'🏙️ תלת-ממד';for(const id of['hud','touch','wchomeb']){const e=$(id);if(e)e.style.visibility=a?'hidden':''}}
  // v134: zoomed in, the map shows the REAL game world (every model 1:1: houses, walls, fences, trees, cars, poles, shops...) from the map camera;
  // zoomed out it shows the light model above. RD = zoom distance where the real view starts (phones less: memory).
  const RD=window.__MT0==='1'?300:LOWD?420:650;let real=false,sav=null,badge=null;
  function realOff(){if(!real)return;real=false;window.__M3DREAL=0;if(sav){camera.fov=sav.fov;camera.far=sav.far;camera.near=sav.near;camera.updateProjectionMatrix();sav=null}if(badge)badge.style.display='none'}
  function renderReal(){if(!real){real=true;window.__M3DREAL=1;sav={fov:camera.fov,far:camera.far,near:camera.near}}
    const gy=groundY(T.x,T.z);const g=gy>-50?gy:0,cp=Math.cos(T.pit);
    camera.position.set(T.x+Math.sin(T.yaw)*cp*T.d,g+Math.sin(T.pit)*T.d,T.z+Math.cos(T.yaw)*cp*T.d);camera.up.set(0,1,0);camera.lookAt(T.x,g,T.z);
    camera.fov=45;camera.near=Math.max(.5,T.d*.01);camera.far=Math.max(sav.far,T.d*5+600);camera.aspect=renderer.domElement.width/renderer.domElement.height;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    sky.position.copy(camera.position);try{updateSky(game.hour,T.x,T.z)}catch(e){}
    try{FAC3.update(0)}catch(e){}try{WCCULL()}catch(e){}try{EYC.update(.5);LODI.frame()}catch(e){}try{NAT.frame(0)}catch(e){}try{if(window.__BUSH3)__BUSH3.frame()}catch(e){}
    renderFrame();if(!badge){badge=document.createElement('div');badge.textContent='👁️ תצוגה אמיתית של העולם';badge.style.cssText='position:absolute;top:max(12px,env(safe-area-inset-top));left:max(14px,env(safe-area-inset-left));z-index:3;font:700 14px system-ui,sans-serif;padding:7px 12px;border-radius:10px;background:rgba(26,115,232,.92);color:#fff;pointer-events:none';$('mapwrap').appendChild(badge)}
    badge.style.display='block';labels(camera,g)}
  let lastG=-1;
  function render(){if(T.d<=RD){renderReal();return}realOff();if(!S)build();const pr_=renderer.getPixelRatio(),cw=renderer.domElement.width,ch=renderer.domElement.height;cam.aspect=cw/ch;cam.fov=45;
    const cp=Math.cos(T.pit);cam.position.set(T.x+Math.sin(T.yaw)*cp*T.d,Math.sin(T.pit)*T.d,T.z+Math.cos(T.yaw)*cp*T.d);cam.up.set(0,1,0);cam.lookAt(T.x,0,T.z);
    cam.near=Math.max(1,T.d*.02);cam.far=T.d*6+9000;cam.updateProjectionMatrix();S.fog.near=T.d*2.2+2000;S.fog.far=T.d*6+9000;
    // the 2D map keeps drawing (phones draw it only while open): refresh the ground texture while it is not finished
    const rd=WM.ready?1:0;if(lastG<1&&(rd||performance.now()-(render.gt||0)>1500)){render.gt=performance.now();groundCanvas();gTex.needsUpdate=true;lastG=rd}
    const f=player.car||player.hum||focus,h=player.car?player.car.h:player.hum?player.hum.h:0,sc=Math.max(2.2,T.d*.016);me.position.set(f.x,.3,f.z);me.scale.setScalar(sc);me.userData.a.rotation.y=h;
    try{const t=target()||(offer()?offer().pos:null);pin.visible=!!t;if(t){pin.position.set(t.x,0,t.z);pin.scale.setScalar(sc*1.1)}}catch(e){pin.visible=false}
    const at=renderer.autoClear;renderer.autoClear=true;renderer.setRenderTarget(null);renderer.render(S,cam);renderer.autoClear=at;labels(cam,0)}
  const pv=new THREE.Vector3();
  function labels(C_,gy){placePin(C_);const r=lab.getBoundingClientRect(),dp=Math.min(2,window.devicePixelRatio||1);const W=Math.round(r.width*dp),H=Math.round(r.height*dp);if(lab.width!==W||lab.height!==H){lab.width=W;lab.height=H}
    const q=lab.getContext('2d');q.setTransform(dp,0,0,dp,0,0);q.clearRect(0,0,r.width,r.height);q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';
    const P=(x,z,y)=>{pv.set(x,(y||0)+gy,z).project(C_);if(pv.z>1||pv.z<-1)return null;return[(pv.x*.5+.5)*r.width,(-pv.y*.5+.5)*r.height]};
    const txt=(s,x,y,fs,w,col)=>{q.font=w+' '+fs+'px system-ui,sans-serif';q.lineWidth=4;q.strokeStyle='rgba(255,255,255,.92)';q.strokeText(s,x,y);q.fillStyle=col;q.fillText(s,x,y)};
    if(T.d<1500)for(const l of WM.stl()){if(!l[4]&&T.d>650)continue;const p=P(l[1],l[2],1);if(!p||p[0]<-50||p[0]>r.width+50||p[1]<-20||p[1]>r.height+20)continue;txt(l[0],p[0],p[1],l[4]?13:11,l[4]?'700':'600','#57524b')}
    const seen=new Set();for(const L of WM.LAB){if(seen.has(L[0]))continue;seen.add(L[0]);const big=L[3]===0;if(!big&&T.d>3500)continue;const p=P(L[1],L[2],big?30:8);if(!p||p[0]<-60||p[0]>r.width+60||p[1]<-20||p[1]>r.height+20)continue;txt(L[0],p[0],p[1],big?17:13,big?'800':'700',L[0].startsWith('כביש')?'#a85a12':'#3f3b35')}
    if(r.width<900)return;q.font='600 13px system-ui,sans-serif';q.fillStyle='rgba(255,255,255,.85)';const hn='גרירה = הזזה · צביטה = זום · שתי אצבעות = סיבוב והטיה · לחיצה = סיכה ושיגור';const w=q.measureText(hn).width+20;q.fillRect(r.width/2-w/2,46,w,24);q.fillStyle='#3f3b35';q.fillText(hn,r.width/2,58)}
  return{get on(){return on&&OK&&game.mode==='map'},open(){if(!OK)return;ui();if(on&&!render.o){render.o=1;T.x=focus.x;T.z=focus.z}if(on){T.x=focus.x;T.z=focus.z;T.d=Math.round(RD*.7);T.pit=Math.max(T.pit,.85)}pinW=null;sync()},close(){realOff();pinW=null;if(pop)pop.style.display='none';if(lab)sync()},render,T,build:()=>{if(!S)build()},get S(){return S}}})();
window.__M3D=M3D;
