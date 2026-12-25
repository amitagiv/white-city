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
ROOF = {'c_gt': dict(x=.565, z=(-1.93, .075), dz=.0035)}
def patch(G):
    """the off-roader misses a few triangles in front of its tail lamps: a painted piece just under the skin"""
    m = next(m for m in G.M if m.name == 'body_paint'); o = B(); v = m.P[np.unique(m.T)]
    for s in (1, -1):
        q = v[(v[:, 0] * s > .85) & (v[:, 2] > -2.42) & (v[:, 2] < -1.9) & (v[:, 1] > .9) & (v[:, 1] < 1.25)]; A = lambda z, y: np.c_[np.ones(len(z)), z, y, z * z, y * y, z * y]; w = np.ones(len(q))
        for _ in range(8): K = np.linalg.lstsq(A(q[:, 2], q[:, 1]) * w[:, None], q[:, 0] * w, rcond=None)[0]; r = A(q[:, 2], q[:, 1]) @ K - q[:, 0]; w = 1 / (1 + (r / .006) ** 2)
        Z, Y = np.meshgrid(np.linspace(-2.30, -1.99, 8), np.linspace(.955, 1.17, 5)); P = np.c_[A(Z.ravel(), Y.ravel()) @ K - s * .004, Y.ravel(), Z.ravel()]; o.add(P, [t for i in range(4) for j in range(7) for t in ((i * 8 + j, i * 8 + j + 1, i * 8 + j + 8), (i * 8 + j + 1, i * 8 + j + 9, i * 8 + j + 8))], (s, 0, 0), True)
    o.put(G, 'body_paintc', next(q for q in G.j['materials'] if q['name'] == 'paint|paint'))
def fix(G, k, lite):
    seen = {}
    for m in G.M:   # two parts of one name: removing one of them later removed both
        n = seen.get(m.name, 0); seen[m.name] = n + 1
        if n:
            q = [x for x in G.j['nodes'] if x['name'] == m.name][n if m.name not in [y.name for y in G.M[:G.M.index(m)]] else 1]; m.name = '%s%d' % (m.name, n); q['name'] = m.name
    if k == 'c_patrol': patch(G)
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
    if k in ROOF:   # a glass roof whose surface was left in pieces: one bent pane instead
        R = ROOF[k]; m = pm[0]; C = m.P[m.T].mean(1); a = m.P[m.T]; up = (C[:, 1] > .9 * bb[4]); reg = (np.abs(C[:, 0]) < R['x']) & (C[:, 2] > R['z'][0] - .1) & (C[:, 2] < R['z'][1]) & (C[:, 1] > .86 * bb[4]); v = m.P[np.unique(m.T[up])]; e = (np.abs(v[:, 0]) > R['x'] - .03) & (np.abs(v[:, 0]) < R['x'] + .09) & (v[:, 2] > R['z'][0]) & (v[:, 2] < R['z'][1] + .05); q = v[e]; A = lambda x, z: np.c_[np.ones(len(x)), x * x, z, z * z, z ** 3, x ** 4]; top = q[:, 1] > np.percentile(q[:, 1], 30); K = np.linalg.lstsq(A(q[top, 0], q[top, 2]), q[top, 1], rcond=None)[0]; K[5] = 0
        kx = -.028; K0 = K.copy(); K0[1] = kx; ed = q[top]; K0[0] = np.median(ed[:, 1] - (A(ed[:, 0], ed[:, 2]) @ K0 - K0[0])); f = lambda x, z: A(x, z) @ K0 + R['dz']; print('   roof fit', np.round(K0, 3), 'err', round(float(np.abs(f(ed[:, 0], ed[:, 2]) - ed[:, 1]).max()), 3)); G.drop(m, reg)
        poly = sg.box(-R['x'] - .05, R['z'][0] - .06, R['x'] + .05, R['z'][1] + .03).buffer(-.04).buffer(.04); P, T = fill(poly, .12 if not lite else .2); out['r'].add(np.c_[P[:, 0], f(*P.T), P[:, 1]], T, (0, 1, 0), True)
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
