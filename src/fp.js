/* ---------- first-person cockpits for every aircraft and boat: a cockpit shell around your eyes, live glass instruments (PFD, ND, engines), a HUD in the fighter ---------- */
const CKP={
  liner:{hw:1.45,fl:-1.25,sill:-.24,roof:.45,df:1.02,dy:-.4,W:1.8,H:.34,inst:'glass5',over:true,ped:true,seat2:true,pill:.9},
  biz:{hw:.95,fl:-1.05,sill:-.2,roof:.36,df:.86,dy:-.36,W:1.4,H:.3,inst:'glass4',over:true,ped:true,pill:.75},
  jet:{hw:.42,fl:-.9,sill:-.3,roof:9,df:.62,dy:-.37,W:.6,H:.28,inst:'mfd3',hud:true,stick:true,cons:true},
  light:{hw:.6,fl:-1.0,sill:-.17,roof:.36,df:.7,dy:-.33,W:1.0,H:.3,inst:'six',yoke:true,pill:.6},
  heli:{hw:.75,fl:-1.05,sill:-.52,roof:.5,df:.78,dy:-.52,W:.8,H:.28,inst:'glass2',stick:true,pill:.7},
  boat:{hw:.7,fl:-1.6,sill:-1.6,roof:9,df:.55,dy:-.55,W:.8,H:.26,inst:'boat',wheel:true}};
function ckKind(V){return V.type==='heli'?'heli':V.type==='boat'?'boat':V.kind||'light'}
function fpEye(V){if(V.fpEye)return V.fpEye;let best=null;V.m.pil.traverse(o=>{if(o.isMesh&&o.geometry.type==='SphereGeometry'&&(!best||o.position.x>best.x+.01||(Math.abs(o.position.x-best.x)<.01&&o.position.y>best.y)))best=o.position.clone()});
  if(!best)best=V3(0,1.6,0);V.fpEye=best.add(V3(0,.06,.07));return V.fpEye}
const IC=document.createElement('canvas');IC.width=1024;IC.height=256;
// ---- instrument drawing
function pfd(g,x,y,w,h,pit,bank,kt,alt,hdg,vs){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const cx=x+w/2,cy=y+h/2,k=h*1.6;
  g.translate(cx,cy);g.rotate(-bank);g.fillStyle='#2f7fd6';g.fillRect(-w*1.5,-h*2+pit*k,w*3,h*2);g.fillStyle='#8a5a2b';g.fillRect(-w*1.5,pit*k,w*3,h*2);g.fillStyle='#fff';g.fillRect(-w*1.5,pit*k-1,w*3,2);
  g.strokeStyle='#fff';g.lineWidth=1.5;g.font='11px Arial';for(let d=-30;d<=30;d+=5){if(!d)continue;const yy=pit*k-d*PI/180*k,l=d%10?w*.08:w*.18;g.beginPath();g.moveTo(-l,yy);g.lineTo(l,yy);g.stroke();if(!(d%10)){g.fillText(Math.abs(d),l+3,yy+4)}}
  g.restore();g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  g.strokeStyle='#ffd400';g.lineWidth=4;g.beginPath();g.moveTo(cx-w*.3,cy);g.lineTo(cx-w*.1,cy);g.lineTo(cx-w*.1,cy+8);g.moveTo(cx+w*.3,cy);g.lineTo(cx+w*.1,cy);g.lineTo(cx+w*.1,cy+8);g.stroke();g.fillStyle='#ffd400';g.fillRect(cx-3,cy-3,6,6);
  const tape=(tx,val,step,fmt)=>{g.fillStyle='rgba(30,30,35,.75)';g.fillRect(tx,y,w*.18,h);g.fillStyle='#fff';g.font='bold 12px Arial';g.textAlign='center';for(let i=-4;i<=4;i++){const v=Math.round(val/step)*step+i*step,yy=cy-(v-val)/step*h/9;if(yy>y+6&&yy<y+h-4)g.fillText(fmt(v),tx+w*.09,yy+4)}
    g.fillStyle='#000';g.fillRect(tx,cy-10,w*.18,20);g.strokeStyle='#fff';g.lineWidth=1;g.strokeRect(tx,cy-10,w*.18,20);g.fillStyle='#4dff88';g.fillText(fmt(Math.round(val)),tx+w*.09,cy+5)};
  tape(x,kt,10,v=>Math.max(0,v));tape(x+w*.82,alt,100,v=>v);
  g.fillStyle='rgba(20,20,25,.85)';g.fillRect(x+w*.2,y+h-18,w*.6,18);g.fillStyle='#fff';g.font='bold 12px Arial';g.textAlign='center';g.fillText(String(Math.round((hdg%360+360)%360)).padStart(3,'0')+'°',cx,y+h-4);
  g.fillStyle=vs>=0?'#4dff88':'#ffb347';g.font='10px Arial';g.fillText((vs>=0?'+':'')+Math.round(vs),x+w*.82+w*.09,y+h-4);g.restore()}
