# v152: the trucks of White City -> www/models/truck_{box,tip,bin,flat}.glb (own work, CC0; generic shapes, no brands)
#   python3 tools/models/iltrucks.py [names] [--lite]      same tools as the street cars (ilcars2.py): the cab is one smooth implicit solid whose
# windscreen, windows, grille, lamps and shut lines are cut exactly out of the surface; chassis and bodies are modelled part by part with real sizes
# (12-15 t cab-over truck: 7.6 m long, 2.46 m wide, 4.3 m wheelbase, 0.96 m tyres, twin rear wheels).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ilcars2 import *
import ilcars2 as IC
WB = 4.3; zF, zR = WB / 2, -WB / 2; tR = .48; W2 = 1.16; TRK = 1.03; H = 2.74; YF = .98
IC.MAT.update(mix=('#ffffff', .46, .0, None), alu=('#ffffff', .34, .72, None), sign=('#ffffff', .5, 0, None), amber=('#ff9a10', .2, 0, '#5a2a00'), wood=('#ffffff', .85, 0, None), load=('#ffffff', .95, 0, None), panel=('#ffffff', .36, .0, None))
rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)] + [255]
class Kit:
    """hard-surface parts, one vertex-coloured mesh per material"""
    def __init__(s): s.P = []
    def raw(s, m, v, n, t, col): s.P.append(('body_' + m, m, np.asarray(v, float), np.asarray(n, float), np.asarray(t), np.tile([rgb(col) if isinstance(col, str) else col], (len(v), 1)) if np.ndim(col) < 2 else col))
    def box(s, m, x, y, z, w, h, d, col, r=.012, rx=0, ry=0, rz=0):
        """box with bevelled edges: 24 vertices per side set, real highlights on every edge"""
        a = np.array([w, h, d]) / 2; r = min(r, a.min() * .45); V, N, T = [], [], []
        for ax in range(3):
            for sg in (-1, 1):
                u, v = (ax + 1) % 3, (ax + 2) % 3; o = len(V)
                for su, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    p = np.zeros(3); p[ax] = sg * a[ax]; p[u] = su * (a[u] - r); p[v] = sv * (a[v] - r); n = np.zeros(3); n[ax] = sg; V.append(p); N.append(n)
                T += [[o, o + 1, o + 2], [o, o + 2, o + 3]] if sg > 0 else [[o, o + 2, o + 1], [o, o + 3, o + 2]]
        V = np.array(V); N = np.array(N); idx = lambda p: np.argmin(np.abs(V - p).sum(1))
        if r > .004 and not (LITE and max(w, h, d) < .5):
            for ax in range(3):       # the 12 bevels, sharing the face vertices (smooth over the edge)
                u, v = (ax + 1) % 3, (ax + 2) % 3
                for su in (-1, 1):
                    for sv in (-1, 1):
                        q = []
                        for sa in (-1, 1):
                            p = np.zeros(3); p[ax] = sa * (a[ax] - r); p[u] = su * a[u]; p[v] = sv * (a[v] - r); q.append(idx(p)); p[u] = su * (a[u] - r); p[v] = sv * a[v]; q.append(idx(p))
                        T += [[q[0], q[1], q[3]], [q[0], q[3], q[2]]] if su * sv < 0 else [[q[0], q[3], q[1]], [q[0], q[2], q[3]]]
            T += [[idx((sx * a[0], sy * (a[1] - r), sz * (a[2] - r))), idx((sx * (a[0] - r), sy * a[1], sz * (a[2] - r))), idx((sx * (a[0] - r), sy * (a[1] - r), sz * a[2]))][::int(sx * sy * sz)] for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        T = np.array(T); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); f = (c * V[T].mean(1)).sum(1) < 0; T[f] = T[f][:, ::-1]
        s.raw(m, s.rot(V, rx, ry, rz) + [x, y, z], s.rot(N, rx, ry, rz), T, col); return s
    @staticmethod
    def rot(v, rx, ry, rz):
        for ax, a in ((0, rx), (1, ry), (2, rz)):
            if a: c, s_ = math.cos(a), math.sin(a); i, j = (ax + 1) % 3, (ax + 2) % 3; v = v.copy(); v[:, i], v[:, j] = v[:, i] * c - v[:, j] * s_, v[:, i] * s_ + v[:, j] * c
        return v
    def cyl(s, m, p, q, r, col, n=14, r2=None, cap=True):
        n = max(6, n // (2 if LITE else 1)); p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d); d /= L; e = np.array([1., 0, 0]) if abs(d[0]) < .9 else np.array([0, 1., 0]); u = np.cross(d, e); u /= np.linalg.norm(u); w = np.cross(d, u); r2 = r if r2 is None else r2
        a = np.arange(n) * 2 * np.pi / n; ring = np.cos(a)[:, None] * u + np.sin(a)[:, None] * w; V = np.vstack([p + ring * r, q + ring * r2]); N = np.vstack([ring, ring]); i = np.arange(n); j = (i + 1) % n; T = np.vstack([np.c_[i, j, n + j], np.c_[i, n + j, n + i]])
        if cap:
            for c, rr, sg in ((p, r, -1), (q, r2, 1)): o = len(V); V = np.vstack([V, c + ring * rr]); N = np.vstack([N, np.tile(d * sg, (n, 1))]); k = np.arange(1, n - 1); T = np.vstack([T, np.c_[np.full(n - 2, o), o + k, o + k + 1]])
        c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); f = (c * N[T].mean(1)).sum(1) < 0; T[f] = T[f][:, ::-1]; s.raw(m, V, N, T, col); return s
    def prism(s, m, prof, x0, x1, col, smooth=False):
        """profile [(z,y)] swept along x, closed, flat shaded with caps"""
        P = np.array(prof, float); n = len(P); A = .5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1])
        if A < 0: P = P[::-1]
        V, N, T = [], [], []
        for i in range(n):
            a, b = P[i], P[(i + 1) % n]; d = b - a; nn = np.array([0, -d[0], d[1]]) / (np.hypot(*d) + 1e-9); o = len(V); V += [[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]]; N += [nn] * 4; T += [[o, o + 1, o + 2], [o, o + 2, o + 3]]
        from shapely.geometry import Polygon; from shapely.ops import triangulate
        pg = Polygon(P)
        for x, sg in ((x0, -1 if x0 < x1 else 1), (x1, 1 if x0 < x1 else -1)):
            for t in triangulate(pg):
                if pg.contains(t.representative_point()): o = len(V); V += [[x, y, z] for z, y in list(t.exterior.coords)[:3]]; N += [[sg, 0, 0]] * 3; T.append([o, o + 1, o + 2])
        V, N, T = np.array(V, float), np.array(N, float), np.array(T); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); f = (c * N[T].mean(1)).sum(1) < 0; T[f] = T[f][:, ::-1]; s.raw(m, V, N, T, col); return s
    def tube(s, m, pts, r, col, n=8):
        for a, b in zip(pts, pts[1:]): s.cyl(m, a, b, r, col, n, cap=False)
        return s
    def pair(s, fn):
        for sg in (1, -1): fn(sg)
    def solid(s, m, fn, lo, hi, h, tg, col): v, n, t = solid(fn, lo, hi, h, tg); s.raw(m, v, n, t, col); return s

