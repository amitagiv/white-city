# v98: cleaner, brighter Israeli plaster on the near 3D walls (the street shots read as grey, stained concrete),
# and a stone/concrete plinth (skirting, ~0.5 m) at the foot of every plastered wall, as on most Even Yehuda houses.
import sys
R = [
 ("SURF.apply(N3.n_pl,'sf_pl',0,.42);SURF.apply(N3.n_st,'sf_st',1,.3)",
  "SURF.apply(N3.n_pl,'sf_pl',0,.17);SURF.apply(N3.n_st,'sf_st',1,.2)"),
 ("WEATH(N3.n_pl,'n3pl',.42);WEATH(N3.n_st,'n3st',.3)}", "WEATH(N3.n_pl,'n3pl',.2);WEATH(N3.n_st,'n3st',.18);N3.n_pl.envMapIntensity=.95;N3.n_st.envMapIntensity=.85}"),
 ("col*=(1.0-${amt}*(0.5*foot+0.35*st))*(0.9+0.16*dust);", "col*=(1.0-${amt}*(0.5*foot+0.35*st))*(0.955+0.07*dust);"),
 ("sfH+=0.0008*(sfF(m*22.0)-0.5)*nearK;",
  "sfH+=0.0008*(sfF(m*22.0)-0.5)*nearK;\n"
  "       // v98: plinth / skirting: grey-beige stone or concrete cladding, 0.45-0.6 m, with joints, a little darker at the ground\n"
  "       {float ph=0.45+0.15*step(0.5,hb);float pb=1.0-smoothstep(ph-0.008,ph,m.y);if(pb>0.0){float bx=m.x+step(0.5,fract(m.y/0.3))*0.2;"
  "float jt=max(1.0-smoothstep(0.0,0.012,min(fract(bx/0.4),1.0-fract(bx/0.4))*0.4),step(ph-0.03,m.y));"
  "vec3 pc=mix(vec3(0.66,0.63,0.57),vec3(0.75,0.72,0.66),step(0.66,hb))*(0.9+0.18*sfN(m*vec2(2.5,6.0)+hb*7.0))*mix(0.82,1.0,smoothstep(0.0,0.25,m.y));"
  "col=mix(col,pc*(1.0-0.3*jt),pb);sfH-=0.003*jt*pb;}}"),
 ("for(const s of[-1,1])obb(x+dx*s*(h2+.18),z+dz*s*(h2+.18),Math.atan2(dz,dx),.18,.18,y+1.6,y-1);",
  "for(const s of[-1,1])obb(x+dx*s*(h2+.18),z+dz*s*(h2+.18),Math.atan2(dz,dx),.18,.18,y+1.6,y-1);"
  # v98: a paved garden path from the gate to the front door (grey square pavers, follows the ground)
  "{const tx=gate.door[0],tz=gate.door[1],L=Math.hypot(tx-x,tz-z);if(L>1&&L<26){const ux=(tx-x)/L,uz=(tz-z)/L,px=-uz*.7,pz=ux*.7,n=Math.ceil(L/1.2),P=tb(x,z,'gpath'),pc=C(pk(['#d8d4cc','#cfc9bf','#e0dcd4','#c9c2b6']));"
  "for(let k=0;k<n;k++){const a=k/n*L,b=Math.min(L,(k+1)/n*L+.02),ax=x+ux*a,az=z+uz*a,bx=x+ux*b,bz=z+uz*b,ya=meshY(ax,az)+.1,yb=meshY(bx,bz)+.1;"
  "P.quad([ax-px,ya,az-pz],[bx-px,yb,bz-pz],[bx+px,yb,bz+pz],[ax+px,ya,az+pz],0,1,0,pc,[0,a/1.2,0,b/1.2,1.17,b/1.2,1.17,a/1.2])}}}"),
 ("paver:new THREE.MeshStandardMaterial({map:brickT,",
  "gpath:new THREE.MeshStandardMaterial({map:paverT,vertexColors:true,roughness:.85,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),paver:new THREE.MeshStandardMaterial({map:brickT,"),
 ("name!=='courtS'&&name!=='fringe';", "name!=='courtS'&&name!=='fringe'&&name!=='gpath';"),
 ("const plC=noiseC(256,['#e9e7e2','#f2f0eb','#f7f6f2','#ecebe6','#fafaf7'],22,5,60);",
  "const plC=noiseC(256,['#eeece7','#f3f1ec','#f7f6f2','#efede8','#fafaf7'],22,5,16);"),
 ("N3.n_pl=mk(plC,nrm(plC,.8),.12,.93);", "N3.n_pl=mk(plC,nrm(plC,.8),.07,.93);N3.n_pl.color.setScalar(1.06);"),
 ("גרסה 97 · גרפיקה משופרת", "גרסה 98 · קירות טיח נקיים ובהירים כמו באבן יהודה, חיפוי אבן בבסיס כל בית, שביל מרוצף מהשער לדלת · גרסה 97 · גרפיקה משופרת"),
 ("textContent='גרסה 97 · עולם פתוח", "textContent='גרסה 98 · עולם פתוח"),
 ("vb.textContent='גרסה 97'", "vb.textContent='גרסה 98'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
