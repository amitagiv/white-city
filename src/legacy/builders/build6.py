import sys
AOJS=open('aoenv.js').read()
R=[
("function renderFrame(){",AOJS+"\nfunction renderFrame(){"),
("  renderer.setRenderTarget(P.rt);renderer.render(scene,camera);\n","  if(AO&&AO.on){AO.render();P.comp.uniforms.ao.value=AO.a1.texture;P.comp.uniforms.aoK.value=AO.k}else P.comp.uniforms.aoK.value=0;\n  renderer.setRenderTarget(P.rt);renderer.render(scene,camera);\n"),
("uniform sampler2D t,b;uniform float e,n,ti;","uniform sampler2D t,b,ao;uniform float e,n,ti,aoK;"),
("vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.75;","vec3 c=texture2D(t,v).rgb*mix(1.,texture2D(ao,v).r,aoK)+texture2D(b,v).rgb*.75;"),
("{t:{value:rt.texture},b:{value:b1.texture},e:{value:1},n:{value:0},ti:{value:0}}","{t:{value:rt.texture},b:{value:b1.texture},ao:{value:null},aoK:{value:0},e:{value:1},n:{value:0},ti:{value:0}}"),
("renderer.shadowMap.type=THREE.PCFShadowMap;","renderer.shadowMap.type=THREE.PCFSoftShadowMap;"),
("sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);","sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.radius=2.5;"),
("if(slow>3){slow=0;if(pr>1)","if(slow>3){slow=0;if(AO&&AO.on){AO.on=false}else if(sun.shadow.mapSize.x>2048){sun.shadow.mapSize.set(2048,2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}else if(pr>1)"),
("gl_FragColor=vec4(c*smoothstep(.95,1.7,l),1.);","gl_FragColor=vec4(c*smoothstep(1.35,2.6,l),1.);"),
("float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.09);","float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build6 ok')
