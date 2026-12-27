  // ---------------------------------------------------------------- v177: the ground around you is modelled (TURF, window.__TURF; replaces the shell carpet of v83 and
  // GND3 of v139). Three layers of real curved grass blades that take over from each other without an edge (fewer but wider with distance), long arching
  // tufts with seed heads on the wild ground and along edges, clover and leafy weeds, fallen leaves and twigs (most under trees), stones and clods, flowers by
  // season, and the soil itself as a raised surface (relief: bumps and hollows in the mesh, not in a picture). Everything is instanced in square tiles
  // around the camera and only tiles in view that have the right kind of ground are drawn. One small float texture (tH, 0.5 m cells that wrap round as you
  // move) carries height, "earth or paving" and "under a tree"; the painted ground (groundT) says what grows where. Blades bend away from the player's legs.
  const TURF=(()=>{try{if(window.__ULTRA||window.__MIN)return null;const MB=window.__MOB,P=/[?&]gndhi/.test(location.search)?2:LITE||window.__MT0==='1'?0:MB?1:2;
    let sd=1391;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},pk=(a,b,c)=>[a,b,c][P];
    const N=pk(96,128,192),HC=2,Hd=new Float32Array(N*N*4),Hi=new Int32Array(N*N).fill(-1e9),Hj=new Int32Array(N*N).fill(-1e9);for(let i=0;i<N*N;i++)Hd[i*4]=-99;
    const tH=new THREE.DataTexture(Hd,N,N,THREE.RGBAFormat,THREE.FloatType);tH.minFilter=tH.magFilter=THREE.NearestFilter;tH.generateMipmaps=false;tH.userData={__wcKeep:1};tH.__wcNoRel=1;
    // the open land outside the town has no painted map: its kinds of ground come from the splat weights of wild.js, as a colour per cell (tK)
    const Kd=new Uint8Array(N*N*4),tK=new THREE.DataTexture(Kd,N,N,THREE.RGBAFormat);tK.minFilter=tK.magFilter=THREE.NearestFilter;tK.generateMipmaps=false;tK.userData={__wcKeep:1};tK.__wcNoRel=1;
    const IB=(x,z)=>x>B[0]+2&&x<B[1]-2&&z>B[2]+2&&z<B[3]-2;
    const RA=pk(4.5,5.5,6.5),RB=pk(11,14,18),RC=pk(22,28,44),RF=pk(8,10,13);
    const U={uSea:SEAS.U,uFl:SEAS.F,uB:{value:new THREE.Vector4(B[0],B[2],B[1]-B[0],B[3]-B[2])},tG:{value:groundT},tDM:{value:DMT},tH:{value:tH},tK:{value:tK},uT:{value:0},uW:{value:.5},uP:{value:new THREE.Vector4(0,-99,0,.45)},
      uKH:(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))})};
    // ---- geometry: position = offset from the root (m), aC = root x, z in the tile, two random numbers
    const G=()=>{const p=[],c=[],n=[],ix=[];return{p,c,n,ix,v(x,y,z,X,Z,s,t,a,b,d){p.push(x,y,z);c.push(X,Z,s,t);n.push(a,b,d);return p.length/3-1},f(...q){ix.push(...q)},
      end(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);return g}}};
    // one blade: grows along d (cos,sin), bends over by l, height h, half width w, m pieces; normals splayed to both sides so it shades like a folded leaf
    const blade=(o,X,Z,s,t,ox,oz,a,h,l,w,m,tw)=>{const dx=Math.cos(a),dz=Math.sin(a);let q=-1;for(let i=0;i<=m;i++){const v=i/m,b=l*v*v,y=h*(v-.18*(l/h)*v*v),wv=w*(i===m?0:(1-Math.pow(v,1.7))*(v<.01?.75:1)),A=a+1.5708+tw*v,sx=Math.cos(A),sz=Math.sin(A),ty=h*(1-.36*(l/h)*v),tl=2*l*v,L=Math.hypot(ty,tl)||1,nx=-dx*ty/L,nz=-dz*ty/L,ny=tl/L;
        const V=(k)=>o.v(ox+dx*b+sx*wv*k,y,oz+dz*b+sz*wv*k,X,Z,s,t,nx+sx*.6*k,ny,nz+sz*.6*k);if(i===m){const e=V(0);o.f(q,q+1,e)}else{const e=V(-1);V(1);if(i)o.f(q,q+1,e,q+1,e+1,e);q=e}}};
    const lawn=(S,D,m,wk)=>{const o=G(),n=Math.round(S*S*D),g=Math.ceil(Math.sqrt(n));for(let k=0;k<n;k++){const X=((k%g+r())/g-.5)*S,Z=((Math.floor(k/g)+r())/Math.ceil(n/g)-.5)*S,h=.04+Math.pow(r(),1.3)*.055,s=r();blade(o,X,Z,s,r(),0,0,r()*6.283,h,h*(.1+r()*r()*.95),(.0019+r()*.0016)*wk,m,(r()-.5)*1.2)}return o.end()};
    const tufts=(S,D,nb)=>{const o=G(),n=Math.round(S*S*D);for(let k=0;k<n;k++){const X=(r()-.5)*S,Z=(r()-.5)*S,s=r(),t=r(),H=.16+Math.pow(r(),1.6)*.26;for(let i=0;i<nb;i++){const a=i*2.4+r(),e=r()*.035,h=H*(.45+r()*.6);blade(o,X,Z,s,t,Math.cos(a)*e,Math.sin(a)*e,a+(r()-.5)*.8,h,h*(.25+r()*.85),.0021+r()*.0016,3,(r()-.5)*1.5)}
        // seed heads: a thin stalk and a feathery ear of short awns
        for(let i=0;i<(t<.6?3:1);i++){const a=r()*6.28,h=H*(1.15+r()*.45),l=h*(.12+r()*.25),dx=Math.cos(a),dz=Math.sin(a);blade(o,X,Z,s,t,0,0,a,h,l,.0011,2,0);const at=v=>[dx*l*v*v,h*(v-.18*(l/h)*v*v),dz*l*v*v];for(let j=0;j<(P?9:5);j++){const v=.72+.28*j/(P?8:4),q=at(v),b=j*2.4+a,L=.028*(1.25-v*.7);const e=o.v(q[0],q[1]-.004,q[2],X,Z,s,t+1,0,1,0);o.v(q[0]+Math.cos(b)*.0035,q[1]+.004,q[2]+Math.sin(b)*.0035,X,Z,s,t+1,Math.cos(b),.4,Math.sin(b));o.v(q[0]+Math.cos(b)*L*.45,q[1]+L,q[2]+Math.sin(b)*L*.45,X,Z,s,t+1,Math.cos(b),.7,Math.sin(b));o.f(e,e+1,e+2)}}}return o.end()};
    // leafy weeds: flat rosettes (dandelion, mallow, plantain) and clover (three round leaves on a stalk); t>=1 marks clover
    const weeds=(S,nr,nc)=>{const o=G();for(let k=0;k<nr;k++){const X=(r()-.5)*S,Z=(r()-.5)*S,s=r(),t=r(),R=.035+Math.pow(r(),1.8)*.06,n=7+Math.floor(r()*5),wd=.16+r()*.2;for(let i=0;i<n;i++){const a=i*2.4+r()*.5,L=R*(.6+r()*.5),dx=Math.cos(a),dz=Math.sin(a),up=.25+r()*.55;let q=-1;for(let j=0;j<=4;j++){const v=j/4,d=L*v,y=L*(up*v-up*.95*v*v)+.004,w=j===4?0:L*wd*Math.pow(Math.sin((.12+.8*v)*3.1416),.8),K=u=>o.v(dx*d-dz*w*u,y+Math.abs(u)*w*.42,dz*d+dx*w*u,X,Z,s,t,-dx*.25+dz*u*.5,1,-dz*.25-dx*u*.5);
            if(j===4){const e=K(0);o.f(q,q+1,e,q+1,q+2,e)}else{const e=K(-1);K(0);K(1);if(j)o.f(q,q+1,e,q+1,e+1,e,q+1,q+2,e+1,q+2,e+2,e+1);q=e}}}}
      for(let k=0;k<nc;k++){const X=(r()-.5)*S,Z=(r()-.5)*S,s=r(),t=1+r()*.98,h=.022+r()*.035,bx=(r()-.5)*.02,bz=(r()-.5)*.02,R=.007+r()*.005,a0=r()*6.28;for(let i=0;i<3;i++){const a=a0+i*2.094,F=(d,u,y)=>o.v(bx+Math.cos(a)*d-Math.sin(a)*u,h+y,bz+Math.sin(a)*d+Math.cos(a)*u,X,Z,s,t,-Math.sin(a)*u*20,1,Math.cos(a)*u*20),e=F(0,0,0);F(R*.9,-R*.75,.0025);F(R*1.7,-R*.5,.0015);F(R*1.55,0,-.001);F(R*1.7,R*.5,.0015);F(R*.9,R*.75,.0025);o.f(e,e+1,e+3,e+1,e+2,e+3,e,e+3,e+5,e+3,e+4,e+5)}}return o.end()};
    // fallen leaves (curled along and across) and twigs; t>=1 marks a twig
    const litter=(S,nl,nt)=>{const o=G();for(let k=0;k<nl;k++){const X=(r()-.5)*S,Z=(r()-.5)*S,s=r(),t=r(),L=.02+r()*.032,w=L*(.24+r()*.2),a=r()*6.28,c=Math.cos(a),q=Math.sin(a),cu=(r()-.3)*.9,rl=(r()-.5)*.9,cp=.25+r()*.6;let p=-1;for(let j=0;j<=4;j++){const v=j/4-.5,W=j===0||j===4?0:w*Math.sin((.1+.85*j/4)*3.1416),y0=L*(cu*v*v*2+.1)+.004,K=u=>{const lx=v*2*L,lz=u*W;o.v(lx*c-lz*q,y0+Math.abs(u)*W*cp+u*W*rl,lx*q+lz*c,X,Z,s,t,-cu*v*2*c-u*cp*q*-1,1,-cu*v*2*q-u*cp*c);return o.p.length/3-1};
          if(j===0)p=K(0);else if(j===1){const e=K(-1);K(0);K(1);o.f(p,e+1,e,p,e+2,e+1);p=e}else if(j<4){const e=K(-1);K(0);K(1);o.f(p,p+1,e,p+1,e+1,e,p+1,p+2,e+1,p+2,e+2,e+1);p=e}else{const e=K(0);o.f(p,p+1,e,p+1,p+2,e)}}}
      for(let k=0;k<nt;k++){const X=(r()-.5)*S,Z=(r()-.5)*S,s=r(),t=1+r()*.98;let a=r()*6.28,x=0,z=0,y=.004,R=.0022+r()*.003;const L=.05+r()*.13;const ring=()=>{const e=o.p.length/3;for(let i=0;i<4;i++){const b=i*1.5708,u=Math.cos(b),h=Math.sin(b);o.v(x-Math.sin(a)*u*R,y+R+h*R,z+Math.cos(a)*u*R,X,Z,s,t,-Math.sin(a)*u,h,Math.cos(a)*u)}return e};let p=ring();for(let j=0;j<3;j++){a+=(r()-.5)*.7;x+=Math.cos(a)*L/3;z+=Math.sin(a)*L/3;y=.003+r()*.008;R*=.78;const e=ring();for(let i=0;i<4;i++){const b=(i+1)%4;o.f(p+i,e+i,p+b,p+b,e+i,e+b)}p=e}}return o.end()};
    const stones=(S,D)=>{const o=G(),n=Math.round(S*S*D);for(let k=0;k<n;k++){const R=.0035+Math.pow(r(),7)*.042,I=(R>.0065?new THREE.IcosahedronGeometry(1,R>.028?2:R>.014?1:0):new THREE.OctahedronGeometry(1,0)).attributes.position,X=(r()-.5)*S,Z=(r()-.5)*S,s=r(),t=r(),a=r()*6.283,ca=Math.cos(a),sa=Math.sin(a),sx=.8+r()*.6,sz=.7+r()*.4,sy=.45+r()*.4,f1=r()*9,f2=r()*9,V=new Map(),q3=[],st=o.p.length/3;
        for(let i=0;i<I.count;i++){const x=I.getX(i),y=I.getY(i),z=I.getZ(i),K=x.toFixed(3)+y.toFixed(3)+z.toFixed(3);let q=V.get(K);if(q===undefined){const d=1+.2*Math.sin(x*4.1+f1)*Math.cos(z*3.7+f2)+.13*Math.sin(y*6+f2)*Math.sin(x*5+f1)+(R>.02?.06*Math.sin(x*13+f2)*Math.sin(z*11+f1):0),u=x*sx*d*R,v=z*sz*d*R;q=o.v(u*ca-v*sa,(Math.max(y*d,-.4)*sy+.06)*R,u*sa+v*ca,X,Z,s,t,0,0,0);V.set(K,q)}q3.push(q)}
        for(let i=0;i<q3.length;i+=3){const[a1,b1,c1]=[q3[i],q3[i+1],q3[i+2]],p=o.p,A=[0,1,2].map(e=>p[b1*3+e]-p[a1*3+e]),B_=[0,1,2].map(e=>p[c1*3+e]-p[a1*3+e]),nn=[A[1]*B_[2]-A[2]*B_[1],A[2]*B_[0]-A[0]*B_[2],A[0]*B_[1]-A[1]*B_[0]];for(const w of[a1,b1,c1])for(let e=0;e<3;e++)o.n[w*3+e]+=nn[e]*1e5;o.f(a1,b1,c1)}
        for(let i=st;i<o.p.length/3;i++){const l=Math.hypot(o.n[i*3],o.n[i*3+1],o.n[i*3+2])||1;for(let e=0;e<3;e++)o.n[i*3+e]/=l}}return o.end()};
    const flowers=(S,n,q)=>{const o=G(),star=(X,Z,s,t,y,cx,cz,R,tl)=>{const e=o.v(cx,y,cz,X,Z,2+s*.98,t,0,1,0);for(let i=0;i<5;i++){const a=i/5*6.283+s*6,b=.52,k=r()*.25+.1,V=(d,u,f)=>o.v(cx+Math.cos(a+u)*R*d,y+R*f,cz+Math.sin(a+u)*R*d,X,Z,1+s*.98,t,Math.cos(a)*.3,1,Math.sin(a)*.3),A=V(.72,-b,.18+tl);V(1,0,k+tl*.6);V(.72,b,.18+tl);o.f(e,A+1,A,e,A+2,A+1)}};
      const stem=(X,Z,s,t,h,bx,bz,w)=>{const v=[];for(let i=0;i<3;i++){const a=i*2.094,c=Math.cos(a),d=Math.sin(a);v.push(o.v(c*w,0,d*w,X,Z,s*.98,t,c,0,d),o.v(bx+c*w*.7,h,bz+d*w*.7,X,Z,s*.98,t,c,0,d))}for(let i=0;i<3;i++)o.f(v[i*2],v[i*2+1],v[(i*2+2)%6],v[(i*2+2)%6],v[i*2+1],v[(i*2+3)%6])};
      for(let k=0;k<n;k++){const X=(r()-.5)*S,Z=(r()-.5)*S,s=r(),t=r()*.98,h=.09+r()*.13,bx=(r()-.5)*.05,bz=(r()-.5)*.05;stem(X,Z,s,t,h,bx,bz,.0016);star(X,Z,s,t,h,bx,bz,.017+r()*.012,.1)}
      for(let k=0;k<q;k++){const X=(r()*.8-.4)*S,Z=(r()*.8-.4)*S,s=r(),t=1+r()*.98,h=.75+r()*.35;stem(X,Z,s,t,h,.03,.01,.006);for(let i=0;i<30;i++){const u=.42+.58*i/30,a=i*2.4;star(X,Z,s,t,h*u,.03*u+Math.cos(a)*.03*(1.15-u*.8),Math.sin(a)*.03*(1.15-u*.8),.013*(1.25-u*.7),.3)}}return o.end()};
    const grid=(S,m)=>{const o=G();for(let j=0;j<=m;j++)for(let i=0;i<=m;i++)o.v((i/m-.5)*S,0,(j/m-.5)*S,0,0,0,0,0,1,0);for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=j*(m+1)+i;(i+j)&1?o.f(a,a+m+1,a+1,a+1,a+m+1,a+m+2):o.f(a,a+m+1,a+m+2,a,a+m+2,a+1)}return o.end()};
    // ---- shaders
    const HEAD=`uniform sampler2D tH,tK,tG,tDM;uniform vec4 uB,uKH[4],uSea,uFl,uP;uniform float uT,uR,uW;
vec4 tfT(vec2 i){return texture2D(tH,(mod(i,${N}.)+.5)/${N}.);}
vec4 tfH(vec2 w){vec2 p=w*${HC}.,i=floor(p),f=p-i;return mix(mix(tfT(i),tfT(i+vec2(1.,0.)),f.x),mix(tfT(i+vec2(0.,1.)),tfT(i+vec2(1.,1.)),f.x),f.y);}
// what the ground is here: x lawn, y dry grass, z winter green, w worn earth in a lawn; b = its painted colour
vec4 tfK(vec2 w,out vec3 b){vec2 uw=(w-uB.xy)/uB.zw;vec3 g=max(abs(uw.x-.5),abs(uw.y-.5))<.5?texture2D(tG,uw).rgb:texture2D(tK,(mod(floor(w*${HC}.+.5),${N}.)+.5)/${N}.).rgb;float gr=smoothstep(1.02,1.14,g.g/max(max(g.r,g.b),1e-3)),ye=smoothstep(.86,.66,g.b/max(g.g,1e-3))*(1.-gr),dm=texture2D(tDM,w/23.).r*.6+texture2D(tDM,w.yx/61.+.37).r*.4,bare=smoothstep(.675,.71,dm)*gr,
 gn=smoothstep(.0,.35,uSea.x*1.75-(texture2D(tDM,w.yx/47.).r*.9)+.1)*step(.01,uSea.x);gr-=bare;b=pow(g,vec3(2.2));b=mix(b,vec3(.056,.098,.0155)*mix(.82,1.16,texture2D(tDM,w/37.).r),gr*.74);return vec4(gr,ye,gn,bare);}
// the raised surface: hollows and bumps of 5-80 cm, deepest in loose soil, flat against every kerb and wall
float tfR(vec2 w,vec4 k,float e){float n=texture2D(tDM,w/3.1).r,m=texture2D(tDM,w.yx/.83+.3).r;return (max(0.,n-.3)*.16+max(0.,m-.40)*.10)*mix(1.,.42,clamp(k.x,0.,1.))*mix(1.,.8,k.y)*smoothstep(.55,1.,e);}
bool tfHole(vec2 w){return dot(uKH[0].xy,w)<uKH[0].z&&dot(uKH[1].xy,w)<uKH[1].z&&dot(uKH[2].xy,w)<uKH[2].z&&dot(uKH[3].xy,w)<uKH[3].z;}
`;window.__TURFGL=HEAD;
    // KIND: 0 lawn blades, 1 tufts, 2 weeds, 3 litter, 4 stones, 5 flowers. Each sets sc (size, 0 = not here), vGc (colour), pc (offset from the root)
    const BODY=[`float dn=1.-smoothstep(uF.x,uF.y,d+aC.z*uF.y*.12);float tall=mix(.72,1.3,texture2D(tDM,cc/5.3).r*1.5-.25)*(1.+.7*(1.-smoothstep(.75,1.,ee))*k.x);
 float want=max(k.x*1.6,max(k.y*mix(.2,.9,k.z),k.w*.10+k.z*.16*(1.-k.x)));sc=step(aC.w,want)*dn*mix(1.,mix(.95,1.35+aC.z*.5,k.z),k.y)*tall;
 pc.xz*=1.+uF.z*smoothstep(uF.y*.12,uF.y,d); // farther layers: fewer blades, each wider
 b=mix(b,clamp(lu,.05,.12)*vec3(.66,1.02,.24),k.z*max(k.y,.6*(1.-k.x)));lu=dot(b,vec3(.3,.59,.11));
 vec3 g0=b*mix(vec3(.86,.93,.7),vec3(1.38,1.36,1.),aC.z);if(aC.w*7.-floor(aC.w*7.)>.955||k.x<.3&&aC.z>k.z*1.05)g0=vec3(lu)*vec3(1.8,1.5,.8)*mix(.8,1.2,aC.z);
 float v=clamp(position.y/.075,0.,1.);{float fr=smoothstep(${(RC*.35).toFixed(1)},${(RC*.8).toFixed(1)},d);vGc=g0*mix(mix(.3,.85,fr),mix(1.5,1.08,fr),v)*mix(1.,1.12,v*aC.z);};vTr=mix(.25,1.,v);`,
`float pn=texture2D(tDM,cc/6.7).r,wild=k.y*smoothstep(.40,.56,pn)+(1.-k.x)*(1.-k.y)*smoothstep(.55,.68,pn)*.55+k.x*(1.-smoothstep(.7,.98,ee))*.35*step(.5,pn);sc=step(aC.w-floor(aC.w),wild*1.05)*smoothstep(uR,uR*.72,d+aC.z*uR*.15)*mix(.6,1.25,pn*1.6-.3)*mix(1.,.62,k.x);
 float gnn=max(k.z*step(aC.z,.72),k.x);vec3 dry=vec3(.36,.265,.12)*mix(.7,1.15,fract(aC.z*7.3)),grn=vec3(.082,.125,.028)*mix(.75,1.35,fract(aC.z*5.1));float v=clamp(position.y/.3,0.,1.);vec3 tp=mix(dry,mix(grn,dry,v*v*.4),gnn);if(aC.w>=1.)tp=mix(dry*1.15,vec3(.3,.25,.13),gnn);vGc=tp*mix(.38,1.25,smoothstep(0.,.55,v));vTr=mix(.2,1.,v);`,
`float t=fract(aC.w),pn=texture2D(tDM,cc.yx/4.1).r,cl=step(1.,aC.w);float am=cl>.5?smoothstep(.5,.62,pn)*k.x*1.4:(.16*k.x+.5*k.y*mix(.25,1.,k.z)+.34*(1.-k.x)*(1.-k.y)*mix(.4,1.,k.z)+.5*(1.-smoothstep(.7,.98,ee)))*mix(.5,1.5,pn);sc=step(t,am)*smoothstep(uR,uR*.7,d)*mix(.75,1.2,aC.z)*mix(1.,.8,cl*step(k.x,.3));
 vGc=cl>.5?vec3(.052,.115,.022)*mix(.8,1.3,aC.z):mix(vec3(.04,.08,.018),vec3(.07,.10,.028),aC.z)*mix(.7,1.2,clamp(length(position.xz)/.08,0.,1.));vTr=.6;`,
`float t=fract(aC.w),tw=step(1.,aC.w),pn=texture2D(tDM,cc/2.9).r;float am=tw>.5?.18+.7*h.a:max(.045+.16*smoothstep(.5,.7,pn),h.a*.95*smoothstep(.25,.6,pn+h.a*.3));sc=step(t,am)*smoothstep(uR,uR*.7,d)*(tw>.5?1.:mix(1.,1.15,aC.z));lift=k.x*.018*step(aC.z,.6);
 float q=fract(aC.z*9.7);vGc=tw>.5?vec3(.13,.09,.055)*mix(.7,1.4,q):q<.35?vec3(.19,.105,.045)*mix(.7,1.3,aC.z):q<.65?vec3(.30,.19,.07)*mix(.7,1.2,aC.z):q<.86?vec3(.40,.27,.075)*mix(.7,1.1,aC.z):vec3(.11,.13,.04);vTr=tw>.5?0.:.5;`,
`sc=step(aC.w,mix(1.,0.,clamp(k.x*1.3,0.,1.))*mix(1.,.62,k.y)*mix(.45,1.2,smoothstep(.35,.62,texture2D(tDM,cc/7.9).r)))*smoothstep(uR,uR*.65,d);lu=max(lu,.085);b=max(b,vec3(.1,.08,.055));
 vGc=(aC.z<.55?mix(b,vec3(lu)*vec3(1.12,1.,.84),.3)*mix(.7,1.05,aC.z/.55):vec3(lu)*mix(vec3(.85,.8,.7),vec3(1.3,1.24,1.12),(aC.z-.55)/.45))*vec3(.84,.7,.6)*mix(.4,1.05,smoothstep(-.002,.012,position.y));vTr=0.;`,
`float ty=fract(aC.w*7.31),pn=texture2D(tDM,cc/9.).r,part=floor(aC.z),am=aC.w>=1.?uFl.w*.16:ty<.5?uFl.x*smoothstep(.3,.62,pn):ty<.72?uFl.y*smoothstep(.62,.4,pn):uFl.z*smoothstep(.35,.7,texture2D(tDM,cc.yx/6.).r)*.9;sc=step(fract(aC.w*13.7),am*(k.y*max(k.z,.4)+k.z*.35*(1.-k.y)*(1.-k.x)+.10*k.x*step(ty,.72)))*smoothstep(uR,uR*.7,d);
 vec3 pe=aC.w>=1.?vec3(.80,.80,.74):ty<.5?vec3(.86,.60,.035):ty<.72?vec3(.80,.80,.76):vec3(.66,.022,.022);vGc=part<.5?vec3(.055,.11,.03):part<1.5?pe:ty<.72?vec3(.62,.36,.02):vec3(.02,.015,.02);vTr=.5;`];
    const LT_=`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{vec3 L=directionalLights[0].direction;float th=pow(clamp(dot(-geometry.viewDir,L)*.5+.5,0.,1.),3.)*vTr;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.12,.6)*directionalLights[0].color*wcTS*th*.55;}
#endif
{float wcDry=mix(.12,1.,1.-smoothstep(.5,.75,material.specularRoughness));reflectedLight.directSpecular*=wcDry;reflectedLight.indirectSpecular*=wcDry;} // a meadow has no white sheen at a flat angle: each blade hides the next (wet ones shine)`;
    const mat=(kind,R,F)=>{const m=new THREE.MeshStandardMaterial({roughness:kind===4?.95:kind===2?.8:.78,metalness:0,envMapIntensity:kind===4?.6:.35,side:kind===4?THREE.FrontSide:THREE.DoubleSide});
      m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.uniforms.uR={value:R};s.uniforms.uF={value:new THREE.Vector4(...(F||[0,R,0,0]))};
        s.vertexShader='attribute vec4 aC;uniform vec4 uF;varying vec3 vGc;varying float vTr;'+(kind===4?'varying vec3 vSt;':'')+'\n'+HEAD+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec2 cc=(instanceMatrix*vec4(aC.x,0.,aC.y,1.)).xz;vec4 h=tfH(cc);vec3 b;vec4 k=tfK(cc,b);float d=distance(cameraPosition.xz,cc),ee=h.y,sc=0.,lift=0.;vec3 pc=transformed;float lu=dot(b,vec3(.3,.59,.11));
${BODY[kind]}
 if(ee<.5||tfHole(cc))sc=0.;
${kind===4||kind===3?'':` {float a=pc.y*pc.y*${kind===1?'1.1':'2.6'}*(.5+uW),w1=sin(uT*1.7+cc.x*.6+cc.y*.4)+.5*sin(uT*3.9+cc.y*2.1+aC.z*6.);vec2 wd=vec2(w1,w1*.6)*a;pc.xz+=vec2(instanceMatrix[0].x*wd.x+instanceMatrix[0].z*wd.y,instanceMatrix[2].x*wd.x+instanceMatrix[2].z*wd.y);}
 // legs and wheels press it down
 {vec2 f=cc-uP.xz;float q=1.-smoothstep(uP.w*.4,uP.w,length(f));q*=step(abs(h.x-uP.y),.6);pc.y*=1.-.72*q;vec2 o=normalize(f+1e-4)*q*pc.y*1.3;pc.xz+=vec2(instanceMatrix[0].x*o.x+instanceMatrix[0].z*o.y,instanceMatrix[2].x*o.x+instanceMatrix[2].z*o.y);}`}
 float gy_=h.x+tfR(cc,k,ee)+lift;transformed=sc<.03?vec3(aC.x,-500.,aC.y):vec3(aC.x,gy_-.003,aC.y)+pc*sc;${kind===4?'vSt=pc+vec3(cc.x,aC.w,cc.y);':''}}
