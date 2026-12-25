# v137: the street cars of White City as ONE smooth surface per car (numpy, no Blender) -> www/models/car_il_*.glb
#   python3 tools/models/ilcars2.py [names] [--lite]   (--lite writes car_il_*_l.glb for phones)        needs: numpy scipy scikit-image fast-simplification
# How it works: the body is an implicit solid (side silhouette swept over a bowed plan view, smooth-intersected with a sculpted
# side surface, wheel wells cut out with a soft lip), meshed, decimated, projected back on the exact surface and shaded with the
# analytic gradient. Every part you see (glass, pillars, lamps, grille, shut lines, cladding) is a REGION of that same surface: the
# mesh is cut exactly along the region outlines, so edges are clean and no part lies on top of another.
# Generic modern bodies (no brand shapes or logos). Frame: +z nose, +y up, +x left, metres, origin on the ground between the axles.
import numpy as np, json, struct, sys, os
from scipy.ndimage import map_coordinates, gaussian_filter1d, spline_filter
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes
from skimage.draw import polygon2mask
import fast_simplification
LITE = '--lite' in sys.argv; Q = 2.2 if LITE else 1.
OUT = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'models')

# ------------------------------------------------------------------ small maths
def smax(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + h * h * k * .25
def smin(a, b, k): return -smax(-a, -b, k)
def smaxn(k, *a):
    r = a[0]
    for b in a[1:]: r = smax(r, b, k)
    return r
def sig(x): return 1 / (1 + np.exp(-np.clip(x, -40, 40)))
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def tab(P):
    P = sorted(P); f = PchipInterpolator([p[0] for p in P], [p[1] for p in P]); lo, hi = P[0][0], P[-1][0]
    return lambda x: f(np.clip(x, lo, hi))
def closed(P, sg):
    """closed polyline -> dense smooth curve (gaussian over arc length, sg metres)"""
    P = np.array(P, float); n_ = len(P); R_ = []   # centripetal Catmull-Rom through the points first: straight pieces with rounded joints made waves in the bonnet's reflections
    for i in range(n_):
        a, b, e, g = P[i - 1], P[i], P[(i + 1) % n_], P[(i + 2) % n_]; t0 = np.hypot(*(b - a)) ** .5; t1 = np.hypot(*(e - b)) ** .5; t2 = np.hypot(*(g - e)) ** .5; m1 = (e - b) + t1 * ((b - a) / t0 - (e - a) / (t0 + t1)); m2 = (e - b) + t1 * ((g - e) / t2 - (g - b) / (t1 + t2)); u = np.linspace(0, 1, 13)[:-1, None]; R_.append((2 * u**3 - 3 * u**2 + 1) * b + (u**3 - 2 * u**2 + u) * m1 + (3 * u**2 - 2 * u**3) * e + (u**3 - u**2) * m2)
    P = np.vstack(R_); Q = np.vstack([P, P[:1]]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; n = int(d[-1] / .004)
    s = np.arange(n) * d[-1] / n; C = np.c_[np.interp(s, d, Q[:, 0]), np.interp(s, d, Q[:, 1])]
    return gaussian_filter1d(C, sg / .004, axis=0, mode='wrap')
class Sdf2:
    def __init__(s, C, m=.35, h=.008):
        s.o = C.min(0) - m; s.h = h; n = np.ceil((C.max(0) + m - s.o) / h).astype(int) + 1
        g = np.stack(np.meshgrid(*[s.o[i] + np.arange(n[i]) * h for i in (0, 1)], indexing='ij'), -1)
        d = cKDTree(C).query(g.reshape(-1, 2))[0].reshape(n); ins = polygon2mask(tuple(n), (C - s.o) / h)
        s.g = spline_filter(np.where(ins, -d, d), order=3); s.n = n
    def __call__(s, a, b):
        sh = np.broadcast(a, b).shape; a = np.broadcast_to(a, sh); b = np.broadcast_to(b, sh)
        return map_coordinates(s.g, [((a - s.o[0]) / s.h).ravel(), ((b - s.o[1]) / s.h).ravel()], order=3, prefilter=False, mode='nearest').reshape(sh)

# ------------------------------------------------------------------ cars
def car(name, **k): return dict(name=name, **k)
# sil: side silhouette from the nose bottom over the roof to the tail bottom. belt: window sill height along z. cw: cowl (z,y), rg: rear glass
# base (z,y), hd: windscreen header z, rh: rear header z. dr: door edges z (front door front, B, rear door rear). qz: rear end of the side glass at the
# belt, qs its slope.
CARS = [
 car('il_city', W=1.70, H=1.50, wb=2.42, tR=.300, rR=.200, tW=.185, kind='hatch', wheel=0,
  sil=[(1.80,.20),(1.90,.30),(1.925,.48),(1.90,.64),(1.83,.76),(1.70,.86),(1.45,.945),(1.12,1.01),(.92,1.055),(.62,1.24),(.32,1.41),(.10,1.475),(-.25,1.50),(-.75,1.485),(-1.15,1.45),(-1.40,1.40),(-1.52,1.25),(-1.64,1.02),(-1.70,.86),(-1.73,.62),(-1.71,.40),(-1.62,.24),(-1.3,.19),(1.3,.18)],
  belt=[(-1.7,1.03),(-.6,.97),(.9,.93),(1.9,.88)], cw=(.98,1.06), hd=.26, rg=(-1.62,1.05), rh=-1.36, dr=(.80,-.16,-.98), qz=-1.22, qs=.30, sill=.33),
 car('il_hatch', W=1.88, H=1.47, wb=2.68, tR=.325, rR=.226, tW=.215, kind='hatch', wheel=1,
  sil=[(2.02,.18),(2.14,.28),(2.17,.45),(2.15,.60),(2.08,.70),(1.93,.785),(1.55,.87),(1.20,.93),(.98,.975),(.62,1.17),(.28,1.355),(.02,1.435),(-.35,1.47),(-.85,1.455),(-1.30,1.41),(-1.62,1.35),(-1.78,1.20),(-1.94,1.00),(-2.04,.86),(-2.08,.62),(-2.06,.40),(-1.96,.25),(-1.6,.18),(1.5,.16)],
  belt=[(-2.0,1.01),(-.8,.95),(.9,.90),(2.1,.83)], cw=(1.05,.98), hd=.18, rg=(-1.90,1.03), rh=-1.60, dr=(.86,-.16,-1.10), qz=-1.38, qs=.42, sill=.30),
 car('il_sedan', W=1.90, H=1.45, wb=2.74, tR=.330, rR=.232, tW=.220, kind='sedan', wheel=2,
  sil=[(2.12,.18),(2.26,.28),(2.30,.45),(2.28,.58),(2.21,.68),(2.05,.765),(1.65,.85),(1.28,.915),(1.05,.96),(.66,1.16),(.30,1.335),(.02,1.415),(-.35,1.45),(-.78,1.435),(-1.12,1.375),(-1.45,1.245),(-1.76,1.105),(-1.98,1.07),(-2.22,1.055),(-2.34,1.04),(-2.38,.93),(-2.37,.78),(-2.40,.60),(-2.37,.40),(-2.27,.25),(-1.9,.18),(1.6,.16)],
  belt=[(-2.3,.99),(-.8,.94),(1.0,.89),(2.2,.81)], cw=(1.12,.965), hd=.18, rg=(-1.74,1.10), rh=-1.02, dr=(.90,-.14,-1.08), qz=-1.42, qs=1.15, sill=.30),
 car('il_ev', W=1.94, H=1.46, wb=2.90, tR=.345, rR=.255, tW=.235, kind='fast', wheel=3, pano=1, blank=1,
  sil=[(2.16,.18),(2.29,.28),(2.33,.43),(2.31,.56),(2.23,.67),(2.05,.765),(1.70,.86),(1.40,.925),(1.20,.965),(.80,1.155),(.42,1.325),(.10,1.42),(-.28,1.46),(-.72,1.44),(-1.15,1.365),(-1.60,1.23),(-2.00,1.09),(-2.22,1.045),(-2.33,1.02),(-2.36,.90),(-2.35,.74),(-2.39,.56),(-2.36,.38),(-2.25,.25),(-1.9,.18),(1.6,.16)],
  belt=[(-2.3,1.00),(-.8,.95),(1.1,.90),(2.2,.82)], cw=(1.27,.965), hd=.30, rg=(-1.98,1.11), rh=-1.00, dr=(1.02,-.10,-1.12), qz=-1.56, qs=1.10, sill=.31),
 car('il_suv', W=1.95, H=1.68, wb=2.72, tR=.362, rR=.246, tW=.235, kind='suv', wheel=4, clad=1, pano=1,
  sil=[(2.10,.27),(2.20,.36),(2.24,.56),(2.22,.78),(2.16,.92),(2.00,1.00),(1.60,1.07),(1.25,1.115),(1.02,1.15),(.68,1.37),(.36,1.55),(.10,1.64),(-.30,1.68),(-.85,1.665),(-1.35,1.62),(-1.68,1.56),(-1.86,1.40),(-2.02,1.19),(-2.12,1.04),(-2.17,.80),(-2.16,.54),(-2.05,.35),(-1.6,.26),(1.5,.24)],
  belt=[(-2.1,1.19),(-.8,1.11),(.9,1.06),(2.1,1.00)], cw=(1.09,1.155), hd=.26, rg=(-2.00,1.23), rh=-1.66, dr=(.88,-.16,-1.10), qz=-1.48, qs=.45, sill=.42),
 car('il_van', W=1.93, H=1.86, wb=2.80, tR=.330, rR=.215, tW=.215, kind='van', wheel=0, clad=1,
  sil=[(2.10,.24),(2.19,.33),(2.23,.54),(2.21,.76),(2.14,.92),(1.98,1.02),(1.68,1.10),(1.46,1.15),(1.10,1.43),(.82,1.65),(.55,1.79),(.15,1.85),(-.6,1.86),(-1.4,1.85),(-1.95,1.82),(-2.08,1.72),(-2.14,1.35),(-2.18,1.0),(-2.20,.72),(-2.19,.48),(-2.10,.32),(-1.7,.23),(1.5,.21)],
  belt=[(-2.1,1.13),(-.6,1.09),(1.2,1.06),(2.1,1.00)], cw=(1.52,1.155), hd=.70, rg=(-2.12,1.20), rh=-2.0, dr=(1.14,.10,-.86), qz=-1.92, qs=.06, sill=.38),
 car('il_pickup', W=1.97, H=1.80, wb=3.15, tR=.392, rR=.246, tW=.260, kind='pickup', wheel=4, clad=1,
  sil=[(2.36,.42),(2.47,.50),(2.51,.70),(2.49,.92),(2.43,1.05),(2.27,1.12),(1.88,1.18),(1.50,1.225),(1.26,1.26),(.96,1.47),(.68,1.66),(.44,1.76),(.08,1.80),(-.32,1.79),(-.58,1.75),(-.68,1.55),(-.74,1.26),(-.80,1.20),(-1.4,1.20),(-2.2,1.20),(-2.72,1.20),(-2.78,1.12),(-2.79,.85),(-2.78,.66),(-2.70,.52),(-2.3,.42),(1.7,.36)],
  belt=[(-2.7,1.20),(-.6,1.19),(1.1,1.16),(2.4,1.10)], cw=(1.32,1.265), hd=.60, rg=(-.72,1.36), rh=-.60, dr=(1.14,.14,-.70), qz=-.60, qs=.10, sill=.52),
]

def build(c):
    W2 = c['W'] / 2; wb = c['wb']; zF, zR = wb / 2, -wb / 2; tR = c['tR']; Ra = tR + .048; xi = W2 - c['tW'] - .13; kind = c['kind']
    C = closed(c['sil'], .035); S2 = Sdf2(C); nz, tz = C[:, 0].max(), C[:, 0].min()
    belt = tab(c['belt']); sill = c['sill']; tall = kind in ('suv', 'van', 'pickup'); cwz, cwy = c['cw']; rgz, rgy = c['rg']
    # plan: half width along z (gentle barrel, tighter at the ends)
    plan = tab([(tz, W2 - .16), (tz + .18, W2 - .085), (tz + .55, W2 - .022), (zR, W2 - .008), (0, W2), (zF, W2 - .008), (nz - .62, W2 - .022), (nz - .22, W2 - .10), (nz, W2 - .20)])
    if kind in ('van', 'pickup'): plan = tab([(tz, W2 - .06), (tz + .15, W2 - .03), (tz + .5, W2 - .012), (0, W2), (zF, W2 - .008), (nz - .6, W2 - .022), (nz - .22, W2 - .09), (nz, W2 - .18)])
    rb = .05 if kind in ('van', 'pickup') else .10
    bow = tab([(tz, -rb), (rgz, -rb * .9), (c['rh'], -rb * .5), (-.2, 0.), (c['hd'], .07), (cwz, .13), (nz - .5, .16), (nz, .20)])
    tum = dict(van=.12, suv=.25, pickup=.25).get(kind, .33)
    prof = tab([(-.06, .16), (.0, .085), (.12, .035), (.32, .008), (.55, .0), (.78, .006), (.92, .022), (1.0, .045)])
    ys0 = sill - .13
    def dw(z, y): return np.minimum(np.hypot(z - zF, y - tR), np.hypot(z - zR, y - tR))
    def X(z, y):
        b = belt(z); v = (y - ys0) / (b - ys0); low = prof(v); up = y - b
        ins = low + (.030 + tum * np.maximum(up, 0) + .10 * np.maximum(up, 0) ** 2 * (kind != 'van')) * step(-.03, .035, up)
        yc = b - .150 + .02 * step(-1.5, 1.5, -z)                                   # shoulder character line, hollow under it
        t = yc - y; ins = ins + .013 * sig(t / .007) * np.exp(-np.maximum(t, 0) / .13) * step(tz + .1, tz + .7, z) * (1 - step(nz - 1.0, nz - .3, z))
        t2 = (y - (sill + .13)) / .075; ins = ins + .016 * np.exp(-t2 * t2) * step(zR + Ra, zR + Ra + .3, z) * (1 - step(zF - Ra - .3, zF - Ra, z))   # lower door scallop
        d = dw(z, y); fl = .020 if tall else .016; ins = ins - fl * np.exp(-((d - Ra) / .075) ** 2) * (1 - step(b - .12, b, y))                         # wheel-arch flare
        return plan(z) - ins
    zq = lambda x, z: z + bow(z) * (np.abs(x) / W2) ** 2.4
    KP = tab([(tz, .26), (tz + .5, .17), (0, .15), (nz - .6, .17), (nz, .30)]) if kind not in ('van', 'pickup') else tab([(tz, .13), (tz + .5, .12), (0, .14), (nz - .6, .17), (nz, .28)])
    bed = None
    if kind == 'pickup': bed = (tz + .09, -.83, W2 - .13, .74)
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(x)
        crown = .030 * (ax / W2) ** 2 * step(.6, .95, y)                                # roof and bonnet fall away to the sides
        s = S2(zq(x, z), y + crown); kp = KP(z); k = kp + (.09 - kp) * (1 - step(sill - .02, sill + .22, y))
        r = smax(s, (ax - X(z, y)) * .96, k)
        well = np.maximum(dw(z, y) - Ra, xi - ax); r = smax(r, -well, .018)
        if bed is not None:
            q = smaxn(.05, bed[0] - z, z - bed[1], ax - bed[2], bed[3] - y); r = smax(r, -q, .03)
        return r
    def grad(p, e=.0025):
        g = np.stack([f(p + np.eye(3)[i] * e) - f(p - np.eye(3)[i] * e) for i in range(3)], -1) / (2 * e); return g
    def proj(p, n=3):
        for _ in range(n):
            g = grad(p); g2 = np.maximum((g * g).sum(-1), .15); p = p - (f(p) / g2)[:, None] * g
        return p
    # mesh
    h = .0135; lo = np.array([-W2 - .06, .08, tz - .06]); hi = np.array([W2 + .06, c['H'] + .06, nz + .06]); n = np.ceil((hi - lo) / h).astype(int) + 1
    vol = np.empty(n, np.float32)
    ys = lo[1] + np.arange(n[1]) * h; zs = lo[2] + np.arange(n[2]) * h; YY, ZZ = np.meshgrid(ys, zs, indexing='ij')
    for i in range(n[0]): vol[i] = f(np.stack([np.full(YY.shape, lo[0] + i * h), YY, ZZ], -1))
    V, T, _, _ = marching_cubes(vol, 0.); V = V * h + lo; T = T[:, ::-1]
    V = proj(V.astype(float)); V, T = fast_simplification.simplify(V.astype(np.float32), T.astype(np.int32), target_count=5000 if LITE else c.get('tris', 10000), agg=3)
    V = proj(V.astype(float)); T = np.asarray(T, np.int64)
    V, T = weld(V, T)
    vol_ = np.einsum('ij,ij->i', V[T[:, 0]], np.cross(V[T[:, 1]], V[T[:, 2]])).sum()
    if vol_ < 0: T = T[:, ::-1]
    # ---------------- regions (signed fields on the surface; <0 inside)
    def P(p): return p[:, 0], p[:, 1], p[:, 2], np.abs(p[:, 0])
    Ss = lambda p: S2(zq(p[:, 0], p[:, 2]), p[:, 1] + .030 * (np.abs(p[:, 0]) / W2) ** 2)
    zB = c['dr'][1]; zC = c['dr'][2]; mA = .080
    def side(p):      # whole side glass outline: follows the roof line at a constant distance
        x, y, z, ax = P(p); m = .075 + .02 * step(c['hd'] - .1, c['hd'] + .3, z)
        rear = (c['qz'] - z) + (y - belt(z)) * c['qs'] * 1.0
        return smaxn(.05, Ss(p) + m, belt(z) + .030 - y, rear, (W2 * .5 - ax))
    def ws(p):
        x, y, z, ax = P(p); zz = zq(x, z)
        return smaxn(.07, ax - (X(z, y) - mA), cwz - .055 - zz if False else zz - (cwz - .07), (c['hd'] + .0) - zz, (belt(z) - .06) - y)
    def rg(p):
        x, y, z, ax = P(p); zz = zq(x, z)
        if kind == 'pickup': return smaxn(.07, ax - (W2 - .36), rgy - y, y - (c['H'] - .16), z + .5)
        if kind == 'van': return smaxn(.07, ax - (X(z, y) - mA - .02), rgy + .02 - y, y - (c['H'] - .17), z - (tz + .5))
        return smaxn(.07, ax - (X(z, y) - mA - .02), rgy + .015 - y, zz - (c['rh'] - .05), z - (c['rh'] + .1))
    def pil(p): z = p[:, 2]; return np.minimum(np.abs(z - zB) - .050, np.abs(z - zC + (p[:, 1] - belt(z)) * -c['qs'] * .55) - (.030 if kind != 'pickup' else -9))
    # lamps: t runs over the nose from the centre outward and back along the side
    bn, bt = belt(nz), belt(tz + .1)
    yl = bn - (.135 if not tall else .165)
    def lampF(p):
        x, y, z, ax = P(p); t = ax + 1.0 * np.maximum(nz - .16 - z, 0); u = (t - (W2 - .52)) / .62
        hh = .058 + .012 * tall - .020 * np.clip(u, 0, 1) - .018 * np.clip(1 - u, 0, 1) ** 2; yc = yl + .055 * np.clip(u, 0, 1.3) ** 1.3
        return smaxn(.035, np.abs(y - yc) - hh, (W2 - .54) - t, t - (W2 + .17), nz - .60 - z)
    def lampFin(p):   # daytime strip along the upper edge and two projector lenses
        x, y, z, ax = P(p); g = lampF(p); t = ax + 1.0 * np.maximum(nz - .16 - z, 0); u = (t - (W2 - .52)) / .62; yc = yl + .055 * np.clip(u, 0, 1.3) ** 1.3
        drl = np.maximum(np.abs(g + .015) - .0065, np.minimum(yc + .008 - y, t - (W2 - .485)))
        pr = np.minimum(*[np.hypot((t - tc) * .9, y - yc + .010) - .024 for tc in (W2 - .38, W2 - .255)])
        return drl, pr
    zt = tz + (.10 if kind not in ('van', 'pickup') else .04)
    yt = bt - (.075 if not tall else .10)
    def lampR(p):
        x, y, z, ax = P(p); t = ax + 1.0 * np.maximum(z - zt, 0)
        if kind == 'van': return smaxn(.03, np.abs(y - (bt + .02)) - .20, (W2 - .20) - t, t - (W2 + .07), z - (tz + .5))
        if kind == 'pickup': return smaxn(.025, np.abs(y - (bt - .19)) - .135, (W2 - .20) - t, t - (W2 + .07), z - (tz + .4))
        u = np.clip((t - (W2 - .42)) / .5, 0, 1); hh = (.040 if not tall else .050) + .022 * u
        g = smaxn(.028, np.abs(y - yt - .012 * u) - hh, (W2 - .46) - t, t - (W2 + .19), z - (tz + .6))
        return g
    def lbar(p):
        x, y, z, ax = P(p); return np.maximum(np.maximum(np.abs(y - yt) - .017, ax - (W2 - .44)), z - (tz + .6)) if c.get('pano') else np.full(len(p), 1.)
    gy1 = yl - .045; gy0 = gy1 - (.17 if not tall else .23)
    front = lambda p: nz - .42 - p[:, 2]
    def grille(p):
        x, y, z, ax = P(p); m = (gy0 + gy1) / 2; hh = (gy1 - gy0) / 2
        if c.get('blank'): m = gy0 + .10; hh = .018
        return smaxn(.05, np.abs(y - m) - hh, ax - (W2 - (.50 if not c.get('blank') else .40)) - .25 * (y - m), front(p))
    yb1 = C[:, 1][(C[:, 0] < tz + .2)].min()
    def intake(p):
        x, y, z, ax = P(p); m = gy0 - .115; return smaxn(.05, np.abs(y - m) - .048, ax - (W2 - .36) + .6 * (y - m), front(p))
    def vent(p):
        x, y, z, ax = P(p); m = gy0 - .03; return smaxn(.035, np.abs(ax - (W2 - .205) - .25 * (y - m)) - .040, np.abs(y - m) - .085, front(p))
    def valance(p): return p[:, 1] - (sill - .055 + (.075 if c.get('clad') else 0))
    def flare(p): return np.maximum(dw(p[:, 2], p[:, 1]) - Ra - .052, xi - np.abs(p[:, 0])) if c.get('clad') else np.full(len(p), 1.)
    def well(p):
        # the liner starts a finger inside the lip
        return dw(p[:, 2], p[:, 1]) - Ra - .004
    def door(p):
        x, y, z, ax = P(p); lo_ = sill + .055; d = dw(z, y)
        a = smaxn(.09, z - c['dr'][0], zB + .0 - z, lo_ - y, Ra + .07 - d); b = smaxn(.09, z - zB, zC - .02 - z + (y - belt(z)) * .10, lo_ - y, Ra + .055 - d)
        return a, b
    def hood(p):
        x, y, z, ax = P(p); return smaxn(.10, ax - (X(z, y * 0 + belt(z) - .05) - .105), zq(x, z) - (nz - .20), (cwz + .015) - zq(x, z) if False else -10 + 0 * z, (yl + .075) - y)
    def gate(p):
        x, y, z, ax = P(p); lo_ = (yt - .33) if kind != 'pickup' else .66
        return smaxn(.08, ax - (W2 - .175 - .02 * (y < 0)), lo_ - y, z - (tz + .42))
    def rplate(p):
        x, y, z, ax = P(p); m = (yt - .215) if kind != 'pickup' else .86; return smaxn(.03, np.abs(y - m) - .085, ax - .31, z - (tz + .4))
    def diff(p):
        x, y, z, ax = P(p); return smaxn(.05, y - (yb1 + .150 + .05 * tall), ax - (W2 - .30), z - (tz + .4))
    def pano(p):
        x, y, z, ax = P(p); return smaxn(.08, ax - (X(z, y) - .17), z - (c['hd'] - .10), (c['rh'] + .12) - z, (c['H'] - .22) - y) if c.get('pano') else np.full(len(p), 1.)
    def flap(p):
        x, y, z, ax = P(p); return np.where(x < 0, smax(np.abs(z - zR - .10) - .085, np.abs(y - (belt(z) - .125)) - .070, .04), 1.) if kind != 'fast' else np.full(len(p), 1.)
    if not LITE and os.environ.get('PARTS', '1') == '1':   # outlines of doors, bonnet and boot for carparts.py
        from skimage.measure import find_contours
        def outline(fn, u0, u1, v0, v1):
            h_ = .006; U, V_ = np.meshgrid(np.arange(u0, u1, h_), np.arange(v0, v1, h_), indexing='ij'); g_ = np.pad(fn(U.ravel(), V_.ravel()).reshape(U.shape), 1, constant_values=1.); q_ = max(find_contours(g_, 0.), key=len)[::4] - 1; return [[round(float(u0 + a * h_), 3), round(float(v0 + b * h_), 3)] for a, b in q_]
        def dside(i, z, y): p = np.c_[X(z, y), y, z]; a = door(p)[i]; low = np.maximum(a, y - belt(z) - .02); zl = (zB - z) if i == 0 else np.maximum(z - zB, zC - .05 - (y - belt(z)) * c['qs'] * .55 - z if kind != 'pickup' else -9.); return np.minimum(low, np.maximum(np.maximum(side(p) - .017, zl), belt(z) + .0 - y))
        yy_ = np.linspace(c['H'] + .02, .3, 360); top_ = lambda x, z: np.max(np.where(f(np.stack([np.repeat(x[:, None], 360, 1), np.repeat(yy_[None], len(x), 0), np.repeat(z[:, None], 360, 1)], -1)) < 0, yy_, 0), 1)
        def hd_(x, z): y = top_(x, z); p = np.c_[x, y, z]; return np.maximum(np.maximum(hood(p), cwz + .012 - zq(x, z)), (yl + .045) - y)
        def bt_(x, y): p = np.c_[x, y, np.full(len(x), tz)]; g_ = gate(p); up_ = (np.maximum(np.abs(x) - (W2 - .30 + .10 * np.clip((rgy - y) / .3, -1, .6)), 0) if kind not in ('sedan', 'fast', 'pickup') else 0) ; return np.maximum(np.maximum(g_, y - dict(sedan=rgy - .01, fast=rgy - .012, pickup=float(belt(tz + .1)) - .01).get(kind, c['H'] - (.115 if kind != 'van' else .13))), np.maximum(np.abs(x) - (W2 - .175 - np.maximum(y - rgy, 0) * (.34 if kind != 'van' else .13)), -1))
        J = os.environ.get('PJ') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ilparts.json'); D_ = json.load(open(J)) if os.path.exists(J) else {}
        D_[c['name']] = dict(door=outline(lambda a, b: dside(0, a, b), zB - .1, c['dr'][0] + .5, sill, c['H']), door2=[outline(lambda a, b: dside(1, a, b), zC - .6, zB + .1, sill, c['H'])], hood=outline(hd_, -W2, W2, cwz - .1, nz), boot=outline(bt_, -W2, W2, .4, c['H']), bz=dict(sedan=rgz - .0, fast=rgz - .02, pickup=tz + .12).get(kind, c['rh'] + .02), bglass=0, **(dict(sedan=1) if kind in ('sedan', 'fast') else dict(drop=1) if kind == 'pickup' else {}))
        json.dump(D_, open(J, 'w'), separators=(',', ':'))
    M = dict(V=V, T=T)
    def cut(g, fine=None): cutmesh(M, g, proj, fine)
    F = .030
    cut(well, .08); cut(lambda p: ws(p) - .020, .036); cut(ws, None); cut(lambda p: rg(p) - .020, .036); cut(rg, None)
    cut(lambda p: side(p) - .016, .036); cut(side, None); 
    for o_ in (-.050, .050): cut(lambda p: np.where(side(p) < .03, p[:, 2] - zB - o_, 1.), None)
    if kind != 'pickup':
        for o_ in (-.030, .030): cut(lambda p: np.where(side(p) < .03, p[:, 2] - zC - (p[:, 1] - belt(p[:, 2])) * c['qs'] * .55 - o_, 1.), None)
    
    cut(lampF, .02); cut(lambda p: lampF(p) + .015, .02); D = lambda i: (lambda p: lampFin(p)[i]); cut(D(0), None); cut(D(1), .011)
    cut(lampR, .02); cut(lambda p: lampR(p) - .009, None); cut(lambda p: lampR(p) + .020, .02); cut(lambda p: np.abs(lampR(p) + .020) - .007, None); cut(lbar, None)
    cut(grille, F); cut(intake, F); cut(vent, F); cut(diff, F)
    if not c.get('blank'):
        cut(lambda p: grille(p) + .014, None)
        for k in range(1, 6):
            y0 = gy0 + (gy1 - gy0) * k / 6
            cut(lambda p: np.where(grille(p) < .03, p[:, 1] - y0 - .005, 1.), .04); cut(lambda p: np.where(grille(p) < .03, p[:, 1] - y0 + .005, 1.), .04)
    cut(valance, None)
    if c.get('clad'): cut(flare, .06)
    if c.get('pano'): cut(pano, .05)
    LW = .0032
    lines = [(lambda p: door(p)[0]), (lambda p: door(p)[1]), hood, gate, flap]
    for g in lines: cut(g, .035); cut(lambda p: np.abs(g(p)) - LW, None)
    cut(rplate, F)
    V, T = M['V'], M['T']
    # ---------------- material of every triangle, by its centre
    cc = V[T].mean(1); x, y, z, ax = P(cc); N = grad(cc); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    m = np.full(len(T), 'paint', object)
    up = N[:, 1]; sd = np.abs(N[:, 0])
    def put(mask, name): m[mask] = name
    d0, d1 = door(cc); belowglass = y < belt(z) + .02
    ln = (np.abs(d0) < LW) & belowglass & (sd > .35) | (np.abs(d1) < LW) & belowglass & (sd > .35)
    ln |= (np.abs(hood(cc)) < LW) & (z > cwz - .1) & (y > yl + .03) & (up > .02)
    ln |= (np.abs(gate(cc)) < LW) & (z < tz + .42) & (y < rgy + .05) & (sd < .8)
    ln |= (np.abs(flap(cc)) < LW) & (sd > .5)
    put(ln, 'seam')
    put(rplate(cc) < 0, 'plast' if False else 'paint')
    put(valance(cc) < 0, 'plast')
    put(diff(cc) < 0, 'plast')
    put(flare(cc) < 0, 'plast')
    put(vent(cc) < 0, 'black')
    put(intake(cc) < 0, 'grille')
    g = grille(cc); put(g < 0, 'black')
    if not c.get('blank'):
        bar = np.zeros(len(T), bool)
        for k in range(1, 6): bar |= np.abs(y - (gy0 + (gy1 - gy0) * k / 6)) < .005
        put((g < -.014), 'grille'); put((g < -.014) & bar, 'chrome')
    put(pano(cc) < 0, 'black')
    put(ws(cc) < .020, 'black'); put(ws(cc) < 0, 'glass')
    put(rg(cc) < .020, 'black'); put(rg(cc) < 0, 'glass')
    s = side(cc); put((s < .016) & (sd > .4), 'black'); put((s < 0) & (sd > .4) & (pil(cc) > 0), 'glass')
    lf = lampF(cc); put(lf < 0, 'lamp'); drl, pr = lampFin(cc); put((lf < 0) & (pr < 0), 'lens'); put((lf < 0) & (drl < 0), 'drl')
    lr = lampR(cc); put(lr < .009, 'black'); put(lbar(cc) < 0, 'tailb'); put(lr < 0, 'tail'); put((lr < 0) & (np.abs(lr + .020) < .007), 'tailb')
    if bed is not None: put((z > bed[0] - .02) & (z < bed[1] + .02) & (ax < bed[2] + .02) & (y > bed[3] - .05) & (y < belt(z) - .03) & (up > -.3) & (np.maximum(np.maximum(bed[0] - z, z - bed[1]), np.maximum(ax - bed[2], bed[3] - y)) < .012), 'plast')
    put(well(cc) < 0, 'arch')
    def soft(p):   # shading normal = average over a 5 cm patch: a polished panel must not show the small waves of the maths
        n = grad(p); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; a = np.cross(n, [0, 0, 1.]) + 1e-6; a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(n, a); s_ = n.copy()
        for r in (.025, .05):
            for t in np.arange(8) * np.pi / 4 + r * 9: g = grad(p + (np.cos(t) * a + np.sin(t) * b) * r); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9; w = np.clip((g * n).sum(1) * 4 - 3, 0, 1)[:, None]; s_ += g * w
        return s_ / (np.linalg.norm(s_, axis=1)[:, None] + 1e-9)
    N = soft(V)
    parts = []
    names = {'paint': 'body_paint', 'glass': 'glass_win', 'black': 'body_black', 'seam': 'body_seam', 'plast': 'body_plast', 'lamp': 'body_lamp', 'lens': 'body_lens', 'drl': 'body_drl',
             'tail': 'body_tail', 'tailb': 'body_tailb', 'grille': 'body_grille', 'chrome': 'body_chrome', 'arch': 'body_arch'}
    for k, nm in names.items():
        t = T[m == k]
        if len(t): parts.append((nm, k) + compact(V, N, t))
    t = T[(m == 'tail') | (m == 'tailb')]; v, nn, ti = compact(V, N, t); parts.append(('brake_l', 'brake', v + nn * .003, nn, ti))
    # inner lining: the cabin shell without the glass, 2 cm in, turned round
    t = T[(m != 'glass') & (m != 'arch') & (z < cwz + .1) & (z > min(rgz, -.6) - .1) & (y > sill)]
    v, nn, ti = compact(V, N, t); vv, tt = fast_simplification.simplify(v.astype(np.float32), ti.astype(np.int32), target_count=min(1200 if LITE else 3500, len(ti)), agg=3); vv = vv.astype(float)
    if len(tt):
        nn = grad(vv); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; parts.append(('int_lining', 'int', vv - nn * .02, -nn, np.asarray(tt)[:, ::-1], np.tile([[52, 52, 54, 255]], (len(vv), 1))))
    parts += extras(c, f, grad, X, belt, plan, dict(W2=W2, nz=nz, tz=tz, cwz=cwz, gy0=gy0, gy1=gy1, yt=yt, zB=zB, zC=zC, yb=C[:, 1].min(), sill=sill, S=S2, intake=gy0 - .115), wheels_only=False)
    tw = c['tW']; trk = W2 - tw / 2 - .030; e = c['_int']
    bb = [-W2, float(V[:, 1].min()), tz, W2, float(V[:, 1].max()), nz]
    ex = dict(wheels={'fl': [trk, tR, zF], 'fr': [-trk, tR, zF], 'rl': [trk, tR, zR], 'rr': [-trk, tR, zR]}, tireR=tR, rimR=c['rR'], tireW=tw, eye=e['eye'], steer=e['steer'], steerAxis=e['axis'],
              len=float(nz - tz), span=c['W'], hgt=bb[4], bb=bb, src='White City (tools/models/ilcars2.py), CC0')
    path = os.path.join(OUT, 'car_' + c['name'] + ('_l' if LITE else '') + '.glb'); kb, parts = finish(path, c, merge([p for p in parts if p[0] not in ('int_cabin', 'steer_wheel')]), ex)
    print(c['name'], 'tris', sum(len(p[4]) for p in parts), 'kB', kb, {p[0]: len(p[4]) for p in parts}, flush=True)

def finish(path, c, parts, ex):
    """own modelled cabin for every type (cabin.py), triangle budget, textures"""
    import sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'carla')]
    import cabin, glbx; from cabins import CAB
    def cat(pre): L = [p for p in parts if p[0].startswith(pre)]; o = np.cumsum([0] + [len(p[2]) for p in L]); return np.vstack([p[2] for p in L]), np.vstack([np.asarray(p[4]) + k for p, k in zip(L, o)])
    S = CAB[c['name']]; C = cabin.build(*cat('body'), *cat('glass'), ex, S); im, orm, jp = cabin.atlas(S); M = {k: dict(name='paint|paint' if k == 'paint' else k, col=v[0], r=v[1], m=v[2], em=v[3]) for k, v in MAT.items()}; I = C['int']; L = next(p for p in parts if p[0] == 'int_lining'); n = len(I[0])
    I = (np.vstack([I[0], L[2]]), np.vstack([I[1], L[3]]), np.vstack([I[2], cabin.lining_uv(L[2], C['E'])]), np.vstack([I[3], np.asarray(L[4]) + n])); im.save('/tmp/cv/at_' + c['name'] + '.png') if os.path.isdir('/tmp/cv') else 0
    d = jp(im.resize((512, 512), 1) if LITE else im, 85); M['txcab'] = dict(d=d, o=jp(orm.resize((256, 256) if LITE else (512, 512)), 82)); M['scr'] = dict(d=d, r=.2, emt=.55); ex.update(eye=(C['eye'] + [0, .12, 0]).tolist(), steer=C['c'].tolist(), steerAxis=C['ax'].tolist())
    P = [(p[0], p[1], p[2], p[3], p[6] if len(p) > 6 else None, np.asarray(p[4]), p[5] if len(p) > 5 else None) for p in parts if p[0] != 'int_lining'] + [('int_cab', 'txcab', *I), ('int_scr', 'scr', *C['scr']), ('steer_cab', 'txcab', *C['steer'])]
    if not LITE:
        J = [i for i, p in enumerate(P) if p[0] in ('int_cab', 'body_arch', 'steer_cab') and len(p) < 7]; q = glbx.simp([(*P[i][2:4], P[i][4] if P[i][4] is not None else np.zeros((len(P[i][2]), 2)), P[i][5], dict(int_cab=min(1, 17000 / len(P[i][5])), body_arch=.45, steer_cab=.9)[P[i][0]], .006) for i in J])
        for i, a in zip(J, q): P[i] = P[i][:2] + a
    if LITE: q = glbx.simp([(*x[2:6], k, .02) for x, k in ((P[-3], min(1, 8200 / len(P[-3][5]))), (P[-1], .55))]); P[-3] = P[-3][:2] + q[0]; P[-1] = P[-1][:2] + q[1]
    return glbx.write(path, P, M, ex, 'ilcars2.py', 'White City, CC0'), [(p[0], p[1], p[2], p[3], p[5]) for p in P]