function nd(g,x,y,w,h,hdg,kt,col){g.save();g.fillStyle='#04070c';g.fillRect(x,y,w,h);g.beginPath();g.rect(x,y,w,h);g.clip();const cx=x+w/2,cy=y+h*.78,r=h*.66;
  g.strokeStyle='#e8e8e8';g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,r,0,2*PI);g.stroke();g.font='bold 11px Arial';g.textAlign='center';g.fillStyle='#e8e8e8';
  for(let a=0;a<360;a+=10){const t=(a-hdg)*PI/180-PI/2,l=a%30?6:12;g.beginPath();g.moveTo(cx+Math.cos(t)*r,cy+Math.sin(t)*r);g.lineTo(cx+Math.cos(t)*(r-l),cy+Math.sin(t)*(r-l));g.stroke();if(!(a%30))g.fillText(a===0?'N':a===90?'E':a===180?'S':a===270?'W':a/10,cx+Math.cos(t)*(r-22),cy+Math.sin(t)*(r-22)+4)}
  g.fillStyle='#ffd400';g.beginPath();g.moveTo(cx,cy-12);g.lineTo(cx-7,cy+8);g.lineTo(cx+7,cy+8);g.fill();g.strokeStyle='#ff4df0';g.setLineDash([5,4]);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy-r);g.stroke();g.setLineDash([]);
  g.fillStyle=col||'#4dd6ff';g.textAlign='left';g.fillText('GS '+Math.round(kt),x+6,y+14);g.fillText('TLV  LLBG',x+6,y+28);g.restore()}
function eng(g,x,y,w,h,thr,n,flaps,gear){g.save();g.fillStyle='#04070c';g.fillRect(x,y,w,h);g.font='bold 11px Arial';g.textAlign='center';
  for(let i=0;i<n;i++){const cx=x+w*(i+.5)/n,cy=y+h*.38,r=Math.min(w/n*.36,h*.28);g.strokeStyle='#666';g.lineWidth=5;g.beginPath();g.arc(cx,cy,r,PI*.75,PI*2.25);g.stroke();g.strokeStyle=thr>.92?'#ffb347':'#4dff88';g.beginPath();g.arc(cx,cy,r,PI*.75,PI*.75+PI*1.5*thr);g.stroke();
    g.fillStyle='#fff';g.fillText((thr*100).toFixed(0)+'%',cx,cy+4);g.fillStyle='#9fd7ff';g.fillText('N1',cx,cy+r+12)}
  g.fillStyle='#fff';g.textAlign='left';g.fillText('FLAPS '+[0,10,20,30][flaps|0]+'°',x+8,y+h-26);g.fillStyle=gear?'#4dff88':'#ff6b5b';g.fillText(gear?'GEAR DN ▼▼▼':'GEAR UP',x+8,y+h-10);g.restore()}
function dial(g,cx,cy,r,lab,v,mn,mx,col){g.save();g.fillStyle='#0b0c0d';g.beginPath();g.arc(cx,cy,r,0,2*PI);g.fill();g.strokeStyle='#c9c9c9';g.lineWidth=2;g.stroke();g.strokeStyle='#ddd';g.lineWidth=1.5;
  for(let i=0;i<=10;i++){const a=PI*.75+PI*1.5*i/10;g.beginPath();g.moveTo(cx+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82);g.lineTo(cx+Math.cos(a)*r*.95,cy+Math.sin(a)*r*.95);g.stroke()}
  const t=Math.max(0,Math.min(1,(v-mn)/(mx-mn))),a=PI*.75+PI*1.5*t;g.strokeStyle=col||'#fff';g.lineWidth=3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*r*.8,cy+Math.sin(a)*r*.8);g.stroke();
  g.fillStyle='#bbb';g.font='bold 10px Arial';g.textAlign='center';g.fillText(lab,cx,cy+r*.5);g.fillText(Math.round(v),cx,cy-r*.35);g.restore()}
