// ---------------------------------------------------------------- v86: the class in כפר הנוער הדסים (a long single-storey classroom block)
// A classroom: grey-blue lino, white walls with a blue dado, windows on both long walls, a whiteboard and a smart board with a projector,
// the teacher's desk, 2-seat desks in three rows with chairs and school bags, students sitting, the teacher at the board, an AC unit, a flag,
// a clock, bulletin boards with posters, a timetable and lockers at the back.
function CLASSR(K,R,D,V){K.acts=K.acts||[];const W=9.6,L=8.4,H=3.3,x0=-W/2,x1=W/2;
  shell(K,x0,x1,0,L,H,{floor:TX.tile,rep:1.2,fcol:'#8696a0',wc:'#d8d3c6',ceil:'#d6d4cc',noBase:true});
  for(const s of[-1,1])B(K,.04,1.05,L,s*(W/2-.03),.53,L/2,'#5b84a8');B(K,W,1.05,.04,0,.53,L-.03,'#5b84a8');
  for(let k=0;k<3;k++){win(K,'x0',x0,1.8+k*2.4,1.75,1.9,1.4);win(K,'x1',x1,1.8+k*2.4,1.75,1.9,1.4)}
  for(let z=1.6;z<L;z+=2.4)for(const x of[-2.4,2.4]){B(K,1.2,.05,.3,x,H-.03,z,'#ffffff');B(K,1.1,.02,.22,x,H-.06,z,'#fffbe8',0,K.G)}
  // front wall: whiteboard, smart board, projector, flag, clock
  const zf=L-.08;B(K,3.2,1.2,.05,-1.4,1.55,zf,'#ffffff');B(K,3.3,1.3,.03,-1.4,1.55,zf+.02,'#9aa0a4');B(K,3.2,.05,.12,-1.4,.93,zf-.06,'#9aa0a4');
  {const c=document.createElement('canvas');c.width=512;c.height=192;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,512,192);g.fillStyle='#1f4fa0';g.font='bold 34px Arial';g.textAlign='right';g.direction='rtl';
    g.fillText('יום רביעי · שיעור מתמטיקה',490,52);g.fillStyle='#1d1d1d';g.font='30px Arial';g.fillText('x² + 5x + 6 = 0',490,110);g.fillStyle='#c0392b';g.fillText('שיעורי בית: עמ׳ 84, תרגילים 1–6',490,165);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(3.1,1.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(-1.4,1.55,zf-.03);m.rotation.y=Math.PI;K.meshes.push(m)}
  B(K,1.9,1.15,.06,2.6,1.6,zf,'#1a1c1f');B(K,1.8,1.05,.02,2.6,1.6,zf-.035,'#2c5a8c',0,K.G);B(K,.35,.12,.4,0,H-.3,L/2+1.2,'#e8e8e6');CY(K,.03,.03,.25,0,H-.12,L/2+1.2,'#bbb',6);
  CY(K,.18,.18,.03,1.2,2.55,zf-.02,'#ffffff',18);B(K,.015,.13,.01,1.2,2.6,zf-.04,'#222');B(K,.09,.015,.01,1.24,2.55,zf-.04,'#222');
  B(K,.6,.4,.02,-3.9,2.45,zf-.02,'#ffffff');B(K,.6,.07,.025,-3.9,2.6,zf-.03,'#1f4fa0');B(K,.6,.07,.025,-3.9,2.3,zf-.03,'#1f4fa0');
  B(K,.9,.3,.22,3.8,2.75,zf-.12,'#f2f2f0');
  // teacher's desk + chair + teacher
  SB(K,1.4,.75,.7,2.6,.38,L-1.6,'#c9a77c');B(K,1.45,.04,.75,2.6,.77,L-1.6,'#b8946a');B(K,.35,.25,.25,2.3,.9,L-1.6,'#222');SB(K,.5,.5,.5,2.6,.25,L-.95,'#2f3a46');
  standNPC(K,-.4,L-1.1,Math.PI);
  // student desks: 3 rows of 2-seat desks, 4 deep, chairs, bags; most seats taken
  const DC=['#d8c3a0','#d2bb94'],CC=['#2e6fb0','#c0392b','#2a9d8f','#e9a23b'];let seats=0;
  for(let r=0;r<4;r++)for(const cx of[-3.1,0,3.1]){if(r===3&&!cx)continue;/* the way in from the door */const z=L-3.1-r*1.45;SB(K,1.25,.72,.52,cx,.36,z,'#9a9ea2');B(K,1.3,.03,.56,cx,.74,z,DC[r%2]);
    for(const s of[-.32,.32]){const x=cx+s,cc=CC[(r+Math.round(cx)+(s>0?1:0))%4];B(K,.4,.04,.4,x,.45,z-.55,cc);B(K,.4,.38,.04,x,.68,z-.76,cc);for(const q of[-.17,.17])B(K,.03,.45,.03,x+q,.22,z-.55,'#555');
      if(R()<.82){seatNPC(K,x,z-.55,0);seats++}else B(K,.3,.38,.18,x+.25,.19,z-.42,CC[(r+2)%4]);
      if(R()<.6)B(K,.24,.02,.31,x,.765,z+.02,'#f4f1e8')}}
  // back wall: bulletin boards, posters, timetable, lockers
  for(const[x,c]of[[-3,'#c08a4e'],[0,'#c08a4e'],[3,'#c08a4e']]){B(K,2.2,1,.03,x,1.9,.06,c);for(let k=0;k<4;k++)B(K,.42,.55,.01,x-.75+k*.5,1.9+(k%2?.08:-.06),.085,['#f7e27a','#9ad1f0','#f4a3a3','#b6e3a1'][k])}
  for(let k=0;k<8;k++){B(K,.55,1,.45,-3.6+k*1.03,.5,.32,['#3a6ea5','#2f5d8f'][k%2]);B(K,.05,.12,.02,-3.42+k*1.03,.7,.555,'#ddd')}
  {const c=document.createElement('canvas');c.width=256;c.height=192;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,256,192);g.strokeStyle='#999';for(let i=0;i<=6;i++){g.beginPath();g.moveTo(i*256/6,30);g.lineTo(i*256/6,192);g.stroke()}
    for(let j=0;j<=6;j++){g.beginPath();g.moveTo(0,30+j*27);g.lineTo(256,30+j*27);g.stroke()}g.fillStyle='#1f4fa0';g.font='bold 22px Arial';g.textAlign='center';g.fillText('מערכת שעות',128,22);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.68),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(-3.95,1.6,L/2);m.rotation.y=Math.PI/2;K.meshes.push(m)}
  plant(K,4.2,.9,1);plant(K,-4.2,L-.7,.9);
  K.acts.push({x:2.6,z:L-2.3,r:1.6,t:'לדבר עם המורה',f:()=>toast('','המורה: שב בבקשה, אנחנו באמצע תרגיל 3 😊',3)});
  K.lights=[[0,H-.4,L*.3],[0,H-.4,L*.7],[-3,H-.4,L/2]];K.exit=[0,0];K.spawn=[0,1.2,0];K.name='הכיתה · כפר הנוער הדסים · '+seats+' תלמידים'}