def merge(parts):
    """one mesh per material (fewer draw calls); phones: every small opaque material becomes one vertex-coloured mesh"""
    G = {}
    for p in parts:
        nm, mk, V, N, T = p[:5]; col = p[5] if len(p) > 5 else None; uv = p[6] if len(p) > 6 else None; key = mk
        if LITE and mk in ('lamp', 'lens', 'drl'): key = mk = 'lamp'; nm = 'body_lamp'   # carparts.py turns these areas into modelled lamps
        elif LITE and mk in ('tail', 'tailb'): key = mk = 'tail'; nm = 'body_tail'
        elif LITE and nm.startswith('body_') and mk not in ('paint', 'plate'):
            h = {'lens': '#e8edf2', 'chrome': '#7b7f83', 'tail': '#8a0a0d', 'tailb': '#ff2a26'}.get(mk, MAT[mk][0]); col = np.tile([[*[int(h[i:i + 2], 16) for i in (1, 3, 5)], 255]], (len(V), 1)); key = 'mix'; nm = 'body_mix'
        g = G.setdefault(key, [nm, 'mix' if key == 'mix' else mk, [], [], [], [], uv, 0]); g[2].append(V); g[3].append(N); g[4].append(np.asarray(T) + g[7]); g[7] += len(V)
        if col is not None: g[5].append(col)
    return [(g[0], g[1], np.vstack(g[2]), np.vstack(g[3]), np.vstack(g[4]), np.vstack(g[5]) if g[5] else None, g[6]) for g in G.values()]
