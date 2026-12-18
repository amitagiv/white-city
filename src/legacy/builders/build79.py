import sys, os
# v90: (1) garden walls/fences follow the real outer sidewalk edge again (v84 widened the streets, the old fixed offset put most
#  of them on the sidewalk and they were skipped); (2) Mediterranean cypresses in the gardens (evenyehuda.js, `ey_cypress`);
#  (3) a paler, hazier Israeli summer sky like the KartaView photos: lighter blue zenith, almost white horizon (fog follows it).
R = [
 ("y:{top:'#2f86cc',hor:'#c4e2ee',", "y:{top:'#5d9bd2',hor:'#dfe9ec',"),
 ("גרסה 89 · רחובות אבן יהודה לפי 613 תמונות רחוב אמיתיות", "גרסה 90 · חומות וגדרות לאורך המדרכות, ברושים, שמיים בהירים ומעורפלים של קיץ · רחובות אבן יהודה לפי 613 תמונות רחוב אמיתיות"),
 ("textContent='גרסה 89 · עולם פתוח", "textContent='גרסה 90 · עולם פתוח"),
 ("vb.textContent='גרסה 89'", "vb.textContent='גרסה 90'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
