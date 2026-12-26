"""v186: modelled wheels for every street car (called by carfix.fix). Unit = tyre radius, +x = outside, axle at 0.
   One flat pattern per design (shapely: the metal left between lip and hub), bent onto a dished face with rounded edges and side walls; a lip, a barrel, wheel nuts, a cap,
   brake disc, dark closed back; a round tyre of its own. Two meshes (wheel_rim with point colours, wheel_Rubber) + body_caliper (does not turn).  STY: car -> design"""
import numpy as np, math, shapely, shapely.geometry as sg, shapely.affinity as sa
from shapely.ops import unary_union
from scipy.spatial import Delaunay
SIL = (214, 216, 219); GRA = (120, 123, 127); BLA = (24, 25, 27); DRK = (12, 12, 13); STE = (158, 161, 165); CHR = (206, 208, 211); WHI = (196, 192, 178)
D = dict
STY = dict(c_a2=D(s='five', rr=.665, w=.17, w1=.12), c_amb=D(s='steel', rr=.62, n=10, c=STE), c_c3=D(s='twin', rr=.68, n=5, w=.055, g=.10), c_ccc=D(s='multi', rr=.735, n=15, w=.045, c=BLA, lip=SIL, cal=1), c_charger=D(s='why', rr=.75, n=7, w=.06, c=GRA, cal=1),
    c_cop=D(s='steel', rr=.72, n=16, c=BLA, cap=1), c_copsuv=D(s='five', n=6, rr=.70, w=.15, w1=.16, c=GRA), c_coupe=D(s='twin', rr=.745, n=5, w=.07, g=.13, c=SIL, k=BLA, cal=1), c_crown=D(s='steel', rr=.665, n=12, c=SIL, cap=1),
    c_cyber=D(s='plate', rr=.70, n=7, c=(40, 41, 44)), c_dcab=D(s='five', n=6, rr=.66, w=.16, w1=.18, c=BLA, k=BLA), c_patrol=D(s='twin', n=6, rr=.70, w=.06, g=.11, c=SIL), c_etron=D(s='turb', rr=.745, n=10, w=.085, tw=.35, c=SIL, k=BLA), c_fire=D(s='steel', rr=.56, n=10, c=STE, big=1),
    c_gt=D(s='why', rr=.73, n=5, w=.075, c=SIL), c_impala=D(s='five', rr=.70, w=.13, w1=.21, c=SIL), c_jeep=D(s='five', rr=.56, w=.15, w1=.13, c=GRA), c_leon=D(s='why', rr=.715, n=5, w=.085, c=SIL, k=BLA), c_micra=D(s='multi', rr=.665, n=8, w=.075), c_mini=D(s='turb', rr=.70, n=10, w=.07, tw=.5),
    c_mkz=D(s='turb', rr=.73, n=10, w=.085, tw=.42), c_mustang=D(s='five', rr=.62, w=.12, w1=.15, c=GRA, lip=CHR, deep=1), c_pat0=D(s='five', n=6, rr=.62, w=.13, w1=.15), c_prius=D(s='twin', rr=.66, n=5, w=.06, g=.09, c=SIL, k=GRA), c_sprinter=D(s='steel', rr=.62, n=14, c=GRA),
    c_t2=D(s='dome', rr=.60, c=WHI), c_tesla=D(s='turb', rr=.745, n=9, w=.10, tw=.3, c=GRA, k=BLA, cal=1), c_tt=D(s='multi', rr=.74, n=9, w=.07, c=SIL))
