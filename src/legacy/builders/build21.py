import sys
GY=open('israel_gy.js').read()
HJ=open('hoods.js').read();_m='mesh(hRoad.geo(),roadMat,false);';assert HJ.count(_m)==1;HJ=HJ.replace(_m,open('cities.js').read()+'\n'+_m)
IJ=open('israel.js').read().replace('/*HOODS*/',HJ)
LJ=open('liner.js').read()
LINER_CFG="""  liner:{m:45000,S:124,AR:9.4,cd0:.023,cl0:.28,CLa:5.2,stall:.24,flaps:true,pr:1.05,rr:2.6,yr:.45,crash:6,rot:-.15,vr:120,mb:.62,tr:.8,
    thrust:(V,s)=>V.thr*262000,pts:[['n',V3(0,0,15.25)],['l',V3(2.85,0,0)],['r',V3(-2.85,0,0)],['t',V3(0,2.55,-15.5)],['wl',V3(17.9,3.55,-4.3)],['wr',V3(-17.9,3.55,-4.3)],['p',V3(0,2.6,19.6)],['b',V3(0,1.42,0)]]},
"""
ZN=r"""const STR_NS=['הירקון','בן יהודה','דיזנגוף','המלך ג׳ורג׳','אבן גבירול','ויצמן','נמיר','דרך בגין','איילון'],STR_EW=['נורדאו','ארלוזורוב','גורדון','פרישמן','בוגרשוב','אלנבי','שדרות רוטשילד','יהודה הלוי','דרך שלמה'];
const stName=s=>/^(דרך|שדרות)/.test(s)?s:'רחוב '+s;
const zoneName=(x,z)=>{const r=ISR.zone(x,z);if(r)return r;if(onPier(x,z))return'נמל תל אביב';if(z<-284&&Math.abs(x)<220)return'הרצליה · האי';if(z>284&&Math.abs(x)<240)return inTown(x,z,4)?'כפר בן שמן':'יער בן שמן';if(isleD(x,z)>268)return'חוף גורדון';
  if(Math.abs(x)<HALF+RH&&Math.abs(z)<HALF+RH){const u=((x+HALF)%P+P)%P,v=((z+HALF)%P+P)%P,ri=Math.round((x+HALF)/P),rj=Math.round((z+HALF)/P),rx=u<RH||u>P-RH,rz=v<RH||v>P-RH;if(rx&&rz)return STR_NS[ri]+' פינת '+STR_EW[rj];if(rx)return stName(STR_NS[ri]);if(rz)return stName(STR_EW[rj])}
  const i=Math.floor((x+HALF)/P),j=Math.floor((z+HALF)/P);if(i<0||j<0||i>=N||j>=N)return'הטיילת';if(i>=3&&i<=6&&j>=1&&j<=4)return'מרכז העיר · מגדלי רוטשילד';if(i<=2&&j>=5)return'יפו העתיקה';if(j>=5)return'פלורנטין';if(j<=1)return'הצפון הישן';return i<3?'כרם התימנים':'שרונה'};window.__zoneName=zoneName;"""
