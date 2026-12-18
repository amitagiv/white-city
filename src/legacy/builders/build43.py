import sys
# v53: real airliner types (A320 / 787 / A350 / 747 / E190) with modelled, animated landing gear; gear animation on every retractable
# aircraft; two new LLBG runways on reclaimed land (08/26, 12/30) + a remote apron; aircraft collisions (plane/plane, plane/parked
# airliners, car/plane, wingtips vs buildings); more of the new real cars in traffic
def rd(n): return open(n, encoding='utf8').read()
MODS = rd('gear.js') + '\n' + rd('liners2.js') + '\n' + rd('runways.js') + '\n' + rd('acoll.js') + '\n'
RWY = ("// ---- v53: LLBG's new runways stand on reclaimed land: flat concrete pads (08/26, the link to the main runway, 12/30, the remote apron)\n"
       "const RWYPADS=[[25,462,-394,-346],[285,352,-346,-322],[214,266,-1006,-394],[266,362,-640,-394]];\n"
       "function rwyY(x,z){if(x<25||x>462||z<-1006||z>-322)return null;for(const p of RWYPADS)if(x>=p[0]&&x<=p[1]&&z>=p[2]&&z<=p[3])return .13;return null}\n")
PL_NEW = r"""  function planeLife(dt){const T=84;for(const p of PLN){p.ph=(p.ph+dt/T)%1;const f=p.ph,G=p.m.G;let x=240,z=-440,y=0,h=0,pit=0,gt=0,vis=true,air=false;
      if(p===PLN[0]){ // lands on 12/30 from the north over the sea, gear coming down on the approach, rolls out south
        if(f<.4){const u=f/.4;z=-1900+u*915;y=Math.max(0,110*Math.pow(1-u,1.35));air=y>0;pit=.05+.04*Math.max(0,(u-.85)/.15);gt=u<.3?1-u/.3:0}
        else if(f<.62){const u=(f-.4)/.22;z=-985+(1-(1-u)*(1-u))*545;pit=.09*Math.max(0,1-u*5)}
        else{z=-440;vis=f<.72}}
      else{ // departs from 08/26 to the east: lines up, rolls, rotates, climbs out and folds the gear
        z=-371;h=PI/2;
        if(f<.12){x=40;vis=f>.015}
        else if(f<.34){const u=(f-.12)/.22;x=40+u*u*320;pit=u>.9?(u-.9)*1.2:0}
        else if(f<.66){const u=(f-.34)/.32;x=360+u*1700;y=330*(1-Math.pow(1-u,2.2));air=true;pit=.12+.06*Math.min(1,u*6);gt=Math.min(1,Math.max(0,(u-.04)/.16))}
        else{x=9999;vis=false}}
      G.position.set(x,y+(air?.13:groundY(Math.min(1990,x),Math.max(-1006,z))),z);G.rotation.set(-pit,h,0,'YXZ');G.visible=vis;try{GEAR.set(p.m,gt)}catch(e){}}}
"""
R = [
 ("function milY(x,z){", RWY + "function milY(x,z){{const r=rwyY(x,z);if(r!==null)return r}"),
 ("V.kind==='liner'?'a320'", "V.kind==='liner'?(V.lt||'a320')"),
 ("else R.position.set(0,0,zOf(V,k));", "else if(m.lt&&LT[m.lt])R.position.set(0,LT[m.lt].lift,-LT[m.lt].zr);else R.position.set(0,0,zOf(V,k));"),
 ("if(o===m.disc||o===m.fl||o===m.fl2)return;", "if(o===m.disc||o===m.fl||o===m.fl2)return;if((m.lt&&m.gear&&isUnder(o,m.gear))||o.userData.wckeep)return;"),
 ("m.gear.visible=!V.gearUp;", "GEAR.step(V,m,dt);"),
 ("if(V.gearUp&&(k==='n'||k==='l'||k==='r'))continue;", "if((V.gearUp||(V.gT||0)>.6)&&(k==='n'||k==='l'||k==='r'))continue;"),
 ("window.__veh={LIST,enter,exit,P0,J0,BZ0,H0,MAT,LN0};", MODS + "window.__veh={LIST,enter,exit,P0,J0,BZ0,H0,MAT,LN0};"),
 (open('/tmp/claude-0/scratch/pl_old.txt', encoding='utf8').read() if False else None, None),
 ("גרסה 52 · דמות ריאליסטית HD · ", "גרסה 53 · מטוסי נוסעים אמיתיים · גלגלים מתקפלים · מסלולים חדשים בנתב״ג · התנגשויות מטוסים · דמות ריאליסטית HD · "),
 ("textContent='גרסה 52 · עולם פתוח", "textContent='גרסה 53 · עולם פתוח"),
  ("const PLN=[];", "const PLN=window.__PLN=[];"),
 ("vb.textContent='גרסה 52'", "vb.textContent='גרסה 53'"),
]
R = [r for r in R if r[0]]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    # the airport's animated airliners: new runways
    i = s.find("  function planeLife(dt){"); assert i >= 0 and s.count("  function planeLife(dt){") == 1
    j = s.find("G.visible=z<9000}}\n", i); assert j > i
    s = s[:i] + PL_NEW + s[j + len("G.visible=z<9000}}\n"):]
    open(fn, 'w', encoding='utf8').write(s)
print('build43 ok')
