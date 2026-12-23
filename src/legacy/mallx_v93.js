    // ---------------------------------------------------------------- v85: קניון ההדרים (B1267) is an enclosed mall: the shops are inside.
    // The outside gets two glass entrance vestibules with a canopy and the mall's name; every shop of B1267 is collected into MALL_SH
    // and opened from the mall's inner corridor (INT kind 'mall', mall.js).
    const MALL_SH=[];let MALLB=0;
    const MALLX=(b,Q,c,y)=>{if(MALLB)return;MALLB=1;const MET=C('#2f3236'),WHT=C('#f1efe9'),STN=C('#d9cfbd');
      const cl=s=>{const Lp=c[c.length-1];s=((s%Lp)+Lp)%Lp;let i=0;while(i<Q.length-1&&c[i+1]<s)i++;const L=c[i+1]-c[i];return L>9.6?Math.max(c[i]+4.8,Math.min(c[i+1]-4.8,s)):c[i]+L/2};
      const s1=cl(proj(Q,c,b.door[0],b.door[1])),s2=cl(proj(Q,c,2*b.cx-b.door[0],2*b.cz-b.door[1]));window.__MALLG=[];
      [s1,s2].forEach((s,k)=>{const[px,pz,nx,nz,tx_,tz_]=at(Q,c,s),ry=Math.atan2(nx,nz),G=tb(px,pz,'det'),Gg=tb(px,pz,'k_glass');window.__MALLG.push([px,pz,nx,nz]);
        const o=(u,v)=>[px+tx_*u+nx*v,pz+tz_*u+nz*v];
        // v93 (Amit's photos): recessed glass entrance under a thick cream cantilever canopy on grey/white striped columns, yellow downlights
        {const[x,z]=o(0,.12);G.box(x,y-.05,z,6.2,3.5,.25,ry,C('#3a3d40'));for(const u of[-1.5,1.5]){const[gx,gz]=o(u,.27);Gg.box(gx,y+.05,gz,2.8,3.0,.06,ry,WHITE)}
          const[mx,mz]=o(0,.3);G.box(mx,y,mz,.1,3.05,.1,ry,MET);const[tx2,tz2]=o(0,.29);G.box(tx2,y+3.05,tz2,6.2,.12,.14,ry,MET);for(const u of[-.25,.25]){const[hx,hz]=o(u,.36);G.box(hx,y+.8,hz,.04,1.3,.04,ry,C('#c9ced2'))}}
        {const[x,z]=o(0,2.1);G.box(x,y+3.95,z,9.2,.55,4.6,ry,C('#ece2c6'));const[fx,fz]=o(0,4.42);G.box(fx,y+3.9,fz,9.2,.7,.08,ry,C('#e4d8b8'));
          for(let a=-3;a<=3;a+=1.5)for(const v of[.9,2.4,3.7]){const[dx,dz]=o(a,v);tb(px,pz,'m_dl').box(dx,y+3.9,dz,.32,.06,.32,ry,WHITE)}
          for(const u of[-3.9,3.9]){const[cx,cz]=o(u,3.7);for(let h=0,j=0;h<3.95;h+=.33,j++)EXT.push({g:new THREE.CylinderGeometry(.3,.3,Math.min(.33,3.95-h),14),m:T_(cx,y+h+Math.min(.33,3.95-h)/2,cz),c:C(j%2?'#ecebe6':'#8b8d8a')})}}
        if(typeof signMeshG==='function'){const[x,z]=o(0,4.47);try{signMeshG(['קניון ההדרים'],4.6,.55,x,y+4.2,z,ry,'#e4d8b8','#3b3a36')}catch(e){}}
        // planters either side
        for(const u of[-5.4,5.4]){const[x,z]=o(u,1.4);G.box(x,y,z,1.2,.6,1.2,ry,C('#9e9b94'));G.box(x,y+.6,z,1.0,.08,1.0,ry,C('#4b3a2a'));
          EXT.push({g:new THREE.SphereGeometry(.6,10,8),m:TR(x,y+1.15,z,0,0,0,1,1.2,1),c:C('#3f7a3a')})}
        const tx=px+nx*3.4,tz=pz+nz*3.4;
        LIVE_ADD.push({kind:'mall',k:'mall',x:b.cx,z:b.cz,w:10,d:10,y:GY(tx,tz),floors:1,style:1,nx,nz,fx:px,fz:pz,tx,tz,seed:Math.floor(hs(b.cx,b.cz)*1e6),ent:true,ey:1,name:'קניון ההדרים',shops:MALL_SH,gate:k})})};
