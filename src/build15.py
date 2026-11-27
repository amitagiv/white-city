import sys
R=[
("  // give limbs room: open the arms away from the torso","  // upright, steady back: pull spine and chest toward the neutral standing posture and take most of the forward pitch out of the pelvis\n  if(!dead&&!air&&!h.sit&&!h.swim&&!(h.clip&&M[4]>.3)){const up=.6*(1-M[2]);if(up>.01){_e.setFromQuaternion(b[0].quaternion,'YXZ');_e.x*=1-.65*up;_e.z*=1-.4*up;b[0].quaternion.setFromEuler(_e);_mqc.identity();b[1].quaternion.slerp(_mqc,up);b[2].quaternion.slerp(_mqc,up*.85)}}\n  // give limbs room: open the arms away from the torso"),
("AA=[lerp(.05,.12,rk),0,0]","AA=[lerp(.05,.12,rk),0,0]"),
("if(lw>.01)for(const[k,sg]of[[10,1],[13,-1]]){_e.set(0,0,sg*AA[2]*lw);b[k].quaternion.premultiply(_mqc.setFromEuler(_e))}","if(lw>.01){for(const[k,sg]of[[10,1],[13,-1]]){_e.set(0,0,sg*AA[2]*lw);b[k].quaternion.premultiply(_mqc.setFromEuler(_e))}for(const[k,sg]of[[12,1],[15,-1]]){_e.set(0,0,-sg*AA[2]*lw*.85);b[k].quaternion.multiply(_mqc.setFromEuler(_e))}}"),
("h.mph=(h.mph||0)+dt*Math.max(sp,.0)/L;","h.mph=(h.mph||0)+dt*Math.max(h.asp,.0)/L;"),
("const acc=dt>0?(as-(h.asP===undefined?as:h.asP))/dt:0;h.asP=as;h.accL=lerp(h.accL||0,clamp(acc*.035,-.14,.16),1-Math.exp(-dt*5));",
 "const acc=dt>0?(as-(h.asP===undefined?as:h.asP))/dt:0;h.asP=as;h.accF=lerp(h.accF||0,clamp(acc,-8,8),1-Math.exp(-dt*3));h.accL=lerp(h.accL||0,clamp(h.accF*.022,-.09,.1),1-Math.exp(-dt*2.5));"),
("vec3 wv=vec3(.22,.1,.06);","vec3 wv=vec3(.13,.055,.03);"),
("if(k==='body')return sk({map:tx(P,'body',true),normalMap:tx(P,'body_n'),normalScale:new THREE.Vector2(.9,.9),roughness:.74});",
 "if(k==='body')return sk({map:tx(P,'body',true),normalMap:tx(P,'body_n'),normalScale:new THREE.Vector2(.75,.75),roughness:.86,envMapIntensity:.18});"),
("for(int i=0;i<28;i++)","for(int i=0;i<18;i++)"),
("vec2 dl=(v-sp)/28.","vec2 dl=(v-sp)/18."),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build15 ok')
