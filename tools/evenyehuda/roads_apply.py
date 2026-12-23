#!/usr/bin/env python3
"""v152: street surfaces of Even Yehuda built on the measured axes (gm_roads.py -> data/raw/govmap/roadfit.json, derived numbers only).

* every road takes its fitted line (free bends rounded, junction nodes shared) and its own asphalt width (r[3], dm): measured wall-to-wall width minus
  the pavements; * kerbs turn round every junction on a real radius (4.5 m, tighter in lanes), sidewalks follow the kerb at a constant width with round
  outer corners; * squares, parking lots and paths that are not a street keep their shape with softened corners; * the hand-modelled places (Karaso,
  the Hadarim mall, Iris street, Hadassim) keep their old polygons.
Usage (repo root): python3 tools/evenyehuda/roads_apply.py [--write]   (guard D.r152; the v151 file is in git)
"""
import json, sys, math
import numpy as np
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import STRtree
FN = 'src/ext/eydata.js'; src = open(FN, encoding='utf-8').read(); i0 = src.index('const EYD=') + 10; j0 = src.rindex('}') + 1; D = json.loads(src[i0:j0]); B = D['box']
if D.get('r152'): print('already applied'); sys.exit(0)
RF = json.load(open('data/raw/govmap/roadfit.json')); RW = D['RW']; RC = D['RC']; DRV = {0, 1, 2, 3, 4, 5, 6, 7, 14, 15}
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
old = [(r[0], dec(r[2])) for r in D['R']]; key = lambda p: (round(p[0], 1), round(p[1], 1))
# ---- node map, shared nodes stay vertices
use = {}
for c, P in old:
    for a, p in enumerate(P): use.setdefault(key(p), []).append(a in (0, len(P) - 1))
