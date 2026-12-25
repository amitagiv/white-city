  // ---------------------------------------------------------------- v178: power poles (עמודי חשמל). Wooden poles (tarred brown, steel cap), concrete poles and galvanised
  // steel ones, one kind per street, every ~36 m on the outer edge of the sidewalk, on every device. Two ways of carrying the power, per street: four bare wires on a
  // steel cross-arm with porcelain insulators, or the thick black twisted cable that hangs from hooks. Number plate and yellow danger sign, a pole-top
  // transformer here and there, a stay wire where a line ends, and service cables from the poles to the houses beside them. Placement is a rule (one side
  // of the street, never on a crossing, a gate, a bus stop or asphalt), not a survey. Debug: window.__EYPOL.
  {try{const T0=performance.now(),PO=[],G0=new Map(),gk=(x,z)=>Math.floor(x/20)*100000+Math.floor(z/20),IOS=window.__MT0==='1',near=(x,z,d)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=G0.get(gk(x+a*20,z+c*20));if(L)for(const q of L)if(Math.hypot(q[0]-x,q[2]-z)<d)return true}return false};
    const put=p=>{PO.push(p);const k=gk(p[0],p[2]);if(!G0.has(k))G0.set(k,[]);G0.get(k).push(p);return p};
    const BK=new Map(),bk=(x,z)=>Math.floor(x/8)*100003+Math.floor(z/8),bad=(x,z,r)=>{const k=bk(x,z);let L=BK.get(k);if(!L)BK.set(k,L=[]);L.push([x,z,r])};
    for(const q of XW)bad(q[0],q[1],3.6);for(const q of BUS)bad(q[0],q[2],5);{const g=window.__EYGATE||[];for(let i=0;i<g.length;i+=2)bad(g[i],g[i+1],1.9)}for(const q of(typeof LAMPS!=='undefined'?LAMPS:[]))bad(q[0],q[1],2.2);for(const t of(window.__TRS||[]))bad(t.x,t.z,1.6);
    const free=(x,z)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=BK.get(bk(x+a*8,z+c*8));if(L)for(const q of L)if(Math.hypot(q[0]-x,q[1]-z)<q[2])return false}return true};
    // p = [x, y, z, heading, kind 0 wood 1 concrete 2 steel, cable 0 cross-arm 1 twisted, line id, extra]
    const LN=[];for(const q of POLE)put([q[0],q[1],q[2],0,1,0,-1,0]);
    ROADS.forEach((R,ri)=>{if(!DRIVE.has(R.cls)||R.cls==='service'||R.n==='הנוטר'||!R.P.some(q=>inEY(q[0],q[1])))return;let h=0;for(const c of R.n||'x'+ri)h=(h*31+c.charCodeAt(0))|0;const h1=hs(h,1),kind=h1<.5?0:h1<.82?1:2,cab=hs(h,7)<.5?1:0,sd=hs(h,3)<.5?1:-1;let s=0,nx=11+hs(ri,5)*8;const li=[];let tot=0;for(let i=0;i<R.P.length-1;i++)tot+=Math.hypot(R.P[i+1][0]-R.P[i][0],R.P[i+1][1]-R.P[i][1]);
      for(let i=0;i<R.P.length-1;i++){const a=R.P[i],b=R.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
        while(nx<s+L){if(nx>tot-8)break;const t=nx-s,X=a[0]+dx*t,Z=a[1]+dz*t,ox=-dz*sd,oz=dx*sd;let e=1,ok=0;while(e<14&&(paveAt(X+ox*e,Z+oz*e)&1))e+=.2;if(e<14&&(paveAt(X+ox*(e+.25),Z+oz*(e+.25))&2)){let w=.25;while(w<4&&(paveAt(X+ox*(e+w),Z+oz*(e+w))&2))w+=.15;const o=e+(w>1.1?w-.38:Math.min(.42,w*.5)),x=X+ox*o,z=Z+oz*o;
            if(inEY(x,z)&&!(typeof IRIN!=='undefined'&&IRIN(x,z))&&!(paveAt(x+.3,z)&1)&&!(paveAt(x-.3,z)&1)&&!(paveAt(x,z+.3)&1)&&!(paveAt(x,z-.3)&1)&&free(x,z)){ok=1;if(!near(x,z,21))li.push(put([x,meshY0(x,z),z,Math.atan2(dx,dz),kind,cab,ri,0]))}}
          nx+=ok?36:3}
        s+=L}
      if(li.length)LN.push(li)});
    // join each line; then every loose end to the nearest pole of another line
    const SP=[],deg=new Map(),lk=(a,b)=>{SP.push([a,b]);deg.set(a,(deg.get(a)||0)+1);deg.set(b,(deg.get(b)||0)+1)},D=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
    for(const L of LN)for(let i=1;i<L.length;i++)if(D(L[i],L[i-1])<82)lk(L[i-1],L[i]);
    for(const L of LN)for(const e of L.length>1?[L[0],L[L.length-1]]:[L[0]]){let b=null,bd=58;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const M=G0.get(gk(e[0]+a*20,e[2]+c*20));if(M)for(const q of M)if(q[6]!==e[6]){const d=D(q,e);if(d<bd){bd=d;b=q}}}if(b&&!SP.some(s=>s[0]===b&&s[1]===e))lk(e,b)}
    for(const p of PO)if(p[6]<0){let b=null,bd=95;for(const q of PO)if(q!==p&&q[6]<0){const d=D(q,p);if(d<bd&&!SP.some(s=>s[0]===q&&s[1]===p)){bd=d;b=q}}if(b){lk(p,b);p[3]=Math.atan2(b[0]-p[0],b[2]-p[2])}}
    // ---- the poles
    const c=C,cy=(a,b,h,x,y,z,n,col)=>({g:new THREE.CylinderGeometry(a,b,h,n||8),m:T_(x,y,z),c:c(col)}),bx=(w,h,d,x,y,z,col,rz)=>({g:new THREE.BoxGeometry(w,h,d),m:new THREE.Matrix4().makeRotationZ(rz||0).setPosition(x,y,z),c:c(col)});
    const ins=(x,y,col)=>[cy(.012,.012,.12,x,y+.06,0,5,'#6d7275'),cy(.028,.05,.05,x,y+.13,0,8,col),cy(.035,.042,.05,x,y+.18,0,8,col),cy(.02,.03,.04,x,y+.225,0,8,col)];
    const tag=(r)=>[bx(.17,.24,.012,0,2.35,r+.012,'#e8c21c'),bx(.09,.09,.016,0,2.38,r+.013,'#1b1a18',.785),bx(.16,.1,.012,0,2.06,r+.012,'#e9ebea'),bx(.1,.05,.016,0,2.06,r+.013,'#2b4a86')];
    const arm=(y,st)=>[bx(1.7,.075,.075,0,y,.13,st),bx(.62,.035,.03,-.29,y-.21,.13,st,.72),bx(.62,.035,.03,.29,y-.21,.13,st,-.72),...[-.76,-.34,.34,.76].flatMap(x=>ins(x,y+.03,'#7a4a34').map(q=>(q.m.premultiply(T_(0,0,.13)),q)))];
    const hook=y=>[bx(.05,.16,.05,0,y,.13,'#8b9194'),cy(.02,.02,.16,0,y-.06,.19,6,'#8b9194'),cy(.05,.05,.07,0,y-.14,.19,8,'#1c1d1f')];
    const SH=[()=>[cy(.095,.145,8.9,0,4.15,0,12,'#4d3a2a'),cy(.1,.1,.03,0,8.61,0,12,'#8b9194'),cy(.149,.153,.55,0,.2,0,12,'#241b14'),...[2.9,3.25,3.6,3.95,4.3,4.65,5,5.35].map((y,i)=>bx(.13,.018,.018,i&1?.17:-.17,y,0,'#7d8386')),cy(.013,.013,4.2,.125,2.1,.05,5,'#8d9396')],
      ()=>[cy(.1,.185,8.9,0,4.15,0,10,'#a9a59b'),...[1.2,3.1,5,6.9].map(y=>cy(.1+(8.6-y)*.0096+.004,.1+(8.6-y)*.0096+.004,.012,0,y,0,10,'#8d897f')),cy(.013,.013,3,.17,1.5,.03,5,'#5c6164')],
      ()=>[cy(.07,.15,8.9,0,4.15,0,8,'#a7adb0'),cy(.2,.2,.03,0,.03,0,12,'#8f9598'),...[0,1.571,3.142,4.712].map(a=>cy(.018,.018,.07,Math.cos(a)*.165,.06,Math.sin(a)*.165,6,'#6f7578')),bx(.11,.36,.02,0,.95,.142,'#969ca0')]];
    const RB_=[.125,.16,.12],PM=vcm({roughness:.82,metalness:.05});if(typeof CRH!=='undefined'&&CRH.tag)CRH.tag(PM);let tris=0;
    for(let k=0;k<3;k++)for(let w=0;w<2;w++){const L=PO.filter(p=>p[4]===k&&p[5]===w);if(!L.length)continue;const st=k===0?'#7e8487':'#969c9f',P=SH[k](),base=P.slice(0,k===0?2:1),top=w?hook(7.55):arm(8.18,st),g=merge([...P,...tag(RB_[k]),...top]);
      g.__lods=[merge([{g:new THREE.CylinderGeometry(k===2?.07:.1,k===0?.145:.17,8.9,6,1,true),m:T_(0,4.15,0),c:P[0].c},...(w?[]:[bx(1.7,.075,.075,0,8.18,.13,st),...[-.76,-.34,.34,.76].map(x=>bx(.06,.2,.06,x,8.31,.13,'#7a4a34'))]),bx(.17,.24,.012,0,2.35,RB_[k]+.012,'#e8c21c')]),merge([{g:new THREE.CylinderGeometry(.09,.15,8.9,4,1,true),m:T_(0,4.15,0),c:P[0].c},...(w?[]:[bx(1.7,.09,.09,0,8.18,.13,st)])])];
      INAME='power_pole';im(g,PM,L,o=>TR(o[0],o[1],o[2],(hs(o[0],o[2])-.5)*.022,o[3],(hs(o[2],o[0])-.5)*(k===0?.05:.02)),true)}
    for(const p of PO)solidCirc(p[0],p[2],.2,6);
    // transformers: a grey tank with cooling fins and three bushings on brackets, on a few concrete and steel poles with a cross-arm
    {const L=PO.filter(p=>p[4]>0&&!p[5]&&hs(p[0]*1.3,p[2])<.11);const f=[];for(let i=-4;i<=4;i++)f.push(bx(.018,.62,.12,i*.075,0,.31,'#8f9a9c'),bx(.018,.62,.12,i*.075,0,-.31,'#8f9a9c'));
      const g=merge([bx(.72,.82,.5,0,0,0,'#9aa5a7'),bx(.78,.05,.56,0,.43,0,'#8a9597'),...f,cy(.09,.09,.6,0,.62,.12,10,'#9aa5a7'),...[-.24,0,.24].flatMap(x=>[cy(.035,.05,.2,x,.55,-.12,8,'#6b3f2c'),cy(.05,.05,.02,x,.5,-.12,8,'#6b3f2c'),cy(.05,.05,.02,x,.57,-.12,8,'#6b3f2c'),cy(.01,.01,.08,x,.68,-.12,5,'#b7bcbe')]),bx(.9,.07,.07,0,-.45,.18,'#7e8487'),bx(.9,.07,.07,0,-.45,-.18,'#7e8487'),bx(.2,.2,.01,.1,.05,.376,'#e8c21c')]);
      g.__lods=[merge([bx(.72,.82,.8,0,0,0,'#8f9a9c')])];INAME='pole_trafo';im(g,PM,L,o=>{const a=o[3]+Math.PI;return TR(o[0]+Math.sin(a)*.62,o[1]+6.25,o[2]+Math.cos(a)*.62,0,o[3],0)},true);window.__EYPOLT=L.length}
    // ---- wires: camera-independent thin ribbons (two crossed quads near a pole line, one on phones)
    const pos=[],idx=[],rib=(ax,ay,az,bx_,by,bz,sag,seg,r)=>{const L=Math.hypot(bx_-ax,bz-az)||1,px=-(bz-az)/L*r,pz=(bx_-ax)/L*r;let q=-1;for(let k=0;k<=seg;k++){const t=k/seg,x=ax+(bx_-ax)*t,y=ay+(by-ay)*t-sag*4*t*(1-t),z=az+(bz-az)*t,o=pos.length/3;pos.push(x,y+r,z,x,y-r,z);if(!IOS)pos.push(x+px,y,z+pz,x-px,y,z-pz);if(q>=0){idx.push(q,q+1,o,o,q+1,o+1);if(!IOS)idx.push(q+2,q+3,o+2,o+2,q+3,o+3)}q=o}};
    const SG=IOS||LITE?6:9,at=(p,o,up)=>{const a=p[3]+PI/2,f=p[5]?.19:.13;return[p[0]+Math.sin(a)*o+Math.sin(p[3])*f,p[1]+up,p[2]+Math.cos(a)*o+Math.cos(p[3])*f]};
    for(const[a,b]of SP){const L=D(a,b);if(a[5]&&b[5]){const p=at(a,0,7.39),q=at(b,0,7.39);rib(...p,...q,L*.016,SG,.026)}
      else if(!a[5]&&!b[5]){const sw=Math.cos(a[3]-b[3])<0?-1:1;for(const o of[-.76,-.34,.34,.76])rib(...at(a,o,8.45),...at(b,o*sw,8.45),L*.012,SG,.011)}
      else{const p=at(a,0,a[5]?7.39:8.0),q=at(b,0,b[5]?7.39:8.0);rib(...p,...q,L*.018,SG,.022)}}
    // service cables to the houses, and a stay wire at the ends of a line
    let drops=0;{const BG=new Map(),g2=(x,z)=>Math.floor(x/30)*100003+Math.floor(z/30);for(const b of BL){if(!b.P||b.k==='shed')continue;const x=b.cx,z=b.cz,k=g2(x,z);if(!BG.has(k))BG.set(k,[]);BG.get(k).push(b)}
      const used=new Set();for(const p of PO){if(p[6]<0)continue;const Q=[];for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++){const L=BG.get(g2(p[0]+a*30,p[2]+e*30));if(L)for(const b of L){if(used.has(b))continue;let bd=26,bp=null;for(let i=0;i<b.P.length;i++){const u=b.P[i],v=b.P[(i+1)%b.P.length],s=segD(p[0],p[2],u,v);if(s[0]<bd){bd=s[0];const dx=v[0]-u[0],dz=v[1]-u[1],t=Math.max(.15,Math.min(.85,((p[0]-u[0])*dx+(p[2]-u[1])*dz)/(dx*dx+dz*dz||1)));bp=[u[0]+dx*t,u[1]+dz*t]}}if(bp&&bd>3)Q.push([bd,b,bp])}}
        Q.sort((a,b)=>a[0]-b[0]);for(const[d,b,w]of Q.slice(0,2)){const h=Math.min((b.top||b.base+3)-.35,b.base+5.6);if(h<b.base+2.2)continue;used.add(b);rib(...at(p,0,p[5]?7.3:7.75),w[0],h,w[1],d*.02,IOS?4:6,.012);drops++}}
      for(const p of PO)if(deg.get(p)===1&&p[6]>=0){const o=SP.find(s=>s[0]===p||s[1]===p),q=o[0]===p?o[1]:o[0],l=D(p,q)||1,x=p[0]+(p[0]-q[0])/l*2.6,z=p[2]+(p[2]-q[2])/l*2.6;if(!(paveAt(x,z)&1)&&free(x,z))rib(p[0],p[1]+7.2,p[2],x,meshY0(x,z),z,0,1,.009)}}
    if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));g.computeBoundingSphere();const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x17181a,side:THREE.DoubleSide}));m.name='ey_wires';m.userData.cs=420;m.userData.vd=360;m.userData.ey=1;scene.add(m)}
    window.__EYPOL={PO,SP,drops};console.log('EY power poles',PO.length,'spans',SP.length,'house cables',drops,'transformers',window.__EYPOLT,'wire tris',idx.length/3,Math.round(performance.now()-T0),'ms')}catch(e){console.error('EY poles',e)}}
