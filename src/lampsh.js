/* ---------- v170: shadows from street lamps ----------
   The sun map cannot do this (the lamps are not real lights), so people and cars near a lamp get one drawn on the ground: it points away from the lamp, grows
   longer the further they stand from it and blurs toward the head. Up to two lamps each, all in one draw call. Debug __LSH */
const LSH=(()=>{const NX=window.__MOB||window.__LITE?20:44;let m=null,aK=null,n=0,L=[],t=0;const M=new THREE.Matrix4(),e=M.elements;
  function make(){const g=new THREE.PlaneGeometry(1,1,1,1);g.rotateX(-PI/2);g.translate(0,0,.5);aK=new THREE.InstancedBufferAttribute(new Float32Array(NX*2),2);aK.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aK',aK);
    m=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,side:THREE.DoubleSide,
      vertexShader:'attribute vec2 aK;varying vec2 q,k;void main(){q=vec2(position.x*2.,position.z);k=aK;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 q,k;float b(vec2 p,vec2 c,vec2 r,float s){vec2 d=abs(p-c)-r;return 1.-smoothstep(-s,s,max(d.x,d.y));}
void main(){float x=q.x,y=q.y,a,s=.06+.16*y;
 if(k.y<.5){a=max(b(vec2(abs(x),y),vec2(.26,.24),vec2(.13,.27),s*.8),b(vec2(x,y),vec2(0.,.64),vec2(mix(.5,.62,y),.18),s));vec2 h=(vec2(x,y)-vec2(0.,.92))/vec2(.26,.075);a=max(a,1.-smoothstep(.55,1.3,length(h)));}
 else a=b(vec2(x,y),vec2(0.,.46),vec2(.8,.46),.16);
 a*=k.x*(1.-.55*y)*smoothstep(1.02,.9,y);if(a<.004)discard;gl_FragColor=vec4(0.,0.,0.,a);}`}),NX);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.renderOrder=1;m.userData.norain=1;m.name='lamp_shadow';scene.add(m)}
  function put(x,y,z,w,h,kind){let a=null,b=null,da=1e9,db=1e9;for(const l of L){const d=hyp(l[0]-x,l[2]-z);if(d<da){b=a;db=da;a=l;da=d}else if(d<db){b=l;db=d}}
    for(const[l,d]of[[a,da],[b,db]]){if(!l||d>12||d<.25||n>=NX)continue;const H=l[1]-y;if(H<h+.6)continue;const ux=(x-l[0])/d,uz=(z-l[2])/d,len=Math.min(7,(kind?w*.55:.12)+(d+(kind?w*.3:0))*h/(H-h)),K=nightF*.62*(1-smooth(5,12,d));if(K<.02)continue;
      const bk=kind?w*.3:.08,x0=x-ux*bk,z0=z-uz*bk,x1=x0+ux*(len+bk),z1=z0+uz*(len+bk),y0=groundY(x0,z0),y1=groundY(x1,z1);if(Math.abs(y0-y)>.6)continue;const yy=Math.abs(y1-y0)>1.2?y0:y1,W=w*(kind?1:1+.12*len);
      e[0]=uz*W;e[1]=0;e[2]=-ux*W;e[4]=0;e[5]=1;e[6]=0;e[8]=x1-x0;e[9]=yy-y0;e[10]=z1-z0;e[12]=x0;e[13]=y0+.035;e[14]=z0;m.setMatrixAt(n,M);aK.array[n*2]=K;aK.array[n*2+1]=kind;n++}}
  function frame(){const on=nightF>.25&&!INTON&&!window.__INPIN&&!window.__ULTRA&&game.mode!=='map';if(!on){if(m)m.visible=false;return}if(!m)make();if(t--<=0){t=10;L=BEAM.lamps(14,48)}n=0;
    if(L.length){const cx=camera.position.x,cz=camera.position.z;for(const o of pool){const h=o._h;if(!o.m.visible||!h||h.hide||h.car||h.veh||Math.abs(h.x-cx)>32||Math.abs(h.z-cz)>32||n>=NX-10)continue;put(h.x,h.y,h.z,.62,1.72,0)}
      for(const c of cars){if(!c.g.visible||!c.onG||Math.abs(c.x-cx)>38||Math.abs(c.z-cz)>38||n>=NX)continue;put(c.x,c.y,c.z,c.t.W*1.25,Math.min(1.5,c.t.roof?c.t.roof[1]:1.45),1)}}
    m.count=n;m.visible=n>0;if(n){m.instanceMatrix.updateRange.count=n*16;m.instanceMatrix.needsUpdate=true;aK.updateRange.count=n*2;aK.needsUpdate=true}}
  return window.__LSH={frame,get n(){return n},get m(){return m},get L(){return L}}})();
