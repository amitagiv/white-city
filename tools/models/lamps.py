"""Modelled lamps for the car GLBs: takes the flat lamp area of a body (a patch of triangles), pushes a housing in behind it and fills it with real parts
   (projector lenses with bezels, reflector bowls, light-guide strips, LED blocks). Everything is one mesh `body_lampx` with one material:
   COLOR_0 = colour, TEXCOORD_0 = (channel + .5) / 16, (finish + .5) / 4.   channels: 0 none 1 low beam 2 high beam 3 daytime strip 4 indicator left 5 tail light 6 brake 7 reverse 8 indicator right 9 fog
   finishes: 0 dark plastic, 1 chrome, 2 glass, 3 matt.  Own work, CC0."""
import math, numpy as np
from carparts import split
class Out:
    def __init__(s): s.P, s.N, s.C, s.U, s.T, s.o = [], [], [], [], [], 0
    def add(s, P, N, T, col, ch=0, fin=0):
        n = len(P); s.P.append(P); s.N.append(N); s.C.append(np.tile([[*col, 255]], (n, 1)) if np.ndim(col) == 1 else col); s.U.append(np.tile([[(ch + .5) / 16, (fin + .5) / 4]], (n, 1))); s.T.append(np.asarray(T) + s.o); s.o += n
    def out(s): return [np.concatenate(a) for a in (s.P, s.N, s.C, s.U, s.T)]
def refine(P, T, h):
    for _ in range(9):
        e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); E, inv = np.unique(e, axis=0, return_inverse=True); te = inv.reshape(-1).reshape(3, -1).T; s = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) > h
        if not s.any(): break
        mid = np.full(len(E), -1); mid[s] = len(P) + np.arange(s.sum()); P = np.vstack([P, (P[E[s, 0]] + P[E[s, 1]]) / 2]); T = split(T, te, mid)[0]
    return P, T
