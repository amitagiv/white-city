import sys
# v73: Even Yehuda like the street photos (KartaView, CC BY-SA, used only as a reference). The ~1750 real buildings around the town
#  (northern industrial zone, farms, moshav houses; Overture/OSM + Microsoft footprints) are now in eydata.js too (ey_build.py --around,
#  appended after the town's own so every index stays), with measured roofs. In evenyehuda.js: weathered off-white / cream / grey walls,
#  duller tile roofs (muteT), red-white curbs along every main road, curved modern street lamps and green ornamental lanterns in the old
#  core, grey concrete power poles with insulators and pylons (power_tower) with sagging wires between them (wires()).
PREUP = open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'preup.js'), encoding='utf8').read()
R = [
 ("WCCULL();EXTRA.update(dt);", "WCCULL();try{window.__wcPreUp&&__wcPreUp(renderer,scene)}catch(e){}EXTRA.update(dt);"),
 ("\nfunction groundY(x,z){", "\n" + PREUP + "\nfunction groundY(x,z){"),
 ("גרסה 72 · כל הגגות", "גרסה 73 · אבן יהודה כמו בצילומי הרחוב: אזור התעשייה הצפוני והמשקים מסביב, קירות וגגות בצבעים אמיתיים, אבני שפה אדום-לבן, פנסים, עמודי חשמל וחוטים · כל הגגות"),
 ("textContent='גרסה 72 · עולם פתוח", "textContent='גרסה 73 · עולם פתוח"),
 ("vb.textContent='גרסה 72'", "vb.textContent='גרסה 73'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
