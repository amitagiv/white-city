#!/usr/bin/env python3
"""v152: every street of Even Yehuda moved onto the real one. The OpenStreetMap axes run up to 6 m beside the streets of the GovMap 2026 orthophoto
(Survey of Israel; reference only, never shipped) and every street of a class had the same width.

1 a pixel classifier (road or not) learns from the old road surfaces, 2 every 3 m across every road the best interval [left kerb, right kerb] is found
(max likelihood; smooth along the road, one width per road), 3 all road nodes are moved together (least squares: measured offsets, stiff roads, shared
junctions, custom places held still). Output data/raw/govmap/roadfit.json {P: new polylines, w: measured asphalt widths, c: confidence}; roads_apply.py
builds the surfaces from it. Run from the repo root: python3 tools/evenyehuda/gm_roads.py
"""
import sys, math, json, time, collections, multiprocessing as mp
import numpy as np, cv2
from PIL import Image
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve
from sklearn.ensemble import HistGradientBoostingClassifier
Image.MAX_IMAGE_PIXELS = None; T0 = time.time(); say = lambda *a: print(f'{time.time()-T0:5.1f}s', *a, flush=True)
exec(open('tools/evenyehuda/gm_street.py').read().split('DR = {')[0].split('Image.MAX_IMAGE_PIXELS = None')[1])
MB = mask([b[8] if isinstance(b[8][0], list) else [b[8]] for b in D['B']])
DRV = {0, 1, 2, 3, 4, 5, 6, 7, 14, 15}; RD = [(r[0], np.array(dec(r[2]))) for r in D['R']]; RW = D['RW']
gp = lambda P: np.stack(g2p_v(P[..., 0], P[..., 1]), -1)
def g2p_v(x, z):
    lon = LON0 + (x - XC) / KX; lat = np.radians(LAT0 - (z - ZC) / KZ); return ((lon + 180) / 360 * n - X0) * 256, ((1 - np.arcsinh(np.tan(lat)) / math.pi) / 2 * n - Y0) * 256
# ---- 1 classifier
F = []; f32 = A.astype(np.float32); lab = cv2.cvtColor(f32 / 255, cv2.COLOR_RGB2LAB)
F += [lab[..., k] for k in range(3)]
for s in (1.5, 4, 9): b = cv2.GaussianBlur(lab, (0, 0), s); F += [b[..., k] for k in range(3)]
g = lab[..., 0]
for s in (2, 6): m = cv2.GaussianBlur(g, (0, 0), s); F.append(np.sqrt(np.maximum(cv2.GaussianBlur(g * g, (0, 0), s) - m * m, 0)))
F.append(cv2.GaussianBlur(np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)), (0, 0), 3))
axis = np.full((H, W), 255, np.uint8)
for c, P in RD:
    if c in DRV: cv2.polylines(axis, [np.round(gp(P) * 16).astype(np.int32)], False, 0, 1, cv2.LINE_8, 4)
dist = cv2.distanceTransform(axis, cv2.DIST_L2, 5) * MPP; near = dist < 16; say('features', len(F), 'near px', near.sum())
def fit(pos, neg, N=130000):
    rng = np.random.default_rng(1); a = np.flatnonzero(pos); b = np.flatnonzero(neg); a = rng.choice(a, min(N, len(a)), False); b = rng.choice(b, min(N, len(b)), False)
    i = np.r_[a, b]; X = np.stack([q.ravel()[i] for q in F], 1); y = np.r_[np.ones(len(a)), np.zeros(len(b))]
    m = HistGradientBoostingClassifier(max_iter=120, max_leaf_nodes=31, learning_rate=.12, l2_regularization=1.).fit(X, y); idx = np.flatnonzero(near)
    p = np.clip(m.predict_proba(np.stack([q.ravel()[idx] for q in F], 1))[:, 1], .02, .98); L = np.full(H * W, -1.5, np.float32); L[idx] = np.log(p / (1 - p)); say('train acc', round(m.score(X, y), 3))
    L = L.reshape(H, W); L[cv2.erode(MB, np.ones((5, 5), np.uint8)) > 0] = -2.5; return np.clip(L, -2.5, 2.5)
