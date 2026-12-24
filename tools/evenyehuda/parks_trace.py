#!/usr/bin/env python3
"""v158: the playgrounds, parks and courts of Even Yehuda, traced by hand on metre-grid crops of the cached GovMap 2026 orthophoto (reference only, never shipped),
in places found through OpenStreetMap (parks.py). Every polygon is in metres from the rounded middle of the OSM shape with that number.
MEASURED: shade sails (outline, peaks, colour), visible floors, pond + boardwalk, amphitheatre, lawn terraces, beach court, pump track, skate park, court colours.
NOT VISIBLE from above, so designed: the equipment under the sails, fences, benches.   python3 tools/evenyehuda/parks_trace.py -> src/ext/eyparks.js"""
import json
exec(open('tools/evenyehuda/parks.py').read().split("if __name__")[0])
Q_ = {q['i']: q for q in L}
def cen(i): x0, z0, x1, z1 = Q_[i]['g'].bounds; return round((x0 + x1) / 2), round((z0 + z1) / 2)
def disc(cx, cz, r, n=10, a0=.2): return [(round(cx + r * math.cos(a0 + k * 2 * math.pi / n), 1), round(cz + r * math.sin(a0 + k * 2 * math.pi / n), 1)) for k in range(n)]
BLU, GRY, TEA, CRM, YEL, PAL = '#3f8fc4', '#7b9db8', '#5f929c', '#ddd3bd', '#d9c164', '#84aecd'
# id: name, sails [colour, outline, peaks], fence, floor colours, own floor
S = {
 6: ('גן הבנים', [(CRM, [(28,-13),(36,-13),(40,-7),(41,2),(41.5,11),(38,15),(32,17.5),(27,15),(23.5,10),(22.5,2),(22,-7),(27,-11)], [(32.5,-2.5),(34,7)]), (BLU, [(47,-14),(54,-18),(58,-15),(61,-3),(57,2),(51,1),(47,-6)], [(54,-8)])], 0, ('#3f79b8','#e0a23a')),
 9: ('פארק השקמים', [(PAL, disc(13,18,8.2,9), [(13,18)])], 0, ('#d08a2e','#b5562c')),
 10: ('', [(GRY, [(-20,-27),(-13,-28),(-11,-20),(-19,-19)], [(-16,-24)]), (GRY, [(-2,-5),(6,-10),(13,-5),(10,0),(3,4),(-1,0)], [(2,-2),(8,-5)]), (TEA, [(-15,22),(-9,22),(-6,28),(-9,31),(-15,30)], [(-11,26)])], 1, ('#4c8f55','#c9563a')),
 12: ('', [(BLU, [(0,-6),(5,-7),(7,-2),(9,3),(3,5),(-1,0)], [(4,-1)])], 1, ('#3f79b8','#d6b13c')),
 14: ('', [(CRM, [(-6,-7),(1,-9),(5,-2),(2,3),(-5,5),(-3,-1)], [(0,-2)])], 1, ('#c9563a','#4c8f55')),
 16: ('', [(BLU, [(-19,20),(-13,11),(-3,14),(8,20),(-6,25),(-17,24)], [(-11,18),(0,19)])], 1, ('#3f79b8','#4c8f55')),
 18: ('', [(GRY, disc(-5,-15,5.6,6), [(-5,-15)]), (PAL, disc(-1,2,8,7), [(-1,2)]), (GRY, disc(-12.5,14,5.2,6), [(-12.5,14)]), (BLU, [(-17,-14),(-11,-13),(-12,-6),(-16,-7)], [(-14,-10)])], 1, ('#3f7a58','#d6b13c')),
 19: ('', [(BLU, disc(13,-12,10.3,8), [(13,-12)]), (PAL, [(-12,-14),(-5,-17),(-2,-12),(-8,-8)], [(-7,-13)]), (BLU, [(-9,-8),(-4,-10),(-1,-7),(-6,-3)], [(-5,-7)]), (BLU, [(3,8),(9,3),(14,9),(9,15),(3,14)], [(8,10)])], 1, ('#3f79b8','#c9563a')),
 21: ('', [(YEL, [(-46,1),(-41,-8),(-34,-6),(-33,2),(-35,11),(-43,9)], [(-39,2)])], 0, ('#c9563a','#d6b13c')),
 23: ('', [(PAL, [(4,-1),(12,-10),(18,-12),(24,-5),(14,3),(9,6)], [(13,-3)]), (PAL, [(-4,13),(5,11),(10,16),(10,22),(6,24),(0,23),(-4,18)], [(4,17)])], 1, ('#3f79b8','#4c8f55')),
 24: ('', [(TEA, [(3,-4),(12,-1),(9,6),(6,13),(0,9),(2,3)], [(6,0),(5,8)]), (TEA, [(13,-6),(18,-8),(22,-5),(20,0),(15,0)], [(18,-4)]), (TEA, [(-4,-11),(1,-16),(5,-11),(2,-8)], [(1,-12)])], 1, ('#4c8f55','#e0a23a')),
 25: ('', [(CRM, [(-19,-4),(-12,-8),(-2,-5),(-6,2),(-11,6),(-17,1)], [(-11,-2)]), (CRM, [(-4,12),(4,4),(8,12),(13,17),(5,19),(-2,16)], [(4,13)])], 1, ('#c9563a','#3f79b8')),
 27: ('', [(BLU, [(-9,-3),(-6,-5),(-4.5,-3),(-6,1),(-9,0)], [(-7,-2)])], 0, ('#3f79b8','#d6b13c')),
 35: ('', [(TEA, [(-9,-7),(3,-7),(3,2),(2,11),(-9,10),(-9,2)], [(-3,-3),(-3,6)]), (BLU, [(-11,11),(-1,11),(-1,17),(-11,20)], [(-6,15)])], 1, ('#4c8f55','#c9563a')),
 39: ('', [(BLU, [(-14,-2),(-11,-9),(-2,-6),(-3,0)], [(-8,-5)]), (BLU, [(-3,0),(-1,-7),(7,-3),(8,1),(6,12)], [(3,-1)]), (BLU, [(7,12),(11,5),(16,12),(12,16)], [(11,11)])], 1, ('#c9563a','#3f79b8')),
 41: ('', [(BLU, [(-4,-1),(-2,-8),(6,-5),(9,-1),(7,9),(4,16),(-5,18),(-9,12)], [(1,3)])], 1, ('#4c8f55','#e0a23a')),
 44: ('', [(BLU, [(-7,-6),(4,-6),(5,5),(-8,5)], [(-1.5,-.5)]), (BLU, [(13,2),(20,4),(17,10),(11,7)], [(15,6)])], 1, ('#c9563a','#d6b13c')),
 47: ('גן מוטק', [], 0, ('#5d8f86','#8a5a58')),
 61: ('', [(BLU, [(-3,2),(10,4),(8,13),(-5,9)], [(0,6),(6,8)])], 1, ('#3f79b8','#c9563a')),
 90: ('', [(BLU, disc(7,-29,9.6,8), [(7,-29)]), (TEA, disc(0,8,9.2,8), [(0,8)]), (BLU, disc(-4,26,5.4,6), [(-4,26)])], 0, ('#3f79b8','#e0a23a')),
 105: ('', [(CRM, [(-6,-2),(-3,-6),(2,-6.8),(8,-6),(8.5,0),(8,7),(1,8),(-4,5)], [(1.5,.5)])], 1, ('#c9563a','#4c8f55')),
}
O = []
for i, (name, sails, fence, cols) in S.items():
    cx, cz = cen(i); ab = lambda P: [[round(cx - 1500 + p[0], 1), round(cz - 4800 + p[1], 1)] for p in P]
    O.append({'i': i, 'n': name or Q_[i]['n'], 'c': [cx - 1500, cz - 4800], 's': [[c, ab(P), ab(a)] for c, P, a in sails], 'f': fence, 'k': cols})
