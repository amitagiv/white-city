import sys
# v64: everything in Even Yehuda (styles in src/evenyehuda.js): stone-clad apartment blocks with glass balcony rails, stone commercial
#  buildings, shopfronts with coloured awnings, stone public buildings with tall windows, rooftop name signs on the council, library,
#  community centre, malls and clinics, Israeli flags at the council, kindergarten yards (shade sail, sandbox, slide, fence), gas stations.
R = [
 ("גרסה 63 · אבן יהודה כמו במציאות: וילות לבנות מודרניות, וילות טוסקניות, בתי המושבה הוותיקים, בית הספר האמריקאי ושערי בתי הספר · ",
  "גרסה 64 · כל אבן יהודה: בנייני אבן, חנויות עם סוככים, המועצה, הספרייה, המתנ\"ס, הקניונים, גני ילדים ותחנות דלק · "),
 ("textContent='גרסה 63 · עולם פתוח", "textContent='גרסה 64 · עולם פתוח"),
 ("vb.textContent='גרסה 63'", "vb.textContent='גרסה 64'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
