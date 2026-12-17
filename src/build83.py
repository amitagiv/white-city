import sys, os
# v94: Amit's walk on העצמאות: red herringbone pavers on every Even Yehuda sidewalk (walkC in evenyehuda.js), black-white striped sign posts,
#  give-way / STOP signs where side streets meet main streets (src/eysigns.js).
M = open(os.path.join(os.path.dirname(__file__), 'eysigns.js'), encoding='utf8').read()
R = [
 ("  const IMS=[];const im=(g,m,list,fn,cast)=>", M + "  const IMS=[];const im=(g,m,list,fn,cast)=>"),
 ("גרסה 93 · קניון ההדרים מבחוץ",
  "גרסה 94 · הדרך ברחוב העצמאות כמו בסרטון: מדרכות אבנים אדומות בדוגמת אדרה, עמודי שלטים בפסים שחור־לבן, תמרורי \"תן זכות קדימה\" ו\"עצור\" בצמתים · "
  "גרסה 93 · קניון ההדרים מבחוץ"),
 ("textContent='גרסה 93 · עולם פתוח", "textContent='גרסה 94 · עולם פתוח"),
 ("vb.textContent='גרסה 93'", "vb.textContent='גרסה 94'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
