/* ---------- v153: where the shops of SHOPX stand (inside the INT scope, after inplace.js).
   TELE  a shop you enter through its door (Karaso, the strip, the mall): the room, its glass front, and behind it a real picture of the street taken from the door
   SHOPG the shops you look into through the glass of Karaso and the strip: built when you come near, dropped again when you leave. __SHOPG ---------- */
const SDIM={CAFE:[10,11,3.7],BAKERY:[8.4,10,3.5],PIZZA:[8,10.5,3.5],FAST:[8.6,10.5,3.5],REST:[10,11.5,3.6],GRILL:[8.8,11,3.4],SUSHI:[9,11.5,3.4],BAR:[8.6,11,3.5],SUPER:[14,17,3.9],PRODUCE:[10,11.5,3.6],FISH:[8,9.5,3.4],BUTCHER:[7,9,3.3],DRINKS:[8,11,3.4],PHARM:[12,14,3.7],CLINIC:[10,11,3.2],
  FASHION:[8,11.5,3.5],SHOES:[7,10,3.3],JEWEL:[6.4,8,3.2],BARBER:[6.8,10.5,3.4],GYM:[13,15,4.2],LAUNDRY:[6.8,9.5,3.2],BOOKS:[7,10.5,3.4],FLORIST:[7.2,9,3.4],BANK:[9.5,10,3.4],OFFICE:[8,9.5,3.2],PHOTO:[7,10,3.3],GARAGE:[11,11,4.2],CARS:[10,10,3.8],HARDWARE:[9,11.5,3.5],HOME:[9,11,3.4],ELECTRO:[7.4,10,3.3],CANDY:[6.6,9,3.3],PETS:[8,10.5,3.4],CINEMA:[13,11,4.2]};
// ------------------------------------------------------------------ the street as it is right now, seen from the door
// drawn through the normal picture (same framebuffer format, so no shader is compiled again) and copied into one texture
let svT=null,svA=16/9;const SVF=78,SVD=9;
function streetPic(D,V){const n=[D.nx,D.nz],me=V&&V.mall,c=camera,keep={p:c.position.clone(),q:c.quaternion.clone(),f:c.fov,u:c.up.clone()},pv=player.hum;
  const h=me?Math.PI+pv.h:Math.atan2(n[0],n[1]),x=me?pv.x+Math.sin(h)*.6:D.fx+n[0]*.75,z=me?pv.z+Math.cos(h)*.6:D.fz+n[1]*.75,y=(me?pv.y:D.y)+1.6,pt=renderer.getRenderTarget(),ug=GLASS.U.gPk.value,vis=[];
  for(const o of pool)if(o._h===pv&&o.m.visible){o.m.visible=false;vis.push(o.m)}
  try{c.up.set(0,1,0);c.position.set(x,y,z);c.lookAt(x+Math.sin(h),y,z+Math.cos(h));c.fov=SVF;c.updateProjectionMatrix();c.updateMatrixWorld(true);c.matrixWorldInverse.copy(c.matrixWorld).invert();GLASS.U.gPk.value=0;svA=c.aspect;
    if(!me){try{WCCULL()}catch(e){}try{LODI.frame()}catch(e){}try{NAT.frame(0)}catch(e){}}
    if(POST){const P=POST,w=P.rt.width>>1,q=P.rt.height>>1;if(!svT||svT.w!==w||svT.h!==q){if(svT)svT.rt.dispose();const rt=new THREE.WebGLRenderTarget(w,q,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,wrapS:THREE.MirroredRepeatWrapping});svT={rt,w,h:q,texture:rt.texture,m:svT?svT.m:new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(12.)),1.);}'})}}
      renderer.setRenderTarget(P.rt);renderer.render(scene,c);svT.m.uniforms.t.value=P.rt.texture;P.quad.material=svT.m;renderer.setRenderTarget(svT.rt);renderer.render(P.sc2,P.cam)}
    else{const v=renderer.getDrawingBufferSize(new THREE.Vector2());if(!svT||svT.w!==v.x||svT.h!==v.y){if(svT)svT.texture.dispose();const t=new THREE.DataTexture(null,v.x,v.y,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=THREE.MirroredRepeatWrapping;t.encoding=THREE.sRGBEncoding;t.__wcNoRel=1;t.__wcKeep=1;svT={texture:t,w:v.x,h:v.y}}
      renderer.setRenderTarget(null);renderer.render(scene,c);renderer.copyFramebufferToTexture(new THREE.Vector2(0,0),svT.texture)}}catch(e){console.warn('street',e)}
  finally{renderer.setRenderTarget(pt);for(const m of vis)m.visible=true;c.position.copy(keep.p);c.quaternion.copy(keep.q);c.up.copy(keep.u);c.fov=keep.f;c.updateProjectionMatrix();c.updateMatrixWorld(true);c.matrixWorldInverse.copy(c.matrixWorld).invert();GLASS.U.gPk.value=ug}
  if(svT){const t=svT.texture;t.__wcGPU=1;/* lives on the graphics card only: never upload it again */if(t.wrapS!==THREE.MirroredRepeatWrapping)t.wrapS=THREE.MirroredRepeatWrapping}return svT}
