/* ---------- navigation HUD: while flying, arrows and distances to the airports you can land at ---------- */
const NAV=(()=>{const DST=[['נתב״ג',319,0],['תל אביב',0,0],['אבן יהודה',1900,-5600],['נתניה',-560,-7700],['הרצליה',-80,-1760],['רעננה',1300,-1760],['כפר סבא',3080,-1760],['פסגת השומרון',4900,-5600],['נושאת המטוסים',-1200,900],['בסיס נבטים',-1900,-1000]];let el=null,t=0;
  function update(dt){t-=dt;if(t>0)return;t=.2;const V=player.veh,air=V&&(V.type==='plane'||V.type==='heli')&&!INTON;
    if(!el){el=document.createElement('div');el.className='wcnav';el.style.cssText='position:fixed;top:158px;left:10px;z-index:45;font:600 13px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.42);padding:6px 10px;border-radius:10px;pointer-events:none;direction:rtl;line-height:1.55;display:none';document.body.appendChild(el)}
    if(!air){if(el.style.display!=='none')el.style.display='none';return}
    const d=new THREE.Vector3();camera.getWorldDirection(d);const cy=Math.atan2(d.x,d.z),x=V.p.x,z=V.p.z;const AR=['⬆','⬈','➡','⬊','⬇','⬋','⬅','⬉'];
    let h='<div style="opacity:.75;font-size:12px">ניווט · שדות תעופה</div>';
    for(const[n,dx,dz]of DST){const wr=v=>((v+20000)%40000+40000)%40000-20000,ex=wr(dx-x),ez=wr(dz-z);const D=Math.hypot(ex,ez);let a=Math.atan2(ex,ez)-cy;a=Math.atan2(Math.sin(a),Math.cos(a));const k=((Math.round(-a/(Math.PI/4))%8)+8)%8;
      h+='<div>'+(D<60?'●':AR[k])+' '+n+' · '+(D<1000?Math.round(D)+' מ׳':(D/1000).toFixed(1)+' ק״מ')+'</div>'}
    if(el._h!==h){el._h=h;el.innerHTML=h}el.style.display='block'}
  return{update}})();