by = {o['i']: o for o in O}
def ab(i, P): cx, cz = cen(i); return [[round(cx - 1500 + p[0], 1), round(cz - 4800 + p[1], 1)] for p in P]
ell = lambda cx, cz, a, b, r=0, n=28: [(cx + a * math.cos(t) * math.cos(r) - b * math.sin(t) * math.sin(r), cz + a * math.cos(t) * math.sin(r) + b * math.sin(t) * math.cos(r)) for t in [k * 2 * math.pi / n for k in range(n)]]
by[9]['open'] = ab(9, ell(-1, 13, 15.5, 11, 1.85))                        # the open orange floor beside the round sail
by[47]['open'] = ab(47, [(1,4),(7,3),(12,7),(17,9),(16,12),(9,13),(3,9)])
# paved plaza round the play areas: metres beyond the floors, where more than ~55 % of the visible (not shaded) ring is paving on the orthophoto
from shapely.geometry import Polygon as _Pg
from shapely.ops import unary_union as _uu
for k, w in {0: 5, 1: 4.5, 4: 2.6, 6: 5, 7: 4.5, 11: 3, 13: 4.5, 18: 6, 20: 5}.items():
    o = O[k]; u = _uu([_Pg(s[1]).buffer(1.1) for s in o['s']] + ([_Pg(o['open'])] if 'open' in o else []))
    u = u.buffer(w + 3).buffer(-3).simplify(.3); u = max(u.geoms, key=lambda q: q.area) if u.geom_type != 'Polygon' else u
    o['vc'] = {0: '#dcb897', 1: '#d2bd9f', 4: '#dab993', 6: '#cfbda2', 7: '#cbbfaa', 11: '#d4b897', 13: '#cdb192', 18: '#d8b592', 20: '#d3bc9b'}[k]
    o['v'] = [[round(a, 1), round(b, 1)] for a, b in list(u.exterior.coords)[:-1]]
