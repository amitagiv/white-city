/* ---------- v163: how a tree grows (replaces the ez-tree generator) ----------
   A real crown is not one cloud of leaves: limbs carry rounded clumps with shade and gaps between them. grow(V) builds, by the shape of the kind, a trunk with
   root flare, main limbs, a branch to every clump, twigs inside it, and sprigs (one curved card = one photographed branch, tools/tex/sprigs.py) that point
   out of their clump. Leaf normals follow the clump and the crown, so every clump is lit like a round thing; colours carry the shade inside.
   Sizes as before: 7.2 m high at scale 1, crown radius V[3]*.92, crown start V[4].k. Three levels of detail. Included in nature.js; bench: tools/tree/bench.mjs */
// n clumps, cr clump radius / crown radius, q sprigs per clump, s sprig length / clump radius, f flat bottom, v vertical squash of the clumps, top = share of clumps only in the upper part,
// li main limbs, fk fork height / crown start, tr trunk radius, g gnarled, dr droop of the sprigs, hang = sprigs hang down, in = clumps inside, up = sprigs reach up
const KIND={fic:{n:25,cr:.40,q:200,s:.8,f:.55,v:.82,li:6,fk:.78,tr:.23,dr:.5,up:.3,j:.1},olv:{n:19,cr:.34,q:205,s:.84,f:.75,v:.85,li:4,fk:.5,tr:.27,g:1,dr:.4,up:.45,j:.2},
  jac:{n:23,cr:.36,q:120,s:1.12,f:.3,v:.45,li:5,fk:.62,tr:.19,dr:.62,up:.12,j:.2},cit:{n:21,cr:.43,q:185,s:.74,f:.85,v:.92,li:4,fk:.6,tr:.13,dr:.4,up:.3,j:.07},
  euc:{n:20,cr:.33,q:150,s:1.08,f:.95,v:1.05,li:5,fk:.75,tr:.2,dr:.8,hang:1,up:-.25,j:.24},pin:{n:26,cr:.33,q:200,s:.7,f:.1,v:.55,li:6,fk:.86,tr:.22,dr:.12,up:.75,j:.12}};