def weld(V, T):
    q = np.round(V / 1e-5).astype(np.int64); _, i, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); T = inv.reshape(-1)[T]; V = V[i]
    ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); return V, T[ok]
def compact(V, N, t):
    u, inv = np.unique(t, return_inverse=True); return V[u], N[u], inv.reshape(-1, 3)

def split(M, mid):
    """conforming split of the mesh at the marked edges; mid: {edge index -> new vertex}; E: triangle edges"""
    T, te, E2v = M['T'], M['te'], mid; a = E2v[te] >= 0; k = a.sum(1); out = [T[k == 0]]
    for r in range(3):
        R = np.roll(T, -r, 1); e = np.roll(te, -r, 1); ar = np.roll(a, -r, 1)   # edge j = (v_j, v_j+1)
        s = (k == 1) & ar[:, 0]; t = R[s]; m0 = E2v[e[s, 0]]; out += [np.c_[t[:, 0], m0, t[:, 2]], np.c_[m0, t[:, 1], t[:, 2]]]
        s = (k == 2) & ar[:, 0] & ar[:, 1]; t = R[s]; m0 = E2v[e[s, 0]]; m1 = E2v[e[s, 1]]; V = M['V']
        dA = np.linalg.norm(V[t[:, 0]] - V[m1], axis=1) < np.linalg.norm(V[m0] - V[t[:, 2]], axis=1)
        out.append(np.c_[m0, t[:, 1], m1]); A = dA; B = ~dA
        out += [np.c_[t[A, 0], m0[A], m1[A]], np.c_[t[A, 0], m1[A], t[A, 2]], np.c_[t[B, 0], m0[B], t[B, 2]], np.c_[m0[B], m1[B], t[B, 2]]]
    s = k == 3; t = T[s]; m0, m1, m2 = (E2v[te[s, i]] for i in range(3))
    out += [np.c_[t[:, 0], m0, m2], np.c_[m0, t[:, 1], m1], np.c_[m2, m1, t[:, 2]], np.c_[m0, m1, m2]]
    M['T'] = np.vstack(out)
