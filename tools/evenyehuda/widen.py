# v84: wider streets in Even Yehuda without re-fetching Overture.
# Reads src/ext/eydata.js, widens the asphalt of the street classes Amit found too narrow (primary .. living_street),
# moves their sidewalks out by the same amount (sidewalk width unchanged), keeps buildings untouched (no paving into a house),
# and writes the file back. Building / road / place indices do not change, so eyroofs, eybiz, eytrees stay valid.
# Usage: python3 tools/evenyehuda/widen.py [src/ext/eydata.js]
import sys, json
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union

FN = sys.argv[1] if len(sys.argv) > 1 else 'src/ext/eydata.js'
src = open(FN, encoding='utf-8').read()
i = src.index('const EYD=') + len('const EYD='); j = src.rindex('}') + 1
D = json.loads(src[i:j])
if D.get('wide'): print('already widened'); sys.exit(0)
B = D['box']; Q = 10
def dec(r):
    o = []; x = z = 0
    for k in range(0, len(r), 2):
        x += r[k]; z += r[k+1]; o.append((B[0]+x/Q, B[2]+z/Q))
    return o
def ring(cs):
    o = []; px = py = 0
    if len(cs) > 1 and cs[0] == cs[-1]: cs = cs[:-1]
    for x, y in cs:
        X = int(round((x-B[0])*Q)); Y = int(round((y-B[2])*Q)); o += [X-px, Y-py]; px, py = X, Y
    return o
def unpolys(P):
    out = []
    for p in P:
        g = Polygon(dec(p[0]), [dec(h) for h in p[1:]])
        if not g.is_valid: g = g.buffer(0)
        out.append(g)
    return unary_union(out)
def polys(g):
    if g.is_empty: return []
    ps = g.geoms if hasattr(g, 'geoms') else [g]
    o = []
    for p in ps:
        if p.geom_type != 'Polygon' or p.area < .5: continue
        o.append([ring(list(p.exterior.coords))] + [ring(list(h.coords)) for h in p.interiors if Polygon(h).area > .5])
    return o

RW = D['RW']; NRW = list(RW)
for c, w in ((1, 12.5), (2, 11.5), (3, 10.0), (4, 8.4), (5, 7.6), (6, 6.6)): NRW[c] = w
ROADS = [(r[0], LineString(dec(r[2]))) for r in D['R'] if len(r[2]) >= 4]
WID = [(c, g) for c, g in ROADS if NRW[c] != RW[c]]
print('roads', len(ROADS), 'widened', len(WID))
BLD = unary_union([Polygon(dec(b[8])).buffer(0) for b in D['B']])
BLDb = BLD.buffer(.6)
# v84.1: keep the old street edges around the two centres' plazas (Karaso B1115 is drawn 1.12x bigger in game; plaza = min rect + 7.5 m)
from shapely import affinity
EXL = []
for bi, s_ in ((1115, 1.12), (1267, 1.0)):
    g = Polygon(dec(D['B'][bi][8])).buffer(0); g = affinity.scale(g, s_, s_, origin=g.centroid)
    EXL.append(g.minimum_rotated_rectangle.buffer(8.5, join_style=2))
EX = unary_union(EXL)
ASPH = unpolys(D['RA']); SW = unpolys(D['SW'])
print('asphalt', round(ASPH.area), 'sidewalk', round(SW.area))
add = unary_union([g.buffer(NRW[c]/2, cap_style=1, join_style=1, quad_segs=3) for c, g in WID]).difference(BLDb).difference(EX)
ASPH2 = ASPH.union(add).simplify(.3)
bands = []
for c, g in WID:
    old = g.buffer(RW[c]/2+2.3, cap_style=2, join_style=2).difference(g.buffer(RW[c]/2, cap_style=2, join_style=2))
    if old.area < 1: continue
    if SW.intersection(old).area > .3*old.area: bands.append(g.buffer(NRW[c]/2+2.3, cap_style=2, join_style=2).difference(EX))
print('streets with sidewalks', len(bands))
SW2 = SW.union(unary_union(bands)).difference(ASPH2.buffer(.02)).difference(BLD.buffer(.2)).simplify(.3)
D['RA'] = polys(ASPH2); D['SW'] = polys(SW2)
D['RP'] = polys(unpolys(D['RP']).difference(ASPH2).simplify(.3)); D['RD'] = polys(unpolys(D['RD']).difference(ASPH2).simplify(.3))
D['RW'] = NRW; D['wide'] = 1
print('asphalt', round(ASPH2.area), 'sidewalk', round(SW2.area))
js = src[:i] + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + src[j:]
open(FN, 'w', encoding='utf-8').write(js)
print('wrote', FN, len(js)//1024, 'KB')
