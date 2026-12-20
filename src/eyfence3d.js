  // v126: every railing, slat fence and mesh fence in Even Yehuda is modelled in 3D (Amit: "make them 3D modelled").
  // Until v125 these were alpha-cut textured quads (panel()/fenceUV()). Now each run is cut into modules
  // (railing 1.2 m: 10 square bars + top and bottom rail; slat fence 1.2 m: 8 horizontal boards with real gaps + a post;
  // welded mesh 2 m: 4 mm wires on a 5 x 20 cm grid + top tube + post), instanced per 96 m cell, scaled to the bay
  // length and the fence height and tinted per run (instanceColor). Cells are drawn within FEN3.R of the camera.
  const FEN3=window.__FEN3=(()=>{
    const L={rail:[],slat:[],mesh:[]},LEN={rail:1.2,slat:1.2,mesh:2.0};
    // merge boxes [w,h,d,cx,cy,cz,uo,vo] into one indexed geometry with uvs
    const boxes=list=>{const P=[],N=[],U=[],I=[];let o=0;
      for(const b of list){const g=new THREE.BoxGeometry(b[0],b[1],b[2]);g.translate(b[3],b[4],b[5]);const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array,ix=g.index.array;
        for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<u.length;i+=2){U.push(u[i]+(b[6]||0),u[i+1]+(b[7]||0))}for(let i=0;i<ix.length;i++)I.push(ix[i]+o);o+=p.length/3;g.dispose()}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
    const G={};
    { // railing: square 18 mm bars every 12 cm between a bottom rail and a flat top rail
      const b=[];for(let k=0;k<10;k++)b.push([.018,.95,.018,.06+k*.12,.5,0]);b.push([1.205,.035,.04,.6,.982,0],[1.205,.03,.03,.6,.05,0]);G.rail=boxes(b)}
    { // slat fence: 8 boards 10 cm high, 2.5 cm gaps, 2 cm thick, on a 5 cm aluminium post at the module start; board uvs offset so the grain never repeats in step
      const b=[];for(let k=0;k<8;k++)b.push([1.21,.1,.02,.6,.0625+k*.125,0,(k*.37)%1,(k*.61)%1]);b.push([.05,1.02,.05,0,.51,-.025]);G.slat=boxes(b)}
    { // welded mesh panel: vertical wires every 5 cm, horizontal every 20 cm, top tube, post
      const b=[];for(let k=0;k<40;k++)b.push([.004,1,.004,.025+k*.05,.5,0]);for(let k=0;k<6;k++)b.push([2.0,.004,.004,1,.02+k*.19,.004]);b.push([2.0,.035,.035,1,1.0,0],[.05,1.05,.05,0,.52,0]);G.mesh=boxes(b)}
    const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#d8d8d8';g.fillRect(0,0,256,256);
      let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};for(let i=0;i<260;i++){const y=r()*256,a=.05+r()*.12;g.strokeStyle=r()<.5?'rgba(0,0,0,'+a+')':'rgba(255,255,255,'+a*.8+')';g.lineWidth=.6+r()*1.6;g.beginPath();g.moveTo(0,y);for(let x=0;x<=256;x+=16)g.lineTo(x,y+Math.sin(x*.03+i)*1.5);g.stroke()}
      for(let i=0;i<10;i++){const x=r()*256,y=r()*256;g.fillStyle='rgba(60,40,20,.18)';g.beginPath();g.ellipse(x,y,6+r()*6,2+r()*2,0,0,6.3);g.fill()}
      const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
      // the composite-wood scan (v124) once it is loaded
      if(!window.__ULTRA){const im=new Image();im.onload=()=>{try{const q=c.getContext('2d');q.save();q.translate(128,128);q.rotate(Math.PI/2);q.drawImage(im,-128,-128,256,256);q.restore();const D=q.getImageData(0,0,256,256),P=D.data;let m=0;for(let i=0;i<P.length;i+=4)m+=P[i]*.3+P[i+1]*.59+P[i+2]*.11;m/=P.length/4;for(let i=0;i<P.length;i+=4){const l=(P[i]*.3+P[i+1]*.59+P[i+2]*.11)/m,v=Math.min(255,225*Math.pow(l,1.2));P[i]=P[i+1]=P[i+2]=v}q.putImageData(D,0,0);t.needsUpdate=true}catch(e){}};im.src=(window.__MODEL_BASE||'')+'tex/ey/slat3_diff.jpg'}
      return t})();
    const M={rail:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:.55,envMapIntensity:.8}),
      slat:new THREE.MeshStandardMaterial({color:0xffffff,map:grain,roughness:.72,metalness:.04,envMapIntensity:.5}),
      mesh:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:.6,envMapIntensity:.8})};
    const CDM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
    const CELLS=[];let built=false;
    // a run from (x0,z0) to (x1,z1) on base height y0, height h, colour col (THREE.Color)
    function add(k,x0,z0,x1,z1,y0,h,col){if(built||!L[k])return;const l=Math.hypot(x1-x0,z1-z0);if(l<.05||!(h>0))return;const n=Math.max(1,Math.round(l/LEN[k])),dx=(x1-x0)/l,dz=(z1-z0)/l,ry=Math.atan2(-dz,dx),s=l/n/LEN[k];
      for(let i=0;i<n;i++)L[k].push(x0+dx*l*i/n,y0,z0+dz*l*i/n,ry,s,h,col.r,col.g,col.b)}
    function build(){if(built)return;built=true;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),c=new THREE.Color();let tot=0;
      for(const k in L){const A=L[k],B=new Map();for(let i=0;i<A.length;i+=9){const key=Math.floor(A[i]/96)*10000+Math.floor(A[i+2]/96);let a=B.get(key);if(!a)B.set(key,a=[]);a.push(i)}
        for(const[,ids]of B){const im=new THREE.InstancedMesh(G[k],M[k],ids.length);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
          ids.forEach((i,j)=>{q.setFromAxisAngle(up,A[i+3]);m4.compose(v.set(A[i],A[i+1],A[i+2]),q,sc.set(A[i+4],A[i+5],1));im.setMatrixAt(j,m4);c.setRGB(A[i+6],A[i+7],A[i+8]);im.setColorAt(j,c);
            x0=Math.min(x0,A[i]);x1=Math.max(x1,A[i]);y0=Math.min(y0,A[i+1]);y1=Math.max(y1,A[i+1]+A[i+5]);z0=Math.min(z0,A[i+2]);z1=Math.max(z1,A[i+2])});
          const sp=new THREE.Sphere(new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),Math.hypot(x1-x0,y1-y0,z1-z0)/2+3);im.geometry=im.geometry;im.frustumCulled=true;
          // InstancedMesh culls with the geometry sphere (shared by every cell): give each cell its own
          const gg=new THREE.BufferGeometry();for(const a in G[k].attributes)gg.setAttribute(a,G[k].attributes[a]);gg.setIndex(G[k].index);gg.boundingSphere=sp;im.geometry=gg;
          im.castShadow=!LITE;im.receiveShadow=true;im.customDepthMaterial=CDM;im.layers.set(1);im.visible=false;im.name='ey_fen3_'+k;im.userData.fk=k;im.userData.bs=sp;scene.add(im);CELLS.push(im);tot+=ids.length}
        L[k]=null}
      console.log('EY 3D fences: instances',tot,'cells',CELLS.length)}
    const R={rail:LITE?110:190,slat:LITE?150:260,mesh:LITE?90:150};
    function vis(cx,cz,far){for(const m of CELLS){const s=m.userData.bs;m.visible=far>0&&Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<R[m.userData.fk]}}
    return{add,build,vis,CELLS,R,M}})();