def edges(M):
    T = M['T']; e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, inv = np.unique(e, axis=0, return_inverse=True)
    M['te'] = inv.reshape(-1).reshape(3, -1).T; return u
def cutmesh(M, g, proj, fine):
    if fine: fine *= Q
    if fine:                                        # refine around the outline first, so curves stay round
        for _ in range(4):
            E = edges(M); V = M['V']; gv = g(V); L = np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1); G = gv[E]
            near = (np.sign(G[:, 0]) != np.sign(G[:, 1])) | (np.abs(G).min(1) < L * .10); s = near & (L > fine * 1.5) & (np.abs(G).min(1) < .3)
            if not s.any(): break
            mid = np.full(len(E), -1); mid[s] = len(V) + np.arange(s.sum()); M['V'] = np.vstack([V, proj((V[E[s, 0]] + V[E[s, 1]]) / 2, 2)]); split(M, mid)
    E = edges(M); V = M['V']; gv = g(V); L = np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1)
    sn = np.abs(gv) < 4e-4; gv = np.where(sn, 0., gv); a, b = gv[E[:, 0]], gv[E[:, 1]]; s = a * b < 0
    if not s.any(): return
    p, q = V[E[s, 0]], V[E[s, 1]]; t0 = np.zeros(s.sum()); t1 = np.ones(s.sum()); ga, gb = a[s].copy(), b[s].copy()
    t = ga / (ga - gb)
    for _ in range(7):                              # regula falsi / bisection on the real field
        gm = g(p + (q - p) * t[:, None]); left = np.sign(gm) == np.sign(ga); t0 = np.where(left, t, t0); t1 = np.where(left, t1, t); t = (t0 + t1) / 2 if _ % 2 else np.clip(t0 + (t1 - t0) * .5, 0, 1)
    t = np.clip(t, .004, .996)
    mid = np.full(len(E), -1); mid[s] = len(V) + np.arange(s.sum()); M['V'] = np.vstack([V, p + (q - p) * t[:, None]]); split(M, mid)
    T = M['T']; A = np.cross(M['V'][T[:, 1]] - M['V'][T[:, 0]], M['V'][T[:, 2]] - M['V'][T[:, 0]]); M['T'] = T[(A * A).sum(1) > 1e-16]

