/* ---------- beacons ---------- */
const beaconTex=tex(4,128,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(1,'rgba(255,255,255,.85)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const beacons=[];for(let i=0;i<12;i++){const g=new THREE.CylinderGeometry(1,1,1,24,1,true);g.translate(0,.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:beaconTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;scene.add(m);beacons.push(m)}
let bcI=0;function beacon(x,z,r,col,hh){if(bcI>=beacons.length)return;const b=beacons[bcI++];b.visible=true;b.position.set(x,Math.max(-.5,groundY(x,z))+.05,z);const p=1+Math.sin(game.time*3)*.05;b.scale.set(r*p,hh||2.6,r*p);b.material.color.set(col)}


