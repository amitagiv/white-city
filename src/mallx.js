    // ---------------------------------------------------------------- v85: קניון ההדרים (B1267) is an enclosed mall: the shops are inside.
    // The outside gets two glass entrance vestibules with a canopy and the mall's name; every shop of B1267 is collected into MALL_SH
    // and opened from the mall's inner corridor (INT kind 'mall', mall.js).
    const MALL_SH=[];let MALLB=0;
    const MALLX=(b,Q,c,y)=>{if(MALLB)return;MALLB=1;const MET=C('#2f3236'),WHT=C('#f1efe9'),STN=C('#d9cfbd');
      const s1=proj(Q,c,b.door[0],b.door[1]),s2=proj(Q,c,2*b.cx-b.door[0],2*b.cz-b.door[1]);
      [s1,s2].forEach((s,k)=>{const[px,pz,nx,nz,tx_,tz_]=at(Q,c,s),ry=Math.atan2(nx,nz),G=tb(px,pz,'det'),Gg=tb(px,pz,'k_glass');
        const o=(u,v)=>[px+tx_*u+nx*v,pz+tz_*u+nz*v];
        // vestibule: steel frame, glass sides and roof, sliding glass doors
        {const[x,z]=o(0,1.25);G.box(x,y+3.3,z,5.2,.3,2.7,ry,MET);G.box(x,y-.05,z,5.2,.1,2.7,ry,STN)}
        for(const u of[-2.5,2.5]){const[x,z]=o(u,1.25);G.box(x,y,z,.16,3.3,2.7,ry,MET);const[gx,gz]=o(u*.98,1.25);Gg.box(gx,y+.05,gz,.03,3.2,2.5,ry,WHITE)}
        {const[x,z]=o(0,2.55);G.box(x,y+2.85,z,5.2,.45,.14,ry,MET);for(const u of[-1.05,1.05]){const[gx,gz]=o(u,2.58);Gg.box(gx,y+.05,gz,2.0,2.75,.03,ry,WHITE);const[hx,hz]=o(u*.12,2.64);G.box(hx,y+.8,hz,.04,1.3,.04,ry,C('#c9ced2'))}
          const[mx,mz]=o(0,2.6);G.box(mx,y,mz,.08,2.85,.08,ry,MET)}
        // canopy and name
        {const[x,z]=o(0,2.2);G.box(x,y+3.6,z,8.4,.32,4.4,ry,WHT);const[lx,lz]=o(0,4.35);G.box(lx,y+3.55,lz,8.4,.42,.06,ry,C('#1f6f4a'));
          for(const u of[-3.9,3.9]){const[cx,cz]=o(u,4.1);G.box(cx,y,cz,.22,3.6,.22,ry,MET)}}
        if(typeof signMeshG==='function'){const[x,z]=o(0,4.42);try{signMeshG(['קניון ההדרים'],6.4,1.05,x,y+4.45,z,ry,'#1f6f4a','#ffffff')}catch(e){}}
        // planters and a bench either side
        for(const u of[-5.6,5.6]){const[x,z]=o(u,2.4);G.box(x,y,z,1.4,.6,1.4,ry,STN);G.box(x,y+.6,z,1.2,.12,1.2,ry,C('#4b3a2a'));
          EXT.push({g:new THREE.SphereGeometry(.75,10,8),m:TR(x,y+1.3,z,0,0,0,1,1.25,1),c:C('#3f7a3a')})}
        {const[x,z]=o(k?-7.6:7.6,3.2);G.box(x,y+.42,z,2.2,.08,.6,ry,C('#8a6a4a'));for(const u of[-.9,.9]){const[x2,z2]=o((k?-7.6:7.6)+u,3.2);G.box(x2,y,z2,.08,.42,.5,ry,MET)}}
        const tx=px+nx*3.4,tz=pz+nz*3.4;
        LIVE_ADD.push({kind:'mall',k:'mall',x:b.cx,z:b.cz,w:10,d:10,y:GY(tx,tz),floors:1,style:1,nx,nz,fx:px,fz:pz,tx,tz,seed:Math.floor(hs(b.cx,b.cz)*1e6),ent:true,ey:1,name:'קניון ההדרים',shops:MALL_SH,gate:k})})};
