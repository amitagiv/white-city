"""What you see when a car is opened: door edges and frames with rubber seals, hinges and latches, the inside of the bonnet and an engine bay (or a front boot),
   the boot with carpet and tools. -> cp_<name>.glb (+ _l for phones), loaded by the game only when somebody opens that car.  Own work, CC0.
   python3 tools/models/carinner.py [names]   (runs carparts.py for the car too)"""
import sys, os, math, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import carparts as cp
EV = ('c_tesla', 'il_ev'); NOBAY = ()
MAT = dict(paint=dict(name='paint', pbrMetallicRoughness=dict(roughnessFactor=.3, metallicFactor=0)), inn=dict(name='inn', pbrMetallicRoughness=dict(roughnessFactor=.75, metallicFactor=0)), met=dict(name='met', pbrMetallicRoughness=dict(roughnessFactor=.38, metallicFactor=.7)))
RUB, PLA, DRK, CAR_, ALU, STL, WHT, YEL, RED, BLU, ORG = (14, 14, 15), (32, 33, 35), (20, 20, 22), (38, 38, 41), (150, 153, 157), (110, 112, 116), (205, 207, 205), (225, 180, 20), (170, 26, 22), (30, 70, 160), (225, 95, 15)
def inset(F, c, d):
    """outline points moved inwards by d along the outline's own normal"""
    n = np.roll(c, -1, 0) - np.roll(c, 1, 0); n = np.c_[n[:, 1], -n[:, 0]]; n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; n = np.c_[sm(n[:, 0]), sm(n[:, 1])]; q = c + n * .02; P = np.zeros((len(c), 3)); P[:, F.ax] = q; P0 = np.zeros((len(c), 3)); P0[:, F.ax] = c; n = n * (-1 if (F(P) - F(P0)).sum() > 0 else 1); return c + n * d
def sm(v, closed=True, s=1.6):
    from scipy.ndimage import gaussian_filter1d, median_filter
    v = np.asarray(v, float); m = 'wrap' if closed else 'nearest'; return gaussian_filter1d(median_filter(v, 5, mode=m), s, mode=m)
