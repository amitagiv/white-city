  // ---------------------------------------------------------------- v157: nothing flat up close. SOL = small tools that make real solids out of what used to be
  //  painted on a quad: glyphs() traces letters from a canvas and extrudes them, plate() is a pressed sheet-metal sign with a rounded edge and a thickness,
  //  flag() is a cloth with thickness that waves in the wind of the weather.
  const SLD=window.__SLD=(()=>{const LO=LITE||!!window.__MOB,GC=new Map();
    const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return a/2};
    const simp=(P,e)=>{if(P.length<5)return P;const keep=new Uint8Array(P.length),st=[];let far=0,fd=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[0][0],P[i][1]-P[0][1]);if(d>fd){fd=d;far=i}}
      const Q=[...P,P[0]];keep[0]=keep[far]=1;st.push([0,far],[far,P.length]);while(st.length){const[a,b]=st.pop();let m=0,k=-1;const dx=Q[b][0]-Q[a][0],dy=Q[b][1]-Q[a][1],l=Math.hypot(dx,dy)||1;for(let i=a+1;i<b;i++){const d=Math.abs((Q[i][0]-Q[a][0])*dy-(Q[i][1]-Q[a][1])*dx)/l;if(d>m){m=d;k=i}}if(m>e){keep[k]=1;st.push([a,k],[k,b])}}
      return P.filter((_,i)=>keep[i])};
    // outlines of what is opaque on a canvas (marching squares, linked into closed loops; outer loops and holes come out with opposite signs)
    function trace(D,W,H){const A=(x,y)=>x<0||y<0||x>=W||y>=H?0:D[(y*W+x)*4+3]/255,nx=new Map(),at=new Map(),ed=(x,y,h)=>(y+2)*(W+4)*2+(x+2)*2+h;
      const pt=(x,y,h)=>{const k=ed(x,y,h);if(!at.has(k)){const a=A(x,y),b=h?A(x,y+1):A(x+1,y),t=(.5-a)/(b-a||1e-6);at.set(k,h?[x,y+t]:[x+t,y])}return k};
      for(let y=-1;y<H;y++)for(let x=-1;x<W;x++){const a=A(x,y)>.5,b=A(x+1,y)>.5,c=A(x+1,y+1)>.5,d=A(x,y+1)>.5,q=a|b<<1|c<<2|d<<3;if(!q||q===15)continue;
        const T=()=>pt(x,y,0),R=()=>pt(x+1,y,1),B=()=>pt(x,y+1,0),L=()=>pt(x,y,1),s=(f,t)=>nx.set(f,t);
        switch(q){case 1:s(T(),L());break;case 2:s(R(),T());break;case 3:s(R(),L());break;case 4:s(B(),R());break;case 5:s(T(),L());s(B(),R());break;case 6:s(B(),T());break;case 7:s(B(),L());break;case 8:s(L(),B());break;case 9:s(T(),B());break;case 10:s(R(),T());s(L(),B());break;case 11:s(R(),B());break;case 12:s(L(),R());break;case 13:s(T(),R());break;case 14:s(L(),T());break}}
      const out=[];while(nx.size){const k0=nx.keys().next().value;let k=k0;const P=[];while(nx.has(k)){P.push(at.get(k));const n=nx.get(k);nx.delete(k);k=n}if(P.length>3)out.push(P)}return out}
    const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
    // raised letters: h = height of the line, w = widest allowed; centred on 0,0, back at z 0, front at z = dep
    function glyphs(text,h,w,dep,font){const key=[text,h,w,dep,font].join('|');if(GC.has(key))return GC.get(key);const N=LO?34:54,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),F=`${/^italic /.test(font||'')?'italic ':''}bold ${N}px ${(font||'Arial, sans-serif').replace('italic ','')}`;g.font=F;
      const tw=Math.ceil(g.measureText(text).width)+8;c.width=tw;c.height=Math.ceil(N*1.35);g.font=F;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillStyle='#000';g.fillText(text,tw/2,c.height*.5);
      const Ls=trace(g.getImageData(0,0,c.width,c.height).data,c.width,c.height).map(P=>simp(P,LO?.7:.36)).filter(P=>P.length>2&&Math.abs(area(P))>1.2);if(!Ls.length)return null;
      const big=Ls.reduce((a,b)=>Math.abs(area(b))>Math.abs(area(a))?b:a),sg=Math.sign(area(big)),O=Ls.filter(P=>Math.sign(area(P))===sg),Hh=Ls.filter(P=>Math.sign(area(P))!==sg);let k=h/N;if((tw-8)*k>w)k=w/(tw-8);
      const v=q=>new THREE.Vector2((q[0]-tw/2)*k,(c.height*.5-q[1])*k),sh=O.map(P=>{const s=new THREE.Shape(P.map(v));s.o=P;return s});for(const q of Hh){const p=q[0];let b=null;for(const s of sh)if(inP(s.o,p[0],p[1])&&(!b||Math.abs(area(s.o))<Math.abs(area(b.o))))b=s;if(b)b.holes.push(new THREE.Path(q.map(v)))}
      const G=new THREE.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:false,curveSegments:1});G.deleteAttribute('uv');
      if(dep<.1){/* on a wall: the back is never seen */const p=G.attributes.position,n=G.attributes.normal,A=[],B=[];for(let i=0;i<p.count;i+=3)if(n.getZ(i)>-.5)for(let j=i;j<i+3;j++){A.push(p.getX(j),p.getY(j),p.getZ(j));B.push(n.getX(j),n.getY(j),n.getZ(j))}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(A,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(B,3));GC.set(key,q);return q}
      GC.set(key,G);return G}
    // outlines for plates (metres, centred)
    const rrect=(w,h,r)=>{const P=[],n=LO?2:4;for(const[x,y,a]of[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2],[w/2-r,-h/2+r,3]])for(let k=0;k<=n;k++){const t=(a+k/n)*PI/2;P.push([x+Math.cos(t)*r,y+Math.sin(t)*r])}return P};
    const ngon=(n,R,a0)=>{const P=[];for(let k=0;k<n;k++){const t=(a0||0)+k/n*PI*2;P.push([Math.cos(t)*R,Math.sin(t)*R])}return P};
    // rounds the corners of any convex outline
    const round=(P,r)=>{const o=[],n=LO?2:4;for(let i=0;i<P.length;i++){const a=P[(i+P.length-1)%P.length],b=P[i],c=P[(i+1)%P.length],l1=Math.hypot(a[0]-b[0],a[1]-b[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),A=[b[0]+(a[0]-b[0])/l1*r,b[1]+(a[1]-b[1])/l1*r],C_=[b[0]+(c[0]-b[0])/l2*r,b[1]+(c[1]-b[1])/l2*r];for(let k=0;k<=n;k++){const t=k/n,u=1-t;o.push([u*u*A[0]+2*u*t*b[0]+t*t*C_[0],u*u*A[1]+2*u*t*b[1]+t*t*C_[1]])}}return o};
    // sheet-metal plate: P outline, th thickness, uv = [u0,v0,u1,v1] of the outline's box on the picture; the back is bare grey metal (its uv point at `wh`, a white spot)
    function plate(P,th,uv,wh,back){const s=new THREE.Shape(P.map(q=>new THREE.Vector2(q[0],q[1]))),b=th*.45,G=new THREE.ExtrudeGeometry(s,{depth:th-b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:LO?1:2,curveSegments:1});G.translate(0,0,b*.5);
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}const p=G.attributes.position,n=G.attributes.normal,U=G.attributes.uv,K=new Float32Array(p.count*3),bc=C(back||'#9a9fa3');
      for(let i=0;i<p.count;i++){const bk=n.getZ(i)<-.3;if(bk)U.setXY(i,wh[0],wh[1]);else U.setXY(i,uv[0]+(uv[2]-uv[0])*(p.getX(i)-x0)/(x1-x0),uv[1]+(uv[3]-uv[1])*(p.getY(i)-y0)/(y1-y0));K[i*3]=bk?bc.r:1;K[i*3+1]=bk?bc.g:1;K[i*3+2]=bk?bc.b:1}G.setAttribute('color',new THREE.BufferAttribute(K,3,true));return G}
    // cloth: hangs from the edge x = 0 (the pole side), w to +x
    const FM=new Map();
    function flag(w,h,tex){const G=new THREE.BoxGeometry(w,h,.008,LO?10:22,LO?3:7,1);G.translate(w/2,0,0);let m=FM.get(tex);if(!m){m=new THREE.MeshStandardMaterial({map:tex,roughness:.82});m.onBeforeCompile=s=>{s.uniforms.uT=UT;s.uniforms.uWX={value:WET.U};s.vertexShader='uniform float uT;uniform vec4 uWX[4];\nfloat fz(float x,float y,float p){float k=smoothstep(0.,.55,x),g=clamp(.35+uWX[1].y*.12,.35,1.3);return k*g*(.11*sin(x*4.6-uT*(3.2+g*2.)+p+y*.9)+.045*sin(x*9.7-uT*6.1+p*1.7-y*2.1));}\n'+s.vertexShader
          .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat fp=modelMatrix[3].x*.7+modelMatrix[3].z*.3,fd=(fz(position.x+.02,position.y,fp)-fz(position.x-.02,position.y,fp))/.04;if(abs(objectNormal.z)>.5)objectNormal=normalize(vec3(-fd*objectNormal.z,0.,objectNormal.z));')
          .replace('#include <begin_vertex>','#include <begin_vertex>\n{float g=clamp(.35+uWX[1].y*.12,.35,1.3);transformed.z+=fz(position.x,position.y,fp);transformed.y-=position.x*position.x*.16*max(0.,1.-g);}')};m.customProgramCacheKey=()=>'flag157';FM.set(tex,m)}
      const o=new THREE.Mesh(G,m);o.castShadow=true;o.userData.ey=1;o.name='ey_flag';return o}
    // pole at x,z; the cloth flies toward dx,dz
    const flagAt=(x,y,z,dx,dz,w,h,tex)=>{const o=flag(w,h,tex);o.position.set(x+dx*.06,y,z+dz*.06);o.rotation.y=Math.atan2(-dz,dx);o.userData.bs=new THREE.Sphere(new THREE.Vector3(x,y,z),w+1);scene.add(o);DET.push(o);return o};
    // everything put here is merged per 64 m cell and kind: 'mat' painted metal, 'lit' letters that glow at night
    const CE=new Map(),MA={};let nL=0;const _m=new THREE.Matrix4();
    const CW_=LO?160:64,put=(k,g,m,c,c2)=>{if(!g)return;const e=m.elements,q=k+'|'+Math.floor(e[12]/CW_)+'|'+Math.floor(e[14]/CW_);let L=CE.get(q);if(!L)CE.set(q,L=[]);L.push([g,m.clone(),c.isColor?c:C(c),c2?(c2.isColor?c2:C(c2)):null])};
    // one line of raised letters on a wall: centre x,y,z, facing nx,nz; h = letter (em) height, w = widest, o = {dep, font, k, c2, sx}
    const text=(t,x,y,z,nx,nz,h,w,col,o)=>{o=o||{};if(!t||window.__ULTRA||LO&&h<.13)return;nL++;(window.__SOLP=window.__SOLP||[]).push([t,x,y,z,nx,nz]);const g=glyphs(t,h,w,o.dep||.03,o.font);put(o.k||'lit',g,TR(x,y,z,0,Math.atan2(nx,nz),0,o.sx||1,o.sy||1,1),col,o.c2)};
    const box=(k,w,h,d,x,y,z,ry,c)=>put(k,new THREE.BoxGeometry(w,h,d),TR(x,y,z,0,ry,0),c);
    const REACH={house_digit:45,manhole:70,manhole_sq:70,drain_grate:70,mulch:110,sign_clamps:60,sign_clamps2:60};
    function flush(){for(const S of LODI.SETS){const r=REACH[S.o.name];if(r)LODI.reach(S,LO?r*.7:r)}if(!CE.size)return;if(!MA.mat){MA.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12});MA.lit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,emissive:C('#ffffff'),emissiveIntensity:.12});
        MA.lit.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor;')};MA.lit.customProgramCacheKey=()=>'sol157';(N3.m_night=N3.m_night||[]).push([MA.lit,'emissiveIntensity',.12,1.25])}
      let tri=0;const v=new THREE.Vector3(),nm=new THREE.Matrix3();for(const[q,L]of CE){let nv=0;for(const e of L)nv+=e[0].index?e[0].index.count:e[0].attributes.position.count;const P=new Float32Array(nv*3),Nn=new Int8Array(nv*3),K=new Uint8Array(nv*3);let i=0;
        for(const[g,m,c,c2]of L){const p=g.attributes.position,n=g.attributes.normal,ix=g.index,cn=ix?ix.count:p.count;nm.getNormalMatrix(m);for(let k=0;k<cn;k++){const j=ix?ix.getX(k):k,cc=c2&&Math.abs(n.getZ(j))<.5?c2:c;v.fromBufferAttribute(p,j).applyMatrix4(m);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;v.fromBufferAttribute(n,j).applyMatrix3(nm).normalize();Nn[i*3]=v.x*127;Nn[i*3+1]=v.y*127;Nn[i*3+2]=v.z*127;K[i*3]=Math.min(255,cc.r*255+.5);K[i*3+1]=Math.min(255,cc.g*255+.5);K[i*3+2]=Math.min(255,cc.b*255+.5);i++}}
        const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(Nn,3,true));G.setAttribute('color',new THREE.BufferAttribute(K,3,true));G.computeBoundingSphere();tri+=nv/3;
        const o=new THREE.Mesh(G,MA[q.split('|')[0]]);o.castShadow=!LO;o.receiveShadow=true;o.userData.ey=1;o.userData.bs=G.boundingSphere.clone();o.name='ey_sol';scene.add(o);DET.push(o)}
      CE.clear();GC.clear();window.__SOLN={lines:nL,tri:tri|0};console.log('EY raised letters',nL,tri|0,'tris')}
    return{glyphs,plate,rrect,ngon,round,flag,flagAt,put,text,box,flush,trace,LO}})();
