import sys, os
# v77: every business in Even Yehuda gets its own shop front at its real spot (Overture Places via tools/evenyehuda/biz.py -> ext/eybiz.js):
#  glass door, lit look-alike name sign (real name + brand colours), blade sign, category street furniture and a walk-in interior
#  (the v67 Karaso/mall code, now run for every business building). House-number plates next to every front door (eyaddr.js).
D_ = os.path.dirname(__file__)
DATA = open(os.path.join(D_, 'ext', 'eybiz.js'), encoding='utf8').read()
ADDR = open(os.path.join(D_, 'eyaddr.js'), encoding='utf8').read()
R = [
 ("  // shop / institution signs on the facade facing the street (real names)\n",
  DATA + "  const EYBIZB=new Set(EYBIZ.S.map(s=>s[0]));window.__EYBIZ=EYBIZ;\n  // shop / institution signs on the facade facing the street (real names)\n"),
 ("if(s[0]===1115||s[0]===1267)continue;", "if(s[0]===1115||s[0]===1267||EYBIZB.has(s[0]))continue;"),
 ("for(const b of BL)if(b.n&&b.i!==1115&&b.i!==1267&&(", "for(const b of BL)if(b.n&&b.i!==1115&&b.i!==1267&&!EYBIZB.has(b.i)&&("),
 ("    const chk=(P,it)=>", "    SH.push(...EYBIZ.S);\n    const chk=(P,it)=>"),
 ("const CW=512,CH=112,COLS=4,", "const ios_=window.__MT0==='1',CW=ios_?256:512,CH=ios_?56:112,COLS=8,"),
 ("let fs=58;g.font=`bold ${fs}px Arial, sans-serif`;let mw", "let fs=Math.round(58*CH/112);g.font=`bold ${fs}px Arial, sans-serif`;let mw"),
 ("g.font='bold 22px Arial, sans-serif';g.fillText(sub", "g.font=`bold ${Math.round(22*CH/112)}px Arial, sans-serif`;g.fillText(sub"),
 ("const sy=kar?y+4.2:y+3.35,sw=kar?3.9:3.3,shh=kar?.5:.44,", "const sy=kar?y+4.2:bi===1267?y+3.35:y+Math.min(3.5,Math.max(3.0,b.h-.45)),sw=kar?3.9:bi===1267?3.3:3.5,shh=kar?.5:bi===1267?.44:.72,"),
 ("for(const bi of[1115,1267]){", "for(const bi of[1115,1267,...EYBIZB]){"),
 ("  const IMS=[];const im=(g,m,list,fn,cast)=>", ADDR + "  const IMS=[];const im=(g,m,list,fn,cast)=>"),
 ("if(N3.k_sign)N3.k_sign.emissiveIntensity=.3+nightF*1.1", "if(N3.k_sign)N3.k_sign.emissiveIntensity=.3+nightF*1.1;if(N3.eyplate)for(const m of N3.eyplate)m.emissiveIntensity=.15+nightF*.9"),
 ("גרסה 76.1 · מק רץ חלק יותר, כבישים ומדרכות אמיתיים, גדר חיה מצמחים · אייפד: עולם קל יותר",
  "גרסה 77 · כל העסקים באבן יהודה במקום האמיתי שלהם: שלט עם השם, דלת, ופנים לכל חנות · שלט מספר בית ליד כל דלת"),
 ("textContent='גרסה 76.1 · עולם פתוח", "textContent='גרסה 77 · עולם פתוח"),
 ("vb.textContent='גרסה 76.1'", "vb.textContent='גרסה 77'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
