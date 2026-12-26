  // ---------------------------------------------------------------- v180: what grows in the gardens of Even Yehuda. Every plot with a wall gets a planting scheme (TH, by its number):
  // herbs and grasses, a flowering border, dry garden (agave, yucca, cactus), lush (strelitzia, cycad, schefflera), roses and beds, or hardly anything. Plants stand along the inside
  // of the front and side walls, at the foot of the house, beside the path to the door, in pots at the door; bougainvillea hangs over some street walls.
  // A rule, not a survey. Never on paving, paths, terraces, carports, in front of doors and gates, or inside walls. Debug: window.__EYGARD.
  {try{const T0=performance.now(),IOS=window.__MT0==='1',LO=IOS||LITE,FP=window.__FLP=window.__FLP||{},CNT={gardens:0,bush:0,plant:0,bed:0,pot:0,boug:0};
    const pl=(k,...q)=>{(FP[k]=FP[k]||[]).push(q)},NG=new Map(),nk=(x,z)=>Math.floor(x/4)*100003+Math.floor(z/4),no=(x,z,r)=>{const k=nk(x,z);let L=NG.get(k);if(!L)NG.set(k,L=[]);L.push(x,z,r)};
    {const g=window.__EYGP||[];for(let i=0;i<g.length;i+=2)no(g[i],g[i+1],.75);const e=window.__EYGATE||[];for(let i=0;i<e.length;i+=2)no(e[i],e[i+1],1.3);for(const t of trees)if(inEY(t[0],t[1]))no(t[0],t[1],.35);for(const t of palms)if(inEY(t[0],t[1]))no(t[0],t[1],.5);for(const q of bushes)if(inEY(q[0],q[2]))no(q[0],q[2],.75*q[3])}
    const OG=new Map(),ok_=(i,j)=>i*100003+j;for(const q of OBB)for(let i=Math.floor(q.x0/6);i<=Math.floor(q.x1/6);i++)for(let j=Math.floor(q.z0/6);j<=Math.floor(q.z1/6);j++){const k=ok_(i,j);let L=OG.get(k);if(!L)OG.set(k,L=[]);L.push(q)}
    const TK=new Map();for(const r of window.__HXTK||[]){const k=nk(r.x,r.z);let L=TK.get(k);if(!L)TK.set(k,L=[]);L.push(r)}
    const yard=(x,z,m)=>{for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const L=TK.get(nk(x+a*4,z+c*4));if(L)for(const r of L){const u=(x-r.x)*r.ca+(z-r.z)*r.sa,v=-(x-r.x)*r.sa+(z-r.z)*r.ca;if(Math.abs(u)<r.w/2+m&&Math.abs(v)<r.d/2+m)return true}}return false};
    const clear=(x,z,r,wall)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=NG.get(nk(x+a*4,z+c*4));if(L)for(let i=0;i<L.length;i+=3)if(Math.hypot(L[i]-x,L[i+1]-z)<L[i+2]+r)return false}
      const O=OG.get(ok_(Math.floor(x/6),Math.floor(z/6)));if(O)for(const q of O){const dx=x-q.cx,dz=z-q.cz,m=wall===undefined?r*.55:wall;if(Math.abs(dx*q.ca+dz*q.sa)<q.hw+m&&Math.abs(-dx*q.sa+dz*q.ca)<q.hd+m)return false}
      for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if((paveAt(x+a,z+b)&3)||(mask(x+a*.5,z+b*.5)&4))return false;return!yard(x,z,r*.7)};
    const TH=[
      {s:[['rosemary',.5],['lavender',.48],['sage',.6]],p:[['fountain',.95],['agave',.8]],pp:.35,st:1.35},
      {s:[['hibiscus',.72],['plumbago',.72],['oleander',.85],['lantana',.55]],p:[['strelitzia',.95]],pp:.12,st:1.55},
      {s:[['lantana',.45],['sage',.5]],p:[['agave',1.05],['yucca',1.1],['aloe',1.1],['sabra',.8],['fountain',.9]],pp:.72,st:1.7},
      {s:[['schefflera',.72],['hibiscus',.75],['jasmine',.6]],p:[['strelitzia',1.05],['cycad',1],['yucca',1]],pp:.5,st:1.6},
      {s:[['rose',.55],['geranium',.45],['lavender',.45],['rose',.6]],p:[['bedv',1],['bedg',1],['bedd',1]],pp:.4,st:1.25},
      {s:[['duranta',.7],['oleander',.9],['glossy',.6]],p:[['cycad',.9]],pp:.1,st:2.4}];
    const BIG=new Set(['agave','yucca','cycad','sabra','strelitzia']),RAD={agave:.62,aloe:.42,yucca:.5,cycad:.75,strelitzia:.62,fountain:.55,sabra:.75,bedg:.5,bedd:.5,bedv:.5};
    const plant=(T,x,z,ang,h,cap)=>{const g=hs(Math.floor(x/3.4)*1.7,Math.floor(z/3.4)*.9);if(h<T.pp){const[k,s0]=T.p[Math.floor(g*.999*T.p.length)],s=s0*(cap===2&&!k.startsWith('bed')?1.18:1)*(.8+.4*hs(z,x)),r=RAD[k]*s;if(cap===1&&(k==='yucca'||k==='sabra'))return 0;if(!clear(x,z,r*.8,k[0]==='b'&&k[1]==='e'?.32:r*.5))return 0;pl(k,x,meshY(x,z)-.01,z,k.startsWith('bed')?ang:h*40,s);no(x,z,r*.8);CNT[k.startsWith('bed')?'bed':'plant']++;if(BIG.has(k)&&k!=='strelitzia')obb(x,z,0,.16*s,.16*s,meshY(x,z)+.8,meshY(x,z)-1);return r}
      const[k,s0]=T.s[Math.floor(g*.999*T.s.length)],s=(cap===1?Math.min(s0,.55):cap===2?s0*1.28:s0)*(.78+.4*hs(z*1.3,x)),r=.8*s;if(!clear(x,z,r*.75,r*.55))return 0;bushes.push([x,meshY(x,z)+.10*s,z,s,undefined,0,k]);no(x,z,r*.8);CNT.bush++;return r};
    if(!ULTRA&&!window.__MIN&&typeof EYLOT!=='undefined'){const BI=new Map();for(const b of BL)BI.set(b.i,b);const res=b=>b&&b.door&&(b.k==='house'||b.k==='apartments'||b.k==='kindergarten')&&!(HADO[b.i]&&HADO[b.i].skip)&&!EYBIZB.has(b.i),th=b=>{const h=hs(b.i*.913,b.i*.37);return h<.17?0:h<.40?1:h<.54?2:h<.70?3:h<.83?4:h<.92?5:-1},GD=new Set();
      for(const b of BL)if(res(b)){const dn=b.dn||[0,1];no(b.door[0]+dn[0]*.9,b.door[1]+dn[1]*.9,1.0)}
      EYLOT.L.forEach((e,li)=>{const P=dec(e[3]);if(P.length<2)return;{const m=P[P.length>>1];if(!inTown(m[0],m[1]))return}
        for(const[who,sd]of[[e[1],0],[e[0]===1?e[2]:-1,1]]){const b=who>=0&&BI.get(who);if(!res(b))continue;const t=th(b);if(t<0)continue;const T=TH[t],front=e[0]===0;if(!front&&hs(li,sd+3)<(LO?.72:.42))continue;GD.add(b.i);let s=0,nx=.8+hs(li,sd)*1.2;
          for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.4){s+=L;continue}const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;let ox=-dz,oz=dx;if((b.cx-a[0])*ox+(b.cz-a[1])*oz<0){ox=-ox;oz=-oz}
            while(nx<s+L){const u=nx-s,h=hs(nx*3.1+li,sd+b.i*.01),o=(front?1.02:.88)+h*.3,x=a[0]+dx*u+ox*o,z=a[1]+dz*u+oz*o,r=hs(li*.7,Math.floor(nx/6))<(front?.80:.62)?plant(T,x,z,Math.atan2(-dz,dx),hs(x*2.1,z*1.7),front?2:0):0;nx+=r?Math.max(r*1.55,T.st*(LO?1.35:.85)*(.7+.6*h)):1.4}
            // bougainvillea leaning over the street wall
            if(front&&L>2.5&&hs(b.i,i+li)<.10&&!IRIN(a[0],a[1])){const u=L*(.3+.4*hs(i,li)),x=a[0]+dx*u+ox*1.15,z=a[1]+dz*u+oz*1.15;if(!(paveAt(x,z)&3)&&!yard(x,z,.5)){let q=1;const g=window.__EYGATE||[];for(let k=0;k<g.length&&q;k+=2)if(Math.abs(g[k]-x)<1.9&&Math.abs(g[k+1]-z)<1.9)q=0;if(q){FLOW.push([x,meshY(x,z),z,.72+.35*hs(li,i)]);no(x,z,.8);CNT.boug++}}}
            s+=L}}});
      CNT.gardens=GD.size;
      for(const b of BL){if(!res(b)||!inTown(b.cx,b.cz))continue;const t=th(b),dn=b.dn||[0,1],dx0=b.door[0],dz0=b.door[1];
        // pots on both sides of the front door
        const hp=hs(b.i*.33,b.i*.77);if(hp<.42)for(const s of hp<.22?[-1,1]:[hp<.32?-1:1]){const x=dx0+dn[0]*.38-dn[1]*s*1.02,z=dz0+dn[1]*.38+dn[0]*s*1.02;if(paveAt(x,z)&3||BL.some(q=>Math.abs(q.cx-x)<40&&Math.abs(q.cz-z)<40&&pip(q.P,x,z)))continue;const y=Math.max(meshY(x,z),window.__EYGY?__EYGY(x,z)||-99:-99);if(Math.abs(y-b.base)>.8)continue;pl(hs(b.i,5)<.7?'potg':'pota',x,y,z,hp*50,1.0+.35*hs(b.i,s+4));CNT.pot++}
        if(t<0||t===5)continue;const T=TH[t],P=b.P,n=P.length;let ar=0;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n];ar+=a[0]*c[1]-c[0]*a[1]}const so=ar>0?1:-1;
        for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<2.4||hs(b.i,i*3+1)>(LO?.34:.55))continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,ox=dz*so,oz=-dx*so;for(let u=.8+hs(i,b.i);u<L-.6;){const x=a[0]+dx*u+ox*.78,z=a[1]+dz*u+oz*.78,r=plant(T,x,z,Math.atan2(-dz,dx),hs(x*1.9,z*2.3),1);u+=r?Math.max(r*1.7,T.st*(LO?1.4:.95)):1.2}}}
      // flower beds along some garden paths
      if(!LO){const g=window.__EYGP||[];for(let i=2;i<g.length-2;i+=2){const x=g[i],z=g[i+1],dx=g[i+2]-x,dz=g[i+3]-z,L=Math.hypot(dx,dz);if(L>2||L<.3||hs(Math.floor(x/14),Math.floor(z/14))>.3)continue;for(const s of[-1,1]){const X=x-dz/L*s*1.12,Z=z+dx/L*s*1.12;let q=!(paveAt(X,Z)&3)&&!(mask(X,Z)&4)&&!yard(X,Z,.4);if(q)for(let k=Math.max(0,i-24);k<Math.min(g.length,i+24)&&q;k+=2)if(Math.hypot(g[k]-X,g[k+1]-Z)<.95)q=false;const O=OG.get(ok_(Math.floor(X/6),Math.floor(Z/6)));if(q&&O)for(const o of O){const ex=X-o.cx,ez=Z-o.cz;if(Math.abs(ex*o.ca+ez*o.sa)<o.hw+.35&&Math.abs(-ex*o.sa+ez*o.ca)<o.hd+.35){q=false;break}}if(!q)continue;pl(['bedv','bedg','bedd'][Math.floor(hs(Math.floor(x/14),3)*2.99)],X,meshY(X,Z)-.01,Z,Math.atan2(-dz,dx),.82);CNT.bed++}}}}
    window.__EYGARD=CNT;console.log('EY gardens',JSON.stringify(CNT),Math.round(performance.now()-T0)+'ms')}catch(e){console.error('EY gardens',e)}}