# ------------------------------------------------------------------ separate solids: mirrors, handles, plates, cabin, steering wheel, rim
def solid(fn, lo, hi, h, target, col=None):
    target = max(60, int(target / (3 if LITE else 1)))
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1
    P = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1); v, t, _, _ = marching_cubes(fn(P).astype(np.float32), 0.); v = v * h + lo; t = t[:, ::-1]
    def gr(p): return np.stack([fn(p + np.eye(3)[i] * 1e-3) - fn(p - np.eye(3)[i] * 1e-3) for i in range(3)], -1) / 2e-3
    if len(t) > target: v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=target, agg=3); v = v.astype(float)
    for _ in range(2): g = gr(v); v = v - (fn(v) / np.maximum((g * g).sum(-1), .2))[:, None] * g
    N = gr(v); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; t = np.asarray(t, np.int64)
    if np.einsum('ij,ij->i', v[t[:, 0]], np.cross(v[t[:, 1]], v[t[:, 2]])).sum() < 0: t = t[:, ::-1]
    return v, N, t
def rbox(p, c, s, r, rx=0):
    q = p - np.array(c)
    if rx: y, z = q[..., 1], q[..., 2]; q = np.stack([q[..., 0], y * np.cos(rx) - z * np.sin(rx), y * np.sin(rx) + z * np.cos(rx)], -1)
    d = np.abs(q) - np.array(s) / 2 + r; return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - r
