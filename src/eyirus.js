  // ---------------------------------------------------------------- v130: רחוב אירוס הארגמן street furniture (IMG_1297–1299, reference only):
  //  tall grey LED lamps (replace the swan-neck lanterns in the neighbourhood), cars parked nose-to-tail on both kerbs of the street and on
  //  the outer side of the paved loop, raised curved concrete beds with red mulch round the street trees, dark standpipe hydrants, the
  //  building site at the south end (grey corrugated hoarding + bare dirt lot), green benches and a yellow-black striped pole with a yellow
  //  sign on the cycle path, white cycle symbols on it, and the Israeli flag on one house.
  {try{const T0=performance.now();
    const pv=(x,z)=>paveAt(x,z),sY=(x,z)=>{const m=pv(x,z);return meshY0(x,z)+(m&1?.07:m&2?.17:0)};
    {let w=0;for(const o of LAMPS)if(!IRIN(o[0],o[1]))LAMPS[w++]=o;LAMPS.length=w}
    const LMP=[],CAR=window.__WKPARK||(window.__WKPARK=[]),BED=[],HYD=[],BNC=[],BK=[];
    const LC=[1835,-5145];// loop centre: the living street parks on its outer side only
    const roads=IRL.concat(IRMR.filter(R=>R.P.length>1));
    for(const R of roads){const main=IRMR.includes(R),liv=R.cls==='living_street';let acc=0,lastL=-12,lastK=[-9,-9],lastH=-30,side=0;
      for(let i=0;i+1<R.P.length;i++){const a=R.P[i],b=R.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,rx=-dz,rz=dx;
        for(let t=0;t<L;t+=1,acc+=1){const px=a[0]+dx*t,pz=a[1]+dz*t;if(!IRIN(px,pz))continue;
          for(const sg of main?[1,-1]:[1,-1]){const ox=rx*sg,oz=rz*sg;
            // kerb: last asphalt out from the axis
            let k=-1;for(let v=0;v<12;v+=.1){if(!(pv(px+ox*v,pz+oz*v)&1)){k=v;break}}if(k<1.5)continue;
            const outer=((px-LC[0])*ox+(pz-LC[1])*oz)>0;
            // main road: only the side facing the loop (south) carries the cycle path, lamps and benches
            if(main){if(oz<0)continue;}
            // lamps every ~26 m, alternating sides on the residential street, outer side on the loop
            if(acc-lastL>=26&&(main||liv?(main||outer):sg===(side?1:-1))){const v=k+.45,x=px+ox*v,z=pz+oz*v;if(!(mask(x,z)&4)){LMP.push([x,z,sY(x,z),Math.atan2(-ox,-oz)]);lastL=acc;side^=1}}
            // parked cars
            const si=sg>0?0:1;
            if(!main&&(!liv||outer)&&acc-lastK[si]>=5.6&&k>2.4){const v=k-1.1,x=px+ox*v,z=pz+oz*v;let ok=true;
              for(const o of[-2.3,0,2.3])for(const w of[-.9,.9])if(!(pv(x+dx*o+ox*w,z+dz*o+oz*w)&1))ok=false;
              if(ok&&hs(px*.21,pz*.17)<.88){CAR.push([x,z,sg>0?Math.atan2(dx,dz):Math.atan2(-dx,-dz)]);lastK[si]=acc}}
            // hydrants on the sidewalk, every ~70 m
            if(!main&&acc-lastH>=70&&pv(px+ox*(k+.5),pz+oz*(k+.5))&2){const x=px+ox*(k+.5)+dx,z=pz+oz*(k+.5)+dz;HYD.push([x,z,sY(x,z)]);lastH=acc}
            // cycle path: a white cycle symbol every 30 m, benches every 45 m
            if(main){let s0=k;for(let v=k+.35;v<k+8;v+=.1){if(!(pv(px+ox*v,pz+oz*v)&2)){s0=v;break}}const mid=(k+s0)/2;
              if(acc%30===0&&s0-k>1.6){const x=px+ox*(k+1),z=pz+oz*(k+1);BK.push([x,z,sY(x,z)+.006,Math.atan2(dx,dz)])}
              if(acc%40===12&&s0-k>1.7){const x=px+ox*(s0-.45),z=pz+oz*(s0-.55);BNC.push([x,z,sY(x,z),Math.atan2(-ox,-oz)])}}}}}}
    // raised curved beds round the street trees near the kerb (concrete edge 25 cm, red mulch)
    for(const t of TREES){if(!IRIN(t[0],t[1]))continue;const m=pv(t[0],t[1]);if(m&1)continue;let nr=false;for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]])if(pv(t[0]+a,t[1]+b))nr=true;if(nr&&BED.length<60)BED.push([t[0],t[1],meshY0(t[0],t[1]),1.15+hs(t[0],t[1])*.5])}
    const grey=C('#8f9497'),dk=C('#5f6569');
    // tall grey LED lamp (tapered pole, collar, upswept arm, slim LED head)
    const lg=merge([{g:new THREE.CylinderGeometry(.15,.18,.4,12),m:T_(0,.2,0),c:dk},{g:new THREE.CylinderGeometry(.06,.1,7.8,10),m:T_(0,4.2,0),c:grey},
      {g:new THREE.CylinderGeometry(.03,.04,1.6,6),m:TR(0,8.1,.75,1.38,0,0),c:grey},{g:new THREE.BoxGeometry(.26,.09,.66),m:T_(0,8.22,1.7),c:C('#6c7276')},{g:new THREE.BoxGeometry(.32,.5,.05),m:T_(0,1.4,-.1),c:C('#a2a7aa')}]);
    (INAME='lamp_led',im(lg,vcm({roughness:.45,metalness:.45}),LMP,o=>TR(o[0],o[2],o[1],0,o[3],0),true));
    const led=N3.w_led||(N3.w_led=new THREE.MeshStandardMaterial({color:C('#f4f6ff'),emissive:C('#eef2ff'),emissiveIntensity:.3,roughness:.4}));
    im(new THREE.BoxGeometry(.22,.02,.56).translate(0,8.165,1.7),led,LMP,o=>TR(o[0],o[2],o[1],0,o[3],0),false);
    // standpipe hydrant (grey-green barrel on a round foot, two outlets, cap)
    const hg=merge([{g:new THREE.CylinderGeometry(.2,.22,.06,14),m:T_(0,.03,0),c:C('#8c9a96')},{g:new THREE.CylinderGeometry(.11,.12,.62,12),m:T_(0,.37,0),c:C('#3d5652')},
      {g:new THREE.CylinderGeometry(.14,.14,.07,12),m:T_(0,.7,0),c:C('#425c58')},{g:new THREE.CylinderGeometry(.07,.09,.12,10),m:T_(0,.79,0),c:C('#425c58')},
      {g:new THREE.CylinderGeometry(.045,.045,.12,8),m:TR(.14,.52,0,0,0,PI/2),c:C('#2f4542')},{g:new THREE.CylinderGeometry(.045,.045,.12,8),m:TR(-.14,.52,0,0,0,PI/2),c:C('#2f4542')}]);
    (INAME='hydrant',im(hg,vcm({roughness:.5,metalness:.4}),HYD,o=>TR(o[0],o[2],o[1],0,o[0],0),true));
    // beds: ring of curved concrete kerb blocks + mulch disc + low shrubs
    {const ring=[],mul=[];for(const o of BED){const[x,z,y,r]=o,n=Math.max(10,Math.round(r*2*PI/.45));for(let k=0;k<n;k++){const a=k/n*2*PI,cx=x+Math.cos(a)*r,cz=z+Math.sin(a)*r;ring.push([cx,cz,meshY0(cx,cz)+.12,-a])}
        mul.push([x,z,y+.2,r]);bushes.push([x+r*.55,y+.45,z+r*.2,.45]);bushes.push([x-r*.4,y+.42,z-r*.5,.4])}
      im(new THREE.BoxGeometry(.48,.28,.14),new THREE.MeshStandardMaterial({roughness:.8,color:C('#cfccc4')}),ring,o=>TR(o[0],o[2],o[1],0,o[3]+PI/2,0),true);
      const mc=cvs(128,128),mg=mc.getContext('2d');mg.fillStyle='#6e3a2a';mg.fillRect(0,0,128,128);let sd=5;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
      for(let k=0;k<1400;k++){mg.fillStyle=['#8a4a35','#5a2e22','#9b5a40','#4a3328','#7a5a48'][Math.floor(r()*5)];mg.fillRect(r()*128,r()*128,1+r()*3,1+r()*2)}
      const mt=new THREE.CanvasTexture(mc);mt.encoding=THREE.sRGBEncoding;
      {// v157: a heaped bed of bark chips
        const L=[{g:new THREE.SphereGeometry(1,18,4,0,PI*2,0,PI/2),m:TR(0,-.02,0,0,0,0,1,.09,1),c:C('#4a2a20')}],n=SLD.LO?130:300;for(let k=0;k<n;k++){const a=r()*6.283,q=Math.sqrt(r())*.97;L.push({g:new THREE.BoxGeometry(.03+r()*.05,.014,.014+r()*.016),m:TR(Math.cos(a)*q,.074*Math.sqrt(1-q*q)+.004+r()*.012,Math.sin(a)*q,(r()-.5)*.7,r()*3.1,(r()-.5)*.7),c:C(['#6b3a2a','#4a271d','#7a4632','#3b2820','#5e463a'][Math.floor(r()*5)])})}
        INAME='mulch';im(merge(L),vcm({roughness:1}),mul,o=>TR(o[0],o[2],o[1],0,o[0],0,o[3]-.05,1,o[3]-.05),false)}}
    // green bench (steel frame, wooden slats painted green)
    {const g_=C('#2f7a64'),f_=C('#2b2e30'),L=[];for(let k=0;k<4;k++)L.push({g:new THREE.BoxGeometry(1.7,.04,.1),m:T_(0,.45,-.2+k*.12),c:g_});for(let k=0;k<3;k++)L.push({g:new THREE.BoxGeometry(1.7,.09,.03),m:TR(0,.62+k*.13,-.28,-.2,0,0),c:g_});
      for(const s of[-.72,.72]){L.push({g:new THREE.BoxGeometry(.05,.45,.05),m:T_(s,.22,.2),c:f_});L.push({g:new THREE.BoxGeometry(.05,.85,.05),m:T_(s,.42,-.27),c:f_});L.push({g:new THREE.BoxGeometry(.05,.05,.5),m:T_(s,.47,0),c:f_})}
      (INAME='bench_green',im(merge(L),vcm({roughness:.6,metalness:.2}),BNC,o=>TR(o[0],o[2],o[1],0,o[3],0),true))}
    // white cycle symbols painted on the red path
    {const c=cvs(256,128),g=c.getContext('2d');g.clearRect(0,0,256,128);g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';
      g.beginPath();g.arc(62,82,32,0,7);g.stroke();g.beginPath();g.arc(194,82,32,0,7);g.stroke();g.beginPath();g.moveTo(62,82);g.lineTo(110,30);g.lineTo(170,30);g.lineTo(194,82);g.moveTo(110,30);g.lineTo(128,82);g.lineTo(170,30);g.moveTo(100,22);g.lineTo(122,22);g.moveTo(170,30);g.lineTo(165,14);g.stroke();
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
      im(new THREE.PlaneGeometry(1.3,.65).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3,roughness:.6,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),BK,o=>TR(o[0],o[2],o[1],0,o[3]+PI/2,0),false)}
    // yellow-black striped pole with a yellow sign on the cycle path (one, near the junction east of the loop)
    {const pc=cvs(4,64),pg=pc.getContext('2d');for(let i=0;i<16;i++){pg.fillStyle=i%2?'#f2c200':'#151515';pg.fillRect(0,i*4,4,4)}const pt=new THREE.CanvasTexture(pc);pt.encoding=THREE.sRGBEncoding;
      const sc=cvs(256,128),sg=sc.getContext('2d');sg.fillStyle='#f3c400';sg.fillRect(0,0,256,128);sg.strokeStyle='#1b1b1b';sg.lineWidth=6;sg.strokeRect(4,4,248,120);sg.fillStyle='#1b1b1b';sg.font='bold 34px Arial';sg.textAlign='center';sg.direction='rtl';sg.fillText('זהירות',128,52);sg.font='bold 26px Arial';sg.fillText('שביל אופניים',128,96);
      const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;
      const q=BK.length?BK[Math.floor(BK.length*.7)]:null;if(q){const x=q[0]+1.8,z=q[1],y=sY(x,z),G=new THREE.Group();
        const p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.6,10).translate(0,1.3,0),new THREE.MeshStandardMaterial({map:pt,roughness:.5}));p.castShadow=true;G.add(p);
        const s=new THREE.Mesh(new THREE.BoxGeometry(.7,.36,.03).translate(0,2.75,0),[0,1,2,3,4,5].map(i=>i>3?new THREE.MeshStandardMaterial({map:st,roughness:.5}):new THREE.MeshStandardMaterial({color:C('#c9a200')})));G.add(s);
        G.position.set(x,y,z);G.rotation.y=q[3];scene.add(G);if(typeof obb==='function')obb(x,z,0,.06,.06,y+3,y-1)}}
    // the building site south-east of the loop (aerial: bare dirt behind grey corrugated hoarding along the street)
    {const SITE=[[1854.5,-5124],[1872,-5128],[1894,-5110],[1896,-5084],[1872,-5076],[1853,-5090]];
      const dg=new THREE.BufferGeometry(),V=[],I=[],cx=1873,cz=-5102;V.push(cx,meshY(cx,cz)+.06,cz);
      const N=48;for(let k=0;k<N;k++){const f=k/N*SITE.length,i=Math.floor(f),u=f-i,a=SITE[i],b=SITE[(i+1)%SITE.length],x=a[0]+(b[0]-a[0])*u+(hs(k,3)-.5)*1.5,z=a[1]+(b[1]-a[1])*u+(hs(3,k)-.5)*1.5;V.push(x,meshY(x,z)+.06,z)}
      // inner rings so the dirt follows the ground
      const RG=4;const P0=V.slice();V.length=3;V[1]=meshY(cx,cz)+.06;for(let r=1;r<=RG;r++)for(let k=0;k<N;k++){const x=cx+(P0[3+k*3]-cx)*r/RG,z=cz+(P0[5+k*3]-cz)*r/RG;V.push(x,meshY(x,z)+.06,z)}
      for(let k=0;k<N;k++)I.push(0,1+(k+1)%N,1+k);for(let r=1;r<RG;r++)for(let k=0;k<N;k++){const a=1+(r-1)*N+k,b=1+(r-1)*N+(k+1)%N,c=1+r*N+k,d=1+r*N+(k+1)%N;I.push(a,b,d,a,d,c)}
      const UV=[];for(let i=0;i<V.length;i+=3)UV.push(V[i]/5,V[i+2]/5);dg.setAttribute('position',new THREE.Float32BufferAttribute(V,3));dg.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));dg.setIndex(I);dg.computeVertexNormals();
      const dm=new THREE.Mesh(dg,new THREE.MeshStandardMaterial({color:C('#8d6b4c'),roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));dm.receiveShadow=true;scene.add(dm);
      // mounds of earth
      for(let k=0;k<5;k++){const x=1858+hs(k,7)*30,z=-5118+hs(7,k)*34,y=meshY(x,z),m=new THREE.Mesh(new THREE.SphereGeometry(1,10,6,0,PI*2,0,PI/2),dm.material);m.scale.set(2+hs(k,1)*2,.7+hs(1,k)*.8,1.6+hs(k,k)*1.5);m.position.set(x,y-.05,z);m.rotation.y=k;m.receiveShadow=m.castShadow=true;scene.add(m)}
      // corrugated hoarding along the site edge facing the street (2.2 m, grey sheets on posts)
      const hc=cvs(64,256),hg2=hc.getContext('2d');for(let y=0;y<256;y++){const v=178+Math.round(42*Math.sin(y/256*PI*24));hg2.fillStyle=`rgb(${v},${v+3},${v+6})`;hg2.fillRect(0,y,64,1)}
      const ht=new THREE.CanvasTexture(hc);ht.wrapS=ht.wrapT=THREE.RepeatWrapping;ht.encoding=THREE.sRGBEncoding;
      const hm=new THREE.MeshStandardMaterial({map:ht,roughness:.5,metalness:.25,side:THREE.DoubleSide,color:C('#dfe2e4')}),HG=new THREE.BufferGeometry(),HV=[],HU=[];
      const edges=[[SITE[5],SITE[0]],[SITE[0],SITE[1]]];
      for(const[a,b]of edges){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/2.4);for(let k=0;k<n;k++){const u0=k/n,u1=(k+1)/n,x0=a[0]+(b[0]-a[0])*u0,z0=a[1]+(b[1]-a[1])*u0,x1=a[0]+(b[0]-a[0])*u1,z1=a[1]+(b[1]-a[1])*u1,y0=meshY(x0,z0)-.05,y1=meshY(x1,z1)-.05;
        HV.push(x0,y0,z0,x1,y1,z1,x1,y1+2.2,z1,x0,y0,z0,x1,y1+2.2,z1,x0,y0+2.2,z0);HU.push(0,0,L/n/2.4*2,0,L/n/2.4*2,1,0,0,L/n/2.4*2,1,0,1);
        if(typeof obb==='function')obb((x0+x1)/2,(z0+z1)/2,Math.atan2(z1-z0,x1-x0),L/n/2,.08,y0+2.3,y0-1)}}
      HG.setAttribute('position',new THREE.Float32BufferAttribute(HV,3));HG.setAttribute('uv',new THREE.Float32BufferAttribute(HU,2));HG.computeVertexNormals();const hmM=new THREE.Mesh(HG,hm);hmM.castShadow=hmM.receiveShadow=true;scene.add(hmM);
      // posts
      const PO=[];for(const[a,b]of edges){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/2.4);for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;PO.push([x,z,meshY(x,z)])}}
      im(new THREE.BoxGeometry(.06,2.4,.06).translate(0,1.15,0),new THREE.MeshStandardMaterial({roughness:.5,metalness:.5,color:C('#7b8084')}),PO,o=>T_(o[0],o[2],o[1]),true);
      window.__IRSITE=SITE}
    // the Israeli flag on the house nearest the south end of the street (1299: the end of the walk)
    {let best=null,bd=1e9;for(const b of BL){if(!b.hado||!b.hado.ir)continue;const d=Math.hypot(b.cx-1828,b.cz+5128);if(d<bd){bd=d;best=b}}
      if(best&&typeof flagCG==='function'){const P=best.P;let e=0,el=0;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>el){el=l;e=i}}
        const a=P[e],c=P[(e+1)%P.length],mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2,ux=(c[0]-a[0])/el,uz=(c[1]-a[1])/el;let nx=uz,nz=-ux;if((mx-best.cx)*nx+(mz-best.cz)*nz<0){nx=-nx;nz=-nz}
        const fx=mx+nx*.12+ux*el*.3,fz=mz+nz*.12+uz*el*.3,fy=(best.base||meshY(fx,fz))+2.6,G=new THREE.Group();
        const pole=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.6,6),new THREE.MeshStandardMaterial({color:C('#d8d8d4'),metalness:.6,roughness:.3}));pole.rotation.z=-PI/2+.5;pole.position.set(.62,.36,0);G.add(pole);
        const f=SLD.flag(1.1,.78,flagCG('il'));f.position.set(.93,.53,0);f.rotation.z=-1.07;G.add(f);
        G.position.set(fx,fy,fz);G.rotation.y=Math.atan2(nx,nz)-PI/2;scene.add(G);window.__IRFLAG=[fx,fz,best.i]}}

    // front boundaries along the street and the loop (the plot data is too broken up here): the wall stands on the outer edge of the sidewalk /
    //  paving wherever the land behind is a garden; per house the type from the videos (low white wall + grey aluminium slats, or a tall white
    //  wall), white pillars every bay and at both ends, a closed grey slat gate in front of each door (with a gap for the path).
    const IRH=BL.filter(b=>b.hado&&b.hado.ir);const WL=[];let nWB=0;
    const hOf=(x,z)=>{let best=null,bd=26;for(const b of IRH){const d=Math.hypot(b.cx-x,b.cz-z);if(d<bd){bd=d;best=b}}return best};
    for(const R of IRL.concat(IRMR)){const mn=IRMR.includes(R);for(const sg of[1,-1]){let run=[];const flush=()=>{if(run.length>=4)WL.push(run);run=[]};
      for(let i=0;i+1<R.P.length;i++){const a=R.P[i],b=R.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,ox=-dz*sg,oz=dx*sg;
        if(mn&&oz<=0)continue;for(let t=0;t<L;t+=.6){const px=a[0]+dx*t,pz=a[1]+dz*t;if(!IRIN(px,pz)||mn&&(px<1796||px>1884)){flush();continue}
          let k=-1;for(let v=0;v<12;v+=.1){if(!(pv(px+ox*v,pz+oz*v)&1)){k=v;break}}if(k<0){flush();continue}
          let e=k;for(let v=k+.3;v<k+7;v+=.1){if(!(pv(px+ox*v,pz+oz*v)&3)){e=v;break}e=v}
          const wx=px+ox*(e+.14),wz=pz+oz*(e+.14),bx=px+ox*(e+1.2),bz=pz+oz*(e+1.2);
          if((mask(wx,wz)&4)||(mask(bx,bz)&4)||pv(bx,bz)||(!mn&&(irMain(wx,wz)<12||!hOf(wx,wz)))){flush();continue}
          const last=run[run.length-1];if(last&&Math.hypot(last[0]-wx,last[1]-wz)>1.6)flush();run.push([wx,wz,ox,oz,mn])}}flush()}}
    const STW=C('#f1f0ec'),CAPC=C('#dedcd6'),SLC=[C('#9aa1a6'),C('#8b9297'),C('#a9afb3'),C('#7f878c')],GTC_=C('#80878c');
    for(const run of WL){// smooth into straight bays of ~2.4 m
      let acc=0;const pts=[run[0]];for(let i=1;i<run.length;i++){acc+=Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1]);if(acc>=2.3||i===run.length-1){pts.push(run[i]);acc=0}}
      for(let i=0;i+1<pts.length;i++){const A=pts[i],Bq=pts[i+1],L=Math.hypot(Bq[0]-A[0],Bq[1]-A[1]);if(L<.4)continue;const dx=(Bq[0]-A[0])/L,dz=(Bq[1]-A[1])/L;let nx=-dz,nz=dx;if(nx*A[2]+nz*A[3]<0){nx=-nx;nz=-nz}
        const x=(A[0]+Bq[0])/2,z=(A[1]+Bq[1])/2,hb=hOf(x,z),H8_=hb&&hb.i===H8O.id&&!A[4],HF=H8_?H8O.frame(hb):null,HT=H8_?HF.toW(H8O.GATE[0],H8O.GATE[1]):null,typ=A[4]?2:H8_?0:hb?(hs(hb.i*.37,hb.i*.11)<.62?0:1):0,ry=Math.atan2(nx,nz),y0=sY(x-nx*.4,z-nz*.4)-.02,bot=Math.min(y0,meshY(x+nx*.5,z+nz*.5))-.35;
        // gate: the bay nearest the house door gets a grey slat gate instead of the wall
        let gate=false;if(typ<2&&hb&&!hb.irGate){const TD=HT||hb.door,g=segD(TD[0],TD[1],A,Bq);if(g[0]<(HT?1.6:14)){const bb=hb;let near=true;for(let j=0;j+1<pts.length;j++){if(j===i)continue;const g2=segD(TD[0],TD[1],pts[j],pts[j+1]);if(g2[0]<g[0]-.01){near=false;break}}if(near){gate=true;hb.irGate=1}}}
        const Gp=tb(x,z,'gwP'),Gd=tb(x,z,'det'),H=typ===0?.75:typ===2?1.35:1.65,ext=L+.1;
        if(gate&&H8_){// v188: אירוס הארגמן 8: a blue slat gate standing open between two white pillars, wall on both sides of it
          const g0=Math.max(.85,Math.min(L-.85,(HT[0]-A[0])*dx+(HT[1]-A[1])*dz)),gx=A[0]+dx*g0,gz=A[1]+dz*g0;H8O.gate={x:gx,z:gz,y:y0};
          for(const[s0,s1]of[[0,g0-.75],[g0+.75,L]]){const w=s1-s0;if(w<.12)continue;const m=(s0+s1)/2,X=A[0]+dx*m,Z=A[1]+dz*m;Gp.box(X,bot,Z,w,H+.62+(y0-bot),.2,ry,STW);Gd.box(X,y0+H+.62,Z,w,.06,.26,ry,CAPC);bayTag(obb(X,Z,Math.atan2(dz,dx),w/2,.12,y0+H+.7,bot),y0+H,y0,{},STW,SLC[0])}
          for(const s of[-1,1]){const X=gx+dx*s*.73,Z=gz+dz*s*.73;Gp.box(X,bot,Z,.34,1.62+(y0-bot),.34,ry,STW);Gd.box(X,y0+1.62,Z,.4,.06,.4,ry,CAPC);bayTag(obb(X,Z,Math.atan2(dz,dx),.18,.18,y0+1.7,bot),y0+1.6,y0,{},STW,SLC[0])}
          const hx=gx-dx*.54,hz=gz-dz*.54,ox=nx*.98+dx*.18,oz=nz*.98+dz*.18,q9=Math.atan2(-oz,ox),BLU=C('#47697f');for(let q=0;q<4;q++)Gd.box(hx+ox*.55,y0+.14+q*.31,hz+oz*.55,1.06,.26,.03,q9,BLU);for(const w of[.03,1.07])Gd.box(hx+ox*w,y0+.08,hz+oz*w,.05,1.34,.05,q9,C('#43677f'))}
        else if(gate){// gate leaf: grey horizontal slats on a frame, 1.5 m tall
          for(let q=0;q<11;q++)Gd.box(x,y0+.12+q*.125,z,ext-.3,.09,.035,ry,GTC_);Gd.box(x,y0+.05,z,ext-.3,.06,.05,ry,C('#5d6367'));
          if(typeof obb==='function')bayTag(obb(x,z,Math.atan2(dz,dx),L/2,.1,y0+1.5,bot),y0,y0,{slat:1},STW,GTC_)}
        else{Gp.box(x,bot,z,ext,H+(y0-bot),.2,ry,STW);Gd.box(x,y0+H,z,ext+.04,.06,.26,ry,CAPC);
          if(typ===2){Gd.box(x+nx*.02,y0+H+.08,z+nz*.02,ext-.36,.82,.03,ry,C('#c3cacd'));Gd.box(x+nx*.02,y0+H+.9,z+nz*.02,ext-.3,.04,.06,ry,C('#9ea5a9'))}
          if(typ===0){for(let q=0;q<7;q++)Gd.box(x+nx*.02,y0+H+.1+q*.135,z+nz*.02,ext-.34,.1,.025,ry,H8_?C(q%2?'#4a6c83':'#446479'):SLC[(i+q)%SLC.length]);}
          if(typeof obb==='function')bayTag(obb(x,z,Math.atan2(dz,dx),L/2+.02,.12,y0+H+(typ===0?1.1:typ===2?.95:.08),bot),y0+H,y0,typ===1?{}:{slat:1},STW,SLC[0])}
        nWB++;
        // pillars at the bay ends
        for(const P_ of(i===0?[A,Bq]:[Bq])){const py=sY(P_[0]-nx*.4,P_[1]-nz*.4)-.02,ph=typ===0?H+1.1:typ===2?H+1:H+.1;Gp.box(P_[0],bot,P_[1],.32,ph+(py-bot),.32,ry,STW);Gd.box(P_[0],py+ph,P_[1],.38,.06,.38,ry,CAPC)}}}
    window.__IRWL=WL.length;
    if(typeof obb==='function'){for(const o of LMP)obb(o[0],o[1],0,.13,.13,o[2]+8,o[2]-1);for(const o of HYD)obb(o[0],o[1],0,.14,.14,o[2]+.9,o[2]-1);for(const o of BNC)obb(o[0],o[1],-o[3],.85,.3,o[2]+.9,o[2]-1)}
    window.__IRUS={LMP,CAR:CAR.length,BED,HYD,BNC,BK};console.log('LOG EY v130 אירוס הארגמן: lamps',LMP.length,'cars',CAR.length,'beds',BED.length,'hydrants',HYD.length,'benches',BNC.length,'bike',BK.length,'houses',window.__IRB,'lotbays',(window.__IRW||[]).length,'wallruns',WL.length,'bays',nWB,Math.round(performance.now()-T0),'ms')}catch(e){console.warn('EY irus',e)}}