X = {'pond': {'p': ab(7, [(-35,-40),(-28,-47),(-20,-48),(-12,-44),(-8,-30),(-5,-15),(-3,-2),(-4,8),(-10,16),(-20,16),(-30,8),(-34,-10),(-38,-28)]), 'w': ab(7, [(-10,-62),(-10,-50),(-7,-41),(0,-33),(5,-22),(7,-12),(8,5),(7,20),(6,32)]),
      'd': [[ab(7, [(-16,-48)])[0], ab(7, [(10,-53)])[0], 5.5], [ab(7, [(-8,-11)])[0], ab(7, [(15,-16)])[0], 6]]},
     'amph': {'c': ab(20, [(22,-12)])[0], 'r': [19.5, 27], 'a': [1.92, 2.98], 'st': ab(20, [(22,-13)])[0], 'sr': 9.5},
     'terr': {'c': ab(13, [(-1,-24)])[0], 'r': [25.5, 38], 'a': [[.62, 2.52], [.35, 2.75]]},
     'beach': ab(21, [(-28,-10),(-1,-8),(-2,17),(-29,16)]),
     'pump': ab(74, [(-18,-13),(-14,-16),(0,-17.5),(4,-16),(12,-11),(22,-6),(28,-2),(29,1),(26,4),(19,7),(16,7.5),(14,5),(12,1),(10,-3),(7,-5),(0,-6),(-8,-8),(-16,-10)]),
     'skate': ab(75, [(-15,-22),(23,-5),(14,12),(-23,-5)]),
     'dog': [ab(i, [(x - cen(i)[0], z - cen(i)[1]) for x, z in list(Q_[i]['g'].exterior.coords)[:-1]]) for i in (0, 1)],
     'dogSail': [TEA, ab(0, [(-2,4),(4,4),(6,6),(5,12),(-1,14),(-4,10)]), ab(0, [(1,8)])]}
# courts as seen on the photo: id: (kind, courts along the long side, across, court colour, colour round it, fence height, roof)
GR, RE, TU = '#6d8f78', '#a5655b', '#4f7a3e'
CO = {68: ('soccer', 1, 1, '#5d8a45', '#5d8a45', 0, 0), 69: ('soccer', 1, 1, '#8f8a5a', '#8f8a5a', 2, 0), 70: ('soccer', 1, 1, '#6b8f4a', '#6b8f4a', 2, 0), 71: ('basket', 2, 2, GR, RE, 3.5, 0), 72: ('tennis', 2, 2, GR, RE, 3.5, 0),
      73: ('volley', 3, 1, '#93977f', '#ad7a70', 3.5, 0), 76: ('basket', 1, 1, GR, '#8c8c86', 3, 0), 77: ('tennis', 2, 1, '#6f88a6', '#848f84', 3.5, 0), 78: ('tennis', 2, 1, '#6f88a6', '#848f84', 3.5, 0), 79: ('basket', 1, 1, '#7f937c', '#a99b85', 0, 0),
      80: ('basket', 2, 1, GR, RE, 3, 0), 81: ('mini', 1, 1, TU, TU, 4, 0), 85: ('mini', 1, 1, '#3f6f52', '#3f6f52', 4, 0), 82: ('basket', 1, 1, GR, '#b0a99c', 0, '#d9cbbd'), 83: ('basket', 1, 1, '#b98c5c', '#9fa5a5', 0, '#e4e2dc'),
      84: ('basket', 1, 1, '#b98c5c', '#9fa5a5', 0, '#d8d8d6'), 86: ('basket', 1, 1, '#a08a7c', '#b5ab9d', 0, 0), 87: ('basket', 1, 1, GR, '#b0a99c', 0, 0), 88: ('basket', 1, 1, GR, '#b9b1a3', 3, 0), 89: ('basket', 1, 1, GR, '#b9b1a3', 3, 0)}
CT = []
for i, k in CO.items():
    r = Q_[i]['g'].minimum_rotated_rectangle; P = list(r.exterior.coords)[:4]; e = max((math.dist(P[0], P[1]), 0), (math.dist(P[1], P[2]), 1)); a, b = P[e[1]], P[e[1] + 1]
    CT.append([i, round(r.centroid.x - 1500, 1), round(r.centroid.y - 4800, 1), round(e[0], 1), round(r.area / e[0], 1), round(math.atan2(b[1] - a[1], b[0] - a[0]), 3), *k])
X['tent'] = ab(87, [(-9,-11),(8,-11),(9,14),(-9,16)])
open('src/ext/eyparks.js', 'w', encoding='utf-8').write('/* Parks and playgrounds of Even Yehuda (tools/evenyehuda/parks_trace.py): places from OpenStreetMap (ODbL), outlines measured on the Survey of Israel orthophoto. */\nconst EYPRK=' + json.dumps({'S': O, 'X': X, 'C': CT}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(O), 'play places,', sum(len(o['s']) for o in O), 'sails')