function att(g,cx,cy,r,pit,bank){g.save();g.beginPath();g.arc(cx,cy,r,0,2*PI);g.clip();g.translate(cx,cy);g.rotate(-bank);g.fillStyle='#2f7fd6';g.fillRect(-r*2,-r*2+pit*r*2,r*4,r*2);g.fillStyle='#8a5a2b';g.fillRect(-r*2,pit*r*2,r*4,r*2);g.fillStyle='#fff';g.fillRect(-r*2,pit*r*2-1,r*4,2);g.restore();
  g.strokeStyle='#ffd400';g.lineWidth=3;g.beginPath();g.moveTo(cx-r*.5,cy);g.lineTo(cx-r*.15,cy);g.moveTo(cx+r*.5,cy);g.lineTo(cx+r*.15,cy);g.stroke();g.strokeStyle='#c9c9c9';g.lineWidth=2;g.beginPath();g.arc(cx,cy,r,0,2*PI);g.stroke()}
function hudDraw(g,w,h,pit,bank,kt,alt,hdg,thr){g.clearRect(0,0,w,h);g.shadowColor='rgba(0,40,0,.9)';g.shadowBlur=3;g.strokeStyle='#5dff7a';g.fillStyle='#5dff7a';g.lineWidth=3.2;g.font='bold 20px monospace';g.textAlign='center';const cx=w/2,cy=h/2;
  g.save();g.translate(cx,cy);g.rotate(-bank);for(let d=-20;d<=20;d+=5){const yy=(pit-d*PI/180)*h*2.2;if(Math.abs(yy)>h*.42)continue;const l=d?w*.14:w*.4;g.setLineDash(d<0?[8,6]:[]);g.beginPath();g.moveTo(-l,yy);g.lineTo(-w*.05,yy);g.moveTo(w*.05,yy);g.lineTo(l,yy);g.stroke();if(d)g.fillText(Math.abs(d),l+16,yy+6)}g.restore();g.setLineDash([]);
  g.beginPath();g.arc(cx,cy,8,0,2*PI);g.moveTo(cx-22,cy);g.lineTo(cx-8,cy);g.moveTo(cx+8,cy);g.lineTo(cx+22,cy);g.moveTo(cx,cy-8);g.lineTo(cx,cy-18);g.stroke();
  g.strokeRect(14,cy-14,70,28);g.fillText(Math.round(kt),49,cy+7);g.strokeRect(w-84,cy-14,70,28);g.fillText(Math.round(alt),w-49,cy+7);g.fillText(String(Math.round((hdg%360+360)%360)).padStart(3,'0'),cx,30);g.font='bold 14px monospace';g.fillText('THR '+Math.round(thr*100),49,h-20)}
function sixPack(g,x,w,h,d){const r=h*.3;att(g,x+w*.3,h*.3,r,d.pit,d.bank);dial(g,x+w*.1,h*.3,r,'KT',d.kt,0,200,'#fff');dial(g,x+w*.5,h*.3,r,'ALT×100',d.alt/100,0,50);dial(g,x+w*.1,h*.74,r,'TURN',d.bank*57,-45,45);dial(g,x+w*.3,h*.74,r,'HDG',(d.hdg%360+360)%360,0,360);dial(g,x+w*.5,h*.74,r,'VS',d.vs/100,-20,20);
  dial(g,x+w*.72,h*.3,r,'RPM×100',d.rpm/100,0,30,'#4dff88');dial(g,x+w*.9,h*.3,r,'FUEL',72,0,100,'#ffd400');dial(g,x+w*.72,h*.74,r,'OIL',d.thr*60+30,0,120);dial(g,x+w*.9,h*.74,r,'FLAPS',[0,10,20,30][d.flaps|0],0,30)}
