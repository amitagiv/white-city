import sys
# v62: always the full, newest graphics on opening the game: no LITE from deviceMemory on desktop, phone quality ladder
#  steps down only after 2 crashed loads in a row (new key wc-mtier4), one-time reset of saved low/ultra/auto quality,
#  1024 px textures on every non-ultra device (iPhones report no deviceMemory and used to get 512), and every real
#  aircraft, cockpit and main car model preloaded while the start menu shows, so nothing pops in.
PRE = ("try{(function(){const R=window.__REAL,C=window.__RCAR;if(!R)return;"
 "const Q=Object.keys(R.SPEC).concat(['b788','a350','b744','e190']);"
 "Object.keys(R.SPEC).forEach(k=>{if(k!=='a320'&&k!=='ec135'&&k!=='f117'&&k!=='f16g')Q.push('ck_'+k)});"
 "const CQ=C?[].concat.apply([],Object.values(C.MAP)):[];let i=0,j=0,t0=Date.now();"
 "(function nx(){if(i<Q.length){const k=Q[i];R.load(k);if(R.TPL[k]||Date.now()-t0>20000){i++;t0=Date.now()}else return setTimeout(nx,120);return setTimeout(nx,30)}"
 "if(C&&j<CQ.length){const k=CQ[j];C.load(k);if(C.TPL[k]||Date.now()-t0>20000){j++;t0=Date.now()}else return setTimeout(nx,120);return setTimeout(nx,30)}"
 "window.__WCPRE=1;console.log('LOG preload done',i,j)})()})()}catch(e){}")
R = [
 ("(window.__MOB||(navigator.deviceMemory&&navigator.deviceMemory<=4))", "window.__MOB"),
 ("window.__WCQ=(function(){try{var q=localStorage.getItem('wc-quality')",
  "(function(){try{if(!localStorage.getItem('wc-q62')){var oq=localStorage.getItem('wc-quality');if(oq==='low'||oq==='ultra'||oq==='auto')localStorage.removeItem('wc-quality');localStorage.setItem('wc-q62','1')}}catch(e){}})();"
  "window.__WCQ=(function(){try{var q=localStorage.getItem('wc-quality')"),
 ("localStorage.getItem('wc-mtier3')||'0|0'", "localStorage.getItem('wc-mtier4')||'0|0|0'"),
 ("if(pb&&Date.now()-(+pb)<15*60*1000){t=Math.min(2,t+1);ts=Date.now()}",
  "var c=+v[2]||0;if(pb&&Date.now()-(+pb)<15*60*1000){c++;if(c>=2){t=Math.min(2,t+1);ts=Date.now();c=0}}else if((c=0)||(t>0&&Date.now()-ts>3*864e5)){t=0;ts=0}if(0){}"),
 ("localStorage.setItem('wc-mtier3',t+'|'+ts)", "localStorage.setItem('wc-mtier4',t+'|'+ts+'|'+c)"),
 ("(navigator.deviceMemory||0)>=6)?1024:512", "true)?1024:512"),
 ("try{if(window.__EYC)__EYC.dropCPU()}catch(e){}", "try{if(window.__EYC)__EYC.dropCPU()}catch(e){}" + PRE),
 ("גרסה 61.2 · אבן יהודה קלה פי 3 בזיכרון — גרפיקה מלאה גם בטלפון — כל בית, רחוב, בית ספר וגן משחקים · ",
  "גרסה 62 · תמיד הגרפיקה המלאה: מטוסים, מכוניות, דמות וטקסטורות אמיתיים נטענים מראש בכל מכשיר · "),
 ("textContent='גרסה 61.2 · עולם פתוח", "textContent='גרסה 62 · עולם פתוח"),
 ("vb.textContent='גרסה 61.2'", "vb.textContent='גרסה 62'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
