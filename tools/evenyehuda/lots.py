#!/usr/bin/env python3
"""v123: garden plots (lots) for every Even Yehuda building, so garden walls/fences close round each plot instead of
floating along the street.

Plot of a building = its Voronoi region (cells of points sampled every 0.8 m on every footprint, merged per building)
clipped to the street block (everything that is not road / sidewalk / path / water) and to a 13 m (mitred) buffer round the
footprint. Every plot boundary edge is written once as a wall line, minus the parts inside any footprint, tagged
  F = front (on the street block edge, i.e. on the sidewalk / road),  S = shared side/rear between two plots,  R = rear
  on open land (the 13 m buffer).
Output src/ext/eylots.js: EYLOT = {L:[[kind 0F/1S/2R, owner building index, other index or -1, delta ring (dm, box frame)]...]}
Run from the repo root: python3 tools/evenyehuda/lots.py
"""
import json, math, sys
import numpy as np
from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString, Point, MultiPoint, box
from shapely.ops import unary_union, voronoi_diagram, linemerge
from shapely import STRtree
FN = 'src/ext/eydata.js'
src = open(FN, encoding='utf-8').read()
i0 = src.index('const EYD=') + len('const EYD='); j0 = src.rindex('}') + 1
D = json.loads(src[i0:j0]); BX = D['box']; Q = 10
def dec(r):
    o = []; x = z = 0
    for k in range(0, len(r), 2): x += r[k]; z += r[k + 1]; o.append((BX[0] + x / Q, BX[2] + z / Q))
    return o
add = open('src/ext/eyadd.js', encoding='utf-8').read()
EA = json.JSONDecoder().raw_decode(add, add.index('EYADD=') + 6)[0]
BS = D['B'] + EA
KIND = D['K']
def polys(a):
    out = []
    for p in a:
        pp = p if isinstance(p[0], list) else [p]
        try:
            rings = [dec(r) for r in pp]
            g = Polygon(rings[0], rings[1:]).buffer(0)
            if not g.is_empty: out.append(g)
        except Exception: pass
    return out
print('streets'); ST = unary_union(polys(D['RA']) + polys(D.get('SW', [])) + polys(D.get('RP', [])) + polys(D.get('RD', [])))
WA = []
for w in D['W']:
    for p in w[2]:
        try:
            g = Polygon(dec(p[0]), [dec(r) for r in p[1:]]).buffer(0)
            if not g.is_empty: WA.append(g)
        except Exception: pass
FP = []
for b in BS:
    try: g = Polygon(dec(b[8])).buffer(0)
    except Exception: g = Polygon()
    FP.append(g)
# Karaso / mall / strip are custom (their own plazas): no plot
SKIP = {1115, 1267, 1104, 1114, 1103}
print('voronoi', len(FP))
pts = []; own = []
for i, g in enumerate(FP):
    if g.is_empty or i in SKIP: continue
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda q: q.area)
    r = g.exterior; L = r.length; n = max(4, int(L / .8))
    for k in range(n):
        p = r.interpolate(L * k / n); pts.append((p.x, p.y)); own.append(i)
pts = np.array(pts); own = np.array(own)
# jitter duplicates away
pts += np.random.RandomState(1).uniform(-1e-3, 1e-3, pts.shape)
env = box(BX[0], BX[2], BX[1], BX[3])
cells = voronoi_diagram(MultiPoint([tuple(p) for p in pts]), envelope=env)
tree = STRtree([Point(p) for p in pts])
acc = {}
CG = list(cells.geoms); ci, pi = tree.query(CG, predicate='contains'); got = set()
for c, q in zip(ci, pi):
    if c in got: continue
    got.add(c); acc.setdefault(int(own[q]), []).append(CG[c])
for c in range(len(CG)):
    if c not in got: acc.setdefault(int(own[tree.nearest(CG[c].representative_point())]), []).append(CG[c])
