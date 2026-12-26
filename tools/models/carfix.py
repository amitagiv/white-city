"""v178: repairs on the pristine models (data/raw/cars0) before carparts.py cuts them, and the double-cab pickup made out of the big off-roader.
   python3 carfix.py   -> writes data/raw/cars0/car_c_dcab(.glb|_l.glb) from car_c_patrol
   fix(G, k, lite) is called by carparts.run(): MOUTH = openings in the front (|x|, y outline): the paint inside goes, a dark recess with bars comes instead"""
import os, sys, math, numpy as np, shapely, shapely.geometry as sg
import carparts as cp
from scipy.interpolate import RegularGridInterpolator
def mat(n, c, r, m=0): return dict(name=n, pbrMetallicRoughness=dict(baseColorFactor=[*c, 1], roughnessFactor=r, metallicFactor=m), doubleSided=True)
BLK = mat('trim', (.010, .0105, .0115), .5); GLO = mat('trimg', (.008, .0085, .0095), .16); CHR = mat('trimc', (.60, .62, .64), .2, .95); BED = mat('bed', (.020, .021, .022), .82); GLA = mat('roofgl', (.006, .007, .009), .06)
class B:
    def __init__(s): s.L = []
    def add(s, P, T, out=None, smooth=False):
        P = np.asarray(P, float); T = np.asarray(T, int); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ok = np.linalg.norm(f, axis=1) > 1e-10; T = T[ok]; f = f[ok]
        if out is not None: d = out(P[T].mean(1)) if callable(out) else np.broadcast_to(np.array(out, float), f.shape); w = (f * d).sum(1) < 0; T = np.where(w[:, None], T[:, ::-1], T); f = np.where(w[:, None], -f, f)
        if smooth: N = np.zeros_like(P); [np.add.at(N, T[:, i], f) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
        else: N = np.repeat(f / np.linalg.norm(f, axis=1)[:, None], 3, 0); P = P[T].reshape(-1, 3); T = np.arange(len(P)).reshape(-1, 3)
        s.L.append((P, N, T))
    def loft(s, R, out, closed=False, smooth=True):
        R = np.asarray(R, float); r, n = R.shape[:2]; T = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + i) for a in range(r - 1) for i in range(n if closed else n - 1)] + [(a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(r - 1) for i in range(n if closed else n - 1)]; s.add(R.reshape(-1, 3), T, out, smooth)
    def box(s, c, d): c = np.array(c, float); h = np.array(d) / 2; P = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * h + c; s.add(P, [(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3)], lambda C: C - c)
    def tube(s, pts, r, k=8):
        p = np.array(pts, float); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; R = []
        for q, d in zip(p, t): u = np.cross(d, [.13, .02, 1]); u /= np.linalg.norm(u); v = np.cross(d, u); a = np.arange(k) / k * 2 * np.pi; R.append(q + r * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * v))
        R = np.array(R); n = len(p); T = [(a * k + i, a * k + (i + 1) % k, (a + 1) * k + i) for a in range(n - 1) for i in range(k)] + [(a * k + (i + 1) % k, (a + 1) * k + (i + 1) % k, (a + 1) * k + i) for a in range(n - 1) for i in range(k)]; C = np.repeat(p, k, 0); m = len(s.L); s.add(R.reshape(-1, 3), T, None, True); P, N, T = s.L[m]; N = P - C; s.L[m] = (P, N / np.linalg.norm(N, axis=1)[:, None], T)
    def put(s, G, name, m):
        if not s.L: return
        o = 0; Q = []
        for P, N, T in s.L: Q.append((P, N, T + o)); o += len(P)
        G.add(name, m, np.concatenate([q[0] for q in Q]), np.concatenate([q[1] for q in Q]), None, None, np.concatenate([q[2] for q in Q]))
def fill(poly, step):
    """triangles of a flat outline, with inner points so that it can be bent"""
    from scipy.spatial import Delaunay
    x0, y0, x1, y1 = poly.bounds; X, Y = np.meshgrid(np.arange(x0 + step / 2, x1, step), np.arange(y0 + step / 2, y1, step)); g = np.c_[X.ravel(), Y.ravel()]; g = g[shapely.contains_xy(poly.buffer(-step * .3), *g.T)]; E = np.array(poly.exterior.segmentize(step).coords)[:-1]; P = np.concatenate([E, g]); T = Delaunay(P).simplices; c = P[T].mean(1); return P, T[shapely.contains_xy(poly, *c.T)]
def sheet(pts, z):
    """smooth surface z(x, y) through scattered points (symmetrical)"""
    x, y = np.abs(pts[:, 0]), pts[:, 1]; A = lambda x, y: np.c_[np.ones(len(x)), x * x, np.abs(x) ** 3, y, y * y, x * x * y]; k = np.linalg.lstsq(A(x, y), z, rcond=None)[0]; return lambda x, y: A(np.abs(np.atleast_1d(np.asarray(x, float))), np.atleast_1d(np.asarray(y, float))) @ k
#   outline (|x|, y); mid = goes across the middle; bars = (gap, height, depth from the front, material); back = how deep the dark plate lies
MOUTH = {'c_leon': [dict(p=[(0, .729), (.15, .729), (.312, .720), (.243, .608), (.165, .592), (0, .590)], mid=1, back=.03, bars=(.021, .0085, .008, 'g')),
                    dict(p=[(.572, .442), (.815, .442), (.822, .325), (.640, .325)], back=.05, plate=1, bars=(.033, .008, .02, 'b'))],
         'c_impala': [dict(p=[(0, .668), (.462, .668), (.462, .518), (0, .515)], mid=1, back=.05, plate=1, bars=(.0215, .007, .012, 'c'))]}
