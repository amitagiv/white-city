# v148: the street cat of White City -> src/ext/catgeo.js      python3 tools/models/cat.py     needs numpy scipy scikit-image fast-simplification
# One smooth implicit body (round cones along a real cat skeleton: scapula, elbow, wrist, hip, knee, hock; deep chest, tucked belly, haunch muscles),
# meshed, decimated, normals from the gradient, 21 bones with distance weights. Metres, +z nose, +y up, +x left, standing, shoulder height 0.25 m.
import numpy as np, base64, json, os
from skimage.measure import marching_cubes
import fast_simplification
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__))
def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def cone(p, a, b, ra, rb, s=(1, 1, 1)):                     # round cone, s = squash (x,y,z) round the segment
    s = np.array(s); q = p / s; a = np.array(a) / s; b = np.array(b) / s; d = b - a; t = np.clip(((q - a) @ d) / (d @ d + 1e-9), 0, 1)
    return (np.linalg.norm(q - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)) * s.min()
def ell(p, c, r):
    r = np.array(r); q = (p - np.array(c)) / r; k = np.linalg.norm(q, axis=-1); return (k - 1) * r.min() * np.where(k > 1, 1, 1)
def body(P):
    p = P.copy(); p[..., 0] = np.abs(p[..., 0])             # mirror
    d = cone(p, (0, .213, -.125), (0, .206, -.02), .050, .049, (.88, 1.04, 1))        # loin / belly
    d = smin(d, cone(p, (0, .206, -.01), (0, .200, .095), .049, .057, (.84, 1.10, 1)), .03)   # rib cage, deep and narrow
    d = smin(d, ell(p, (0, .208, -.145), (.044, .050, .046)), .03)                    # rump
    d = smin(d, cone(p, (0, .205, .115), (0, .272, .188), .045, .034, (.95, 1, 1)), .035)      # neck
    d = smin(d, ell(p, (.030, .205, .108), (.021, .042, .034)), .02)                  # shoulder
    d = smin(d, cone(p, (.036, .190, .112), (.038, .122, .100), .023, .0165), .022)   # upper arm
    d = smin(d, cone(p, (.038, .122, .100), (.036, .036, .115), .0155, .0100), .010)  # forearm
    d = smin(d, cone(p, (.036, .036, .115), (.036, .016, .128), .0105, .0125), .010)
    d = smin(d, ell(p, (.036, .0125, .136), (.0155, .0125, .021)), .008)              # front paw
    d = smin(d, cone(p, (.030, .200, -.128), (.043, .142, -.092), .040, .026, (.72, 1, 1)), .022) # thigh
    d = smin(d, cone(p, (.043, .140, -.094), (.040, .074, -.160), .0215, .0100), .016) # shin
    d = smin(d, cone(p, (.040, .072, -.163), (.040, .018, -.143), .0095, .0105), .009) # metatarsus
    d = smin(d, ell(p, (.040, .0125, -.132), (.0150, .0125, .0215)), .008)            # hind paw
    for x in (.0075, -.0002, -.0077):                                                    # toes
        for z, X in ((.151, .036), (-.1165, .040)): d = smin(d, ell(p, (X + x, .0095, z - abs(x) * .35), (.0052, .0088, .0078)), .003)
    d = smin(d, cone(p, (0, .228, -.165), (0, .222, -.245), .0165, .0120), .022)      # tail
    d = smin(d, cone(p, (0, .222, -.245), (0, .218, -.440), .0120, .0098), .008)
    # head: round skull, broad cheeks, short muzzle with two whisker pads, small chin
    d = smin(d, ell(p, (0, .298, .213), (.0390, .0345, .0400)), .022)
    d = smin(d, ell(p, (.021, .286, .222), (.0200, .0200, .0230)), .014)
    d = smin(d, cone(p, (0, .303, .240), (0, .290, .2615), .0125, .0075), .013)       # nose bridge
    d = smin(d, ell(p, (.0078, .2805, .2570), (.0112, .0090, .0125)), .006)           # whisker pads
    d = smin(d, ell(p, (0, .2715, .2520), (.0095, .0070, .0105)), .006)               # chin
    d = -smin(-d, ell(p, (.0185, .2995, .2535), (.0118, .0098, .0100)), .005)         # eye sockets
    # ears: a cone with a hollow front
    a, b = np.array((.0235, .318, .208)), np.array((.0345, .3640, .2050)); t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); q = p - a - t[..., None] * (b - a)
    w = .0185 * (1 - t) ** .8 + .0012; e = np.sqrt((q[..., 0] / 1.) ** 2 + (q[..., 2] / .62) ** 2 + q[..., 1] ** 2) - w
    qi = q - np.array((.002, 0, .0085)); wi = .0150 * (1 - t) ** .9; ei = np.sqrt(qi[..., 0] ** 2 + (qi[..., 2] / .72) ** 2 + qi[..., 1] ** 2) - wi
    e = np.maximum(e * .62, np.where((t > .06) & (t < .97), -ei * .72, -1)); d = smin(d, e, .007)
    return d
