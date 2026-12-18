/* ---------- v42: whole-world map (terrain sampled from groundY, hill-shaded) with zoom / pan, also under the minimap ---------- */
const WM=(function(){
  const X0=-2700,X1=5600,Z0=-9800,Z1=1300,R=window.__LITE||window.__ULTRA?10:5,W=Math.ceil((X1-X0)/R),H=Math.ceil((Z1-Z0)/R);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),img=g.createImageData(W,H),D=img.data,prev=new Float32Array(W);
  let row=0,ready=false,busy=false;
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const SEA=hex('#2b8a9a'),SHAL=hex('#3ea3ae'),SAND=hex('#e3d2a4'),FLAT=hex('#d6d1c3'),ROAD=hex('#5d6166'),RAIL=hex('#86705a'),DECK=hex('#4e5358'),BASE=hex('#a39d8f'),
        LOW=hex('#b3b088'),MID=hex('#879663'),HIGH=hex('#9d927f'),DLOW=hex('#d6b07a'),DHIGH=hex('#a3643f');
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  function colAt(x,z,y,yl,yu){
    if(!(y>-.3))return y>-3?mix(SHAL,SEA,(-.3-y)/2.7):SEA;
    const my=milY(x,z);if(my!==null&&my>-.3)return x>-1500&&z>700?DECK:BASE;
    if(x>850&&x<1185&&hwyY(x,z)!==null)return x>1066&&x<1082||x>1158&&x<1172?RAIL:ROAD;
    let c;if(y<.1)c=SAND;else if(y<.4)c=FLAT;
    else if(z>3000){c=mix(DLOW,DHIGH,Math.min(1,y/80))}
    else c=y<25?mix(LOW,MID,y/25):mix(MID,HIGH,Math.min(1,(y-25)/60));
    const sh=1+Math.max(-.35,Math.min(.35,((y-yl)+(y-yu))*.06/R*5));return[c[0]*sh,c[1]*sh,c[2]*sh]}
  const LOWDEV=!!(window.__LITE||window.__ULTRA||(window.matchMedia&&matchMedia('(pointer:coarse)').matches));
  function step(){if(ready)return;const open=game.mode==='map';
    // phones only draw the world while the map is open (the game is paused then), so it never costs frames while playing
    if(LOWDEV&&!open){setTimeout(step,400);return}
    const t0=performance.now(),budget=open?28:4;const r0=row;
    try{while(row<H&&performance.now()-t0<budget){const z=Z0+(row+.5)*R;let yl=null;
      for(let i=0;i<W;i++){const x=X0+(i+.5)*R;let y=groundY(x,z);if(!(y>-50))y=-50;const yu=row?prev[i]:y,ll=yl===null?y:yl;const c=colAt(x,z,y,ll,yu);prev[i]=y;yl=y;
        const o=(row*W+i)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}row++}
      g.putImageData(img,0,0,0,r0,W,row-r0)}catch(e){ready=true;return}
    if(row>=H){ready=true;try{if(window.__LIFE)__LIFE.mapDraw(g,X0,Z0,R)}catch(e){}try{if(window.__EYC)__EYC.mapDraw(g,X0,Z0,R)}catch(e){}try{g.fillStyle='#f3f1ea';g.strokeStyle='rgba(60,80,90,.45)';g.lineWidth=.6;for(const b of boxes){if(b.h<2||b.y0>40&&b.h<4)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;if(Math.abs(cx)<MR&&Math.abs(cz)<MR)continue;if(cx<X0||cx>X1||cz<Z0||cz>Z1)continue;
        const x=(b.x0-X0)/R,y=(b.z0-Z0)/R,w=Math.max(1,(b.x1-b.x0)/R),h=Math.max(1,(b.z1-b.z0)/R);g.fillStyle=b.h>30?'#a9bdc8':'#f3f1ea';g.fillRect(x,y,w,h);if(w>3&&h>3)g.strokeRect(x,y,w,h)}}catch(e){}return}setTimeout(step,open?16:40)}
  function start(){if(busy)return;busy=true;setTimeout(step,2500)}
  // labels: [name, x, z, minimum zoom (px per m) to show]
  const LAB=[...(window.__WLAB||[]),['תל אביב',0,-60,0],['אי הצפון',0,-700,.18],['נתב״ג',319,-40,.18],['אבן יהודה',1900,-5600,0],['נתניה',-560,-7780,0],['הרצליה',-80,-1720,0],['רעננה',1300,-1720,0],['כפר סבא',3080,-1720,0],['נושאת המטוסים',-1200,850,0],['בסיס נבטים',-1900,-1140,0],
    ['כביש 2',-300,-3600,.09],['כביש 4',1500,-960,.09],['הים התיכון',-1700,-4500,0],['האי הירוק',0,600,.18],['רמת גן',500,-500,.3],['פתח תקווה',760,-500,.3]];
  const V={cx:0,cz:0,s:.1};let fitS=.1;
  function fit(){fitS=Math.min(880/(X1-X0),880/(Z1-Z0));V.s=fitS;V.cx=(X0+X1)/2;V.cz=(Z0+Z1)/2}
  function clampV(){V.s=Math.max(fitS*.9,Math.min(4,V.s));V.cx=Math.max(X0,Math.min(X1,V.cx));V.cz=Math.max(Z0,Math.min(Z1,V.cz))}
  function draw(){const c=$('bigmap'),q=c.getContext('2d'),s=V.s,ox=450-V.cx*s,oz=450-V.cz*s;q.setTransform(1,0,0,1,0,0);q.fillStyle='#2b8a9a';q.fillRect(0,0,900,900);
    q.setTransform(s,0,0,s,ox,oz);q.imageSmoothingEnabled=true;q.drawImage(cv,X0,Z0,W*R,H*R);try{const E=window.__EYC&&__EYC.mapImg();if(E)q.drawImage(E.c,E.x,E.z,E.w,E.h)}catch(e){}if(typeof drawMapOnce==='function')drawMapOnce();q.drawImage(mapBase,-MR,-MR,MR*2,MR*2);
    const t=target()||(offer()?offer().pos:null);if(t&&Math.abs(t.x)<MR&&Math.abs(t.z)<MR){q.strokeStyle='#ff9d3c';q.lineWidth=Math.max(3/s,2);q.lineJoin='round';q.beginPath();route(t).forEach((p,k)=>k?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.stroke()}
    q.setTransform(1,0,0,1,0,0);const SX=x=>x*s+ox,SZ=z=>z*s+oz;
    if(!ready){q.fillStyle='rgba(0,0,0,.45)';q.fillRect(330,10,240,30);q.fillStyle='#fff';q.font='600 15px system-ui,sans-serif';q.textAlign='center';q.fillText('משרטטים את העולם… '+Math.round(row/H*100)+'%',450,31)}
    q.textAlign='center';q.lineJoin='round';
    for(const L of LAB){if(s<L[3])continue;const x=SX(L[1]),y=SZ(L[2]);if(x<-60||x>960||y<-20||y>920)continue;const big=L[3]===0;q.font=(big?'700 ':'600 ')+(big?17:13)+'px system-ui,sans-serif';q.lineWidth=4;q.strokeStyle='rgba(16,38,46,.85)';q.strokeText(L[0],x,y);q.fillStyle=L[0].startsWith('כביש')?'#ffe9a8':'#fff';q.fillText(L[0],x,y)}
    if(s<.35){const x=SX(3420),y=SZ(-700);q.fillStyle='#d23b3b';q.strokeStyle='#fff';q.lineWidth=2.5;q.beginPath();q.arc(x,y-22,11,PI,0);q.lineTo(x,y);q.closePath();q.fill();q.stroke();q.fillStyle='#fff';q.beginPath();q.arc(x,y-22,4,0,7);q.fill()}const br=Math.max(4,Math.min(9,s*14));
    for(const b of blips()){const x=SX(b[0]),y=SZ(b[1]);if(x<-10||x>910||y<-10||y>910)continue;const r=br*(b[3]?1.25:1);q.fillStyle='#10262e';q.beginPath();q.arc(x,y,r+2,0,7);q.fill();q.fillStyle=b[2];q.beginPath();q.arc(x,y,r,0,7);q.fill()}
    const h=player.car?player.car.h:player.hum.h;const px=SX(focus.x),py=SZ(focus.z);q.save();q.translate(Math.max(14,Math.min(886,px)),Math.max(14,Math.min(886,py)));q.rotate(PI-h);q.fillStyle='#10262e';q.beginPath();q.moveTo(0,-19);q.lineTo(14,15);q.lineTo(0,8);q.lineTo(-14,15);q.fill();q.fillStyle='#fff';q.beginPath();q.moveTo(0,-13);q.lineTo(9,10);q.lineTo(0,5);q.lineTo(-9,10);q.fill();q.restore();
    // scale bar + north arrow
    let m=1000;while(m*s>220)m/=2;while(m*s<70)m*=2;q.fillStyle='rgba(16,38,46,.7)';q.fillRect(14,860,m*s+20,28);q.fillStyle='#fff';q.fillRect(24,878,m*s,4);q.font='600 12px system-ui,sans-serif';q.textAlign='left';q.fillText(m>=1000?(m/1000)+' ק״מ':Math.round(m)+' מ׳',26,873);
    q.textAlign='center';q.font='700 16px system-ui,sans-serif';q.fillStyle='#fff';q.strokeStyle='rgba(16,38,46,.85)';q.lineWidth=4;q.strokeText('צ',876,30);q.fillText('צ',876,30);q.beginPath();q.moveTo(876,36);q.lineTo(870,50);q.lineTo(882,50);q.fill()}
  let raf=0;const redraw=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(game.mode==='map')draw()})};
  function zoomAt(f,px,py){const wx=V.cx+(px-450)/V.s,wz=V.cz+(py-450)/V.s;V.s*=f;clampV();V.cx=wx-(px-450)/V.s;V.cz=wz-(py-450)/V.s;clampV();redraw()}
  // v97: tap (or click without dragging) anywhere on the big map = instant teleport there, on foot or with your car
  function teleport(wx,wz){if(!(wx>=-2700&&wx<=5600&&wz>=-9800&&wz<=1300))return;
    try{const I=window.__INT;if(I&&I.on)I.exit()}catch(e){}
    try{if(player.veh&&window.__veh&&__veh.exit)__veh.exit(player.veh,true)}catch(e){}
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
  return{open(){fit();draw()},draw,mini(q){if(row>0)q.drawImage(cv,X0,Z0,W*R,H*R)