import sys
# v63: Even Yehuda like the real town (styles in src/evenyehuda.js): modern white villas with big glass and wood slats, Tuscan villas
#  with arched shuttered windows, old moshava houses on המייסדים / בני בנימין, stone-clad schools with blue frames and sunshades,
#  school gates with the real names, and the American school campus (timber + glass buildings under tiled roofs with deep eaves,
#  open covered walkways, courtyard pond, flags).
R = [
 ("גרסה 62 · תמיד הגרפיקה המלאה: מטוסים, מכוניות, דמות וטקסטורות אמיתיים נטענים מראש בכל מכשיר · ",
  "גרסה 63 · אבן יהודה כמו במציאות: וילות לבנות מודרניות, וילות טוסקניות, בתי המושבה הוותיקים, בית הספר האמריקאי ושערי בתי הספר · "),
 ("textContent='גרסה 62 · עולם פתוח", "textContent='גרסה 63 · עולם פתוח"),
 ("vb.textContent='גרסה 62'", "vb.textContent='גרסה 63'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