OS = np.arange(-13, 13.01, .25); nO = len(OS); CS = np.arange(-7, 7.01, .5)
def stations(P, st=3.):
    d = np.hypot(*np.diff(P, axis=0).T); s = np.r_[0, np.cumsum(d)]; L = s[-1]; k = max(2, int(round(L / st)) + 1); t = np.linspace(0, L, k)
    q = np.stack([np.interp(t, s, P[:, i]) for i in (0, 1)], 1); e = np.clip(np.searchsorted(s, t, 'right') - 1, 0, len(d) - 1); u = np.diff(P, axis=0) / np.maximum(d, 1e-6)[:, None]
    tg = np.stack([ndimage.gaussian_filter1d(u[e][:, i], 1.2, mode='nearest') for i in (0, 1)], 1); tg /= np.linalg.norm(tg, axis=1)[:, None] + 1e-9
    return t, q, np.stack([-tg[:, 1], tg[:, 0]], 1), s
def track(L, P, w0, fixw=None):
    t, q, nn, s = stations(P); p = gp(q[:, None] + nn[:, None] * OS[None, :, None]); E = ndimage.map_coordinates(L, [p[..., 1], p[..., 0]], order=1, mode='nearest')
    E = ndimage.gaussian_filter1d(E, 2.2, axis=0, mode='nearest'); C = np.c_[np.zeros(len(E)), np.cumsum(E, 1)] * .25; best = None
    ws = np.arange(max(3.5, w0 - 4), w0 + 6.1, .5) if fixw is None else [fixw]
    for w in ws:
        a = np.clip(np.round((CS - w / 2 + 13) / .25).astype(int), 0, nO); b = np.clip(np.round((CS + w / 2 + 13) / .25).astype(int), 0, nO); U = C[:, b] - C[:, a] - .06 * CS ** 2
        V = U.copy(); bk = np.zeros(U.shape, int); tr = 1.1 * np.minimum(np.abs(CS[:, None] - CS[None]) / .5, 6) ** 1.5
        for i in range(1, len(V)): m = V[i - 1][None] - tr; bk[i] = m.argmax(1); V[i] = U[i] + m.max(1)
        j = V[-1].argmax(); v = V[-1][j] / len(V) - .05 * (w - w0) ** 2
        if best is None or v > best[0]:
            o = [j]
            for i in range(len(V) - 1, 0, -1): o.append(bk[i][o[-1]])
            o = np.array(o[::-1]); alt = U.copy(); alt[np.abs(CS[None] - CS[o][:, None]) < 1.6] = -99; cf = np.clip((U[np.arange(len(U)), o] - alt.max(1)) / 4, 0, 1); inside = U[np.arange(len(U)), o] / w
            best = (v, w, CS[o], cf * np.clip(inside / .8, 0, 1))
    return t, nn, best