def cab(day=True):
    """the cab: x half width, wheel arch, windscreen, doors, grille, lamps, steps"""
    zn, zb = 3.80, 1.83; Ra = .60
    sil = [(3.60, .36), (3.74, .38), (3.80, .50), (3.815, .90), (3.80, 1.30), (3.765, 1.50), (3.60, 2.22), (3.52, 2.50), (3.36, 2.67), (3.05, 2.735), (2.5, 2.74), (2.05, 2.73), (1.88, 2.66), (1.83, 2.4), (1.83, 1.4), (1.83, 1.05), (1.90, YF), (2.7, YF), (2.80, .80), (2.86, .50), (2.95, .38)]
    S2 = Sdf2(closed(sil, .028)); bow = .115
    def X(z, y): return W2 - .012 * step(1.35, 1.6, y) - .085 * np.maximum(y - 1.55, 0) ** 1.35 * .9 - .05 * step(3.35, 3.8, z)
    zq = lambda x, z: z + bow * (np.abs(x) / W2) ** 2.6 * step(2.6, 3.7, z)
    dw = lambda z, y: np.hypot(z - zF, y - tR)
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(x); s = S2(zq(x, z), y + .035 * (ax / W2) ** 2 * step(2.3, 2.7, y)); r = smax(s, ax - X(z, y), .15); r = smax(r, -(dw(z, y) - Ra), .02)
        for yy in (.62, .90): r = smax(r, -rbox(p * [0, 1, 1] + np.stack([ax, 0 * y, 0 * z], -1), (W2, yy + .06, 3.06), (.34, .17, .36), .03), .012)          # two steps cut into the side below the door
        return r
    def grad(p, e=.0025): return np.stack([f(p + np.eye(3)[i] * e) - f(p - np.eye(3)[i] * e) for i in range(3)], -1) / (2 * e)
    def proj(p, n=3):
        for _ in range(n): g = grad(p); p = p - (f(p) / np.maximum((g * g).sum(-1), .15))[:, None] * g
        return p
    h = .0145; lo = np.array([-W2 - .06, .30, 1.76]); hi = np.array([W2 + .06, H + .06, zn + .1]); n = np.ceil((hi - lo) / h).astype(int) + 1
    ax_ = [lo[i] + np.arange(n[i]) * h for i in range(3)]; vol = np.empty(n, np.float32); Y, Z = np.meshgrid(ax_[1], ax_[2], indexing='ij')
    for i in range(n[0]): vol[i] = f(np.stack([np.full(Y.shape, ax_[0][i]), Y, Z], -1))
    V, T, _, _ = marching_cubes(vol, 0.); V = proj((V * h + lo).astype(float)); T = T[:, ::-1]; V, T = fast_simplification.simplify(V.astype(np.float32), T.astype(np.int32), target_count=3600 if LITE else 8000, agg=3); V, T = weld(proj(V.astype(float)), np.asarray(T, np.int64))
    if np.einsum('ij,ij->i', V[T[:, 0]], np.cross(V[T[:, 1]], V[T[:, 2]])).sum() < 0: T = T[:, ::-1]
    P = lambda p: (p[:, 0], p[:, 1], p[:, 2], np.abs(p[:, 0])); fr = lambda p: 3.36 - p[:, 2]
    ws = lambda p: (lambda x, y, z, ax: smaxn(.09, ax - (W2 - .115), 1.52 + .03 * (ax / W2) ** 2 - y, y - 2.47, 3.30 - z))(*P(p))
    def side(p): x, y, z, ax = P(p); return smaxn(.06, 1.56 - .20 * step(2.7, 3.25, z) - y, y - 2.38, 2.17 - z, z - (3.44 - .30 * (y - 1.35)), .7 - ax)
    def door(p): x, y, z, ax = P(p); return smaxn(.07, .985 - y, y - 2.50, 2.06 - z, z - (3.52 - .27 * np.maximum(y - 1.35, 0)), Ra + .05 - dw(z, y), .7 - ax)
    def grl(p): x, y, z, ax = P(p); return smaxn(.05, np.abs(y - 1.185) - .165, ax - (.86 + .10 * (y - 1.185)), fr(p))
    def low(p): x, y, z, ax = P(p); return smaxn(.04, np.abs(y - .585) - .085, ax - .56, fr(p))
    def bump(p): x, y, z, ax = P(p); return np.maximum(y - .925, 2.88 - z)
    def lamp(p): x, y, z, ax = P(p); t = ax + 1.0 * np.maximum(3.62 - z, 0); return smaxn(.035, np.abs(y - .735 - .02 * (t - .9)) - .105, .70 - t, t - 1.245, 3.2 - z)
    lens = lambda p: np.minimum(*[np.hypot(P(p)[3] - a, P(p)[1] - .72) - .052 for a in (.80, .935)])
    def drl(p): g = lamp(p); return np.maximum(np.abs(g + .017) - .0075, .735 - P(p)[1])
    M = dict(V=V, T=T)
    for lim, zone in ((.16, lambda m: m[:, 2] > 2.0), (.07, lambda m: (m[:, 2] > 3.3) & (m[:, 1] > .5) & (m[:, 1] < 1.0) & (np.abs(m[:, 0]) > .55)), (.035, lambda m: (m[:, 2] > 3.4) & (m[:, 1] > .60) & (m[:, 1] < .86) & (np.abs(m[:, 0]) > .66))):   # no long slivers where outlines are cut
        for _ in range(5):
            Ed = edges(M); v_ = M['V']; mm = (v_[Ed[:, 0]] + v_[Ed[:, 1]]) / 2; k = (np.linalg.norm(v_[Ed[:, 0]] - v_[Ed[:, 1]], axis=1) > lim * (1.5 if LITE else 1)) & zone(mm)
            if not k.any(): break
            mid = np.full(len(Ed), -1); mid[k] = len(v_) + np.arange(k.sum()); M['V'] = np.vstack([v_, proj(mm[k], 2)]); split(M, mid)
    cut = lambda g, fine=None: cutmesh(M, g, proj, fine)
    cut(lambda p: ws(p) - .035, .05); cut(ws, .06); cut(lambda p: side(p) - .022, .05); cut(side, None); cut(grl, .045)
    for k in range(1, 5):
        y0 = 1.02 + .33 * k / 5
        for o in (-.011, .011): cut(lambda p: np.where(grl(p) < .03, p[:, 1] - y0 - o, 1.), None)
    cut(low, .05); cut(lamp, .025); cut(lambda p: lamp(p) + .012, None); cut(drl, None); cut(lens, .015); cut(bump, None); cut(lambda p: np.where(p[:, 2] > 2.8, p[:, 1] - .48, 1.), None)
    def steps(p): q = np.c_[np.abs(p[:, 0]), p[:, 1], p[:, 2]]; return np.minimum(*[rbox(q, (W2, yy + .06, 3.06), (.34, .17, .36), .03) for yy in (.62, .90)]) - .006
    cut(steps, .05); flap = lambda p: np.where(p[:, 2] > 3.3, p[:, 1] - 1.415, 1.)
    for g in (door, flap, bump): cut(g, .05); cut(lambda p: np.abs(g(p)) - .0042, None)
    V, T = M['V'], M['T']; c = V[T].mean(1); x, y, z, ax = P(c); N = grad(c); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; m = np.full(len(T), 'paint', object); sd = np.abs(N[:, 0])
    def put(k, nm): m[k] = nm
    put(bump(c) < 0, 'paint'); put((y < .48) | (steps(c) < 0), 'plast')
    put((np.abs(door(c)) < .0042) & (sd > .4), 'seam'); put((np.abs(bump(c)) < .0042) & (N[:, 1] < .7), 'seam'); put((np.abs(y - 1.415) < .0042) & (z > 3.5) & (ax < 1.0), 'seam')
    g = grl(c); put(g < 0, 'grille'); bar = np.zeros(len(T), bool)
    for k in range(1, 5): bar |= np.abs(y - (1.02 + .33 * k / 5)) < .011
    put((g < -.012) & bar, 'chrome'); put(low(c) < 0, 'grille')
    l = lamp(c); put(l < 0, 'lamp'); put((l < 0) & (lens(c) < 0), 'lens'); put((l < -.009) & (drl(c) < 0), 'drl')
    put(ws(c) < .035, 'black'); put(ws(c) < 0, 'glass'); s = side(c); put((s < .022) & (sd > .4), 'black'); put((s < 0) & (sd > .4), 'glass'); put((dw(z, y) < Ra + .02) & (sd < .6), 'arch'); put((N[:, 1] < -.6) & (y < 1.1), 'arch')
    N = grad(V); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; out = []; nm = {'paint': 'body_paint', 'glass': 'glass_win'}
    for k in sorted(set(m)): out.append((nm.get(k, 'body_' + k), k) + compact(V, N, T[m == k]))
    t = T[(m != 'glass') & (y > 1.0) & (m != 'arch')]; v, nn, ti = compact(V, N, t); vv, tt = fast_simplification.simplify(v.astype(np.float32), ti.astype(np.int32), target_count=900 if LITE else 2600, agg=3); vv = vv.astype(float); nn = grad(vv); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9
    out.append(('int_lining', 'int', vv - nn * .03, -nn, np.asarray(tt)[:, ::-1], np.tile([[96, 97, 100, 255]], (len(vv), 1))))
    # cabin: floor, engine cover, dashboard, two seats, wheel
    K = Kit(); clip = lambda fn: (lambda p: np.maximum(fn(p), f(p) + .035)); sx = .56
    def seat(p, x0): a = rbox(p, (x0, 1.42, 2.62), (.50, .16, .50), .06); b = rbox(p, (x0, 1.80, 2.34), (.48, .70, .14), .06, .14); return smin(smin(a, b, .06), rbox(p, (x0, 2.22, 2.25), (.28, .20, .10), .05, .14), .03)
    def dash(p): return smin(rbox(p, (0, 1.40, 3.42), (2.2, .34, .42), .08), rbox(p, (sx, 1.52, 3.28), (.56, .16, .26), .06), .08)
    def tri(p): return np.minimum(rbox(p, (0, 1.02, 2.9), (2.3, .07, 1.9), .02), np.minimum(rbox(p, (0, 1.16, 2.6), (.50, .34, 1.3), .08), np.minimum(rbox(p, (sx, 1.22, 2.60), (.34, .32, .34), .05), rbox(p, (-sx, 1.22, 2.60), (.34, .32, .34), .05))))
    for fn, col, tg, h_ in ((lambda p: np.minimum(seat(p, sx), seat(p, -sx)), '#3d4452', 2400, .024), (dash, '#33353a', 900, .024), (tri, '#26282b', 500, .03)): v, nn, t = solid(clip(fn), (-W2, .95, 1.85), (W2, 2.5, 3.75), h_, tg); out.append(('int_cabin', 'int', v, nn, t, np.tile([rgb(col)], (len(v), 1))))
    axis = np.array([0, .82, -.572]); axis /= np.linalg.norm(axis); u1 = np.array([1., 0, 0]); u2 = np.cross(axis, u1)
    def sw(p): a, b, hh = p @ u1, p @ u2, p @ axis; r = np.hypot(a, b); sp = np.maximum(np.maximum(np.minimum(np.abs(b), np.abs(a) + (b < 0) * 9) - .02, np.abs(hh + .012) - .010), r - .205); return smin(smin(np.hypot(r - .21, hh) - .0165, sp, .02), np.maximum(r - .07, np.abs(hh + .01) - .025), .02)
    v, nn, t = solid(sw, (-.25, -.25, -.22), (.25, .25, .22), .010, 1100); out.append(('steer_wheel', 'dash', v, nn, t))
    # mirrors on two arms, sun visor, wipers, handles, roof lamps, horn grille
    for sg in (1, -1):
        for zz, yy, hh in ((3.50, 1.98, .40), (3.50, 1.63, .22)):
            bx = lambda p: smax(rbox(p, (sg * 1.39, yy, zz), (.235, hh, .13), .05), -(p[..., 2] - (zz - .045)), .015); v, nn, t = solid(bx, (sg * 1.39 - .15, yy - .25, zz - .1), (sg * 1.39 + .15, yy + .25, zz + .1), .013, 420); out.append(('body_plast', 'plast', v, nn, t))
            K.box('mirror', sg * 1.39, yy, zz - .047, .185, hh - .05, .004, '#ffffff', 0)
        K.tube('plast', [(sg * 1.06, 2.36, 3.40), (sg * 1.33, 2.27, 3.53), (sg * 1.36, 2.1, 3.52)], .016, '#141517').tube('plast', [(sg * 1.10, 1.46, 3.52), (sg * 1.33, 1.49, 3.55), (sg * 1.36, 1.6, 3.52)], .016, '#141517')
        K.box('plast', sg * (W2 + .012), 1.36, 2.22, .035, .035, .20, '#17181a', .012); K.box('chrome', sg * (W2 - .005), 1.75, 2.02, .03, .95, .03, '#ffffff', .01)      # door handle, grab rail
        for yy in (.62, .90): K.box('alu', sg * (W2 - .13), yy - .035, 3.06, .20, .025, .33, '#a9adb1', .006)
    K.solid('plast', lambda p: rbox(np.stack([p[..., 0], p[..., 1], p[..., 2] + .10 * (p[..., 0] / 1.05) ** 2], -1), (0, 2.55, 3.665), (2.02, .026, .16), .012, .45), (-1.05, 2.42, 3.4), (1.05, 2.68, 3.82), .02, 500, '#0e1012')
    for x0, a in ((.45, .22), (-.42, .22)): y0 = 1.50; K.cyl('plast', (x0, y0, 3.79), (x0 - .52, y0 + .10, 3.755), .008, '#0b0b0b', 6).cyl('plast', (x0 - .75, y0 + .07, 3.715), (x0 - .10, y0 + .155, 3.775), .010, '#0b0b0b', 6)
    for x0 in (-.75, -.25, .25, .75): K.box('amber', x0, 2.765, 3.02, .10, .03, .045, '#ffffff', .012)
    K.box('plast', 0, .56, 3.845, .56, .14, .02, '#0b0c0d', .006); out += K.P
    zz = 3.858; v = np.array([[-.26, .504, zz], [.26, .504, zz], [.26, .616, zz], [-.26, .616, zz]]); zb_ = -3.832; b = np.array([[.26, .70, zb_], [-.26, .70, zb_], [-.26, .812, zb_], [.26, .812, zb_]]); uv = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float)
    out.append(('body_plate', 'plate', np.vstack([v, b]), np.vstack([np.tile([[0, 0, 1.]], (4, 1)), np.tile([[0, 0, -1.]], (4, 1))]), np.array([[0, 1, 2], [0, 2, 3], [4, 5, 6], [4, 6, 7]]), None, np.vstack([uv, uv])))
    return out, dict(eye=[sx, 2.12, 2.52], steer=[sx, 1.66, 3.10], axis=[round(float(a), 4) for a in axis])

