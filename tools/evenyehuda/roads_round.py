#!/usr/bin/env python3
"""v152: no sharp corners on the ground. Every corner sharper than ~35 degrees of the asphalt and pavement outlines of eydata.js (parking lots, yards,
lanes, footways) becomes an arc: outer corners by an opening, inner ones by a closing, narrow strips are kept. Run after roads_apply.py.
Run from the repo root: python3 tools/evenyehuda/roads_round.py --write"""
import json, sys, math
import numpy as np
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import STRtree
FN = 'src/ext/eydata.js'; src = open(FN, encoding='utf-8').read(); i0 = src.index('const EYD=') + 10; j0 = src.rindex('}') + 1; D = json.loads(src[i0:j0]); B = D['box']
if D.get('c152'): print('already rounded'); sys.exit(0)
RW = D['RW']; RC = D['RC']; DRV = {0, 1, 2, 3, 4, 5, 6, 7, 14, 15}
HOLD = [(4125, -950, 75), (4290, -925, 62), (3345, -345, 95), (3820, -2840, 170)]
hold = lambda x, z: max(min(1, max(0, (r + 30 - math.hypot(x - a, z - b)) / 30)) for a, b, r in HOLD)
def dec(r):
    o = []; x = z = 0
    for k in range(0, len(r), 2): x += r[k]; z += r[k + 1]; o.append((B[0] + x / 10, B[2] + z / 10))
    return o
def enc(P, close=False):
    o = []; px = pz = 0; P = list(P)
    if close and P[0] == P[-1]: P = P[:-1]
    for x, z in P:
        X = int(round((x - B[0]) * 10)); Z = int(round((z - B[2]) * 10))
        if o and X == px and Z == pz: continue
        o += [X - px, Z - pz]; px, pz = X, Z
    return o
def load(a): return unary_union([Polygon(dec(p[0]), [dec(h) for h in p[1:] if len(h) > 5]).buffer(0) for p in a])
def dump(g):
    out = []
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if p.geom_type != 'Polygon' or p.area < 1: continue
        r = [enc(p.exterior.coords, 1)] + [enc(h.coords, 1) for h in p.interiors if Polygon(h).area > .6]
        if len(r[0]) > 5: out.append([q for q in r if len(q) > 5])
    return out

Z = unary_union([Point(a, b).buffer(r - 6, quad_segs=24) for a, b, r in HOLD]); BLD = unary_union([Polygon(dec(b[8])).buffer(0) for b in D['B']]); BB = BLD.buffer(.3, join_style=2)
P_ = lambda g: [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon']
def rnd(g, R, r):
    for a in (R, r):
        o = g.buffer(-a, quad_segs=7).buffer(a, quad_segs=7); g = unary_union([o] + [q.buffer(.02) for q in P_(g.difference(o)) if q.area > .30 * a * a * 2])   # corner tips go, strips stay
        c = g.buffer(a, quad_segs=7).buffer(-a, quad_segs=7); g = unary_union([g] + [q.buffer(.02) for q in P_(c.difference(g)) if q.area < 1.2 * a * a])          # inner corners are filled, gaps stay
    return g
A0 = load(D['RA']); S0 = load(D['SW']); BT = STRtree(P_(BLD)); BP = P_(BLD); AT = STRtree(P_(A0)); AP = P_(A0); ST = STRtree(P_(S0)); SP_ = P_(S0); T = 300.0
def tile(q):   # one 300 m tile with a 12 m margin
    x, z = q; bx = box(x - 12, z - 12, x + T + 12, z + T + 12); cut = lambda tr, l: unary_union([l[i].intersection(bx) for i in tr.query(bx)]); a0, s0 = cut(AT, AP), cut(ST, SP_)
    if a0.is_empty and s0.is_empty: return None
    bb = cut(BT, BP).buffer(.3, join_style=2); a1 = rnd(a0, 1.6, .7); sw = s0.buffer(.25)
    s1 = rnd(unary_union([s0] + [t.buffer(.03) for t in P_(a0.difference(a1)) if t.area > .02 and t.intersects(sw)]), 1.1, .5)
    a1 = unary_union([a1.difference(bb).difference(Z), a0.intersection(Z)]).buffer(.03).buffer(-.03); s1 = unary_union([s1.difference(bb).difference(Z), s0.intersection(Z)]).buffer(.03).buffer(-.03).difference(a1.buffer(.01))
    c = box(x - .005, z - .005, x + T + .005, z + T + .005); return a1.intersection(c), s1.intersection(c)
from multiprocessing import Pool
x0, z0, x1, z1 = A0.union(box(*S0.bounds)).bounds if False else (min(A0.bounds[0], S0.bounds[0]), min(A0.bounds[1], S0.bounds[1]), max(A0.bounds[2], S0.bounds[2]), max(A0.bounds[3], S0.bounds[3]))
with Pool(4) as pool: R = [r for r in pool.imap_unordered(tile, [(x, z) for x in np.arange(x0, x1, T) for z in np.arange(z0, z1, T)]) if r]
A1 = unary_union([r[0] for r in R]).simplify(.085); S1 = unary_union([r[1] for r in R]).simplify(.085); print('asphalt %d -> %d, pavement %d -> %d m2' % (A0.area, A1.area, S0.area, S1.area), flush=True)
RP = load(D['RP']).difference(A1).difference(S1).simplify(.05); RD_ = load(D['RD']).difference(A1).difference(S1).simplify(.05)
cnt = lambda a: sum(len(r) // 2 for p in a for r in p); N = dict(RA=dump(A1), SW=dump(S1), RP=dump(RP), RD=dump(RD_)); print({k: (cnt(D[k]), cnt(v)) for k, v in N.items()})
D.update(N); D['c152'] = 1; out = src[:i0] + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + src[j0:]
if '--write' in sys.argv: open(FN, 'w', encoding='utf-8').write(out)
print(len(src) // 1024, '->', len(out) // 1024, 'kB')
