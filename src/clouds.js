/* ---------- v148: volumetric clouds ----------
   Real 3D clouds: a 64^3 Perlin-Worley noise (made once, a few slices per frame) shaped into cumulus between 1.1 and 2.1 km, ray-marched with light
   steps toward the sun. To cost almost nothing the picture is not made every frame: the whole sky is one octahedral map (PC 1536, phones 640 px) that
   is redrawn a small tile per frame (about every 1.5 s) and cross-faded, so turning the camera is free and there is no shimmer. The map stores how much
   sun and how much sky light each direction gets plus what shines through; the sky shader colours it with the current sun, so sunsets change at once.
   The same clouds throw soft moving shadows on the town: a small map drawn into the free corner of the shadow atlas (wcCl() in csm.js).
   WX = weather: auto / clear / scattered / overcast (settings, localStorage wc-wx), and the haze that makes the light beams. Off on ULTRA. Debug __CLD, __WX */
const WX=(()=>{const K={clear:[.17,0],few:[.3,0],scattered:[.43,.04],overcast:[.82,.2]};let sel='auto';try{sel=localStorage.getItem('wc-wx')||'auto'}catch(e){}
  const W={sel,look:'few',cov:.3,haze:0,mist:0,t:rnd(120,300),K,set(s){W.sel=s;try{localStorage.setItem('wc-wx',s)}catch(e){}if(s!=='auto')W.look=s;W.t=240},
    step(dt){W.t-=dt;if(W.sel!=='auto')W.look=W.sel;else if(W.t<0){W.t=rnd(200,420);const r=Math.random();W.look=r<.34?'clear':r<.68?'few':r<.93?'scattered':'overcast';W.mist=Math.random()<.45?rnd(.35,1):0}
      const k=Math.min(1,dt*.03),T=K[W.look]||K.few;W.cov+=(T[0]-W.cov)*(W.jump?1:k);W.haze+=(T[1]+W.mist*nightF*.8-W.haze)*(W.jump?1:k);W.jump=0}};
  if(sel!=='auto')W.look=sel;W.cov=K[W.look][0];W.mist=.6;return window.__WX=W})();
