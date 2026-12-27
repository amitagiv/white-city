    // v142: houses modelled like the real ones, same outline / size / textures. Included in ey3d.js (needs tb, KIT/kit, push, UB, UBM, KL, hs, OBB).
    //  WALLS(b,W): the near wall of every edge with REAL openings where a window or balcony door sits (glass and frames stand 0.1 m inside, REVL = the
    //  plaster lining of the opening). HX(b,W): roof caps, balconies, entrance canopies, stone / wood panels, ridge tiles and gutters, gas cylinders,
    //  and from the GovMap 2026 photo (EYHSE, tools/evenyehuda/gm_house.py): stair rooms, solar panels, patios / covered terraces, carports.
/*@include src/ext/eyhouse.js*/
    const REVL=new Map(),RDG=new Map(),PVL=new Map(),RGL=new Map(),HXN={open:0,balc:0,canopy:0,panel:0,patio:0,cover:0,carport:0,stair:0,pv:0,gas:0,at:[]};window.__EYHX=HXN;
    function WALLS(b,W){const base=b.base,top=b.top;for(const w of W){const{a,dx,dz,nx,nz,L,ops}=w,G=tb(b.cx,b.cz,BASE(w.fkE)),wc=b.wc||C('#f2efe8');
        const Q=(t0,t1,y0,y1)=>{if(y1-y0<.004||t1-t0<.004)return;const e0=t0>0?.003:0,e1=t1<L?.003:0;t0-=e0;t1+=e1;G.quad([a[0]+dx*t0,y0,a[1]+dz*t0],[a[0]+dx*t1,y0,a[1]+dz*t1],[a[0]+dx*t1,y1,a[1]+dz*t1],[a[0]+dx*t0,y1,a[1]+dz*t0],nx,0,nz,wc,[t0/3.4,(y0-base)/3.05,t1/3.4,(y0-base)/3.05,t1/3.4,(y1-base)/3.05,t0/3.4,(y1-base)/3.05])};
        if(!ops.length){Q(0,L,base,top);continue}
        const cut=[0,L];for(const o of ops)cut.push(Math.max(0,o[0]),Math.min(L,o[1]));cut.sort((p,q)=>p-q);let s0=0;
        for(let k=1;k<cut.length;k++){const s1=cut[k];if(s1-s0<.004)continue;const m=(s0+s1)/2,c=ops.filter(o=>o[0]<m&&o[1]>m).sort((p,q)=>p[2]-q[2]);let y=base;for(const o of c){Q(s0,s1,y,o[2]);y=Math.max(y,o[3])}Q(s0,s1,y,top);s0=s1}}}
    // free stretches of a wall (no opening on the floors f0..f1), longest first
    const freeW=(w,y0,y1,td)=>{const I=w.ops.filter(o=>o[3]>y0&&o[2]<y1).map(o=>[o[0]-.14,o[1]+.14]);if(td>-9)I.push([td-.75,td+.75]);I.sort((p,q)=>p[0]-q[0]);const F=[];let s=.02;for(const q of I){if(q[0]>s)F.push([s,q[0]]);s=Math.max(s,q[1])}if(w.L-.02>s)F.push([s,w.L-.02]);return F.sort((p,q)=>q[1]-q[0]-p[1]+p[0])};
    // a place in front of a wall that is open ground (no other building, no paving when np)
    const openAt=(w,t0,t1,d,np)=>{for(const t of[t0,(t0+t1)/2,t1])for(const k of[.5,1]){const x=w.a[0]+w.dx*t+w.nx*(1+d*k),z=w.a[1]+w.dz*t+w.nz*(1+d*k);if(mask(x,z)&(np?7:4))return false}return true};
    const WD=[C('#5e3a22'),C('#4c2f1c'),C('#6e482a')],ALW=C('#efeeea'),GRD=C('#3a3d40'),CON=C('#c9c4ba'),PVF=(()=>{const L=[],b=(x,y,z,X,Y,Z,rx,c)=>L.push({g:new THREE.BoxGeometry(x,y,z),m:TR(X,Y,Z,rx||0,0,0),c:C(c)}),t=-.3;
        b(1.02,.035,1.7,0,.42,0,-t,'#a9adb1');b(.97,.036,1.65,0,.428,0,-t,'#16202f');for(const x of[-.243,0,.243])b(.012,.037,1.65,x,.43,0,-t,'#4a5a70');for(const z of[-.55,-.28,0,.28,.55])b(.97,.037,.01,0,.43-z*Math.sin(.3),z*Math.cos(.3),-t,'#4a5a70');
        for(const x of[-.42,.42]){b(.04,.66,.04,x,.33,-.74,0,'#8d9296');b(.04,.18,.04,x,.09,.74,0,'#8d9296')}return merge(L)})();
    kit('gas',{w:.1,h:.1,fc:'#888888',raw:(L=>{for(const s of[-.21,.21]){L.push({g:new THREE.CylinderGeometry(.186,.186,1.12,14),m:T_(s,.6,0),c:C('#9aa1a3')},{g:new THREE.SphereGeometry(.186,12,6,0,6.3,0,1.57),m:TR(s,1.16,0,0,0,0,1,.45,1),c:C('#9aa1a3')},{g:new THREE.CylinderGeometry(.09,.09,.13,8),m:T_(s,1.25,0),c:C('#5c6366')},{g:new THREE.CylinderGeometry(.19,.19,.05,14),m:T_(s,.03,0),c:C('#6b7072')})}
      L.push({g:new THREE.BoxGeometry(.62,.03,.03),m:T_(0,1.38,-.14),c:C('#b87333')},{g:new THREE.BoxGeometry(.03,.9,.03),m:T_(.3,1.8,-.14),c:C('#b87333')},{g:new THREE.BoxGeometry(.95,.06,.5),m:T_(0,-.02,0),c:C('#b9b4a8')});return L})([])});
    kit('gset',{w:.1,h:.1,fc:'#888888',raw:(L=>{const b=(w,h,d,x,y,z,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:T_(x,y,z),c:C(c)});b(1.5,.05,.85,0,.73,0,'#9a7350');for(const x of[-.66,.66])for(const z of[-.34,.34])b(.06,.72,.06,x,.36,z,'#7f5c3c');
      for(const x of[-.4,.4])for(const s of[-1,1]){const z=s*.72;b(.44,.05,.42,x,.44,z,'#e9e6de');b(.44,.42,.05,x,.68,z+s*.2,'#e9e6de');for(const u of[-.19,.19])for(const v of[-.17,.17])b(.035,.44,.035,x+u,.22,z+v,'#5b5f63')}return L})([])});
    const HP=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};   // the same hash as the v103 pergolas in eydet.js
    // which edge of a two storey house carries the balcony (the longest wall with open ground in front of it)
    const balcEdge=b=>{if(b.k!=='house'||b.anx!==undefined||(b.fact&&b.fact.bal!==undefined?!b.fact.bal:hs(b.cx*.9,b.cz*1.3)>.72))return -1;const P=b.P,n=P.length;let e=-1,m=4.4;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<=m)continue;const[nx,nz]=outN(a,c);if(openAt({a,dx:(c[0]-a[0])/L,dz:(c[1]-a[1])/L,nx,nz},L*.3,L*.7,1.2)){m=L;e=i}}return e};
    function ridge(tk,A,Bp,r,col){const dx=Bp[0]-A[0],dy=Bp[1]-A[1],dz=Bp[2]-A[2],l=Math.hypot(dx,dy,dz);if(l<.4)return;push(RDG,tk,[(A[0]+Bp[0])/2,(A[1]+Bp[1])/2,(A[2]+Bp[2])/2,Math.atan2(dx,dz),-Math.asin(dy/l),l,r,col.r,col.g,col.b])}
    function HX(b,W){const tk=tileK(b.cx,b.cz),base=b.base,top=b.top,H=b.h,nf=Math.max(1,Math.round(H/3.05)),fh=H/nf,h1=hs(b.cx*2.1,b.cz*.6),h2=hs(b.cx*.4,b.cz*2.3),house=b.k==='house',mod=b.fk==='mod'||b.fk==='modw',wc=b.wc||C('#f2efe8');
      const box=(M,x,y,z,w,h,d,ry,c)=>push(M,tk,[x,y,z,ry,w,h,d,c.r,c.g,c.b]),on=(w,t,o)=>[w.a[0]+w.dx*t+w.nx*o,w.a[1]+w.dz*t+w.nz*o];
      const flat=b.roof!==1&&b.roof!==4&&b.roof!==5&&b.k!=='industrial'&&b.k!=='sports'&&!(b.sch&&b.sch.ais),trim=mod?(h1<.45?GRD:C('#f3f2ee')):C(h1<.5?'#e6dfcf':'#d8d0bf');
      if(flat)for(const w of W)if(w.L>.4){const p=on(w,w.L/2,-.09);box(UB,p[0],top+.63,p[1],w.L+.12,.065,.34,w.ry,trim)}
      if(b.k==='apartments'||house||b.k==='kindergarten')roofs(b,tk,box);
      const HE=EYHSE[b.i];if(HE&&b.anx===undefined)onRoof(b,tk,HE,flat,box,wc);
      if(!house||b.anx!==undefined)return;
      const dw=W.find(w=>w.i===b.de);let td=-99;if(dw){const q=segD(b.door[0],b.door[1],dw.a,dw.c);td=Math.hypot(q[1]-dw.a[0],q[2]-dw.a[1])}
      if(mod&&nf>1&&h2<.6)for(const w of W)if(w.L>1.2){const p=on(w,w.L/2,.05);box(UB,p[0],base+fh-.13,p[1],w.L+.1,.2,.1,w.ry,trim)}
      // balcony: slab, railing (bars / glass / plaster parapet)
      let bw=null;if(b._bal){const{w,t,y}=b._bal;bw=w;const wd=Math.max(2.8,Math.min(w.L-.4,3.4+h1*2.4)),t0=Math.max(wd/2+.12,Math.min(w.L-wd/2-.12,t)),D=1.35,p=on(w,t0,D/2),st=b.fact&&b.fact.bal?b.fact.bal-1:h2<.38?0:h2<.72?1:2,rc=mod?GRD:C('#4a4f53');HXN.balc++;
        box(UB,p[0],y-.17,p[1],wd,.17,D,w.ry,mod?C('#efeeea'):C('#ddd6c8'));
        const side=(s,o,h,y0,th,M,c)=>{const q=[p[0]+w.dx*s*(wd/2-th/2)+w.nx*o,p[1]+w.dz*s*(wd/2-th/2)+w.nz*o];box(M,q[0],y0,q[1],th,h,D-th,w.ry,c)},f=on(w,t0,D-.05);
        if(st===2){box(UB,f[0],y,f[1],wd,.95,.1,w.ry,wc);for(const s of[-1,1])side(s,0,.95,y,.1,UB,wc);const g=on(w,t0,D-.05);box(UB,g[0],y+.95,g[1],wd+.08,.05,.16,w.ry,trim)}
        else{box(UBM,f[0],y+1.0,f[1],wd,.045,.045,w.ry,rc);for(const s of[-1,1])side(s,0,.045,y+1.0,.045,UBM,rc);
          if(st===1){push(RGL,tk,[f[0],y+.52,f[1],w.ry,wd-.06,.9]);for(const s of[-1,1])push(RGL,tk,[p[0]+w.dx*s*(wd/2-.03),y+.52,p[1]+w.dz*s*(wd/2-.03),w.ry+PI/2,D-.1,.9]);for(let k=0;k<=3;k++){const q=on(w,t0-wd/2+.03+(wd-.06)*k/3,D-.05);box(UBM,q[0],y,q[1],.04,1,.04,w.ry,rc)}}
          else{const n=Math.round(wd/.13);for(let k=0;k<=n;k++){const q=on(w,t0-wd/2+.02+(wd-.04)*k/n,D-.05);box(UBM,q[0],y,q[1],.018,1,.018,w.ry,rc)}for(const s of[-1,1])for(let k=1;k<9;k++){const q=on(w,t0+s*(wd/2-.03),D*k/9);box(UBM,q[0],y,q[1],.018,1,.018,w.ry,rc)}
            box(UBM,f[0],y+.08,f[1],wd,.03,.03,w.ry,rc)}}}
      // entrance: a canopy where the house has no pergola (eydet.js) and no balcony above the door; a lamp beside the door
      if(dw&&td>.9&&dw.L-td>.5){const q=on(dw,td+.78,.07);if(td+.95<dw.L)box(UBM,q[0],base+1.85,q[1],.11,.26,.13,dw.ry,C('#2c2f31'));
        if(HP(b.cx,b.cz)>.3&&bw!==dw&&H>2.95&&dw.L>2.3){const wd=Math.min(dw.L-.1,2.1+h1*.7),t=Math.max(wd/2+.04,Math.min(dw.L-wd/2-.04,td)),p=on(dw,t,.6);HXN.canopy++;box(UB,p[0],base+2.67,p[1],wd,.16,1.2,dw.ry,trim);if(h2<.4&&[-1,1].every(s=>{const r=on(dw,t+s*(wd/2-.07),1.1);return !(paveAt(r[0],r[1])&3)&&base-meshY(r[0],r[1])<.8}))for(const s of[-1,1]){const r=on(dw,t+s*(wd/2-.07),1.1);box(UBM,r[0],Math.min(base,meshY(r[0],r[1])-.05),r[1],.09,2.69+Math.max(0,base-meshY(r[0],r[1])),.09,dw.ry,mod?GRD:ALW);obb(r[0],r[1],0,.06,.06,base+2.7,base-1)}}}
      // a stone or timber panel on the free stretch of a main wall (modern and mixed houses)
      if((mod||b.fk==='res2'||b.fk==='res')&&h2>.25){let best=null;for(const w of W){const F=freeW(w,base,top,w===dw?td:-99)[0];if(F&&F[1]-F[0]>.7&&w.L>4&&w!==bw){const v=Math.min(2.4,F[1]-F[0])+w.L*.05;if(!best||v>best.v)best={v,w,F}}}
        if(best){const{w,F}=best,wd=Math.min(2.4,F[1]-F[0]-.04),t=F[0]<.1?F[0]+wd/2:F[1]>w.L-.1?F[1]-wd/2:(F[0]+F[1])/2,wood=h1<.4,o=.055,A=on(w,t-wd/2,o),E_=on(w,t+wd/2,o),y1=top-.02,p=on(w,t,.025),pc=wood?C('#eaffff'):C('#f6f1e6');HXN.panel++;
          box(UB,p[0],base,p[1],wd,y1-base,.05,w.ry,wood?C('#7a5638'):C('#d8cdb6'));tb(b.cx,b.cz,wood?'n_wd':'n_st').quad([A[0],base,A[1]],[E_[0],base,E_[1]],[E_[0],y1,E_[1]],[A[0],y1,A[1]],w.nx,0,w.nz,pc,[0,0,wd/3.4,0,wd/3.4,H/3.05,0,H/3.05])}}
      // gas cylinders against a side wall
      if(h1<.62){for(const w of W.slice().sort((p,q)=>hs(p.i,b.cx)-hs(q.i,b.cx))){if(w===dw||w.L<2.4)continue;const F=freeW(w,base,base+1.6,-99)[0];if(!F||F[1]-F[0]<1.1)continue;const t=(F[0]+F[1])/2,p=on(w,t,.3);if(!openAt(w,t-.3,t+.3,.2,1)||Math.abs(meshY(p[0],p[1])-base)>.7)continue;push(KL,tk*128+kitId.gas,[p[0],meshY(p[0],p[1])+.02,p[1],w.ry]);obb(p[0],p[1],-w.ry,.42,.2,base+1.2,base-1);HXN.gas++;break}}
      if(HE)yard(b,tk,HE,h1,h2,mod,box)}
    // ridge and hip tiles, gutters
    function roofs(b,tk,box){const col=(b.rtC||C(0x9a7e6c)).clone().multiplyScalar(.5),gc=hs(b.cx,7)<.6?C('#e6e4de'):C('#6a4a38');
      const wing=(cx,cz,a,W,D,rh,k,g0,g1,y)=>{const ca=Math.cos(a),sa=Math.sin(a),T=(u,h,v)=>[cx+u*ca-v*sa,y+h+.02,cz+u*sa+v*ca],r0=g0?-W:-W+k,r1=g1?W:W-k,m=Math.max(0,D-k);
        if(m<.05)ridge(tk,T(r0,rh,0),T(r1,rh,0),.115,col);for(const v of[-1,1]){if(!g0)ridge(tk,T(-W,0,v*D),T(r0,rh,v*m),.095,col);if(!g1)ridge(tk,T(W,0,v*D),T(r1,rh,v*m),.095,col)}
        for(const v of[-1,1]){const q=T(0,0,v*(D+.05));box(UBM,q[0],y-.1,q[2],W*2,.11,.12,-a,gc)}if(!g0){const q=T(-W-.05,0,0);box(UBM,q[0],y-.1,q[2],.12,.11,D*2,-a,gc)}if(!g1){const q=T(W+.05,0,0);box(UBM,q[0],y-.1,q[2],.12,.11,D*2,-a,gc)}};
      if(b.roof===5){const R=SHPR(b.i);if(!R)return;for(const r of R.T){const lu=r.w>=r.d||r.e>3,pt=r.p||PITCH,W=(lu?r.w:r.d)/2+.45,D=(lu?r.d:r.w)/2+.45,rh=Math.min(4.6,D*pt);wing(r.x,r.z,r.a+(lu?0:PI/2),W,D,rh,rh/pt,r.e&1,r.e&2,b.top)}}
      else if(b.roof===1&&b.rect){const[cx,cz,w,d,ang]=b.rect,o=b.fk==='tus'?.75:.5,lu=w>=d,W=(lu?w:d)/2+o,D=(lu?d:w)/2+o;wing(cx,cz,ang+(lu?0:PI/2),W,D,Math.min(w,d)*.36,Math.min(W,D),0,0,b.top)}}
    const R4=(HE,r)=>{const a=HE[0]/1000;return{x:B[0]+r[0]/10,z:B[2]+r[1]/10,w:r[2]/10,d:r[3]/10,a,ca:Math.cos(a),sa:Math.sin(a),on:r[4]}},cor=(r,m)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const p=u*(r.w/2+(m||0)),q=v*(r.d/2+(m||0));return[r.x+p*r.ca-q*r.sa,r.z+p*r.sa+q*r.ca]});
    function onRoof(b,tk,HE,flat,box,wc){const SR=b.roof===5?SHPR(b.i):null,okR=r=>!(b.roof===1||b.roof===4)&&cor(r,.1).every(p=>pip(b.P,p[0],p[1]))&&!(SR&&SR.T.some(t=>cor(r).some(p=>inR(t,p[0],p[1],.5)))),used=[];
      for(const q of HE[1]){const r=R4(HE,q);if(!okR(r))continue;const y=b.top+.02,h=2.45,G=tb(b.cx,b.cz,'n_pl');HXN.stair++;HXN.at.push(['stair',b.i,Math.round(r.x),Math.round(r.z)]);used.push(r);G.box(r.x,y,r.z,r.w,h,r.d,-r.a,wc);box(UB,r.x,y+h,r.z,r.w+.16,.09,r.d+.16,-r.a,C('#e2dccf'));
        // the door to the roof looks at the middle of the roof
        const dx=b.cx-r.x,dz=b.cz-r.z,u=dx*r.ca+dz*r.sa,v=-dx*r.sa+dz*r.ca,su=Math.abs(u)/r.w>Math.abs(v)/r.d,s=su?Math.sign(u)||1:Math.sign(v)||1,o=su?[s*(r.w/2+.02),0]:[0,s*(r.d/2+.02)];box(UBM,r.x+o[0]*r.ca-o[1]*r.sa,y+.05,r.z+o[0]*r.sa+o[1]*r.ca,su?.05:.85,2,su?.85:.05,-r.a,C('#8a8f93'));
        for(let k=SOL.length-1;k>=0;k--){const t=SOL[k];if(Math.abs(t[0]-r.x)<9&&Math.abs(t[2]-r.z)<9&&inR(r,t[0],t[2],.9)){const e=r.w/2+1.3,x=r.x+e*r.ca,z=r.z+e*r.sa,x2=r.x-e*r.ca,z2=r.z-e*r.sa;if(pip(b.P,x,z))SOL[k]=[x,t[1],z];else if(pip(b.P,x2,z2))SOL[k]=[x2,t[1],z2];else SOL.splice(k,1)}}}
      const RF=typeof EYRF!=='undefined'?EYRF[b.i]:0,V=HE[2].map(q=>R4(HE,q));
      // whole-roof fields (roof class 3) use the footprint frame
      if(RF&&RF[0]===3&&flat){const m=minRect(b.P);V.length=0;V.push({x:m.cx,z:m.cz,w:Math.max(1,m.w-1.6),d:Math.max(1,m.d-1.6),a:m.ang,ca:Math.cos(m.ang),sa:Math.sin(m.ang),all:1})}
      for(const r of V){if(!r.all&&!okR(r))continue;let ry=-r.a,w=r.w,d=r.d,ca=r.ca,sa=r.sa;if(Math.abs(sa)>.7071){ry-=PI/2;[w,d]=[d,w];const c0=ca;ca=-sa;sa=c0}if(ca<0){ry+=PI}   // rows face south
        const nu=Math.floor(w/1.06),nv=Math.max(1,Math.floor(d/2.25)),c=Math.cos(-ry),s=Math.sin(-ry);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=(i+.5-nu/2)*1.06,v=(j+.5-nv/2)*(d/nv),x=r.x+u*c-v*s,z=r.z+u*s+v*c;if(!pip(b.P,x,z)||!pip(b.P,x+.6*c,z+.6*s)||!pip(b.P,x-.6*c,z-.6*s)||used.some(t=>inR(t,x,z,1.1)))continue;push(PVL,tk,[x,b.top+.03,z,ry]);HXN.pv++}}}
    // posts + roof over a rectangle r at height y1: kind 0 solid panel, 1 slats
    function shed(tk,box,r,y1,kind,pc,rc){const q=cor(r,-.1),gy=q.map(p=>meshY(p[0],p[1]));q.forEach((p,k)=>{box(UBM,p[0],gy[k]-.1,p[1],.1,y1-gy[k]+.1,.1,-r.a,pc);obb(p[0],p[1],r.a,.06,.06,y1,gy[k]-1)});
      for(const v of[-1,1]){const o=v*(r.d/2-.1);box(UBM,r.x-o*r.sa,y1,r.z+o*r.ca,r.w+.1,.14,.07,-r.a,pc)}for(const u of[-1,1]){const o=u*(r.w/2-.1);box(UBM,r.x+o*r.ca,y1,r.z+o*r.sa,.07,.14,r.d+.1,-r.a,pc)}
      if(!kind)box(UB,r.x,y1+.14,r.z,r.w+.3,.07,r.d+.3,-r.a,rc);else{const al=r.w>=r.d,L=al?r.w:r.d,n=Math.round(L/.24);for(let k=0;k<=n;k++){const o=(k/n-.5)*L;box(UBM,r.x+(al?o*r.ca:-o*r.sa),y1+.14,r.z+(al?o*r.sa:o*r.ca),al?.045:r.w+.24,.09,al?r.d+.24:.045,-r.a,rc)}}}
    function yard(b,tk,HE,h1,h2,mod,box){const dn=b.door;
      const free=(r,road)=>{const Q=cor(r,-.15).concat([[r.x,r.z]]);let lo=1e9,hi=-1e9;for(const u of[-.45,0,.45])for(const v of[-.45,0,.45])Q.push([r.x+u*r.w*r.ca-v*r.d*r.sa,r.z+u*r.w*r.sa+v*r.d*r.ca]);for(const p of Q){if(paveAt(p[0],p[1])&3||pip(b.P,p[0],p[1]))return null;const y=meshY(p[0],p[1]);lo=Math.min(lo,y);hi=Math.max(hi,y)}if(hi-lo>.55||Math.abs(hi-b.base)>1)return null;const dx=dn[0]+b.dn[0]*.7-r.x,dz=dn[1]+b.dn[1]*.7-r.z;return{lo,hi,door:Math.abs(dx*r.ca+dz*r.sa)<r.w/2+.5&&Math.abs(-dx*r.sa+dz*r.ca)<r.d/2+.5}};
      const slab=(r,f,c,t)=>t?tb(r.x,r.z,t).box(r.x,f.lo-.25,r.z,r.w,f.hi-f.lo+.4,r.d,-r.a,c):box(UB,r.x,f.lo-.25,r.z,r.w,f.hi-f.lo+.4,r.d,-r.a,c),taken=[];
      for(const q of HE[3]){const r=R4(HE,q),f=free(r);if(!f)continue;HXN.patio++;taken.push(r);(window.__HXTK=window.__HXTK||[]).push(r);slab(r,f,mod?C('#8a857b'):C('#90836d'),mod?0:'hx_pave');const y1=Math.max(f.hi+2.35,b.base+2.35);if(b.h<2.9)continue;
        if(r.on||h1<.4){HXN.cover++;HXN.at.push(['cover',b.i,Math.round(r.x),Math.round(r.z)]);const w=WD[Math.floor(h2*2.99)];if(r.on)shed(tk,box,r,y1,h2<.45?1:0,ALW,C('#f1efe9'));else shed(tk,box,r,y1,1,mod?GRD:w,mod?GRD:w)}
        if(!f.door&&Math.min(r.w,r.d)>=2.6&&h2<.75){push(KL,tk*128+kitId.gset,[r.x,f.hi+.14,r.z,-r.a+(r.w>=r.d?0:PI/2)]);obb(r.x,r.z,r.a+(r.w>=r.d?0:PI/2),.76,.45,f.hi+.8,f.lo-1)}}
      for(const q of HE[4]){const r=R4(HE,q),f=free(r);if(!f||f.door||taken.some(t=>Math.hypot(t.x-r.x,t.z-r.z)<4))continue;
        // a car must be able to reach it: road or sidewalk within 9 m along its axis
        const al=r.w>=r.d,ux=al?r.ca:-r.sa,uz=al?r.sa:r.ca,hl=(al?r.w:r.d)/2;let ok=false;for(const s of[-1,1])for(let k=1;k<9&&!ok;k++){const x=r.x+ux*s*(hl+k),z=r.z+uz*s*(hl+k);if(mask(x,z)&4&&k>1)break;if(paveAt(x,z)&3)ok=true}
        if(!ok)continue;HXN.carport++;HXN.at.push(['carport',b.i,Math.round(r.x),Math.round(r.z)]);taken.push(r);(window.__HXTK=window.__HXTK||[]).push(r);slab(r,f,C('#54514b'));if(b.h>2.9)shed(tk,box,r,f.hi+2.3,h2<.4?1:0,h1<.5?ALW:GRD,h2<.4?WD[Math.floor(h1*2.99)]:h1<.5?C('#e9e6df'):C('#8c9196'));break}}