ROOF = {'c_gt': dict(x=.565, z=(-2.055, .10), dz=.004, h=[(-2.1, 1.418, 1.41), (-2.05, 1.434, 1.426), (-1.97, 1.458, 1.446), (-1.9, 1.476, 1.462), (-1.75, 1.527, 1.500), (-1.6, 1.545, 1.516), (-1.45, 1.557, 1.541), (-1.3, 1.577, 1.555), (-1.15, 1.588, 1.564), (-1., 1.594, 1.568), (-.85, 1.599, 1.572), (-.55, 1.598, 1.572), (-.4, 1.592, 1.567), (-.25, 1.577, 1.565), (-.1, 1.562, 1.549), (.05, 1.539, 1.527), (.2, 1.527, 1.512)])}
def patch(G):
    """the off-roader misses a few triangles in front of its tail lamps: a painted piece just under the skin"""
    m = next(m for m in G.M if m.name == 'body_paint'); o = B(); v = m.P[np.unique(m.T)]
    for s in (1, -1):
        q = v[(v[:, 0] * s > .85) & (v[:, 2] > -2.42) & (v[:, 2] < -1.9) & (v[:, 1] > .9) & (v[:, 1] < 1.25)]; A = lambda z, y: np.c_[np.ones(len(z)), z, y, z * z, y * y, z * y]; w = np.ones(len(q))
        for _ in range(8): K = np.linalg.lstsq(A(q[:, 2], q[:, 1]) * w[:, None], q[:, 0] * w, rcond=None)[0]; r = A(q[:, 2], q[:, 1]) @ K - q[:, 0]; w = 1 / (1 + (r / .006) ** 2)
        Z, Y = np.meshgrid(np.linspace(-2.30, -1.99, 8), np.linspace(.955, 1.17, 5)); P = np.c_[A(Z.ravel(), Y.ravel()) @ K - s * .004, Y.ravel(), Z.ravel()]; o.add(P, [t for i in range(4) for j in range(7) for t in ((i * 8 + j, i * 8 + j + 1, i * 8 + j + 8), (i * 8 + j + 1, i * 8 + j + 9, i * 8 + j + 8))], (s, 0, 0), True)
    o.put(G, 'body_paintc', next(q for q in G.j['materials'] if q['name'] == 'paint|paint'))
def softtop(G, lite):
    """v186: the open car's cloth roof came with its triangles jumbled: a new one, stretched from the windscreen over the bows down to the deck, with its own rear window"""
    from glbx import comps
    m = next(m for m in G.M if m.name.startswith('body_txT')); l = comps(m.P, m.T); C = m.P[m.T]; hi = np.array([C[l == i][:, :, 1].max() for i in range(l.max() + 1)]); lz = np.array([np.ptp(C[l == i][:, :, 2]) for i in range(l.max() + 1)]); G.drop(m, ((hi > 1.28) & (lz > 1.2))[l])
    g = next(m for m in G.M if m.name == 'glass_win'); C = g.P[g.T]; G.drop(g, C[:, :, 2].max(1) < -.93 * 1.0 + .02 * 0 if False else (C[:, :, 2].mean(1) < -.93) & (np.abs(C[:, :, 0]).max(1) < .66))
    e = 1.212; hz = lambda z: np.interp(z, [-1.0, -.87, -.5, -.1, .19], [1.292, 1.298, 1.302, 1.290, 1.252]); top = lambda x, z: e + (hz(z) - e) * (1 - np.abs(x / .725) ** 2.6); cl = B(); tr = B(); gl = B(); n = 37 if not lite else 21
    t = np.linspace(-1, 1, n); a = np.pi / 2 * np.sign(t) * np.abs(t) ** .62; q = lambda v: np.sign(v) * np.abs(v) ** .42; Tx, Tz = .725 * q(np.sin(a)), -.70 - .25 * np.abs(q(np.cos(a))); Bx, Bz = .868 * q(np.sin(a)), -.985 - .50 * np.abs(q(np.cos(a)))
    R = [np.c_[Tx, top(Tx, Tz) if 0 else top(Tx, z0 := .19 + (Tz - .19) * s), .19 + (Tz - .19) * s] for s in np.linspace(0, 1, 9 if not lite else 5)]; cl.loft(R, (0, 1, 0))
    S = np.linspace(0, 1, 13 if not lite else 9); TT = R[-1]; BB = np.c_[Bx, np.full(n, .908), Bz]; bulge = lambda s: .022 * np.sin(np.pi * s); out = np.c_[TT[:, 0], 0 * Tx, np.minimum(TT[:, 2] + .70, 0) * 3]; out /= np.linalg.norm(out, axis=1)[:, None] + 1e-9
    Q = np.array([TT + (BB - TT) * s + out * bulge(s) + np.array([0, bulge(s) * .6, 0]) for s in S]); w = lambda P: (np.abs(P[:, 0]) < .55) & (P[:, 1] < 1.235) & (P[:, 1] > .985) & (P[:, 2] < -.9); T = np.array([x for r in range(len(S) - 1) for i in range(n - 1) for x in ((r * n + i, r * n + i + 1, (r + 1) * n + i), (r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i))]); P = Q.reshape(-1, 3); ns = len(S) - 1; ok = np.abs((Tx[1:] + Tx[:-1]) / 2) < .50; ok &= np.abs(a[1:] + a[:-1]) / 2 < 1.2; W = np.repeat(np.array([ok[i] and .16 < (S[r] + S[r + 1]) / 2 < .76 for r in range(ns) for i in range(n - 1)]), 2); o = lambda C: np.c_[C[:, 0], 0 * C[:, 0] + .5, (C[:, 2] + .8) * 2]
    cl.add(P, T[~W], o, True); gl.add(P - np.r_[[0, .003, -.004]], T[W], o, True)
    E = {}; [E.__setitem__(tuple(sorted(x)), E.get(tuple(sorted(x)), 0) + 1) for f in T[W] for x in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0]))]
    for (i, j), c in E.items():
        if c == 1: tr.tube([P[i] + [0, .002, -.002], P[j] + [0, .002, -.002]], .007, 4 if lite else 5)   # the window's welded edge
    tr.tube(BB + [0, .004, 0], .011, 5); f = R[0]; tr.tube(f - [0, .004, 0], .010, 5)
    for s in (0, -1): r = np.array([x[s] for x in R]); tr.tube(r - [0, .006, 0], .010, 5); tr.tube(Q[:, s], .010, 5)
    tr.tube(TT + [0, .001, 0], .006, 5); b = np.array([[x, top(np.array([x]), np.array([-.42]))[0] - .001, -.42] for x in np.linspace(-.70, .70, 13)]); tr.tube(b, .005, 5)
    cl.put(G, 'body_cloth', mat('cloth', (.020, .0205, .022), .93)); tr.put(G, 'body_clothe', mat('clothe', (.012, .012, .013), .8)); gl.put(G, 'glass_winc', next(q for q in G.j['materials'] if q['name'] == 'glass'))