function instData(V){_e.setFromQuaternion(V.q,'YXZ');const sp=V.type==='boat'?Math.abs(V.u||0):V.v?V.v.length():0;return{pit:-_e.x,bank:_e.z,hdg:(-_e.y*180/PI+360)%360,kt:sp*1.944,alt:Math.max(0,V.p.y)*3.28,vs:(V.v?V.v.y:0)*196.85,thr:V.thr||0,rpm:V.rpm||(V.rr||0)*2400,flaps:V.flaps||0,gear:!V.gearUp}}
function drawInst(V,F){const d=instData(V),g=F.g,c=g.canvas,w=c.width,h=c.height,k=F.k.inst;g.fillStyle='#111316';g.fillRect(0,0,w,h);const pad=10;
  if(k==='glass5'){const sw=(w-pad*6)/5;const X=i=>pad+i*(sw+pad);pfd(g,X(0),pad,sw,h-pad*2,d.pit,d.bank,d.kt,d.alt,d.hdg,d.vs);nd(g,X(1),pad,sw,h-pad*2,d.hdg,d.kt);eng(g,X(2),pad,sw,h-pad*2,d.thr,2,d.flaps,d.gear);nd(g,X(3),pad,sw,h-pad*2,d.hdg,d.kt,'#9fd7ff');pfd(g,X(4),pad,sw,h-pad*2,d.pit,d.bank,d.kt,d.alt,d.hdg,d.vs)}
  else if(k==='glass4'){const sw=(w-pad*5)/4;const X=i=>pad+i*(sw+pad);pfd(g,X(0),pad,sw,h-pad*2,d.pit,d.bank,d.kt,d.alt,d.hdg,d.vs);nd(g,X(1),pad,sw,h-pad*2,d.hdg,d.kt);eng(g,X(2),pad,sw,h-pad*2,d.thr,2,d.flaps,d.gear);pfd(g,X(3),pad,sw,h-pad*2,d.pit,d.bank,d.kt,d.alt,d.hdg,d.vs)}
  else if(k==='mfd3'){const sw=(w-pad*4)/3;const X=i=>pad+i*(sw+pad);nd(g,X(0),pad,sw,h-pad*2,d.hdg,d.kt,'#4dff88');pfd(g,X(1),pad,sw,h-pad*2,d.pit,d.bank,d.kt,d.alt,d.hdg,d.vs);eng(g,X(2),pad,sw,h-pad*2,d.thr,1,0,d.gear)}
  else if(k==='glass2'){const sw=(w-pad*3)/2;pfd(g,pad,pad,sw,h-pad*2,d.pit,d.bank,d.kt,d.alt,d.hdg,d.vs);nd(g,pad*2+sw,pad,sw,h-pad*2,d.hdg,d.kt)}
  else if(k==='six')sixPack(g,0,w,h,d);
  else{dial(g,w*.2,h*.5,h*.38,'קשר',d.kt,0,60,'#fff');dial(g,w*.5,h*.5,h*.38,'RPM×100',d.thr*55,0,60,'#4dff88');nd(g,w*.68,h*.1,w*.3,h*.8,d.hdg,d.kt)}
  F.tex.needsUpdate=true;
  if(F.hud){hudDraw(F.hg,F.hg.canvas.width,F.hg.canvas.height,d.pit,d.bank,d.kt,d.alt,d.hdg,d.thr);F.htex.needsUpdate=true}}
