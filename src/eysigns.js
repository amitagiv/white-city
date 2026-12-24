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
    const t=ctex(c);t.flipY=false;const SM=new THREE.MeshStandardMaterial({map:t,roughness:.35,vertexColors:true}),PLT=[[],[]],PPS=[];
    const ends=new Map();ROADS.forEach(R=>{if(!DRIVE.has(R.cls)||R.cls==='service')return;for(const[e,o]of[[R.P[0],R.P[1]],[R.P[R.P.length-1],R.P[R.P.length-2]]]){const k=Math.round(e[0])+'_'+Math.round(e[1]);if(!ends.has(k))ends.set(k,[]);ends.get(k).push({R,e,o})}});
    let nS=0;const POS=window.__EYTSP=[];
    for(const j of JUN){if(!inEY(j[0],j[1]))continue;const L=ends.get(Math.round(j[0])+'_'+Math.round(j[1]));if(!L||L.length<3)continue;const mains=L.filter(q=>isMain(q.R));if(!mains.length||mains.length===L.length)continue;
      const big=mains.some(q=>q.R.cls==='primary'||q.R.cls==='secondary'||q.R.mw>=10);
      for(const q of L){if(isMain(q.R))continue;const dx0=q.o[0]-q.e[0],dz0=q.o[1]-q.e[1],l=Math.hypot(dx0,dz0);if(l<8)continue;const dx=dx0/l,dz=dz0/l,rx=dz,rz=-dx;
        // stand on the sidewalk just right of the side street's mouth (traffic arriving at the junction drives along -d)
        let x=0,z=0,ok=false;for(const along of[q.R.w*.6+4,q.R.w*.6+6,q.R.w*.6+8])for(let s=q.R.w/2;s<q.R.w/2+4;s+=.5){const px=q.e[0]+dx*along+rx*s,pz=q.e[1]+dz*along+rz*s;if(ok)break;const m=mask(px,pz);if(!(m&1)&&!(m&4)&&(m&2)&&!(mask(px-rx*.6,pz-rz*.6)&4)){x=px+rx*.25;z=pz+rz*.25;ok=true}}
        if(!ok)continue;const y=meshY(x,z),stop=big&&hs(x,z)<.45,u0=stop?.5:0,u1=u0+.5,hw=.36,y0=y+2.05,y1=y0+.72;
        PPS.push([x,y,z]);
        PLT[stop?1:0].push([x+dx*.045,y0+.36,z+dz*.045,Math.atan2(dx,dz)]);
        solidCirc(x,z,.12,3);POS.push([x,z,dx,dz,stop?1:0]);nS++;
        // v123: the line on the road (as on the photo): solid stop line or dashed give-way line across the lane that arrives, at the main road's kerb
        {const al=Math.max(...mains.map(m=>m.R.w))/2+1.4,ex=q.e[0]+dx*al,ez=q.e[1]+dz*al;if(mask(ex,ez)&1){let sR=0;while(sR<8&&(mask(ex+rx*(sR+.4),ez+rz*(sR+.4))&1))sR+=.4;const Gm=tb(ex,ez,'mark'),W2=WHITE,lw=stop?.4:.3,QS=[],RD=(x,z)=>(paveAt(x,z)&3)===1;// v167: exact test, dashes used to lie half on the sidewalk
         
          for(let s=.15;s<sR-.1;s+=stop?.5:1){if(!RD(ex+rx*(s-.1),ez+rz*(s-.1))||!RD(ex+rx*(s+.65)+dx*lw,ez+rz*(s+.65)+dz*lw))continue;const s1=Math.min(sR-.1,s+(stop?.52:.55)),p0x=ex+rx*s,p0z=ez+rz*s,p1x=ex+rx*s1,p1z=ez+rz*s1,y0=meshY0(p0x,p0z)+.1,y1=meshY0(p1x,p1z)+.1;
            QS.push([[p0x,y0,p0z],[p1x,y1,p1z],[p1x+dx*lw,y1,p1z+dz*lw],[p0x+dx*lw,y0,p0z+dz*lw],0,1,0,W2,[0,0,1,0,1,1,0,1]])}
          if(QS.length>1)for(const q of QS)Gm.quad(...q)}}}}
    if(PPS.length){// v157: pressed plates with rounded corners, an edge and a bare metal back, held by two clamps
      const f=(px,py)=>[(px%128-64)/128*.72,(64-py)/128*.72],tri=SLD.plate(SLD.round([f(6,8),f(64,118),f(122,8)],.035),.014,[6/256,118/128,122/256,8/128],[.25,.35]),oc=SLD.plate(SLD.ngon(8,.3375,PI/8),.014,[(192-55.4)/256,(64+55.4)/128,(192+55.4)/256,(64-55.4)/128],[(192-57.5)/256,.5]),cl=merge([-.12,.12].flatMap(v=>[{g:new THREE.BoxGeometry(.1,.035,.1),m:T_(0,v+.05,-.045),c:C('#8d9396')},{g:new THREE.BoxGeometry(.3,.026,.012),m:T_(0,v+.05,-.004),c:C('#8d9396')}]));
      PLT.forEach((l,i)=>{if(!l.length)return;INAME=i?'sign_stop':'sign_yield';inst(i?oc:tri,SM,l,o=>TR(o[0],o[1],o[2],0,o[3],0),true).userData.ey=1;INAME='sign_clamps2';inst(cl,vcm({roughness:.4,metalness:.6}),l,o=>TR(o[0],o[1],o[2],0,o[3],0),false).userData.ey=1});INAME='sign_pole';inst(merge(Array.from({length:9},(_,k)=>({g:new THREE.BoxGeometry(.07,k===8?.2:.26,.07),m:T_(0,k*.26+(k===8?.1:.13),0),c:C(k%2?'#f2f2f2':'#1b1b1b')}))),vcm({roughness:.5,metalness:.4}),PPS,o=>T_(o[0],o[1],o[2]),true).userData.ey=1}
    window.__EYTS=nS;console.log('EY traffic signs',nS,Math.round(performance.now()-T0),'ms')}catch(e){console.warn('ey signs',e)}}
