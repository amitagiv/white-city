/* ---------- v178: how a real car takes the light (CARSH.on(material, o)). Every point of the models carries how closed in it is (attribute _ao, baked by
   tools/models/carao.py: sills, wheel arches, grille slots, under the bumpers, between the spokes). There the sky does not reach and nothing is mirrored, so the
   car stands ON the road and its openings are dark. o.dust = road dust on the lower body; o.tyre = the wheel's own matrix: moulded sidewall and tread blocks. ---------- */
const CARSH=(()=>{
  const on=(m,o)=>{o=o||{};if(m.userData.wcAO)return m;m.userData.wcAO=1;const ob=m.onBeforeCompile,ok=m.customProgramCacheKey,ty=o.tyre||null,k=o.k===undefined?1:o.k;
    m.onBeforeCompile=function(s,r){if(ob)ob.call(this,s,r);if(ty)s.uniforms.uTy={value:ty};
      s.vertexShader='attribute float _ao;varying float vAo;'+(ty?'uniform mat4 uTy;varying vec3 vTy;varying vec3 vTn;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=_ao;'+(ty?'vTy=(uTy*vec4(position,1.)).xyz;vTn=normalize(normal);':''));
      let f='varying float vAo;'+(ty?'varying vec3 vTy;varying vec3 vTn;\nfloat tyH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}\n':'')+'\n'+s.fragmentShader;
      if(ty)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float tr=length(vTy.yz),ta=atan(vTy.z,vTy.y),sd=smoothstep(.45,.8,abs(vTn.x)),h=0.,near=1.-smoothstep(2.5,9.,length(vViewPosition));
 // sidewall: rim guard, two fine rings, a band of raised lettering, ribs at the shoulder; tread: four grooves and slanted blocks
 float a1=ta*6.3662,cell=floor(a1*2.),band=smoothstep(.795,.80,tr)*(1.-smoothstep(.845,.85,tr)),word=step(.45,fract(ta*.6366*1.+.12))*step(fract(ta*.6366+.12),.93);
 vec2 g=vec2(fract(a1*2.),(tr-.797)/.05);float let_=step(.16,g.x)*step(g.x,.84)*step(.08,g.y)*step(g.y,.92),q=tyH(vec2(cell,3.));
 let_*=1.-(q<.33?step(.36,g.x)*step(.3,g.y)*step(g.y,.7):q<.66?step(.36,g.x)*step(g.x,.62)*step(.28,g.y):step(.36,g.x)*step(.55,g.y));
 h+=sd*(band*word*let_*.6+smoothstep(.012,0.,abs(tr-.715))*1.1+smoothstep(.004,0.,abs(tr-.775))*.5+smoothstep(.004,0.,abs(tr-.87))*.5+smoothstep(.9,.93,tr)*step(.55,fract(ta*11.14))*.7);
 float tx=vTy.x*9.,tb=step(.13,fract(ta*10.+abs(tx)*.35+step(0.,tx)*.5)),tg=smoothstep(.03,.07,abs(fract(tx*.5+.25)-.5));h+=(1.-sd)*step(.9,tr)*tb*tg*1.6;
 diffuseColor.rgb*=1.-(1.-sd)*step(.9,tr)*(1.-tb*tg)*.75;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.078,.068),(1.-sd)*step(.9,tr)*tb*.35+sd*smoothstep(.8,1.,tr)*.22);
 vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);h*=.0035*near;float hx=dFdx(h),hy=dFdy(h);vec3 R1=cross(py,normal),R2=cross(normal,px);float dt=dot(px,R1);if(abs(dt)>1e-9){vec3 gr=(R1*hx+R2*hy)*sign(dt);normal=normalize(abs(dt)*normal-gr);}}`);
      if(o.dust)f=f.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.26,.205),smoothstep(.34,.85,vAo)*'+(+o.dust).toFixed(3)+');');
      f=f.replace('#include <aomap_fragment>',`{float op=clamp((1.-vAo)*1.22,0.,1.);op=mix(1.,op*op*(1.4-.4*op),${k.toFixed(2)});reflectedLight.indirectDiffuse*=op;reflectedLight.indirectSpecular*=smoothstep(0.,.8,op);reflectedLight.directDiffuse*=mix(.3,1.,op);reflectedLight.directSpecular*=smoothstep(.0,.5,op);}`);
      s.fragmentShader=f};
    if(ty)m.extensions={...(m.extensions||{}),derivatives:true};
    const own=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey');m.customProgramCacheKey=function(){return(own?ok.call(this):ob?ob.toString():'')+'|csh'+(ty?1:0)+(o.dust||0)+'_'+k};return m};
  return{on}})();