#endif`);
        s.fragmentShader='varying vec3 vGc;varying float vTr;'+(kind===4?'varying vec3 vSt;uniform sampler2D tDM;':'')+'\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=vGc;'+(kind===4?'{float a=texture2D(tDM,vSt.xz*3.1+vSt.y*2.).r,b=texture2D(tDM,vSt.zy*7.3+vSt.x*5.).r;diffuseColor.rgb*=.45+.75*a+.45*b;}':'')).replace('#include <lights_fragment_end>',LT_.replace('wcTS',window.CSM||typeof CSM!=='undefined'?'wcLS':'1.'))
          .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>'+(kind===4?'':`\nnormal=normalize(vNormal);if(dot(normal,vViewPosition)<0.)normal=-normal;normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,${[.62,.45,.35,.3,0,.5][kind]}));`))};
      m.customProgramCacheKey=()=>'turf177'+kind;return m};
    // ---- which kind of ground a square has (4 m cells): 1 lawn, 2 dry grass, 4 earth, sand or red soil
    const CW=Math.ceil((B[1]-B[0])/4)+1,CH=Math.ceil((B[3]-B[2])/4)+1,CL=new Uint8Array(CW*CH);
    try{const c=cvs(CW*2,CH*2),g=c.getContext('2d');g.drawImage(groundC,0,0,(CW*2)*2/GR,(CH*2)*2/GR,0,0,CW*2,CH*2);const D=g.getImageData(0,0,CW*2,CH*2).data;for(let y=0;y<CH*2;y++)for(let x=0;x<CW*2;x++){const q=(y*CW*2+x)*4,R=D[q],V=D[q+1],W=D[q+2],o=(y>>1)*CW+(x>>1);if(V>=Math.max(R,W)*1.01)CL[o]|=1;if(W<V*.88)CL[o]|=2;if(V<Math.max(R,W)*1.1)CL[o]|=4}}catch(e){CL.fill(7)}
    const cls=(x,z,S)=>{let v=0;const a=S/2;if(!IB(x,z)){const w=wild(x,z)||wild(x-a,z-a)||wild(x+a,z+a)||wild(x-a,z+a)||wild(x+a,z-a);return w?(w[2].SPL[w[1]*4]>120?2:0)|4:0}for(const[i,j]of[[0,0],[-a,-a],[a,-a],[-a,a],[a,a]]){const u=Math.floor((x+i-B[0])/4),w=Math.floor((z+j-B[2])/4);if(u>=0&&w>=0&&u<CW&&w<CH)v|=CL[w*CW+u]}return v};
    const WLD=typeof WLG!=='undefined'&&typeof WILD!=='undefined'&&WILD?WLG:null;
    // height of the drawn wild ground (its own triangles, so nothing floats or sinks) and what grows there; null = nothing for us here (road, field, village, rock, water)
    const wild=(x,z)=>{const W=WLD&&WLD.regAt(x,z);if(!W||!W.SPL)return null;const k=W.cell(x,z),h0=W.H[k];if(!(h0>.3)||W.VM[k]||W.LV[k]===W.LV[k]||W.TD[k]<(W.PV[k]?5.5:1.6)||W.SPL[k*4+2]>110)return null;const f=W.FM[k];if(f&&f<6)return null;
      if(hwyY(x,z)!==null)return null;if(WLD.mg(x,z))for(const q of[eastY,forestY,cityY]){const v=q(x,z);if(v!==null&&v>=h0-.02)return null}
      const st=(W.isS?LITE:LITE||MB)?2:1,S=W.S*st,u=(x-W.X0)/S,v=(z-W.Z0)/S,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,g=(m,n)=>W.H[Math.min(W.NZ-1,n*st)*W.NX+Math.min(W.NX-1,m*st)],A=g(i,j),B_=g(i+1,j),C_=g(i,j+1),D=g(i+1,j+1),y=a+b<=1?A+(B_-A)*a+(C_-A)*b:D+(C_-D)*(1-a)+(B_-D)*(1-b);return y===y?[y,k,W]:null};
    const hy=(x,z)=>{if(IB(x,z))return meshY(x,z);const w=wild(x,z);return w?w[0]:groundY(x,z)};
    const allPave=(x,z,S)=>{if(!IB(x,z))return false;const a=S*.5;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(!(mask(x+i*a,z+j*a)&3))return false;return true};
    // ---- the kinds: [name, tile size, radius, geometry, material, which ground]
    const KS=[],add=(n,S,R,g,m,w)=>{const L=[],q=Math.ceil(R/S)+1;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(Math.hypot(i,j)*S<=R+S*.75)L.push([i*S,j*S]);const M=new THREE.InstancedMesh(g,m,L.length);M.frustumCulled=false;M.castShadow=false;M.receiveShadow=true;if(!LITE)M.layers.set(1);M.name='ey_gnd3_'+n;M.visible=false;scene.add(M);
      KS.push({n,S,L,m:M,w,ok:new Uint8Array(L.length),X:new Float32Array(L.length*3),lx:1e9,lz:1e9,sig:-1,fl:n==='flower',tri:g.index.count/3});return M};
    add('lawnA',1,RA,lawn(1,pk(560,760,1200),pk(2,3,3),pk(1.45,1.25,1)),mat(0,RA,[RA*.45,RA,0,0]),7);
    add('lawnB',2,RB,lawn(2,pk(130,180,260),2,pk(1.9,1.6,1.35)),mat(0,RB,[RB*.6,RB,1.6,1]),7);
    add('lawnC',4,RC,lawn(4,pk(24,30,46),1,pk(2.3,2,1.7)),mat(0,RC,[RC*.55,RC,4.2,1]),7);
    add('tuft',2,pk(13,18,27),tufts(2,pk(1.5,2,2.7),pk(8,10,12)),mat(1,pk(13,18,27)),7);
    add('weed',2,RF,weeds(2,pk(4,5,8),pk(14,30,70)),mat(2,RF),7);
    add('leaf',2,RF,litter(2,pk(26,40,84),pk(3,4,7)),mat(3,RF),7);
    add('stone',1,pk(6,8,10),stones(1,pk(24,34,56)),mat(4,pk(6,8,10)),6);
    add('flower',1,pk(7,9,14),flowers(1,pk(5,7,11),pk(0,1,1)),mat(5,pk(7,9,14)),7);
    // the raised surface: two sizes of grid; its material is the terrain's own (eyterrain.js), so colour and scans go on without a seam
    const relief=tm=>{const m=tm.clone();m.defines=Object.assign({},tm.defines||{},{EYREL:1});m.extensions=tm.extensions;const ob=tm.onBeforeCompile;m.onBeforeCompile=(s,q)=>{ob(s,q);for(const k in U)if(!s.uniforms[k])s.uniforms[k]=U[k];s.uniforms.uR={value:pk(9,12,17)};
        s.fragmentShader='varying float vRl;\n'+s.fragmentShader.replace('diffuseColor.rgb=col;','diffuseColor.rgb=col*mix(.66,1.1,smoothstep(.0,.075,vRl));');s.vertexShader='varying float vRl;\n'+HEAD+s.vertexShader.replace('#include <beginnormal_vertex>',`vec2 rw=(instanceMatrix*vec4(position,1.)).xz;vec4 rh=tfH(rw);vec3 rb;vec4 rk=tfK(rw,rb);float rf=1.-smoothstep(uR*.6,uR*.98,distance(cameraPosition.xz,rw)),re=.06,r0_=tfR(rw,rk,rh.y);
vec3 objectNormal=normalize(vec3((r0_-tfR(rw+vec2(re,0.),rk,rh.y))*rf+(rh.x-tfH(rw+vec2(.5,0.)).x)*re*2.,re,(r0_-tfR(rw+vec2(0.,re),rk,rh.y))*rf+(rh.x-tfH(rw+vec2(0.,.5)).x)*re*2.));`)
          .replace('#include <begin_vertex>','#include <begin_vertex>\nvRl=r0_*rf+(1.-rf)*.035;transformed.y=rh.y<.02||tfHole(rw)?-500.:rh.x+.004+r0_*rf;').replace('#include <uv_vertex>','#include <uv_vertex>\nvUv=((instanceMatrix*vec4(position,1.)).xz-uB.xy)/uB.zw;')
          .replace('vEyW=(modelMatrix*vec4(transformed,1.0)).xyz;','vEyW=(instanceMatrix*vec4(transformed,1.0)).xyz;')};
      m.customProgramCacheKey=()=>tm.customProgramCacheKey()+'rel177';m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1;
      const a=add('rel',2,pk(9,12,17),grid(2,pk(14,18,26)),m,7);a.renderOrder=-.5};
    if(window.__EYTER)relief(terrMat);else window.__TURFREL=relief;
    // ---- trees near a point (for the fallen leaves), 8 m buckets
    let TB=null;const tk=(x,z)=>Math.floor(x/8)*100003+Math.floor(z/8),under=(x,z)=>{if(!TB){if(!window.__TRS)return 0;TB=new Map();for(const t of window.__TRS){const k=tk(t.x,t.z);let L=TB.get(k);if(!L)TB.set(k,L=[]);L.push(t)}}let v=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=TB.get(tk(x+i*8,z+j*8));if(L)for(const t of L){const q=1.25-Math.hypot(t.x-x,t.z-z)/(2.2*(t.s||1)+.8);if(q>v)v=q}}return Math.min(1,v)};
    // ---- the height texture: cells nearest the camera first, a few hundred a frame
    const OR=[];for(let j=-N/2;j<N/2;j++)for(let i=-N/2;i<N/2;i++)OR.push([i,j,i*i+j*j]);OR.sort((a,b)=>a[2]-b[2]);const OI=new Int16Array(N*N),OJ=new Int16Array(N*N);OR.forEach((o,i)=>{OI[i]=o[0];OJ[i]=o[1]});
    let ci=1e9,cj=1e9,op=N*N;const pav=typeof paveAt==='function'?paveAt:(x,z)=>mask(x,z)&3;
    const fill=(cx,cz)=>{const i0=Math.round(cx/2)*2*HC,j0=Math.round(cz/2)*2*HC;if(i0!==ci||j0!==cj){ci=i0;cj=j0;op=0}if(op>=N*N)return;let n=0,kk=0,t0=performance.now();for(;op<N*N;op++){const i=ci+OI[op],j=cj+OJ[op],q=(((j%N)+N)%N)*N+((i%N)+N)%N;if(Hi[q]===i&&Hj[q]===j)continue;
        if((++n&127)===0&&performance.now()-t0>2.5&&op>3000)break;const x=i/HC,z=j/HC,o=q*4;Hi[q]=i;Hj[q]=j;Hd[o+3]=under(x,z);if(IB(x,z)){Hd[o]=meshY(x,z);Hd[o+1]=pav(x,z)||mask(x,z)&12||window.__H8GY&&__H8GY(x,z)>-99?0:1}else{const w=wild(x,z);Hd[o]=w?w[0]:groundY(x,z);Hd[o+1]=w?1:0;if(w){const P_=w[2].SPL,e=w[1]*4,g=P_[e]/255,d=P_[e+1]/255,q=P_[e+3]/255,t=1/(g+d+q+.01);Kd[o]=(118*g+128*d+186*q)*t;Kd[o+1]=(116*g+104*d+162*q)*t;Kd[o+2]=(64*g+80*d+124*q)*t;Kd[o+3]=255;kk=1}}}if(n)tH.needsUpdate=true;if(kk)tK.needsUpdate=true};
    const FG=new THREE.Frustum(),PG=new THREE.Matrix4(),SG=new THREE.Sphere();window.__TURFN=window.__TURFN||{value:0};const T={KS,wild,U,relief,fill,cls,on:1};window.__TURF=T;
    T.step=()=>{const cx=camera.position.x,cz=camera.position.z;U.uT.value=performance.now()/1000;U.uW.value=typeof WX!=='undefined'?Math.min(2,(WX.wind||0)/9):.4;
      const inT=IB(cx,cz);if(!T.on||!Q_.grass||!inT&&!(WLD&&WLD.regAt(cx,cz))||camera.position.y-hy(cx,cz)>26||(typeof INTON!=='undefined'&&INTON)){for(const k of KS)k.m.visible=false;if(window.__EYGON)__EYGON.value=0;window.__TURFN.value=0;return}
      if(window.__EYGON)__EYGON.value=1;window.__TURFN.value=inT?0:1;fill(cx,cz);{const p=player.car||player.hum;if(p)U.uP.value.set(p.x,p.y||0,p.z,player.car?1.5:.42)}
      PG.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FG.setFromProjectionMatrix(PG);
      for(const k of KS){const S=k.S,sx=Math.round(cx/S)*S,sz=Math.round(cz/S)*S;if(sx!==k.lx||sz!==k.lz){k.lx=sx;k.lz=sz;k.sig=-1;for(let i=0;i<k.L.length;i++){const x=sx+k.L[i][0],z=sz+k.L[i][1];k.ok[i]=cls(x,z,S)&k.w&&!allPave(x,z,S)?1:0;k.X[i*3]=x;k.X[i*3+1]=k.ok[i]?hy(x,z):0;if(k.n==='rel'&&!IB(x,z))k.ok[i]=0;k.X[i*3+2]=z}}
        if(k.fl&&SEAS.F.value.length()<.02){k.m.visible=false;continue}
        const A=k.m.instanceMatrix.array;let n=0,sg=(sx*31+sz)|0;k.ix=k.ix||new Uint16Array(k.L.length);for(let i=0;i<k.L.length;i++){if(!k.ok[i])continue;SG.center.set(k.X[i*3],k.X[i*3+1],k.X[i*3+2]);SG.radius=S*.72+.45;if(!window.__cam&&!FG.intersectsSphere(SG))continue;sg=(sg*33+i)|0;k.ix[n++]=i}
        k.m.count=n;k.m.visible=n>0;if(!n||sg===k.sig)continue;k.sig=sg;const RT=[[1,0],[0,1],[-1,0],[0,-1]];for(let j=0;j<n;j++){const i=k.ix[j],x=k.X[i*3],z=k.X[i*3+2],q=k.n==='rel'?RT[0]:RT[Math.floor(hs(x*1.7+S,z)*3.999)],o=j*16;A.fill(0,o,o+16);A[o]=q[0];A[o+2]=-q[1];A[o+5]=1;A[o+8]=q[1];A[o+10]=q[0];A[o+12]=x;A[o+14]=z;A[o+15]=1}
        const q=k.m.instanceMatrix;q.updateRange.offset=0;q.updateRange.count=n*16;q.needsUpdate=true}};
    return T.step}catch(e){console.error('gnd3',e);return null}})();