def chassis(K):
    F = '#1f2123'; G = '#2b2d30'
    for sg in (1, -1):
        K.box('mix', sg * .43, .86, -.45, .012, .24, 6.6, F, .003); K.box('mix', sg * .40, .975, -.45, .075, .012, 6.6, F, .003); K.box('mix', sg * .40, .745, -.45, .075, .012, 6.6, F, .003)       # C rails
        for a, b in ((zR, .75), (zF, .62)): K.prism('mix', [(a - b, .76), (a - b * .5, .66), (a, .61), (a + b * .5, .66), (a + b, .76), (a + b, .73), (a + b * .5, .61), (a, .55), (a - b * .5, .61), (a - b, .73)], sg * .50, sg * .57, G); K.box('mix', sg * .535, .575, a, .13, .10, .24, F)
        K.cyl('mix', (sg * .55, .52, zR + .32), (sg * .40, .92, zR + .42), .032, '#3a3d40', 10)
        # twin rear wheel mudguard: arc over the tyres, flap behind
        A = np.linspace(.12 * np.pi, .93 * np.pi, 9 if LITE else 15); r1 = .60; arc = [(zR + r1 * math.cos(a), tR + r1 * math.sin(a)) for a in A]; K.prism('plast', arc + [(zR + (r1 - .018) * math.cos(a), tR + (r1 - .018) * math.sin(a)) for a in A[::-1]], sg * .66, sg * 1.21, '#141516')
        K.box('plast', sg * .94, .42, zR - .66, .54, .42, .012, '#121314', .003)
    for z in (-3.55, -2.9, -1.2, -.2, .9): K.box('mix', 0, .86, z, .84, .16, .07, F)
    K.cyl('mix', (-.95, tR, zR), (.95, tR, zR), .085, F, 12).solid('mix', lambda p: np.linalg.norm((p - [0, tR, zR]) * [1, 1, .92], axis=-1) - .215, (-.25, tR - .25, zR - .26), (.25, tR + .25, zR + .26), .035, 260, F)
    K.cyl('mix', (0, .52, zR + .2), (0, .74, 1.5), .045, '#33363a', 10).box('mix', 0, tR - .02, zF, 1.7, .11, .12, F).solid('mix', lambda p: rbox(p, (0, .86, 2.45), (.62, .50, 1.25), .1), (-.4, .55, 1.75), (.4, 1.16, 3.15), .045, 260, '#26282a')
    # driver side: fuel tank with straps and cap; other side: battery box, air tanks, exhaust
    K.solid('alu', lambda p: rbox(p, (.86, .72, .62), (.52, .48, 1.02), .12), (.55, .42, .05), (1.18, 1.02, 1.2), .022, 520, '#b4b8bb')
    for z in (.32, .92): K.solid('mix', lambda p: np.maximum(rbox(p, (.86, .72, .62), (.54, .50, 1.04), .13), np.abs(p[..., 2] - z) - .028), (.55, .42, z - .06), (1.18, 1.02, z + .06), .016, 260, '#1a1b1d')
    K.cyl('mix', (.98, .95, .62), (1.0, 1.01, .62), .055, '#16171a', 14).box('plast', -.88, .74, .86, .50, .40, .56, '#1b1c1e', .03).box('plast', -.88, .955, .86, .52, .04, .58, '#111213', .015)
    for y in (.62, .86): K.cyl('mix', (-.74 - (y > .7) * .2, y, -.35), (-.74 - (y > .7) * .2, y, .45), .115, '#2c2e31', 14)
    K.cyl('alu', (-.60, .55, 1.35), (-.60, .55, .55), .10, '#7f7f7d', 14).tube('alu', [(-.60, .55, .55), (-.62, .50, .3), (-1.02, .46, .16)], .04, '#74736f')
    # aluminium side underrun guards on both sides, rear bumper beam, tail lamps
    for sg in (1, -1):
        for y in (.50, .78): K.box('alu', sg * 1.19, y, -.72 if sg > 0 else -.62, .03, .11, 1.42 if sg > 0 else 1.62, '#b9bdc0', .008)
        for z in (-1.15, -.3): K.box('mix', sg * 1.155, .72, z, .04, .55, .05, '#2a2c2e')
        K.box('plast', sg * .98, .755, -3.74, .40, .15, .07, '#131415', .015)
        for x0, w, mt in ((1.105, .095, 'tail'), (.985, .12, 'tailb'), (.875, .07, 'amber'), (.81, .045, 'lens')): K.box(mt, sg * x0, .755, -3.778, w, .115, .02, '#ffffff', .008)
        K.P.append(('brake_l',) + ('brake',) + Kit().box('b', sg * .985, .755, -3.791, .115, .11, .003, '#ffffff', 0).P[0][2:5])
    K.box('mix', 0, .50, -3.70, 2.30, .13, .09, '#c9ccce', .015); [K.box('mix', x0, .66, -3.68, .07, .30, .06, F) for x0 in (-.45, .45)]; K.box('plast', 0, .756, -3.80, .56, .15, .03, '#111213', .008)
    for sg in (1, -1): [K.box('mix', sg * (.35 * i - .175), .50, -3.747, .17, .115, .003, '#b81f1f' if i % 2 else '#f0c22a', 0) for i in (1, 2, 3)]