def normals(P, T): n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P); [np.add.at(N, T[:, i], n) for i in range(3)]; return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)
class Lamp:
    def __init__(s, P, T, front, lite, depth=.055):
        from PIL import Image, ImageDraw; from scipy.ndimage import distance_transform_edt, gaussian_filter
        _, i, v = np.unique(np.round(P / 1e-4).astype(int), axis=0, return_index=True, return_inverse=True); P = P[i]; T = v.reshape(-1)[T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
        s.lite = lite; n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); m = n.sum(0); z = 1 if front else -1
        if m[2] * z < 0 and abs(m[2]) > .2 * np.linalg.norm(m): T = T[:, ::-1]; m = -m
        d = np.array([m[0] * .45, 0, m[2]]); d /= np.linalg.norm(d); s.d = d; s.u = np.cross([0, 1, 0], d); s.v = np.array([0, 1., 0]); s.P, s.T = P, T; s.side = 1 if P[:, 0].mean() > 0 else -1; s.R = R = .002
        q = np.c_[P @ s.u, P[:, 1]]; s.lo = q.min(0) - .02; n = ((np.ptp(q, axis=0) + .04) / R).astype(int) + 1; g = ((q - s.lo) / R); im = Image.new('L', tuple(n)); D = ImageDraw.Draw(im); [D.polygon([tuple(v) for v in g[t]], fill=255, outline=255) for t in T]
        s.m = np.asarray(im).T > 0; s.dt = distance_transform_edt(s.m) * R; w = P @ d; W = np.zeros(s.m.shape); K = np.zeros(s.m.shape)
        a, t = refine(P, T, .004); gi = ((np.c_[a @ s.u, a[:, 1]] - s.lo) / R).astype(int); np.add.at(W, (gi[:, 0], gi[:, 1]), a @ d); np.add.at(K, (gi[:, 0], gi[:, 1]), 1); j = distance_transform_edt(K == 0, return_distances=False, return_indices=True); s.W = gaussian_filter(np.where(K > 0, W / np.maximum(K, 1), 0)[tuple(j)], 2); s.D = depth
        s.out = s.u * (1 if s.u[0] * s.side > 0 else -1)   # towards the side of the car
    def at(s, u, v, k=0.): i = np.clip(((np.asarray(u) - s.lo[0]) / s.R).astype(int), 0, s.m.shape[0] - 1); j = np.clip(((np.asarray(v) - s.lo[1]) / s.R).astype(int), 0, s.m.shape[1] - 1); w = s.W[i, j] - k; return np.multiply.outer(np.asarray(u, float), s.u) + np.multiply.outer(np.asarray(v, float), s.v) + np.multiply.outer(w, s.d)
    def dist(s, u, v): i = np.clip(((np.asarray(u) - s.lo[0]) / s.R).astype(int), 0, s.m.shape[0] - 1); j = np.clip(((np.asarray(v) - s.lo[1]) / s.R).astype(int), 0, s.m.shape[1] - 1); return s.dt[i, j]
    def tray(s, o, col, ribs=1):
        """housing: the patch itself, pushed in behind its rim, with moulded ribs"""
        P, T = refine(s.P, s.T, .011 if not s.lite else .028); u, v = P @ s.u, P[:, 1]; b = np.zeros(len(P), bool); e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); E, c = np.unique(e, axis=0, return_counts=True); b[E[c == 1]] = True
        dt = np.where(b, 0, s.dist(u, v)); k = np.clip(dt / .014, 0, 1); k = k * k * (3 - 2 * k); r = .0022 * np.sign(np.sin(v / .0042 * math.pi / 2)) * (k > .9) * ribs * (not s.lite); q = P - s.d * (.003 + s.D * k + r)[:, None]; o.add(q, normals(q, T), T, col)
        s.b0 = P[b]
    def rev(s, o, c, prof, col, ch=0, fin=0, k=None, ax=None):
        """solid of revolution round the lamp axis: prof = [(radius, forward)]"""
        k = k or (12 if s.lite else 24); ax = s.f if ax is None else ax; u = np.cross([0, 1, 0], ax); u /= np.linalg.norm(u); v = np.cross(ax, u); a = np.linspace(0, 2 * math.pi, k + 1); pr = np.array(prof, float); t = np.gradient(pr, axis=0); n = np.c_[t[:, 1], -t[:, 0]]; n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
        ring = np.cos(a)[:, None] * u + np.sin(a)[:, None] * v; P = np.concatenate([c + r * ring + h * ax for r, h in pr]); N = np.concatenate([x * ring + y * ax for x, y in n]); i = np.arange(k); m = k + 1; T = np.concatenate([np.r_[np.c_[j * m + i, j * m + i + 1, (j + 1) * m + i], np.c_[j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i]] for j in range(len(pr) - 1)])
        f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); fl = (f * N[T].mean(1)).sum(1) < 0; T[fl] = T[fl][:, ::-1]; o.add(P, N, T, col, ch, fin)
    def spots(s, n, rmax, rmin, k=.86, order=None):
        dt = s.dt.copy(); L = []; U, V = np.indices(dt.shape)
        for _ in range(n):
            w = dt if order is None else dt * order(U / dt.shape[0]); i = np.unravel_index(w.argmax(), dt.shape); r = min(dt[i] * k, rmax)
            if r < rmin: break
            L.append((s.lo[0] + i[0] * s.R, s.lo[1] + i[1] * s.R, r)); dt = np.minimum(dt, np.hypot(U - i[0], V - i[1]) * s.R - r - .004)
        return L
    def path(s, off, a0=None, a1=None):
        """the outline moved in by off; optionally only the arc between two angles (0 = towards the side of the car, 90 = up)"""
        from skimage.measure import find_contours
        L = find_contours(s.dt, off)
        if not L: return None
        c = max(L, key=len) * s.R + s.lo; c = c[:-1]; from scipy.ndimage import gaussian_filter1d; c = gaussian_filter1d(c, 2.5, axis=0, mode='wrap'); o = 1 if s.out @ s.u > 0 else -1; m = (c.min(0) + c.max(0)) / 2; h = np.ptp(c, axis=0) / 2 + 1e-6
        if a0 is None: q = c; cl = True
        else:
            a = np.degrees(np.arctan2((c[:, 1] - m[1]) / h[1], o * (c[:, 0] - m[0]) / h[0])); k = ((a - a0) % 360) < (a1 - a0) % 360; i = np.where(k & ~np.roll(k, 1))[0]
            if not len(i): return None
            i = i[np.argmax([np.argmin(np.roll(k, -x)) for x in i])]; q = np.roll(c, -i, 0)[:np.argmin(np.roll(k, -i))]; cl = False
        l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; n = max(4, int(l[-1] / (.008 if not s.lite else .02))); t = np.linspace(0, l[-1], n); return np.c_[np.interp(t, l, q[:, 0]), np.interp(t, l, q[:, 1])], cl
    def tube(s, o, pa, r, k, col, ch, fin=2, flat=1.):
        if pa is None or len(pa[0]) < 4: return
        q, cl = pa; C = s.at(q[:, 0], q[:, 1], k); t = np.gradient(C, axis=0) if not cl else np.roll(C, -1, 0) - np.roll(C, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-12; b = np.cross(t, s.d); b /= np.linalg.norm(b, axis=1)[:, None] + 1e-12; m = 6 if s.lite else 8; a = np.arange(m) * 2 * math.pi / m; n = len(C)
        P = np.concatenate([C + r * (math.cos(x) * b + flat * math.sin(x) * s.d) for x in a]); N = np.concatenate([math.cos(x) * b + math.sin(x) * s.d for x in a]); i = np.arange(n if cl else n - 1); j = (i + 1) % n; T = np.concatenate([np.r_[np.c_[x * n + i, x * n + j, (x + 1) % m * n + i], np.c_[x * n + j, (x + 1) % m * n + j, (x + 1) % m * n + i]] for x in range(m)])
        f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); fl = (f * N[T].mean(1)).sum(1) < 0; T[fl] = T[fl][:, ::-1]; o.add(P, N, T, col, ch, fin)
    def blocks(s, o, L, w, h, k, col, ch, fin=2, t=.006):
        """small cushioned LED blocks at (u, v)"""
        for u, v in L:
            c = s.at(u, v, k); q = np.array([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0), (-.72, -.72, 1), (.72, -.72, 1), (.72, .72, 1), (-.72, .72, 1)]); P = c + q[:, :1] * w / 2 * s.u + q[:, 1:2] * h / 2 * s.v + q[:, 2:] * t * s.d; N = q[:, :1] * .7 * s.u + q[:, 1:2] * .7 * s.v + s.d * .8; N /= np.linalg.norm(N, axis=1)[:, None]
            T = np.array([[4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]]); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); fl = (f * N[T].mean(1)).sum(1) < 0; T[fl] = T[fl][:, ::-1]; o.add(P, N, T, col, ch, fin)
