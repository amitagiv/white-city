  // ---------------------------------------------------------------- v103 phase 3: entrance pergolas on Even Yehuda houses (wood or white
  // aluminium, as in the street photos): two posts 2.4 m out from the front door, a ledger on the wall, two beams and slats, 2.65 m high.
  {const PH=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};let nP=0;
    const WOOD=[C('#8a5a36'),C('#7a4e2e'),C('#9a6a42')],ALU=C('#ecebe7'),DK=C('#3c3f42');
    for(const b of BL){if(b.k!=='house'||b.out||!b.door||!b.dn||b.cust||!(b.h>3.1))continue;const r=PH(b.cx,b.cz);if(r>.3)continue;
      const nx=b.dn[0],nz=b.dn[1],tx=-nz,tz=nx,W=3.2,Dp=2.4,y0=b.base,Hh=2.65,ry=Math.atan2(nx,nz);
      const dx=b.door[0],dz=b.door[1];let ok=true;
      for(const s of[-1,1])for(const d of[.6,Dp+.3]){const x=dx+tx*s*W/2+nx*d,z=dz+tz*s*W/2+nz*d;if(mask(x,z)&7){ok=false;break}if(Math.abs(meshY(x,z)-y0)>.6)ok=false}
      if(!ok)continue;nP++;(window.__EYPG=window.__EYPG||[]).push(b.i);
      const col=r<.17?WOOD[Math.floor(PH(b.cz,b.cx)*3)]:r<.24?ALU:DK,G=tb(dx,dz,'det'),at=(a,d)=>[dx+tx*a+nx*d,dz+tz*a+nz*d];
      // posts
      for(const s of[-1,1]){const p=at(s*(W/2-.08),Dp-.08);G.box(p[0],y0,p[1],.12,Hh,.12,ry,col);const f=at(s*(W/2-.08),Dp-.08);G.box(f[0],y0-.02,f[1],.24,.06,.24,ry,C('#b9b3a6'))}
      // ledger on the wall, front beam, two side beams
      {const p=at(0,.06);G.box(p[0],y0+Hh-.2,p[1],W,.18,.08,ry,col)}
      {const p=at(0,Dp-.08);G.box(p[0],y0+Hh-.2,p[1],W+.3,.2,.1,ry,col)}
      for(const s of[-1,1]){const p=at(s*(W/2-.08),Dp/2);G.box(p[0],y0+Hh-.2,p[1],.1,.2,Dp+.2,ry,col)}
      // slats across, every 0.32 m
      for(let d=.25;d<Dp+.1;d+=.32){const p=at(0,d);G.box(p[0],y0+Hh,p[1],W+.25,.1,.05,ry,col)}}
    console.log('EY pergolas',nP)}
