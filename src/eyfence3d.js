  // v126: every railing, slat fence and mesh fence in Even Yehuda is modelled in 3D (Amit: "make them 3D modelled").
  // Until v125 these were alpha-cut textured quads (panel()/fenceUV()). Now each run is cut into modules
  // (railing 1.2 m: 10 square bars + top and bottom rail; slat fence 1.2 m: 8 horizontal boards with real gaps + a post;
  // welded mesh 2 m: 4 mm wires on a 5 x 20 cm grid + top tube + post), instanced per 96 m cell, scaled to the bay
  // length and the fence height and tinted per run (instanceColor). Cells are drawn within FEN3.R of the camera.
  const FEN3=window.__FEN3=(()=>{
    const L={rail:[],slat:[],mesh:[],post:[]},LEN={rail:1.2,slat:1.2,mesh:2.0,post:1},PS=new Set();
    // merge boxes [w,h,d,cx,cy,cz,uo,vo] into one indexed geometry with uvs
    const boxes=(list,lv)=>{const P=[],N=[],U=[],I=[];let o=0;// lv 1: no end caps, lv 2: front and back faces only (v150, further away)
      for(const b of list){if(lv){const g=new THREE.BoxGeometry(b[0],b[1],b[2]);g.translate(b[3],b[4],b[5]);const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array;
          for(const f of lv===2||Math.min(b[0],b[1])<.006?[4,5]:b[1]>b[0]?[0,1,4,5]:[2,4,5]){for(let i=f*4;i<f*4+4;i++){P.push(p[i*3],p[i*3+1],p[i*3+2]);N.push(n[i*3],n[i*3+1],n[i*3+2]);U.push(u[i*2]+(b[6]||0),u[i*2+1]+(b[7]||0))}I.push(o,o+2,o+1,o+2,o+3,o+1);o+=4}continue}
        const g=new THREE.BoxGeometry(b[0],b[1],b[2]);g.translate(b[3],b[4],b[5]);const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array,ix=g.index.array;
        for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<u.length;i+=2){U.push(u[i]+(b[6]||0),u[i+1]+(b[7]||0))}for(let i=0;i<ix.length;i++)I.push(ix[i]+o);o+=p.length/3;g.dispose()}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
    const G={};
    { // railing: square 18 mm bars every 12 cm between a bottom rail and a flat top rail
      const b=[];for(let k=0;k<10;k++)b.push([.018,.95,.018,.06+k*.12,.5,0]);b.push([1.205,.035,.04,.6,.982,0],[1.205,.03,.03,.6,.05,0]);G.rail=[boxes(b),boxes(b,1),boxes(b,2)]}
    { // slat fence: 8 boards 10 cm high, 2.5 cm gaps, 2 cm thick, on a 5 cm aluminium post at the module start; board uvs offset so the grain never repeats in step
      const b=[];for(let k=0;k<8;k++)b.push([1.21,.1,.02,.6,.0625+k*.125,0,(k*.37)%1,(k*.61)%1]);b.push([.05,1.02,.05,0,.51,-.025]);G.slat=[boxes(b),boxes(b,1),boxes(b,2)]}
    { // welded mesh panel: vertical wires every 5 cm, horizontal every 20 cm, top tube, post
      const b=[];for(let k=0;k<40;k++)b.push([.004,1,.004,.025+k*.05,.5,0]);for(let k=0;k<6;k++)b.push([2.0,.004,.004,1,.02+k*.19,.004]);b.push([2.0,.035,.035,1,1.0,0],[.05,1.05,.05,0,.52,0]);G.mesh=[boxes(b),boxes(b,1),boxes(b,2)]}
    {const b=[[.045,1.0,.045,0,.5,0],[.052,.012,.052,0,1.0,0],[.12,.012,.12,0,.006,0]];for(const u of[-1,1])for(const w of[-1,1])b.push([.016,.014,.016,u*.042,.018,w*.042]);G.post=[boxes(b),boxes(b.slice(0,3),1),boxes(b.slice(0,1),2)]}// v172: the post of a railing: foot plate with four bolts, cap
    const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#d8d8d8';g.fillRect(0,0,256,256);
      let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};for(let i=0;i<260;i++){const y=r()*256,a=.05+r()*.12;g.strokeStyle=r()<.5?'rgba(0,0,0,'+a+')':'rgba(255,255,255,'+a*.8+')';g.lineWidth=.6+r()*1.6;g.beginPath();g.moveTo(0,y);for(let x=0;x<=256;x+=16)g.lineTo(x,y+Math.sin(x*.03+i)*1.5);g.stroke()}
      for(let i=0;i<10;i++){const x=r()*256,y=r()*256;g.fillStyle='rgba(60,40,20,.18)';g.beginPath();g.ellipse(x,y,6+r()*6,2+r()*2,0,0,6.3);g.fill()}
      const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
      // the composite-wood scan (v124) once it is loaded
      if(!window.__ULTRA){const im=new Image();im.onload=()=>{try{const q=c.getContext('2d');q.save();q.translate(128,128);q.rotate(Math.PI/2);q.drawImage(im,-128,-128,256,256);q.restore();const D=q.getImageData(0,0,256,256),P=D.data;let m=0;for(let i=0;i<P.length;i+=4)m+=P[i]*.3+P[i+1]*.59+P[i+2]*.11;m/=P.length/4;for(let i=0;i<P.length;i+=4){const l=(P[i]*.3+P[i+1]*.59+P[i+2]*.11)/m,v=Math.min(255,225*Math.pow(l,1.2));P[i]=P[i+1]=P[i+2]=v}q.putImageData(D,0,0);t.needsUpdate=true}catch(e){}};im.src=(window.__MODEL_BASE||'')+'tex/ey/slat3_diff.jpg'}
      return t})();
    const M={rail:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:.55,envMapIntensity:.8}),
      slat:new THREE.MeshStandardMaterial({color:0xffffff,map:grain,roughness:.72,metalness:.04,envMapIntensity:.5}),
      mesh:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:.6,envMapIntensity:.8})};M.post=M.rail;
    const CDM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
    const SETS=[];let built=false;
    // a run from (x0,z0) to (x1,z1) on base height y0, height h, colour col (THREE.Color)
    function add(k,x0,z0,x1,z1,y0,h,col,y1){if(built||!L[k])return;const l=Math.hypot(x1-x0,z1-z0);if(l<.05||!(h>0))return;const n=Math.max(1,Math.round(l/LEN[k])),dx=(x1-x0)/l,dz=(z1-z0)/l,ry=Math.atan2(-dz,dx),s=l/n/LEN[k];
      for(let i=0;i<n;i++)L[k].push(x0+dx*l*i/n,y0+(y1===undefined?0:(y1-y0)*i/n),z0+dz*l*i/n,ry,s,h,col.r,col.g,col.b,y1===undefined?0:(y1-y0)/l)}
    function post(x,y,z,ry,h,col){const k=Math.round(x*20)+'_'+Math.round(z*20);if(built||PS.has(k))return;PS.add(k);L.post.push(x,y,z,ry,1,h,col.r,col.g,col.b,0)}
    const R={rail:LITE?140:220,slat:LITE?180:290,mesh:LITE?120:180,post:LITE?45:90};
    // v150: packed by lodinst.js (only the fences in view, simpler boxes further away) instead of one mesh per 96 m cell
    function build(){if(built)return;built=true;PS.clear();const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);let tot=0;
      for(const k in L){const A=L[k],n=A.length/10;L[k]=null;if(!n)continue;const M4=new Float32Array(n*16),C=new Float32Array(n*3);
        for(let j=0;j<n;j++){const i=j*10;q.setFromAxisAngle(up,A[i+3]);m4.compose(v.set(A[i],A[i+1],A[i+2]),q,sc.set(A[i+4],A[i+5],1));m4.elements[1]=A[i+9]*A[i+4];m4.toArray(M4,j*16);C[j*3]=A[i+6];C[j*3+1]=A[i+7];C[j*3+2]=A[i+8]}
        const S=LODI.add({g:G[k][0],geos:G[k],mat:M[k],M:M4,C,cast:!LITE,depth:CDM,mask:2,name:'ey_fen3_'+k,slim:1,max:R[k]});SETS.push([k,S]);tot+=n}
      console.log('EY 3D fences: instances',tot)}
    function vis(cx,cz,far){for(const[k,S]of SETS)LODI.reach(S,far>0?R[k]:-1e9)}
    return{add,post,build,vis,SETS,R,M}})();
