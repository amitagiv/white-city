import sys, os
# v89: Even Yehuda's streets checked against 613 KartaView street photos (CC BY-SA, reference only, nothing shipped):
#  the game camera was put on each photo's spot and heading and the two pictures compared. Changes are in-module
#  (evenyehuda.js): dry sandy/straw ground in the town (green only in the gardens around homes; OSM's catch-all 'other'
#  landuse painted everything green), faded red + grey paver sidewalks, dark green swan-neck lanterns on every town street,
#  low-voltage poles with wires along the streets, red-yellow curbs at bus stops, and the tan block noise walls beside the
#  eastern bypass traced from the photo sequence.
R = [
 ("גרסה 88 · נכנסים בהליכה גם לבנייני דירות", "גרסה 89 · רחובות אבן יהודה לפי 613 תמונות רחוב אמיתיות: אדמה יבשה, מדרכות, פנסים ירוקים, עמודי חשמל וחוטים, קיר אקוסטי · נכנסים בהליכה גם לבנייני דירות"),
 ("textContent='גרסה 88 · עולם פתוח", "textContent='גרסה 89 · עולם פתוח"),
 ("vb.textContent='גרסה 88'", "vb.textContent='גרסה 89'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
