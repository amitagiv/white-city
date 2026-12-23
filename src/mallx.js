    // ---------------------------------------------------------------- v85/v147: קניון ההדרים (B1267) is an enclosed mall: the shops are inside.
    // Every shop of B1267 is collected into MALL_SH and opened from the mall's inner corridor (INT kind 'mall', mall2.js). The outside (canopy,
    // entrances) is mallout.js; here only the two doors: the glass front under the cream canopy in the north-west forecourt and the corner gallery.
    const MALL_SH=[];let MALLB=0;
    const MALLX=(b,Q,c,y)=>{if(MALLB)return;MALLB=1;
      [[2757.6,-5721.9,-.555,-.832],[2800.35,-5723.75,.6,-.8]].forEach(([px,pz,nx,nz],k)=>{const tx=px+nx*2,tz=pz+nz*2;
        LIVE_ADD.push({kind:'mall',k:'mall',x:b.cx,z:b.cz,w:10,d:10,y:b.base+.02,floors:1,style:1,nx,nz,fx:px,fz:pz,tx,tz,seed:Math.floor(hs(b.cx,b.cz)*1e6),ent:true,ey:1,name:'קניון ההדרים',shops:MALL_SH,gate:k})})};
