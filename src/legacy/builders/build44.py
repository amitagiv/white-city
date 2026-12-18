import sys
# v54: every building's homes are different and lived in (homes.js inside INT): lobby → lift/stairs → landings with front doors →
# seeded flats (plan, style, rooms) with families you can talk to; kids are small with bigger heads.
HJ = open('homes.js', encoding='utf8').read()
WR = open('winrooms.js', encoding='utf8').read() + '\n'
R = [
 ("function build(D){const K=newCtx(),R=(()=>{let s=Math.floor((D.seed||.5)*1e9)%2147483647||7;",
  HJ + "\nfunction build(D,V){V=V||{};const K=newCtx(),R=(()=>{let s=(Math.floor((D.seed||.5)*1e9)+(V.f||0)*7919+((V.a===undefined?-1:V.a)+1)*104729)%2147483647||7;"),
 ("else apartment(K,R,D.k==='home');", "else HOMES.scene(K,R,D,V);"),
 ("function enter(D){if(player.car||player.veh)return;fade(()=>{clear();cur=build(D);", "function enter(D,V){if(player.car||player.veh)return;fade(()=>{clear();cur=build(D,V);cur.V=V||{};"),
 ("h.onG=true;h.h=0;h.sit=null;camYaw=0;", "h.onG=true;h.h=s[2]||0;h.sit=null;camYaw=h.h;"),
 ("return{k:'E',t:cur.D.k==='cabin'?'חזרה לשרוול':'יציאה החוצה',f:exit};",
  "return cur.K.back?{k:'E',t:cur.K.backT,f:cur.K.back}:{k:'E',t:cur.D.k==='cabin'?'חזרה לשרוול':'יציאה החוצה',f:exit};"),
 ("  if(cur){const e=cur.K.exit;",
  "  if(cur){const e=cur.K.exit;{const ed=hyp(h.x-(IX+e[0]),h.z-(IZ+e[1]+.6));let ba=null,bd=9;for(const a of cur.K.acts||[]){const ax=a.n?a.n.x:IX+a.x,az=a.n?a.n.z:IZ+a.z,d=hyp(h.x-ax,h.z-az);if(d<(a.r||1.4)&&d<bd&&(d<ed||ed>1.6)){bd=d;ba=a}}if(ba)return{k:'E',t:ba.t,f:ba.f}}"),
 ("  // exit door on the inside of the entrance wall\n  {const L=[];", "  // exit door on the inside of the entrance wall\n  if(!K.noDoor){const L=[];"),
 ("if(AO&&AO.on){AO.render();", "if(AO&&AO.on&&!INTON){AO.render();"),
 ("l.intensity=K.bright?.9:1.0", "l.intensity=K.li||(K.bright?.9:1.0)"),
 ("HEMI.intensity=K.bright?.25:.45", "HEMI.intensity=K.hemi||(K.bright?.25:.45)"),
 ("scene.add(G);\n  const bx=[];for(const[x0,x1,z0,z1,y1,y0]of K.COL)", "scene.add(G);window.__intDim=K.bright?0:1;{const e=K.env||(K.bright?1:.4);M.wall.envMapIntensity=.55*e;M.furn.envMapIntensity=e;M.shiny.envMapIntensity=e;M.stoneW.envMapIntensity=e;G.traverse(o=>{if(o.isMesh&&o.material&&!Object.values(M).includes(o.material)&&o.material.envMapIntensity!==undefined)o.material.envMapIntensity*=e})}\n  const bx=[];for(const[x0,x1,z0,z1,y1,y0]of K.COL)"),
 ("hemi.intensity=lerp(.22,.5,nightF)", "hemi.intensity=lerp(.22,.5,nightF)*(INTON&&window.__intDim?.3:1)"),
 ("sun.intensity=e<-.02?.5*nightF+.06:lerp(.8,2.35,smooth(0,.4,e))", "sun.intensity=(INTON&&window.__intDim?.25:1)*(e<-.02?.5*nightF+.06:lerp(.8,2.35,smooth(0,.4,e)))"),
 ("newHuman(IX+x,IZ+z,{state:'stand',sit:'bench',h,keep:true})", "newHuman(IX+x,IZ+z,{state:'stand',sit:'bench',h,keep:true,y:IY})"),
 ("newHuman(IX+x,IZ+z,{state:'stand',h,keep:true})", "newHuman(IX+x,IZ+z,{state:'stand',h,keep:true,y:IY})"),
 ("{spd:rnd(1,1.45),keep:true}", "{spd:rnd(1,1.45),keep:true,y:IY}"),
 ("const glassD=new THREE.MeshStandardMaterial({color:C('#71889a'),roughness:.06,metalness:.55,envMapIntensity:2.1});", WR + "const glassD=roomGlass(0);"),
 ("const glassL=new THREE.MeshStandardMaterial({color:C('#7a8790'),roughness:.08,metalness:.6,envMapIntensity:1.3,emissive:C('#ffcf8a'),emissiveIntensity:0});", "const glassL=roomGlass(1);"),
 ("glassL.emissiveIntensity=nightF*1.35;", "ROOMU.n.value=nightF;glassL.userData.uLit.value=Math.min(1,nightF*1.25);"),
 ("const CAP={1:6500,4:4000,0:5500,3:1500,'3b':1500,9:900,sh:900,gD:10000,gL:6000,gS:900,cu:7000};",
  "const CAP={1:6500,4:4000,0:5500,3:1500,'3b':1500,9:900,sh:900,gD:10000,gL:6000,gS:900,cu:7000,ac:3500};\n// outdoor air-conditioner units under many windows (Israel!), with the bracket and the condensate pipe\nconst ACG=U([[.84,.58,.3,0,0,.17,'#eceae5'],[.02,.5,.02,-.12,0,.325,'#bdbab3'],[.52,.48,.02,-.12,0,.322,'#4a4d50'],[.2,.4,.02,.27,0,.322,'#d9d6cf'],[.05,.05,.34,-.36,-.31,.17,'#7d8083'],[.05,.05,.34,.36,-.31,.17,'#7d8083'],[.04,.6,.04,.36,.58,.05,'#f2f1ec'],[.03,.03,.5,.3,-.28,.12,'#8a8d90']]);"),
 ("IM.cu=new THREE.InstancedMesh(CU,curM,CAP.cu);", "IM.cu=new THREE.InstancedMesh(CU,curM,CAP.cu);IM.ac=new THREE.InstancedMesh(ACG,trimM,CAP.ac);"),
 ("m.castShadow=k==='1'||k==='4'", "m.castShadow=k==='ac'||k==='1'||k==='4'"),
 ("if(o.sh>.05)o.C=", "if((o.st===1&&h*41%1<.3)||(o.st===0&&h*43%1<.16))o.A=mat(o,(h*47%1-.5)*.9,o.st===1?-1.47:-1.2);if(o.sh>.05)o.C="),
 ("if(o.C)put(IM.cu,o.C)}", "if(o.C)put(IM.cu,o.C);if(o.A)put(IM.ac,o.A)}"),
 ("o.b[3].scale.setScalar(me?.001:1)", "o.b[3].scale.setScalar(me?.001:(h.hk||1))"),
 ("גרסה 53 · מטוסי נוסעים אמיתיים · גלגלים מתקפלים · מסלולים חדשים בנתב״ג · התנגשויות מטוסים · ",
  "גרסה 54 · כל דירה שונה · משפחות בבתים · מעלית וקומות · חלונות עם חדרים · מזגנים על הבניינים · "),
 ("textContent='גרסה 53 · עולם פתוח", "textContent='גרסה 54 · עולם פתוח"),
 ("vb.textContent='גרסה 53'", "vb.textContent='גרסה 54'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:70]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build44 ok')
