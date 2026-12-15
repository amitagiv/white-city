import sys
# v75: iPad / iPhone diet. Under iPad emulation the page process peaked at ~2.4 GB while the world was built (mostly short-lived
# arrays: 37+ procedural car body templates ~2.4 GB of churn, the 1756 buildings around Even Yehuda, hedges). On iOS (__MT0):
#  - traffic and parked cars use 10 procedural types and no extra real-car types (fewer car templates and GLBs),
#  - only the town's own 3406 buildings are built (the ones around it are skipped), fewer hedge shrubs,
#  - fewer people and cars around.
#  - the v73 additions that v72 (which opened on the iPad) did not have are off on iOS: 3D grass, plaster weathering shader,
#    tile-roof bump map, wires, hedges.
#  - boot breadcrumbs: localStorage wc-ph = last phase reached (head, ey, eydone, frame1, play30) + wc-err (last error), shown by diag.html
R = [
 ("window.__MT0=((navigator", "window.__wcPh=function(p){try{localStorage.setItem('wc-ph',p+' · '+Math.round(performance.now()/1000)+'s · tier '+window.__MTIER+' · '+new Date().toISOString().slice(0,19))}catch(e){}};"
  "try{var o_=localStorage.getItem('wc-ph');if(o_)localStorage.setItem('wc-phprev',o_);localStorage.removeItem('wc-err')}catch(e){}"
  "addEventListener('error',function(e){try{localStorage.setItem('wc-err',String(e.message||e).slice(0,300)+' @'+(e.lineno||''))}catch(_){}});"
  "window.__MT0=((navigator"),
 ("EYC=(()=>{", "EYC=(()=>{window.__wcPh&&__wcPh('ey');"),
 ("window.__EYC=EYC;", "window.__EYC=EYC;window.__wcPh&&__wcPh('eydone');"),
 ("requestAnimationFrame(t=>{last=t;tick(t+1);window.__wcStarted=true;", "requestAnimationFrame(t=>{last=t;tick(t+1);window.__wcStarted=true;window.__wcPh&&__wcPh('frame1');setTimeout(()=>{window.__wcPh&&__wcPh('play30')},30000);"),
 ("if(window.__ULTRA||!WILD.bladeTex)return null;", "if(window.__ULTRA||window.__MT0==='1'||!WILD.bladeTex)return null;"),
 ("WEATH(N3.n_pl,'n3pl',.42);WEATH(N3.n_st,'n3st',.3);", "if(window.__MT0!=='1'){WEATH(N3.n_pl,'n3pl',.42);WEATH(N3.n_st,'n3st',.3)}"),
 ("bumpMap:roofTileT,bumpScale:.035,", "bumpMap:window.__MT0==='1'?null:roofTileT,bumpScale:.035,"),
 ("wires(POLE,140,", "if(window.__MT0!=='1')wires(POLE,140,"),
 ("wires(TOWR,480,", "if(window.__MT0!=='1')wires(TOWR,480,"),
 ("parkPick=function(e){const t=pp(e);return CIV[t]&&Math.random()<SH?rnd():t};",
  "parkPick=function(e){const t=pp(e);return CIV[t]&&Math.random()<SH?rnd():t};"
  "if(window.__MT0==='1'){const SUB={wagon:'sedan',ev:'hatch',jeep:'suv',minivan:'van',muscle:'sport',super:'sport',police2:'police',pickup:'van'};"
  "trafficPick=function(){const t=tp();return SUB[t]||t};parkPick=function(e){const t=pp(e);return SUB[t]||t}}"),
 ("const BL=D.B.map((b,i)=>{", "const BL=(window.__MT0==='1'&&D.NIN?D.B.slice(0,D.NIN):D.B).map((b,i)=>{"),
 ("capH=LITE?6000:26000", "capH=window.__MT0==='1'?-1:LITE?6000:26000"),
 ("let PEDS=56,TRAFFIC=30;", "let PEDS=window.__MT0==='1'?34:56,TRAFFIC=window.__MT0==='1'?18:30;"),
 ("גרסה 74.2 · האייפד לא קורס: פחות זיכרון גרפי ומכוניות קלות, ממשיכים ישר למשחק השמור", "גרסה 75 · אייפד: עולם קל יותר בזיכרון (חצי), ממשיכים ישר למשחק השמור"),
 ("textContent='גרסה 74.2 · עולם פתוח", "textContent='גרסה 75 · עולם פתוח"),
 ("vb.textContent='גרסה 74.2'", "vb.textContent='גרסה 75'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