const CLD=(()=>{
  if(window.__ULTRA||!renderer.capabilities.isWebGL2||/noclouds/.test(location.search))return window.__CLD={on:false,frame(){}};
  const LO=!!(window.__LITE||window.__MOB),SZ=window.__CLDSZ||(LO?640:1536),NT=LO?8:12,N=64,H0=1100,H1=2150;
  // ---- noise: R = Perlin-Worley shape, G = Worley detail (all tile)
  const data=new Uint8Array(N*N*N*4);let nz=0,ready=false,tex3=null;
  const rnd3=(()=>{const c=new Map();return(f,x,y,z)=>{x=(x+f)%f;y=(y+f)%f;z=(z+f)%f;let q=c.get(f);if(!q){q=new Float32Array(f*f*f*3);let s=f*7919+13;for(let i=0;i<q.length;i++){s=(s*16807)%2147483647;q[i]=s/2147483647}c.set(f,q)}return[q,((z*f+y)*f+x)*3]}})();
  const wor=(x,y,z,f)=>{x*=f;y*=f;z*=f;const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const[q,i]=rnd3(f,X+a,Y+b,Z+c),dx=X+a+q[i]-x,dy=Y+b+q[i+1]-y,dz=Z+c+q[i+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))};
  const val=(x,y,z,f)=>{x*=f;y*=f;z*=f;const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const g=(a,b,c)=>{const[q,i]=rnd3(f,X+a,Y+b,Z+c);return q[i]};
    const L=(a,b,t)=>a+(b-a)*t;return L(L(L(g(0,0,0),g(1,0,0),u),L(g(0,1,0),g(1,1,0),u),v),L(L(g(0,0,1),g(1,0,1),u),L(g(0,1,1),g(1,1,1),u),v),w)};
  function slice(z){const w=z/N;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,p=val(u,v,w,4)*.5+val(u,v,w,8)*.3+val(u,v,w,16)*.2,a=wor(u,v,w,4),b=wor(u,v,w,8),c=wor(u,v,w,16);
      const wf=a*.62+b*.25+c*.13,s=clamp((p*.75+.25-(1-wf))/(1-(1-wf)*.0+.0001)+.42,0,1),i=((z*N+y)*N+x)*4;data[i]=s*255;data[i+1]=(b*.55+c*.45)*255;data[i+2]=p*255;data[i+3]=255}}
  const o={type:THREE.UnsignedByteType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false};
  const RT=[0,1,2].map(()=>new THREE.WebGLRenderTarget(SZ,SZ,o)),CP=[0,1,2].map(()=>new THREE.Vector3());let prev=0,cur=1,bld=2,ti=0,done=0,fade=1,tiles=[],full=false;
  const G=`precision highp sampler3D;uniform sampler3D uN;uniform vec3 uW,uS;uniform float uC;
const float H0=${H0}.,H1=${H1}.,RP=190000.;
float hOf(vec3 p){return length(vec3(p.x,p.y+RP,p.z))-RP;}
float cover(vec2 q){float w=texture(uN,vec3(q/20000.,.37)).b*.6+texture(uN,vec3(q/8000.,.71)).b*.4;return clamp(uC+(w-.5)*1.15,0.,1.);}
// density at p (relative to the camera's x,z origin uW holds camera x,z + wind)
float dens(vec3 p,float lod){float h=(hOf(p)-H0)/(H1-H0);if(h<0.||h>1.)return 0.;vec2 q=p.xz+uW.xz;float c=cover(q);
 float top=mix(.35,1.,smoothstep(.25,.8,c)),hp=smoothstep(0.,.05,h)*(1.-smoothstep(top*.45,top,h));
 vec4 n=texture(uN,vec3(q.x,p.y*1.25,q.y)/2500.);float s=n.r*.86+n.b*.14;float d=(s*mix(.62,1.,hp)-(1.-c)*.92-(1.-hp)*.34);if(d<=0.)return 0.;
 if(lod<1.5){float e=texture(uN,vec3(q.x+uW.y,p.y*1.1,q.y)/(lod<.5?610.:830.)).g;d-=(lod<.5?(1.-e)*.17:.075)*(1.-smoothstep(.1,.5,d));}
 return max(d,0.);}
`;
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;sc.add(quad);
  const U={uN:{value:null},uW:{value:new THREE.Vector3()},uS:{value:new THREE.Vector3(0,1,0)},uC:{value:.4},uY:{value:0}};
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const march=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false,fragmentShader:G+`varying vec2 v;uniform float uY;
vec3 oct(vec2 f){f=f*2.-1.;vec3 n=vec3(f.x,1.-abs(f.x)-abs(f.y),f.y);if(n.y<0.){vec2 s=vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);n.xz=(1.-abs(n.zx))*s;}return normalize(n);}
vec2 sph(float r,vec3 d,float y0){float b=d.y*(y0+RP),c=(y0+RP)*(y0+RP)-(RP+r)*(RP+r),D=b*b-c;if(D<0.)return vec2(-1.);D=sqrt(D);return vec2(-b-D,-b+D);}
void main(){vec3 d=oct(v);if(uY<H0-50.&&d.y<.0)d=normalize(vec3(d.x,.002,d.z));
 vec2 a=sph(H0,d,uY),b=sph(H1,d,uY);float t0,t1;
 if(uY<H0){t0=a.y;t1=b.y;}else if(uY>H1){if(b.x<0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}t0=b.x;t1=a.x>0.?a.x:b.y;}else{t0=0.;t1=a.x>0.?a.x:b.y;}
 t1=min(t1,t0+9000.);if(t0>42000.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 const int NS=${LO?30:52};float st=(t1-t0)/float(NS),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float T=1.,Ls=0.,La=0.,mu=dot(d,uS),ph=mix((1.-.36)/pow(1.36-1.2*mu,1.5),(1.-.06)/pow(1.06+.5*mu,1.5),.55)*.5+.25;float t=t0+st*j;
 for(int i=0;i<NS;i++){vec3 p=vec3(0.,uY,0.)+d*t;float q=dens(p,t>14000.?1.:0.);
  if(q>0.){float sg=q*.055,od=0.;float ls=45.;vec3 lp=p;for(int k=0;k<5;k++){lp+=uS*ls;od+=dens(lp,k<2?1.:2.)*ls*.055;ls*=1.75;}
   float h=clamp((hOf(p)-H0)/(H1-H0),0.,1.);float lit=max(exp(-od*.55),exp(-od*.13)*.32);float e=exp(-sg*st);
   float k=T*(1.-e);Ls+=k*lit*ph*(1.-exp(-(q*14.+.55)*2.));La+=k*mix(.38,1.,sqrt(h));T*=e;if(T<.012){T=0.;break;}}
  t+=st;}
 float far=smoothstep(42000.,16000.,t0);gl_FragColor=vec4(sqrt(clamp(Ls*far*.62,0.,1.)),sqrt(clamp(La*far,0.,1.)),0.,mix(1.,T,far));}`});
  // shadow of the clouds on the ground: what the sun loses on its way to (x,z); 9 km square around the player
  const CS=9000,shU={uN:U.uN,uW:{value:new THREE.Vector3()},uS:U.uS,uC:U.uC,uO:{value:new THREE.Vector2()}};
  const shad=new THREE.ShaderMaterial({uniforms:shU,vertexShader:vs,depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false,fragmentShader:G+`varying vec2 v;uniform vec2 uO;void main(){vec2 g=uO+(v-.5)*${CS}.;vec3 s=normalize(vec3(uS.x,max(uS.y,.22),uS.z));float od=0.;for(int i=0;i<9;i++){float y=mix(H0+20.,H1-250.,(float(i)+.5)/9.);vec3 p=vec3(g.x,0.,g.y)+s*(y/s.y);p.y=y;od+=dens(p,2.);}
 od*=(H1-H0)/9.*.055/s.y;gl_FragColor=vec4(vec3(exp(-od*.5)),1.);}`});
  function pass(m,rt,vp){const ac=renderer.autoClear,tm=renderer.toneMapping,pt=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate;renderer.autoClear=false;renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.autoUpdate=false;quad.material=m;
    const v0=rt.viewport.clone(),s0=rt.scissor.clone(),t0=rt.scissorTest;if(vp.full)rt.viewport.set(0,0,SZ,SZ);else rt.viewport.set(...vp.r);rt.scissorTest=true;rt.scissor.set(...vp.r);renderer.setRenderTarget(rt);renderer.render(sc,cam);
    rt.viewport.copy(v0);rt.scissor.copy(s0);rt.scissorTest=t0;renderer.setRenderTarget(pt);renderer.autoClear=ac;renderer.toneMapping=tm;renderer.shadowMap.autoUpdate=au}
  // tiles that hold directions above the horizon (inside the diamond); from high up all of them
  function plan(all){tiles=[];for(let y=0;y<NT;y++)for(let x=0;x<NT;x++){let mn=9;for(const a of[0,.5,1])for(const b of[0,.5,1])mn=Math.min(mn,Math.abs((x+a)/NT*2-1)+Math.abs((y+b)/NT*2-1));if(all||mn<1.03)tiles.push([x,y])}}
  const wind=new THREE.Vector2(),A={on:true,ready:false,begin:()=>begin(),RT,CP,WX,SZ};let sT=0,built=0,tm=0;
  function begin(){const y=camera.position.y;CP[bld].copy(camera.position);U.uY.value=y;U.uC.value=WX.cov;U.uS.value.copy(sunDir());U.uW.value.set(camera.position.x+wind.x,game.time*1.6%2500,camera.position.z+wind.y);plan(y>H0-60);ti=0}
  const _sd=new THREE.Vector3();function sunDir(){_sd.copy(skyU.sd.value);if(_sd.y<0)_sd.set(.35,.8,-.4);_sd.y=Math.max(_sd.y,.06);return _sd.normalize()}
  A.frame=(dt)=>{WX.step(dt);wind.x+=dt*9;wind.y+=dt*4;if(!ready){const t=performance.now();while(nz<N&&performance.now()-t<(A.fast?1e9:3))slice(nz++);if(nz>=N){ready=true;tex3=new THREE.DataTexture3D(data,N,N,N);tex3.format=THREE.RGBAFormat;tex3.type=THREE.UnsignedByteType;tex3.minFilter=tex3.magFilter=THREE.LinearFilter;tex3.wrapS=tex3.wrapT=tex3.wrapR=THREE.RepeatWrapping;tex3.unpackAlignment=1;tex3.needsUpdate=true;U.uN.value=tex3;begin()}return}
    if(INTON&&A.ready)return;
    const q=SZ/NT,k=A.fast?999:A.ready?1:4;for(let i=0;i<k&&ti<tiles.length;i++){const[x,y]=tiles[ti++];pass(march,RT[bld],{full:1,r:[Math.floor(x*q),Math.floor(y*q),Math.ceil(q),Math.ceil(q)]})}
    if(ti>=tiles.length&&(fade>=1||A.fast)){const p=prev;prev=cur;cur=bld;bld=p;fade=0;built++;if(built===1){RT_copy()}A.ready=true;skyU.uC0.value=RT[prev].texture;skyU.uC1.value=RT[cur].texture;begin()}
    fade=Math.min(1,fade+dt/(A.fast?.001:1.3));if(A.ready){skyU.uCk.value=built<2?1:fade;skyU.uCo.value=1;skyU.uCp0.value.copy(camera.position).sub(CP[prev]);skyU.uCp1.value.copy(camera.position).sub(CP[cur]);skyU.uCy.value=camera.position.y}
    // ground shadow, about once a second (every frame would be wasted: the clouds drift 9 m/s)
    sT-=dt;const S=sun.shadow;if(S.map&&(sT<=0||A.fast)){sT=.5;const T=S.mapSize.x,U_=CSM.U;shU.uO.value.set(0,0);shU.uW.value.set(focus.x+wind.x,0,focus.z+wind.y);U.uS.value.copy(sunDir());pass(shad,S.map,{r:[1.5*T,1.5*T,.5*T,.5*T]});
      U_[12]=focus.x;U_[13]=focus.z;U_[14]=1/CS;U_[15]=(LO?.5:.55)*(1-nightF)}};
  function RT_copy(){CP[prev].copy(CP[cur])}
  return window.__CLD=A})();
