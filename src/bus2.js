/* ---------- v84: real low-floor city buses — hollow body, liveries of Israel's operators (look-alike, no logos), full walkable interior ---------- */
BUSOPS.length=0;BUSOPS.push(
  {k:'egged',name:'אגד',base:'#f2f4f3',low:'#0b6b3a',sw1:'#0b6b3a',sw2:'#7cc242',txt:'#0b6b3a',mq:['#1b2742','#3d8c4a','#9fd36a']},
  {k:'dan',name:'דן',base:'#f4f5f6',low:'#1b3f8f',sw1:'#1b3f8f',sw2:'#2fa3dd',txt:'#1b3f8f',mq:['#13224a','#2fa3dd','#dfe7f0']},
  {k:'kavim',name:'קווים',base:'#dfe2e5',low:'#6f767c',sw1:'#1f5fa9',sw2:'#f39c12',txt:'#1f5fa9',mq:['#1f2833','#1f5fa9','#f39c12']},
  {k:'metro',name:'מטרופולין',base:'#f4f5f6',low:'#1c3f94',sw1:'#00965e',sw2:'#8cc63f',txt:'#1c3f94',mq:['#14233f','#00965e','#8cc63f']},
  {k:'afikim',name:'אפיקים',base:'#f6f6f4',low:'#0a5ca8',sw1:'#f39200',sw2:'#0a5ca8',txt:'#0a5ca8',mq:['#1a2638','#f39200','#3a8fd8']},
  {k:'superbus',name:'סופרבוס',base:'#f5f5f3',low:'#b40f28',sw1:'#c8102e',sw2:'#f6a01a',txt:'#b40f28',mq:['#2a1a1c','#c8102e','#f6a01a']},
  {k:'extra',name:'אקסטרה',base:'#f4f4f6',low:'#4f2479',sw1:'#5b2a86',sw2:'#c2187e',txt:'#4f2479',mq:['#22183a','#c2187e','#9b7fd1']},
  {k:'nateev',name:'נתיב אקספרס',base:'#f3f5f4',low:'#00788a',sw1:'#00a3c4',sw2:'#93c83e',txt:'#00788a',mq:['#0f2b33','#00a3c4','#93c83e']},
  {k:'electra',name:'אלקטרה אפיקים',base:'#f5f5f5',low:'#232323',sw1:'#e2001a',sw2:'#009fe3',txt:'#232323',mq:['#1a1a1a','#e2001a','#009fe3']});
