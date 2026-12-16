import sys, os
# v85: קניון ההדרים is an indoor mall (mallx.js outside, mall.js inside); homes as data (house2.js): 12 home styles, as many levels as the
# building has floors (+ basements), half the flats too; collect a house, H to go home, the home designer (floors, basements, furniture,
# finishes, named family); trees never stand on the asphalt; road traffic continues into the next lane instead of stopping at route ends.
D_ = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(D_, f), encoding='utf8').read()
R = [
 # ---- the mall: outside
 ("for(const bi of[1115,1267,...EYBIZB]){", rd('mallx.js') + "    for(const bi of[1115,1267,...EYBIZB]){"),
 ("const[px,pz,nx,nz,tx_,tz_]=at(Q,c,S_[j]),ry=Math.atan2(nx,nz),[,name,cat,bg,fg,sub,v]=S;nS++;",
  "const[px,pz,nx,nz,tx_,tz_]=at(Q,c,S_[j]),ry=Math.atan2(nx,nz),[,name,cat,bg,fg,sub,v]=S;nS++;if(bi===1267){if(!MALL_SH.some(q=>q.name===name))MALL_SH.push({cat,name,bg,fg,sub,v});return}"),
 ("sh:{cat,name,bg,fg,sub,v}})})}", "sh:{cat,name,bg,fg,sub,v}})});if(bi===1267)MALLX(b,Q,c,y)}"),
 # ---- the mall: inside, and shops opened from it lead back into it
 ("return ESHOP})();", "return ESHOP})();\n" + rd('mall.js')),
 ("if(D.k==='eshop')ESHOP(K,R,D);", "if(D.k==='mall')MALL(K,R,D,V);else if(D.k==='eshop'){ESHOP(K,R,D);if(V.mall){const M_=V.mall,ui=V.ui;K.back=()=>enter(M_,{at:ui});K.backT='חזרה לקניון ההדרים'}}"),
 ("D.k==='office'||D.k==='terminal'?'#2c3e48'", "D.k==='office'||D.k==='terminal'||D.k==='mall'?'#2c3e48'"),
 # ---- homes
 ("return{scene,family,famTitle,aptsOn}})();window.__HOMES=HOMES;", rd('house2.js') + "\nreturn{scene,family,famTitle,aptsOn}})();window.__HOMES=HOMES;"),
 ("if(D.k==='house'){flat(K,D,0,0,0);return}", "if(D.k==='house'){if(HOUSE2.scene(K,R,D,V))return;flat(K,D,0,0,0);return}"),
 ("flat(K,D,f,V.a,aptNum(D,f,V.a));K.back=", "if(!HOUSE2.flat2(K,R,D,f,V.a,aptNum(D,f,V.a)))flat(K,D,f,V.a,aptNum(D,f,V.a));K.back="),
 ("if(window.SEAT&&game.mode==='play'&&SEAT.act(code))return;",
  "if(window.HOUSE2&&game.mode==='play'){if(HOUSE2.key(code))return;if(code==='KeyH'&&!player.car&&!player.veh){HOUSE2.goHome();return}}if(window.SEAT&&game.mode==='play'&&SEAT.act(code))return;"),
 # ---- trees: never on the asphalt (trunk + a ring around it)
 ("const h=hs(x*1.7,z*.3);", "const h=hs(x*1.7,z*.3);{const k=Math.min(1.3,.35+r*.25);let rd=false;for(const[a,b]of[[0,0],[k,0],[-k,0],[0,k],[0,-k]])if(mask(x+a,z+b)&1){rd=true;break}if(rd){window.__nRd=(window.__nRd||0)+1;continue}}"),
 ("BUSH.push([x,meshY(x,z)+.3,z,Math.min(1.4,r*.9)])}", "if(mask(x,z)&1)continue;BUSH.push([x,meshY(x,z)+.3,z,Math.min(1.4,r*.9)])}"),
 # ---- traffic: continue into the next lane at a route's end; rare short stops
 ("function drive(c,dt){const a=c.ai,L=a.L;", rd('traffic2.js') + "function drive(c,dt){const a=c.ai,L=a.L;"),
 ("if(rem<14){if(L.join&&rem<8){c.ai=null;joinTraffic(c);c.traffic=true;return}",
  "if(rem<16&&!L.join&&!a.noNx){const N=nextLn(c,a);if(N){a.L=N.L;a.k=N.k;return}a.noNx=1}if(rem<14){if(L.join&&rem<8){c.ai=null;joinTraffic(c);c.traffic=true;return}"),
 ("follow(c,tg.x,tg.z,want,dt);", "if(a.hold>0){a.hold-=dt;want=0}else if(Math.random()<dt*.002&&Math.abs(c.vf)>6)a.hold=2+Math.random()*3.5;follow(c,tg.x,tg.z,want,dt);"),
 # ---- version
 ("גרסה 84.1 · קרסו מתוקן · ", "גרסה 85.1 · כפתור לאסוף בית בכל בית ודירה (H) · קניון ההדרים מקורה עם החנויות בפנים · לאסוף בית ולעצב אותו (H הביתה) · 12 סגנונות בתים מבפנים · בלי עצים על הכביש · תנועה שלא נתקעת · "),
 ("textContent='גרסה 84.1 · עולם פתוח", "textContent='גרסה 85.1 · עולם פתוח"),
 ("vb.textContent='גרסה 84.1'", "vb.textContent='גרסה 85.1'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:80], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