def mat(n, r, m): return dict(name=n, pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1], roughnessFactor=r, metallicFactor=m), doubleSided=True)
class Bag:
    def __init__(s): s.L = []; s.o = 0
    def add(s, P, T, c, out=None, smooth=True):
        P = np.asarray(P, float); T = np.asarray(T, int); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ok = np.linalg.norm(f, axis=1) > 1e-9; T = T[ok]; f = f[ok]
        if out is not None: w = (f * out(P[T].mean(1))).sum(1) < 0; T[w] = T[w][:, ::-1]; f[w] *= -1
        if smooth: N = np.zeros_like(P); [np.add.at(N, T[:, i], f) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
        else: N = np.repeat(f / np.linalg.norm(f, axis=1)[:, None], 3, 0); P = P[T].reshape(-1, 3); c = np.repeat(np.broadcast_to(c, (T.max() + 1, 3)), 1, 0)[T].reshape(-1, 3) if np.ndim(c) == 2 else c; T = np.arange(len(P)).reshape(-1, 3)
        s.L.append((P, N, np.broadcast_to(np.array(c, float), (len(P), 3)).copy(), T)); s.o += len(P)
    def lathe(s, prof, n, c, inward=0, crease=.6):
        """prof: (x, r) points; hard corners where the direction turns by more than crease"""
        p = np.array(prof, float); d = np.diff(p, axis=0); a = np.arctan2(d[:, 1], d[:, 0]); st = [0]; [st.append(i) for i in range(1, len(d)) if abs((a[i] - a[i - 1] + np.pi) % (2 * np.pi) - np.pi) > crease]; st.append(len(d)); th = np.arange(n + 1) / n * 2 * np.pi
        for i0, i1 in zip(st, st[1:]):
            q = p[i0:i1 + 1]; m = len(q); P = np.stack([np.repeat(q[:, 0], n + 1), np.outer(q[:, 1], np.sin(th)).ravel(), np.outer(q[:, 1], np.cos(th)).ravel()], 1); g = np.gradient(q, axis=0) if m > 1 else q; nx, nr = -g[:, 1], g[:, 0]; l = np.hypot(nx, nr); nx, nr = nx / l, nr / l
            N = np.stack([np.repeat(nx, n + 1), np.outer(nr, np.sin(th)).ravel(), np.outer(nr, np.cos(th)).ravel()], 1); T = np.array([t for r in range(m - 1) for j in range(n) for t in ((r * (n + 1) + j, r * (n + 1) + j + 1, (r + 1) * (n + 1) + j), (r * (n + 1) + j + 1, (r + 1) * (n + 1) + j + 1, (r + 1) * (n + 1) + j))])
            f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ok = np.linalg.norm(f, axis=1) > 1e-10; T = T[ok]; f = f[ok]; w = (f * N[T].sum(1)).sum(1) < 0; T[w] = T[w][:, ::-1]
            if inward: N = -N; T = T[:, ::-1]
            s.L.append((P, N, np.broadcast_to(np.array(c, float), (len(P), 3)).copy(), T)); s.o += len(P)
    def put(s, G, name, m, sc=1., tr=(0, 0, 0)):
        P, N, C = (np.concatenate([q[i] for q in s.L]) for i in range(3)); o = np.cumsum([0] + [len(q[0]) for q in s.L]); G.add(name, m, P * sc + np.array(tr), N, C, None, np.concatenate([np.asarray(q[3]) + a for q, a in zip(s.L, o)]))
def rot(p, a): return sa.rotate(p, a, origin=(0, 0), use_radians=True)
def pattern(S, rr):
    """the metal of the face, seen from outside"""
    ro = rr - .03; hub = sg.Point(0, 0).buffer(.17, 24); lip = sg.Point(0, 0).buffer(rr, 48).difference(sg.Point(0, 0).buffer(ro, 48)); n = S.get('n', 5); w = S.get('w', .1); L = [lip, hub]; s = S['s']; one = []
    if s == 'five': w1 = S['w1']; one = [sg.Polygon([(-w * .62, .08), (w * .62, .08), (w * .46, ro * .6), (w1 * .5, ro + .01), (-w1 * .5, ro + .01), (-w * .46, ro * .6)])]
    elif s == 'multi': one = [sg.Polygon([(-w * .6, .08), (w * .6, .08), (w * .42, ro * .7), (w * .7, ro + .01), (-w * .7, ro + .01), (-w * .42, ro * .7)])]
    elif s == 'twin': g = S['g']; one = [sg.Polygon([(e * .035 - w / 2, .08), (e * .035 + w / 2, .08), (e * g + w * .5, ro + .01), (e * g - w * .5, ro + .01)]) for e in (-1, 1)]
    elif s == 'why': y = .40 * rr / .7; b = math.pi / n * .56; e_ = lambda a, r: (r * math.sin(a), r * math.cos(a)); one = [sg.LineString([(0, .08), (0, y)]).buffer(w * .62, cap_style='flat')] + [sg.LineString([(0, y - .02), e_(e * b * .55, (y + ro) / 2), e_(e * b, ro + .02)]).buffer(w * .42) for e in (-1, 1)]
    elif s == 'turb':
        r = np.linspace(.09, ro + .01, 9); a = S['tw'] * ((r - .09) / ro) ** 1.3; ww = np.interp(r, [.09, ro * .55, ro], [w * .5, w * .55, w * 1.25]) / 2; one = [sg.Polygon(np.r_[np.c_[r * np.sin(a) + ww * np.cos(a), r * np.cos(a) - ww * np.sin(a)], np.c_[r * np.sin(a) - ww * np.cos(a), r * np.cos(a) + ww * np.sin(a)][::-1]])]
    elif s == 'plate': return unary_union([lip, sg.Point(0, 0).buffer(ro + .005, 48).difference(unary_union([rot(sg.box(-.018, .34, .018, ro - .02), i * 2 * math.pi / n) for i in range(n)] + [rot(sg.Polygon([(-.05, ro - .10), (.05, ro - .10), (.075, ro - .012), (-.075, ro - .012)]), i * 2 * math.pi / n) for i in range(n)]))]).buffer(0)
    elif s == 'steel':
        rh = rr * .72; h = min(.052, 2.3 * rh / n * .5); return sg.Point(0, 0).buffer(rr, 48).difference(unary_union([rot(sa.scale(sg.Point(0, rh).buffer(h, 5), .8, 1.15), (i + .5) * 2 * math.pi / n) for i in range(n)]))
    else: return sg.Point(0, 0).buffer(rr, 48)
    P = unary_union(L + [rot(p, i * 2 * math.pi / n) for i in range(n) for p in one]); r = .016; return P.buffer(-r * .6).buffer(r * 1.6).buffer(-r).intersection(sg.Point(0, 0).buffer(rr, 48)).buffer(0)   # round corners
def face(b, S, rr, hw, lite):
    p = pattern(S, rr); s = S['s']; c = np.array(S.get('c', SIL), float); k = np.array(S.get('k', c * .55 if max(c) > 60 else c), float); xo = hw * .86
    if s == 'steel': big = S.get('big'); PC = __import__('scipy.interpolate', fromlist=['x']).PchipInterpolator; f_ = PC( [0, rr * .32, rr * .50, rr * .61, rr * .72, rr * .9, rr], [.03 if not big else -.05, .03 if not big else -.05, .10, .035, .045, .10, .02]); f = lambda r: xo - .06 - f_(np.clip(r, 0, rr))
    elif s == 'dome': f = lambda r: xo - .05 - np.interp(r, [0, rr * .5, rr * .62, rr * .85, rr], [.0, .015, .07, .06, .01])
    elif s == 'plate': f = lambda r: xo - .02 - .03 * (r / rr < .45) * np.clip(1 - r / rr / .45, 0, 1) ** .5
    else: dp = .10 if not S.get('deep') else .17; f = lambda r: xo - .025 - dp * np.clip(1 - (r / (rr - .03)) ** 2.2, 0, 1) - (dp * .5 if S.get('deep') else 0) * (r < rr - .04)
    st = .055 if not lite else .10; ch = .011; dep = .075 if s not in ('steel', 'dome') else .03
    for q in getattr(p, 'geoms', [p]):
        if q.area < 1e-4: continue
        q = q.simplify(.0016 if not lite else .004); R = [np.array(r.segmentize(st).coords)[:-1] for r in (q.exterior, *q.interiors)]; I = q.buffer(-ch); I2 = [np.array(r.segmentize(st).coords)[:-1] for g in getattr(I, 'geoms', [I]) if not g.is_empty for r in (g.exterior, *g.interiors)] if not lite else []
        x0, y0, x1, y1 = q.bounds; sp = (.075 if not lite else .13) * (.62 if s in ('steel', 'dome') else 1); X, Y = np.meshgrid(np.arange(x0, x1, sp), np.arange(y0, y1, sp)); g = np.c_[X.ravel(), Y.ravel()]
        if s in ('steel', 'dome', 'plate'): rg_ = sorted({*(np.array([rr * .18, rr * .32, rr * .41, rr * .50, rr * .555, rr * .61, rr * .66, rr * .72, rr * .81, rr * .9, rr - .03, rr - .012]) if not lite else [rr * .32, rr * .5, rr * .61, rr * .72, rr * .9])}); na = 40 if not lite else 24; g = np.array([[0, 0]] + [[r_ * math.sin((j + (i % 2) * .5) * 2 * math.pi / na), r_ * math.cos((j + (i % 2) * .5) * 2 * math.pi / na)] for i, r_ in enumerate(rg_) for j in range(na)])
        g = g[shapely.contains_xy(q.buffer(-min(sp * .4, .012)), *g.T)]; n0 = sum(map(len, R)); A = np.concatenate([*R, *I2, g]); T = Delaunay(A).simplices; T = T[shapely.contains_xy(q.buffer(1e-4), *A[T].mean(1).T)]
        r = np.hypot(*A.T); lo = np.zeros(len(A)); lo[:n0] = ch * (.8 if not lite else 0); P = np.c_[f(r) - lo, A[:, 1], A[:, 0]]; col = np.tile(c, (len(A), 1)); lipc = S.get('lip')
        if lipc is not None: col[r > rr - .0295] = lipc
        if S.get('k') is not None: col[:n0] = c * .5 + k * .5
        b.add(P, T, col, lambda C: np.tile([[1., 0, 0]], (len(C), 1))); o = 0; N = b.L[-1][1]; fr = (f(r + .012) - f(r - .012)) / .024; Na = np.c_[np.ones(len(r)), -fr * A[:, 1] / (r + 1e-6), -fr * A[:, 0] / (r + 1e-6)]; Na /= np.linalg.norm(Na, axis=1)[:, None]; u = np.where(lo > 0, .45, 1.)[:, None]; N[:] = N * (1 - u) + Na * u; N /= np.linalg.norm(N, axis=1)[:, None]
        for i, rg in enumerate(R):   # side walls of the windows
            m = len(rg)
            if i == 0 and s != 'x' and np.hypot(*rg.T).min() > rr - .01: o += m; continue
            r0 = np.hypot(*rg.T); a = np.c_[f(r0) - ch * .8, rg[:, 1], rg[:, 0]]; e = a - np.array([dep, 0, 0]); d = np.roll(rg, -1, 0) - np.roll(rg, 1, 0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; nn = np.c_[0 * r0, d[:, 0], -d[:, 1]] * 1.; mid = rg.mean(0); sgn = 1 if ((nn[:, 1] * 1) * (mid[1] - rg[:, 1]) + nn[:, 2] * (mid[0] - rg[:, 0])).sum() > 0 else -1
            T2 = [t for j in range(m) for t in ((j, (j + 1) % m, m + j), ((j + 1) % m, m + (j + 1) % m, m + j))]; P2 = np.r_[a, e]; N2 = np.r_[nn, nn] * sgn; T2 = np.array(T2); F = np.cross(P2[T2[:, 1]] - P2[T2[:, 0]], P2[T2[:, 2]] - P2[T2[:, 0]]); w = (F * N2[T2].sum(1)).sum(1) < 0; T2[w] = T2[w][:, ::-1]; C2 = np.r_[np.tile(k, (m, 1)), np.tile(k * .5, (m, 1))]; b.L.append((P2, N2, C2, T2)); b.o += len(P2)
    return f
def make(G, k, lite):
    S = STY.get(k)
    if not S: return
    E = G.j['extras']; R = E['tireR']; hw = min(E.get('tireW', .23), .36 if k != 'c_fire' else .5) / 2 / R; rr = S['rr']; b = Bag(); t = Bag(); n = 40 if not lite else 24; s = S['s']; c = S.get('c', SIL); lip = S.get('lip', c); f = face(b, S, rr, hw, lite); xo = hw * .86
    # lip and barrel, dark closed back
    b.lathe([(xo - .03, rr - .004), (xo + .004, rr), (xo + .008, rr + .008), (xo, rr + .016), (xo - .03, rr + .014)], n, lip, crease=9); fl = lambda C: -C * [0, 1, 1]
    b.lathe([(f(np.array([rr - .02]))[0] - .01, rr - .032), (hw * .3, rr - .045), (-hw * .75, rr - .05)], n, np.array(c) * .35 if max(c) > 60 else (14, 14, 15), 0, 9); P, N, C, T = b.L[-1]
    if (N * fl(P)).sum() < 0: b.L[-1] = (P, -N, C, T[:, ::-1])
    b.lathe([(-hw * .35, 0), (-hw * .35, rr - .045)], n, DRK); P, N, C, T = b.L[-1]; b.L[-1] = (P, np.abs(N) * [1, 0, 0] + 1e-9, C, T if (np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])[:, 0]).sum() > 0 else T[:, ::-1])
    if s not in ('steel', 'dome', 'plate'):   # brake disc
        rd = rr * .80; xd = -hw * .05; q = Bag(); L0 = len(b.L); b.lathe([(xd - .03, rd), (xd, rd), (xd, rd - .012), (xd, rd * .60), (xd + .045, rd * .56), (xd + .05, .1)], n, (98, 98, 100), crease=.5)
        for i in range(L0, len(b.L)):
            P, N, C, T = b.L[i]; o = N * (P * [0, 1, 1] + [.25, 0, 0]); 
            if o.sum() < 0: b.L[i] = (P, -N, C, T[:, ::-1])
            C[np.hypot(P[:, 1], P[:, 2]) < rd * .58] = (46, 46, 48)
    # nuts and cap
    if s != 'dome':
        nb = 5 if s not in ('steel',) or k in ('c_cop',) else (6 if not S.get('big') else 10); rn = .105 if s != 'steel' else (.13 if not S.get('big') else .22); hx = 6 if not lite else 4
        if not S.get('cap') and s != 'plate':
            for i in range(nb):
                a = (i + .5) * 2 * math.pi / nb; cy, cz = rn * math.cos(a), rn * math.sin(a); x0 = f(np.array([rn]))[0]; th = np.arange(hx + 1) / hx * 2 * np.pi
                for r_, x1, x2, col in ((.026, -.004, .002, np.array(c) * .25), (.015, .0, .020, (150, 152, 155) if max(c) > 60 or s == 'steel' else (60, 61, 63))):
                    P = np.r_[np.c_[np.full(hx, x0 + x1), cy + r_ * np.cos(th[:-1]), cz + r_ * np.sin(th[:-1])], np.c_[np.full(hx, x0 + x2), cy + r_ * .86 * np.cos(th[:-1]), cz + r_ * .86 * np.sin(th[:-1])], [[x0 + x2, cy, cz]]]; T = [t for j in range(hx) for t in ((j, (j + 1) % hx, hx + j), ((j + 1) % hx, hx + (j + 1) % hx, hx + j), (hx + j, hx + (j + 1) % hx, 2 * hx))]; b.add(P, T, col, lambda C, cy=cy, cz=cz: np.c_[np.full(len(C), .03), C[:, 1] - cy, C[:, 2] - cz], False)
        rc = .062 if not S.get('cap') else (.20 if k == 'c_cop' else .30); xc = f(np.array([0.]))[0]; hgt = .014 if not S.get('cap') else .05; cc = (30, 31, 33) if not S.get('cap') else CHR
        if S.get('big'): rc, hgt, cc = .15, .10, STE
        b.lathe([(xc - .02, rc), (xc + hgt * .7, rc * .97), (xc + hgt, rc * .82), (xc + hgt * 1.12, rc * .4), (xc + hgt * 1.15, 0)], 20 if not lite else 12, cc, crease=.95); fix_out(b, 1)
    else: rc = rr * .66; xc = f(np.array([0.]))[0]; b.lathe([(xc - .03, rc), (xc + .02, rc * .97), (xc + .07, rc * .75), (xc + .10, rc * .45), (xc + .11, 0)], 28 if not lite else 16, CHR, crease=9); fix_out(b, 1)
    # tyre: bead, sidewall with its bulge, shoulder, tread
    pr = [(hw * .70, rr - .012), (hw * .90, rr + .006), (hw * .975, rr + .05), (hw * 1.0, rr + (1 - rr) * .42), (hw * .985, rr + (1 - rr) * .68), (hw * .93, .962), (hw * .83, .988), (hw * .62, .9985), (0, 1.0)]
    if lite: pr = [pr[i] for i in (0, 1, 3, 4, 5, 6, 8)]
    pr = pr + [(-x, r) for x, r in pr[::-1][1:]]; t.lathe(pr, 48 if not lite else 26, (255, 255, 255), crease=9); P, N, C, T = t.L[-1]
    if (N * P * [0, 1, 1]).sum() < 0: t.L[-1] = (P, -N, C, T[:, ::-1])
    b.L = [(P, N, C, np.asarray(T)) for P, N, C, T in b.L]
    for q in (b, t): q.L = q.L
    for m in list(G.M):
        if m.name.startswith('wheel'): G.drop(m, np.ones(len(m.T), bool))
    G.M = [m for m in G.M if not m.name.startswith('wheel')]
    b.put(G, 'wheel_alloy', mat('rim', .30, .62)); t.L = [(P, N, C, T) for P, N, C, T in t.L]; P, N, C, T = t.L[0]; G.add('wheel_tyreRubber', dict(name='Rubber', pbrMetallicRoughness=dict(baseColorFactor=[.022, .0215, .021, 1], roughnessFactor=.82, metallicFactor=0), doubleSided=True), P, N, None, None, T)
    if not lite and s not in ('steel', 'dome', 'plate'):   # calipers: they stay where they are while the wheel turns
        q = Bag(); rd = rr * .80; col = (150, 16, 14) if S.get('cal') else (52, 53, 55)
        for nm, w in E['wheels'].items():
            sd = 1 if w[0] > 0 else -1; e = 1 if nm[0] == 'f' else -1; a = np.linspace(-.42, .42, 7) + math.pi / 2 * (1 if e > 0 else -1) * -1; r0, r1 = rd * .66, rd * 1.05; xx = [-hw * .05 - .05, -hw * .05 + .03, -hw * .05 + .055]; ring = []
            for x, i in ((xx[0], 0), (xx[1], 0), (xx[2], .02)): ring.append(np.c_[np.full(14, x), np.r_[(r1 - i) * np.cos(a), (r0 + i) * np.cos(a[::-1])], np.r_[(r1 - i) * np.sin(a), (r0 + i) * np.sin(a[::-1])]])
            P = np.concatenate(ring); T = [t for l in range(2) for j in range(14) for t in ((l * 14 + j, l * 14 + (j + 1) % 14, l * 14 + 14 + j), (l * 14 + (j + 1) % 14, l * 14 + 14 + (j + 1) % 14, l * 14 + 14 + j))] + [t for j in range(6) for t in ((28 + j, 29 + j, 41 - j), (29 + j, 40 - j, 41 - j))]; P = P * [sd, 1, 1] * R + [w[0], R, w[2]]; c0 = P.mean(0) - [sd * .03, 0, 0]; q.add(P, T, col, lambda C, c0=c0: C - c0, False)
        q.put(G, 'body_caliper', dict(mat('caliper', .42, .1)))
    print('   wheels', k + ('_l' if lite else ''), sum(len(x[3]) for x in b.L), len(t.L[0][3]))
def fix_out(b, k):
    for i in range(len(b.L) - k, len(b.L)):
        P, N, C, T = b.L[i]
        if (N * (P * [0, 1, 1] + [.3, 0, 0])).sum() < 0: b.L[i] = (P, -N, C, T[:, ::-1])