def unit(a): a = np.asarray(a, float); return a / (np.linalg.norm(a, axis=1)[:, None] + 1e-9)
def parts(m):
    from glbx import comps
    l = comps(m.P, m.T); C = m.P[m.T]; n = l.max() + 1; lo = np.full((n, 3), 9.); hi = -lo; np.minimum.at(lo, l, C.min(1)); np.maximum.at(hi, l, C.max(1)); return l, lo, hi
def shift(m, v, d): m.P[v] += d; q = m.at['POSITION'].astype(float); q[v] = (m.P[v] - m.tr) / m.sc; m.at['POSITION'] = q
def crease(m, ang=38):
    """normals again: smooth over soft edges, hard over sharp ones (they were blurred round the wheel arches)"""
    _, r = np.unique(np.round(m.P * 3000).astype(np.int64), axis=0, return_inverse=True); r = r.reshape(-1); T = m.T; C = m.P[T]; f = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]); u = unit(f); c0 = np.cos(np.radians(ang)); by = {}
    for t, q in enumerate(r[T]): [by.setdefault(x, []).append(t) for x in q]
    N = np.zeros((len(T), 3, 3))
    for t, q in enumerate(r[T]):
        for j, x in enumerate(q): a = np.array(by[x]); a = a[u[a] @ u[t] > c0]; N[t, j] = f[a].sum(0) if len(a) else f[t]
    N = unit(N.reshape(-1, 3)); K = np.c_[T.reshape(-1), np.round(N * 60).astype(int)]; _, ix, iv = np.unique(K, axis=0, return_index=True, return_inverse=True); src = T.reshape(-1)[ix]; old = m.at['NORMAL']
    for a in list(m.at): m.at[a] = m.at[a][src]
    q = m.at['NORMAL'] = m.at['NORMAL'].copy() if old.dtype.kind == 'f' else m.at['NORMAL'].copy(); q[:, :3] = N[ix] * (np.abs(old[:, :3]).max() if np.abs(old[:, :3]).max() > 2 else 1); m.P = m.P[src]; m.T = iv.reshape(-1, 3)
def holes(G, k):
    """single missing faces of the bodywork (they looked like dark teeth): three or four open edges in a ring, lying in the surface round them, are closed"""
    for m in G.M:
        if m.name[:4] != 'body' or 'paint' not in m.mat: continue
        _, f, r = np.unique(np.round(m.P * 3000).astype(np.int64), axis=0, return_index=True, return_inverse=True); r = r.reshape(-1); T = m.T; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); R = r[E]; e = np.sort(R, 1); ok = R[:, 0] != R[:, 1]
        _, ix, ct = np.unique(e, axis=0, return_index=True, return_counts=True); ix = ix[(ct == 1) & ok[ix]]; nx = {}; bv = {}; NV = unit(m.at['NORMAL'][:, :3])
        for (u, v), (a, b) in zip(R[ix], E[ix]): nx.setdefault(v, []).append(u); bv[(v, u)] = (b, a)   # the hole runs the other way round
        A = []; seen = set()
        def flat(vs, lim):
            p = m.P[vs]; n = np.cross(p[1] - p[0], p[2] - p[0]) + (np.cross(p[2] - p[0], p[3] - p[0]) if len(vs) > 3 else 0); a = np.linalg.norm(n); return a > 1e-8 and a / 2 < lim and (NV[vs] @ (n / a)).min() > .45
        for a in nx:
            for b in nx[a]:
                for c in nx.get(b, ()):
                    if c in (a, b): continue
                    if a in nx.get(c, ()):
                        q = tuple(sorted((a, b, c)))
                        if q in seen: continue
                        vs = [bv[(a, b)][0], bv[(b, c)][0], bv[(c, a)][0]]
                        if flat(vs, .06): seen.add(q); A.append(vs)
                    else:
                        for d in nx.get(c, ()):
                            if d in (a, b, c) or a not in nx.get(d, ()): continue
                            q = tuple(sorted((a, b, c, d)))
                            if q in seen: continue
                            vs = [bv[(a, b)][0], bv[(b, c)][0], bv[(c, d)][0], bv[(d, a)][0]]
                            if flat(vs, .02): seen.add(q); A += [[vs[0], vs[1], vs[2]], [vs[0], vs[2], vs[3]]]
        if A: print('   holes closed', k, m.name, len(A), [tuple(m.P[a].mean(0).round(2)) for a in A[:4]]); m.T = np.vstack([m.T, np.array(A)]); m.part = np.zeros(len(m.T), int) if hasattr(m, 'part') else 0
