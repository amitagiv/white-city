/* ---------- realism: real HDR sky lighting (Poly Haven CC0) + screen-space ambient occlusion ---------- */
(function(){
  const load=(url,k,mul)=>{const im=new Image();im.onload=()=>{try{
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
    const d=g.getImageData(0,0,im.width,im.height).data,w=im.width,h=im.height/2,f=new Float32Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,o=((h-1-y)*w+x)*4,e=d[(i+w*h)*4],s=e?Math.pow(2,e-136)*mul:0;
      f[o]=Math.min(d[i*4]*s,40);f[o+1]=Math.min(d[i*4+1]*s,40);f[o+2]=Math.min(d[i*4+2]*s,40);f[o+3]=1}
    const t=new THREE.DataTexture(f,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
    const pm=new THREE.PMREMGenerator(renderer);ENV[k]=pm.fromEquirectangular(t).texture;pm.dispose();t.dispose();if(envNow===k)scene.environment=ENV[k];
  }catch(e){console.warn('hdr env',e)}};im.src=url};
  load('env/bloem_olive_house_env.png','y',window.__ENVMUL||.85);/* v129: sunny suburban midday (Poly Haven CC0, sun rolled to the game's afternoon sun) */load('env/venice_sunset_env.png','d',.8);load('env/dikhololo_night_env.png','n',1.6);
})();
const AO=(()=>{
  if(!POST||window.__WCQ==='med')return null;
  try{
    const dt=new THREE.DepthTexture(4,4);dt.type=THREE.UnsignedIntType;
    const drt=new THREE.WebGLRenderTarget(4,4,{depthTexture:dt,depthBuffer:true,stencilBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
    const o={type:THREE.UnsignedByteType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false};
    const a1=new THREE.WebGLRenderTarget(4,4,o),a2=new THREE.WebGLRenderTarget(4,4,o),om=new THREE.MeshBasicMaterial({colorWrite:false});
    const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const U=()=>({dT:{value:dt},cn:{value:.25},cf:{value:1100},pr:{value:new THREE.Vector2(1,1)},px:{value:new THREE.Vector2(1,1)}});
    const com=`uniform sampler2D dT;uniform float cn,cf;uniform vec2 pr,px;
      float vz(vec2 uv){float d=texture2D(dT,uv).x;float z=d*2.-1.;return 2.*cn*cf/(cf+cn-z*(cf-cn));}
      vec3 vp(vec2 uv){float z=vz(uv);return vec3((uv*2.-1.)/pr*z,-z);}`;
    const aoM=new THREE.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:Object.assign(U(),{R:{value:.85}}),
      fragmentShader:`varying vec2 v;${com}uniform float R;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){float d=texture2D(dT,v).x;if(d>.99999){gl_FragColor=vec4(1.);return;}
        vec3 C=vp(v);float z=-C.z;if(z>150.){gl_FragColor=vec4(1.);return;}
        vec3 l=vp(v-vec2(px.x,0.)),r=vp(v+vec2(px.x,0.)),b=vp(v-vec2(0.,px.y)),t=vp(v+vec2(0.,px.y));
        vec3 dx=abs(r.z-C.z)<abs(C.z-l.z)?r-C:C-l,dy=abs(t.z-C.z)<abs(C.z-b.z)?t-C:C-b;vec3 N=normalize(cross(dx,dy));
        float rad=min(R*pr.y*.5/z,.12),asp=px.y/px.x,ang=(mod(floor(gl_FragCoord.x),4.)*4.+mod(floor(gl_FragCoord.y),4.)+h(floor(gl_FragCoord.xy/4.))*.5)*.3927,a=0.;
        for(int i=0;i<16;i++){float f=(float(i)+.5)/16.;float an=ang+f*43.98;vec2 off=vec2(cos(an)/asp,sin(an))*rad*f;
          vec3 w=vp(v+off)-C;float vv=dot(w,w);float vn=dot(w,N);a+=max(0.,vn-.004*z-.3*sqrt(vv))/(vv+.01)/* v124: horizon-angle bias (~17 deg): gentle ground undulations no longer darken into wavy bands, corners still do */*max(0.,1.-vv/(R*R*2.25));}
        a=clamp(1.-a*.5/16.*R*6.,0.,1.);float fade=smoothstep(150.,90.,z);gl_FragColor=vec4(vec3(mix(1.,a,fade)),1.);}`});
    const blM=new THREE.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:Object.assign(U(),{aT:{value:null},dir:{value:new THREE.Vector2()}}),
      fragmentShader:`varying vec2 v;${com}uniform sampler2D aT;uniform vec2 dir;
      void main(){float z0=vz(v),s=0.,w=0.;for(int i=-4;i<=4;i++){vec2 u=v+dir*float(i);float zz=vz(u);float ww=exp(-abs(zz-z0)/(z0*.04+.05))*(1.-abs(float(i))/5.);s+=texture2D(aT,u).r*ww;w+=ww;}gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.);}`});
    let W=0,H=0,sweepT=0;
    camera.layers.enable(1);sun.shadow.camera.layers.enable(1);
    function sweep(){ // things the depth pre-pass can't represent (skinned people, alpha-cut foliage, particles, glass) stay out of the AO
      scene.traverse(o=>{if(o===sky||!o.layers||o.layers.mask===2||o.layers.mask===(1<<31))return;/* v151: layer 31 = hidden on purpose (the old headlight lens came back as a white patch on real cars) */const m=o.material;if(!m&&!o.isPoints&&!o.isLine&&!o.isSprite)return;
        const bad=x=>x&&(x.alphaTest>0||x.transparent||x.isShaderMaterial||x.isPointsMaterial||x.isSpriteMaterial||x.isLineBasicMaterial);
        if(o.isPoints||o.isLine||o.isSprite||o.isSkinnedMesh||/^(int_|wheel_rim|ey_lawn)/.test(o.name)/* v172: cabins behind glass, rims in their tyres */||(Array.isArray(m)?m.some(bad):bad(m)))o.layers.set(1)});
      try{if(typeof CENV!=='undefined'&&CENV.cam)CENV.cam.children.forEach(c=>c.layers.enable(1))}catch(e){}
    }
    const A={on:true,k:.48,a1,render(){
      const s=renderer.getDrawingBufferSize(new THREE.Vector2()),w=Math.max(2,s.x>>1),h=Math.max(2,s.y>>1);
      if(w!==W||h!==H){W=w;H=h;drt.setSize(w,h);a1.setSize(w,h);a2.setSize(w,h)}
      if(performance.now()>sweepT){sweepT=performance.now()+1500;sweep()}
      const mask=camera.layers.mask;camera.layers.set(0);scene.overrideMaterial=om;const bg=scene.background;scene.background=null;
      const sau=renderer.shadowMap.autoUpdate,snu=renderer.shadowMap.needsUpdate;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;/* v131: the depth/normal pass does not need the sun's shadow map; it used to draw it a second time every frame */
      const cf0=camera.far;camera.far=Math.min(cf0,156);camera.updateProjectionMatrix();LODI.hide(true,2);/* v150: the effect fades out at 150 m, so nothing further is drawn here */
      renderer.setRenderTarget(drt);renderer.clear();try{renderer.render(scene,camera)}finally{LODI.hide(false);renderer.shadowMap.autoUpdate=sau;renderer.shadowMap.needsUpdate=snu;scene.overrideMaterial=null;scene.background=bg;camera.layers.mask=mask}
      const e=camera.projectionMatrix.elements;
      for(const m of[aoM,blM]){m.uniforms.cn.value=camera.near;m.uniforms.cf.value=camera.far;/* 156 here */m.uniforms.pr.value.set(e[0],e[5]);m.uniforms.px.value.set(1/w,1/h)}
      camera.far=cf0;camera.updateProjectionMatrix();
      const P=POST,pass=(m,t)=>{P.quad.material=m;renderer.setRenderTarget(t);renderer.render(P.sc2,P.cam)};
      pass(aoM,a1);blM.uniforms.aT.value=a1.texture;blM.uniforms.dir.value.set(1.5/w,0);pass(blM,a2);blM.uniforms.aT.value=a2.texture;blM.uniforms.dir.value.set(0,1.5/h);pass(blM,a1);
    }};
    window.__AO=A;return A;
  }catch(e){console.warn('ao',e);return null}
})();