J = {}                                                       # bones: name, parent, pivot, segment end
def B(n, par, a, b): J[n] = (par, np.array(a, float), np.array(b, float))
B('hip', None, (0, .213, -.125), (0, .211, -.06)); B('spine', 'hip', (0, .211, -.045), (0, .206, .03)); B('chest', 'spine', (0, .206, .045), (0, .205, .115))
B('neck', 'chest', (0, .218, .130), (0, .272, .186)); B('head', 'neck', (0, .280, .196), (0, .292, .250))
for i in range(4): B('t%d' % i, 'hip' if i == 0 else 't%d' % (i - 1), (0, .227 - i * .003, -.170 - i * .068), (0, .224 - i * .003, -.234 - i * .068))
for s, x in (('l', 1), ('r', -1)):
    B('fu' + s, 'chest', (x * .034, .200, .112), (x * .038, .126, .100)); B('fl' + s, 'fu' + s, (x * .038, .122, .100), (x * .036, .040, .114)); B('fp' + s, 'fl' + s, (x * .036, .032, .116), (x * .036, .012, .140))
    B('hu' + s, 'hip', (x * .030, .200, -.128), (x * .043, .146, -.095)); B('hl' + s, 'hu' + s, (x * .043, .140, -.092), (x * .040, .078, -.158)); B('hp' + s, 'hl' + s, (x * .040, .072, -.163), (x * .040, .012, -.130))
NM = list(J)
def grad(P, h=4e-4):
    g = np.stack([body(P + np.eye(3)[i] * h) - body(P - np.eye(3)[i] * h) for i in range(3)], -1); return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
def weights(V):
    D = np.zeros((len(V), len(NM)))
    rad = dict(hip=.045, spine=.046, chest=.050, neck=.036, head=.036, fu=.020, fl=.012, fp=.012, hu=.028, hl=.014, hp=.010)
    for i, n in enumerate(NM):
        a, b = J[n][1:]; d = b - a; t = np.clip(((V - a) @ d) / (d @ d), 0, 1); q = np.linalg.norm(V - a - t[:, None] * d, axis=1); r = .011 if n[0] == 't' and n[1].isdigit() else rad.get(n, rad.get(n[:2], .02)); q = np.maximum(q - r, 0) + .1 * q
        if n[-1] in 'lr' and n[:2] in ('fu', 'fl', 'fp', 'hu', 'hl', 'hp'): q = q + np.where(V[:, 0] * (1 if n[-1] == 'l' else -1) < .004, .06, 0)
        if n == 'head': q = q + np.where(V[:, 1] < .262, (.262 - V[:, 1]) * 2, 0); q = np.where((V[:, 2] > .215) | (V[:, 1] > .312), 0, q)
        D[:, i] = q
    W = np.exp(-(D / .0075)); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); return o, w
