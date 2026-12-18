# v97: graphics pass for Even Yehuda + soft transitions between surfaces + tap-to-teleport on the big map (worldmap.js).
#  - sidewalks: faded sun-bleached red pavers with grey ones mixed in and sand in the joints (was saturated orange-red)
#  - asphalt: darker, cleaner binder; dusty dark gutter strip (0.75 m) along every kerb so the road blends into the sidewalk
#  - ground classes from the photo are blurred (no 3 m blocks), lawns a bit less saturated
#  - colour grade: slightly less saturated, softer contrast, less white haze
import sys
R = [
 # sidewalk pavers
 ("const R=['#8e4237','#86392f','#95493c','#8a3e34','#9b4d40','#823a31','#904539'],DK=['#6a2c26','#5f2722','#73322b'];",
  "const R=['#8a5a4c','#835447','#90604f','#7f5246','#966654','#7c4f44','#8c5c4e','#8f8a82','#9a948b','#85807a'],DK=['#6a463d','#5f4038','#71493f'];"),
 ("g.fillStyle=dk?DK[Math.random()*DK.length|0]:R[Math.random()*R.length|0];",
  "g.fillStyle=dk?DK[Math.random()*DK.length|0]:R[Math.random()<.78?Math.random()*7|0:7+(Math.random()*3|0)];"),
 # asphalt binder
 ("noiseC(N,['#3e4042','#47494b','#525456','#5d5e5e','#686866'],7,6,22)",
  "noiseC(N,['#393b3e','#3f4144','#46484b','#4d4f51','#555759'],7,6,16)"),
 # gutter: dust + dark grime on the asphalt along the kerb (same soft fringe texture, darker tint)
 ("fringe(RA,.07,C('#aaa49a'),(a,b)=>(a|b)&6||(a&b&1));",
  "fringe(RA,.07,C('#aaa49a'),(a,b)=>(a|b)&6||(a&b&1));\n"
  "    {const GW=.75,GC=C('#7c776e');for(const poly of RA)for(const r of poly){if(r.length<3)continue;let li=0,ll=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>ll){ll=l;li=i}}if(ll<.3)continue;\n"
  "      const a0=r[li],b0=r[(li+1)%r.length],ex=(b0[1]-a0[1])/ll,ez=-(b0[0]-a0[0])/ll,sg=pipP(poly,(a0[0]+b0[0])/2+ex*.05,(a0[1]+b0[1])/2+ez*.05)?-1:1;let ua=0;\n"
  "      for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=uz*sg,nz=-ux*sg,n=Math.max(1,Math.ceil(L/FRS));\n"
  "        for(let k=0;k<n;k++){const x0=a[0]+ux*L*k/n,z0=a[1]+uz*L*k/n,x1=a[0]+ux*L*(k+1)/n,z1=a[1]+uz*L*(k+1)/n,mx=(x0+x1)/2,mz=(z0+z1)/2,l=L/n;\n"
  "          if(!(mask(mx+nx*.8,mz+nz*.8)&2)||(mask(mx-nx*1.5,mz-nz*1.5)&2)){ua+=l;continue}const G=tb(mx,mz,'fringe'),U0=ua/4,U1=(ua+l)/4,y0=meshY(x0,z0)+.078,y1=meshY(x1,z1)+.078;\n"
  "          G.quad([x0+nx*.06,y0,z0+nz*.06],[x1+nx*.06,y1,z1+nz*.06],[x1-nx*GW,meshY(x1-nx*GW,z1-nz*GW)+.078,z1-nz*GW],[x0-nx*GW,meshY(x0-nx*GW,z0-nz*GW)+.078,z0-nz*GW],0,1,0,GC,[U0,0,U1,0,U1,1,U0,1]);ua+=l;nF++}}}}"),
 # blur the photo ground classes so the patches melt into each other
 ("og.putImageData(im,0,0);g.imageSmoothingEnabled=true;",
  "{const N0=W0*H0,Q=new Float32Array(N0),bl=T=>{for(let it=0;it<2;it++){"
  "for(let y=0;y<H0;y++){const o=y*W0;let s=T[o]*3+T[o+1];for(let x=0;x<W0;x++){Q[o+x]=s/5;s+=T[o+Math.min(W0-1,x+3)]-T[o+Math.max(0,x-2)]}}"
  "for(let x=0;x<W0;x++){let s=Q[x]*3+Q[W0+x];for(let y=0;y<H0;y++){T[y*W0+x]=s/5;s+=Q[Math.min(H0-1,y+3)*W0+x]-Q[Math.max(0,y-2)*W0+x]}}}return T};"
  "const A=new Float32Array(N0);for(let i=0;i<N0;i++)A[i]=d[i*4+3]/255;const AB=bl(Float32Array.from(A));"
  "for(let c=0;c<3;c++){const T=new Float32Array(N0);for(let i=0;i<N0;i++)T[i]=d[i*4+c]*A[i];bl(T);for(let i=0;i<N0;i++)if(A[i]>0&&AB[i]>.01)d[i*4+c]=T[i]/AB[i]}}"
  "og.putImageData(im,0,0);g.imageSmoothingEnabled=true;"),
 # lawns a touch less saturated
 ("L=mix(L,L*vec3(1.12,1.02,.78),ring*.7);",
  "L=mix(L,L*vec3(1.12,1.02,.78),ring*.7);L=mix(vec3(dot(L,vec3(.3,.59,.11))),L,.84);"),
 # colour grade
 ("c=mix(vec3(l),c,1.07)", "c=mix(vec3(l),c,.97)"),
 # version label
 ("גרסה 96 · אבן יהודה לפי צילום האוויר",
  "גרסה 97 · גרפיקה משופרת: מדרכות, כביש ושוליים שמתמזגים זה בזה, קרקע רכה יותר; לחיצה על המפה (M) משגרת אתכם לשם · "
  "גרסה 96 · אבן יהודה לפי צילום האוויר"),
 ("textContent='גרסה 96 · עולם פתוח", "textContent='גרסה 97 · עולם פתוח"),
 ("vb.textContent='גרסה 96'", "vb.textContent='גרסה 97'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
