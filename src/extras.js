/* ================= v39 extras: side jobs in Haifa/Eilat, highways + trains, airport life, settings, progress transfer, games with friends ================= */
const EXTRA=(()=>{
  const EXTRA_P={};
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
  // ---------------------------------------------------------------- highway + railway decks (ground comes from hwyY in groundY)
  if(0){const deck=[],top=[],bal=[],mk=[];const CON=C('#b9b4a8'),SAND=C('#8f8574'),WH=C('#f4f4ef');
    const box=(L,x0,x1,y0,y1,z0,z1,c)=>L.push({g:new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m:T_((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),c});
    for(const r of HWYR)box(deck,r[0],r[1],-6,.13,r[2],r[3],CON);
    function GB(){this.p=[];this.c=[];this.u=[];this.i=[]}GB.prototype.v=function(x,y,z,c,u,v){this.p.push(x,y,z);this.c.push(c.r,c.g,c.b);this.u.push(u||0,v||0)};
    GB.prototype.geo=function(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setIndex(this.i);g.computeVertexNormals();return g};
    const road=new GB(),quad=(x0,x1,z0,z1,y,c,G)=>{const o=G.p.length/3;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=a?x1:x0,z=b?z1:z0;G.v(x,y,z,c,x/10,z/10)}G.i.push(o,o+2,o+1,o+1,o+2,o+3)};
    // asphalt (road part of each rect), ballast for the rail strips, white edge/centre lines
    const roads=[[855,1068,-608,-592],[1052,1068,-2998,-592],[940,1068,-2998,-2982],[855,1158,592,608],[1142,1158,592,3858],[952,1158,3842,3858],[952,968,3842,3910]];
    for(const r of roads)quad(r[0],r[1],r[2],r[3],.155,WH,road);
    {const rm=typeof roadMat!=='undefined'?roadMat:vc({roughness:.9,color:C('#55585c')});const o=new THREE.Mesh(road.geo(),rm);o.receiveShadow=true;scene.add(o)}
    const rails=[[1074,-2985,-600],[1164,600,3845]];
    for(const[x,z0,z1]of rails){box(bal,x-2.2,x+2.2,.13,.3,z0,z1,SAND);for(const s of[-.72,.72])box(mk,x+s-.04,x+s+.04,.3,.46,z0,z1,C('#6b6e72'))}
    const sleep=new THREE.BoxGeometry(2.6,.12,.25);let n=0;for(const[,z0,z1]of rails)n+=Math.floor((z1-z0)/.75);const SI=new THREE.InstancedMesh(sleep,vc({roughness:.9}),n);let k=0;const M4=new THREE.Matrix4();
    for(const[x,z0,z1]of rails)for(let z=z0;z<z1-.5;z+=.75){M4.makeTranslation(x,.31,z);SI.setMatrixAt(k++,M4)}SI.count=k;SI.instanceColor=null;SI.material.color=C('#5a4a3a');SI.frustumCulled=false;scene.add(SI);EXTRA_P.SI=SI;
    // dashed centre lines and edge lines
    const dl=(x0,z0,x1,z1,dash)=>{const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L;for(let s=0;s<L-1;s+=dash?9:L){const e=Math.min(L,s+(dash?4.5:L));const ax=x0+ux*s,az=z0+uz*s,bx=x0+ux*e,bz=z0+uz*e;
        box(mk,Math.min(ax,bx)-(uz?0.08:0),Math.max(ax,bx)+(uz?0.08:0),.156,.17,Math.min(az,bz)-(ux?0.08:0),Math.max(az,bz)+(ux?0.08:0),WH)}};
    dl(870,-600,1060,-600,1);dl(1060,-610,1060,-2980,1);dl(950,-2990,1050,-2990,1);dl(870,600,1150,600,1);dl(1150,610,1150,3845,1);dl(965,3850,1140,3850,1);
    dl(1052.6,-2980,1052.6,-610,0);dl(1067.4,-2980,1067.4,-610,0);dl(1142.6,610,1142.6,3840,0);dl(1157.4,610,1157.4,3840,0);
    // guard rails: outer edges and between road and rail, open at the stations
    const rail=(x,z0,z1)=>{box(deck,x-.12,x+.12,.15,1.05,z0,z1,C('#c9ccd0'));solidBox(x,(z0+z1)/2,.3,z1-z0,1.1)};
    rail(1052,-2935,-1512);rail(1052,-1488,-690);rail(1068,-2935,-1512);rail(1068,-1488,-690);rail(1142,690,1990);rail(1142,2014,3780);rail(1158,690,1990);rail(1158,2014,3780);rail(1081,-2935,-1512);rail(1081,-1488,-690);rail(1171,690,1990);rail(1171,2014,3780);
    // lamps every 60 m
    for(let z=-2900;z<-700;z+=60){box(deck,1051.7,1051.9,.15,8,z-.1,z+.1,C('#5b6066'));box(deck,1051.8,1055,7.8,8,z-.15,z+.15,C('#5b6066'))}
    for(let z=760;z<3760;z+=60){box(deck,1141.7,1141.9,.15,8,z-.1,z+.1,C('#5b6066'));box(deck,1141.8,1145,7.8,8,z-.15,z+.15,C('#5b6066'))}
    // station platforms with a shelter and a sign
    const ST=[[1074,-650,'תחנת מרכז · קו חיפה'],[1074,-2965,'תחנת חיפה מרכז'],[1164,650,'תחנת מרכז · קו אילת'],[1164,3815,'תחנת אילת']];
    for(const[x,z,n]of ST){box(deck,x+2.4,x+7.5,.15,1.1,z-38,z+38,C('#d8d4ca'));box(deck,x+5.6,x+7.4,3.6,3.8,z-12,z+12,C('#e9ecef'));for(const s of[-10,0,10])box(deck,x+6.4,x+6.6,1.1,3.6,z+s-.1,z+s+.1,C('#7a8088'));
      const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#0b3d7a';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 44px Arial';g.textAlign='center';g.direction='rtl';g.fillText(n,256,62);
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const p=new THREE.Mesh(new THREE.PlaneGeometry(8,1.5),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));p.position.set(x+6.5,4.6,z);p.rotation.y=-PI/2;scene.add(p)}
    const dm=new THREE.Mesh(merge(deck),vc({roughness:.85}));dm.receiveShadow=dm.castShadow=true;scene.add(dm);
    const bm=new THREE.Mesh(merge(bal),vc({roughness:1}));bm.receiveShadow=true;scene.add(bm);const mm=new THREE.Mesh(merge(mk),vc({roughness:.5,metalness:.3}));scene.add(mm)}
  // ---------------------------------------------------------------- trains (double-deck, white/blue/red), one per line, shuttle between the two stations
  function trainModel(){const L=[];const W=C('#f4f5f2'),B=C('#123f82'),R=C('#c8202b'),G=C('#1c2329'),D=C('#30363c');
    for(let k=0;k<3;k++){const z=k*25.4;L.push({g:new THREE.BoxGeometry(3.1,4.3,24.6),m:T_(0,2.65,z),c:W},{g:new THREE.BoxGeometry(3.14,.5,24.6),m:T_(0,1.0,z),c:B},{g:new THREE.BoxGeometry(3.15,.16,24.6),m:T_(0,1.35,z),c:R},
      {g:new THREE.BoxGeometry(3.16,.85,22),m:T_(0,2.25,z),c:G},{g:new THREE.BoxGeometry(3.16,.85,22),m:T_(0,3.75,z),c:G},{g:new THREE.BoxGeometry(2.4,.7,20),m:T_(0,.55,z),c:D});
      for(const s of[-1,1])L.push({g:new THREE.BoxGeometry(3.18,2.1,1.3),m:T_(0,1.95,z+s*8.5),c:C('#e2b23a')})}
    L.push({g:new THREE.BoxGeometry(3.0,1.6,2),m:T_(0,3.4,-13.2),c:G});
    const m=new THREE.Mesh(merge(L),vc({roughness:.45,metalness:.15}));m.castShadow=true;return m}
  const TR=[];   // v71: the Haifa and Eilat lines are gone
  for(const t of TR){t.L=t.z1-t.z0;t.m=trainModel();scene.add(t.m);t.s=0}
  let ride=null;
  function trainStep(t,dt){const VMAX=42,A=1.4;if(t.wait>0){t.wait-=dt;t.v=0}else{const left=t.dir>0?t.L-t.s:t.s,brake=Math.sqrt(2*A*Math.max(0,left-1));t.v=Math.min(VMAX,t.v+A*dt,brake);
      t.s+=t.dir*t.v*dt;if(left<1.2){t.s=t.dir>0?t.L:0;t.dir=-t.dir;t.wait=22;t.v=0;if(ride&&ride.t===t){alight(t)}}}
    const z=t.z0+t.s-25.4;t.m.position.set(t.x,.46,z);t.m.rotation.y=0}
  const atStation=t=>t.wait>0;const trainZ=t=>t.z0+t.s;
  function board(t){const h=player.hum;ride={t,off:Math.min(30,Math.max(-30,h.z-trainZ(t)))};h.hide=true;toast('רכבת ישראל','נסיעה לתחנת '+t.name[t.s>t.L/2?0:1],2.6);sfx('pick')}
  function alight(t){const h=player.hum;h.hide=false;h.x=t.x+4.2;h.z=trainZ(t)+(t.s>t.L/2?-20:20);h.y=groundY(h.x,h.z);h.vx=h.vz=h.vy=0;ride=null;toast('הגעתם','תחנת '+t.name[t.s>t.L/2?1:0],2.4)}
  // ---------------------------------------------------------------- airport life: departure board, a landing and a departing airliner, a security queue
  const FLIGHTS=[['LY 1001','חיפה','B1'],['LY 3201','אילת','B2'],['IZ 211','אתונה','B3'],['6H 77','לרנקה','B4'],['LY 315','לונדון','B5'],['LY 1005','חיפה','B1'],['IZ 5','אילת','B2'],['LY 001','ניו יורק','B3']];
  const board_={};{const c=document.createElement('canvas');c.width=1024;c.height=420;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;board_.c=c;board_.t=t;board_.last=-1;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(9,3.7),new THREE.MeshBasicMaterial({map:t}));m.position.set(471.5,3.6,-14);m.rotation.y=PI/2;scene.add(m);
    const post=new THREE.Mesh(new THREE.BoxGeometry(.3,5.6,9.4),vc({roughness:.6}));post.position.set(471.3,2.8,-14);post.material.color=C('#2b3036');scene.add(post);solidBox(471.3,-14,.4,9.4,5.6)}
  function drawBoard(){const hr=Math.floor((game.hour||0)*4);if(hr===board_.last)return;board_.last=hr;const g=board_.c.getContext('2d');g.fillStyle='#0a0e14';g.fillRect(0,0,1024,420);
    g.fillStyle='#ffd54a';g.font='bold 38px Arial';g.textAlign='right';g.fillText('המראות · Departures',1000,48);g.font='bold 30px monospace';
    for(let i=0;i<7;i++){const f=FLIGHTS[(hr+i)%FLIGHTS.length],t=((game.hour||0)+.25+i*.35)%24,hh=String(Math.floor(t)).padStart(2,'0'),mm=String(Math.floor(t%1*60/5)*5).padStart(2,'0'),y=100+i*44;
      const st=i===0?'עלייה למטוס':i===1?'סגירת שער':i===5&&(hr%3===0)?'מתעכב':'בזמן';g.fillStyle=i%2?'#121822':'#0d131b';g.fillRect(16,y-32,992,42);
      g.textAlign='left';g.fillStyle='#fff';g.fillText(hh+':'+mm,24,y);g.fillText(f[0],140,y);g.textAlign='right';g.fillStyle='#e8f1ff';g.font='bold 32px Arial';g.fillText(f[1],620,y);g.font='bold 30px monospace';
      g.fillStyle='#ffd54a';g.fillText(f[2],720,y);g.fillStyle=st==='מתעכב'?'#ff6b5a':st==='בזמן'?'#7ee08a':'#ffd54a';g.font='bold 28px Arial';g.fillText(st,1000,y)}board_.t.needsUpdate=true}
  const PLN=window.__PLN=[];if(window.makeLinerStatic){for(const k of[0,1]){const m=makeLinerStatic(k,319,0,0);if(!m.G.parent)scene.add(m.G);PLN.push({m,ph:k*.5})}}
  function planeLife(dt){const T=84;for(const p of PLN){p.ph=(p.ph+dt/T)%1;const f=p.ph,G=p.m.G;let x=240,z=-440,y=0,h=0,pit=0,gt=0,vis=true,air=false;
      if(p===PLN[0]){ // lands on 12/30 from the north over the sea, gear coming down on the approach, rolls out south
        if(f<.4){const u=f/.4;z=-1900+u*915;y=Math.max(0,110*Math.pow(1-u,1.35));air=y>0;pit=.05+.04*Math.max(0,(u-.85)/.15);gt=u<.3?1-u/.3:0}
        else if(f<.62){const u=(f-.4)/.22;z=-985+(1-(1-u)*(1-u))*545;pit=.09*Math.max(0,1-u*5)}
        else{z=-440;vis=f<.72}}
      else{ // departs from 08/26 to the east: lines up, rolls, rotates, climbs out and folds the gear
        z=-371;h=PI/2;
        if(f<.12){x=40;vis=f>.015}
        else if(f<.34){const u=(f-.12)/.22;x=40+u*u*320;pit=u>.9?(u-.9)*1.2:0}
        else if(f<.66){const u=(f-.34)/.32;x=360+u*1700;y=330*(1-Math.pow(1-u,2.2));air=true;pit=.12+.06*Math.min(1,u*6);gt=Math.min(1,Math.max(0,(u-.04)/.16))}
        else{x=9999;vis=false}}
      G.position.set(x,y+(air?.13:groundY(Math.min(1990,x),Math.max(-1006,z))),z);G.rotation.set(-pit,h,0,'YXZ');G.visible=vis;try{GEAR.set(p.m,gt)}catch(e){}}}
  const QUEUE=[];function queue(){for(let i=0;i<9;i++){const h=newHuman(470+i*1.1,6,{state:'stand',keep:true,h:-PI/2});QUEUE.push(h)}
    const L=[];for(let i=0;i<6;i++)L.push({g:new THREE.CylinderGeometry(.04,.06,1,8),m:T_(469.5+i*2,.65,4.9),c:C('#b8bcc2')},{g:new THREE.CylinderGeometry(.04,.06,1,8),m:T_(469.5+i*2,.65,7.1),c:C('#b8bcc2')});
    L.push({g:new THREE.BoxGeometry(10,.06,.04),m:T_(474.5,1.05,4.9),c:C('#1f4fa0')},{g:new THREE.BoxGeometry(10,.06,.04),m:T_(474.5,1.05,7.1),c:C('#1f4fa0')});const m=new THREE.Mesh(merge(L),vc({roughness:.4,metalness:.5}));scene.add(m)}
  // ---------------------------------------------------------------- side jobs (Haifa, Eilat, the airport)
  // v71 side jobs on the new map: a delivery from the airport to מרכז קרסו, and a race round the Route 2 / Route 4 loop
  const KAR=()=>{const b=window.__EYC&&__EYC.BL[1115];return b?{x:b.door[0]+b.dn[0]*14,z:b.door[1]+b.dn[1]*14}:{x:2600,z:-5770}};
  const JOBS=[
    {t:'משלוח למרכז קרסו',who:'אבי, שליחויות',pos:{x:486,z:-30},pay:2500,intro:[['אבי','יש ארגז פרחים לחנות במרכז קרסו באבן יהודה. הטנדר מחכה ליד הטרמינל.'],['אבי','כביש 4 צפונה, ואל תשברו כלום.']],
      st:[{o:'היכנסו לטנדר',en:m=>{m.car=newCar('van',490,-40,0,{col:'#f2c230',keep:true})},tg:m=>m.car,done:m=>player.car===m.car,car:1},
          {o:'סעו למרכז קרסו באבן יהודה',en:m=>{m.timer=420},tg:()=>KAR(),r:6,done:m=>player.car===m.car&&near(KAR(),12)&&Math.abs(player.car.vf)<2,car:1}],
      fin:[['אבי','הפרחים הגיעו שלמים. החנות מרוצה!']]},
    {t:'מרוץ הטבעת של השרון',who:'דנה',pos:{x:500,z:-940},pay:4000,intro:[['דנה','כביש 2 עד נתניה, מסביב לצפון, ובחזרה בכביש 4 דרך אבן יהודה. 8 נקודות ביקורת.']],
      st:[{o:'היכנסו לרכב המרוץ',en:m=>{m.car=newCar('super',492,-950,PI,{col:'#ffb000',keep:true})},tg:m=>m.car,done:m=>player.car===m.car,car:1}]
        .concat([[-235,-2000],[-170,-4216],[-120,-7000],[700,-9290],[3580,-8722],[2368,-2382],[1400,-900],[480,-900]].map((p,i)=>({o:'נקודת ביקורת '+(i+1)+' מתוך 8',en:i===0?(m=>{m.timer=420}):null,tg:()=>({x:p[0],z:p[1]}),r:10,done:m=>player.car===m.car&&near({x:p[0],z:p[1]},16),car:1}))),
      fin:[['דנה','זמן מצוין! אתם מלכי השרון.']]}];
  const JMK=[];for(const j of JOBS){const m=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,9,24,1,true),new THREE.MeshBasicMaterial({color:0x3fd0ff,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));m.position.set(j.pos.x,groundY(j.pos.x,j.pos.z)+4.5,j.pos.z);scene.add(m);JMK.push(m)}
  function startJob(d){if(mission||taxi)return;mission={d,k:-1,s:-1,timer:0,txt:''};game.sub.length=0;d.intro.forEach(l=>subtitle(l[0],l[1]));toast(d.t,'עבודה צדדית · ₪'+d.pay.toLocaleString('en-US'),3);nextStage();
    const D=d;const chk=setInterval(()=>{if(mission&&mission.d===D)return;clearInterval(chk);if(D.pass&&player.stars)D.pass()},500)}
  function prompt(){if(ride){const t=ride.t;return atStation(t)?{k:'E',t:'ירידה מהרכבת',f:()=>alight(t)}:{t:'ברכבת · '+Math.round(t.v*3.6)+' קמ״ש'}}
    if(player.car||player.veh||mission||taxi)return null;
    for(const j of JOBS)if(near(j.pos,2.8))return player.stars?{t:'התחמקו מהמשטרה לפני עבודה'}:{k:'E',t:'עבודה: '+j.t,f:()=>startJob(j)};
    for(const t of TR){const h=player.hum;if(Math.abs(h.x-(t.x+3.6))<3.5&&Math.abs(h.z-trainZ(t))<37)return atStation(t)?{k:'E',t:'עלייה לרכבת לתחנת '+t.name[t.s>t.L/2?0:1],f:()=>board(t)}:{t:'הרכבת בתנועה'}}
    return null}
  // ---------------------------------------------------------------- unstuck (U / ⚙️): put the character back on the nearest safe sidewalk
  const SAFE=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++)SAFE.push([roadC(i)+10.2,roadC(j)+37]);
  SAFE.push([478,-30],[700,10],[482.5,-560],[482.5,560],[642.5,-560],[642.5,560],[802.5,-560],[802.5,560],[-1120,912],[-1550,-1290],[1923,-5499],[2261,-6073],[1743,-4800],[2440,-4489],[1497,-6805],[-547,-7608],[-893,-7700],[-60,-1700],[-410,-1950],[1220,-1767],[1060,-2000],[2920,-1767],[3080,-2000],[4000,-7180],[4100,-4380],[4890,-5545],[3050,-500],[1950,280]);
  let unT=0;function unstuck(){if(performance.now()-unT<3000){toast('','רגע…',1);return}unT=performance.now();
    if(ride)alight(ride.t);if(INT.on){INT.exit();toast('🔄 שוחררתם','',2);return}
    if(player.veh&&VEH.exit)VEH.exit(player.veh,true);if(player.car)exitCar(true);
    const h=player.hum,px=h.x,pz=h.z;let best=null,bd=1e18;for(const p of SAFE){const d=(p[0]-px)**2+(p[1]-pz)**2;if(d<bd&&groundY(p[0],p[1])>.05){bd=d;best=p}}
    if(!best)return;h.x=best[0];h.z=best[1];h.y=groundY(best[0],best[1])+.05;h.vx=h.vz=h.vy=0;h.onG=true;h.down=0;h.hide=false;if('swim'in h)h.swim=false;if('crouch'in h)h.crouch=false;
    syncFocus();sfx('pick');toast('🔄 הדמות שוחררה',Math.round(Math.sqrt(bd))>3?'הועברתם למדרכה הקרובה':'',2.2)}
  // ---------------------------------------------------------------- settings (O / ⚙️): graphics, look sensitivity, volume, vibration, progress transfer
  window.__SENS=+LS('wc-sens')||1;window.__VOL=LS('wc-vol')===null?1:+LS('wc-vol');window.__VIB=LS('wc-vib')!=='0';
  const VIBN={crash:60,explosion:180,pistol:18,smg:12,shotgun:40,punch:25,hurt:50};window.__VIBF=n=>{if(window.__VIB&&isTouch()&&navigator.vibrate&&VIBN[n])try{navigator.vibrate(VIBN[n])}catch(e){}};
  let SP=null;function settings(open){
    if(!SP){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;background:rgba(5,10,20,.6);font:600 15px system-ui,sans-serif;color:#fff;direction:rtl';
      const row='margin-top:12px;display:flex;align-items:center;gap:10px;justify-content:space-between',btn='padding:7px 12px;border-radius:9px;border:0;color:#fff;font:600 14px system-ui;background:#3b4a5c';
      d.innerHTML='<div style="background:#14202e;border-radius:16px;padding:18px 20px;width:min(420px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box"><div style="font-size:21px">⚙️ הגדרות</div>'+
        '<div style="'+row+'"><span>גרפיקה</span><select data-k="q" style="font:600 14px system-ui;padding:5px;border-radius:8px"><option value="">אוטומטי</option><option value="max">מקסימום — סופר-דגימה (מחשב/טלפון חזק)</option><option value="high">גבוהה<option value="med">בינונית (מחשב חלש / טלפון חזק)</option><option value="low">נמוכה (טלפון)</option><option value="ultra">נמוכה מאוד</option></select></div>'+
        '<button data-k="perf" style="'+btn+';width:100%;margin-top:10px;background:#2a6fdb">⚡ מהירות ואיכות תמונה (Tab)</button>'+
        '<div style="'+row+'"><span>מזג אוויר</span><select data-k="wx" style="font:600 14px system-ui;padding:5px;border-radius:8px"><option value="auto">לפי העונה והתאריך</option><option value="live">מזג אוויר אמיתי עכשיו</option><option value="clear">שמיים בהירים</option><option value="few">מעט עננים</option><option value="scattered">מעונן חלקית</option><option value="overcast">מעונן</option><option value="drizzle">טפטוף</option><option value="rain">גשם</option><option value="pour">גשם שוטף</option><option value="storm">סופת ברקים</option><option value="fog">ערפל</option><option value="sharav">שרב</option></select></div>'+
        '<div data-k="qn" style="font-size:12px;opacity:.7;margin-top:4px"></div>'+
        '<div style="'+row+'"><span>רגישות מבט</span><input data-k="s" type="range" min="0.4" max="2.2" step="0.1" style="width:55%"></div>'+
        '<div style="'+row+'"><span>עוצמת קול</span><input data-k="v" type="range" min="0" max="1" step="0.05" style="width:55%"></div>'+
        '<div style="'+row+'"><span>רטט (טלפון)</span><input data-k="vb" type="checkbox" style="width:22px;height:22px"></div>'+
        '<button data-k="unstuck" style="'+btn+';width:100%;margin-top:14px;background:#d98a1a">🔄 הדמות תקועה? שחררו אותה (U)</button><div style="margin-top:16px;font-size:16px">העברת התקדמות למכשיר אחר</div><div style="font-size:12px;opacity:.7">מעתיקים את הקוד כאן ומדביקים אותו במכשיר השני.</div>'+
        '<textarea data-k="code" rows="3" style="width:100%;box-sizing:border-box;margin-top:6px;font:12px monospace;direction:ltr;border-radius:8px"></textarea>'+
        '<div style="display:flex;gap:8px;margin-top:6px"><button data-k="exp" style="'+btn+';background:#2a6fdb">יצירת קוד והעתקה</button><button data-k="imp" style="'+btn+';background:#1f9d55">טעינת קוד</button></div><div data-k="msg" style="font-size:13px;margin-top:6px;min-height:18px"></div>'+
        '<button data-k="close" style="'+btn+';width:100%;margin-top:12px;background:#555">סגירה</button></div>';
      document.body.appendChild(d);SP=d;const q=k=>d.querySelector('[data-k="'+k+'"]');d.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape')settings(false)});
      q('q').onchange=()=>{LS('wc-quality',q('q').value);q('qn').textContent='יחול אחרי טעינה מחדש של המשחק.';const b=document.createElement('button');b.textContent='טעינה מחדש עכשיו';b.style.cssText=btn+';margin-top:6px;background:#2a6fdb';b.onclick=()=>{save();location.reload()};q('qn').appendChild(document.createElement('br'));q('qn').appendChild(b)};
      const wn=()=>{const n=WX.name(),L=WX.sel==='live';q('wxn').innerHTML='עכשיו באבן יהודה: '+n[1]+' '+n[0]+' · '+Math.round(L&&WX.live?WX.live.temp:WX.temp)+'°'+(L?(WX.live?' · ':WX.liveErr?' · אין חיבור לשירות, לפי התאריך · ':' · בודקים… ')+'<a href="https://open-meteo.com/" target="_blank" rel="noopener" style="color:inherit">Weather data by Open-Meteo.com (CC BY 4.0)</a>':'')};SP.wn=wn;WX.onLive=()=>{if(SP.wn)SP.wn()};
      q('wx').onchange=()=>{WX.set(q('wx').value);setTimeout(wn,900);wn()};
      q('s').oninput=()=>{window.__SENS=+q('s').value;LS('wc-sens',q('s').value)};
      q('v').oninput=()=>{window.__VOL=+q('v').value;LS('wc-vol',q('v').value);if(AU.master&&AU.on)AU.master.gain.value=.6*window.__VOL};
      q('vb').onchange=()=>{window.__VIB=q('vb').checked;LS('wc-vib',q('vb').checked?'1':'0');if(window.__VIB&&navigator.vibrate)try{navigator.vibrate(40)}catch(e){}};
      q('exp').onclick=()=>{save();const raw=LS(SAVE)||'';const code='WC1.'+btoa(unescape(encodeURIComponent(raw)));q('code').value=code;q('code').select&&q('code').select();try{navigator.clipboard.writeText(code).then(()=>{q('msg').textContent='הקוד הועתק ✓'}).catch(()=>{q('msg').textContent='סמנו והעתיקו את הקוד'})}catch(e){q('msg').textContent='סמנו והעתיקו את הקוד'}};
      q('imp').onclick=()=>{const v=q('code').value.trim();try{if(!v.startsWith('WC1.'))throw 0;const raw=decodeURIComponent(escape(atob(v.slice(4))));const o=JSON.parse(raw);if(typeof o.money!=='number'||!Array.isArray(o.found)||!o.ammo||!o.own)throw 0;
          LS(SAVE,raw);q('msg').textContent='נטען! המשחק נפתח מחדש…';setTimeout(()=>location.reload(),900)}catch(e){q('msg').textContent='הקוד לא תקין'}};
      q('close').onclick=()=>settings(false);q('perf').onclick=()=>{settings(false);if(game.mode==='play')PERF.open(true)};q('unstuck').onclick=()=>{settings(false);unstuck()};SP.q=q}
    const q=SP.q;q('q').value=LS('wc-quality')||'';q('wx').value=WX.sel;if(SP.wn)SP.wn();q('s').value=window.__SENS;q('v').value=window.__VOL;q('vb').checked=window.__VIB;q('msg').textContent='';
    SP.style.display=open?'flex':'none';if(open){SP.prev=game.mode;game.mode='world';clearInput();unlock()}else{if(game.mode==='world')game.mode=SP.prev==='world'?'play':(SP.prev||'play');canvas.focus();lock()}}
  {const b=document.createElement('div');b.className='tb';b.dataset.k='settings';b.style.cssText='left:50%;top:max(12px,env(safe-area-inset-top));width:44px;height:44px;margin-left:-74px;font-size:20px';b.textContent='⚙️';const T=$('touch');if(T)T.appendChild(b)}
  // touch pedals while driving
  {const T=$('touch');const mkp=(k,txt,key,css)=>{const b=document.createElement('div');b.className='tb wcpedal';b.dataset.k=k;b.textContent=txt;b.style.cssText=css+';display:none;border-radius:14px';if(T)T.appendChild(b);
      const on=e=>{e.stopPropagation();e.preventDefault();inp.k[key]=true;b.classList.add('on')},off=e=>{inp.k[key]=false;b.classList.remove('on')};
      b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);return b};
    EXTRA_P.gas=mkp('gas','גז','KeyW','right:max(20px,env(safe-area-inset-right));bottom:18px;width:64px;height:86px;background:rgba(31,157,85,.6)');
    EXTRA_P.brake=mkp('brake','בלם','KeyS','right:calc(max(20px,env(safe-area-inset-right)) + 76px);bottom:18px;width:64px;height:64px;background:rgba(200,32,43,.55)')}
  // ---------------------------------------------------------------- games with friends (state travels in presence, so viewers can play too)
  const FG={host:null,cur:null,me:{},cp:0,fin:0,caughtT:0,ended:{},startedFor:null};
  const nick=p=>'שחקן '+(parseInt(String(p).slice(-4),36)%900+100);const wcode=()=>(MP.S.code||'solo');
  const myScore=()=>+LS('wc-sc-'+wcode())||0;const addScore=n=>LS('wc-sc-'+wcode(),String(myScore()+n));
  const RC=RACE.filter((p,i)=>i%2===0).concat([RACE[0]]);
  function hostGame(t){const id=Math.random().toString(36).slice(2,8),now=performance.now();const ids=[MP.S.me||'me',...MP.S.R.keys()];
    FG.host={t,id,start:now+9000,end:now+9000+(t==='cops'?180000:300000),robber:t==='cops'?ids[Math.floor(Math.random()*ids.length)]:null,host:MP.S.me||'me'};toast(t==='race'?'🏁 מרוץ':'🚓 שוטרים וגנבים','מתחילים בעוד 9 שניות',3)}
  window.__wcG=()=>{const now=performance.now(),h=FG.host;return{h:h?{t:h.t,id:h.id,si:Math.round(h.start-now),ei:Math.round(h.end-now),r:h.robber,host:h.host}:null,me:FG.cur?{id:FG.cur.id,cp:FG.cp,fin:FG.fin,caught:FG.me.caught||0}:null,sc:myScore()}};
  function adopt(){const now=performance.now();let g=null;
    if(FG.host)g=Object.assign({},FG.host);else for(const r of MP.S.R.values()){const P=r.P&&r.P.g;if(P&&P.h&&P.h.ei>0){g={t:P.h.t,id:P.h.id,start:now+P.h.si,end:now+P.h.ei,robber:P.h.r,host:P.h.host};break}}
    if(g&&(!FG.cur||FG.cur.id!==g.id)){FG.adoptN=(FG.adoptN||0)+1;FG.adoptWhy=FG.cur?'id '+FG.cur.id+'->'+g.id:'null';const fresh=FG.lastId!==g.id;FG.lastId=g.id;FG.cur=g;if(!fresh)return FG.cur;FG.cp=0;FG.fin=0;FG.me={};FG.caughtT=0;FG.cd=4;FG.placed=false;
      toast(g.t==='race'?'🏁 מרוץ עם חברים':'🚓 שוטרים וגנבים',g.t==='cops'?((g.robber===(MP.S.me||'me'))?'אתם הגנבים! ברחו 3 דקות':'אתם השוטרים! תפסו את '+nick(g.robber)):'כולם לקו הזינוק',4)}
    if(FG.cur&&!g&&FG.cur.end<now)FG.cur=null;return FG.cur}
  function others(){return[...MP.S.R.entries()].map(([id,r])=>({id,x:r.h.x,z:r.h.z,g:r.P&&r.P.g||{}}))}
  function fgStep(dt){if(!MP.S.on)return;const g=adopt();if(!g)return;const now=performance.now(),me=MP.S.me||'me';
    if(g.t==='race'){const t0=(g.start-now)/1000;
      if(t0>0){if(t0<6&&FG.startedFor!==g.id){FG.startedFor=g.id;const ids=[me,...MP.S.R.keys()].sort(),slot=Math.max(0,ids.indexOf(me)),p=RC[0],q=RC[1],hd=Math.atan2(q[0]-p[0],q[1]-p[1]);
          const x=p[0]-Math.sin(hd)*(6+slot*7)+Math.cos(hd)*((slot%2)?2.2:-2.2),z=p[1]-Math.cos(hd)*(6+slot*7)-Math.sin(hd)*((slot%2)?2.2:-2.2);
          if(player.veh)VEH.exit&&VEH.exit(player.veh,true);if(player.car)exitCar(true);const c=newCar('sport',x,z,hd,{keep:true});enterCar(c);FG.car=c}
        const s=Math.ceil(t0);if(s<=3&&s!==FG.cd){FG.cd=s;toast(String(s),'',.9);sfx('click')}return}
      if(FG.cd>0){FG.cd=0;toast('צא!','',1.2);sfx('win')}
      if(!FG.fin&&FG.cp<RC.length&&near({x:RC[FG.cp][0],z:RC[FG.cp][1]},14)){FG.cp++;sfx('pick');if(FG.cp>=RC.length){FG.fin=Math.round((now-g.start)/100)/10;
        const done=others().filter(o=>o.g.me&&o.g.me.id===g.id&&o.g.me.fin).length;toast('סיימתם!','מקום '+(done+1)+' · '+FG.fin+' שניות',4);if(done===0)addScore(1)}}
      if(now>g.end&&FG.host&&FG.host.id===g.id)FG.host=null;return}
    if(g.t==='cops'){if(now<g.start)return;const robber=g.robber===me;
      if(robber&&!FG.me.caught){let close=false;for(const o of others())if(Math.hypot(o.x-player.hum.x,o.z-player.hum.z)<6)close=true;FG.caughtT=close?FG.caughtT+dt:0;
        if(FG.caughtT>1.5){FG.me.caught=1;toast('נתפסתם!','השוטרים ניצחו',4);sfx('fail')}}
      const rob=robber?null:others().find(o=>o.id===g.robber);const caught=robber?FG.me.caught:rob&&rob.g.me&&rob.g.me.caught;
      if(!FG.ended[g.id]&&(caught||now>g.end)){FG.ended[g.id]=1;if(caught&&!robber){addScore(1);toast('תפסתם את הגנב!','+1 ניצחון',4);sfx('win')}else if(!caught&&robber){addScore(1);toast('ברחתם!','+1 ניצחון',4);sfx('win')}else if(!caught)toast('הזמן נגמר','הגנב ברח',4);
        if(FG.host&&FG.host.id===g.id)FG.host=null;FG.cur=null}}}
  window.__wcTarget=()=>{const g=FG.cur;if(!g||!MP.S.on)return null;const now=performance.now();
    if(g.t==='race'&&now>g.start-6000&&!FG.fin&&FG.cp<RC.length){const p=RC[FG.cp];return{x:p[0],z:p[1],r:6}}
    if(g.t==='cops'&&now>g.start&&g.robber!==(MP.S.me||'me')){const o=others().find(o=>o.id===g.robber);if(o)return{x:o.x,z:o.z,r:3}}return null};
  function scoreboard(){const L=[[MP.S.me||'me',myScore(),'אתם']];for(const[id,r]of MP.S.R)L.push([id,(r.P&&r.P.g&&r.P.g.sc)||0,nick(id)]);return L.sort((a,b)=>b[1]-a[1])}
  // friends-panel additions: game buttons + scoreboard
  function panelHook(){const P=MP.S.panel;if(!P||P.wcg)return;P.wcg=1;const box=P.firstChild;const d=document.createElement('div');d.style.cssText='margin-top:14px;border-top:1px solid #2b3a4c;padding-top:10px';
    d.innerHTML='<div style="font-size:15px">משחקים עם החברים בעולם</div><div style="display:flex;gap:8px;margin-top:8px"><button data-g="race" style="flex:1;padding:8px;border-radius:9px;border:0;background:#d98a1a;color:#fff;font:700 15px system-ui">🏁 מרוץ</button><button data-g="cops" style="flex:1;padding:8px;border-radius:9px;border:0;background:#2a4fd6;color:#fff;font:700 15px system-ui">🚓 שוטרים וגנבים</button></div><div data-g="sb" style="margin-top:10px;font-size:13px;opacity:.9;line-height:1.5"></div>';
    box.insertBefore(d,box.querySelector('[data-k="home"]'));d.querySelectorAll('button[data-g]').forEach(b=>b.onclick=()=>{if(!MP.S.on){toast('','אין חיבור לעולם',1.6);return}if(FG.cur&&FG.cur.end>performance.now()){toast('','כבר יש משחק פעיל',1.6);return}hostGame(b.dataset.g);MP.panel(false)});
    P.wcsb=d.querySelector('[data-g="sb"]')}
  let sbT=0;{const _p=MP.panel;MP.panel=function(o){_p(o);if(o){panelHook();const P=MP.S.panel;if(P&&P.wcsb)P.wcsb.textContent='טבלת ניצחונות: '+scoreboard().map(s=>s[2]+' '+s[1]).join(' · ')}}}
  // ---------------------------------------------------------------- per-frame
  let inited=false;
  function update(dt){if(!inited){inited=true;queue()}
    for(const t of TR)trainStep(t,dt);
    if(ride){const t=ride.t,h=player.hum;h.x=t.x+.2;h.z=trainZ(t)+ride.off;h.y=2.0;h.vx=h.vz=h.vy=0;h.hide=true}
    planeLife(dt);if(EXTRA_P.SI)EXTRA_P.SI.visible=focus.x>980&&focus.x<1260;if(near({x:470,z:-14},260))drawBoard();
    for(let i=0;i<JMK.length;i++)JMK[i].visible=!mission&&!taxi&&near(JOBS[i].pos,400);
    const inCar_=!!player.car&&isTouch();if(EXTRA_P.gas&&EXTRA_P.inCar!==inCar_){EXTRA_P.inCar=inCar_;for(const b of[EXTRA_P.gas,EXTRA_P.brake])b.style.display=inCar_?'flex':'none';
      for(const k of['jump','run']){const e=document.querySelector('.tb[data-k="'+k+'"]');if(e)e.style.visibility=inCar_?'hidden':''}if(!inCar_){inp.k.KeyW=inp.k.KeyS=false}}
    if(MP.S.panel){panelHook();sbT-=dt;if(sbT<=0&&MP.S.panel.wcsb){sbT=.5;MP.S.panel.wcsb.textContent='טבלת ניצחונות: '+scoreboard().map(s=>s[2]+' '+s[1]).join(' · ')}}
    fgStep(dt)}
  return{update,prompt,settings,unstuck,JOBS,TR,FG,board:b=>board(b),get ride(){return ride}};
})();
window.__EXTRA=EXTRA;
