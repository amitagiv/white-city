/* ---------- military jets (v40): F-22 Raptor, F-35 Lightning II, F-117 Nighthawk, SR-71 Blackbird, F-15 Eagle, F-16 Fighting Falcon, F/A-18 Hornet.
   Simplified but true-to-shape models (lofted fuselage, real wing/tail planforms, canted fins, nacelles), and flight models tuned so that full
   afterburner levels off at each type's real top speed. Origin = ground under the wheels, nose towards +z. ---------- */
const MIL=(()=>{
  function loft(S,n){ // S: [z, halfWidth, yBottom, yTop, exponent]
    const P=[],I=[];for(const[z,hw,yb,yt,e]of S){const cy=(yb+yt)/2,ry=Math.max(.001,(yt-yb)/2),ex=e||2.5;for(let j=0;j<n;j++){const a=j/n*2*PI,c=Math.cos(a),s=Math.sin(a);
      P.push(hw*Math.sign(c)*Math.pow(Math.abs(c),2/ex),cy+ry*Math.sign(s)*Math.pow(Math.abs(s),2/ex),z)}}
    for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;I.push(a,c,b,b,c,d)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
  function plan(pts,y,t){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});g.rotateX(PI/2);g.translate(0,y+t,0);return g}
  function fin(pts,t){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});g.rotateY(-PI/2);g.translate(t/2,0,0);return g}
  const glass=new THREE.MeshPhysicalMaterial({color:C('#d6a64a'),roughness:.03,metalness:.4,transparent:true,opacity:.55,depthWrite:false,envMapIntensity:2.4,clearcoat:1});
  const darkM=new THREE.MeshStandardMaterial({color:C('#17191c'),roughness:.55,metalness:.4}),tireM=new THREE.MeshStandardMaterial({color:C('#1b1b1b'),roughness:.9});
  const skin=c=>new THREE.MeshPhysicalMaterial({color:C(c),roughness:.48,metalness:.25,clearcoat:.25,clearcoatRoughness:.5,envMapIntensity:.9});
  // type definitions: geometry + flight model (top speed v in m/s at full afterburner; cd0 is solved so thrust = drag there)
  const T={
    f22:{n:'F-22 ראפטור',col:'#8f969d',m:27000,S:78,AR:2.36,v:669,T:312000,ab:.36,len:18.9,
      body:[[9.4,.02,2.05,2.1,2],[8.6,.32,1.72,2.32],[7.2,.62,1.5,2.62],[5.6,.9,1.36,2.78],[3.6,1.75,1.25,2.6,4],[1,2.1,1.2,2.4,4],[-3,1.95,1.25,2.3,4],[-6.4,1.55,1.4,2.2,4],[-8.6,1.2,1.5,2.1,4],[-9.5,1.1,1.55,2.05,4]],
      wing:[[0,3.4],[6.8,-2.6],[6.8,-4.6],[0,-4.2],[-6.8,-4.6],[-6.8,-2.6]],wy:1.78,wt:.16,
      stab:[[0,-6.2],[4.4,-8.6],[4.4,-9.8],[0,-9.4],[-4.4,-9.8],[-4.4,-8.6]],sy:1.86,
      fins:[{p:[[-4.6,0],[-8.7,0],[-9.8,3.0],[-7.6,3.0]],x:1.55,y:2.0,cant:.47}],can:[5.3,2.62,2.6,.48,.42],eng:[[.7,1.75,-9.6,.48],[-.7,1.75,-9.6,.48]],sq:1,
      gear:[[0,0,5.6],[1.6,0,-1.6],[-1.6,0,-1.6]]},
    f35:{n:'F-35 לייטנינג',col:'#7d838a',m:22000,S:42.7,AR:2.68,v:536,T:191000,ab:.32,len:15.7,
      body:[[7.9,.02,1.9,1.95,2],[7.1,.3,1.6,2.2],[5.6,.62,1.4,2.5],[3.8,.9,1.25,2.66],[2,1.6,1.2,2.6,4],[-1,1.7,1.2,2.4,4],[-4.6,1.25,1.3,2.2,3],[-6.9,.75,1.5,2.05],[-7.6,.62,1.55,2.0]],
      wing:[[0,2.3],[5.35,-2.2],[5.35,-3.8],[0,-3.4],[-5.35,-3.8],[-5.35,-2.2]],wy:1.7,wt:.15,
      stab:[[0,-4.8],[3.3,-6.6],[3.3,-7.6],[0,-7.2],[-3.3,-7.6],[-3.3,-6.6]],sy:1.8,
      fins:[{p:[[-3.6,0],[-6.6,0],[-7.5,2.4],[-5.8,2.4]],x:1.25,y:1.9,cant:.44}],can:[3.9,2.5,2.4,.46,.4],eng:[[0,1.78,-7.7,.55]],gear:[[0,0,4.4],[1.4,0,-1.4],[-1.4,0,-1.4]]},
    f117:{n:'F-117 נייטהוק',col:'#1d1f22',m:18000,S:85,AR:1.65,v:276,T:96000,ab:0,len:20.1,facet:1,
      body:[[10,.02,1.6,1.62,1],[7.5,.9,1.25,2.2,1],[4.5,1.7,1.15,2.75,1],[1,2.6,1.1,2.8,1],[-4,2.6,1.15,2.4,1],[-8.8,1.6,1.3,1.95,1],[-10,.9,1.45,1.75,1]],
      wing:[[0,7.5],[6.65,-5.5],[6.65,-7],[2.4,-7.6],[0,-9.6],[-2.4,-7.6],[-6.65,-7],[-6.65,-5.5]],wy:1.4,wt:.22,
      stab:null,fins:[{p:[[-5.8,0],[-9.2,0],[-10.4,3.2],[-8.6,3.2]],x:1.2,y:2.1,cant:.75}],can:[5,2.6,2.6,.5,.38],eng:[[.9,1.6,-9.8,.25],[-.9,1.6,-9.8,.25]],noAB:1,
      gear:[[0,0,6.0],[1.8,0,-1.2],[-1.8,0,-1.2]]},
    sr71:{n:'SR-71 בלקבירד',col:'#16181b',m:55000,S:170,AR:1.7,v:983,T:520000,ab:.4,len:32.7,vr:200,
      body:[[16.4,.02,2.3,2.32,2],[13,.55,2.05,2.75],[9,1.2,1.95,2.95,3],[5,2.0,1.9,3.0,4],[0,2.1,1.9,2.95,4],[-6,1.9,1.95,2.8,4],[-12,1.2,2.0,2.6,3],[-16,.6,2.1,2.45]],
      wing:[[0,6],[3.2,1.5],[8.2,-11],[8.2,-14.5],[0,-14],[-8.2,-14.5],[-8.2,-11],[-3.2,1.5]],wy:2.2,wt:.18,stab:null,
      fins:[{p:[[-10.6,0],[-14.6,0],[-15.6,3.4],[-13.4,3.4]],x:4.2,y:2.7,cant:-.26}],nac:[[4.2,2.45,-16,7.5,.95]],can:[10.4,2.9,2.4,.42,.36],
      eng:[[4.2,2.45,-16.3,.82],[-4.2,2.45,-16.3,.82]],gear:[[0,0,9.0],[2.3,0,-3.5],[-2.3,0,-3.5]]},
    f15:{n:'F-15 איגל',col:'#9aa1a8',m:20000,S:56.5,AR:3.0,v:736,T:258000,ab:.38,len:19.4,
      body:[[9.7,.02,2.0,2.05,2],[8.6,.36,1.72,2.38],[6.6,.65,1.5,2.75],[4.6,.75,1.45,2.95],[3,1.9,1.35,2.55,5],[-2,1.9,1.35,2.4,5],[-6.6,1.6,1.45,2.25,4],[-9.4,1.25,1.6,2.1,3]],
      wing:[[0,2.2],[1.8,2.1],[6.5,-2.8],[6.5,-4.1],[0,-3.6],[-6.5,-4.1],[-6.5,-2.8],[-1.8,2.1]],wy:1.95,wt:.16,
      stab:[[0,-6.2],[4.3,-8.0],[4.3,-9.4],[0,-9.2],[-4.3,-9.4],[-4.3,-8.0]],sy:1.85,
      fins:[{p:[[-5.6,0],[-9.0,0],[-9.9,3.2],[-8.0,3.2]],x:1.4,y:2.2,cant:0}],can:[5.6,2.85,2.9,.48,.45],eng:[[.62,1.8,-9.5,.55],[-.62,1.8,-9.5,.55]],gear:[[0,0,5.4],[1.4,0,-1.4],[-1.4,0,-1.4]]},
    f16:{n:'F-16 פייטינג פלקון',col:'#a7adb3',m:12000,S:27.9,AR:3.2,v:589,T:129000,ab:.36,len:15.1,
      body:[[7.6,.02,1.95,2.0,2],[6.6,.32,1.7,2.3],[4.8,.55,1.5,2.65],[3,.65,1.2,2.75],[0,.9,1.15,2.45],[-3.6,.85,1.3,2.3],[-6.6,.55,1.5,2.15],[-7.5,.48,1.6,2.05]],
      wing:[[0,3.2],[.9,2.4],[4.7,-1.3],[4.7,-2.3],[0,-2.0],[-4.7,-2.3],[-4.7,-1.3],[-.9,2.4]],wy:1.78,wt:.13,
      stab:[[0,-5],[2.8,-6.6],[2.8,-7.4],[0,-7.1],[-2.8,-7.4],[-2.8,-6.6]],sy:1.8,fins:[{p:[[-3.8,0],[-6.6,0],[-7.2,3.2],[-5.7,3.2]],x:0,y:2.3,cant:0}],
      can:[4.4,2.7,2.7,.42,.42],eng:[[0,1.82,-7.6,.5]],gear:[[0,0,4.4],[1.2,0,-.6],[-1.2,0,-.6]]},
    fa18:{n:'F/A-18 הורנט',col:'#8c939a',m:16800,S:38,AR:3.5,v:532,T:196000,ab:.34,len:17.1,
      body:[[8.5,.02,1.95,2.0,2],[7.4,.34,1.7,2.32],[5.6,.6,1.5,2.68],[3.6,1.3,1.4,2.7,3],[0,1.6,1.3,2.45,4],[-4,1.45,1.35,2.3,4],[-7.6,1.05,1.55,2.1,3],[-8.5,.95,1.6,2.05]],
      wing:[[0,2.6],[1.3,1.6],[6.2,-1.6],[6.2,-2.8],[0,-2.4],[-6.2,-2.8],[-6.2,-1.6],[-1.3,1.6]],wy:1.75,wt:.14,
      stab:[[0,-5.6],[3.3,-7.2],[3.3,-8.2],[0,-7.9],[-3.3,-8.2],[-3.3,-7.2]],sy:1.85,fins:[{p:[[-3.0,0],[-6.0,0],[-7.1,3.0],[-5.2,3.0]],x:1.3,y:2.1,cant:.35}],
      can:[4.8,2.66,2.7,.46,.42],eng:[[.6,1.8,-8.6,.48],[-.6,1.8,-8.6,.48]],gear:[[0,0,4.9],[1.6,0,-.9],[-1.6,0,-.9]]}};
  const GEO={};
  function build(k){if(GEO[k])return GEO[k];const D=T[k];const body=[],dark=[],gl=[];
    let fus=loft(D.body,D.facet?6:20);if(D.facet)fus=fus.toNonIndexed(),fus.computeVertexNormals();body.push({g:fus});
    const w=plan(D.wing,D.wy,D.wt);if(D.facet){w.computeVertexNormals()}body.push({g:w});
    if(D.nac)for(const[x,y,z,l,r]of D.nac)for(const s of[1,-1]){const c=new THREE.CylinderGeometry(r,r*.92,l*2,18);c.rotateX(PI/2);c.translate(s*x,y,z+l);body.push({g:c});
      const sp=new THREE.ConeGeometry(r*.75,4.2,16);sp.rotateX(PI/2);sp.translate(s*x,y,z+l*2+2.1);body.push({g:sp})}
    for(const[x,y,z,r]of D.eng){const c=new THREE.CylinderGeometry(r,r*1.06,1.6,16,1,true);c.rotateX(PI/2);c.translate(x,y,z+.6);dark.push({g:c})}
    if(!D.facet&&!D.nac)for(const s of[1,-1]){const ib=new THREE.BoxGeometry(.55,.8,1.6);ib.translate(s*(D.can[3]+.45),D.can[1]-.85,D.can[0]-1.6);dark.push({g:ib})}
    const cg=new THREE.SphereGeometry(1,20,12,0,2*PI,0,PI/2);cg.scale(D.can[3],D.can[4],D.can[2]);cg.translate(0,D.can[1]-.05,D.can[0]);gl.push({g:cg});
    // gear (struts + wheels), stabilisers and fins are separate so the animation can move them
    const gear=[];for(const[x,y,z]of D.gear){const st=new THREE.CylinderGeometry(.06,.06,1.25,8);st.translate(x,.85,z);gear.push({g:st,c:C('#c9ccd0')});const wh=new THREE.CylinderGeometry(.32,.32,.22,14);wh.rotateZ(PI/2);wh.translate(x,.32,z);gear.push({g:wh,c:C('#151515')})}
    const flame=r=>{const L=[];for(const[x,y,z,rr]of D.eng){const c=new THREE.ConeGeometry(rr*.8,r*rr*4.5,16,1,true);c.rotateX(-PI/2);c.translate(x,y,z-r*rr*2.2);L.push({g:c})}return merge(L)};
    return GEO[k]={body:merge(body),dark:merge(dark),glass:merge(gl),gear:merge(gear),fl:flame(1),fl2:flame(.55),D}}
  function make(k){const B=build(k),D=B.D,G=new THREE.Group(),mat=skin(D.col);const mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
    mk(B.body,mat);mk(B.dark,darkM);mk(B.glass,glass,false);const gear=mk(B.gear,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.3}));
    const piv=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);G.add(g);return g};
    let sL=new THREE.Group(),sR=new THREE.Group(),rud=new THREE.Group();G.add(sL,sR,rud);
    if(D.stab){const h=D.stab;const half=s=>h.filter(p=>s*p[0]>=0);const mkS=s=>{const pts=s>0?h.filter(p=>p[0]>=0):h.filter(p=>p[0]<=0);const g=plan(pts,0,.1);const z0=pts.reduce((a,p)=>a+p[1],0)/pts.length;g.translate(0,0,-z0);
        const pv=piv(0,D.sy,z0);const o=new THREE.Mesh(g,mat);o.castShadow=true;pv.add(o);return pv};sL=mkS(1);sR=mkS(-1)}
    for(const f of D.fins){const xs=f.x?[f.x,-f.x]:[0];for(const x of xs){const g=fin(f.p,.12);const pv=piv(x,f.y,0);const o=new THREE.Mesh(g,mat);o.castShadow=true;pv.rotation.z=(x>0?-1:1)*f.cant;pv.add(o);if(!D.stab&&x>0)sL=pv;else if(!D.stab&&x<0)sR=pv;if(x<=0)rud=pv}}
    if(D.stab&&D.fins[0].x)rud=new THREE.Group();
    const fl=new THREE.Mesh(B.fl,flameMat.clone()),fl2=new THREE.Mesh(B.fl2,flameMat2.clone());G.add(fl,fl2);
    const lamp=(c,x,y,z)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),new THREE.MeshBasicMaterial({color:C(c)}));m.position.set(x,y,z);G.add(m);return m};
    const ws=D.wing.reduce((a,p)=>Math.max(a,Math.abs(p[0])),0),wz=D.wing.find(p=>Math.abs(p[0])===ws)[1];
    const navL=lamp('#ff2a1a',ws,D.wy+.1,wz),navR=lamp('#22ff5a',-ws,D.wy+.1,wz),navT=lamp('#ffffff',0,D.wy+.2,-D.len/2),beacon=lamp('#ff1a10',0,D.can[1]+.4,D.can[0]-3),strL=lamp('#ffffff',ws,D.wy+.1,wz-.4),strR=lamp('#ffffff',-ws,D.wy+.1,wz-.4),land=lamp('#fff6dc',0,.8,D.gear[0][2]+.3);
    const pil=new THREE.Group();{const hm=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8),new THREE.MeshStandardMaterial({color:C('#dfe2e4'),roughness:.35}));hm.position.set(0,D.can[1]+.25,D.can[0]);pil.add(hm)}pil.visible=false;G.add(pil);
    scene.add(G);const S={flapL:new THREE.Group(),flapR:new THREE.Group(),ailL:new THREE.Group(),ailR:new THREE.Group()};
    return{G,S,elev:sL,elev2:sR,rud,gear,fl,fl2,pr:new THREE.Group(),pm:new THREE.Group(),disc:{material:{opacity:0}},lights:{navL,navR,navT,beacon,strL,strR,land},pil,jet:true,noAB:!!D.noAB}}
  function cfg(k){const D=T[k],dry=D.T*(1-D.ab),abT=D.T*D.ab;const cd0=2*D.T/(RHO*D.S*D.v*D.v);const L=D.len/2,ws=D.wing.reduce((a,p)=>Math.max(a,Math.abs(p[0])),0),wz=D.wing.find(p=>Math.abs(p[0])===ws)[1];
    const g=D.gear;return{m:D.m,S:D.S,AR:D.AR,cd0,cl0:.04,CLa:3.5,stall:.44,flaps:false,pr:2.2,rr:D.v>800?2.6:4.8,yr:.8,crash:7.5,rot:-.2,vr:D.vr||140,mb:1.2,tr:1.5,
      thrust:(V,s)=>D.ab?V.thr*dry/.92*Math.min(1,1)*(V.thr>.92?.92/V.thr:1)+(V.thr>.92?(V.thr-.92)/.08*abT:0):V.thr*D.T,
      pts:[['n',V3(g[0][0],0,g[0][2])],['l',V3(g[1][0],0,g[1][2])],['r',V3(g[2][0],0,g[2][2])],['t',V3(0,1.4,-L+.4)],['wl',V3(ws,D.wy,wz)],['wr',V3(-ws,D.wy,wz)],['p',V3(0,D.body[0][2],L)],['b',V3(0,1.0,0)]]}}
  const CF={};for(const k in T)CF[k]=cfg(k);
  return{T,make,cfg:k=>CF[k],name:k=>T[k].n};
})();