const DOORS=[];
function building(x,z,w,d,floors,style,tint,opt){
  opt=opt||{};const h=floors*F,y=.15+(opt.base||0),ou=Math.floor(sr()*8)/8,ov=Math.floor(sr()*8)*F,rc=spick(roofC),ao=!opt.base;
  const rnd_=style===0&&!opt.square&&sr()<.75,r=rnd_?srr(1.2,2.4):0;
  solidBox(x,z,w,d,h+.15+(opt.base||0),opt.base?y:0);
  if(rnd_){const p=roundRect(x,z,w,d,r,6),i=roundRect(x,z,w-.6,d-.6,Math.max(.2,r-.3),6);if(ao){bFac[0].ring(p,y,y+2.4,tint,TILE,ou,ov,.62);bFac[0].ring(p,y+2.4,y+h,tint,TILE,ou,ov+2.4)}else bFac[0].ring(p,y,y+h,tint,TILE,ou,ov);
    bPlain.cap(i,y+h+.02,rc,6);bPlain.ring(p,y+h,y+h+.95,tint);bPlain.ring(i,y+h,y+h+.95,shade(tint,.86),1,0,0,1,true);bPlain.annulus(i,p,y+h+.95,tint)}
  else{bFac[style].wall(x,y,z,w,h,d,tint,TILE,ou,ov,ao);bPlain.top(x,y+h+.02,z,w,d,rc);
    const t=.32,ph=.95,o=style===1||style===3?.22:0;bPlain.box(x,y+h-.12,z-d/2+t/2-o,w+o*2,ph+.12,t,tint);bPlain.box(x,y+h-.12,z+d/2-t/2+o,w+o*2,ph+.12,t,tint);bPlain.box(x-w/2+t/2-o,y+h-.12,z,t,ph+.12,d+o*2-.02,tint);bPlain.box(x+w/2-t/2+o,y+h-.12,z,t,ph+.12,d+o*2-.02,tint);
    if(o)bPlain.box(x,y+h-.34,z,w+.34,.22,d+.34,shade(tint,.94),true);
    if(style===1&&floors>2)bPlain.box(x,y+F+.0,z,w+.16,.16,d+.16,shade(tint,.93),true)}
  if(style===0||style===1){
    roofKit(x,y+h,z,w,d,'home');
    const face=opt.face!==undefined?opt.face:Math.floor(sr()*2),bl=Math.min(5.6,(face?d:w)*.36),dep=1.25;
    for(let f=opt.base?0:1;f<floors;f++)for(const s of[-1,1])for(const e of w>26||d>26?[-1,1]:[1]){const along=(style?-.2:.17)*e*s*(face?d:w);balcony(x+(face?s*w/2:along),y+f*F-.08,z+(face?along:s*d/2),face?s:0,face?0:s,bl,dep,style,style?spick(tintB):tint)}
    for(let f=1;f<floors;f++)for(let k=0;k<2;k++)if(sr()<.5){const s=sr()<.5?1:-1;if(face)acs.push([x+srr(-w*.35,w*.35),y+f*F+.5,z+s*(d/2+.22),s>0?0:PI,1]);else acs.push([x+s*(w/2+.22),y+f*F+.5,z+srr(-d*.35,d*.35),s>0?PI/2:-PI/2,1])}
  }else if(style===3){
    if(sr()<.4){const q=new THREE.SphereGeometry(Math.min(w,d)*.27,16,8,0,2*PI,0,PI/2);domes.push([x,y+h+.1,z,Math.min(w,d)*.27])}else{bPlain.box(x+w*.12,y+h,z-d*.1,w*.34,2.2,d*.4,tint);dishes.push([x-w*.25,y+h,z+d*.25,sr()*6])}
    for(let k=0;k<2;k++)tanks.push([x+srr(-w*.3,w*.3),y+h,z+srr(-d*.3,d*.3)]);
    const sx=sr()<.5?1:-1;for(let k=0;k<3;k++)bushes.push([x+sx*(w/2-.2),y+h+.6-k*.5,z+srr(-d*.4,d*.4),srr(.4,.7)]);
  }else roofKit(x,y+h,z,w,d,'office');
  if(opt.shop)shopStrip(x,z,w,d,y,opt.shop);
  if(opt.door)entrance(x,z,w,d,y,opt.door[0],opt.door[1]);
  if(!(opt.face!==undefined&&opt.base>4&&opt.base<4.6))DOORS.push({x,z,w,d,y,floors,style,shop:opt.shop||null,door:opt.door||null,ent:!!opt.door});
}
const domes=[];
function tower(x,z,w,d,floors,opt){
  const tint=spick(tintT),y=.15+(opt&&opt.base||0),v=opt&&opt.v!==undefined?opt.v:Math.floor(sr()*4),gl=sr()<.72?2:4;let h=floors*F,top=y+h;
  const crown=(p,yy)=>{bGlow.ring(p,yy-.5,yy-.1,WHITE)};
  if(v===0){const p=roundRect(x,z,w,d,Math.min(w,d)*.3,8);bFac[gl].ring(p,y,y+h,tint,TILE,0,0);bPlain.cap(p,top,C('#9aa5a8'));const q=roundRect(x,z,w+.5,d+.5,Math.min(w,d)*.3,8);for(const yy of[top-1.2]){bPlain.ring(q,yy,yy+1.8,C('#e7ebea'));bPlain.cap(q,yy,C('#b9c0c0'),1,true)}crown(roundRect(x,z,w+.6,d+.6,Math.min(w,d)*.3,8),top-1.3);for(let f=5;f<floors;f+=5){const b=roundRect(x,z,w+.3,d+.3,Math.min(w,d)*.3,8);bPlain.ring(b,y+f*F-.15,y+f*F+.2,C('#dfe5e6'))}}
  else if(v===1){let cw=w,cd=d,cy=y,left=floors;for(const f of[.5,.3,.2]){const n=Math.max(2,Math.round(floors*f));bFac[gl].wall(x,cy,z,cw,n*F,cd,tint,TILE,0,0,false);bPlain.top(x,cy+n*F,z,cw,cd,C('#a9b2b3'));for(const s of[-1,1])for(const e of[-1,1])bPlain.box(x+s*cw/2,cy,z+e*cd/2,.7,n*F+.6,.7,C('#e5e8e6'));bGlow.sides(x,cy+n*F-.4,z,cw+.1,.22,cd+.1,WHITE);for(let k=0;k<3;k++)bushes.push([x+srr(-cw*.45,cw*.45),cy+n*F+.4,z+(sr()<.5?1:-1)*(cd*.47),.6]);cy+=n*F;cw*=.78;cd*=.78}top=cy}
  else if(v===2){bFac[gl].wall(x,y,z,w,h,d,tint,TILE,0,0,false);bPlain.top(x,top,z,w,d,C('#9aa5a8'));const col=C('#eef0ec');for(let k=0;k*3.2<=w;k++){const a=-w/2+k*w/Math.floor(w/3.2);for(const s of[-1,1])bPlain.box(x+Math.min(a,w/2),y,z+s*(d/2+.22),.28,h+1.6,.5,col)}for(let k=0;k*3.2<=d;k++){const a=-d/2+k*d/Math.floor(d/3.2);for(const s of[-1,1])bPlain.box(x+s*(w/2+.22),y,z+Math.min(a,d/2),.5,h+1.6,.28,col)}bGlow.sides(x,top+1.1,z,w+.2,.25,d+.2,WHITE)}
  else{const p=circlePts(x,z,Math.min(w,d)/2,28);bFac[gl].ring(p,y,y+h,tint,TILE,0,0);bPlain.cap(p,top,C('#9aa5a8'));for(let f=3;f<=floors;f+=3){const q=circlePts(x,z,Math.min(w,d)/2+.45,28);bPlain.ring(q,y+f*F-.2,y+f*F+.22,C('#f0f2ef'));bPlain.annulus(p,q,y+f*F+.22,C('#f0f2ef'));bPlain.cap(q,y+f*F-.2,C('#a9b2b3'),1,true)}crown(circlePts(x,z,Math.min(w,d)/2+.5,28),top-.2)}
  const q=v===3?.5:1;bPlain.box(x,top,z,w*.42*q,3.4,d*.42*q,C('#c4cbcb'));roofKit(x,top,z,w*.7,d*.7,'office');
  bPlain.box(x+w*.06,top+3.4,z,.22,11,.22,C('#d0d5d6'));bRed.box(x+w*.06,top+14.2,z,.5,.5,.5,WHITE);
  // lobby
  for(const[nx,nz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(opt&&opt.base)break;bPlain.box(x+nx*(w/2+1),3.6,z+nz*(d/2+1),nx?2.2:6,.3,nx?6:2.2,C('#eef0ee'),true);for(const s of[-1,1])bPlain.box(x+nx*(w/2+1.8)+nz*s*2.6,.15,z+nz*(d/2+1.8)+nx*s*2.6,.26,3.5,.26,C('#c9d0d0'))}
  solidBox(x,z,w,d,h+.15,y>.2?y:0);
}
const SPOT={};

