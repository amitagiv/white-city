  // ---------------------------------------------------------------- v94: traffic signs from Amit's walk on העצמאות: where a side street meets a main
  //  street, a "give way" triangle or a STOP octagon on a black-and-white striped post at the right-hand kerb of the side street.
  {try{const T0=performance.now(),MAIN=new Set(['trunk','primary','secondary','tertiary']),isMain=R=>R.mw>=10||MAIN.has(R.cls);
    const c=cvs(256,128),g=c.getContext('2d');g.clearRect(0,0,256,128);
    // give way (white triangle, red border, point down)
    g.fillStyle='#c8102e';g.beginPath();g.moveTo(6,8);g.lineTo(122,8);g.lineTo(64,118);g.closePath();g.fill();g.fillStyle='#ffffff';g.beginPath();g.moveTo(24,18);g.lineTo(104,18);g.lineTo(64,96);g.closePath();g.fill();
    // stop
    g.fillStyle='#ffffff';g.beginPath();for(let k=0;k<8;k++){const a=(k+.5)/8*PI*2;g.lineTo(192+Math.cos(a)*60,64+Math.sin(a)*60)}g.closePath();g.fill();
    g.fillStyle='#c8102e';g.beginPath();for(let k=0;k<8;k++){const a=(k+.5)/8*PI*2;g.lineTo(192+Math.cos(a)*55,64+Math.sin(a)*55)}g.closePath();g.fill();
    g.fillStyle='#fff';g.textAlign='center';g.font='bold 30px Arial';g.fillText('STOP',192,64);g.font='bold 22px Arial';g.direction='rtl';g.fillText('עצור',192,92);
    const t=ctex(c);t.flipY=false;const SM=new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.45,vertexColors:true}),SG=new GB(),PG=new GB(),BACK=C('#9a9fa3');
    const ends=new Map();ROADS.forEach(R=>{if(!DRIVE.has(R.cls)||R.cls==='service')return;for(const[e,o]of[[R.P[0],R.P[1]],[R.P[R.P.length-1],R.P[R.P.length-2]]]){const k=Math.round(e[0])+'_'+Math.round(e[1]);if(!ends.has(k))ends.set(k,[]);ends.get(k).push({R,e,o})}});
    let nS=0;const POS=window.__EYTSP=[];
    for(const j of JUN){if(!inEY(j[0],j[1]))continue;const L=ends.get(Math.round(j[0])+'_'+Math.round(j[1]));if(!L||L.length<3)continue;const mains=L.filter(q=>isMain(q.R));if(!mains.length||mains.length===L.length)continue;
      const big=mains.some(q=>q.R.cls==='primary'||q.R.cls==='secondary'||q.R.mw>=12);
      for(const q of L){if(isMain(q.R))continue;const dx0=q.o[0]-q.e[0],dz0=q.o[1]-q.e[1],l=Math.hypot(dx0,dz0);if(l<8)continue;const dx=dx0/l,dz=dz0/l,rx=dz,rz=-dx;
        // stand on the sidewalk just right of the side street's mouth (traffic arriving at the junction drives along -d)
        let x=0,z=0,ok=false;for(const along of[q.R.w*.6+4,q.R.w*.6+6,q.R.w*.6+8])for(let s=q.R.w/2;s<q.R.w/2+4;s+=.5){const px=q.e[0]+dx*along+rx*s,pz=q.e[1]+dz*along+rz*s;if(ok)break;const m=mask(px,pz);if(!(m&1)&&!(m&4)&&(m&2)&&!(mask(px-rx*.6,pz-rz*.6)&4)){x=px+rx*.25;z=pz+rz*.25;ok=true}}
        if(!ok)continue;const y=meshY(x,z),stop=big&&hs(x,z)<.45,u0=stop?.5:0,u1=u0+.5,hw=.36,y0=y+2.05,y1=y0+.72;
        for(let k=0;k<9;k++)PG.box(x,y+k*.26,z,.07,k===8?.2:.26,.07,0,k%2?C('#f2f2f2'):C('#1b1b1b'));
        const fx=x+dx*.05,fz=z+dz*.05;SG.quad([fx+rx*hw,y0,fz+rz*hw],[fx-rx*hw,y0,fz-rz*hw],[fx-rx*hw,y1,fz-rz*hw],[fx+rx*hw,y1,fz+rz*hw],dx,0,dz,WHITE,[u0,1,u1,1,u1,0,u0,0]);
        const bx=x+dx*.04,bz=z+dz*.04;SG.quad([bx-rx*hw,y0,bz-rz*hw],[bx+rx*hw,y0,bz+rz*hw],[bx+rx*hw,y1,bz+rz*hw],[bx-rx*hw,y1,bz-rz*hw],-dx,0,-dz,BACK,[u0,1,u1,1,u1,0,u0,0]);
        solidCirc(x,z,.12,3);POS.push([x,z,dx,dz,stop?1:0]);nS++;
        // v123: the line on the road (as on the photo): solid stop line or dashed give-way line across the lane that arrives, at the main road's kerb
        {const al=Math.max(...mains.map(m=>m.R.w))/2+1.4,ex=q.e[0]+dx*al,ez=q.e[1]+dz*al;if(mask(ex,ez)&1){let sR=0;while(sR<8&&(mask(ex+rx*(sR+.4),ez+rz*(sR+.4))&1))sR+=.4;const Gm=tb(ex,ez,'mark'),W2=WHITE,lw=stop?.4:.3;
          for(let s=.15;s<sR-.1;s+=stop?.5:1){const s1=Math.min(sR-.1,s+(stop?.52:.55)),p0x=ex+rx*s,p0z=ez+rz*s,p1x=ex+rx*s1,p1z=ez+rz*s1,y0=meshY0(p0x,p0z)+.1,y1=meshY0(p1x,p1z)+.1;
            Gm.quad([p0x,y0,p0z],[p1x,y1,p1z],[p1x+dx*lw,y1,p1z+dz*lw],[p0x+dx*lw,y0,p0z+dz*lw],0,1,0,W2,[0,0,1,0,1,1,0,1])}}}}}
    if(SG.p.length){const m=new THREE.Mesh(SG.geo(),SM);m.castShadow=true;m.userData.ey=1;scene.add(m);DET.push(m);const p=new THREE.Mesh(PG.geo(),metMat);p.castShadow=true;p.userData.ey=1;scene.add(p);DET.push(p)}
    window.__EYTS=nS;console.log('EY traffic signs',nS,Math.round(performance.now()-T0),'ms')}catch(e){console.warn('ey signs',e)}}