# places modelled by hand stay where they are (box-frame centre x, z, radius)
HOLD = [(4125, -950, 75), (4290, -925, 62), (3345, -345, 95), (3820, -2840, 170)]
def solve(P0, res):
    ids = {}; V = []; ch = []; dens = []
    for c, P in P0:
        o = []
        for i in range(len(P)):
            k = (round(P[i][0], 1), round(P[i][1], 1))
            if k not in ids: ids[k] = len(V); V.append(P[i])
            if i:
                m = 0 if DENSE else int(np.hypot(*(P[i] - P[i - 1])) // 9)
                for j in range(1, m + 1): o.append(len(V)); V.append(P[i - 1] + (P[i] - P[i - 1]) * j / (m + 1))
            o.append(ids[k])
        ch.append(o)
    V = np.array(V); N = len(V); R_, C_, D_, B_ = [], [], [], []; r = 0
    def eq(cols, vals, b):
        nonlocal r; R_.extend([r] * len(cols)); C_.extend(cols); D_.extend(vals); B_.append(b); r += 1
    for (c, P), o, q in zip(P0, ch, res):
        X = V[o]; d = np.hypot(*np.diff(X, axis=0).T); s = np.r_[0, np.cumsum(d)]
        k = 1. if c in DRV else .35
        for a in range(len(o) - 1):
            for m in (0, 1): eq([o[a] * 2 + m, o[a + 1] * 2 + m], [k * 1.1 / max(1, d[a] / 6), -k * 1.1 / max(1, d[a] / 6)], 0)
        for a in range(1, len(o) - 1):
            for m in (0, 1): eq([o[a - 1] * 2 + m, o[a] * 2 + m, o[a + 1] * 2 + m], [1.6 * k, -3.2 * k, 1.6 * k], 0)
        if q is None: continue
        t, nn, (v, w, off, cf) = q
        for ti, ni, oi, ci in zip(t, nn, off, cf):
            if ci < .05: continue
            e = min(max(np.searchsorted(s, ti, 'right') - 1, 0), len(d) - 1); f = (ti - s[e]) / max(d[e], 1e-6); k2 = .55 * ci
            eq([o[e] * 2, o[e] * 2 + 1, o[e + 1] * 2, o[e + 1] * 2 + 1], [k2 * ni[0] * (1 - f), k2 * ni[1] * (1 - f), k2 * ni[0] * f, k2 * ni[1] * f], k2 * oi)
    for i in range(N):
        h = max(float(np.clip((hr + 45 - math.hypot(V[i][0] - hx, V[i][1] - hz)) / 45, 0, 1)) for hx, hz, hr in HOLD); k = .06 + 8 * h * h
        eq([2 * i], [k], 0); eq([2 * i + 1], [k], 0)
    M = sparse.csr_matrix((D_, (R_, C_)), (r, 2 * N)); x = spsolve((M.T @ M).tocsc(), M.T @ np.array(B_)).reshape(-1, 2)
    say('moved: median %.2f  p90 %.2f  max %.2f m' % (*np.percentile(np.hypot(*x.T), [50, 90]), np.hypot(*x.T).max())); NV = V + x
    return [(c, NV[o]) for (c, P), o in zip(P0, ch)]
K9 = np.ones((3, 3), np.uint8); pos = (cv2.erode(MR, K9, iterations=2) > 0) & (dist < 5); neg = (cv2.dilate(MR, K9, iterations=8) == 0) & near
def job(i):
    c, P = cur[i]; return track(L, P, W0[i]) if c in DRV and np.hypot(*np.diff(P, axis=0).T).sum() > 9 else None
def trackall():   # the workers inherit L / cur / W0 by fork
    with mp.get_context('fork').Pool(4) as p: return p.map(job, range(len(cur)), chunksize=40)
DENSE = False; L = fit(pos, neg); cur = RD; W0 = [RW[c] for c, _ in RD]
for it in range(3):
    res = trackall(); say('tracked'); cur = solve(cur, res); DENSE = True   # extra vertices every 9 m only once
    if it == 0:
        m = np.zeros((H, W), np.uint8)
        for (c, P), q in zip(cur, res):
            if q is not None: cv2.polylines(m, [np.round(gp(P) * 16).astype(np.int32)], False, 1, max(1, int((q[2][1] - 2.5) / MPP)), cv2.LINE_8, 4)
        m2 = np.zeros((H, W), np.uint8)
        for (c, P), q in zip(cur, res):
            if c in DRV: cv2.polylines(m2, [np.round(gp(P) * 16).astype(np.int32)], False, 1, int(((q[2][1] if q else RW[c]) + 5) / MPP), cv2.LINE_8, 4)
        L = fit(m > 0, (m2 == 0) & near)
res = trackall()
w = [None if q is None else float(q[2][1]) for q in res]; cf = [0 if q is None else float(q[2][3].mean()) for q in res]
for c in sorted(DRV): v = [a for a, (k, _), q in zip(w, RD, cf) if k == c and a and q > .3]; print(D['RC'][c], 'old', RW[c], 'n', len(v), 'measured p10/50/90', np.round(np.percentile(v, [10, 50, 90]), 1) if v else '')
json.dump({'P': [np.round(P, 2).tolist() for _, P in cur], 'w': w, 'c': np.round(cf, 2).tolist()}, open('data/raw/govmap/roadfit.json', 'w')); np.save('/tmp/sf/L.npy', L.astype(np.float16)); say('done')