OLDZN="const zoneName=(x,z)=>{if(onPier(x,z))return'הרציף';if(isleD(x,z)>268)return'חוף הים';const i=Math.floor((x+HALF)/P),j=Math.floor((z+HALF)/P);if(i<0||j<0||i>=N||j>=N)return'הטיילת';if(i>=3&&i<=6&&j>=1&&j<=4)return'רובע המגדלים';if(i<=2&&j>=5)return'העיר העתיקה';if(j>=5)return'שכונת התאנה';if(j<=1)return'הצפון הלבן';return i<3?'רחובות הים':'הגבעה המזרחית'};"
R=[
("function groundY(x,z){",GY+"function groundY(x,z){"),
("  if(x>286&&x<350&&z>-322&&z<322)return .12;\n","  if(x>286&&x<350&&z>-322&&z<322)return .12;\n  {const ey=eastY(x,z);if(ey!==null)return ey}\n"),
("// building ledges: a slim cornice band at every floor line",IJ+"\n// building ledges: a slim cornice band at every floor line"),
("/* =========================================================== HELICOPTER",LJ+"\n/* =========================================================== HELICOPTER"),
("o.kind==='biz'?makeBiz(o.li):","o.kind==='liner'?makeLiner(o.li):o.kind==='biz'?makeBiz(o.li):"),
("o.kind==='biz'?'מטוס מנהלים':'מטוס קל'","o.kind==='liner'?'מטוס נוסעים':o.kind==='biz'?'מטוס מנהלים':'מטוס קל'"),
("const JK=V=>V.kind==='jet'||V.kind==='biz';","const JK=V=>V.kind==='jet'||V.kind==='biz'||V.kind==='liner';"),
("  biz:{m:7600,",LINER_CFG+"  biz:{m:7600,"),
("V.kind==='biz'?'מטוס מנהלים: Shift","V.kind==='liner'?'מטוס נוסעים: Shift/Ctrl מצערת · W/S · A/D · Q/E · V מדפים (המראה עם 10°–20°) · G גלגלים · Space בלמים':V.kind==='biz'?'מטוס מנהלים: Shift"),
("isP?(V.kind==='biz'?20:","isP?(V.kind==='liner'?46:V.kind==='biz'?20:"),
("isP?(JK(V)?3.6:2.6)","isP?(V.kind==='liner'?8.5:JK(V)?3.6:2.6)"),
("else if(V.kind==='jet'||V.kind==='biz'){","else if(V.kind==='jet'||V.kind==='biz'||V.kind==='liner'){"),
("j:V.kind==='biz'?2:","j:V.kind==='liner'?3:V.kind==='biz'?2:"),
("kind:P.c.j==2?'biz':","kind:P.c.j==3?'liner':P.c.j==2?'biz':"),
("newBoat(372,120,PI,2);","newBoat(-330,-140,PI,2);"),
("const AIP=newPlane(","const LN0=newPlane(378,190,-PI/2,{kind:'liner',li:0});newPlane(378,-190,-PI/2,{kind:'liner',li:2});\nconst AIL=newPlane(1000,0,0,{ai:true,ph:.4,kind:'liner',li:1,R:1350,sp:95,alt:430});AIL.onG=false;AIL.gearUp=true;\nconst AIP=newPlane("),
("window.__veh={LIST,enter,exit,P0,J0,BZ0,H0,MAT};","window.__veh={LIST,enter,exit,P0,J0,BZ0,H0,MAT,LN0};"),
("if(window.drawForestMap)drawForestMap(g,k,X);","if(window.drawForestMap)drawForestMap(g,k,X);if(window.drawIsraelMap)drawIsraelMap(g,k,X);"),
("function updateCars(dt){\n  let tr=0;","function updateCars(dt){\n  let tr=0;ISR.update(dt);"),
("else if(c.ai.mode==='race')updateRacer(c,dt)}","else if(c.ai.mode==='race')updateRacer(c,dt);else if(c.ai.mode==='road')ISR.drive(c,dt)}"),
("function spawnPed(){","function spawnPed(){if(ISR.ped())return;"),
("function pedRoute(h,bi,bj){const a=h.ai;","function pedRoute(h,bi,bj){const a=h.ai;if(a.zone){pedTarget(h);return}"),
("function pedTarget(h){const a=h.ai,c=blockC(a.bi,a.bj);","function pedTarget(h){const a=h.ai;if(a.zone){const q=a.zone,t=Math.random();a.tx=q[0]+(q[2]-q[0])*t+rnd(-.4,.4);a.tz=q[1]+(q[3]-q[1])*t+rnd(-.4,.4);return}const c=blockC(a.bi,a.bj);"),
("     if(d<.7){\n        const k=CO[a.co];","     if(d<.7&&a.zone){pedTarget(h);if(Math.random()<.3)a.wait=rnd(1,5)}else if(d<.7){\n        const k=CO[a.co];"),
("if(isleD(h.x+tx*6,h.z+tz*6)>284){","if(isleD(h.x+tx*6,h.z+tz*6)>284&&!ISR.land(h.x+tx*6,h.z+tz*6)){"),
(OLDZN,ZN),
("parkCars();initPicks();","parkCars();ISR.park();initPicks();"),
("MS=1.6,MR=820","MS=1.6,MR=930"),
("TR_.push({x:o[0],z:o[1],s:o[2],v,m,d:0})","TR_.push({x:o[0],z:o[1],s:o[2],v,m,d:0,y:groundY(o[0],o[1])})"),
("SP.center.set(t.x,4*t.s,t.z)","SP.center.set(t.x,4*t.s+(t.y||0),t.z)"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build21 ok')