J0 = [(B[0] + j[0] / 10, B[2] + j[1] / 10) for j in D['J']]; fixed = {k for k, v in use.items() if len(v) > 1 or any(v)} ; nm = {}; new = []
for (c, P), Q in zip(old, RF['P']):
    # the fit inserted extra vertices every 9 m; find the original ones by arc order
    Q = [tuple(q) for q in Q]; n = 0; tag = []
    for a in range(len(P)):
        if a: n += int(math.hypot(P[a][0] - P[a - 1][0], P[a][1] - P[a - 1][1]) // 9) + 1
        tag.append(n); nm.setdefault(key(P[a]), Q[n])
    assert n == len(Q) - 1, (n, len(Q)); fx = {t for t, p in zip(tag, P) if key(p) in fixed}
    # round the free vertices (3 passes of corner cutting between fixed nodes)
    out = [Q[0]]; run = [Q[0]]
    for a in range(1, len(Q)):
        run.append(Q[a])
        if a in fx or a == len(Q) - 1:
            S = LineString(run).simplify(.25).coords[:] if len(run) > 2 else run
            for _ in range(3 if len(S) > 2 else 0):
                T = [S[0]]
                for u, v in zip(S, S[1:]):
                    d = math.hypot(v[0] - u[0], v[1] - u[1]); t = min(.25, 3.2 / max(d, .1)); T += [(u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t), (v[0] + (u[0] - v[0]) * t, v[1] + (u[1] - v[1]) * t)]
                T.append(S[-1]); S = [T[0]] + T[2:-2] + [T[-1]]
            out += list(LineString(S).simplify(.07).coords)[1:]; run = [Q[a]]
    new.append(out)
from scipy.spatial import cKDTree
KO = list(nm); KT = cKDTree(np.array(KO)); dj, ij = KT.query(np.array(J0)); print('junctions matched', int((dj < 2).sum()), 'of', len(J0)); nj = [nm[KO[i]] if d < 2 else j for d, i, j in zip(dj, ij, J0)]; mv = [math.hypot(a[0] - b[0], a[1] - b[1]) for a, b in zip(J0, nj)]; print('junctions moved median %.2f p90 %.2f max %.2f' % (*np.percentile(mv, [50, 90]), max(mv)))
# ---- widths
ASPH = load(D['RA']); SW = load(D['SW']); BLD = unary_union([Polygon(dec(b[8])).buffer(0) for b in D['B']]); RL = [LineString(p) for p in new]; tree = STRtree(RL)
W = []; SWK = []; k_as = []
lens = [l.length for l in RL]
names = {}
for i, (c, _) in enumerate(old):
    if c in DRV and RF['w'][i] and RF['c'][i] > .25 and lens[i] > 25: names.setdefault((D['R'][i][1], c) if D['R'][i][1] >= 0 else ('#', i), []).append((RF['w'][i], lens[i] * RF['c'][i]))
def wmed(v): v = sorted(v); t = sum(q[1] for q in v) / 2; s = 0; return next(q[0] for q in v if (s := s + q[1], s >= t)[1])
for i, (c, P) in enumerate(old):
    w0 = RW[c]
    if c not in DRV: W.append(w0); SWK.append(0); continue
    ol = LineString(P); band = ol.buffer(w0 / 2 + 2.1, cap_style=2).difference(ol.buffer(w0 / 2 + .2, cap_style=2)); sk = SW.intersection(band).area / max(band.area, .1)
    # one-way carriageway / roundabout piece: another drivable road runs beside it -> keep the class width
    mid = [RL[i].interpolate(t, normalized=True) for t in (.3, .5, .7)]; twin = sum(any(j != i and old[j][0] in DRV and 3 < RL[j].distance(m) < 13 and lens[j] > 12 for j in tree.query(m.buffer(13))) for m in mid) >= 2 and c in (0, 1, 2, 3, 15)
    q = names.get((D['R'][i][1], c) if D['R'][i][1] >= 0 else ('#', i)); full = RF['w'][i] if RF['w'][i] and RF['c'][i] > .45 and lens[i] > 60 else wmed(q) if q else None
    s = 0
    if full is None or twin or c in (0, 7, 14, 15): w = {4: 7., 5: 6.8, 6: 6.}.get(c, w0)
    elif c == 6: w = min(max(full - .6, 5), 7.6)
    else: s = min(max(full * .155, 1.5), 2.6); w = min(max(full - 2 * s, {1: 9, 2: 8.5, 3: 7.4, 4: 5.6, 5: 5.6}[c]), {1: 13.5, 2: 12.5, 3: 11, 4: 9, 5: 8.6}[c])
    W.append(round(w, 1)); SWK.append((s or min(max(w * .24, 1.6), 2.3)) if sk > .3 else 0)
for c in sorted({k for k, _ in old} & DRV): v = [w for w, (k, _) in zip(W, old) if k == c]; print(RC[c], 'was', RW[c], 'now', np.round(np.percentile(v, [10, 50, 90]), 1), 'with pavement', sum(1 for s, (k, _) in zip(SWK, old) if k == c and s))
def strip(P, w, w0, extra=0, extra0=0, cap=1):   # variable width: the class width inside the held places
    L = LineString(P); n = max(1, int(L.length // 6)); pts = [L.interpolate(t / n, normalized=True) for t in range(n + 1)]; h = [hold(p.x, p.y) for p in pts]
    if max(h) == 0: return L.buffer(w / 2 + extra, cap_style=cap, quad_segs=8)
    r = [(w0 / 2 + extra0) * k + (w / 2 + extra) * (1 - k) for k in h]; return unary_union([unary_union([a.buffer(ra, quad_segs=8), b.buffer(rb, quad_segs=8)]).convex_hull for a, b, ra, rb in zip(pts, pts[1:], r, r[1:])])
SEL = [i for i, (c, _) in enumerate(old) if c in DRV]
AS = unary_union([strip(new[i], W[i], RW[old[i][0]]) for i in SEL])
# kerb returns: closing with a radius fills the inner corners of junctions; only small pieces next to a junction count (never a median)
def fillet(g, R, amax): 
    f = g.buffer(R, quad_segs=10).buffer(-R, quad_segs=10).difference(g.buffer(.01)); return [q.buffer(.03) for q in (f.geoms if hasattr(f, 'geoms') else [f]) if .02 < q.area < amax]
JP = [Point(p) for p in nj]; JT = STRtree(JP); near = lambda q, d: len(JT.query(q.buffer(d), predicate='intersects')) > 0
for R, am in ((5.5, 13), (2.5, 6)): AS = unary_union([AS] + [q for q in fillet(AS, R, am) if near(q, 14)])
# squares, lots: old asphalt that no old street explains
lots_ = ASPH.difference(unary_union([LineString(old[i][1]).buffer(RW[old[i][0]] / 2 + .6) for i in SEL])).buffer(-.7).buffer(.75); lots_ = unary_union([q.buffer(-1.2, quad_segs=6).buffer(1.2, quad_segs=6) for q in (lots_.geoms if hasattr(lots_, 'geoms') else [lots_]) if q.area > 25])
print('lots', round(lots_.area)); BL6 = BLD.buffer(.5, join_style=2); A2 = unary_union([AS, lots_.difference(BL6)]).difference(BLD.buffer(.35, join_style=2)); A2 = A2.buffer(-.4, quad_segs=6).buffer(.4, quad_segs=6)
# pavements
S2 = unary_union([strip(new[i], W[i], RW[old[i][0]], SWK[i], 2.3, 2) for i in SEL if SWK[i]]); 
keepS = SW.difference(unary_union([LineString(old[i][1]).buffer(RW[old[i][0]] / 2 + 2.6) for i in SEL if SWK[i]] + [LineString(old[i][1]).buffer(RW[old[i][0]] / 2 + .3) for i in SEL if not SWK[i]])).buffer(-.35).buffer(.35)
foot = unary_union([LineString(new[i]).buffer(RW[c] / 2, quad_segs=6) for i, (c, P) in enumerate(old) if c in (10, 11, 12) and SW.intersection(LineString(P).buffer(.6)).area > .5 * LineString(P).buffer(.6).area])
S2 = unary_union([S2, keepS, foot]); S2 = S2.buffer(.9, quad_segs=8).buffer(-1.8, quad_segs=8).buffer(.9, quad_segs=8).union(S2.buffer(-.45).buffer(.45, quad_segs=6))   # round both kinds of corner, close slivers
S2 = S2.difference(A2.buffer(.02)).difference(BLD.buffer(.2, join_style=2))
S2 = unary_union([q for q in S2.buffer(-.3).buffer(.3, quad_segs=5).geoms if q.area > 2])
Z = unary_union([Point(a, b).buffer(r, quad_segs=24) for a, b, r in HOLD]); mix = lambda n, o: unary_union([n.difference(Z), o.intersection(Z)]).buffer(.03).buffer(-.03)
A3 = mix(A2, ASPH); S3 = mix(S2, SW).difference(A3.buffer(.01)); ov = lambda g: g.intersection(BLD).area
print('asphalt %d -> %d m2, pavement %d -> %d, on houses %.0f' % (ASPH.area, A3.area, SW.area, S3.area, ov(A3) + ov(S3)))
A3 = A3.simplify(.065); S3 = S3.simplify(.075); RP = load(D['RP']).difference(A3).difference(S3).simplify(.05); RD_ = load(D['RD']).difference(A3).difference(S3).simplify(.05)
cnt = lambda a: sum(len(r) // 2 for p in a for r in p); N = dict(RA=dump(A3), SW=dump(S3), RP=dump(RP), RD=dump(RD_)); print({k: (cnt(D[k]), cnt(v)) for k, v in N.items()})
D.update(N)
for r, P, w in zip(D['R'], new, W): r[2] = enc(P); r[3:] = [int(round(w * 10))] if r[0] in DRV else []
D['J'] = [[int(round((x - B[0]) * 10)), int(round((z - B[2]) * 10))] for x, z in nj]; D['r152'] = 1; out = src[:i0] + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + src[j0:]
FO = FN if '--write' in sys.argv else '/tmp/sf/eydata.js'; open(FO, 'w', encoding='utf-8').write(out); print('wrote', FO, len(src) // 1024, '->', len(out) // 1024, 'kB')