// ------------------------------------------------------------------ enter-through-the-door shops
function TELE(K,R,D,V){const sh=D.sh||{cat:'office',name:D.name||'חנות',bg:'#333',fg:'#fff'},L=SHOPX.look(sh);
  if(V.hall){ESHOP(K,R,D);/* straight into the hall: its doors are closed behind you */SB(K,2.4,2.8,.1,0,1.4,9.06,'#5a1a22');solid(K,-1.3,1.3,8.9,9.12,3);K.spawn=[0,10.6,0];K.exit=[0,9.7];K.back=()=>enter(D,{});K.backT='חזרה ללובי';return}
  let[W,Dp,H]=SDIM[L.k]||SDIM.OFFICE;if(DEC.LO&&W>11){W*=.85;Dp*=.85}
  const S=SHOPX.build({sh,W,D:Dp,H,seed:Math.floor((D.seed||.5)*1e6)%99991+7,dx:0,mode:'tele'}),g=S.grp;g.add(SHOPX.shell(S.L,W,Dp,H,true));
  // the glass front: plinth, mullions, transom, header, double door that you leave by
  const Q=DEC.newQ(),p=DEC.painter(Q,new THREE.Matrix4()),fc=/^#[0-3]/.test(S.L.ce||'')?'#1b1c1e':'#3a3d40',top=Math.min(2.9,H-.35);p.b('P',W,H-top,.16,0,top,0,S.L.wl[1]);p.r('M',W,.08,.14,0,top-.04,0,fc,.01);p.r('M',W,.06,.12,0,2.28,0,fc,.01);
  for(const s of[-1,1]){const x0=.96,w=W/2-x0,n=Math.max(1,Math.round(w/1.5));p.r('P',w,.16,.16,s*(x0+w/2),0,0,'#4a4d50',.01);for(let k=0;k<=n;k++)p.r('M',.06,top,.12,s*(x0+w*k/n),0,0,fc,.008);for(let k=0;k<n;k++)p.b('N',w/n-.06,top-.2,.012,s*(x0+w*(k+.5)/n),.16,0,'#ffffff');
    // the leaf
    p.r('M',.9,.08,.05,s*.47,.02,0,fc,.008);p.r('M',.9,.07,.05,s*.47,2.18,0,fc,.008);for(const q of[-1,1])p.r('M',.06,2.2,.05,s*.47+q*.42,.02,0,fc,.008);p.b('N',.8,2.1,.012,s*.47,.09,0,'#ffffff');p.r('M',.028,1.0,.035,s*.12,.7,.06,'#cfd3d6',.012);p.r('M',.028,1.0,.035,s*.12,.7,-.06,'#cfd3d6',.012)}
  p.b('N',1.8,top-2.36,.012,0,2.34,0,'#ffffff');DEC.meshes(Q,g);
  if(V._sv){const h=2*SVD*Math.tan(SVF*Math.PI/360),w=h*svA,pg=new THREE.PlaneGeometry(w*3,h*1.6),pu=pg.attributes.uv,m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:V._sv.texture,toneMapped:!!POST,fog:false}));for(let i=0;i<4;i++)pu.setXY(i,pu.getX(i)*3-1,pu.getY(i)*1.6-.3);m.position.set(0,1.6,-SVD);g.add(m);m.name='street'}
  K.late=G=>{G.add(g);GLASS.dyn([[IX,IY+top/2,IZ,0,1,W/2,top/2]],'t')};K.free=()=>{if(g.parent)g.parent.remove(g);S.dispose();GLASS.dyn(null,'t')};
  solid(K,-W/2-.3,-W/2,-.2,Dp+.2,H);solid(K,W/2,W/2+.3,-.2,Dp+.2,H);solid(K,-W/2,W/2,Dp,Dp+.3,H);solid(K,-W/2,W/2,-.3,.05,H);solid(K,-W/2,W/2,0,Dp,H+.2,H);for(const c of S.col)solid(K,c[0],c[1],c[2],c[3],c[4]);
  let n=0;const mx=DEC.LO?6:12;K.acts=[];for(const q of S.ppl.sort((a,b)=>(b.staff||0)-(a.staff||0))){if(n++>=mx)break;const h=q.sit?seatNPC(K,q.x,q.z,q.ry):standNPC(K,q.x,q.z,q.ry);if(q.staff)K.acts.push({n:h,t:'לדבר עם הצוות · '+sh.name,f:()=>toast(sh.name,(S.L.say&&Math.random()<.4)?S.L.say:SAY(S.L.k),3)})}
  if(L.k==='CINEMA')K.acts.push({x:W/2-1,z:Dp-1.2,r:1.5,go:1,t:'להיכנס לאולם 1',f:()=>enter(D,{hall:1})});
  K.lights=[[0,H-.5,Dp*.3],[0,H-.5,Dp*.74],[0,H-.6,Dp*.5]];K.li=/^#[0-3]/.test(S.L.ce||'')?.85:.7;K.hemi=/^#[0-3]/.test(S.L.ce||'')?.3:.42;K.exit=[0,-.1];K.spawn=[0,1.4,0];K.noDoor=true;K.name=sh.name+(sh.sub?' · '+sh.sub:'')}
