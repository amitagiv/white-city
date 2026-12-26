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
// v182: what stands on the ground belongs to it. Worked out from the depth of the finished picture (before: the whole town was drawn a second time just for this, and
// people, leaves and grass were left out). At half size: r = how much of the sky a point sees (two reaches: .9 m and .22 m), g = thin contact shadows: a short march
// from the point toward the sun finds what the shadow map is too coarse for (soles, pebbles, blades, seams, kerbs), b = whether the sun reaches it by the shadow map.
// The comp shader takes sky light away only where sky light is what lights the point, so sunny ground stays clean and shade gets its depth.
const AO=(()=>{
  if(!POST||window.__WCQ==='med')return null;
  try{
    const o={type:THREE.UnsignedByteType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false};
    const a1=new THREE.WebGLRenderTarget(4,4,o),a2=new THREE.WebGLRenderTarget(4,4,o);
    const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const U=()=>({dT:{value:null},cn:{value:.25},cf:{value:1100},pr:{value:new THREE.Vector2(1,1)},px:{value:new THREE.Vector2(1,1)}});
    const com=`uniform sampler2D dT;uniform float cn,cf;uniform vec2 pr,px;
      float vz(vec2 uv){float d=texture2D(dT,uv).x;float z=d*2.-1.;return 2.*cn*cf/(cf+cn-z*(cf-cn));}
      vec3 vp(vec2 uv){float z=vz(uv);return vec3((uv*2.-1.)/pr*z,-z);}`;
    const aoM=new THREE.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:Object.assign(U(),{sm:{value:null},vS:{value:new THREE.Matrix4()},su:{value:CSM.U},sV:{value:new THREE.Vector3(0,1,0)},sK:{value:0}}),
      fragmentShader:`#include <packing>
      varying vec2 v;${com}uniform sampler2D sm;uniform mat4 vS;uniform vec4 su[4];uniform vec3 sV;uniform float sK;
      float T(vec2 u,float z){return step(z,unpackRGBAToDepth(texture2D(sm,u)));}
      float S(vec3 P){vec4 q=vS*vec4(P,1.);vec2 p=q.xy-.5;float z=q.z;vec2 e=abs(p);if(max(e.x,e.y)<.48)return T((p+.5)*.5,z-.00003);
        vec2 c=p/${CSM.RAT}.+.5+su[2].xy;e=abs(c-.5);if(max(e.x,e.y)<.485)return T((vec2(1.,0.)+c)*.5,z+su[2].z-.0001);return 1.;}
      void main(){float d=texture2D(dT,v).x;if(d>.99999){gl_FragColor=vec4(1.);return;}
        vec3 C=vp(v);float z=-C.z;if(z>150.){gl_FragColor=vec4(1.);return;}
        vec3 l=vp(v-vec2(px.x,0.)),r=vp(v+vec2(px.x,0.)),b=vp(v-vec2(0.,px.y)),t=vp(v+vec2(0.,px.y));
        vec3 dx=abs(r.z-C.z)<abs(C.z-l.z)?r-C:C-l,dy=abs(t.z-C.z)<abs(C.z-b.z)?t-C:C-b;vec3 N=normalize(cross(dx,dy));
        float jn=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),asp=px.y/px.x,a=0.,a_=0.;
        float r1=min(.9*pr.y*.5/z,.16),r2=max(.22*pr.y*.5/z,px.y*4.);
        for(int i=0;i<18;i++){float f=(float(i)+jn)/18.,an=(float(i)+jn)*2.39996;vec2 of=vec2(cos(an)/asp,sin(an));bool nr=mod(float(i),3.)>1.5;float R=nr?max(.22,px.y*8.*z/pr.y):.9;
          vec3 w=vp(v+of*(nr?r2:r1)*sqrt(f))-C;float vv=dot(w,w),vn=dot(w,N),q=max(0.,vn/sqrt(vv+1e-6)-.22-.0025*z/sqrt(vv+1e-4))*max(0.,1.-vv/(R*R*1.6));if(nr)a_+=q;else a+=q;}
        a=clamp(1.-a/12.*2.6,0.,1.)*clamp(1.-a_/6.*1.5,0.,1.);a=mix(1.,a,smoothstep(150.,90.,z));
        float c=1.,lit=0.,sf=dot(N,sV);if(sK>.01&&sf>-.1){lit=S(C+N*(.012+.0015*z)+sV*.01);
          if(lit>.5&&z<70.){float L=.16+.028*z,h=.012+.0022*z;vec3 P=C+N*(.004+.0012*z);for(int i=0;i<14;i++){float f=(float(i)+jn)/14.;vec3 q=P+sV*(L*f*f+.004);vec2 u=q.xy*pr/-q.z*.5+.5;if(abs(u.x-.5)>.5||abs(u.y-.5)>.5)break;
            float g=-q.z-vz(u);if(g>h*(.25+f)&&g<.10+.02*z){c=min(c,smoothstep(.5,1.,f)*.75);}}c=mix(1.,c,smoothstep(70.,40.,z)*smoothstep(-.02,.12,sf));}}
        gl_FragColor=vec4(a,c,lit*sK,1.);}`});
    const blM=new THREE.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:Object.assign(U(),{aT:{value:null},dir:{value:new THREE.Vector2()}}),
      fragmentShader:`varying vec2 v;${com}uniform sampler2D aT;uniform vec2 dir;
      void main(){float z0=vz(v),w=0.,k=0.;vec3 s=vec3(0.);for(int i=-3;i<=3;i++){vec2 u=v+dir*float(i);float zz=vz(u),e=exp(-abs(zz-z0)/(z0*.012+.02)),ww=e*(1.-abs(float(i))/4.),wc=e*max(0.,1.-abs(float(i))/2.);vec3 q=texture2D(aT,u).rgb;s+=vec3(q.r*ww,q.gb*wc);w+=ww;k+=wc;}gl_FragColor=vec4(s.r/max(w,1e-4),s.gb/max(k,1e-4),1.);}`});
    let W=0,H=0;const m4=new THREE.Matrix4();
    camera.layers.enable(1);sun.shadow.camera.layers.enable(1);let cl=false;
    const A={on:true,k:.85,a1,aoM,render(){
      if(!cl&&CENV.cam){cl=true;CENV.cam.children.forEach(c=>c.layers.enable(1))}const P=POST,w=Math.max(2,P.rt.width>>1),h=Math.max(2,P.rt.height>>1);if(w!==W||h!==H){W=w;H=h;a1.setSize(w,h);a2.setSize(w,h)}
      const e=camera.projectionMatrix.elements,S=sun.shadow,u=aoM.uniforms;
      for(const m of[aoM,blM]){m.uniforms.dT.value=P.rt.depthTexture;m.uniforms.cn.value=camera.near;m.uniforms.cf.value=camera.far;m.uniforms.pr.value.set(e[0],e[5]);m.uniforms.px.value.set(1/w,1/h)}
      const on=S.map&&S.autoUpdate&&sun.castShadow&&!INTON&&!window.__INPIN;u.sK.value=on?(1-smooth(.45,.85,WX.cov)*.85)*(1-nightF*.85):0;
      if(on){u.sm.value=S.map.texture;u.vS.value.multiplyMatrices(S.matrix,camera.matrixWorld);u.sV.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(camera.matrixWorldInverse)}
      const pass=(m,t)=>{P.quad.material=m;renderer.setRenderTarget(t);renderer.render(P.sc2,P.cam)};
      pass(aoM,a1);blM.uniforms.aT.value=a1.texture;blM.uniforms.dir.value.set(1.4/w,0);pass(blM,a2);blM.uniforms.aT.value=a2.texture;blM.uniforms.dir.value.set(0,1.4/h);pass(blM,a1);
    }};
    window.__AO=A;return A;
  }catch(e){console.warn('ao',e);return null}
})();