def special(G, k, lite):
    """v186: single faults of single models"""
    get = lambda n: [m for m in G.M if m.name.startswith(n)]; g = next((m for m in G.M if m.name == 'glass_win'), None)
    if k == 'c_tesla':   # the flat boards inside the doors: the modelled cabin has its own linings
        for m in get('body_txM_Tesla_deta'):
            l, lo, hi = parts(m); G.drop(m, np.isin(l, [i for i in range(len(lo)) if min(abs(lo[i, 0]), abs(hi[i, 0])) > .6 and max(abs(lo[i, 0]), abs(hi[i, 0])) < .8 and hi[i, 1] - lo[i, 1] > .5 and hi[i, 2] - lo[i, 2] > .8 and lo[i, 2] > -1.4]))
    if k == 'c_a2':   # the old cargo board: the tailgate tore a piece out of it
        for m in get('body_plasticgr'):
            A = m.P[m.T]; q = (A[:, :, 2].max(1) < -1.2) & (np.abs(A[:, :, 0]).max(1) < .7) & (A[:, :, 1].max(1) > .70)
            if q.any(): cp.cutmesh(m, q, lambda P: .70 - P[:, 1], 9.); c = m.P[m.T].mean(1); G.drop(m, (c[:, 1] > .70) & (c[:, 2] < -1.2) & (c[:, 2] > -1.72) & (np.abs(c[:, 0]) < .6))
    if k in ('c_micra', 'c_c3'):
        for m in G.M:
            if m.name == 'body_paint': crease(m)
    if k in ('c_patrol', 'c_dcab', 'c_copsuv'):   # behind the reflectors in the back bumper one looked through the car
        o = B()
        for m in G.M:
            if m.name != 'glass_lensR': continue
            c = m.P[m.T].mean(1); q = (c[:, 2] < -2.4) & (c[:, 1] > .5) & (c[:, 1] < .7) & (np.abs(c[:, 0]) > .66); u, i = np.unique(m.T[q], return_inverse=True)
            if q.any(): n = unit(m.at['NORMAL'][u, :3]); o.add(m.P[u] - n * .030, i.reshape(-1, 3), None, True)
        if o.L: o.put(G, 'body_fogb', BLK)
    if k == 'c_mini':
        for m in get('body_trim'):   # the bonnet stripes were in shreds: cut out of the paint again
            l, lo, hi = parts(m); q = np.isin(l, np.flatnonzero((hi[:, 2] - lo[:, 2] > .8) & (lo[:, 1] > .75) & (hi[:, 1] < 1.2) & (np.abs(lo[:, 0] + hi[:, 0]) > .5)))
            if q.any(): u, i = np.unique(m.T[q], return_inverse=True); G.add('body_paintd', next(z for z in G.j['materials'] if z['name'] == 'paint|paint'), m.P[u], unit(m.at['NORMAL'][u, :3]), None, None, i.reshape(-1, 3)); G.drop(m, q)
        h = lambda P: np.maximum(np.maximum(np.interp(P[:, 2], (1., 1.6, 2.1), (.405, .368, .291)) - np.abs(P[:, 0]), np.abs(P[:, 0]) - np.interp(P[:, 2], (1., 1.6, 2.1), (.60, .560, .496))), np.maximum(1.045 - P[:, 2], P[:, 2] - 2.092)); A = []; n = 0
        for m in get('body_paint'):
            C = m.P[m.T]; f = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]); f /= np.linalg.norm(f, axis=1)[:, None] + 1e-12; c = C.mean(1); s = (c[:, 2] > .95) & (c[:, 2] < 2.2) & (np.abs(c[:, 0]) > .2) & (np.abs(c[:, 0]) < .72) & (c[:, 1] > .82) & (f[:, 1] > .25); s = cp.cutmesh(m, s, h, .03 if not lite else .08); s = s & (h(m.P[m.T].mean(1)) < 0); u, i = np.unique(m.T[s], return_inverse=True); N = unit(m.at['NORMAL'][u, :3]); A.append((m.P[u], N, i.reshape(-1, 3) + n)); n += len(u); G.drop(m, s)
        P, N, T = (np.concatenate([a[i] for a in A]) for i in range(3)); G.add('body_stripe', mat('stripe', (.012, .0125, .014), .22), P, N, None, None, T)
        o = B()   # dark ducts behind the lower grille, body colour showed through
        for m in get('body_txM_Interior'):
            l, lo, hi = parts(m); 
            for i in range(len(lo)):
                if lo[i, 2] > 2.05 and abs(lo[i, 1] - .218) < .03 and hi[i, 1] < .42 and hi[i, 0] - lo[i, 0] > 1.: v = m.P[np.unique(m.T[l == i])]; S = sheet(v[:, :2], v[:, 2]); P, T = fill(sg.MultiPoint(v[:, :2]).convex_hull.buffer(-.012), .08); o.add(np.c_[P, S(*P.T) - .012], T, (0, 0, 1), True)
        o.put(G, 'body_duct', BLK)
    if k == 'c_prius':   # its two halves ran past the middle of the car and lay in each other
        for m in list(G.M):
            if m.name.split('_')[0] not in ('body', 'glass'): continue
            l, lo, hi = parts(m); b = np.isin(l, [i for i in range(len(lo)) if -.36 < lo[i, 0] < -.15 and hi[i, 0] > .25 and (((np.abs(hi[:, 0]) < .01) & (np.abs(lo[:, 1] - lo[i, 1]) < .02) & (np.abs(lo[:, 2] - lo[i, 2]) < .02)).any())])
            if b.any(): h = lambda P: -P[:, 0]; b = cp.cutmesh(m, b, h, .5); G.drop(m, b & (m.P[m.T].mean(1)[:, 0] < -1e-5))
        l, lo, hi = parts(g); q = np.isin(l, np.flatnonzero((hi[:, 2] < -2.0) & (hi[:, 1] < 1.2) & (lo[:, 1] > .95))); u, i = np.unique(g.T[q], return_inverse=True); G.add('body_trimg', GLO, g.P[u] + [0, 0, -.003], unit(g.at['NORMAL'][u, :3]), None, None, i.reshape(-1, 3)); G.drop(g, q)
    if k == 'c_crown':   # the reflectors beside the plate
        for m in list(G.M):
            if 'lampR' in m.name or 'lensR' in m.name: C = m.P[m.T].mean(1); r = (np.abs(C[:, 0]) > .15) & (np.abs(C[:, 0]) < .30) & (C[:, 1] > .65) & (C[:, 1] < .85) & (C[:, 2] < -2.3); G.drop(m, r) if r.any() else 0
        o = B()
        for s in (1, -1):
            for i in range(6): y = .680 + i * .0245; o.box((s * (.222 + .003 * i), y + .011, -2.383 + i * .0045), (.115 - .006 * i, .0215, .012))
        o.put(G, 'body_reflx', mat('lampR2', (.20, .004, .006), .16))
    if k == 'c_etron':
        for m in list(G.M):   # flat stumps where the mirrors were: the modelled ones go there; the light bar at the back was in shreds
            if m.name.split('_')[0] not in ('body', 'int', 'brake') and m.name not in ('glass_win', 'glass_lensR'): continue
            l, lo, hi = parts(m); X = np.maximum(np.abs(lo[:, 0]), np.abs(hi[:, 0])); q = (lo[:, 2] > .3) & (hi[:, 2] < .83) & (lo[:, 1] > 1.05) & (hi[:, 1] < 1.25) & (X > .97)
            if m.name[:5] != 'glass' and 'paint' not in m.mat: q |= (hi[:, 2] < -1.85) & (lo[:, 1] > .92) & (hi[:, 1] < 1.11)
            if m.name[:5] == 'glass':
                t = np.isin(l, np.flatnonzero((hi[:, 2] < -1.8) & (hi[:, 1] < 1.2) & (hi[:, 0] - lo[:, 0] > 1.)))
                if t.any():
                    u, i = np.unique(m.T[t], return_inverse=True); i = i.reshape(-1, 3); n = unit(m.at['NORMAL'][u, :3]); n = n * np.sign((n * (m.P[u] - [0, 1, -1.8])).sum(1))[:, None]
                    if m.name == 'glass_win':
                        c = np.abs(m.P[u][i].mean(1)[:, 0]); r_ = c < .60   # the middle belongs to the tailgate
                        for nm, z in (('body_trimg', r_), ('body_trimgs', ~r_)): v, w = np.unique(i[z], return_inverse=True); G.add(nm, GLO, m.P[u][v], n[v], None, None, w.reshape(-1, 3))
                    else: c = len(u); G.add('body_lampxb', cp.LMAT['lampx'], m.P[u] - n * .004, n, np.tile([[105, 6, 9, 255]], (c, 1)), np.tile([[5.5 / 16, 2.5 / 4]], (c, 1)), i)
                    G.drop(m, t); continue
            t = np.isin(l, np.flatnonzero(q)); G.drop(m, t) if t.any() else 0
    if k == 'c_impala' and g:   # its door pillars were missing: only glass from front to back
        l, lo, hi = parts(g); o = B()   # the frame between the back door's window and the small one behind it: the opening was wider than both
        op = sg.Polygon([(-.80, .852), (-.95, .858), (-1.09, .868), (-1.203, .880), (-1.316, .895), (-1.375, 1.048), (-1.365, 1.112), (-1.165, 1.228), (-1.045, 1.284), (-.935, 1.312), (-.80, 1.326)])
        for s in (1, -1):
            I = [i for i in range(len(lo)) if (lo[i, 0] + hi[i, 0]) * s > .8]; W = [g.P[np.unique(g.T[l == i])] for i in I]; V = np.vstack([w[w[:, 2] < -.6] for w in W]); a = np.c_[np.ones(len(V)), V[:, 1], V[:, 1] ** 2, V[:, 2]]; K = np.linalg.lstsq(a, np.abs(V[:, 0]), rcond=None)[0]; q = op
            for w in W: q = q.difference(sg.MultiPoint(w[:, [2, 1]]).convex_hull.buffer(-.012))
            for q_ in (q.geoms if q.geom_type != 'Polygon' else [q]):
                if q_.area > 2e-4: P, T = fill(q_, .06); x = K[0] + K[1] * P[:, 1] + K[2] * P[:, 1] ** 2 + K[3] * P[:, 0] - .001; o.add(np.c_[s * x, P[:, 1], P[:, 0]], T, (s, .3, 0), True)
        o.put(G, 'body_pillar', GLO)
        o = B(); o.box((0, .72, -1.33), (1.24, .52, .02)); o.put(G, 'int_wall', mat('inwall', (.03, .03, .032), .9))
