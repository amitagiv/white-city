import sys, os
# v92: קניון ההדרים rebuilt from Amit's walk-through video (mall2.js, MALL2 replaces MALL for the mall interior).
M2 = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mall2.js'), encoding='utf8').read()
R = [
 ("function MALL(K,R,D,V){", M2 + "\nfunction MALL(K,R,D,V){"),
 ("else if(D.k==='mall')MALL(K,R,D,V);", "else if(D.k==='mall')MALL2(K,R,D,V);"),
 ("גרסה 91 · כל העיר", "גרסה 92 · קניון ההדרים כמו בסרטון: מסדרון עם אריחים באלכסון ופסים אדומים, תקרת רשת, עמודים צהובים, אטריום בשלוש קומות עם כיפת זכוכית, רצפת טרקוטה עם משולשים ורוזטה, מדרגות פלדה לקולנוע לב, מעלית ויציאת חירום · גרסה 91 · כל העיר"),
 ("textContent='גרסה 91 · עולם פתוח", "textContent='גרסה 92 · עולם פתוח"),
 ("vb.textContent='גרסה 91'", "vb.textContent='גרסה 92'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
