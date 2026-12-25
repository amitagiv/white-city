/* ---------- v164: teleport without limits ----------
   The big map: any point, as often as you like (outside the world = its edge, the sea = you swim, with a car = the nearest solid ground; in the air the aircraft goes there with you).
   v173: from the map only (Amit): no key and no button outside it. Debug: window.__TP {go(x,z), n}. */
const TP=(()=>{
  const X0=-2700,X1=5600,Z0=-9800,Z1=1300,S={n:0};
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),inEY=(x,z)=>x>150&&x<3650&&z>-8750&&z<-2350;
  // a free spot at or near x,z: not in a wall, a tree or a car; with a car on asphalt inside the town
  function spot(wx,wz,car){const R=car?2.4:.6,PV=window.__PAVE,near=(window.__TRS||[]).filter(t=>Math.abs(t.x-wx)<100&&Math.abs(t.z-wz)<100);
    const free=(x,z,any)=>{if(x<X0||x>X1||z<Z0||z>Z1)return false;if(!any&&car&&PV&&inEY(x,z)&&!(PV(x,z)&1))return false;const y=groundY(x,z);if(!(y>-1))return false;pushOut(x,z,R,y+.2);if(PO.hit)return false;for(const t of near){const dx=t.x-x,dz=t.z-z;if(dx*dx+dz*dz<(R+1.2)**2)return false}return true};
    if(free(wx,wz))return[wx,wz,1];const sea=!(groundY(wx,wz)>-1);if(sea&&!car)return[wx,wz,0];
    for(let r=1.5;r<=90;r+=1.5){const n=Math.max(8,Math.round(r*4));for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=wx+Math.cos(a)*r,z=wz+Math.sin(a)*r;if(free(x,z))return[x,z,1]}}
    for(let r=100;r<=9000;r*=1.06){const n=36;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=wx+Math.cos(a)*r,z=wz+Math.sin(a)*r;if(free(x,z,true))return[x,z,1]}}
    return[wx,wz,0]}
  function go(wx,wz,o){o=o||{};if(!isFinite(wx)||!isFinite(wz)||!player.hum)return false;if(game.mode==='map')try{closeMap()}catch(e){}if(game.mode!=='play')return false;
    wx=cl(wx,X0+6,X1-6);wz=cl(wz,Z0+6,Z1-6);
    try{if(window.__INT&&__INT.on)__INT.leave()}catch(e){console.error('TP',e)}
    try{if(player.seq)cancelSeq()}catch(e){player.seq=null}
    const V=player.veh;
    if(V&&V.type!=='boat'&&!V.onG){const h=Math.max(V.p.y,groundY(wx,wz)+120);V.p.x=wx;V.p.z=wz;V.p.y=h}// flying: the aircraft comes along
    else{if(V)try{window.__veh.exit(V,true)}catch(e){}
      const c=player.car,[x,z,dry]=spot(wx,wz,!!c),y=groundY(x,z);
      if(c){c.x=x;c.z=z;c.y=y+.4;c.vx=c.vz=c.vy=0;c.vf=0;c.air=0;c.onG=true}
      else{const h=player.hum;h.x=x;h.z=z;h.y=dry?y+.05:-.35;h.vx=h.vz=h.vy=0;h.onG=!!dry;h.down=0;h.hide=false;h.sit=null;if('swim'in h)h.swim=false}}
    S.n++;syncFocus();try{sfx('pick')}catch(e){}if(!o.quiet)try{toast('📍 שוגרתם','',1.2)}catch(e){}return true}
  Object.assign(S,{go});window.__wcTP=go;return window.__TP=S})();
