import sys
# v95: the right side of רחוב העצמאות from Amit's bus-ride video (אולם רלף קליין -> הדסים): per-3 s labels along the route (BUSL in evenyehuda.js),
#  new boundary types (tall sand block walls, fieldstone + white plaster, white slats, construction hoarding, green shade cloth, black fence on a plinth,
#  brick + rail) and orange-roofed bus shelters with an ad panel.
R = [
 ("גרסה 94 · הדרך ברחוב העצמאות",
  "גרסה 95 · רחוב העצמאות מהאוטובוס: חומות בלוקים בצבע חול, חומות אבן שדה עם טיח לבן, גדרות רפפות לבנות, גדרות אתרי בנייה ורשת צל ירוקה, שלושה סוגי גדרות לפי הסרטון, תחנות אוטובוס עם גג כתום · "
  "גרסה 94 · הדרך ברחוב העצמאות"),
 ("textContent='גרסה 94 · עולם פתוח", "textContent='גרסה 95 · עולם פתוח"),
 ("vb.textContent='גרסה 94'", "vb.textContent='גרסה 95'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
