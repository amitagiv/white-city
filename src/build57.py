import sys, os
# v67: the real shops of המרכז של קרסו and קניון אבן יהודה: own doors, lit brand signs, blade signs, street furniture (eyshops.js, EYC scope)
#  and a furnished walk-in interior per shop category (eshops.js, INT scope, D.k==='eshop').
D_ = os.path.dirname(__file__)
X = open(os.path.join(D_, 'eyshops.js'), encoding='utf8').read()
I = open(os.path.join(D_, 'eshops.js'), encoding='utf8').read()
R = [
 ("  const IMS=[];const im=(g,m,list,fn,cast)=>", X + "  const IMS=[];const im=(g,m,list,fn,cast)=>"),
 ("\nfunction build(D,V){V=V||{};", "\n" + I + "\nfunction build(D,V){V=V||{};"),
 ("if(D.k==='cabin')cabin(K,R,D);else if(D.k==='terminal')", "if(D.k==='eshop')ESHOP(K,R,D);else if(D.k==='cabin')cabin(K,R,D);else if(D.k==='terminal')"),
 ("for(const s of D.S){const b=BL[s[0]];if(!b||b.de===undefined)continue;", "for(const s of D.S){const b=BL[s[0]];if(!b||b.de===undefined)continue;if(s[0]===1115||s[0]===1267)continue;"),
 ("for(const b of BL)if(b.n&&(b.k==='school'||", "for(const b of BL)if(b.n&&b.i!==1115&&b.i!==1267&&(b.k==='school'||"),
 ("if(N3.k_dl)N3.k_dl.emissiveIntensity=.4+nightF*2.5", "if(N3.k_dl)N3.k_dl.emissiveIntensity=.4+nightF*2.5;if(N3.k_sign)N3.k_sign.emissiveIntensity=.3+nightF*1.1"),
 ("גרסה 66 · מרכז קרסו כמו בתמונות: קומות מעוגלות, גלריה עם מעקה זכוכית וגג \"צלחת\" לבן · כיפת בית הספר האמריקאי · הכיכר בדרך רבין · ",
  "גרסה 68 · החנויות של 2026 במרכז קרסו ובקניון אבן יהודה: סטופמרקט, סופר-פארם, מכבי, סימאקי, בוקה, שוק הרצל, LIFT ועוד – שלטים, דלתות ופנים מלא · "),
 ("textContent='גרסה 66 · עולם פתוח", "textContent='גרסה 68 · עולם פתוח"),
 ("vb.textContent='גרסה 66'", "vb.textContent='גרסה 68'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
