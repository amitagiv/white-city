/* ---------- build city ---------- */
(function city(){
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const t=blockType(i,j),c=blockC(i,j),x=c.x,z=c.z,sh=shopAt[i+','+j];
    bPave.sides(x,0,z,48,.15,48,C('#cfcabd'));bPave.top(x,.152,z,48,48,WHITE,4.4);
    if(t==='B'||t==='W'){
      const style=sr()<.5?0:1,layout=sh?0:sr();
      if(layout<.7){for(const sx of[-1,1])for(const sz of[-1,1]){const S=sh&&sh[sx+','+sz];if(S){shopBuilding(x+sx*(20.5-SHW/2),z+sz*(20.5-SHW/2),S,2+Math.floor(sr()*3),sr()<.5?0:1,spick(tintB));continue}const w=srr(15,17.6),d=srr(15,17.6),st=sr()<.75?style:1-style,fl=3+Math.floor(sr()*3.4);building(x+sx*(20.5-w/2),z+sz*(20.5-d/2),w,d,fl,sr()<.14?4:st,spick(tintB),sr()<.62?{shop:[[sx,0],[0,sz]]}:{door:sr()<.5?[sx,0]:[0,sz]})}
        bPlain.top(x,.19,z,4.4,40,C('#b7b2a4'));bushes.push([x-1.4,.6,z+6,.7],[x+1.4,.6,z-9,.8],[x+1.2,.6,z+13,.6])}
      else if(layout<.86){for(const s of[-1,1])building(x,z+s*13,38,14,3+Math.floor(sr()*3),style,spick(tintB),{shop:[[0,s]]});bGrass.top(x,.17,z,38,11.5,WHITE,8);trees.push([x-11,z,1],[x+11,z,1.1],[x,z,.9])}
      else{for(const s of[-1,1])building(x+s*13,z,14,38,4+Math.floor(sr()*2),style,spick(tintB),{shop:[[s,0]]});bGrass.top(x,.17,z,11.5,38,WHITE,8);trees.push([x,z-11,1],[x,z+11,1.2],[x,z,.9])}
    }else if(t==='T'){
      const k=sr();
      if(k<.5){const w=srr(23,28);building(x,z,38,38,2,4,spick(tintO),{shop:[[0,1],[0,-1],[1,0],[-1,0]]});tower(x,z,w,w,13+Math.floor(sr()*12),{base:2*F})}
      else for(const s of[-1,1]){tower(x+s*10.5,z-s*6,15,s>0?24:15,11+Math.floor(sr()*13),{v:s>0?sr()<.5?0:2:3});for(let q=0;q<4;q++)bushes.push([x+s*10.5+srr(-6,6),.6,z+s*(12+q*1.6),.7])}
    }else if(t==='J'){
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(a===0&&b===0){palms.push([x,z,1]);bPlain.box(x,.15,z,2.6,.5,2.6,C('#d8bd8c'));continue}const w=srr(9.5,11.6),d=srr(9.5,11.6),s=[];if(a)s.push([a,0]);if(b)s.push([0,b]);building(x+a*14,z+b*14,w,d,1+Math.floor(sr()*3),3,spick(tintJ),sr()<.5?{shop:s}:{door:s[0]})}
    }else if(t==='P'){
      bGrass.top(x,.17,z,42,42,WHITE,9);bPave.top(x,.185,z,42,4,C('#f3dfb8'),4);bPave.top(x,.188,z,4,42,C('#f3dfb8'),4);
      for(let k=0;k<16;k++){const px=x+srr(-19,19),pz=z+srr(-19,19);if(Math.abs(px-x)>3.4&&Math.abs(pz-z)>3.4)trees.push([px,pz,srr(.85,1.45)])}
      for(let k=0;k<26;k++){const px=x+srr(-19,19),pz=z+srr(-19,19);if(Math.abs(px-x)>3&&Math.abs(pz-z)>3)bushes.push([px,.5,pz,srr(.4,.8)])}
      for(const s of[-1,1])for(const q of[-1,1])benches.push([x+s*3.1,z+q*10,s>0?-PI/2:PI/2]);
    }else if(t==='L'||t==='G'){
      bLot.top(x,.17,z,42,42,WHITE,10);for(let k=-6;k<=6;k++)for(const s of[-1,1])bMark.top(x+k*3,.185,z+s*17.5,.14,5,WHITE);
      for(let k=-9;k<=9;k++)bushes.push([x-22+(k%2)*.2,.45,z+k*2.2,.5]);
      if(t==='G'){building(x,z-13,18,10,1,3,C('#d5efee'),{});bSign.quad([x,3.1,z-7.7],[4.4,0,0],[0,.62,0],[0,0,1],bigUV(3),WHITE);for(const s of[-1,1]){bPlain.quad([x+s*4,1.35,z-7.94],[2.4,0,0],[0,1.2,0],[0,0,1],[0,0,1,1],C('#5c6b70'));for(let q=0;q<5;q++)bPlain.quad([x+s*4,.45+q*.45,z-7.92],[2.4,0,0],[0,.03,0],[0,0,1],[0,0,1,1],C('#39474b'))}(SPOT.garage=SPOT.garage||[]).push({x,z:z-3})}
      else for(const s of[-1,1])trees.push([x+s*22,z,1]);
    }else if(t==='S'){
      bPave.top(x,.17,z,42,42,C('#f6e6c8'),6);const ring=circlePts(x,z,9,40),r2=circlePts(x,z,10,40);bPlain.annulus(ring,r2,.185,C('#b5654a'));
      for(let k=0;k<8;k++){const a=k/8*2*PI;palms.push([x+Math.cos(a)*16,z+Math.sin(a)*16,1.1]);benches.push([x+Math.cos(a+.39)*13,z+Math.sin(a+.39)*13,Math.atan2(-Math.cos(a+.39),-Math.sin(a+.39))])}
      solidCirc(x,z,5.2,1.2);SPOT.fountain={x,z};
    }else if(t==='H'||t==='C'){
      const hosp=t==='H';building(x,z-8,36,20,hosp?5:4,hosp?0:4,C(hosp?'#ffffff':'#dfe7f2'),{square:true,face:1});bSign.quad([x,hosp?14.2:10.9,z+2.2],[6.5,0,0],[0,1.1,0],[0,0,1],bigUV(hosp?1:2),WHITE);
      bLot.top(x,.17,z+12,40,16,WHITE,10);bPlain.box(x,3.2,z+3.4,9,.3,3.2,C('#eef2f2'),true);for(const s of[-1,1])bPlain.box(x+s*4,.15,z+4.6,.3,3.1,.3,C('#c9d2d4'));bPlain.quad([x,1.5,z+2.1],[3.2,0,0],[0,1.4,0],[0,0,1],[0,0,1,1],C('#4d6a76'));
      SPOT[hosp?'hospital':'police']={x,z:z+14};
    }
    // curb paint
    for(const s of[-1,1])for(let k=-9;k<=9;k++){if(sr()<.05)continue;const pat=(i*3+j*5+(s>0?1:0))%4;if(pat===0||pat===2){const col=k%2?C('#eef0ee'):C(pat===0?'#2f6fae':'#b8382e');bMark.top(x+k*2.2,.158,z+s*23.86,2.2,.26,col)}if(pat===1||pat===2){const col=k%2?C('#eef0ee'):C(pat===1?'#2f6fae':'#b8382e');bMark.top(x+s*23.86,.158,z+k*2.2,.26,2.2,col)}}
  }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const c=blockC(i,j),sh=shopAt[i+','+j],hasS=(qx,qz,nx,nz)=>{const S=sh&&sh[qx+','+qz];return!!S&&S.n[0]===nx&&S.n[1]===nz};
    for(const s of[-1,1]){
      for(const q of[-12,12]){if(!hasS(s,Math.sign(q),s,0)){trees.push([c.x+s*23,c.z+q,srr(.75,1)]);bPlain.top(c.x+s*23,.16,c.z+q,1.3,1.3,C('#5a4632'))}if(sr()<.6&&!hasS(Math.sign(q),s,0,s)){trees.push([c.x+q,c.z+s*23,srr(.75,1)]);bPlain.top(c.x+q,.16,c.z+s*23,1.3,1.3,C('#5a4632'))}}
      lamps.push([c.x+s*23.4,c.z,-s,0,true]);lamps.push([c.x+(s>0?-20:20),c.z+s*23.4,0,-s,true]);
      bins.push([c.x+s*23.1,c.z+6]);if(sr()<.6)hydrants.push([c.x+7,c.z+s*23.2]);if(sr()<.5)benches.push([c.x+s*22.95,c.z-5,s>0?-PI/2:PI/2]);
    }
  }
  const e=268;bPave.top(0,.15,-e,544,8,C('#f5e4c6'),4);bPave.top(0,.15,e,544,8,C('#f5e4c6'),4);bPave.top(-e,.15,0,8,528,C('#f5e4c6'),4);bPave.top(e,.15,0,8,528,C('#f5e4c6'),4);
  for(const s of[-1,1]){bPlain.box(s*264.1,0,0,.3,.17,528,C('#d9d4c6'));bPlain.box(0,0,s*264.1,528,.17,.3,C('#d9d4c6'))}
  for(let k=-250;k<=250;k+=20){if(Math.abs(k)<8)continue;palms.push([-270,k,srr(.9,1.25)],[270,k,srr(.9,1.25)],[k,-270,srr(.9,1.25)],[k,270,srr(.9,1.25)]);if(k%40===10||k%40===-30){benches.push([-269,k+9,-PI/2],[269,k+9,PI/2])}}
  for(let k=-230;k<=230;k+=46){lamps.push([-265,k,1,0,true],[265,k,-1,0,true],[k,-265,0,1,true],[k,265,0,-1,true])}
  // beach umbrellas & towels
  for(let k=0;k<70;k++){const s=Math.floor(sr()*4),u=srr(-235,235),v=srr(277,296),x=s<2?(s?v:-v):u,z=s<2?u:(s===2?v:-v);if(onPier(x,z+12)||onPier(x,z-12)||ramps.some(r=>hyp(r.x+r.d[0]*6-x,r.z+r.d[1]*6-z)<34))continue;umbrellas.push([x,z,sr()*6,spick(['#e0523f','#1fa3a8','#ffb25c','#f3f0e6','#3f6fb0'])]);bPlain.top(x+1.6,Math.max(groundY(x,z),groundY(x+1.6,z))+.06,z,.9,1.9,C(spick(['#e8b23f','#d9483b','#7fb5c9','#f2eee2'])))}
  const YL=C('#f2f2ee');
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++){
    for(let k=0;k<6;k++){const m=roadC(j)+14+k*7.2;bMark.top(roadC(i),.02,m,.18,3.2,YL);bMark.top(m,.02,roadC(i),3.2,.18,YL)}
    for(const s of[-1,1]){bMark.top(roadC(i)+s*5.5,.02,roadC(j)+32,.1,40,C('#cfcfca'));bMark.top(roadC(j)+32,.02,roadC(i)+s*5.5,40,.1,C('#cfcfca'))}
  }
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    const x=roadC(i),z=roadC(j);
    for(let k=-3;k<=3;k++)for(const s of[-1,1]){if(Math.abs(z+s*10)<HALF+8)bMark.top(x+k*2.1,.022,z+s*9.8,1.05,2.6,YL);if(Math.abs(x+s*10)<HALF+8)bMark.top(x+s*9.8,.022,z+k*2.1,2.6,1.05,YL)}
    for(const s of[-1,1]){if(Math.abs(z+s*13)<HALF)bMark.top(x-s*-3.2*1,.022,z+s*11.7,5.6,.35,YL);if(Math.abs(x+s*13)<HALF)bMark.top(x+s*11.7,.022,z+s*-3.2,.35,5.6,YL)}
    const p=circlePts(x+3.2,z+19,.42,12);if(Math.abs(z+19)<HALF)bMark.cap(p,.021,C('#33363a'));
  }
  bWood.top((PIER.x0+PIER.x1)/2,.151,0,PIER.x1-PIER.x0,10,C('#e0c8a8'),5);bPlain.sides((PIER.x0+PIER.x1)/2,-.3,0,PIER.x1-PIER.x0,.45,10,C('#8a6a44'));
  for(let x=PIER.x0+4;x<PIER.x1;x+=12)for(const s of[-1,1])bPlain.box(x,-6,s*4.75,.5,7.1,.5,C('#7a5c3a'));
  for(let x=PIER.x0+6;x<PIER.x1-10;x+=24)for(const s of[-1,1])lamps.push([x,s*4.5,0,-s,true]);
  for(const r of ramps){
    const g=new THREE.BufferGeometry(),W=r.W/2,L=r.L,H=r.H,v=[[-W,0,0],[W,0,0],[W,H,L],[-W,H,L],[W,0,L],[-W,0,L]],tri=[[0,2,1],[0,3,2],[1,2,4],[0,5,3],[5,4,2],[5,2,3]],p=[];for(const t of tri)for(const k of t)p.push(...v[k]);
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();
    const m=new THREE.Mesh(g,mk('#d8793c',{side:THREE.DoubleSide}));m.position.set(r.x,.1,r.z);m.rotation.y=Math.atan2(r.d[0],r.d[1]);m.castShadow=m.receiveShadow=true;scene.add(m);
  }
})();
/*@include src/weather.js*/
function addMesh(g,m,cast,recv){const k=new THREE.Mesh(g,m);k.castShadow=!!cast;k.receiveShadow=recv!==false;k.matrixAutoUpdate=false;scene.add(k);return k}
/*@include src/island.js*/
FAC.forEach(m=>weather(m,0));bFac.forEach((b,k)=>b.i.length&&addMesh(b.geo(),FAC[k],true));
addMesh(bPlain.geo(),weather(vc(),3),true);
addMesh(bPave.geo(),weather(vc({map:gPave.map,normalMap:gPave.normalMap}),1));addMesh(bGrass.geo(),vc({map:gGrass.map,normalMap:gGrass.normalMap,roughness:.95}));addMesh(bLot.geo(),weather(vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap}),2));
addMesh(bTile.geo(),vc({map:gTile.map,normalMap:gTile.normalMap,roughness:.3}));addMesh(bWood.geo(),vc({map:gWood.map,normalMap:gWood.normalMap,roughness:.6}));
addMesh(bMark.geo(),vc({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,roughness:.75}));
const signMat=vc({map:signTex,emissiveMap:signTex,emissive:0xffffff,emissiveIntensity:0}),shopSignMat=vc({map:shopSignTex,emissiveMap:shopSignTex,emissive:0xffffff,emissiveIntensity:0}),frontMat=vc({map:frontTex,emissiveMap:frontTex,emissive:0xffffff,emissiveIntensity:0,roughness:.35});
addMesh(bSign.geo(),signMat);addMesh(bShopSign.geo(),shopSignMat);addMesh(bFront.geo(),frontMat);
addMesh(bRail.geo(),vc({map:railTex,alphaTest:.5,roughness:.5,metalness:.4}));
addMesh(bInt.geo(),glowMat({roughness:.7}));addMesh(bAtlas.geo(),glowMat({map:atlasTex,roughness:.55}));
const glassMat=new THREE.MeshStandardMaterial({color:C('#b9d6dc'),roughness:.04,metalness:.2,transparent:true,opacity:.13,depthWrite:false,envMapIntensity:1.2,side:THREE.DoubleSide});addMesh(bGlass.geo(),glassMat,false,false);
const glowLine=new THREE.MeshBasicMaterial({vertexColors:true}),redMat=new THREE.MeshBasicMaterial();addMesh(bGlow.geo(),glowLine,false,false);addMesh(bRed.geo(),redMat,false,false);addMesh(bLum.geo(),new THREE.MeshBasicMaterial({vertexColors:true,color:new THREE.Color(1.15,1.15,1.15)}),false,false);
{const b=new Batch();b.top(0,0,0,528,528,WHITE,9);addMesh(b.geo(),weather(vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.8}),2))}