def pack(V, N, T, R):                                           # R = region 0 fur, 1 eye, 2 whisker
    o, w = weights(V); w = np.round(w * 255).astype(int); w[:, 0] += 255 - w.sum(1)
    if (R > 0).any(): o[R > 0] = [NM.index('head'), 0, 0, 0]; w[R > 0] = [255, 0, 0, 0]
    e = lambda a, t: base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
    return dict(p=e(np.round(V * 60000), '<i2'), n=e(np.round(np.c_[N, R * .25] * 127), 'i1'), b=e(o, 'u1'), w=e(w, 'u1'), i=e(T, '<u2'))
def ball(c, r, nu, nv):                                          # front half sphere, +z
    V = []; T = []
    for i in range(nv + 1):
        for j in range(nu): a = i / nv * np.pi * .52; b = j / nu * 2 * np.pi; V.append((np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)))
    for i in range(nv):
        for j in range(nu): a, b = i * nu + j, i * nu + (j + 1) % nu; T += [(a, a + nu, b), (b, a + nu, b + nu)]
    V = np.array(V); return V * r + c, V, np.array(T)
if __name__ == '__main__':
    h = .0019; lo, hi = np.array((-.085, -.004, -.460)), np.array((.085, .384, .282)); n = ((hi - lo) / h).astype(int)
    g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1).astype(np.float32); f = np.concatenate([body(c) for c in np.array_split(g, 12)])
    V, T, _, _ = marching_cubes(f, 0, spacing=(h,) * 3); V = V + lo; print('mesh', len(T), 'bbox', V.min(0).round(3), V.max(0).round(3)); out = dict(bones=[[k, NM.index(v[0]) if v[0] else -1, *v[1].round(4).tolist()] for k, v in J.items()])
    for key, tgt in (('hi', 7000), ('lo', 1500)):
        v, t = fast_simplification.simplify(V.astype(np.float32), T.astype(np.int32), target_count=tgt, agg=3); v = v.astype(float)
        for _ in range(3): v -= grad(v) * np.clip(body(v), -.0012, .0012)[:, None]
        N = grad(v); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = np.where(((fn * N[t].sum(1)).sum(1) < 0)[:, None], t[:, ::-1], t); R = np.zeros(len(v)); P = [(v, N, t, R)]
        for x in (1, -1):
            e = ball(np.array((x * .0182, .2995, .2420)), .0096, 14 if key == 'hi' else 8, 5 if key == 'hi' else 3); a = x * .32; ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); q = (e[1] @ ry.T); P.append((np.array((x * .0182, .2995, .2420)) + q * .0096, q, e[2], np.ones(len(q))))
            if key == 'hi':
                for k in range(5):
                    a = np.array((x * .0125, .2800 + (k - 2) * .0022, .2640)); dr = np.array((x * .92, (k - 2) * .13 + .02, .28 - .12 * k * .5)); dr /= np.linalg.norm(dr); b = a + dr * (.052 - abs(k - 2) * .005); up = np.array((0, .00042, 0)); w = np.array([a - up, a + up, b]); P.append((w, np.tile((0, 1., 0), (3, 1)), np.array([(0, 1, 2), (0, 2, 1)]), np.full(3, 2.)))
        vv, nn, tt, rr, c = [], [], [], [], 0
        for a, b, t_, r in P: vv.append(a); nn.append(b); tt.append(t_ + c); rr.append(r); c += len(a)
        out[key] = pack(np.concatenate(vv), np.concatenate(nn), np.concatenate(tt), np.concatenate(rr)); print(key, c, 'verts', sum(map(len, tt)), 'tris')
    s = '/* generated by tools/models/cat.py: own work, see src/cats.js */\nconst CATG=' + json.dumps(out, separators=(',', ':')) + ';\n'; open(os.path.join(HERE, '..', '..', 'src', 'ext', 'catgeo.js'), 'w').write(s); print(len(s) // 1024, 'KB')
