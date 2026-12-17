import sys, os
# v88: (1) no more reboot loops on phones/iPads: a lost graphics context never reloads twice in 3 minutes, every crash steps the
#  quality ladder down (now 4 steps: full, lite, ultra, minimal), a saved quality setting is dropped after a crash, iPhone/iPad
#  resolution is capped, and the in-place interiors only recompile the materials around the building you walk into.
#  (2) apartment blocks and shops are walk-in like the v87 houses (inplace.js: lobby, scissor stairs, lift, two flats a floor;
#  shop units with sliding glass doors, counters/shelves/chairs by category, staff and customers, the shop's name on the wall).
D = os.path.dirname(__file__)
LOSTJS = ("window.__wcLostReload=function(){var n=Date.now(),l=0;try{l=+localStorage.getItem('wc-rl')||0}catch(e){}"
  "if(n-l>180000){try{localStorage.setItem('wc-rl',String(n))}catch(e){}location.reload();return}"
  "var L_=document.getElementById('wcload');if(L_){L_.style.display='flex';L_.children[1].textContent='המשחק עבר לגרפיקה קלה יותר כדי שלא יקרוס';if(L_.children[2])L_.children[2].textContent='לא נטען מחדש לבד שוב – לחצו כשאתם מוכנים';"
  "if(!document.getElementById('wclr')){var b=document.createElement('button');b.id='wclr';b.textContent='להמשיך לשחק';b.style.cssText='margin-top:14px;padding:12px 26px;border:0;border-radius:12px;background:#2a6fdb;color:#fff;font:600 17px system-ui';"
  "b.onclick=function(){try{localStorage.setItem('wc-rl',String(Date.now()))}catch(e){}location.reload()};L_.appendChild(b)}}};"
  "canvas.addEventListener('webglcontextlost',function(){try{if(window.__MOB&&!window.__WCQ){var v=(localStorage.getItem('wc-mtier5')||'0|0|0').split('|'),t=Math.min(3,(+v[0]||0)+1);localStorage.setItem('wc-mtier5',t+'|'+Date.now()+'|0')}"
  "if(window.__wcPh)window.__wcPh('ctxlost')}catch(e){}});")
R = [
 # apartments walk-in too; nothing walk-in on the minimal tier
 ("inp:b.k==='house'&&b.A>35&&b.A<650&&b.h<11.5&&!b.cust?1:0", "inp:window.__MIN||b.cust?0:b.k==='house'&&b.A>35&&b.A<650&&b.h<11.5?1:b.k==='apartments'&&b.A>60&&b.A<1800&&b.h<44?2:0"),
 # shop entries know their building
 ("seed:Math.floor(hs(px,pz)*1e6),ent:true,ey:1,name,sh:{cat,name,bg,fg,sub,v}})", "seed:Math.floor(hs(px,pz)*1e6),ent:true,ey:1,bi,name,sh:{cat,name,bg,fg,sub,v}})"),
 # a crash drops any saved quality except ultra (it used to drop only 'max': a saved 'high' crashed again and again)
 ("if(q==='max'&&pb&&Date.now()-(+pb)<15*60*1000){localStorage.removeItem('wc-quality');q=null}", "if(q&&q!=='ultra'&&pb&&Date.now()-(+pb)<15*60*1000){localStorage.removeItem('wc-quality');q=null}"),
 # quality ladder: one more step below ultra
 ("if(c>=1){t=Math.min(2,t+1);ts=Date.now();c=0}", "if(c>=1){t=Math.min(3,t+1);ts=Date.now();c=0}"),
 ("window.__MTIER>=0?window.__MTIER===2:", "window.__MTIER>=0?window.__MTIER>=2:"),
 ("if(window.__ULTRA)window.__LITE=true;", "if(window.__ULTRA)window.__LITE=true;window.__MIN=window.__MTIER===3||/[?&]min\\b/.test(location.search);if(window.__MIN){window.__ULTRA=true;window.__LITE=true}"),
 ("let PEDS=window.__MT0==='1'?34:56,TRAFFIC=window.__MT0==='1'?18:30;", "let PEDS=window.__MIN?16:window.__MT0==='1'?34:56,TRAFFIC=window.__MIN?9:window.__MT0==='1'?18:30;"),
 ("Math.min(window.devicePixelRatio||1,window.__LITE?1:window.__MAC?1.2:1.6)", "Math.min(window.devicePixelRatio||1,window.__MIN?.85:window.__LITE?1:window.__MAC?1.2:1.6)"),
 ("window.__WCQ==='max'?2.6:2));if(tick.ft/tick.fn", "window.__WCQ==='max'?2.6:window.__MIN?.85:window.__MT0==='1'?(window.__ULTRA?1:1.5):2));if(tick.ft/tick.fn"),
 # no garden walls / hedge lines across shop fronts (they blocked the shop doors)
 ("if(ok&&!frc&&(!nb_||nb_.k==='industrial'||nb_.k==='greenhouse'||nb_.k==='school'))ok=false;", "if(ok&&!frc&&(!nb_||nb_.k==='industrial'||nb_.k==='greenhouse'||nb_.k==='school'||nb_.k==='commercial'||EYBIZB.has(nb_.i)))ok=false;"),
 # lost graphics context: reload at most once in 3 minutes, never in a loop
 ("canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();", LOSTJS + "canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();"),
 ("location.reload();if(0){", "window.__wcLostReload();if(0){"),
 ("גרסה 87 · בתים אמיתיים: הדלת נפתחת, נכנסים בהליכה, חדרים, מדרגות וקומות, רואים את הרחוב מהחלונות · כפר הנוער הדסים", "גרסה 88 · נכנסים בהליכה גם לבנייני דירות (לובי, מדרגות, מעלית, דירות בכל קומה) ולחנויות (דלתות זכוכית, מוכרים, מדפים) · בלי אתחולים חוזרים בטלפון ובאייפד · בתים אמיתיים: הדלת נפתחת, נכנסים בהליכה · כפר הנוער הדסים"),
 ("textContent='גרסה 87 · עולם פתוח", "textContent='גרסה 88 · עולם פתוח"),
 ("vb.textContent='גרסה 87'", "vb.textContent='גרסה 88'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