// ---- the cockpit shell around the eye point (all in the vehicle's local frame)
function buildCk(V){const kk=ckKind(V),K=CKP[kk],e=fpEye(V),G=new THREE.Group(),b=new GB(),DK=C('#2a2e33'),DK2=C('#1c1f23'),GR=C('#4a5057'),BG=C('#8b8578');
  const bx=(w,h,d,x,y,z,col,rx,ry,rz)=>b.add(new THREE.BoxGeometry(w,h,d),MX(x,y,z,rx||0,ry||0,rz||0),col);
  const pz=e.z+K.df,py=e.y+K.dy;
  // instrument panel with the screens, glareshield above it
  bx(K.W+.3,K.H+.18,.12,0,py,pz+.03,DK,.25);if(!K.hud||true)bx(K.W+.35,.06,.32,0,py+K.H/2+.12,pz-.06,DK2,0);
  if(K.hw<9&&K.fl>-1.6){bx(K.hw*2,.04,2.2,0,e.y+K.fl,e.z-.3,GR)}
  if(K.sill>-1.5){for(const s of[-1,1]){bx(.05,(K.sill-K.fl),K.df+1.6,s*K.hw,e.y+(K.sill+K.fl)/2,e.z+K.df/2-.5,BG);bx(.12,.05,K.df+1.6,s*(K.hw-.05),e.y+K.sill,e.z+K.df/2-.5,DK)}}
  if(K.roof<9){bx(K.hw*2,.05,K.df+1.2,0,e.y+K.roof,e.z+K.df/2-.4,BG);
    for(const s of[-1,1])b.add(new THREE.BoxGeometry(.09,1,.09),along(V3(s*K.hw*.94,py+K.H/2+.14,pz+.02),V3(s*K.hw*.82,e.y+K.roof,pz-.26)),DK);
    if(K.pill)b.add(new THREE.BoxGeometry(.07,1,.07),along(V3(0,py+K.H/2+.14,pz+.05),V3(0,e.y+K.roof,pz-.2)),DK);
    for(const s of[-1,1])b.add(new THREE.BoxGeometry(.07,1,.07),along(V3(s*K.hw*.97,e.y+K.sill,e.z+.15),V3(s*K.hw*.9,e.y+K.roof,e.z+.1)),DK)}
  if(K.ped){const pt=py-.3;bx(.36,pt-(e.y+K.fl),.9,0,(pt+e.y+K.fl)/2,e.z+.45,DK);for(const s of[-1,1]){bx(.03,.12,.03,s*.06,pt+.06,e.z+.55,C('#9aa0a6'));bx(.06,.035,.06,s*.06,pt+.13,e.z+.55,C('#c9ccd0'))}}
  if(K.over)bx(K.hw*1.1,.05,.7,0,e.y+K.roof-.05,e.z+.25,DK2,.15);
  if(K.seat2){bx(.55,.12,.55,-e.x,e.y-.75,e.z-.05,C('#3a3f45'));bx(.55,.8,.12,-e.x,e.y-.32,e.z-.36,C('#3a3f45'))}
  if(K.yoke)for(const s of[-1,1]){const x=s*.33;b.add(new THREE.CylinderGeometry(.02,.02,.35,8),MX(x,py-.05,pz-.2,PI/2),DK);bx(.28,.035,.035,x,py-.02,pz-.36,DK2);for(const t of[-1,1])bx(.035,.12,.035,x+t*.13,py+.03,pz-.36,DK2)}
  if(e.x>.2&&kk==='liner'){bx(.04,.035,.18,e.x,py-.02,pz-.42,DK2);for(const t of[-1,1])bx(.035,.1,.035,e.x+t*.11,py+.02,pz-.42,DK2)}
  if(K.stick){b.add(new THREE.CylinderGeometry(.018,.025,.5,8),MX(e.x+(kk==='jet'?.18:0),e.y-.72,e.z+.32,-.25),DK2);bx(.05,.1,.05,e.x+(kk==='jet'?.18:0),e.y-.45,e.z+.38,DK2);if(kk==='jet'){bx(.08,.12,.2,e.x-.33,e.y-.5,e.z+.12,DK2)}}
  if(K.cons)for(const s of[-1,1])bx(.18,.08,.8,e.x+s*.36,e.y-.52,e.z+.18,DK);
  if(K.wheel){const w=new THREE.TorusGeometry(.2,.022,8,24);w.rotateX(-.4);w.translate(e.x,py+.06,pz-.25);b.add(w,null,DK2);bx(.4,.03,.03,e.x,py+.06,pz-.25,DK2);bx(.05,.05,.25,e.x+.35,py+.05,pz-.2,C('#d33'))}
  const m=new THREE.Mesh(b.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.15,emissive:C('#2c2f33'),emissiveIntensity:.8}));m.castShadow=false;m.receiveShadow=true;G.add(m);
  // switch panels with lit buttons
  const sw=cv=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#2a2e33';g.fillRect(0,0,256,128);for(let i=0;i<70;i++){g.fillStyle=Math.random()<.3?['#ffd27a','#7dff9a','#7ad0ff','#ff7a6a'][Math.floor(Math.random()*4)]:'#55595e';g.fillRect(8+Math.floor(Math.random()*24)*10,8+Math.floor(Math.random()*11)*10,6,4)}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};
  if(K.over){const p=new THREE.Mesh(new THREE.PlaneGeometry(K.hw*1.05,.66),new THREE.MeshBasicMaterial({map:sw()}));p.position.set(0,e.y+K.roof-.08,e.z+.25);p.rotation.set(PI/2-.15,0,0);G.add(p)}
  if(K.ped){const p=new THREE.Mesh(new THREE.PlaneGeometry(.34,.85),new THREE.MeshBasicMaterial({map:sw()}));p.position.set(0,py-.295,e.z+.45);p.rotation.x=-PI/2;G.add(p)}
  // live instruments
  const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*K.H/K.W);const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=8;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(K.W,K.H),new THREE.MeshBasicMaterial({map:tex}));scr.position.set(0,py,pz-.035);scr.rotation.set(.25,PI,0);G.add(scr);
  const F={G,k:K,g:c.getContext('2d'),tex,t:0};
  if(K.hud){const hc=document.createElement('canvas');hc.width=hc.height=256;F.hg=hc.getContext('2d');F.htex=new THREE.CanvasTexture(hc);F.hud=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:F.htex,transparent:true,depthWrite:false}));
    F.hud.position.set(e.x,e.y-.01,e.z+.5);F.hud.rotation.y=PI;G.add(F.hud);const fr=new GB();fr.add(new THREE.BoxGeometry(.22,.012,.04),MX(e.x,e.y-.115,e.z+.5),DK2);fr.add(new THREE.BoxGeometry(.006,.1,.006),MX(e.x-.105,e.y-.07,e.z+.5),DK2);fr.add(new THREE.BoxGeometry(.006,.1,.006),MX(e.x+.105,e.y-.07,e.z+.5),DK2);G.add(new THREE.Mesh(fr.geo(),MAT.dark))}
  G.visible=false;V.m.G.add(G);return F}
