/* ---------- pickups ---------- */
const picks=[];
const pickGeo={hp:merge([{g:new THREE.BoxGeometry(.6,.2,.2),c:C('#43c97c')},{g:new THREE.BoxGeometry(.2,.6,.2),c:C('#43c97c')}]),armor:merge([{g:new THREE.BoxGeometry(.55,.65,.2),c:C('#3f86d8')},{g:new THREE.BoxGeometry(.3,.1,.22),m:T_(0,.12,0),c:C('#ffffff')}]),pistol:merge([{g:new THREE.BoxGeometry(.12,.16,.55),c:C('#30363a')},{g:new THREE.BoxGeometry(.12,.34,.16),m:T_(0,-.2,-.16),c:C('#30363a')}]),smg:merge([{g:new THREE.BoxGeometry(.14,.2,.8),c:C('#30363a')},{g:new THREE.BoxGeometry(.12,.36,.14),m:T_(0,-.24,.05),c:C('#30363a')}]),shotgun:merge([{g:new THREE.BoxGeometry(.12,.14,1.1),c:C('#30363a')},{g:new THREE.BoxGeometry(.13,.24,.35),m:T_(0,-.08,-.55),c:C('#7a5230')}]),cash:merge([{g:new THREE.BoxGeometry(.5,.1,.26),c:C('#58b368')},{g:new THREE.BoxGeometry(.1,.12,.27),c:C('#f3f0da')}]),hamsa:merge([{g:new THREE.SphereGeometry(.3,12,8),m:TR(0,0,0,0,0,0,1,1.05,.3),c:C('#ffc23d')},{g:new THREE.SphereGeometry(.09,8,6),m:TR(-.17,.4,0,0,0,0,1,2.2,.8),c:C('#ffc23d')},{g:new THREE.SphereGeometry(.09,8,6),m:TR(0,.46,0,0,0,0,1,2.5,.8),c:C('#ffc23d')},{g:new THREE.SphereGeometry(.09,8,6),m:TR(.17,.4,0,0,0,0,1,2.2,.8),c:C('#ffc23d')},{g:new THREE.SphereGeometry(.08,8,6),m:TR(-.34,.12,0,0,0,.6,1,1.8,.8),c:C('#ffc23d')},{g:new THREE.SphereGeometry(.08,8,6),m:TR(.34,.12,0,0,0,-.6,1,1.8,.8),c:C('#ffc23d')},{g:new THREE.SphereGeometry(.12,10,8),m:TR(0,0,.07,0,0,0,1,1,.6),c:C('#1f86a8')}]),bag:merge([{g:new THREE.BoxGeometry(.8,.5,.4),c:C('#2f3b40')},{g:new THREE.BoxGeometry(.3,.1,.1),m:T_(0,.32,0),c:C('#e6b04a')}])};
const pickMat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x222222});
function addPick(type,x,z,o){const m=new THREE.Mesh(pickGeo[type],pickMat);m.castShadow=true;const p=Object.assign({type,x,z,y:groundY(x,z)+.75,m,wait:0,life:0},o||{});m.position.set(x,p.y,z);scene.add(m);picks.push(p);return p}
function dropPickup(type,x,z,n){addPick(type,x,z,{n,life:40})}
function removePick(p){scene.remove(p.m);const k=picks.indexOf(p);if(k>=0)picks.splice(k,1)}
const HAMSA=[[-281,-60],[-340,0],[0,-281],[281,-200],[200,281],[-160,-160],[96,-96],[-32,96],[160,32],[-224,224],[96,160],[32,-224],[-96,-32],[-281,250],[224,-160]];
function initPicks(){
  for(const[i,j]of[[0,0],[5,2],[3,6],[7,7],[2,5]]){const c=blockC(i,j);addPick('hp',c.x+22.2,c.z+6,{re:60})}
  for(const[i,j]of[[4,1],[6,5],[0,4]]){const c=blockC(i,j);addPick('armor',c.x-22.2,c.z-6,{re:120})}
  {const c=blockC(6,0);addPick('pistol',c.x,c.z,{n:24,re:90})}{const c=blockC(2,2);addPick('pistol',c.x+8,c.z,{n:24,re:90})}{const c=blockC(5,6);addPick('shotgun',c.x,c.z,{n:8,re:150})}{const c=blockC(2,6);addPick('smg',c.x,c.z,{n:45,re:150})}
  HAMSA.forEach(([x,z],k)=>{const r=pushOut(x,z,.8,1);addPick('hamsa',r.x,r.z,{id:k})});
}
function updatePicks(dt){
  for(const p of picks.slice()){
    if(p.type==='hamsa'&&player.found.includes(p.id)){p.m.visible=false;continue}
    if(p.wait>0){p.wait-=dt;p.m.visible=p.wait<=0;continue}
    if(p.life>0){p.life-=dt;if(p.life<=0){removePick(p);continue}}
    p.m.rotation.y+=dt*2;p.m.position.y=p.y+Math.sin(game.time*2.5+p.x)*.1;
    const R=player.car?(p.type==='cash'?0:p.type==='hamsa'||p.type==='bag'?2.4:0):1.25;if(R&&hyp(p.x-focus.x,p.z-focus.z)<R&&Math.abs(p.y-focus.y)<2.2){
      if(p.type==='hp'){if(player.hp>=100)continue;player.hp=100}
      else if(p.type==='armor'){if(player.armor>=100)continue;player.armor=100}
      else if(p.type==='cash'){money(p.n);removePick(p);continue}
      else if(p.type==='hamsa'){player.found.push(p.id);money(200);toast('חמסה '+player.found.length+'/'+HAMSA.length,player.found.length===HAMSA.length?'מצאתם את כולן! בונוס ₪5,000':'₪200');if(player.found.length===HAMSA.length)money(5000);sfx('win');save();continue}
      else if(p.type==='bag'){p.got=true;sfx('pick');removePick(p);continue}
      else{giveWeapon(p.type,p.n||WEP[p.type].ammo);toast('',WEP[p.type].n,1.4)}
      sfx('pick');if(p.re){p.wait=p.re;p.m.visible=false}else removePick(p);
    }
  }
}
