  // ---------------------------------------------------------------- v65: real 3D facades (EY3D). Near the camera every house, apartment block,
  // school, public building, shop and mall in Even Yehuda swaps its painted facade for a plain plaster / Jerusalem-stone / wood wall with modelled
  // windows: a deep reveal, aluminium frame and sliding sash, stone sill, roller-shutter box and a half-lowered 3D shutter, wooden side shutters on
  // the old moshava houses, glass with a parallax room behind it (lit at night), balcony doors, shop fronts with mullions, transoms, kick plates and
  // fascia, floor slab bands, cornices and drainpipes. Far away the painted facade (LOD) stays.
  const N3={};const N3W=new Set(),NEARM=[],FARM=[];let N3TILE=null;
  {const T0=performance.now();
    const FK3=new Set(['res','res2','stone','apt','sch','kg','off','shop','mod','modw','modp','tus','old','sch2','ais','aptS','com','pub']);
    for(const k of FK3)N3W.add('w_'+k);N3W.add('w_shop');
    // --- wall textures without windows + normal maps
    const nrm=(c,str)=>{const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,o=cvs(W,H),g=o.getContext('2d'),im=g.createImageData(W,H),q=im.data,h=(x,y)=>d[(((y+H)%H)*W+((x+W)%W))*4]/255;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(h(x+1,y)-h(x-1,y))*str,dy=(h(x,y+1)-h(x,y-1))*str,l=Math.hypot(dx,dy,1),k=(y*W+x)*4;q[k]=(-dx/l*.5+.5)*255;q[k+1]=(dy/l*.5+.5)*255;q[k+2]=(1/l*.5+.5)*255;q[k+3]=255}
      g.putImageData(im,0,0);const t=new THREE.CanvasTexture(o);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t};
    const plC=noiseC(256,['#eeece7','#f3f1ec','#f7f6f2','#efede8','#fafaf7'],22,5,16);
    const stC=(()=>{const c=cvs(512),g=c.getContext('2d'),n=noiseC(512,['#f3ecdc','#f7f1e4','#fbf6ec','#efe6d3','#f5eddc'],18,5,40);g.drawImage(n,0,0);
      const rows=10,rh=512/rows;let s=11;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let y=0;y<rows;y++){let x=-r()*60;while(x<512){const w=50+r()*60;g.fillStyle=`rgba(${215+r()*40|0},${195+r()*40|0},${155+r()*40|0},${.08+r()*.14})`;g.fillRect(x,y*rh,w,rh);
          for(let k=0;k<14;k++){g.fillStyle=`rgba(120,105,80,${r()*.12})`;g.fillRect(x+r()*w,y*rh+r()*rh,1+r()*3,1+r()*2)}
          g.fillStyle='rgba(185,175,155,.85)';g.fillRect(x,y*rh,1.5,rh);x+=w}g.fillStyle='rgba(185,175,155,.85)';g.fillRect(0,y*rh,512,1.5)}
      return c})();
    const stH=(()=>{const c=cvs(512),g=c.getContext('2d');g.drawImage(stC,0,0);const im=g.getImageData(0,0,512,512),d=im.data;for(let i=0;i<d.length;i+=4){const v=d[i]<200?40:200+(d[i]-230)*1.2;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v))}g.putImageData(im,0,0);return c})();
    const wdC=(()=>{const c=cvs(256),g=c.getContext('2d');for(let x=0;x<256;x+=16){const v=150+Math.random()*40;g.fillStyle=`rgb(${v},${v*.72|0},${v*.48|0})`;g.fillRect(x,0,16,256);g.fillStyle='rgba(40,25,15,.75)';g.fillRect(x+14,0,2,256);
        for(let k=0;k<30;k++){g.fillStyle=`rgba(90,55,30,${Math.random()*.25})`;g.fillRect(x+Math.random()*14,Math.random()*256,1,20+Math.random()*60)}}return c})();
    const wdH=(()=>{const c=cvs(256),g=c.getContext('2d');g.fillStyle='#ccc';g.fillRect(0,0,256,256);g.fillStyle='#111';for(let x=0;x<256;x+=16)g.fillRect(x+13,0,3,256);return c})();
    const mk=(map,nm,ns,rough)=>{const m=new THREE.MeshStandardMaterial({map:ctex(map,true),normalMap:nm,normalScale:new THREE.Vector2(ns,ns),vertexColors:true,roughness:rough,envMapIntensity:.45});return m};
    N3.n_pl=mk(plC,nrm(plC,.8),.07,.93);N3.n_pl.color.setScalar(1.06);N3.n_st=mk(stC,nrm(stH,2),.7,.86);N3.n_wd=mk(wdC,nrm(wdH,3),1,.7);
    // v73: weathering like real Israeli plaster (street photos): darker splash zone at the foot of the wall, rain streaks under every
    // window (uv x = bays of 3.4 m, uv y = floors of 3.05 m, windows sit mid-bay), slow tonal patches; rougher where it is dirty
    const WEATH=(m,k,amt)=>{m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {vec2 q=vUv;float fx=fract(q.x),fy=fract(q.y);float h=fract(sin(dot(floor(q),vec2(12.9898,78.233)))*43758.5453);
       float foot=1.0-smoothstep(0.0,0.3,q.y);
       float st=(1.0-smoothstep(0.16,0.27,abs(fx-0.5)))*(1.0-smoothstep(0.02,0.36,fy))*(0.55+0.45*sin(fx*157.0+h*6.0))*step(0.35,h);
       float pat=0.5+0.5*sin(q.x*0.83+q.y*1.37+h)*sin(q.x*0.31-q.y*0.57);
       diffuseColor.rgb*=(1.0-${amt}*(0.55*foot+0.35*st))*(0.94+0.08*pat);}`)};m.customProgramCacheKey=()=>k};
    if(window.__MT0!=='1'){/* v112: WEATH dropped on purpose: SURF (below) replaced its onBeforeCompile anyway, so it never ran */N3.n_pl.envMapIntensity=1.2;N3.n_st.envMapIntensity=1.1}/* v129 */
/*@include src/surf.js*/
  window.__SURF=SURF;
  window.__N3=N3;

    const BASE=fk=>fk==='stone'||fk==='aptS'||fk==='sch2'||fk==='com'||fk==='pub'||fk==='sch'||fk==='off'?'n_st':fk==='modw'?'n_wd':'n_pl';
    // --- window kits: one merged geometry per kind (exact sizes, no scaling) -> one InstancedMesh per kit per tile
    const KIT=[];const kitId={};
    // v150: level 1 (from ~50 m) = the same parts without the faces nobody sees, level 2 (from ~120 m) = front faces, half as many bars, no louvres
    const boxF=(sx,sy,sz,f)=>{const g=new THREE.BoxGeometry(sx,sy,sz),P=[],N=[],A=g.attributes;for(const k of f)for(let i=k*4;i<k*4+4;i++){P.push(A.position.getX(i),A.position.getY(i),A.position.getZ(i));N.push(A.normal.getX(i),A.normal.getY(i),A.normal.getZ(i))}
      const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(P,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const I=[];for(let k=0;k<f.length;k++)I.push(k*4,k*4+2,k*4+1,k*4+2,k*4+3,k*4+1);r.setIndex(I);return r};
    function kit(name,o,lv){if(!lv&&!o.raw){const id=kit(name,o,3);KIT[id].geos=[KIT[id].g,kit(name,o,1),kit(name,o,2)];return id}if(lv===3)lv=0;const L=[],w=o.w,h=o.h,t=o.t||.12,D=o.D||.17,b=(sx,sy,sz,x,y,z,c,th)=>{if(lv===2&&th===2)return;L.push({g:!lv?new THREE.BoxGeometry(sx,sy,sz):boxF(sx,sy,sz,lv===2||th===2?[4]:th?[0,1,4]:[0,1,2,4]),m:T_(x,y,z),c:C(c)})};
      if(o.raw){const id=KIT.length;KIT.push({g:merge(o.raw),o,name});kitId[name]=id;return id}
      if(o.rev&&o.trim!==0){b(t,h+2*t,D,-(w/2+t/2),0,D/2,o.rev);b(t,h+2*t,D,w/2+t/2,0,D/2,o.rev);b(w,t,D,0,h/2+t/2,D/2,o.rev);if(!o.door)b(w,t,D,0,-h/2-t/2,D/2,o.rev)}
      const f=o.fc,fd=.07;const zi=-.09;b(.06,h,fd,-(w/2-.03),0,zi,f);b(.06,h,fd,w/2-.03,0,zi,f);b(w,.06,fd,0,h/2-.03,zi,f);b(w,.06,fd,0,-h/2+.03,zi,f);
      if(o.mull){const n=o.mull;for(let k=1;k<n;k++)b(.07,h,.05,-w/2+w*k/n,0,zi+.02,f)}
      if(o.tr)b(w,.06,.05,0,h/2-o.tr,zi+.02,f);
      if(o.sb)b(w,.22,.1,0,h/2-.11,-.055,o.sbc||f);
      if(o.sill)b(w+.2,.055,.24,0,-h/2-.02,-.005,o.sill);
      if(o.side){const lw=w/2+.03;for(const s of[-1,1]){const x=s*(w/2+(o.rev?t:0)+lw/2+.02);b(lw,h+.05,.045,x,0,.03,o.side);for(let k=0;k<7;k++)b(lw-.08,.025,.03,x,-h/2+.12+k*(h-.2)/6.3,.06,o.sideD||o.side,2)}}
      if(o.bal){b(w+.1,.05,.05,0,-h/2+1.05,.32,'#4a4f53');{const nb=Math.round(w/.12),st=lv===2?2:1;for(let k=0;k<=nb;k+=st)b(.02*st,1.0,.02,-w/2+k*w/nb,-h/2+.52,.32,'#4a4f53',1)}}
      if(o.bars){const n=Math.max(4,Math.round(w/.12)),z=(o.trim===0?0:o.D||.17)+.06,bc=o.barc||'#3a3d40';for(let k=0,st=lv===2?2:1;k<=n;k+=st)b(.022*st,h+.14,.022,-w/2+w*k/n,0,z,bc,1);for(const yy of[-h/2+.06,0,h/2-.06])b(w+.06,.03,.03,0,yy,z,bc);for(const sx of[-1,1])for(const yy of[-h/2+.06,h/2-.06])b(.03,.03,.09,sx*(w/2+.02),yy,z-.045,bc,2)}
      if(o.arch){b(w+2*t+.1,.16,D+.04,0,h/2+t+.08,D/2,o.rev||'#e6e0d2')}
      if(lv)return merge(L);const id=KIT.length;KIT.push({g:merge(L),o,name});kitId[name]=id;return id}
    const WF='#f1f1ee',GF='#3b3f43',SIL='#d8d2c4',STN='#e4dccb';
    kit('house',{trim:0,w:1.3,h:1.35,fc:WF,sb:1,sill:SIL,mull:2,rev:'#f3f1ea'});
    kit('houseS',{trim:0,w:.7,h:.8,fc:WF,sill:SIL,rev:'#f3f1ea'});
    kit('houseD',{trim:0,w:2.4,h:2.25,fc:WF,sb:1,mull:2,rev:'#f3f1ea',door:1});
    kit('stoneW',{w:1.3,h:1.4,fc:WF,sb:1,sill:SIL,mull:2,rev:STN,D:.045});
    kit('modG',{w:3.2,h:2.55,fc:GF,mull:2,rev:'#2f3236',t:.08,D:.1,door:1});
    kit('modW',{w:2.2,h:1.5,fc:GF,mull:2,rev:'#2f3236',t:.08,D:.1,sill:'#3a3d40'});
    kit('modS',{w:1.0,h:1.5,fc:GF,rev:'#2f3236',t:.06,D:.1,sill:'#3a3d40'});
    kit('tus',{w:1.05,h:1.55,fc:'#f3efe6',mull:2,D:.05,rev:'#efe4cc',sill:'#d9cdb4',side:'#5f6f4a',sideD:'#4e5c3c',arch:1});
    kit('old',{w:1.0,h:1.35,fc:'#f3f3f0',mull:2,D:.05,rev:'#f7f7f3',sill:'#e6e3dc',side:'#3d6fa3',sideD:'#2f5a88'});
    kit('apt',{trim:0,w:1.5,h:1.4,fc:WF,sb:1,sill:SIL,mull:2,rev:'#ece9e1'});
    kit('aptS',{w:1.5,h:1.4,fc:WF,sb:1,sill:SIL,mull:2,rev:STN,D:.045});
    kit('balD',{trim:0,w:2.0,h:2.25,fc:WF,sb:1,mull:2,rev:'#ece9e1',door:1});
    kit('pub',{w:1.7,h:2.0,fc:GF,mull:3,tr:.55,rev:STN,sill:SIL,D:.24,t:.15});
    kit('sch2',{w:1.7,h:1.9,fc:'#2f5d9a',mull:3,tr:.5,rev:STN,sill:SIL,D:.24,t:.15,sb:1,sbc:'#2f5d9a'});
    kit('ais',{w:2.2,h:2.0,fc:'#6b4a2e',mull:2,tr:.5,rev:'#7a5638',t:.1,D:.14,sill:'#8a6a4a'});
    kit('rib',{w:2.7,h:1.6,fc:GF,mull:3,rev:'#3a3e42',t:.08,D:.12,sill:'#3a3e42'});
    kit('oldW',{w:1.0,h:1.35,fc:'#f3f3f0',mull:2,D:.05,rev:'#efe9db',sill:'#e6e3dc',side:'#ecebe6',sideD:'#c9c8c2'});
    kit('oldB',{w:1.05,h:1.35,fc:'#5d412c',mull:2,D:.05,rev:'#e2d6bf',sill:'#d8cfbd',side:'#6e4c33',sideD:'#573a27'});
    kit('oldG',{w:1.0,h:1.35,fc:'#f0efe9',mull:2,D:.05,rev:'#efe9db',sill:'#e0dacb',side:'#4c6650',sideD:'#3c5340'});
    kit('tusW',{w:1.05,h:1.55,fc:'#f3efe6',mull:2,D:.05,rev:'#e8dcc2',sill:'#d9cdb4',arch:1,trim:1});
    for(const k of['house','houseS','stoneW','tus','old','oldW','oldB','oldG','tusW','apt','aptS'])kit(k+'B',Object.assign({},KIT[kitId[k]].o,{bars:1,barc:k==='old'||k==='tus'?'#e9e8e3':'#3a3d40'}));
    // v165: ההדרים 78, windows and garden doors where the rooms of the video need them, in dark brown frames
    const REALH_=[H78O,H8O];for(const O of REALH_)for(const k in O.K){const q=O.K[k];kit(O.pre+k,{trim:0,w:q.w,h:q.h,fc:O.fc,mull:q.w<.8?1:2,rev:O.rev,door:q.door?1:0,sill:q.door?undefined:'#d8d0bf'})}
/*@include src/eyhouse.js*//*@include src/eywallkit.js*/
    const KD={house:1,houseD:1,modG:1,balD:1};
    // --- layout
    const KL=new Map(),GL=new Map(),SHL=new Map(),UB=new Map(),UBM=new Map();
    const push=(M,k,v)=>{let a=M.get(k);if(!a)M.set(k,a=[]);a.push(v)};
    let nWin=0,nShop=0;
    const OUT=(typeof OUTS!=='undefined')?OUTS:1;
    for(const b of BL){if(!FK3.has(b.fk))continue;const P=b.P,n=P.length,fk=b.fk,base=b.base,top=b.top,H=b.h;if(!(H>2.2))continue;
      const tk=tileK(b.cx,b.cz),nf=Math.max(1,Math.round(H/3.05)),fh=H/nf,wc=b.wc||C('#f2efe8');const sgf=b.sgf&&H>4,shopB=fk==='shop'||fk==='com'||sgf;
      let maxL=0;for(let i=0;i<n;i++)maxL=Math.max(maxL,Math.hypot(P[(i+1)%n][0]-P[i][0],P[(i+1)%n][1]-P[i][1]));
      const WO=[]/* v153: every opening [edge, along, y above base, w, h, kind 0 window 1 glass door 2 shop front], so the walk-in rooms open in the same places */,dark=wc.clone().multiplyScalar(.9),WL=[],bE=nf>1?balcEdge(b):-1;b._bal=null;
      for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue;const[nx,nz]=outN(a,c),ry=Math.atan2(nx,nz),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;
        const fkE=fk!=='mod'?fk:L>=maxL*.8?'mod':hs(b.cx+i,b.cz)<.3?'modw':'modp';
        // v142: the plain wall is built after the layout, with openings (WALLS in eyhouse.js)
        const ops=[],W_={i,a,c,L,nx,nz,ry,dx,dz,ops,fkE};WL.push(W_);
        const P_=t=>[a[0]+dx*t,a[1]+dz*t];
        let td=-99;if(b.de===i){const q=segD(b.door[0],b.door[1],a,c);td=Math.hypot(q[1]-a[0],q[2]-a[1])}
        const FW=b.fact&&b.fact.w,put=(kn,t,y,f)=>{if(FW&&/^(house|stoneW|tus|old|apt|aptS|modW)$/.test(kn)&&kitId[FW]!==undefined){const h0=KIT[kitId[kn]].o.h;kn=FW;y=y-h0/2+KIT[kitId[FW]].o.h/2}{const K0=KIT[kitId[kn]].o,av=L<2.6?L:L/Math.max(1,Math.floor(L/(fk==='mod'?3.7:3.3)));if(K0.w+.2>av&&kn[0]!=='h'||K0.w+.2>av&&kn[1]!=='7'){const lo=y-K0.h/2;kn=/^mod/.test(kn)?'modS':'houseS';const K1=KIT[kitId[kn]].o;if(K1.w+.3>L)return;y=K0.door?lo-.02+(kn==='modS'?1.7:1.95):y+(K0.h-K1.h)/2}}if(f===0&&kitId[kn+'B']!==undefined&&hs(b.cx*1.37+i*.1,b.cz*.71)<(b.k==='apartments'?.7:.55))kn=kn+'B';const id=kitId[kn],K=KIT[id].o,p=P_(t),x=p[0],z=p[1];if(y+K.h/2>top-.12)return;{const t0=t-K.w/2,t1=t+K.w/2,y0=y-K.h/2,y1=y+K.h/2;if(t0<.05||t1>L-.05||ops.some(o=>o[0]<t1+.02&&o[1]>t0-.02&&o[2]<y1&&o[3]>y0))return;ops.push([t0,t1,y0,y1]);WO.push(i,t,y-base,K.w,K.h,K.door?1:0);HXN.open++;push(REVL,tk,[x,y,z,ry,K.w,K.h,wc.r,wc.g,wc.b])}
          push(KL,tk*128+id,[x,y,z,ry]);const sb=K.sb?.22:0,gw=K.w-.1,gh=K.h-.1-sb,gy=y-sb/2;const s=hs(x*1.7,y*3.1+z);
          push(GL,tk*2+(s<.38?1:0),[x-nx*.1,gy,z-nz*.1,ry,gw,gh]);
          if(K.sb){const sv=s<.45?0:s<.8?.25+(s-.45)*1.8:1;if(sv>0)push(SHL,tk,[x-nx*.05,y+K.h/2-sb-sv*(K.h-sb-.05)/2,z-nz*.05,ry,K.w-.08,sv*(K.h-sb-.05),hs(z,x)])}nWin++};
        const ub=(M,t,y,w,h,d,col,off)=>{const p=P_(t);push(M,tk,[p[0]+nx*(off||d/2),y,p[1]+nz*(off||d/2),ry,w,h,d,col.r,col.g,col.b])};
        {const O=REALH_.find(O=>O.id===b.i||O.wing===b.i);if(O){const F=O.frame(b.i===O.id?b:BL[O.id]);for(const[u,v,k,kn]of O.OPS){const p=F.toW(u,v),q=segD(p[0],p[1],a,c);if(q[0]<.3)put(O.pre+kn,Math.hypot(q[1]-a[0],q[2]-a[1]),base+k*fh+O.K[kn].y,k)}continue}}
        // ground-floor shop fronts
        let f0=0;if(shopB&&L>3.5&&b.A<9000){f0=1;nShop++;const nb=Math.max(1,Math.round((L-.4)/3.4)),bw=L/nb,AL=C('#3a3e42');
          for(let k=0;k<=nb;k++)ub(UBM,k*bw,base,.12,3.05,.16,AL);ub(UBM,L/2,base+3.0,L,.14,.16,AL);ub(UBM,L/2,base+3.1,L,.5,.07,C('#2c2f33'));
          for(let k=0;k<nb;k++){const t=(k+.5)*bw;ub(UBM,t,base,bw-.12,.28,.12,C('#55595d'));ub(UBM,t,base+2.42,bw-.12,.06,.1,AL);
            if(Math.abs(t-td)<bw*.5)continue;const p=P_(t);WO.push(i,t,1.36,bw-.16,2.1,2);push(GL,tk*2+1,[p[0]+nx*.04,base+1.64,p[1]+nz*.04,ry,bw-.14,2.68])}}
        if(fkE==='shop'||(fkE==='com'&&nf===1))continue;
        // slab bands and cornices
        if(/apt|com|pub|off|sch/.test(fkE))for(let f=1;f<nf;f++)ub(UB,L/2,base+f*fh-.12,L+.08,.24,.1,dark);
        if(/pub|tus|old|sch2|aptS|stone/.test(fkE))ub(UB,L/2,top-.34,L+.16,.34,.16,fkE==='old'||fkE==='tus'?C('#ece6d8'):C('#e2dac8'));
        if(i===0&&/res|mod|tus|old|kg|stone/.test(fkE))ub(UBM,.25,base,.09,H,.09,C('#cfcbc2'),.12);
        if(L<1.6)continue;
        const isH=/^(res|res2|stone|modp|modw|kg)$/.test(fkE),bal=b.k==='apartments'&&L>=9;
        let sp=fkE==='pub'||fkE==='sch2'||fkE==='sch'||fkE==='off'?3.1:fkE==='rib'||fkE==='com'?3.2:fkE==='mod'?3.7:3.3;
        const nb=L<2.6?1:Math.max(1,Math.floor(L/sp)),bw=L/nb,bays=Math.round(L/3.4);
        for(let f=f0;f<nf;f++){const fy=base+f*fh;
          if(bal&&f>=1){for(let k=0;k<bays;k+=2){const t=(k+1)*L/bays;if(t<L-.8)put('balD',t,fy+.02+1.125,f)}if(bays%2===1)put(fkE==='aptS'?'aptS':'apt',(bays-.5)*L/bays,fy+.95+.7,f);continue}
          for(let k=0;k<nb;k++){const t=(k+.5)*bw,r=hs(b.cx*3+k*7.1+i*13,b.cz+i);if(f===0&&Math.abs(t-td)<1.9)continue;
            if(f===1&&i===bE&&k===(nb>>1)){const kn=fk==='mod'&&bw>3.5?'modG':bw>2.7?'houseD':'balD',yk=KIT[kitId[kn]].o.h/2;b._bal={w:W_,t,y:fy};put(kn,t,fy+.02+yk,f);continue}
            if(L<2.6){if(isH&&r<.6)put('houseS',t,fy+1.55+.4,f);continue}
            if(fkE==='mod'){put(f===0?'modG':'modW',t,f===0?fy+.02+1.275:fy+.95+.75,f);continue}
            if(fkE==='modw'){if(r<.75)put('modW',t,fy+.95+.75,f);continue}
            if(fkE==='tus'){put('tus',t,fy+.85+.775,f);continue}
            if(fkE==='old'){put('old',t,fy+.95+.675,f);continue}
            if(fkE==='apt'||fkE==='aptS'){put(fkE,t,fy+.95+.7,f);continue}
            if(fkE==='pub'||fkE==='sch'||fkE==='off'){put('pub',t,fy+.75+1.0,f);continue}
            if(fkE==='sch2'){put('sch2',t,fy+.75+.95,f);continue}
            if(fkE==='ais'){put('ais',t,fy+.6+1.0,f);continue}
            if(fkE==='com'){put('rib',t,fy+.9+.8,f);continue}
            // houses (res, res2, stone, modp, kg)
            if(r<.12)continue;if(f===0&&r>.82&&bw>2.7){put('houseD',t,fy+.02+1.125,f);continue}
            if(r<.22){put('houseS',t,fy+1.55+.4,f);continue}
            put(fkE==='stone'?'stoneW':'house',t,fy+.95+.675,f)}}}
      if(WO.length&&(b.k==='house'||b.k==='apartments'||shopB||EYBIZB.has(b.i)))b.wo=new Float32Array(WO);HX(b,WL);try{WK(b,WL)}catch(e){if(!WKN_.err){WKN_.err=1;console.error('wall kit',e)}}WALLS(b,WL)}
    // --- instanced meshes per tile
    const unitB=new THREE.BoxGeometry(1,1,1);unitB.translate(0,.5,0);const unitP=new THREE.PlaneGeometry(1,1);
    const slC=(()=>{const c=cvs(64,128),g=c.getContext('2d');for(let y=0;y<128;y+=8){g.fillStyle='#d9d9d6';g.fillRect(0,y,64,8);g.fillStyle='#f4f4f2';g.fillRect(0,y+1,64,3);g.fillStyle='#8f8f8c';g.fillRect(0,y+7,64,1)}return c})();
    const slT=ctex(slC,true),slN=nrm(slC,4);
    const shutM=new THREE.MeshStandardMaterial({map:slT,normalMap:slN,roughness:.55,metalness:.15,envMapIntensity:.6});N3.shut=shutM;
    const RG=window.__roomGlass||(l=>new THREE.MeshStandardMaterial({color:C('#1c252c'),roughness:.05,metalness:.6,envMapIntensity:1.5})),glassU=RG(0),glassL=RG(1);if(!glassL.userData.uLit)glassL.userData.uLit={value:0};N3.glassL=glassL;
    const kitM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.12,envMapIntensity:.6});
    const ubS=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,envMapIntensity:.4}),ubM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.38,metalness:.55,envMapIntensity:.9});
    try{XENV.push(ubM)}catch(e){}
    const CDM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),CDD=new THREE.MeshDistanceMaterial();const TILEIM=new Map();const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),E3=new THREE.Euler(),col=new THREE.Color();
    const mkIM=(tk,g,mat,list,fn,shadow,cfn)=>{if(!list||!list.length)return;const shared=new THREE.BufferGeometry();for(const k in g.attributes)shared.setAttribute(k,g.attributes[k]);shared.setIndex(g.index);
      const im=new THREE.InstancedMesh(shared,mat,list.length);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
      list.forEach((o,k)=>{fn(o);im.setMatrixAt(k,m4);if(cfn){cfn(o);im.setColorAt(k,col)}x0=Math.min(x0,o[0]);x1=Math.max(x1,o[0]);y0=Math.min(y0,o[1]);y1=Math.max(y1,o[1]);z0=Math.min(z0,o[2]);z1=Math.max(z1,o[2])});
      shared.boundingSphere=new THREE.Sphere(new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),Math.hypot(x1-x0,y1-y0,z1-z0)/2+30);
      im.frustumCulled=true;/* v150: three never culls instanced meshes unless told to */im.castShadow=!!shadow&&!LITE;if(cfn){im.customDepthMaterial=CDM;im.customDistanceMaterial=CDD;im.layers.set(1)}im.receiveShadow=true;im.visible=false;im.userData.ey3=1;scene.add(im);let a=TILEIM.get(tk);if(!a)TILEIM.set(tk,a=[]);a.push(im)};
    const rig=o=>{E3.set(0,o[3],0);q4.setFromEuler(E3);m4.compose(v3.set(o[0],o[1],o[2]),q4,s3.set(1,1,1))};
    const scl=(o,sx,sy,sz)=>{E3.set(0,o[3],0);q4.setFromEuler(E3);m4.compose(v3.set(o[0],o[1],o[2]),q4,s3.set(sx,sy,sz))};
    // v150: one packed set per window kit for the whole town (lodinst.js), shown for the tiles that wear their 3D walls
    {const BY=new Map();for(const[k,list]of KL){const tk=Math.floor(k/128),id=k-tk*128;let a=BY.get(id);if(!a)BY.set(id,a=[]);a.push([tk,list])}
      for(const[id,A]of BY){let n=0;for(const q of A)n+=q[1].length;const M=new Float32Array(n*16),TK=new Int32Array(n);let j=0;for(const[tk,list]of A)for(const o of list){rig(o);m4.toArray(M,j*16);TK[j++]=tk}
        LODI.add({g:KIT[id].g,geos:KIT[id].geos,mat:kitM,M,tk:i=>TK[i],cast:!LITE,name:'kit_'+KIT[id].name,slim:1,...(/^w_/.test(KIT[id].name)?{max:/drain$|dry/.test(KIT[id].name)?(LITE?48:100):(LITE?28:55)}:{})})}}
    for(const[,list]of GL)for(const o of list)GLASS.pane(o[0],o[1],o[2],Math.sin(o[3]),Math.cos(o[3]),o[4],o[5]);
    for(const[k,list]of GL){const tk=Math.floor(k/2);mkIM(tk,unitP,k%2?glassL:glassU,list,o=>scl(o,o[4],o[5],1),false)}
    for(const[tk,list]of SHL)mkIM(tk,unitP,shutM,list,o=>scl(o,o[4],o[5],1),false,o=>col.setHSL(.09,.08,.78+o[6]*.18));
    // v172: the little boxes (railing bars, trims, slabs, ~a quarter of a million) go through lodinst.js too: only those in view are drawn, their shadow only near you,
    // and bars thinner than 6 cm stop where they are thinner than a third of a pixel. As one mesh per tile they were half of all shadow triangles on a PC.
    for(const[mp,mat,nm]of[[UB,ubS,'ub'],[UBM,ubM,'um']])for(const thin of[0,1]){let n=0;const is=o=>{const a=[o[4],o[5],o[6]].sort((p,q)=>p-q);return(a[1]<.061?1:0)===thin};for(const[,l]of mp)for(const o of l)if(is(o))n++;if(!n)continue;
      const M=new Float32Array(n*16),C3=new Float32Array(n*3),TK=new Int32Array(n);let j=0;for(const[tk,l]of mp)for(const o of l)if(is(o)){scl(o,o[4],o[5],o[6]);m4.toArray(M,j*16);C3[j*3]=o[7];C3[j*3+1]=o[8];C3[j*3+2]=o[9];TK[j++]=tk}
      LODI.add({g:unitB,geos:[unitB,unitB,unitB],mat,M,C:C3,tk:i=>TK[i],cast:!LITE,depth:CDM,dist:CDD,mask:2,name:nm+(thin?'_bar':'_box'),slim:1,...(thin?{max:LITE?90:130}:{})})}
    // v142: window reveals, ridge tiles, solar panels, glass railings
    {const L=[],q=(w,h,x,y,rx,ry)=>L.push({g:new THREE.PlaneGeometry(w,h),m:TR(x,y,-.065,rx,ry,0),c:WHITE});q(.13,1,-.5,0,0,PI/2);q(.13,1,.5,0,0,-PI/2);q(1,.13,0,.5,PI/2,0);q(1,.13,0,-.5,-PI/2,0);const rg=merge(L),wcf=k=>o=>col.setRGB(o[k],o[k+1],o[k+2]);
      const revM=new THREE.MeshStandardMaterial({color:C('#e6e6e6'),roughness:.9,envMapIntensity:.7});for(const[tk,list]of REVL)mkIM(tk,rg,revM,list,o=>scl(o,o[4],o[5],1),false,wcf(6));
      const cg=new THREE.CylinderGeometry(1,1,1,7,1,true);cg.rotateX(PI/2);const rm=new THREE.MeshStandardMaterial({roughness:.85,envMapIntensity:.5});for(const[tk,list]of RDG)mkIM(tk,cg,rm,list,o=>{E3.set(o[4],o[3],0,'YXZ');q4.setFromEuler(E3);E3.order='XYZ';m4.compose(v3.set(o[0],o[1],o[2]),q4,s3.set(o[6],o[6],o[5]))},false,wcf(7));
      const pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.35,envMapIntensity:1.1});try{XENV.push(pm)}catch(e){}for(const[tk,list]of PVL)mkIM(tk,PVF,pm,list,rig,true);
      const gm=new THREE.MeshStandardMaterial({color:C('#bcd3d6'),transparent:true,opacity:.28,roughness:.05,metalness:.1,envMapIntensity:1.4,side:THREE.DoubleSide,depthWrite:false});for(const[tk,list]of RGL)mkIM(tk,unitP,gm,list,o=>scl(o,o[4],o[5],1),false)}
    if(KIT.length>63)console.error('too many kits',KIT.length);console.log('EY wall parts',KIT.length,JSON.stringify(WKN_,(k,v)=>k==='at'?undefined:v));console.log('EY houses',JSON.stringify(HXN,(k,v)=>k==='at'?undefined:v));
    N3TILE=TILEIM;
    console.log('EY 3D facades',nWin,'windows',nShop,'shop fronts',TILEIM.size,'tiles',Math.round(performance.now()-T0),'ms')}
  // ---------------------------------------------------------------- v65: המרכז של קרסו (כיכר המייסדים) and קניון ההדרים: rooftop brand signs, café terraces with parasols,
  // planters with olive trees and benches on the plaza in front of the shops.
  {const CAFE=[],PLANT=[];let nC=0;
    for(const[bi,lines,bg,fg]of[[1115,['המרכז של קרסו','כיכר המייסדים'],'#b3123a','#ffffff'],[1267,null]]){const b=BL[bi];if(!b||b.de===undefined||!signMeshG)continue;const noSign=!lines;
      const P=b.P,a=P[b.de],c=P[(b.de+1)%P.length],[nx,nz]=b.dn,ry=Math.atan2(nx,nz),L=Math.hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;
      const q=segD(b.door[0],b.door[1],a,c),mx=q[1],mz=q[2],w=Math.min(14,L*.8),h=w*.3,y=b.top+.7+h/2;
      if(!noSign)for(const s of[1,-1])signMeshG(lines,w,h,mx-nx*1.2+nx*.04*s,y,mz-nz*1.2+nz*.04*s,s>0?ry:ry+PI,bg,fg);
      const G=tb(mx,mz,'det');if(!noSign){G.box(mx-nx*1.2,b.top+.05,mz-nz*1.2,w+.3,h+.75,.06,ry,C('#3a3d40'));for(const s of[-1,1])G.box(mx-nx*1.2+dx*s*w*.35,b.top,mz-nz*1.2+dz*s*w*.35,.14,.75,.4,ry,C('#4a4f53'))}
      {const r=minRect(P),m=7.5,ca=Math.cos(r.ang),sa=Math.sin(r.ang),hw=r.w/2+m,hd=r.d/2+m,Q=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([u,v])=>[r.cx+u*ca-v*sa,r.cz+u*sa+v*ca]);
        const Gw=tb(r.cx,r.cz,'walk'),NU=Math.ceil(hw),NV=Math.ceil(hd);for(let gx=0;gx<NU;gx++)for(let gz=0;gz<NV;gz++){const L_=(u,v)=>{const x=Q[0][0]+(Q[1][0]-Q[0][0])*u+(Q[3][0]-Q[0][0])*v,z=Q[0][1]+(Q[1][1]-Q[0][1])*u+(Q[3][1]-Q[0][1])*v;return[x,meshY(x,z)+.12,z]};
          {const c=L_((gx+.5)/NU,(gz+.5)/NV);if(mask(c[0],c[2])&3||window.__KPIT&&__KPIT(c[0],c[2]))continue}const u0=gx/NU,u1=(gx+1)/NU,v0=gz/NV,v1=(gz+1)/NV,p0=L_(u0,v0),p1=L_(u1,v0),p2=L_(u1,v1),p3=L_(u0,v1);Gw.quad(p0,p1,p2,p3,0,1,0,WHITE,[p0[0]/4,p0[2]/4,p1[0]/4,p1[2]/4,p2[0]/4,p2[2]/4,p3[0]/4,p3[2]/4])}}
      // plaza: café sets and planters in front of the shops (free ground only)
      for(let t=2.5;t<L-2;t+=3.4){for(const off of[4.2,7.4]){const x=a[0]+dx*t+nx*off,z=a[1]+dz*t+nz*off;if(mask(x,z)&5||window.__KPIT&&__KPIT(x,z))continue;if(Math.abs(t-Math.hypot(mx-a[0],mz-a[1]))<2.5)continue;
          if(off<5)CAFE.push([x,meshY(x,z),z,ry+hs(x,z)*.6,hs(z,x)]);else if(hs(x,z)<.5)PLANT.push([x,meshY(x,z),z,ry]);nC++}}}
    if(CAFE.length){const L=[],bx=(w,h,d,x,y,z,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:T_(x,y,z),c:C(c)});
      L.push({g:new THREE.CylinderGeometry(.42,.42,.04,16),m:T_(0,.74,0),c:C('#e8e4da')},{g:new THREE.CylinderGeometry(.03,.03,.72,6),m:T_(0,.37,0),c:C('#2c2f31')},{g:new THREE.CylinderGeometry(.25,.25,.03,12),m:T_(0,.015,0),c:C('#2c2f31')});
      for(const[cx,cz]of[[.72,0],[-.72,0],[0,.72],[0,-.72]]){const r=Math.atan2(cx,cz);L.push({g:new THREE.BoxGeometry(.44,.05,.44),m:TR(cx,.46,cz,0,r,0),c:C('#3d3a36')},{g:new THREE.BoxGeometry(.44,.45,.04),m:TR(cx+Math.sin(r)*.2,.7,cz+Math.cos(r)*.2,0,r,0),c:C('#3d3a36')});
        for(const[ux,uz]of[[.18,.18],[-.18,.18],[.18,-.18],[-.18,-.18]])L.push({g:new THREE.CylinderGeometry(.015,.015,.46,4),m:T_(cx+ux,.23,cz+uz),c:C('#2c2f31')})}
      L.push({g:new THREE.CylinderGeometry(.03,.03,2.4,6),m:T_(0,1.2,0),c:C('#d8d4cc')});
      const um=[C('#f2efe6'),C('#2e4b6b'),C('#8a2a2a')];for(let k=0;k<3;k++){const LL=L.slice();LL.push({g:new THREE.ConeGeometry(1.5,.55,8,1,true),m:T_(0,2.45,0),c:um[k]},{g:new THREE.CylinderGeometry(1.5,1.5,.12,8,1,true),m:T_(0,2.12,0),c:um[k]});
        const g=merge(LL),im=inst(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide}),CAFE.filter(o=>Math.floor(o[4]*3)===k),o=>TR(o[0],o[1],o[2],0,o[3],0),true);im.userData.ey=1}}
    if(PLANT.length){const g=merge([{g:new THREE.BoxGeometry(1.3,.6,1.3),m:T_(0,.3,0),c:C('#cfc6b4')},{g:new THREE.BoxGeometry(1.2,.05,1.2),m:T_(0,.6,0),c:C('#4a3a2a')},{g:new THREE.CylinderGeometry(.07,.11,1.6,6),m:T_(0,1.4,0),c:C('#6a5a48')},
        {g:new THREE.IcosahedronGeometry(.95,1),m:TR(0,2.6,0,0,0,0,1,.75,1),c:C('#7d8a5e')},{g:new THREE.BoxGeometry(1.8,.08,.45),m:T_(0,.45,1.05),c:C('#8a6a4a')},{g:new THREE.BoxGeometry(.08,.42,.4),m:T_(-.8,.22,1.05),c:C('#2c2f31')},{g:new THREE.BoxGeometry(.08,.42,.4),m:T_(.8,.22,1.05),c:C('#2c2f31')}]);
      const im=inst(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),PLANT,o=>TR(o[0],o[1],o[2],0,o[3],0),true);im.userData.ey=1}
    console.log('EY plaza sets',CAFE.length,'planters',PLANT.length)}