def mirrorx(v, n, t): return np.vstack([v, v * [-1, 1, 1]]), np.vstack([n, n * [-1, 1, 1]]), np.vstack([t, t[:, ::-1] + len(v)])

def extras(c, f, grad, X, belt, plan, q, wheels_only):
    out = []; W2 = q['W2']; tall = c['kind'] in ('suv', 'van', 'pickup')
    # door mirrors: one body-coloured shell on a black foot, glass set in the back
    zm = q['cwz'] - .30; ym = float(belt(zm)) + .115; xm = float(X(np.array(zm), np.array(ym)))
    cx = xm + .135; sh = lambda p: smax(rbox(p, (cx, ym, zm), (.225, .150 + .03 * tall, .16), .062), -(p[..., 2] - (zm - .052)), .02)
    v, n, t = solid(sh, (cx - .15, ym - .12, zm - .1), (cx + .15, ym + .12, zm + .12), .0085, 700); out.append(('body_paint_m', 'paint') + mirrorx(v, n, t))
    ft = lambda p: rbox(p, (xm + .02, ym - .055, zm + .005), (.13, .045, .075), .018)
    v, n, t = solid(ft, (xm - .1, ym - .11, zm - .07), (xm + .12, ym + .01, zm + .08), .008, 160); out.append(('body_black_m', 'black') + mirrorx(v, n, t))
    a = np.linspace(0, 2 * np.pi, 25)[:-1]; ex = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .55 * .088; ey = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .55 * (.054 + .012 * tall)
    v = np.vstack([[cx, ym, zm - .0535], np.c_[cx + ex, ym + ey, np.full(24, zm - .0535)]]); t = np.array([[0, 1 + (i + 1) % 24, 1 + i] for i in range(24)])
    if np.cross(v[t[0, 1]] - v[t[0, 0]], v[t[0, 2]] - v[t[0, 0]])[2] > 0: t = t[:, ::-1]
    out.append(('body_mirror', 'mirror') + mirrorx(v, np.tile([[0, 0, -1.]], (25, 1)), t))
    # door handles: slim body-coloured bars following the door skin
    H = []
    for zd in (q['zB'] + .15, q['zC'] + .17):
        if c['kind'] == 'pickup' and zd < q['zB']: zd = q['zC'] + .15
        yh = float(belt(zd)) - .085; xh = float(X(np.array(zd), np.array(yh)))
        fn = lambda p: rbox(p, (xh + .012, yh, zd), (.030, .026, .20), .0125); H.append(solid(fn, (xh - .02, yh - .03, zd - .12), (xh + .04, yh + .03, zd + .12), .0055, 150))
    o = 0; V, N, T = [], [], []
    for v, n, t in H: V.append(v); N.append(n); T.append(t + o); o += len(v)
    out.append(('body_paint_h', 'paint') + mirrorx(np.vstack(V), np.vstack(N), np.vstack(T)))
    # yellow plates with the game's plate texture (uv)
    def pl(z0, y, s):
        # find the surface at x=0 and at the plate's edge, sit just in front of it
        def hit(x, yy):
            zz = np.linspace(z0 + s * .15, z0 - s * .6, 400); val = f(np.c_[np.full(400, x), np.full(400, yy), zz]); i = np.argmax(val < 0); return zz[i]
        zt = max(s * hit(0, y + .055), s * hit(0, y - .055)) + .008; zb = zt; zt *= s; w, h = .26, .056
        v = np.array([[-w, y - h, zt], [w, y - h, zt], [w, y + h, zt], [-w, y + h, zt]]); uv = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float)   # the game's canvas textures are flipY: v=1 is the top
        t = np.array([[0, 1, 2], [0, 2, 3]])
        if s < 0: uv[:, 0] = 1 - uv[:, 0]; t = t[:, ::-1]
        return v, np.tile([[0, 0, s * 1.]], (4, 1)), t, uv, zt
    P1 = pl(q['nz'], (q['gy0'] + .02) if not c.get('blank') else q['gy0'] - .01, 1); P2 = pl(q['tz'], (q['yt'] - .215) if c['kind'] != 'pickup' else .86, -1)
    if c['kind'] == 'van': P2 = pl(q['tz'], .78, -1)
    out.append(('body_plate', 'plate', np.vstack([P1[0], P2[0]]), np.vstack([P1[1], P2[1]]), np.vstack([P1[2], P2[2] + 4]), None, np.vstack([P1[3], P2[3]])))
    fr = []
    for v, n, t, uv, zt in (P1, P2):
        s = n[0, 2]; y = v[:, 1].mean(); fr.append(solid(lambda p: rbox(p, (0, y, zt - s * .012), (.545, .135, .020), .006), (-.30, y - .09, zt - s * .012 - .02), (.30, y + .09, zt - s * .012 + .02), .009, 220))
    out.append(('body_black_p', 'black', np.vstack([a[0] for a in fr]), np.vstack([a[1] for a in fr]), np.vstack([fr[0][2], fr[1][2] + len(fr[0][0])])))
    # cabin: dashboard, seats, console as soft solids with colours
    fl = q['sill'] - .02; b0 = float(belt(0.)); zd = q['cwz'] - .34; zs = q['zB'] + (.22 if c['kind'] != 'van' else .30); sx = .40 * W2 / .94; sy = fl + .30 + .04 * tall
    r2 = q['zB'] - .56
    if c['kind'] == 'pickup': r2 = q['zB'] - .42
    wi = 2 * W2 - .32
    def seat(p, x0, z0, w):
        a = rbox(p, (x0, sy, z0), (w, .17, .52), .07); b = rbox(p, (x0, sy + .33, z0 - .31), (w * .96, .66, .15), .065, .24); return smin(a, b, .06)
    bolster = lambda p, x0, z0: smin(rbox(p, (x0 - .20, sy + .28, z0 - .26), (.08, .46, .16), .038, .24), rbox(p, (x0 + .20, sy + .28, z0 - .26), (.08, .46, .16), .038, .24), .01)
    def seats(p):
        r = np.full(p.shape[:-1], 9.)
        for x0 in (sx, -sx): r = np.minimum(r, smin(smin(seat(p, x0, zs, .50), bolster(p, x0, zs), .04), rbox(p, (x0, sy + .77, zs - .43), (.27, .19, .11), .05, .24), .03))
        return np.minimum(r, smin(seat(p, 0, r2, wi - .06), np.minimum(rbox(p, (sx, sy + .74, r2 - .42), (.25, .14, .09), .04, .24), rbox(p, (-sx, sy + .74, r2 - .42), (.25, .14, .09), .04, .24)), .02))
    def dash(p):
        a = rbox(p, (0, b0 - .075, zd), (wi + .10, .24, .40), .07); a = smin(a, rbox(p, (sx, b0 + .035, zd - .06), (.40, .11, .24), .05), .06)
        a = smin(a, rbox(p, (0, fl + .24, zd - .45), (.24, .36, .95), .06), .08); return a
    floor = lambda p: rbox(p, (0, fl - .02, (zd + r2) / 2), (wi + .1, .05, zd - r2 + .8), .02)
    def clip(fn): return lambda p: np.maximum(fn(p), f(p) + .022)       # nothing of the cabin may poke through the shell
    Vs, Ns, Ts, Cs = [], [], [], []; o = 0
    for fn, col, tg, h in ((clip(seats), (74, 75, 80), 3600, .02), (clip(dash), (40, 41, 44), 1500, .02), (clip(floor), (30, 30, 32), 200, .03)):
        v, n, t = solid(fn, (-W2, fl - .08, r2 - .75), (W2, c['H'], q['cwz'] + .15), h, tg); Vs.append(v); Ns.append(n); Ts.append(t + o); o += len(v); Cs.append(np.tile([[*col, 255]], (len(v), 1)))
    # centre screen
    scr = lambda p: rbox(p, (0, b0 + .09, zd - .215), (.27, .16, .018), .007, -.15); v, n, t = solid(scr, (-.17, b0 - .02, zd - .28), (.17, b0 + .2, zd - .15), .007, 180); Vs.append(v); Ns.append(n); Ts.append(t + o); o += len(v); Cs.append(np.tile([[12, 22, 34, 255]], (len(v), 1)))
    out.append(('int_cabin', 'int', np.vstack(Vs), np.vstack(Ns), np.vstack(Ts), np.vstack(Cs)))
    axis = np.array([0, .42, -.9075]); u1 = np.array([1., 0, 0]); u2 = np.cross(axis, u1)
    def sw(p):
        a = p @ u1; b = p @ u2; h = p @ axis; r = np.hypot(a, b); rim = np.hypot(r - .180, h) - .0155
        sp = np.maximum(np.maximum(np.abs(b) - .019, np.abs(h + .010) - .010), r - .178); s2 = np.maximum(np.maximum(np.abs(a) - .019, np.abs(h + .010) - .010), np.maximum(r - .178, b * np.sign(u2[1])))
        hub = np.maximum(np.hypot(a, b) - .062, np.abs(h + .004) - .022); return smin(smin(rim, np.minimum(sp, s2), .02), hub, .02)
    v, n, t = solid(sw, (-.21, -.21, -.12), (.21, .21, .12), .007, 1800); out.append(('steer_wheel', 'dash', v, n, t))
    c['_int'] = dict(eye=[round(sx, 3), round(sy + .70, 3), round(zs - .16, 3)], steer=[round(sx, 3), round(b0 + .015, 3), round(zd - .30, 3)], axis=[round(float(a), 4) for a in axis])
    out.append(rim(c['wheel'])); return out

