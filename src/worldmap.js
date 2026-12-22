/* ---------- v42: whole-world map (terrain sampled from groundY, hill-shaded) with zoom / pan, also under the minimap ---------- */
const WM=(function(){
  const X0=-2700,X1=5600,Z0=-9800,Z1=1300,R=window.__LITE||window.__ULTRA?10:5,W=Math.ceil((X1-X0)/R),H=Math.ceil((Z1-Z0)/R);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),img=g.createImageData(W,H),D=img.data,prev=new Float32Array(W);
  let row=0,ready=false,busy=false;
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  // v132: GovMap street-map palette (window.__GMC, core/36): flat cream land, pale blue sea, faint relief only
  const C_=window.__GMC,SEA=hex(C_.sea),SHAL=hex(C_.shal),SAND=hex(C_.sand),FLAT=hex(C_.land),ROAD=hex(C_.hwy),RAIL=hex('#a39f99'),DECK=hex(C_.deck),BASE=hex(C_.deck),
        LOW=hex(C_.land),MID=hex('#ecebdf'),HIGH=hex('#e8e3d8'),DLOW=hex(C_.land),DHIGH=hex('#ebe4d6');
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  function colAt(x,z,y,yl,yu){
    if(!(y>-.3))return y>-6?mix(SHAL,SEA,(-.3-y)/5.7):SEA;
    const my=milY(x,z);if(my!==null&&my>-.3)return x>-1500&&z>700?DECK:BASE;
    if(x>850&&x<1185&&hwyY(x,z)!==null)return x>1066&&x<1082||x>1158&&x<1172?RAIL:ROAD;
    let c;if(y<.1)c=SAND;else if(y<.4)c=FLAT;
    else if(z>3000){c=mix(DLOW,DHIGH,Math.min(1,y/80))}
    else c=y<25?mix(LOW,MID,y/25):mix(MID,HIGH,Math.min(1,(y-25)/60));
    const sh=1+Math.max(-.07,Math.min(.07,((y-yl)+(y-yu))*.02/R*5));return[c[0]*sh,c[1]*sh,c[2]*sh]}
  const LOWDEV=!!(window.__LITE||window.__ULTRA||(window.matchMedia&&matchMedia('(pointer:coarse)').matches));
  function step(){if(ready)return;const open=game.mode==='map';
    // phones only draw the world while the map is open (the game is paused then), so it never costs frames while playing
    if(LOWDEV&&!open){setTimeout(step,400);return}
    const t0=performance.now(),budget=open?28:4;const r0=row;
    try{while(row<H&&performance.now()-t0<budget){const z=Z0+(row+.5)*R;let yl=null;
      for(let i=0;i<W;i++){const x=X0+(i+.5)*R;let y=groundY(x,z);if(!(y>-50))y=-50;const yu=row?prev[i]:y,ll=yl===null?y:yl;const c=colAt(x,z,y,ll,yu);prev[i]=y;yl=y;
        const o=(row*W+i)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}row++}
      g.putImageData(img,0,0,0,r0,W,row-r0)}catch(e){ready=true;return}
    if(row>=H){ready=true;try{if(window.__LIFE)__LIFE.mapDraw(g,X0,Z0,R)}catch(e){}try{if(window.__EYC)__EYC.mapDraw(g,X0,Z0,R)}catch(e){}try{g.strokeStyle=C_.bldE;g.lineWidth=.6;for(const b of boxes){if(b.h<2||b.y0>40&&b.h<4)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;if(Math.abs(cx)<MR&&Math.abs(cz)<MR)continue;if(cx<X0||cx>X1||cz<Z0||cz>Z1)continue;
        const x=(b.x0-X0)/R,y=(b.z0-Z0)/R,w=Math.max(1,(b.x1-b.x0)/R),h=Math.max(1,(b.z1-b.z0)/R);g.fillStyle=b.h>30?C_.bldT:C_.bld;g.fillRect(x,y,w,h);if(w>3&&h>3)g.strokeRect(x,y,w,h)}}catch(e){}return}setTimeout(step,open?16:40)}
  function start(){if(busy)return;busy=true;setTimeout(step,2500)}
  // labels: [name, x, z, minimum zoom (px per m) to show]
  const LAB=[...(window.__WLAB||[]),['תל אביב',0,-60,0],['אי הצפון',0,-700,.18],['נתב״ג',319,-40,.18],['אבן יהודה',1900,-5600,0],['נתניה',-560,-7780,0],['הרצליה',-80,-1720,0],['רעננה',1300,-1720,0],['כפר סבא',3080,-1720,0],['נושאת המטוסים',-1200,850,0],['בסיס נבטים',-1900,-1140,0],
    ['כביש 2',-300,-3600,.09],['כביש 4',1500,-960,.09],['הים התיכון',-1700,-4500,0],['האי הירוק',0,600,.18],['רמת גן',500,-500,.3],['פתח תקווה',760,-500,.3]];
  const V={cx:0,cz:0,s:.1};let fitS=.1;
  function fit(){fitS=Math.min(880/(X1-X0),880/(Z1-Z0));V.s=fitS;V.cx=(X0+X1)/2;V.cz=(Z0+Z1)/2}
  function clampV(){V.s=Math.max(fitS*.9,Math.min(4,V.s));V.cx=Math.max(X0,Math.min(X1,V.cx));V.cz=Math.max(Z0,Math.min(Z1,V.cz))}
  function draw(){const c=$('bigmap'),q=c.getContext('2d'),s=V.s,ox=450-V.cx*s,oz=450-V.cz*s;q.setTransform(1,0,0,1,0,0);q.fillStyle=C_.sea;q.fillRect(0,0,900,900);
    q.setTransform(s,0,0,s,ox,oz);q.imageSmoothingEnabled=true;q.drawImage(cv,X0,Z0,W*R,H*R);try{const E=window.__EYC&&__EYC.mapImg();if(E)q.drawImage(E.c,E.x,E.z,E.w,E.h)}catch(e){}if(typeof drawMapOnce==='function')drawMapOnce();q.drawImage(mapBase,-MR,-MR,MR*2,MR*2);
    const t=target()||(offer()?offer().pos:null);if(t&&Math.abs(t.x)<MR&&Math.abs(t.z)<MR){q.strokeStyle='#ff9d3c';q.lineWidth=Math.max(3/s,2);q.lineJoin='round';q.beginPath();route(t).forEach((p,k)=>k?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.stroke()}
    q.setTransform(1,0,0,1,0,0);const SX=x=>x*s+ox,SZ=z=>z*s+oz;
    if(!ready){q.fillStyle='rgba(0,0,0,.45)';q.fillRect(330,10,240,30);q.fillStyle='#fff';q.font='600 15px system-ui,sans-serif';q.textAlign='center';q.fillText('משרטטים את העולם… '+Math.round(row/H*100)+'%',450,31)}
    q.textAlign='center';q.lineJoin='round';
    for(const L of LAB){if(s<L[3])continue;const x=SX(L[1]),y=SZ(L[2]);if(x<-60||x>960||y<-20||y>920)continue;const big=L[3]===0;q.font=(big?'700 ':'600 ')+(big?17:13)+'px system-ui,sans-serif';q.lineWidth=4;q.strokeStyle='rgba(255,255,255,.92)';q.strokeText(L[0],x,y);q.fillStyle=L[0].startsWith('כביש')?'#a85a12':C_.txt;q.fillText(L[0],x,y)}
    streets(q,s,SX,SZ);
    if(s<.35){const x=SX(3420),y=SZ(-700);q.fillStyle='#d23b3b';q.strokeStyle='#fff';q.lineWidth=2.5;q.beginPath();q.arc(x,y-22,11,PI,0);q.lineTo(x,y);q.closePath();q.fill();q.stroke();q.fillStyle='#fff';q.beginPath();q.arc(x,y-22,4,0,7);q.fill()}const br=Math.max(4,Math.min(9,s*14));
    for(const b of blips()){const x=SX(b[0]),y=SZ(b[1]);if(x<-10||x>910||y<-10||y>910)continue;const r=br*(b[3]?1.25:1);q.fillStyle='#10262e';q.beginPath();q.arc(x,y,r+2,0,7);q.fill();q.fillStyle=b[2];q.beginPath();q.arc(x,y,r,0,7);q.fill()}
    const h=player.car?player.car.h:player.hum.h;const px=SX(focus.x),py=SZ(focus.z);q.save();q.translate(Math.max(14,Math.min(886,px)),Math.max(14,Math.min(886,py)));q.rotate(PI-h);q.fillStyle='rgba(26,115,232,.18)';q.beginPath();q.arc(0,0,26,0,7);q.fill();q.fillStyle='#fff';q.beginPath();q.moveTo(0,-20);q.lineTo(15,16);q.lineTo(0,9);q.lineTo(-15,16);q.fill();q.fillStyle='#1a73e8';q.beginPath();q.moveTo(0,-14);q.lineTo(10,11);q.lineTo(0,6);q.lineTo(-10,11);q.fill();q.restore();
    // scale bar + north arrow
    let m=1000;while(m*s>220)m/=2;while(m*s<70)m*=2;q.fillStyle='rgba(255,255,255,.85)';q.fillRect(14,860,m*s+20,28);q.fillStyle=C_.txt;q.fillRect(24,878,m*s,4);q.font='600 12px system-ui,sans-serif';q.textAlign='left';q.fillText(m>=1000?(m/1000)+' ק״מ':Math.round(m)+' מ׳',26,873);
    q.textAlign='center';q.font='700 16px system-ui,sans-serif';q.fillStyle=C_.txt;q.strokeStyle='rgba(255,255,255,.92)';q.lineWidth=4;q.strokeText('צ',876,30);q.fillText('צ',876,30);q.beginPath();q.moveTo(876,36);q.lineTo(870,50);q.lineTo(882,50);q.fill()}
  let STL=null;
  function stl(){if(STL)return STL;const L=[],put=(n,P,main)=>{if(!n||n==='אבן יהודה'||!P||P.length<2)return;let len=0;for(let i=1;i<P.length;i++)len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(len<70)return;
      const k=Math.max(1,Math.round(len/520));for(let j=0;j<k;j++){let t=len*(j+.5)/k;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(t<=d||i===P.length-1){const f=d?Math.min(1,t/d):0;let an=Math.atan2(b[1]-a[1],b[0]-a[0]);if(an>PI/2)an-=PI;if(an<-PI/2)an+=PI;
        const x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;if(!L.some(q=>q[0]===n&&Math.hypot(q[1]-x,q[2]-z)<260))L.push([n,x,z,an,main]);break}t-=d}}};
    try{for(const R of(window.__EYR||[]))put(R.n,R.P,R.w>=10)}catch(e){}if(window.__EYR)STL=L;return L}
  function streets(q,s,SX,SZ){if(s<.55)return;const L=stl();q.save();q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';
    for(const l of L){if(!l[4]&&s<1)continue;const x=SX(l[1]),y=SZ(l[2]);if(x<-40||x>940||y<-20||y>920)continue;q.setTransform(1,0,0,1,x,y);q.rotate(l[3]);q.font=(l[4]?'700 ':'600 ')+(s>1.6?13:11)+'px system-ui,sans-serif';
      q.lineWidth=3.5;q.strokeStyle='rgba(255,255,255,.95)';q.strokeText(l[0],0,0);q.fillStyle='#57524b';q.fillText(l[0],0,0)}q.restore()}
  let raf=0;const redraw=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(game.mode==='map')draw()})};
  function zoomAt(f,px,py){const wx=V.cx+(px-450)/V.s,wz=V.cz+(py-450)/V.s;V.s*=f;clampV();V.cx=wx-(px-450)/V.s;V.cz=wz-(py-450)/V.s;clampV();redraw()}
  // v97: tap (or click without dragging) anywhere on the big map = instant teleport there, on foot or with your car
  function teleport(wx,wz){if(!(wx>=-2700&&wx<=5600&&wz>=-9800&&wz<=1300))return;
    try{const I=window.__INT;if(I&&I.on)I.exit()}catch(e){}
    try{if(player.veh&&window.__veh&&__veh.exit)__veh.exit(player.veh,true)}catch(e){}
    // v136: land on a free spot: not inside a building, wall or tree trunk; with a car on the nearest asphalt (spiral search up to 90 m)
    {const car=!!player.car,R=car?2.4:.6,TR=window.__TRS||[],PV=window.__PAVE;
      const near=TR.filter(t=>Math.abs(t.x-wx)<100&&Math.abs(t.z-wz)<100);
      const free=(x,z)=>{if(car&&PV&&(x>150&&x<3650&&z>-8750&&z<-2350)&&!(PV(x,z)&1))return false;const y=groundY(x,z);if(!(y>-1))return false;pushOut(x,z,R,y+.2);if(PO.hit)return false;for(const t of near){const dx=t.x-x,dz=t.z-z;if(dx*dx+dz*dz<(R+1.2)**2)return false}return true};
      let ok=free(wx,wz);if(!ok)for(let r=1.5;r<=90&&!ok;r+=1.5){const n=Math.max(8,Math.round(r*4));for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=wx+Math.cos(a)*r,z=wz+Math.sin(a)*r;if(free(x,z)){wx=x;wz=z;ok=true;break}}}}
    const y=groundY(wx,wz),c=player.car;
    if(c){c.x=wx;c.z=wz;c.y=y+.4;c.vx=c.vz=c.vy=0;c.vf=0;c.air=0;c.onG=true}
    else{const h=player.hum;h.x=wx;h.z=wz;h.y=y+.05;h.vx=h.vz=h.vy=0;h.onG=true;h.down=0;h.hide=false;if('swim'in h)h.swim=false}
    syncFocus();try{closeMap()}catch(e){}try{sfx('pick')}catch(e){}try{toast('📍 שוגרתם','',1.6)}catch(e){}}
  window.__wcTP=teleport;
  function bind(){const c=$('bigmap');c.style.touchAction='none';c.style.cursor='grab';const pts=new Map();let pinch=0,tap=null;
    const loc=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*900/r.width,(e.clientY-r.top)*900/r.height]};
    c.addEventListener('wheel',e=>{e.preventDefault();const p=loc(e);zoomAt(Math.exp(-e.deltaY*.0015),p[0],p[1])},{passive:false});
    c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,loc(e));if(pts.size===1){const p=loc(e);tap={x:p[0],y:p[1],t:performance.now(),m:0}}else tap=null;if(pts.size===2){const a=[...pts.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
    c.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=loc(e),o=pts.get(e.pointerId);
      if(pts.size===1){V.cx-=(p[0]-o[0])/V.s;V.cz-=(p[1]-o[1])/V.s;clampV();redraw()}
      else if(pts.size===2){pts.set(e.pointerId,p);const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch>0)zoomAt(d/pinch,(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2);pinch=d;return}
      if(tap)tap.m=Math.max(tap.m,Math.hypot(p[0]-tap.x,p[1]-tap.y));pts.set(e.pointerId,p)});
    const up=e=>{const t=tap;if(e.type==='pointerup'&&t&&pts.size===1&&t.m<9&&performance.now()-t.t<600)teleport(V.cx+(t.x-450)/V.s,V.cz+(t.y-450)/V.s);tap=null;pts.delete(e.pointerId);pinch=0};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    const bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;justify-content:center;margin:2px 0';
    for(const[l,f]of[['+',()=>zoomAt(1.6,450,450)],['−',()=>zoomAt(1/1.6,450,450)],['כל העולם',()=>{fit();redraw()}],['אבן יהודה',()=>{V.s=Math.max(V.s,.32);V.cx=3330;V.cz=-760;clampV();redraw()}],['איפה אני',()=>{V.s=Math.max(V.s,.6);V.cx=focus.x;V.cz=focus.z;clampV();redraw()}]]){
      const b=document.createElement('button');b.textContent=l;b.style.cssText='font:700 16px system-ui,sans-serif;min-width:44px;padding:6px 12px;border-radius:10px;border:0;background:rgba(243,245,241,.9);color:#10262e;cursor:pointer';b.onclick=e=>{e.stopPropagation();f()};bar.appendChild(b)}
    {const hn=document.createElement('span');hn.textContent='📍 לחיצה על המפה = שיגור למקום';hn.style.cssText='font:600 14px system-ui,sans-serif;color:#fff;align-self:center;text-shadow:0 1px 3px #000;margin-inline-start:6px';bar.appendChild(hn)}
    c.parentNode.insertBefore(bar,c.nextSibling)}
  // live refresh while the map is open (moving blips) and while the world is still being drawn
  setInterval(()=>{if(game.mode==='map')redraw()},500);
  try{bind()}catch(e){}fit();start();
  return{open(){fit();draw()},draw,LAB,stl,teleport,mini(q){if(row>0)q.drawImage(cv,X0,Z0,W*R,H*R)