def marker(K, x, y, z): K.box('amber', x, y, z, .015, .035, .085, '#ffffff', .005)
def sign(P, x, z0, z1, y0, y1):
    for sg in (1, -1): a, b = (z1, z0) if sg > 0 else (z0, z1); P.append(('body_sign', 'sign', np.array([[sg * x, y0, a], [sg * x, y0, b], [sg * x, y1, b], [sg * x, y1, a]]), np.tile([[sg * 1., 0, 0]], (4, 1)), np.array([[0, 1, 2], [0, 2, 3]]), None, np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float)))

def body_box(K, P):
    """insulated / dry box body: GRP panels in aluminium extrusions, two rear doors with lock rods, folded tail-lift"""
    z0, z1, y0, y1, w = -3.76, 1.52, 1.10, 3.46, 1.23; A = '#c4c8cb'; W_ = '#f1f1ee'; zc = (z0 + z1) / 2; L = z1 - z0; hh = (y1 + y0) / 2
    K.box('panel', 0, hh, zc, 2 * w - .03, y1 - y0 - .04, L - .05, W_, .02)
    for sg in (1, -1):
        K.box('alu', sg * (w - .02), y0 + .06, zc, .055, .16, L, A, .012).box('alu', sg * (w - .045), y1 - .035, zc, .10, .09, L, A, .035)
        for z in (z0 + .04, z1 - .04): K.box('alu', sg * (w - .03), hh, z, .075, y1 - y0, .085, A, .03)
        for k in range(1, 5): K.box('panel', sg * (w - .012), hh + .03, z0 + L * k / 5, .010, y1 - y0 - .24, .045, '#e4e5e3', .003)
        for k in range(4): marker(K, sg * (w + .008), y0 + .06, z0 + .5 + k * 1.42)
        for k in range(0 if LITE else 11): K.box('mix', sg * (w + .0085), y0 + .115, z0 + .25 + k * .48, .002, .05, .30, '#e9c31f' if k % 1 == 0 else '#ffffff', 0)
        for y in (.99,): K.box('mix', sg * .40, y + .045, zc, .09, .11, L - .1, '#26282a', .01)
    for k in range(9): K.box('mix', 0, 1.055, z0 + .3 + k * .58, 2.3, .07, .06, '#2c2e30', .006)
    # rear frame and doors
    K.box('alu', 0, y1 - .06, z0 - .02, 2 * w, .12, .06, A, .015).box('alu', 0, y0 + .02, z0 - .02, 2 * w, .10, .08, A, .012)
    for sg in (1, -1):
        K.box('alu', sg * (w - .035), hh, z0 - .02, .07, y1 - y0, .06, A, .012).box('panel', sg * .585, hh, z0 - .025, 1.135, y1 - y0 - .20, .035, '#eceded', .012).box('plast', sg * .012, hh, z0 - .035, .018, y1 - y0 - .2, .022, '#1a1b1c', .004)
        for x0 in (.22, .80): K.cyl('alu', (sg * x0, y0 + .02, z0 - .072), (sg * x0, y1 - .05, z0 - .072), .0145, '#dfe2e4', 8); [K.box('alu', sg * x0, y, z0 - .060, .075, .05, .04, '#aeb2b5', .008) for y in (y0 + .10, 2.55, y1 - .16)]; K.box('alu', sg * (x0 + .13), 2.42, z0 - .085, .30, .035, .018, '#b7bbbe', .006)
        for y in (y0 + 1.62, y1 - .28): K.box('alu', sg * (w - .11), y, z0 - .055, .22, .06, .022, '#a4a8ab', .006)
        K.box('tail', sg * (w - .10), y1 - .055, z0 - .054, .10, .035, .012, '#ffffff', .004)
    # tail-lift: ribbed platform folded up against the doors, arms and rams under the floor
    K.box('alu', 0, y0 + .70, z0 - .150, 2.30, 1.42, .055, '#aab0b4', .012)
    for k in range(9 if not LITE else 5): K.box('alu', 0, y0 + .10 + k * (.15 if not LITE else .28), z0 - .180, 2.22, .035, .014, '#bfc4c7', .005)
    for sg in (1, -1): K.box('mix', sg * .62, .80, z0 + .28, .07, .12, .95, '#2b2d30', .015, rx=.35).cyl('alu', (sg * .48, .72, z0 + .75), (sg * .48, 1.0, z0 - .08), .03, '#c9cdd0', 10).box('mix', sg * 1.02, y0 + 1.30, z0 - .19, .16, .10, .008, '#c4241c', .003)
    sign(P, w + .0045, z0 + .35, z1 - .35, 1.62, 3.12)
    # wind deflector on the cab roof
    K.solid('paint', lambda p: np.maximum(smaxn(.10, np.abs(p[..., 0]) - 1.02 + .05 * step(2.8, 3.3, p[..., 1]), p[..., 1] - 3.30, (p[..., 1] - 2.72) * .80 + p[..., 2] - 3.20, 1.95 - p[..., 2], 2.66 - p[..., 1]), -smaxn(.08, np.abs(p[..., 0]) - .96, p[..., 1] - 3.24, (p[..., 1] - 2.72) * .80 + p[..., 2] - 3.13, 1.5 - p[..., 2])), (-1.1, 2.6, 1.85), (1.1, 3.36, 3.3), .026, 1300, '#ffffff')
