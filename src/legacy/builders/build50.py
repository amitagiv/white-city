import sys
# v60: ארץ חיה — land almost everywhere (two new regions: השרון והכרמל in the north up to Haifa's Carmel, הרי המזרח east of the highways down to
#  the southern sea), nine moshav villages with enterable houses, paved country roads with traffic, farm fields (wheat, crops, orchards, vineyards,
#  flowers, pastures), animals (cows, horses, sheep, goats, gazelles, boars), birds, ducks, villagers/hikers/farmers, countryside sounds.
LJ = open('life.js', encoding='utf8').read()
R = [
 ("window.__WILD=WILD;", "window.__WILD=WILD;\n" + LJ),
 ("{const wy=wildY(x,z);if(wy!==null){if(z<905){let m=wy;const ey=eastY(x,z);if(ey!==null&&ey>m)m=ey;const fy=forestY(x,z);if(fy!==null&&fy>m)m=fy;return m}return wy}}",
  "{const wy=wildY(x,z);if(wy!==null){if(WLG.mg(x,z)){let m=wy;const ey=eastY(x,z);if(ey!==null&&ey>m)m=ey;const fy=forestY(x,z);if(fy!==null&&fy>m)m=fy;const cy=cityY(x,z);if(cy!==null&&cy>m)m=cy;return m}return wy}}"),
 ("WILD.update(dt);", "WILD.update(dt);LIFE.update(dt);"),
 ("ISR.park();WILD.park();", "ISR.park();WILD.park();LIFE.park();"),
 ("return{update,drive,park,ped:()=>{if(Math.abs(focus.z)<1000&&focus.x<300&&!(focus.z>260&&focus.x>200))return false;",
  "return{lanes,update,drive,park,ped:()=>{if(Math.abs(focus.z)<1000&&focus.x<300&&!(focus.z>260&&focus.x>200)&&!(window.__WILD&&__WILD.inLand(focus.x,focus.z)))return false;"),
 ("const L=pick(Math.abs(focus.z)>1500?CLN:LANES)", "const L=pick((window.__LIFE&&__LIFE.lanes(focus))||(Math.abs(focus.z)>1500?CLN:LANES))"),
 ("function near(){return Math.abs(focus.z)>1500||", "function near(){return!!(window.__LIFE&&__LIFE.lanes(focus))||Math.abs(focus.z)>1500||"),
 ("rail(1052,-2935,-690);", "rail(1052,-2935,-1512);rail(1052,-1488,-690);"),
 ("rail(1068,-2935,-690);", "rail(1068,-2935,-1512);rail(1068,-1488,-690);"),
 ("rail(1081,-2935,-690);", "rail(1081,-2935,-1512);rail(1081,-1488,-690);"),
 ("rail(1158,690,3780);", "rail(1158,690,1990);rail(1158,2014,3780);"),
 ("rail(1171,690,3780);", "rail(1171,690,1990);rail(1171,2014,3780);"),
 ("if(row>=H){ready=true;try{", "if(row>=H){ready=true;try{if(window.__LIFE)__LIFE.mapDraw(g,X0,Z0,R)}catch(e){}try{"),
 ("const LAB=[['תל אביב',0,-60,0],", "const LAB=[...(window.__WLAB||[]),['תל אביב',0,-60,0],"),
 ("[-246,2590],[600,2146]);", "[-246,2590],[600,2146],[656,1250],[-120,1306],[486,-1000],[720,-1944],[-250,-1144],[1356,-1350],[1306,200],[1450,1706],[1456,3350],[1170,2002],[1066,-1500]);"),
 # version label
 ("גרסה 59 · ארץ הנחלים: יבשה חדשה עם נהרות, מפלים, אגם ודרכי עפר · ",
  "גרסה 60 · ארץ חיה: יבשה בכל המפה, כפרים, חיות, אנשים, שדות וכבישים · "),
 ("textContent='גרסה 59 · עולם פתוח", "textContent='גרסה 60 · עולם פתוח"),
 ("vb.textContent='גרסה 59'", "vb.textContent='גרסה 60'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
