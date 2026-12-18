import sys
OLD_CL="if(n.y>.02){vec2 p=n.xz/(n.y+.18)*1.15+ti*.004;float f=fb(p*1.6),g=fb(p*1.6+.12*normalize(sd.xz+vec2(.001)));float m=smoothstep(.5,.78,f)*smoothstep(.02,.22,n.y);vec3 cc=mix(cl,cl*.62+top*.12,clamp((f-g)*-2.+smoothstep(.55,.95,f)*.7,0.,1.));c=mix(c,cc+sc*pow(s,10.)*.5,m*.82);}"
NEW_CL=("if(n.y>.0){"
 # high cirrus streaks
 "vec2 hp=n.xz/(n.y+.08)*.55+ti*.0025;float ci=fb(vec2(hp.x*1.2,hp.y*4.5)+fb(hp*2.)*1.5);c=mix(c,mix(cl,vec3(1.),.4)+sc*pow(s,6.)*.4,smoothstep(.55,.85,ci)*.35*smoothstep(.04,.3,n.y));"
 # cumulus: domain-warped fbm, lit from the sun, dark bases, silver linings
 "vec2 p=n.xz/(n.y+.14)*1.05+ti*.006;vec2 w=vec2(fb(p*.8+3.1),fb(p*.8+7.7));float f=fb(p*1.7+w*1.3);"
 "float cov=.47;float dns=smoothstep(cov,cov+.22,f);"
 "vec2 sdir=normalize(sd.xz+vec2(.0001))*.09;float f2=fb((p+sdir)*1.7+w*1.3),f3=fb((p+sdir*2.)*1.7+w*1.3);"
 "float occl=clamp((f2-cov)*2.2+(f3-cov)*1.4,0.,1.);float edge=1.-smoothstep(cov,cov+.12,f);"
 "vec3 lit=cl*mix(1.08,.58,occl)+sc*(pow(s,8.)*.6*edge+.06);vec3 base=mix(lit,cl*.52+hor*.18,smoothstep(.62,.92,f)*.5);"
 "float m=dns*smoothstep(.0,.18,n.y);c=mix(c,base,m*.93);}"
 # horizon haze
 "c=mix(c,hor*1.02,pow(1.-max(n.y,0.),9.)*.55);")
W_OLD="vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;"
W_NEW="vec3 mapN = (texture2D( normalMap, vUv ).xyz*2.-1.)*.6+(texture2D( normalMap, vUv*.27+vec2(uWT*.0021,-uWT*.0017) ).xyz*2.-1.)*.55+(texture2D( normalMap, vUv*2.3+vec2(-uWT*.011,uWT*.009) ).xyz*2.-1.)*.3;"
WATER=("const waterMat=new THREE.MeshStandardMaterial({color:C('#2a93a6'),normalMap:waterTex,normalScale:new THREE.Vector2(.55,.55),roughness:.13,metalness:.1,transparent:true,opacity:.88,envMapIntensity:.75});",
 "const waterMat=new THREE.MeshStandardMaterial({color:C('#ffffff'),normalMap:waterTex,normalScale:new THREE.Vector2(.5,.5),roughness:.05,metalness:.05,transparent:true,opacity:.9,envMapIntensity:1.15});"
 "waterMat.onBeforeCompile=s=>{s.uniforms.uWT=UT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\\nvarying vec3 vWW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\\nvWW=(modelMatrix*vec4(transformed,1.)).xyz;');"
 "s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\\nvarying vec3 vWW;uniform float uWT;').replace('"+W_OLD.replace("'","\\'")+"','"+W_NEW+"')"
 ".replace('#include <map_fragment>','#include <map_fragment>\\n{float d1=262.+length(max(abs(vWW.xz)-262.,0.));float d2=length(vWW.xz-vec2(0.,-640.))+146.;float d3=length(max(abs(vWW.xz-vec2(318.,0.))-vec2(31.,322.),0.))+300.;float d=min(min(d1,d2),d3);"
 "float sh=1.-smoothstep(296.,360.,d);vec3 deep=vec3(.03,.23,.36),mid=vec3(.06,.42,.52),shal=vec3(.22,.72,.72);diffuseColor.rgb=mix(mix(deep,mid,smoothstep(.0,.5,sh)),shal,smoothstep(.5,1.,sh));diffuseColor.a=mix(.95,.78,sh);}')};")
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in [(OLD_CL,NEW_CL),WATER]:
    assert s.count(a)==1,(fn,a[:50]);s=s.replace(a,b)
  open(fn,'w').write(s)
print('skywater ok')