CHR, BLK, GLS, WHT, AMB, RED = (205, 208, 212), (17, 18, 21), (150, 162, 176), (225, 230, 236), (210, 96, 12), (120, 10, 12)
def front(P, T, style, lite):
    s = Lamp(P, T, 1, lite, .06); o = Out(); s.f = np.array([0, 0, 1.]); ind = 4 if s.side > 0 else 8; big = s.dt.max(); s.tray(o, BLK if style.get('dark', 1) else (120, 123, 128), 1)
    if big > .055 and np.ptp(s.P @ s.u) < 3.0 * big:   # one round lamp: ring light, faceted bowl, bulb shield
        u, v, r = s.spots(1, .095, .02, .92)[0]; c = s.at(u, v, .012); s.rev(o, c, [(r, .004), (r * .97, .009), (r * .90, .009), (r * .88, .004)], CHR, 0, 1); s.rev(o, c, [(r * .88, .003), (r * .86, .007), (r * .80, .007), (r * .78, .002)], WHT, 3, 2)
        s.rev(o, c, [(r * .78, .0), (r * .62, -.016), (r * .4, -.032), (r * .2, -.04), (.0004, -.042)], CHR, 1, 1); s.rev(o, c, [(r * .27, -.034), (r * .27, -.008), (r * .2, -.003), (.0004, -.002)], CHR, 0, 1)
        for y in (-.34, .34): s.rev(o, c + s.v * r * y, [(r * .5, -.026), (r * .5, -.022)], CHR, 0, 1) if 0 else None
        s.blocks(o, [(u + math.cos(a) * r * .95, v + math.sin(a) * r * .95) for a in np.linspace(math.pi * 1.15, math.pi * 1.85, 7)], .008, .008, .004, AMB, ind); return o.out()
    n = style.get('n', 2); L = s.spots(n, style.get('r', .036), .012, .8, None); ch = [1, 2, 2, 1]; L.sort(key=lambda q: -(q[0] * (1 if s.out @ s.u > 0 else -1)))
    for i, (u, v, r) in enumerate(L):
        c = s.at(u, v, .034) ; q = r * .74   # bezel, funnel, ball lens with a bright rim
        s.rev(o, c, [(r * 1.04, -.012), (r * 1.04, .008), (r * .98, .011), (r * .90, .008)], CHR, 0, 1); s.rev(o, c, [(r * .90, .008), (r * .80, -.004), (q, -.008)], (40, 42, 46), 0, 0)
        s.rev(o, c, [(q, -.008), (q * .99, -.002), (q * .9, .006), (q * .7, .0125), (q * .4, .0165), (.0004, .018)], GLS, ch[i % 4], 2); s.rev(o, c, [(q * 1.03, -.006), (q * 1.03, -.002), (q * .97, .0)], (90, 110, 150), 0, 1)
    k = style.get('drl', 0); off = min(.0095, big * .3)
    A, B = [((-20, 185), (195, 330)), ((175, 370), (10, 160)), ((35, 255), (268, 350)), ((-75, 120), (140, 262))][k % 4]
    s.tube(o, s.path(off, *A), .0042, .011, WHT, 3); s.tube(o, s.path(off + .0065, *A), .0018, .016, CHR, 0, 1)
    pa = s.path(off + .002, *B)
    if pa is not None and len(pa[0]) > 3: q = pa[0]; m = max(3, int(len(q) * (.008 if not lite else .02) / .015)); i = np.linspace(0, len(q) - 1, m).astype(int); s.blocks(o, q[i], .010, .0055, .018, AMB, ind)
    return o.out()