function grow(V){const K=KIND[V[2]],LO=!!(window.__LITE||window.__MOB),IOS=window.__MT0==='1',R=V[3]*.92,H=7.2,y0=V[4].k*H,ry=(H-y0)/2,yc=y0+ry,V3=THREE.Vector3,cr=K.cr*R,TA=Math.PI*(3-Math.sqrt(5));
  const save=rs;rs=V[1]*7+11;const cl=[],T=(a,b,t)=>a.clone().lerp(b,t);
  // clumps: evenly spread over the skin of the crown, with some disorder, and a few inside
  {const nIn=Math.round(K.n*.16),nO=K.n-nIn;for(let i=0;i<nO;i++){let y=1-2*(i+.5)/nO;const w=Math.sqrt(1-y*y),a=i*TA+rb(-.35,.35);if(y<0)y*=K.f;const k=rb(1-K.j*1.6,1.06);cl.push(new V3(Math.cos(a)*w*(R-cr*.8)*k,yc+y*(ry-cr*K.v*.75)*rb(1-K.j,1.05),Math.sin(a)*w*(R-cr*.8)*k))}
    for(let i=0;i<nIn;i++){const a=rr()*6.28,d=R*rb(.1,.38);cl.push(new V3(Math.cos(a)*d,yc+rb(-.25,.45)*ry*(K.f+.2),Math.sin(a)*d))}}
  for(const c of cl)c.r=cr*rb(1-K.j*1.5,1+K.j);
  // ---- wood: every branch is a bent tube; L = importance (0 trunk, 1 limb, 2 branch, 3 twig)
  const W=[],path=(P,r0,r1,L)=>W.push({P,r0,r1,L}),bez=(a,b,c,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n;o.push(T(T(a,b,t),T(b,c,t),t))}return o};
  const wig=(P,k)=>{for(let i=1;i<P.length-1;i++){P[i].x+=rb(-k,k);P[i].z+=rb(-k,k);P[i].y+=rb(-k,k)*.5}return P};
  const yf=y0*K.fk,lean=new V3(rb(-.16,.16),0,rb(-.16,.16)),fork=new V3(lean.x,yf,lean.z),tr=K.tr;
  path(wig(bez(new V3(0,-.12,0),new V3(lean.x*.2,yf*.55,lean.z*.2),fork,7),K.g?.05:.018),tr,tr*.74,0);
  const top=new V3(lean.x+rb(-.2,.2),yc+ry*.25,lean.z+rb(-.2,.2));path(wig(bez(fork,T(fork,top,.5),top,5),.07),tr*.7,tr*.2,1);path([T(new V3(0,0,0),fork,.86),fork.clone(),T(fork,top,.22)],tr*.79,tr*.5,0);
  // clumps are shared out to the main limbs by direction
  const G=[...Array(K.li)].map(()=>[]),a0=rr()*6.28;for(const c of cl){const a=((Math.atan2(c.z,c.x)-a0)%6.283+6.283)%6.283;G[Math.min(K.li-1,Math.floor(a/6.283*K.li))].push(c)}
  G.forEach((g,gi)=>{if(!g.length)return;const m=g.reduce((s,c)=>s.add(c),new V3()).multiplyScalar(1/g.length),st=T(fork,top,rb(0,.3)*(gi%2?1:.3)),e=new V3(m.x*.62,st.y+(m.y-st.y)*.72,m.z*.62),b=new V3(st.x+(e.x-st.x)*.62,st.y+(e.y-st.y)*.3,st.z+(e.z-st.z)*.62),r=tr*(.36+.05*g.length),P=wig(bez(st,b,e,6),K.g?.09:.05);path(P,r,r*.5,1);
    for(const c of g){const s=P[2+Math.floor(rr()*(P.length-2))]||e,q=wig(bez(s,new V3(s.x+(c.x-s.x)*.6,s.y+(c.y-s.y)*.25,s.z+(c.z-s.z)*.6),new V3(c.x,c.y-cr*.18,c.z),4),.05);path(q,r*.42,r*.16,2);c.b=q[q.length-1]}});
  for(const c of cl)for(let i=0;i<5;i++){const a=i*TA+rr(),y=rb(-.1,.9),w=Math.sqrt(1-Math.min(.95,y*y)),d=new V3(Math.cos(a)*w,y*K.v,Math.sin(a)*w).multiplyScalar(cr*.72),b=c.b||c;path(bez(b,T(b,c.clone().add(d),.5).add(new V3(0,cr*.1,0)),c.clone().add(d),2),.016,.006,3)}
  // ---- sprigs
  const S=[];cl.forEach((c,ci)=>{const out=new V3(c.x,(c.y-yc)*R/ry,c.z).multiplyScalar(1/R),n=Math.round(K.q*c.r*c.r/cr/cr*(IOS?.72:LO?.86:1));
    for(let i=0;i<n;i++){const cr=c.r,y=1-2*(i+.5)/n,w=Math.sqrt(1-y*y),a=i*TA+rb(-.5,.5),d=new V3(Math.cos(a)*w,y+rb(-.12,.12),Math.sin(a)*w).normalize();
      const inn=d.dot(out);if(inn<-.35&&rr()<.72)continue;if(d.y<-.45&&!K.hang&&rr()<.45)continue;
      const L=cr*K.s*rb(.66,1.14),o=c.clone().add(new V3(d.x*cr,d.y*cr*K.v,d.z*cr).multiplyScalar(rb(.12,.62)*(1-.12*K.s)));
      const up=d.clone().multiplyScalar(.8).addScaledVector(out,.35).add(new V3(rb(-.35,.35),K.up+rb(-.25,.25),rb(-.35,.35)));if(K.hang)up.y-=.55;S.push({o,up:up.normalize(),d,out,L,t:rr(),b:rb(.8,1.16),k:rr()})}});
  for(let i=S.length-1;i>0;i--){const j=Math.floor(rr()*(i+1)),q=S[i];S[i]=S[j];S[j]=q}
  // ---- meshes
  const wood=(lv)=>{const P=[],N=[],U=[],I=[],t=new V3(),u=new V3(),v=new V3(),q=new V3(),a=new V3();for(const w of W){if(w.L===3&&lv)continue;const n=w.P.length,sg=(w.L===0?[12,8,5]:w.L===1?[7,5,4]:w.L===2?[5,3,3]:[3,3,3])[lv],st=lv===2&&n>4?2:1,b0=P.length/3;let len=0,cnt=0;const ru=Math.max(1,Math.round(w.r0*6.28/.7));u.set(1,0,.01);
      for(let i=0;i<n;i=i===n-1?n:Math.min(n-1,i+st)){const p=w.P[i];t.subVectors(w.P[Math.min(n-1,i+1)],w.P[Math.max(0,i-1)]).normalize();v.crossVectors(t,u).normalize();u.crossVectors(v,t).normalize();if(i)len+=p.distanceTo(w.P[Math.max(0,i-st)]);const r=w.r0+(w.r1-w.r0)*i/(n-1);
        for(let k=0;k<=sg;k++){const an=k/sg*6.28318,c=Math.cos(an),s=Math.sin(an);a.copy(u).multiplyScalar(c).addScaledVector(v,s);let f=1;
          if(w.L===0){f+=Math.exp(-Math.max(p.y+.1,0)/.2)*(.55+.6*Math.pow(Math.max(0,Math.sin(an*2.5+1)),2));f+=(.05+.13*(K.g||0))*(Math.sin(an*3+p.y*2.7)*.6+Math.sin(an*2-p.y*4.1+2)*.4)}
          q.copy(p).addScaledVector(a,r*f);P.push(q.x,q.y,q.z);N.push(a.x,a.y,a.z);U.push(k/sg*ru,len/.7*8)}cnt++}
      for(let i=0;i<cnt-1;i++)for(let k=0;k<sg;k++){const x=b0+i*(sg+1)+k,y=x+sg+1;I.push(x,x+1,y,x+1,y+1,y)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
  const leaves=(rows,keep,sc)=>{const n=Math.floor(S.length*keep),RR=rows+1,P=new Float32Array(n*RR*6),N=new Float32Array(n*RR*6),U=new Float32Array(n*RR*4),CO=new Float32Array(n*RR*6),I=new (n*RR*2>65535?Uint32Array:Uint16Array)(n*rows*6),rt=new V3(),nn=new V3(),p=new V3(),m=new V3(),cn=new V3();let k=0,q=0;
    for(let i=0;i<n;i++){const s=S[i],L=s.L*sc,b=(.14+.3*s.k)*K.dr;rt.set(-s.up.z,.0,s.up.x);if(rt.lengthSq()<.01)rt.set(1,0,0);rt.normalize().applyAxisAngle(s.up,(s.t-.5)*2.5);nn.crossVectors(rt,s.up);if(nn.y<0){nn.negate();rt.negate()}const s0=k/3;
      for(let r=0;r<RR;r++){const f=r/rows;for(const e of[-1,1]){p.copy(s.o).addScaledVector(s.up,f*L).addScaledVector(nn,Math.sin(f*2.4)*L*.06-(f>0?L*.05:0)).addScaledVector(rt,e*L*.5);p.y-=f*f*L*b;P[k]=p.x;P[k+1]=p.y;P[k+2]=p.z;
          cn.set(p.x/R,(p.y-yc)/ry,p.z/R);const cd=cn.length();m.copy(s.d).multiplyScalar(.85).addScaledVector(cn,.55).addScaledVector(nn,.42).addScaledVector(rt,e*.2);m.y+=.22;m.normalize();N[k]=m.x;N[k+1]=m.y;N[k+2]=m.z;
          // shade: deep in the crown, at the root of the sprig, under a clump
          const ao=(.42+.58*smooth(.3,1.02,cd))*(.7+.3*f)*(.74+.26*clamp(s.d.y*.7+.55,0,1))*s.b;CO[k]=ao*(.95+.08*s.k);CO[k+1]=ao;CO[k+2]=ao*(.98-.16*s.k);U[k/3*2]=(e+1)/2;U[k/3*2+1]=f;k+=3}
        if(r<rows){const j=s0+r*2;I[q++]=j;I[q++]=j+1;I[q++]=j+2;I[q++]=j+1;I[q++]=j+3;I[q++]=j+2}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(CO,3));g.setIndex(new THREE.BufferAttribute(I,1));return g};
  const out=[0,1,2].map(l=>({branches:wood(l),leaves:l===0?leaves(2,1,1):l===1?leaves(1,LO?.7:.85,1.12):leaves(1,.3,1.6)}));rs=save;
  // same outer size as the trees always had
  const bb=new THREE.Box3().setFromBufferAttribute(out[0].leaves.attributes.position),sy=H/bb.max.y,sx=2*R/Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z);for(const o of out)for(const g of[o.branches,o.leaves]){g.scale(sx,sy,sx);g.computeBoundingSphere()}
  return out}