def rim(style):
    """alloy wheel, unit radius, axle x, face +x: barrel + lip + spokes as one smooth casting, brake disc behind"""
    n = (5, 5, 5, 5, 6)[style]
    def fn(p):
        x, r = p[..., 0], np.hypot(p[..., 1], p[..., 2]); a = np.arctan2(p[..., 2], p[..., 1])
        barrel = np.maximum(np.abs(r - .955) - .040, np.abs(x) - .385); lip = np.hypot((r - .955) * .9, x - .345) - .045
        am = (a + np.pi / n) % (2 * np.pi / n) - np.pi / n; face = .235 + .10 * np.clip(r, 0, 1) ** 2 - .05 * np.exp(-(r / .16) ** 2)
        th = np.abs(x - face + .055) - .060
        if style == 0: w = np.abs(r * np.sin(am)) - (.115 + .02 * r)                                        # five solid spokes
        elif style == 1: s = .085 + .17 * r; w = np.abs(np.abs(r * np.sin(am)) - s * r) - .050                # split V spokes
        elif style == 2: am2 = (a + .16 * r + np.pi / 10) % (np.pi / 5) - np.pi / 10; w = np.abs(r * np.sin(am2)) - (.046 + .018 * r)       # ten slim swept spokes
        elif style == 3: w = np.abs(r * np.sin(am)) - (.16 + .13 * r ** 2)                                    # aero blades
        else: s = np.clip((r - .42) * .62, 0, 1); w = np.abs(np.abs(r * np.sin(am)) - s * .5) - (.062)            # Y spokes
        sp = smaxn(.05, th, w, r - .95); hub = smax(r - .245, np.abs(x - face + .055) - .068, .05); bodyr = smin(smin(smin(barrel, lip, .03), sp, .05), hub, .05)
        nuts = np.hypot(np.hypot(p[..., 1], p[..., 2]) - .155, r * 0 + (r * ((a + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5))) - .024; bodyr = smax(bodyr, -np.maximum(nuts, face - .03 - x), .01)
        return bodyr
    v, nn, t = solid(fn, (-.45, -1.05, -1.05), (.45, 1.05, 1.05), .021, 6000); v[:, 0] = np.clip(v[:, 0], -.39, .39); r = np.hypot(v[:, 1], v[:, 2])
    col = np.tile([[150, 153, 157, 255]], (len(v), 1)); inner = (v[:, 0] < .10) & (r > .5); col[inner] = [26, 27, 29, 255]
    if style in (1, 3, 4):   # two-tone: dark flanks, machined face
        k_ = (step(.55, .9, nn[:, 0]) + step(.88, .93, r)).clip(0, 1)[:, None] * ~inner[:, None]; col = np.round(col * k_ + np.array([[24, 25, 27, 255]]) * (1 - k_)).astype(int)
    if style == 3: col[(r < .9)] = [30, 31, 34, 255]; col[(r < .13)] = [120, 122, 126, 255]
    a = np.linspace(0, 2 * np.pi, 33)[:-1]; dv = []; dt = []
    ring = lambda rr, x: np.c_[np.full(32, x), rr * np.cos(a), rr * np.sin(a)]
    dv = np.vstack([ring(.16, .02), ring(.80, .02)]); i = np.arange(32); j = (i + 1) % 32; dt = np.vstack([np.c_[i, 32 + i, 32 + j], np.c_[i, 32 + j, j]])
    bv = np.vstack([ring(.93, -.10), [[-.10, 0, 0]]]); bt = np.c_[i, j, np.full(32, 32)]
    def face_(V, T): c_ = np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]]); return T if c_[0] > 0 else T[:, ::-1]
    dt = face_(dv, dt); bt = face_(bv, bt); o1 = len(v); o2 = o1 + 64
    v = np.vstack([v, dv, bv]); nn = np.vstack([nn, np.tile([[1., 0, 0]], (64 + 33, 1))]); t = np.vstack([t, dt + o1, bt + o2]); col = np.vstack([col, np.tile([[92, 92, 94, 255]], (64, 1)), np.tile([[10, 10, 11, 255]], (33, 1))])
    return ('wheel_rim', 'rim', v, nn, t, col)

