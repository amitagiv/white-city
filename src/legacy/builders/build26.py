import sys
# v38: Haifa and Eilat (terrain branch), a bigger sea, more flyable aircraft at all three airports, a navigation HUD to the cities,
# friends' worlds (J) and the version tag.
NAV = r"""
/* ---------- navigation HUD: while flying, arrows and distances to the airports you can land at ---------- */
const NAV=(()=>{const DST=[['נתב״ג',319,0],['תל אביב',0,0],['ירושלים',740,0],['הרצליה',0,-640],['חיפה',690,-3041],['אילת',1030,4130]];let el=null,t=0;
  function update(dt){t-=dt;if(t>0)return;t=.2;const V=player.veh,air=V&&(V.type==='plane'||V.type==='heli')&&!INTON;
    if(!el){el=document.createElement('div');el.style.cssText='position:fixed;top:158px;left:10px;z-index:45;font:600 13px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.42);padding:6px 10px;border-radius:10px;pointer-events:none;direction:rtl;line-height:1.55;display:none';document.body.appendChild(el)}
    if(!air){if(el.style.display!=='none')el.style.display='none';return}
    const d=new THREE.Vector3();camera.getWorldDirection(d);const cy=Math.atan2(d.x,d.z),x=V.p.x,z=V.p.z;const AR=['⬆','⬈','➡','⬊','⬇','⬋','⬅','⬉'];
    let h='<div style="opacity:.75;font-size:12px">ניווט · שדות תעופה</div>';
    for(const[n,dx,dz]of DST){const wr=v=>((v+20000)%40000+40000)%40000-20000,ex=wr(dx-x),ez=wr(dz-z);const D=Math.hypot(ex,ez);let a=Math.atan2(ex,ez)-cy;a=Math.atan2(Math.sin(a),Math.cos(a));const k=((Math.round(-a/(Math.PI/4))%8)+8)%8;
      h+='<div>'+(D<60?'●':AR[k])+' '+n+' · '+(D<1000?Math.round(D)+' מ׳':(D/1000).toFixed(1)+' ק״מ')+'</div>'}
    if(el._h!==h){el._h=h;el.innerHTML=h}el.style.display='block'}
  return{update}})();
"""
SPAWN = ("newPlane(378,150,-PI/2,{kind:'liner',li:1});newPlane(378,-150,-PI/2,{kind:'liner',li:0});\n"
  "/* Haifa */newPlane(432,-3041,PI/2,{kind:'liner',li:2});newPlane(950,-3076,-PI/2,{kind:'biz',li:1});newPlane(972,-3076,-PI/2,{si:3});newHeli(996,-3042,PI/2,{li:1});newBoat(420,-3128,PI/2,1);newBoat(250,-3168,PI/2,4);\n"
  "/* Eilat */newPlane(1030,4378,PI,{kind:'liner',li:1});newPlane(1076,4150,PI,{kind:'liner',li:0});newPlane(1076,4292,PI,{kind:'biz',li:2});newPlane(1076,4246,PI,{si:2});newHeli(1076,4004,PI,{li:0});newBoat(726,4392,PI,3);newBoat(640,4446,PI/2,0);\n"
  "const AIP=newPlane(")
R = [
 ("{const ey=eastY(x,z);if(ey!==null)return ey}", "{const hy=hwyY(x,z);if(hy!==null)return hy}\n  {const ey=eastY(x,z);if(ey!==null)return ey}\n  {const cy=cityY(x,z);if(cy!==null)return cy}"),
 ("{const g=new THREE.PlaneGeometry(2600,2600);g.rotateX(-PI/2);",
  "{const g=new THREE.PlaneGeometry(14000,14000);g.rotateX(-PI/2);{const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*14000/2600,u.getY(k)*14000/2600)}"),
 ("function act(code){if(code==='KeyN')", "function act(code){if(code==='KeyJ'){MP.panel(true);return}if(code==='KeyN')"),
 ("const AIP=newPlane(", SPAWN),
 ("const DOORS=[];", NAV + "const DOORS=[];"),
 ("INT.update(dt);FAC3.update(dt);", "INT.update(dt);FAC3.update(dt);NAV.update(dt);"),
 ("גרסה 37 · חלונות, תריסים, אדני חלון, חלונות מדרגות וחזיתות חנויות בתלת־ממד אמיתי",
  "גרסה 38.2 · חיפה ואילת · עוד מטוסים · J — משחק עם חברים (עד 20 בעולם)"),
]
for fn in sys.argv[1:]:
    s = open(fn).read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w').write(s)
print('build26 ok')