const TALK={f:['מה תרצו להזמין? 😊','לשבת בפנים או לקחת?','יצא עכשיו, חם חם','תפריט על הקיר, תגידו לי מה בא לכם'],r:['אפשר לעזור למצוא משהו?','יש מבצע 1+1 על כל המדף הזה','הקופה כאן 🙂','תסתכלו בנחת, אני פה'],o:['בוקר טוב, איך אפשר לעזור?','קחו מספר ושבו, תכף קוראים לכם','אפשר לקבוע פגישה לשבוע הבא'],
  BARBER:['שב, עוד דקה אני איתך ✂️','קצר בצדדים, ארוך למעלה?'],GYM:['עוד סט אחד! 💪','לשתות מים בין הסטים'],LAUNDRY:['מוכן מחר בבוקר','מכונה 3 פנויה'],BUTCHER:['כמה גרם לפרוס?','לטחון פעם או פעמיים?'],GARAGE:['נבדוק לחץ אוויר ונגמור','הרכב מוכן בעוד שעה'],CINEMA:['פופקורן גדול או ענק? 🍿','הסרט מתחיל בעוד עשר דקות'],BAR:['מה מוזגים לך?','יש בירה חדשה מהחבית']};
const SAY=k=>{const a=TALK[k]||TALK[/CAFE|BAKERY|PIZZA|FAST|REST|GRILL|SUSHI/.test(k)?'f':/CLINIC|OFFICE|BANK|CARS/.test(k)?'o':'r'];return a[Math.random()*a.length|0]};
// ------------------------------------------------------------------ shops behind glass
const SHOPG=(()=>{const U=window.__SHOPU=window.__SHOPU||[],LO=DEC.LO,ON=new Map(),MAXN=LO?1:4,R0=LO?15:30;let t=0;const off=!!(window.__ULTRA||window.__MIN);
  function make(u){const S=SHOPX.build({sh:u.sh,W:u.W,D:u.D,H:u.H,seed:Math.abs(Math.floor(u.x*31+u.z*17))%99991+5,dx:0,mode:'glass'}),g=new THREE.Group(),ry=Math.atan2(-u.nx,-u.nz),c=Math.cos(ry),s=Math.sin(ry);g.add(S.grp,SHOPX.shell(S.L,u.W,u.D,u.H,true));g.position.set(u.x-u.nx*.22,u.y+(u.fy||.015),u.z-u.nz*.22);g.rotation.y=ry;g.name='shop_glass';
    g.traverse(m=>{if(m.name==='shop_goods')m.frustumCulled=false});scene.add(g);g.updateMatrixWorld(true);const N=[];for(const q of S.ppl.slice(0,LO?1:3)){const x=g.position.x+q.x*c+q.z*s,z=g.position.z-q.x*s+q.z*c,n=newHuman(x,z,{state:'stand',h:ry+q.ry,keep:true,y:u.y,sit:q.sit?'bench':undefined});n.y=u.y;N.push(n)}
    ON.set(u,{S,g,N})}
  function drop(u){const o=ON.get(u);scene.remove(o.g);o.S.dispose();for(const m of o.g.children[1].children)m.geometry.dispose();for(const n of o.N){const k=humans.indexOf(n);if(k>=0)humans.splice(k,1)}ON.delete(u)}
  function update(dt){if(off||(t-=dt)>0)return;t=.35;const x=camera.position.x,z=camera.position.z,y=camera.position.y;if(INTON||!U.length){for(const u of[...ON.keys()])drop(u);return}
    const L=[];for(const u of U){const dx=x-u.x,dz=z-u.z;if(Math.abs(dx)>60||Math.abs(dz)>60)continue;const f=dx*u.nx+dz*u.nz;if(f<-1)continue;const d=Math.hypot(dx,dz)+Math.abs(y-u.y-1.5)*.8;if(d<R0+(ON.has(u)?10:0))L.push([d-(ON.has(u)?2:0),u])}L.sort((a,b)=>a[0]-b[0]);const want=new Set(L.slice(0,MAXN).map(q=>q[1]));
    for(const u of[...ON.keys()])if(!want.has(u))drop(u);if(player.car&&Math.abs(player.car.vf||0)>9)return;
    for(const[,u]of L.slice(0,MAXN))if(!ON.has(u)){make(u);break}
    // the lamps of the nearest one (the walk-in houses use the same three lights and go first)
    if(!INP.cur&&L.length&&ON.has(L[0][1])){const u=L[0][1];LT.forEach((l,i)=>{const d=[1.2,3.4][i];if(d===undefined){l.intensity=0;return}l.position.set(u.x-u.nx*d,u.y+u.H-.4,u.z-u.nz*d);l.intensity=.55+nightF*.45;l.distance=7;l.decay=2});lit=true}else if(lit&&!INP.cur){for(const l of LT)l.intensity=0;lit=false}}
  let lit=false;return window.__SHOPG={update,ON,U}})();