# ------------------------------------------------------------------ GLB
def srgb(h): v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [round(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4, 5) for x in v]
MAT = {  # name: colour, roughness, metalness, emissive
    'paint': ('#d8d8d8', .3, 0, None), 'glass': ('#1b2024', .05, 0, None), 'black': ('#0b0c0d', .12, .0, None), 'seam': ('#050505', .8, 0, None), 'plast': ('#1c1d1f', .72, 0, None),
    'lamp': ('#1a1d21', .07, .35, None), 'lens': ('#dfe6ee', .06, .85, '#303438'), 'drl': ('#ffffff', .2, 0, '#eef3ff'), 'tail': ('#6d0709', .10, 0, '#1c0103'), 'tailb': ('#c01014', .12, 0, '#8a0a0c'),
    'brake': ('#ff2010', .3, 0, '#ff2010'), 'grille': ('#08090a', .5, 0, None), 'chrome': ('#8e9296', .22, .9, None), 'arch': ('#070707', .95, 0, None), 'mirror': ('#c4ccd4', .03, 1, None),
    'mix': ('#ffffff', .4, 0, None), 'plate': ('#ffffff', .45, .0, None), 'int': ('#ffffff', .8, 0, None), 'dash': ('#17181a', .65, 0, None), 'rim': ('#ffffff', .32, .55, None)}
def glb(path, parts, ex):
    blob = bytearray(); bv = []; ac = []; meshes = []; nodes = []; mats = []; mi = {}
    def put(a, comp, typ, tgt, stride=None, norm=False, cnt=None, mm=None):
        while len(blob) % 4: blob.append(0)
        v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, 'target': tgt}
        if stride: v['byteStride'] = stride
        blob.extend(a.tobytes()); bv.append(v); d = {'bufferView': len(bv) - 1, 'componentType': comp, 'count': cnt or len(a), 'type': typ}
        if norm: d['normalized'] = True
        if mm: d['min'], d['max'] = mm
        ac.append(d); return len(ac) - 1
    for p in parts:
        nm, mk, V, N, T = p[:5]; col = p[5] if len(p) > 5 else None; uv = p[6] if len(p) > 6 else None
        if mk not in mi:
            h, r, me, em = MAT[mk]; m = {'name': 'paint|paint' if mk == 'paint' else mk, 'pbrMetallicRoughness': {'baseColorFactor': srgb(h) + [1], 'roughnessFactor': r, 'metallicFactor': me}}
            if em: m['emissiveFactor'] = srgb(em)
            mi[mk] = len(mats); mats.append(m)
        ctr = (V.min(0) + V.max(0)) / 2; ext = max(1e-3, float(np.abs(V - ctr).max())) * 1.0001; q = np.round((V - ctr) / ext * 32767).astype(np.int16)
        at = {'POSITION': put(np.c_[q, np.zeros(len(q), np.int16)].astype(np.int16), 5122, 'VEC3', 34962, 8, mm=(q.min(0).tolist(), q.max(0).tolist()))}
        qn = np.round(np.clip(N, -1, 1) * 127).astype(np.int8); at['NORMAL'] = put(np.c_[qn, np.zeros(len(qn), np.int8)].astype(np.int8), 5120, 'VEC3', 34962, 4, True)
        if col is not None: lin = np.where(col[:, :3] / 255 <= .04045, col[:, :3] / 255 / 12.92, ((col[:, :3] / 255 + .055) / 1.055) ** 2.4); at['COLOR_0'] = put(np.c_[np.round(lin * 255), col[:, 3]].astype(np.uint8), 5121, 'VEC4', 34962, 4, True)
        if uv is not None: at['TEXCOORD_0'] = put(uv.astype(np.float32), 5126, 'VEC2', 34962)
        big = len(V) > 65535; idx = put(np.asarray(T).astype(np.uint32 if big else np.uint16).reshape(-1), 5125 if big else 5123, 'SCALAR', 34963)
        meshes.append({'name': nm, 'primitives': [{'attributes': at, 'indices': idx, 'material': mi[mk]}]}); nodes.append({'name': nm, 'mesh': len(meshes) - 1, 'translation': ctr.tolist(), 'scale': [ext / 32767] * 3})
    while len(blob) % 4: blob.append(0)
    j = {'asset': {'version': '2.0', 'generator': 'ilcars2.py'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes, 'materials': mats, 'accessors': ac, 'bufferViews': bv,
         'buffers': [{'byteLength': len(blob)}], 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'extras': ex}
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)); return (len(js) + len(blob)) // 1024

if __name__ == '__main__':
    for c in CARS:
        a_ = [a for a in sys.argv[1:] if a[0] != '-']
        if a_ and c['name'] not in a_: continue
        build(c)