SEAL = dict(c_impala=.042)
FRIT = dict(c_a2=1, c_c3=1, c_gt=1, c_etron=1, c_impala=1, c_coupe=1, c_tt=1, c_leon=1, c_prius=1, c_micra=1, c_tesla=1, c_pat0=1)
def frit(G, k, lite):
    """the black printed edge every bonded car window has: it covers the rim of the headliner and the glue"""
    g = next((m for m in G.M if m.name == 'glass_win'), None)
    if k not in FRIT or g is None: return
    l, lo, hi = parts(g); A = []; o = 0; tot = len(lo); SP = []; SW = SEAL.get(k, .022); from scipy.spatial import cKDTree
    for i in range(tot):
        s = l == i; C = g.P[g.T[s]]; n = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]); a = np.linalg.norm(n, axis=1).sum() / 2
        if a < .04 or np.ptp(C[:, :, 1]) < .14: continue
        SW = .008 if k == 'c_impala' and a < .1 else SEAL.get(k, .022); w = .017 if abs(n[:, 0]).sum() > .6 * np.linalg.norm(n, axis=1).sum() else .045; _, r = np.unique(np.round(g.P * 5000).astype(np.int64), axis=0, return_inverse=True); r = r.reshape(-1); T = g.T[s]; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.sort(r[E], 1); _, ix, ct = np.unique(e, axis=0, return_index=True, return_counts=True); b = E[ix[ct == 1]]; b = b[(np.abs(g.P[b, 0]) > .02).any(1)]
        NG = unit(g.at['NORMAL'][:, :3]); a_, b_ = g.P[b[:, 0]], g.P[b[:, 1]]; nn = n.sum(0) / (np.linalg.norm(n.sum(0)) + 1e-9); nv = NG; na, nb = nv[b[:, 0]], nv[b[:, 1]]; na = na * np.sign(na @ nn)[:, None]; nb = nb * np.sign(nb @ nn)[:, None]; mid = C.mean((0, 1)); sd = 1. if nn @ (mid - [0, .7, 0]) > 0 else -1.; na, nb = na * sd, nb * sd   # normals out of the car
        def ow(p, e, m): d = np.cross(e, m); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; return d
        e_ = b_ - a_; d0 = ow(a_, e_, na); vk = {}   # away from the glass, averaged at the corners
        tri3 = np.concatenate([T[:, 2], T[:, 0], T[:, 1]])[ix[ct == 1]][(np.abs(g.P[E[ix[ct == 1]], 0]) > .02).any(1)]; d0 *= np.where(((g.P[tri3] - a_) * d0).sum(1) > 0, -1., 1.)[:, None]
        for z, (u0, u1) in enumerate(r[b]): vk[u0] = vk.get(u0, 0) + d0[z]; vk[u1] = vk.get(u1, 0) + d0[z]
        W_ = lambda u: np.stack([vk[x] / max(.45, np.linalg.norm(vk[x])) for x in u]); da, db = W_(r[b[:, 0]]), W_(r[b[:, 1]]); da /= np.linalg.norm(da, axis=1)[:, None] + 1e-9; db /= np.linalg.norm(db, axis=1)[:, None] + 1e-9
        SP.append(np.stack([a_ - da * .006 - na * .002, b_ - db * .006 - nb * .002, b_ + db * SW - nb * .011, a_ + da * SW - na * .011], 1)); 
        q = np.concatenate([g.P[b[:, 0]] + (g.P[b[:, 1]] - g.P[b[:, 0]]) * t for t in np.linspace(0, 1, 25)]); tr = cKDTree(q)
        f = lambda P, tr=tr, w=w: np.minimum(tr.query(P)[0], .2) - w; n0 = len(g.T); lab = l; near = cp.cutmesh(g, s, f, .05 if not lite else .12); l2 = np.full(len(g.T), i); l2[~near] = lab[~s]; l = l2; c = g.P[g.T].mean(1); band = near & (f(c) < 0); u, j = np.unique(g.T[band], return_inverse=True); A.append((g.P[u], unit(g.at['NORMAL'][u, :3]), j.reshape(-1, 3) + o)); o += len(u); l = l[~band]; G.drop(g, band)
    if SP:
        P = np.concatenate(SP).reshape(-1, 3); i = np.arange(len(P) // 4)[:, None] * 4; T = np.concatenate([i + [0, 1, 2], i + [0, 2, 3]]); import lamps as L; n = L.normals(P, T); w = (n * (P - [0, .7, 0])).sum(1) < 0; f = w[T[:, 0]]; T[f] = T[f][:, ::-1]; n[w] *= -1; G.add('body_seal', dict(BLK, name='seal'), P, n, None, None, T)
    if A: G.add('glass_frit', dict(name='frit', pbrMetallicRoughness=dict(baseColorFactor=[.006, .0065, .007, 1], roughnessFactor=.28, metallicFactor=0), doubleSided=True), np.concatenate([a[0] for a in A]), np.concatenate([a[1] for a in A]), None, None, np.concatenate([a[2] for a in A]))
def fix(G, k, lite):
    seen = {}
    for m in G.M:   # two parts of one name: removing one of them later removed both
        n = seen.get(m.name, 0); seen[m.name] = n + 1
        if n:
            q = [x for x in G.j['nodes'] if x['name'] == m.name][n if m.name not in [y.name for y in G.M[:G.M.index(m)]] else 1]; m.name = '%s%d' % (m.name, n); q['name'] = m.name
    import wheels; wheels.make(G, k, lite)
    if k == 'c_mustang': softtop(G, lite)
    holes(G, k)
    if k == 'c_patrol': patch(G)
    special(G, k, lite); frit(G, k, lite)
    if k not in MOUTH and k not in ROOF: return
    pm = [m for m in G.M if 'paint' in m.mat and m.name.startswith('body')]; bb = G.j['extras']['bb']; out = {q: B() for q in 'bgcr'}
    for M in MOUTH.get(k, ()):
        p = M['p']; full = sg.Polygon(p + [(-x, y) for x, y in p[::-1]]).buffer(0) if M.get('mid') else sg.Polygon(p); half = sg.Polygon(p); zlim = bb[5] - M.get('dz', .55); NP = []
        for m in pm:
            C = m.P[m.T].mean(1); ax = np.abs(C[:, 0]); near = shapely.dwithin(half, shapely.points(ax, C[:, 1]), .05) & (C[:, 2] > zlim)
            if not near.any(): continue
            def g(P): q = shapely.points(np.abs(P[:, 0]), P[:, 1]); d = shapely.distance(q, half.exterior); return np.where(shapely.contains(half, q), -d, d) if not M.get('mid') else np.where(shapely.contains(half, q), -shapely.distance(q, sg.LineString(p)), shapely.distance(q, sg.LineString(p)))
            if M.get('plate'): v = m.P[np.unique(m.T[near])]; NP.append(v[(np.abs(g(v)) < .035) & (v[:, 2] > np.percentile(v[:, 2], 25))]); continue
            near = cp.cutmesh(m, near, g, .06); C = m.P[m.T].mean(1); inn = near & (g(C) < -1e-4); NP.append(m.P[np.unique(m.T[inn])]); G.drop(m, inn)
        v = np.concatenate(NP); S = sheet(v[:, :2], v[:, 2]); sides = [1] if M.get('mid') else [1, -1]; r = v[:, 2] - S(v[:, 0], v[:, 1]); print('   mouth', k + lite, len(v), 'fit', round(float(np.abs(r).max()), 3))
        for s in sides:
            Pn, T = fill(full, .05 if not lite else .09); P = np.c_[Pn[:, 0] * s, Pn[:, 1], S(*Pn.T) - M['back']]; out['b'].add(P, T, (0, 0, 1), True)
            E = np.array(full.exterior.segmentize(.05).coords); c = E.mean(0); f = np.c_[E[:, 0] * s, E[:, 1], S(*E.T) + (.002 if not M.get('plate') else -.004)]; b = np.c_[f[:, :2], f[:, 2] - M['back']]; out['b'].loft([f, b], lambda C, c=c, s=s: np.c_[c[0] * s - C[:, 0], c[1] - C[:, 1], 0 * C[:, 0]])
            gap, h, dep, mt = M['bars']; gap *= 1 if not lite else 1.6; y0, y1 = full.bounds[1], full.bounds[3]; n = int((y1 - y0) / gap)
            for i in range(1, n):
                y = y0 + (y1 - y0) * i / n; l = full.intersection(sg.LineString([(-2, y), (2, y)]))
                for q in getattr(l, 'geoms', [l]):
                    if q.length < .03: continue
                    a, e = q.bounds[0], q.bounds[2]; X = np.linspace(a, e, max(3, int((e - a) / (.07 if not lite else .14)))); z = S(X, np.full(len(X), y)) - dep; hh = h * (1.5 if lite else 1) / 2; R = [np.c_[X * s, np.full(len(X), y + dy), z + dz] for dy, dz in ((hh, -.018), (hh, -.002), (hh * .4, 0), (-hh, -.002), (-hh, -.018))]
                    out[mt].loft(R, lambda C, y=y: np.c_[0 * C[:, 0], (C[:, 1] - y) * 60, np.full(len(C), .35)], smooth=False)
    if k in ROOF:   # a glass roof whose surface was left in pieces: one bent pane instead, on the line of the roof rails
        R = ROOF[k]; m = pm[0]; C = m.P[m.T].mean(1); Q = m.P[m.T]; reg = ((np.abs(Q[:, :, 0]) < R['x'] - .01) & (Q[:, :, 2] > R['z'][0] + .01) & (Q[:, :, 2] < R['z'][1] - .01) & (Q[:, :, 1] > .9 * bb[4])).all(1); G.drop(m, reg)
        from scipy.interpolate import PchipInterpolator as PI; H_ = np.array(R['h']); e0, e1 = PI(H_[:, 0], H_[:, 1]), PI(H_[:, 0], H_[:, 2]); f = lambda x, z: e0(z) + (e1(z) - e0(z)) * (x / .56) ** 2 + R['dz']   # z, height on the middle line, height at x = .56, read off the pieces that are there
        poly = sg.box(-R['x'] - .01, R['z'][0], R['x'] + .01, R['z'][1]).buffer(-.03).buffer(.03); P, T = fill(poly, .12 if not lite else .2); out['r'].add(np.c_[P[:, 0], f(*P.T), P[:, 1]], T, (0, 1, 0), True); E_ = np.array(poly.exterior.segmentize(.1).coords); a = np.c_[E_[:, 0], f(*E_.T), E_[:, 1]]; out['b'].loft([a, a - [0, .03, 0]], lambda C: C * [1, 0, 1] + [0, 0, .9])
    for q, m in (('b', BLK), ('g', GLO), ('c', CHR), ('r', GLA)): out[q].put(G, 'body_' + m['name'], m)
def pickup():
    zc, yr, zs, ds = -1.225, 1.365, -2.04, .34   # back of the cabin, height of the bed rail, where the tail is pulled back, and how much
    for lite in ('', '_l'):
        G = cp.Glb(os.path.join(cp.SRC, 'car_c_patrol%s.glb' % lite)); g = lambda P: np.maximum(P[:, 2] - zc, yr - P[:, 1]) * -1   # > 0: goes away
        patch(G)
        for m in list(G.M):
            if m.name.startswith('wheel'): continue
            inn = m.name.split('_')[0] in ('int', 'steer'); F = (lambda P: zc - P[:, 2]) if inn or m.name == 'glass_win' else g
            if m.name in ('body_plate', 'glass_lensR', 'brake_l', 'int_lampR', 'int_lampF', 'glass_lens') or 'lamp' in m.name: C = m.P[m.T].mean(1); k_ = (C[:, 2] < zc) & (C[:, 1] > yr)   # the third brake light went with the old tailgate
            else:
                C = m.P[m.T]; near = (F(C.reshape(-1, 3)).reshape(-1, 3).max(1) > -.1) & (F(C.reshape(-1, 3)).reshape(-1, 3).min(1) < .1); near = cp.cutmesh(m, near, F, .5) if near.any() else near; k_ = F(m.P[m.T].mean(1)) > 1e-5
            if k_.any(): G.drop(m, k_)
        paint = next(m for m in G.M if m.name == 'body_paint'); allb = [m for m in G.M if m.name.startswith('body') and 'lamp' not in m.name or m.name == 'glass_win']
        # the outline of the bed (seen from above, on the rail) and of the cabin's back (seen from behind)
        v = paint.P[np.unique(paint.T)]; v = v[(np.abs(v[:, 1] - yr) < .02) & (v[:, 2] < zc + .01)]; hull = sg.MultiPoint(np.r_[v[:, [0, 2]], v[:, [0, 2]] * [-1, 1]]).convex_hull
        w = np.concatenate([m.P[np.unique(m.T)] for m in allb]); w = w[(np.abs(w[:, 2] - zc) < .012) & (w[:, 1] > yr - .02)]; back = sg.MultiPoint(np.r_[w[:, :2], w[:, :2] * [-1, 1]]).convex_hull
        mv = lambda z: z - ds * np.clip((zs - z) / .12, 0, 1)
        for m in G.M:   # a longer tail
            if m.name.startswith('wheel') or not (m.P[:, 2] < zs).any(): continue
            for z_ in (zs, zs - .12):   # cut first, so that nothing is bent over the joints
                g2 = lambda P, z_=z_: P[:, 2] - z_; q = g2(m.P)[m.T]; near = (q.min(1) < 0) & (q.max(1) > 0)
                if near.any() and 'plate' not in m.name: cp.cutmesh(m, near, g2, .5)
            P = m.P.copy(); P[:, 2] = mv(P[:, 2]); c = (P.min(0) + P.max(0)) / 2; e = np.abs(P - c).max() * 1.0001 / 32767; m.tr = c; m.sc = np.full(3, e); m.at['POSITION'] = (P - c) / e; m.P = P; m.cut = True; q = next(x for x in G.j['nodes'] if x['name'] == m.name); q['translation'] = c.tolist(); q['scale'] = [e] * 3
        ring = np.array(hull.exterior.segmentize(.06).coords)[:-1]; ring[:, 1] = mv(ring[:, 1]); H = sg.Polygon(ring); ring = np.array(H.simplify(.004).exterior.segmentize(.07 if not lite else .14).coords)[:-1]; H = sg.Polygon(ring)
        def off(d, y):   # the ring moved inward by d (points keep their number, so rings can be joined)
            c = np.array(H.centroid.coords[0]); L = H.buffer(-d, join_style='mitre').exterior; p = np.array([np.array(L.interpolate(L.project(sg.Point(q))).coords[0]) for q in ring]); return np.c_[p[:, 0], np.full(len(p), y), p[:, 1]]
        up = B(); bd = B(); gl = B(); blk = B(); cen = np.array([0, 0, H.centroid.y]); inw = lambda C: (cen - C) * [1, 0, 1]
        rail = [off(-.004, yr - .035), off(-.006, yr + .004), off(.004, yr + .016), off(.062, yr + .016), off(.074, yr + .004), off(.074, yr - .03)]
        for a, b in zip(rail, rail[1:]): c = (a + b) / 2; blk.loft([a, b], lambda C, i=len(blk.L): np.tile([[0, 1, 0]], (len(C), 1)) if i in (1, 2, 3) else (C - cen) * [1, 0, 1] * (1 if i == 0 else -1), True)
        yf = .845; bd.loft([off(.074, yr - .03), off(.080, 1.22), off(.094, 1.20), off(.094, yf + .05), off(.12, yf)], inw, True, False)
        P, T = fill(H.buffer(-.118), .12 if not lite else .3); bd.add(np.c_[P[:, 0], np.full(len(P), yf), P[:, 1]], T, (0, 1, 0))
        x0, z0, x1, z1 = H.buffer(-.13).bounds; zw = -1.50
        if not lite:
            for x in np.arange(-.60, .61, .10): bd.box((x, yf + .007, (z0 + z1) / 2 - .02), (.042, .015, z1 - z0 - .12))
        for s in (-1, 1):   # wheel housings, lashing eyes
            a = np.linspace(0, np.pi, 9 if not lite else 6); pr = np.c_[zw + np.cos(a) * .53, yf + np.sin(a) ** .7 * .27]; xi, xe = s * .60, s * (x1 + .05); bd.loft([np.c_[np.full(len(pr), x), pr[:, 1], pr[:, 0]] for x in (xi + s * .03, xe)], lambda C: np.c_[0 * C[:, 0], C[:, 1] - yf + .1, C[:, 2] - zw]); q = np.r_[pr, [[zw, yf]]]; n = len(pr); bd.loft([np.c_[np.full(n, xi), yf + (pr[:, 1] - yf) * .9, zw + (pr[:, 0] - zw) * .94], np.c_[np.full(n, xi + s * .03), pr[:, 1], pr[:, 0]]], lambda C, s=s: np.c_[np.full(len(C), -s), C[:, 1] - yf, 0 * C[:, 0]]); f = np.c_[np.full(n, xi), yf + (pr[:, 1] - yf) * .9, zw + (pr[:, 0] - zw) * .94]; bd.add(np.r_[f, [[xi, yf, zw]]], [(i, i + 1, n) for i in range(n - 1)], (-s, 0, 0))
            if not lite:
                for z in (z0 + .16, z1 - .14): c = np.array([s * (x1 + .02), 1.12, z]); t = np.linspace(0, 2 * np.pi, 11); blk.tube(c + np.c_[0 * t - s * .012, np.cos(t) * .03, np.sin(t) * .03], .0055, 5)
        # the back of the cabin: painted panel, window with a black frame, stop lamp
        Bk = sg.Polygon([(x, y) for x, y in np.array(back.exterior.coords)]).simplify(.003); xb = Bk.bounds; bow = lambda x, y: zc - .030 * np.clip(1 - (np.abs(x) / 1.02) ** 2.4, 0, 1) - .006
        win = sg.Polygon([(-.70, yr + .085), (.70, yr + .085), (.62, yr + .47), (-.62, yr + .47)]).buffer(-.05).buffer(.05); lam = sg.box(-.17, yr + .505, .17, yr + .53); fr = win.buffer(.022)
        E = np.array(Bk.exterior.segmentize(.05).coords); up.loft([np.c_[E, np.full(len(E), zc + .004)], np.c_[np.array([np.array(sg.Point(0, Bk.centroid.y).coords[0]) + (e - np.array(Bk.centroid.coords[0])) * .985 for e in E]), 0 * E[:, 0]] + np.c_[0 * E, bow(E[:, 0] * .985, 0)]], lambda C: np.c_[C[:, 0], C[:, 1] - Bk.centroid.y, np.full(len(C), -.3)])
        sh = sg.Polygon([(np.array([0, Bk.centroid.y]) + (e - np.array(Bk.centroid.coords[0])) * .985) for e in np.array(Bk.exterior.segmentize(.05).coords)][:-1])
        def flat(o, p, d, st): 
            for q in getattr(p, 'geoms', [p]): P, T = fill2(q, st); o.add(np.c_[P, bow(P[:, 0], P[:, 1]) - d], T, (0, 0, -1), True)
        def fill2(p, st):   # with holes
            from scipy.spatial import Delaunay
            R = [np.array(r.segmentize(st).coords)[:-1] for r in [p.exterior, *p.interiors]]; a, b, c, d = p.bounds; X, Y = np.meshgrid(np.arange(a + st / 2, c, st), np.arange(b + st / 2, d, st)); g_ = np.c_[X.ravel(), Y.ravel()]; g_ = g_[shapely.contains_xy(p.buffer(-st * .3), *g_.T)]; P = np.concatenate([*R, g_]); T = Delaunay(P).simplices; return P, T[shapely.contains_xy(p, *P[T].mean(1).T)]
        st = .06 if not lite else .11; flat(up, sh.difference(fr).difference(lam), 0, st); flat(blk, fr.difference(win), .003, st); flat(gl, win, .001, st * 1.5); lm = B(); flat(lm, lam, .002, .05)
        flat(blk, sg.box(-xb[2] * .93, yf - .02, xb[2] * .93, yr + .02), -.004, .12)   # bed front under the panel
        ins = B(); P, T = fill2(sh.difference(win), st * 1.6); ins.add(np.c_[P, bow(*P.T) + .035], T, (0, 0, 1), True); I2 = B(); P, T = fill2(sg.box(-.93, .55, .93, yr + .03), .2); ins.add(np.c_[P, np.full(len(P), zc + .035)], T, (0, 0, 1), True)
        # sports bar over the bed
        zb = zc - .30; r = .031
        for dz in (0,): t = np.linspace(-1, 1, 25 if not lite else 13); xw = x1 + .055; p = np.c_[xw * np.sign(t) * np.minimum(1, np.abs(t) * 1.45) ** .9 * (1 - .13 * np.clip(1 - np.abs(t) * 1.0, 0, .55)), yr + .01 + .47 * np.clip((1 - np.abs(t)) * 3.0, 0, 1) ** .62, np.full(len(t), zb)]; blk.tube(p, r, 8 if not lite else 6)
        for s in (-1, 1): blk.tube([(s * (xw - .06), yr + .40, zb), (s * (xw - .02), yr + .20, zb - .26), (s * xw, yr + .012, zb - .56)], .024, 7 if not lite else 5); blk.box((s * xw, yr + .02, zb), (.10, .022, .13)); blk.box((s * xw, yr + .02, zb - .56), (.09, .022, .10))
        pmat = next(q for q in G.j['materials'] if q['name'] == 'paint|paint'); up.put(G, 'body_paintb', pmat); bd.put(G, 'body_bed', BED); blk.put(G, 'body_trim', BLK); gl.put(G, 'glass_winb', next(q for q in G.j['materials'] if q['name'] == 'glass')); ins.put(G, 'int_back', mat('inback', (.05, .048, .045), .9)); lm.put(G, 'body_lampR3', mat('lamp3', (.26, .006, .008), .2))
        E = G.j['extras']; E['bb'][2] = float(mv(np.array(E['bb'][2]))); E['len'] = E['bb'][5] - E['bb'][2]; f = os.path.join(cp.SRC, 'car_c_dcab%s.glb' % lite); print(os.path.basename(f), G.save(f) // 1024, 'KB', sum(len(m.T) for m in G.M), 'triangles, length', round(E['len'], 2))
if __name__ == '__main__': pickup()