class B:
    def __init__(s): s.b = {}
    def add(s, part, mat, P, T, col=(255, 255, 255), N=None):
        P = np.asarray(P, float); T = np.asarray(T, int)
        if N is None:   # flat shading
            P = P[T].reshape(-1, 3); T = np.arange(len(P)).reshape(-1, 3); n = np.cross(P[1::3] - P[::3], P[2::3] - P[::3]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; N = np.repeat(n, 3, 0)
        q = s.b.setdefault((part, mat), [[], [], [], [], 0]); q[0].append(P); q[1].append(N); q[2].append(np.tile([[*col, 255]], (len(P), 1))); q[3].append(T + q[4]); q[4] += len(P)
    def loft(s, part, mat, R, col, out=None, closed=True, smooth=True):
        """rings of equal length -> surface; out(P) = direction the surface should face"""
        R = np.asarray(R, float); r, n = R.shape[:2]; P = R.reshape(-1, 3); i = np.arange(n if closed else n - 1); j = (i + 1) % n; T = np.concatenate([np.r_[np.c_[a * n + i, a * n + j, (a + 1) * n + i], np.c_[a * n + j, (a + 1) * n + j, (a + 1) * n + i]] for a in range(r - 1)])
        f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); C = P[T].mean(1)
        if out is not None and (f * out(C)).sum() < 0: T = T[:, ::-1]; f = -f
        if not smooth: return s.add(part, mat, P, T, col)
        N = np.zeros_like(P); [np.add.at(N, T[:, k], f) for k in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; s.add(part, mat, P, T, col, N)
    def box(s, part, mat, c, d, col, bev=.006, rot=None):
        """box with bevelled edges; rot = (axis, angle)"""
        c = np.array(c, float); h = np.array(d, float) / 2; b = min(bev, h.min() * .45); S_ = [(x, y) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; o = []
        for y, k in ((-h[1], b), (-h[1] + b, 0), (h[1] - b, 0), (h[1], b)):
            x, z = h[0] - k, h[2] - k; e = b; o.append([(-x + e, y, -z), (x - e, y, -z), (x, y, -z + e), (x, y, z - e), (x - e, y, z), (-x + e, y, z), (-x, y, z - e), (-x, y, -z + e)])
        R = np.array(o); P = R.reshape(-1, 3); T = []
        for a in range(3):
            for i in range(8): j = (i + 1) % 8; T += [(a * 8 + i, (a + 1) * 8 + i, a * 8 + j), (a * 8 + j, (a + 1) * 8 + i, (a + 1) * 8 + j)]
        T += [(24, 24 + i + 1, 24 + i)[::1] for i in range(1, 7)] + [(0, i, i + 1) for i in range(1, 7)]; T = np.array(T); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); w = (f * P[T].mean(1)).sum(1) < 0; T[w] = T[w][:, ::-1]
        if rot: a, t = rot; u = 'xyz'.index(a); i, j = [(1, 2), (2, 0), (0, 1)][u]; Q = P.copy(); P[:, i] = Q[:, i] * math.cos(t) - Q[:, j] * math.sin(t); P[:, j] = Q[:, i] * math.sin(t) + Q[:, j] * math.cos(t)
        s.add(part, mat, P + c, T, col)
    def cyl(s, part, mat, c, r, h, col, ax='y', k=14, r1=None):
        u = 'xyz'.index(ax); i, j = (u + 1) % 3, (u + 2) % 3; a = np.arange(k) * 2 * math.pi / k; r1 = r if r1 is None else r1; b = min(.004, r * .3); R = []
        for q, y in ((0, 0), (r - b, 0), (r, b), (r1, h - b), (max(r1 - b, 1e-4), h), (0, h)): p = np.zeros((k, 3)); p[:, i] = q * np.cos(a); p[:, j] = q * np.sin(a); p[:, u] = y; R.append(p + np.array(c))
        m = np.array(c, float); m[u] += h / 2; s.loft(part, mat, R, col, lambda P: P - m, smooth=k > 8)
    def hose(s, part, mat, pts, r, col, k=8, n=18):
        P = np.array(pts, float); t = np.linspace(0, len(P) - 1.0001, n); i = t.astype(int); u = (t - i)[:, None]; g = lambda o: P[np.clip(i + o, 0, len(P) - 1)]; C = .5 * (2 * g(0) + (g(1) - g(-1)) * u + (2 * g(-1) - 5 * g(0) + 4 * g(1) - g(2)) * u ** 2 + (3 * g(0) - g(-1) - 3 * g(1) + g(2)) * u ** 3)
        d = np.gradient(C, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; q = np.cross(d, [.13, .3, .94]); q /= np.linalg.norm(q, axis=1)[:, None]; w = np.cross(d, q); a = np.arange(k) * 2 * math.pi / k; R = [C[x] + r * (np.cos(a)[:, None] * q[x] + np.sin(a)[:, None] * w[x]) for x in range(n)]; m = np.repeat(C[:-1], 0, 0)
        R = np.array(R); P_ = R.reshape(-1, 3); N = (R - C[:, None]).reshape(-1, 3) / r; e = np.arange(k); f = (e + 1) % k; T = np.concatenate([np.r_[np.c_[x * k + e, x * k + f, (x + 1) * k + e], np.c_[x * k + f, (x + 1) * k + f, (x + 1) * k + e]] for x in range(n - 1)]); z = np.cross(P_[T[:, 1]] - P_[T[:, 0]], P_[T[:, 2]] - P_[T[:, 0]]); T = T[:, ::-1] if (z * N[T].mean(1)).sum() < 0 else T; s.add(part, mat, P_, T, col, N)
    def fill(s, part, mat, F, g, col, off=0., h=.04, up=1, holes=None):
        """sheet inside the outline F (grid of step h with the border on the outline)"""
        from scipy.spatial import Delaunay
        c = F.contour(h, off); lo, hi = c.min(0), c.max(0); X, Y = np.meshgrid(np.arange(lo[0] + h / 2, hi[0], h), np.arange(lo[1] + h / 2, hi[1], h)); q = np.c_[X.ravel(), Y.ravel()]; z = np.zeros((len(q), 3)); z[:, F.ax] = q; q = q[F(z) < off - h * .45]; A = np.vstack([c, q]); T = Delaunay(A).simplices; m = A[T].mean(1); z = np.zeros((len(m), 3)); z[:, F.ax] = m; T = T[F(z) < off + .001]; P = g(A)
        f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); d = [i for i in range(3) if i not in F.ax][0]; w = f[:, d] * up < 0; T[w] = T[w][:, ::-1]; f[w] = -f[w]; N = np.zeros_like(P); [np.add.at(N, T[:, i], f) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; s.add(part, mat, P, T, col, N)
def build(k, lite, O, G, SX, SY, HG):
    b = B(); S = cp.SPEC.get(k, {}); E = G.j['extras']; W = E['wheels']; zf, zr = W['fl'][2], W['rl'][2]; st = .03 if not lite else .06; bb = E['bb']; tall = bb[4] > 1.6
    def side(sg, dz=0): return lambda c, d: np.c_[sg * (SX(c[:, 0], c[:, 1]) - d), c[:, 1], c[:, 0]]
    for nm, (sg, F) in O.items():
        if nm == 'fuel':   # v185: the hollow behind the flap with its cap (or charge port), and the inside of the flap
            X = lambda c, d: np.c_[sg * (SX(c[:, 0], c[:, 1]) - d), c[:, 1], c[:, 0]]; c0 = F.contour(.012 if not lite else .025); mid = (c0.min(0) + c0.max(0)) / 2; q = lambda o: mid + (c0 - mid) * (1 + o / .075); rad = lambda P: np.c_[P[:, 0] * 0, P[:, 1] - mid[1], P[:, 2] - mid[0]]; face = lambda P: np.tile([[sg, 0, 0]], (len(P), 1)); x0 = float(SX(mid[0], mid[1])); ax = np.array([sg, 0, 0.])
            b.loft('shell', 'paint', [X(q(.003), .001), X(q(.003), .012), X(q(-.004), .016)], (245,) * 3, lambda P: -rad(P)); flat = lambda c, d: np.c_[np.full(len(c), sg * (x0 - d)), c[:, 1], c[:, 0]]; b.loft('shell', 'inn', [X(q(-.004), .016), flat(q(-.012), .055), flat(q(-.03), .06), flat(q(-.0749), .06)], DRK, lambda P: -rad(P) + ax * .02)
            b.loft('fuel', 'paint', [X(q(-.001), .001), X(q(-.001), .012)], (255,) * 3, rad); b.loft('fuel', 'inn', [X(q(-.002), .013), X(q(-.03), .015), X(q(-.0749), .015)], PLA, lambda P: -face(P)); z, y = mid
            cy = lambda dz, dy, d, r, h, col, m='inn', kk=16: b.cyl('shell', m, (sg * (x0 - d) - (h if sg < 0 else 0), y + dy, z + dz), r, h, col, 'x', kk if not lite else 9)
            if k in cp.EV:   # combined charging port: round AC part, two big DC pins under it
                cy(0, .022, .058, .036, .018, (26, 27, 29)); cy(0, .022, .042, .031, .003, (8, 8, 9)); [cy(.017 * math.cos(a), .022 + .017 * math.sin(a), .040, .0052, .004, ALU, 'met', 8) for a in (0, 1.05, 2.1, math.pi, 4.2, 5.24)]; cy(0, .022, .040, .0052, .004, ALU, 'met', 8); b.box('shell', 'inn', (sg * (x0 - .05), y - .034, z), (.02, .032, .068), (26, 27, 29), .012); [cy(e * .017, -.034, .042, .010, .005, STL, 'met', 10) for e in (-1, 1)]; b.box('shell', 'inn', (sg * (x0 - .05), y + .055, z), (.006, .006, .06), (90, 220, 130), .002)
            else:
                cy(0, 0, .058, .046, .012, (24, 25, 27)); cy(0, 0, .046, .041, .020, (16, 16, 18)); b.box('shell', 'inn', (sg * (x0 - .020), y, z), (.012, .018, .066), (30, 31, 33), .005, ('x', .5)); b.box('shell', 'inn', (sg * (x0 - .0245), y - .0, z), (.003, .008, .036), (225, 180, 20) if sum(map(ord, k)) % 3 == 0 else (60, 160, 80), .001, ('x', .5)); b.hose('fuel', 'inn', [(sg * (x0 - .018), y - .03, z + .05), (sg * (x0 - .03), y - .055, z + .03), (sg * (x0 - .04), y - .04, z + .01)], .003, DRK, 5, 8)
                b.box('fuel', 'inn', (sg * (x0 - .0165), y + .02, z - .01), (.002, .034, .05), WHT, .0008); b.box('fuel', 'inn', (sg * (x0 - .0178), y + .02, z - .01), (.002, .008, .034), DRK, .0008)
            z1 = c0[:, 0].max(); b.hose('fuel', 'met', [(sg * (x0 - .016), y, z1 - .03), (sg * (x0 - .03), y, z1 - .012), (sg * (x0 - .012), y, z1 + .002)], .007, STL, 6, 8); b.box('fuel', 'met', (sg * (x0 - .02), y, c0[:, 0].min() + .012), (.012, .02, .006), ALU, .002); continue
        out = lambda P, c0=None: None
        if sg:
            X = side(sg); lo, hi = F.contour(.03).min(0), F.contour(.03).max(0); mid = (lo + hi) / 2; belt = lo[1] + (hi[1] - lo[1]) * .56; rad = lambda P: np.c_[P[:, 0] * 0, P[:, 1] - mid[1], P[:, 2] - mid[0]]
            deep = lambda c, d: np.where(c[:, 1] > belt, np.minimum(d, .055), d); a, e, i2 = F.contour(st, -.006), F.contour(st, .004), None
            Xi = lambda c, d: X(c + (mid - c) / (np.linalg.norm(mid - c, axis=1)[:, None]) * .02, d)[:, :1]   # the skin is read a little inside the outline
            def Xs(c):   # beside a wheel arch the skin falls away: read it further inside there
                x0 = np.abs(Xi(c, 0))[:, 0]; x1 = SX(*(c + (mid - c) / np.linalg.norm(mid - c, axis=1)[:, None] * .08).T); return sm(np.where(x0 < x1 - .04, x1 - .01, x0))
            ring = lambda c, d: np.c_[sg * (Xs(c) - d), c[:, 1], c[:, 0]]
            b.loft(nm, 'paint', [ring(a, .004), ring(a, deep(a, .05)), ring(a, deep(a, .095))], (255,) * 3, rad); n = len(a); q = inset(F, a, .03); b.loft(nm, 'paint', [ring(a, deep(a, .095)), ring(q, deep(q, .10))], (235,) * 3, lambda P: np.tile([[-sg, 0, 0]], (len(P), 1)))
            b.loft('shell', 'paint', [ring(e, .012), ring(e, deep(e, .06) + .005), ring(e, deep(e, .13) + .01)], (255,) * 3, lambda P: -rad(P)); q = inset(F, e, .034)
            b.loft('shell', 'inn', [ring(e, deep(e, .115) + .008), ring((e * .55 + q * .45), deep(e, .108) + .008), ring((e * .35 + q * .65), deep(e, .125) + .01), ring(e, deep(e, .135) + .012)], RUB, lambda P: np.tile([[sg, 0, 0]], (len(P), 1)))
            if nm in S.get('slide', ()): continue
            zh, zl = hi[0], lo[0]
            for y in (lo[1] + .17, belt - .10):   # hinges on the leading edge, lock on the trailing one
                z = F.contour(.02); z = z[np.abs(z[:, 1] - y) < .03][:, 0]; x = sg * (float(SX(z.max() - .05, y)) - .055); b.box('shell', 'met', (x, y, z.max() - .004), (.045, .07, .012), STL); b.cyl(nm, 'met', (x - sg * .0, y - .045, z.max() - .012), .009, .09, STL, k=8); b.box(nm, 'met', (x, y, z.max() - .02), (.04, .055, .012), STL)
            y = belt - .13; z = F.contour(.02); z = z[np.abs(z[:, 1] - y) < .03][:, 0].min(); x = sg * (float(SX(z + .05, y)) - .055); b.box(nm, 'met', (x, y, z + .006), (.034, .085, .008), ALU); b.box(nm, 'inn', (x, y, z + .003), (.016, .038, .008), DRK); b.box('shell', 'met', (x, y, z - .005), (.04, .07, .006), ALU)
            for q in (-.013, .013): b.box('shell', 'met', (x, y + q, z + .008), (.03, .006, .022), ALU, .002)
        elif nm == 'hood':
            H = lambda c, d: np.c_[c[:, 0], SY(c[:, 0], c[:, 1]) - d, c[:, 1]]; c0 = F.contour(.03); lo, hi = c0.min(0), c0.max(0); mid = (lo + hi) / 2; In = lambda c, d, r=.03: np.c_[c[:, 0], sm(SY(*(c + (mid - c) / np.linalg.norm(mid - c, axis=1)[:, None] * r).T)) - d, c[:, 1]]; rad = lambda P: np.c_[P[:, 0], P[:, 1] * 0, P[:, 2] - mid[1]]
            a, e = F.contour(st, -.004), F.contour(st, .004); b.loft('hood', 'paint', [In(a, .002), In(a, .028)], (255,) * 3, rad); dn = lambda P: np.tile([[0, -1, 0]], (len(P), 1))
            sheet = lambda A: np.c_[A[:, 0], SY(A[:, 0] * .97, mid[1] + (A[:, 1] - mid[1]) * .97) - .028, A[:, 1]]; b.fill('hood', 'paint', F, sheet, (225,) * 3, -.004, .06 if not lite else .11, -1)
            if not lite:   # pressed ribs and the insulation mat with clips
                w, l = hi[0] - lo[0], hi[1] - lo[1]; M = cp.Mask([0, 2], [lo[0], lo[1]], [hi[0], hi[1]]); x1, z1 = w * .33, l * .34; zc = mid[1] - l * .03; M.poly([(-x1, zc - z1), (x1, zc - z1), (x1 * .8, zc + z1), (-x1 * .8, zc + z1)]); M.done(3, .02)
                b.fill('hood', 'inn', M, lambda A: np.c_[A[:, 0], SY(A[:, 0], A[:, 1]) - .042 - .006 * np.cos(A[:, 0] * 45) * np.cos(A[:, 1] * 45), A[:, 1]], CAR_, 0, .035, -1); mc = M.contour(.03); mo = M.contour(.03, .012)[[np.argmin(((M.contour(.03, .012) - v) ** 2).sum(1)) for v in mc]]; b.loft('hood', 'inn', [H(mc, .042), H(mo, .028)], CAR_, dn)
                for x, z in ((-.8, -.8), (0, -.85), (.8, -.8), (-.68, .8), (0, .85), (.68, .8), (-.75, 0), (.75, 0)): p = np.array([[x * x1, zc + z * z1]]); q = H(p, .052)[0]; b.cyl('hood', 'inn', q - [0, .004, 0], .012, .008, PLA, k=10)
                for sx in (-1, 1): p = H(np.array([[sx * w * .43, mid[1] + l * .1], [sx * w * .40, mid[1] - l * .3]]), .03); b.hose('hood', 'paint', [p[0], (p[0] + p[1]) / 2 - [0, .006, 0], p[1]], .014, (215,) * 3, 6, 6)
                q = H(np.array([[0, hi[1] - .06]]), .04)[0]; b.hose('hood', 'met', [q + [-.03, .0, 0], q + [-.028, -.035, 0], q + [.028, -.035, 0], q + [.03, 0, 0]], .005, ALU, 6, 14)
            # the bay: painted gutter, tub, contents
            y0 = max(.30, bb[1] + .15); lip = In(e, .004); b.loft('shell', 'paint', [lip, In(e, .05)], (255,) * 3, lambda P: -rad(P)); c1 = mid + (e - mid) * [.93, .95]; c2 = mid + (e - mid) * [.80 if not tall else .86, .94]
            b.loft('shell', 'paint', [In(e, .05), np.c_[c1[:, 0], In(e, .058)[:, 1], c1[:, 1]]], (225,) * 3, lambda P: np.tile([[0, 1, 0]], (len(P), 1))); b.loft('shell', 'inn', [np.c_[c1[:, 0], In(e, .058)[:, 1], c1[:, 1]], np.c_[c2[:, 0], In(e, .20)[:, 1].clip(y0 + .02), c2[:, 1]], np.c_[c2[:, 0], c2[:, 0] * 0 + y0, c2[:, 1]]], (26, 27, 29), lambda P: -rad(P))
            b.fill('shell', 'inn', F, lambda A: np.c_[mid[0] + (A[:, 0] - mid[0]) * .82, A[:, 0] * 0 + y0, mid[1] + (A[:, 1] - mid[1]) * .95], (16, 16, 17), .004, .12, 1); b.loft('shell', 'inn', [In(e, .046) * [.975, 1, 1], In(e, .036) * [.965, 1, 1], In(e, .05) * [.95, 1, 1]], RUB, lambda P: np.tile([[0, 1, 0]], (len(P), 1)))
            bay(b, k, lambda x, z: float(SY(x, z)) - .075, lo[0] * .80, hi[0] * .80, lo[1] + .03, hi[1] - .03, y0, lite, k in EV)
        else:   # boot or tailgate: edge, inner trim, frame with seal
            b0 = float(np.percentile(-G.back(*F.contour(.03).T), 15)); bk = lambda x, y: np.minimum(-G.back(x, y), b0 + S.get('bclip', .6)); c0 = F.contour(.03); lo, hi = c0.min(0), c0.max(0); mid = (lo + hi) / 2; rad = lambda P: np.c_[P[:, 0] - mid[0], P[:, 1] - mid[1], P[:, 2] * 0]; In = lambda c, d, r=.03: np.c_[c[:, 0], c[:, 1], sm(bk(*(c + (mid - c) / np.linalg.norm(mid - c, axis=1)[:, None] * r).T), not sed) + d]
            sed = bool(S.get('sedan')); a, e = F.contour(st, -.005), F.contour(st, .005); lid = G.bz if sed else None; t = .05
            if sed:   # the lid turns over the edge: only the upright part gets an edge from the back, the top part from above
                top = hi[1] - .045; a, e = a[a[:, 1] < top], e[e[:, 1] < top]
                x0, x1, z0, z1 = lo[0], hi[0], float(bk(0, top)) + .03, G.bz; xs = np.linspace(x0 + .03, x1 - .03, 13); zs = np.linspace(z0, z1, 8); P = np.array([[x, float(SY(x * .96, z)) - .03, z] for z in zs for x in xs]); T = np.array([t_ for i in range(7) for j in range(12) for t_ in ((i * 13 + j, i * 13 + j + 1, i * 13 + 13 + j), (i * 13 + j + 1, i * 13 + 14 + j, i * 13 + 13 + j))]); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T[:, ::-1] if f[:, 1].sum() > 0 else T; b.add(nm, 'inn', P, T, CAR_)
                for x in (x0, x1): L_ = np.array([[x, float(SY(x * .95, z)) - .006, z] for z in zs]); b.loft('shell', 'paint', [L_, L_ - [0, .06, 0], L_ - [math.copysign(.05, x), .075, 0]], (255,) * 3, lambda P, x=x: np.tile([[-math.copysign(1, x), .3, 0]], (len(P), 1)), False); b.loft('shell', 'inn', [L_ - [math.copysign(.03, x), .062, 0], L_ - [math.copysign(.04, x), .045, 0], L_ - [math.copysign(.05, x), .066, 0]], RUB, lambda P: np.tile([[0, 1, 0]], (len(P), 1)), False)
                for x in (x0 + .05, x1 - .05): b.hose(nm, 'inn', [(x, float(SY(x * .9, z1)) - .05, z1 + .02), (x, float(SY(x * .9, z1)) - .16, z1 - .01), (x, float(SY(x * .9, z1)) - .10, z1 - .12)], .011, DRK, 6, 10)
            cl = not sed; e2 = mid + (e - mid) * 1.012; b.loft(nm, 'paint', [In(a, .002), In(a, t)], (255,) * 3, rad, cl); b.loft('shell', 'paint', [In(e, .008), In(e2, .03), In(e2, .06), In(mid + (e - mid) * .96, .075)], (255,) * 3, lambda P: -rad(P), cl); q = mid + (e - mid) * .955; b.loft('shell', 'inn', [In(q, .078), In(mid + (e - mid) * .94, .058), In(mid + (e - mid) * .92, .08)], RUB, lambda P: np.tile([[0, 0, -1]], (len(P), 1)), cl)
            if S.get('leaf') or nm == 'boot2' or S.get('drop') or sed or 1:
                gl = [c for c in G.L if c.glass and c.c[2] < zr + .1 and F(np.array([c.c]))[0] < -.02 and c.s[0] > .2 and not sed]; y1 = min([c.lo[1] for c in gl] + [hi[1]]) - .02; M = cp.Mask([0, 1], lo, hi); q = c0[c0[:, 1] < y1]
                if len(q) > 6 and y1 - lo[1] > .12: M.poly(mid + (q - mid) * .985); M.done(3); b.fill(nm, 'inn', M, lambda A: np.c_[A[:, 0], A[:, 1], bk(A[:, 0] * .97, mid[1] + (A[:, 1] - mid[1]) * .97) + t], CAR_, 0, .06 if not lite else .12, 1); z = float(bk(mid[0], lo[1] + .07)) + t; b.box(nm, 'met', (mid[0], lo[1] + .05, z), (.07, .035, .012), ALU); b.box(nm, 'inn', (mid[0] + (hi[0] - mid[0]) * .5, lo[1] + .10, z + .006), (.13, .035, .02), DRK)
            z = float(bk(mid[0], lo[1] + .02)) + .05; b.hose('shell', 'met', [(mid[0] - .025, lo[1] - .012, z), (mid[0] - .022, lo[1] + .016, z), (mid[0] + .022, lo[1] + .016, z), (mid[0] + .025, lo[1] - .012, z)], .005, ALU, 6, 12); b.box('shell', 'inn', (mid[0], lo[1] - .012, z + .075), ((hi[0] - lo[0]) * .8, .016, .09), PLA)
            if k == 'c_t2' and nm == 'boot2': bay(b, k, lambda x, z: .82, -.42, .42, bk(0, .66) + .10, bk(0, .66) + .62, .34, lite, False, 1); continue
            if S.get('boottub') and nm == 'boot': tub(b, lo, hi, bk, zr, sed, S['boottub'], SX, lite)
    if getattr(G, 'gl', None):   # the bin hangs on the lid: open the lid and it tips out
        lo, hi = G.gl['lo'], G.gl['hi']; x, w = (lo[0] + hi[0]) / 2, hi[0] - lo[0]; y0, h, z = lo[1], hi[1] - lo[1], hi[2]; col = (46, 47, 50)
        b.box('shell', 'inn', (x, y0 + h / 2, z + .006), (w * .985, h * .97, .004), (7, 7, 8), .001); z += .004 if 'F' in G.gl else -.012; T = lambda c, d, q, bv=.004: b.box('box', 'inn', c, d, q, bv)
        T((x, y0 + .012, z + .07), (w * .90, .008, .14), col); T((x, y0 + h * .33, z + .138), (w * .90, h * .55, .006), col); [T((x + e * w * .45, y0 + h * .33, z + .07), (.006, h * .55, .14), col) for e in (-1, 1)]; T((x, y0 + h / 2, z + .002), (w * .97, h * .94, .006), (58, 59, 62))
        T((x - w * .16, y0 + .024, z + .07), (w * .42, .016, .115), WHT, .002); T((x - w * .16, y0 + .036, z + .068), (w * .40, .008, .108), (38, 74, 140), .003); T((x + w * .25, y0 + .032, z + .07), (w * .26, .032, .06), (92, 58, 36), .014); T((x + w * .25, y0 + .03, z + .115), (w * .20, .03, .02), YEL, .006)
        b.box('box', 'met', (x, y0 + h - .012, z + .012), (.03, .012, .012), ALU, .003)
    return b
def tub(b, lo, hi, bk, zr, sed, q, SX, lite):
    """carpeted luggage space: q = front wall z"""
    y = lo[1] - .015; z0 = float(bk(0, lo[1] + .05)) + .07; z1 = q; x = min(hi[0] + .06, max(hi[0] * .9, float(min(SX(z0 + .25, lo[1] + .1), SX(z0 + .25, hi[1] - .1))) - .09)); h = hi[1] - .06 if sed else min(hi[1] - .05, lo[1] + .42)
    b.tub = (x, y, h, z0, z1)
    b.box('shell', 'inn', (0, y - .02, (z0 + z1) / 2), (2 * x, .03, z1 - z0), CAR_, .01); b.box('shell', 'inn', (0, (y + h) / 2, z1), (2 * x, h - y, .05), (30, 30, 33), .015)
    for s in (-1, 1): b.box('shell', 'inn', (s * x, (y + h) / 2, (z0 + .2 + z1) / 2), (.05, h - y, z1 - z0 - .2), (34, 34, 37), .015); b.box('shell', 'inn', (s * (x - .07), y + .11, zr), (.12, .22, min(.5, z1 - z0)), (34, 34, 37), .05)
    b.box('shell', 'inn', (-x * .45, y + .035, z1 - .10), (.44, .055, .06), RED, .01); b.box('shell', 'inn', (x * .35, y + .06, z1 - .13), (.24, .11, .12), (24, 92, 52), .015); b.box('shell', 'inn', (x * .35, y + .062, z1 - .192), (.07, .02, .003), WHT, .001); b.box('shell', 'inn', (x * .35, y + .062, z1 - .192), (.02, .07, .003), WHT, .001); b.box('shell', 'inn', (0, y, z0 + .12), (.12, .008, .03), PLA)
def bay(b, k, top, x0, x1, z0, z1, y0, lite, ev, back=0):
    """engine bay contents between x0..x1, z0..z1 under top(x, z)"""
    h = lambda x, z: min(top(x, z), top(x, min(z + .1, z1)), top(x, max(z - .1, z0))); w, l = x1 - x0, z1 - z0; zc = (z0 + z1) / 2; A = lambda *a, **q: b.box('shell', 'inn', *a, **q); M = lambda *a, **q: b.box('shell', 'met', *a, **q); C = lambda c, r, hh, col, m='inn', **q: b.cyl('shell', m, c, r, hh, col, **q); H = lambda p, r, col, m='inn': b.hose('shell', m, p, r, col, 6 if lite else 8, 8 if lite else 18); r = sum(map(ord, k)) % 4
    if ev:   # front boot with a carpeted tub, covers round it, 12 V parts
        y = min(h(0, zc), h(0, z1 - .15)) - .02; tx, tz, d = w * .27, l * .27, .30
        for sx in (-1, 1): A((sx * (tx + (w / 2 - tx) / 2), y - .015, zc), (w / 2 - tx, .03, l * .92), PLA, .012); A((sx * tx, y - d / 2, zc), (.02, d, 2 * tz), CAR_)
        for sz in (-1, 1): A((0, y - .015, zc + sz * (tz + (l * .46 - tz) / 2)), (2 * tx, .03, l * .46 - tz), PLA, .012); A((0, y - d / 2, zc + sz * tz), (2 * tx, d, .02), CAR_)
        A((0, y - d, zc), (2 * tx, .02, 2 * tz), CAR_); C((-tx - .16, y, zc + tz), .032, .022, BLU); A((tx + .17, y + .006, zc), (.16, .012, .10), YEL, .003); A((.12, y - d + .05, zc), (.30, .08, .2), (60, 62, 66), .03); H([(-.03, y - d + .1, zc), (.12, y - d + .15, zc), (.27, y - d + .1, zc)], .01, DRK); return
    e = -1 if r % 2 else 1; ew, ed = min(.74, w * .56), min(.52, l * .62); ey = max(y0 + .16, h(0, zc) - .05); ex = e * w * .05
    M((ex, (y0 + ey) / 2 - .06, zc), (ew * .95, ey - y0 - .08, ed * .95), (92, 94, 97), bev=.02); M((ex, ey - .10, zc), (ew, .07, ed), (128, 130, 134), bev=.012)
    if not lite:
        for i in range(8): M((ex - ew * .44 + i * ew * .126, ey - .10, zc + ed / 2 + .006), (.012, .05, .02), (118, 120, 124), bev=.003)
    col = [(30, 31, 33), (150, 30, 26), (36, 38, 42), (52, 56, 62)][r]; A((ex, ey - .035, zc), (ew * .92, .06, ed * .86), (30, 31, 33), .022)   # engine cover with its name plate and ribs
    n = 3 if lite else 7
    for i in range(n): A((ex - ew * .33 + i * ew * .66 / (n - 1), ey - .002, zc - ed * .12), (.014, .010, ed * .46), (44, 45, 48), .004)
    A((ex, ey - .002, zc + ed * .28), (ew * .5, .012, .06), col if r != 2 else ALU, .005); C((ex + ew * .34, ey - .008, zc + ed * .24), .028, .022, YEL if r % 2 else (24, 24, 26)); H([(ex - ew * .44, ey - .12, zc + ed * .5), (ex - ew * .45, ey - .02, zc + ed * .54), (ex - ew * .45, ey + .0, zc + ed * .54)], .004, STL, 'met'); C((ex - ew * .45, ey - .004, zc + ed * .54), .016, .012, YEL, ax='y')
    if back: 
        for s in (-1, 1): C((ex + s * .19, ey - .06, zc - .06), .06, .10, (30, 31, 33)); 
        H([(ex - .19, ey + .03, zc - .06), (ex, ey + .05, zc - .1), (ex + .19, ey + .03, zc - .06)], .03, DRK); return
    P = lambda s, u, v: (s * (abs(x1) - u), z0 + v * l)
    x, z = P(e, .13, .30); y = h(x, z) - .02; A((x, y - .10, z), (.18, .17, .25), (28, 29, 31), .008); A((x, y - .012, z), (.182, .02, .252), (44, 46, 50), .006)   # battery
    for q, c in ((-.085, RED), (.085, DRK)): C((x, y - .004, z + q), .018, .016, c); H([(x, y + .008, z + q), (x - e * .10, y + .0, z + q), (x - e * .20, y - .10, z + q * .5), (x - e * .24, y - .2, z)], .008, c)
    x, z = P(e, .12, .68); y = h(x, z) - .02; A((x, y - .05, z), (.17, .10, .20), PLA, .012); A((x, y + .004, z), (.12, .008, .10), (210, 205, 190), .001)   # fuse box with label
    x, z = P(-e, .16, .62); y = h(x, z) - .015; A((x, y - .08, z), (.25, .13, .24), PLA, .02); [A((x, y - .012, z - .08 + i * .04), (.21, .012, .012), (44, 45, 48), .004) for i in range(5)]; H([(x + e * .10, y - .07, z), (x + e * .2, y - .05, z - .02), (ex - e * ew * .5, ey - .10, zc + .04), (ex - e * ew * .3, ey - .09, zc)], .036, (24, 24, 26))   # air box and its ribbed hose
    x, z = P(-e, .13, .24); y = h(x, z) - .02; A((x, y - .08, z), (.14, .13, .15), (196, 200, 196), .03); A((x, y - .11, z), (.142, .05, .152), (225, 120, 140) if r % 2 else (80, 170, 150), .025); C((x, y - .018, z), .03, .026, DRK); H([(x + e * .07, y - .06, z), (x + e * .16, y - .08, z + .05), (ex, ey - .13, zc + ed * .55)], .012, RUB)   # coolant
    x, z = P(e, .10, .93); y = h(x, z) - .03; C((x, y - .06, z), .026, .06, WHT); C((x, y, z), .030, .016, BLU)   # washer
    x, z = P(1, .12, .07); y = h(x, z) - .02; A((x, y - .04, z), (.07, .06, .10), (220, 214, 190), .012); C((x, y - .012, z), .024, .018, YEL)   # brake fluid
    for s in (-1, 1): x, z = P(s, .10, .46); y = h(x, z); C((x, y - .05, z), .062, .03, STL, 'met', r1=.05); C((x, y - .022, z), .018, .014, ALU, 'met')
    z = z1 - .05; y = min(h(0, z), h(.3, z)) - .02; A((0, y - .02, z), (w * .78, .045, .07), PLA, .01); M((0, y - .16, z - .01), (w * .62, .22, .03), (70, 72, 75), bev=.004); A((.0, y + .004, z), (.09, .012, .05), (225, 170, 30), .003); C((0, y - .15, z - .035), .13, .02, DRK, ax='z')
    H([(ex + .1, ey - .11, zc + ed * .5), (ex + .16, ey - .08, zc + ed * .62), (w * .22, y - .06, z - .03)], .02, RUB); H([(-w * .4, h(-w * .4, z0 + .06) - .03, z0 + .05), (0, h(0, z0 + .06) - .04, z0 + .04), (w * .4, h(w * .4, z0 + .06) - .03, z0 + .05)], .009, DRK); 
    if not lite: H([(ex - ew * .3, ey - .06, zc - ed * .45), (ex, ey - .055, zc - ed * .5), (ex + ew * .4, ey - .07, zc - ed * .4), (e * w * .4, ey - .08, z0 + .2)], .011, DRK); H([(ex + ew * .2, ey - .09, zc - ed * .5), (ex + ew * .1, ey - .04, z0 + .06), (P(1, .12, 0)[0], h(P(1, .12, 0)[0], z0 + .05) - .05, z0 + .05)], .007, STL, 'met')
def clear(f, box):
    """boards of the old model that stand in the modelled luggage space go"""
    x, y, h, z0, z1 = box; G = cp.Glb(f); R = G.j['extras'].get('parts', {}); n = 0
    if not any(m.name == 'int_cab' for m in G.M): return   # the model's own cabin: its seats would go too
    for m in list(G.M):
        if m.name[:4] != 'body' or 'paint' in m.mat or m.name in ('body_black', 'body_plate', 'body_lampx'): continue
        pt = np.zeros(len(m.T), int)
        for p, a, c in R.get(m.name, []): pt[a // 3:(a + c) // 3] = cp.ORDER.index(p)
        m.part = pt; A = m.P[m.T]; wall = lambda A: np.ptp(A[:, :, 1], axis=1) > .02; W = lambda A: (np.abs(A[:, :, 0]).min(1) < x - .03) & (A[:, :, 1].max(1) > y + .03) & (A[:, :, 1].min(1) < h) & (A[:, :, 2].max(1) > z0 + .02) & (A[:, :, 2].min(1) < z1 + .03) & wall(A)
        if not (W(A) & (m.part == 0)).any(): continue
        for g in (lambda P: P[:, 1] - y - .012, lambda P: h - P[:, 1], lambda P: x - .02 - P[:, 0], lambda P: P[:, 0] + x - .02, lambda P: P[:, 2] - z0 - .02, lambda P: z1 + .03 - P[:, 2]): cp.cutmesh(m, W(m.P[m.T]) & (m.part == 0), g, 9.)   # cut along the walls of the space, no torn edges
        A = m.P[m.T]; c = A.mean(1); bad = (m.part == 0) & W(A) & (np.abs(c[:, 0]) < x - .02) & (c[:, 1] > y + .012) & (c[:, 1] < h) & (c[:, 2] > z0 + .02) & (c[:, 2] < z1 + .03)
        if bad.all(): continue
        n += bad.sum(); m.T = m.T[~bad]; pt = m.part[~bad]; o = np.argsort(pt, kind='stable'); m.T = m.T[o]; pt = pt[o]; m.part = pt; m.cut = True
        if m.name in R: R[m.name] = [[cp.ORDER[p], int(np.searchsorted(pt, p)) * 3, int((pt == p).sum()) * 3] for p in np.unique(pt)]
    if n: G.save(f)
    print('  cleared', os.path.basename(f), n)
def save(b, f):
    G = object.__new__(cp.Glb); G.j = dict(asset=dict(version='2.0', generator='carinner.py'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[], accessors=[], bufferViews=[], buffers=[{}], extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], extras={}); G.M = []; G.gone = set(); G.b = b''; n = 0
    for (part, mat), q in b.b.items(): P, N, C, T = (np.concatenate(a) for a in q[:4]); n += len(T); G.add(part + '_' + mat, MAT[mat], P, N, None if mat == 'paint' and 0 else C, None, T)
    return n, G.save(f) // 1024
if __name__ == '__main__':
    for k in sys.argv[1:]:
        O, G, SX, SY, HG = cp.run(k); G.j['extras'].update(hinge=HG)
        for lite in ('', '_l'):
            b = build(k, lite, O, G, SX, SY, HG); print('  inner', k + lite, *save(b, os.path.join(cp.DIR, 'cp_%s%s.glb' % (k, lite))), flush=True)
            q = cp.SPEC[k].get('tubclear') or getattr(b, 'tub', None)
            if q: clear(os.path.join(cp.DIR, 'car_%s%s.glb' % (k, lite)), q)
