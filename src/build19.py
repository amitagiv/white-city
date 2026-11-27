import sys
MB=r"""vec3 c0=texture2D(t,v).rgb;if(mbK>.001){float d=texture2D(dT,v).x;vec4 w=iVP*vec4(v*2.-1.,d*2.-1.,1.);w/=w.w;vec4 pp=pVP*w;vec2 pv=pp.xy/pp.w*.5+.5;vec2 vel=(v-pv)*mbK;float lv=length(vec2(vel.x/rp.x,vel.y/rp.y));  float zv=2.*cN*cF/(cF+cN-(d*2.-1.)*(cF-cN));float wt=smoothstep(fD+3.,fD+14.,zv)*step(d,.99999)+step(.99999,d);if(lv>1.5&&wt>.01){vel*=min(1.,22./lv);vec3 s=c0;for(int i=1;i<14;i++){float f=float(i)/13.-.5;s+=texture2D(t,clamp(v+vel*f,0.,1.)).rgb;}c0=mix(c0,s/14.,wt);}}"""
R=[
("uniform vec2 rp,sp;uniform float sI;","uniform vec2 rp,sp;uniform float sI,mbK,fD,cN,cF;uniform sampler2D dT;uniform mat4 iVP,pVP;"),
("vec3 c0=texture2D(t,v).rgb;",MB),
(",sp:{value:new THREE.Vector2(.5,.5)},sI:{value:0}});",",sp:{value:new THREE.Vector2(.5,.5)},sI:{value:0},mbK:{value:0},fD:{value:6},cN:{value:.25},cF:{value:1100},dT:{value:rt.depthTexture},iVP:{value:new THREE.Matrix4()},pVP:{value:new THREE.Matrix4()}});"),
("const _gv=new THREE.Vector3(),_gv2=new THREE.Vector3();function renderFrame(){","const _gv=new THREE.Vector3(),_gv2=new THREE.Vector3(),_vp=new THREE.Matrix4(),_pvp=new THREE.Matrix4();let _pvpOk=false;function renderFrame(){"),
("P.comp.uniforms.rp.value.set(1/P.rt.width,1/P.rt.height);","P.comp.uniforms.rp.value.set(1/P.rt.width,1/P.rt.height);{const U=P.comp.uniforms;camera.updateMatrixWorld();_vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);U.iVP.value.copy(_vp).invert();U.pVP.value.copy(_pvpOk?_pvp:_vp);_pvp.copy(_vp);_pvpOk=true;U.cN.value=camera.near;U.cF.value=camera.far;const sp=player.veh?(player.veh.spd||0):player.car?Math.abs(player.car.vf||0):(player.hum.sp||0);U.mbK.value=(player.veh||player.car)?clamp(sp/25,0,1)*.9:.15;U.fD.value=camera.position.distanceTo(_gv.set(focus.x,focus.y+1,focus.z))}"),
# HDR live reflections, sharper and twice as often; the player's aircraft / bus / truck materials use them too
("CENV.rt=new THREE.WebGLCubeRenderTarget(128,{format:THREE.RGBAFormat,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});CENV.rt.texture.encoding=THREE.sRGBEncoding;",
 "CENV.rt=new THREE.WebGLCubeRenderTarget(256,{format:THREE.RGBAFormat,type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});"),
("CENV.t-=dt;if(CENV.t>0)return;CENV.t=1;","CENV.t-=dt;if(CENV.t>0)return;CENV.t=.5;"),
("const pc=player.car;CENV.cam.position.set(focus.x,focus.y+1.3,focus.z);if(pc)pc.g.visible=false;","const pc=player.car,pv=player.veh;CENV.cam.position.set(focus.x,focus.y+(pv?3.5:1.3),focus.z);if(pc)pc.g.visible=false;if(pv)pv.m.G.visible=false;"),
("sky.position.copy(sk);if(pc)pc.g.visible=true;","sky.position.copy(sk);if(pc)pc.g.visible=true;if(pv)pv.m.G.visible=true;"),
("function carEnvMats(){const l=[CM.trim,CM.chrome,CM.glass,CM.lens,CM.rim,CM.headOff,CM.drlOff,CM.tire,tailOff,barOff,barOffB];","const XENV=[];function carEnvMats(){const l=[CM.trim,CM.chrome,CM.glass,CM.lens,CM.rim,CM.headOff,CM.drlOff,CM.tire,tailOff,barOff,barOffB,...XENV];"),
# metallic paint: fine flake sparkle under the clear coat
("const bodyMat=c=>{if(bodyMats[c])return bodyMats[c];const met=!SOLID[c];const m=new THREE.MeshPhysicalMaterial({color:C(c),metalness:met?.55:.02,roughness:met?.36:.3,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:met?1.35:1.1,reflectivity:.55});",
 "const bodyMat=c=>{if(bodyMats[c])return bodyMats[c];const met=!SOLID[c];const m=new THREE.MeshPhysicalMaterial({color:C(c),metalness:met?.6:.02,roughness:met?.32:.26,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:met?1.4:1.15,reflectivity:.6});if(met){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vFP;\\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvFP=position;');s.fragmentShader='varying vec3 vFP;\\nfloat fh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\\n{vec3 qFl=floor(vFP*900.);vec3 nFl=vec3(fh(qFl),fh(qFl+7.1),fh(qFl+3.7));float fwF=1.-smoothstep(.0006,.0025,length(fwidth(vFP)));normal=normalize(normal+(nFl-.5)*.06*fwF);}')};m.customProgramCacheKey=()=>'flake'}"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build19 ok')