// while you sit inside, hide the opaque parts of your own aircraft that enclose the eye (fuselage, cabin, interior); the cockpit shell replaces them. Canopies (transparent) stay.
const _fb=new THREE.Box3(),_fw=V3(0,0,0);
function skinSides(V,inside){if(!inside){for(const o of V.fpHid||[])o.visible=true;V.fpHid=null;return}
  V.m.G.updateMatrixWorld(true);_fw.copy(fpEye(V)).applyMatrix4(V.m.G.matrixWorld);const hid=[];
  V.m.G.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry||!o.geometry.attributes.position)return;let p=o;while(p){if(p===V.m.pil||(V.fp&&p===V.fp.G)||p.userData.wcck)return;p=p.parent}if(o.material&&o.material.transparent)return;
    _fb.setFromObject(o);_fb.expandByScalar(.05);if(_fb.containsPoint(_fw)){o.visible=false;hid.push(o)}});V.fpHid=hid}
const _fq=new THREE.Quaternion(),_fq2=new THREE.Quaternion(),_fe=new THREE.Euler(0,0,0,'YXZ'),_fv=V3(0,0,0);
function fpOff(V){if(!V||!V.fpOn)return;V.fpOn=false;if(V.fp)V.fp.G.visible=false;skinSides(V,false);V.m.pil.traverse(o=>{if(o.isMesh)o.visible=true});if(camera.near!==.25){camera.near=.25;camera.updateProjectionMatrix()}}
function fpCam(dt,moved){const V=player.veh;if(!V.fp)V.fp=buildCk(V);const F=V.fp,e=fpEye(V);
  if(!V.fpOn){V.fpOn=true;F.G.visible=true;skinSides(V,true);V.m.pil.traverse(o=>{if(o.isMesh)o.visible=o.position.distanceTo(e)>.55});V.fpY=0;V.fpP=0;V._cy=camYaw;V._cp=camPitch}
  V.fpY=cl((V.fpY||0)+wrap(camYaw-V._cy),-2.6,2.6);V.fpP=cl((V.fpP||0)+(camPitch-V._cp),-1.1,1.0);V._cy=camYaw;V._cp=camPitch;
  if(moved>1.6){V.fpY*=Math.exp(-dt*2.2);V.fpP*=Math.exp(-dt*2.2)}
  F.t-=dt;if(F.t<=0){F.t=1/12;drawInst(V,F)}
  V.m.G.updateMatrixWorld(true);_fv.copy(e).applyMatrix4(V.m.G.matrixWorld);
  _fq.copy(V.m.G.quaternion);_fq2.setFromEuler(_fe.set(V.fpP-.13,PI+V.fpY,0,'YXZ'));_fq.multiply(_fq2);
  const sh=V.dead?0:(V.onG&&(V.spd||0)>8?.0015:0)+(V.kind==='jet'&&V.thr>.92&&V.eng?.002:0);
  camera.position.copy(_fv).add(_fv.set((Math.random()-.5)*sh,(Math.random()-.5)*sh,(Math.random()-.5)*sh));camera.quaternion.copy(_fq);camera.up.set(0,1,0);
  const fov=V.kind==='jet'?70:74;if(Math.abs(camera.fov-fov)>.1||camera.near!==.05){camera.fov=fov;camera.near=.05;camera.updateProjectionMatrix()}}