print('plots')
class Grid:   # a big union diced into 60 m tiles: every lot only meets the few pieces round it (same result, minutes -> seconds)
    def __init__(s, g, c=60):
        import shapely; shapely.prepare(g); x0, y0, x1, y1 = g.bounds; s.p = []
        t = [box(x, y, x + c + .01, y + c + .01) for x in np.arange(x0, x1, c) for y in np.arange(y0, y1, c)]
        s.p = [q for q in shapely.intersection(np.array(t), shapely.clip_by_rect(g, *g.bounds)) if not q.is_empty]; s.t = STRtree(s.p)
    def near(s, g): return unary_union([s.p[k] for k in s.t.query(g)])
blockless = unary_union([ST] + WA); GB = Grid(blockless)
LOT = {}
for i, cs in acc.items():
    reg = unary_union(cs)
    g = FP[i]
    lim = g.buffer(13, join_style=2)
    p = reg.intersection(lim).difference(GB.near(lim)).buffer(0)
    if p.is_empty: continue
    if p.geom_type != 'Polygon':
        ps = [q for q in getattr(p, 'geoms', []) if q.geom_type == 'Polygon']
        # the piece that touches the building
        ps.sort(key=lambda q: -q.buffer(.5).intersection(g).area)
        if not ps: continue
        p = ps[0]
    p = Polygon(p.exterior).simplify(.35)
    if p.area < 20: continue
    LOT[i] = p
print('lots', len(LOT))
# wall lines: every lot ring, edges classified; shared edges once
allfp = unary_union([g for g in FP if not g.is_empty]).buffer(.05)
lt = list(LOT.items()); LG = [p for _, p in lt]; LT = STRtree(LG)
streetsB = Grid(blockless.buffer(.45)); allfp = Grid(allfp)
out = []; nseg = 0; tot = {0: 0, 1: 0, 2: 0}
def emit(kind, a, b_, line):
    global nseg
    line = line.simplify(1.3 if kind else .22)   # fronts follow the round street corners
    line = line.difference(allfp.near(line))
    if line.is_empty: return
    gs = list(line.geoms) if hasattr(line, 'geoms') else [line]
    gs = [g for g in gs if g.geom_type == 'LineString']
    m = linemerge(gs) if len(gs) > 1 else (gs[0] if gs else None)
    if m is None: return
    for g in (m.geoms if hasattr(m, 'geoms') else [m]):
        if g.length < .6: continue
        cs = list(g.coords); o = []; px = pz = 0
        for x, z in cs:
            X = int(round((x - BX[0]) * Q)); Z = int(round((z - BX[2]) * Q)); o += [X - px, Z - pz]; px, pz = X, Z
        out.append([kind, a, b_, o]); tot[kind] += g.length; nseg += 1
for li, (i, p) in enumerate(lt):
    ring = LineString(p.exterior.coords)
    sb = streetsB.near(ring); front = ring.intersection(sb)
    rest = ring.difference(sb)
    emit(0, i, -1, front)
    # shared with a neighbour plot (only from the lower index, so once) or open rear
    shared_any = []
    for k in LT.query(p.buffer(.3)):
        j = lt[k][0]
        if j == i: continue
        s = rest.intersection(LG[k].buffer(.3))
        if s.is_empty or s.length < .3: continue
        shared_any.append(s)
        if i < j: emit(1, i, j, s)
    if shared_any:
        rear = rest.difference(unary_union(shared_any).buffer(.05))
    else: rear = rest
    emit(2, i, -1, rear)
print('wall lines', nseg, {k: round(v) for k, v in tot.items()})
with open('src/ext/eylots.js', 'w', encoding='utf-8') as f:
    f.write('// v123 generated by tools/evenyehuda/lots.py: garden plot boundaries of the Even Yehuda buildings (from the OSM/Overture footprints + streets)\n')
    f.write('const EYLOT=' + json.dumps({'L': out}, separators=(',', ':')) + ';\n')
print('written', len(json.dumps(out)) // 1024, 'KB')