def body_tip(K, P):
    """steel tipper: ribbed bucket with a load of sand, cab guard, tailgate, lifting ram"""
    z0, z1, y0, y1, w = -3.66, 1.42, 1.18, 2.02, 1.225; C_ = '#c98a1e'; D_ = '#a87016'; zc = (z0 + z1) / 2; L = z1 - z0
    K.box('mix', 0, y0, zc, 2 * w - .1, .05, L, D_, .01)
    for sg in (1, -1):
        K.box('mix', sg * .36, 1.08, zc, .10, .16, L - .15, '#2b2d30', .01).box('mix', sg * (w - .045), (y0 + y1) / 2, zc, .035, y1 - y0, L, C_, .008).box('mix', sg * (w - .02), y1 + .03, zc, .11, .085, L, C_, .02).box('mix', sg * (w - .02), y0 + .03, zc, .09, .10, L, C_, .015)
        for k in range(9): K.prism('mix', [(z0 + .10 + k * .61 - .045, y0), (z0 + .10 + k * .61 + .045, y0), (z0 + .10 + k * .61 + .045, y1), (z0 + .10 + k * .61 - .045, y1)], sg * (w - .03), sg * (w + .022), C_)
        K.box('mix', sg * (w - .10), (y0 + y1) / 2 + .10, z0 - .03, .10, y1 - y0 + .30, .10, C_, .02).cyl('mix', (sg * 1.02, y1 + .18, z0 - .06), (sg * 1.17, y1 + .18, z0 - .06), .05, '#33363a', 10); [marker(K, sg * (w + .026), y0 + .03, z0 + .4 + k * 1.42) for k in range(4)]
    K.box('mix', 0, (y0 + y1) / 2 + .02, z0 - .035, 2 * w - .24, y1 - y0 + .14, .045, C_, .012); [K.box('mix', x0, (y0 + y1) / 2 + .02, z0 - .07, .09, y1 - y0 + .12, .05, C_, .012) for x0 in (-.75, -.25, .25, .75)]; K.box('mix', 0, y1 + .06, z0 - .06, 2 * w - .24, .09, .08, C_, .02)
    K.box('mix', 0, 1.92, z1 + .02, 2 * w, 1.52, .045, C_, .012); [K.box('mix', x0, 1.92, z1 + .055, .08, 1.5, .05, C_, .012) for x0 in (-1, -.35, .35, 1)]; K.box('mix', 0, 2.70, z1 + .32, 2 * w, .045, .68, C_, .012, rx=-.10); [K.box('mix', x0, 2.735, z1 + .32, .07, .05, .66, D_, .01, rx=-.10) for x0 in (-.8, 0, .8)]
    K.cyl('alu', (0, 1.06, .55), (0, 1.12, 1.25), .085, '#cfd3d6', 14)
    rng = np.random.default_rng(5); nx, nz = (13, 25) if LITE else (25, 49); gx, gz = np.meshgrid(np.linspace(-w + .06, w - .06, nx), np.linspace(z0 + .03, z1 - .02, nz), indexing='ij'); from scipy.ndimage import gaussian_filter
    n1 = gaussian_filter(rng.normal(size=gx.shape), 2.0); n1 /= np.abs(n1).max(); n2 = gaussian_filter(rng.normal(size=gx.shape), .7); n2 /= np.abs(n2).max(); r = np.sqrt((gx / 1.25) ** 2 + (np.abs(gz - zc) / 2.75) ** 2.6); gy = y1 - .16 + .46 * np.clip(1 - r ** 1.6, 0, 1) + .055 * n1 + .022 * n2
    V = np.stack([gx, gy, gz], -1).reshape(-1, 3); du = np.gradient(gy, gx[:, 0], axis=0); dv = np.gradient(gy, gz[0], axis=1); N = np.stack([-du, np.ones_like(du), -dv], -1).reshape(-1, 3); N /= np.linalg.norm(N, axis=1)[:, None]; i = np.arange(nx - 1)[:, None] * nz + np.arange(nz - 1)[None]; i = i.reshape(-1); T = np.vstack([np.c_[i, i + 1, i + nz + 1], np.c_[i, i + nz + 1, i + nz]])
    col = np.array([198, 168, 118]) * (1 + .16 * n2.reshape(-1, 1) + .10 * n1.reshape(-1, 1)); K.raw('load', V, N, T, np.c_[np.clip(col, 0, 255), np.full(len(V), 255)].astype(int))