def rear(P, T, style, lite):
    s = Lamp(P, T, 0, lite, .042); o = Out(); s.f = np.array([0, 0, -1.]); ind = 4 if s.side > 0 else 8; big = s.dt.max(); s.tray(o, (34, 7, 9), 1); sg = 1 if s.out @ s.u > 0 else -1
    s.tube(o, s.path(min(.009, big * .28)), .0045, .010, RED, 5)
    if style.get('two', 1) and big > .03: s.tube(o, s.path(.0165), .0014, .014, CHR, 0, 1)
    # rows of LED blocks in the inner field: brake (outer half), indicator, reverse (inner end)
    q = s.lo + np.argwhere(s.dt > min(.017, big * .55)) * s.R
    if len(q):
        lo, hi = q.min(0), q.max(0); g = .0125 if not lite else .022; U = np.arange(lo[0] + g / 2, hi[0], g); V = np.arange(lo[1] + g / 2, hi[1] + 1e-4, g * .8); V = V + (hi[1] - V[-1] - g * .4) / 2 if len(V) else np.array([(lo[1] + hi[1]) / 2]); L = [(u, v) for u in U for v in V if s.dist(u, v) > min(.016, big * .5)]
        fr = lambda u: ((u - lo[0]) / (hi[0] - lo[0] + 1e-9)) if sg > 0 else 1 - (u - lo[0]) / (hi[0] - lo[0] + 1e-9); w = g * .82
        s.blocks(o, [q for q in L if fr(q[0]) >= .46], w, w * .72, .024, (150, 14, 16), 6); s.blocks(o, [q for q in L if .24 <= fr(q[0]) < .46], w, w * .72, .024, AMB, ind); s.blocks(o, [q for q in L if fr(q[0]) < .24], w, w * .72, .024, WHT, 7)
    return o.out()