BUSROUTES.push(['29','נתניה'],['47','כפר סבא'],['8','רעננה'],['601','תל אביב'],['56','אבן יהודה'],['48','הרצליה'],['17','מרכז קרסו']);
const BSTOPS=['מרכז קרסו','המייסדים / הדקל','קניון ההדרים','בית המועצה','הנשיאים','דרך רבין','צומת אבן יהודה','בני בנימין','ההסתדרות','רמז','תל מונד','כפר נטר'];
const BUS2=(()=>{
  const FY=.40,CEIL=2.62,WB=1.12,DOORS=[4.95,-.2,-4.35],DW=1.2;
  // seat layout of a 12 m low-floor city bus (front = +z, kerb side = -x, driver on +x)
  function layout(t){const L=t.L,W=t.W,hw=W/2,wz=t.wb/2,S=[{x:W*.21,z:t.seat||4.7,f:FY+.1,drv:1}],P=[],arch=z=>Math.abs(Math.abs(z)-wz)<.62;
    const row=(s,z,raise)=>{for(const k of[0,1]){const x=s*(.275+.22+k*.44);S.push({x,z,f:FY+(raise||0)})}};
    for(const z of[3.78,2.99,2.23,1.47,.86,-1.62,-2.38,-3.14,-3.9,-4.64]){const r=arch(z)?.3:0;row(1,z,r);if(r)P.push([1,z])}
    for(const z of[3.82,3.05,2.28,1.52,.79,-1.52,-2.28,-3.04]){const r=arch(z)?.3:0;row(-1,z,r);if(r)P.push([-1,z])}
    for(const x of[-.9,-.45,0,.45,.9])S.push({x,z:-5.45,f:FY+.34,bk:1});
    const R=[[-.26,.26,-4.95,4.12],[-hw+.18,.1,4.12,5.55],[-hw+.18,hw-.18,-1.18,.4],[-hw+.18,.26,-4.95,-3.42]];
    return{S,P,R,L,W,hw,wz}}
  const MQ={};function moq(op){if(MQ[op.k])return MQ[op.k];const t=tex(256,256,(g,w,h)=>{g.fillStyle=op.mq[0];g.fillRect(0,0,w,h);
      // moquette: small confetti dashes and squiggles, like Israeli bus seat fabric
      let s=op.k.length*977;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let i=0;i<520;i++){g.save();g.translate(r()*w,r()*h);g.rotate(r()*PI);g.fillStyle=i%3?op.mq[1]:op.mq[2];g.globalAlpha=.55+r()*.3;if(i%6===0){g.beginPath();g.arc(0,0,1.5+r()*1.5,0,PI*2);g.fill()}else g.fillRect(-4,-.9,8,1.8);g.restore()}
      for(let y=0;y<h;y+=2){g.fillStyle='rgba(255,255,255,'+(y%4?.02:.04)+')';g.fillRect(0,y,w,1)}
      for(let i=0;i<4000;i++){g.fillStyle='rgba(0,0,0,'+(r()*.18)+')';g.fillRect(r()*w,r()*h,1,1)}},true);t.repeat.set(2,2);
    return MQ[op.k]=new THREE.MeshStandardMaterial({map:t,roughness:.95,metalness:0})}
  let FLM=null;function floorMat(){if(FLM)return FLM;const t=tex(256,256,(g,w,h)=>{g.fillStyle='#5c6166';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=70+Math.random()*60|0;g.fillStyle='rgb('+v+','+(v+4)+','+(v+8)+')';g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}
      for(let y=0;y<h;y+=16)for(let x=(y/16%2)*8;x<w;x+=16){g.fillStyle='rgba(30,32,36,.35)';g.beginPath();g.arc(x,y,2.4,0,PI*2);g.fill()}},true);t.repeat.set(3,14);
    return FLM=new THREE.MeshStandardMaterial({map:t,roughness:.8})}
  // merge boxes/cylinders keeping UVs
  function mergeUV(list){let n=0;for(const it of list){n+=it.g.index?it.g.index.count:it.g.attributes.position.count}
    const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),Cc=new Float32Array(n*3),v=new THREE.Vector3(),nm=new THREE.Matrix3();let o=0;
    for(const it of list){const g=it.g,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,ix=g.index,c=it.c||new THREE.Color(1,1,1),cnt=ix?ix.count:pa.count;nm.getNormalMatrix(it.m);
      for(let k=0;k<cnt;k++){const j=ix?ix.getX(k):k;v.fromBufferAttribute(pa,j).applyMatrix4(it.m);P[o*3]=v.x;P[o*3+1]=v.y;P[o*3+2]=v.z;v.fromBufferAttribute(na,j).applyMatrix3(nm).normalize();N[o*3]=v.x;N[o*3+1]=v.y;N[o*3+2]=v.z;
        U[o*2]=ua?ua.getX(j)*(it.us||1):0;U[o*2+1]=ua?ua.getY(j)*(it.vs||1):0;Cc[o*3]=c.r;Cc[o*3+1]=c.g;Cc[o*3+2]=c.b;o++}g.dispose()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.computeBoundingSphere();return g}
  let GEO=null;
  function geos(t){if(GEO)return GEO;const Y=layout(t),{S,P,L,W,hw,wz}=Y,fab=[],pl=[],ye=[],gl=[];
    const bx=(A,w,h,d,x,y,z,col,rx,ry,rz)=>A.push({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,rx||0,ry||0,rz||0),c:col?C(col):null});
    const cy=(A,r,h,x,y,z,col,rx,rz,seg)=>A.push({g:new THREE.CylinderGeometry(r,r,h,seg||8),m:TR(x,y,z,rx||0,0,rz||0),c:col?C(col):null});
    // seats
    for(let i=1;i<S.length;i++){const s=S[i],f=s.f,x=s.x,z=s.z;
      bx(fab,.42,.1,.43,x,f+.43,z+.02);bx(fab,.42,.54,.08,x,f+.77,z-.21,null,-.13);
      bx(pl,.44,.6,.035,x,f+.77,z-.26,'#2e3338',-.13);bx(pl,.44,.035,.44,x,f+.37,z+.02,'#2e3338');
      if(!s.bk){bx(pl,.05,.37,.05,x,f+.19,z+.05,'#3a3f44');if(Math.abs(x)<.6)cy(ye,.016,.26,x,f+1.08,z-.29,'#f2c21b',0,PI/2)}}
    for(const[s,z]of P)bx(pl,.98,.3,.74,s*.72,FY+.15,z,'#9aa0a6');
    bx(pl,W-.12,.34,1.05,0,FY+.17,-5.47,'#9aa0a6');bx(pl,W-.14,.9,.06,0,FY+.34+.9,-5.98,'#c9ccd0');
    // wheel arch housings (inside, under the raised seats) and kerb-side step edges
    for(const s of[1,-1])for(const z of[wz,-wz])bx(pl,.42,.32,1.3,s*(hw-.24),FY+.14,z,'#8a9096');
    // inner wall panels below the windows (split at the kerb-side doors) and above
    const wallSeg=(s,z0,z1)=>{bx(pl,.04,WB-FY,z1-z0,s*(hw-.05),(WB+FY)/2,(z0+z1)/2,'#d4d7da');bx(pl,.06,.05,z1-z0,s*(hw-.08),WB+.02,(z0+z1)/2,'#7d848b')};
    wallSeg(1,-L/2+.35,L/2-.35);{let z=-L/2+.35;for(const d of[...DOORS].sort((a,b)=>a-b)){wallSeg(-1,z,d-DW/2);z=d+DW/2}wallSeg(-1,z,L/2-.35)}
    // ceiling, light coves, light strips, handrails
    bx(pl,W-.1,.035,L-.5,0,CEIL+.02,0,'#e3e5e7');for(const s of[1,-1]){bx(pl,.32,.16,L-.6,s*(hw-.2),CEIL-.07,0,'#cfd3d6',0,0,s*.55);bx(gl,.1,.015,L-2.2,s*.62,CEIL-.005,-.3,'#fff6e2')}
    for(const s of[1,-1])cy(ye,.019,8.6,s*.4,1.98,-.75,'#f2c21b',PI/2);
    // vertical poles beside the aisle, at the doors, with red stop buttons; door handrails
    for(const s of[1,-1])for(const z of[3.4,1.85,.48,-1.95,-3.5,-4.95]){cy(ye,.02,CEIL-FY,s*.3,(CEIL+FY)/2,z,'#f2c21b');if((z*7|0)%2===0)bx(gl,.05,.08,.045,s*.3+(s>0?-.03:.03),FY+1.32,z,'#ff2318')}
    for(const d of DOORS){for(const e of[-1,1]){cy(ye,.02,CEIL-FY,-hw+.36,(CEIL+FY)/2,d+e*.68,'#f2c21b')}cy(ye,.02,1.1,-hw+.36,FY+.9,d,'#f2c21b');
      bx(pl,.08,.05,DW,-hw+.06,FY+.005,d,'#e8c20c');
      // Rav-Kav validator on the pole
      bx(pl,.12,.2,.09,-hw+.36,FY+1.25,d+.62,'#2d3237');bx(gl,.07,.06,.005,-hw+.36,FY+1.3,d+.665,'#38e07a')}
    // wheelchair bay opposite the middle door: folding seat, belt, call button
    bx(pl,.06,.6,1.4,hw-.08,FY+.75,-.4,'#3a5fb0');bx(gl,.05,.05,.02,hw-.11,FY+1.0,.32,'#2e7cff');bx(fab,.4,.06,.36,hw-.3,FY+.78,-.9);
    // driver cabin: partition, glass screen frame, seat, dashboard, wheel, ticket machine
    bx(pl,.05,1.05,1.4,.14,FY+.52,4.85,'#3b4046');bx(pl,1.02,1.15,.05,.64,FY+.58,4.13,'#3b4046');bx(pl,.03,.75,1.0,.14,FY+1.42,4.95,'#8c99a3');
    bx(pl,.46,.12,.46,W*.21,FY+.55,4.72,'#1f2226');bx(pl,.46,.62,.1,W*.21,FY+.95,4.46,'#1f2226',-.15);bx(pl,.08,.4,.08,W*.21,FY+.3,4.72,'#2a2d31');
    bx(pl,W-.2,.5,.55,0,FY+.78,5.62,'#454a50',-.25);bx(pl,W-.2,.06,.7,0,FY+1.05,5.55,'#1b1d20',-.32);
    {const g=new THREE.TorusGeometry(.25,.026,8,24);pl.push({g,m:TR(W*.21,FY+1.08,5.18,-1.15,0,0),c:C('#1a1b1d')});cy(pl,.035,.5,W*.21,FY+.88,5.33,'#222',-.55)}
    bx(pl,.3,.35,.28,.18,FY+1.12,5.32,'#30353b');bx(gl,.18,.1,.01,.18,FY+1.2,5.18,'#7fd6ff');bx(gl,.3,.12,.01,.62,FY+1.22,5.52,'#ffb04a',-.25);
    // front dash top and rear podium edges
    bx(pl,W-.2,.04,.3,0,FY+.36,-4.93,'#e8c20c');
    // next-stop screen housings
    for(const z of[3.95,-1.35])bx(pl,.92,.3,.08,0,CEIL-.28,z,'#1c1f22');
    const out={fab:mergeUV(fab),pl:mergeUV(pl),ye:mergeUV(ye),gl:mergeUV(gl),Y};
    out.floor=new THREE.PlaneGeometry(W-.12,L-.3);out.floor.rotateX(-PI/2);out.floor.translate(0,FY,0);
    return GEO=out}
  const PLM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.05}),YEM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.6}),GLM=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});XENV.push(YEM);
  const GLASS=new THREE.MeshPhysicalMaterial({color:C('#22343b'),transparent:true,opacity:.3,roughness:.04,metalness:.1,clearcoat:1,envMapIntensity:1.4,side:THREE.DoubleSide,depthWrite:false});XENV.push(GLASS);
  const FRAME=new THREE.MeshStandardMaterial({color:C('#16191b'),roughness:.5});
  function sideTex(op,flip,t){const key='v3'+op.k+(flip?'r':'l');if(BUSTEX[key])return BUSTEX[key];const L=t.L,wz=t.wb/2,c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d'),W=2048,H=512;
    const Y=m=>H-(m-.35)/2.72*H,X=z=>(flip?(z+L/2):(L/2-z))/L*W,dzx=W/L;
    g.fillStyle=op.base;g.fillRect(0,0,W,H);
    g.fillStyle=op.low;g.fillRect(0,Y(.74),W,Y(.35)-Y(.74));
    const wave=(col,off,th)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,Y(.74+off));for(let x=0;x<=W;x+=16){const q=x/W,y=.74+off+.1*Math.sin(q*PI*1.2-.3)+(flip?(1-q):q)*.06;g.lineTo(x,Y(y))}for(let x=W;x>=0;x-=16){const q=x/W,y=.74+off+th+.1*Math.sin(q*PI*1.2-.3)+(flip?(1-q):q)*.06;g.lineTo(x,Y(y))}g.closePath();g.fill()};
    wave(op.sw1,0,.09);wave(op.sw2,.12,.05);
    g.fillStyle=op.sw1;g.fillRect(0,Y(2.72),W,Y(2.68)-Y(2.72));
    // name on the skirt, fleet number at the front
    g.save();g.font='bold 62px Arial';g.fillStyle='#ffffff';g.textBaseline='middle';g.textAlign='center';g.fillText(op.name,X(flip?-1.9:-1.6),Y(.55));g.font='bold 30px Arial';g.fillText(String(1000+Math.floor(Math.random()*8000)),X(L/2-1.25),Y(.55));g.restore();
    // window band: clear glass with dark rubber edges and pillars
    g.clearRect(X(L/2-.18)<X(-L/2+.45)?X(L/2-.18):X(-L/2+.45),Y(2.62),Math.abs(X(L/2-.18)-X(-L/2+.45)),Y(WB)-Y(2.62));
    g.fillStyle='#14171a';g.fillRect(0,Y(2.64),W,6);g.fillRect(0,Y(WB)-3,W,6);
    const pil=[];for(let z=-L/2+.5;z<L/2-.3;z+=1.42)pil.push(z);if(!flip)pil.push(4.12);for(const z of pil)g.fillRect(X(z)-.045*dzx,Y(2.64),.09*dzx,Y(WB)-Y(2.64));
    if(flip){for(const d of DOORS){g.clearRect(X(d+DW/2)<X(d-DW/2)?X(d+DW/2):X(d-DW/2),Y(2.62),DW*dzx,Y(.36)-Y(2.62)+2)}
      // wheelchair sign next to the middle door
      const x0=X(DOORS[1]-DW/2-.35);g.fillStyle='#1d5fbf';g.fillRect(x0-22,Y(1.05),44,44);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(x0,Y(1.05)+28,10,0,PI*2);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x0-2,Y(1.05)+8,4,0,PI*2);g.fill()}
    // wheel arches
    g.save();g.globalCompositeOperation='destination-out';for(const z of[wz,-wz]){g.beginPath();g.ellipse(X(z),Y(.35),.66*dzx,(Y(.35)-Y(1.01)),0,PI,0);g.fill()}g.restore();g.strokeStyle='#15181a';g.lineWidth=7;for(const z of[wz,-wz]){g.beginPath();g.ellipse(X(z),Y(.35),.68*dzx,(Y(.35)-Y(1.03)),0,PI,0);g.stroke()}
    const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;return BUSTEX[key]=tx}
  const SCRT={};function scrTex(route){const k=route[0]+route[1];if(SCRT[k])return SCRT[k];const t=tex(512,160,(g,w,h)=>{g.fillStyle='#05070a';g.fillRect(0,0,w,h);g.fillStyle='#ff9a1a';g.font='bold 54px Arial';g.textBaseline='middle';g.textAlign='right';g.fillText(route[0],w-14,42);g.textAlign='left';g.font='30px Arial';g.fillText(route[1],14,42);
      g.fillStyle='#f2f2f2';g.textAlign='right';g.font='28px Arial';g.fillText('התחנה הבאה:',w-14,98);g.font='bold 34px Arial';g.fillStyle='#ffd86b';g.fillText(pick(BSTOPS),w-14,134)});return SCRT[k]=new THREE.MeshBasicMaterial({map:t,toneMapped:false})}
  function dress(c,oi){oi=(oi|0)%BUSOPS.length;const op=BUSOPS[oi],t=c.t,L=t.L,W=t.W,hw=W/2;c.op=op;c.opi=oi;stripCar(c);const B=c.b,wz=t.wb/2,body=paintMat(op.base),low=paintMat(op.low);
    const add=(g,m,x,y,z,ry,sh,P)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;o.castShadow=sh!==false;o.receiveShadow=true;(P||B).add(o);return o};
    // v126: a modelled low-floor bus body instead of boxes. One radius R0 rounds every edge: vertical corners (quarter
    // cylinders), roof edges along and across the bus, sphere corners on top. The livery side planes stop at the corners
    // (their uv keeps the full-length canvas), the front wraps the windscreen round the corners, wheel arches are cut out
    // of the livery and lined, LED headlamps / DRL, bumper with grille, wipers, rabbit-ear mirrors on tubes, front name,
    // rear engine louvres and lamp clusters, plates, roof AC / hatches, indicator repeaters.
    const R0=.26,YT=2.82,zc=L/2-R0,xc=hw-R0,glassF=GLASS,blk=VMAT.dark,trim=new THREE.MeshStandardMaterial({color:C('#1b1e21'),roughness:.55,metalness:.1});
    add(new THREE.BoxGeometry(W-.04,.12,L-.06),VMAT.dark,0,FY-.07,0);
    const cyl=(r,h,t0,tl,m,x,y,z,ax)=>{const g=new THREE.CylinderGeometry(r,r,h,10,1,true,t0,tl);if(ax==='z')g.rotateX(PI/2);else if(ax==='x')g.rotateZ(PI/2);return add(g,m,x,y,z)};
    // vertical corners: [t0] for (+x,+z) (-x,+z) (+x,-z) (-x,-z), split in bands
    const VC=[[1,1,0],[-1,1,PI*1.5],[1,-1,PI*.5],[-1,-1,PI]];
    for(const[sx,sz,t0]of VC){const bands=sz>0?[[.35,.74,low],[.74,1.02,body],[1.02,2.55,glassF],[2.55,YT,body]]:[[.35,.74,low],[.74,YT,body]];
      for(const[a,b,m]of bands){const o=cyl(R0,b-a,t0,PI/2,m,sx*xc,(a+b)/2,sz*zc);if(m===glassF){o.renderOrder=3;o.castShadow=false}}}
    // roof edges along z and across, top corners, roof
    for(const s of[1,-1])cyl(R0,L-2*R0,s>0?PI/2:PI,PI/2,body,s*xc,YT,0,'z');
    for(const s of[1,-1])cyl(R0,W-2*R0,s>0?0:PI/2,PI/2,body,0,YT,s*zc,'x');
    for(const[sx,sz]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const ph=sx>0?(sz>0?PI/2:PI):(sz>0?0:PI*1.5);add(new THREE.SphereGeometry(R0,10,6,ph,PI/2,0,PI/2),body,sx*xc,YT,sz*zc)}
    add(new THREE.PlaneGeometry(W-2*R0,L-2*R0).rotateX(-PI/2),body,0,YT+R0,0);
    // livery sides between the corners
    {const sm=new THREE.MeshPhysicalMaterial({map:null,roughness:.32,metalness:.05,clearcoat:.85,clearcoatRoughness:.06,alphaTest:.5,side:THREE.DoubleSide});
      for(const s of[1,-1]){const m=sm.clone();m.map=sideTex(op,s<0,t);XENV.push(m);const g=new THREE.PlaneGeometry(L-2*R0,YT-.35),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,R0/L+uv.getX(k)*(L-2*R0)/L,uv.getY(k)*(YT-.35)/2.72);
        add(g,m,s*(hw+.002),(.35+YT)/2,0,s*PI/2,true)}}
    // wheel arch liners (the livery has the arch cut out) and a dark chassis between the wheels
    for(const s of[1,-1])for(const z of[wz,-wz]){const g=new THREE.CylinderGeometry(.66,.66,.5,16,1,true,0,PI);g.rotateZ(PI/2);const o=add(g,new THREE.MeshStandardMaterial({color:C('#0d0e0f'),roughness:.95,side:THREE.DoubleSide}),s*(hw-.25),.36,z,0,false);o.rotation.set(0,0,0)}
    add(new THREE.BoxGeometry(W-.5,.25,L-1.2),blk,0,.3,0,0,false);
    c.bk=add(new THREE.BoxGeometry(W-.3,1.4,L-1.2),new THREE.MeshStandardMaterial({color:C('#1a2024'),roughness:.9}),0,1.86,-.2,0,false);
    for(const s of[1,-1])add(new THREE.PlaneGeometry(L-.62,2.62-WB),GLASS,s*(hw-.012),(2.62+WB)/2,-.08,s*PI/2,false).renderOrder=3;
    // FRONT: lower panel, wrapped windscreen, black header with the LED sign
    const FZ=L/2;
    add(new THREE.PlaneGeometry(2*xc,.67),body,0,.35+.335,FZ);
    add(new THREE.PlaneGeometry(2*xc,.28),body,0,.88,FZ);
    {const m=add(new THREE.PlaneGeometry(2*xc,1.53),glassF,0,1.785,FZ-.005,0,false);m.renderOrder=3}
    add(new THREE.PlaneGeometry(2*xc,YT-2.55),trim,0,(2.55+YT)/2,FZ+.001,0,false);
    add(new THREE.BoxGeometry(2*xc+.04,.05,.05),trim,0,1.03,FZ+.01,0,false);
    // destination sign behind glass, route number
    const r=BUSROUTES[Math.floor(Math.random()*BUSROUTES.length)];c.route=r;add(new THREE.PlaneGeometry(2.0,.2),new THREE.MeshBasicMaterial({map:ledTex(r),toneMapped:false}),0,2.69,FZ+.006,0,false);
    // bumper: dark rounded beam with a slatted grille and the yellow plate
    add(rbox(W-.06,.24,.22,.08,2),trim,0,.5,FZ-.04);
    for(let k=0;k<3;k++)add(new THREE.BoxGeometry(1.0,.022,.03),blk,0,.44+k*.05,FZ+.075,0,false);
    const plateM=new THREE.MeshStandardMaterial({map:tex(256,56,(g,w,h)=>{g.fillStyle='#f6c400';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.fillStyle='#111';g.font='bold 40px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText((10+Math.random()*89|0)+'-'+(100+Math.random()*899|0)+'-'+(10+Math.random()*89|0),w/2+10,h/2+2);g.fillStyle='#1d4fa3';g.fillRect(4,4,24,h-8)}),roughness:.4});
    add(new THREE.BoxGeometry(.52,.115,.012),plateM,0,.66,FZ+.008,0,false);
    // LED headlamp clusters in the lower corners: black housing, three projectors, a DRL strip that follows the corner
    const hlG=new THREE.MeshStandardMaterial({color:C('#f2f4f6'),roughness:.08,metalness:.4,emissive:C('#fff6e6'),emissiveIntensity:.35}),drl=new THREE.MeshBasicMaterial({color:C('#f4f8ff'),toneMapped:false}),amb=new THREE.MeshBasicMaterial({color:C('#ffae2a'),toneMapped:false});
    for(const s of[1,-1]){add(rbox(.62,.2,.06,.05,2),trim,s*(xc-.3),.83,FZ+.012,0,false);
      for(let k=0;k<3;k++){const g=new THREE.CylinderGeometry(.045,.045,.03,16);g.rotateX(PI/2);add(g,hlG,s*(xc-.12-k*.15),.84,FZ+.04,0,false)}
      add(new THREE.BoxGeometry(.5,.025,.02),drl,s*(xc-.32),.92,FZ+.045,0,false);add(new THREE.BoxGeometry(.12,.04,.02),amb,s*(xc-.62),.84,FZ+.045,0,false);
      // repeater on the side near the front, and a second near the rear
      add(new THREE.BoxGeometry(.02,.05,.12),amb,s*(hw+.012),.9,L/2-1.2,0,false);add(new THREE.BoxGeometry(.02,.05,.12),amb,s*(hw+.012),.9,-L/2+2.2,0,false)}
    // operator name on the front panel
    add(new THREE.PlaneGeometry(.9,.2),new THREE.MeshBasicMaterial({map:tex(256,56,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=op.txt;g.font='bold 40px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(op.name,w/2,h/2)}),transparent:true,depthWrite:false}),0,.83,FZ+.004,0,false);
    // wipers parked on the bottom of the windscreen
    for(const s of[1,-1]){const o=add(new THREE.BoxGeometry(.95,.018,.02),blk,s*.55,1.1,FZ+.025,0,false);o.rotation.z=s*.06}
    // rabbit-ear mirrors: a tube from the top corner that arches forward and down, mirror head with a dark glass
    for(const s of[1,-1]){const cu=new THREE.CatmullRomCurve3([new THREE.Vector3(s*(hw-.05),2.62,FZ-.25),new THREE.Vector3(s*(hw+.22),2.75,FZ-.05),new THREE.Vector3(s*(hw+.36),2.62,FZ+.22),new THREE.Vector3(s*(hw+.34),2.35,FZ+.42)]);
      add(new THREE.TubeGeometry(cu,16,.022,6,false),trim,0,0,0,0,false);add(rbox(.14,.42,.22,.05,2),trim,s*(hw+.34),2.13,FZ+.44);
      add(new THREE.PlaneGeometry(.18,.36),VMAT.glass,s*(hw+.34),2.13,FZ+.32,PI,false)}
    // REAR: engine bay with louvres, rear window, vertical lamp clusters, bumper, plate
    const RZ=-L/2;
    add(new THREE.PlaneGeometry(2*xc,1.01).rotateY(PI),body,0,.74+.505,RZ);add(new THREE.PlaneGeometry(2*xc,.39).rotateY(PI),low,0,.35+.195,RZ);
    add(new THREE.PlaneGeometry(2*xc,YT-2.55).rotateY(PI),body,0,(2.55+YT)/2,RZ);
    add(new THREE.PlaneGeometry(2*xc,.8).rotateY(PI),trim,0,2.15,RZ-.001,0,false);
    {const m=add(new THREE.PlaneGeometry(2*xc-.2,.66).rotateY(PI),glassF,0,2.17,RZ-.006,0,false);m.renderOrder=3}
    add(new THREE.BoxGeometry(1.6,.62,.03),trim,0,1.15,RZ-.012,0,false);for(let k=0;k<9;k++)add(new THREE.BoxGeometry(1.5,.03,.05),blk,0,.9+k*.062,RZ-.03,0,false);
    for(const s of[1,-1]){add(rbox(.22,.75,.06,.05,2),trim,s*(xc-.05),1.3,RZ-.01,0,false);add(new THREE.BoxGeometry(.16,.3,.02),VMAT.tail,s*(xc-.05),1.42,RZ-.045,0,false);add(new THREE.BoxGeometry(.16,.12,.02),amb,s*(xc-.05),1.15,RZ-.045,0,false);add(new THREE.BoxGeometry(.16,.1,.02),new THREE.MeshStandardMaterial({color:C('#e9ecee'),roughness:.1}),s*(xc-.05),1.0,RZ-.045,0,false)}
    add(rbox(W-.06,.26,.2,.08,2),trim,0,.48,RZ+.05);add(new THREE.BoxGeometry(.52,.115,.012).rotateY(PI),plateM,0,.7,RZ-.01,0,false);
    add(new THREE.PlaneGeometry(.8,.2).rotateY(PI),new THREE.MeshBasicMaterial({map:ledTex([r[0],'']),toneMapped:false}),0,2.69,RZ-.006,0,false);
    // roof: AC pod with grilles, a second unit at the rear, two escape hatches
    {const acM=new THREE.MeshStandardMaterial({color:C('#e9ebeb'),roughness:.45});add(rbox(1.9,.32,3.4,.13,3),acM,0,YT+R0+.15,1.1);for(let k=0;k<4;k++)add(new THREE.BoxGeometry(1.4,.012,.32),blk,0,YT+R0+.315,.0+k*.72,0,false);
      add(rbox(1.5,.2,1.3,.08,2),acM,0,YT+R0+.09,-4.5);for(const z of[3.6,-1.6])add(new THREE.BoxGeometry(.8,.05,.8),new THREE.MeshStandardMaterial({color:C('#c9cdd0'),roughness:.5}),0,YT+R0+.025,z)}
    {const sd=new THREE.MeshBasicMaterial({map:ledTex([r[0],r[1]]),toneMapped:false});add(new THREE.PlaneGeometry(1.1,.18),sd,-(hw+.008),2.45,L/2-1.95,-PI/2,false)}
    // kerb-side doors: glazed plug leaves that swing out and slide
    c.dr=[];for(const d of DOORS){const G=new THREE.Group();G.position.set(-hw,0,d);B.add(G);const lv=[];for(const e of[-1,1]){const P=new THREE.Group();P.position.z=e*DW/4;G.add(P);
        add(new THREE.PlaneGeometry(DW/2-.04,2.62-FY-.08),GLASS,-.01,(2.62+FY)/2,0,-PI/2,false,P).renderOrder=3;
        add(new THREE.BoxGeometry(.04,2.62-FY-.04,.05),FRAME,-.01,(2.62+FY)/2,e*(DW/4-.03),0,false,P);add(new THREE.BoxGeometry(.04,.05,DW/2-.04),FRAME,-.01,2.58,0,0,false,P);add(new THREE.BoxGeometry(.04,.05,DW/2-.04),FRAME,-.01,FY+.04,0,0,false,P);add(new THREE.BoxGeometry(.045,.6,.05),FRAME,-.012,1.6,-e*(DW/4-.03),0,false,P);
        lv.push(P)}c.dr.push(lv)}
    c.dO=0;
    // interior
    const Gx=geos(t),I=new THREE.Group();B.add(I);c.bi=I;I.visible=false;
    const im=(g,m)=>{const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.castShadow=false;I.add(o);return o};
    im(Gx.floor,floorMat());im(Gx.fab,moq(op));im(Gx.pl,PLM);im(Gx.ye,YEM);im(Gx.gl,GLM);
    const sm=scrTex(r);for(const z of[3.95,-1.35]){const o=new THREE.Mesh(new THREE.PlaneGeometry(.84,.25),sm);o.position.set(0,CEIL-.28,z-.045);o.rotation.y=PI;I.add(o)}
    c.seats=Gx.Y.S;c.walk=Gx.Y.R;c.FY=FY;c.busDoors=DOORS;c.bus2=true;
  }
  // per frame: interior LOD and door animation (doors open when stopped next to a stop or when someone gets on/off)
  function update(dt){const cp=camera.position;for(const c of cars){if(!c.bus2||c.gone)continue;const d2=(c.x-cp.x)**2+(c.z-cp.z)**2,near=d2<75*75&&c.g.visible;if(c.bi.visible!==near){c.bi.visible=near;c.bk.visible=!near}
      const want=(c.dHold>0||(c.held>0&&Math.abs(c.vf)<.6))?1:0;c.dHold=Math.max(0,(c.dHold||0)-dt);c.dO=clamp(c.dO+(want-c.dO)*Math.min(1,dt*4),0,1);
      if(near||c.dO>.01)for(const lv of c.dr){lv.forEach((P,k)=>{const e=k?1:-1;P.position.x=-.12*Math.min(1,c.dO*2);P.position.z=e*(DW/4+.5*Math.max(0,c.dO*1.3-.3))})}}}
  return{dress,update,layout,FY,DOORS,DW}})();
function dressBus(c,oi){BUS2.dress(c,oi)}