def body_bin(K, P):
    """rear-loading garbage truck: smooth compactor body, hinged loader with hopper, bin comb, steps, beacons"""
    W_ = '#f0f1ee'; G = '#2f7d3a'; w = 1.23
    def shell(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(x); return smaxn(.12, ax - (w - .04 * step(2.4, 3.3, y)), y - 3.34, 1.02 - y, z - 1.50, -2.22 - z)
    K.solid('panel', shell, (-1.3, .95, -2.3), (1.3, 3.42, 1.58), .035, 1500, W_)
    def ldr(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(x); a = smaxn(.10, ax - w, y - 3.40, z + 2.27, .98 - y, -(z + 3.98) - np.maximum(y - 1.95, 0) * -.62); hop = smaxn(.06, ax - 1.02, y - 1.92, 1.10 - y + np.maximum(z + 3.4, 0) * .5, z + 2.75); return smax(a, -hop, .02)
    v, n, t = solid(ldr, (-1.3, .9, -4.05), (1.3, 3.46, -2.2), .032, 2600); c = np.tile([rgb(W_)], (len(v), 1)); ins = (np.abs(v[:, 0]) < 1.035) & (v[:, 1] < 1.94) & (v[:, 1] > 1.06) & (n[:, 2] * 0 + v[:, 2] > -4.2) & ((np.abs(n[:, 0]) > .5) & (np.sign(n[:, 0]) != np.sign(v[:, 0])) | (n[:, 2] < -.3) & (v[:, 2] > -3.7) | (np.abs(n[:, 1]) > .3) & (np.abs(v[:, 0]) < 1.0)); c[ins] = rgb('#4a4d4c'); K.raw('panel', v, n, t, c)
    for sg in (1, -1):
        for k in range(5): K.box('panel', sg * (w - .008), 2.1, -1.75 + k * .74, .05, 2.0, .075, W_, .016)
        K.box('panel', sg * (w - .004), 1.22, -.36, .03, .30, 3.6, G, .008); K.cyl('mix', (sg * 1.265, 3.05, -1.75), (sg * 1.265, 2.65, -2.62), .048, G, 12).cyl('alu', (sg * 1.265, 2.65, -2.62), (sg * 1.265, 2.42, -3.12), .028, '#d5d9dc', 10)
        K.cyl('mix', (sg * 1.27, 1.55, -2.55), (sg * 1.27, 2.35, -3.2), .04, '#33363a', 10); K.box('mix', sg * 1.0, .60, -3.90, .44, .035, .34, '#3a3d40', .008).tube('mix', [(sg * 1.19, 1.25, -4.02), (sg * 1.19, 1.95, -4.04), (sg * 1.12, 2.1, -3.86)], .017, '#f0c22a'); K.box('mix', sg * 1.0, .80, -3.76, .05, .42, .05, '#2a2c2e', .008)
        K.cyl('amber', (sg * .95, 3.40, -2.75), (sg * .95, 3.53, -2.75), .065, '#ffffff', 14, .05).box('tail', sg * 1.11, 2.35, -3.745, .12, .26, .03, '#ffffff', .012)
        for k in range(5): K.box('mix', sg * (.16 + k * .21), 1.055, -4.0, .115, .16, .012, '#c4241c' if k % 2 else '#f1f1ec', .002)
        [marker(K, sg * (w + .014), 1.10, z) for z in (-1.9, -.4, 1.1)]
    K.cyl('mix', (-1.0, 1.17, -4.03), (1.0, 1.17, -4.03), .035, '#33363a', 10); [K.box('mix', -.96 + k * .16, 1.24, -4.06, .06, .16, .025, '#55585a', .008) for k in range(13)]; K.box('mix', 0, 1.70, -2.95, 1.98, .75, .06, '#5a5d5c', .02, rx=.35)
    for x0 in (-.4, .4): K.box('mix', x0, .98, -.4, .10, .12, 3.7, '#26282a', .01)
    K.tube('mix', [(-.5, 3.34, 1.3), (-.5, 3.42, 1.3), (.5, 3.42, 1.3), (.5, 3.34, 1.3)], .016, '#c9ccce'); sign(P, w + .022, -1.50, .98, 1.75, 2.75)
def body_flat(K, P):
    """drop-side flatbed with a loading crane behind the cab, pallets of blocks and a big bag of sand"""
    z0, z1, y0, w = -3.76, .62, 1.13, 1.235; A = '#bfc3c6'; L = z1 - z0; zc = (z0 + z1) / 2; rng = np.random.default_rng(9)
    n = 15 if not LITE else 8; ww = (2 * w - .10) / n
    for k in range(n): t_ = rng.uniform(.82, 1.12); K.box('wood', -w + .05 + ww * (k + .5), y0, zc, ww - .008, .035, L - .06, [int(118 * t_), int(84 * t_), int(54 * t_), 255], .004)
    for sg in (1, -1):
        K.box('mix', sg * .40, 1.03, zc, .09, .13, L, '#26282a', .01).box('mix', sg * (w - .02), y0 - .03, zc, .06, .13, L, '#2c2e31', .012)
        for i, (a, b) in enumerate(((z0 + .05, zc - .03), (zc + .03, z1 - .05))):
            [K.box('alu', sg * (w - .005), y0 + .10 + j * .098, (a + b) / 2, .028, .092, b - a, A, .012) for j in range(4)]; [K.box('mix', sg * (w + .014), y0 + .02, a + (b - a) * q, .025, .12, .06, '#3a3d40', .006) for q in (.2, .5, .8)]
        for z in (z0 + .02, zc, z1 - .02): K.box('mix', sg * (w - .015), y0 + .22, z, .07, .50, .065, '#33363a', .01)
        [marker(K, sg * (w + .012), y0 - .03, z0 + .4 + k * 1.2) for k in range(4)]
    [K.box('alu', 0, y0 + .10 + j * .098, z0 - .005, 2 * w - .08, .092, .028, A, .012) for j in range(4)]; K.box('mix', 0, y0 + .52, z1 + .02, 2 * w, 1.0, .035, '#3a3d40', .01); [K.box('mix', x0, y0 + .52, z1 + .04, .06, 1.0, .05, '#2b2d30', .01) for x0 in (-1.1, -.4, .4, 1.1)]
    for k in range(7): K.box('mix', 0, 1.04, z0 + .3 + k * .62, 2.3, .06, .06, '#26282a', .006)
    # crane: slewing column, two folded booms, rams, outriggers
    R = '#d9531e'; zc2 = 1.18; K.box('mix', 0, 1.02, zc2, 2.34, .20, .34, '#2b2d30', .02).box('mix', 0, 1.30, zc2, .56, .42, .46, R, .05).cyl('mix', (0, 1.45, zc2), (0, 2.45, zc2), .155, R, 18, .13).box('mix', 0, 2.52, zc2, .34, .30, .34, R, .05)
    K.box('mix', .02, 2.10, zc2 + .02, .20, .24, .24, R, .03).box('mix', -.52, 2.62, zc2, 1.30, .20, .19, R, .03, rz=.10).box('mix', -.50, 2.36, zc2 - .16, 1.35, .16, .15, R, .025, rz=.06).box('mix', -.42, 2.18, zc2 - .16, 1.1, .11, .11, '#c9ccce', .015, rz=.06).box('mix', -1.12, 2.47, zc2 - .08, .16, .40, .34, '#2f3235', .04)
    K.cyl('mix', (.10, 1.75, zc2 + .20), (-.55, 2.50, zc2 + .12), .055, '#33363a', 12).cyl('alu', (-.4, 2.33, zc2 + .13), (-.75, 2.62, zc2 + .10), .032, '#d9dde0', 10).cyl('mix', (.18, 2.08, zc2 - .16), (.18, 1.86, zc2 - .16), .012, '#16171a', 6).tube('mix', [(.18, 1.86, zc2 - .16), (.24, 1.80, zc2 - .16), (.18, 1.74, zc2 - .16), (.12, 1.79, zc2 - .16)], .016, '#8d9194')
    for sg in (1, -1): K.box('mix', sg * 1.10, .86, zc2, .14, .55, .15, R, .02).cyl('alu', (sg * 1.10, .60, zc2), (sg * 1.10, .45, zc2), .035, '#cfd3d6', 10).cyl('mix', (sg * 1.10, .45, zc2), (sg * 1.10, .42, zc2), .11, '#2b2d30', 14)
    # cargo
    for zp, xs, lay in ((-3.05, (-.60, .60), 5), (-1.80, (-.60, .60), 4)):
        for x0 in xs:
            [K.box('wood', x0 + o, y0 + .065, zp, .10, .09, 1.02, '#a88a5c', .004) for o in (-.42, 0, .42)]; [K.box('wood', x0, y0 + .125, zp - .45 + q * .225, 1.05, .022, .14, '#b9996a', .003) for q in range(5)]
            for y_ in range(lay):
                for ix in range(1 if LITE else 5):
                    for iz in range(1 if LITE else 2): t_ = rng.uniform(.90, 1.05); wd, dp = (1.0, 1.0) if LITE else (.196, .496); K.box('load', x0 + (0 if LITE else (ix - 2) * .20), y0 + .24 + y_ * .20, zp + (0 if LITE else (iz - .5) * .50), wd, .195, dp, [int(156 * t_), int(153 * t_), int(147 * t_), 255], .005)
    K.solid('load', lambda p: smax(rbox(p, (-.45, y0 + .46, -.38), (.96, .86, .94), .13) - .03 * np.sin(p[..., 1] * 9), -(np.hypot(p[..., 0] + .45, p[..., 2] + .38) * 0 + rbox(p, (-.45, y0 + .95, -.38), (.70, .22, .70), .08)), .04), (-1.05, y0, -1.0), (.15, y0 + 1.0, .2), .035, 700, '#e7e3d6')
    K.solid('load', lambda p: rbox(p, (-.45, y0 + .72, -.38), (.76, .24, .76), .1), (-.9, y0 + .5, -.85), (0, y0 + .9, .1), .05, 160, '#c4a673')

def rim():
    """22.5 inch steel truck wheel, unit radius, face +x: deep ring, ten hand holes, hub with ten nuts"""
    def fn(p):
        x, r = p[..., 0], np.hypot(p[..., 1], p[..., 2]); a = np.arctan2(p[..., 2], p[..., 1]); face = -.02 + .30 * step(.78, .42, r) if False else .26 - .30 * step(.40, .80, r); b = np.maximum(np.abs(r - .955) - .042, np.abs(x) - .43); lip = np.hypot(r - .955, x - .41) - .048
        d = np.maximum(np.abs(x - face) - .035, r - .95); am = (a + np.pi / 10) % (np.pi / 5) - np.pi / 10; hole = np.hypot((r - .70) * 1.15, r * am) - .088; d = smax(d, -hole, .03); hub = smax(r - .24, np.abs(x - .24) - .16, .05); nut = np.maximum(np.hypot(r - .40, .40 * am) - .036, np.abs(x - .30) - .06); return np.minimum(smin(smin(smin(b, lip, .03), d, .05), hub, .06), nut)
    v, n, t = solid(fn, (-.5, -1.05, -1.05), (.5, 1.05, 1.05), .024, 5200); r = np.hypot(v[:, 1], v[:, 2]); c = np.tile([[186, 189, 192, 255]], (len(v), 1)); c[(v[:, 0] < -.09)] = [30, 31, 33, 255]; c[r < .245] = [58, 60, 63, 255]; c[(np.abs(r - .40) < .045) & (v[:, 0] > .31)] = [96, 98, 100, 255]; return ('wheel_rim', 'rim', v, n, t, c)
if __name__ == '__main__':
    B = dict(box=body_box, tip=body_tip, bin=body_bin, flat=body_flat); a_ = [a for a in sys.argv[1:] if a[0] != '-']; C, E = cab(); R = rim()
    for k, fn in B.items():
        if a_ and k not in a_: continue
        K = Kit(); P = []; chassis(K); fn(K, P); parts = []
        for p in C + K.P + P + [R]:      # paint and glass stay their own; untinted parts get a white vertex colour where their material is shared
            nm, mk = p[0], p[1]; nm = {'body_mirror': 'body_mirror'}.get(nm, nm); col = p[5] if len(p) > 5 else None
            if mk in ('mix', 'alu', 'panel', 'wood', 'load', 'int', 'rim') and col is None: p = p[:5] + (np.tile([[255] * 4], (len(p[2]), 1)),)
            elif mk not in ('mix', 'alu', 'panel', 'wood', 'load', 'int', 'rim', 'sign', 'plate') : p = p[:5]
            if LITE and nm.startswith('body_') and mk not in ('paint', 'plate', 'sign', 'brake'):
                col = p[5] if len(p) > 5 else np.tile([rgb({'lens': '#e8edf2', 'chrome': '#7b7f83', 'tail': '#8a0a0d', 'tailb': '#d01512'}.get(mk, IC.MAT[mk][0]))], (len(p[2]), 1)); p = (p[0], 'mix') + tuple(p[2:5]) + (col,); nm = 'bx_mix'
            parts.append((nm,) + tuple(p[1:]))
        # glTF pieces with uv (sign, plate) are merged by hand: merge() keeps only the first uv
        uvp = {}; rest = []
        for p in parts: (uvp.setdefault(p[1], []) if p[1] in ('sign', 'plate') else rest).append(p)
        G = merge(rest)
        for mk, L in uvp.items():
            o = 0; T = []
            for p in L: T.append(np.asarray(p[4]) + o); o += len(p[2])
            G.append((L[0][0], mk, np.vstack([p[2] for p in L]), np.vstack([p[3] for p in L]), np.vstack(T), None, np.vstack([p[6] for p in L])))
        allv = np.vstack([g[2] for g in G if g[0] not in ('wheel_rim', 'steer_wheel')]); bb = [float(q) for q in np.r_[allv.min(0), allv.max(0)]]
        ex = dict(wheels={'fl': [TRK, tR, zF], 'fr': [-TRK, tR, zF], 'rl': [TRK, tR, zR], 'rr': [-TRK, tR, zR]}, tireR=tR, rimR=.30, tireW=.28, eye=E['eye'], steer=E['steer'], steerAxis=E['axis'], len=bb[5] - bb[2], span=2.46, hgt=bb[4], bb=bb, src='White City (tools/models/iltrucks.py), CC0')
        path = os.path.join(OUT, 'truck_' + k + ('_l' if LITE else '') + '.glb'); print(k, 'tris', sum(len(p[4]) for p in G), 'kB', glb(path, G, ex), 'size', [round(bb[i + 3] - bb[i], 2) for i in range(3)], {p[1]: len(p[4]) for p in G}, flush=True)
